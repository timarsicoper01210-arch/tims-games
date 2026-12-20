(function () {
  var SIZE = 3;
  var game, cells, status, done = false;

  GF.start(function (content, root) {
    var puzzle = Lampes.buildPuzzle(SIZE, content.date + content.title, 5);
    game = Lampes.createGame(puzzle.lit, SIZE, puzzle.solution);

    var rule = document.createElement('p');
    rule.className = 'lp-rule';
    rule.textContent = "Touche une lampe : elle s'inverse, ses voisines aussi. Allume-les toutes !";

    var grid = document.createElement('div');
    grid.className = 'lp-grid';
    cells = content.cells.map(function (symbol, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lp-cell';
      b.textContent = symbol;
      b.onclick = function () { tap(i); };
      grid.appendChild(b);
      return b;
    });

    status = document.createElement('p');
    status.className = 'lp-status';

    var hint = document.createElement('button');
    hint.className = 'gf-link';
    hint.textContent = '💡 Montrer une lampe à toucher';
    hint.onclick = function () {
      var need = game.needed();
      if (!need.length || !GF.requestHint()) return;
      var k = need[0];
      cells[k].classList.add('hint');
      setTimeout(function () { cells[k].classList.remove('hint'); }, 1500);
    };

    root.append(rule, grid, status, hint);
    paint();
  });

  function paint() {
    var lit = game.lit();
    for (var i = 0; i < cells.length; i++) {
      cells[i].classList.toggle('on', lit[i]);
      cells[i].classList.toggle('off', !lit[i]);
    }
    status.textContent = 'Lampes allumées : ' + game.onCount() + ' / ' + cells.length;
  }

  function tap(i) {
    if (done) return;
    game.tap(i);
    paint();
    if (game.isComplete()) {
      done = true;
      GF.finish({ found: cells.length, total: cells.length });
    }
  }

  window.__bot = {
    play: async function (o) {
      var d = (o && o.stepDelayMs) || 0;
      var plan = game.needed();
      for (var k = 0; k < plan.length; k++) {
        if (k === plan.length - 1 && o && o.beforeFinalMove) { try { await o.beforeFinalMove(); } catch (e) {} }
        cells[plan[k]].click();
        await GF.sleep(d);
      }
    },
  };
})();
