(function () {
  var items, rounds, round = 0, picked = [], btns, stepEl, targetEl, totalEl, busy = false;

  GF.start(function (content, root) {
    items = content.items;
    rounds = CompteJuste.buildRounds(items, content.date + content.title);

    stepEl = document.createElement('p');
    stepEl.className = 'cj-step';
    targetEl = document.createElement('p');
    targetEl.className = 'cj-target';
    totalEl = document.createElement('p');
    totalEl.className = 'cj-total';

    var grid = document.createElement('div');
    grid.className = 'cj-grid';
    btns = items.map(function (it, i) {
      var b = document.createElement('button');
      b.className = 'cj-item';
      var n = document.createElement('span');
      n.className = 'cj-name';
      n.textContent = it.name;
      var p = document.createElement('span');
      p.className = 'cj-price';
      p.textContent = it.price + ' €';
      b.append(n, p);
      b.onclick = function () { toggle(i); };
      grid.appendChild(b);
      return b;
    });

    var clear = document.createElement('button');
    clear.className = 'gf-link';
    clear.textContent = '↺ Tout enlever';
    clear.onclick = function () {
      if (busy || !picked.length) return;
      picked = [];
      refresh();
    };

    var hint = document.createElement('button');
    hint.className = 'gf-link';
    hint.textContent = '💡 Montrer un objet utile';
    hint.onclick = function () {
      if (busy) return;
      var idx = rounds[round].solution.filter(function (i) { return picked.indexOf(i) === -1; })[0];
      if (idx === undefined || !GF.requestHint()) return;
      btns[idx].classList.add('peek');
      setTimeout(function () { btns[idx].classList.remove('peek'); }, 1200);
    };

    root.append(stepEl, targetEl, grid, totalEl, clear, hint);
    refresh();
  });

  function refresh() {
    var r = rounds[round];
    var sum = CompteJuste.total(items, picked);
    stepEl.textContent = 'Manche ' + (round + 1) + ' / ' + rounds.length;
    targetEl.textContent = 'Objectif : ' + r.target + ' €';
    totalEl.textContent = 'Total : ' + sum + ' €';
    totalEl.className = 'cj-total' + (sum === r.target ? ' ok' : sum > r.target ? ' over' : '');
    btns.forEach(function (b, i) {
      var on = picked.indexOf(i) !== -1;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function toggle(i) {
    if (busy) return;
    var at = picked.indexOf(i);
    if (at === -1) picked.push(i); else picked.splice(at, 1);
    refresh();
    if (CompteJuste.total(items, picked) !== rounds[round].target) return;
    busy = true;
    if (round === rounds.length - 1) {
      GF.finish({ found: rounds.length, total: rounds.length });
      return;
    }
    setTimeout(function () {
      round += 1;
      picked = [];
      busy = false;
      refresh();
    }, 650);
  }

  window.__bot = {
    play: async function (o) {
      var d = (o && o.stepDelayMs) || 0;
      for (var r = 0; r < rounds.length; r++) {
        var sol = rounds[r].solution;
        for (var k = 0; k < sol.length; k++) {
          if (r === rounds.length - 1 && k === sol.length - 1 && o && o.beforeFinalMove) {
            try { await o.beforeFinalMove(); } catch (e) {}
          }
          btns[sol[k]].click();
          await GF.sleep(d);
        }
        if (r < rounds.length - 1) await GF.sleep(Math.max(d, 750));
      }
    },
  };
})();
