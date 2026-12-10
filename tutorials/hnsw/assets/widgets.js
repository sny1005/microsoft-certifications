/* UI for four teaching widgets and a generic evaluation-planning card.
   In-browser demo only. Not a production search implementation. */
(function () {
  'use strict';

  var SVGNS = 'http://www.w3.org/2000/svg';

  function el(tag, attrs) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var value = attrs[key];
        if (value == null || value === false) return;
        if (key === 'text') node.textContent = value;
        else node.setAttribute(key, value);
      });
    }
    for (var i = 2; i < arguments.length; i++) append(node, arguments[i]);
    return node;
  }

  function append(node, child) {
    if (child == null || child === false) return;
    if (Array.isArray(child)) {
      child.forEach(function (c) { append(node, c); });
      return;
    }
    if (typeof child === 'string' || typeof child === 'number') {
      node.appendChild(document.createTextNode(String(child)));
      return;
    }
    node.appendChild(child);
  }

  function svg(tag, attrs) {
    var node = document.createElementNS(SVGNS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        if (attrs[key] != null) node.setAttribute(key, attrs[key]);
      });
    }
    return node;
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function reducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function round2(n) {
    return Math.round(n * 100) / 100;
  }

  function clamp(n, lo, hi) {
    return Math.max(lo, Math.min(hi, n));
  }

  /* ---------- Widget 1: layered search ---------- */

  function initSearch(root) {
    var demo = window.HNSWDemo;
    var core = window.HNSWCore;
    var graph = demo.handGraph();
    var state = {
      x: demo.CANONICAL_QUERY.x,
      y: demo.CANONICAL_QUERY.y,
      ef: 1,
      K: 3,
      showExact: true,
      follow: true,
      view: 0,
      step: 0,
      steps: [],
      timer: null
    };

    var preset = el('select', { 'aria-label': 'Query preset' });
    demo.QUERY_PRESETS.forEach(function (p, i) {
      preset.appendChild(el('option', { value: String(i), text: p.label }));
    });
    preset.appendChild(el('option', { value: 'custom', text: 'Custom query' }));

    var xInput = el('input', { type: 'number', step: '0.1', value: '7.5', 'aria-label': 'Query x' });
    var yInput = el('input', { type: 'number', step: '0.1', value: '2.8', 'aria-label': 'Query y' });
    var efSel = el('select', { 'aria-label': 'ef on layer 0' });
    [1, 2, 3, 5].forEach(function (n) {
      efSel.appendChild(el('option', { value: String(n), text: String(n) }));
    });
    var kSel = el('select', { 'aria-label': 'K' });
    [1, 3, 5].forEach(function (n) {
      kSel.appendChild(el('option', { value: String(n), text: String(n) }));
    });
    kSel.value = '3';
    var exactBox = el('input', { type: 'checkbox', id: 'show-exact' });
    exactBox.checked = true;
    var followBox = el('input', { type: 'checkbox', id: 'follow-layer' });
    followBox.checked = true;

    var backBtn = el('button', { type: 'button', text: 'Back' });
    var stepBtn = el('button', { type: 'button', text: 'Step' });
    var playBtn = el('button', { type: 'button', text: 'Play' });
    var resetBtn = el('button', { type: 'button', text: 'Reset' });

    var tabs = [2, 1, 0].map(function (layer) {
      return el('button', { type: 'button', text: 'Layer ' + layer, 'data-layer': String(layer) });
    });

    var picture = el('div', { class: 'graph-picture' });
    var live = el('p', { class: 'live-step', 'aria-live': 'polite' });
    var meta = el('div', { class: 'legend' });
    var log = el('ol', { class: 'step-log' });
    var motionNote = el('p', { class: 'legend' });

    root.appendChild(el('h3', { text: 'Widget 1 — layered graph, one step at a time' }));
    root.appendChild(el('p', {
      class: 'teach-line',
      text: 'What this is teaching: the enter point, greedy descent with ef=1 on upper layers, and a wider candidate list on layer 0. This is a hand-built teaching graph, not a production index.'
    }));
    root.appendChild(el('div', { class: 'controls' },
      el('label', { text: 'Preset' }, preset),
      el('label', { text: 'x' }, xInput),
      el('label', { text: 'y' }, yInput),
      el('label', { text: 'ef on layer 0' }, efSel),
      el('label', { text: 'K' }, kSel),
      el('label', { class: 'check' }, exactBox, ' Show true nearest neighbours'),
      el('label', { class: 'check' }, followBox, ' Follow the active layer')
    ));
    root.appendChild(el('div', { class: 'controls' }, backBtn, stepBtn, playBtn, resetBtn));
    root.appendChild(motionNote);
    root.appendChild(el('div', { class: 'layer-tabs' }, tabs));
    root.appendChild(el('div', { class: 'graph-layout' },
      picture,
      el('div', {}, live, meta)
    ));
    root.appendChild(el('p', { class: 'legend', text: 'Shapes, not colour alone: square = current node. Thick ring = in the candidate list W. Dashed ring = true nearest neighbour from an exhaustive scan, when that overlay is on. Triangle marker = the returned point when it is not the true nearest. Arrow keys step while this widget is focused, unless the cursor is in a field.' }));
    root.appendChild(el('h4', { text: 'Step transcript' }));
    root.appendChild(log);

    function query() { return { x: state.x, y: state.y }; }

    function recompute() {
      stopPlay();
      var found = core.knnSearch(graph, query(), state.K, state.ef, true);
      state.steps = found.steps;
      state.step = 0;
      state.exact = core.exhaustive(graph.points, query(), Math.max(state.K, 1));
      render();
    }

    function stopPlay() {
      if (state.timer) {
        clearInterval(state.timer);
        state.timer = null;
      }
      playBtn.setAttribute('aria-pressed', 'false');
    }

    function go(delta) {
      state.step = clamp(state.step + delta, 0, state.steps.length - 1);
      var current = state.steps[state.step];
      if (state.follow && current && current.layer != null) state.view = current.layer;
      render();
    }

    function render() {
      var current = state.steps[state.step] || state.steps[0];
      if (state.follow && current) state.view = current.layer;
      tabs.forEach(function (btn) {
        var on = Number(btn.getAttribute('data-layer')) === state.view;
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      backBtn.disabled = state.step <= 0;
      stepBtn.disabled = state.step >= state.steps.length - 1;
      var sentence = current ? current.message : '';
      if (current && current.kind === 'result' && state.exact && state.exact.length) {
        var trueId = state.exact[0].id;
        var got = current.top || [];
        if (got.indexOf(trueId) === -1) {
          sentence += ' True nearest neighbour ' + trueId + ' (' + core.fmt(state.exact[0].dist) +
            ') is not in the result. The walk stopped at a local minimum.';
        } else if (state.ef === 1) {
          sentence += ' The true nearest neighbour was reached even with ef=1 on this query.';
        } else {
          sentence += ' The true nearest neighbour is in the returned list. A wider ef kept an alternative candidate long enough to recover it.';
        }
      }
      live.textContent = 'Step ' + (state.step + 1) + ' of ' + state.steps.length + '. ' + sentence;
      drawGraph(picture, graph, state, current);
      meta.textContent = statusLine(current, state);
      clear(log);
      state.steps.forEach(function (s, i) {
        var item = el('li', { text: s.message });
        if (i === state.step) item.className = 'current-step';
        if (i > state.step) item.setAttribute('hidden', 'hidden');
        log.appendChild(item);
      });
      if (state.K > state.ef) {
        motionNote.textContent = reducedMotion()
          ? 'Autoplay is off because reduced motion is requested. Use Step. Also: K is larger than ef, so W cannot hold K points. hnswlib would require efSearch ≥ K; this demo does not silently raise ef.'
          : 'K is larger than ef, so W cannot hold K points. hnswlib would require efSearch ≥ K; this demo does not silently raise ef.';
      } else if (reducedMotion()) {
        motionNote.textContent = 'Autoplay is off because reduced motion is requested. Use Step.';
      } else {
        motionNote.textContent = 'Play advances the transcript. Reset returns to the enter point.';
      }
      playBtn.disabled = reducedMotion();
    }

    preset.addEventListener('change', function () {
      if (preset.value === 'custom') return;
      var p = demo.QUERY_PRESETS[Number(preset.value)];
      state.x = p.x;
      state.y = p.y;
      xInput.value = String(p.x);
      yInput.value = String(p.y);
      recompute();
    });
    function fromNumbers() {
      var x = parseFloat(xInput.value);
      var y = parseFloat(yInput.value);
      if (isNaN(x) || isNaN(y)) return;
      state.x = x;
      state.y = y;
      syncPreset();
      recompute();
    }
    xInput.addEventListener('change', fromNumbers);
    yInput.addEventListener('change', fromNumbers);
    efSel.addEventListener('change', function () {
      state.ef = Number(efSel.value);
      recompute();
    });
    kSel.addEventListener('change', function () {
      state.K = Number(kSel.value);
      recompute();
    });
    exactBox.addEventListener('change', function () {
      state.showExact = exactBox.checked;
      render();
    });
    followBox.addEventListener('change', function () {
      state.follow = followBox.checked;
      render();
    });
    tabs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.view = Number(btn.getAttribute('data-layer'));
        state.follow = false;
        followBox.checked = false;
        render();
      });
    });
    backBtn.addEventListener('click', function () { stopPlay(); go(-1); });
    stepBtn.addEventListener('click', function () { stopPlay(); go(1); });
    resetBtn.addEventListener('click', function () { recompute(); });
    playBtn.addEventListener('click', function () {
      if (reducedMotion()) return;
      if (state.timer) { stopPlay(); return; }
      playBtn.setAttribute('aria-pressed', 'true');
      state.timer = setInterval(function () {
        if (state.step >= state.steps.length - 1) { stopPlay(); return; }
        go(1);
      }, 1100);
    });
    root.addEventListener('keydown', function (event) {
      var tag = event.target && event.target.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (event.key === 'ArrowRight') { event.preventDefault(); stopPlay(); go(1); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); stopPlay(); go(-1); }
    });

    function syncPreset() {
      var match = 'custom';
      demo.QUERY_PRESETS.forEach(function (p, i) {
        if (Math.abs(p.x - state.x) < 0.001 && Math.abs(p.y - state.y) < 0.001) match = String(i);
      });
      preset.value = match;
    }

    picture.addEventListener('pointerdown', function (event) {
      var marker = event.target && event.target.getAttribute && event.target.getAttribute('data-role') === 'query';
      if (!marker) return;
      event.preventDefault();
      picture.setPointerCapture(event.pointerId);
      function move(ev) {
        var data = clientToData(picture.querySelector('svg'), ev);
        if (!data) return;
        state.x = round2(clamp(data.x, 0, 10));
        state.y = round2(clamp(data.y, 0, 9));
        xInput.value = String(state.x);
        yInput.value = String(state.y);
        syncPreset();
        recompute();
      }
      function up() {
        picture.removeEventListener('pointermove', move);
        picture.removeEventListener('pointerup', up);
      }
      picture.addEventListener('pointermove', move);
      picture.addEventListener('pointerup', up);
    });

    recompute();
  }

  function clientToData(svgNode, event) {
    if (!svgNode || !svgNode.getScreenCTM) return null;
    var pt = svgNode.createSVGPoint();
    pt.x = event.clientX;
    pt.y = event.clientY;
    var local = pt.matrixTransform(svgNode.getScreenCTM().inverse());
    return {
      x: (local.x - 36) / 320 * 9.4 + 0.2,
      y: 8.8 - (local.y - 24) / 280 * 7.6
    };
  }

  function sx(x) { return 36 + (x - 0.2) / 9.4 * 320; }
  function sy(y) { return 24 + (8.8 - y) / 7.6 * 280; }

  function statusLine(current, state) {
    if (!current) return '';
    var w = (current.W || []).slice();
    var exact = state.showExact && state.exact
      ? state.exact.map(function (row) { return row.id; }).join(', ')
      : 'hidden';
    return 'Layer shown: ' + state.view +
      '. Current: ' + (current.current || '—') +
      '. Visited: ' + (current.visited || []).slice().sort().join(', ') +
      '. W: ' + (w.join(', ') || '—') +
      '. Exhaustive top: ' + exact + '.';
  }

  function drawGraph(host, graph, state, current) {
    clear(host);
    var board = svg('svg', { viewBox: '0 0 400 330', role: 'img' });
    board.setAttribute('aria-label', 'Layer ' + state.view + ' of the teaching graph. ' + (current ? current.message : ''));
    var layer = state.view;
    var nbs = graph.neighbors[layer] || {};
    var drawn = {};
    Object.keys(nbs).forEach(function (id) {
      (nbs[id] || []).forEach(function (other) {
        var key = [id, other].sort().join('-');
        if (drawn[key]) return;
        drawn[key] = true;
        var a = graph.points[id];
        var b = graph.points[other];
        board.appendChild(svg('line', {
          x1: sx(a.x), y1: sy(a.y), x2: sx(b.x), y2: sy(b.y),
          stroke: '#b7b1a4', 'stroke-width': '1.4'
        }));
      });
    });

    var inW = {};
    (current && current.W || []).forEach(function (id) { inW[id] = true; });
    var visited = {};
    (current && current.visited || []).forEach(function (id) { visited[id] = true; });
    var trueId = state.showExact && state.exact && state.exact[0] ? state.exact[0].id : null;
    var missed = current && current.kind === 'result' && trueId && (current.top || []).indexOf(trueId) === -1;

    Object.keys(graph.points).forEach(function (id) {
      var p = graph.points[id];
      if (p.maxLevel < layer) return;
      var x = sx(p.x);
      var y = sy(p.y);
      var isCurrent = current && current.current === id;
      if (state.showExact && trueId === id) {
        board.appendChild(svg('circle', {
          cx: x, cy: y, r: 16, fill: 'none', stroke: '#1d6b3c',
          'stroke-width': '1.6', 'stroke-dasharray': '3 2'
        }));
      }
      if (isCurrent) {
        board.appendChild(svg('rect', {
          x: x - 11, y: y - 11, width: 22, height: 22,
          fill: visited[id] ? '#f4e4d4' : '#fff',
          stroke: '#7a1f1f', 'stroke-width': '2.4'
        }));
      } else {
        board.appendChild(svg('circle', {
          cx: x, cy: y, r: 10,
          fill: visited[id] ? '#f4e4d4' : '#fff',
          stroke: inW[id] ? '#155a8a' : '#1a1a1a',
          'stroke-width': inW[id] ? '2.6' : '1.3'
        }));
      }
      if (missed && current.current === id) {
        board.appendChild(svg('path', {
          d: 'M ' + (x + 14) + ' ' + (y - 16) + ' l 7 12 h -14 z',
          fill: 'none', stroke: '#7a1f1f', 'stroke-width': '1.4'
        }));
      }
      board.appendChild(svg('text', {
        x: x + 14, y: y - 12, 'font-size': '13', 'font-family': 'Georgia, serif', fill: '#1a1a1a'
      })).textContent = id + (isCurrent ? ' current' : '');
    });

    var qx = sx(state.x);
    var qy = sy(state.y);
    var qMark = svg('g', { 'data-role': 'query' });
    qMark.appendChild(svg('circle', {
      cx: qx, cy: qy, r: 8, fill: '#7a1f1f', stroke: '#7a1f1f', 'data-role': 'query'
    }));
    qMark.appendChild(svg('path', {
      d: 'M ' + (qx - 12) + ' ' + qy + ' H ' + (qx + 12) + ' M ' + qx + ' ' + (qy - 12) + ' V ' + (qy + 12),
      stroke: '#7a1f1f', 'stroke-width': '1.4', 'data-role': 'query'
    }));
    var qText = svg('text', {
      x: qx + 12, y: qy + 16, 'font-size': '13', 'font-family': 'Georgia, serif', fill: '#7a1f1f'
    });
    qText.textContent = 'Q';
    qMark.appendChild(qText);
    board.appendChild(qMark);
    host.appendChild(board);
  }

  /* ---------- Widget 2: parameters ---------- */

  function initParams(root) {
    var demo = window.HNSWDemo;
    var core = window.HNSWCore;
    var built = null;
    var builtKey = '';

    var dataSel = el('select', { 'aria-label': 'Dataset' });
    dataSel.appendChild(el('option', { value: '40', text: '40-point canned set' }));
    dataSel.appendChild(el('option', { value: '11', text: '11-point set (same coordinates as the hand graph)' }));
    var mSel = el('select', { 'aria-label': 'M' });
    [2, 4, 8, 16].forEach(function (n) { mSel.appendChild(el('option', { value: String(n), text: String(n) })); });
    mSel.value = '4';
    var efcSel = el('select', { 'aria-label': 'efConstruction' });
    [8, 16, 32, 64].forEach(function (n) { efcSel.appendChild(el('option', { value: String(n), text: String(n) })); });
    efcSel.value = '16';
    var efsSel = el('select', { 'aria-label': 'efSearch' });
    [1, 4, 8, 16].forEach(function (n) { efsSel.appendChild(el('option', { value: String(n), text: String(n) })); });
    efsSel.value = '4';
    var rebuildBtn = el('button', { type: 'button', text: 'Rebuild graph' });
    var picture = el('div');
    var note = el('div');
    var tableHost = el('div', { class: 'table-scroll' });

    root.appendChild(el('h3', { text: 'Widget 2 — M, efConstruction, efSearch on a toy set' }));
    root.appendChild(el('p', {
      class: 'teach-line',
      text: 'What this is teaching: M and efConstruction change the graph at build time; efSearch changes the query without a rebuild. Teaching implementation, not hnswlib, FAISS, Foundry IQ, or a deployed configuration.'
    }));
    root.appendChild(el('div', { class: 'foundry-label', text: 'Foundry IQ documented defaults, as a label only: m = 4, efConstruction = 400, efSearch = 500. This toy is not clamped to that API.' }));
    root.appendChild(el('div', { class: 'controls' },
      el('label', { text: 'Dataset' }, dataSel),
      el('label', { text: 'M (build)' }, mSel),
      el('label', { text: 'efConstruction (build)' }, efcSel),
      el('label', { text: 'efSearch (query)' }, efsSel),
      rebuildBtn
    ));
    root.appendChild(note);
    root.appendChild(picture);
    root.appendChild(tableHost);
    root.appendChild(el('p', {
      class: 'legend',
      text: 'Square marker: one displayed query. Dashed ring: its exhaustive nearest neighbour. Filled nodes: scored during that search. The recall line averages a canned query set, separate from the single path. On 40 points in 2D, efConstruction often saturates; M moves the degree more. The previous page’s hand graph is the local-minimum demo — rebuilding these coordinates will not reproduce those edges.'
    }));

    function desiredKey() {
      return [dataSel.value, mSel.value, efcSel.value].join('|');
    }

    function pointsFor(which) {
      if (which === '11') return demo.POINTS.map(function (p) { return { id: p.id, x: p.x, y: p.y }; });
      return demo.fortyPoints();
    }

    function queriesFor(which) {
      return which === '11' ? demo.ELEVEN_QUERIES : demo.fortyQueries();
    }

    function queryFor(which) {
      return which === '11' ? { x: demo.CANONICAL_QUERY.x, y: demo.CANONICAL_QUERY.y } : { x: demo.FORTY_QUERY.x, y: demo.FORTY_QUERY.y };
    }

    function rebuild() {
      var which = dataSel.value;
      var M = Number(mSel.value);
      var efC = Number(efcSel.value);
      built = core.buildIndex(pointsFor(which), M, efC, 20261202);
      built.which = which;
      builtKey = desiredKey();
      render();
    }

    function render() {
      clear(note);
      var M = Number(mSel.value);
      if (M < 4 || M > 10) {
        note.appendChild(el('p', {
          class: 'caption-warn',
          text: 'Foundry IQ’s API only allows m in 4–10. This toy allows a wider range so you can see the graph-density effect. The value on screen is not a production setting.'
        }));
      }
      if (!built || builtKey !== desiredKey()) {
        note.appendChild(el('p', {
          class: 'caption-warn',
          text: 'M, efConstruction, or the dataset has changed. The picture is still the previous build. Rebuild to apply. Changing only efSearch does not need a rebuild.'
        }));
      }
      if (Number(efcSel.value) < Number(mSel.value)) {
        note.appendChild(el('p', {
          class: 'legend',
          text: 'hnswlib enforces efConstruction ≥ M. This toy does not, so a candidate list narrower than M stays visible.'
        }));
      }
      if (!built) return;
      var efS = Number(efsSel.value);
      var q = queryFor(built.which);
      var K = 1;
      var approx = core.knnSearch(built, q, K, efS, false);
      var exact = core.exhaustive(built.points, q, 1);
      var stats = core.evaluateQueries(built, queriesFor(built.which), 1, efS);
      var n = Object.keys(built.points).length;
      var faster = approx.distCount < n
        ? 'Fewer distance checks than a full scan on this one query.'
        : 'Not fewer checks than a full scan on this tiny query.';

      drawBuilt(picture, built, approx, exact[0], q);
      clear(tableHost);
      var table = el('table');
      table.appendChild(el('tr', {}, el('th', { text: 'Readout' }), el('th', { text: 'Value' })));
      function row(name, value) {
        table.appendChild(el('tr', {}, el('td', { text: name }), el('td', { class: 'num', text: value })));
      }
      row('Graph actually shown', 'M=' + built.M + ', efConstruction=' + built.efConstruction + ', ' + (built.which === '11' ? '11 points' : '40 points'));
      row('Mean degree on layer 0', built.meanDegree0.toFixed(2));
      row('Enter point / top layer', built.enterPoint + ' / layer ' + built.enterLevel);
      row('Build distance checks', String(built.buildDist));
      row('This query: distance checks', String(approx.distCount) + ' of ' + n + ' exhaustive. ' + faster);
      row('This query: true NN found?', approx.ids[0] === exact[0].id ? 'Yes (' + exact[0].id + ')' : 'No. True NN is ' + exact[0].id + '; search returned ' + (approx.ids[0] || '—'));
      row('Canned queries: recall@1', stats.recallAt1.toFixed(2) + ' over ' + stats.queries + ' queries');
      row('Canned queries: mean distance checks', stats.meanDist.toFixed(1) + ' versus exhaustive ' + n);
      tableHost.appendChild(table);
    }

    [dataSel, mSel, efcSel].forEach(function (node) {
      node.addEventListener('change', render);
    });
    efsSel.addEventListener('change', render);
    rebuildBtn.addEventListener('click', rebuild);
    rebuild();
  }

  function drawBuilt(host, index, approx, exactRow, query) {
    clear(host);
    var ids = Object.keys(index.points);
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    ids.forEach(function (id) {
      var p = index.points[id];
      minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
    });
    minX -= 0.6; maxX += 0.6; minY -= 0.6; maxY += 0.6;
    function X(x) { return 20 + (x - minX) / (maxX - minX) * 360; }
    function Y(y) { return 20 + (maxY - y) / (maxY - minY) * 280; }
    var board = svg('svg', { viewBox: '0 0 400 320', role: 'img' });
    board.setAttribute('aria-label', 'Layer 0 of the teaching build. Mean degree ' + index.meanDegree0.toFixed(1) + '.');
    var seen = {};
    var layer = index.neighbors[0] || {};
    Object.keys(layer).forEach(function (id) {
      (layer[id] || []).forEach(function (other) {
        var key = [id, other].sort().join('-');
        if (seen[key]) return;
        seen[key] = true;
        var a = index.points[id];
        var b = index.points[other];
        board.appendChild(svg('line', {
          x1: X(a.x), y1: Y(a.y), x2: X(b.x), y2: Y(b.y),
          stroke: '#d0cbc0', 'stroke-width': '1'
        }));
      });
    });
    var visited = {};
    (approx.visited || []).forEach(function (id) { visited[id] = true; });
    var letters = ids.length <= 12;
    ids.forEach(function (id) {
      var p = index.points[id];
      var mark = id === exactRow.id;
      if (mark) {
        board.appendChild(svg('circle', {
          cx: X(p.x), cy: Y(p.y), r: 8, fill: 'none', stroke: '#1d6b3c',
          'stroke-dasharray': '2 2', 'stroke-width': '1.4'
        }));
      }
      board.appendChild(svg('circle', {
        cx: X(p.x), cy: Y(p.y), r: letters ? 7 : 4,
        fill: visited[id] ? '#f4e4d4' : '#fff',
        stroke: '#1a1a1a', 'stroke-width': '1'
      }));
      if (letters || visited[id] || mark) {
        var label = svg('text', {
          x: X(p.x) + 6, y: Y(p.y) - 6, 'font-size': '11', 'font-family': 'Georgia, serif'
        });
        label.textContent = letters ? id : (mark ? 'true NN' : '');
        board.appendChild(label);
      }
    });
    board.appendChild(svg('circle', {
      cx: X(query.x), cy: Y(query.y), r: 5, fill: '#7a1f1f'
    }));
    var qLabel = svg('text', {
      x: X(query.x) + 8, y: Y(query.y) + 4, 'font-size': '12', 'font-family': 'Georgia, serif', fill: '#7a1f1f'
    });
    qLabel.textContent = 'Q';
    board.appendChild(qLabel);
    host.appendChild(board);
  }

  /* ---------- Widget 3: scale ---------- */

  function initScale(root) {
    var core = window.HNSWCore;
    var MODEL_M = 12;
    var MODEL_EF = 16;
    var DOCS = [100, 1000, 10000, 100000, 1000000];
    var state = { docs: 100, chunks: 1, cache: {} };

    var chunkSel = el('select', { 'aria-label': 'Chunks per document' });
    [1, 5, 10].forEach(function (n) {
      chunkSel.appendChild(el('option', { value: String(n), text: String(n) }));
    });
    var buttons = DOCS.map(function (docs) {
      var label = docs.toLocaleString() + ' documents';
      return el('button', { type: 'button', text: label, 'data-docs': String(docs) });
    });
    var measureBtn = el('button', { type: 'button', text: 'Measure this n in the browser' });
    var picture = el('div');
    var prose = el('div');
    var tableHost = el('div', { class: 'table-scroll' });

    root.appendChild(el('h3', { text: 'Widget 3 — exhaustive work and a teaching HNSW sketch as n grows' }));
    root.appendChild(el('p', {
      class: 'teach-line',
      text: 'What this is teaching: exhaustive work grows with the vector count, while an approximate index can explore a smaller candidate set. The curve is a teaching model, not a benchmark of any search service.'
    }));
    root.appendChild(el('p', {
      class: 'caption-warn',
      text: 'Teaching model, not a measurement: HNSW work ≈ efSearch × M × ln(n), with efSearch = 16 and M = 12 (natural log). Exhaustive work = n distance computations. These arbitrary constants make the shape visible; they are not prescribed defaults or a latency result. n counts vectors. The chunk selector illustrates how multiple passages per document change n.'
    }));
    root.appendChild(el('div', { class: 'controls' }, buttons));
    root.appendChild(el('div', { class: 'controls' },
      el('label', { text: 'What if we chunk? Chunks per document (what-if illustration)' }, chunkSel),
      measureBtn
    ));
    root.appendChild(picture);
    root.appendChild(prose);
    root.appendChild(tableHost);
    root.appendChild(el('p', {
      class: 'legend',
      text: 'Solid bars: exhaustive kNN, one distance check per vector. Hatched bars: the teaching sketch. Bar height uses a log10 axis so all five sizes fit on one picture; the numbers in the table are raw counts, not logarithms. The browser measurement, when you run it, counts distance checks inside this page’s teaching HNSW on random 2D points. It will not match the sketch, and it stops at 4,000 vectors. Above that, the row is extrapolated.'
    }));

    function nOf(docs) { return docs * state.chunks; }
    function model(n) { return MODEL_EF * MODEL_M * Math.log(n); }

    function render() {
      buttons.forEach(function (btn) {
        btn.setAttribute('aria-pressed', Number(btn.getAttribute('data-docs')) === state.docs ? 'true' : 'false');
      });
      var n = nOf(state.docs);
      measureBtn.disabled = n > 4000;
      measureBtn.textContent = n > 4000
        ? 'This n is extrapolated (browser demo measures up to 4,000 vectors)'
        : (state.cache[n] ? 'Re-measure this n in the browser' : 'Measure this n in the browser');
      drawScale(picture, DOCS, state, model);
      clear(prose);
      prose.appendChild(explain(state, model));
      drawScaleTable(tableHost, DOCS, state, model);
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.docs = Number(btn.getAttribute('data-docs'));
        render();
      });
    });
    chunkSel.addEventListener('change', function () {
      state.chunks = Number(chunkSel.value);
      render();
    });
    measureBtn.addEventListener('click', function () {
      var n = nOf(state.docs);
      if (n > 4000) return;
      measureBtn.disabled = true;
      measureBtn.textContent = 'Measuring…';
      setTimeout(function () {
        state.cache[n] = measureN(core, n);
        render();
      }, 40);
    });
    render();
  }

  function measureN(core, n) {
    var rng = core.mulberry32(20261202);
    var pts = [];
    for (var i = 0; i < n; i++) pts.push({ id: 'n' + i, x: rng() * 100, y: rng() * 100 });
    var index = core.buildIndex(pts, 12, 16, 7);
    var qrng = core.mulberry32(3);
    var total = 0;
    var queries = 5;
    for (var q = 0; q < queries; q++) {
      total += core.knnSearch(index, { x: qrng() * 100, y: qrng() * 100 }, 5, 16, false).distCount;
    }
    return { mean: total / queries, queries: queries };
  }

  function explain(state, model) {
    var n = state.docs * state.chunks;
    var sketch = model(n);
    var wrap = el('div');
    var chunkNote = state.chunks === 1
      ? 'Chunks per document is 1, so n equals the document count in this picture.'
      : 'What-if chunking: ' + state.chunks + ' chunks per document makes n = ' + n.toLocaleString() + ' vectors. This is a synthetic multiplier, not a chunking recommendation.';
    wrap.appendChild(el('p', { text: chunkNote }));
    if (sketch >= n) {
      wrap.appendChild(el('p', { text: 'At this size the teaching sketch is not cheaper than a full scan. Exhaustive search is exact, and there is no modelled speed benefit from approximation.' }));
    } else {
      wrap.appendChild(el('p', { text: 'At this size the sketch explores fewer candidates than a full scan. Whether that becomes a latency benefit depends on the implementation, dimensions, hardware, filters, and workload.' }));
    }
    if (sketch >= n) {
      wrap.appendChild(el('p', { text: 'At n = ' + n.toLocaleString() + ' the sketch (' + Math.round(sketch).toLocaleString() + ') is not below a full scan (' + n.toLocaleString() + '). Exhaustive search is exact and, in absolute terms, cheap here.' }));
    } else {
      wrap.appendChild(el('p', { text: 'At n = ' + n.toLocaleString() + ' the sketch is about ' + Math.round(sketch).toLocaleString() + ' checks against ' + n.toLocaleString() + ' for a full scan. The gap is the teaching point. Do not quote it as a Foundry IQ timing.' }));
    }
    var measured = state.cache[n];
    if (measured) {
      wrap.appendChild(el('p', { text: 'Browser teaching index on this n: mean ' + measured.mean.toFixed(1) + ' distance checks over ' + measured.queries + ' random 2D queries (M=12, efConstruction=16, efSearch=16). Exhaustive is ' + n.toLocaleString() + '. This count is not the sketch and not a production benchmark.' }));
    }
    return wrap;
  }

  function drawScale(host, docsList, state, model) {
    clear(host);
    var w = 680;
    var h = 320;
    var left = 64;
    var right = 16;
    var top = 16;
    var bottom = 78;
    var plotW = w - left - right;
    var plotH = h - top - bottom;
    var minL = 1;
    var maxL = 7;
    function yOf(v) {
      var L = Math.log(Math.max(v, 10)) / Math.LN10;
      var t = (L - minL) / (maxL - minL);
      return top + plotH - clamp(t, 0, 1) * plotH;
    }
    var board = svg('svg', { viewBox: '0 0 ' + w + ' ' + h, role: 'img' });
    board.setAttribute('aria-label', 'Log-scale bar chart of exhaustive work versus a teaching HNSW sketch. The data table under the chart has the same numbers.');
    [10, 100, 1000, 10000, 100000, 1000000].forEach(function (tick) {
      var y = yOf(tick);
      board.appendChild(svg('line', {
        x1: left, y1: y, x2: w - right, y2: y, stroke: '#eeeae0', 'stroke-width': '1'
      }));
      var label = svg('text', { x: left - 8, y: y + 4, 'text-anchor': 'end', 'font-size': '11', 'font-family': 'Georgia, serif', fill: '#666' });
      label.textContent = tick >= 1000 ? String(tick).replace(/000$/, 'k').replace('k', ',000').replace('1,000,000', '1e6') : String(tick);
      if (tick === 1000) label.textContent = '1e3';
      if (tick === 10000) label.textContent = '1e4';
      if (tick === 100000) label.textContent = '1e5';
      if (tick === 1000000) label.textContent = '1e6';
      board.appendChild(label);
    });
    var slot = plotW / docsList.length;
    docsList.forEach(function (docs, i) {
      var n = docs * state.chunks;
      var sketch = model(n);
      var cx = left + slot * i + slot / 2;
      var bars = [
        { v: n, x: cx - 22, fill: '#7a1f1f', hatch: false },
        { v: sketch, x: cx + 2, fill: 'url(#hatch)', hatch: true }
      ];
      bars.forEach(function (bar) {
        var y = yOf(bar.v);
        var bh = top + plotH - y;
        board.appendChild(svg('rect', {
          x: bar.x, y: y, width: 18, height: Math.max(bh, 0),
          fill: bar.fill, stroke: '#1a1a1a', 'stroke-width': '0.6'
        }));
      });
      var base = svg('text', {
        x: cx, y: top + plotH + 16, 'text-anchor': 'middle', 'font-size': '11', 'font-family': 'Georgia, serif'
      });
      base.textContent = docs.toLocaleString() + ' docs';
      board.appendChild(base);
      var sub = svg('text', {
        x: cx, y: top + plotH + 32, 'text-anchor': 'middle', 'font-size': '11', 'font-family': 'Georgia, serif', fill: '#666'
      });
      sub.textContent = 'n=' + (n >= 1000000 ? (n / 1000000).toFixed(n % 1000000 ? 1 : 0) + ' million' : n.toLocaleString());
      board.appendChild(sub);
      if (docs === state.docs) {
        board.appendChild(svg('rect', {
          x: left + slot * i + 6, y: top, width: slot - 12, height: plotH,
          fill: 'none', stroke: '#1a1a1a', 'stroke-width': '1', 'stroke-dasharray': '3 3'
        }));
      }
    });
    var defs = svg('defs');
    var pattern = svg('pattern', { id: 'hatch', width: '6', height: '6', patternUnits: 'userSpaceOnUse' });
    pattern.appendChild(svg('rect', { width: '6', height: '6', fill: '#d7e4f2' }));
    pattern.appendChild(svg('path', { d: 'M0 6 L6 0', stroke: '#155a8a', 'stroke-width': '1.2' }));
    defs.appendChild(pattern);
    board.insertBefore(defs, board.firstChild);
    host.appendChild(board);
  }

  function drawScaleTable(host, docsList, state, model) {
    clear(host);
    var table = el('table');
    table.appendChild(el('tr', {},
      el('th', { text: 'Documents' }),
      el('th', { text: 'n vectors' }),
      el('th', { text: 'Exhaustive' }),
      el('th', { text: 'Teaching sketch' }),
      el('th', { text: 'Browser teaching index' }),
      el('th', { text: 'Marker' })
    ));
    docsList.forEach(function (docs) {
      var n = docs * state.chunks;
      var measured = state.cache[n];
      var marker = model(n) >= n ? 'Sketch is not below exhaustive work' : 'Sketch is below exhaustive work';
      table.appendChild(el('tr', {},
        el('td', { text: docs.toLocaleString() }),
        el('td', { class: 'num', text: n.toLocaleString() }),
        el('td', { class: 'num', text: n.toLocaleString() }),
        el('td', { class: 'num', text: String(Math.round(model(n))) }),
        el('td', { text: measured ? measured.mean.toFixed(1) + ' mean checks' : (n > 4000 ? 'Extrapolated — not measured' : 'Not run') }),
        el('td', { text: marker })
      ));
    });
    host.appendChild(table);
  }

  /* ---------- Widget 4: hybrid ---------- */

  function initHybrid(root) {
    var demo = window.HNSWDemo;
    var core = window.HNSWCore;
    var queryInput = el('input', { type: 'text', value: 'error 809', 'aria-label': 'Query text', size: '40' });
    var presets = demo.HYBRID_PRESETS.map(function (p) {
      return el('button', { type: 'button', text: p.label, 'data-preset': p.id });
    });
    var modeSel = el('select', { 'aria-label': 'Retrieval mode' });
    [['bm25', 'BM25 only'], ['vector', 'Toy vector only'], ['hybrid', 'Hybrid']].forEach(function (pair) {
      modeSel.appendChild(el('option', { value: pair[0], text: pair[1] }));
    });
    modeSel.value = 'hybrid';
    var fuseSel = el('select', { 'aria-label': 'Fusion method' });
    fuseSel.appendChild(el('option', { value: 'rrf', text: 'RRF (k_rrf = 60)' }));
    fuseSel.appendChild(el('option', { value: 'wsum', text: 'Weighted sum, equal weights' }));
    var results = el('div');

    root.appendChild(el('h3', { text: 'Widget 4 — lexical, toy vector, and a teaching fusion' }));
    root.appendChild(el('p', {
      class: 'teach-line',
      text: 'What this is teaching: exact tokens and paraphrases fail in different places, so hybrid retrieval can combine both lists. Toy similarity, not a production embedding model, and explicit teaching fusion methods.'
    }));
    root.appendChild(el('div', { class: 'controls' }, presets));
    root.appendChild(el('div', { class: 'controls' },
      el('label', { text: 'Query' }, queryInput),
      el('label', { text: 'Mode' }, modeSel),
      el('label', { text: 'Fusion, used when mode is hybrid' }, fuseSel)
    ));
    root.appendChild(el('p', {
      class: 'caption-warn',
      text: 'Teaching fusion methods, not a prescribed production implementation. RRF’s k_rrf = 60 is the constant used by Cormack, Clarke, and Büttcher. It is not the nearest-neighbour k. Presets use hand-assigned toy vectors. Other typed queries are mapped with a keyword list onto the same six concepts. No embedding API is called.'
    }));
    root.appendChild(results);

    function currentVector(text) {
      var trimmed = text.trim().toLowerCase();
      for (var i = 0; i < demo.HYBRID_PRESETS.length; i++) {
        if (demo.HYBRID_PRESETS[i].text.toLowerCase() === trimmed) return demo.HYBRID_PRESETS[i].vector.slice();
      }
      return core.keywordVector(text, demo.CONCEPT_KEYWORDS);
    }

    function render() {
      presets.forEach(function (btn) {
        var preset = demo.HYBRID_PRESETS.filter(function (p) { return p.id === btn.getAttribute('data-preset'); })[0];
        btn.setAttribute('aria-pressed', preset.text === queryInput.value ? 'true' : 'false');
      });
      var text = queryInput.value;
      var tokens = core.tokenize(text, demo.STOPWORDS);
      var bm = core.bm25(demo.DOCS, tokens, 1.2, 0.75, demo.STOPWORDS);
      var vec = core.vectorScores(demo.DOCS, currentVector(text));
      var fused = core.fuse(demo.DOCS, bm, vec, fuseSel.value);
      var byId = {};
      demo.DOCS.forEach(function (doc, i) {
        byId[doc.id] = { doc: doc, bm: bm[i], vec: vec[i], fuse: fused[i] };
      });
      clear(results);
      var tops = {
        bm25: topId(bm),
        vector: topId(vec),
        hybrid: topId(fused.map(function (r) { return { id: r.id, score: r.score }; }))
      };
      results.appendChild(el('p', {
        text: 'BM25 top: ' + titleOf(tops.bm25) + '. Toy vector top: ' + titleOf(tops.vector) + '. Hybrid top (' + (fuseSel.value === 'rrf' ? 'RRF' : 'weighted sum') + '): ' + titleOf(tops.hybrid) + '.'
      }));
      var mode = modeSel.value;
      var rows = demo.DOCS.map(function (doc) { return byId[doc.id]; });
      rows.sort(function (a, b) { return scoreOf(b, mode) - scoreOf(a, mode); });
      var table = el('table');
      table.appendChild(el('tr', {},
        el('th', { text: 'Rank' }),
        el('th', { text: 'Snippet' }),
        el('th', { text: 'Score' }),
        el('th', { text: 'Why this rank' })
      ));
      rows.forEach(function (row, index) {
        var snippet = el('td');
        snippet.appendChild(el('strong', { text: row.doc.title }));
        snippet.appendChild(document.createTextNode(' — '));
        snippet.appendChild(highlight(row.doc.text, row.bm.matched));
        table.appendChild(el('tr', {},
          el('td', { class: 'num', text: String(index + 1) }),
          snippet,
          el('td', { class: 'num', text: scoreOf(row, mode).toFixed(3) }),
          el('td', { class: 'why-cell', text: whyRank(row, mode, tokens) })
        ));
      });
      results.appendChild(el('div', { class: 'table-scroll' }, table));
      if (!tokens.length) {
        results.appendChild(el('p', { text: 'The query has no content tokens after the small stopword list, so BM25 cannot match.' }));
      }
    }

    function titleOf(id) {
      var doc = demo.DOCS.filter(function (d) { return d.id === id; })[0];
      return doc ? doc.title : 'none';
    }

    presets.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var preset = demo.HYBRID_PRESETS.filter(function (p) { return p.id === btn.getAttribute('data-preset'); })[0];
        queryInput.value = preset.text;
        render();
      });
    });
    queryInput.addEventListener('input', render);
    modeSel.addEventListener('change', render);
    fuseSel.addEventListener('change', render);
    render();
  }

  function topId(rows) {
    var best = null;
    rows.forEach(function (row) {
      if (!best || row.score > best.score) best = row;
    });
    return best && best.score > 0 ? best.id : null;
  }

  function scoreOf(row, mode) {
    if (mode === 'bm25') return row.bm.score;
    if (mode === 'vector') return row.vec.score;
    return row.fuse.score;
  }

  function whyRank(row, mode, tokens) {
    var lexical = row.bm.matched.length
      ? 'Exact tokens in common: ' + row.bm.matched.join(', ') + '.'
      : 'No exact content-token overlap with this snippet.';
    var vector = 'Toy cosine ' + row.vec.score.toFixed(3) + '.';
    if (mode === 'bm25') {
      return lexical + (row.bm.score === 0 ? ' BM25 score is 0, so this list does not vote for it.' : ' BM25 uses that overlap.');
    }
    if (mode === 'vector') {
      return vector + ' Hand-assigned concepts, not an embedding model. ' + lexical;
    }
    var fusion = row.fuse.bmRank || row.fuse.vecRank
      ? 'RRF uses lexical rank ' + (row.fuse.bmRank || 'none') + ' and vector rank ' + (row.fuse.vecRank || 'none') + ', each as 1/(60+rank). Weighted sum uses min-max normalised scores at half weight each.'
      : 'Neither list scored this snippet above zero, so fusion does not promote it.';
    return lexical + ' ' + vector + ' ' + fusion;
  }

  function highlight(text, tokens) {
    var frag = document.createDocumentFragment();
    var set = {};
    (tokens || []).forEach(function (tok) { set[tok] = true; });
    var parts = text.match(/[A-Za-z0-9]+|[^A-Za-z0-9]+/g) || [text];
    parts.forEach(function (part) {
      var key = part.toLowerCase().replace(/['’]/g, '');
      if (set[key]) frag.appendChild(el('mark', { text: part }));
      else frag.appendChild(document.createTextNode(part));
    });
    return frag;
  }

  /* ---------- Generic evaluation-planning practice ---------- */

  function initEval(root) {
    var metric = el('select', { 'aria-label': 'Metric to practise' });
    [['recall', 'recall@k'], ['precision', 'precision@k'], ['hit', 'hit rate@k'], ['mrr', 'MRR'], ['index', 'index recall@k']].forEach(function (pair) {
      metric.appendChild(el('option', { value: pair[0], text: pair[1] }));
    });
    var queries = el('input', { type: 'number', min: '1', max: '10000', value: '50', 'aria-label': 'Practice query-set size' });
    var k = el('input', { type: 'number', min: '1', max: '100', value: '5', 'aria-label': 'Practice cutoff k' });
    var judge = el('input', { type: 'text', placeholder: 'e.g. two independent reviewers', 'aria-label': 'Practice relevance-labelling process' });
    var unit = el('select', { 'aria-label': 'Practice retrieval unit' });
    [['passage', 'Passage'], ['chunk', 'Chunk'], ['document', 'Document']].forEach(function (pair) {
      unit.appendChild(el('option', { value: pair[0], text: pair[1] }));
    });
    var track = el('div', { class: 'talk-track', 'aria-live': 'polite' });

    root.appendChild(el('h3', { text: 'Practice evaluation-planning card' }));
    root.appendChild(el('p', {
      class: 'teach-line',
      text: 'Local only: nothing is saved or sent. Choose a synthetic study design and check that the metric and cutoff are defined. This card does not calculate a retrieval score.'
    }));
    root.appendChild(el('div', { class: 'confirmed' },
      el('strong', { text: 'Synthetic example' }),
      el('p', { text: 'If a query has four relevant passages and two are retrieved in the top five, recall@5 is 2/4 = 0.5. That is a worked calculation, not a measured system result.' })
    ));
    root.appendChild(el('div', { class: 'controls' },
      el('label', { text: 'Metric' }, metric),
      el('label', { text: 'Query-set size' }, queries),
      el('label', { text: 'Cutoff k' }, k),
      el('label', { text: 'Retrieval unit' }, unit),
      el('label', { text: 'Relevance-labelling process' }, judge)
    ));
    root.appendChild(el('h4', { text: 'Draft evaluation plan' }));
    root.appendChild(track);

    function render() {
      var n = Math.max(1, Math.round(Number(queries.value) || 1));
      var cutoff = Math.max(1, Math.round(Number(k.value) || 1));
      var process = judge.value.trim() || 'a documented relevance-review process';
      var unitName = unit.options[unit.selectedIndex].text.toLowerCase();
      var definitions = {
        recall: 'For each query, divide relevant ' + unitName + 's in the top ' + cutoff + ' by all relevant ' + unitName + 's, then average across the query set.',
        precision: 'For each query, divide relevant ' + unitName + 's in the top ' + cutoff + ' by ' + cutoff + ', then average across the query set.',
        hit: 'Record one when at least one relevant ' + unitName + ' appears in the top ' + cutoff + ', otherwise zero; average across the query set.',
        mrr: 'For each query, take the reciprocal rank of the first relevant ' + unitName + ' within the top ' + cutoff + ', or zero if none appears; average across the query set.',
        index: 'Compare ANN neighbours with exhaustive kNN over the same vectors at k = ' + cutoff + '. This evaluates approximation, not relevance to a user.'
      };
      track.textContent = 'Synthetic plan: assemble ' + n + ' representative queries with ' + unitName + '-level labels created using ' + process + '. Use ' + metric.options[metric.selectedIndex].text + '. ' + definitions[metric.value] + ' Report the corpus version, index configuration, missing-label handling, and aggregation. Evaluate answer groundedness separately.';
    }

    [metric, queries, k, unit, judge].forEach(function (node) {
      node.addEventListener('input', render);
      node.addEventListener('change', render);
    });
    render();
  }

  document.addEventListener('DOMContentLoaded', function () {
    var ready = window.HNSWDemo && window.HNSWCore;
    var search = document.getElementById('w-search');
    if (search && ready) initSearch(search);
    var params = document.getElementById('w-params');
    if (params && ready) initParams(params);
    var scale = document.getElementById('w-scale');
    if (scale && ready) initScale(scale);
    var hybrid = document.getElementById('w-hybrid');
    if (hybrid && ready) initHybrid(hybrid);
    var cards = document.querySelectorAll('.eval-card');
    for (var i = 0; i < cards.length; i++) {
      if (!cards[i].id) cards[i].id = 'eval-card-' + i;
      initEval(cards[i]);
    }
  });
})();
