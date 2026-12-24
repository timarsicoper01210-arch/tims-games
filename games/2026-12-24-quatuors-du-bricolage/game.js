(function () {
  var GROUPS, tiles, game, buttons, grid, solved, go, missLabel;

  GF.start(function (content, root) {
    GROUPS = content.groups;
    tiles = Quatuors.buildTiles(GROUPS, content.date + content.title);
    game = Quatuors.createGame(tiles);

    solved = document.createElement('div');
    solved.className = 'qt-solved';

    grid = document.createElement('div');
    grid.className = 'qt-grid';
    buttons = tiles.map(function (t) {
      var b = document.createElement('button');
      b.className = 'qt-tile';
      b.textContent = t.value;
      b.onclick = function () { tap(t.id); };
      grid.appendChild(b);
      return b;
    });

    go = document.createElement('button');
    go.className = 'qt-go';
    go.textContent = 'Valider';
    go.disabled = true;
    go.onclick = submit;
    missLabel = document.createElement('span');
    missLabel.className = 'qt-miss';
    missLabel.textContent = 'Erreurs : 0';
    var bar = document.createElement('div');
    bar.className = 'qt-bar';
    bar.append(go, missLabel);

    var hint = document.createElement('button');
    hint.className = 'gf-link';
    hint.textContent = '💡 Montrer deux éléments de la même famille';
    hint.onclick = function () {
      var g = -1;
      for (var i = 0; i < GROUPS.length; i++) { if (!game.isGroupSolved(i)) { g = i; break; } }
      if (g === -1 || !GF.requestHint()) return;
      var ids = idsOfGroup(g).slice(0, 2);
      ids.forEach(function (id) { buttons[id].classList.add('peek'); });
      setTimeout(function () {
        ids.forEach(function (id) { buttons[id].classList.remove('peek'); });
      }, 1500);
    };

    root.append(solved, grid, bar, hint);
  });

  function idsOfGroup(g) {
    return tiles.filter(function (t) { return t.group === g; }).map(function (t) { return t.id; });
  }

  function tap(id) {
    var r = game.toggle(id);
    if (r.result === 'ignored' || r.result === 'full') return;
    buttons[id].classList.toggle('sel', r.result === 'on');
    go.disabled = r.selection.length !== 4;
  }

  function submit() {
    var r = game.submit();
    if (r.result === 'incomplete') return;
    go.disabled = true;
    if (r.result === 'miss') {
      missLabel.textContent = 'Erreurs : ' + r.mistakes;
      r.ids.forEach(function (id) {
        buttons[id].classList.remove('sel');
        buttons[id].classList.add('shake');
        setTimeout(function () { buttons[id].classList.remove('shake'); }, 320);
      });
      return;
    }
    var g = GROUPS[r.group];
    var row = document.createElement('div');
    row.className = 'qt-row';
    var label = document.createElement('b');
    label.textContent = g.label;
    var list = document.createElement('span');
    list.textContent = g.items.join(' · ');
    row.append(label, list);
    solved.appendChild(row);
    r.ids.forEach(function (id) { buttons[id].remove(); });
    if (game.isComplete()) GF.finish({ found: game.groupsFound(), total: GROUPS.length });
  }

  window.__bot = {
    play: async function (o) {
      var d = (o && o.stepDelayMs) || 0;
      for (var g = 0; g < GROUPS.length; g++) {
        var ids = idsOfGroup(g);
        for (var j = 0; j < ids.length; j++) {
          buttons[ids[j]].click();
          await GF.sleep(d);
        }
        if (g === GROUPS.length - 1 && o && o.beforeFinalMove) {
          try { await o.beforeFinalMove(); } catch (e) {}
        }
        go.click();
        await GF.sleep(d);
      }
    },
  };
})();
