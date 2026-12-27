/** 小二皇牌：工程車乘法與平分大出動互動引擎。 */
(function () {
  let deps = null;
  let activeModeId = 'warmup';
  let rounds = [];
  let index = 0;
  let question = null;
  let locked = false;
  let wrongAttempts = 0;
  let streak = 0;
  let generation = 0;
  let inspectedTrucks = new Set();
  let dealtPerTruck = 0;

  const $ = (id) => document.getElementById(id);
  const data = () => window.KakaMathMultiplyData;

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
    const grid = $('math-multiply-mode-grid');
    if (!grid || !data()) return;
    grid.innerHTML = data().MODES.map((mode) => `
      <button type="button" class="math-multiply-mode-card" data-multiply-mode="${mode.id}" style="--mode-accent:${mode.accent}">
        <span class="math-multiply-mode-tag">${mode.badge}</span>
        <img class="math-multiply-mode-art" src="${mode.iconImg}" alt="" aria-hidden="true" />
        <strong>${mode.title}</strong>
        <p>${mode.description}</p>
        <span class="math-multiply-mode-cta">立即出動 →</span>
      </button>
    `).join('');
    grid.querySelectorAll('[data-multiply-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        deps?.playToyPop?.(4);
        startMode(btn.dataset.multiplyMode);
      });
    });
  }

  function openHub() {
    generation += 1;
    renderHub();
    $('math-multiply-hub').hidden = false;
    $('math-multiply-play').hidden = true;
    $('math-multiply-title').textContent = '🚛 車隊乘法・平分';
    $('math-multiply-progress').textContent = '揀模式';
    deps?.showMathScreen?.('multiply');
    deps?.speak?.('歡迎嚟到車隊乘法同平分基地！揀一個任務出發啦！');
  }

  function startMode(modeId = 'warmup') {
    if (!data()) return;
    activeModeId = modeId;
    generation += 1;
    rounds = data().makeRound(modeId, { length: 5 });
    index = 0;
    streak = 0;
    const mode = data().MODES.find((m) => m.id === modeId);
    $('math-multiply-title').textContent = mode ? mode.title : '車隊乘法・平分';
    $('math-multiply-mode-badge').textContent = mode ? mode.badge : '';
    $('math-multiply-hub').hidden = true;
    $('math-multiply-play').hidden = false;
    deps?.showMathScreen?.('multiply');
    renderQuestion(true);
  }

  function updateCombo() {
    const el = $('math-multiply-combo');
    if (!el) return;
    if (streak >= 2) {
      el.hidden = false;
      el.textContent = streak >= 4 ? `🔥 超級連對 ×${streak}` : `⚡ 連對 ×${streak}`;
    } else {
      el.hidden = true;
    }
  }

  function renderPetSprites(pet, count) {
    const visible = Math.min(count, 6);
    const imgs = Array.from({ length: visible }, () => `<img class="math-multiply-pet" src="${pet.img}" alt="" aria-hidden="true" />`).join('');
    const extra = count > 6 ? `<span class="math-multiply-pet-more">+${count - 6}</span>` : '';
    return `<div class="math-multiply-cargo-pets">${imgs}${extra}</div>`;
  }

  function renderWaitingArea() {
    const waiting = $('math-multiply-waiting');
    if (!waiting || !question) return;
    if (question.kind !== 'sharing') {
      waiting.hidden = true;
      waiting.innerHTML = '';
      return;
    }
    const remaining = Math.max(0, question.total - dealtPerTruck * question.groups);
    waiting.hidden = false;
    const showCount = Math.min(remaining, 12);
    const icons = Array.from({ length: showCount }, () => `<img class="math-multiply-wait-pet" src="${question.pet.img}" alt="" aria-hidden="true" />`).join('');
    const overflow = remaining > 12 ? `<span class="math-multiply-wait-more">⋯共 ${remaining} ${question.pet.counter}</span>` : '';
    waiting.innerHTML = `
      <span class="math-multiply-wait-label">${remaining > 0 ? `🐾 等上車：剩 ${remaining} ${question.pet.counter}${question.pet.name}` : `✅ 全部 ${question.total} ${question.pet.counter}${question.pet.name} 已平分上車！`}</span>
      <div class="math-multiply-wait-icons">${icons}${overflow}</div>
    `;
  }

  function renderFleet() {
    const fleet = $('math-multiply-fleet');
    if (!fleet || !question) return;
    fleet.classList.remove('is-dispatching');
    fleet.dataset.groups = String(question.groups);

    let running = 0;
    const inspectedOrder = [...inspectedTrucks];

    fleet.innerHTML = Array.from({ length: question.groups }, (_, i) => {
      const isSharing = question.kind === 'sharing';
      const loaded = isSharing ? dealtPerTruck : question.perGroup;
      const isInspected = !isSharing && inspectedTrucks.has(i);
      if (isInspected) running = (inspectedOrder.indexOf(i) + 1) * question.perGroup;
      const cargoHtml = isSharing
        ? (loaded > 0
          ? `${renderPetSprites(question.pet, loaded)}<span class="math-multiply-truck-count">已坐 ${loaded} ${question.pet.counter}</span>`
          : `<span class="math-multiply-truck-empty">未上車</span>`)
        : `${renderPetSprites(question.pet, loaded)}<span class="math-multiply-truck-count">每${question.vehicle.counter} ${question.perGroup} ${question.pet.counter}</span>`;
      const sumBadge = isInspected
        ? `<span class="math-multiply-running-badge">合計 ${running}</span>`
        : '';
      return `
        <button type="button" class="math-multiply-truck-card${isInspected ? ' is-inspected' : ''}${isSharing && loaded > 0 ? ' is-loaded' : ''}" data-truck-index="${i}" aria-label="第 ${i + 1} ${question.vehicle.counter}${question.vehicle.name}">
          ${sumBadge}
          <img class="math-multiply-truck-img" src="${question.vehicle.img}" alt="" aria-hidden="true" />
          ${cargoHtml}
        </button>
      `;
    }).join('');

    fleet.querySelectorAll('.math-multiply-truck-card').forEach((card) => {
      card.addEventListener('click', () => {
        if (locked) return;
        const idx = Number(card.dataset.truckIndex);
        if (question.kind === 'sharing') {
          dealOneRound();
          return;
        }
        if (!inspectedTrucks.has(idx)) {
          inspectedTrucks.add(idx);
          const countNow = inspectedTrucks.size * question.perGroup;
          deps?.playToyPop?.(inspectedTrucks.size - 1);
          deps?.speak?.(`${countNow}`, { rate: 1.05 });
          renderFleet();
        } else {
          deps?.playToyPop?.(idx);
        }
      });
    });
  }

  function dealOneRound() {
    if (locked || !question || question.kind !== 'sharing') return;
    if (dealtPerTruck >= question.perGroup) {
      deps?.playTruckHorn?.();
      return;
    }
    dealtPerTruck += 1;
    deps?.playToyPop?.(dealtPerTruck + 1);
    renderWaitingArea();
    renderFleet();
    const remain = question.total - dealtPerTruck * question.groups;
    const msg = remain > 0
      ? `每架車派咗 ${dealtPerTruck} ${question.pet.counter}，仲剩 ${remain} ${question.pet.counter}！`
      : `派晒喇！每架車啱啱好坐 ${dealtPerTruck} ${question.pet.counter}${question.pet.name}，揀返個答案啦！`;
    $('math-multiply-feedback').textContent = msg;
    if (remain === 0) deps?.speak?.(msg);
  }

  function renderQuestion(autoSpeak = false) {
    question = rounds[index];
    if (!question) { finishRound(); return; }
    locked = false;
    wrongAttempts = 0;
    inspectedTrucks = new Set();
    dealtPerTruck = 0;

    $('math-multiply-progress').textContent = `${index + 1}/${rounds.length}`;
    $('math-multiply-prompt').textContent = question.prompt;
    $('math-multiply-equation').textContent = question.equation;
    $('math-multiply-feedback').textContent = '';
    $('math-multiply-feedback').className = 'feedback math-multiply-feedback';
    $('btn-math-multiply-next').hidden = true;
    $('btn-math-multiply-next').textContent = index === rounds.length - 1 ? '完成任務領車 →' : '下一題 →';

    const dealBtn = $('btn-math-multiply-deal');
    const helperHint = $('math-multiply-helper-hint');
    if (question.kind === 'sharing') {
      if (dealBtn) { dealBtn.hidden = false; dealBtn.disabled = false; }
      if (helperHint) helperHint.textContent = `可以撳「逐輪派上車」幫 ${question.pet.name} 上車，或者直接心算揀答案！`;
    } else {
      if (dealBtn) dealBtn.hidden = true;
      if (helperHint) helperHint.textContent = `撳每${question.vehicle.counter}${question.vehicle.name}可以逐組點數連加，或者直接心算揀答案！`;
    }

    updateCombo();
    renderWaitingArea();
    renderFleet();

    const choicesBox = $('math-multiply-choices');
    if (choicesBox) {
      choicesBox.innerHTML = '';
      question.choices.forEach((value) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'math-multiply-choice';
        btn.innerHTML = `<span class="math-multiply-choice-num">${value}</span><span class="math-multiply-choice-unit">${question.pet.counter}</span>`;
        btn.setAttribute('aria-label', `答案 ${value} ${question.pet.counter}`);
        btn.addEventListener('click', () => chooseAnswer(value, btn));
        choicesBox.appendChild(btn);
      });
    }

    if (autoSpeak) speakThen(question.speak, () => {});
  }

  function chooseAnswer(value, button) {
    if (locked || !question) return;
    const feedback = $('math-multiply-feedback');
    if (value !== question.answer) {
      wrongAttempts += 1;
      streak = 0;
      updateCombo();
      button.classList.add('is-bad');
      deps?.speech?.playTryAgainCue?.({ muted: deps.isMuted?.() });
      if (wrongAttempts === 1) {
        if (feedback) feedback.textContent = question.hint1;
        speakThen(question.hint1, () => {});
      } else {
        if (question.kind === 'sharing') {
          dealtPerTruck = question.perGroup;
          renderWaitingArea();
          renderFleet();
        } else {
          for (let i = 0; i < question.groups; i += 1) inspectedTrucks.add(i);
          renderFleet();
        }
        const reveal = `一齊睇清楚：${question.explain}`;
        if (feedback) feedback.textContent = reveal;
        speakThen(reveal, () => {});
      }
      setTimeout(() => button.classList.remove('is-bad'), 460);
      return;
    }

    locked = true;
    if (wrongAttempts === 0) streak += 1;
    updateCombo();

    if (question.kind === 'sharing') {
      dealtPerTruck = question.perGroup;
      renderWaitingArea();
      renderFleet();
    } else {
      for (let i = 0; i < question.groups; i += 1) inspectedTrucks.add(i);
      renderFleet();
    }

    document.querySelectorAll('#math-multiply-choices button').forEach((b) => { b.disabled = true; });
    const dealBtn = $('btn-math-multiply-deal');
    if (dealBtn) dealBtn.disabled = true;
    button.classList.add('is-ok');

    $('math-multiply-equation').textContent = question.solvedEquation;
    $('math-multiply-fleet')?.classList.add('is-dispatching');
    deps?.playFleetDispatch?.();
    deps?.speech?.playCorrectCue?.({ muted: deps.isMuted?.() });
    deps?.celebrateMathCorrect?.(button);

    const praise = streak >= 3 ? `連對 ${streak} 題好犀利！` : '答啱喇！';
    const fullLine = `${praise}${question.explain}車隊出發！`;
    if (feedback) {
      feedback.textContent = fullLine;
      feedback.className = 'feedback math-multiply-feedback is-ok';
    }
    const nextBtn = $('btn-math-multiply-next');
    if (nextBtn) nextBtn.hidden = true;
    speakThen(fullLine, () => {
      if (nextBtn) nextBtn.hidden = false;
    });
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
      `${mode ? mode.title : '車隊乘法'} 5 題全數出動完成！攞到一粒星星！`,
      () => startMode(activeModeId),
    );
  }

  function init(injected) {
    deps = injected || {};
    $('btn-back-math-multiply')?.addEventListener('click', () => {
      generation += 1;
      const playVisible = !$('math-multiply-play')?.hidden;
      if (playVisible) openHub();
      else deps?.openGalaxy?.();
    });
    $('btn-math-multiply-speak')?.addEventListener('click', () => {
      if (question) speakThen(question.speak, () => {});
    });
    $('btn-math-multiply-deal')?.addEventListener('click', dealOneRound);
    $('btn-math-multiply-next')?.addEventListener('click', nextQuestion);
    renderHub();
  }

  window.KakaMathMultiplyGame = { init, openHub, startMode };
})();
