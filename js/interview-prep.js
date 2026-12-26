/**
 * 小一面試班練習室（方案 A：集中練習＋家長陪考）
 *
 * - 雙模式：👦 卡卡自玩（語音引導）／👩‍👦 媽媽陪考（靜音考眼認字＋家長小貼士＋手動讀一次）
 * - ⭐ 只溫老師重點：只出工作紙上標 ☆／劃線嘅題目
 * - 全部點擊／配對，嚴禁 drag-and-drop（iPad 觸控＋Mac mini + TV 大掣）
 * - 進度寫入 kaka-learn-v1 本機 Profile；每關一個獨立 modeKey 派每日幣
 */
(function () {
  'use strict';

  const DATA = window.KAKA_INTERVIEW_PREP;
  const S = window.KakaStorage;
  const Speech = window.KakaSpeech;
  const Nav = window.KakaNav;

  const PREFS_KEY = 'kaka-interview-prep-prefs';
  const PARENT_HREF = 'index.html#screen-home';

  const $ = (id) => document.getElementById(id);
  const views = ['home', 'sub', 'quiz', 'match', 'finish', 'list'];

  /* ───────────────────────── 狀態 ───────────────────────── */

  const prefs = loadPrefs();
  const state = {
    mode: prefs.mode === 'parent' ? 'parent' : 'kid',
    weakOnly: !!prefs.weakOnly,
    unit: null,
    subId: null,
    questions: [],
    index: 0,
    answered: false,
    starsThisRound: 0,
    match: null,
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
      localStorage.setItem(PREFS_KEY, JSON.stringify({ mode: state.mode, weakOnly: state.weakOnly }));
    } catch {
      /* iPad 私密模式：忽略 */
    }
  }

  /* ───────────────────────── 畫面切換 ───────────────────────── */

  function show(name) {
    views.forEach((v) => {
      const el = $(`view-${v}`);
      if (el) el.classList.toggle('hidden', v !== name);
    });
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
    if (item.e) return `e:${item.e}`;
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
    if (item.e) return `<span class="ip-emoji">${item.e}</span>`;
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

  /** 揀干擾項：唔可以同答案嘅圖像重複（視覺群組相同就跳過）。 */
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
    if (unitId === 'flags') return DATA.FLAGS.some((f) => f.star);
    if (unitId === 'opposites') return DATA.OPPOSITES.some((o) => o.star);
    if (unitId === 'colors') return DATA.ZH_COLORS.some((c) => c.star);
    if (unitId === 'animals') return DATA.ANIMALS.some((a) => a.star);
    return false;
  }

  /* ───────────────────────── 出題 ───────────────────────── */

  function flagItems() {
    const pool = state.weakOnly ? DATA.FLAGS.filter((f) => f.star) : DATA.FLAGS;
    const list = pool.length ? pool : DATA.FLAGS;
    const qs = [];
    list.forEach((f) => {
      qs.push({
        kind: 'flag-to-name',
        speak: '呢面係邊面旗？',
        prompt: '呢面係邊面旗？',
        stimulus: { flagId: f.id },
        answer: { text: f.name, flagId: f.id, show: 'text' },
        pool: list.map((x) => ({ text: x.name, flagId: x.id, show: 'text' })),
        tip: f.tip,
        teach: f.mnemonic,
      });
    });
    list.forEach((f) => {
      qs.push({
        kind: 'name-to-flag',
        speak: f.name,
        prompt: `「${f.name}」嘅旗係邊面？`,
        stimulus: { text: f.name, big: true },
        answer: { flagId: f.id, text: f.name, show: 'flag' },
        pool: list.map((x) => ({ flagId: x.id, text: x.name, show: 'flag' })),
        tip: f.tip,
        teach: f.mnemonic,
      });
    });
    return qs;
  }

  function placeQuestions() {
    return DATA.PLACES.map((p) => ({
      kind: 'two-way',
      speak: p.name,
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

  function oppositeQuizQuestions() {
    const pairs = state.weakOnly ? DATA.OPPOSITES.filter((o) => o.star) : DATA.OPPOSITES;
    const list = pairs.length ? pairs : DATA.OPPOSITES;
    const allWords = [];
    DATA.OPPOSITES.forEach((o) => {
      allWords.push({ text: o.a, pair: o.id, side: 'a' });
      allWords.push({ text: o.b, pair: o.id, side: 'b' });
    });
    const qs = [];
    list.forEach((o) => {
      qs.push({
        kind: 'text-choice',
        speak: o.a,
        prompt: `「${o.a}」嘅相反詞係咩？`,
        stimulus: { text: o.a, big: true },
        answer: { text: o.b },
        pool: allWords.filter((x) => x.text !== o.a).map((x) => ({ text: x.text })),
        tip: o.tip,
        teach: `${o.a} ↔ ${o.b}`,
      });
      qs.push({
        kind: 'text-choice',
        speak: o.b,
        prompt: `「${o.b}」嘅相反詞係咩？`,
        stimulus: { text: o.b, big: true },
        answer: { text: o.a },
        pool: allWords.filter((x) => x.text !== o.b).map((x) => ({ text: x.text })),
        tip: o.tip,
        teach: `${o.a} ↔ ${o.b}`,
      });
    });
    return qs;
  }

  function colorQuestions() {
    const pool = state.weakOnly ? DATA.ZH_COLORS.filter((c) => c.star) : DATA.ZH_COLORS;
    const list = pool.length ? pool : DATA.ZH_COLORS;
    return list.map((c) => ({
      kind: 'visual-choice',
      speak: '呢隻係咩色？',
      prompt: '呢隻係咩色？',
      stimulus: { css: c.css },
      answer: { text: c.zh },
      pool: DATA.ZH_COLORS.map((x) => ({ text: x.zh })),
      tip: c.tip,
      teach: c.tip,
    }));
  }

  function animalQuestions() {
    const pool = state.weakOnly ? DATA.ANIMALS.filter((a) => a.star) : DATA.ANIMALS;
    const list = pool.length ? pool : DATA.ANIMALS;
    const visualPool = DATA.ANIMALS.map((a) => ({ e: a.emoji, art: a.art, id: a.id }));
    return list.map((a) => ({
      kind: 'visual-choice',
      speak: a.zh,
      prompt: `「${a.zh}」係邊一個？`,
      stimulus: { text: a.zh, big: true },
      answer: { e: a.emoji, art: a.art, id: a.id },
      pool: visualPool,
      tip: a.tip,
      teach: a.tip,
    }));
  }

  function englishQuestions(themeId) {
    const allWords = [];
    DATA.EN_THEMES.forEach((t) => t.words.forEach((wd) => allWords.push(wd)));
    let source;
    let pool = allWords;
    if (themeId === 'all') {
      source = allWords.filter((wd) => wd.quiz !== false);
    } else {
      const theme = DATA.EN_THEMES.find((t) => t.id === themeId) || DATA.EN_THEMES[0];
      source = theme.words.filter((wd) => wd.quiz !== false);
      // 同一主題內有足夠唔同圖像就優先用主題內干擾項（更貼近工作紙考法）
      const themeGroups = new Set(theme.words.map((wd) => visualKey(wd)));
      if (themeGroups.size >= 4) pool = theme.words;
    }
    const picked = shuffle(source).slice(0, Math.min(10, source.length));
    return picked.map((wd) => ({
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

  function buildQuestions(unitId, subId) {
    if (unitId === 'flags') return flagItems();
    if (unitId === 'places') return placeQuestions();
    if (unitId === 'opposites') return oppositeQuizQuestions();
    if (unitId === 'colors') return colorQuestions();
    if (unitId === 'animals') return animalQuestions();
    if (unitId === 'english') return englishQuestions(subId || 'all');
    return [];
  }

  /* ───────────────────────── 關卡牆 ───────────────────────── */

  function renderUnits() {
    const grid = $('unit-grid');
    if (!grid) return;
    grid.innerHTML = '';
    DATA.UNITS.forEach((u) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'unit-card';
      btn.dataset.unit = u.id;
      btn.innerHTML =
        `<span class="unit-icon" aria-hidden="true">${u.icon}</span>` +
        `<span class="unit-copy"><span class="unit-group">${escapeHtml(u.group)}</span>` +
        `<strong>${escapeHtml(u.title)}</strong><small>${escapeHtml(u.detail)}</small></span>` +
        (hasWeakItems(u.id) ? '<span class="unit-weak" title="有老師重點">⭐</span>' : '');
      btn.addEventListener('click', () => openUnit(u));
      grid.appendChild(btn);
    });
  }

  function updateWeakUi() {
    const btn = $('weak-toggle');
    if (!btn) return;
    btn.classList.toggle('is-on', state.weakOnly);
    btn.setAttribute('aria-pressed', String(state.weakOnly));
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
      setPill('揀主題');
      return;
    }
    startRound(null);
  }

  function renderOppositeSub() {
    $('sub-heading').textContent = '相反詞：揀考法';
    $('sub-lead').textContent = '連線配對還原工作紙兩欄玩法；單詞抽考就似面試咁問。';
    const grid = $('sub-grid');
    grid.innerHTML = '';
    [
      { id: 'match', icon: '🔗', title: '連線配對', detail: '先撳左邊，再撳右邊相反嘅字' },
      { id: 'quiz', icon: '🎯', title: '單詞抽考', detail: '睇一個字，揀佢嘅相反詞' },
    ].forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'unit-card';
      btn.innerHTML =
        `<span class="unit-icon" aria-hidden="true">${opt.icon}</span>` +
        `<span class="unit-copy"><strong>${opt.title}</strong><small>${opt.detail}</small></span>`;
      btn.addEventListener('click', () => {
        if (opt.id === 'match') startMatch();
        else startRound('quiz');
      });
      grid.appendChild(btn);
    });
  }

  function renderEnglishSub() {
    $('sub-heading').textContent = '英文睇字認圖：揀主題';
    $('sub-lead').textContent = '畫面先出大字英文字詞（唔會自動播音），下面四幅圖揀啱嗰張；答啱即刻播發音同顯示中文意思。';
    const grid = $('sub-grid');
    grid.innerHTML = '';
    const all = document.createElement('button');
    all.type = 'button';
    all.className = 'unit-card theme-card';
    all.innerHTML =
      '<span class="unit-icon" aria-hidden="true">🌟</span>' +
      `<span class="unit-copy"><strong>全部混合</strong><small>17 個主題隨機抽 10 題</small></span>`;
    all.addEventListener('click', () => startRound('all'));
    grid.appendChild(all);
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
    state.questions = buildQuestions(state.unit.id, subId);
    state.index = 0;
    state.starsThisRound = 0;
    if (!state.questions.length) {
      renderUnits();
      show('home');
      return;
    }
    if (state.weakOnly && !hasWeakItems(state.unit.id)) {
      $('quiz-feedback').textContent = '呢一關冇老師標重點，已經出返全部題目。';
    }
    show('quiz');
    setPill(state.unit.title);
    renderQuestion();
  }

  function renderQuestion() {
    const q = state.questions[state.index];
    state.answered = false;
    $('quiz-progress').textContent = `${state.index + 1} / ${state.questions.length}`;
    $('quiz-q').textContent = q.prompt;
    const stim = $('quiz-stimulus');
    stim.innerHTML = visualHtml(q.stimulus);
    stim.className = `quiz-stimulus${q.stimulus.big ? ' is-big' : ''}${q.stimulus.english ? ' is-english' : ''}`;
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
        btn.textContent = c.text;
        btn.addEventListener('click', () => judgeTwoWay(btn, c.value, q));
        choicesEl.appendChild(btn);
      });
    } else {
      const pool = q.pool || [];
      const options = buildChoices(q.answer, pool, 4);
      options.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice choice-visual';
        btn.innerHTML = visualHtml(opt);
        btn.setAttribute('aria-label', opt.text || opt.id || '');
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
    Speech.speakTerm(q.speak, { rate: 0.9 });
  }

  function judgeTwoWay(btn, value, q) {
    if (state.answered) return;
    if (value === q.answerValue) {
      markCorrect([btn], q);
    } else {
      markWrong(btn);
    }
  }

  function judgeChoice(btn, opt, q) {
    if (state.answered) return;
    const isRight = visualKey(opt) === visualKey(q.answer);
    if (isRight) markCorrect([btn], q);
    else markWrong(btn);
  }

  function markWrong(btn) {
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
    buttons.forEach((b) => b.classList.add('is-right'));
    document.querySelectorAll('#quiz-choices .choice').forEach((b) => {
      b.disabled = true;
    });
    state.starsThisRound += 1;
    if (S && typeof S.tryEarnStar === 'function') S.tryEarnStar();

    const fb = $('quiz-feedback');
    if (q.kind === 'english') {
      fb.textContent = `答啱喇！${q.teachWord} = ${q.teach}`;
      if (Speech) {
        Speech.playCorrectCue();
        Speech.speakEnglishTerm(q.teachWord, { rate: 0.85 });
      }
    } else {
      fb.textContent = `答啱喇！${q.teach || ''}`.trim();
      if (Speech) {
        Speech.playCorrectCue();
        if (state.mode === 'kid') Speech.speakCorrectFeedback();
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
    $('finish-heading').textContent = `${state.unit.title}：${state.starsThisRound} / ${state.questions.length} 題全對！`;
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

  /* ───────────────────────── 相反詞連線配對 ───────────────────────── */

  function startMatch() {
    const pairs = state.weakOnly ? DATA.OPPOSITES.filter((o) => o.star) : DATA.OPPOSITES;
    const list = pairs.length ? pairs : DATA.OPPOSITES;
    const board = shuffle(list).slice(0, Math.min(6, list.length));
    state.match = {
      pairs: board,
      left: shuffle(board.map((p) => ({ text: p.a, pair: p.id }))),
      right: shuffle(board.map((p) => ({ text: p.b, pair: p.id }))),
      pickedLeft: null,
      pickedRight: null,
      solved: 0,
      solvedPairs: new Set(),
    };
    $('match-feedback').textContent = '';
    $('match-tip').classList.add('hidden');
    renderMatch();
    show('match');
    setPill('相反詞配對');
    if (state.mode === 'kid' && Speech) Speech.speakTerm('先撳左邊，再撳右邊相反嘅字。', { rate: 0.92 });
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
      $('match-feedback').textContent = `答啱喇！${pair.a} ↔ ${pair.b}`;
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

  /* ───────────────────────── 詞彙表 ───────────────────────── */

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
          if (it.english) Speech.speakEnglishTerm(it.label, { rate: 0.85 });
          else Speech.speakTerm(it.speak || it.label, { rate: 0.9 });
        });
        wrap.appendChild(row);
      });
      body.appendChild(wrap);
    };

    section('國旗・區旗', DATA.FLAGS.map((f) => ({
      vis: { flagId: f.id },
      label: f.name,
      sub: f.mnemonic,
      speak: f.name,
    })));
    section('國家定城市／地區', DATA.PLACES.map((p) => ({
      vis: { text: p.isCountry ? '國家' : '地區' },
      label: p.name,
      sub: p.why,
      speak: p.name,
    })));
    section('相反詞', DATA.OPPOSITES.map((o) => ({
      vis: { text: `${o.a}↔${o.b}` },
      label: `${o.a} ↔ ${o.b}`,
      sub: o.tip,
      speak: `${o.a}，${o.b}`,
    })));
    section('顏色', DATA.ZH_COLORS.map((c) => ({
      vis: { css: c.css },
      label: c.zh,
      sub: c.tip,
      speak: c.zh,
    })));
    section('動物與昆蟲', DATA.ANIMALS.map((a) => ({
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
      if (!$('view-quiz').classList.contains('hidden') && q) {
        if (q.tip) {
          $('parent-tip-text').textContent = q.tip;
          $('parent-tip').classList.remove('hidden');
        }
      }
    });

    $('weak-toggle').addEventListener('click', () => {
      state.weakOnly = !state.weakOnly;
      savePrefs();
      updateWeakUi();
    });

    $('btn-sub-back').addEventListener('click', () => {
      renderUnits();
      show('home');
      setPill('揀一關');
    });
    $('btn-quiz-back').addEventListener('click', () => backToSubOrHome());
    $('btn-match-back').addEventListener('click', () => backToSubOrHome());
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
      setPill('詞彙表');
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
      Speech.speakTerm(q.speak || q.prompt, { rate: 0.9 });
    });
  }

  function backToSubOrHome() {
    if (Speech) Speech.cancelAllSpeech();
    if (state.unit && (state.unit.id === 'opposites' || state.unit.id === 'english')) {
      if (state.unit.id === 'opposites') renderOppositeSub();
      else renderEnglishSub();
      show('sub');
      setPill(state.unit.id === 'opposites' ? '揀考法' : '揀主題');
      return;
    }
    renderUnits();
    show('home');
    setPill('揀一關');
  }

  /* ───────────────────────── 啟動 ───────────────────────── */

  function init() {
    renderUnits();
    updateModeUi();
    updateWeakUi();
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
    getState: () => ({ mode: state.mode, weakOnly: state.weakOnly, unit: state.unit, index: state.index }),
  };
})();
