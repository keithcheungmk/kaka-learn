/** 月球減法拿走 — 以拖走具體物件理解「原有 − 拿走 = 剩低」。 */
(function () {
  const PLANET_ID = 'moon';
  const ROUND_SIZE = 5;
  let deps = null, levels = [], currentLevelIndex = 0, currentMissionIndex = 0, roundStartIndex = 0, removedCount = 0, wrongAttempts = 0, busy = false;
  const $ = (selector) => document.querySelector(selector);
  const storage = () => deps?.storage || window.KakaMathStorage;
  function done(id) { return storage()?.isSubtractionMissionDone?.(id) ?? false; }
  function unlocked(level) { return storage()?.isSubtractionLevelUnlocked?.(level) ?? level === 1; }
  function updateStars() { const el = $('#subtraction-play-stars') || $('#subtraction-select-stars'); if (el) el.textContent = `${deps.loadState().starsToday}/10`; }
  function object(visual) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = `subtraction-object math-native-emoji subtraction-object--${visual.id}`;
    if (visual.img) {
      const img = document.createElement('img');
      img.className = 'math-truck-token';
      img.src = visual.img;
      img.alt = '';
      img.setAttribute('aria-hidden', 'true');
      el.appendChild(img);
    } else {
      el.textContent = visual.emoji;
    }
    el.setAttribute('aria-label', `一${visual.measure}${visual.label}`);
    el.dataset.object = '1';
    return el;
  }
  function renderEquation(mission) { const el = $('#subtraction-equation'); if (el) el.innerHTML = `${mission.start} − <span class="subtraction-removed">?</span> = <span class="subtraction-result">${mission.remaining}</span>`; }
  function sync(mission) {
    removedCount = document.querySelectorAll('#subtraction-takeaway .subtraction-object').length;
    renderEquation(mission);
    const label = $('#subtraction-takeaway .subtraction-takeaway-label');
    if (label) label.innerHTML = `拿走區（已拿走：${removedCount}${mission.visual.measure}）<br>拖物件入嚟`;
    $('#subtraction-slot')?.classList.toggle('is-ready', removedCount >= mission.remove);
  }
  function finish(mission, level) {
    if (busy) return; busy = true;
    deps?.celebrateMathCorrect?.($('#btn-subtraction-answer'));
    const measureName = `${mission.visual.measure}${mission.visual.label}`;
    const praiseLines = deps?.speech?.FEEDBACK_CORRECT_LINES || ['你好叻呀！'];
    const praise = praiseLines[Math.floor(Math.random() * praiseLines.length)];
    const spoken = `${mission.start}${measureName}減${mission.remove}${measureName}係${mission.remaining}${measureName}。${praise}`;
    const advance = () => {
      if (!done(mission.id)) storage()?.completeSubtractionMission?.(mission.id);
      updateStars();
      const roundEnd = Math.min(level.missions.length - 1, roundStartIndex + ROUND_SIZE - 1);
      if (currentMissionIndex < roundEnd) { currentMissionIndex += 1; busy = false; startMission(currentLevelIndex, currentMissionIndex); return; }
      if (currentMissionIndex >= level.missions.length - 1) storage()?.completeSubtractionLevel?.(level.level);
      deps?.tryEarnStar?.();
      busy = false; showReward(level);
    };
    deps.speech?.playCorrectCue?.({ muted: deps.isMuted?.() });
    if (deps?.speech?.speakThen) deps.speech.speakThen(spoken, { muted: deps.isMuted?.(), rate: 0.86, pitch: 1.06, delayMs: 120 }, advance);
    else { deps.speak?.(spoken, { rate: 0.86 }); setTimeout(advance, 3000); }
  }
  function moveToTakeaway(el, mission) {
    if (busy || !el?.parentElement) return;
    const takeaway = $('#subtraction-takeaway');
    const slot = $('#subtraction-slot');
    if (el.parentElement === takeaway && slot) {
      el.classList.remove('is-taken');
      slot.appendChild(el);
      positionInitialObjects();
      sync(mission);
      return;
    }
    if (takeaway) {
      takeaway.appendChild(el);
      el.classList.add('is-taken');
      el.style.left = '';
      el.style.top = '';
      sync(mission);
    }
  }
  function answer(mission) {
    if (busy) return;
    const feedback = $('#subtraction-feedback');
    if (removedCount !== mission.remove) {
      wrongAttempts += 1;
      deps.speech?.playTryAgainCue?.({ muted: deps.isMuted?.() });
      const leftNow = mission.start - removedCount;
      const measureName = `${mission.visual.measure}${mission.visual.label}`;
      const hint = wrongAttempts === 1
        ? `而家剩低 ${leftNow}${measureName}，目標要剩 ${mission.remaining}${measureName}，再搬一搬試吓？`
        : `試吓搬走 ${mission.remove}${measureName}，再撳回答。`;
      if (feedback) feedback.textContent = hint;
      deps.speak?.(hint);
      return;
    }
    if (feedback) feedback.textContent = '答啱喇！';
    finish(mission, levels[currentLevelIndex]);
  }
  function bindObject(el, mission) {
    el.addEventListener('click', () => moveToTakeaway(el, mission));
    el.addEventListener('pointerdown', (event) => {
      if (busy) return; event.preventDefault(); el.setPointerCapture(event.pointerId); const startX = event.clientX; const startY = event.clientY; let moved = false;
      const move = (e) => { if (Math.hypot(e.clientX - startX, e.clientY - startY) > 8) moved = true; };
      const up = (e) => { el.releasePointerCapture(e.pointerId); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); if (!moved) return; const target = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('#subtraction-takeaway'); if (target) moveToTakeaway(el, mission); };
      el.addEventListener('pointermove', move); el.addEventListener('pointerup', up);
    });
  }
  function renderMission(mission) {
    const slot = $('#subtraction-slot'); const takeaway = $('#subtraction-takeaway'); if (!slot || !takeaway) return;
    slot.innerHTML = ''; takeaway.innerHTML = `<div class="subtraction-takeaway-label">拿走區（已拿走：0${mission.visual.measure}）<br>拖物件入嚟</div>`;
    for (let i = 0; i < mission.start; i += 1) { const el = object(mission.visual); bindObject(el, mission); slot.appendChild(el); }
    positionInitialObjects();
    removedCount = 0; sync(mission);
  }
  function positionInitialObjects() {
    const slot = $('#subtraction-slot'); if (!slot) return;
    const rect = slot.getBoundingClientRect(); const placed = [];
    const overlaps = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    [...slot.querySelectorAll('.subtraction-object')].forEach((el) => {
      const width = el.offsetWidth || 58; const height = el.offsetHeight || 68; let chosen = null;
      for (let attempt = 0; attempt < 80; attempt += 1) {
        const candidate = { x: 8 + Math.random() * Math.max(1, rect.width - width - 16), y: 8 + Math.random() * Math.max(1, rect.height - height - 16), w: width, h: height };
        const padded = { x: candidate.x - 12, y: candidate.y - 12, w: candidate.w + 24, h: candidate.h + 24 };
        if (placed.every((item) => !overlaps(padded, item))) { chosen = candidate; break; }
      }
      if (!chosen) chosen = { x: 8 + (placed.length % 4) * Math.max(64, width + 8), y: 8 + Math.floor(placed.length / 4) * Math.max(76, height + 8), w: width, h: height };
      el.style.left = `${Math.max(4, Math.min(rect.width - width - 4, chosen.x))}px`;
      el.style.top = `${Math.max(4, Math.min(rect.height - height - 4, chosen.y))}px`;
      placed.push(chosen);
    });
  }
  function showReward(level) {
    const nextStart = roundStartIndex + ROUND_SIZE < level.missions.length ? roundStartIndex + ROUND_SIZE : 0;
    if (deps?.showMathRoundReward) {
      deps.showMathRoundReward(`工程車減法隊 5 題完成！攞到一粒星星！`, () => { roundStartIndex = nextStart; startMission(currentLevelIndex, nextStart); });
      return;
    }
    const overlay = $('#math-round-finish'); if (!overlay) return; const msg = $('#math-round-finish-msg'); if (msg) msg.textContent = `${level.title}完成！攞到一個獎勵！`; overlay.hidden = false; deps.playMathStarReward?.();
    if (window.KakaCelebrate?.play) window.KakaCelebrate.play({ root: overlay, muted: deps.isMuted?.() });
    else { deps.speech?.playStarCue?.({ muted: deps.isMuted?.() }); deps.speak?.('今輪玩完喇！你好叻呀！攞到一個獎勵！'); }
    $('#btn-math-round-again').onclick = () => { overlay.hidden = true; roundStartIndex = nextStart; startMission(currentLevelIndex, nextStart); }; $('#btn-math-round-galaxy').onclick = () => { overlay.hidden = true; deps.openGalaxy?.(); };
  }
  function startMission(levelIndex, missionIndex) { currentLevelIndex = levelIndex; currentMissionIndex = missionIndex; wrongAttempts = 0; busy = false; const level = levels[levelIndex]; const mission = level.missions[missionIndex]; const roundTotal = Math.min(ROUND_SIZE, level.missions.length - roundStartIndex); const roundPos = Math.max(1, missionIndex - roundStartIndex + 1); $('#subtraction-play-title').textContent = level.title; $('#subtraction-scenario').textContent = `🚜 ${mission.scenario} · ${mission.visual.emoji}`; $('#subtraction-desc').textContent = `${mission.desc} 完成後撳「回答」。`; $('#subtraction-target-num').textContent = String(mission.remaining); $('#subtraction-target-label').textContent = `${mission.visual.label}（目標剩 ${mission.remaining}${mission.visual.measure}）`; $('#subtraction-mission-progress').textContent = `第 ${roundPos} / ${roundTotal} 題`; $('#subtraction-feedback').textContent = ''; renderMission(mission); updateStars(); deps.showMathScreen('subtractionPlay'); requestAnimationFrame(() => positionInitialObjects()); deps.speak?.(mission.desc); }
  function renderSelect() { const grid = $('#subtraction-level-grid'); if (!grid) return; grid.innerHTML = ''; levels.forEach((level, index) => { const complete = level.missions.every((m) => done(m.id)); const card = document.createElement('button'); card.type = 'button'; card.className = `subtraction-level-card${unlocked(level.level) ? '' : ' is-locked'}${complete ? ' is-done' : ''}`; card.style.setProperty('--subtraction-accent', level.color); card.disabled = !unlocked(level.level); card.innerHTML = `<span class="subtraction-level-kicker">LEVEL ${level.level}</span><strong>${level.targetRange}</strong><span>${level.title.split('・')[1]}</span><small>${level.blurb}</small><span class="subtraction-level-status">${complete ? '已完成・可以再玩' : unlocked(level.level) ? '5 題任務' : '完成 Level 1 後解鎖'}</span>`; card.onclick = () => { const first = level.missions.findIndex((m) => !done(m.id)); roundStartIndex = first < 0 ? 0 : first; startMission(index, roundStartIndex); }; grid.appendChild(card); }); updateStars(); deps.showMathScreen('subtractionSelect'); }
  function openMoonSubtraction() { renderSelect(); }
  function init(options) { deps = options; levels = window.KakaSubtractionData?.subtractionLevels || []; $('#btn-back-math-subtraction-select')?.addEventListener('click', () => deps.openGalaxy()); $('#btn-back-math-subtraction-play')?.addEventListener('click', () => renderSelect()); $('#btn-subtraction-speak')?.addEventListener('click', () => { const mission = levels[currentLevelIndex]?.missions[currentMissionIndex]; if (mission) deps.speak?.(mission.desc); }); $('#btn-subtraction-answer')?.addEventListener('click', () => { const mission = levels[currentLevelIndex]?.missions[currentMissionIndex]; if (mission) answer(mission); }); return levels.length > 0; }
  window.KakaSubtractionGame = { init, openMoonSubtraction, renderSelect, startMission };
})();
