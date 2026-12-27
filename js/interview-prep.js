/**
 * 小一面試班＆小一二進階練習室 2.0
 *
 * - 雙模式：👦 卡卡自玩（語音引導、認字題唔劇透答案）／👩‍👦 媽媽陪考（靜音考眼認字＋家長小貼士＋手動讀一次）
 * - 三級難度：🟢 Lv.1 面試基礎（K2–K3）／🔵 Lv.2 小一進階（P1）／🟣 Lv.3 小二挑戰（P2）
 * - ⭐ 只溫重點＋動態錯題本：合併老師劃線重點與本機 Profile 隔離錯題（答啱 2 次自動消星）
 * - 9 大單元（含思維邏輯、中文量詞與點擊重組句子、P1–P2 英文介詞與問答）；全點擊無拖曳
 */
(function () {
  'use strict';

  const DATA = window.KAKA_INTERVIEW_PREP;
  const S = window.KakaStorage;
  const Speech = window.KakaSpeech;
  const Nav = window.KakaNav;

  const PREFS_KEY = 'kaka-interview-prep-prefs';
  const MISTAKES_KEY = 'kaka-interview-prep-mistakes';
  const PARENT_HREF = 'index.html#screen-home';
  const LEVEL_NAMES = { 1: 'Lv.1 面試基礎', 2: 'Lv.2 小一進階', 3: 'Lv.3 小二挑戰' };

  const $ = (id) => document.getElementById(id);
  const views = ['home', 'sub', 'quiz', 'match', 'reorder', 'finish', 'list'];

  /* ───────────────────────── 狀態與持久化 ───────────────────────── */

  const prefs = loadPrefs();
  const state = {
    mode: prefs.mode === 'parent' ? 'parent' : 'kid',
    weakOnly: !!prefs.weakOnly,
    level: [1, 2, 3].includes(Number(prefs.level)) ? Number(prefs.level) : 1,
    unit: null,
    subId: null,
    questions: [],
    index: 0,
    answered: false,
    hadWrongOnCurrent: false,
    starsThisRound: 0,
    match: null,
    reorder: null,
  };

  function loadPrefs() {
    try {
      return JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') || {};
    } catch {
      return {};
    }
  }

  function savePrefs() {
    try {
      localStorage.setItem(
        PREFS_KEY,
        JSON.stringify({ mode: state.mode, weakOnly: state.weakOnly, level: state.level }),
      );
    } catch {
      /* iPad 私密模式：忽略 */
    }
  }

  function activeProfileId() {
    if (S && typeof S.getActiveProfileId === 'function') return S.getActiveProfileId() || 'kaka';
    return 'kaka';
  }

  function loadAllMistakes() {
    try {
      return JSON.parse(localStorage.getItem(MISTAKES_KEY) || '{}') || {};
    } catch {
      return {};
    }
  }

  function saveAllMistakes(map) {
    try {
      localStorage.setItem(MISTAKES_KEY, JSON.stringify(map));
    } catch {
      /* ignore */
    }
  }

  function getProfileMistakes() {
    const all = loadAllMistakes();
    return all[activeProfileId()] || {};
  }

  function recordMistake(itemKey) {
    if (!itemKey) return;
    const all = loadAllMistakes();
    const pid = activeProfileId();
    const bucket = all[pid] || {};
    const prev = bucket[itemKey] || { wrongCount: 0, streak: 0 };
    bucket[itemKey] = { wrongCount: (prev.wrongCount || 0) + 1, streak: 0 };
    all[pid] = bucket;
    saveAllMistakes(all);
    updateWeakUi();
  }

  function recordFirstTryCorrect(itemKey) {
    if (!itemKey) return;
    const all = loadAllMistakes();
    const pid = activeProfileId();
    const bucket = all[pid];
    if (!bucket || !bucket[itemKey]) return;
    const nextStreak = (bucket[itemKey].streak || 0) + 1;
    if (nextStreak >= 2) {
      delete bucket[itemKey];
    } else {
      bucket[itemKey].streak = nextStreak;
    }
    all[pid] = bucket;
    saveAllMistakes(all);
    updateWeakUi();
  }

  function isMistakeKey(itemKey) {
    return !!(itemKey && getProfileMistakes()[itemKey]);
  }

  function countProfileMistakes(unitId) {
    const bucket = getProfileMistakes();
    const keys = Object.keys(bucket);
    if (!unitId) return keys.length;
    return keys.filter((k) => k.startsWith(`${unitId}:`)).length;
  }

  /* ───────────────────────── 畫面切換 ───────────────────────── */

  function show(name) {
    views.forEach((v) => {
      const el = $(`view-${v}`);
      if (el) el.classList.toggle('hidden', v !== name);
    });
    const levelBar = $('level-switch');
    if (levelBar) {
      levelBar.classList.toggle('hidden', name === 'quiz' || name === 'match' || name === 'reorder' || name === 'list');
    }
    window.scrollTo(0, 0);
  }

  function setPill(text) {
    const el = $('status-pill');
    if (el) el.textContent = text;
  }

  /* ───────────────────────── 圖像渲染 ───────────────────────── */

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function visualKey(item) {
    if (item.flagId) return `f:${item.flagId}`;
    if (item.art) return `a:${item.art}`;
    if (item.e) return `e:${item.e}${item.cap ? `:${item.cap}` : ''}`;
    if (item.sw) return `s:${item.sw}`;
    if (item.css) return `s:${item.css}`;
    if (item.text != null) return `t:${item.text}`;
    return `x:${item.id || ''}`;
  }

  function visualHtml(item) {
    if (item.show === 'text') return `<span class="ip-word">${escapeHtml(item.text || '')}</span>`;
    if (item.flagId) {
      const fn = DATA.FLAG_SVG[item.flagId];
      return fn ? fn() : '';
    }
    if (item.art) {
      const fn = DATA.ART[item.art];
      return fn ? fn() : '';
    }
    if (item.sw || item.css) {
      return `<span class="ip-swatch" style="background:${escapeHtml(item.sw || item.css)}"></span>`;
    }
    if (item.e) {
      const cap = item.cap ? `<span class="ip-cap">${escapeHtml(item.cap)}</span>` : '';
      return `<span class="ip-emoji">${item.e}</span>${cap}`;
    }
    return `<span class="ip-word">${escapeHtml(item.text || '')}</span>`;
  }

  /* ───────────────────────── 工具 ───────────────────────── */

  function shuffle(list) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pickDistractors(answer, pool, count) {
    const answerKey = visualKey(answer);
    const seen = new Set([answerKey]);
    const out = [];
    const candidates = shuffle(pool.filter((p) => p !== answer && visualKey(p) !== answerKey));
    for (const c of candidates) {
      if (out.length >= count) break;
      const k = visualKey(c);
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(c);
    }
    return out;
  }

  function buildChoices(answer, pool, size) {
    const distractors = pickDistractors(answer, pool, size - 1);
    return shuffle([answer, ...distractors]);
  }

  function hasWeakItems(unitId) {
    if (countProfileMistakes(unitId) > 0) return true;
    if (unitId === 'flags') return DATA.FLAGS.some((f) => f.star);
    if (unitId === 'opposites') return DATA.OPPOSITES.some((o) => o.star);
    if (unitId === 'colors') return DATA.ZH_COLORS.some((c) => c.star);
    if (unitId === 'animals') return DATA.ANIMALS.some((a) => a.star);
    return false;
  }

  function filterWeak(list, unitId, keyFn) {
    if (!state.weakOnly) return list;
    const filtered = list.filter((it) => it.star || isMistakeKey(`${unitId}:${keyFn(it)}`));
    return filtered.length ? filtered : list;
  }

  function textChoiceQ({ itemKey, prompt, stimulus, subprompt, answer, choices, tip, teach, english, speak, answerSpeak }) {
    return {
      itemKey,
      kind: 'text-choice',
      english: !!english,
      speak: speak || prompt,
      answerSpeak: answerSpeak || '',
      prompt,
      stimulus: typeof stimulus === 'string' ? { text: stimulus, sentence: stimulus.length > 6, big: stimulus.length <= 6, english: !!english } : stimulus,
      subprompt: subprompt || '',
      answer: { text: answer, show: 'text' },
      pool: choices.map((c) => ({ text: c, show: 'text' })),
      tip,
      teach: teach || answer,
      teachWord: english ? answer : '',
    };
  }

  /* ───────────────────────── 出題引擎（9 大單元 × Lv.1–3） ───────────────────────── */

  function flagItems(level = state.level) {
    const byLv = DATA.FLAGS.filter((f) => f.level === level);
    const list = filterWeak(byLv.length ? byLv : DATA.FLAGS.filter((f) => f.level === 1), 'flags', (f) => f.id);
    const poolBase = level === 1 ? list : DATA.FLAGS.filter((f) => f.level <= level);
    const qs = [];
    list.forEach((f) => {
      qs.push({
        itemKey: `flags:${f.id}`,
        kind: 'flag-to-name',
        speak: '呢面係邊面旗？',
        answerSpeak: f.name,
        prompt: '呢面係邊面旗？',
        stimulus: { flagId: f.id },
        answer: { text: f.name, flagId: f.id, show: 'text' },
        pool: poolBase.map((x) => ({ text: x.name, flagId: x.id, show: 'text' })),
        tip: f.tip,
        teach: `${f.name}：${f.mnemonic}`,
      });
    });
    list.forEach((f) => {
      qs.push({
        itemKey: `flags:${f.id}`,
        kind: 'name-to-flag',
        speak: '睇吓呢個名，揀出啱嘅國旗或者區旗。',
        answerSpeak: f.name,
        prompt: `「${f.name}」嘅旗係邊面？`,
        stimulus: { text: f.name, big: true },
        answer: { flagId: f.id, text: f.name, show: 'flag' },
        pool: poolBase.map((x) => ({ flagId: x.id, text: x.name, show: 'flag' })),
        tip: f.tip,
        teach: `${f.name}：${f.mnemonic}`,
      });
    });
    if (level >= 2 && DATA.FLAG_LANDMARKS) {
      const lms = filterWeak(DATA.FLAG_LANDMARKS.filter((lm) => lm.level === level), 'flags', (x) => x.id);
      lms.forEach((lm) => {
        qs.push(textChoiceQ({
          itemKey: `flags:${lm.id}`,
          prompt: '世界地標配對',
          stimulus: lm.prompt,
          answer: lm.answer,
          choices: lm.pool,
          tip: lm.tip,
          teach: `${lm.answer}！${lm.tip}`,
          speak: lm.prompt,
        }));
      });
    }
    return level === 1 ? qs : shuffle(qs).slice(0, 12);
  }

  function placeQuestions(level = state.level) {
    if (level === 1) {
      const list = filterWeak(DATA.PLACES.filter((p) => p.level === 1), 'places', (p) => p.id);
      return list.map((p) => ({
        itemKey: `places:${p.id}`,
        kind: 'two-way',
        speak: '呢個地名係國家定係城市地區？',
        answerSpeak: p.name,
        prompt: `「${p.name}」係國家定係城市／地區？`,
        stimulus: { text: p.name, big: true },
        choices: [
          { text: '國家', value: true },
          { text: '城市／地區', value: false },
        ],
        answerValue: p.isCountry,
        tip: p.why,
        teach: p.why,
      }));
    }
    if (level === 2) {
      const p2 = filterWeak(DATA.PLACES.filter((p) => p.level === 2), 'places', (p) => p.id).map((p) => ({
        itemKey: `places:${p.id}`,
        kind: 'two-way',
        speak: '呢個地名係國家定係城市地區？',
        answerSpeak: p.name,
        prompt: `「${p.name}」係國家定係城市／地區？`,
        stimulus: { text: p.name, big: true },
        choices: [
          { text: '國家', value: true },
          { text: '城市／地區', value: false },
        ],
        answerValue: p.isCountry,
        tip: p.why,
        teach: p.why,
      }));
      const hk = filterWeak(DATA.HK_DISTRICTS, 'places', (d) => d.id).map((d) => textChoiceQ({
        itemKey: `places:${d.id}`,
        prompt: '香港地理：呢個地方屬於邊一區？',
        stimulus: d.name,
        answer: d.region,
        choices: ['香港島', '九龍', '新界', '離島'],
        tip: d.why,
        teach: d.why,
        speak: '呢個香港地方屬於邊一區？',
        answerSpeak: `${d.name}喺${d.region}`,
      }));
      return shuffle([...p2.slice(0, 6), ...hk.slice(0, 8)]).slice(0, 12);
    }
    const p3 = filterWeak(DATA.PLACES.filter((p) => p.level === 3), 'places', (p) => p.id).map((p) => ({
      itemKey: `places:${p.id}`,
      kind: 'two-way',
      speak: '呢個地名係國家定係城市地區？',
      answerSpeak: p.name,
      prompt: `「${p.name}」係國家定係城市／地區？`,
      stimulus: { text: p.name, big: true },
      choices: [
        { text: '國家', value: true },
        { text: '城市／地區', value: false },
      ],
      answerValue: p.isCountry,
      tip: p.why,
      teach: p.why,
    }));
    const allCountries = ['中國', '日本', '英國', '法國', '韓國', '泰國', '意大利', '德國'];
    const caps = filterWeak(DATA.CAPITAL_QUIZ, 'places', (c) => c.id).map((c) => textChoiceQ({
      itemKey: `places:${c.id}`,
      prompt: '世界首都配對：呢個城市係邊個國家嘅首都？',
      stimulus: c.city,
      answer: c.country,
      choices: [c.country, ...shuffle(allCountries.filter((x) => x !== c.country)).slice(0, 3)],
      tip: c.why,
      teach: c.why,
      speak: '呢個首都屬於邊個國家？',
      answerSpeak: c.why,
    }));
    return shuffle([...p3, ...caps]).slice(0, 12);
  }

  function oppositeQuizQuestions(subId, level = state.level) {
    if (subId === 'cloze') {
      const items = DATA.OPPOSITE_CLOZE.filter((c) => (level >= 3 ? c.level <= 3 : c.level === 2));
      return shuffle(filterWeak(items, 'opposites', (x) => x.id)).map((c) => textChoiceQ({
        itemKey: `opposites:${c.id}`,
        prompt: '揀出最啱填入空格嘅詞語',
        stimulus: c.sentence,
        answer: c.answer,
        choices: c.choices,
        tip: c.tip,
        teach: `${c.answer}！${c.tip}`,
        speak: c.sentence.replace('＿＿', '甚麼'),
      }));
    }
    if (level === 3 || subId === 'syn-quiz') {
      const list = filterWeak(DATA.SYNONYMS, 'opposites', (o) => o.id);
      const allWords = DATA.SYNONYMS.flatMap((o) => [{ text: o.a }, { text: o.b }]);
      const qs = [];
      list.forEach((o) => {
        qs.push({
          itemKey: `opposites:${o.id}`,
          kind: 'text-choice',
          speak: '睇吓呢個詞語嘅近義詞係邊個？',
          answerSpeak: `${o.a}，近義詞係${o.b}`,
          prompt: `「${o.a}」嘅近義詞（意思相近）係咩？`,
          stimulus: { text: o.a, big: true },
          answer: { text: o.b },
          pool: allWords.filter((x) => x.text !== o.a),
          tip: o.tip,
          teach: `${o.a} ≈ ${o.b}`,
        });
      });
      return shuffle(qs);
    }
    const targetLv = level === 2 ? 2 : 1;
    const base = DATA.OPPOSITES.filter((o) => o.level === targetLv);
    const list = filterWeak(base, 'opposites', (o) => o.id);
    const allWords = [];
    base.forEach((o) => {
      allWords.push({ text: o.a, pair: o.id });
      allWords.push({ text: o.b, pair: o.id });
    });
    const qs = [];
    list.forEach((o) => {
      qs.push({
        itemKey: `opposites:${o.id}`,
        kind: 'text-choice',
        speak: '睇吓呢個字嘅相反詞係咩？',
        answerSpeak: `${o.a}相反詞係${o.b}`,
        prompt: `「${o.a}」嘅相反詞係咩？`,
        stimulus: { text: o.a, big: true },
        answer: { text: o.b },
        pool: allWords.filter((x) => x.text !== o.a).map((x) => ({ text: x.text })),
        tip: o.tip,
        teach: `${o.a} ↔ ${o.b}`,
      });
      qs.push({
        itemKey: `opposites:${o.id}`,
        kind: 'text-choice',
        speak: '睇吓呢個字嘅相反詞係咩？',
        answerSpeak: `${o.b}相反詞係${o.a}`,
        prompt: `「${o.b}」嘅相反詞係咩？`,
        stimulus: { text: o.b, big: true },
        answer: { text: o.a },
        pool: allWords.filter((x) => x.text !== o.b).map((x) => ({ text: x.text })),
        tip: o.tip,
        teach: `${o.a} ↔ ${o.b}`,
      });
    });
    return targetLv === 1 ? qs : shuffle(qs).slice(0, 12);
  }

  function colorQuestions(level = state.level) {
    if (level === 1) {
      const base = DATA.ZH_COLORS.filter((c) => c.level === 1);
      const list = filterWeak(base, 'colors', (c) => c.id);
      return list.map((c) => ({
        itemKey: `colors:${c.id}`,
        kind: 'visual-choice',
        speak: '呢隻係咩色？',
        answerSpeak: c.zh,
        prompt: '呢隻係咩色？',
        stimulus: { css: c.css },
        answer: { text: c.zh },
        pool: base.map((x) => ({ text: x.zh })),
        tip: c.tip,
        teach: c.tip,
      }));
    }
    if (level === 2) {
      const colorQs = filterWeak(DATA.ZH_COLORS, 'colors', (c) => c.id).slice(0, 6).map((c) => ({
        itemKey: `colors:${c.id}`,
        kind: 'visual-choice',
        speak: '呢隻係咩色？',
        answerSpeak: c.zh,
        prompt: '呢隻係咩色？',
        stimulus: { css: c.css },
        answer: { text: c.zh },
        pool: DATA.ZH_COLORS.map((x) => ({ text: x.zh })),
        tip: c.tip,
        teach: c.tip,
      }));
      const phraseQs = filterWeak(DATA.COLOR_PHRASES.filter((p) => p.level === 2), 'colors', (p) => p.id).map((p) => textChoiceQ({
        itemKey: `colors:${p.id}`,
        prompt: '小一顏色描寫詞',
        stimulus: p.prompt.replace('哪個顏色描寫詞最適合形容', ''),
        answer: p.answer,
        choices: p.choices,
        tip: p.tip,
        teach: `${p.answer}！${p.tip}`,
        speak: p.prompt.replace('＿＿', '甚麼'),
      }));
      return shuffle([...colorQs, ...phraseQs]);
    }
    const p3 = filterWeak(DATA.COLOR_PHRASES, 'colors', (p) => p.id).map((p) => textChoiceQ({
      itemKey: `colors:${p.id}`,
      prompt: '小二色彩比喻配搭',
      stimulus: p.prompt.replace('哪個顏色描寫詞最適合形容', ''),
      answer: p.answer,
      choices: p.choices,
      tip: p.tip,
      teach: `${p.answer}！${p.tip}`,
      speak: p.prompt.replace('＿＿', '甚麼'),
    }));
    return shuffle(p3);
  }

  function animalQuestions(level = state.level) {
    if (level === 1) {
      const base = DATA.ANIMALS.filter((a) => a.level === 1);
      const list = filterWeak(base, 'animals', (a) => a.id);
      const visualPool = base.map((a) => ({ e: a.emoji, art: a.art, id: a.id }));
      return list.map((a) => ({
        itemKey: `animals:${a.id}`,
        kind: 'visual-choice',
        speak: '睇吓呢個字，揀出啱嘅動物或者昆蟲。',
        answerSpeak: a.zh,
        prompt: `「${a.zh}」係邊一個？`,
        stimulus: { text: a.zh, big: true },
        answer: { e: a.emoji, art: a.art, id: a.id },
        pool: visualPool,
        tip: a.tip,
        teach: `${a.zh}！${a.tip}`,
      }));
    }
    if (level === 2) {
      const newAnimals = filterWeak(DATA.ANIMALS.filter((a) => a.level === 2), 'animals', (a) => a.id);
      const visualPool = DATA.ANIMALS.map((a) => ({ e: a.emoji, art: a.art, id: a.id }));
      const recQs = newAnimals.map((a) => ({
        itemKey: `animals:${a.id}`,
        kind: 'visual-choice',
        speak: '睇吓呢個字，揀出啱嘅動物。',
        answerSpeak: a.zh,
        prompt: `「${a.zh}」係邊一個？`,
        stimulus: { text: a.zh, big: true },
        answer: { e: a.emoji, art: a.art, id: a.id },
        pool: visualPool,
        tip: a.tip,
        teach: `${a.zh}！${a.tip}`,
      }));
      const radQs = filterWeak(DATA.ANIMAL_RADICALS, 'animals', (r) => r.id).map((r) => textChoiceQ({
        itemKey: `animals:${r.id}`,
        prompt: '部首小偵探',
        stimulus: r.prompt,
        answer: r.answer,
        choices: r.choices,
        tip: r.tip,
        teach: `${r.answer}！${r.tip}`,
        speak: r.prompt,
      }));
      return shuffle([...recQs, ...radQs]).slice(0, 12);
    }
    const lv3Animals = filterWeak(DATA.ANIMALS.filter((a) => a.level === 3), 'animals', (a) => a.id);
    const visualPool = DATA.ANIMALS.map((a) => ({ e: a.emoji, art: a.art, id: a.id }));
    const rec3 = lv3Animals.map((a) => ({
      itemKey: `animals:${a.id}`,
      kind: 'visual-choice',
      speak: '睇吓呢個字，揀出啱嘅動物。',
      answerSpeak: a.zh,
      prompt: `「${a.zh}」係邊一個？`,
      stimulus: { text: a.zh, big: true },
      answer: { e: a.emoji, art: a.art, id: a.id },
      pool: visualPool,
      tip: a.tip,
      teach: `${a.zh}！${a.tip}`,
    }));
    const clsQs = filterWeak(DATA.ANIMAL_CLASSES, 'animals', (c) => c.id).map((c) => textChoiceQ({
      itemKey: `animals:${c.id}`,
      prompt: '自然科學小博士',
      stimulus: c.prompt,
      answer: c.answer,
      choices: c.choices,
      tip: c.tip,
      teach: `${c.answer}！${c.tip}`,
      speak: c.prompt,
    }));
    return shuffle([...rec3, ...clsQs]);
  }

  function englishQuestions(themeId, level = state.level) {
    if (themeId === 'sentences' || (themeId === 'all' && level === 2)) {
      const list = filterWeak(DATA.EN_SENTENCES, 'english', (s) => s.id);
      return shuffle(list).slice(0, 10).map((s) => textChoiceQ({
        itemKey: `english:${s.id}`,
        prompt: 'Fill in the blank（睇句填詞）',
        stimulus: s.sentence,
        answer: s.answer,
        choices: s.choices,
        tip: s.zh,
        teach: `${s.answer} — ${s.zh}`,
        english: true,
        speak: s.sentence.replace('____', 'blank'),
      }));
    }
    if (themeId === 'riddles' || (themeId === 'all' && level === 3)) {
      const list = filterWeak(DATA.EN_RIDDLES, 'english', (r) => r.id);
      return shuffle(list).slice(0, 10).map((r) => textChoiceQ({
        itemKey: `english:${r.id}`,
        prompt: 'English Riddle（英文猜謎）',
        stimulus: r.riddle,
        answer: r.answer,
        choices: r.choices,
        tip: r.zh,
        teach: `${r.answer} — ${r.zh}`,
        english: true,
        speak: r.riddle,
      }));
    }
    const allWords = [];
    DATA.EN_THEMES.forEach((t) => t.words.forEach((wd) => allWords.push(wd)));
    let source;
    let pool = allWords;
    if (themeId === 'all') {
      source = allWords.filter((wd) => wd.quiz !== false);
    } else {
      const theme = DATA.EN_THEMES.find((t) => t.id === themeId) || DATA.EN_THEMES[0];
      source = theme.words.filter((wd) => wd.quiz !== false);
      const themeGroups = new Set(theme.words.map((wd) => visualKey(wd)));
      if (themeGroups.size >= 4) pool = theme.words;
    }
    source = filterWeak(source, 'english', (wd) => wd.en);
    const picked = shuffle(source).slice(0, Math.min(10, source.length));
    return picked.map((wd) => ({
      itemKey: `english:${wd.en}`,
      kind: 'english',
      speak: '揀啱嘅圖。',
      prompt: '呢個字係邊幅圖？',
      stimulus: { text: wd.en, big: true, english: true },
      answer: { e: wd.e, art: wd.art, sw: wd.sw, id: wd.en },
      pool,
      tip: `「${wd.en}」即係「${wd.zh}」。`,
      teach: wd.zh,
      teachWord: wd.en,
    }));
  }

  function logicQuestions(level = state.level) {
    const items = filterWeak(DATA.LOGIC.filter((x) => x.level === level), 'logic', (x) => x.id);
    return shuffle(items).map((item) => {
      if (item.kind === 'odd-visual') {
        const answerItem = item.items.find((x) => x.id === item.answerId);
        return {
          itemKey: `logic:${item.id}`,
          kind: 'visual-choice',
          speak: item.prompt,
          answerSpeak: item.tip,
          prompt: item.prompt,
          stimulus: { text: '🔍 找不同類', sentence: true },
          answer: { e: answerItem.e, cap: answerItem.text, id: answerItem.id },
          pool: item.items.map((x) => ({ e: x.e, cap: x.text, id: x.id })),
          tip: item.tip,
          teach: item.tip,
        };
      }
      return textChoiceQ({
        itemKey: `logic:${item.id}`,
        prompt: item.prompt,
        stimulus: item.stimulus,
        answer: item.answer,
        choices: item.choices,
        tip: item.tip,
        teach: item.tip,
        speak: item.prompt,
      });
    });
  }

  function zhGrammarQuestions(level = state.level) {
    const items = filterWeak(DATA.ZH_GRAMMAR.filter((x) => x.level === level), 'zh-grammar', (x) => x.id);
    return shuffle(items).map((item) => {
      if (item.kind === 'reorder') {
        return {
          itemKey: `zh-grammar:${item.id}`,
          kind: 'reorder',
          prompt: item.prompt,
          parts: item.parts,
          tip: item.tip,
          teach: item.parts.join(''),
        };
      }
      return textChoiceQ({
        itemKey: `zh-grammar:${item.id}`,
        prompt: item.prompt,
        stimulus: item.stimulus,
        answer: item.answer,
        choices: item.choices,
        tip: item.tip,
        teach: `${item.stimulus.replace('＿＿', item.answer)}（${item.tip}）`,
        speak: item.level === 1 ? '睇吓用邊個量詞最啱？' : item.stimulus.replace('＿＿', '甚麼'),
        answerSpeak: item.stimulus.replace('＿＿', item.answer),
      });
    });
  }

  function enGrammarQuestions(level = state.level) {
    const items = filterWeak(DATA.EN_GRAMMAR.filter((x) => x.level === level), 'en-grammar', (x) => x.id);
    return shuffle(items).map((item) => {
      if (item.kind === 'prep') {
        return textChoiceQ({
          itemKey: `en-grammar:${item.id}`,
          prompt: item.prompt,
          stimulus: { art: item.art },
          subprompt: item.sentence,
          answer: item.answer,
          choices: item.choices,
          tip: item.tip,
          teach: `${item.sentence.replace('____', item.answer)} (${item.tip})`,
          english: true,
          speak: item.prompt,
        });
      }
      return textChoiceQ({
        itemKey: `en-grammar:${item.id}`,
        prompt: item.prompt,
        stimulus: item.sentence,
        answer: item.answer,
        choices: item.choices,
        tip: item.tip,
        teach: `${item.answer} — ${item.tip}`,
        english: true,
        speak: item.sentence.replace('____', 'blank'),
      });
    });
  }

  function buildQuestions(unitId, subId, levelOverride) {
    const lv = levelOverride || state.level;
    if (unitId === 'flags') return flagItems(lv);
    if (unitId === 'places') return placeQuestions(lv);
    if (unitId === 'opposites') return oppositeQuizQuestions(subId, lv);
    if (unitId === 'colors') return colorQuestions(lv);
    if (unitId === 'animals') return animalQuestions(lv);
    if (unitId === 'english') return englishQuestions(subId || 'all', lv);
    if (unitId === 'logic') return logicQuestions(lv);
    if (unitId === 'zh-grammar') return zhGrammarQuestions(lv);
    if (unitId === 'en-grammar') return enGrammarQuestions(lv);
    return [];
  }

  /* ───────────────────────── 關卡牆與難度動態副標 ───────────────────────── */

  function unitDetailForLevel(u) {
    const lv = state.level;
    const map = {
      flags: {
        1: 'Lv.1：6 面經典國旗／區旗配對',
        2: 'Lv.2：新 6 國國旗＋世界地標配對',
        3: 'Lv.3：進階 6 國國旗＋世界文化挑戰',
      },
      places: {
        1: 'Lv.1：14 個地名分清國家定地區',
        2: 'Lv.2：世界城市＋香港四區（港九新界離島）',
        3: 'Lv.3：進階地名＋世界首都配對',
      },
      opposites: {
        1: 'Lv.1：12 對單字相反詞（連線／抽考）',
        2: 'Lv.2：10 對雙字反義詞＋小一句子填詞',
        3: 'Lv.3：8 對近義詞配對＋小二句子選詞',
      },
      colors: {
        1: 'Lv.1：9 種基本顏色認字',
        2: 'Lv.2：14 色認字＋雪白／碧綠描寫詞',
        3: 'Lv.3：小二色彩比喻配搭（蔚藍／銀白）',
      },
      animals: {
        1: 'Lv.1：24 種動物與昆蟲眼力認字',
        2: 'Lv.2：新動物認字＋虫／犭／鳥部首偵探',
        3: 'Lv.3：海洋與自然動物科學分類挑戰',
      },
      english: {
        1: 'Lv.1：18 個主題 180+ 詞睇字認圖',
        2: 'Lv.2：P1 英文句子填詞（亦可揀主題認圖）',
        3: 'Lv.3：P2 English Riddles 英文猜謎挑戰',
      },
      logic: {
        1: 'Lv.1：視覺找不同類（Odd-One-Out）',
        2: 'Lv.2：P1 功能分類・時間順序・生活推理',
        3: 'Lv.3：P2 圖形規律・數字序列・邏輯推理',
      },
      'zh-grammar': {
        1: 'Lv.1：12 題常用量詞（匹／條／輛／盞）',
        2: 'Lv.2：P1 關聯詞（因為所以）與書面動詞',
        3: 'Lv.3：P2 點擊式重組句子（砌通順完整句）',
      },
      'en-grammar': {
        1: 'Lv.1：方位介詞（in/on/under）＋ a / an',
        2: 'Lv.2：面試 Wh- 問答・is/are・單複數',
        3: 'Lv.3：P2 時態（went/ate/swimming）與短篇理解',
      },
    };
    return (map[u.id] && map[u.id][lv]) || u.detail;
  }

  function renderUnits() {
    const grid = $('unit-grid');
    if (!grid) return;
    grid.innerHTML = '';
    DATA.UNITS.forEach((u) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'unit-card';
      btn.dataset.unit = u.id;
      const mistakeCount = countProfileMistakes(u.id);
      const badge = mistakeCount > 0
        ? `<span class="unit-weak" title="有 ${mistakeCount} 題錯題待重溫">⭐${mistakeCount}</span>`
        : hasWeakItems(u.id)
          ? '<span class="unit-weak" title="有老師重點">⭐</span>'
          : '';
      btn.innerHTML =
        `<span class="unit-icon" aria-hidden="true">${u.icon}</span>` +
        `<span class="unit-copy"><span class="unit-group">${escapeHtml(u.group)}</span>` +
        `<strong>${escapeHtml(u.title)}</strong><small>${escapeHtml(unitDetailForLevel(u))}</small></span>` +
        badge;
      btn.addEventListener('click', () => openUnit(u));
      grid.appendChild(btn);
    });
  }

  function updateWeakUi() {
    const btn = $('weak-toggle');
    if (!btn) return;
    btn.classList.toggle('is-on', state.weakOnly);
    btn.setAttribute('aria-pressed', String(state.weakOnly));
    const label = $('weak-toggle-label');
    const totalMistakes = countProfileMistakes();
    if (label) {
      label.textContent = totalMistakes > 0 ? `只溫重點＋錯題 (${totalMistakes})` : '只溫老師重點＋錯題';
    }
  }

  function updateLevelUi() {
    [1, 2, 3].forEach((lv) => {
      const btn = $(`level-${lv}`);
      if (!btn) return;
      const on = state.level === lv;
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    renderUnits();
  }

  function updateModeUi() {
    const kid = $('mode-kid');
    const parent = $('mode-parent');
    if (!kid || !parent) return;
    kid.classList.toggle('is-on', state.mode === 'kid');
    kid.setAttribute('aria-pressed', String(state.mode === 'kid'));
    parent.classList.toggle('is-on', state.mode === 'parent');
    parent.setAttribute('aria-pressed', String(state.mode === 'parent'));
    document.body.classList.toggle('is-parent-mode', state.mode === 'parent');
  }

  function openUnit(unit) {
    state.unit = unit;
    state.subId = null;
    if (unit.id === 'opposites') {
      renderOppositeSub();
      show('sub');
      setPill('揀考法');
      return;
    }
    if (unit.id === 'english') {
      renderEnglishSub();
      show('sub');
      setPill('揀考法／主題');
      return;
    }
    startRound(null);
  }

  function renderOppositeSub() {
    const isSyn = state.level === 3;
    $('sub-heading').textContent = isSyn ? '近義詞與句子（Lv.3）：揀考法' : `相反詞（Lv.${state.level}）：揀考法`;
    $('sub-lead').textContent = isSyn
      ? '小二近義詞連線配對、抽考同埋語境選詞！'
      : '連線配對還原工作紙兩欄玩法；單詞抽考同句子選詞更貼近面試同小一測驗。';
    const grid = $('sub-grid');
    grid.innerHTML = '';
    const opts = isSyn
      ? [
          { id: 'match', icon: '🔗', title: '近義詞連線配對', detail: '配對意思相近嘅兩個詞語（如高興≈快樂）' },
          { id: 'syn-quiz', icon: '🎯', title: '近義詞抽考', detail: '睇一個詞，揀出佢嘅近義詞' },
          { id: 'cloze', icon: '📝', title: '句子語境選詞', detail: '睇完整句，揀最通順嘅詞語' },
        ]
      : state.level === 2
        ? [
            { id: 'match', icon: '🔗', title: '雙字反義詞配對', detail: '安全↔危險・整齊↔凌亂等兩欄連線' },
            { id: 'quiz', icon: '🎯', title: '雙字相反詞抽考', detail: '睇一個雙字詞，揀佢嘅相反詞' },
            { id: 'cloze', icon: '📝', title: '句子語境選詞', detail: '喺小一書面語句子入面揀最啱詞語' },
          ]
        : [
            { id: 'match', icon: '🔗', title: '連線配對', detail: '先撳左邊，再撳右邊相反嘅字' },
            { id: 'quiz', icon: '🎯', title: '單詞抽考', detail: '睇一個字，揀佢嘅相反詞' },
          ];
    opts.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'unit-card';
      btn.innerHTML =
        `<span class="unit-icon" aria-hidden="true">${opt.icon}</span>` +
        `<span class="unit-copy"><strong>${opt.title}</strong><small>${opt.detail}</small></span>`;
      btn.addEventListener('click', () => {
        if (opt.id === 'match') startMatch();
        else startRound(opt.id);
      });
      grid.appendChild(btn);
    });
  }

  function renderEnglishSub() {
    $('sub-heading').textContent = `英文詞彙・句子與猜謎（${LEVEL_NAMES[state.level]}）`;
    $('sub-lead').textContent = '睇字認圖唔會自動讀出答案（答啱先播標準英文發音）；Lv.2 句子填詞同 Lv.3 猜謎隨時可以直接揀嚟玩！';
    const grid = $('sub-grid');
    grid.innerHTML = '';

    const specialCards = [
      { id: 'all', icon: '🌟', title: state.level === 1 ? '全部混合・睇字認圖' : state.level === 2 ? 'P1 睇句填英文詞（推薦）' : 'P2 英文猜謎 Riddles（推薦）', detail: state.level === 1 ? '18 個主題隨機抽 10 題' : state.level === 2 ? '10 題小一語境填詞' : '10 題小二英文閱讀猜謎' },
    ];
    if (state.level !== 2) specialCards.push({ id: 'sentences', icon: '📝', title: 'P1 睇句填英文詞', detail: '10 題小一英文句子選詞' });
    if (state.level !== 3) specialCards.push({ id: 'riddles', icon: '🧩', title: 'P2 English Riddles', detail: '10 題英文猜謎閱讀理解' });

    specialCards.forEach((sc) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'unit-card theme-card';
      btn.innerHTML = `<span class="unit-icon" aria-hidden="true">${sc.icon}</span><span class="unit-copy"><strong>${sc.title}</strong><small>${sc.detail}</small></span>`;
      btn.addEventListener('click', () => startRound(sc.id));
      grid.appendChild(btn);
    });

    DATA.EN_THEMES.forEach((t) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'unit-card theme-card';
      const quizCount = t.words.filter((wd) => wd.quiz !== false).length;
      btn.innerHTML =
        `<span class="unit-icon" aria-hidden="true">${visualHtml(t.words[0])}</span>` +
        `<span class="unit-copy"><strong>${escapeHtml(t.zh)}</strong><small>${escapeHtml(t.id)}・${quizCount} 個詞</small></span>`;
      btn.addEventListener('click', () => startRound(t.id));
      grid.appendChild(btn);
    });
  }

  /* ───────────────────────── 答題流程 ───────────────────────── */

  function startRound(subId) {
    state.subId = subId;
    state.match = null;
    state.reorder = null;
    state.questions = buildQuestions(state.unit.id, subId);
    state.index = 0;
    state.starsThisRound = 0;
    if (!state.questions.length) {
      renderUnits();
      show('home');
      return;
    }
    if (state.questions[0].kind === 'reorder') {
      show('reorder');
      setPill(`${state.unit.title}・Lv.${state.level}`);
      renderReorderQuestion();
      return;
    }
    if (state.weakOnly && !hasWeakItems(state.unit.id)) {
      $('quiz-feedback').textContent = '呢一關暫時冇重點或錯題，已經出返全部題目。';
    }
    show('quiz');
    setPill(state.unit.title);
    renderQuestion();
  }

  function renderQuestion() {
    const q = state.questions[state.index];
    state.answered = false;
    state.hadWrongOnCurrent = false;
    $('quiz-progress').textContent = `${state.index + 1} / ${state.questions.length}`;
    const lvTag = $('quiz-level-tag');
    if (lvTag) {
      lvTag.textContent = `Lv.${state.level}`;
      lvTag.className = `quiz-level-tag is-lv${state.level}`;
    }
    $('quiz-q').textContent = q.prompt;
    const stim = $('quiz-stimulus');
    stim.innerHTML = visualHtml(q.stimulus);
    stim.className = `quiz-stimulus${q.stimulus.big ? ' is-big' : ''}${q.stimulus.sentence ? ' is-sentence' : ''}${q.stimulus.english ? ' is-english' : ''}`;

    const sub = $('quiz-subprompt');
    if (sub) {
      if (q.subprompt) {
        sub.textContent = q.subprompt;
        sub.classList.remove('hidden');
      } else {
        sub.textContent = '';
        sub.classList.add('hidden');
      }
    }

    $('quiz-feedback').textContent = '';
    $('btn-next').parentElement.classList.add('hidden');

    const tipBox = $('parent-tip');
    const tipText = $('parent-tip-text');
    if (state.mode === 'parent' && q.tip) {
      tipText.textContent = q.tip;
      tipBox.classList.remove('hidden');
    } else {
      tipBox.classList.add('hidden');
    }

    const choicesEl = $('quiz-choices');
    choicesEl.innerHTML = '';
    choicesEl.className = `choices choices-${q.kind}`;
    if (q.kind === 'two-way') {
      q.choices.forEach((c) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice choice-text choice-big';
        btn.innerHTML = `<span class="ip-word">${escapeHtml(c.text)}</span>`;
        btn.addEventListener('click', () => judgeTwoWay(btn, c.value, q));
        choicesEl.appendChild(btn);
      });
    } else {
      const pool = q.pool || [];
      const size = Math.min(4, Math.max(2, pool.length));
      const options = buildChoices(q.answer, pool, size);
      options.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice choice-visual';
        btn.innerHTML = visualHtml(opt);
        btn.setAttribute('aria-label', opt.text || opt.cap || opt.id || '');
        btn.addEventListener('click', () => judgeChoice(btn, opt, q));
        choicesEl.appendChild(btn);
      });
    }

    if (state.mode === 'kid') autoSpeak(q);
  }

  function autoSpeak(q) {
    if (!Speech || !q.speak) return;
    if (q.kind === 'english') {
      Speech.speakTerm('揀啱嘅圖。', { rate: 0.92 });
      return;
    }
    if (q.english) {
      Speech.speakEnglishTerm(q.speak, { rate: 0.88 });
      return;
    }
    Speech.speakTerm(q.speak, { rate: 0.9 });
  }

  function judgeTwoWay(btn, value, q) {
    if (state.answered) return;
    if (value === q.answerValue) markCorrect([btn], q);
    else markWrong(btn, q);
  }

  function judgeChoice(btn, opt, q) {
    if (state.answered) return;
    const isRight = visualKey(opt) === visualKey(q.answer);
    if (isRight) markCorrect([btn], q);
    else markWrong(btn, q);
  }

  function markWrong(btn, q) {
    state.hadWrongOnCurrent = true;
    if (q && q.itemKey) recordMistake(q.itemKey);
    btn.disabled = true;
    btn.classList.add('is-wrong');
    $('quiz-feedback').textContent = '唔緊要，再試一次！';
    if (Speech) {
      if (state.mode === 'kid') Speech.playTryAgainCue();
      Speech.speakRetryFeedback({ muted: state.mode === 'parent' });
    }
  }

  function markCorrect(buttons, q) {
    state.answered = true;
    if (!state.hadWrongOnCurrent && q && q.itemKey) recordFirstTryCorrect(q.itemKey);
    buttons.forEach((b) => b.classList.add('is-right'));
    document.querySelectorAll('#quiz-choices .choice').forEach((b) => {
      b.disabled = true;
    });
    state.starsThisRound += 1;
    if (S && typeof S.tryEarnStar === 'function') S.tryEarnStar();

    const fb = $('quiz-feedback');
    if (q.kind === 'english' || q.english) {
      fb.textContent = `答啱喇！${q.teachWord ? `${q.teachWord} = ` : ''}${q.teach}`;
      if (Speech) {
        Speech.playCorrectCue();
        if (q.teachWord) Speech.speakEnglishTerm(q.teachWord, { rate: 0.85 });
      }
    } else {
      fb.textContent = `答啱喇！${q.teach || ''}`.trim();
      if (Speech) {
        Speech.playCorrectCue();
        if (state.mode === 'kid') {
          if (q.answerSpeak) Speech.speakTerm(q.answerSpeak, { rate: 0.92 });
          else Speech.speakCorrectFeedback();
        }
      }
    }
    $('btn-next').parentElement.classList.remove('hidden');
    $('btn-next').textContent = state.index + 1 >= state.questions.length ? '完成' : '下一題';
  }

  function nextQuestion() {
    if (state.index + 1 >= state.questions.length) {
      finishRound();
      return;
    }
    state.index += 1;
    renderQuestion();
  }

  function finishRound() {
    const modeKey = state.unit.modeKey;
    let gained = false;
    let already = false;
    if (S && typeof S.earnCoinForMode === 'function') {
      const res = S.earnCoinForMode(modeKey, `面試練習室・${state.unit.title}`);
      gained = !!res.gained;
      already = !!res.already;
    }
    $('finish-heading').textContent = `${state.unit.title}（Lv.${state.level}）：${state.starsThisRound} / ${state.questions.length} 題全對！`;
    $('finish-msg').textContent = gained
      ? '攞到一個 AEON 幣！'
      : already
        ? '今日已經攞咗呢一關嘅幣，聽日再嚟可以再攞。'
        : '今輪玩完喇！';
    if (Speech) {
      Speech.playStarCue();
      if (state.mode === 'kid') Speech.speakTerm('好叻呀，全部答啱！', { rate: 0.95 });
    }
    show('finish');
    setPill('過關');
  }

  /* ───────────────────────── 點擊式重組句子（無拖曳） ───────────────────────── */

  function renderReorderQuestion() {
    const q = state.questions[state.index];
    state.answered = false;
    state.hadWrongOnCurrent = false;
    const bank = shuffle(q.parts.map((text, idx) => ({ id: idx, text })));
    state.reorder = { q, bank, placed: [] };
    $('reorder-progress').textContent = `${state.index + 1} / ${state.questions.length}`;
    $('reorder-q').textContent = q.prompt;
    $('reorder-feedback').textContent = '';
    $('reorder-next-wrap').classList.add('hidden');
    const tipBox = $('reorder-tip');
    if (state.mode === 'parent' && q.tip) {
      $('reorder-tip-text').textContent = q.tip;
      tipBox.classList.remove('hidden');
    } else {
      tipBox.classList.add('hidden');
    }
    paintReorderBoard();
    if (state.mode === 'kid' && Speech) Speech.speakTerm('按次序點擊詞磚，砌出完整句子。', { rate: 0.92 });
  }

  function paintReorderBoard() {
    const r = state.reorder;
    const tray = $('reorder-tray');
    const bankEl = $('reorder-bank');
    tray.innerHTML = '';
    bankEl.innerHTML = '';

    if (!r.placed.length) {
      const ph = document.createElement('span');
      ph.className = 'reorder-placeholder';
      ph.textContent = '喺下面撳詞磚，句子會依序排喺呢度……';
      tray.appendChild(ph);
    } else {
      r.placed.forEach((chip, pos) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `reorder-chip is-placed${state.answered ? ' is-right' : ''}`;
        btn.textContent = chip.text;
        btn.disabled = state.answered;
        btn.addEventListener('click', () => {
          if (state.answered) return;
          r.placed.splice(pos, 1);
          paintReorderBoard();
        });
        tray.appendChild(btn);
      });
    }

    const usedIds = new Set(r.placed.map((c) => c.id));
    r.bank.forEach((chip) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const used = usedIds.has(chip.id);
      btn.className = `reorder-chip${used ? ' is-used' : ''}`;
      btn.textContent = chip.text;
      btn.disabled = used || state.answered;
      btn.addEventListener('click', () => {
        if (state.answered || used) return;
        r.placed.push(chip);
        paintReorderBoard();
      });
      bankEl.appendChild(btn);
    });
  }

  function checkReorderAnswer() {
    const r = state.reorder;
    if (!r || state.answered) return;
    if (r.placed.length < r.q.parts.length) {
      $('reorder-feedback').textContent = '仲未排完所有詞磚呀，揀埋其餘嗰啲啦！';
      return;
    }
    const built = r.placed.map((c) => c.text).join('');
    const target = r.q.parts.join('');
    if (built === target) {
      state.answered = true;
      if (!state.hadWrongOnCurrent && r.q.itemKey) recordFirstTryCorrect(r.q.itemKey);
      state.starsThisRound += 1;
      if (S && typeof S.tryEarnStar === 'function') S.tryEarnStar();
      paintReorderBoard();
      $('reorder-feedback').textContent = `好叻呀！完整句子：${target}`;
      if (Speech) {
        Speech.playCorrectCue();
        if (state.mode === 'kid') Speech.speakTerm(target, { rate: 0.9 });
      }
      $('reorder-next-wrap').classList.remove('hidden');
      $('btn-reorder-next').textContent = state.index + 1 >= state.questions.length ? '完成' : '下一題';
    } else {
      state.hadWrongOnCurrent = true;
      if (r.q.itemKey) recordMistake(r.q.itemKey);
      $('reorder-feedback').textContent = '次序仲差少少，試吓先諗邊個詞放最前！';
      if (Speech) {
        if (state.mode === 'kid') Speech.playTryAgainCue();
        Speech.speakRetryFeedback({ muted: state.mode === 'parent' });
      }
    }
  }

  /* ───────────────────────── 詞語連線配對 ───────────────────────── */

  function startMatch() {
    const isSyn = state.level === 3;
    const raw = isSyn
      ? DATA.SYNONYMS
      : DATA.OPPOSITES.filter((o) => o.level === (state.level === 2 ? 2 : 1));
    const list = filterWeak(raw, 'opposites', (o) => o.id);
    const board = shuffle(list).slice(0, Math.min(6, list.length));
    state.match = {
      isSyn,
      pairs: board,
      left: shuffle(board.map((p) => ({ text: p.a, pair: p.id }))),
      right: shuffle(board.map((p) => ({ text: p.b, pair: p.id }))),
      pickedLeft: null,
      pickedRight: null,
      solved: 0,
      solvedPairs: new Set(),
    };
    const lead = $('match-lead');
    if (lead) lead.textContent = isSyn ? '先撳左邊一個詞，再撳右邊意思相近嘅近義詞。' : '先撳左邊一個字，再撳右邊相反嘅字。';
    $('match-feedback').textContent = '';
    $('match-tip').classList.add('hidden');
    renderMatch();
    show('match');
    setPill(isSyn ? '近義詞配對' : '相反詞配對');
    if (state.mode === 'kid' && Speech) Speech.speakTerm(lead ? lead.textContent : '先撳左邊，再撳右邊配對。', { rate: 0.92 });
  }

  function renderMatch() {
    const m = state.match;
    const leftEl = $('match-left');
    const rightEl = $('match-right');
    leftEl.innerHTML = '';
    rightEl.innerHTML = '';
    m.left.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'match-item';
      btn.textContent = item.text;
      btn.dataset.pair = item.pair;
      btn.dataset.side = 'left';
      btn.disabled = m.solvedPairs.has(item.pair);
      if (btn.disabled) btn.classList.add('is-done');
      btn.addEventListener('click', () => pickMatch(btn, item, 'left'));
      leftEl.appendChild(btn);
    });
    m.right.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'match-item';
      btn.textContent = item.text;
      btn.dataset.pair = item.pair;
      btn.dataset.side = 'right';
      btn.disabled = m.solvedPairs.has(item.pair);
      if (btn.disabled) btn.classList.add('is-done');
      btn.addEventListener('click', () => pickMatch(btn, item, 'right'));
      rightEl.appendChild(btn);
    });
    $('match-progress').textContent = `已配對 ${m.solved} / ${m.pairs.length}`;
  }

  function pickMatch(btn, item, side) {
    const m = state.match;
    if (side === 'left') {
      if (m.pickedLeft && m.pickedLeft.btn !== btn) m.pickedLeft.btn.classList.remove('is-picked');
      m.pickedLeft = { btn, item };
    } else {
      if (m.pickedRight && m.pickedRight.btn !== btn) m.pickedRight.btn.classList.remove('is-picked');
      m.pickedRight = { btn, item };
    }
    btn.classList.add('is-picked');
    if (!m.pickedLeft || !m.pickedRight) return;

    const l = m.pickedLeft;
    const r = m.pickedRight;
    if (l.item.pair === r.item.pair) {
      m.solvedPairs.add(l.item.pair);
      m.solved = m.solvedPairs.size;
      l.btn.classList.remove('is-picked');
      r.btn.classList.remove('is-picked');
      l.btn.classList.add('is-done');
      r.btn.classList.add('is-done');
      l.btn.disabled = true;
      r.btn.disabled = true;
      m.pickedLeft = null;
      m.pickedRight = null;
      const pair = m.pairs.find((p) => p.id === l.item.pair);
      const sym = m.isSyn ? '≈' : '↔';
      $('match-feedback').textContent = `答啱喇！${pair.a} ${sym} ${pair.b}`;
      if (state.mode === 'parent' && pair.tip) {
        $('match-tip-text').textContent = pair.tip;
        $('match-tip').classList.remove('hidden');
      }
      if (Speech) {
        Speech.playCorrectCue();
        if (state.mode === 'kid') Speech.speakTerm(`${pair.a}，${pair.b}。答啱咗！`, { rate: 0.92 });
      }
      if (S && typeof S.tryEarnStar === 'function') S.tryEarnStar();
      $('match-progress').textContent = `已配對 ${m.solved} / ${m.pairs.length}`;
      if (m.solved >= m.pairs.length) setTimeout(() => finishMatch(), 900);
    } else {
      recordMistake(`opposites:${l.item.pair}`);
      l.btn.classList.remove('is-picked');
      r.btn.classList.remove('is-picked');
      l.btn.classList.add('is-wrong');
      r.btn.classList.add('is-wrong');
      setTimeout(() => {
        l.btn.classList.remove('is-wrong');
        r.btn.classList.remove('is-wrong');
      }, 600);
      m.pickedLeft = null;
      m.pickedRight = null;
      $('match-feedback').textContent = '唔緊要，試多次！';
      if (Speech) {
        if (state.mode === 'kid') Speech.playTryAgainCue();
        Speech.speakRetryFeedback({ muted: state.mode === 'parent' });
      }
    }
  }

  function finishMatch() {
    const modeKey = state.unit.modeKey;
    let gained = false;
    let already = false;
    if (S && typeof S.earnCoinForMode === 'function') {
      const res = S.earnCoinForMode(modeKey, `面試練習室・${state.unit.title}`);
      gained = !!res.gained;
      already = !!res.already;
    }
    $('finish-heading').textContent = `${state.unit.title}：${state.match.pairs.length} 對全部配對成功！`;
    $('finish-msg').textContent = gained
      ? '攞到一個 AEON 幣！'
      : already
        ? '今日已經攞咗呢一關嘅幣，聽日再嚟可以再攞。'
        : '今輪玩完喇！';
    if (Speech) {
      Speech.playStarCue();
      if (state.mode === 'kid') Speech.speakTerm('好叻呀，全部配對啱晒！', { rate: 0.95 });
    }
    show('finish');
    setPill('過關');
  }

  /* ───────────────────────── 詞彙與常識總表 ───────────────────────── */

  function renderList() {
    const body = $('list-body');
    body.innerHTML = '';
    const section = (title, items) => {
      const h = document.createElement('h3');
      h.className = 'list-title';
      h.textContent = title;
      body.appendChild(h);
      const wrap = document.createElement('div');
      wrap.className = 'list-items';
      items.forEach((it) => {
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'list-item';
        row.innerHTML = `${visualHtml(it.vis)}<span class="list-text"><strong>${escapeHtml(it.label)}</strong><small>${escapeHtml(it.sub || '')}</small></span>`;
        row.addEventListener('click', () => {
          if (!Speech) return;
          if (it.english) Speech.speakEnglishTerm(it.speak || it.label, { rate: 0.85 });
          else Speech.speakTerm(it.speak || it.label, { rate: 0.9 });
        });
        wrap.appendChild(row);
      });
      body.appendChild(wrap);
    };

    section('國旗・區旗與地標（18 面）', DATA.FLAGS.map((f) => ({
      vis: { flagId: f.id },
      label: `${f.name}（Lv.${f.level}）`,
      sub: `${f.landmark ? `${f.landmark}｜` : ''}${f.mnemonic}`,
      speak: f.name,
    })));
    section('香港四區地理', DATA.HK_DISTRICTS.map((d) => ({
      vis: { text: d.region },
      label: d.name,
      sub: d.why,
      speak: `${d.name}，${d.region}`,
    })));
    section('國家定城市／地區（30 地名）', DATA.PLACES.map((p) => ({
      vis: { text: p.isCountry ? '國家' : '地區' },
      label: p.name,
      sub: p.why,
      speak: p.name,
    })));
    section('反義詞（Lv.1–2）', DATA.OPPOSITES.map((o) => ({
      vis: { text: `${o.a}↔${o.b}` },
      label: `${o.a} ↔ ${o.b}`,
      sub: o.tip,
      speak: `${o.a}，${o.b}`,
    })));
    section('近義詞（Lv.3）', DATA.SYNONYMS.map((o) => ({
      vis: { text: `${o.a}≈${o.b}` },
      label: `${o.a} ≈ ${o.b}`,
      sub: o.tip,
      speak: `${o.a}，${o.b}`,
    })));
    section('顏色（14 色）', DATA.ZH_COLORS.map((c) => ({
      vis: { css: c.css },
      label: c.zh,
      sub: c.tip,
      speak: c.zh,
    })));
    section('動物與昆蟲（36 詞）', DATA.ANIMALS.map((a) => ({
      vis: { e: a.emoji, art: a.art },
      label: a.zh,
      sub: a.tip,
      speak: a.zh,
    })));
    DATA.EN_THEMES.forEach((t) => {
      section(`英文・${t.zh}`, t.words.map((wd) => ({
        vis: { e: wd.e, art: wd.art, sw: wd.sw },
        label: wd.en,
        sub: wd.zh,
        english: true,
      })));
    });
  }

  /* ───────────────────────── 事件綁定 ───────────────────────── */

  function bind() {
    Nav.bindBackLink($('back-link'), PARENT_HREF);

    $('mode-kid').addEventListener('click', () => {
      state.mode = 'kid';
      savePrefs();
      updateModeUi();
      const q = state.questions[state.index];
      if (!$('view-quiz').classList.contains('hidden') && q) autoSpeak(q);
    });
    $('mode-parent').addEventListener('click', () => {
      state.mode = 'parent';
      savePrefs();
      updateModeUi();
      if (Speech) Speech.cancelAllSpeech();
      const q = state.questions[state.index];
      if (!$('view-quiz').classList.contains('hidden') && q && q.tip) {
        $('parent-tip-text').textContent = q.tip;
        $('parent-tip').classList.remove('hidden');
      }
      if (!$('view-reorder').classList.contains('hidden') && state.reorder?.q?.tip) {
        $('reorder-tip-text').textContent = state.reorder.q.tip;
        $('reorder-tip').classList.remove('hidden');
      }
    });

    $('weak-toggle').addEventListener('click', () => {
      state.weakOnly = !state.weakOnly;
      savePrefs();
      updateWeakUi();
    });

    [1, 2, 3].forEach((lv) => {
      const btn = $(`level-${lv}`);
      if (!btn) return;
      btn.addEventListener('click', () => {
        state.level = lv;
        savePrefs();
        updateLevelUi();
        if (!$('view-sub').classList.contains('hidden') && state.unit) {
          if (state.unit.id === 'opposites') renderOppositeSub();
          else if (state.unit.id === 'english') renderEnglishSub();
        }
      });
    });

    $('btn-sub-back').addEventListener('click', () => {
      renderUnits();
      show('home');
      setPill('揀一關');
    });
    $('btn-quiz-back').addEventListener('click', () => backToSubOrHome());
    $('btn-match-back').addEventListener('click', () => backToSubOrHome());
    if ($('btn-reorder-back')) $('btn-reorder-back').addEventListener('click', () => backToSubOrHome());
    if ($('btn-reorder-undo')) {
      $('btn-reorder-undo').addEventListener('click', () => {
        if (!state.reorder || state.answered) return;
        state.reorder.placed.pop();
        paintReorderBoard();
      });
    }
    if ($('btn-reorder-clear')) {
      $('btn-reorder-clear').addEventListener('click', () => {
        if (!state.reorder || state.answered) return;
        state.reorder.placed = [];
        $('reorder-feedback').textContent = '';
        paintReorderBoard();
      });
    }
    if ($('btn-reorder-check')) $('btn-reorder-check').addEventListener('click', checkReorderAnswer);
    if ($('btn-reorder-next')) {
      $('btn-reorder-next').addEventListener('click', () => {
        if (state.index + 1 >= state.questions.length) finishRound();
        else {
          state.index += 1;
          renderReorderQuestion();
        }
      });
    }

    $('btn-next').addEventListener('click', nextQuestion);
    $('btn-again').addEventListener('click', () => {
      if (state.unit.id === 'opposites' && state.match) startMatch();
      else startRound(state.subId);
    });
    $('btn-finish-home').addEventListener('click', () => {
      renderUnits();
      show('home');
      setPill('揀一關');
    });
    $('btn-open-list').addEventListener('click', () => {
      renderList();
      show('list');
      setPill('詞彙與常識總表');
    });
    $('btn-list-back').addEventListener('click', () => {
      renderUnits();
      show('home');
      setPill('揀一關');
    });

    $('btn-speak').addEventListener('click', () => {
      const q = state.questions[state.index];
      if (!q || !Speech) return;
      if (q.kind === 'english') {
        Speech.speakEnglishTerm(q.stimulus.text, { rate: 0.85 });
        return;
      }
      if (q.english) {
        Speech.speakEnglishTerm(q.subprompt ? `${q.prompt} ${q.subprompt.replace('____', 'blank')}` : q.speak, { rate: 0.85 });
        return;
      }
      Speech.speakTerm(q.answerSpeak && state.answered ? q.answerSpeak : (q.speak || q.prompt), { rate: 0.9 });
    });
  }

  function backToSubOrHome() {
    if (Speech) Speech.cancelAllSpeech();
    if (state.unit && (state.unit.id === 'opposites' || state.unit.id === 'english')) {
      if (state.unit.id === 'opposites') renderOppositeSub();
      else renderEnglishSub();
      show('sub');
      setPill(state.unit.id === 'opposites' ? '揀考法' : '揀考法／主題');
      return;
    }
    renderUnits();
    show('home');
    setPill('揀一關');
  }

  /* ───────────────────────── 啟動 ───────────────────────── */

  function init() {
    updateModeUi();
    updateWeakUi();
    updateLevelUi();
    bind();
    show('home');
    if (Speech) {
      Speech.warmVoices();
      if (typeof Speech.warmEnglishVoice === 'function') Speech.warmEnglishVoice();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  /* 測試用：暴露純函式，唔改 production 行為 */
  window.KakaInterviewPrep = {
    buildQuestions,
    buildChoices,
    visualKey,
    pickDistractors,
    hasWeakItems,
    recordMistake,
    recordFirstTryCorrect,
    countProfileMistakes,
    setLevel: (lv) => {
      state.level = [1, 2, 3].includes(Number(lv)) ? Number(lv) : 1;
      savePrefs();
      updateLevelUi();
    },
    getState: () => ({
      mode: state.mode,
      weakOnly: state.weakOnly,
      level: state.level,
      unit: state.unit,
      index: state.index,
    }),
  };
})();
