(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Chemin = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var COLS = 4, ROWS = 4;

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

  function isStep(a, b, cols) {
    var dx = Math.abs((a % cols) - (b % cols));
    var dy = Math.abs(Math.floor(a / cols) - Math.floor(b / cols));
    return dx + dy === 1;
  }

  function buildPath(rand, cols, rows) {
    var col = Math.floor(rand() * cols);
    var path = [];
    for (var row = 0; row < rows; row++) {
      path.push(row * cols + col);
      if (row === rows - 1) break;
      if (rand() < 0.55) {
        var dir = rand() < 0.5 ? -1 : 1;
        var next = col + dir;
        if (next >= 0 && next < cols) {
          col = next;
          path.push(row * cols + col);
        }
      }
    }
    return path;
  }

  function buildBoard(content, seed) {
    var rand = rng(String(seed));
    var path = buildPath(rand, COLS, ROWS);
    var onPath = {};
    path.forEach(function (i) { onPath[i] = true; });
    var cells = [];
    for (var i = 0; i < COLS * ROWS; i++) {
      var good = !!onPath[i];
      var list = good ? content.good : content.bad;
      cells.push({ value: list[Math.floor(rand() * list.length)], good: good });
    }
    return { cols: COLS, rows: ROWS, cells: cells, path: path };
  }

  function createGame(board) {
    var walked = [];
    var wrong = {};
    var lastRow = board.cols * (board.rows - 1);
    return {
      tap: function (i) {
        if (walked.indexOf(i) !== -1) return { result: 'ignored' };
        if (walked.length === 0) {
          if (i >= board.cols) return { result: 'ignored' };
        } else if (!isStep(walked[walked.length - 1], i, board.cols)) {
          return { result: 'ignored' };
        }
        if (!board.cells[i].good) {
          wrong[i] = true;
          var cleared = walked;
          walked = [];
          return { result: 'wrong', cleared: cleared };
        }
        walked.push(i);
        return { result: i >= lastRow ? 'win' : 'step', step: walked.length };
      },
      isWrong: function (i) { return !!wrong[i]; },
      isComplete: function () { return walked.length > 0 && walked[walked.length - 1] >= lastRow; },
      nextCell: function () {
        if (walked.length === 0) return board.path[0];
        return board.path[board.path.indexOf(walked[walked.length - 1]) + 1];
      },
    };
  }

  return { buildBoard: buildBoard, createGame: createGame, isStep: isStep };
});
