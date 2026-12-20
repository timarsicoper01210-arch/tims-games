(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CompteJuste = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var SIZES = [2, 3, 4];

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

  function total(items, picked) {
    return picked.reduce(function (s, i) { return s + items[i].price; }, 0);
  }

  // every price is > 0, so no strict subset of a solution can reach its target
  function buildRounds(items, seed) {
    var rand = rng(String(seed));
    return SIZES.map(function (size) {
      var idx = items.map(function (_, i) { return i; });
      for (var i = idx.length - 1; i > 0; i--) {
        var j = Math.floor(rand() * (i + 1));
        var tmp = idx[i]; idx[i] = idx[j]; idx[j] = tmp;
      }
      var solution = idx.slice(0, Math.min(size, items.length)).sort(function (a, b) { return a - b; });
      return { target: total(items, solution), solution: solution };
    });
  }

  return { buildRounds: buildRounds, total: total };
});
