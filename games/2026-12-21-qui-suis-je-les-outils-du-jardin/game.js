(function () {
  var rounds, game, els, drawn = -1;

  GF.start(function (content, root) {
    rounds = QuiSuisJe.buildRounds(content.enigmes, content.date + content.title);
    game = QuiSuisJe.createGame(rounds);

    els = {
      step: document.createElement('p'),
      clues: document.createElement('ol'),
      more: document.createElement('button'),
      opts: document.createElement('div'),
    };
    els.step.className = 'qs-step';
    els.clues.className = 'qs-clues';
    els.opts.className = 'qs-options';
    els.more.className = 'qs-more';
    els.more.type = 'button';
    els.more.textContent = '🔍 Indice suivant';
    els.more.onclick = function () { if (game.revealClue()) draw(); };

    var hint = document.createElement('button');
    hint.className = 'gf-link';
    hint.type = 'button';
    hint.textContent = '💡 Barrer une mauvaise réponse';
    hint.onclick = function () {
      var r = game.round();
      if (!r) return;
      var bad = [];
      for (var i = 0; i < els.opts.children.length; i++) {
        var b = els.opts.children[i];
        if (!b.disabled && r.options[i] !== r.reponse) bad.push(b);
      }
      if (!bad.length || !GF.requestHint()) return;
      bad[0].disabled = true;
      bad[0].classList.add('qs-out');
    };

    root.append(els.step, els.clues, els.more, els.opts, hint);
    draw();
  });

  function draw() {
    var r = game.round();
    if (!r) return;
    var i = game.roundIndex();
    els.step.textContent = 'Énigme ' + (i + 1) + ' sur ' + game.total();
    els.clues.textContent = '';
    for (var k = 0; k < game.shownClues(); k++) {
      var li = document.createElement('li');
      li.textContent = r.clues[k];
      els.clues.appendChild(li);
    }
    els.more.disabled = game.shownClues() >= r.clues.length;
    if (drawn === i) return;
    drawn = i;
    els.opts.textContent = '';
    r.options.forEach(function (value) {
      var b = document.createElement('button');
      b.className = 'qs-opt';
      b.type = 'button';
      b.textContent = value;
      b.onclick = function () { pick(b, value); };
      els.opts.appendChild(b);
    });
  }

  function pick(btn, value) {
    if (btn.disabled) return;
    var out = game.answer(value);
    if (out.result === 'wrong') {
      btn.disabled = true;
      btn.classList.add('qs-bad');
      draw();
      return;
    }
    if (out.result === 'next') { draw(); return; }
    if (out.result === 'win') {
      btn.classList.add('qs-good');
      els.more.disabled = true;
      for (var i = 0; i < els.opts.children.length; i++) els.opts.children[i].disabled = true;
      GF.finish({ found: game.solved(), total: game.total() });
    }
  }

  window.__bot = {
    play: async function (o) {
      var d = (o && o.stepDelayMs) || 0;
      for (var guard = 0; guard < 40 && !game.isComplete(); guard++) {
        var i = game.roundIndex();
        var r = rounds[i];
        if (!els.more.disabled) {
          els.more.click();
          await GF.sleep(d);
        }
        if (i === rounds.length - 1 && o && o.beforeFinalMove) {
          try { await o.beforeFinalMove(); } catch (e) {}
        }
        els.opts.children[r.options.indexOf(r.reponse)].click();
        await GF.sleep(d);
      }
    },
  };
})();
