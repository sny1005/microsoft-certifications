/* In-browser teaching demo of HNSW search and a tiny builder.
   Not Foundry IQ, not hnswlib, not FAISS, and not the helpdesk stack.

   SEARCH-LAYER and K-NN-SEARCH follow Malkov & Yashunin, arXiv:1603.09320
   (Algorithms 2 and 5). Neighbour selection on insert is the simple heuristic
   (Algorithm 3). The diversity heuristic (Algorithm 4) is not implemented.
   Upper-layer degree cap is M; the base layer cap is 2M, which is common
   hnswlib / FAISS behaviour — teaching code only, not a Foundry IQ setting. */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HNSWCore = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  function dist2(a, b) {
    var dx = a.x - b.x;
    var dy = a.y - b.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function fmt(d) {
    return (Math.round(d * 1000) / 1000).toFixed(3);
  }

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function sampleLevel(M, rng) {
    var mL = 1 / Math.log(M);
    var u = Math.max(rng(), 1e-12);
    return Math.floor(-Math.log(u) * mL);
  }

  function sortedByDist(ids, distOf) {
    return ids.slice().sort(function (a, b) {
      var da = distOf(a);
      var db = distOf(b);
      if (da !== db) return da - db;
      return String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0;
    });
  }

  function formatList(ids, distOf) {
    if (!ids.length) return '(empty)';
    return sortedByDist(ids, distOf).map(function (id) {
      return id + ' (' + fmt(distOf(id)) + ')';
    }).join(', ');
  }

  /**
   * Algorithm 2. `record` collects one user-facing step per expansion, plus
   * a stop step. Distance counts increment once per node scored.
   */
  function searchLayer(graph, query, entryId, ef, layer, record) {
    var distMap = {};
    var distCount = 0;
    function distOf(id) {
      if (distMap[id] == null) {
        distCount += 1;
        distMap[id] = dist2(graph.points[id], query);
      }
      return distMap[id];
    }

    var visited = {};
    visited[entryId] = true;
    var W = [entryId];
    var C = [entryId];
    distOf(entryId);

    function furthest(list) {
      var best = list[0];
      for (var i = 1; i < list.length; i++) {
        var dBest = distOf(best);
        var dI = distOf(list[i]);
        if (dI > dBest || (dI === dBest && String(list[i]) > String(best))) best = list[i];
      }
      return best;
    }

    function nearest(list) {
      return sortedByDist(list, distOf)[0];
    }

    while (C.length) {
      var c = nearest(C);
      C = C.filter(function (id) { return id !== c; });
      var f = furthest(W);
      if (distOf(c) > distOf(f)) {
        if (record) {
          record.push({
            layer: layer,
            ef: ef,
            kind: 'stop',
            current: f,
            expanded: c,
            visited: Object.keys(visited),
            W: W.slice(),
            distOf: distOf,
            message: 'Layer ' + layer + ', ef=' + ef + ': stop. The next candidate ' +
              c + ' (' + fmt(distOf(c)) + ') is farther than the worst point still in W, ' +
              f + ' (' + fmt(distOf(f)) + '). Unexpanded candidates beyond that line are left alone.'
          });
        }
        break;
      }

      var before = W.slice();
      var seen = [];
      var nbs = (graph.neighbors[layer] && graph.neighbors[layer][c]) || [];
      for (var ni = 0; ni < nbs.length; ni++) {
        var e = nbs[ni];
        if (visited[e]) continue;
        visited[e] = true;
        seen.push(e);
        var fNow = furthest(W);
        if (distOf(e) < distOf(fNow) || W.length < ef) {
          C.push(e);
          W.push(e);
          if (W.length > ef) {
            var drop = furthest(W);
            W = W.filter(function (id) { return id !== drop; });
          }
        }
      }

      if (record) {
        var afterIds = W.slice();
        var kept = seen.filter(function (id) { return afterIds.indexOf(id) !== -1; });
        var notKept = seen.filter(function (id) { return afterIds.indexOf(id) === -1; });
        var left = before.filter(function (id) { return afterIds.indexOf(id) === -1; });
        var parts = ['Layer ' + layer + ', ef=' + ef + ': expand ' + c + ' (' + fmt(distOf(c)) + ').'];
        if (!seen.length) {
          parts.push('Every neighbour is already visited, so the list does not change.');
        } else {
          parts.push('New neighbours, closest first: ' + formatList(seen, distOf) + '.');
          if (kept.length) parts.push('Still in W from that set: ' + kept.join(', ') + '.');
          if (notKept.length) parts.push('Not kept once W is capped at ef: ' + notKept.join(', ') + '.');
          if (left.length) parts.push('Left W: ' + left.join(', ') + '.');
        }
        parts.push('Candidate list W: ' + formatList(afterIds, distOf) + '.');
        record.push({
          layer: layer,
          ef: ef,
          kind: 'expand',
          current: nearest(afterIds),
          expanded: c,
          visited: Object.keys(visited),
          W: afterIds,
          entered: kept.slice(),
          dropped: left.slice(),
          distOf: distOf,
          message: parts.join(' ')
        });
      }
    }

    return { W: W, distOf: distOf, distCount: distCount, visited: Object.keys(visited) };
  }

  /**
   * Algorithm 5. Upper layers use ef = 1. Layer 0 uses efSearch.
   * Returns the K closest of the layer-0 candidate list (fewer if W is shorter).
   */
  function knnSearch(graph, query, K, efSearch, wantSteps) {
    var steps = [];
    var ep = graph.enterPoint;
    var distCount = 0;
    var entryDist = dist2(graph.points[ep], query);

    if (wantSteps) {
      steps.push({
        layer: graph.enterLevel,
        ef: 1,
        kind: 'start',
        current: ep,
        visited: [ep],
        W: [ep],
        message: 'Enter point ' + ep + ' on layer ' + graph.enterLevel +
          ' (distance ' + fmt(entryDist) + '). Search starts here, then walks down. ' +
          'Upper layers use ef=1. Layer 0 uses ef=' + efSearch + '.'
      });
    }

    for (var lc = graph.enterLevel; lc >= 1; lc--) {
      var upper = searchLayer(graph, query, ep, 1, lc, wantSteps ? steps : null);
      distCount += upper.distCount;
      ep = sortedByDist(upper.W, upper.distOf)[0];
      if (wantSteps) {
        steps.push({
          layer: lc - 1,
          ef: lc - 1 === 0 ? efSearch : 1,
          kind: 'descend',
          current: ep,
          visited: upper.visited,
          W: [ep],
          message: 'Layer ' + lc + ' finished at ' + ep + ' (' + fmt(upper.distOf(ep)) +
            '). Descend to layer ' + (lc - 1) + ' at ' + ep + '.'
        });
      }
    }

    var base = searchLayer(graph, query, ep, efSearch, 0, wantSteps ? steps : null);
    distCount += base.distCount;
    var ordered = sortedByDist(base.W, base.distOf);
    var top = ordered.slice(0, K);

    if (wantSteps) {
      var topText = top.map(function (id) { return id + ' (' + fmt(base.distOf(id)) + ')'; }).join(', ');
      var note = '';
      if (K > efSearch) {
        note = ' hnswlib requires efSearch ≥ K; this demo does not raise ef, so the list has at most ' +
          efSearch + ' points.';
      }
      steps.push({
        layer: 0,
        ef: efSearch,
        kind: 'result',
        current: top[0] || ep,
        visited: base.visited,
        W: base.W.slice(),
        top: top.slice(),
        message: 'Return the ' + Math.min(K, top.length) + ' closest in W: ' + (topText || '(none)') + '.' + note
      });
    }

    return {
      ids: top,
      W: ordered,
      steps: steps,
      distCount: distCount,
      distOf: base.distOf,
      visited: base.visited
    };
  }

  function exhaustive(points, query, K) {
    var ids = Object.keys(points);
    ids.sort(function (a, b) {
      var da = dist2(points[a], query);
      var db = dist2(points[b], query);
      if (da !== db) return da - db;
      return String(a) < String(b) ? -1 : 1;
    });
    return ids.slice(0, K).map(function (id) {
      return { id: id, dist: dist2(points[id], query) };
    });
  }

  function link(neighbors, layer, a, b) {
    if (a === b) return;
    if (!neighbors[layer][a]) neighbors[layer][a] = [];
    if (!neighbors[layer][b]) neighbors[layer][b] = [];
    if (neighbors[layer][a].indexOf(b) === -1) neighbors[layer][a].push(b);
    if (neighbors[layer][b].indexOf(a) === -1) neighbors[layer][b].push(a);
  }

  function unlink(neighbors, layer, a, b) {
    neighbors[layer][a] = (neighbors[layer][a] || []).filter(function (id) { return id !== b; });
    neighbors[layer][b] = (neighbors[layer][b] || []).filter(function (id) { return id !== a; });
  }

  function shrink(graph, layer, id, maxM) {
    var nbs = graph.neighbors[layer][id] || [];
    if (nbs.length <= maxM) return;
    var origin = graph.points[id];
    var ranked = nbs.slice().sort(function (a, b) {
      var da = dist2(origin, graph.points[a]);
      var db = dist2(origin, graph.points[b]);
      if (da !== db) return da - db;
      return String(a) < String(b) ? -1 : 1;
    });
    var keep = {};
    ranked.slice(0, maxM).forEach(function (nid) { keep[nid] = true; });
    ranked.slice(maxM).forEach(function (nid) { unlink(graph.neighbors, layer, id, nid); });
  }

  /**
   * Simplified Algorithm 1. Fixed seed ⇒ same graph for the same points and M.
   * First inserted point becomes the enter point.
   */
  function buildIndex(pointList, M, efConstruction, seed) {
    var rng = mulberry32(seed == null ? 20261202 : seed);
    var points = {};
    var neighbors = [];
    var enterPoint = null;
    var enterLevel = -1;
    var buildDist = 0;

    function ensureLayer(level) {
      while (neighbors.length <= level) neighbors.push({});
    }

    pointList.forEach(function (p) {
      var id = String(p.id);
      var level = sampleLevel(M, rng);
      points[id] = { id: id, x: p.x, y: p.y, maxLevel: level };
      ensureLayer(level);
      for (var lc = 0; lc <= level; lc++) {
        if (!neighbors[lc][id]) neighbors[lc][id] = [];
      }

      if (enterPoint == null) {
        enterPoint = id;
        enterLevel = level;
        return;
      }

      var graphNow = {
        points: points,
        neighbors: neighbors,
        enterPoint: enterPoint,
        enterLevel: enterLevel
      };
      var ep = enterPoint;
      for (var lcTop = enterLevel; lcTop > level; lcTop--) {
        var greedy = searchLayer(graphNow, p, ep, 1, lcTop, null);
        buildDist += greedy.distCount;
        ep = sortedByDist(greedy.W, greedy.distOf)[0];
      }
      var lowest = Math.min(enterLevel, level);
      for (var lcIns = lowest; lcIns >= 0; lcIns--) {
        var found = searchLayer(graphNow, p, ep, Math.max(1, efConstruction), lcIns, null);
        buildDist += found.distCount;
        var chosen = sortedByDist(found.W, found.distOf).slice(0, M);
        chosen.forEach(function (nid) { link(neighbors, lcIns, id, nid); });
        var cap = lcIns === 0 ? M * 2 : M;
        chosen.forEach(function (nid) { shrink(graphNow, lcIns, nid, cap); });
        ep = chosen[0] || ep;
      }
      if (level > enterLevel) {
        enterPoint = id;
        enterLevel = level;
      }
    });

    var degreeSum = 0;
    var degreeN = 0;
    Object.keys(neighbors[0] || {}).forEach(function (id) {
      degreeSum += neighbors[0][id].length;
      degreeN += 1;
    });

    return {
      points: points,
      neighbors: neighbors,
      enterPoint: enterPoint,
      enterLevel: enterLevel,
      buildDist: buildDist,
      meanDegree0: degreeN ? degreeSum / degreeN : 0,
      M: M,
      efConstruction: efConstruction,
      kind: 'teaching build'
    };
  }

  function recallAtK(approxIds, exactIds) {
    if (!exactIds.length) return 1;
    var hit = 0;
    exactIds.forEach(function (id) {
      if (approxIds.indexOf(id) !== -1) hit += 1;
    });
    return hit / exactIds.length;
  }

  function evaluateQueries(graph, queries, K, efSearch) {
    var recall = 0;
    var recall1 = 0;
    var dists = 0;
    queries.forEach(function (q) {
      var approx = knnSearch(graph, q, K, efSearch, false);
      var exact = exhaustive(graph.points, q, K).map(function (row) { return row.id; });
      recall += recallAtK(approx.ids, exact);
      if (approx.ids[0] && exact[0] && approx.ids[0] === exact[0]) recall1 += 1;
      dists += approx.distCount;
    });
    var n = queries.length || 1;
    return {
      recallAtK: recall / n,
      recallAt1: recall1 / n,
      meanDist: dists / n,
      queries: queries.length
    };
  }

  /* Toy lexical + dense fusion. Not a production ranker and not his helpdesk fusion. */
  function tokenize(text, stopwords) {
    var raw = String(text).toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
    if (!raw) return [];
    return raw.split(/\s+/).filter(function (tok) {
      return tok && !(stopwords && stopwords[tok]);
    });
  }

  function bm25(docs, queryTokens, k1, b, stopwords) {
    k1 = k1 == null ? 1.2 : k1;
    b = b == null ? 0.75 : b;
    var N = docs.length;
    var docTokens = docs.map(function (doc) { return tokenize(doc.text, stopwords); });
    var lens = docTokens.map(function (toks) { return toks.length; });
    var avg = lens.reduce(function (s, n) { return s + n; }, 0) / (N || 1);
    var df = {};
    docTokens.forEach(function (toks) {
      var seen = {};
      toks.forEach(function (t) {
        if (seen[t]) return;
        seen[t] = true;
        df[t] = (df[t] || 0) + 1;
      });
    });
    return docs.map(function (doc, i) {
      var tf = {};
      docTokens[i].forEach(function (t) { tf[t] = (tf[t] || 0) + 1; });
      var score = 0;
      var matched = [];
      queryTokens.forEach(function (q) {
        var f = tf[q] || 0;
        if (!f) return;
        matched.push(q);
        var dfi = df[q] || 0;
        var idf = Math.log(1 + (N - dfi + 0.5) / (dfi + 0.5));
        var denom = f + k1 * (1 - b + b * (lens[i] / avg));
        score += idf * (f * (k1 + 1)) / denom;
      });
      return { id: doc.id, score: score, matched: matched };
    });
  }

  function dot(a, b) {
    var s = 0;
    for (var i = 0; i < a.length; i++) s += a[i] * b[i];
    return s;
  }

  function norm(a) {
    return Math.sqrt(dot(a, a));
  }

  function cosine(a, b) {
    var na = norm(a);
    var nb = norm(b);
    if (na === 0 || nb === 0) return 0;
    return dot(a, b) / (na * nb);
  }

  function vectorScores(docs, queryVec) {
    return docs.map(function (doc) {
      return { id: doc.id, score: cosine(queryVec, doc.vector) };
    });
  }

  function ranksFromScores(rows) {
    var usable = rows.filter(function (r) { return r.score > 0; });
    usable.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return String(a.id) < String(b.id) ? -1 : 1;
    });
    var rank = {};
    usable.forEach(function (r, i) { rank[r.id] = i + 1; });
    return { ordered: usable, rank: rank };
  }

  function minMax(rows) {
    var vals = rows.map(function (r) { return r.score; });
    var lo = Math.min.apply(null, vals);
    var hi = Math.max.apply(null, vals);
    var out = {};
    rows.forEach(function (r) {
      if (hi === lo) out[r.id] = hi > 0 ? 1 : 0;
      else out[r.id] = (r.score - lo) / (hi - lo);
    });
    return out;
  }

  function fuse(docs, bmRows, vecRows, method) {
    var bm = ranksFromScores(bmRows);
    var vec = ranksFromScores(vecRows);
    var bmNorm = minMax(bmRows);
    var vecNorm = minMax(vecRows);
    var kRrf = 60;
    return docs.map(function (doc) {
      var rrf = 0;
      if (bm.rank[doc.id]) rrf += 1 / (kRrf + bm.rank[doc.id]);
      if (vec.rank[doc.id]) rrf += 1 / (kRrf + vec.rank[doc.id]);
      var wsum = 0.5 * bmNorm[doc.id] + 0.5 * vecNorm[doc.id];
      return {
        id: doc.id,
        rrf: rrf,
        wsum: wsum,
        bmRank: bm.rank[doc.id] || null,
        vecRank: vec.rank[doc.id] || null,
        score: method === 'wsum' ? wsum : rrf
      };
    });
  }

  function keywordVector(text, conceptKeywords) {
    var tokens = tokenize(text, null);
    var vec = conceptKeywords.map(function () { return 0; });
    tokens.forEach(function (tok) {
      conceptKeywords.forEach(function (words, i) {
        for (var w = 0; w < words.length; w++) {
          if (tok === words[w]) vec[i] += 1;
        }
      });
    });
    return vec;
  }

  return {
    dist2: dist2,
    fmt: fmt,
    mulberry32: mulberry32,
    searchLayer: searchLayer,
    knnSearch: knnSearch,
    exhaustive: exhaustive,
    buildIndex: buildIndex,
    recallAtK: recallAtK,
    evaluateQueries: evaluateQueries,
    tokenize: tokenize,
    bm25: bm25,
    cosine: cosine,
    vectorScores: vectorScores,
    fuse: fuse,
    keywordVector: keywordVector,
    sampleLevel: sampleLevel
  };
});
