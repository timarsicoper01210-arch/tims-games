(function () {
  var game, recipes, grid, countEl, msgEl, buttons = {}, sel = null;

  GF.start(function (content, root) {
    recipes = content.recipes;
    game = Fusion.createGame(recipes);

    countEl = document.createElement('p');
    countEl.className = 'fu-count';

    grid = document.createElement('div');
    grid.className = 'fu-grid';
    Fusion.shuffle(game.items(), content.date + content.title).forEach(add);

    msgEl = document.createElement('p');
    msgEl.className = 'fu-msg';
    msgEl.textContent = 'Touche deux éléments pour les fusionner.';

    var hint = document.createElement('button');
    hint.className = 'gf-link';
    hint.textContent = '💡 Souffler une fusion';
    hint.onclick = function () {
      var plan = game.plan();
      if (!plan.length || !GF.requestHint()) return;
      msgEl.textContent = 'Essaie ' + plan[0].a + ' + ' + plan[0].b;
    };

    root.append(countEl, grid, msgEl, hint);
    update();
  });

  function add(value) {
    var b = document.createElement('button');
    b.className = 'fu-item';
    b.textContent = value;
    b.setAttribute('data-item', value);
    b.onclick = function () { pick(value); };
    buttons[value] = b;
    grid.appendChild(b);
    return b;
  }

  function update() {
    countEl.textContent = 'Fusions : ' + game.foundCount() + ' / ' + recipes.length;
  }

  function pick(value) {
    if (sel === value) {
      buttons[value].classList.remove('sel');
      sel = null;
      return;
    }
    if (sel === null) {
      sel = value;
      buttons[value].classList.add('sel');
      return;
    }
    var first = sel;
    sel = null;
    buttons[first].classList.remove('sel');
    var r = game.combine(first, value);
    if (r.result === 'new') {
      add(r.item).classList.add('new');
      msgEl.textContent = first + ' + ' + value + ' = ' + r.item;
      update();
      if (game.isComplete()) GF.finish({ found: game.foundCount(), total: recipes.length });
    } else if (r.result === 'known') {
      msgEl.textContent = 'Déjà fusionné : ' + r.item;
    } else {
      msgEl.textContent = 'Ces deux-là ne donnent rien…';
      buttons[value].classList.add('bad');
      setTimeout(function () { buttons[value].classList.remove('bad'); }, 400);
    }
  }

  window.__bot = {
    play: async function (o) {
      var d = (o && o.stepDelayMs) || 0;
      var order = game.plan();
      for (var i = 0; i < order.length; i++) {
        if (i === order.length - 1 && o && o.beforeFinalMove) {
          try { await o.beforeFinalMove(); } catch (e) {}
        }
        buttons[order[i].a].click();
        await GF.sleep(d);
        buttons[order[i].b].click();
        await GF.sleep(d);
      }
    },
  };
})();
