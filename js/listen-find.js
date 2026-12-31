/* Listen & Find — 卡卡英文任務世界 (Plan A: 4 Roleplay Missions + 3 Listening Modes + Free Explore) */
(function () {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const SCENES = window.KAKA_LISTEN_FIND_SCENES || {};

  const screen = $('#screen-listen-find');
  if (!screen || !window.KakaSpeech || !window.KakaStorage) return;

  const wall = $('#listen-find-wall');
  const svg = $('#listen-find-draw');
  const line = $('#listen-find-line');
  const overlay = $('#listen-find-overlay');
  const message = $('#listen-find-message');
  const heading = $('#listen-find-heading');
  const progress = $('#listen-find-progress');
  const mascot = $('#listen-find-mascot');
  const backBtn = $('#btn-listen-find-back');
  const introText = $('#listen-find-intro-text');
  const startEmoji = $('#listen-find-start-emoji');
  const startBody = $('#listen-find-start-body');
  const startBadge = $('#lf-start-badge');
  const startTitle = $('#lf-start-title');
  const roleLabel = $('#listen-find-role-label');
  const customerBubble = $('#lf-customer-bubble');
  const comboBadge = $('#lf-combo-badge');
  const trayTitle = $('#lf-tray-title');
  const trayItems = $('#lf-tray-items');
  const fxLayer = $('#lf-fx-layer');
  const cameraFlash = $('#lf-camera-flash');
  const poster = $('.listen-find-poster', screen);
  const sceneImg = $('.listen-find-scene', screen);

  const targets = new Map();
  let scene = null;
  let playMode = 'word'; // 'word' | 'riddle' | 'combo' | 'explore'
  let order = [];
  let index = 0;
  let comboSecondWord = null;
  let comboStep = 0; // 0 = first of pair, 1 = second of pair
  let active = false;
  let drawingPointerId = null;
  let points = [];
  let previousPraise = -1;
  let wrongStreak = 0;
  let speechFallback = null;
  let nextPromptTimer = null;
  let speechToken = 0;
  let sfxCtx = null;

  function isMuted() {
    try {
      return !!window.KakaStorage.loadState().muted;
    } catch {
      return false;
    }
  }

  function getSfx() {
    if (isMuted()) return null;
    try {
      if (!sfxCtx) sfxCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (sfxCtx.state === 'suspended') sfxCtx.resume();
      return sfxCtx;
    } catch {
      return null;
    }
  }

  function playRoleSfx(role) {
    const ctx = getSfx();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (role === 'photographer') {
      // Crisp camera shutter click
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.06);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.09);
      return;
    }
    if (role === 'dispatcher') {
      // Playful truck honk-honk!
      [0, 0.14].forEach((offset) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(260, now + offset);
        g.gain.setValueAtTime(0.001, now + offset);
        g.gain.linearRampToValueAtTime(0.11, now + offset + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.11);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(now + offset); osc.stop(now + offset + 0.12);
      });
      return;
    }
    // Shopkeeper cash-register ka-ching / farmer bright chime
    const notes = role === 'shopkeeper' ? [783.99, 1046.5, 1318.5] : [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.06;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(t); osc.stop(t + 0.26);
    });
  }

  function speak(text, onEnd) {
    if (speechFallback) window.clearTimeout(speechFallback);
    const token = ++speechToken;
    let ended = false;
    const done = () => {
      if (ended || token !== speechToken) return;
      ended = true;
      if (speechFallback) window.clearTimeout(speechFallback);
      speechFallback = null;
      onEnd?.();
    };
    if (onEnd) {
      const fallbackMs = Math.min(9000, 1500 + text.trim().split(/\s+/).length * 650);
      speechFallback = window.setTimeout(done, fallbackMs);
    }
    window.KakaSpeech.speakEnglishTerm(text, {
      muted: isMuted(),
      rate: 0.88,
      pitch: 1.08,
      delayMs: 0,
      onEnd: done,
    });
  }

  function cancelSpeech() {
    speechToken += 1;
    if (nextPromptTimer) window.clearTimeout(nextPromptTimer);
    nextPromptTimer = null;
    if (speechFallback) window.clearTimeout(speechFallback);
    speechFallback = null;
    window.KakaSpeech.cancelAllSpeech();
  }

  function shuffled(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function itemMeta(word) {
    return scene?.items?.[word] || { emoji: scene?.emoji || '✨', zh: word };
  }

  function targetCount() {
    return scene?.targets?.length || 8;
  }

  function setProgress() {
    if (playMode === 'explore') {
      progress.textContent = '👀 自由探索';
      return;
    }
    progress.textContent = `${index} / ${targetCount()} ✨`;
  }

  function promptFor(word) {
    const meta = itemMeta(word);
    if (playMode === 'riddle' && meta.clue) {
      return meta.clue;
    }
    if (playMode === 'combo' && comboSecondWord) {
      return `First find the ${word}, then find the ${comboSecondWord}!`;
    }
    return meta.order || `Find the ${word}!`;
  }

  function praiseFor(word) {
    const meta = itemMeta(word);
    if (meta.cheer) return meta.cheer;
    const lines = window.KAKA_FIND_PRAISE || [];
    if (!lines.length) return `Great job, Kaka! You found the ${word}!`;
    let next = Math.floor(Math.random() * lines.length);
    if (lines.length > 1 && next === previousPraise) next = (next + 1) % lines.length;
    previousPraise = next;
    return lines[next].replaceAll('{word}', word).replaceAll('{fruit}', word);
  }

  function clearDrawing() {
    points = [];
    drawingPointerId = null;
    line.setAttribute('d', '');
  }

  function spawnSceneFx(targetEl, word) {
    if (!fxLayer || !targetEl || !scene) return;
    const meta = itemMeta(word);
    const stageRect = fxLayer.getBoundingClientRect();
    const tRect = targetEl.getBoundingClientRect();
    const cx = tRect.left + tRect.width / 2 - stageRect.left;
    const cy = tRect.top + tRect.height / 2 - stageRect.top;

    // Camera white flash for Zoo Photographer!
    if (scene.role === 'photographer' && cameraFlash) {
      cameraFlash.classList.remove('is-flashing');
      void cameraFlash.offsetWidth;
      cameraFlash.classList.add('is-flashing');
    }

    const burst = document.createElement('div');
    burst.className = `lf-fx-burst lf-fx--${scene.role || 'shopkeeper'}`;
    burst.style.left = `${Math.max(54, Math.min(stageRect.width - 54, cx))}px`;
    burst.style.top = `${Math.max(44, Math.min(stageRect.height - 44, cy))}px`;

    if (scene.role === 'farmer') {
      burst.innerHTML = `<span class="fx-main">${meta.treat || '🥕'} 💚</span><span class="fx-sub">${meta.sound || word}</span>`;
    } else if (scene.role === 'photographer') {
      burst.innerHTML = `<span class="fx-polaroid"><span>${meta.emoji}</span><small>${word}</small></span>`;
    } else if (scene.role === 'dispatcher') {
      burst.innerHTML = `<span class="fx-main">${meta.emoji} 🏗️ +1F</span><span class="fx-sub">${word}</span>`;
    } else {
      burst.innerHTML = `<span class="fx-main">${meta.emoji} ✨</span><span class="fx-sub">${word} · ${meta.zh}</span>`;
    }

    fxLayer.appendChild(burst);
    setTimeout(() => burst.remove(), 1150);
  }

  function renderMissionTray() {
    if (!trayItems || !trayTitle || !scene) return;
    trayTitle.textContent = scene.trayTitle || '✨ 已完成';
    const doneWords = order.slice(0, index);
    if (scene.role === 'dispatcher') {
      // Visual stacked building floors (1F..8F)!
      const total = targetCount();
      trayItems.className = 'lf-tray-items lf-tray-tower';
      trayItems.replaceChildren(...Array.from({ length: total }, (_, i) => {
        const floor = document.createElement('span');
        const built = i < doneWords.length;
        floor.className = `lf-tower-floor${built ? ' is-built' : ''}`;
        floor.textContent = built ? `${i + 1}F` : '';
        return floor;
      }));
      return;
    }
    trayItems.className = `lf-tray-items${scene.role === 'photographer' ? ' lf-tray-polaroids' : ''}`;
    if (!doneWords.length) {
      trayItems.innerHTML = '<span class="lf-tray-empty">開始收集！</span>';
      return;
    }
    trayItems.replaceChildren(...doneWords.map((w) => {
      const m = itemMeta(w);
      const chip = document.createElement('span');
      chip.className = scene.role === 'photographer' ? 'lf-polaroid-mini' : 'lf-tray-chip';
      chip.innerHTML = `<span>${m.emoji}</span>${scene.role === 'photographer' ? `<small>${w}</small>` : ''}`;
      chip.title = `${w} (${m.zh})`;
      return chip;
    }));
  }

  function syncModeButtons() {
    $$('[data-lf-mode]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.lfMode === playMode));
    });
    $$('[data-lf-start-mode]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.lfStartMode === playMode));
    });
    screen.dataset.lfMode = playMode;
  }

  function setMode(nextMode, { restart = false } = {}) {
    if (!['word', 'riddle', 'combo', 'explore'].includes(nextMode)) return;
    playMode = nextMode;
    syncModeButtons();
    if (restart && scene && screen.classList.contains('is-playing')) {
      startRound();
    }
  }

  function refreshChapterStamps() {
    const todayCoins = window.KakaStorage.coinsTodayMap?.() || {};
    $$('[data-chapter-stamp]').forEach((el) => {
      const id = el.dataset.chapterStamp;
      const done = Boolean(todayCoins[`listen-find-${id}`]);
      el.textContent = done ? '⭐ 今日已通關' : '🎯 開始任務';
      el.classList.toggle('is-done', done);
    });
  }

  function finishRound() {
    active = false;
    comboSecondWord = null;
    if (comboBadge) comboBadge.hidden = true;
    heading.textContent = scene?.role === 'dispatcher'
      ? '🏢 大樓封頂！'
      : scene?.role === 'photographer'
        ? '📸 相簿集齊！'
        : 'Amazing work! 🌟';
    const coin = window.KakaStorage.earnCoinForMode(
      `listen-find-${scene?.id || 'default'}`,
      scene?.coinLabel || 'Listen & Find',
    );
    window.KakaLearn?.refreshRewards?.();
    refreshChapterStamps();
    const gained = !!coin.gained;
    message.textContent = gained
      ? (scene?.finishGained || 'You found every picture and earned an AEON coin!')
      : (scene?.finishKept || 'You found every picture! Your coin for this scene is already collected today.');
    const recap = $('#listen-find-recap');
    if (recap) {
      recap.textContent = `You found: ${order.slice(0, index).join(' ✓ ')} ✓`;
      recap.hidden = false;
    }
    $('#btn-listen-find-again').hidden = false;
    playRoleSfx('shopkeeper');
    speak(gained
      ? (scene?.finishSpeakGained || 'Amazing work! You found every picture and earned a coin!')
      : (scene?.finishSpeakKept || 'Amazing work! You found every picture!'));
  }

  function askForTarget() {
    if (index >= order.length) {
      finishRound();
      return;
    }
    active = true;
    wrongStreak = 0;
    targets.forEach((target) => target.classList.remove('is-hint'));

    // Rotate customer emoji for Fruit Shop!
    if (customerBubble) {
      if (scene?.role === 'shopkeeper' && scene.customers?.length) {
        customerBubble.textContent = scene.customers[index % scene.customers.length];
        customerBubble.hidden = false;
      } else {
        customerBubble.hidden = true;
      }
    }

    // 2-step Combo Mode: pair current + next item
    if (playMode === 'combo' && index + 1 < order.length) {
      comboSecondWord = order[index + 1];
      comboStep = 0;
      if (comboBadge) {
        comboBadge.textContent = '⭐⭐⭐ 雙重指令：先搵第 1 個，再搵第 2 個！';
        comboBadge.hidden = false;
      }
    } else {
      comboSecondWord = null;
      comboStep = 0;
      if (comboBadge) comboBadge.hidden = true;
    }

    const currentWord = order[index];
    const meta = itemMeta(currentWord);
    heading.textContent = playMode === 'riddle'
      ? '🕵️ 英文小謎語！'
      : playMode === 'combo' && comboSecondWord
        ? '⚡ 雙重指令任務！'
        : (scene?.findHeading || 'Find the picture!');
    message.textContent = playMode === 'riddle'
      ? (meta.clue || scene?.listenHint || 'Listen carefully!')
      : playMode === 'combo' && comboSecondWord
        ? '聽清楚兩個目標，按次序逐個點！'
        : (scene?.listenHint || 'Listen carefully, then find the picture.');

    setProgress();
    renderMissionTray();
    layoutScene();
    speak(promptFor(currentWord));
  }

  function startRound() {
    if (!scene) return;
    window.KakaSpeech.warmAudio();
    window.KakaSpeech.warmEnglishVoice();
    cancelSpeech();
    targets.forEach((target) => {
      target.classList.remove('is-found', 'is-wrong', 'is-hint');
      target.setAttribute('aria-pressed', 'false');
    });
    wrongStreak = 0;
    comboSecondWord = null;
    comboStep = 0;
    $('#btn-listen-find-again').hidden = true;
    const recap = $('#listen-find-recap');
    if (recap) recap.hidden = true;
    mascot.classList.remove('is-celebrating');
    overlay.hidden = true;
    screen.classList.add('is-playing');
    order = shuffled(scene.targets.map(([word]) => word));
    index = 0;
    setProgress();
    renderMissionTray();
    layoutScene();

    if (playMode === 'explore') {
      active = true;
      if (customerBubble) customerBubble.hidden = true;
      if (comboBadge) comboBadge.hidden = true;
      heading.textContent = '👀 自由點讀探索';
      message.textContent = '隨便點場景入面任何一樣嘢，聽英文名同有趣提示！';
      speak(`Tap any ${scene.noun || 'picture'} to hear its name!`);
    } else {
      askForTarget();
    }
    requestAnimationFrame(layoutScene);
  }

  function containRect(img) {
    const naturalWidth = img.naturalWidth || scene?.width || 1672;
    const naturalHeight = img.naturalHeight || scene?.height || 941;
    const width = img.clientWidth;
    const height = img.clientHeight;
    if (!width || !height) return { left: 0, top: 0, width: 0, height: 0 };
    const scale = Math.min(width / naturalWidth, height / naturalHeight);
    const paintedWidth = naturalWidth * scale;
    const paintedHeight = naturalHeight * scale;
    return {
      left: (width - paintedWidth) / 2,
      top: (height - paintedHeight) / 2,
      width: paintedWidth,
      height: paintedHeight,
    };
  }

  function layoutScene() {
    const img = $('.listen-find-scene', screen);
    const stage = img?.closest('.listen-find-stage');
    if (!img || !wall || !svg) return;
    const painted = containRect(img);
    if (stage) {
      wall.style.left = `${painted.left}px`;
      wall.style.top = `${painted.top}px`;
      wall.style.width = `${painted.width}px`;
      wall.style.height = `${painted.height}px`;
      wall.style.right = 'auto';
      wall.style.bottom = 'auto';
    }
    if (painted.width && painted.height) {
      svg.setAttribute('viewBox', `0 0 ${painted.width} ${painted.height}`);
    }
  }

  function targetAtPoint(x, y) {
    return [...targets.values()].find((target) => {
      if (playMode !== 'explore' && target.classList.contains('is-found')) return false;
      const rect = target.getBoundingClientRect();
      return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
    });
  }

  function targetInsideCircle(pointsForCircle) {
    const xs = pointsForCircle.map((p) => p.x);
    const ys = pointsForCircle.map((p) => p.y);
    const box = {
      left: Math.min(...xs),
      right: Math.max(...xs),
      top: Math.min(...ys),
      bottom: Math.max(...ys),
    };
    return [...targets.values()].find((target) => {
      if (playMode !== 'explore' && target.classList.contains('is-found')) return false;
      const rect = target.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      return cx >= box.left && cx <= box.right && cy >= box.top && cy <= box.bottom;
    });
  }

  function answerTarget(target) {
    if (!active || !target) return;
    const picked = target.dataset.target;

    // 👀 Free Tap & Explore mode: celebrate every tap!
    if (playMode === 'explore') {
      const meta = itemMeta(picked);
      playRoleSfx(scene?.role);
      spawnSceneFx(target, picked);
      heading.textContent = `${meta.emoji} ${picked}`;
      message.textContent = `${meta.zh} — ${meta.cheer || meta.clue || picked}`;
      speak(`${picked}! ${meta.cheer || ''}`);
      return;
    }

    const expected = comboSecondWord && comboStep === 1 ? comboSecondWord : order[index];
    if (picked === expected) {
      target.classList.add('is-found');
      target.classList.remove('is-wrong', 'is-hint');
      target.setAttribute('aria-pressed', 'true');
      playRoleSfx(scene?.role);
      spawnSceneFx(target, expected);
      window.KakaStorage.tryEarnStar?.();
      window.KakaLearn?.refreshRewards?.();

      // If 2-step Combo just completed Step 1, immediately ask for Step 2!
      if (playMode === 'combo' && comboSecondWord && comboStep === 0) {
        comboStep = 1;
        index += 1;
        wrongStreak = 0;
        setProgress();
        renderMissionTray();
        if (comboBadge) comboBadge.textContent = `✅ 第 1 個搞掂！跟住搵第 2 個！`;
        message.textContent = `Great! Now find the second one!`;
        speak(`Nice! Now find the ${comboSecondWord}!`);
        return;
      }

      active = false;
      index += 1;
      comboSecondWord = null;
      comboStep = 0;
      setProgress();
      renderMissionTray();
      const meta = itemMeta(expected);
      heading.textContent = `${meta.emoji} ${expected}!`;
      message.textContent = praiseFor(expected);
      mascot.classList.remove('is-celebrating');
      void mascot.offsetWidth;
      mascot.classList.add('is-celebrating');
      speak(praiseFor(expected), () => {
        nextPromptTimer = window.setTimeout(askForTarget, 420);
      });
      return;
    }

    wrongStreak += 1;
    target.classList.remove('is-wrong');
    void target.offsetWidth;
    target.classList.add('is-wrong');
    const pickedMeta = itemMeta(picked);
    message.textContent = `That's ${pickedMeta.emoji} ${picked}! ${scene?.wrongHint || 'Listen again!'}`;
    if (wrongStreak >= 2) {
      targets.get(expected)?.classList.add('is-hint');
    }
    speak(`That is ${picked}.`, () => speak(promptFor(expected)));
  }

  function rebuildTargets() {
    targets.clear();
    $$('.listen-find-target', wall).forEach((el) => el.remove());
    (scene?.targets || []).forEach(([word, cx, cy, w, h]) => {
      const el = document.createElement('div');
      el.className = 'listen-find-target';
      el.dataset.target = word;
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.setAttribute('aria-label', scene?.noun || 'picture');
      el.style.left = `${cx}%`;
      el.style.top = `${cy}%`;
      el.style.width = `${w}%`;
      el.style.height = `${h}%`;
      el.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          answerTarget(el);
        }
      });
      wall.appendChild(el);
      targets.set(word, el);
    });
  }

  function applySceneCopy() {
    if (!scene) return;
    screen.dataset.role = scene.role || 'shopkeeper';
    if (introText) introText.textContent = scene.intro;
    if (startEmoji) startEmoji.textContent = scene.emoji;
    if (startBadge) startBadge.textContent = scene.roleBadge || '✨ MISSION';
    if (startTitle) startTitle.textContent = scene.roleTitle || 'Ready to play?';
    if (startBody) startBody.innerHTML = scene.startBody;
    if (roleLabel) roleLabel.textContent = scene.roleBadge || 'YOUR MISSION';
    if (poster) poster.setAttribute('aria-label', scene.posterLabel);
    if (wall) wall.setAttribute('aria-label', scene.wallLabel);
    if (sceneImg) {
      sceneImg.src = scene.image;
      sceneImg.alt = scene.alt;
      sceneImg.width = scene.width;
      sceneImg.height = scene.height;
    }
  }

  function loadScene(id) {
    scene = SCENES[id] || SCENES['fruit-shop'] || Object.values(SCENES)[0];
    if (!scene) return;
    applySceneCopy();
    rebuildTargets();
    renderMissionTray();
  }

  function pointerPoint(event) {
    const rect = wall.getBoundingClientRect();
    return { x: event.clientX, y: event.clientY, localX: event.clientX - rect.left, localY: event.clientY - rect.top };
  }

  function bindDrawing() {
    wall.addEventListener('pointerdown', (event) => {
      if (!active) return;
      drawingPointerId = event.pointerId;
      wall.setPointerCapture?.(event.pointerId);
      const pt = pointerPoint(event);
      points = [pt];
      line.setAttribute('d', `M ${pt.localX} ${pt.localY}`);
    });
    wall.addEventListener('pointermove', (event) => {
      if (!active || drawingPointerId !== event.pointerId) return;
      const pt = pointerPoint(event);
      points.push(pt);
      const d = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.localX} ${p.localY}`).join(' ');
      line.setAttribute('d', d);
    });
    wall.addEventListener('pointerup', (event) => {
      if (!active || drawingPointerId !== event.pointerId) return;
      const moved = points.some((point) => Math.hypot(point.x - points[0].x, point.y - points[0].y) > 16);
      const target = moved ? targetInsideCircle(points) : targetAtPoint(event.clientX, event.clientY);
      clearDrawing();
      if (target) {
        answerTarget(target);
      } else {
        nudgeEmpty();
      }
    });
    wall.addEventListener('pointercancel', clearDrawing);
  }

  function nudgeEmpty() {
    if (!active || playMode === 'explore') return;
    const expected = comboSecondWord && comboStep === 1 ? comboSecondWord : order[index];
    message.textContent = scene?.keepHint || 'Keep listening! Circle or tap it.';
    speak('Keep listening!', () => { if (expected) speak(promptFor(expected)); });
  }

  function bindLayout() {
    const img = $('.listen-find-scene', screen);
    const posterEl = img?.closest('.listen-find-poster');
    const stage = img?.closest('.listen-find-stage');
    const side = $('.listen-find-side', screen);
    const relayout = () => layoutScene();
    window.addEventListener('resize', relayout, { passive: true });
    window.addEventListener('orientationchange', () => {
      relayout();
      requestAnimationFrame(relayout);
      window.setTimeout(relayout, 200);
    }, { passive: true });
    window.visualViewport?.addEventListener('resize', relayout, { passive: true });
    if (typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(relayout);
      if (posterEl) observer.observe(posterEl);
      if (stage) observer.observe(stage);
      if (img) observer.observe(img);
      if (side) observer.observe(side);
    }
    img?.addEventListener('load', relayout);
  }

  function showPicker() {
    cancelSpeech();
    active = false;
    scene = null;
    comboSecondWord = null;
    clearDrawing();
    screen.classList.add('is-picking');
    screen.classList.remove('is-playing');
    overlay.hidden = true;
    $('#btn-listen-find-again').hidden = true;
    const recap = $('#listen-find-recap');
    if (recap) recap.hidden = true;
    if (backBtn) backBtn.textContent = '← 英文學習';
    heading.textContent = 'Listen carefully...';
    message.textContent = 'Get ready to play!';
    index = 0;
    wrongStreak = 0;
    refreshChapterStamps();
    setProgress();
    layoutScene();
  }

  function chooseChapter(id) {
    loadScene(id);
    screen.classList.remove('is-picking', 'is-playing');
    overlay.hidden = false;
    $('#btn-listen-find-again').hidden = true;
    if (backBtn) backBtn.textContent = '← 選場景';
    heading.textContent = scene?.roleTitle || 'Listen carefully...';
    message.textContent = scene?.roleDesc || 'Get ready to play!';
    index = 0;
    syncModeButtons();
    setProgress();
    layoutScene();
    requestAnimationFrame(layoutScene);
  }

  function open() {
    $('.screen.active')?.classList.remove('active');
    screen.classList.add('active');
    showPicker();
    window.KakaStarFx?.hideRanger?.();
  }

  function close() {
    active = false;
    cancelSpeech();
    scene = null;
    screen.classList.remove('is-playing', 'is-picking');
    window.KakaPhonics?.openEnglishHub?.();
  }

  function goBack() {
    if (screen.classList.contains('is-picking')) {
      close();
      return;
    }
    showPicker();
  }

  $('#btn-english-listen-find')?.addEventListener('click', open);
  backBtn?.addEventListener('click', goBack);
  $('#btn-listen-find-start')?.addEventListener('click', startRound);
  $('#btn-listen-find-again')?.addEventListener('click', startRound);
  $('#btn-listen-find-listen')?.addEventListener('click', () => {
    if (!active) return;
    if (playMode === 'explore') {
      speak(`Tap any ${scene?.noun || 'picture'} to explore!`);
      return;
    }
    const expected = comboSecondWord && comboStep === 1 ? comboSecondWord : order[index];
    if (expected) speak(promptFor(expected));
  });

  $$('[data-lf-mode]').forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.lfMode, { restart: true }));
  });
  $$('[data-lf-start-mode]').forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.lfStartMode, { restart: false }));
  });

  const chapterButtons = $$('[data-listen-find-chapter]');
  const chapterGrid = $('.listen-find-chapters');
  if (chapterGrid) chapterGrid.dataset.chapters = String(chapterButtons.length);
  chapterButtons.forEach((btn) => {
    btn.addEventListener('click', () => chooseChapter(btn.dataset.listenFindChapter));
  });
  bindDrawing();
  bindLayout();
  syncModeButtons();
  window.KakaPhonics?.warmEnglishVoice?.();
  window.KakaListenFind = {
    open,
    layoutScene,
    containRect,
    chooseChapter,
    setMode,
    getCurrentWord: () => (comboSecondWord && comboStep === 1 ? comboSecondWord : order[index] || null),
    isActive: () => active,
  };
})();
