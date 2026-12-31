/* Classic script — no ES modules (works in sidebar / simple previews). */
(function () {
  if (!window.KakaWords || !window.KakaStorage || !window.KakaSpeech) {
    console.error('KakaLearn: required scripts missing. Check words.js / storage.js / speech.js loaded first.');
    const row = document.querySelector('.btn-row');
    if (row) {
      const msg = document.createElement('p');
      msg.style.cssText = 'color:#FDE68A;font-size:1.1rem;max-width:28ch;margin:12px auto;';
      msg.textContent = '遊戲腳本載入失敗，請用本機伺服器打開（見 README）。';
      row.appendChild(msg);
    }
    return;
  }

// 中文主題／書本封面用裝置原生 Emoji；英文 Phonics 的 OpenMoji helper 保留原狀。
const cover = (e) => (e == null ? '' : String(e));
const { WORDS, DEER_IDS, TOPICS, wordIllustHtml, chineseConnectIllustHtml, isChineseConnectIllustratable, getTopicById, wordsForTopic, oppositePairWords, getOppositeWord, getWordById } = window.KakaWords;
const {
  COIN_MODES,
  coinsTodayMap,
  coinsTodayCount,
  coinsEarnedToday,
  earnCoinForMode,
  getCoinModeForGame,
  loadRoundProgress,
  saveRoundProgress,
  clearRoundProgress,
  recordWordResult,
  isWordMastered,
  summarizeMastery,
  loadState,
  updateState,
  tryEarnStar,
  redeemableCoins,
  todayKey,
  PROFILES,
  PROFILE_IDS,
  setActiveProfile,
  getActiveProfile,
  markTopicPassed,
  isTopicPassed,
  isKeyPassed,
  coinHistory,
  todayActivity,
} = window.KakaStorage;
const {
  warmVoices,
  warmAudio,
  speakTerm,
  speakChar,
  speakThen,
  speakCorrectFeedback,
  speakWordThenEncourage,
  speakRetryFeedback,
  playCorrectCue,
  playTryAgainCue,
  playStarCue,
  playCoinHintCue,
  estimateSpeakMs,
  cancelAllSpeech,
} = window.KakaSpeech;
const KakaMandarin = window.KakaMandarin || null;

function wordSpeakText(word) {
  if (!word) return '';
  if (typeof word === 'string') return word;
  return word.say || word.term;
}

/** @type {ReturnType<typeof loadState>} */
let state = loadState();
let matchRound = null;
let buildRound = null;
let busy = false;
/** @type {string|null} */
let buildSelectedKey = null;
let buildDrag = null;
/** @type {string|null} */
let activeTopicId = null;
/** @type {{ id: string, title: string, wordIds: string[] }|null} 紅橙輯入面揀咗邊本書 */
let activeBook = null;
/** 認字遊戲分類頁入課堂後，返回時回到原來的分類頁。 */
let topicBrowseScreen = 'topics';
/** @type {ReturnType<typeof wordsForTopic>} */
let learnWords = [];
/** @type {{ left: object, right: object }[]} */
let learnPairs = [];
let learnIndex = 0;
/** 相反位置學習頁用成對模式 */
let learnPairMode = false;
/** 普通中文詞語主題用整頁詞語牆；課本仍保留原本讀本流程。 */
let learnWordsOverview = false;
/** 已經睇完最後一張：之後「去玩玩」要留低，即使誤撳「再睇一次」 */
let learnPassedOnce = false;
/** 今輪玩法：listen / match / build */
let playMode = null;
let chainIndex = 0;
let chineseConnectRound = null;
let chineseConnectBusy = false;
let chineseConnectErrorTimer = null;
const CHINESE_CONNECT_TOPIC_IDS = new Set([
  'fruit', 'zoo', 'jobs', 'numbers', 'colors', 'weather', 'nature', 'transport',
  'body', 'sports', 'family', 'food', 'school', 'places', 'home', 'daily',
  'small_animals', 'veg', 'hk_food', 'dino', 'clothes', 'bugs', 'ocean',
  'opposites', 'actions', 'emotions', 'senses',
]);
// 紅輯只開放全書詞語都有清楚配圖的冊；橙輯逐冊檢視後目前十二冊均可玩。
const CHINESE_CONNECT_BOOK_IDS = new Set([
  'rb_yusan', 'rb_xin', 'rb_kuaipao', 'rb_xiaoming',
  'ob_fangzi', 'ob_fei', 'ob_dangao', 'ob_xiezi', 'ob_huijia', 'ob_woxiang',
  'ob_chuanyi', 'ob_huamao', 'ob_zuowan', 'ob_diyi', 'ob_dengyixia', 'ob_feng',
]);
let activeChain = null;
let chainStars = 0;
let sentenceIndex = 0;
let sentencePlaced = [];
// 舊版首頁砌句子資料已停用。所有正式內容由 book-scene-demo.html 的
// data/red-series/sentence-game-data.mjs 提供，避免錯配圖片和句子再次被接回入口。
const SENTENCE_DEMO = [];
const SENTENCE_WORD_TYPES = {
  '小明': 'person', '安安': 'person', '妹妹': 'person', '小狗': 'person',
  '手持': 'verb', '拿着': 'verb', '飛走了': 'verb', '追趕': 'verb', '追着': 'verb', '掛在': 'verb',
  '看見': 'verb', '想要': 'verb', '想吃': 'verb', '進食': 'verb', '品嚐': 'verb', '感到': 'verb', '吃': 'verb', '吃了': 'verb', '吃飽了': 'verb', '寫': 'verb', '分享': 'verb', '跑得': 'verb', '很快': 'other', '快速': 'verb', '奔跑': 'verb', '邀請': 'verb', '睡覺': 'verb',
  '氣球': 'object', '樹上': 'object', '食物': 'object', '蛋糕': 'object', '信': 'object', '水果': 'object', '小鹿': 'person', '冬冬': 'person', '朋友': 'person', '飽足': 'object',
};
const SENTENCE_BOOK_TITLES = [
  ['我的氣球呢？', '🎈'], ['貪吃的安安', '😋'], ['雨傘', '☂️'], ['信', '✉️'],
  ['分果果', '🍎'], ['快跑呀', '🏃'], ['誰在叫', '📣'], ['黃葉', '🍂'],
  ['一束花', '💐'], ['風跟我玩', '🌬️'], ['小明和氣球', '🎈'], ['冬冬請客', '🍽️'],
];
function sentenceWordType(word) { return SENTENCE_WORD_TYPES[word] || 'other'; }
const CHAIN_LIBRARY = [
  ['肥牛烏冬', '冬天', '天氣', '氣球', '球鞋'],
].map((terms) => terms.map((term) => ({ term, emoji: '🔗' })));
CHAIN_LIBRARY[0] = CHAIN_LIBRARY[0].map((item, i) => ({ ...item, emoji: ['🍜', '❄️', '🌤️', '🎈', '👟'][i] }));
/** 今輪答啱嘅字 id（unique；答錯唔計、唔清零） */
const playWonIds = new Set();
/** 聽一聽／配一配：最多 8 個 unique 字；主題少過 8 就全清 */
const MATCH_CAP = 8;
/** 砌一砌：最多 10 個 unique 字；主題少過 10 就全清 */
const BUILD_CAP = 10;

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const RETURN_SCREEN_KEY = 'kaka-return-screen';
const RESTORE_SCREENS = new Set([
  'screen-home',
  'screen-topics',
  'screen-word-games',
  'screen-english-hub',
  'screen-putonghua-hub',
  'screen-story-series',
  'screen-math-galaxy',
  'screen-phonics-topics',
  'screen-progress',
]);
const RESTORE_PARENT = {
  'screen-story-demo': 'screen-story-series',
  'screen-story-play': 'screen-story-series',
  'screen-topic-group': 'screen-topics',
  'screen-books': 'screen-topics',
  'screen-learn': 'screen-topics',
  'screen-play': 'screen-topics',
  'screen-match': 'screen-topics',
  'screen-build': 'screen-topics',
  'screen-chain': 'screen-topics',
  'screen-sentence': 'screen-topics',
  'screen-sentence-landing': 'screen-topics',
  'screen-chinese-connect': 'screen-topics',
};
let pendingReturnScreen = null;
let bootNavApplied = false;

function rememberActiveScreen() {
  try {
    const active = document.querySelector('#app .screen.active');
    const raw = active?.id || '';
    const id = RESTORE_SCREENS.has(raw) ? raw : (RESTORE_PARENT[raw] || '');
    if (id) sessionStorage.setItem(RETURN_SCREEN_KEY, id);
  } catch {
    /* private mode / blocked storage */
  }
}

function consumeReturnScreen() {
  try {
    const id = sessionStorage.getItem(RETURN_SCREEN_KEY);
    sessionStorage.removeItem(RETURN_SCREEN_KEY);
    return id;
  } catch {
    return null;
  }
}

function applyScreenId(id) {
  const openers = {
    'screen-topics': () => openTopics(),
    'screen-english-hub': () => window.KakaPhonics?.openEnglishHub?.(),
    'screen-putonghua-hub': () => openPutonghuaHub(),
    'screen-story-series': () => window.KakaStoryDemo?.open?.(),
    'screen-story-demo': () => window.KakaStoryDemo?.open?.(),
    'screen-home': () => showScreen('home'),
    'screen-math-galaxy': () => window.KakaMath?.openGalaxy?.(),
    'screen-phonics-topics': () => window.KakaPhonics?.openWordTopics?.() || window.KakaPhonics?.openEnglishHub?.(),
    'screen-progress': () => openProgress(),
    'screen-books': () => openTopics(),
    'screen-word-games': () => openWordGames(),
  };
  const open = openers[id];
  if (!open) return false;
  if (!getActiveProfile()) {
    pendingReturnScreen = id;
    showScreen('profiles');
    return true;
  }
  open();
  return true;
}

function navigationType() {
  try {
    return performance.getEntriesByType('navigation')[0]?.type || '';
  } catch {
    return '';
  }
}

function applyLocationHash() {
  const hash = String(location.hash || '').replace(/^#/, '');
  if (hash && applyScreenId(hash)) return true;
  if (bootNavApplied) return false;
  bootNavApplied = true;
  if (navigationType() !== 'back_forward') return false;
  const remembered = consumeReturnScreen();
  return !!(remembered && applyScreenId(remembered));
}

function init() {
  try {
    // 先套用家長揀咗嘅聲，再暖機，唔係第一句會用返自動揀嗰把
    KakaSpeech.setPreferredVoiceURI?.(loadState().voiceURI || null);
    warmVoices();
    bindHome();
    bindTopics();
    bindLearn();
    initChineseConnect();
    bindPlayPick();
    bindWordChain();
    bindSentenceGame();
    bindMatch();
    bindBuild();
    bindPlayFinish();
    bindProfiles();
    bindStarInfo();
    refreshStarUI();
    refreshProfileChrome();
    closeAllModals();
    window.addEventListener('pagehide', rememberActiveScreen);
    window.addEventListener('hashchange', () => applyLocationHash());
    window.addEventListener('pageshow', (event) => {
      if (event.persisted) return;
      applyLocationHash();
    });
  } catch (err) {
    console.error('KakaLearn init failed', err);
  }
}

function closeAllModals() {
  ['#modal-stars'].forEach((sel) => {
    $(sel)?.classList.remove('open');
  });
  hidePlayFinish();
}

function playRoundCap() {
  return playMode === 'build' ? BUILD_CAP : MATCH_CAP;
}

/** 今輪目標：min(上限, 而家主題／書嘅字數) */
function playRoundTarget() {
  const n = enabledWords().length;
  return Math.max(1, Math.min(playRoundCap(), n));
}

function resetPlayRoundProgress() {
  playWonIds.clear();
}

/** 未完成輪次嘅 key：玩法 + 主題 + 書。換主題唔會攞錯進度。 */
function roundKey(mode = playMode) {
  return `${mode}|${activeTopicId || ''}|${activeBook ? activeBook.id : ''}`;
}

function beginPlayRound(mode) {
  playMode = mode;
  resetPlayRoundProgress();
  // 中途走咗返嚟，今輪進度仲喺度（同一日、同一個主題／書）
  const valid = new Set(enabledWords().map((w) => w.id));
  loadRoundProgress(roundKey(mode)).forEach((id) => {
    if (valid.has(id)) playWonIds.add(id);
  });
  hidePlayFinish();
  refreshPlayRoundUI();
}

function refreshPlayRoundUI() {
  const label = `${playWonIds.size}/${playRoundTarget()}`;
  ['#listen-round-progress', '#match-round-progress', '#build-round-progress'].forEach((sel) => {
    const el = $(sel);
    if (el) el.textContent = label;
  });
}

function hidePlayFinish() {
  window.KakaCelebrate?.hide?.();
  const el = $('#play-finish');
  if (el) el.hidden = true;
  busy = false;
}

function showPlayFinish() {
  busy = true;
  // 完成一輪 = 一個 AEON 幣；同一種玩法一日只派一次
  const coin = earnCoinForMode(playMode);
  state = coin.state;
  markTopicPassed(activeTopicId, activeBook ? activeBook.id : null);
  refreshStarUI();

  const el = $('#play-finish');
  if (el) el.hidden = false;
  const msg = $('#play-finish-msg');
  const line = coin.gained
    ? '今輪玩完喇！攞到一個 AEON 幣！'
    : '今輪玩完喇！你好叻呀！呢個玩法今日嘅幣已經攞咗，試下第二個玩法啦';
  if (msg) msg.textContent = line;
  showStarBurst();
  if (window.KakaCelebrate?.play) {
    window.KakaCelebrate.play({ root: el, muted: state.muted });
  } else {
    playStarCue({ muted: state.muted });
    if (coin.gained) playCoinHintCue({ muted: state.muted });
    speakTerm(coin.gained ? '今輪玩完喇！攞到一個 AEON 幣！' : '今輪玩完喇！你好叻呀！', {
      muted: state.muted,
      rate: 0.92,
      pitch: 1.08,
      delayMs: 180,
    });
  }
}

function bindPlayFinish() {
  const again = $('#btn-play-again');
  if (again) {
    again.onclick = () => {
      hidePlayFinish();
      if (playMode === 'match') startMatchMode();
      else if (playMode === 'build') startBuildMode();
      else openPlayPick();
    };
  }
  const topics = $('#btn-play-topics');
  if (topics) {
    topics.onclick = () => {
      hidePlayFinish();
      playMode = null;
      resetPlayRoundProgress();
      if (activeBook) {
        const topic = getTopicById(activeTopicId);
        if (topic) {
          openBookPicker(topic);
          return;
        }
      }
      returnToTopicBrowse();
    };
  }
}

/** 答啱先記 unique 字；答錯唔計、唔清零。回傳係咪已經完一輪。 */
function notePlayCorrect(wordId, mode = 'recognition') {
  if (wordId) {
    playWonIds.add(wordId);
    recordWordResult(wordId, true, mode);
  }
  refreshPlayRoundUI();
  const leftover = enabledWords().filter((w) => !playWonIds.has(w.id));
  const done = playWonIds.size >= playRoundTarget() || leftover.length === 0;
  if (done) {
    clearRoundProgress(roundKey());
  } else {
    saveRoundProgress(roundKey(), playWonIds);
  }
  return done;
}

function afterPlayCorrect(wordId, nextRoundFn, nextMs, mode = 'recognition') {
  const roundDone = notePlayCorrect(wordId, mode);
  awardStar().then(() => {
    if (roundDone) {
      setTimeout(() => showPlayFinish(), nextMs);
    } else {
      setTimeout(() => nextRoundFn(), nextMs);
    }
  });
}

function startMatchMode(ev) {
  if (ev) ev.preventDefault();
  if (!activeTopicId) {
    showScreen('topics');
    return;
  }
  closeAllModals();
  beginPlayRound('match');
  showScreen('match');
  startMatchRound();
}

function startBuildMode(ev) {
  if (ev) ev.preventDefault();
  if (!activeTopicId) {
    showScreen('topics');
    return;
  }
  closeAllModals();
  beginPlayRound('build');
  showScreen('build');
  startBuildRound();
}

function openPutonghuaHub() {
  $$('.screen').forEach((el) => el.classList.remove('active'));
  $('#screen-putonghua-hub')?.classList.add('active');
  window.KakaStarFx?.hideRanger?.();
}

function bindHome() {
  const startBtn = $('#btn-start-topics');
  if (startBtn) startBtn.onclick = (ev) => {
    if (ev) ev.preventDefault();
    closeAllModals();
    openTopics();
  };

  $('#btn-start-putonghua')?.addEventListener('click', (ev) => {
    if (ev) ev.preventDefault();
    closeAllModals();
    openPutonghuaHub();
  });
  $('#btn-back-putonghua-home')?.addEventListener('click', () => showScreen('home'));

  window.KakaLearn = Object.assign(window.KakaLearn || {}, {
    startMatch: startMatchMode,
    startBuild: startBuildMode,
    goHome: () => showScreen('home'),
    openPutonghuaHub,
    applyLocationHash,
    openTopics,
    refreshRewards: refreshStarUI,
    playRoundTarget,
    playRoundCap,
    getPlayProgress: () => ({
      mode: playMode,
      won: [...playWonIds],
      target: playRoundTarget(),
      busy,
    }),
    getLearnProgress: () => ({
      index: learnIndex,
      length: learnDeckLength(),
      passedOnce: learnPassedOnce,
      finishHidden: Boolean($('#learn-finish-row')?.hidden),
    }),
  });

  $('#btn-home-progress')?.addEventListener('click', () => openProgress());
  $('#btn-switch-profile')?.addEventListener('click', () => openProfilePick());
  $('#home-profile-chip')?.addEventListener('click', () => openProgress());
  const cheerHome = () => {
    const poster = $('#home-hero-poster');
    poster?.classList.add('is-cheering');
    setTimeout(() => poster?.classList.remove('is-cheering'), 420);
    window.KakaSpeech?.unlockSpeech?.();
    const lines = [
      '哈囉！歡迎嚟到卡卡學習樂園，今日你想玩邊一科呀？',
      '卡卡加油！玩完遊戲仲可以儲星星同金幣㗎！',
      '今日一齊開心學中文、英文、數學同常識啦！',
    ];
    const line = lines[Math.floor(Math.random() * lines.length)];
    window.KakaSpeech?.speakTerm?.(line, { muted: Boolean(window.KakaStorage?.loadState?.()?.muted), lang: 'zh-HK', rate: 0.94 });
  };
  $('#btn-home-cheer')?.addEventListener('click', cheerHome);
  $('#home-hero-poster')?.addEventListener('click', cheerHome);
  $('#btn-home-quick-play')?.addEventListener('click', () => {
    const today = window.KakaStorage?.loadState?.()?.coinsToday || {};
    if (!today.listen && !today.match && !today.build) {
      $('#btn-start-topics')?.click();
    } else if (!today['common-sense-daily-mix']) {
      window.location.assign('./common-sense.html?v=cs-packs');
    } else {
      $('#btn-start-english')?.click();
    }
  });
}

function openWordGames() {
  topicBrowseScreen = 'wordGames';
  renderTopics();
  showScreen('wordGames');
  refreshStarUI();
}

function returnToTopicBrowse() {
  activeBook = null;
  renderTopics();
  showScreen(topicBrowseScreen === 'wordGames' ? 'wordGames' : 'topics');
  refreshStarUI();
}

function bindTopics() {
  const back = $('#btn-back-topics');
  if (back) back.onclick = () => showScreen('home');
  const backBooks = $('#btn-back-books');
  if (backBooks) backBooks.onclick = () => returnToTopicBrowse();
  $('#btn-back-word-games')?.addEventListener('click', () => openTopics());
  $$('#screen-topics [data-open-word-games]').forEach((el) => {
    el.addEventListener('click', () => openWordGames());
  });
}

function bindLearn() {
  const back = $('#btn-back-learn');
  if (back) back.onclick = () => {
    if (activeBook) {
      const topic = getTopicById(activeTopicId);
      if (topic) openBookPicker(topic);
      return;
    }
    returnToTopicBrowse();
  };
  const stage = $('#learn-stage');
  if (stage) stage.onclick = () => speakCurrentLearn();
  const pairLeft = $('#learn-pair-left');
  const pairRight = $('#learn-pair-right');
  if (pairLeft) {
    pairLeft.onclick = () => {
      if (!learnPairMode || !learnPairs[learnIndex]) return;
      state = loadState();
      speakTerm(wordSpeakText(learnPairs[learnIndex].left), { muted: state.muted });
    };
  }
  if (pairRight) {
    pairRight.onclick = () => {
      if (!learnPairMode || !learnPairs[learnIndex]) return;
      state = loadState();
      speakTerm(wordSpeakText(learnPairs[learnIndex].right), { muted: loadState().muted });
    };
  }
  const prev = $('#btn-learn-prev');
  const next = $('#btn-learn-next');
  if (prev) prev.onclick = () => stepLearn(-1);
  if (next) next.onclick = () => stepLearn(1);
  const play = $('#btn-learn-play');
  if (play) play.onclick = () => openPlayPick();
  const wordsGrid = $('#learn-words-grid');
  if (wordsGrid) {
    wordsGrid.addEventListener('click', (event) => {
      const card = event.target.closest('[data-learn-word-id]');
      if (!card || !wordsGrid.contains(card)) return;
      const word = learnWords.find((entry) => entry.id === card.dataset.learnWordId);
      if (!word) return;
      state = loadState();
      if (chineseVoiceMode() === 'cmn') {
        playMandarinWord(word, state.muted);
      } else {
        stopMandarinAudio();
        speakTerm(wordSpeakText(word), { muted: state.muted });
      }
    });
  }
  $$('[data-chinese-voice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const voice = btn.dataset.chineseVoice === 'cmn' ? 'cmn' : 'yue';
      if (voice === chineseVoiceMode()) return;
      stopMandarinAudio();
      cancelAllSpeech?.();
      state = updateState({ chineseVoice: voice });
      if (learnWordsOverview) renderChineseWordWall();
    });
  });
}

