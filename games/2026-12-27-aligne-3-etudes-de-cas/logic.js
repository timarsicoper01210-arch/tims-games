(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Aligne = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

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

  function shuffle(list, rand) {
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var tmp = list[i]; list[i] = list[j]; list[j] = tmp;
    }
    return list;
  }

  // Exactly 3 good items are placed, all on one line: the grid always has a single winning line.
  function buildGrid(good, bad, seed) {
    var rand = rng(String(seed));
    var line = LINES[Math.floor(rand() * LINES.length)];
    var g = shuffle(good.slice(), rand);
    var b = shuffle(bad.slice(), rand);
    var cells = [];
    for (var i = 0; i < 9; i++) cells.push(null);
    for (var k = 0; k < 3; k++) cells[line[k]] = { value: g[k], ok: true };
    var n = 0;
    for (var j = 0; j < 9; j++) if (!cells[j]) cells[j] = { value: b[n++], ok: false };
    return { cells: cells, line: line.slice() };
  }

  function createGame(cells) {
    var marks = {};

    function winningLine() {
      for (var i = 0; i < LINES.length; i++) {
        var l = LINES[i];
        if (marks[l[0]] === 'ok' && marks[l[1]] === 'ok' && marks[l[2]] === 'ok') return l.slice();
      }
      return null;
    }

    function count(kind) {
      var n = 0;
      for (var k in marks) if (marks[k] === kind) n++;
      return n;
    }

    return {
      tap: function (i) {
        if (marks[i]) return { result: 'ignored' };
        marks[i] = cells[i].ok ? 'ok' : 'bad';
        return { result: marks[i] };
      },
      found: function () { return count('ok'); },
      errors: function () { return count('bad'); },
      winningLine: winningLine,
      isComplete: function () { return winningLine() !== null; },
    };
  }

  return { LINES: LINES, buildGrid: buildGrid, createGame: createGame };
});
