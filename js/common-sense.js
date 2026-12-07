(() => {
  'use strict';

  const catalog = window.COMMON_SENSE_CATALOG || { packs: [] };
  const packMap = window.COMMON_SENSE_PACKS || {};
  const storage = window.KakaStorage || {};
  const speech = window.KakaSpeech || {};
  const $ = (id) => document.getElementById(id);

  const HOME_HREF = 'index.html#screen-home';
  const VIEWS = ['view-packs', 'view-learn', 'view-quiz', 'view-finish'];
  const FALLBACK_HINT = '唔係呢個喎，再諗吓○○啦，可以再試。';
  const ASK_UNLOCK_MS = 2000;

  let view = 'packs';
  let currentPack = null;
  let currentFestival = null;
  let currentSeason = null;
  let quizOrder = [];
  let quizIndex = 0;
  let correctCount = 0;
  let answering = false;
  let choicesLocked = false;
  let unlockTimer = null;
  let answerSpeakId = 0;
  let finishAwarded = false;
  let whyPending = false;
  let dailyMixMode = false;
  const preloadLinks = [];
  const FIRST_EAGER = 6;
  const RECYCLE_BINS = [
    { id: 'paper', label: '廢紙', emoji: '📄', speak: '廢紙箱' },
    { id: 'plastic', label: '塑膠', emoji: '🧴', speak: '塑膠箱' },
    { id: 'metal', label: '金屬', emoji: '🥫', speak: '金屬箱' },
    { id: 'glass', label: '玻璃', emoji: '🫙', speak: '玻璃箱' },
  ];
  const DAILY_MIX_PACK = {
    packId: 'daily-mix',
    title: '每日常識小博士',
    coinMode: 'common-sense-daily-mix',
    roundSize: 5,
    wrongHint: FALLBACK_HINT,
  };
  const DAILY_MIX_SOURCE_PACKS = [
    'community-heroes',
    'safe-outing',
    'manners-hygiene',
    'transport-hk',
    'recycle-green',
    'food-health',
    'body-senses',
    'emotions',
    'animals-plants',
  ];

  function hanLen(text) {
    return (String(text || '').match(/[\u4e00-\u9fff]/g) || []).length;
  }

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function isMuted() {
    return Boolean(storage.loadState?.().muted);
  }

  function isTestFast() {
    return Boolean(window.__KAKA_TEST__);
  }

  function isFestivalsPack(pack) {
    return Boolean(pack?.kind === 'festivals' || (pack?.festivals && pack.festivals.length));
  }

  function isSeasonsPack(pack) {
    return Boolean(pack?.kind === 'seasons' || (pack?.seasons && pack.seasons.length));
  }

  function festivalQuizItems(fest) {
    if (!fest) return [];
    const words = Array.isArray(fest.words) ? fest.words : [];
    const extra = Array.isArray(fest.quizExtra) ? fest.quizExtra : [];
    return words.concat(extra);
  }

  function seasonQuizItems(season) {
    if (!season) return [];
    const events = Array.isArray(season.events) ? season.events : [];
    const extra = Array.isArray(season.quizExtra) ? season.quizExtra : [];
    return events.concat(extra);
  }

  function allSeasonQuizItems(pack) {
    return (pack?.seasons || []).flatMap((season) => seasonQuizItems(season));
  }

  function packItems(pack) {
    if (currentFestival) return festivalQuizItems(currentFestival);
    if (isSeasonsPack(pack)) {
      if (currentSeason) return seasonQuizItems(currentSeason);
      return allSeasonQuizItems(pack);
    }
    if (!pack) return [];
    if (Array.isArray(pack.items) && pack.items.length) return pack.items;
    if (Array.isArray(pack.careers) && pack.careers.length) return pack.careers;
    return [];
  }

  function nestedLearn() {
    return currentFestival || currentSeason;
  }

  function setPreloads(urls) {
    preloadLinks.splice(0).forEach((el) => el.remove());
    [...new Set((urls || []).filter(Boolean))].slice(0, 8).forEach((href) => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = href;
      document.head.appendChild(link);
      preloadLinks.push(link);
    });
  }

  function mediaImg(src, alt, opts = {}) {
    if (!src) return '';
    const eager = Boolean(opts.eager);
    const width = opts.width || 900;
    const height = opts.height || 675;
    const extraClass = opts.className ? ` class="${opts.className}"` : '';
    const prio = eager ? ' fetchpriority="high"' : '';
    return (
      `<span class="cs-media">` +
      `<span class="cs-shimmer" aria-hidden="true"></span>` +
      `<img src="${src}" alt="${alt || ''}" width="${width}" height="${height}" ` +
      `loading="${eager ? 'eager' : 'lazy'}" decoding="async"${prio}${extraClass}>` +
      `</span>`
    );
  }

  function markMediaReady(img, slot, instant) {
    img.classList.toggle('is-instant', Boolean(instant));
    img.classList.add('is-ready');
    slot?.classList.add('is-ready');
  }

  function revealMedia(img, slot, instant) {
    const go = () => markMediaReady(img, slot, instant);
    const afterDecode = () => {
      if (isTestFast()) {
        go();
        return;
      }
      window.setTimeout(go, instant ? 180 : 90);
    };
    if (typeof img.decode === 'function' && img.naturalWidth > 0) {
      img.decode().then(afterDecode, afterDecode);
      return;
    }
    afterDecode();
  }

  function bindMedia(root) {
    const scope = root || document;
    scope.querySelectorAll('.cs-media img').forEach((img) => {
      const slot = img.closest('.cs-media');
      const instant = img.complete && img.naturalWidth > 0;
      if (instant) {
        revealMedia(img, slot, true);
        return;
      }
      img.addEventListener('load', () => revealMedia(img, slot, false), { once: true });
      img.addEventListener('error', () => markMediaReady(img, slot, true), { once: true });
    });
  }

  function wallItems(pack) {
    return packItems(pack).filter((entry) => entry && entry.wall !== false);
  }

  function speak(text, onEnd, lang, onUnavailable) {
    if (!speech.speakTerm) {
      if (lang === 'zh-CN' && typeof onUnavailable === 'function') onUnavailable();
      if (typeof onEnd === 'function') onEnd();
      return;
    }
    speech.speakTerm(text, {
      muted: isMuted(),
      rate: 0.92,
      pitch: 1.05,
      delayMs: isTestFast() ? 0 : 80,
      lang: lang || 'zh-HK',
      onEnd,
      onUnavailable,
      requireMandarinVoice: lang === 'zh-CN',
    });
  }

  function stopSpeech() {
    speech.cancelAllSpeech?.();
  }

  function clearUnlockTimer() {
    if (unlockTimer) {
      clearTimeout(unlockTimer);
      unlockTimer = null;
    }
  }

  function setChoicesLocked(locked) {
    choicesLocked = Boolean(locked);
    const box = $('quiz-choices');
    box?.classList.toggle('is-listening', choicesLocked);
    if (box) box.setAttribute('aria-busy', choicesLocked ? 'true' : 'false');
    [...document.querySelectorAll('#quiz-choices .choice')].forEach((el) => {
      if (choicesLocked) el.setAttribute('aria-disabled', 'true');
      else el.removeAttribute('aria-disabled');
    });
  }

  function findAnswerButton(q, wantCorrect) {
    const type = resolveQuizType(q);
    const buttons = [...document.querySelectorAll('#quiz-choices .choice')];
    if (type === 'yes-no') {
      const want = q.yesNoAnswer ? 'yes' : 'no';
      return buttons.find((el) => {
        const match = el.dataset.yn === want;
        return wantCorrect ? match : !match && !el.disabled;
      }) || null;
    }
    if (type === 'recycle-bins') {
      return buttons.find((el) => {
        const match = el.dataset.bin === q.binAnswer;
        return wantCorrect ? match : !match && !el.disabled;
      }) || null;
    }
    return buttons.find((el) => {
      const text = el.dataset.answer || el.querySelector('.choice-text')?.textContent;
      const match = text === q.correct;
      return wantCorrect ? match : !match && !el.disabled;
    }) || null;
  }

  function unlockChoices() {
    clearUnlockTimer();
    setChoicesLocked(false);
  }

  function startAskUnlockGate() {
    clearUnlockTimer();
    if (isTestFast()) {
      setChoicesLocked(false);
      return;
    }
    setChoicesLocked(true);
    unlockTimer = setTimeout(unlockChoices, ASK_UNLOCK_MS);
  }

  function hideWhy() {
    whyPending = false;
    $('view-quiz')?.classList.remove('is-why');
    const box = $('quiz-why');
    const text = $('quiz-why-text');
    const next = $('btn-quiz-next');
    if (box) box.classList.add('hidden');
    if (text) text.textContent = '';
    if (next) next.setAttribute('disabled', 'disabled');
  }

  function showWhy(why) {
    whyPending = true;
    $('view-quiz')?.classList.add('is-why');
    const box = $('quiz-why');
    const text = $('quiz-why-text');
    const next = $('btn-quiz-next');
    if (text) text.textContent = why;
    if (box) box.classList.remove('hidden');
    if (next) next.removeAttribute('disabled');
  }

  function skipWhyAndAdvance() {
    if (!whyPending) return;
    whyPending = false;
    answerSpeakId += 1;
    stopSpeech();
    hideWhy();
    afterCorrectAdvance();
  }

  function resetQuizSpeech() {
    answerSpeakId += 1;
    answering = false;
    whyPending = false;
    clearUnlockTimer();
    setChoicesLocked(false);
    hideWhy();
    $('btn-quiz-listen')?.removeAttribute('disabled');
    stopSpeech();
  }

  /** 答題播掣面短「佢做緊乜」，唔播題庫長稿 audio。 */
  function quizLine(text) {
    return String(text || '').trim();
  }

  function quizGoal() {
    if (quizOrder.length) return quizOrder.length;
    const items = packItems(currentPack);
    return Math.min(currentPack?.roundSize || 10, items.length || 10);
  }

  function hanRoundLabel(size) {
    const n = Number(size) || 10;
    const digits = { 8: '八', 9: '九', 10: '十', 11: '十一', 12: '十二' };
    return `${digits[n] || n}題`;
  }

  function packRoundSize(packId) {
    const pack = packMap[packId];
    return pack?.roundSize || 10;
  }

  function sampleRound() {
    const items = packItems(currentPack);
    const size = Math.min(currentPack?.roundSize || 10, items.length);
    return shuffle(items).slice(0, size);
  }

  function resolveQuizType(q) {
    const type = q?.quizType;
    if (type === 'recycle-bins' || type === 'yes-no' || type === 'choice') return type;
    return 'choice';
  }

  function flatPackQuizItems(pack) {
    if (!pack) return [];
    if (Array.isArray(pack.items) && pack.items.length) return pack.items;
    if (Array.isArray(pack.careers) && pack.careers.length) return pack.careers;
    return [];
  }

  function collectCrossTopicPool() {
    const out = [];
    DAILY_MIX_SOURCE_PACKS.forEach((packId) => {
      const pack = packMap[packId];
      flatPackQuizItems(pack).forEach((item) => {
        if (!item?.id) return;
        out.push({ ...item, _sourcePackId: packId });
      });
    });
    return out;
  }

  function sampleDailyMixRound() {
    const pool = collectCrossTopicPool();
    const bins = shuffle(pool.filter((q) => resolveQuizType(q) === 'recycle-bins'));
    const yesNo = shuffle(pool.filter((q) => resolveQuizType(q) === 'yes-no'));
    const interactive = shuffle(pool.filter((q) => {
      const type = resolveQuizType(q);
      return type === 'recycle-bins' || type === 'yes-no';
    }));
    const picked = [];
    const seen = new Set();
    const take = (q) => {
      if (!q || seen.has(q.id)) return false;
      seen.add(q.id);
      picked.push(q);
      return true;
    };
    take(bins[0]);
    take(yesNo[0]);
    interactive.forEach((q) => {
      if (picked.length >= 3) return;
      take(q);
    });
    shuffle(pool).forEach((q) => {
      if (picked.length >= 5) return;
      take(q);
    });
    return shuffle(picked).slice(0, 5);
  }

  function currentQuestion() {
    return quizOrder[quizIndex] || null;
  }

  function setPill(text) {
    const el = $('status-pill');
    if (el) el.textContent = text;
  }

  function setBrand(kicker, title) {
    const k = $('brand-kicker');
    const t = $('brand-title');
    if (k) k.textContent = kicker;
    if (t) t.textContent = title;
  }

  function setBack(label, href) {
    const el = $('back-link');
    if (!el) return;
    el.textContent = label;
    el.setAttribute('href', href);
  }

  function setStartVisible(show) {
    const cta = document.querySelector('.sticky-cta');
    if (cta) cta.classList.toggle('hidden', !show);
  }

  const CHOICE_ICONS = [
    [/紅燈|綠燈|馬路|斑馬線/, '🚦'],
    [/救護車|急救/, '🚑'],
    [/救火|水喉|火警|火大/, '🚒'],
    [/警察|指揮交通|制服/, '👮'],
    [/睇症|醫病|醫院|診所|藥/, '🩺'],
    [/打針|體溫|照顧病人/, '💉'],
    [/老師|學校|課室|認字|畫畫|課堂/, '🏫'],
    [/司機|開車|巴士|的士|車軌|坐車|安全帶|短程車|飛機|渡輪|過山車/, '🚗'],
    [/廚師|煮飯|廚房/, '👨‍🍳'],
    [/郵差|送信|包裹/, '📮'],
    [/售貨員|舖頭|買嘢|街市|超市|貨架|收錢/, '🛒'],
    [/港鐵|地鐵|車廂|黃線|月台|荃灣西|深水埗|沙田|馬鞍山|尖沙咀|旺角|羅湖|山頂|機場|赤柱|牧場|碼頭/, '🚇'],
    [/迪士尼|城堡/, '🏰'],
    [/優先座|讓座|有位|坐低|坐定|沙發/, '💺'],
    [/紙箱|報紙|廢紙|乾淨紙|紙堆|紙巾/, '📦'],
    [/塑膠|膠樽|膠袋|布袋|膠水/, '🛍️'],
    [/金屬|鋁罐/, '🥫'],
    [/玻璃/, '🫙'],
    [/蕉皮|香蕉|蘋果|水果/, '🍌'],
    [/熄燈|電燈|最大燈/, '💡'],
    [/花|樹|草|公園/, '🌸'],
    [/牛奶|奶牛/, '🥛'],
    [/麵包|小麥|麵粉/, '🍞'],
    [/白飯|稻米|正餐|午飯|飯菜/, '🍚'],
    [/洗手|抹乾|番梘|乾手機|洗頭水/, '🧼'],
    [/刷牙|牙齒|牙膏/, '🪥'],
    [/飲水|清水|水渠|凍水|游水|海|落雨/, '💧'],
    [/汽水|糖果|甜|食糖/, '🍬'],
    [/早餐|餅/, '🥐'],
    [/唔該|謝謝|多謝|對唔住|早晨|微笑/, '🙏'],
    [/排隊|插隊|等輪到|耐心等/, '🚶'],
    // 情緒／冷靜／求助：暴力與危險先配，再配冷靜／求助，避免「唔好打人」「小朋友」「唔識」誤配
    [/停一停/, '😮‍💨'],
    [/(?<!唔)(打人|打身邊)|打枕頭|推人|推倒|摔|掟|搶先|鬧爆|鬧大人|大聲吼|趕佢/, '💢'],
    [/街外|陌生|唔識/, '🚫'],
    [/深呼吸|吸氣|呼氣/, '😮‍💨'],
    // 求助大人要早過「講出／講自己」，避免「拖住大人手講自己驚」誤配講話圖示
    [/信任嘅大人|搵身邊|拖住大人|同[\s\S]{0,12}大人[\s\S]{0,12}講|問吓大人/, '🤝'],
    [/講出|講心情|講自己|溫柔問|陪伴|關心吓|真誠講/, '🗣️'],
    [/咳|乞嗤/, '🤧'],
    [/拖鞋|街鞋|泥鞋|入屋|客廳/, '🩴'],
    [/電梯|門/, '🛗'],
    [/熱湯|熱飯|湯/, '🍲'],
    [/石頭/, '🪨'],
    [/橡皮擦/, '✏️'],
    [/窗/, '🪟'],
    [/被|忍住/, '🛏️'],
    [/跑|衝|跳|賽跑|推開/, '🏃'],
    [/匿|低頭|睇唔到/, '🙈'],
    [/玩具|積木|波仔|貼紙/, '🧸'],
    [/受傷|職員|(?<!小)朋友|同學/, '🤝'],
    [/大人/, '🧑'],
    [/眼睛|睇/, '👀'],
    [/耳朵|聽/, '👂'],
    [/鼻|聞/, '👃'],
    [/舌頭|嘴巴|食/, '👅'],
    [/手|摸|拎|搬|搶/, '✋'],
    [/腳|踩|行/, '🦶'],
    [/利是|過年|新年|春節/, '🧧'],
    [/燈籠|月餅|中秋/, '🏮'],
    [/龍舟|粽|端午/, '🐉'],
    [/聖誕/, '🎄'],
    [/生日|蛋糕/, '🎂'],
    [/春天|潮濕|回南/, '🌱'],
    [/夏天|好熱|泳|防曬/, '☀️'],
    [/秋天|涼|風箏/, '🍂'],
    [/冬天|好凍|厚衫/, '❄️'],
    [/唔扣|唔好|唔可以|唔存在|唔見|醜樣|嬲/, '🙅'],
  ];

  function choiceEmoji(text) {
    const s = String(text || '');
    for (const [re, icon] of CHOICE_ICONS) {
      if (re.test(s)) return icon;
    }
    return '💬';
  }

  function packCoinModes(meta) {
    if (Array.isArray(meta?.coinModes) && meta.coinModes.length) return meta.coinModes;
    if (meta?.coinMode) return [meta.coinMode];
    const pack = packMap[meta?.packId];
    return pack?.coinMode ? [pack.coinMode] : [];
  }

  function commonSenseCoinsSummary() {
    const today = storage.loadState?.()?.coinsToday || {};
    const packs = (Array.isArray(catalog.packs) ? catalog.packs : []).filter((p) => p.status === 'playable');
    const allModes = [...new Set(packs.flatMap((p) => packCoinModes(p)))];
    const earned = allModes.filter((m) => Boolean(today[m])).length;
    return { earned, total: allModes.length || 16, today };
  }

  function showView(next) {
    view = next;
    VIEWS.forEach((id) => {
      const el = $(id);
      if (el) el.classList.toggle('hidden', id !== `view-${next}`);
    });
    const title = currentSeason?.name || currentFestival?.name || currentPack?.title || '卡卡常識樂園';
    if (next === 'packs') {
      setBrand('常識樂園', '卡卡常識樂園');
      setBack('← 主頁', HOME_HREF);
      renderPackWall();
      const { earned, total } = commonSenseCoinsSummary();
      setPill(`🪙 今日 ${earned}／${total} 幣`);
    } else if (next === 'learn') {
      setBrand('常識樂園', title);
      if (currentSeason) {
        setBack('← 四季', HOME_HREF);
        setPill('季節');
      } else if (currentFestival) {
        setBack('← 節日', HOME_HREF);
        setPill('生字');
      } else {
        setBack('← 常識', HOME_HREF);
        setPill('學習牆');
      }
    } else if (next === 'quiz') {
      setBrand('答題挑戰', title);
      if (dailyMixMode) setBack('← 常識', HOME_HREF);
      else setBack(currentSeason ? `← ${currentSeason.name}` : (currentFestival ? '← 生字' : '← 學習牆'), HOME_HREF);
      setPill(`已答啱 ${correctCount}／${quizGoal()}`);
    } else if (next === 'finish') {
      setBrand('過關', title);
      if (dailyMixMode) setBack('← 常識', HOME_HREF);
      else setBack(currentSeason ? `← ${currentSeason.name}` : (currentFestival ? '← 生字' : '← 學習牆'), HOME_HREF);
      setPill(`${quizGoal()}／${quizGoal()}`);
    }
  }

  function renderPackWall() {
    const grid = $('pack-grid');
    if (!grid) return;
    const packs = Array.isArray(catalog.packs) ? catalog.packs : [];
    const playable = packs.filter((p) => p.status === 'playable');
    const featured = playable.filter((p) => p.featured);
    const shelves = Array.isArray(catalog.shelves) ? catalog.shelves : [];
    const { today } = commonSenseCoinsSummary();

    const coinBadge = (meta) => {
      const modes = packCoinModes(meta);
      if (!modes.length) return '';
      const got = modes.filter((m) => Boolean(today[m])).length;
      if (modes.length > 1) {
        const done = got >= modes.length;
        return `<span class="pack-coin-badge${done ? ' is-done' : ''}">${done ? `✓ ${got}／${modes.length} 幣` : `🪙 ${got}／${modes.length} 幣`}</span>`;
      }
      return got > 0
        ? '<span class="pack-coin-badge is-done">✓ 今日幣</span>'
        : '<span class="pack-coin-badge">🪙 可攞幣</span>';
    };

    const renderFeaturedCard = (meta, index) => {
      const extraClass = meta.action === 'daily-mix'
        ? ' is-daily'
        : (meta.line === 'B' ? ' is-comics' : '');
      const body =
        `<span class="cs-featured-media"><img src="${meta.cover}" alt="" width="480" height="300" loading="eager" fetchpriority="high" decoding="async"></span>` +
        `<span class="cs-featured-body">` +
        `<span class="cs-featured-top"><span class="cs-featured-badge">${meta.badge || '互動體驗'}</span>${coinBadge(meta)}</span>` +
        `<strong>${meta.kicker}</strong>` +
        `<span class="cs-featured-blurb">${meta.blurb}</span>` +
        `</span>`;
      if (meta.action === 'daily-mix') {
        return (
          `<button type="button" class="cs-featured-card${extraClass}" id="${meta.buttonId || ''}" ` +
          `data-daily-mix="1" aria-label="${meta.kicker}，${meta.blurb}">${body}</button>`
        );
      }
      return (
        `<a class="cs-featured-card${extraClass}" id="${meta.buttonId || ''}" href="${meta.href}" aria-label="${meta.kicker}，${meta.blurb}">` +
        `${body}</a>`
      );
    };

    const renderCard = (meta, index) => {
      const cover = meta.cover
        ? `<img class="pack-art" src="${meta.cover}" alt="" width="400" height="250" loading="${index < FIRST_EAGER ? 'eager' : 'lazy'}" decoding="async"${index < 4 ? ' fetchpriority="high"' : ''}>`
        : `<span class="pack-art pack-soon-icon" aria-hidden="true">${meta.emoji || '📖'}</span>`;
      const inner = `<span class="pack-cover-wrap">${cover}${coinBadge(meta)}</span><span class="pack-meta"><strong>${meta.kicker}</strong><span>${meta.blurb}</span></span>`;
      if (meta.href) {
        return `<a class="pack pack-playable" id="${meta.buttonId || ''}" href="${meta.href}" aria-label="${meta.kicker}">${inner}</a>`;
      }
      const countLabel = hanRoundLabel(packRoundSize(meta.packId));
      return `<button type="button" class="pack pack-playable" id="${meta.buttonId || ''}" data-pack="${meta.packId}" aria-label="${meta.kicker}，學完再答${countLabel}">${inner}</button>`;
    };

    const featuredHtml = featured.length
      ? `<section class="cs-featured-block" aria-label="皇牌互動基地">` +
        `<p class="pack-line-label">✨ ${catalog.lineBTitle || '皇牌互動基地'}</p>` +
        `<div class="cs-featured-grid">${featured.map((meta, i) => renderFeaturedCard(meta, i)).join('')}</div>` +
        `</section>`
      : '';

    let cardIdx = 0;
    const shelvesHtml = shelves.map((shelf) => {
      const items = playable.filter((p) => !p.featured && p.shelf === shelf.id);
      if (!items.length) return '';
      const cards = items.map((meta) => renderCard(meta, cardIdx++)).join('');
      const gridClass = items.length === 4 ? 'cs-shelf-grid cols-2' : 'cs-shelf-grid';
      return (
        `<section class="cs-shelf cs-shelf-${shelf.tone || 'blue'}" aria-label="${shelf.title}">` +
        `<div class="cs-shelf-head"><h3 class="cs-shelf-title"><span aria-hidden="true">${shelf.icon || '🌟'}</span>${shelf.title}</h3></div>` +
        `<div class="${gridClass}">${cards}</div>` +
        `</section>`
      );
    }).join('');

    grid.innerHTML = featuredHtml + shelvesHtml;
    grid.querySelectorAll('[data-pack]').forEach((btn) => {
      btn.addEventListener('click', () => openPack(btn.dataset.pack));
    });
    grid.querySelectorAll('[data-daily-mix]').forEach((btn) => {
      btn.addEventListener('click', () => startDailyMix());
    });
    setPreloads(featured.concat(playable.filter((p) => !p.featured)).slice(0, 8).map((meta) => meta.cover));
  }

  function renderLearnWall() {
    const extras = $('learn-extras');
    const grid = $('learn-grid');
    const heading = $('learn-heading');
    const intro = $('learn-intro-text');
    const toPreload = [];
    if (extras) extras.innerHTML = '';
    if (grid) {
      grid.innerHTML = '';
      grid.classList.toggle('season-grid', Boolean(isSeasonsPack(currentPack) && !currentSeason));
    }
    if (!currentPack) {
      if (heading) heading.textContent = '';
      if (intro) intro.textContent = '';
      setStartVisible(false);
      return;
    }

    if (currentSeason) {
      if (heading) heading.textContent = currentSeason.name;
      if (intro) intro.textContent = currentSeason.intro || currentPack.intro || '';
      setStartVisible(true);
      (currentSeason.events || []).forEach((entry, index) => {
        grid.appendChild(renderEventCard(entry, index));
        if (index < FIRST_EAGER) toPreload.push(entry.image);
      });
      setPreloads(toPreload);
      bindMedia($('view-learn'));
      return;
    }

    if (currentFestival) {
      if (heading) heading.textContent = currentFestival.name;
      if (intro) intro.textContent = currentFestival.intro || currentPack.intro || '';
      setStartVisible(true);
      (currentFestival.words || []).forEach((entry, index) => {
        grid.appendChild(renderWordCard(entry, index));
        if (index < FIRST_EAGER) toPreload.push(entry.image);
      });
      setPreloads(toPreload);
      bindMedia($('view-learn'));
      return;
    }

    if (heading) heading.textContent = currentPack.title || '';
    if (intro) intro.textContent = currentPack.intro || '';
    setStartVisible(!isFestivalsPack(currentPack));

    (currentPack.sections || []).forEach((section) => {
      if (!extras) return;
      if (section.type === 'map') extras.appendChild(renderMap(section));
      if (section.type === 'process') extras.appendChild(renderProcess(section));
      if (section.type === 'comics') extras.appendChild(renderComics(section));
    });

    if (isFestivalsPack(currentPack)) {
      (currentPack.festivals || []).forEach((fest, index) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'learn-card festival-card';
        card.dataset.festival = fest.id;
        card.setAttribute('aria-label', `${fest.name}，入去學生字`);
        card.innerHTML =
          mediaImg(fest.cover, fest.name, { eager: index < FIRST_EAGER, width: 900, height: 675 }) +
          `<p class="name">${fest.name}</p>` +
          `<p class="duty">${fest.wallLine || ''}</p>` +
          '<p class="hear">入去學生字</p>';
        card.addEventListener('click', () => openFestival(fest.id));
        grid.appendChild(card);
        if (index < FIRST_EAGER) toPreload.push(fest.cover);
      });
      setPreloads(toPreload);
      bindMedia($('view-learn'));
      return;
    }

    if (isSeasonsPack(currentPack)) {
      (currentPack.seasons || []).forEach((season, index) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'learn-card season-card';
        card.dataset.season = season.id;
        card.setAttribute('aria-label', `${season.name}，入去睇天氣`);
        card.innerHTML =
          mediaImg(season.cover, season.name, { eager: true, width: 900, height: 675 }) +
          `<p class="name">${season.name}</p>` +
          `<p class="duty">${season.wallLine || ''}</p>` +
          '<p class="hear">入去睇睇</p>';
        card.addEventListener('click', () => openSeason(season.id));
        grid.appendChild(card);
        toPreload.push(season.cover);
      });
      setPreloads(toPreload);
      bindMedia($('view-learn'));
      return;
    }

    wallItems(currentPack).forEach((entry, index) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'learn-card';
      card.dataset.item = entry.id;
      card.setAttribute('aria-label', `${entry.wallLine || entry.name}，聽一聽`);
      card.innerHTML =
        mediaImg(entry.image, entry.name, { eager: index < FIRST_EAGER, width: 900, height: 675 }) +
        `<p class="name">${entry.name}</p>` +
        `<p class="duty">${entry.wallLine || ''}</p>` +
        '<p class="hear">🔊 聽一聽</p>';
      card.addEventListener('click', () => {
        card.classList.add('is-heard');
        speak(entry.audio || entry.ask);
      });
      grid.appendChild(card);
      if (index < FIRST_EAGER) toPreload.push(entry.image);
    });
    setPreloads(toPreload.concat(
      (currentPack.sections || []).flatMap((section) => {
        if (section.type === 'map') return [section.src];
        if (section.type === 'comics') {
          return (section.strips || []).flatMap((strip) =>
            (strip.steps || []).slice(0, 3).map((step) => step.image)
          );
        }
        return [];
      })
    ));
    bindMedia($('view-learn'));
  }

  function renderEventCard(entry, index) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'learn-card';
    card.dataset.item = entry.id;
    card.setAttribute('aria-label', `${entry.wallLine || entry.name}，聽一聽`);
    card.innerHTML =
      mediaImg(entry.image, entry.name, { eager: index < FIRST_EAGER, width: 900, height: 675 }) +
      `<p class="name">${entry.name}</p>` +
      `<p class="duty">${entry.wallLine || ''}</p>` +
      '<p class="hear">🔊 聽一聽</p>';
    card.addEventListener('click', () => {
      card.classList.add('is-heard');
      speak(entry.audio || entry.ask);
    });
    return card;
  }

  function renderWordCard(entry, index) {
    const card = document.createElement('article');
    card.className = 'learn-card word-card';
    card.dataset.item = entry.id;
    card.innerHTML =
      mediaImg(entry.image, entry.name, { eager: index < FIRST_EAGER, width: 900, height: 675 }) +
      `<p class="name">${entry.name}</p>` +
      '<div class="speak-duo">' +
      `<button type="button" class="speak-lang speak-yue" aria-label="用廣東話讀「${entry.name}」">廣東話</button>` +
      `<button type="button" class="speak-lang speak-pth" aria-label="用普通話讀「${entry.pth || entry.name}」">普通話</button>` +
      '</div><p class="voice-status" role="status" hidden></p>';
    card.querySelector('.speak-yue').addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      card.classList.add('is-heard');
      card.querySelector('.voice-status').hidden = true;
      speak(entry.name, null, 'zh-HK');
    });
    card.querySelector('.speak-pth').addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      card.classList.add('is-heard');
      const status = card.querySelector('.voice-status');
      status.hidden = true;
      speak(entry.pth || entry.name, null, 'zh-CN', () => {
        status.textContent = '暫時未能播放普通話，請檢查裝置的普通話語音設定。';
        status.hidden = false;
      });
    });
    return card;
  }

  function renderMap(section) {
    const el = document.createElement('section');
    el.className = 'cs-map';
    el.id = section.id || 'cs-mtr-map';
    const pins = (section.pins || []).map((pin) => (
      `<li><b>${pin.n}</b><span>${pin.name}</span><em>${pin.note}</em></li>`
    )).join('');
    el.innerHTML =
      `<h3>${section.title}</h3>` +
      mediaImg(section.src, section.title, { eager: true, width: 900, height: 675 }) +
      `<p class="map-caption">${section.caption || ''}</p>` +
      `<ul class="cs-pins">${pins}</ul>`;
    return el;
  }

  function renderProcess(section) {
    const el = document.createElement('section');
    el.className = 'cs-process';
    el.id = section.id || 'cs-food-process';
    const strips = (section.strips || []).map((strip) => {
      const steps = (strip.steps || []).map((step, i) => (
        `<li>${mediaImg(step.image, step.label, { eager: i < 2, width: 256, height: 256 })}<span>${i + 1}. ${step.label}</span></li>`
      )).join('');
      return `<div class="process-strip"><h4>${strip.title}</h4><ol>${steps}</ol></div>`;
    }).join('');
    el.innerHTML = `<h3>${section.title || ''}</h3><p>${section.intro || ''}</p>${strips}`;
    return el;
  }

  function renderComics(section) {
    const el = document.createElement('section');
    el.className = 'cs-comics';
    el.id = section.id || 'cs-food-comics';
    (section.strips || []).forEach((strip, stripIndex) => {
      const block = document.createElement('div');
      block.className = 'comic-strip';
      const heading = document.createElement('h3');
      heading.textContent = strip.title || '';
      block.appendChild(heading);
      const list = document.createElement('ol');
      (strip.steps || []).forEach((step, stepIndex) => {
        const li = document.createElement('li');
        li.innerHTML =
          mediaImg(step.image, step.caption || '', {
            eager: stripIndex === 0 && stepIndex < 4,
            width: 900,
            height: 675,
          }) +
          `<p>${step.caption || ''}</p>`;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'comic-speak';
        btn.setAttribute('aria-label', `聽「${step.caption || strip.title}」`);
        btn.textContent = '🔊 聽一聽';
        btn.addEventListener('click', () => speak(step.audio || step.caption));
        li.appendChild(btn);
        list.appendChild(li);
      });
      block.appendChild(list);
      el.appendChild(block);
    });
    return el;
  }

  function updateProgress() {
    if (view === 'quiz') setPill(`已答啱 ${correctCount}／${quizGoal()}`);
  }

  function renderChoiceRows(box, q) {
    shuffle([q.correct, ...q.wrong]).forEach((text) => {
      const row = document.createElement('div');
      row.className = 'choice-row';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice';
      btn.dataset.answer = text;
      const icon = document.createElement('span');
      icon.className = 'choice-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = choiceEmoji(text);
      const label = document.createElement('span');
      label.className = 'choice-text';
      label.textContent = text;
      btn.appendChild(icon);
      btn.appendChild(label);
      btn.addEventListener('click', () => onAnswer(btn, text === q.correct, q));

      const speakBtn = document.createElement('button');
      speakBtn.type = 'button';
      speakBtn.className = 'choice-speak';
      speakBtn.setAttribute('aria-label', `聽「${text}」`);
      speakBtn.textContent = '🔊';
      speakBtn.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (answering) return;
        speak(text);
      });

      row.appendChild(btn);
      row.appendChild(speakBtn);
      box.appendChild(row);
    });
  }

  function renderYesNoRows(box, q) {
    const options = [
      { yn: 'yes', ok: q.yesNoAnswer === true, label: '✅ 做得', speak: '做得', cls: 'yes-no-yes' },
      { yn: 'no', ok: q.yesNoAnswer === false, label: '❌ 唔做得', speak: '唔做得', cls: 'yes-no-no' },
    ];
    shuffle(options).forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `choice yes-no-btn ${opt.cls}`;
      btn.dataset.answer = opt.speak;
      btn.dataset.yn = opt.yn;
      btn.setAttribute('aria-label', opt.speak);
      const label = document.createElement('span');
      label.className = 'choice-text';
      label.textContent = opt.label;
      btn.appendChild(label);
      btn.addEventListener('click', () => onAnswer(btn, opt.ok, q));
      box.appendChild(btn);
    });
  }

  function renderRecycleBinRows(box, q) {
    const answer = q.binAnswer;
    shuffle(RECYCLE_BINS).forEach((bin) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `choice bin-btn bin-${bin.id}`;
      btn.dataset.answer = bin.speak;
      btn.dataset.bin = bin.id;
      btn.setAttribute('aria-label', bin.speak);
      const icon = document.createElement('span');
      icon.className = 'choice-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = bin.emoji;
      const label = document.createElement('span');
      label.className = 'choice-text';
      label.textContent = bin.label;
      btn.appendChild(icon);
      btn.appendChild(label);
      btn.addEventListener('click', () => onAnswer(btn, bin.id === answer, q));
      box.appendChild(btn);
    });
  }

  function renderQuiz() {
    const q = currentQuestion();
    if (!q) return;
    answering = false;
    answerSpeakId += 1;
    const quizType = resolveQuizType(q);
    $('view-quiz')?.classList.toggle('is-interactive', quizType !== 'choice');
    $('btn-quiz-listen')?.removeAttribute('disabled');
    const img = $('quiz-img');
    const frame = img?.closest('.quiz-frame, .cs-media');
    if (img) {
      img.classList.remove('is-ready', 'is-instant');
      frame?.classList.remove('is-ready');
      img.loading = 'eager';
      img.fetchPriority = 'high';
      img.decoding = 'async';
      img.src = q.image || '';
      img.alt = q.name || '';
      img.classList.toggle('hidden', !q.image);
      const ready = (instant) => revealMedia(img, frame, instant);
      if (q.image) {
        if (img.complete && img.naturalWidth > 0) ready(true);
        else {
          img.addEventListener('load', () => ready(false), { once: true });
          img.addEventListener('error', () => markMediaReady(img, frame, true), { once: true });
        }
        setPreloads([q.image]);
      } else {
        ready();
      }
    }
    const ask = $('quiz-q');
    if (ask) ask.textContent = q.ask;
    hideWhy();
    const fb = $('quiz-feedback');
    if (fb) {
      fb.textContent = '';
      fb.className = 'feedback';
    }
    const box = $('quiz-choices');
    if (!box) return;
    box.innerHTML = '';
    box.classList.remove('is-yes-no', 'is-bins');
    if (quizType === 'yes-no') {
      box.classList.add('is-yes-no');
      renderYesNoRows(box, q);
    } else if (quizType === 'recycle-bins') {
      box.classList.add('is-bins');
      renderRecycleBinRows(box, q);
    } else {
      renderChoiceRows(box, q);
    }
    updateProgress();
    startAskUnlockGate();
    speak(q.ask, unlockChoices);
  }

  function afterCorrectAdvance() {
    if (correctCount >= quizGoal()) {
      showFinish();
      return;
    }
    quizIndex += 1;
    renderQuiz();
  }

  function applyJudgement(btn, ok, q) {
    const fb = $('quiz-feedback');
    $('btn-quiz-listen')?.removeAttribute('disabled');
    if (ok) {
      [...document.querySelectorAll('#quiz-choices .choice')].forEach((el) => {
        el.disabled = true;
      });
      btn.classList.add('is-correct');
      correctCount += 1;
      updateProgress();
      if (fb) {
        fb.textContent = '啱喇！';
        fb.className = 'feedback is-ok';
      }
      speech.playCorrectCue?.({ muted: isMuted() });
      const why = quizLine(q.whyYue);
      if (why) {
        $('btn-quiz-listen')?.setAttribute('disabled', 'disabled');
        if (fb) {
          fb.textContent = '';
          fb.className = 'feedback';
        }
        showWhy(why);
        const id = answerSpeakId;
        const go = () => {
          if (id !== answerSpeakId || !whyPending) return;
          whyPending = false;
          hideWhy();
          afterCorrectAdvance();
        };
        if (isTestFast()) return;
        speak(why, go);
        return;
      }
      const go = () => afterCorrectAdvance();
      if (isTestFast()) {
        go();
        return;
      }
      speak('啱喇！', go);
      return;
    }
    answering = false;
    hideWhy();
    btn.classList.add('is-wrong');
    btn.disabled = true;
    [...document.querySelectorAll('#quiz-choices .choice')].forEach((el) => {
      if (el !== btn && !el.classList.contains('is-wrong')) el.disabled = false;
    });
    const template = currentPack?.wrongHint || FALLBACK_HINT;
    const hint = template.replace('○○', q.name || '');
    if (fb) {
      fb.textContent = hint;
      fb.className = 'feedback is-bad';
    }
    speech.playTryAgainCue?.({ muted: isMuted() });
    speak(hint);
  }

  function onAnswer(btn, ok, q) {
    if (answering) return;
    if (choicesLocked && !isTestFast()) return;
    answering = true;
    unlockChoices();
    const id = ++answerSpeakId;
    [...document.querySelectorAll('#quiz-choices .choice')].forEach((el) => {
      el.disabled = true;
    });
    $('btn-quiz-listen')?.setAttribute('disabled', 'disabled');
    btn.classList.add('is-playing');
    const judge = () => {
      if (id !== answerSpeakId) return;
      btn.classList.remove('is-playing');
      applyJudgement(btn, ok, q);
    };
    if (isTestFast()) {
      judge();
      return;
    }
    speak(quizLine(btn.dataset.answer || ''), judge);
  }

  function startQuiz() {
    if (isFestivalsPack(currentPack) && !currentFestival) return;
    dailyMixMode = false;
    quizOrder = sampleRound();
    quizIndex = 0;
    correctCount = 0;
    finishAwarded = false;
    resetQuizSpeech();
    showView('quiz');
    renderQuiz();
  }

  function startDailyMix() {
    dailyMixMode = true;
    currentPack = { ...DAILY_MIX_PACK };
    currentFestival = null;
    currentSeason = null;
    quizOrder = sampleDailyMixRound();
    quizIndex = 0;
    correctCount = 0;
    finishAwarded = false;
    resetQuizSpeech();
    showView('quiz');
    renderQuiz();
  }

  function showFinish() {
    if (!finishAwarded) {
      finishAwarded = true;
      const mode = currentPack?.coinMode || 'common-sense-heroes';
      const coin = storage.earnCoinForMode
        ? storage.earnCoinForMode(mode)
        : { gained: false, already: true };
      const nested = nestedLearn();
      const passedId = nested
        ? `${currentPack?.packId || 'community-heroes'}-${nested.id}`
        : (currentPack?.packId || 'community-heroes');
      storage.markTopicPassed?.('common-sense', passedId);
      const goal = quizGoal();
      const heading = $('finish-heading');
      if (heading) heading.textContent = `已答啱 ${goal}／${goal}！`;
      const msg = $('finish-msg');
      const line = coin.gained
        ? '今輪玩完喇！攞到一個 AEON 幣！'
        : '今日已攞！今輪玩完喇，再開一次唔會再派幣。';
      if (msg) {
        msg.textContent = line;
        msg.classList.toggle('is-already', Boolean(coin.already));
      }
      if (!window.KakaCelebrate?.play) {
        speech.playStarCue?.({ muted: isMuted() });
        if (coin.gained) speech.playCoinHintCue?.({ muted: isMuted() });
        speak(coin.gained ? '今輪玩完喇！攞到一個 AEON 幣！' : '今日已攞！今輪玩完喇！');
      }
    }
    showView('finish');
    const celebrate = document.querySelector('#view-finish .celebrate');
    if (window.KakaCelebrate?.play && celebrate) {
      window.KakaCelebrate.play({ root: celebrate, muted: isMuted() });
    }
  }

  function goPacks() {
    resetQuizSpeech();
    dailyMixMode = false;
    currentPack = null;
    currentFestival = null;
    currentSeason = null;
    showView('packs');
  }

  function openPack(packId) {
    const pack = packMap[packId];
    if (!pack) return;
    dailyMixMode = false;
    currentPack = pack;
    currentFestival = null;
    currentSeason = null;
    resetQuizSpeech();
    renderLearnWall();
    showView('learn');
  }

  function openFestival(festId) {
    const fest = (currentPack?.festivals || []).find((item) => item.id === festId);
    if (!fest) return;
    currentFestival = fest;
    currentSeason = null;
    resetQuizSpeech();
    renderLearnWall();
    showView('learn');
  }

  function openSeason(seasonId) {
    const season = (currentPack?.seasons || []).find((item) => item.id === seasonId);
    if (!season) return;
    currentSeason = season;
    currentFestival = null;
    resetQuizSpeech();
    renderLearnWall();
    showView('learn');
  }

  function goLearn() {
    resetQuizSpeech();
    if (dailyMixMode || !currentPack || currentPack.packId === 'daily-mix') {
      goPacks();
      return;
    }
    renderLearnWall();
    showView('learn');
  }

  function onBack(event) {
    event.preventDefault();
    if (view === 'quiz' || view === 'finish') {
      resetQuizSpeech();
      if (dailyMixMode) {
        goPacks();
        return;
      }
      goLearn();
      return;
    }
    if (view === 'learn') {
      resetQuizSpeech();
      if (currentFestival || currentSeason) {
        currentFestival = null;
        currentSeason = null;
        renderLearnWall();
        showView('learn');
        return;
      }
      goPacks();
      return;
    }
    (window.KakaNav || { goBackOr: (href) => { location.assign(href); } }).goBackOr(HOME_HREF);
  }

  function bind() {
    $('back-link')?.addEventListener('click', onBack);
    $('btn-start-quiz')?.addEventListener('click', startQuiz);
    $('btn-quiz-listen')?.addEventListener('click', () => {
      if (answering) return;
      const q = currentQuestion();
      if (q) speak(q.ask);
    });
    $('btn-quiz-next')?.addEventListener('click', (event) => {
      event.preventDefault();
      skipWhyAndAdvance();
    });
    $('btn-play-again')?.addEventListener('click', () => {
      resetQuizSpeech();
      startQuiz();
    });
    $('btn-back-packs')?.addEventListener('click', goPacks);
    $('btn-back-home')?.addEventListener('click', (event) => {
      event.preventDefault();
      (window.KakaNav || { goBackOr: (href) => { location.assign(href); } }).goBackOr(HOME_HREF);
    });
  }

  speech.warmVoices?.();
  renderPackWall();
  bind();
  showView('packs');

  window.KakaCommonSense = {
    catalog,
    packMap,
    hanLen,
    sampleRound,
    sampleDailyMixRound,
    resolveQuizType,
    currentQuestion,
    getProgress: () => ({
      view,
      packId: currentPack?.packId || null,
      festivalId: currentFestival?.id || null,
      seasonId: currentSeason?.id || null,
      quizIndex,
      correctCount,
      total: quizOrder.length,
      dailyMixMode,
    }),
    startQuiz,
    startDailyMix,
    openPack,
    openFestival,
    openSeason,
    showLearn: goLearn,
    showPacks: goPacks,
    get pack() { return currentPack || packMap['community-heroes'] || {}; },
    get festival() { return currentFestival; },
    get season() { return currentSeason; },
    get careers() { return packItems(currentPack || packMap['community-heroes']); },
    isChoicesLocked: () => choicesLocked,
    isWhyVisible: () => Boolean(whyPending && !$('quiz-why')?.classList.contains('hidden')),
    skipWhy: skipWhyAndAdvance,
    ASK_UNLOCK_MS,
    answerCurrentCorrect() {
      const q = currentQuestion();
      if (!q) return false;
      const btn = findAnswerButton(q, true);
      if (!btn) return false;
      btn.click();
      return true;
    },
    answerCurrentWrong() {
      const q = currentQuestion();
      if (!q) return false;
      const btn = findAnswerButton(q, false);
      if (!btn) return false;
      btn.click();
      return true;
    },
  };
})();