/** 中文詞語牆讀音：每個小朋友各自記住揀咗粵語定普通話。 */
function chineseVoiceMode() {
  return KakaMandarin && loadState().chineseVoice === 'cmn' ? 'cmn' : 'yue';
}

let mandarinAudio = null;

function stopMandarinAudio() {
  if (!mandarinAudio) return;
  mandarinAudio.pause();
  mandarinAudio.removeAttribute('src');
  mandarinAudio.load();
}

function setWordWallHint(text) {
  const hint = $('#learn-words-hint');
  if (hint) hint.textContent = text;
}

/** 普通話只播預錄音檔；播唔到就提示再撳，唔會偷偷用粵語 TTS 代替。 */
function playMandarinWord(word, muted) {
  cancelAllSpeech?.();
  if (muted || !KakaMandarin) return;
  if (!mandarinAudio) {
    mandarinAudio = new Audio();
    mandarinAudio.preload = 'auto';
  }
  mandarinAudio.pause();
  mandarinAudio.src = KakaMandarin.audioSrc(word);
  mandarinAudio.currentTime = 0;
  const failed = () => setWordWallHint('普通話錄音暫時播唔到，請再撳一次。');
  mandarinAudio.onerror = failed;
  const playing = mandarinAudio.play();
  if (playing && typeof playing.catch === 'function') {
    playing.catch((err) => {
      if (err && err.name !== 'AbortError') failed();
    });
  }
}

function bindPlayPick() {
  const back = $('#btn-back-play');
  if (back) back.onclick = () => {
    if (activeBook) {
      openBook(activeBook.id);
      return;
    }
    openLearn(activeTopicId);
  };
  const matchBtn = $('#btn-mode-match');
  const buildBtn = $('#btn-mode-build');
  if (matchBtn) {
    matchBtn.hidden = true;
    matchBtn.onclick = startMatchMode;
  }
  if (buildBtn) buildBtn.onclick = startBuildMode;
  const connectBtn = $('#btn-mode-chinese-connect');
  if (connectBtn) connectBtn.onclick = startChineseConnectMode;
}

/** 水果／動物園試點：入口及畫面由本檔建立，避免改動共享 HTML。 */
function initChineseConnect() {
  const app = $('#app');
    const choices = $('#screen-play .play-choices') || $('.play-choices');
  if (!app || !choices || $('#screen-chinese-connect')) return;

  const entry = document.createElement('button');
  entry.type = 'button';
  entry.id = 'btn-mode-chinese-connect';
  entry.className = 'play-mode-card play-mode-match';
  entry.setAttribute('aria-label', '連一連，配對圖片和詞語');
  entry.innerHTML = `
    <span class="play-mode-preview" aria-hidden="true">
      <span class="play-preview-icon">🔗</span>
      <span class="play-preview-chars"><span>🍎</span><span class="is-glow">蘋果</span><span>🍌</span></span>
    </span>
    <span class="play-mode-copy"><span class="play-mode-title">連一連</span><span class="play-mode-blurb">左右配對圖片和詞語</span></span>`;
  choices.prepend(entry);

  const screen = document.createElement('section');
  screen.id = 'screen-chinese-connect';
  screen.className = 'screen';
  screen.setAttribute('aria-label', '中文連一連配對遊戲');
  screen.style.overflowY = 'auto';
  screen.style.overscrollBehavior = 'contain';
  screen.innerHTML = `
    <div class="game-header">
      <button type="button" class="btn btn-ghost" id="btn-back-chinese-connect">← 玩法</button>
      <h1 id="chinese-connect-title">連一連</h1>
      <div class="star-panel" style="min-height:56px;padding:8px 12px"><span class="star-icon">★</span><span class="star-meta"><strong class="stars-today-inline">0/10</strong></span></div>
    </div>
    <p class="section-lead" id="chinese-connect-instruction">先看左邊圖片，再找右邊相同的詞語。完成這個主題所有詞語，可得一粒星。</p>
    <div class="connect-prompt"><p class="feedback" id="chinese-connect-feedback" aria-live="polite">本輪配對 0/3</p><span class="connect-prompt-note" id="chinese-connect-progress">主題進度 0/0 · 第 1/1 輪</span></div>
    <div class="connect-board" id="chinese-connect-board">
      <svg class="connect-lines" id="chinese-connect-lines" aria-hidden="true"></svg>
      <section class="connect-column" aria-label="圖片"><h2>圖片</h2><div class="connect-card-list" id="chinese-connect-pictures"></div></section>
      <section class="connect-column" aria-label="詞語"><h2>詞語</h2><div class="connect-card-list" id="chinese-connect-words"></div></section>
    </div>
    <div class="btn-row" id="chinese-connect-finish" hidden data-celebrate-actions>
      <p class="feedback ok" id="chinese-connect-finish-message" aria-live="polite"></p>
      <button type="button" class="btn" id="btn-chinese-connect-next" hidden>下一輪</button>
      <button type="button" class="btn" id="btn-chinese-connect-again" hidden>再玩一次</button>
      <button type="button" class="btn btn-secondary" id="btn-chinese-connect-back">返回玩法</button>
    </div>`;
  app.appendChild(screen);

  $('#btn-back-chinese-connect').onclick = () => leaveChineseConnect();
  $('#btn-chinese-connect-back').onclick = () => leaveChineseConnect();
  $('#btn-chinese-connect-again').onclick = () => startChineseConnectMode();
  $('#btn-chinese-connect-next').onclick = () => advanceChineseConnectRound();
  window.addEventListener('resize', () => {
    if ($('#screen-chinese-connect')?.classList.contains('active')) {
      layoutChineseConnectBoard();
      drawChineseConnectLines();
    }
  });
}

