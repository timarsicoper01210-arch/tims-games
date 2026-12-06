(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.QuiSuisJe = factory();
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

  function buildRounds(enigmes, seed) {
    var rand = rng(String(seed));
    return enigmes.map(function (e) {
      var options = [e.reponse, e.piege1, e.piege2];
      for (var i = options.length - 1; i > 0; i--) {
        var j = Math.floor(rand() * (i + 1));
        var tmp = options[i]; options[i] = options[j]; options[j] = tmp;
      }
      return { clues: [e.indice1, e.indice2, e.indice3], reponse: e.reponse, options: options };
    });
  }

  function createGame(rounds) {
    var index = 0, shown = 1, clean = true, solved = 0, over = false;
    return {
      round: function () { return over ? null : rounds[index]; },
      roundIndex: function () { return index; },
      shownClues: function () { return shown; },
      revealClue: function () {
        if (over || shown >= rounds[index].clues.length) return false;
        shown += 1;
        return true;
      },
      answer: function (value) {
        if (over) return { result: 'ignored' };
        if (value !== rounds[index].reponse) {
          clean = false;
          var opened = shown < rounds[index].clues.length;
          if (opened) shown += 1;
          return { result: 'wrong', opened: opened };
        }
        if (clean) solved += 1;
        if (index + 1 >= rounds.length) { over = true; return { result: 'win' }; }
        index += 1;
        shown = 1;
        clean = true;
        return { result: 'next' };
      },
      solved: function () { return solved; },
      total: function () { return rounds.length; },
      isComplete: function () { return over; },
    };
  }

  return { buildRounds: buildRounds, createGame: createGame };
});
