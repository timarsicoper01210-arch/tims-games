(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Lampes = factory();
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

  function targets(i, size) {
    var r = Math.floor(i / size), c = i % size, out = [i];
    if (r > 0) out.push(i - size);
    if (r < size - 1) out.push(i + size);
    if (c > 0) out.push(i - 1);
    if (c < size - 1) out.push(i + 1);
    return out;
  }

  function toggle(lit, i, size) {
    var t = targets(i, size);
    for (var k = 0; k < t.length; k++) lit[t[k]] = !lit[t[k]];
    return lit;
  }

  // shortcut: distinct taps only guarantee an unsolved board on 3x3 (invertible),
  // upgrade with a real solver before using a 4x4 or bigger grid.
  function buildPuzzle(size, seed, taps) {
    var rand = rng(String(seed));
    var n = size * size, lit = [], used = {}, order = [], guard = 0;
    for (var i = 0; i < n; i++) lit.push(true);
    while (order.length < taps && guard < 500) {
      guard++;
      var p = Math.floor(rand() * n);
      if (used[p]) continue;
      used[p] = true;
      order.push(p);
      toggle(lit, p, size);
    }
    order.sort(function (a, b) { return a - b; });
    return { lit: lit, solution: order };
  }

  function createGame(lit, size, solution) {
    var state = lit.slice();
    var need = {};
    for (var i = 0; i < solution.length; i++) need[solution[i]] = true;
    function count() {
      var c = 0;
      for (var k = 0; k < state.length; k++) if (state[k]) c++;
      return c;
    }
    return {
      tap: function (i) {
        toggle(state, i, size);
        if (need[i]) delete need[i]; else need[i] = true;
        return state.slice();
      },
      lit: function () { return state.slice(); },
      onCount: count,
      needed: function () {
        return Object.keys(need).map(Number).sort(function (a, b) { return a - b; });
      },
      isComplete: function () { return count() === state.length; },
    };
  }

  return { targets: targets, toggle: toggle, buildPuzzle: buildPuzzle, createGame: createGame };
});