function leaveChineseConnect() {
  if (chineseConnectErrorTimer) clearTimeout(chineseConnectErrorTimer);
  chineseConnectErrorTimer = null;
  chineseConnectBusy = false;
  chineseConnectRound = null;
  openPlayPick();
}

function startChineseConnectMode() {
  const topic = getTopicById(activeTopicId);
  const playable = CHINESE_CONNECT_TOPIC_IDS.has(activeTopicId)
    || (activeBook && CHINESE_CONNECT_BOOK_IDS.has(activeBook.id));
  if (!topic || !playable) {
    openPlayPick();
    return;
  }
  const pool = enabledWords().filter(isChineseConnectIllustratable);
  if (!pool.length) {
    console.error(`Chinese connect topic has no playable words: ${activeTopicId}`);
    return;
  }
  playMode = 'chineseConnect';
  chineseConnectBusy = false;
  if (chineseConnectErrorTimer) clearTimeout(chineseConnectErrorTimer);
  chineseConnectErrorTimer = null;
  $('#chinese-connect-title').textContent = `${topic.title}・連一連`;
  $('#chinese-connect-finish').hidden = true;
  $('#chinese-connect-instruction').textContent = '先看左邊圖片，再找右邊相同的詞語。';
  const feedback = $('#chinese-connect-feedback');
  feedback.className = 'feedback';
  feedback.textContent = '本輪配對 0/3';
  chineseConnectRound = {
    topicId: activeTopicId,
    topicWords: pool,
    rounds: splitChineseConnectRounds(pool),
    roundIndex: 0,
    board: [],
    matchedIds: new Set(),
    selectedPictureId: null,
    selectedWordId: null,
    topicStarAwarded: false,
  };
  showScreen('chineseConnect');
  showChineseConnectRound(0);
}

function splitChineseConnectRounds(words) {
  const total = words.length;
  // Smaller topics stay gentle; larger topics use up to five pairs per turn.
  // This gives 12 words = 4 turns and 15 words = 3 turns, as requested.
  const preferredSize = total <= 12 ? 3 : total < 15 ? 4 : 5;
  const roundCount = Math.ceil(total / preferredSize);
  const baseSize = Math.floor(total / roundCount);
  const extra = total % roundCount;
  const rounds = [];
  let offset = 0;
  for (let index = 0; index < roundCount; index += 1) {
    const size = baseSize + (index < extra ? 1 : 0);
    rounds.push(words.slice(offset, offset + size));
    offset += size;
  }
  return rounds;
}

function showChineseConnectRound(index) {
  const round = chineseConnectRound;
  if (!round || index < 0 || index >= round.rounds.length) return;
  round.roundIndex = index;
  round.board = round.rounds[index];
  round.matchedIds = new Set();
  round.selectedPictureId = null;
  round.selectedWordId = null;
  const feedback = $('#chinese-connect-feedback');
  feedback.className = 'feedback';
  feedback.textContent = `本輪配對 0/${round.board.length}`;
  $('#chinese-connect-finish').hidden = true;
  renderChineseConnectBoard();
}

function advanceChineseConnectRound() {
  const round = chineseConnectRound;
  if (!round || round.roundIndex >= round.rounds.length - 1) return;
  showChineseConnectRound(round.roundIndex + 1);
}

function renderChineseConnectBoard() {
  const round = chineseConnectRound;
  const pictureBox = $('#chinese-connect-pictures');
  const wordBox = $('#chinese-connect-words');
  const board = $('#chinese-connect-board');
  if (!round || !pictureBox || !wordBox || !board) return;
  pictureBox.innerHTML = '';
  wordBox.innerHTML = '';

  shuffle(round.board).forEach((word) => {
    const item = document.createElement('article');
    item.className = 'connect-item';
    const picture = document.createElement('button');
    picture.type = 'button';
    picture.className = 'connect-picture-main';
    picture.dataset.id = word.id;
    picture.setAttribute('aria-label', `圖片：${word.term}`);
    picture.setAttribute('aria-pressed', String(round.selectedPictureId === word.id));
    picture.disabled = round.matchedIds.has(word.id);
    picture.innerHTML = chineseConnectIllustHtml(word);
    picture.onclick = () => chooseChineseConnectCard('picture', word.id);

    const audio = document.createElement('button');
    audio.type = 'button';
    audio.className = 'connect-audio';
    audio.textContent = '🔊';
    audio.setAttribute('aria-label', `聽詞語：${word.term}`);
    audio.onclick = (event) => {
      event.preventDefault();
      event.stopPropagation();
      speakTerm(wordSpeakText(word), { muted: loadState().muted });
    };
    item.append(picture, audio);
    pictureBox.appendChild(item);
  });

  shuffle(round.board).forEach((word) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'connect-word-card';
    card.dataset.id = word.id;
    card.textContent = word.term;
    card.setAttribute('aria-label', `詞語：${word.term}`);
    card.setAttribute('aria-pressed', String(round.selectedWordId === word.id));
    card.disabled = round.matchedIds.has(word.id);
    card.onclick = () => chooseChineseConnectCard('word', word.id);
    wordBox.appendChild(card);
  });
  updateChineseConnectSelection();
  updateChineseConnectProgress();
  layoutChineseConnectBoard();
  requestAnimationFrame(drawChineseConnectLines);
}

function layoutChineseConnectBoard() {
  const board = $('#chinese-connect-board');
  if (!board) return;
  const count = chineseConnectRound?.board.length || 1;
  const rowRule = window.matchMedia('(max-width: 640px)').matches
    ? `repeat(${count}, minmax(66px, 1fr))`
    : `repeat(${count}, minmax(0, 1fr))`;
  $('#chinese-connect-pictures').style.gridTemplateRows = rowRule;
  $('#chinese-connect-words').style.gridTemplateRows = rowRule;
  if (window.matchMedia('(max-width: 640px)').matches) {
    // Respect the existing mobile one-column layout so each round stays legible.
    board.style.height = 'auto';
    board.style.gridTemplateColumns = '';
  } else {
    board.style.height = `clamp(400px, ${Math.min(86, 48 + count * 8)}vh, 760px)`;
    board.style.gridTemplateColumns = 'minmax(0, 1.22fr) minmax(0, 1fr)';
  }
}

function chooseChineseConnectCard(kind, id) {
  const round = chineseConnectRound;
  if (!round || chineseConnectBusy || round.matchedIds.has(id)) return;
  const key = kind === 'picture' ? 'selectedPictureId' : 'selectedWordId';
  round[key] = round[key] === id ? null : id;
  updateChineseConnectSelection();
  if (round.selectedPictureId && round.selectedWordId) checkChineseConnectPair();
}

function updateChineseConnectSelection() {
  const round = chineseConnectRound;
  if (!round) return;
  $('#chinese-connect-pictures')?.querySelectorAll('[data-id]').forEach((card) => {
    const matched = round.matchedIds.has(card.dataset.id);
    const selected = card.dataset.id === round.selectedPictureId && !matched;
    card.classList.toggle('is-selected', selected);
    card.classList.toggle('is-matched', matched);
    card.setAttribute('aria-pressed', String(selected));
  });
  $('#chinese-connect-words')?.querySelectorAll('[data-id]').forEach((card) => {
    const matched = round.matchedIds.has(card.dataset.id);
    const selected = card.dataset.id === round.selectedWordId && !matched;
    card.classList.toggle('is-selected', selected);
    card.classList.toggle('is-matched', matched);
    card.setAttribute('aria-pressed', String(selected));
  });
}

function updateChineseConnectProgress() {
  const round = chineseConnectRound;
  const count = round?.board.length || 0;
  const matched = round?.matchedIds.size || 0;
  const completedBefore = round
    ? round.rounds.slice(0, round.roundIndex).reduce((sum, words) => sum + words.length, 0)
    : 0;
  const progress = $('#chinese-connect-progress');
  const feedback = $('#chinese-connect-feedback');
  if (progress && round) {
    progress.textContent = `主題進度 ${completedBefore + matched}/${round.topicWords.length} · 第 ${round.roundIndex + 1}/${round.rounds.length} 輪`;
  }
  if (feedback && !feedback.classList.contains('retry') && !feedback.classList.contains('ok')) {
    feedback.textContent = `本輪配對 ${matched}/${count}`;
  }
}

function checkChineseConnectPair() {
  const round = chineseConnectRound;
  if (!round || chineseConnectBusy) return;
  const pictureId = round.selectedPictureId;
  const wordId = round.selectedWordId;
  if (!pictureId || !wordId) return;
  const picture = $(`#chinese-connect-pictures [data-id="${pictureId}"]`);
  const word = $(`#chinese-connect-words [data-id="${wordId}"]`);
  const feedback = $('#chinese-connect-feedback');
  if (pictureId !== wordId) {
    chineseConnectBusy = true;
    picture?.classList.add('is-wrong');
    word?.classList.add('is-wrong');
    if (feedback) {
      feedback.textContent = '差少少，再試一次。';
      feedback.className = 'feedback retry';
    }
    playTryAgainCue({ muted: loadState().muted });
    chineseConnectErrorTimer = setTimeout(() => {
      chineseConnectErrorTimer = null;
      chineseConnectBusy = false;
      picture?.classList.remove('is-wrong');
      word?.classList.remove('is-wrong');
      round.selectedPictureId = null;
      round.selectedWordId = null;
      feedback.className = 'feedback';
      updateChineseConnectSelection();
      updateChineseConnectProgress();
    }, 650);
    return;
  }

  const item = round.board.find((entry) => entry.id === pictureId);
  if (!item) return;
  round.matchedIds.add(item.id);
  round.selectedPictureId = null;
  round.selectedWordId = null;
  recordWordResult(item.id, true);
  if (feedback) {
    feedback.textContent = '配對成功！';
    feedback.className = 'feedback ok';
  }
  updateChineseConnectSelection();
  updateChineseConnectProgress();
  drawChineseConnectLines();
  speakTerm(wordSpeakText(item), { muted: loadState().muted });
  if (round.matchedIds.size === round.board.length) finishChineseConnectRound();
  else setTimeout(() => {
    if (feedback && chineseConnectRound === round && feedback.classList.contains('ok')) feedback.className = 'feedback';
    updateChineseConnectProgress();
  }, 650);
}

function drawChineseConnectLines() {
  const board = $('#chinese-connect-board');
  const svg = $('#chinese-connect-lines');
  const round = chineseConnectRound;
  if (!board || !svg || !round || window.matchMedia('(max-width: 640px)').matches) {
    if (svg) svg.innerHTML = '';
    return;
  }
  const rect = board.getBoundingClientRect();
  svg.setAttribute('viewBox', `0 0 ${Math.max(1, rect.width)} ${Math.max(1, rect.height)}`);
  svg.innerHTML = [...round.matchedIds].map((id) => {
    const picture = $(`#chinese-connect-pictures [data-id="${id}"]`);
    const word = $(`#chinese-connect-words [data-id="${id}"]`);
    if (!picture || !word) return '';
    const a = picture.getBoundingClientRect();
    const b = word.getBoundingClientRect();
    return `<line class="connect-line" x1="${a.right - rect.left}" y1="${a.top + a.height / 2 - rect.top}" x2="${b.left - rect.left}" y2="${b.top + b.height / 2 - rect.top}"></line>`;
  }).join('');
}

function finishChineseConnectRound() {
  const round = chineseConnectRound;
  if (!round || round.matchedIds.size !== round.board.length || round.finishedRoundIndex === round.roundIndex) return;
  round.finishedRoundIndex = round.roundIndex;
  const isTopicComplete = round.roundIndex === round.rounds.length - 1;
  const remaining = round.topicWords.length - round.rounds
    .slice(0, round.roundIndex + 1)
    .reduce((sum, words) => sum + words.length, 0);
  $('#chinese-connect-finish-message').textContent = isTopicComplete
    ? `全部 ${round.topicWords.length} 個詞語完成！獲得一粒星！`
    : `第 ${round.roundIndex + 1}/${round.rounds.length} 輪完成！還有 ${remaining} 個詞語。`;
  $('#chinese-connect-feedback').textContent = '全部配對成功！';
  $('#chinese-connect-feedback').className = 'feedback ok';
  $('#btn-chinese-connect-next').hidden = isTopicComplete;
  $('#btn-chinese-connect-again').hidden = !isTopicComplete;
  const revealFinish = () => {
    if (chineseConnectRound !== round) return;
    $('#chinese-connect-finish').hidden = false;
  };
  if (isTopicComplete && !round.topicStarAwarded) {
    round.topicStarAwarded = true;
    markTopicPassed(activeTopicId, activeBook ? activeBook.id : null);
    awardStar().then(() => {
      if (chineseConnectRound !== round) return;
      showStarBurst();
      if (window.KakaCelebrate?.play) {
        window.KakaCelebrate.play({
          muted: loadState().muted,
          actions: $('#chinese-connect-finish'),
        }).then(revealFinish);
      } else {
        revealFinish();
      }
    });
  } else {
    revealFinish();
  }
}

