(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Pioche = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  function counts(word) {
    var c = {};
    for (var i = 0; i < word.length; i++) c[word[i]] = (c[word[i]] || 0) + 1;
    return c;
  }

  function poolFor(words) {
    var max = {};
    words.forEach(function (w) {
      var c = counts(w);
      Object.keys(c).forEach(function (k) { if (!max[k] || c[k] > max[k]) max[k] = c[k]; });
    });
    var out = [];
    Object.keys(max).sort().forEach(function (k) {
      for (var i = 0; i < max[k]; i++) out.push(k);
    });
    return out;
  }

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

  function shuffled(arr, seed) {
    var rand = rng(String(seed));
    var out = arr.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    return out;
  }

  function matchState(words, found, str) {
    var word = null;
    var prefix = false;
    words.forEach(function (w) {
      if (found[w]) return;
      if (w === str) word = w;
      else if (str.length && w.indexOf(str) === 0) prefix = true;
    });
    return { word: word, prefix: prefix };
  }

  function createGame(words) {
    var found = {};
    var n = 0;
    return {
      submit: function (str) {
        if (!str || words.indexOf(str) === -1) return 'no';
        if (found[str]) return 'already';
        found[str] = true;
        n += 1;
        return 'ok';
      },
      found: function () { return found; },
      count: function () { return n; },
      isComplete: function () { return n === words.length; },
    };
  }

  return { poolFor: poolFor, shuffled: shuffled, matchState: matchState, createGame: createGame };
});
