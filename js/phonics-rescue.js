/**
 * 卡卡 Phonics 救援隊 & 換頭魔術箱
 * - 結合「消防寫字救火」嘅第一人稱推進＋射水＋救動物＋破門
 * - 結合 Alphablocks 音素方塊拖手合體（Hand-Holding）＋ Word Magic
 * - 直接使用媽媽錄製的純淨音素（assets/phonemes/*.mp3）
 */
(() => {
  const $ = (id) => document.getElementById(id);
  const pack = window.KAKA_PHONICS_RESCUE;
  const storage = window.KakaStorage;
  const speech = window.KakaSpeech || {};
  if (!pack || !storage) return;

  const {
    VOWELS,
    CHAPTERS,
    MAGIC_FAMILIES,
    WORD_LADDERS = [],
    MAGIC_E_PAIRS = [],
  } = pack;

  // 逐級返回：有上一頁就 history.back()，否則返英文學習 hub
  ['back-top', 'back-intro', 'back-profile'].forEach((id) => {
    const link = $(id);
    if (link) window.KakaNav?.bindBackLink?.(link, 'index.html#screen-english-hub');
  });

  const PET_NAMES = {
    cat: '小貓', dog: '小狗', parrot: '鸚鵡', hamster: '倉鼠',
    calf: '小牛', lamb: '小羊', piglet: '小豬', chick: '小雞',
  };
  const PET_POOLS = {
    pets: ['cat', 'dog', 'parrot', 'hamster'],
    farm: ['calf', 'lamb', 'piglet', 'chick'],
  };

  /* ── 音訊播放（媽媽純音素 MP3 + 清晰英文詞 + 粵語旁白） ── */
  const PHONEME_ASSET_VERSION = '20260916-clean-rime-flow';
  const phonemeCache = Object.create(null);
  let activePhonemeAudio = null;
  let phonemeTimer = null;
  let phonemeDone = null;
  let phonemeEpoch = 0;

  function cleanGlyph(unit) {
    return String(unit || '').replace(/^oo-(?:long|short)$/, 'oo');
  }

  function graphemeLengthClass(unit) {
    const g = cleanGlyph(unit);
    if (g.length >= 3) return 'is-trigraph';
    if (g.length === 2) return 'is-digraph';
    return '';
  }

  function isMuted() {
    try { return !!storage.loadState()?.muted; } catch { return false; }
  }

  function stopPhoneme({ advanceEpoch = true } = {}) {
    if (advanceEpoch) phonemeEpoch++;
    if (phonemeTimer) { clearTimeout(phonemeTimer); phonemeTimer = null; }
    if (activePhonemeAudio) {
      try { activePhonemeAudio.pause(); activePhonemeAudio.currentTime = 0; } catch {}
      activePhonemeAudio = null;
    }
    if (phonemeDone) {
      const finish = phonemeDone;
      phonemeDone = null;
      finish();
    }
  }

  function playPhoneme(letter, { stopOthers = true } = {}) {
    const ch = String(letter || '').trim().toLowerCase();
    if (!ch || isMuted()) return Promise.resolve();
    if (stopOthers) {
      stopPhoneme({ advanceEpoch: true });
      speech.cancelAllSpeech?.();
    }
    const myEpoch = phonemeEpoch;
    let audio = phonemeCache[ch];
    if (!audio) {
      audio = new Audio(`./assets/phonemes/${encodeURIComponent(ch)}.mp3?v=${PHONEME_ASSET_VERSION}`);
      audio.preload = 'auto';
      phonemeCache[ch] = audio;
    }
    try { audio.pause(); audio.currentTime = 0; } catch {}
    activePhonemeAudio = audio;
    return new Promise((resolve) => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        if (phonemeDone === done) phonemeDone = null;
        if (phonemeTimer) { clearTimeout(phonemeTimer); phonemeTimer = null; }
        if (activePhonemeAudio === audio) activePhonemeAudio = null;
        resolve();
      };
      phonemeDone = done;
      audio.addEventListener('ended', done, { once: true });
      audio.addEventListener('error', done, { once: true });
      phonemeTimer = setTimeout(done, 1500);
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          if (myEpoch === phonemeEpoch) done();
        });
      }
    });
  }

  function speakEnglish(word) {
    if (isMuted() || !word) return;
    stopPhoneme();
    speech.speakEnglishTerm?.(word, { muted: false, rate: 0.9, pitch: 1.04 });
  }

  function sayYue(text) {
    if (isMuted() || !text) return;
    speech.unlockSpeech?.();
    speech.speakTerm?.(text, { muted: false, rate: 0.94, pitch: 1.06, lang: 'zh-HK' });
  }

  function wait(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  function shuffle(list) {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  /* ── 救援進度狀態 ── */
  let profileId = null;
  let rounds = {};
  let hardMode = false;
  let chapter = CHAPTERS[0];
  let index = 0;
  let phase = 'intro';
  let epoch = 0;
  let pendingChapter = null;
  let rewardResult = null;

  // 合體台狀態
  let blendWord = null;
  let blendFilled = [];
  let blendTiles = [];
  let blendLocked = false;
  let blendToken = 0;
  let blendMisses = 0;
  let blendLastMissIdx = -1;
  let suppressSlotClickUntil = 0;

  function isCurrentProfile() {
    return profileId && storage.getActiveProfileId() === profileId;
  }

  let toyBoxWords = new Set();

  function loadProgress() {
    rounds = {};
    toyBoxWords = new Set();
    hardMode = false;
    const saved = storage.loadState()?.phonicsRescueProgress;
    if (saved && typeof saved === 'object') {
      hardMode = Boolean(saved.hardMode);
      if (Array.isArray(saved.toyBox)) {
        saved.toyBox.forEach((w) => { if (typeof w === 'string' && w) toyBoxWords.add(w); });
      }
      for (const ch of CHAPTERS) {
        const r = saved[ch.id];
        if (r && Array.isArray(r.wordIds) && r.wordIds.length === ch.words.length && Number.isInteger(r.index) && r.index >= 0) {
          rounds[ch.id] = r;
        }
      }
    }
  }

  function persistProgress() {
    if (!isCurrentProfile()) return;
    storage.updateState({ phonicsRescueProgress: { ...rounds, hardMode, toyBox: [...toyBoxWords] } });
  }

  function syncDifficultyUI() {
    $('btn-intro-diff-normal')?.setAttribute('aria-pressed', String(!hardMode));
    $('btn-intro-diff-hard')?.setAttribute('aria-pressed', String(hardMode));
    const mini = $('btn-blend-diff');
    if (mini) {
      mini.textContent = hardMode ? '🌟 挑戰' : '⭐ 標準';
      mini.classList.toggle('is-hard', hardMode);
      mini.setAttribute('aria-pressed', String(hardMode));
    }
  }

  function routeFor(ch) {
    const r = rounds[ch.id];
    const ids = r?.wordIds || ch.words.map((w) => w.id);
    const words = ids.map((id) => ch.words.find((w) => w.id === id)).filter(Boolean);
    const steps = [];
    words.forEach((w, i) => {
      if (i === ch.turnAfter) {
        steps.push({ type: 'turn', direction: ch.turnDir, scene: ch.scenes[1], place: '走廊轉角' });
      }
      const sceneIdx = i < 3 ? 0 : i < ch.turnAfter + 2 ? 1 : 2;
      steps.push({
        type: 'fire',
        word: w,
        scene: ch.scenes[sceneIdx] || ch.scenes[0],
        place: i === 0 ? '任務起點' : i === words.length - 1 ? '出口附近' : `第 ${i + 1} 個火點`,
      });
    });
    steps.push({ type: 'finish', scene: ch.finishImage, place: '安全出口' });
    return steps;
  }

  function finishIndex(ch) {
    return ch.words.length + 1; // 8 fires + 1 turn = index 9 is finish
  }

  function newRound(ch) {
    const wordIds = shuffle(ch.words.map((w) => w.id));
    const pets = shuffle(PET_POOLS[ch.petKind]).slice(0, 2);
    const positions = shuffle([2, 3, 5, 6, 7]).slice(0, 3);
    rounds[ch.id] = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      wordIds,
      index: 0,
      events: [
        { after: positions[0], kind: 'pet', pet: pets[0], rescuer: Math.random() < 0.5 ? 'kaka' : 'heihei' },
        { after: positions[1], kind: 'pet', pet: pets[1], rescuer: Math.random() < 0.5 ? 'kaka' : 'heihei' },
        { after: positions[2], kind: 'door' },
      ],
      pendingEvent: null,
    };
    persistProgress();
  }

  function setScene(url) {
    const el = $('scene');
    el.classList.remove('team-scene');
    el.style.background = `center / cover no-repeat url("${url}")`;
  }

  function updateHud() {
    const steps = routeFor(chapter);
    const doneCount = steps.slice(0, index).filter((s) => s.type === 'fire').length;
    const total = chapter.words.length;
    $('chapter-name').textContent = chapter.name;
    $('count').textContent = String(doneCount);
    $('total').textContent = String(total);
    $('bar').style.transform = `scaleX(${doneCount / total})`;
    $('location').textContent = steps[index]?.place || '安全出口';
  }

  function clearScene() {
    epoch++;
    blendToken++;
    stopPhoneme();
    speech.cancelAllSpeech?.();
    $('water').classList.remove('shooting');
    $('nozzle').classList.remove('is-walking');
    $('nozzle').hidden = false;
    $('blend-overlay').hidden = true;
    $('win').hidden = true;
    $('route-action').hidden = true;
    $('fires').replaceChildren();
    $('scene-message').textContent = '';
  }

  function showChapters() {
    clearScene();
    phase = 'intro';
    $('intro').hidden = false;
    const grid = $('chapter-grid');
    grid.replaceChildren(...CHAPTERS.map((ch) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chapter-card';
      const r = rounds[ch.id];
      const fin = finishIndex(ch);
      const statusText = r?.index === fin ? '已完成 · 再玩新一輪' : r?.index > 0 ? '繼續救援' : ch.subtitle;
      btn.innerHTML = `
        <img src="${ch.image}" alt="" decoding="async">
        <span class="chapter-tag">${ch.levelTag} · ${ch.phonemeSet}</span>
        <span class="chapter-meta">
          <strong>${ch.name}</strong>
          <small>${statusText}</small>
        </span>`;
      btn.addEventListener('click', () => chooseChapter(ch));
      return btn;
    }));
  }

  function chooseChapter(ch) {
    const r = rounds[ch.id];
    const fin = finishIndex(ch);
    if (r && r.index > 0 && r.index < fin) {
      pendingChapter = ch;
      $('round-choice').hidden = false;
    } else {
      startChapter(ch);
    }
  }

  function startChapter(ch) {
    if (!isCurrentProfile()) return;
    clearScene();
    speech.warmAudio?.();
    speech.warmEnglishVoice?.();
    rewardResult = null;
    chapter = ch;
    const fin = finishIndex(ch);
    if (!rounds[ch.id] || rounds[ch.id].index >= fin) newRound(ch);
    index = rounds[ch.id].index;
    $('intro').hidden = true;
    updateHud();
    const step = routeFor(ch)[index];
    setScene(step.scene);
    if (rounds[ch.id].pendingEvent) showPendingEvent();
    else if (step.type === 'turn') showCurrent();
    else walk();
  }

  function walk() {
    const token = ++epoch;
    const step = routeFor(chapter)[index];
    phase = 'walking';
    updateHud();
    $('route-action').hidden = true;
    $('fires').replaceChildren();
    $('scene-message').textContent = '';
    $('tip-text').textContent = '向前行，搵下一個 Phonics 火點！';
    $('nozzle').classList.remove('is-walking');
    setScene(step.scene);
    const scene = $('scene');
    const base = 1.06 + (index % 4) * 0.04;
    scene.style.transition = 'none';
    scene.style.transform = `scale(${base})`;
    void scene.offsetWidth;
    scene.style.transition = 'transform 1.8s ease-in-out, opacity 0.3s ease';
    requestAnimationFrame(() => {
      if (token !== epoch) return;
      scene.style.transform = `scale(${base + 0.06})`;
      $('nozzle').classList.add('is-walking');
    });
    setTimeout(() => {
      if (token === epoch) showCurrent();
    }, 1800);
  }

  function showCurrent() {
    const step = routeFor(chapter)[index];
    updateHud();
    $('nozzle').classList.remove('is-walking');
    $('scene-message').textContent = '';
    $('route-action').hidden = true;
    $('fires').replaceChildren();

    if (step.type === 'fire') {
      phase = 'fire';
      $('tip-text').textContent = hardMode
        ? '挑戰難度！先聽讀音，撳火堆用積木拼出英文字！'
        : '前面有火！撳佢一下，用音素方塊拼字救火！';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fire';
      btn.setAttribute('aria-label', hardMode ? '聽音拼字撲熄火堆' : `拼字 ${step.word.word} 撲熄火堆`);
      const badgeHtml = hardMode
        ? '<span class="fire-badge">🔥 <small>聽音拼字</small></span>'
        : `<span class="fire-badge">${step.word.emoji} <small>拼字救火</small></span>`;
      btn.innerHTML = `
        ${badgeHtml}
        <span class="flame-pile" aria-hidden="true">
          <svg viewBox="0 0 500 240" width="100%">
            <defs>
              <linearGradient id="pOuterFire" x1="0" x2="0" y1="1" y2="0">
                <stop stop-color="#b52812"/><stop offset=".45" stop-color="#f15a18"/><stop offset="1" stop-color="#ffb12c"/>
              </linearGradient>
              <linearGradient id="pInnerFire" x1="0" x2="0" y1="1" y2="0">
                <stop stop-color="#ff8c1c"/><stop offset="1" stop-color="#fff2a1"/>
              </linearGradient>
            </defs>
            <path fill="url(#pOuterFire)" d="M20 220 Q-5 175 39 123 Q40 154 57 160 Q42 104 91 64 Q84 110 110 121 Q115 61 163 18 Q151 75 187 100 Q201 61 228 0 Q230 60 266 97 Q275 63 316 29 Q307 86 339 117 Q352 88 384 57 Q379 114 405 139 Q417 113 450 98 Q435 154 475 171 Q508 204 480 230 Q250 253 20 220Z"/>
            <path fill="url(#pInnerFire)" d="M83 224 Q59 182 100 146 Q99 174 123 180 Q125 141 167 105 Q161 153 191 170 Q204 139 235 92 Q243 138 273 166 Q288 130 329 108 Q315 153 347 177 Q362 157 397 148 Q384 187 428 208 L435 231 Q250 247 83 224Z"/>
          </svg>
        </span>`;
      btn.addEventListener('click', () => openBlendModal(step.word));
      $('fires').replaceChildren(btn);
      speakEnglish(step.word.word);
    } else if (step.type === 'turn') {
      phase = 'turn';
      const dir = step.direction || '左';
      $('btn-turn').textContent = `${dir === '左' ? '↶' : '↷'}　轉${dir}繼續救援`;
      $('tip-text').textContent = `前面係轉角，轉${dir}繼續救援！`;
      $('route-action').hidden = false;
      sayYue(`我哋轉${dir}繼續救援！`);
    } else {
      phase = 'finish';
      $('tip-text').textContent = '太好啦！大家安全啦！';
      const scene = $('scene');
      scene.style.background = `center / cover no-repeat url("${chapter.finishImage}")`;
      scene.classList.add('team-scene');
      scene.style.transition = 'none';
      scene.style.transform = 'scale(1)';
      $('nozzle').hidden = true;
      $('reward-note').textContent = rewardResult?.gained
        ? '＋1 AEON 幣（Phonics 救援獎賞）'
        : rewardResult?.already ? '今日已取得呢關 Phonics 救援幣' : '';
      $('win').hidden = false;
      sayYue('大家安全啦，多謝小小 Phonics 消防員！');
    }
  }

  /* ── Alphablocks 音素合體台 ── */
  function firstEmptyBlendSlot() {
    return blendFilled.findIndex((t) => !t);
  }

  function filledBlendCount() {
    return blendFilled.filter(Boolean).length;
  }

  function isBlendTrackFull() {
    return Boolean(blendWord) && blendFilled.length === blendWord.letters.length && firstEmptyBlendSlot() === -1;
  }

  function buildBlendTilePool(wordObj) {
    const distractors = hardMode
      ? (wordObj.distractors || [])
      : (wordObj.distractors || []).slice(0, 2);
    return shuffle([
      ...wordObj.letters.map((ch, idx) => ({ id: `req-${idx}`, ch })),
      ...distractors.map((ch, idx) => ({ id: `dis-${idx}`, ch })),
    ]);
  }

  function applyBlendHeaderForDifficulty(wordObj) {
    const pic = $('blend-picture');
    $('blend-kicker').textContent = `${chapter.levelTag} · ALPHABLOCKS BLEND${hardMode ? ' · CHALLENGE' : ''}`;
    if (hardMode) {
      $('blend-title').textContent = '🎧 先聽讀音，自己拼出英文字！';
      pic.textContent = '❓';
      pic.classList.add('is-mystery');
      $('btn-blend-hint').hidden = blendMisses < 2;
    } else {
      $('blend-title').textContent = `拼出「${wordObj.zh}」去救火！`;
      pic.textContent = wordObj.emoji;
      pic.classList.remove('is-mystery');
      $('btn-blend-hint').hidden = false;
    }
    syncDifficultyUI();
  }

  function updateBlendReadyState() {
    const track = $('blend-track');
    const full = isBlendTrackFull();
    const count = filledBlendCount();
    track.classList.toggle('is-ready-to-blend', full && !blendLocked);
    $('blend-swipe-guide').hidden = !full || blendLocked;
    $('blend-go-wrap').hidden = !full || blendLocked;
    $('btn-blend-go').textContent = hardMode ? '✨ 拖手試讀！Blend!' : '✨ 拖手合體！Blend!';
    $('btn-blend-clear').hidden = count === 0 || blendLocked;
  }

  function openBlendModal(wordObj) {
    if (phase !== 'fire') return;
    phase = 'blending';
    blendWord = wordObj;
    blendFilled = new Array(wordObj.letters.length).fill(null);
    blendLocked = false;
    blendMisses = 0;
    blendLastMissIdx = -1;
    const token = ++blendToken;

    applyBlendHeaderForDifficulty(wordObj);
    $('blend-magic-burst').hidden = true;
    $('blend-status').textContent = hardMode
      ? '先聽讀音，自己揀積木放上軌道，擺齊一掃試讀！'
      : '撳下面嘅音素方塊，逐個放上軌道！';

    blendTiles = buildBlendTilePool(wordObj);
    renderBlendTrack();
    renderBlendTray();
    updateBlendReadyState();
    $('blend-overlay').hidden = false;

    setTimeout(() => {
      if (token === blendToken) speakEnglish(wordObj.word);
    }, 240);
  }

  function setHardMode(next) {
    hardMode = Boolean(next);
    persistProgress();
    syncDifficultyUI();
    if (phase === 'fire') {
      const step = routeFor(chapter)[index];
      const badge = $('fires')?.querySelector('.fire-badge');
      if (step?.type === 'fire' && badge) {
        badge.innerHTML = hardMode ? '🔥 <small>聽音拼字</small>' : `${step.word.emoji} <small>拼字救火</small>`;
      }
    } else if (phase === 'blending' && blendWord && !blendLocked) {
      blendFilled = new Array(blendWord.letters.length).fill(null);
      blendMisses = 0;
      blendLastMissIdx = -1;
      blendTiles = buildBlendTilePool(blendWord);
      applyBlendHeaderForDifficulty(blendWord);
      $('blend-status').textContent = hardMode
        ? '已切換到挑戰難度！聽讀音自由拼出呢個字！'
        : '已切換到標準拼讀！撳下面音素方塊逐個放上軌道！';
      renderBlendTrack();
      renderBlendTray();
      updateBlendReadyState();
      speakEnglish(blendWord.word);
    }
  }

  function alphablockInnerHtml(ch) {
    const glyph = cleanGlyph(ch);
    if (glyph.length >= 2) {
      const capCount = Math.min(3, glyph.length);
      const caps = '<span class="ab-cap-mini"></span>'.repeat(capCount);
      const miniFace = '<span class="ab-face" aria-hidden="true">'
        + '<span class="ab-eyes"><span class="ab-eye"></span><span class="ab-eye"></span></span>'
        + '<span class="ab-mouth"></span>'
        + '</span>';
      return (
        `<span class="ab-caps-row" aria-hidden="true">${caps}</span>`
        + '<span class="ab-arm ab-arm-l" aria-hidden="true"></span>'
        + '<span class="ab-arm ab-arm-r" aria-hidden="true"></span>'
        + `<span class="ab-faces-row" aria-hidden="true">${miniFace}${miniFace}</span>`
        + `<span class="ab-letter">${glyph}</span>`
      );
    }
    return (
      '<span class="ab-cap" aria-hidden="true"></span>'
      + '<span class="ab-arm ab-arm-l" aria-hidden="true"></span>'
      + '<span class="ab-arm ab-arm-r" aria-hidden="true"></span>'
      + '<span class="ab-face" aria-hidden="true">'
      + '<span class="ab-eyes"><span class="ab-eye"></span><span class="ab-eye"></span></span>'
      + '<span class="ab-mouth"></span>'
      + '</span>'
      + `<span class="ab-letter">${glyph}</span>`
    );
  }

  function attachDragOrTap(btn, ch, targetSelector, onActivate) {
    let startX = 0;
    let startY = 0;
    let dragging = false;
    let ghost = null;
    let dropEl = null;

    const cleanup = () => {
      if (ghost) { ghost.remove(); ghost = null; }
      if (dropEl) { dropEl.classList.remove('is-drop-ready'); dropEl = null; }
      dragging = false;
    };

    btn.addEventListener('pointerdown', (ev) => {
      if (btn.disabled || btn.classList.contains('is-used') || ev.button > 0) return;
      startX = ev.clientX;
      startY = ev.clientY;
      dragging = false;
      btn.setPointerCapture?.(ev.pointerId);
    });

    btn.addEventListener('pointermove', (ev) => {
      if (btn.disabled || btn.classList.contains('is-used')) return;
      if (ev.buttons === 0 && ev.pointerType === 'mouse') return;
      const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
      if (!dragging && dist > 10) {
        dragging = true;
        dropEl = document.querySelector(targetSelector);
        dropEl?.classList.add('is-drop-ready');
        ghost = document.createElement('div');
        const lenCls = graphemeLengthClass(ch);
        ghost.className = `ab-drag-ghost ${VOWELS.has(ch) ? 'is-vowel' : 'is-consonant'}${lenCls ? ` ${lenCls}` : ''}`;
        ghost.style.width = `${Math.max(64, btn.offsetWidth)}px`;
        ghost.style.height = `${Math.max(68, btn.offsetHeight)}px`;
        ghost.innerHTML = alphablockInnerHtml(ch);
        document.body.appendChild(ghost);
      }
      if (dragging && ghost) {
        ghost.style.left = `${ev.clientX}px`;
        ghost.style.top = `${ev.clientY}px`;
      }
    });

    btn.addEventListener('pointerup', (ev) => {
      if (!dragging) return;
      const target = document.querySelector(targetSelector);
      const hit = target ? target.getBoundingClientRect() : null;
      const pad = 42;
      const inside = hit
        && ev.clientX >= hit.left - pad && ev.clientX <= hit.right + pad
        && ev.clientY >= hit.top - pad && ev.clientY <= hit.bottom + pad;
      cleanup();
      btn.dataset.justDragged = '1';
      setTimeout(() => { delete btn.dataset.justDragged; }, 80);
      if (inside) onActivate();
    });

    btn.addEventListener('pointercancel', cleanup);
    btn.addEventListener('click', () => {
      if (btn.dataset.justDragged) return;
      onActivate();
    });
  }

  function renderBlendTrack() {
    const track = $('blend-track');
    track.classList.remove('is-blending', 'is-blended');
    track.classList.toggle('is-four-slots', blendWord.letters.length >= 4);
    const nextIdx = firstEmptyBlendSlot();
    track.replaceChildren(...blendWord.letters.map((expected, idx) => {
      const slot = document.createElement('div');
      const filled = blendFilled[idx];
      let roleCls = '';
      let lenCls = '';
      if (filled) {
        roleCls = VOWELS.has(filled.ch) ? 'is-vowel-slot' : 'is-consonant-slot';
        lenCls = graphemeLengthClass(filled.ch);
      } else if (hardMode) {
        roleCls = 'is-neutral-slot';
      } else {
        roleCls = VOWELS.has(expected) ? 'is-vowel-slot' : 'is-consonant-slot';
        lenCls = graphemeLengthClass(expected);
      }
      slot.className = `blend-slot ${roleCls}${lenCls ? ` ${lenCls}` : ''}`
        + (filled ? ' is-filled' : '')
        + (!filled && idx === nextIdx ? ' is-active' : '');
      slot.dataset.slotIndex = String(idx);
      if (filled) {
        slot.innerHTML = alphablockInnerHtml(filled.ch);
        slot.title = '撳一下攞返落嚟';
        slot.addEventListener('click', () => {
          if (blendLocked || Date.now() < suppressSlotClickUntil) return;
          blendFilled[idx] = null;
          renderBlendTrack();
          renderBlendTray();
          updateBlendReadyState();
          $('blend-status').textContent = '攞咗落嚟喇，可以揀過另一粒積木！';
        });
      } else {
        slot.textContent = '·';
      }
      return slot;
    }));
  }

  function renderBlendTray() {
    const tray = $('blend-tray');
    const usedIds = new Set(blendFilled.filter(Boolean).map((t) => t.id));
    tray.replaceChildren(...blendTiles.map((tile) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isV = VOWELS.has(tile.ch);
      const lenCls = graphemeLengthClass(tile.ch);
      btn.className = `p-tile ${isV ? 'is-vowel' : 'is-consonant'}${lenCls ? ` ${lenCls}` : ''}${usedIds.has(tile.id) ? ' is-used' : ''}`;
      btn.dataset.tileId = tile.id;
      btn.innerHTML = alphablockInnerHtml(tile.ch);
      btn.setAttribute('aria-label', `音素 ${cleanGlyph(tile.ch)}`);
      attachDragOrTap(btn, tile.ch, '#blend-track', () => onBlendTileTap(tile, btn));
      return btn;
    }));
  }

  async function onBlendTileTap(tile, btn) {
    if (blendLocked || phase !== 'blending' || !blendWord) return;
    const nextIdx = firstEmptyBlendSlot();
    if (nextIdx === -1) return;
    const expected = blendWord.letters[nextIdx];

    playPhoneme(tile.ch);

    if (hardMode) {
      blendFilled[nextIdx] = tile;
      renderBlendTrack();
      renderBlendTray();
      updateBlendReadyState();
      if (isBlendTrackFull()) {
        $('blend-status').textContent = '擺齊喇！用手指由左向右一掃積木，或者撳「拖手試讀」！👉✨';
      } else {
        $('blend-status').textContent = `擺好第 ${filledBlendCount()} 粒！撳已擺嘅積木可以攞返落嚟。`;
      }
      return;
    }

    if (tile.ch === expected) {
      blendFilled[nextIdx] = tile;
      blendMisses = 0;
      blendLastMissIdx = -1;
      storage.recordPhonicsSkillResult?.('segmenting', blendWord.id, true);
      renderBlendTrack();
      renderBlendTray();
      updateBlendReadyState();

      if (isBlendTrackFull()) {
        $('blend-status').textContent = '齊晒喇！用手指由左向右一掃積木，或者撳「拖手合體」！👉✨';
      } else {
        $('blend-status').textContent = `好叻！跟住搵第 ${firstEmptyBlendSlot() + 1} 個音素！`;
      }
    } else {
      storage.recordPhonicsSkillResult?.('segmenting', blendWord.id, false);
      btn.classList.remove('is-wrong');
      void btn.offsetWidth;
      btn.classList.add('is-wrong');
      if (blendLastMissIdx !== nextIdx) {
        blendLastMissIdx = nextIdx;
        blendMisses = 1;
      } else {
        blendMisses++;
      }
      if (blendMisses >= 2) {
        $('blend-status').textContent = '聽清楚少少，再試下搵發光嗰粒！';
        const usedIds = new Set(blendFilled.filter(Boolean).map((t) => t.id));
        const hintTile = blendTiles.find((t) => t.ch === expected && !usedIds.has(t.id));
        if (hintTile) {
          const hintBtn = $('blend-tray').querySelector(`[data-tile-id="${hintTile.id}"]`);
          hintBtn?.classList.add('is-hint-glow');
          setTimeout(() => hintBtn?.classList.remove('is-hint-glow'), 1500);
        }
      } else {
        $('blend-status').textContent = '唔係呢個音呀，聽下發音再試多一次！';
      }
    }
  }

  async function runHandHoldBlend({ skipIndividual = false } = {}) {
    if (blendLocked || phase !== 'blending' || !blendWord) return;
    if (!isBlendTrackFull()) return;
    blendLocked = true;
    const token = ++blendToken;
    const track = $('blend-track');
    track.classList.remove('is-ready-to-blend');
    $('blend-swipe-guide').hidden = true;
    $('blend-go-wrap').hidden = true;
    $('btn-blend-clear').hidden = true;
    $('blend-status').textContent = '方塊一齊拖手連讀！';

    const slots = [...track.querySelectorAll('.blend-slot')];

    // 第一輪：逐粒跳起播擺上軌道嘅音素（若手指已逐格掃讀全部方塊，直接連讀合體）
    if (!skipIndividual) {
      for (let i = 0; i < blendFilled.length; i++) {
        if (token !== blendToken) return;
        slots[i]?.classList.add('is-bouncing', 'is-singing');
        await playPhoneme(blendFilled[i].ch);
        slots[i]?.classList.remove('is-bouncing', 'is-singing');
        await wait(85);
      }
      if (token !== blendToken) return;
    }

    // 核對拼讀結果（挑戰難度允許試讀後精準捉錯，保留啱嗰啲積木）
    const wrongIndices = [];
    for (let i = 0; i < blendWord.letters.length; i++) {
      if (blendFilled[i]?.ch !== blendWord.letters[i]) wrongIndices.push(i);
    }

    if (wrongIndices.length > 0) {
      blendMisses++;
      storage.recordPhonicsSkillResult?.('segmenting', blendWord.id, false);
      wrongIndices.forEach((idx) => slots[idx]?.classList.add('is-wrong-slot'));
      playSfxWobble();
      $('blend-status').textContent = wrongIndices.length === blendWord.letters.length
        ? '咦？好似全部都未啱呀，聽多次再試！'
        : '咦？紅框嗰粒唔係呢個音呀！保留啱嗰啲，換過再試！';
      await wait(720);
      if (token !== blendToken) return;
      wrongIndices.forEach((idx) => { blendFilled[idx] = null; });
      if (hardMode && blendMisses >= 2) $('btn-blend-hint').hidden = false;
      blendLocked = false;
      renderBlendTrack();
      renderBlendTray();
      updateBlendReadyState();
      speakEnglish(blendWord.word);
      return;
    }

    // 全部拼啱：若在挑戰難度，先揭曉神秘圖案與中文
    if (hardMode) {
      const pic = $('blend-picture');
      pic.textContent = blendWord.emoji;
      pic.classList.remove('is-mystery');
      $('blend-title').textContent = `「${blendWord.zh}」— 挑戰成功！`;
    }

    // 第二輪：拖手靠攏合體（gap -> 0）＋快速連讀
    track.classList.add('is-blending');
    await wait(280);
    if (token !== blendToken) return;
    track.classList.add('is-blended');

    // Word Magic 嘭一聲變出實物！
    $('blend-magic-word').textContent = blendWord.word;
    $('blend-magic-emoji').textContent = blendWord.emoji;
    $('blend-magic-burst').hidden = false;
    $('blend-status').textContent = `Word Magic! ${blendWord.word.toUpperCase()}! 🎁 已收入玩具盒！`;
    collectToyWord(blendWord.word);
    speech.playCorrectCue?.();
    speakEnglish(blendWord.word);
    storage.recordPhonicsSkillResult?.('blending', blendWord.id, true);

    await wait(1150);
    if (token !== blendToken) return;
    finishFireStep();
  }

  // 互動手指由左向右一掃連讀合體（掃過每粒即時跳起發音，掃完即拖手合體）
  let swipeState = null;
  const blendTrackWrap = $('blend-track-wrap');
  blendTrackWrap?.addEventListener('pointerdown', (e) => {
    if (!isBlendTrackFull() || blendLocked || phase !== 'blending' || e.button > 0) return;
    swipeState = {
      pointerId: e.pointerId,
      startX: e.clientX,
      visited: new Set(),
      moved: false,
    };
    blendTrackWrap.setPointerCapture?.(e.pointerId);
  });
  blendTrackWrap?.addEventListener('pointermove', (e) => {
    if (!swipeState || e.pointerId !== swipeState.pointerId || blendLocked || !isBlendTrackFull()) return;
    const dx = e.clientX - swipeState.startX;
    if (dx > 12) {
      swipeState.moved = true;
      suppressSlotClickUntil = Date.now() + 260;
    }
    if (!swipeState.moved) return;
    const slots = [...$('blend-track').querySelectorAll('.blend-slot')];
    for (let i = 0; i < slots.length; i++) {
      const rect = slots[i].getBoundingClientRect();
      if (e.clientX >= rect.left - 8 && e.clientX <= rect.right + 16 && !swipeState.visited.has(i)) {
        swipeState.visited.add(i);
        const s = slots[i];
        s.classList.add('is-bouncing', 'is-singing');
        setTimeout(() => s.classList.remove('is-bouncing', 'is-singing'), 420);
        if (blendFilled[i]) playPhoneme(blendFilled[i].ch);
      }
    }
  });
  const finishBlendSwipe = (e) => {
    if (!swipeState || e.pointerId !== swipeState.pointerId) return;
    const dx = e.clientX - swipeState.startX;
    const swipedAll = Boolean(blendWord) && swipeState.visited.size >= blendWord.letters.length;
    const swipedEnough = dx >= 45 || (swipeState.visited.size >= 2 && dx >= 28);
    swipeState = null;
    if (swipedAll || swipedEnough) {
      suppressSlotClickUntil = Date.now() + 260;
      runHandHoldBlend({ skipIndividual: swipedAll });
    }
  };
  blendTrackWrap?.addEventListener('pointerup', finishBlendSwipe);
  blendTrackWrap?.addEventListener('pointercancel', () => { swipeState = null; });

  function finishFireStep() {
    if (!isCurrentProfile()) return;
    phase = 'spraying';
    $('blend-overlay').hidden = true;

    const r = rounds[chapter.id];
    const steps = routeFor(chapter);
    const next = index + 1;
    const completedFires = steps.slice(0, index + 1).filter((s) => s.type === 'fire').length;
    r.pendingEvent = r.events.find((ev) => ev.after === completedFires) || null;
    r.index = next;
    index = next;

    if (steps[next]?.type === 'finish') {
      rewardResult = storage.earnCoinForMode?.(chapter.coinMode, `Phonics 救援・${chapter.name}`) || null;
    }
    persistProgress();
    updateHud();

    // 射水撲熄火堆
    const nozzleRect = $('nozzle').getBoundingClientRect();
    const worldRect = $('world').getBoundingClientRect();
    const fireEl = $('fires').children[0];
    if (fireEl && worldRect.width > 0 && worldRect.height > 0) {
      const fireRect = fireEl.getBoundingClientRect();
      const ox = ((nozzleRect.left + nozzleRect.width * 0.16 - worldRect.left) / worldRect.width) * 1000;
      const oy = ((nozzleRect.top + nozzleRect.height * 0.18 - worldRect.top) / worldRect.height) * 600;
      const tx = ((fireRect.left + fireRect.width * 0.5 - worldRect.left) / worldRect.width) * 1000;
      const ty = ((fireRect.top + fireRect.height * 0.65 - worldRect.top) / worldRect.height) * 600;
      ['stream', 'stream-shadow'].forEach((id) => {
        $(id).setAttribute('x1', String(ox));
        $(id).setAttribute('y1', String(oy));
        $(id).setAttribute('x2', String(tx));
        $(id).setAttribute('y2', String(ty));
      });
      $('spray').setAttribute('cx', String(tx));
      $('spray').setAttribute('cy', String(ty));
    }
    $('water').classList.add('shooting');
    $('scene-message').textContent = `射水！${blendWord.word.toUpperCase()} 撲熄咗！`;
    sayYue('好嘢！撲熄咗團火！');

    const token = ++epoch;
    setTimeout(() => {
      if (token !== epoch || !isCurrentProfile()) return;
      $('water').classList.remove('shooting');
      if (r.pendingEvent) showPendingEvent();
      else walk();
    }, 1250);
  }

  /* ── 驚喜事件：撳一下救動物（卡卡／禧禧抱起）／ 斧頭開門 ── */
  function showPendingEvent() {
    const r = rounds[chapter.id];
    const ev = r?.pendingEvent;
    if (!ev) return walk();
    const token = ++epoch;
    phase = 'rescue';
    $('water').classList.remove('shooting');
    $('fires').replaceChildren();
    $('route-action').hidden = true;

    const finishEvent = () => {
      if (token !== epoch || !isCurrentProfile()) return;
      r.pendingEvent = null;
      persistProgress();
      walk();
    };

    if (ev.kind === 'door') {
      $('tip-text').textContent = '前面道門擋住咗，撳佢打開佢！';
      sayYue('前面道門擋住咗，一齊打開佢啦！');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fire';
      btn.innerHTML = '<span class="rescue-object" aria-hidden="true">🚪</span>';
      btn.addEventListener('click', () => {
        if (token !== epoch || phase !== 'rescue') return;
        phase = 'opening';
        btn.classList.add('door-opened');
        const tool = document.createElement('span');
        tool.className = 'rescue-tool';
        tool.textContent = '🪓';
        btn.append(tool);
        const hero = document.createElement('img');
        hero.src = 'assets/fire-rescue/kaka-firefighter.webp';
        hero.alt = '卡卡幫手打開門';
        hero.className = 'rescue-hero approaching door-helper';
        $('fires').append(hero);
        $('scene-message').textContent = '道門打開咗！';
        sayYue('路開咗，繼續前進！');
        setTimeout(finishEvent, 2100);
      });
      $('fires').append(btn);
      return;
    }

    const rescuer = ev.rescuer || 'kaka';
    const heroName = rescuer === 'heihei' ? '禧禧' : '卡卡';
    const petName = PET_NAMES[ev.pet] || '小動物';
    $('tip-text').textContent = `火熄咗，發現${petName}！撳一下救佢！`;
    sayYue(`火熄咗，發現${petName}，快啲撳佢救起佢啦！`);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rescue-pet-btn';
    btn.innerHTML = `
      <img class="rescued-pet" src="assets/fire-rescue/pet-${ev.pet}.webp" alt="${petName}">
      <span class="rescue-pet-cta">🚒 撳我救${petName}！</span>`;
    btn.addEventListener('click', () => {
      if (token !== epoch || phase !== 'rescue') return;
      phase = 'rescuing';
      btn.disabled = true;
      const cta = btn.querySelector('.rescue-pet-cta');
      if (cta) cta.hidden = true;
      const hero = document.createElement('img');
      hero.src = `assets/fire-rescue/${rescuer}-firefighter.webp`;
      hero.alt = `${heroName}走近${petName}`;
      hero.className = 'rescue-hero approaching';
      $('fires').append(hero);
      $('scene-message').textContent = `${heroName}去救${petName}！`;
      setTimeout(() => {
        if (token !== epoch) return;
        btn.hidden = true;
        hero.src = `assets/fire-rescue/${rescuer}-carry-${ev.pet}.webp`;
        hero.alt = `${heroName}抱起${petName}`;
        hero.className = 'rescue-hero carrying';
        $('scene-message').textContent = `${petName}安全啦！`;
        sayYue(`${petName}安全啦！`);
        setTimeout(finishEvent, 3200);
      }, 1000);
    });
    $('fires').append(btn);
  }

  /* ── 模式二：換頭魔術箱（Step 1：飛入撞擊 + 三短音效 + 開箱彩紙 + 魔術收藏架 + 防連點） ── */
  let magicFamilyIdx = 0;
  let magicMode = 'free'; // 'free' | 'quiz'
  let magicQuizTarget = null;
  let magicQuizScore = 0;
  let magicToken = 0;
  let magicAnimating = false;
  let magicWelcomeSpoken = false;
  const magicCollected = Object.create(null); // { [fam.id]: Set<word> }

  /* Web Audio 合成短音效：飛「咻」/ 撞「咚」/ 開箱「叮」/ 變齊大慶祝 */
  let sfxCtx = null;
  function getSfxCtx() {
    if (isMuted()) return null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!sfxCtx) sfxCtx = new AC();
      if (sfxCtx.state === 'suspended') sfxCtx.resume().catch(() => {});
      return sfxCtx;
    } catch { return null; }
  }

  function playSfxWhoosh() {
    const ctx = getSfxCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.19);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(now); osc.stop(now + 0.22);
  }

  function playSfxImpact() {
    const ctx = getSfxCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(92, now + 0.13);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(now); osc.stop(now + 0.16);
  }

  function playSfxMagicDing() {
    const ctx = getSfxCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + i * 0.06;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.15, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(t); osc.stop(t + 0.3);
    });
  }

  function playSfxFanfare() {
    const ctx = getSfxCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.09;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(t); osc.stop(t + 0.38);
    });
  }

  function playSfxWobble() {
    const ctx = getSfxCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.linearRampToValueAtTime(175, now + 0.14);
    osc.frequency.linearRampToValueAtTime(235, now + 0.25);
    osc.frequency.linearRampToValueAtTime(145, now + 0.42);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(now); osc.stop(now + 0.45);
  }

  function playSfxLaser() {
    const ctx = getSfxCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(1240, now + 0.22);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.38);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(now); osc.stop(now + 0.42);
  }

  function spawnMagicConfetti(count = 16, hostId = 'magic-confetti') {
    const host = $(hostId);
    if (!host) return;
    host.replaceChildren();
    const colors = ['#f59e0b', '#ec4899', '#3b82f6', '#10b981', '#a855f7', '#ef4444'];
    for (let i = 0; i < count; i++) {
      const bit = document.createElement('span');
      bit.className = 'confetti-bit';
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const dist = 70 + Math.random() * 110;
      bit.style.setProperty('--c', colors[i % colors.length]);
      bit.style.setProperty('--dx', `${Math.round(Math.cos(angle) * dist)}px`);
      bit.style.setProperty('--dy', `${Math.round(Math.sin(angle) * dist - 28)}px`);
      bit.style.setProperty('--rot', `${Math.round(140 + Math.random() * 260)}deg`);
      host.appendChild(bit);
    }
    setTimeout(() => { if (host) host.replaceChildren(); }, 1050);
  }

  /* ── 百變積木魔術屋（三合一：swap 換頭 / ladder 三格詞梯 / magice Magic E） ── */
  let magicActiveGame = 'swap'; // 'swap' | 'ladder' | 'magice'
  let magicQuizMisses = 0;

  function setMagicTrayLocked(locked) {
    magicAnimating = locked;
    const tray = $('magic-onset-tray');
    if (!tray) return;
    tray.classList.toggle('is-animating', locked);
    tray.querySelectorAll('button').forEach((b) => { b.disabled = locked; });
  }

  function getFamilyCollectedSet(famId) {
    if (!magicCollected[famId]) magicCollected[famId] = new Set();
    return magicCollected[famId];
  }

  function clearFlyers() {
    document.querySelectorAll('.magic-flyer').forEach((el) => el.remove());
  }

  function animateFlyToSlot(sourceBtn, letter, targetEl = $('magic-onset-slot')) {
    if (!sourceBtn || !targetEl) return Promise.resolve();
    const from = sourceBtn.getBoundingClientRect();
    const to = targetEl.getBoundingClientRect();
    if (!from.width || !to.width) return Promise.resolve();

    clearFlyers();
    const flyer = document.createElement('div');
    flyer.className = 'magic-flyer';
    flyer.textContent = cleanGlyph(letter);
    flyer.style.left = `${from.left}px`;
    flyer.style.top = `${from.top}px`;
    flyer.style.width = `${from.width}px`;
    flyer.style.height = `${from.height}px`;
    document.body.appendChild(flyer);

    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);
    void flyer.offsetWidth;
    flyer.style.transform = `translate(${dx}px, ${dy}px) scale(1.08)`;
    return wait(280).then(() => { flyer.remove(); });
  }

  function switchMagicGame(game) {
    if (!['swap', 'ladder', 'magice'].includes(game)) game = 'swap';
    magicActiveGame = game;
    magicToken++;
    ladderToken++;
    magicEToken++;
    ladderLocked = false;
    magicELocked = false;
    clearFlyers();
    setMagicTrayLocked(false);
    stopPhoneme();
    speech.cancelAllSpeech?.();

    ['swap', 'ladder', 'magice'].forEach((g) => {
      $(`tab-magic-${g}`)?.setAttribute('aria-selected', String(g === game));
      const panel = $(`magic-panel-${g}`);
      if (panel) panel.hidden = g !== game;
    });

    if (game === 'swap') {
      renderMagicTabs();
      selectMagicFamily(magicFamilyIdx);
    } else if (game === 'ladder') {
      renderLadderTabs();
      renderLadderStep(true);
    } else if (game === 'magice') {
      renderMagicEGroupTabs();
      renderMagicEView(true);
    }
  }

  function openMagicBox(initialGame = 'swap') {
    magicToken++;
    ladderToken++;
    magicEToken++;
    clearFlyers();
    setMagicTrayLocked(false);
    stopPhoneme();
    speech.warmAudio?.();
    speech.warmEnglishVoice?.();
    $('magic-overlay').hidden = false;
    switchMagicGame(initialGame);
    if (initialGame === 'swap' && magicMode === 'free' && !magicWelcomeSpoken) {
      magicWelcomeSpoken = true;
      setTimeout(() => {
        if (!$('magic-overlay').hidden && magicActiveGame === 'swap' && magicMode === 'free') {
          sayYue('揀一粒藍色方塊撞埋去變魔術，仲可以試下搞笑假字或者轉玩三格詞梯同 Magic E！');
        }
      }, 260);
    }
  }

  function closeMagicBox() {
    magicToken++;
    ladderToken++;
    magicEToken++;
    ladderLocked = false;
    magicELocked = false;
    clearFlyers();
    setMagicTrayLocked(false);
    stopPhoneme();
    speech.cancelAllSpeech?.();
    $('magic-overlay').hidden = true;
  }

  function renderMagicTabs() {
    const tabs = $('magic-family-tabs');
    tabs.replaceChildren(...MAGIC_FAMILIES.map((fam, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const set = getFamilyCollectedSet(fam.id);
      const isComplete = set.size >= fam.items.length;
      btn.className = `family-tab${isComplete ? ' is-complete' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(idx === magicFamilyIdx));
      const repEmoji = fam.items[0]?.emoji || '✨';
      btn.textContent = `${repEmoji} ${fam.label}${isComplete ? ' ✓' : ''}`;
      btn.addEventListener('click', () => {
        if (magicAnimating) return;
        selectMagicFamily(idx);
      });
      return btn;
    }));
  }

  function renderMagicShelf() {
    const fam = MAGIC_FAMILIES[magicFamilyIdx];
    const shelf = $('magic-shelf');
    const cardsHost = $('magic-shelf-cards');
    const countEl = $('magic-shelf-count');
    if (!shelf || !cardsHost || !countEl) return;
    shelf.hidden = magicMode !== 'free';
    const set = getFamilyCollectedSet(fam.id);
    countEl.textContent = set.size >= fam.items.length
      ? `🎉 全部變齊 ${fam.items.length} / ${fam.items.length}`
      : `已變 ${set.size} / ${fam.items.length}`;

    cardsHost.replaceChildren(...fam.items.map((item) => {
      const unlocked = set.has(item.word);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `shelf-card${unlocked ? ' is-unlocked' : ''}`;
      card.dataset.shelfWord = item.word;
      card.disabled = !unlocked;
      card.setAttribute('aria-label', unlocked ? `${item.word} ${item.zh}` : '未變出嘅魔術');
      card.innerHTML = unlocked
        ? `<span class="shelf-emoji" aria-hidden="true">${item.emoji}</span><span class="shelf-word">${item.word}</span>`
        : `<span class="shelf-emoji" aria-hidden="true">?</span><span class="shelf-word">???</span>`;
      if (unlocked) {
        card.addEventListener('click', () => speakEnglish(item.word));
      }
      return card;
    }));
  }

  function renderMagicOnsetTray() {
    const fam = MAGIC_FAMILIES[magicFamilyIdx];
    const set = getFamilyCollectedSet(fam.id);
    const tray = $('magic-onset-tray');
    const tiles = [...fam.items.map((item) => ({ ...item, isSilly: false }))];
    if (magicMode === 'free' && fam.silly) {
      tiles.push({ onset: fam.silly.onset, word: fam.silly.word, emoji: '🤪', zh: '搞笑假字', isSilly: true });
    }
    tray.replaceChildren(...tiles.map((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const collected = !item.isSilly && magicMode === 'free' && set.has(item.word);
      btn.className = `p-tile is-consonant${item.isSilly ? ' is-silly' : ''}${collected ? ' is-collected' : ''}`;
      btn.dataset.magicOnset = item.onset;
      btn.innerHTML = (item.isSilly ? '<span class="silly-badge" aria-hidden="true">🤪</span>' : '')
        + alphablockInnerHtml(item.onset);
      btn.disabled = magicAnimating;
      btn.setAttribute('aria-label', item.isSilly ? `搞笑假字開頭音 ${item.onset}` : `開頭音 ${item.onset}`);
      attachDragOrTap(btn, item.onset, '#magic-blocks', () => onMagicOnsetTap(item, btn));
      return btn;
    }));
  }

  function selectMagicFamily(idx) {
    magicFamilyIdx = idx;
    magicToken++;
    clearFlyers();
    setMagicTrayLocked(false);
    const fam = MAGIC_FAMILIES[idx];
    renderMagicTabs();
    $('magic-rime-1').textContent = fam.rime[0];
    $('magic-rime-2').textContent = fam.rime[1];
    $('magic-blocks').classList.remove('is-merged');
    $('btn-magic-rime')?.classList.remove('is-rime-lit', 'is-word-glow', 'is-impact');
    $('magic-box')?.classList.remove('is-shaking', 'is-open');
    $('magic-onset-slot').className = 'magic-onset-slot';
    $('magic-onset-slot').textContent = '?';
    $('magic-reveal').className = 'magic-reveal';
    $('magic-reveal-emoji').textContent = '🪄';
    $('magic-reveal-word').textContent = `詞族 ${fam.label}`;
    $('magic-reveal-zh').textContent = '揀下面方塊撞埋去變魔術！';

    renderMagicOnsetTray();
    renderMagicShelf();
    if (magicMode === 'quiz') startMagicQuizPrompt();
  }

  function setMagicMode(mode) {
    magicMode = mode;
    magicToken++;
    clearFlyers();
    setMagicTrayLocked(false);
    $('btn-magic-free').setAttribute('aria-pressed', String(mode === 'free'));
    $('btn-magic-quiz').setAttribute('aria-pressed', String(mode === 'quiz'));
    $('magic-quiz-bar').hidden = mode !== 'quiz';
    renderMagicOnsetTray();
    renderMagicShelf();
    if (mode === 'quiz') {
      magicQuizScore = 0;
      magicQuizMisses = 0;
      $('magic-quiz-score').textContent = '0 / 5 ⭐';
      startMagicQuizPrompt();
    } else {
      magicQuizTarget = null;
      magicQuizMisses = 0;
      $('magic-reveal').className = 'magic-reveal';
      $('magic-status').textContent = '自由換頭模式：揀一粒藍色方塊變魔術，或者試下橙色 🤪 搞笑假字！';
    }
  }

  function startMagicQuizPrompt() {
    const fam = MAGIC_FAMILIES[magicFamilyIdx];
    const choices = fam.items.filter((it) => !magicQuizTarget || it.word !== magicQuizTarget.word);
    magicQuizTarget = choices[Math.floor(Math.random() * choices.length)] || fam.items[0];
    magicQuizMisses = 0;
    $('magic-quiz-prompt').textContent = '請聽清楚變出呢個字：❓';
    $('magic-reveal').className = 'magic-reveal is-mystery';
    $('magic-reveal-emoji').textContent = '❓';
    $('magic-reveal-word').textContent = '先聽唔睇圖！';
    $('magic-reveal-zh').textContent = '聽清楚開頭音，揀啱藍色積木！';
    $('magic-status').textContent = '先聽讀音，揀啱開頭方塊撞埋去變魔術！';
    setTimeout(() => speakEnglish(magicQuizTarget.word), 200);
  }

  async function celebrateCompleteFamily(fam, token) {
    playSfxFanfare();
    spawnMagicConfetti(26, 'magic-confetti');
    $('magic-status').textContent = `🎉 詞族 ${fam.label} 全部變齊！聽一次所有魔術字！`;
    const cards = [...document.querySelectorAll('#magic-shelf-cards .shelf-card')];
    for (let i = 0; i < fam.items.length; i++) {
      if (token !== magicToken) return;
      const card = cards[i];
      card?.classList.remove('is-celebrating');
      void card?.offsetWidth;
      card?.classList.add('is-celebrating');
      speakEnglish(fam.items[i].word);
      await wait(680);
    }
    if (token !== magicToken) return;
    sayYue('太好啦！成組詞族全部變晒出嚟喇！');
  }

  async function onMagicOnsetTap(item, sourceBtn) {
    if (magicAnimating) return;
    const token = ++magicToken;
    const fam = MAGIC_FAMILIES[magicFamilyIdx];
    const slot = $('magic-onset-slot');
    const blocks = $('magic-blocks');
    const rimeBox = $('btn-magic-rime');
    const r1 = $('magic-rime-1');
    const r2 = $('magic-rime-2');
    const spark = $('magic-impact-spark');
    const magicBox = $('magic-box');
    const reveal = $('magic-reveal');

    setMagicTrayLocked(true);
    try {
      blocks.classList.remove('is-merged');
      rimeBox?.classList.remove('is-impact', 'is-rime-lit', 'is-word-glow');
      magicBox?.classList.remove('is-open', 'is-shaking');
      reveal.classList.remove('is-pop', 'is-silly-reveal');
      reveal.classList.add('is-hiding');
      slot.className = 'magic-onset-slot';
      slot.textContent = '?';

      playSfxWhoosh();
      await animateFlyToSlot(sourceBtn, item.onset, slot);
      if (token !== magicToken) return;

      slot.className = 'magic-onset-slot is-filled is-impact';
      slot.textContent = item.onset;
      blocks.classList.add('is-merged');
      rimeBox?.classList.remove('is-impact');
      void rimeBox?.offsetWidth;
      rimeBox?.classList.add('is-impact');
      spark?.classList.remove('is-flash');
      void spark?.offsetWidth;
      spark?.classList.add('is-flash');
      playSfxImpact();
      await wait(160);
      if (token !== magicToken) return;

      // Onset-Rime 兩段式連讀：先播開頭音素，再快速連讀整個鎖定韻尾
      slot.classList.remove('is-impact');
      slot.classList.add('is-bouncing');
      await playPhoneme(item.onset);
      if (token !== magicToken) return;
      slot.classList.remove('is-bouncing');

      await wait(60);
      if (token !== magicToken) return;
      rimeBox?.classList.add('is-rime-lit');
      r1.classList.add('is-lit');
      await playPhoneme(fam.rime[0]);
      if (token !== magicToken) return;
      r1.classList.remove('is-lit');

      await wait(45);
      if (token !== magicToken) return;
      r2.classList.add('is-lit');
      await playPhoneme(fam.rime[1]);
      if (token !== magicToken) return;
      r2.classList.remove('is-lit');
      rimeBox?.classList.remove('is-rime-lit');

      // 整體發光
      slot.classList.add('is-word-glow');
      rimeBox?.classList.add('is-word-glow');

      // 搞笑假字反應（唔入收藏架、唔入玩具盒、唔計分數）
      if (item.isSilly) {
        magicBox?.classList.add('is-shaking');
        playSfxWobble();
        await wait(420);
        if (token !== magicToken) return;
        magicBox?.classList.remove('is-shaking');
        reveal.className = 'magic-reveal is-pop is-silly-reveal';
        $('magic-reveal-emoji').textContent = '🤪';
        $('magic-reveal-word').textContent = `${item.word}?`;
        $('magic-reveal-zh').textContent = '哈哈！呢個係搞笑假字，英文冇呢個字呀～';
        $('magic-status').textContent = `🤪 ${item.onset} + ${fam.label.slice(1)} = ${item.word}？搞笑假字！試下其他藍色真字積木啦！`;
        sayYue('哈哈！呢個係搞笑假字，試下第二粒積木啦！');
        await wait(650);
        if (token !== magicToken) return;
        slot.classList.remove('is-word-glow');
        rimeBox?.classList.remove('is-word-glow');
        return;
      }

      // 真字：開箱彈出實物 + 撒彩紙
      magicBox?.classList.add('is-shaking');
      await wait(340);
      if (token !== magicToken) return;
      magicBox?.classList.remove('is-shaking');
      magicBox?.classList.add('is-open');

      reveal.className = 'magic-reveal is-pop';
      $('magic-reveal-emoji').textContent = item.emoji;
      $('magic-reveal-word').textContent = item.word;
      $('magic-reveal-zh').textContent = item.zh;
      playSfxMagicDing();
      spawnMagicConfetti(16, 'magic-confetti');
      speakEnglish(item.word);
      collectToyWord(item.word);
      storage.recordPhonicsSkillResult?.('blending', item.word, true);

      if (magicMode === 'quiz' && magicQuizTarget) {
        if (item.word === magicQuizTarget.word) {
          speech.playCorrectCue?.();
          magicQuizScore++;
          $('magic-quiz-score').textContent = `${magicQuizScore} / 5 ⭐`;
          if (magicQuizScore >= 5) {
            const res = storage.earnCoinForMode?.('phonics-magic-swap', 'Phonics 換頭魔術箱');
            $('magic-status').textContent = res?.gained
              ? '🎉 魔術大師！賺到 ＋1 AEON 幣！'
              : '🎉 變啱 5 次啦！好叻呀，可以轉其他詞族繼續玩！';
            sayYue('魔術大師，全部變啱晒！');
            magicQuizScore = 0;
            await wait(1600);
            if (token === magicToken && magicMode === 'quiz') {
              $('magic-quiz-score').textContent = '0 / 5 ⭐';
              startMagicQuizPrompt();
            }
          } else {
            $('magic-status').textContent = `好嘢！變出 ${item.emoji} ${item.word} 喇！下一題！`;
            await wait(1050);
            if (token === magicToken && magicMode === 'quiz') startMagicQuizPrompt();
          }
        } else {
          magicQuizMisses++;
          if (magicQuizMisses >= 2) {
            $('magic-quiz-prompt').textContent = `提示目標：${magicQuizTarget.emoji} ${magicQuizTarget.zh}`;
            const hintBtn = $('magic-onset-tray')?.querySelector(`[data-magic-onset="${magicQuizTarget.onset}"]`);
            hintBtn?.classList.add('is-hint-glow');
            setTimeout(() => hintBtn?.classList.remove('is-hint-glow'), 1500);
            $('magic-status').textContent = `啱啱係 ${item.word}（${item.zh}），試下搵發光嗰粒變出 ${magicQuizTarget.emoji}！`;
          } else {
            $('magic-status').textContent = `啱啱變出咗 ${item.word}（${item.zh}），再聽一次搵啱開頭音！`;
          }
          await wait(520);
          if (token === magicToken && magicMode === 'quiz') speakEnglish(magicQuizTarget.word);
        }
      } else {
        const set = getFamilyCollectedSet(fam.id);
        const wasComplete = set.size >= fam.items.length;
        set.add(item.word);
        const justFinished = !wasComplete && set.size >= fam.items.length;
        renderMagicTabs();
        renderMagicShelf();
        renderMagicOnsetTray();
        $('magic-status').textContent = `Word Magic! ${item.onset} ➔ ${fam.label.slice(1)} = ${item.word}！`;
        if (justFinished) {
          await wait(750);
          if (token === magicToken) await celebrateCompleteFamily(fam, token);
        } else {
          await wait(350);
        }
      }
      slot.classList.remove('is-word-glow');
      rimeBox?.classList.remove('is-word-glow');
    } finally {
      if (token === magicToken) setMagicTrayLocked(false);
    }
  }

  /* ── 玩法 2：頭・中・尾三格百變詞梯（Word Ladder） ── */
  let ladderChainIdx = 0;
  let ladderStepIdx = 0; // 0..steps.length (steps.length === completed)
  let ladderLocked = false;
  let ladderToken = 0;
  const ladderCompletedChains = new Set();

  function currentLadderChain() {
    return WORD_LADDERS[ladderChainIdx] || WORD_LADDERS[0];
  }

  function currentLadderWordObj() {
    const chain = currentLadderChain();
    if (!chain) return null;
    if (ladderStepIdx === 0) return chain.start;
    return chain.steps[Math.min(ladderStepIdx - 1, chain.steps.length - 1)];
  }

  function renderLadderTabs() {
    const host = $('ladder-chain-tabs');
    if (!host) return;
    host.replaceChildren(...WORD_LADDERS.map((chain, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const done = ladderCompletedChains.has(chain.id);
      btn.className = `family-tab${done ? ' is-complete' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(idx === ladderChainIdx));
      btn.textContent = `${chain.title}${done ? ' ✓' : ''}`;
      btn.addEventListener('click', () => {
        if (ladderLocked) return;
        ladderChainIdx = idx;
        ladderStepIdx = 0;
        renderLadderTabs();
        renderLadderStep(true);
      });
      return btn;
    }));
  }

  function renderLadderProgress() {
    const host = $('ladder-progress-bar');
    const chain = currentLadderChain();
    if (!host || !chain) return;
    const nodes = [chain.start, ...chain.steps];
    host.replaceChildren(...nodes.map((node, i) => {
      const chip = document.createElement('span');
      const isDone = i <= ladderStepIdx;
      const isCurrent = i === ladderStepIdx + 1;
      chip.className = `ladder-step-chip${isDone ? ' is-done' : isCurrent ? ' is-current' : ''}`;
      chip.textContent = isDone ? `${node.emoji} ${node.word}` : isCurrent ? `${node.emoji} ?` : `第 ${i} 步`;
      return chip;
    }));
  }

  function renderLadderBlocks(letters, changeIdx = -1) {
    const track = $('ladder-blocks-track');
    if (!track) return;
    track.classList.remove('is-blending');
    const posNames = ['開頭', '中間母音', '結尾'];
    track.replaceChildren(...letters.map((ch, idx) => {
      const slot = document.createElement('button');
      slot.type = 'button';
      const isV = VOWELS.has(ch);
      const lenCls = graphemeLengthClass(ch);
      const isTarget = idx === changeIdx;
      slot.className = `ladder-slot ${isV ? 'is-vowel' : 'is-consonant'}${lenCls ? ` ${lenCls}` : ''}${isTarget ? ' is-target-slot' : ''}`;
      slot.dataset.ladderSlot = String(idx);
      slot.innerHTML = (isTarget ? '<span class="ladder-swap-badge">🔄 換呢格</span>' : '')
        + alphablockInnerHtml(ch);
      slot.setAttribute('aria-label', `${posNames[idx] || ''}積木 ${cleanGlyph(ch)}`);
      slot.addEventListener('click', () => {
        if (ladderLocked) return;
        playPhoneme(ch);
      });
      return slot;
    }));
  }

  function renderLadderStep(autoSpeak = false) {
    const chain = currentLadderChain();
    if (!chain) return;
    const cur = currentLadderWordObj();
    const target = chain.steps[ladderStepIdx];
    renderLadderProgress();

    $('ladder-from-emoji').textContent = cur.emoji;
    $('ladder-from-word').textContent = cur.word;

    if (!target) {
      // 已完成成條 5 步詞梯！
      $('ladder-to-emoji').textContent = '🏆';
      $('ladder-to-zh').textContent = '詞梯通關！';
      $('btn-ladder-speak').hidden = true;
      renderLadderBlocks(cur.letters, -1);
      $('ladder-tray').replaceChildren();
      $('ladder-complete-actions').hidden = false;
      return;
    }

    $('btn-ladder-speak').hidden = false;
    $('ladder-complete-actions').hidden = true;
    $('ladder-to-emoji').textContent = target.emoji;
    $('ladder-to-zh').textContent = target.zh;
    renderLadderBlocks(cur.letters, target.changeIdx);

    const posHint = target.changeIdx === 0 ? '開頭' : target.changeIdx === 1 ? '中間母音' : '最後結尾';
    $('ladder-status').textContent = `把「${cur.word}」換掉【${posHint}】嗰粒積木，變出「${target.zh}」！`;

    const tray = $('ladder-tray');
    const choices = shuffle(target.choices);
    tray.replaceChildren(...choices.map((ch) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isV = VOWELS.has(ch);
      const lenCls = graphemeLengthClass(ch);
      btn.className = `p-tile ${isV ? 'is-vowel' : 'is-consonant'}${lenCls ? ` ${lenCls}` : ''}`;
      btn.innerHTML = alphablockInnerHtml(ch);
      btn.disabled = ladderLocked;
      btn.setAttribute('aria-label', `換成音素 ${cleanGlyph(ch)}`);
      attachDragOrTap(btn, ch, '#ladder-blocks-track', () => onLadderTilePick(ch, btn));
      return btn;
    }));

    if (autoSpeak) {
      const tok = ladderToken;
      setTimeout(() => {
        if (tok === ladderToken && !$('magic-overlay').hidden && magicActiveGame === 'ladder') {
          speakEnglish(target.word);
        }
      }, 240);
    }
  }

  async function onLadderTilePick(chosenCh, sourceBtn) {
    if (ladderLocked) return;
    const chain = currentLadderChain();
    const cur = currentLadderWordObj();
    const target = chain?.steps[ladderStepIdx];
    if (!cur || !target) return;

    ladderLocked = true;
    const token = ++ladderToken;
    const tray = $('ladder-tray');
    tray.querySelectorAll('button').forEach((b) => { b.disabled = true; });

    try {
      const targetSlot = $('ladder-blocks-track')?.querySelector(`[data-ladder-slot="${target.changeIdx}"]`);
      playSfxWhoosh();
      await animateFlyToSlot(sourceBtn, chosenCh, targetSlot);
      if (token !== ladderToken) return;

      const trialLetters = [...cur.letters];
      trialLetters[target.changeIdx] = chosenCh;
      renderLadderBlocks(trialLetters, -1);
      playSfxImpact();

      const track = $('ladder-blocks-track');
      const slots = [...track.querySelectorAll('.ladder-slot')];

      // 三格逐音合體試讀
      for (let i = 0; i < trialLetters.length; i++) {
        if (token !== ladderToken) return;
        slots[i]?.classList.add('is-bouncing');
        await playPhoneme(trialLetters[i]);
        slots[i]?.classList.remove('is-bouncing');
        await wait(70);
      }
      if (token !== ladderToken) return;

      const expectedCh = target.letters[target.changeIdx];
      if (chosenCh === expectedCh) {
        track.classList.add('is-blending');
        playSfxMagicDing();
        spawnMagicConfetti(18, 'ladder-confetti');
        speakEnglish(target.word);
        collectToyWord(target.word);
        storage.recordPhonicsSkillResult?.('blending', target.word, true);
        $('ladder-status').textContent = `✨ 變身成功！${cur.word} ➔ ${target.emoji} ${target.word}（${target.zh}）！`;
        ladderStepIdx++;

        await wait(1050);
        if (token !== ladderToken) return;

        if (ladderStepIdx >= chain.steps.length) {
          ladderCompletedChains.add(chain.id);
          renderLadderTabs();
          playSfxFanfare();
          spawnMagicConfetti(26, 'ladder-confetti');
          const res = storage.earnCoinForMode?.('phonics-word-ladder', `Phonics 詞梯・${chain.title}`);
          $('ladder-status').textContent = res?.gained
            ? '🎉 5 步百變詞梯全部通關！賺到 ＋1 AEON 幣！'
            : '🎉 5 步百變詞梯全部通關！試下挑戰下一條詞梯！';
          sayYue('好犀利呀！成條百變詞梯全部變身成功！');
        }
        ladderLocked = false;
        renderLadderStep(ladderStepIdx < chain.steps.length);
      } else {
        slots[target.changeIdx]?.classList.add('is-wrong-slot');
        playSfxWobble();
        storage.recordPhonicsSkillResult?.('segmenting', target.word, false);
        $('ladder-status').textContent = `咦？換「${cleanGlyph(chosenCh)}」讀起嚟唔係「${target.zh}」呀！再聽多次試下第二粒！`;
        await wait(720);
        if (token !== ladderToken) return;
        ladderLocked = false;
        renderLadderStep(false);
        speakEnglish(target.word);
      }
    } finally {
      if (token === ladderToken) {
        ladderLocked = false;
        tray.querySelectorAll('button').forEach((b) => { b.disabled = false; });
      }
    }
  }

  /* ── 玩法 3：Magic E 魔法光束變長音（Split Digraph Laser） ── */
  const MAGIC_E_GROUPS = [
    { id: 'a_e', label: 'a_e · 長 a (/eɪ/)' },
    { id: 'i_e', label: 'i_e · 長 i (/aɪ/)' },
    { id: 'o_e', label: 'o_e · 長 o (/əʊ/)' },
  ];
  let magicEMode = 'explore'; // 'explore' | 'quiz'
  let magicEGroup = 'a_e';
  let magicEPairId = MAGIC_E_PAIRS[0]?.id || '';
  let magicEActive = false;
  let magicELocked = false;
  let magicEToken = 0;
  let magicEQuizPair = null;
  let magicEQuizWantsMagic = false;
  let magicEQuizScore = 0;

  function pairsInCurrentMagicEGroup() {
    return MAGIC_E_PAIRS.filter((p) => p.group === magicEGroup);
  }

  function currentMagicEPair() {
    if (magicEMode === 'quiz' && magicEQuizPair) return magicEQuizPair;
    return MAGIC_E_PAIRS.find((p) => p.id === magicEPairId) || pairsInCurrentMagicEGroup()[0] || MAGIC_E_PAIRS[0];
  }

  function renderMagicEGroupTabs() {
    const host = $('magice-group-tabs');
    if (!host) return;
    host.hidden = magicEMode !== 'explore';
    host.replaceChildren(...MAGIC_E_GROUPS.map((g) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'family-tab';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(g.id === magicEGroup));
      btn.textContent = `✨ ${g.label}`;
      btn.addEventListener('click', () => {
        if (magicELocked) return;
        magicEGroup = g.id;
        const first = pairsInCurrentMagicEGroup()[0];
        if (first) magicEPairId = first.id;
        magicEActive = false;
        renderMagicEGroupTabs();
        renderMagicEView(true);
      });
      return btn;
    }));
  }

  function renderMagicEPairPills() {
    const host = $('magice-pair-pills');
    if (!host) return;
    host.hidden = magicEMode !== 'explore';
    const list = pairsInCurrentMagicEGroup();
    host.replaceChildren(...list.map((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'magice-pair-pill';
      btn.setAttribute('aria-pressed', String(p.id === magicEPairId));
      btn.textContent = `${p.base.emoji} ${p.base.word} ➔ ${p.magic.emoji} ${p.magic.word}`;
      btn.addEventListener('click', () => {
        if (magicELocked) return;
        magicEPairId = p.id;
        magicEActive = false;
        renderMagicEView(true);
      });
      return btn;
    }));
  }

  function renderMagicEBlocks(pair, withMagicE, supercharged = false) {
    const row = $('magice-blocks-row');
    const wrap = $('magice-track-wrap');
    if (!row || !wrap || !pair) return;
    row.classList.remove('is-blending');
    wrap.classList.toggle('is-beaming', supercharged);

    const els = pair.base.letters.map((ch, idx) => {
      const slot = document.createElement('button');
      slot.type = 'button';
      const isV = idx === 1;
      slot.className = `magice-slot ${isV ? 'is-vowel' : 'is-consonant'}${isV && supercharged ? ' is-supercharged' : ''}`;
      slot.dataset.magiceSlot = String(idx);
      slot.innerHTML = alphablockInnerHtml(ch);
      slot.addEventListener('click', () => {
        if (magicELocked) return;
        playPhoneme(isV && withMagicE ? pair.longSound : ch);
      });
      return slot;
    });

    const eSlot = document.createElement('div');
    eSlot.dataset.magiceSlot = '3';
    if (withMagicE) {
      eSlot.className = 'magice-slot is-magic-e';
      eSlot.innerHTML = '<span class="magice-silent-badge">🤫 靜音</span>' + alphablockInnerHtml('e');
    } else {
      eSlot.className = 'magice-slot is-magic-e-empty';
      eSlot.textContent = '+ e';
    }
    els.push(eSlot);
    row.replaceChildren(...els);
  }

  function renderMagicEView(autoSpeak = false) {
    const pair = currentMagicEPair();
    if (!pair) return;
    renderMagicEPairPills();

    $('btn-magice-explore')?.setAttribute('aria-pressed', String(magicEMode === 'explore'));
    $('btn-magice-quiz')?.setAttribute('aria-pressed', String(magicEMode === 'quiz'));
    $('magice-quiz-bar').hidden = magicEMode !== 'quiz';
    $('magice-explore-controls').hidden = magicEMode !== 'explore';
    $('magice-quiz-controls').hidden = magicEMode !== 'quiz';
    $('btn-magice-listen').hidden = magicEMode === 'quiz';

    const preview = $('magice-preview');
    if (magicEMode === 'quiz') {
      preview.classList.remove('is-transformed');
      $('magice-preview-emoji').textContent = '🎧';
      $('magice-preview-word').textContent = `${pair.base.word} / ${pair.magic.word}?`;
      $('magice-preview-zh').textContent = '聽清楚係短母音，定係加咗 Magic e 嘅長母音！';
      $('magice-choice-short-word').textContent = `${pair.base.emoji} ${pair.base.word}`;
      $('magice-choice-long-word').textContent = `${pair.magic.emoji} ${pair.magic.word}`;
      renderMagicEBlocks(pair, false, false);
      $('magice-status').textContent = '聽清楚讀音：揀「唔加 e」定「加 Magic e 變長音」！';
      if (autoSpeak) {
        const tok = magicEToken;
        setTimeout(() => {
          if (tok === magicEToken && !$('magic-overlay').hidden && magicActiveGame === 'magice') {
            speakEnglish(magicEQuizWantsMagic ? pair.magic.word : pair.base.word);
          }
        }, 220);
      }
      return;
    }

    preview.classList.toggle('is-transformed', magicEActive);
    if (magicEActive) {
      $('magice-preview-emoji').textContent = pair.magic.emoji;
      $('magice-preview-word').textContent = pair.magic.word;
      $('magice-preview-zh').textContent = `${pair.magic.zh}（✨ Magic e 變長音！）`;
      $('btn-magice-cast').disabled = true;
      $('btn-magice-reset').hidden = false;
    } else {
      $('magice-preview-emoji').textContent = pair.base.emoji;
      $('magice-preview-word').textContent = pair.base.word;
      $('magice-preview-zh').textContent = `${pair.base.zh}（短母音）`;
      $('btn-magice-cast').disabled = false;
      $('btn-magice-reset').hidden = true;
      $('magice-status').textContent = `而家係「${pair.base.word}」！撳或者拖金色 Magic e 去第 4 格施魔法！✨`;
    }
    renderMagicEBlocks(pair, magicEActive, magicEActive);

    if (autoSpeak) {
      const tok = magicEToken;
      setTimeout(() => {
        if (tok === magicEToken && !$('magic-overlay').hidden && magicActiveGame === 'magice') {
          speakEnglish(magicEActive ? pair.magic.word : pair.base.word);
        }
      }, 220);
    }
  }

  async function castMagicELaser(pair, token) {
    renderMagicEBlocks(pair, true, false);
    const wrap = $('magice-track-wrap');
    const row = $('magice-blocks-row');
    const slots = [...row.querySelectorAll('.magice-slot')];

    // 1. Magic e 射出彩虹光束跨過尾音射入中間母音！
    wrap.classList.remove('is-beaming');
    void wrap.offsetWidth;
    wrap.classList.add('is-beaming');
    playSfxLaser();
    await wait(380);
    if (token !== magicEToken) return;

    // 2. 中間母音充能發光變成長母音！
    slots[1]?.classList.add('is-supercharged', 'is-bouncing');
    await playPhoneme(pair.longSound);
    if (token !== magicEToken) return;
    slots[1]?.classList.remove('is-bouncing');
    await wait(140);
    if (token !== magicEToken) return;

    // 3. 三格合體連讀（Magic e 保持靜音 🤫！）
    const sounds = [pair.base.letters[0], pair.longSound, pair.base.letters[2]];
    for (let i = 0; i < 3; i++) {
      if (token !== magicEToken) return;
      slots[i]?.classList.add('is-bouncing');
      await playPhoneme(sounds[i]);
      slots[i]?.classList.remove('is-bouncing');
      await wait(70);
    }
    if (token !== magicEToken) return;

    row.classList.add('is-blending');
    const preview = $('magice-preview');
    preview.classList.add('is-transformed');
    $('magice-preview-emoji').textContent = pair.magic.emoji;
    $('magice-preview-word').textContent = pair.magic.word;
    $('magice-preview-zh').textContent = `${pair.magic.zh}（✨ Magic e 變長音！）`;
    playSfxMagicDing();
    spawnMagicConfetti(20, 'magice-confetti');
    speakEnglish(pair.magic.word);
    collectToyWord(pair.base.word);
    collectToyWord(pair.magic.word);
    storage.recordPhonicsSkillResult?.('blending', pair.magic.word, true);
  }

  async function onMagicECast() {
    if (magicELocked || magicEMode !== 'explore') return;
    const pair = currentMagicEPair();
    if (!pair) return;
    magicELocked = true;
    const token = ++magicEToken;
    $('btn-magice-cast').disabled = true;
    $('magice-status').textContent = `✨ Magic e 射出魔法光束，令「${pair.base.letters[1]}」變長音，自己保持靜音！`;
    try {
      await castMagicELaser(pair, token);
      if (token !== magicEToken) return;
      magicEActive = true;
      $('btn-magice-reset').hidden = false;
      $('magice-status').textContent = `🎉 變身成功！${pair.base.word} ➔ ${pair.magic.emoji} ${pair.magic.word}（${pair.magic.zh}）！`;
    } finally {
      if (token === magicEToken) magicELocked = false;
    }
  }

  function startMagicEQuizRound() {
    const candidates = MAGIC_E_PAIRS.filter((p) => !magicEQuizPair || p.id !== magicEQuizPair.id);
    magicEQuizPair = candidates[Math.floor(Math.random() * candidates.length)] || MAGIC_E_PAIRS[0];
    magicEQuizWantsMagic = Math.random() < 0.5;
    renderMagicEView(true);
  }

  function setMagicEMode(nextMode) {
    magicEMode = nextMode;
    magicEToken++;
    magicELocked = false;
    magicEActive = false;
    renderMagicEGroupTabs();
    if (nextMode === 'quiz') {
      magicEQuizScore = 0;
      $('magice-quiz-score').textContent = '0 / 5 ⭐';
      startMagicEQuizRound();
    } else {
      renderMagicEView(true);
    }
  }

  async function onMagicEQuizChoice(choseMagic, btn) {
    if (magicELocked || magicEMode !== 'quiz' || !magicEQuizPair) return;
    const pair = magicEQuizPair;
    const token = ++magicEToken;
    magicELocked = true;
    try {
      if (choseMagic === magicEQuizWantsMagic) {
        if (choseMagic) {
          await castMagicELaser(pair, token);
        } else {
          const row = $('magice-blocks-row');
          const slots = [...row.querySelectorAll('.magice-slot')];
          for (let i = 0; i < 3; i++) {
            if (token !== magicEToken) return;
            slots[i]?.classList.add('is-bouncing');
            await playPhoneme(pair.base.letters[i]);
            slots[i]?.classList.remove('is-bouncing');
            await wait(70);
          }
          if (token !== magicEToken) return;
          row.classList.add('is-blending');
          $('magice-preview-emoji').textContent = pair.base.emoji;
          $('magice-preview-word').textContent = pair.base.word;
          $('magice-preview-zh').textContent = `${pair.base.zh}（短母音）`;
          playSfxMagicDing();
          spawnMagicConfetti(16, 'magice-confetti');
          speakEnglish(pair.base.word);
          collectToyWord(pair.base.word);
        }
        if (token !== magicEToken) return;
        speech.playCorrectCue?.();
        magicEQuizScore++;
        $('magice-quiz-score').textContent = `${magicEQuizScore} / 5 ⭐`;
        if (magicEQuizScore >= 5) {
          playSfxFanfare();
          const res = storage.earnCoinForMode?.('phonics-magic-e', 'Phonics Magic E 魔法棒');
          $('magice-status').textContent = res?.gained
            ? '🎉 Magic E 魔法師！賺到 ＋1 AEON 幣！'
            : '🎉 全部答啱 5 題！你已經識分長短母音喇！';
          sayYue('太犀利啦！長音短音全部聽得出！');
          magicEQuizScore = 0;
          await wait(1600);
          if (token === magicEToken && magicEMode === 'quiz') {
            $('magice-quiz-score').textContent = '0 / 5 ⭐';
            startMagicEQuizRound();
          }
        } else {
          $('magice-status').textContent = '好叻呀！聽得好準，下一題！';
          await wait(1050);
          if (token === magicEToken && magicEMode === 'quiz') startMagicEQuizRound();
        }
      } else {
        btn.classList.remove('is-wrong');
        void btn.offsetWidth;
        btn.classList.add('is-wrong');
        playSfxWobble();
        $('magice-status').textContent = magicEQuizWantsMagic
          ? '聽清楚中間母音拉長咗，試下加 Magic e 變長音！'
          : '呢個係短母音呀，唔使加 Magic e，再聽多次！';
        await wait(450);
        if (token === magicEToken && magicEMode === 'quiz') {
          speakEnglish(magicEQuizWantsMagic ? pair.magic.word : pair.base.word);
        }
      }
    } finally {
      if (token === magicEToken) magicELocked = false;
    }
  }

  /* ── 事件綁定 ── */
  $('btn-blend-close').onclick = () => {
    if (phase !== 'blending') return;
    blendToken++;
    stopPhoneme();
    $('blend-overlay').hidden = true;
    phase = 'fire';
  };
  $('btn-blend-word').onclick = () => { if (blendWord) speakEnglish(blendWord.word); };
  $('btn-blend-hint').onclick = async () => {
    if (!blendWord || blendLocked) return;
    const token = ++blendToken;
    for (const ch of blendWord.letters) {
      if (token !== blendToken) return;
      await playPhoneme(ch);
      await wait(140);
    }
  };
  $('btn-blend-go').onclick = () => runHandHoldBlend({ skipIndividual: false });
  $('btn-blend-clear').onclick = () => {
    if (!blendWord || blendLocked) return;
    blendFilled = new Array(blendWord.letters.length).fill(null);
    renderBlendTrack();
    renderBlendTray();
    updateBlendReadyState();
    $('blend-status').textContent = '重設好喇，重新揀積木擺上軌道！';
  };
  $('btn-blend-diff').onclick = () => setHardMode(!hardMode);
  $('btn-intro-diff-normal').onclick = () => setHardMode(false);
  $('btn-intro-diff-hard').onclick = () => setHardMode(true);

  $('btn-turn').onclick = () => {
    if (phase !== 'turn' || !isCurrentProfile()) return;
    const dir = routeFor(chapter)[index]?.direction || '左';
    phase = 'turning';
    index++;
    rounds[chapter.id].index = index;
    persistProgress();
    $('route-action').hidden = true;
    $('tip-text').textContent = `轉${dir}，繼續救援！`;
    $('nozzle').classList.add('is-walking');
    const scene = $('scene');
    scene.style.transition = 'transform 0.65s ease-in-out';
    scene.style.transform = `scale(1.3) translateX(${dir === '左' ? 18 : -18}%)`;
    const token = ++epoch;
    setTimeout(() => { if (token === epoch) walk(); }, 650);
  };

  $('btn-chapters').onclick = showChapters;
  $('btn-win-chapters').onclick = showChapters;
  $('btn-replay').onclick = () => { newRound(chapter); startChapter(chapter); };
  $('btn-reset').onclick = () => {
    if (index > 0 && !confirm('重新開始會清除呢一關嘅進度，繼續嗎？')) return;
    newRound(chapter);
    startChapter(chapter);
  };

  $('round-continue').onclick = () => { const c = pendingChapter; pendingChapter = null; $('round-choice').hidden = true; if (c) startChapter(c); };
  $('round-new').onclick = () => { const c = pendingChapter; pendingChapter = null; $('round-choice').hidden = true; if (c) { newRound(c); startChapter(c); } };
  $('round-cancel').onclick = () => { pendingChapter = null; $('round-choice').hidden = true; };

  /* ── 🎁 卡卡魔法玩具盒（本機永久收藏） ── */
  function allToyCatalog() {
    const map = new Map();
    const add = (w) => {
      if (w && w.word && !map.has(w.word)) {
        map.set(w.word, { word: w.word, emoji: w.emoji, zh: w.zh });
      }
    };
    CHAPTERS.forEach((ch) => (ch.words || []).forEach(add));
    MAGIC_FAMILIES.forEach((f) => (f.items || []).forEach(add));
    WORD_LADDERS.forEach((c) => {
      add(c.start);
      (c.steps || []).forEach(add);
    });
    MAGIC_E_PAIRS.forEach((p) => {
      add(p.base);
      add(p.magic);
    });
    return [...map.values()];
  }

  function getToyBoxSet() {
    return toyBoxWords;
  }

  function collectToyWord(word) {
    if (!word || !isCurrentProfile()) return;
    if (toyBoxWords.has(word)) return;
    toyBoxWords.add(word);
    persistProgress();
    refreshToyBoxBadge();
  }

  function refreshToyBoxBadge() {
    const total = allToyCatalog().length;
    const count = getToyBoxSet().size;
    const introCount = $('intro-toybox-count');
    if (introCount) introCount.textContent = `已收集 ${count} / ${total} 個玩具`;
    const btn = $('btn-open-toybox');
    if (btn) btn.textContent = `🎁 玩具盒 (${count})`;
  }

  function openToyBox() {
    stopPhoneme();
    speech.warmAudio?.();
    speech.warmEnglishVoice?.();
    const catalog = allToyCatalog();
    const owned = getToyBoxSet();
    $('toybox-progress').textContent = `已收集 ${owned.size} / ${catalog.length}`;
    const grid = $('toybox-grid');
    grid.replaceChildren(...catalog.map((toy) => {
      const unlocked = owned.has(toy.word);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `toybox-item${unlocked ? '' : ' is-locked'}`;
      card.disabled = !unlocked;
      card.innerHTML = unlocked
        ? `<span class="toy-emoji" aria-hidden="true">${toy.emoji}</span><span class="toy-word">${toy.word}</span><span class="toy-zh">${toy.zh}</span>`
        : `<span class="toy-emoji" aria-hidden="true">🎁</span><span class="toy-word">???</span><span class="toy-zh">拼字解鎖</span>`;
      if (unlocked) {
        card.addEventListener('click', () => {
          card.classList.remove('is-pop');
          void card.offsetWidth;
          card.classList.add('is-pop');
          setTimeout(() => card.classList.remove('is-pop'), 320);
          playSfxMagicDing();
          speakEnglish(toy.word);
        });
      }
      return card;
    }));
    $('toybox-overlay').hidden = false;
  }

  function closeToyBox() {
    $('toybox-overlay').hidden = true;
  }

  $('btn-open-toybox').onclick = openToyBox;
  $('btn-intro-toybox').onclick = openToyBox;
  $('btn-toybox-close').onclick = closeToyBox;

  $('btn-open-magic').onclick = () => openMagicBox('swap');
  $('btn-intro-magic').onclick = () => openMagicBox('swap');
  $('btn-magic-close').onclick = closeMagicBox;
  $('tab-magic-swap').onclick = () => switchMagicGame('swap');
  $('tab-magic-ladder').onclick = () => switchMagicGame('ladder');
  $('tab-magic-magice').onclick = () => switchMagicGame('magice');

  $('btn-magic-free').onclick = () => setMagicMode('free');
  $('btn-magic-quiz').onclick = () => setMagicMode('quiz');
  $('btn-magic-speak-target').onclick = () => { if (magicQuizTarget) speakEnglish(magicQuizTarget.word); };
  $('btn-magic-rime').onclick = async () => {
    const fam = MAGIC_FAMILIES[magicFamilyIdx];
    const token = ++magicToken;
    await playPhoneme(fam.rime[0]);
    if (token !== magicToken) return;
    await wait(55);
    await playPhoneme(fam.rime[1]);
  };

  $('btn-ladder-speak').onclick = () => {
    const target = currentLadderChain()?.steps[ladderStepIdx];
    if (target) speakEnglish(target.word);
  };
  $('btn-ladder-next').onclick = () => {
    ladderChainIdx = (ladderChainIdx + 1) % WORD_LADDERS.length;
    ladderStepIdx = 0;
    renderLadderTabs();
    renderLadderStep(true);
  };

  $('btn-magice-explore').onclick = () => setMagicEMode('explore');
  $('btn-magice-quiz').onclick = () => setMagicEMode('quiz');
  $('btn-magice-listen').onclick = () => {
    const pair = currentMagicEPair();
    if (pair) speakEnglish(magicEActive ? pair.magic.word : pair.base.word);
  };
  $('btn-magice-quiz-speak').onclick = () => {
    if (magicEQuizPair) speakEnglish(magicEQuizWantsMagic ? magicEQuizPair.magic.word : magicEQuizPair.base.word);
  };
  $('btn-magice-reset').onclick = () => {
    if (magicELocked) return;
    magicEActive = false;
    renderMagicEView(true);
  };
  const castWandBtn = $('btn-magice-cast');
  if (castWandBtn) {
    attachDragOrTap(castWandBtn, 'e', '#magice-track-wrap', onMagicECast);
  }
  $('btn-magice-choice-short').onclick = () => onMagicEQuizChoice(false, $('btn-magice-choice-short'));
  $('btn-magice-choice-long').onclick = () => onMagicEQuizChoice(true, $('btn-magice-choice-long'));

  function startProfile() {
    profileId = storage.getActiveProfileId();
    loadProgress();
    syncDifficultyUI();
    refreshToyBoxBadge();
    showChapters();
  }
  $('profile-kaka').onclick = () => { storage.setActiveProfile('kaka'); $('profile-overlay').hidden = true; startProfile(); };
  $('profile-heihei').onclick = () => { storage.setActiveProfile('heihei'); $('profile-overlay').hidden = true; startProfile(); };

  // 支援 URL query ?mode=magic / ?mode=ladder / ?mode=magice / ?mode=toybox 直接開對應遊戲
  if (storage.hasActiveProfile()) {
    startProfile();
    const qMode = new URLSearchParams(location.search).get('mode');
    if (qMode === 'magic') openMagicBox('swap');
    else if (qMode === 'ladder') openMagicBox('ladder');
    else if (qMode === 'magice') openMagicBox('magice');
    else if (qMode === 'toybox') openToyBox();
  } else {
    $('profile-overlay').hidden = false;
  }
})();
