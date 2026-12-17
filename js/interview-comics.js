(() => {
  'use strict';
  const levels = window.INTERVIEW_COMICS || [];
  const soonLevels = window.INTERVIEW_COMICS_SOON || [];
  const storage = window.KakaStorage || {};
  const speech = window.KakaSpeech || {};
  const $ = (id) => document.getElementById(id);
  const TOPIC_ID = 'interview-comics';
  const HUB_HREF = 'common-sense.html';
  const MAX_MS = 90 * 1000;
  const MIME_TYPES = ['audio/mp4', 'audio/aac', 'audio/webm;codecs=opus', 'audio/webm'];
  const KID_SELF_LABELS = { all: '我講齊喇', loud: '我講大聲', done: '我講完喇' };
  const RETRY_LINE = '再講一次呀';

  const wall = $('wall');
  const play = $('play');
  let current = null;
  let recorder = null;
  let recordStream = null;
  let chunks = [];
  let recordTimer = null;
  let recordStartedAt = 0;
  let playbackUrl = '';
  let localDone = new Set();
  let practiceMode = 'guided';
  let playPhase = 'listen';
  let stepIndex = 0;
  let guidedPracticeCount = 0;
  let hasRecording = false;
  let livePracticePending = false;

  function mediaImg(src, alt, eager) {
    if (!src) return '';
    const prio = eager ? ' fetchpriority="high"' : '';
    return (
      `<span class="cs-media">` +
      `<span class="cs-shimmer" aria-hidden="true"></span>` +
      `<img src="${src}" alt="${alt || ''}" width="640" height="480" ` +
      `loading="${eager ? 'eager' : 'lazy'}" decoding="async"${prio}>` +
      `</span>`
    );
  }

  function bindMedia(root) {
    const scope = root || document;
    scope.querySelectorAll('.cs-media img').forEach((img) => {
      const slot = img.closest('.cs-media');
      const instant = img.complete && img.naturalWidth > 0;
      const ready = () => {
        img.classList.toggle('is-instant', instant);
        img.classList.add('is-ready');
        slot?.classList.add('is-ready');
      };
      if (instant) {
        ready();
        return;
      }
      img.addEventListener('load', ready, { once: true });
      img.addEventListener('error', ready, { once: true });
    });
  }

  function pickMimeType() {
    if (typeof MediaRecorder === 'undefined') return '';
    return MIME_TYPES.find((type) => {
      try { return MediaRecorder.isTypeSupported(type); } catch { return false; }
    }) || '';
  }

  function kidPanelButtons() {
    return [...document.querySelectorAll('#kid-panel-grid .kid-panel-btn')];
  }

  function kidSelfButtons() {
    return [...document.querySelectorAll('#kid-self .kid-self-btn')];
  }

  function allKidPanelsOn() {
    const buttons = kidPanelButtons();
    return buttons.length === 4 && buttons.every((btn) => btn.classList.contains('is-on'));
  }

  function allKidSelfOn() {
    const buttons = kidSelfButtons();
    return buttons.length === 3 && buttons.every((btn) => btn.classList.contains('is-on'));
  }

  function allChecksOn() {
    return [...document.querySelectorAll('#parent-checks input[type="checkbox"]')]
      .every((box) => box.checked);
  }

  function bothSidesAgree() {
    return allKidPanelsOn() && allKidSelfOn() && allChecksOn();
  }

  function parentTouched() {
    return [...document.querySelectorAll('#parent-checks input[type="checkbox"]')]
      .some((box) => box.checked);
  }

  function setKidOn(btn, on) {
    btn.classList.toggle('is-on', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  function isLevelDone(id) {
    if (!id) return false;
    if (storage.isKeyPassed?.(TOPIC_ID, id)) return true;
    return localDone.has(id);
  }

  function markLevelDone(id) {
    localDone.add(id);
    if (storage.markTopicPassed) storage.markTopicPassed(TOPIC_ID, id);
  }

  function setStatus(text, tone) {
    const el = $('status-note');
    el.textContent = text || '';
    if (tone) el.dataset.tone = tone;
    else delete el.dataset.tone;
  }

  function revokePlayback() {
    if (playbackUrl) {
      URL.revokeObjectURL(playbackUrl);
      playbackUrl = '';
    }
    const audio = $('playback-audio');
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
  }

  function stopTracks() {
    if (recordStream) {
      recordStream.getTracks().forEach((track) => track.stop());
      recordStream = null;
    }
  }

  function stopRecording({ silent } = {}) {
    window.clearInterval(recordTimer);
    recordTimer = null;
    const active = recorder;
    recorder = null;
    if (active && active.state !== 'inactive') {
      try { active.stop(); } catch { /* already stopped */ }
    } else {
      stopTracks();
    }
    $('btn-record').classList.remove('is-recording');
    $('btn-record').textContent = practiceMode === 'independent' ? '🎤 開始自主複述' : '🎤 跟提示講故事';
    if (!silent) setStatus(practiceMode === 'guided'
      ? '錄音停咗。可以聽返自己，再跟提示練習。'
      : '錄音停咗。可以聽返自己，再撳亮講過嘅四格。', 'ok');
  }

  function speakLine(text) {
    if (!text) return;
    speech.unlockSpeech?.();
    if (speech.speakTerm) speech.speakTerm(text, { rate: 0.92, pitch: 1.05 });
  }

  function currentPanel() {
    return current?.panels?.[stepIndex] || null;
  }

  function panelModelLine(panel) {
    if (!panel) return '';
    return panel.modelLine || `${panel.beat}，${panel.caption || ''}`.trim();
  }

  function resetKidLoop() {
    kidPanelButtons().forEach((btn) => setKidOn(btn, false));
    kidSelfButtons().forEach((btn) => setKidOn(btn, false));
    document.querySelectorAll('#comic-board .comic-panel').forEach((panel) => {
      panel.classList.remove('is-lit');
    });
    document.querySelectorAll('#parent-checks input[type="checkbox"]').forEach((box) => {
      box.checked = false;
    });
    $('kid-self').classList.add('hidden');
    $('model-box').classList.toggle('hidden', practiceMode === 'independent' || playPhase === 'step');
    $('parent-checks').classList.add('hidden');
    $('play-actions').classList.add('hidden');
    $('guided-actions').classList.add('hidden');
    $('retry-note').classList.add('hidden');
  }

  function syncComicLights() {
    const onBeats = new Set(
      kidPanelButtons().filter((btn) => btn.classList.contains('is-on')).map((btn) => btn.dataset.beat),
    );
    document.querySelectorAll('#comic-board .comic-panel').forEach((panel) => {
      panel.classList.toggle('is-lit', onBeats.has(panel.dataset.beat));
    });
  }

  function revealClosedLoop() {
    const isGuided = practiceMode === 'guided';
    const panelsReady = allKidPanelsOn();
    const selfReady = panelsReady && allKidSelfOn();
    $('kid-self').classList.toggle('hidden', isGuided || !panelsReady);
    if (playPhase === 'full' || playPhase === 'listen') {
      $('model-box').classList.toggle('hidden', !isGuided);
    }
    $('parent-checks').classList.toggle('hidden', isGuided || !selfReady);
    $('play-actions').classList.toggle('hidden', isGuided || !selfReady);
    $('guided-actions').classList.toggle('hidden', !isGuided || playPhase !== 'full' || (!hasRecording && !livePracticePending));
    $('btn-live-practice').classList.toggle('hidden', !livePracticePending);
    $('btn-independent').classList.toggle('hidden', guidedPracticeCount < 2);
    refreshCompleteButton();
  }

  function showReview() {
    play.classList.add('is-reviewing');
    renderKidPanels();
    resetKidLoop();
    $('kid-panels').classList.toggle('hidden', practiceMode === 'guided');
    $('btn-record').classList.toggle('hidden', practiceMode === 'guided' || playPhase === 'listen' || playPhase === 'step');
    revealClosedLoop();
    $('kid-panels').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function hideReview() {
    play.classList.remove('is-reviewing');
    $('btn-record').classList.toggle('hidden', playPhase !== 'full' && playPhase !== 'solo');
    $('playback').classList.add('hidden');
    $('kid-panels').classList.add('hidden');
    $('completion').classList.add('hidden');
    $('guided-actions').classList.add('hidden');
    document.querySelectorAll('#comic-board .comic-panel').forEach((panel) => {
      panel.classList.remove('is-preview');
    });
    resetKidLoop();
    refreshCompleteButton();
  }

  function refreshStars() {
    const done = current ? isLevelDone(current.id) : levels.some((level) => isLevelDone(level.id));
    const pill = $('star-pill');
    pill.textContent = done ? '★' : '☆';
    pill.classList.toggle('is-empty', !done);
  }

  function refreshCompleteButton() {
    const already = current && isLevelDone(current.id);
    const parentOpen = !$('parent-checks').classList.contains('hidden');
    const agree = bothSidesAgree();
    $('btn-complete').disabled = !agree;
    $('btn-complete').textContent = already ? '完成' : '完成・領星';
    const showRetry = parentOpen && parentTouched() && !allChecksOn();
    $('retry-note').classList.toggle('hidden', !showRetry);
    if (showRetry) setStatus(RETRY_LINE);
    else if (parentOpen && agree) setStatus('');
    if (already) $('completion').classList.remove('hidden');
  }

  function renderWall() {
    const playable = levels.map((level, levelIndex) => {
      const done = isLevelDone(level.id);
      const cover = level.panels[0];
      const dots = level.panels.map((panel, index) => (
        `<span class="level-dot" aria-hidden="true">${index + 1}</span>`
      )).join('');
      return `<article class="level-card" data-level="${level.id}">
        <div class="level-cover">${mediaImg(cover.image, cover.alt, levelIndex === 0)}
          <div class="level-dots">${dots}</div>
        </div>
        <div class="level-meta">
          <strong>${level.place}：${level.title}${done ? ' <span class="done-tag">★</span>' : ''}</strong>
          <p>聽標準答案 → 逐格講 → 自己講</p>
        </div>
        <button type="button" class="start-btn" data-start="${level.id}">${level.startLabel}</button>
      </article>`;
    }).join('');
    const soon = soonLevels.map((level) => (
      `<article class="level-card pack-soon" aria-disabled="true">
        <div class="level-meta">
          <strong>${level.place}：${level.title}</strong>
          <p>${level.blurb || '即將推出'}</p>
        </div>
      </article>`
    )).join('');
    $('level-grid').innerHTML = playable + soon;
    $('level-grid').querySelectorAll('[data-start]').forEach((button) => {
      button.addEventListener('click', () => openLevel(button.dataset.start));
    });
    bindMedia($('level-grid'));
    $('brand-title').textContent = '面試四格';
    $('brand-kicker').textContent = '常識樂園・粵語';
    $('back-link').setAttribute('href', HUB_HREF);
    $('back-link').textContent = '← 常識';
    refreshStars();
  }

  function renderBeatCues() {
    $('beat-cues').innerHTML = current.panels.map((panel, index) => (
      `<span class="beat-cue${index === stepIndex && playPhase === 'step' ? ' is-active' : ''}${index < stepIndex && playPhase === 'step' ? ' is-done' : ''}" data-beat="${panel.beat}"><b>${index + 1}</b>${panel.beat}</span>`
    )).join('');
  }

  function renderComic() {
    renderBeatCues();
    if (playPhase === 'step') {
      const panel = currentPanel();
      $('comic-board').innerHTML = panel ? (
        `<figure class="comic-panel is-focus" data-beat="${panel.beat}">
          <div class="comic-hit" data-beat="${panel.beat}" aria-label="${panel.beat}">
            ${mediaImg(panel.image, panel.alt, true)}
          </div>
          <figcaption><b>${stepIndex + 1}</b>${panel.beat}</figcaption>
        </figure>`
      ) : '';
      $('step-progress').hidden = false;
      $('step-progress').innerHTML = current.panels.map((_, index) => (
        `<span class="step-dot${index === stepIndex ? ' is-active' : ''}${index < stepIndex ? ' is-done' : ''}"></span>`
      )).join('');
    } else {
      $('comic-board').innerHTML = current.panels.map((panel) => (
        `<figure class="comic-panel" data-beat="${panel.beat}">
          <button type="button" class="comic-hit" data-beat="${panel.beat}" aria-label="撳亮${panel.beat}">
            ${mediaImg(panel.image, panel.alt, true)}
          </button>
          <figcaption>${panel.beat}</figcaption>
        </figure>`
      )).join('');
      $('comic-board').querySelectorAll('.comic-hit').forEach((button) => {
        button.addEventListener('click', () => onComicHit(button.dataset.beat));
      });
      $('step-progress').hidden = true;
      $('step-progress').innerHTML = '';
    }
    bindMedia($('comic-board'));
  }

  function renderKidPanels() {
    if (!current) return;
    $('kid-panel-grid').innerHTML = current.panels.map((panel) => (
      `<button type="button" class="kid-panel-btn" data-beat="${panel.beat}" aria-pressed="false">${panel.beat}</button>`
    )).join('');
    kidPanelButtons().forEach((button) => {
      button.addEventListener('click', () => toggleKidPanel(button.dataset.beat));
    });
  }

  function applyPhaseChrome() {
    play.dataset.phase = playPhase;
    $('listen-actions').classList.toggle('hidden', playPhase !== 'listen');
    $('step-actions').classList.toggle('hidden', playPhase !== 'step');
    $('full-prompt-row').classList.toggle('hidden', playPhase !== 'full' && playPhase !== 'solo');
    $('btn-record').classList.toggle('hidden', playPhase !== 'full' && playPhase !== 'solo');
    $('guided-count').classList.toggle('hidden', playPhase === 'listen' || playPhase === 'step');
    $('privacy-note').classList.toggle('hidden', playPhase === 'listen' || playPhase === 'step');

    if (playPhase === 'listen') {
      $('stage-title').textContent = '先聽標準答案';
      $('stage-hint').textContent = '聽完成個故事，再逐格望圖講。';
      $('model-heading').textContent = '故事範讀';
      $('model-text').textContent = current.modelStory;
      $('model-box').classList.remove('hidden');
      $('btn-model').textContent = '🔊 再聽故事';
      $('btn-record').classList.add('hidden');
    } else if (playPhase === 'step') {
      const panel = currentPanel();
      $('stage-title').textContent = `逐格跟講・${panel?.beat || ''}`;
      $('stage-hint').textContent = '聽呢格標準句，望住大圖講一次，再撳「我講完呢格」。';
      $('model-heading').textContent = `${panel?.beat || ''}・標準句`;
      $('model-text').textContent = panelModelLine(panel);
      $('model-box').classList.remove('hidden');
      $('btn-model').textContent = '🔊 聽呢格';
      $('btn-step-back').disabled = stepIndex <= 0;
      $('btn-step-done').textContent = stepIndex >= 3 ? '四格講完・串埋講 →' : '我講完呢格 →';
    } else if (playPhase === 'full') {
      practiceMode = 'guided';
      $('stage-title').textContent = '串埋講一次';
      $('stage-hint').textContent = '望住四幅圖，用第一／然後／後來／最後講晒。';
      $('prompt-text').textContent = current.prompt;
      $('model-heading').textContent = '故事範讀';
      $('model-text').textContent = current.modelStory;
      $('model-box').classList.remove('hidden');
      $('btn-model').textContent = '🔊 再聽故事';
      $('btn-record').textContent = '🎤 跟提示講故事';
      $('guided-count').textContent = `跟提示練習：${guidedPracticeCount} 次${guidedPracticeCount < 2 ? '；練習 2 次後可試自主複述' : '；已可以試自主複述'}`;
    } else if (playPhase === 'solo') {
      practiceMode = 'independent';
      $('stage-title').textContent = '試吓自己講';
      $('stage-hint').textContent = '望住四幅圖自己講一次；提示詞仍然喺度幫你。';
      $('prompt-text').textContent = '試吓用自己嘅說話，講返呢四幅圖。';
      $('model-box').classList.add('hidden');
      $('btn-record').textContent = '🎤 開始自主複述';
    }
    renderComic();
  }

  function setPlayPhase(phase, { speak } = {}) {
    playPhase = phase;
    if (phase === 'step') stepIndex = Math.min(Math.max(stepIndex, 0), 3);
    hideReview();
    hasRecording = false;
    livePracticePending = false;
    applyPhaseChrome();
    if (speak === false) return;
    if (phase === 'listen') speakLine(current.modelStory);
    else if (phase === 'step') speakLine(panelModelLine(currentPanel()));
  }

  function beginStepPhase() {
    stepIndex = 0;
    setPlayPhase('step');
    setStatus('望住大圖，聽完標準句就講呢格。', 'ok');
  }

  function speakCurrentStep() {
    speakLine(panelModelLine(currentPanel()));
  }

  function finishCurrentStep() {
    if (playPhase !== 'step') return;
    if (stepIndex < 3) {
      stepIndex += 1;
      applyPhaseChrome();
      speakLine(panelModelLine(currentPanel()));
      setStatus(`而家係「${currentPanel().beat}」。`, 'ok');
      return;
    }
    guidedPracticeCount = 0;
    setPlayPhase('full', { speak: false });
    setStatus('四格都跟過喇！而家串埋講一次。', 'ok');
    speakLine(current.prompt);
  }

  function stepBack() {
    if (playPhase !== 'step' || stepIndex <= 0) return;
    stepIndex -= 1;
    applyPhaseChrome();
    speakLine(panelModelLine(currentPanel()));
  }

  function onComicHit(beat) {
    if (!beat || playPhase === 'step') return;
    if (play.classList.contains('is-reviewing')) {
      toggleKidPanel(beat);
      return;
    }
    const panel = document.querySelector(`#comic-board .comic-panel[data-beat="${beat}"]`);
    if (!panel) return;
    panel.classList.toggle('is-preview');
    const cap = current?.panels?.find((item) => item.beat === beat);
    speakLine(cap?.caption || beat);
    setStatus(`呢格係「${beat}」。`, 'ok');
  }

  function toggleKidPanel(beat) {
    if (!play.classList.contains('is-reviewing') || !beat) return;
    const btn = kidPanelButtons().find((item) => item.dataset.beat === beat);
    if (!btn) return;
    setKidOn(btn, !btn.classList.contains('is-on'));
    syncComicLights();
    speakLine(beat);
    revealClosedLoop();
  }

  function toggleKidSelf(key) {
    if (!play.classList.contains('is-reviewing') || !allKidPanelsOn()) return;
    const btn = kidSelfButtons().find((item) => item.dataset.self === key);
    if (!btn) return;
    setKidOn(btn, !btn.classList.contains('is-on'));
    speakLine(KID_SELF_LABELS[key] || btn.textContent);
    revealClosedLoop();
    if (allKidSelfOn()) {
      $('play-actions').scrollIntoView({ block: 'end', behavior: 'smooth' });
    }
  }

  function openLevel(id) {
    current = levels.find((level) => level.id === id);
    if (!current) return;
    practiceMode = 'guided';
    playPhase = 'listen';
    stepIndex = 0;
    guidedPracticeCount = 0;
    hasRecording = false;
    livePracticePending = false;
    stopRecording({ silent: true });
    revokePlayback();
    wall.classList.add('hidden');
    play.classList.remove('hidden');
    document.querySelector('.four-shell')?.classList.add('is-playing');
    $('brand-title').textContent = `${current.place}：${current.title}`;
    $('brand-kicker').textContent = '面試四格';
    $('back-link').setAttribute('href', '#wall');
    $('back-link').textContent = '← 關卡';
    $('guided-count').textContent = '跟提示練習：0 次；練習 2 次後可試自主複述';
    setPlayPhase('listen');
    setStatus('');
  }

  function leavePlay() {
    stopRecording({ silent: true });
    speech.cancelAllSpeech?.();
    revokePlayback();
    current = null;
    playPhase = 'listen';
    stepIndex = 0;
    play.classList.add('hidden');
    play.classList.remove('is-reviewing');
    wall.classList.remove('hidden');
    document.querySelector('.four-shell')?.classList.remove('is-playing');
    renderWall();
  }

  async function startRecording() {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      offerLivePractice('呢部機暫時錄唔到音。可以望住四格現場講，講完撳「我講完喇」。');
      return;
    }
    try {
      recordStream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
    } catch {
      offerLivePractice('未准許用咪。可以由家長聽住現場講，講完撳「我講完喇」。');
      return;
    }
    chunks = [];
    hasRecording = false;
    livePracticePending = false;
    $('btn-live-practice').classList.add('hidden');
    revokePlayback();
    hideReview();
    applyPhaseChrome();
    const mimeType = pickMimeType();
    let usedMime = mimeType;
    try {
      recorder = mimeType ? new MediaRecorder(recordStream, { mimeType }) : new MediaRecorder(recordStream);
      usedMime = recorder.mimeType || mimeType;
    } catch {
      stopTracks();
      offerLivePractice('呢部機錄唔到音。可以望住四格現場講，講完撳「我講完喇」。');
      return;
    }
    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size) chunks.push(event.data);
    };
    recorder.onstop = () => {
      stopTracks();
      if (!chunks.length) {
        setStatus('未錄到聲音，再試一次或者現場講完再撳亮四格。', 'warn');
        showReview();
        return;
      }
      const blob = new Blob(chunks, { type: usedMime || chunks[0].type || 'audio/webm' });
      hasRecording = true;
      if (practiceMode === 'guided') {
        guidedPracticeCount += 1;
        $('guided-count').textContent = `跟提示練習：${guidedPracticeCount} 次${guidedPracticeCount < 2 ? '；練習 2 次後可試自主複述' : '；已可以試自主複述'}`;
      }
      playbackUrl = URL.createObjectURL(blob);
      const audio = $('playback-audio');
      audio.src = playbackUrl;
      $('playback').classList.remove('hidden');
      showReview();
    };
    recorder.start();
    recordStartedAt = Date.now();
    $('btn-record').classList.add('is-recording');
    $('btn-record').textContent = '⏹ 停止';
    setStatus('而家錄音緊，最多大約 90 秒。講完就撳停止。', 'ok');
    recordTimer = window.setInterval(() => {
      const left = Math.max(0, MAX_MS - (Date.now() - recordStartedAt));
      const sec = Math.ceil(left / 1000);
      $('btn-record').textContent = `⏹ 停止（${sec}）`;
      if (left <= 0) stopRecording();
    }, 250);
  }

  function onRecordClick() {
    speech.unlockSpeech?.();
    if (recorder && recorder.state === 'recording') {
      stopRecording();
      return;
    }
    startRecording();
  }

  function fillExtend() {
    const prompt = $('extend-prompt');
    const box = $('extend-hints');
    if (!prompt || !box || !current) return;
    prompt.textContent = current.extendPrompt || '如果係你會點做？';
    box.innerHTML = (current.extendHints || []).map((line) => (
      `<label class="extend-hint"><input type="checkbox"> ${line}</label>`
    )).join('');
  }

  function completeLevel() {
    if (!current || !bothSidesAgree()) return;
    const first = !isLevelDone(current.id);
    markLevelDone(current.id);
    if (first && storage.tryEarnStar) storage.tryEarnStar();
    let coinLine = '講完喇，好叻呀。';
    if (first && current.coinMode && storage.earnCoinForMode) {
      const coin = storage.earnCoinForMode(current.coinMode);
      coinLine = coin.gained
        ? '今輪玩完喇！攞到一個 AEON 幣！'
        : '今輪玩完喇！你好叻呀！呢個玩法今日嘅幣已經攞咗，試下第二個玩法啦';
    }
    const msg = $('completion-msg');
    if (msg) msg.textContent = coinLine;
    fillExtend();
    $('retry-note').classList.add('hidden');
    $('completion').classList.remove('hidden');
    refreshStars();
    refreshCompleteButton();
    if (window.KakaCelebrate?.play) {
      window.KakaCelebrate.play({
        actions: $('completion'),
        muted: Boolean(storage.loadState?.()?.muted),
      }).then(() => $('completion')?.classList.remove('hidden'));
    } else {
      speakLine(coinLine.startsWith('今輪玩完喇') ? coinLine : '講完喇，好叻呀。');
    }
  }

  function rerecord() {
    stopRecording({ silent: true });
    revokePlayback();
    hideReview();
    applyPhaseChrome();
    setStatus(RETRY_LINE);
  }

  function offerLivePractice(message) {
    $('playback').classList.add('hidden');
    showReview();
    if (practiceMode === 'guided') {
      livePracticePending = true;
      revealClosedLoop();
      $('btn-live-practice').classList.remove('hidden');
    } else {
      message = '呢部機暫時錄唔到音。小朋友可以現場講，然後撳亮講過嘅四格並完成自我檢查；家長聽完再確認。';
    }
    setStatus(message, 'warn');
  }

  function finishLivePractice() {
    if (!livePracticePending || practiceMode !== 'guided') return;
    livePracticePending = false;
    hasRecording = true;
    guidedPracticeCount += 1;
    $('guided-count').textContent = `跟提示練習：${guidedPracticeCount} 次${guidedPracticeCount < 2 ? '；練習 2 次後可試自主複述' : '；已可以試自主複述'}`;
    $('btn-live-practice').classList.add('hidden');
    $('btn-independent').classList.toggle('hidden', guidedPracticeCount < 2);
    setStatus('好呀！可以再跟提示講一次，或者聽返標準答案。', 'ok');
  }

  function beginGuidedAgain() {
    practiceMode = 'guided';
    playPhase = 'full';
    applyPhaseChrome();
    $('stage-title').textContent = '跟住四個提示再講一次';
    $('stage-hint').textContent = '望住四幅圖，慢慢講；講幾多次都可以。';
    startRecording();
  }

  function beginIndependent() {
    if (guidedPracticeCount < 2) return;
    setPlayPhase('solo', { speak: false });
    startRecording();
  }

  function onModelClick() {
    if (!current) return;
    if (playPhase === 'step') speakCurrentStep();
    else speakLine(current.modelStory);
  }

  $('btn-prompt').addEventListener('click', () => current && speakLine(current.prompt));
  $('btn-model').addEventListener('click', onModelClick);
  $('btn-start-step').addEventListener('click', beginStepPhase);
  $('btn-step-listen').addEventListener('click', speakCurrentStep);
  $('btn-step-done').addEventListener('click', finishCurrentStep);
  $('btn-step-back').addEventListener('click', stepBack);
  $('btn-record').addEventListener('click', onRecordClick);
  $('btn-complete').addEventListener('click', completeLevel);
  $('btn-rerecord').addEventListener('click', rerecord);
  $('btn-guided-again').addEventListener('click', beginGuidedAgain);
  $('btn-independent').addEventListener('click', beginIndependent);
  $('btn-live-practice').addEventListener('click', finishLivePractice);
  $('kid-self').addEventListener('click', (event) => {
    const btn = event.target.closest('[data-self]');
    if (btn) toggleKidSelf(btn.dataset.self);
  });
  $('parent-checks').addEventListener('change', refreshCompleteButton);
  $('back-link').addEventListener('click', (event) => {
    event.preventDefault();
    if (current) {
      leavePlay();
      return;
    }
    (window.KakaNav || { goBackOr: (href) => { location.assign(href); } }).goBackOr(HUB_HREF);
  });
  window.addEventListener('pagehide', () => {
    stopRecording({ silent: true });
    revokePlayback();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopRecording({ silent: true });
  });

  speech.warmVoices?.();
  renderWall();

  window.KakaInterviewComics = {
    TOPIC_ID,
    MAX_MS,
    RETRY_LINE,
    KID_SELF_LABELS,
    levels,
    pickMimeType,
    allKidPanelsOn,
    allKidSelfOn,
    allChecksOn,
    bothSidesAgree,
    isLevelDone,
    showReview,
    toggleKidPanel,
    toggleKidSelf,
    beginStepPhase,
    finishCurrentStep,
    setPlayPhase,
    getPlayPhase: () => playPhase,
    getStepIndex: () => stepIndex,
    revealClosedLoopForTest() {
      if (!current) return;
      playPhase = 'solo';
      practiceMode = 'independent';
      applyPhaseChrome();
      showReview();
      current.panels.forEach((panel) => {
        const btn = kidPanelButtons().find((item) => item.dataset.beat === panel.beat);
        if (btn) setKidOn(btn, true);
      });
      syncComicLights();
      kidSelfButtons().forEach((btn) => setKidOn(btn, true));
      revealClosedLoop();
    },
  };
})();