function showScreen(name) {
  hidePlayFinish();
  stopMandarinAudio();
  $$('.screen').forEach((el) => el.classList.remove('active'));
  const map = {
    profiles: '#screen-profiles',
    home: '#screen-home',
    progress: '#screen-progress',
    topics: '#screen-topics',
    wordGames: '#screen-word-games',
    books: '#screen-books',
    learn: '#screen-learn',
    play: '#screen-play',
    chineseConnect: '#screen-chinese-connect',
    match: '#screen-match',
    build: '#screen-build',
    chain: '#screen-chain',
    sentence: '#screen-sentence',
    sentenceLanding: '#screen-sentence-landing',
  };
  $(map[name])?.classList.add('active');
  if (['match', 'build', 'chain', 'sentence', 'chineseConnect'].includes(name)) {
    window.KakaStarFx?.mountPlayScreen?.($(map[name]));
    refreshStarUI();
  } else {
    window.KakaStarFx?.hideRanger?.();
    if (name === 'home' || name === 'topics' || name === 'wordGames' || name === 'play' || name === 'progress') {
      refreshStarUI();
      refreshProfileChrome();
    }
  }
}

function renderWordChain() {
  const chain = activeChain;
  if (!chain) return;
  const board = $('#chain-board');
  const options = $('#chain-options');
  const lead = $('#chain-lead');
  const progress = $('#chain-progress');
  if (!board || !options) return;
  board.innerHTML = '';
  chain.slice(0, chainIndex + 1).forEach((item, index) => {
    if (index) {
      const arrow = document.createElement('span');
      arrow.className = 'chain-arrow';
      arrow.textContent = '→';
      board.appendChild(arrow);
    }
    const card = document.createElement('div');
    card.className = 'chain-card' + (index === chainIndex ? ' is-current' : '');
    const chars = Array.from(item.term).map((ch, charIndex) => {
      const isJoin = (index < chainIndex && charIndex === item.term.length - 1) ||
        (index > 0 && charIndex === 0);
      return `<span class="chain-char${isJoin ? ' chain-shared' : ''}">${ch}</span>`;
    }).join('');
    card.innerHTML = `<span class="chain-emoji" aria-hidden="true">${item.emoji}</span><strong class="chain-term">${chars}</strong>`;
    board.appendChild(card);
  });
  if (chainIndex < chain.length - 1) {
    const slot = document.createElement('div');
    slot.className = 'chain-drop-slot';
    slot.textContent = '拖到呢度';
    slot.setAttribute('aria-label', '將下一個詞拖到這裡');
    slot.addEventListener('dragover', (ev) => {
      ev.preventDefault();
      slot.classList.add('is-over');
    });
    slot.addEventListener('dragleave', () => slot.classList.remove('is-over'));
    slot.addEventListener('drop', (ev) => {
      ev.preventDefault();
      slot.classList.remove('is-over');
      const id = ev.dataTransfer?.getData('text/plain');
      const item = window.__kakaChainDragItem;
      if (id === 'correct' || item === chain[chainIndex + 1]) advanceWordChain();
      else showChainRetry();
      window.__kakaChainDragItem = null;
    });
    board.appendChild(slot);
  }
  if (chainIndex > 0) {
    board.classList.remove('chain-collision');
    void board.offsetWidth;
    board.classList.add('chain-collision');
    setTimeout(() => board.classList.remove('chain-collision'), 900);
  }
  progress.textContent = `${chainIndex + 1}/${chain.length}`;
  if (chainIndex >= chain.length - 1) {
    lead.textContent = '完成喇！同一個字，放入不同詞語會有不同意思。';
    options.innerHTML = '';
    const done = document.createElement('p');
    done.className = 'chain-done';
    const coin = earnCoinForMode(getCoinModeForGame('chain'));
    done.textContent = coin.gained
      ? '好叻！詞語鏈完成，今日「砌一砌」幣位已亮起！'
      : '好叻！詞語鏈完成（共用今日「砌一砌」幣位）。';
    options.appendChild(done);
    speakTerm(chain[chainIndex].term, { muted: loadState().muted });
    chainStars = 1;
    const reward = $('#chain-reward-stars');
    if (reward) reward.textContent = `${chainStars} / 1`;
    state = tryEarnStar().state;
    state = coin.state;
    refreshStarUI();
    const screen = $('#screen-chain');
    window.KakaStarFx?.mountPlayScreen?.(screen);
    window.KakaStarFx?.flyStarFromRanger?.(screen, () => refreshStarUI());
    const restartRow = $('.chain-actions');
    if (window.KakaCelebrate?.play && restartRow) {
      window.KakaCelebrate.play({
        muted: loadState().muted,
        actions: restartRow,
      });
    }
    return;
  }
  const next = activeChain[chainIndex + 1];
  const first = next.term.slice(0, 1);
  lead.textContent = `下一個詞，要由「${first}」字開始`;
  options.innerHTML = '';
  const distractors = [
    { term: '月亮', emoji: '🌙' },
    { term: '小狗', emoji: '🐶' },
    { term: '花朵', emoji: '🌸' },
    { term: '烏冬', emoji: '🍜' },
    { term: '冬眠', emoji: '🐻' },
    { term: '大風', emoji: '🌬️' },
  ].filter((item) => item.term !== next.term && item.term.slice(0, 1) !== first);
  shuffle([next, ...distractors.slice(0, 5)]).forEach((item) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'chain-option';
    button.draggable = true;
    button.addEventListener('dragstart', (ev) => {
      window.__kakaChainDragItem = item;
      ev.dataTransfer?.setData('text/plain', item === next ? 'correct' : 'wrong');
      button.classList.add('is-dragging');
    });
    button.addEventListener('dragend', () => {
      button.classList.remove('is-dragging');
      window.__kakaChainDragItem = null;
    });
    button.innerHTML = `<span class="chain-option-emoji" aria-hidden="true">${item.emoji}</span><strong>${item.term}</strong><small>由「${item.term.slice(0, 1)}」開始</small>`;
    button.onclick = () => {
      if (item !== next) return showChainRetry();
      advanceWordChain();
    };
    options.appendChild(button);
  });
}

function showChainRetry() {
  const next = activeChain[chainIndex + 1];
  const feedback = $('#chain-feedback');
  if (feedback) {
    feedback.textContent = `再試吓：要搵由「${next.term.slice(0, 1)}」開始嘅詞。`;
    feedback.className = 'feedback retry';
  }
  playTryAgainCue({ muted: loadState().muted });
}

function advanceWordChain() {
  const next = activeChain[chainIndex + 1];
  chainIndex += 1;
  playCorrectCue({ muted: loadState().muted });
  speakTerm(next.term, { muted: loadState().muted });
  renderWordChain();
}

function openWordChain() {
  chainIndex = 0;
  chainStars = 0;
  activeChain = CHAIN_LIBRARY[Math.floor(Math.random() * CHAIN_LIBRARY.length)];
  showScreen('chain');
  renderWordChain();
  speakTerm(activeChain[0].term, { muted: loadState().muted });
}

function bindWordChain() {
  $('#btn-mode-chain')?.addEventListener('click', openWordChain);
  $('#btn-back-chain')?.addEventListener('click', () => showScreen('play'));
  $('#btn-chain-restart')?.addEventListener('click', openWordChain);
  $('#btn-start-chain')?.addEventListener('click', openWordChain);
}

function renderSentenceGame() {
  const item = SENTENCE_DEMO[sentenceIndex];
  const scene = $('#sentence-scene');
  const slots = $('#sentence-slots');
  const pool = $('#sentence-pool');
  const progress = $('#sentence-progress');
  const submit = $('#btn-sentence-submit');
  if (!item || !scene || !slots || !pool) return;
  if (submit) submit.disabled = sentencePlaced.length !== item.sentence.length;
  scene.innerHTML = `<img src="${item.image}" alt="故事第 ${item.panel} 格" loading="eager" /><span class="sentence-panel-label">第 ${item.panel} 格</span>`;
  progress.textContent = `${sentenceIndex + 1}/${SENTENCE_DEMO.length}`;
  slots.innerHTML = '';
  item.sentence.forEach((word, index) => {
    const slot = document.createElement('div');
    slot.className = 'sentence-slot' + (sentencePlaced[index] ? ' is-filled' : '');
    slot.dataset.index = String(index);
    slot.textContent = sentencePlaced[index] || '？';
    slot.addEventListener('dragover', (ev) => ev.preventDefault());
    slot.addEventListener('drop', (ev) => {
      ev.preventDefault();
      const word = ev.dataTransfer?.getData('text/plain');
      placeSentenceWord(word, index);
    });
    slots.appendChild(slot);
  });
  pool.innerHTML = '';
  shuffle(item.sentence.map((word) => ({ word, correct: true })).concat([{ word: '小狗' }, { word: '睡覺' }]))
    .filter((entry) => !sentencePlaced.includes(entry.word))
    .forEach((entry) => {
      const card = document.createElement('button');
      card.type = 'button';
      const type = sentenceWordType(entry.word);
      card.className = `sentence-card sentence-card-${type}`;
      card.draggable = true;
      card.innerHTML = `<span>${entry.word}</span><small>${type === 'person' ? '人物' : type === 'verb' ? '動作' : type === 'object' ? '物件' : '詞語'}</small>`;
      card.addEventListener('dragstart', (ev) => ev.dataTransfer?.setData('text/plain', entry.word));
      card.addEventListener('click', () => placeSentenceWord(entry.word, sentencePlaced.length));
      pool.appendChild(card);
    });
}

function placeSentenceWord(word, index) {
  const item = SENTENCE_DEMO[sentenceIndex];
  if (!word || index !== sentencePlaced.length) return;
  sentencePlaced.push(word);
  renderSentenceGame();
  speakTerm(word, { muted: loadState().muted });
}

function submitSentence() {
  const item = SENTENCE_DEMO[sentenceIndex];
  if (!item || sentencePlaced.length !== item.sentence.length) return;
  const correct = item.sentence.every((word, i) => sentencePlaced[i] === word);
  if (!correct) {
    const fb = $('#sentence-feedback');
    if (fb) { fb.textContent = '再調整詞語次序，再提交一次。'; fb.className = 'feedback retry'; }
    playTryAgainCue({ muted: loadState().muted });
    return;
  }
  playCorrectCue({ muted: loadState().muted });
    const fb = $('#sentence-feedback');
    if (fb) { fb.textContent = '句子砌好喇！'; fb.className = 'feedback ok'; }
    speakTerm(item.sentence.join('，'), { muted: loadState().muted });
    const result = tryEarnStar();
    state = result.state;
    window.KakaStarFx?.mountPlayScreen?.($('#screen-sentence'));
    window.KakaStarFx?.flyStarFromRanger?.($('#screen-sentence'), () => refreshStarUI());
    setTimeout(() => {
      if (sentenceIndex < SENTENCE_DEMO.length - 1) { sentenceIndex += 1; sentencePlaced = []; renderSentenceGame(); }
    }, 1800);
}

function openSentenceGame() {
  sentenceIndex = 0;
  sentencePlaced = [];
  showScreen('sentence');
  renderSentenceGame();
}

function openSentenceLanding() {
  // 舊版首頁 SENTENCE_DEMO 曾以圖片猜句子，題目未必來自同一本 PDF。
  // 統一導向逐頁來源版，避免孩子再遇到圖片、書名和答案不相配的題目。
  window.location.href = './book-scene-demo.html';
}

function bindSentenceGame() {
  $('#btn-start-sentence')?.addEventListener('click', openSentenceLanding);
  $('#btn-topics-sentence')?.addEventListener('click', openSentenceLanding);
  $('#btn-topics-chain')?.addEventListener('click', openWordChain);
  $('#btn-back-sentence-landing')?.addEventListener('click', () => showScreen('topics'));
  $('#btn-sentence-submit')?.addEventListener('click', submitSentence);
  $('#btn-back-sentence')?.addEventListener('click', () => showScreen('topics'));
  $('#btn-sentence-restart')?.addEventListener('click', openSentenceGame);
}

function openTopics() {
  topicBrowseScreen = 'topics';
  activeBook = null;
  renderTopics();
  showScreen('topics');
  refreshStarUI();
}

