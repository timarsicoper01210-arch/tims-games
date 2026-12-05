(function () {
  var words, game, pool, tiles, rows, used, revealed, slotEl, validateBtn;

  GF.start(function (content, root) {
    words = content.words.slice();
    pool = Pioche.shuffled(Pioche.poolFor(words), content.date + content.title);
    game = Pioche.createGame(words);
    used = [];
    revealed = {};

    var list = document.createElement('div');
    list.className = 'pc-list';
    rows = words.map(function () {
      var r = document.createElement('div');
      r.className = 'pc-row';
      list.appendChild(r);
      return r;
    });

    slotEl = document.createElement('div');
    slotEl.className = 'pc-slot';

    var grid = document.createElement('div');
    grid.className = 'pc-pool';
    tiles = pool.map(function (letter, i) {
      var b = document.createElement('button');
      b.className = 'pc-tile';
      b.textContent = letter;
      b.onclick = function () { tap(i); };
      grid.appendChild(b);
      return b;
    });

    validateBtn = document.createElement('button');
    validateBtn.className = 'pc-btn';
    validateBtn.textContent = '✔ Valider';
    validateBtn.onclick = submit;

    var clearBtn = document.createElement('button');
    clearBtn.className = 'pc-btn';
    clearBtn.textContent = '↺ Effacer';
    clearBtn.onclick = function () { used = []; paint(); };

    var actions = document.createElement('div');
    actions.className = 'pc-actions';
    actions.append(validateBtn, clearBtn);

    var hint = document.createElement('button');
    hint.className = 'gf-link';
    hint.textContent = '💡 Révéler une lettre';
    hint.onclick = function () {
      var i = nextUnfound();
      if (i === -1 || !GF.requestHint()) return;
      revealed[i] = Math.min((revealed[i] || 0) + 1, words[i].length - 1);
      paint();
    };

    root.append(list, slotEl, grid, actions, hint);
    paint();
  });

  function nextUnfound() {
    for (var i = 0; i < words.length; i++) if (!game.found()[words[i]]) return i;
    return -1;
  }

  function current() {
    return used.map(function (i) { return pool[i]; }).join('');
  }

  function tap(i) {
    var at = used.indexOf(i);
    if (at === -1) used.push(i); else used.splice(at, 1);
    paint();
    var m = Pioche.matchState(words, game.found(), current());
    if (m.word && !m.prefix) submit();
  }

  function submit() {
    if (game.submit(current()) !== 'ok') return;
    used = [];
    paint();
    if (game.isComplete()) GF.finish({ found: game.count(), total: words.length });
  }

  function paint() {
    var found = game.found();
    rows.forEach(function (r, i) {
      var w = words[i];
      if (found[w]) {
        r.textContent = w;
        r.classList.add('done');
        return;
      }
      var n = revealed[i] || 0;
      r.textContent = w.slice(0, n) + new Array(w.length - n + 1).join('·');
    });
    tiles.forEach(function (t, i) {
      t.classList.toggle('used', used.indexOf(i) !== -1);
    });
    slotEl.textContent = current() || '…';
  }

  window.__bot = {
    play: async function (o) {
      var d = (o && o.stepDelayMs) || 0;
      for (var w = 0; w < words.length; w++) {
        var word = words[w];
        for (var c = 0; c < word.length; c++) {
          if (w === words.length - 1 && c === 0 && o && o.beforeFinalMove) {
            try { await o.beforeFinalMove(); } catch (e) {}
          }
          for (var j = 0; j < pool.length; j++) {
            if (pool[j] === word[c] && used.indexOf(j) === -1) { tiles[j].click(); break; }
          }
          await GF.sleep(d);
        }
        validateBtn.click();
        await GF.sleep(d);
      }
    },
  };
})();
