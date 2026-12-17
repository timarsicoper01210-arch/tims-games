(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Quatuors = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  function rng(seedStr) {
    var h = 0;
    for (var i = 0; i < seedStr.length; i++) h = (Math.imul(31, h) + seedStr.charCodeAt(i)) | 0;
    var t = h >>> 0;
    return function () {
      t = (t + 0x6d2b79f5) | 0;
      var r = Math.imul(t ^ (t >>> 15), 1 | t);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  function buildTiles(groups, seed) {
    var rand = rng(String(seed));
    var all = [];
    groups.forEach(function (g, gi) {
      g.items.forEach(function (v) { all.push({ value: v, group: gi }); });
    });
    for (var i = all.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = all[i]; all[i] = all[j]; all[j] = tmp;
    }
    return all.map(function (t, i) { return { id: i, value: t.value, group: t.group }; });
  }

  function createGame(tiles) {
    var total = tiles.reduce(function (m, t) { return Math.max(m, t.group + 1); }, 0);
    var selected = [];
    var solved = {};
    var mistakes = 0;
    function solvedCount() { return Object.keys(solved).length; }
    return {
      toggle: function (id) {
        if (solved[tiles[id].group]) return { result: 'ignored', selection: selected.slice() };
        var at = selected.indexOf(id);
        if (at >= 0) { selected.splice(at, 1); return { result: 'off', selection: selected.slice() }; }
        if (selected.length === 4) return { result: 'full', selection: selected.slice() };
        selected.push(id);
        return { result: 'on', selection: selected.slice() };
      },
      selection: function () { return selected.slice(); },
      submit: function () {
        if (selected.length !== 4) return { result: 'incomplete' };
        var ids = selected.slice();
        var g = tiles[ids[0]].group;
        var same = ids.every(function (id) { return tiles[id].group === g; });
        selected = [];
        if (!same) { mistakes += 1; return { result: 'miss', ids: ids, mistakes: mistakes }; }
        solved[g] = true;
        return { result: 'found', group: g, ids: ids };
      },
      isGroupSolved: function (g) { return !!solved[g]; },
      isComplete: function () { return solvedCount() === total; },
      groupsFound: solvedCount,
      mistakes: function () { return mistakes; },
    };
  }

  return { buildTiles: buildTiles, createGame: createGame };
});
