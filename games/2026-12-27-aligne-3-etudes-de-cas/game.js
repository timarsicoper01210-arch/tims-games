(function () {
  var board, game, cells, status, done = false;

  GF.start(function (content, root) {
    board = Aligne.buildGrid(content.good, content.bad, content.date + content.title);
    game = Aligne.createGame(board.cells);

    var rule = document.createElement('p');
    rule.className = 'al-rule';
    rule.textContent = 'Aligne 3 cases : ' + content.rule;

    var grid = document.createElement('div');
    grid.className = 'al-grid';
    cells = board.cells.map(function (c, i) {
      var b = document.createElement('button');
      b.className = 'al-cell';
      b.textContent = c.value;
      b.onclick = function () { tap(i); };
      grid.appendChild(b);
      return b;
    });

    status = document.createElement('p');
    status.className = 'al-status';

    var hint = document.createElement('button');
    hint.className = 'gf-link';
    hint.textContent = '💡 Montrer une bonne case';
    hint.onclick = function () {
      var idx = board.line.find(function (p) { return !cells[p].classList.contains('ok'); });
      if (idx === undefined || !GF.requestHint()) return;
      cells[idx].classList.add('peek');
      setTimeout(function () { cells[idx].classList.remove('peek'); }, 1200);
    };

    root.append(rule, grid, status, hint);
    update();
  });

  function update() {
    status.textContent = 'Bonnes cases : ' + game.found() + '/3 · Erreurs : ' + game.errors();
  }

  function tap(i) {
    if (done) return;
    var r = game.tap(i);
    if (r.result === 'ignored') return;
    cells[i].classList.add(r.result);
    cells[i].disabled = true;
    update();
    var line = game.winningLine();
    if (line) {
      done = true;
      line.forEach(function (p) { cells[p].classList.add('win'); });
      GF.finish({ found: 3, total: 3 });
    }
  }

  window.__bot = {
    play: async function (o) {
      var d = (o && o.stepDelayMs) || 0;
      var decoy = board.cells.findIndex(function (c) { return !c.ok; });
      if (decoy !== -1) {
        cells[decoy].click();
        await GF.sleep(d);
      }
      for (var i = 0; i < board.line.length; i++) {
        if (i === board.line.length - 1 && o && o.beforeFinalMove) {
          try { await o.beforeFinalMove(); } catch (e) {}
        }
        cells[board.line[i]].click();
        await GF.sleep(d);
      }
    },
  };
})();
