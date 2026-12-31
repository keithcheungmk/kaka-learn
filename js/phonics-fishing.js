/* Phonics 魔法釣魚池 — 重用 phonics-rescue-words.js、speech.js、storage.js */
(function () {
  const data = window.KAKA_PHONICS_RESCUE;
  const storage = window.KakaStorage;
  const speech = window.KakaSpeech;
  if (!data || !storage || !speech) return;

  const $ = (id) => document.getElementById(id);
  const ROUND_SIZE = 5;

  const FISH_PALETTES = [
    { body: '#fb7185', fin: '#e11d48', stripe: '#fda4af' }, // 珊瑚粉魚
    { body: '#f59e0b', fin: '#d97706', stripe: '#fde68a' }, // 陽光橙魚
    { body: '#a855f7', fin: '#7e22ce', stripe: '#d8b4fe' }, // 魔法紫魚
    { body: '#10b981', fin: '#047857', stripe: '#6ee7b7' }, // 薄荷綠魚
  ];

  const PHONEME_ASSET_VERSION = '20260916-clean-rime-flow';
  const phonemeAudioCache = Object.create(null);

  function cleanGlyph(unit) {
    return String(unit || '').replace(/^oo-(?:long|short)$/, 'oo');
  }

  // 彙整所有詞族與關卡詞，建立唯一詞庫（兼容單字母與 sh/ch/qu 等雙字母開頭音）
  const ALL_WORDS = (() => {
    const map = new Map();
    (data.MAGIC_FAMILIES || []).forEach((fam) => {
      (fam.items || []).forEach((it) => {
        if (!map.has(it.word)) {
          const onsetGlyph = cleanGlyph(it.onset || it.word[0]);
          map.set(it.word, {
            word: it.word,
            emoji: it.emoji,
            zh: it.zh,
            onset: onsetGlyph,
            onsetSound: it.onset || it.word[0],
            rime: Array.isArray(fam.rime) ? fam.rime.map(cleanGlyph).join('') : it.word.slice(onsetGlyph.length),
            familyId: fam.id,
          });
        }
      });
    });
    (data.CHAPTERS || []).forEach((ch) => {
      (ch.words || []).forEach((w) => {
        if (!map.has(w.word)) {
          const rawOnset = w.letters?.[0] || w.word[0];
          const onsetGlyph = cleanGlyph(rawOnset);
          const rime = w.word.toLowerCase().startsWith(onsetGlyph.toLowerCase())
            ? w.word.slice(onsetGlyph.length)
            : w.word.slice(1);
          map.set(w.word, {
            word: w.word,
            emoji: w.emoji,
            zh: w.zh,
            onset: onsetGlyph,
            onsetSound: rawOnset,
            rime,
            familyId: `rime-${rime}`,
          });
        }
      });
    });
    return [...map.values()];
  })();

  let mode = 'zh-en'; // 'zh-en' | 'listen' | 'onset'
  let autoVoice = true;
  let roundQueue = [];
  let roundIndex = 0;
  let caughtList = [];
  let locked = false;
  let sfxCtx = null;

  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function getSfx() {
    if (storage.loadState?.()?.muted) return null;
    try {
      if (!sfxCtx) sfxCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (sfxCtx.state === 'suspended') sfxCtx.resume();
      return sfxCtx;
    } catch {
      return null;
    }
  }

  function playPlopAndDing() {
    const ctx = getSfx();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Plop
    const plop = ctx.createOscillator();
    const pg = ctx.createGain();
    plop.type = 'sine';
    plop.frequency.setValueAtTime(320, now);
    plop.frequency.exponentialRampToValueAtTime(140, now + 0.12);
    pg.gain.setValueAtTime(0.16, now);
    pg.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    plop.connect(pg); pg.connect(ctx.destination);
    plop.start(now); plop.stop(now + 0.15);

    // Cheerful ding
    [587.33, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const t = now + 0.16 + i * 0.07;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(t); osc.stop(t + 0.27);
    });
  }

  function speakEnglish(text) {
    const muted = Boolean(storage.loadState?.()?.muted);
    if (muted) return;
    speech.unlockSpeech?.();
    if (typeof speech.speakEnglishTerm === 'function') {
      speech.speakEnglishTerm(text, { muted, rate: 0.88 });
    } else if (typeof speech.speakTerm === 'function') {
      speech.speakTerm(text, { muted, lang: 'en-US', rate: 0.88 });
    }
  }

  function speakPhonemeOrLetter(soundKey) {
    const muted = Boolean(storage.loadState?.()?.muted);
    const key = String(soundKey || '').trim().toLowerCase();
    if (muted || !key) return;
    speech.cancelAllSpeech?.();
    let audio = phonemeAudioCache[key];
    if (!audio) {
      audio = new Audio(`./assets/phonemes/${encodeURIComponent(key)}.mp3?v=${PHONEME_ASSET_VERSION}`);
      audio.preload = 'auto';
      phonemeAudioCache[key] = audio;
    }
    try { audio.pause(); audio.currentTime = 0; } catch {}
    // 只播媽媽錄製的純音素，永不 fallback 去英文 TTS 讀字母名（如 c 讀成 "see" 會教錯拼讀）
    audio.play().catch(() => {});
  }

  function collectToyWord(word) {
    if (!word || !storage.hasActiveProfile?.()) return;
    const saved = storage.loadState?.()?.phonicsRescueProgress || {};
    const box = new Set(Array.isArray(saved.toyBox) ? saved.toyBox : []);
    if (box.has(word)) return;
    box.add(word);
    storage.updateState({ phonicsRescueProgress: { ...saved, toyBox: [...box] } });
  }

  function fishSvg(palette) {
    return `
      <svg viewBox="0 0 240 110" aria-hidden="true">
        <path d="M182 55 L230 22 Q220 55 230 88 Z" fill="${palette.fin}" />
        <ellipse cx="108" cy="55" rx="88" ry="44" fill="${palette.body}" />
        <path d="M90 14 Q112 4 128 18 Z" fill="${palette.fin}" />
        <path d="M142 22 Q132 55 142 88" stroke="${palette.stripe}" stroke-width="10" stroke-linecap="round" fill="none" opacity="0.55" />
        <circle cx="48" cy="44" r="9.5" fill="#ffffff" />
        <circle cx="45" cy="44" r="5" fill="#0f172a" />
        <circle cx="43" cy="42" r="2" fill="#ffffff" />
        <path d="M26 62 Q38 72 52 64" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round" fill="none" />
      </svg>`;
  }

  function pickDistractors(target) {
    const sameFam = shuffle(ALL_WORDS.filter((w) => w.word !== target.word && w.familyId === target.familyId));
    const others = shuffle(ALL_WORDS.filter((w) => w.word !== target.word && w.familyId !== target.familyId));
    if (mode === 'onset') {
      const picked = [target];
      const usedOnsets = new Set([target.onset]);
      for (const candidate of [...sameFam, ...others]) {
        if (picked.length >= 4) break;
        if (!usedOnsets.has(candidate.onset)) {
          usedOnsets.add(candidate.onset);
          picked.push(candidate);
        }
      }
      return shuffle(picked);
    }
    const pool = [...sameFam.slice(0, 3), ...others].slice(0, 3);
    return shuffle([target, ...pool]);
  }

  function castLineToFish(fishBtn) {
    const stage = $('fish-stage');
    const line = $('cast-line');
    const splash = $('cast-splash');
    if (!stage || !line || !splash || !fishBtn) return;
    const sr = stage.getBoundingClientRect();
    const fr = fishBtn.getBoundingClientRect();
    const tx = ((fr.left + fr.width * 0.45 - sr.left) / sr.width) * 1000;
    const ty = ((fr.top + fr.height * 0.45 - sr.top) / sr.height) * 500;
    line.setAttribute('x1', '500');
    line.setAttribute('y1', '45');
    line.setAttribute('x2', String(Math.round(tx)));
    line.setAttribute('y2', String(Math.round(ty)));
    splash.setAttribute('cx', String(Math.round(tx)));
    splash.setAttribute('cy', String(Math.round(ty)));
    stage.classList.add('is-casting', 'is-splashing');
    setTimeout(() => stage.classList.remove('is-casting', 'is-splashing'), 620);
  }

  function renderBucket() {
    $('fish-progress').textContent = `${caughtList.length} / ${ROUND_SIZE}`;
    const host = $('bucket-fishes');
    host.replaceChildren(...caughtList.map((w) => {
      const span = document.createElement('span');
      span.textContent = w.emoji;
      span.title = w.word;
      return span;
    }));
  }

  function renderTurn() {
    locked = false;
    const target = roundQueue[roundIndex];
    if (!target) {
      showWin();
      return;
    }

    if (mode === 'zh-en') {
      $('hook-visual').textContent = target.emoji;
      $('hook-main').textContent = target.zh;
      $('hook-sub').textContent = autoVoice ? '聽英文、搵啱小魚釣上嚟！' : '純中文挑戰：自己拼讀英文魚！';
      $('fish-status').textContent = `目標：${target.emoji} ${target.zh} — 撳啱英文字嘅小魚！`;
    } else if (mode === 'listen') {
      $('hook-visual').textContent = '🎧';
      $('hook-main').textContent = '聽英文釣魚';
      $('hook-sub').textContent = '撳喇叭可以再聽一次！';
      $('fish-status').textContent = '聽清楚英文字，搵出游緊嗰條小魚！';
    } else {
      $('hook-visual').textContent = target.emoji;
      $('hook-main').textContent = `_ ${target.rime}`;
      $('hook-sub').textContent = `${target.zh} · 釣啱開頭字母魚！`;
      $('fish-status').textContent = `邊條字母魚配「${target.rime}」變出 ${target.emoji} ${target.zh}？`;
    }

    const choices = pickDistractors(target);
    const layer = $('fish-swim-layer');
    const palettes = shuffle(FISH_PALETTES);

    layer.replaceChildren(...choices.map((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swim-fish';
      const label = mode === 'onset' ? item.onset : item.word;
      btn.dataset.word = item.word;
      btn.dataset.label = label;
      btn.style.setProperty('--dur', `${(3.1 + idx * 0.45).toFixed(2)}s`);
      btn.style.setProperty('--delay', `${(-idx * 0.6).toFixed(2)}s`);
      btn.setAttribute('aria-label', `小魚 ${label}`);
      btn.innerHTML = `${fishSvg(palettes[idx % palettes.length])}<span class="fish-word">${label}</span>`;
      btn.addEventListener('click', () => onFishClick(item, target, btn));
      return btn;
    }));

    if (mode === 'listen' || autoVoice) {
      setTimeout(() => speakEnglish(target.word), 220);
    }
  }

  function onFishClick(item, target, btn) {
    if (locked) return;
    const isCorrect = mode === 'onset' ? item.onset === target.onset : item.word === target.word;
    if (isCorrect) {
      locked = true;
      castLineToFish(btn);
      playPlopAndDing();
      btn.classList.add('is-caught');
      caughtList.push(target);
      collectToyWord(target.word);
      storage.recordPhonicsSkillResult?.('recognition', target.word, true);
      renderBucket();

      if (mode === 'onset') {
        $('hook-main').textContent = target.word;
      } else if (mode === 'listen') {
        $('hook-visual').textContent = target.emoji;
        $('hook-main').textContent = `${target.word} (${target.zh})`;
      }
      $('fish-status').textContent = `🎉 釣中啦！${target.emoji} ${target.word.toUpperCase()}（${target.zh}）！`;
      speakEnglish(target.word);

      setTimeout(() => {
        roundIndex += 1;
        renderTurn();
      }, 950);
    } else {
      storage.recordPhonicsSkillResult?.('recognition', target.word, false);
      btn.classList.remove('is-wrong');
      void btn.offsetWidth;
      btn.classList.add('is-wrong');
      if (mode === 'onset') {
        speakPhonemeOrLetter(item.onsetSound || item.onset);
        $('fish-status').textContent = `呢條係「${item.onset}」魚喎，再搵搵「${target.emoji} ${target.zh}」嘅開頭音！`;
      } else {
        speakEnglish(item.word);
        $('fish-status').textContent = `呢條係 ${item.word}（${item.zh}）喎，再試下搵啱嗰條！`;
      }
    }
  }

  function showWin() {
    const res = storage.earnCoinForMode?.('phonics-fishing', 'Phonics 魔法釣魚池');
    storage.tryEarnStar?.();
    $('fish-win-catch').replaceChildren(...caughtList.map((w) => {
      const chip = document.createElement('span');
      chip.className = 'catch-chip';
      chip.textContent = `${w.emoji} ${w.word} · ${w.zh}`;
      return chip;
    }));
    $('fish-win-reward').textContent = res?.gained
      ? '🪙 太叻啦！賺到 ＋1 AEON 幣，5 隻玩具已收入魔法玩具盒！'
      : '⭐ 5 條魚全部釣齊！玩具已收入魔法玩具盒！';
    $('fish-win').hidden = false;
  }

  function startRound() {
    $('fish-win').hidden = true;
    caughtList = [];
    roundIndex = 0;
    roundQueue = shuffle(ALL_WORDS).slice(0, ROUND_SIZE);
    renderBucket();
    renderTurn();
  }

  // 事件綁定
  $('fish-back')?.addEventListener('click', (ev) => {
    ev.preventDefault();
    (window.KakaNav || { goBackOr: (href) => location.assign(href) }).goBackOr('index.html#screen-phonics-topics');
  });

  $('btn-hook-speak')?.addEventListener('click', () => {
    const target = roundQueue[roundIndex];
    if (target) speakEnglish(target.word);
  });

  $('btn-auto-voice')?.addEventListener('click', () => {
    autoVoice = !autoVoice;
    const btn = $('btn-auto-voice');
    btn.setAttribute('aria-pressed', String(autoVoice));
    btn.textContent = autoVoice ? '🔊 自動讀音：開' : '🔇 純中文挑戰';
    if (mode === 'zh-en') renderTurn();
  });

  document.querySelectorAll('.fish-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = btn.dataset.mode || 'zh-en';
      document.querySelectorAll('.fish-mode-btn').forEach((b) => {
        b.setAttribute('aria-selected', String(b === btn));
      });
      $('btn-auto-voice').hidden = mode !== 'zh-en';
      startRound();
    });
  });

  $('btn-fish-again')?.addEventListener('click', startRound);

  // 初始化：確保有預設 Profile 並即刻開局
  if (!storage.hasActiveProfile?.()) {
    storage.setActiveProfile?.('kaka');
  }
  startRound();
})();
