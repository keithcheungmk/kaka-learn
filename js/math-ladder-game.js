/** 路線 A・消防雲梯加減隊 2.0 互動引擎：十位水箱進位／借位動畫、兩步真拆數、雲梯升樓救小動物！ */
(function () {
  let deps = null;
  let activeModeId = 'add-2digit';
  let rounds = [];
  let index = 0;
  let question = null;
  let locked = false;
  let wrongAttempts = 0;
  let streak = 0;
  let generation = 0;
  let regrouped = false;
  let splitStep = 1;

  const $ = (id) => document.getElementById(id);
  const data = () => window.KakaMathLadderData;

  function speakThen(text, done) {
    const token = generation;
    const finish = () => { if (token === generation) done?.(); };
    if (deps?.speech?.speakThen) {
      deps.speech.speakThen(text, { muted: deps.isMuted?.(), rate: 0.9, pitch: 1.05, delayMs: 60 }, finish);
      return;
    }
    deps?.speak?.(text, { rate: 0.9 });
    setTimeout(finish, deps?.isMuted?.() ? 220 : Math.min(6200, 950 + String(text || '').length * 95));
  }

  function renderHub() {
    const grid = $('math-ladder-mode-grid');
    if (!grid || !data()) return;
    grid.innerHTML = data().MODES.map((mode) => `
      <button type="button" class="math-multiply-mode-card" data-ladder-mode="${mode.id}" style="--mode-accent:${mode.accent}">
        <span class="math-multiply-mode-tag">${mode.badge}</span>
        <img class="math-multiply-mode-art" src="${mode.iconImg}" alt="" aria-hidden="true" />
        <strong>${mode.title}</strong>
        <p>${mode.description}</p>
        <span class="math-multiply-mode-cta">升起雲梯出發 →</span>
      </button>
    `).join('');
    grid.querySelectorAll('[data-ladder-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        deps?.playToyPop?.(3);
        startMode(btn.dataset.ladderMode);
      });
    });
  }

  function openHub() {
    generation += 1;
    renderHub();
    $('math-ladder-hub').hidden = false;
    $('math-ladder-play').hidden = true;
    $('math-ladder-title').textContent = '🪜 消防雲梯・兩位數加減';
    $('math-ladder-progress').textContent = '揀模式';
    deps?.showMathScreen?.('ladder');
    deps?.speak?.('歡迎嚟到消防雲梯救援站！揀一種兩位數加減或者拆數挑戰出發啦！');
  }

  function startMode(modeId = 'add-2digit') {
    if (!data()) return;
    activeModeId = modeId;
    generation += 1;
    rounds = data().makeRound(modeId, { length: 5 });
    index = 0;
    streak = 0;
    const mode = data().MODES.find((m) => m.id === modeId);
    $('math-ladder-title').textContent = mode ? `🪜 ${mode.title}` : '🪜 消防雲梯加減';
    $('math-ladder-mode-badge').textContent = mode ? mode.badge : '';
    $('math-ladder-hub').hidden = true;
    $('math-ladder-play').hidden = false;
    deps?.showMathScreen?.('ladder');
    renderQuestion(true);
  }

  function updateCombo() {
    const el = $('math-ladder-combo');
    if (!el) return;
    if (streak >= 2) {
      el.hidden = false;
      el.textContent = streak >= 4 ? `🔥 救援連對 ×${streak}` : `⚡ 連對 ×${streak}`;
    } else {
      el.hidden = true;
    }
  }

  function renderBlocksRow(tens, ones, label, accent = 'a') {
    const tenRods = Array.from({ length: Math.max(0, tens) }, () => '<span class="math-b10-rod" aria-hidden="true">10</span>').join('');
    const unitCubes = Array.from({ length: Math.max(0, ones) }, () => '<span class="math-b10-cube" aria-hidden="true">1</span>').join('');
    return `
      <div class="math-b10-row math-b10-row--${accent}">
        <span class="math-b10-row-label">${label}</span>
        <div class="math-b10-tens">${tenRods || '<span class="math-b10-empty">0 個十</span>'}</div>
        <div class="math-b10-ones">${unitCubes || '<span class="math-b10-empty">0 個一</span>'}</div>
      </div>
    `;
  }

  function renderVisualBoard() {
    const board = $('math-ladder-visual');
    const tower = $('math-ladder-tower');
    if (!board || !tower || !question) return;

    // 1. Rescue tower with extendable ladder + pet on target balcony
    const rescued = locked;
    tower.className = `math-ladder-tower${rescued ? ' is-rescued' : ''}`;
    tower.innerHTML = `
      <div class="math-tower-balcony">
        <span class="math-tower-floor-tag">${rescued ? `✅ ${question.floor} 樓救援成功！` : '🎯 目標樓層：? 樓'}</span>
        <img class="math-tower-pet" src="${question.pet.img}" alt="${question.pet.name}" />
      </div>
      <div class="math-tower-ladder-track" aria-hidden="true">
        <div class="math-tower-ladder-beam"></div>
      </div>
      <div class="math-tower-base">
        <img class="math-tower-truck" src="./assets/math-trucks/fire-truck.webp" alt="消防雲梯車" />
      </div>
    `;

    // 2. Interactive Base-10 Regrouping Board or Split Tree Board
    if (question.kind === 'add-2digit') {
      const carryActive = regrouped || locked;
      const mergedTens = question.aTens + question.bTens + (carryActive ? question.carry : 0);
      const remainOnes = carryActive ? question.onesSum % 10 : question.onesSum;
      board.innerHTML = `
        <div class="math-b10-header">
          <strong>💧 十位水箱・個位方塊（直式概念）</strong>
          <button type="button" class="btn btn-secondary math-b10-action-btn" id="btn-ladder-regroup" ${carryActive ? 'disabled' : ''}>
            ${carryActive ? `✅ 已進位：${mergedTens} 個十 ＋ ${remainOnes} 個一` : '✨ 滿十變一條（進位示範）'}
          </button>
        </div>
        ${!carryActive
          ? renderBlocksRow(question.aTens, question.aOnes, `${question.a}（${question.aTens}十 ${question.aOnes}一）`, 'a')
            + renderBlocksRow(question.bTens, question.bOnes, `＋ ${question.b}（${question.bTens}十 ${question.bOnes}一）`, 'b')
          : renderBlocksRow(mergedTens, remainOnes, `合埋進位：${mergedTens} 個十 ＋ ${remainOnes} 個一`, 'merged')}
      `;
      $('btn-ladder-regroup')?.addEventListener('click', () => {
        if (locked || regrouped) return;
        regrouped = true;
        deps?.playToyPop?.(6);
        renderVisualBoard();
        deps?.speak?.(`個位 ${question.aOnes} 加 ${question.bOnes} 係 ${question.onesSum}，滿十變一條！而家有 ${mergedTens} 個十同 ${remainOnes} 個一！`);
      });
      return;
    }

    if (question.kind === 'sub-2digit') {
      const borrowActive = regrouped || locked;
      const shownTens = borrowActive ? question.aTens - 1 : question.aTens;
      const shownOnes = borrowActive ? question.borrowedOnes : question.aOnes;
      board.innerHTML = `
        <div class="math-b10-header">
          <strong>🔓 十位借位板（借一當十）</strong>
          <button type="button" class="btn btn-secondary math-b10-action-btn" id="btn-ladder-regroup" ${borrowActive ? 'disabled' : ''}>
            ${borrowActive ? `✅ 已借位：${shownTens} 個十 ＋ ${shownOnes} 個一` : '🔓 借一當十（拆開一條）'}
          </button>
        </div>
        ${renderBlocksRow(shownTens, shownOnes, borrowActive ? `${question.a} 拆成 ${shownTens}十 ${shownOnes}一` : `原有 ${question.a}（${question.aTens}十 ${question.aOnes}一）`, borrowActive ? 'merged' : 'a')}
        <div class="math-b10-sub-note">要減走：<strong>${question.b}</strong>（減 ${question.bTens} 個十、減 ${question.bOnes} 個一）</div>
      `;
      $('btn-ladder-regroup')?.addEventListener('click', () => {
        if (locked || regrouped) return;
        regrouped = true;
        deps?.playToyPop?.(4);
        renderVisualBoard();
        deps?.speak?.(`向十位借一條變十粒！而家個位有 ${question.borrowedOnes} 減 ${question.bOnes}，十位剩 ${question.aTens - 1} 減 ${question.bTens}！`);
      });
      return;
    }

    // Smart split interactive 2-step tree
    const step1Done = splitStep === 2 || locked;
    board.innerHTML = `
      <div class="math-split-tree">
        <div class="math-split-badge-row">
          <span class="math-split-pill ${!step1Done ? 'is-current' : 'is-done'}">① 先拆數</span>
          <span class="math-split-arrow">→</span>
          <span class="math-split-pill ${step1Done && !locked ? 'is-current' : locked ? 'is-done' : ''}">② 算答案</span>
        </div>
        <div class="math-split-diagram">
          <div class="math-split-main-eq">${locked ? question.solvedEquation : question.equation}</div>
          <div class="math-split-step-card ${step1Done ? 'is-done' : ''}">
            <strong>${question.step1Label}</strong>
            <span>${step1Done ? `✅ ${question.step1Answer}` : '請揀下面啱嘅拆法！'}</span>
          </div>
          ${step1Done ? `<div class="math-split-step-card is-next"><strong>第二步：</strong><span>${question.op === 'add' ? `${question.a}＋${question.need}＝10 → 10＋${question.rest}＝？` : `10－${question.b}＝${question.tenMinusB} → ${question.tenMinusB}＋${question.units}＝？`}</span></div>` : ''}
        </div>
      </div>
    `;
  }

  function renderChoices() {
    const box = $('math-ladder-choices');
    if (!box || !question) return;
    box.innerHTML = '';

    if (question.kind === 'smart-split' && splitStep === 1) {
      box.dataset.cols = '3';
      question.step1Choices.forEach((label) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'math-multiply-choice math-ladder-split-choice';
        btn.innerHTML = `<span class="math-ladder-split-text">${label}</span>`;
        btn.addEventListener('click', () => chooseSplitStep1(label, btn));
        box.appendChild(btn);
      });
      return;
    }

    box.dataset.cols = '4';
    question.choices.forEach((value) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'math-multiply-choice';
      const unit = question.kind === 'smart-split' ? '' : '樓';
      btn.innerHTML = `<span class="math-multiply-choice-num">${value}</span>${unit ? `<span class="math-multiply-choice-unit">${unit}</span>` : ''}`;
      btn.setAttribute('aria-label', `答案 ${value}${unit}`);
      btn.addEventListener('click', () => chooseFinalAnswer(value, btn));
      box.appendChild(btn);
    });
  }

  function chooseSplitStep1(label, btn) {
    if (locked || !question) return;
    const feedback = $('math-ladder-feedback');
    if (label !== question.step1Answer) {
      wrongAttempts += 1;
      streak = 0;
      updateCombo();
      btn.classList.add('is-bad');
      deps?.speech?.playTryAgainCue?.({ muted: deps.isMuted?.() });
      if (feedback) feedback.textContent = question.hint1;
      speakThen(question.hint1, () => {});
      setTimeout(() => btn.classList.remove('is-bad'), 460);
      return;
    }
    splitStep = 2;
    deps?.playToyPop?.(6);
    deps?.speech?.playCorrectCue?.({ muted: deps.isMuted?.() });
    $('math-ladder-prompt').textContent = question.step2Prompt;
    if (feedback) feedback.textContent = '第一步拆啱喇！而家計埋最後答案！';
    renderVisualBoard();
    renderChoices();
    speakThen(question.step2Speak, () => {});
  }

  function chooseFinalAnswer(value, btn) {
    if (locked || !question) return;
    const feedback = $('math-ladder-feedback');
    if (value !== question.answer) {
      wrongAttempts += 1;
      streak = 0;
      updateCombo();
      btn.classList.add('is-bad');
      deps?.speech?.playTryAgainCue?.({ muted: deps.isMuted?.() });
      if (wrongAttempts === 1) {
        if (feedback) feedback.textContent = question.hint1;
        speakThen(question.hint1, () => {});
      } else {
        regrouped = true;
        renderVisualBoard();
        const reveal = `一齊睇清楚：${question.explain}`;
        if (feedback) feedback.textContent = reveal;
        speakThen(reveal, () => {});
      }
      setTimeout(() => btn.classList.remove('is-bad'), 460);
      return;
    }

    locked = true;
    if (wrongAttempts === 0) streak += 1;
    updateCombo();
    document.querySelectorAll('#math-ladder-choices button').forEach((b) => { b.disabled = true; });
    btn.classList.add('is-ok');

    $('math-ladder-equation').textContent = question.solvedEquation;
    renderVisualBoard();
    deps?.playFleetDispatch?.();
    deps?.speech?.playCorrectCue?.({ muted: deps.isMuted?.() });
    deps?.celebrateMathCorrect?.(btn);

    const praise = streak >= 3 ? `連對 ${streak} 題好犀利！` : '救援成功！';
    const fullLine = `${praise}${question.explain}救返${question.pet.name}喇！`;
    if (feedback) {
      feedback.textContent = fullLine;
      feedback.className = 'feedback math-multiply-feedback is-ok';
    }
    const nextBtn = $('btn-math-ladder-next');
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
    regrouped = false;
    splitStep = 1;

    $('math-ladder-progress').textContent = `${index + 1}/${rounds.length}`;
    $('math-ladder-prompt').textContent = question.prompt;
    $('math-ladder-equation').textContent = question.equation;
    $('math-ladder-feedback').textContent = '';
    $('math-ladder-feedback').className = 'feedback math-multiply-feedback';
    $('btn-math-ladder-next').hidden = true;
    $('btn-math-ladder-next').textContent = index === rounds.length - 1 ? '完成救援領車 →' : '下一題 →';

    updateCombo();
    renderVisualBoard();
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
      `${mode ? mode.title : '消防雲梯救援'} 5 題全部救出！攞到一粒星星！`,
      () => startMode(activeModeId),
    );
  }

  function init(injected) {
    deps = injected || {};
    $('btn-back-math-ladder')?.addEventListener('click', () => {
      generation += 1;
      const playVisible = !$('math-ladder-play')?.hidden;
      if (playVisible) openHub();
      else deps?.openGalaxy?.();
    });
    $('btn-math-ladder-speak')?.addEventListener('click', () => {
      if (!question) return;
      const line = question.kind === 'smart-split' && splitStep === 2 ? question.step2Speak : question.speak;
      speakThen(line, () => {});
    });
    $('btn-math-ladder-next')?.addEventListener('click', nextQuestion);
    renderHub();
  }

  window.KakaMathLadderGame = { init, openHub, startMode };
})();