/** 紅橙輯等主題入面再分書：顯示揀書頁 */
function openBookPicker(topic) {
  activeBook = null;
  const title = $('#books-topic-title');
  if (title) title.textContent = topic.title;
  const backBooks = $('#btn-back-books');
  if (backBooks) backBooks.textContent = '← 主題';
  const lead = $('#screen-books .section-lead');
  if (lead) {
    lead.textContent = topic.id === 'jobs'
      ? '揀一冊嚟溫習職業字詞'
      : topic.id === 'hk_food'
        ? '揀一冊嚟溫習港式味道'
        : '今日讀咗邊本書？揀返嗰本嚟溫習';
  }
  let sceneDemoLink = $('#book-scene-demo-link');
  if (!sceneDemoLink && lead) {
    sceneDemoLink = document.createElement('a');
    sceneDemoLink.id = 'book-scene-demo-link';
    sceneDemoLink.className = 'btn btn-sentence-home';
    sceneDemoLink.href = './book-scene-demo.html';
    sceneDemoLink.textContent = '紅輯場景遊戲・12 本書最新版';
    sceneDemoLink.style.cssText = 'display:flex;width:fit-content;margin:0 auto 18px;text-decoration:none';
    lead.insertAdjacentElement('afterend', sceneDemoLink);
  }
  if (sceneDemoLink) sceneDemoLink.hidden = topic.id !== 'red_series';
  const grid = $('#book-grid');
  if (grid) {
    grid.innerHTML = '';
    const allCard = document.createElement('button');
    allCard.type = 'button';
    allCard.className = 'topic-card';
    allCard.innerHTML = `
      <span class="topic-cover" aria-hidden="true">🎲</span>
      <span class="topic-title">全部${topic.title}</span>
      ${topicPassBadge(isKeyPassed(topic.id))}
      <span class="topic-blurb">晒成輯 ${topic.wordIds.length} 個字詞</span>
    `;
    allCard.onclick = () => {
      activeBook = null;
      startLearn(topic, null);
    };
    grid.appendChild(allCard);
    topic.books.forEach((book) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'topic-card';
      btn.innerHTML = `
        <span class="topic-cover" aria-hidden="true">${cover(book.cover || '📖')}</span>
        <span class="topic-title">${book.title}</span>
        ${topicPassBadge(isKeyPassed(topic.id, book.id))}
        <span class="topic-blurb">${book.wordIds.length} 個字詞</span>
      `;
      btn.onclick = () => openBook(book.id);
      grid.appendChild(btn);
    });
  }
  showScreen('books');
  refreshStarUI();
}

function openBook(bookId) {
  const topic = getTopicById(activeTopicId);
  const book = topic?.books?.find((b) => b.id === bookId);
  if (!book) return;
  activeBook = book;
  startLearn(topic, book);
}

function openLearn(topicId) {
  const topic = getTopicById(topicId);
  if (!topic) return;
  activeTopicId = topicId;
  activeBook = null;
  if (topic.books && topic.books.length) {
    openBookPicker(topic);
    return;
  }
  startLearn(topic, null);
}

function startLearn(topic, book) {
  state = loadState();
  const enabledIds =
    state.enabledWordIds && state.enabledWordIds.length
      ? state.enabledWordIds
      : WORDS.map((w) => w.id);
  const enabled = new Set(enabledIds);
  const sourceWords = book
    ? book.wordIds.map(getWordById).filter(Boolean)
    : wordsForTopic(topic.id);

  learnPairMode = topic.id === 'opposites';
  learnWordsOverview = topic.id !== 'red_series' && topic.id !== 'orange_series';
  learnPairs = [];
  learnWords = sourceWords.filter((w) => enabled.has(w.id));
  if (learnWords.length < 1) learnWords = sourceWords;

  if (learnPairMode) {
    learnPairs = oppositePairWords(enabledIds);
    if (learnPairs.length < 1) learnPairs = oppositePairWords(null);
    learnPairs = shuffle(learnPairs);
    // 考試／其他模式仍用單字列表
    learnWords = learnPairs.flatMap((p) => [p.left, p.right]);
  } else {
    // 每次入主題都打亂順序，令卡卡更有新鮮感
    learnWords = shuffle(learnWords);
  }

  learnIndex = 0;
  learnPassedOnce = false;
  const title = $('#learn-topic-title');
  if (title) title.textContent = book ? `${topic.title}・${book.title}` : topic.title;
  const backBtn = $('#btn-back-learn');
  if (backBtn) backBtn.textContent = book ? '← 揀書' : '← 主題';
  const lead = $('#learn-lead');
  if (lead) {
    lead.textContent = learnWordsOverview
      ? '每個詞語都可以撳喇叭聽廣東話讀音。'
      : '撳卡聽廣東話';
  }
  $('#screen-learn')?.classList.toggle('is-word-wall', learnWordsOverview);
  renderLearnCard();
  showScreen('learn');
}

const TOPIC_GROUPS = [
  { id: 'books', title: '課本溫習', ids: ['red_series', 'orange_series'] },
  { id: 'starter', title: '今日好學', ids: ['colors', 'family', 'zoo', 'food', 'numbers'] },
  { id: 'life', title: '日常生活', ids: ['opposites', 'weather', 'nature', 'transport', 'body', 'emotions', 'actions', 'sports', 'senses', 'school', 'places', 'home', 'daily', 'fruit', 'veg', 'hk_food', 'jobs', 'clothes'] },
  { id: 'animals', title: '動物', ids: ['small_animals', 'bugs', 'ocean', 'dino'] },
];

function topicProgressHtml(topic) {
  const ids = topic.wordIds || [];
  if (!ids.length) return '';
  const stats = loadState().wordStats || {};
  const mastered = ids.filter((id) => isWordMastered(stats[id])).length;
  const ratio = mastered / ids.length;
  const lit = ratio >= 0.67 ? 3 : ratio >= 0.34 ? 2 : mastered > 0 ? 1 : 0;
  const dots = [0, 1, 2]
    .map((i) => `<span class="topic-dot${i < lit ? ' is-on' : ''}" aria-hidden="true"></span>`)
    .join('');
  return `<span class="topic-progress" aria-label="識咗 ${mastered}／${ids.length}">${dots}<span class="topic-progress-n">${mastered}/${ids.length}</span></span>`;
}

function topicPassBadge(passed) {
  return passed
    ? '<span class="topic-pass is-yes">已過</span>'
    : '<span class="topic-pass is-no">未過</span>';
}

function renderTopicCard(topic) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'topic-card';
  btn.dataset.topicId = topic.id;
  if (topic.id === 'red_series' || topic.id === 'orange_series') {
    btn.classList.add('topic-card-book');
  }
  const passed = isTopicPassed(topic);
  btn.innerHTML = `
      <span class="topic-cover" aria-hidden="true">${cover(topic.cover)}</span>
      <span class="topic-title">${topic.title}</span>
      ${topicPassBadge(passed)}
      ${topicProgressHtml(topic)}
    `;
  btn.onclick = () => openLearn(topic.id);
  return btn;
}

function renderTopics() {
  const grid = $('#topic-grid');
  if (!grid) return;
  grid.innerHTML = '';
  const byId = new Map(TOPICS.map((t) => [t.id, t]));
  const used = new Set();
  TOPIC_GROUPS.forEach((group) => {
    const topics = group.ids.map((id) => byId.get(id)).filter(Boolean);
    if (!topics.length) return;
    topics.forEach((t) => used.add(t.id));
    const heading = document.createElement('h2');
    heading.className = 'topic-group-title';
    heading.textContent = group.title;
    grid.appendChild(heading);
    topics.forEach((topic) => grid.appendChild(renderTopicCard(topic)));
  });
  const leftover = TOPICS.filter((t) => !used.has(t.id));
  leftover.forEach((topic) => grid.appendChild(renderTopicCard(topic)));
}

function learnDeckLength() {
  return learnPairMode ? learnPairs.length : learnWords.length;
}

function updateLearnFinishRow(atEnd) {
  if (atEnd) learnPassedOnce = true;
  const finishRow = $('#learn-finish-row');
  const play = $('#btn-learn-play');
  if (finishRow) {
    finishRow.hidden = false;
    finishRow.classList.toggle('is-ready', learnPassedOnce);
  }
  if (play) play.textContent = learnPassedOnce ? '學完喇・去玩玩' : '去玩玩';
}

function renderLearnCard() {
  if (learnWordsOverview) {
    renderChineseWordWall();
    return;
  }

  const overview = $('#learn-words-overview');
  const nav = $('#screen-learn .learn-nav');
  if (overview) overview.hidden = true;
  if (nav) nav.hidden = false;

  if (learnPairMode) {
    renderLearnPairCard();
    return;
  }

  const stage = $('#learn-stage');
  const pairStage = $('#learn-pair-stage');
  if (stage) stage.hidden = false;
  if (pairStage) pairStage.hidden = true;

  const word = learnWords[learnIndex];
  if (!word) return;
  const illust = $('#learn-illust');
  const term = $('#learn-term');
  const progress = $('#learn-progress');
  if (illust) illust.innerHTML = wordIllustHtml(word);
  if (term) term.textContent = word.term;
  if (progress) progress.textContent = `${learnIndex + 1}/${learnWords.length}`;

  const prev = $('#btn-learn-prev');
  const next = $('#btn-learn-next');
  const atEnd = learnIndex >= learnWords.length - 1;
  if (prev) {
    prev.disabled = learnIndex <= 0;
    prev.textContent = '← 上一張';
  }
  if (next) {
    next.disabled = false;
    next.textContent = atEnd ? '再睇一次' : '下一張 →';
  }
  updateLearnFinishRow(atEnd);

  // Enlarge learn plate
  const plate = illust?.querySelector('.emoji-plate');
  if (plate) plate.classList.add('emoji-plate-lg');
  const face = illust?.querySelector('.emoji-face');
  if (face) face.classList.add('emoji-face-lg');

  speakCurrentLearn(true);
}

