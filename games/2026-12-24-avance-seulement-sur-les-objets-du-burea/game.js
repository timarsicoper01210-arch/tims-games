(function () {
  var board, game, cells;

  GF.start(function (content, root) {
    board = Chemin.buildBoard(content, content.date + content.title);
    game = Chemin.createGame(board);

    var rule = document.createElement('p');
    rule.className = 'ch-rule';
    rule.textContent = 'Ne marche que sur : ' + content.rule;

    var legend = document.createElement('p');
    legend.className = 'ch-legend';
    legend.textContent = 'Départ : une case du haut, puis de voisine en voisine jusqu\u2019en bas. Une erreur et tu repars du haut.';

    var grid = document.createElement('div');
    grid.className = 'ch-grid';
    cells = board.cells.map(function (c, i) {
      var b = document.createElement('button');
      b.className = 'ch-cell';
      b.textContent = c.value;
      b.onclick = function () { tap(i); };
      grid.appendChild(b);
      return b;
    });

    var hint = document.createElement('button');
    hint.className = 'gf-link';
    hint.textContent = '💡 Montrer la case suivante';
    hint.onclick = function () {
      var next = game.nextCell();
      if (next === undefined || game.isComplete() || !GF.requestHint()) return;
      cells[next].classList.add('peek');
      setTimeout(function () { cells[next].classList.remove('peek'); }, 1200);
    };

    root.append(rule, legend, grid, hint);
  });

  function tap(i) {
    if (game.isComplete()) return;
    var r = game.tap(i);
    if (r.result === 'ignored') return;
    if (r.result === 'wrong') {
      cells[i].classList.add('wrong');
      r.cleared.forEach(function (k) { cells[k].classList.remove('walk'); });
      return;
    }
    cells[i].classList.add('walk');
    if (r.result === 'win') GF.finish({ found: board.rows, total: board.rows });
  }

  window.__bot = {
    play: async function (o) {
      var d = (o && o.stepDelayMs) || 0;
      for (var k = 0; k < board.path.length; k++) {
        if (k === board.path.length - 1 && o && o.beforeFinalMove) {
          try { await o.beforeFinalMove(); } catch (e) {}
        }
        cells[board.path[k]].click();
        await GF.sleep(d);
      }
    },
  };
})();
