/* Toy data for the HNSW interview-study widgets.
   Fictional points and IT snippets. Not Stanley's documents, not a Foundry IQ
   index, and not the helpdesk stack. */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HNSWDemo = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  var POINTS = [
    { id: 'A', x: 1.0, y: 8.0, maxLevel: 2 },
    { id: 'B', x: 5.0, y: 8.0, maxLevel: 1 },
    { id: 'C', x: 9.0, y: 8.0, maxLevel: 0 },
    { id: 'D', x: 2.0, y: 5.0, maxLevel: 1 },
    { id: 'E', x: 5.0, y: 5.5, maxLevel: 0 },
    { id: 'F', x: 8.0, y: 5.0, maxLevel: 1 },
    { id: 'G', x: 2.0, y: 2.0, maxLevel: 0 },
    { id: 'H', x: 5.0, y: 2.5, maxLevel: 0 },
    { id: 'I', x: 8.0, y: 2.0, maxLevel: 0 },
    { id: 'J', x: 6.5, y: 3.5, maxLevel: 0 },
    { id: 'T', x: 7.2, y: 3.85, maxLevel: 0 }
  ];

  /* Undirected. Layer 2 is the single node A and has no edges.
     T is not linked to I or to J. I is reached from F via J. */
  var EDGE_LIST = {
    1: [['A', 'B'], ['A', 'D'], ['B', 'F']],
    0: [
      ['A', 'B'], ['A', 'D'], ['B', 'C'], ['B', 'E'], ['B', 'F'],
      ['C', 'F'], ['D', 'E'], ['D', 'G'], ['E', 'F'], ['E', 'H'],
      ['F', 'T'], ['F', 'J'], ['G', 'H'], ['H', 'J'], ['J', 'I'],
      ['T', 'E']
    ]
  };

  var CANONICAL_QUERY = { x: 7.5, y: 2.8, label: 'Canonical Q (7.5, 2.8)' };

  var QUERY_PRESETS = [
    CANONICAL_QUERY,
    { x: 2.0, y: 7.2, label: 'Near the upper layer (2.0, 7.2)' },
    { x: 2.2, y: 1.8, label: 'Near G (2.2, 1.8)' }
  ];

  /* Canned 40-point set: five clusters, fixed offsets. Not random at runtime. */
  var CLUSTER_CENTRES = [
    [1.2, 1.2], [1.2, 7.6], [7.8, 1.2], [7.8, 7.6], [4.5, 4.4]
  ];
  var CLUSTER_OFFSETS = [
    [-0.55, -0.35], [0.15, -0.5], [0.6, -0.1], [-0.4, 0.25],
    [0.35, 0.45], [-0.1, 0.6], [0.5, 0.15], [-0.65, -0.05]
  ];

  function fortyPoints() {
    var pts = [];
    var n = 0;
    for (var c = 0; c < CLUSTER_CENTRES.length; c++) {
      for (var k = 0; k < CLUSTER_OFFSETS.length; k++) {
        pts.push({
          id: 'p' + n,
          x: Math.round((CLUSTER_CENTRES[c][0] + CLUSTER_OFFSETS[k][0]) * 100) / 100,
          y: Math.round((CLUSTER_CENTRES[c][1] + CLUSTER_OFFSETS[k][1]) * 100) / 100
        });
        n++;
      }
    }
    return pts;
  }

  var FORTY_QUERY = { x: 6.4, y: 3.3, label: 'Canned query (6.4, 3.3)' };

  function fortyQueries() {
    var qs = [FORTY_QUERY];
    var grid = [1.5, 4.5, 7.5];
    for (var i = 0; i < grid.length; i++) {
      for (var j = 0; j < grid.length; j++) {
        qs.push({ x: grid[i], y: grid[j] });
      }
    }
    return qs;
  }

  var ELEVEN_QUERIES = [
    CANONICAL_QUERY,
    { x: 2.0, y: 7.2 },
    { x: 2.2, y: 1.8 },
    { x: 8.5, y: 7.5 },
    { x: 5.0, y: 5.0 },
    { x: 6.8, y: 2.4 },
    { x: 3.5, y: 3.5 }
  ];

  /* Six fictional IT snippets. Toy concept vectors are hand-assigned.
     Order: access, vpn, hardware, outlook, wifi, mfa. */
  var DOCS = [
    {
      id: 'd1',
      title: 'Password reset',
      text: 'Password reset via the self-service portal. The Identity team owns tickets with the prefix INC, including ticket INC004821. Follow the password reset procedure when a person cannot sign in.',
      vector: [0.92, 0.02, 0.0, 0.0, 0.0, 0.12]
    },
    {
      id: 'd2',
      title: 'VPN error 809',
      text: 'VPN error 809: check the split-tunnel setting and the client version before escalating the ticket.',
      vector: [0.04, 0.96, 0.0, 0.0, 0.08, 0.0]
    },
    {
      id: 'd3',
      title: 'New laptop',
      text: 'Request a new laptop in ServiceNow from the hardware catalogue. Managers approve hardware requests.',
      vector: [0.0, 0.0, 0.98, 0.02, 0.0, 0.0]
    },
    {
      id: 'd4',
      title: 'Outlook 2409',
      text: 'Outlook crashes after a client update. Known issue in KB article Outlook 2409. Reinstall the add-in and restart Outlook.',
      vector: [0.06, 0.0, 0.08, 0.96, 0.0, 0.04]
    },
    {
      id: 'd5',
      title: 'Guest Wi-Fi',
      text: 'Guest Wi-Fi for visitors. A sponsor must submit the visitor form before guest access is issued.',
      vector: [0.05, 0.12, 0.0, 0.0, 0.97, 0.0]
    },
    {
      id: 'd6',
      title: 'Authenticator enrolment',
      text: 'Multi-factor authentication: authenticator app enrolment steps. The user scans a QR code and confirms the sign-in prompt.',
      vector: [0.22, 0.0, 0.0, 0.02, 0.0, 0.93]
    }
  ];

  var CONCEPT_KEYWORDS = [
    ['password', 'reset', 'account', 'signin', 'login', 'locked', 'identity', 'portal', 'sign'],
    ['vpn', '809', 'error', 'tunnel', 'split', 'client', 'network'],
    ['laptop', 'hardware', 'servicenow', 'catalogue', 'catalog', 'computer'],
    ['outlook', 'email', 'crash', 'crashes', '2409', 'kb'],
    ['wifi', 'wi-fi', 'guest', 'visitor', 'wireless'],
    ['mfa', 'multifactor', 'authenticator', 'enrolment', 'enrollment', 'factor']
  ];

  var HYBRID_PRESETS = [
    {
      id: 'err',
      label: 'error 809',
      text: 'error 809',
      vector: [0.04, 0.98, 0.0, 0.0, 0.05, 0.0]
    },
    {
      id: 'para',
      label: "I can't get into my account",
      text: "I can't get into my account",
      vector: [0.95, 0.0, 0.0, 0.04, 0.0, 0.18]
    },
    {
      id: 'inc',
      label: 'INC004821 password',
      text: 'INC004821 password',
      vector: [0.90, 0.0, 0.0, 0.0, 0.0, 0.08]
    }
  ];

  var STOPWORDS = {
    a: 1, an: 1, the: 1, and: 1, or: 1, of: 1, to: 1, in: 1, on: 1, for: 1,
    with: 1, via: 1, from: 1, before: 1, after: 1, when: 1, is: 1, are: 1,
    be: 1, by: 1, at: 1, it: 1, its: 1, this: 1, that: 1, i: 1, my: 1,
    into: 1, get: 1, cannot: 1, can: 1
  };

  function handGraph() {
    var points = {};
    POINTS.forEach(function (p) {
      points[p.id] = { id: p.id, x: p.x, y: p.y, maxLevel: p.maxLevel };
    });
    var neighbors = [{}, {}, {}];
    Object.keys(points).forEach(function (id) {
      neighbors[0][id] = [];
      if (points[id].maxLevel >= 1) neighbors[1][id] = [];
      if (points[id].maxLevel >= 2) neighbors[2][id] = [];
    });
    Object.keys(EDGE_LIST).forEach(function (layerKey) {
      var layer = Number(layerKey);
      EDGE_LIST[layer].forEach(function (e) {
        neighbors[layer][e[0]].push(e[1]);
        neighbors[layer][e[1]].push(e[0]);
      });
    });
    [0, 1, 2].forEach(function (layer) {
      Object.keys(neighbors[layer]).forEach(function (id) {
        neighbors[layer][id].sort();
      });
    });
    return {
      points: points,
      neighbors: neighbors,
      enterPoint: 'A',
      enterLevel: 2,
      kind: 'hand-built teaching graph'
    };
  }

  return {
    POINTS: POINTS,
    CANONICAL_QUERY: CANONICAL_QUERY,
    QUERY_PRESETS: QUERY_PRESETS,
    fortyPoints: fortyPoints,
    FORTY_QUERY: FORTY_QUERY,
    fortyQueries: fortyQueries,
    ELEVEN_QUERIES: ELEVEN_QUERIES,
    DOCS: DOCS,
    CONCEPT_KEYWORDS: CONCEPT_KEYWORDS,
    HYBRID_PRESETS: HYBRID_PRESETS,
    STOPWORDS: STOPWORDS,
    handGraph: handGraph
  };
});