function renderChineseWordWall() {
  const screen = $('#screen-learn');
  const overview = $('#learn-words-overview');
  const stage = $('#learn-stage');
  const pairStage = $('#learn-pair-stage');
  const nav = screen?.querySelector('.learn-nav');
  const grid = $('#learn-words-grid');
  const heading = $('#learn-words-heading');
  const progress = $('#learn-progress');
  if (!overview || !grid) return;

  overview.hidden = false;
  if (stage) stage.hidden = true;
  if (pairStage) pairStage.hidden = true;
  if (nav) nav.hidden = true;
  if (heading) heading.textContent = learnPairMode ? '相反詞・一起學' : '詞語牆';
  if (progress) progress.textContent = `${learnWords.length} 個詞`;

  const voice = chineseVoiceMode();
  const voiceToggle = $('#chinese-voice-toggle');
  if (voiceToggle) voiceToggle.hidden = !KakaMandarin;
  $$('[data-chinese-voice]').forEach((btn) => {
    const on = btn.dataset.chineseVoice === voice;
    btn.classList.toggle('is-on', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  const voiceName = voice === 'cmn' ? '普通話' : '廣東話';
  setWordWallHint(`逐個撳詞卡聽${voiceName}讀音；準備好就開始挑戰。`);
  const lead = $('#learn-lead');
  if (lead) lead.textContent = `每個詞語都可以撳喇叭聽${voiceName}讀音。`;

  grid.innerHTML = '';
  if (learnPairMode) {
    learnPairs.forEach((pair, index) => {
      const row = document.createElement('div');
      row.className = 'chinese-word-pair-row';
      row.setAttribute('aria-label', `第 ${index + 1} 組相反詞`);
      row.append(
        makeChineseWordCard(pair.left, '相反詞之一'),
        makeChineseWordCard(pair.right, '相反詞之二'),
      );
      grid.appendChild(row);
    });
  } else {
    learnWords.forEach((word) => grid.appendChild(makeChineseWordCard(word)));
  }

  // 全部詞卡同時展示，無需逐張翻卡；完成後可直接選擇挑戰。
  learnPassedOnce = true;
  const finishRow = $('#learn-finish-row');
  const play = $('#btn-learn-play');
  if (finishRow) {
    finishRow.hidden = false;
    finishRow.classList.add('is-ready');
  }
  if (play) play.textContent = '開始挑戰 →';
}

function makeChineseWordCard(word, description = '') {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'chinese-word-card';
  card.dataset.learnWordId = word.id;
  const cmn = chineseVoiceMode() === 'cmn';
  const cmnTerm = cmn && KakaMandarin.differs(word) ? KakaMandarin.mandarinTerm(word) : '';
  const spoken = cmn ? `聽普通話：${cmnTerm || word.term}` : `聽詞語：${word.term}`;
  card.setAttribute('aria-label', `${spoken}${description ? `，${description}` : ''}`);
  card.innerHTML = `
    <span class="chinese-word-art">${wordIllustHtml(word)}</span>
    <span class="chinese-word-label">${word.term}</span>
    ${cmnTerm ? `<span class="chinese-word-cmn">普通話：${cmnTerm}</span>` : ''}
    <span class="chinese-word-speaker" aria-hidden="true">${cmn ? '🔊 聽普通話' : '🔊 聽詞語'}</span>
  `;
  return card;
}

function renderLearnPairCard() {
  const stage = $('#learn-stage');
  const pairStage = $('#learn-pair-stage');
  if (stage) stage.hidden = true;
  if (pairStage) pairStage.hidden = false;

  const pair = learnPairs[learnIndex];
  if (!pair) return;

  const leftIllust = $('#learn-pair-left-illust');
  const rightIllust = $('#learn-pair-right-illust');
  const leftTerm = $('#learn-pair-left-term');
  const rightTerm = $('#learn-pair-right-term');
  const progress = $('#learn-progress');

  if (leftIllust) leftIllust.innerHTML = wordIllustHtml(pair.left);
  if (rightIllust) rightIllust.innerHTML = wordIllustHtml(pair.right);
  if (leftTerm) leftTerm.textContent = pair.left.term;
  if (rightTerm) rightTerm.textContent = pair.right.term;
  if (progress) progress.textContent = `${learnIndex + 1}/${learnPairs.length}`;

  const prev = $('#btn-learn-prev');
  const next = $('#btn-learn-next');
  const atEnd = learnIndex >= learnPairs.length - 1;
  if (prev) {
    prev.disabled = learnIndex <= 0;
    prev.textContent = '← 上一張';
  }
  if (next) {
    next.disabled = false;
    next.textContent = atEnd ? '再睇一次' : '下一對 →';
  }
  updateLearnFinishRow(atEnd);

  speakCurrentLearn(true);
}

/** 自動讀出：卡一載入就讀。
 *  家長可以喺設定熄（autoSpeak）。靜音仍然照跟。
 *  配一配／砌一砌都讀 —— 圖同淡色格本身已經表達咗個詞，讀出唔會多洩題，
 *  反而令 KAKA 聽住字音去認字形。 */
function autoSpeak(text, delayMs = 260) {
  const s = loadState();
  if (s.autoSpeak === false || s.muted) return;
  if (!text) return;
  setTimeout(() => speakTerm(text, { muted: loadState().muted }), delayMs);
}

function speakCurrentLearn(isAuto = false) {
  state = loadState();
  // 家長熄咗「自動讀出」只影響自動嗰次；撳卡永遠讀得到
  if (isAuto && state.autoSpeak === false) return;
  if (learnPairMode) {
    const pair = learnPairs[learnIndex];
    if (!pair) return;
    // 自動先讀左邊（大／多…），再讀右邊相反詞（speakThen 有時長後備）
    speakThen(wordSpeakText(pair.left), { muted: state.muted }, () => {
      speakTerm(wordSpeakText(pair.right), { muted: loadState().muted });
    });
    return;
  }
  const word = learnWords[learnIndex];
  if (!word) return;
  speakTerm(wordSpeakText(word), { muted: state.muted });
}

function stepLearn(delta) {
  if (learnPairMode) {
    if (!learnPairs.length) return;
    if (delta > 0 && learnIndex >= learnPairs.length - 1) {
      learnPairs = shuffle(learnPairs);
      learnWords = learnPairs.flatMap((p) => [p.left, p.right]);
      learnIndex = 0;
    } else {
      learnIndex = Math.max(0, Math.min(learnPairs.length - 1, learnIndex + delta));
    }
    renderLearnCard();
    return;
  }

  if (!learnWords.length) return;
  if (delta > 0 && learnIndex >= learnWords.length - 1) {
    // 「再睇一次」：重新打亂順序
    learnWords = shuffle(learnWords);
    learnIndex = 0;
  } else {
    learnIndex = Math.max(0, Math.min(learnWords.length - 1, learnIndex + delta));
  }
  renderLearnCard();
}

function setPlayModeCopy(btnSel, title, blurb) {
  const btn = $(btnSel);
  if (!btn) return;
  const t = btn.querySelector('.play-mode-title');
  const b = btn.querySelector('.play-mode-blurb');
  if (t) t.textContent = title;
  if (b) b.textContent = blurb;
  btn.setAttribute('aria-label', `${title}，${blurb}`);
}

function openPlayPick() {
  const topic = getTopicById(activeTopicId);
  const title = $('#play-topic-title');
  const base = topic ? topic.title : '';
  const withBook = activeBook ? `${base}・${activeBook.title}` : base;
  if (title) title.textContent = withBook ? `${withBook}・去玩玩` : '去玩玩';
  const matchBtn = $('#btn-mode-match');
  if (matchBtn) matchBtn.hidden = true;
  if (activeTopicId === 'opposites') {
    setPlayModeCopy('#btn-mode-match', '配一配', '睇圖，揀相反');
  } else {
    setPlayModeCopy('#btn-mode-match', '配一配', '睇圖，揀漢字');
  }
  setPlayModeCopy('#btn-mode-build', '砌一砌', '用手砌漢字');
  const connectBtn = $('#btn-mode-chinese-connect');
  if (connectBtn) {
    const available = CHINESE_CONNECT_TOPIC_IDS.has(activeTopicId)
      || (activeBook && CHINESE_CONNECT_BOOK_IDS.has(activeBook.id));
    connectBtn.hidden = !available;
    connectBtn.style.display = available ? '' : 'none';
    if (available) {
      const topicName = topic?.title || '';
      connectBtn.setAttribute('aria-label', `${topicName}・連一連，配對圖片和詞語`);
    }
  }
  showScreen('play');
  refreshStarUI();
}

function enabledWords() {
  state = loadState();
  const ids = state.enabledWordIds;
  let list = !ids || !ids.length ? [...WORDS] : WORDS.filter((w) => ids.includes(w.id));
  if (activeBook) {
    const bookSet = new Set(activeBook.wordIds);
    list = list.filter((w) => bookSet.has(w.id));
    if (list.length < 2) list = activeBook.wordIds.map(getWordById).filter(Boolean);
  } else if (activeTopicId) {
    const topicSet = new Set(wordsForTopic(activeTopicId).map((w) => w.id));
    list = list.filter((w) => topicSet.has(w.id));
  }
  if (list.length < 2) {
    list = activeTopicId ? wordsForTopic(activeTopicId) : [...WORDS];
  }
  if (list.length < 2) list = [...WORDS];
  return list;
}

/** 抽題：優先未答啱過嘅字；掌握度加權；鹿類可加權 */
function masteryWeight(wordId) {
  const stats = (loadState().wordStats || {})[wordId];
  const recognition = stats?.byMode?.recognition || stats;
  const streak = recognition ? recognition.streak || 0 : 0;
  if (streak <= 0) return 8;
  if (streak === 1) return 4;
  if (streak === 2) return 2;
  return 1;
}

function pickTarget(pool) {
  let source = pool;
  const leftover = pool.filter((w) => !playWonIds.has(w.id));
  if (leftover.length) source = leftover;
  state = loadState();
  const weighted = [];
  source.forEach((w) => {
    let weight = masteryWeight(w.id);
    if (state.deerFocus && (w.isDeer || DEER_IDS.includes(w.id))) weight *= 2;
    const copies = Math.max(1, Math.round(weight));
    for (let i = 0; i < copies; i += 1) weighted.push(w);
  });
  return weighted[Math.floor(Math.random() * weighted.length)];
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function sampleOthers(pool, targetId, count) {
  const others = shuffle(pool.filter((w) => w.id !== targetId));
  return others.slice(0, count);
}

/** 相反位置考試：出題字 + 正確答案係其相反詞；選項只有成對兩個 */
function buildOppositeQuiz(pool) {
  const candidates = pool.filter((w) => {
    const opp = getOppositeWord(w.id);
    return opp && pool.some((p) => p.id === opp.id);
  });
  const unused = candidates.filter((w) => !playWonIds.has(w.id));
  const source = unused.length ? unused : (candidates.length ? candidates : pool);
  const prompt = pickTarget(source);
  const answer = getOppositeWord(prompt.id);
  if (!answer) return null;
  return {
    pickOpposite: true,
    prompt,
    answer,
    // 沿用 target = 正確要揀嘅字（相反詞）
    target: answer,
    options: shuffle([prompt, answer]),
  };
}

/* ---------- 模式 B：配一配 ---------- */

function bindMatch() {
  const back = $('#btn-back-match');
  if (back) back.onclick = () => openPlayPick();
}

function startMatchRound() {
  busy = false;
  refreshPlayRoundUI();
  const pool = enabledWords();
  let round;
  if (activeTopicId === 'opposites') {
    round = buildOppositeQuiz(pool);
  }
  if (!round) {
    const target = pickTarget(pool);
    const optionCount = Math.min(4, pool.length);
    const options = shuffle([target, ...sampleOthers(pool, target.id, optionCount - 1)]);
    round = { pickOpposite: false, prompt: target, target, options };
  }
  matchRound = round;

  const promptText = $('#match-prompt-text');
  if (promptText) {
    promptText.innerHTML = round.pickOpposite
      ? '睇圖，揀相反'
      : '睇圖，揀個字';
  }

  const fb = $('#match-feedback');
  fb.textContent = '';
  fb.className = 'feedback';

  const shown = round.prompt || round.target;
  const stage = $('#match-stage');
  if (stage) {
    stage.innerHTML = wordIllustHtml(shown);
    const plate = stage.querySelector('.emoji-plate');
    if (plate) plate.classList.add('emoji-plate-lg');
    const face = stage.querySelector('.emoji-face');
    if (face) face.classList.add('emoji-face-lg');
  }

  const grid = $('#match-options');
  grid.innerHTML = '';
  grid.classList.toggle('cols-2', !!round.pickOpposite);
  grid.classList.toggle('cols-3', !round.pickOpposite);
  round.options.forEach((word) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'word-card word-card-chars';
    btn.dataset.id = word.id;
    btn.innerHTML = `<span class="term term-only">${word.term}</span>`;
    btn.setAttribute('aria-label', word.term);
    btn.addEventListener('click', () => onMatchPick(word.id, btn));
    grid.appendChild(btn);
  });

  refreshStarUI();
  autoSpeak(wordSpeakText(round.prompt || round.target));
}

function onMatchPick(id, btn) {
  if (busy || !matchRound) return;
  state = loadState();
  const correct = id === matchRound.target.id;
  const answerTerm = wordSpeakText(matchRound.target);
  const promptTerm = wordSpeakText(matchRound.prompt || matchRound.target);

  if (correct) {
    busy = true;
    btn.classList.add('correct');
    warmAudio();
    const fb = $('#match-feedback');
    // 一次過讀正確答案（相反詞）+ 鼓勵
    const praise = speakWordThenEncourage(answerTerm, { muted: state.muted });
    if (fb) {
      fb.textContent = matchRound.pickOpposite
        ? `${promptTerm} 嘅相反係 ${answerTerm}！${praise}`
        : praise;
      fb.className = 'feedback ok';
    }
    const nextMs = estimateSpeakMs(`${answerTerm}。${praise}`, { rate: 0.92, delayMs: 80 }) + 500;
    afterPlayCorrect((matchRound.prompt || matchRound.target).id, () => startMatchRound(), nextMs);
  } else {
    recordWordResult(matchRound.target.id, false, 'recognition');
    btn.classList.add('wrong');
    playTryAgainCue({ muted: state.muted });
    const fb = $('#match-feedback');
    fb.className = 'feedback retry';
    setTimeout(() => btn.classList.remove('wrong'), 450);
    const retryLine = speakRetryFeedback({ muted: state.muted });
    fb.textContent = retryLine;
  }
}

/* ---------- 模式 C：砌一砌（拖／撳單字按順序） ---------- */

function termChars(term) {
  return [...term];
}

function makeBuildTiles(target, wordPool, size = 8) {
  const needed = termChars(target.term);
  const tiles = needed.map((ch, i) => ({ key: `need-${i}-${ch}`, char: ch }));
  const distractors = shuffle(
    wordPool
      .filter((w) => w.id !== target.id)
      .flatMap((w) => termChars(w.term))
  );
  for (const ch of distractors) {
    if (tiles.length >= size) break;
    tiles.push({ key: `d-${tiles.length}-${ch}`, char: ch });
  }
  if (tiles.length < size) {
    for (const ch of shuffle(WORDS.flatMap((w) => termChars(w.term)))) {
      if (tiles.length >= size) break;
      tiles.push({ key: `x-${tiles.length}-${ch}`, char: ch });
    }
  }
  return shuffle(tiles);
}

function bindBuild() {
  const back = $('#btn-back-build');
  if (back) back.onclick = () => openPlayPick();
  const speak = $('#btn-speak-build');
  if (speak) {
    speak.onclick = () => {
      if (!buildRound) return;
      state = loadState();
      speakTerm(wordSpeakText(buildRound.target), { muted: state.muted });
    };
  }
}

function startBuildRound() {
  busy = false;
  refreshPlayRoundUI();
  buildSelectedKey = null;
  buildDrag = null;
  const pool = enabledWords();
  const target = pickTarget(pool);
  const chars = termChars(target.term);
  const tiles = makeBuildTiles(target, pool, 8);
  buildRound = {
    target,
    chars,
    filled: chars.map(() => null),
    tiles,
  };

  const fb = $('#build-feedback');
  if (fb) {
    fb.textContent = '';
    fb.className = 'feedback';
  }

  const stage = $('#build-stage');
  if (stage) {
    stage.innerHTML = wordIllustHtml(target);
    stage.querySelector('.emoji-plate')?.classList.add('emoji-plate-lg');
    stage.querySelector('.emoji-face')?.classList.add('emoji-face-lg');
  }

  renderBuildSlots();
  renderBuildPool();
  refreshStarUI();
  autoSpeak(wordSpeakText(target));
}

function nextBuildIndex() {
  if (!buildRound) return -1;
  return buildRound.filled.findIndex((x) => !x);
}

function renderBuildSlots() {
  const box = $('#build-slots');
  if (!box || !buildRound) return;
  const next = nextBuildIndex();
  box.innerHTML = '';
  buildRound.chars.forEach((ch, i) => {
    const filled = buildRound.filled[i];
    const slot = document.createElement('button');
    slot.type = 'button';
    slot.className = 'build-slot';
    if (filled) slot.classList.add('is-filled');
    if (i === next) slot.classList.add('is-next');
    slot.dataset.index = String(i);
    slot.setAttribute('aria-label', filled ? `已放 ${filled.char}` : `第 ${i + 1} 格，淡字 ${ch}`);
    slot.innerHTML = `
      <span class="build-ghost" aria-hidden="true">${ch}</span>
      ${filled ? `<span class="build-placed">${filled.char}</span>` : ''}`;
    slot.addEventListener('click', () => onBuildSlotTap(i));
    box.appendChild(slot);
  });
}

function renderBuildPool() {
  const box = $('#build-pool');
  if (!box || !buildRound) return;
  box.innerHTML = '';
  buildRound.tiles.forEach((tile) => {
    const used = buildRound.filled.some((f) => f && f.key === tile.key);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'build-tile';
    if (used) btn.classList.add('is-used');
    if (buildSelectedKey === tile.key) btn.classList.add('is-selected');
    btn.dataset.key = tile.key;
    btn.textContent = tile.char;
    btn.setAttribute('aria-label', `漢字 ${tile.char}`);
    if (!used) {
      let suppressClick = false;
      btn.addEventListener('click', (ev) => {
        ev.preventDefault();
        if (suppressClick) {
          suppressClick = false;
          return;
        }
        onBuildTileTap(tile.key);
      });
      btn.addEventListener('pointerdown', (ev) => {
        onBuildPointerDown(ev, tile, () => {
          suppressClick = true;
        });
      });
    }
    box.appendChild(btn);
  });
}

function onBuildTileTap(key) {
  if (busy || !buildRound) return;
  warmAudio();
  const used = buildRound.filled.some((f) => f && f.key === key);
  if (used) return;
  const next = nextBuildIndex();
  if (next < 0) return;
  // 撳一下即入下一格並讀字，唔使再撳格（iPad 先有手勢出聲）
  tryPlaceBuildChar(key, next);
}

function onBuildSlotTap(index) {
  if (busy || !buildRound) return;
  const next = nextBuildIndex();
  // 撳已填最尾格可以拆返
  if (buildRound.filled[index]) {
    const lastFilled = [...buildRound.filled].map((f, i) => (f ? i : -1)).filter((i) => i >= 0).pop();
    if (lastFilled === index) {
      buildRound.filled[index] = null;
      buildSelectedKey = null;
      renderBuildSlots();
      renderBuildPool();
      const fb = $('#build-feedback');
      if (fb) {
        fb.textContent = '';
        fb.className = 'feedback';
      }
    }
    return;
  }
  if (!buildSelectedKey || index !== next) return;
  tryPlaceBuildChar(buildSelectedKey, index);
}

function tryPlaceBuildChar(tileKey, slotIndex) {
  if (busy || !buildRound) return false;
  const next = nextBuildIndex();
  const tile = buildRound.tiles.find((t) => t.key === tileKey);
  if (!tile) return false;
  if (buildRound.filled.some((f) => f && f.key === tileKey)) return false;

  state = loadState();
  const slotEl = $(`#build-slots .build-slot[data-index="${slotIndex}"]`);

  if (slotIndex !== next) {
    slotEl?.classList.add('is-wrong');
    setTimeout(() => slotEl?.classList.remove('is-wrong'), 450);
    playTryAgainCue({ muted: state.muted });
    const fb = $('#build-feedback');
    if (fb) {
      fb.textContent = '要由左到右砌呀';
      fb.className = 'feedback retry';
    }
    buildSelectedKey = null;
    renderBuildPool();
    return false;
  }

  const expected = buildRound.chars[slotIndex];
  if (tile.char !== expected) {
    recordWordResult(buildRound.target.id, false, 'build');
    slotEl?.classList.add('is-wrong');
    setTimeout(() => slotEl?.classList.remove('is-wrong'), 450);
    playTryAgainCue({ muted: state.muted });
    const retryLine = speakRetryFeedback({ muted: state.muted });
    const fb = $('#build-feedback');
    if (fb) {
      fb.textContent = retryLine;
      fb.className = 'feedback retry';
    }
    buildSelectedKey = null;
    renderBuildPool();
    return false;
  }

  buildRound.filled[slotIndex] = { key: tile.key, char: tile.char };
  buildSelectedKey = null;
  renderBuildSlots();
  renderBuildPool();

  warmAudio();
  if (buildRound.filled.every(Boolean)) {
    finishBuildSuccess();
  } else {
    // 拖或撳入格：同一下手勢即刻讀呢個字（唔好 setTimeout，iPad 會冇聲）
    speakChar(expected, { muted: state.muted });
    const fb = $('#build-feedback');
    if (fb) {
      fb.textContent = expected;
      fb.className = 'feedback ok';
    }
  }
  return true;
}

function finishBuildSuccess() {
  if (!buildRound) return;
  busy = true;
  state = loadState();
  // 手指手勢入面喚醒 Web Audio，之後叮聲先唔會被 iPad 靜音
  warmAudio();
  const term = buildRound.target.term;
  const termText = wordSpeakText(buildRound.target);
  const chars = termChars(term);
  const lastChar = chars[chars.length - 1] || '';
  const spoken = chars.length > 1 ? `${lastChar}。${termText}` : termText;
  const fb = $('#build-feedback');
  const praise = speakWordThenEncourage(spoken, { muted: state.muted });
  if (fb) {
    fb.textContent = praise;
    fb.className = 'feedback ok';
  }
  const nextMs = estimateSpeakMs(`${spoken}。${praise}`, { rate: 0.92, delayMs: 80 }) + 500;
  afterPlayCorrect(buildRound.target.id, () => startBuildRound(), nextMs, 'build');
}

function onBuildPointerDown(ev, tile, onDragStarted) {
  if (busy || !buildRound || ev.button === 2) return;
  warmAudio();
  const used = buildRound.filled.some((f) => f && f.key === tile.key);
  if (used) return;
  const startX = ev.clientX;
  const startY = ev.clientY;
  const btn = ev.currentTarget;
  let moved = false;
  const ghost = document.createElement('div');
  ghost.className = 'build-drag-ghost';
  ghost.textContent = tile.char;

  const onMove = (e) => {
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (!moved && Math.hypot(dx, dy) < 10) return;
    if (!moved) {
      moved = true;
      if (typeof onDragStarted === 'function') onDragStarted();
      buildSelectedKey = tile.key;
      btn.classList.add('is-dragging');
      btn.classList.add('is-selected');
      document.body.appendChild(ghost);
    }
    ghost.style.left = `${e.clientX}px`;
    ghost.style.top = `${e.clientY}px`;
  };

  const onUp = (e) => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    if (!moved) return;
    ghost.remove();
    btn.classList.remove('is-dragging');
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const slot = el?.closest?.('.build-slot');
    const idx = slot ? Number(slot.dataset.index) : -1;
    if (idx >= 0) {
      tryPlaceBuildChar(tile.key, idx);
    } else {
      buildSelectedKey = null;
      renderBuildPool();
    }
  };

  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
}

/* ---------- 星星（只喺測驗答啱先加；學習頁唔計星） ---------- */

async function awardStar() {
  const result = tryEarnStar();
  state = result.state;
  if (result.gained) {
    playStarCue({ muted: state.muted });
    // 粒星由圖卡飛去進度條，落地先亮 —— 令 KAKA 見到「我做啱 → 我近咗」
    await new Promise((resolve) => flyStarToBar(() => {
      refreshStarUI();
      resolve();
    }));
  } else {
    refreshStarUI();
  }
  return result;
}

function showStarBurst() {
  const el = $('#star-burst');
  el.classList.remove('show');
  void el.offsetWidth;
  el.classList.add('show');
}

function refreshStarUI() {
  state = loadState();
  if (state.starsDate !== todayKey()) {
    state = updateState({ starsToday: 0, starsDate: todayKey() });
  }
  // 主頁嗰兩行文字同條 bar 講緊同一件事，改為只留條 bar（見 renderStarBars）
  const coins = redeemableCoins();
  const todayEl = $('#stars-today-label');
  const coinsEl = $('#coins-label');
  const left = Math.max(0, 3 - coinsTodayCount());
  if (todayEl) todayEl.textContent = left ? `今日仲可以賺 ${left} 個幣` : '今日三個幣都攞晒喇';
  if (coinsEl) coinsEl.textContent = `累積 ${coins} 枚 AEON 幣`;
  $$('.stars-today-inline').forEach((el) => {
    el.textContent = left ? `今日仲可以賺 ${left} 個幣` : '今日幣滿喇';
  });
  const houseStarsEl = $('#home-house-stars');
  if (houseStarsEl && typeof window.KakaStorage?.homeStarsBalance === 'function') {
    houseStarsEl.textContent = `⭐ ${window.KakaStorage.homeStarsBalance(state)}`;
  }
  renderStarBars();
}

/**
 * 十格星星條：每答啱一題亮一粒，滿 10 粒 = 1 枚 AEON 幣。
 *
 * 點解係「格仔」而唔係百分比橫條：KAKA 未讀得明比例，但數得到星星。
 * 條 bar 會自動插入每個 `.star-panel`（主頁、揀主題…）同每個 `.game-header`，
 * 咁樣攞星星嗰刻就即刻見到條 bar 亮多一粒。
 * 用 JS 插入而唔係喺 index.html 寫十幾次，係為咗將來加新畫面唔使記住補返。
 */
/**
 * 獎勵顯示（2026-08 新規則）。同一條 `.star-bar` 兩個樣：
 *
 * - **遊戲畫面**：今輪進度（8 或 10 格）→ 一個幣。一條進度、一個目標。
 * - **其他畫面**：今日三個獎勵幣位，下面寫住下一個嘅進度。
 *
 * 點解分開：4 歲玩緊嗰陣只需要知「仲差幾題就有幣」；喺主頁先需要知
 * 「今日仲有幾多個幣未攞」。溝埋一齊就係之前嗰個「今日 1/10 + 可換 3 枚」
 * 兩段訊息打交嘅問題。
 */
function renderStarBars() {
  const coins = coinsTodayMap();
  const hosts = [...$$('.star-panel'), ...$$('.game-header')];

  hosts.forEach((host) => {
    const screenId = host.closest('.screen')?.id || '';
    if (screenId === 'screen-progress' || screenId === 'screen-profiles') return;
    const mode = { 'screen-chinese-connect': 'chineseConnect', 'screen-match': 'match', 'screen-build': 'build' }[screenId];
    let bar = host.querySelector('.star-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'star-bar';
      bar.setAttribute('role', 'img');
      if (host.classList.contains('game-header')) bar.classList.add('star-bar-compact');
      host.querySelector('.stars-today-inline')?.closest('.star-meta')?.classList.add('is-replaced');
      host.querySelector('#stars-today-label')?.closest('.star-meta')?.classList.add('is-replaced');
      host.appendChild(bar);
    }

    if (mode === 'chineseConnect') renderChineseConnectStarBar(bar);
    else if (mode) renderRoundBar(bar, mode, coins);
    else renderCoinBar(bar, coins);
  });
}

function renderChineseConnectStarBar(bar) {
  const earned = Boolean(chineseConnectRound?.topicStarAwarded);
  bar.classList.add('star-bar-round');
  bar.classList.remove('star-bar-coins-row');
  bar.innerHTML = `<span class="star-bar-stars"><span class="star-cell${earned ? ' is-on' : ''}">★</span></span><span class="star-bar-hint">完成整個主題，獲得一粒星</span>`;
  bar.setAttribute('aria-label', earned ? '完成主題，獲得一粒星' : '完成這個主題所有詞語，可得一粒星');
}

/** 遊戲畫面：今輪進度 → 幣 */
function renderRoundBar(bar, mode, coins) {
  const target = playRoundTarget();
  const won = playWonIds.size;
  bar.classList.add('star-bar-round');
  bar.classList.remove('star-bar-coins-row');

  let stars = bar.querySelector('.star-bar-stars');
  if (!stars || Number(bar.dataset.cells) !== target) {
    bar.innerHTML = '';
    stars = document.createElement('span');
    stars.className = 'star-bar-stars';
    for (let i = 0; i < target; i += 1) {
      const cell = document.createElement('span');
      cell.className = 'star-cell';
      cell.textContent = '★';
      stars.appendChild(cell);
    }
    bar.appendChild(stars);
    const arrow = document.createElement('span');
    arrow.className = 'star-bar-arrow';
    arrow.textContent = '→';
    arrow.setAttribute('aria-hidden', 'true');
    bar.appendChild(arrow);
    const chip = document.createElement('span');
    chip.className = 'coin-chip';
    // 怪獸守住個幣：進度條就係佢嘅血。答啱射中一下，打完先攞到幣。
    // 刻意細、企邊位、答緊題唔郁 —— 呢個係認字 app，怪獸唔可以搶走漢字嘅注意力。
    chip.innerHTML =
      '<span class="coin-face" aria-hidden="true">$</span>' +
      '<span class="coin-monster" aria-hidden="true">👾</span>';
    bar.appendChild(chip);
    const hint = document.createElement('span');
    hint.className = 'star-bar-hint';
    bar.appendChild(hint);
    bar.dataset.cells = String(target);
  }

  let newHit = false;
  bar.querySelectorAll('.star-cell').forEach((cell, i) => {
    const on = i < won;
    const was = cell.classList.contains('is-on');
    cell.classList.toggle('is-on', on);
    if (on && !was) {
      cell.classList.remove('just-lit');
      void cell.offsetWidth;
      cell.classList.add('just-lit');
      newHit = true;
    }
  });

  const monster = bar.querySelector('.coin-monster');
  if (monster && newHit) {
    monster.classList.remove('is-hit');
    void monster.offsetWidth;
    monster.classList.add('is-hit');
  }

  const done = won >= target;
  const chip = bar.querySelector('.coin-chip');
  if (chip) {
    const wasFull = chip.classList.contains('is-full');
    chip.classList.toggle('is-full', done || !!coins[mode]);
    // 打完／今日已經攞咗幣：怪獸唔喺度
    chip.classList.toggle('is-cleared', done || !!coins[mode]);
    if (done && !wasFull) {
      const m = chip.querySelector('.coin-monster');
      if (m) {
        m.classList.remove('is-defeated');
        void m.offsetWidth;
        m.classList.add('is-defeated');
      }
    }
    if (done && !wasFull) {
      chip.classList.remove('just-earned');
      void chip.offsetWidth;
      chip.classList.add('just-earned');
    }
  }
  const hint = bar.querySelector('.star-bar-hint');
  if (hint) {
    hint.textContent = coins[mode] && !done
      ? '今日呢隻怪獸打贏咗喇'
      : done
        ? '打贏喇！攞到一個幣'
        : `仲差 ${target - won} 下`;
  }
  bar.setAttribute('aria-label', `今輪 ${won} / ${target}，完成就有一個 AEON 幣`);
}

/** 主頁／揀主題／學習頁：今日三個幣位 + 下一個嘅進度 */
function renderCoinBar(bar, coins) {
  bar.classList.add('star-bar-coins-row');
  // 幣位取代咗星星，panel 左邊嗰粒 ★ icon 就變咗多餘
  bar.closest('.star-panel')?.querySelector('.star-icon')?.classList.add('is-replaced');
  bar.classList.remove('star-bar-round');
  delete bar.dataset.cells;

  const got = coinsTodayCount();
  const next = nextRoundHint(coins);
  bar.innerHTML =
    COIN_MODES.map(
      (m) =>
        `<span class="coin-slot${coins[m] ? ' is-earned' : ''}" aria-label="${coins[m] ? '已取得' : '未取得'}獎勵幣">` +
        `<span class="coin-face" aria-hidden="true">$</span>` +
        `</span>`,
    ).join('') + `<span class="star-bar-hint">${next}</span>`;
  bar.setAttribute('aria-label', `今日賺咗 ${got} 個 AEON 獎勵幣`);
}

/** 下一個幣嘅進度：揀第一個未賺幣、而且有未完成進度嘅玩法 */
function nextRoundHint(coins) {
  const pending = COIN_MODES.filter((m) => !coins[m]);
  if (!pending.length) return '今日三個幣都攞晒喇！';
  for (const m of pending) {
    const saved = loadRoundProgress(`${m}|${activeTopicId || ''}|${activeBook ? activeBook.id : ''}`);
    if (saved.length) {
      const cap = m === 'build' ? BUILD_CAP : MATCH_CAP;
      return `下一個獎勵進度 ${saved.length}/${cap}`;
    }
  }
  return `今日仲可以賺 ${pending.length} 個幣`;
}

/** 答啱嗰粒星由太空戰士射去進度條下一格，落地先亮。 */
function flyStarToBar(onLanded) {
  const screen = $('.screen.active');
  if (window.KakaStarFx?.flyStarFromRanger) {
    window.KakaStarFx.mountPlayScreen?.(screen);
    window.KakaStarFx.flyStarFromRanger(screen, onLanded);
    return;
  }
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const bar = screen?.querySelector('.star-bar');
  const target = bar?.querySelector('.star-cell:not(.is-on)');
  const from = screen?.querySelector('.space-ranger, .emoji-plate, .build-slots, .match-stage');
  if (reduce || !target || !from || typeof from.animate !== 'function') {
    onLanded();
    return;
  }
  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const star = document.createElement('div');
  star.className = 'fly-star';
  star.textContent = '★';
  star.setAttribute('aria-hidden', 'true');
  star.style.left = `${a.left + a.width / 2}px`;
  star.style.top = `${a.top + a.height / 2}px`;
  document.body.appendChild(star);

  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const anim = star.animate(
    [
      { transform: 'translate(-50%, -50%) scale(0.4)', opacity: 0 },
      { transform: 'translate(-50%, -50%) scale(1.35)', opacity: 1, offset: 0.18 },
      { transform: `translate(calc(-50% + ${dx * 0.5}px), calc(-50% + ${dy * 0.5 - 40}px)) scale(1.1)`, opacity: 1, offset: 0.6 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.5)`, opacity: 0.9 },
    ],
    { duration: 1050, easing: 'cubic-bezier(.22,.75,.28,1)' },
  );
  let landed = false;
  const land = () => {
    if (landed) return;
    landed = true;
    star.remove();
    onLanded();
  };
  anim.onfinish = land;
  setTimeout(land, 1200); // 後備：動畫唔跑都要亮返粒星
}

function bindStarInfo() {
  $('#btn-star-info').addEventListener('click', () => openStarsModal());
  $('#btn-stars-close').addEventListener('click', () => {
    $('#modal-stars').classList.remove('open');
  });
}

function openStarsModal() {
  refreshStarUI();
  state = loadState();
  $('#info-stars-today').textContent = `${coinsTodayCount()} / 3 個幣`;
  $('#info-total-stars').textContent = String(state.totalStars);
  $('#info-coins').textContent = `${redeemableCoins()} 枚`;
  $('#modal-stars').classList.add('open');
  playCoinHintCue({ muted: state.muted });
}

/* ---------- 小朋友 Profile ---------- */

function renderProfileCards() {
  const getSummary = window.KakaStorage?.getProfileSummary;
  PROFILE_IDS.forEach((id) => {
    const statsEl = $(`#profile-stats-${id}`);
    if (!statsEl) return;
    const summary = typeof getSummary === 'function' ? getSummary(id) : { totalStars: 0, coins: 0 };
    if (summary.totalStars > 0 || summary.coins > 0) {
      statsEl.textContent = `⭐ ${summary.totalStars} 粒星 · 🪙 ${summary.coins} 枚幣`;
    } else {
      statsEl.textContent = '🌟 準備好出發！';
    }
  });
}

function bindProfiles() {
  renderProfileCards();
  PROFILE_IDS.forEach((id) => {
    $(`#btn-profile-${id}`)?.addEventListener('click', () => selectProfile(id));
  });
  $('#btn-back-progress')?.addEventListener('click', () => showScreen('home'));
  $('#btn-progress-switch')?.addEventListener('click', () => openProfilePick());
}

function refreshProfileChrome() {
  const info = getActiveProfile() || PROFILES.kaka;
  const nameEl = $('#home-profile-name');
  const imgEl = $('#home-profile-avatar');
  const houseNameEl = $('#home-house-name');
  if (nameEl) nameEl.textContent = info.name;
  if (imgEl) imgEl.src = info.avatar;
  if (houseNameEl) houseNameEl.textContent = `${info.name}之家`;
}

function openProfilePick() {
  closeAllModals();
  playMode = null;
  resetPlayRoundProgress();
  renderProfileCards();
  showScreen('profiles');
}

function selectProfile(id) {
  if (!PROFILE_IDS.includes(id)) return;
  setActiveProfile(id);
  try {
    window.KakaMathStorage?.setActiveProfile?.(id);
  } catch {
    /* 數理掛咗都唔影響認字 */
  }
  state = loadState();
  playMode = null;
  resetPlayRoundProgress();
  activeTopicId = null;
  activeBook = null;
  KakaSpeech.setPreferredVoiceURI?.(state.voiceURI || null);
  refreshProfileChrome();
  refreshStarUI();
  if (pendingReturnScreen) {
    const next = pendingReturnScreen;
    pendingReturnScreen = null;
    if (applyScreenId(next)) return;
  }
  showScreen('home');
  // 撳頭像係用戶手勢，可以解鎖語音；入咗主頁先講，避免切頁時被截斷。
  KakaSpeech.unlockSpeech?.();
  const greet = id === 'heihei' ? '哈囉禧禧！一齊開心玩呀！' : '哈囉卡卡！今日一齊玩呀！';
  KakaSpeech.speakTerm?.(greet, { muted: Boolean(state.muted), lang: 'zh-HK', rate: 0.94 });
}

function openProgress() {
  renderProgress();
  showScreen('progress');
}

function weekdayLabel(dateKey) {
  const [y, m, d] = dateKey.split('-').map((n) => parseInt(n, 10));
  const names = ['日', '一', '二', '三', '四', '五', '六'];
  return names[new Date(y, m - 1, d).getDay()];
}

function renderProgress() {
  const info = getActiveProfile() || PROFILES.kaka;
  const who = $('#progress-who');
  const title = $('#progress-title');
  const avatar = $('#progress-avatar');
  if (who) who.textContent = info.name;
  if (title) title.textContent = `${info.name}嘅進度`;
  if (avatar) avatar.src = info.avatar;

  const todayN = typeof coinsEarnedToday === 'function' ? coinsEarnedToday() : coinsTodayCount();
  const todayEl = $('#progress-coin-today');
  if (todayEl) todayEl.textContent = `今日 ${todayN} 個幣 · 累積 ${redeemableCoins()} 枚`;

  const activityEl = $('#progress-activity-today');
  if (activityEl) {
    activityEl.innerHTML = '';
    const acts = typeof todayActivity === 'function' ? todayActivity() : [];
    if (!acts.length) {
      const li = document.createElement('li');
      li.className = 'is-empty';
      li.textContent = '今日還沒有遊戲紀錄。完成一輪或一本日記後會出現喺呢度。';
      activityEl.appendChild(li);
    } else {
      acts.forEach((item) => {
        const li = document.createElement('li');
        const label = document.createElement('strong');
        label.textContent = item.label || item.kind || '活動';
        const note = document.createElement('span');
        note.textContent = item.coin ? '＋1 幣' : '已完成';
        li.appendChild(label);
        li.appendChild(note);
        activityEl.appendChild(li);
      });
    }
  }

  const cal = $('#progress-coin-cal');
  if (cal) {
    cal.innerHTML = '';
    coinHistory(14).forEach((day) => {
      const cell = document.createElement('div');
      cell.className = 'coin-cal-day' + (day.isToday ? ' is-today' : '');
      cell.innerHTML = `<span class="coin-cal-n">${day.count}</span><span class="coin-cal-d">${weekdayLabel(day.date)}</span>`;
      cal.appendChild(cell);
    });
  }

  const needEl = $('#progress-need');
  if (needEl) {
    needEl.innerHTML = '';
    const mastery = summarizeMastery(WORDS.map((w) => w.id));
    if (!mastery.needPractice.length) {
      const li = document.createElement('li');
      li.className = 'is-empty';
      li.textContent = '而家冇要練嘅字，去玩玩啦';
      needEl.appendChild(li);
    } else {
      mastery.needPractice.forEach((item) => {
        const word = getWordById(item.id);
        const li = document.createElement('li');
        li.textContent = word ? `${word.term} · 再練` : item.id;
        needEl.appendChild(li);
      });
    }
  }

  const grid = $('#progress-topic-grid');
  if (grid) {
    grid.innerHTML = '';
    const byId = new Map(TOPICS.map((t) => [t.id, t]));
    TOPIC_GROUPS.forEach((group) => {
      const topics = group.ids.map((id) => byId.get(id)).filter(Boolean);
      if (!topics.length) return;
      const heading = document.createElement('h2');
      heading.className = 'topic-group-title';
      heading.textContent = group.title;
      grid.appendChild(heading);
      topics.forEach((topic) => {
        const card = renderTopicCard(topic);
        grid.appendChild(card);
      });
    });
  }

  const mathList = $('#progress-math-list');
  const mathBlock = $('#progress-math-block');
  const mathSummary = $('#progress-math-summary');
  const mathSkills = $('#progress-math-skills');
  const mathApi = window.KakaMathStorage;
  const mathMastery = window.KakaMathMastery;
  if (mathList && mathApi) {
    mathList.innerHTML = '';
    const mathState = mathApi.loadState?.() || {};
    const routes = [
      { label: '數字探險', detail: `完成 ${mathState.mercuryCountProgress?.completedRounds || 0} 輪` },
      { label: '加法果園', detail: `完成 ${mathState.additionProgress?.completedLevels?.length || 0} 關` },
      { label: '減法籃球場', detail: `完成 ${mathState.subtractionProgress?.completedLevels?.length || 0} 關` },
      { label: '時鐘遊樂屋', detail: '完成十題攞一粒星' },
    ];
    routes.forEach((route) => {
      const chip = document.createElement('span');
      chip.className = 'progress-math-chip';
      chip.textContent = `${route.label}・${route.detail}`;
      mathList.appendChild(chip);
    });
    const summary = mathMastery?.summarizeMathProgress?.(mathState);
    if (mathSummary && summary) {
      const missionNote = summary.missions ? ` · 完成 ${summary.missions} 次任務` : '';
      mathSummary.textContent = `${summary.summaryLine}${missionNote}`;
    }
    if (mathSkills && summary) {
      mathSkills.innerHTML = '';
      if (!summary.needPractice.length) {
        const li = document.createElement('li');
        li.className = 'is-empty';
        li.textContent = '數感練習正常，去玩玩啦';
        mathSkills.appendChild(li);
      } else {
        summary.needPractice.forEach((item) => {
          const li = document.createElement('li');
          li.textContent = `${item.label} · ${item.status === 'review' ? '要重練' : '學緊'}`;
          mathSkills.appendChild(li);
        });
      }
    }
    if (mathBlock) mathBlock.hidden = false;
  } else if (mathBlock) {
    mathBlock.hidden = true;
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

})();
