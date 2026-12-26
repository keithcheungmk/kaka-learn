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

  const { VOWELS, CHAPTERS, MAGIC_FAMILIES } = pack;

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

  function isMuted() {
    try { return !!storage.loadState()?.muted; } catch { return false; }
  }

  function stopPhoneme() {
    if (phonemeTimer) { clearTimeout(phonemeTimer); phonemeTimer = null; }
    if (activePhonemeAudio) {
      try { activePhonemeAudio.pause(); activePhonemeAudio.currentTime = 0; } catch {}
      activePhonemeAudio = null;
    }
  }

  function playPhoneme(letter) {
    const ch = String(letter || '').trim().toLowerCase();
    if (!ch || isMuted()) return Promise.resolve();
    stopPhoneme();
    speech.cancelAllSpeech?.();
    let audio = phonemeCache[ch];
    if (!audio) {
      audio = new Audio(`./assets/phonemes/${ch}.mp3?v=${PHONEME_ASSET_VERSION}`);
      audio.preload = 'auto';
      phonemeCache[ch] = audio;
    }
    try { audio.pause(); audio.currentTime = 0; } catch {}
    activePhonemeAudio = audio;
    return new Promise((resolve) => {
      let doneFlag = false;
      const done = () => {
        if (doneFlag) return;
        doneFlag = true;
        if (activePhonemeAudio === audio) activePhonemeAudio = null;
        resolve();
      };
      audio.addEventListener('ended', done, { once: true });
      audio.addEventListener('error', done, { once: true });
      phonemeTimer = setTimeout(done, 1500);
      const p = audio.play();
      if (p && typeof p.catch === 'function') p.catch(done);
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

  function isCurrentProfile() {
    return profileId && storage.getActiveProfileId() === profileId;
  }

  let toyBoxWords = new Set();

  function loadProgress() {
    rounds = {};
    toyBoxWords = new Set();
    const saved = storage.loadState()?.phonicsRescueProgress;
    if (saved && typeof saved === 'object') {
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
    storage.updateState({ phonicsRescueProgress: { ...rounds, toyBox: [...toyBoxWords] } });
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
      $('tip-text').textContent = '前面有火！撳佢一下，用音素方塊拼字救火！';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fire';
      btn.setAttribute('aria-label', `拼字 ${step.word.word} 撲熄火堆`);
      btn.innerHTML = `
        <span class="fire-badge">${step.word.emoji} <small>拼字救火</small></span>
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
  function openBlendModal(wordObj) {
    if (phase !== 'fire') return;
    phase = 'blending';
    blendWord = wordObj;
    blendFilled = [];
    blendLocked = false;
    const token = ++blendToken;

    $('blend-kicker').textContent = `${chapter.levelTag} · ALPHABLOCKS BLEND`;
    $('blend-title').textContent = `拼出「${wordObj.zh}」去救火！`;
    $('blend-picture').textContent = wordObj.emoji;
    $('blend-magic-burst').hidden = true;
    $('blend-go-wrap').hidden = true;
    $('blend-status').textContent = '撳下面嘅音素方塊，逐個放上軌道！';

    const pool = shuffle([
      ...wordObj.letters.map((ch, idx) => ({ id: `req-${idx}`, ch })),
      ...(wordObj.distractors || []).map((ch, idx) => ({ id: `dis-${idx}`, ch })),
    ]);
    blendTiles = pool;

    renderBlendTrack();
    renderBlendTray();
    $('blend-overlay').hidden = false;

    setTimeout(() => {
      if (token === blendToken) speakEnglish(wordObj.word);
    }, 240);
  }

  function alphablockInnerHtml(ch) {
    return (
      '<span class="ab-cap" aria-hidden="true"></span>'
      + '<span class="ab-arm ab-arm-l" aria-hidden="true"></span>'
      + '<span class="ab-arm ab-arm-r" aria-hidden="true"></span>'
      + '<span class="ab-face" aria-hidden="true">'
      + '<span class="ab-eyes"><span class="ab-eye"></span><span class="ab-eye"></span></span>'
      + '<span class="ab-mouth"></span>'
      + '</span>'
      + `<span class="ab-letter">${ch}</span>`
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
        ghost.className = `ab-drag-ghost ${VOWELS.has(ch) ? 'is-vowel' : 'is-consonant'}`;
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
    track.replaceChildren(...blendWord.letters.map((expected, idx) => {
      const slot = document.createElement('div');
      const isV = VOWELS.has(expected);
      const filled = blendFilled[idx];
      slot.className = `blend-slot ${isV ? 'is-vowel-slot' : 'is-consonant-slot'}`
        + (filled ? ' is-filled' : '')
        + (!filled && idx === blendFilled.length ? ' is-active' : '');
      slot.dataset.slotIndex = String(idx);
      if (filled) {
        slot.innerHTML = alphablockInnerHtml(filled.ch);
      } else {
        slot.textContent = '·';
      }
      return slot;
    }));
  }

  function renderBlendTray() {
    const tray = $('blend-tray');
    const usedIds = new Set(blendFilled.map((t) => t.id));
    tray.replaceChildren(...blendTiles.map((tile) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isV = VOWELS.has(tile.ch);
      btn.className = `p-tile ${isV ? 'is-vowel' : 'is-consonant'}${usedIds.has(tile.id) ? ' is-used' : ''}`;
      btn.dataset.tileId = tile.id;
      btn.innerHTML = alphablockInnerHtml(tile.ch);
      btn.setAttribute('aria-label', `音素 ${tile.ch}`);
      attachDragOrTap(btn, tile.ch, '#blend-track', () => onBlendTileTap(tile, btn));
      return btn;
    }));
  }

  async function onBlendTileTap(tile, btn) {
    if (blendLocked || phase !== 'blending' || !blendWord) return;
    const nextIdx = blendFilled.length;
    if (nextIdx >= blendWord.letters.length) return;
    const expected = blendWord.letters[nextIdx];

    playPhoneme(tile.ch);

    if (tile.ch === expected) {
      blendFilled.push(tile);
      storage.recordPhonicsSkillResult?.('segmenting', blendWord.id, true);
      renderBlendTrack();
      renderBlendTray();

      if (blendFilled.length === blendWord.letters.length) {
        $('blend-status').textContent = '齊晒喇！積木拖手合體變魔術！✨';
        $('blend-go-wrap').hidden = false;
        const autoToken = blendToken;
        setTimeout(() => {
          if (autoToken === blendToken && !blendLocked && phase === 'blending') {
            runHandHoldBlend();
          }
        }, 320);
      } else {
        $('blend-status').textContent = `好叻！跟住搵第 ${blendFilled.length + 1} 個音素！`;
      }
    } else {
      storage.recordPhonicsSkillResult?.('segmenting', blendWord.id, false);
      btn.classList.remove('is-wrong');
      void btn.offsetWidth;
      btn.classList.add('is-wrong');
      $('blend-status').textContent = '聽清楚少少，再試下搵發光嗰粒！';
      // 溫柔提示：閃亮正確方塊
      const usedIds = new Set(blendFilled.map((t) => t.id));
      const hintTile = blendTiles.find((t) => t.ch === expected && !usedIds.has(t.id));
      if (hintTile) {
        const hintBtn = $('blend-tray').querySelector(`[data-tile-id="${hintTile.id}"]`);
        hintBtn?.classList.add('is-hint-glow');
        setTimeout(() => hintBtn?.classList.remove('is-hint-glow'), 1400);
      }
    }
  }

  async function runHandHoldBlend() {
    if (blendLocked || phase !== 'blending' || !blendWord) return;
    if (blendFilled.length < blendWord.letters.length) return;
    blendLocked = true;
    const token = ++blendToken;
    $('blend-go-wrap').hidden = true;
    $('blend-status').textContent = '方塊一齊拖手連讀！';

    const track = $('blend-track');
    const slots = [...track.querySelectorAll('.blend-slot')];

    // 第一輪：逐粒跳起播純音素
    for (let i = 0; i < blendWord.letters.length; i++) {
      if (token !== blendToken) return;
      slots[i]?.classList.add('is-bouncing');
      await playPhoneme(blendWord.letters[i]);
      slots[i]?.classList.remove('is-bouncing');
      await wait(90);
    }
    if (token !== blendToken) return;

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

  // 支援喺軌道上由左向右掃過觸發合體
  let swipeStartX = null;
  $('blend-track')?.addEventListener('pointerdown', (e) => {
    if (blendFilled.length === blendWord?.letters.length && !blendLocked) swipeStartX = e.clientX;
  });
  $('blend-track')?.addEventListener('pointerup', (e) => {
    if (swipeStartX !== null && e.clientX - swipeStartX > 45) runHandHoldBlend();
    swipeStartX = null;
  });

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

  function spawnMagicConfetti(count = 16) {
    const host = $('magic-confetti');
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

  function animateFlyToSlot(sourceBtn, letter) {
    const slot = $('magic-onset-slot');
    if (!sourceBtn || !slot) return Promise.resolve();
    const from = sourceBtn.getBoundingClientRect();
    const to = slot.getBoundingClientRect();
    if (!from.width || !to.width) return Promise.resolve();

    clearFlyers();
    const flyer = document.createElement('div');
    flyer.className = 'magic-flyer';
    flyer.textContent = letter;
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

  function openMagicBox() {
    magicToken++;
    clearFlyers();
    setMagicTrayLocked(false);
    stopPhoneme();
    speech.warmAudio?.();
    speech.warmEnglishVoice?.();
    $('magic-overlay').hidden = false;
    renderMagicTabs();
    selectMagicFamily(magicFamilyIdx);
    if (magicMode === 'free' && !magicWelcomeSpoken) {
      magicWelcomeSpoken = true;
      setTimeout(() => {
        if (!$('magic-overlay').hidden && magicMode === 'free') {
          sayYue('揀一粒藍色方塊，撞埋去魔術箱度變魔術啦！');
        }
      }, 260);
    }
  }

  function closeMagicBox() {
    magicToken++;
    clearFlyers();
    setMagicTrayLocked(false);
    stopPhoneme();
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
    tray.replaceChildren(...fam.items.map((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const collected = magicMode === 'free' && set.has(item.word);
      btn.className = `p-tile is-consonant${collected ? ' is-collected' : ''}`;
      btn.innerHTML = alphablockInnerHtml(item.onset);
      btn.disabled = magicAnimating;
      btn.setAttribute('aria-label', `開頭音 ${item.onset}`);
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
    $('magic-box')?.classList.remove('is-shaking', 'is-open');
    $('magic-onset-slot').className = 'magic-onset-slot';
    $('magic-onset-slot').textContent = '?';
    $('magic-reveal').classList.remove('is-pop', 'is-hiding');
    $('magic-reveal-emoji').textContent = '🪄';
    $('magic-reveal-word').textContent = `詞族 ${fam.label}`;
    $('magic-reveal-zh').textContent = '揀下面藍色方塊撞埋去變魔術！';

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
      $('magic-quiz-score').textContent = '0 / 5 ⭐';
      startMagicQuizPrompt();
    } else {
      magicQuizTarget = null;
      $('magic-status').textContent = '自由換頭模式：揀一粒藍色方塊撞埋去變魔術！';
    }
  }

  function startMagicQuizPrompt() {
    const fam = MAGIC_FAMILIES[magicFamilyIdx];
    const choices = fam.items.filter((it) => !magicQuizTarget || it.word !== magicQuizTarget.word);
    magicQuizTarget = choices[Math.floor(Math.random() * choices.length)] || fam.items[0];
    $('magic-quiz-prompt').textContent = `請變出：${magicQuizTarget.emoji} ${magicQuizTarget.zh}`;
    $('magic-status').textContent = '聽清楚開頭音，揀啱藍色方塊！';
    setTimeout(() => speakEnglish(magicQuizTarget.word), 200);
  }

  async function celebrateCompleteFamily(fam, token) {
    playSfxFanfare();
    spawnMagicConfetti(26);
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
      // 1. 重設舞台準備開箱，開頭方塊飛過去「咻！」
      blocks.classList.remove('is-merged');
      magicBox?.classList.remove('is-open', 'is-shaking');
      reveal.classList.remove('is-pop');
      reveal.classList.add('is-hiding');
      slot.className = 'magic-onset-slot';
      slot.textContent = '?';

      playSfxWhoosh();
      await animateFlyToSlot(sourceBtn, item.onset);
      if (token !== magicToken) return;

      // 2. 撞落去「咚！」+ 壓扁回彈 + 星光爆發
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

      // 3. 逐音朗讀 + 字母發光跳起
      slot.classList.remove('is-impact');
      slot.classList.add('is-bouncing');
      await playPhoneme(item.onset);
      if (token !== magicToken) return;
      slot.classList.remove('is-bouncing');

      r1.classList.add('is-lit');
      await playPhoneme(fam.rime[0]);
      if (token !== magicToken) return;
      r1.classList.remove('is-lit');

      r2.classList.add('is-lit');
      await playPhoneme(fam.rime[1]);
      if (token !== magicToken) return;
      r2.classList.remove('is-lit');

      // 4. 魔術箱期待抖動兩下 → 揭蓋「叮！」彈出實物 + 撒彩紙
      magicBox?.classList.add('is-shaking');
      await wait(360);
      if (token !== magicToken) return;
      magicBox?.classList.remove('is-shaking');
      magicBox?.classList.add('is-open');

      reveal.classList.remove('is-hiding', 'is-pop');
      void reveal.offsetWidth;
      reveal.classList.add('is-pop');
      $('magic-reveal-emoji').textContent = item.emoji;
      $('magic-reveal-word').textContent = item.word;
      $('magic-reveal-zh').textContent = item.zh;
      playSfxMagicDing();
      spawnMagicConfetti(16);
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
            $('magic-status').textContent = `好嘢！變出 ${item.word} 喇！下一題！`;
            await wait(1000);
            if (token === magicToken && magicMode === 'quiz') startMagicQuizPrompt();
          }
        } else {
          $('magic-status').textContent = `啱啱變出咗 ${item.word}（${item.zh}），再試下變 ${magicQuizTarget.emoji}！`;
          await wait(400);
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
    } finally {
      if (token === magicToken) setMagicTrayLocked(false);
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
  $('btn-blend-go').onclick = runHandHoldBlend;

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
    CHAPTERS.forEach((ch) => (ch.words || []).forEach((w) => {
      if (!map.has(w.word)) map.set(w.word, { word: w.word, emoji: w.emoji, zh: w.zh });
    }));
    MAGIC_FAMILIES.forEach((f) => (f.items || []).forEach((w) => {
      if (!map.has(w.word)) map.set(w.word, { word: w.word, emoji: w.emoji, zh: w.zh });
    }));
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

  $('btn-open-magic').onclick = openMagicBox;
  $('btn-intro-magic').onclick = openMagicBox;
  $('btn-magic-close').onclick = closeMagicBox;
  $('btn-magic-free').onclick = () => setMagicMode('free');
  $('btn-magic-quiz').onclick = () => setMagicMode('quiz');
  $('btn-magic-speak-target').onclick = () => { if (magicQuizTarget) speakEnglish(magicQuizTarget.word); };
  $('btn-magic-rime').onclick = async () => {
    const fam = MAGIC_FAMILIES[magicFamilyIdx];
    const token = ++magicToken;
    await playPhoneme(fam.rime[0]);
    if (token !== magicToken) return;
    await wait(80);
    await playPhoneme(fam.rime[1]);
  };

  function startProfile() {
    profileId = storage.getActiveProfileId();
    loadProgress();
    refreshToyBoxBadge();
    showChapters();
  }
  $('profile-kaka').onclick = () => { storage.setActiveProfile('kaka'); $('profile-overlay').hidden = true; startProfile(); };
  $('profile-heihei').onclick = () => { storage.setActiveProfile('heihei'); $('profile-overlay').hidden = true; startProfile(); };

  // 支援 URL query ?mode=magic 或 ?mode=toybox 直接開對應遊戲
  if (storage.hasActiveProfile()) {
    startProfile();
    const qMode = new URLSearchParams(location.search).get('mode');
    if (qMode === 'magic') openMagicBox();
    else if (qMode === 'toybox') openToyBox();
  } else {
    $('profile-overlay').hidden = false;
  }
})();
