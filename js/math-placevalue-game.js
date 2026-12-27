/** 路線 A・百格積木工地互動引擎：動手吊積木砌數、跳數修路軌通車、貨車比大小開閘。 */
(function () {
  let deps = null;
  let activeModeId = 'blocks';
  let rounds = [];
  let index = 0;
  let question = null;
  let locked = false;
  let wrongAttempts = 0;
  let streak = 0;
  let generation = 0;
  let buildTens = 0;
  let buildOnes = 0;

  const $ = (id) => document.getElementById(id);
  const data = () => window.KakaMathPlaceValueData;

  function speakThen(text, done) {
    const token = generation;
    const finish = () => { if (token === generation) done?.(); };
    if (deps?.speech?.speakThen) {
      deps.speech.speakThen(text, { muted: deps.isMuted?.(), rate: 0.9, pitch: 1.05, delayMs: 60 }, finish);
      return;
    }
    deps?.speak?.(text, { rate: 0.9 });
    setTimeout(finish, deps?.isMuted?.() ? 220 : Math.min(6000, 950 + String(text || '').length * 95));
  }

  function renderHub() {
    const grid = $('math-pv-mode-grid');
    if (!grid || !data()) return;
    grid.innerHTML = data().MODES.map((mode) => `
      <button type="button" class="math-multiply-mode-card" data-pv-mode="${mode.id}" style="--mode-accent:${mode.accent}">
        <span class="math-multiply-mode-tag">${mode.badge}</span>
        <img class="math-multiply-mode-art" src="${mode.iconImg}" alt="" aria-hidden="true" />
        <strong>${mode.title}</strong>
        <p>${mode.description}</p>
        <span class="math-multiply-mode-cta">入工地開工 →</span>
      </button>
    `).join('');
    grid.querySelectorAll('[data-pv-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        deps?.playToyPop?.(3);
        startMode(btn.dataset.pvMode);
      });
    });
  }

  function openHub() {
    generation += 1;
    renderHub();
    $('math-pv-hub').hidden = false;
    $('math-pv-play').hidden = true;
    $('math-pv-title').textContent = '🧱 百格積木工地';
    $('math-pv-progress').textContent = '揀模式';
    deps?.showMathScreen?.('placevalue');
    deps?.speak?.('歡迎嚟到百格積木工地！揀一個位值、跳數或者比大小挑戰啦！');
  }

  function startMode(modeId = 'blocks') {
    if (!data()) return;
    activeModeId = modeId;
    generation += 1;
    rounds = data().makeRound(modeId, { length: 5 });
    index = 0;
    streak = 0;
    const mode = data().MODES.find((m) => m.id === modeId);
    $('math-pv-title').textContent = mode ? `🧱 ${mode.title}` : '🧱 百格積木工地';
    $('math-pv-mode-badge').textContent = mode ? mode.badge : '';
    $('math-pv-hub').hidden = true;
    $('math-pv-play').hidden = false;
    deps?.showMathScreen?.('placevalue');
    renderQuestion(true);
  }

  function updateCombo() {
    const el = $('math-pv-combo');
    if (!el) return;
    if (streak >= 2) {
      el.hidden = false;
      el.textContent = streak >= 4 ? `🔥 工地大師 ×${streak}` : `⚡ 連對 ×${streak}`;
    } else {
      el.hidden = true;
    }
  }

  function renderBlocksDisplay(tens, ones, showCurrentVal = false) {
    const tenRods = Array.from({ length: tens }, () => '<span class="math-b10-rod is-tall" aria-hidden="true">10</span>').join('');
    const unitCubes = Array.from({ length: ones }, () => '<span class="math-b10-cube is-lg" aria-hidden="true">1</span>').join('');
    return `
      <div class="math-pv-blocks-stage">
        <div class="math-pv-col">
          <span class="math-pv-col-title">十位（每條 10）<strong>${tens} 條</strong></span>
          <div class="math-pv-col-items">${tenRods || '<span class="math-b10-empty">未放木箱</span>'}</div>
        </div>
        <div class="math-pv-col">
          <span class="math-pv-col-title">個位（每粒 1）<strong>${ones} 粒</strong></span>
          <div class="math-pv-col-items">${unitCubes || '<span class="math-b10-empty">未放積木</span>'}</div>
        </div>
        ${showCurrentVal ? `<div class="math-pv-live-total"><span>目前砌到</span><strong>${tens * 10 + ones}</strong></div>` : ''}
      </div>
    `;
  }

  function renderStage() {
    const stage = $('math-pv-stage');
    if (!stage || !question) return;

    if (question.kind === 'pv-build') {
      stage.innerHTML = `
        <div class="math-pv-target-banner">
          <img src="./assets/math-trucks/crane-truck.webp" alt="" aria-hidden="true" />
          <span>大吊車目標數字：</span>
          <strong>${question.target}</strong>
        </div>
        ${renderBlocksDisplay(buildTens, buildOnes, true)}
        <div class="math-pv-builder-controls">
          <button type="button" class="btn math-pv-ctrl-btn is-ten" id="btn-pv-add-ten" ${locked ? 'disabled' : ''}>＋10 大木箱</button>
          <button type="button" class="btn btn-ghost math-pv-ctrl-btn" id="btn-pv-sub-ten" ${locked || buildTens === 0 ? 'disabled' : ''}>−10</button>
          <button type="button" class="btn math-pv-ctrl-btn is-one" id="btn-pv-add-one" ${locked ? 'disabled' : ''}>＋1 小積木</button>
          <button type="button" class="btn btn-ghost math-pv-ctrl-btn" id="btn-pv-sub-one" ${locked || buildOnes === 0 ? 'disabled' : ''}>−1</button>
        </div>
      `;
      $('btn-pv-add-ten')?.addEventListener('click', () => {
        if (locked || buildTens >= 9) return;
        buildTens += 1;
        deps?.playToyPop?.(buildTens);
        renderStage();
      });
      $('btn-pv-sub-ten')?.addEventListener('click', () => {
        if (locked || buildTens <= 0) return;
        buildTens -= 1;
        deps?.playToyPop?.(0);
        renderStage();
      });
      $('btn-pv-add-one')?.addEventListener('click', () => {
        if (locked || buildOnes >= 9) return;
        buildOnes += 1;
        deps?.playToyPop?.(buildOnes + 3);
        renderStage();
      });
      $('btn-pv-sub-one')?.addEventListener('click', () => {
        if (locked || buildOnes <= 0) return;
        buildOnes -= 1;
        deps?.playToyPop?.(0);
        renderStage();
      });
      return;
    }

    if (question.kind === 'pv-read') {
      stage.innerHTML = renderBlocksDisplay(question.tens, question.ones, false);
      return;
    }

    if (question.kind === 'skip-track') {
      const tiles = question.sequence.map((num, idx) => {
        const isGap = idx === question.missingIndex;
        const shown = isGap ? (locked ? num : '?') : num;
        return `<div class="math-track-tile${isGap ? ' is-gap' : ''}${isGap && locked ? ' is-filled' : ''}">${shown}</div>`;
      }).join('<span class="math-track-link" aria-hidden="true">➔</span>');
      stage.innerHTML = `
        <div class="math-track-scene${locked ? ' is-driving' : ''}">
          <div class="math-track-runner">
            <img src="./assets/math-trucks/road-roller.webp" alt="壓路機" />
          </div>
          <div class="math-track-rail">${tiles}</div>
        </div>
      `;
      return;
    }

    // Compare gate
    stage.innerHTML = `
      <div class="math-compare-gate-scene${locked ? ' is-open' : ''}">
        <div class="math-gate-truck">
          <img src="./assets/math-trucks/dump-truck.webp" alt="左邊泥頭車" />
          <div class="math-gate-cargo">${question.left.text}</div>
          ${locked && question.left.text !== String(question.left.value) ? `<span class="math-gate-eval">＝ ${question.left.value}</span>` : ''}
        </div>
        <div class="math-gate-center">${locked ? question.answer : '?'}</div>
        <div class="math-gate-truck">
          <img src="./assets/math-trucks/excavator.webp" alt="右邊挖掘機" />
          <div class="math-gate-cargo">${question.right.text}</div>
          ${locked && question.right.text !== String(question.right.value) ? `<span class="math-gate-eval">＝ ${question.right.value}</span>` : ''}
        </div>
      </div>
    `;
  }

  function renderChoices() {
    const box = $('math-pv-choices');
    if (!box || !question) return;
    box.innerHTML = '';

    if (question.kind === 'pv-build') {
      box.dataset.cols = '1';
      const submitBtn = document.createElement('button');
      submitBtn.type = 'button';
      submitBtn.className = 'btn math-pv-submit-btn';
      submitBtn.textContent = '🏗️ 吊起驗收！';
      submitBtn.addEventListener('click', () => checkBuildAnswer(submitBtn));
      box.appendChild(submitBtn);
      return;
    }

    if (question.kind === 'compare-gate') {
      box.dataset.cols = '3';
      question.choices.forEach((choice) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'math-multiply-choice math-gate-choice';
        btn.innerHTML = `<span class="math-multiply-choice-num">${choice.label}</span><span class="math-gate-choice-sub">${choice.sub}</span>`;
        btn.addEventListener('click', () => chooseValue(choice.id, btn));
        box.appendChild(btn);
      });
      return;
    }

    box.dataset.cols = '4';
    question.choices.forEach((value) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'math-multiply-choice';
      btn.innerHTML = `<span class="math-multiply-choice-num">${value}</span>`;
      btn.setAttribute('aria-label', `答案 ${value}`);
      btn.addEventListener('click', () => chooseValue(value, btn));
      box.appendChild(btn);
    });
  }

  function checkBuildAnswer(btn) {
    if (locked || !question) return;
    const current = buildTens * 10 + buildOnes;
    const feedback = $('math-pv-feedback');
    if (current !== question.target) {
      wrongAttempts += 1;
      streak = 0;
      updateCombo();
      btn.classList.add('is-bad');
      deps?.speech?.playTryAgainCue?.({ muted: deps.isMuted?.() });
      const msg = wrongAttempts === 1
        ? `而家砌到 ${current}（${buildTens} 個十同 ${buildOnes} 個一），目標係 ${question.target}，再加減木箱試吓！`
        : question.hint1;
      if (feedback) feedback.textContent = msg;
      speakThen(msg, () => {});
      setTimeout(() => btn.classList.remove('is-bad'), 460);
      return;
    }
    onCorrect(btn);
  }

  function chooseValue(value, btn) {
    if (locked || !question) return;
    const feedback = $('math-pv-feedback');
    if (value !== question.answer) {
      wrongAttempts += 1;
      streak = 0;
      updateCombo();
      btn.classList.add('is-bad');
      deps?.speech?.playTryAgainCue?.({ muted: deps.isMuted?.() });
      const msg = wrongAttempts === 1 ? question.hint1 : `一齊睇清楚：${question.explain}`;
      if (feedback) feedback.textContent = msg;
      speakThen(msg, () => {});
      setTimeout(() => btn.classList.remove('is-bad'), 460);
      return;
    }
    onCorrect(btn);
  }

  function onCorrect(btn) {
    locked = true;
    if (wrongAttempts === 0) streak += 1;
    updateCombo();
    document.querySelectorAll('#math-pv-choices button').forEach((b) => { b.disabled = true; });
    btn.classList.add('is-ok');

    renderStage();
    deps?.playFleetDispatch?.();
    deps?.speech?.playCorrectCue?.({ muted: deps.isMuted?.() });
    deps?.celebrateMathCorrect?.(btn);

    const praise = streak >= 3 ? `連對 ${streak} 題好犀利！` : '答啱喇！';
    const fullLine = `${praise}${question.explain}`;
    const feedback = $('math-pv-feedback');
    if (feedback) {
      feedback.textContent = fullLine;
      feedback.className = 'feedback math-multiply-feedback is-ok';
    }
    const nextBtn = $('btn-math-pv-next');
    if (nextBtn) nextBtn.hidden = true;
    speakThen(fullLine, () => {
      if (nextBtn) nextBtn.hidden = false;
    });
  }

  function renderQuestion(autoSpeak = false) {
    question = rounds[index];
    if (!question) { finishRound(); return; }
    locked = false;
    wrongAttempts = 0;
    buildTens = 0;
    buildOnes = 0;

    $('math-pv-progress').textContent = `${index + 1}/${rounds.length}`;
    $('math-pv-prompt').textContent = question.prompt;
    $('math-pv-feedback').textContent = '';
    $('math-pv-feedback').className = 'feedback math-multiply-feedback';
    $('btn-math-pv-next').hidden = true;
    $('btn-math-pv-next').textContent = index === rounds.length - 1 ? '完成工地領車 →' : '下一題 →';

    updateCombo();
    renderStage();
    renderChoices();
    if (autoSpeak) speakThen(question.speak, () => {});
  }

  function nextQuestion() {
    if (!locked) return;
    if (index + 1 < rounds.length) {
      index += 1;
      renderQuestion(true);
      return;
    }
    finishRound();
  }

  function finishRound() {
    const mode = data()?.MODES.find((m) => m.id === activeModeId);
    deps?.tryEarnStar?.();
    deps?.showMathRoundReward?.(
      `${mode ? mode.title : '百格積木工地'} 5 題完成！攞到一粒星星！`,
      () => startMode(activeModeId),
    );
  }

  function init(injected) {
    deps = injected || {};
    $('btn-back-math-pv')?.addEventListener('click', () => {
      generation += 1;
      const playVisible = !$('math-pv-play')?.hidden;
      if (playVisible) openHub();
      else deps?.openGalaxy?.();
    });
    $('btn-math-pv-speak')?.addEventListener('click', () => {
      if (question) speakThen(question.speak, () => {});
    });
    $('btn-math-pv-next')?.addEventListener('click', nextQuestion);
    renderHub();
  }

  window.KakaMathPlaceValueGame = { init, openHub, startMode };
})();
