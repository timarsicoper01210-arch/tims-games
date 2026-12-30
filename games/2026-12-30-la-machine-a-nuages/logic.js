(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Fusion = factory();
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

  function shuffle(list, seed) {
    var rand = rng(String(seed));
    var out = list.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    return out;
  }

  // les deux sens d'un couple donnent la meme cle
  function pairKey(a, b) { return a < b ? a + '|' + b : b + '|' + a; }

  function baseItems(recipes) {
    var produced = {};
    recipes.forEach(function (r) { produced[r.result] = true; });
    var out = [];
    recipes.forEach(function (r) {
      [r.a, r.b].forEach(function (v) {
        if (!produced[v] && out.indexOf(v) === -1) out.push(v);
      });
    });
    return out;
  }

  function createGame(recipes) {
    var recipeOf = {}, done = {}, owned = {}, found = 0;
    recipes.forEach(function (r) { recipeOf[pairKey(r.a, r.b)] = r.result; });
    baseItems(recipes).forEach(function (v) { owned[v] = true; });
    return {
      items: function () { return Object.keys(owned); },
      combine: function (a, b) {
        if (a === b || !owned[a] || !owned[b]) return { result: 'invalid' };
        var k = pairKey(a, b);
        if (!recipeOf[k]) return { result: 'none' };
        if (done[k]) return { result: 'known', item: recipeOf[k] };
        done[k] = true;
        owned[recipeOf[k]] = true;
        found += 1;
        return { result: 'new', item: recipeOf[k] };
      },
      foundCount: function () { return found; },
      isComplete: function () { return found === recipes.length; },
      plan: function () {
        var have = {};
        Object.keys(owned).forEach(function (v) { have[v] = true; });
        var left = recipes.filter(function (r) { return !done[pairKey(r.a, r.b)]; });
        var order = [];
        while (left.length) {
          var pick = -1;
          for (var i = 0; i < left.length; i++) {
            if (have[left[i].a] && have[left[i].b]) { pick = i; break; }
          }
          if (pick === -1) break;
          var r = left.splice(pick, 1)[0];
          have[r.result] = true;
          order.push(r);
        }
        return order;
      },
    };
  }

  return { shuffle: shuffle, baseItems: baseItems, createGame: createGame };
});
