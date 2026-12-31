/** localStorage 持久化：按小朋友 Profile 分開（卡卡／禧禧） */

const STORAGE_KEY = 'kaka-learn-v1';
const SCHEMA_VERSION = 3;

const PROFILE_IDS = ['kaka', 'heihei'];
const PROFILES = {
  kaka: { id: 'kaka', name: '卡卡', avatar: './assets/profile-kaka.jpg' },
  heihei: { id: 'heihei', name: '禧禧', avatar: './assets/profile-heihei.jpg' },
};

function todayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const DEFAULT_PROFILE_STATE = {
  muted: false,
  deerFocus: true,
  totalStars: 0,
  starsToday: 0,
  starsDate: todayKey(),
  enabledWordIds: null, // null = 全部啟用
  voiceURI: null, // null = 自動（優先粵語女聲）
  autoSpeak: true,
  chineseVoice: 'yue', // 中文詞語牆讀音：'yue' 粵語／'cmn' 普通話
  coinHintSeen: false,

  /* ── 獎勵規則（2026-08 改版）──────────────────────────
     舊：答啱 +1 星，每日上限 10 星，可換幣 = floor(累積星星 / 10)
     新：**完成一輪 = 一個 AEON 幣**，每種玩法一日一個（聽／配／砌，最多 3 個）
     星星仍然計（totalStars／starsToday）但只做紀錄，唔再係兌換單位。 */
  coinsDate: todayKey(),
  coinsToday: {}, // { listen: 1, match: 0, build: 1 } — 每種玩法一日最多 1
  coinsTotal: 0, // 歷來賺到嘅幣（換版時由 floor(totalStars/10) 承接）
  roundProgress: {}, // { "build|dinosaur|": ["baolong", …] } 未完成嘅輪次
  wordStats: {}, // { [wordId]: { right, wrong, streak, lastRightDay } }
  phonicsSkillStats: {
    recognition: {}, // { [letter]: skill stat } 聽音揀字母
    blending: {}, // { [wordId]: skill stat } 看圖解碼 CVC 字
    segmenting: {}, // { [wordId]: skill stat } 聽／看詞砌出字母
  },
  phonicsLearningVersion: 1,
  coinLog: {}, // { "YYYY-MM-DD": n } 每日賺到幾個幣（進度頁日曆）
  activityLog: {}, // { "YYYY-MM-DD": [{ at, kind, label, coin, id? }] } 今日玩咗乜
  storyCoinsToday: {}, // { [storyId]: 1 } 家庭日記：每本每日最多 1 幣
  storyReadIds: {}, // { [storyId]: true } 曾經讀完（長期進度，唔鎖今日獎勵）
  passedKeys: {}, // { "zoo": true, "red_series|rb_xiaoming": true }
  hanziWriteProgress: { chars: {}, warmups: {}, chapters: {} },
  fireRescueProgress: null,
  phonicsRescueProgress: null,
  homeProgress: null,
  economyVersion: 2,
};

const ACTIVITY_LOG_DAYS = 30;

const COIN_MODE_LABELS = {
  listen: '聽一聽',
  match: '配一配',
  build: '砌一砌',
  'common-sense-heroes': '常識・人物',
  'common-sense-safe': '常識・安全',
  'common-sense-manners': '常識・禮貌',
  'common-sense-transport': '常識・交通',
  'common-sense-weather': '常識・天氣',
  'common-sense-festivals': '常識・節日',
  'common-sense-recycle': '常識・環保',
  'common-sense-food': '常識・食物',
  'common-sense-body': '常識・身體',
  'common-sense-emotions': '常識・情緒',
  'common-sense-construction-trucks': '常識・工程車',
  'common-sense-water-cycle': '常識・水循環',
  'common-sense-comic-rain': '面試四格・落大雨',
  'common-sense-comic-mtr': '面試四格・港鐵',
  'common-sense-comic-park': '面試四格・公園',
  'common-sense-comic-lost': '面試四格・商場',
  'common-sense-comic-spill': '面試四格・課室',
  'common-sense-comic-share': '面試四格・分享',
  'common-sense-daily-mix': '常識・每日小博士',
  'hanzi-write': '學寫字',
  'fire-rescue': '寫字救火',
  'fire-rescue-estate': '寫字救火・屋邨',
  'fire-rescue-factory': '寫字救火・工廠大廈',
  'fire-rescue-office': '寫字救火・寫字樓',
  'fire-rescue-school': '寫字救火・學校',
  'fire-rescue-restaurant': '寫字救火・餐廳',
  'fire-rescue-farm': '寫字救火・農場',
  'hanzi-write-ch1': '學寫字・第1章',
  'hanzi-write-ch2': '學寫字・第2章',
  'hanzi-write-ch3': '學寫字・第3章',
  'hanzi-write-ch4': '學寫字・第4章',
  'hanzi-write-ch5': '學寫字・第5章',
  'hanzi-write-ch6': '學寫字・第6章',
  'hanzi-write-ch7': '學寫字・第7章',
  'hanzi-write-ch8': '學寫字・第8章',
  'hanzi-write-ch9': '學寫字・第9章',
  'hanzi-write-ch10': '學寫字・第10章',
  'listen-find-fruit-shop': '聽聲搵圖・水果店',
  'listen-find-farm': '聽聲搵圖・農場',
  'listen-find-zoo': '聽聲搵圖・動物園',
  'listen-find-construction-site': '聽聲搵圖・工程車工地',
  'phonics-rescue-l1': 'Phonics 救援・Level 1',
  'phonics-rescue-l2': 'Phonics 救援・Level 2',
  'phonics-rescue-l3': 'Phonics 救援・Level 3',
  'phonics-rescue-l4': 'Phonics 救援・Level 4',
  'phonics-rescue-l5': 'Phonics 救援・Level 5',
  'phonics-rescue-l6': 'Phonics 救援・Level 6',
  'phonics-magic-swap': 'Phonics 換頭魔術箱',
  'phonics-word-ladder': 'Phonics 百變詞梯',
  'phonics-magic-e': 'Phonics Magic E 魔法棒',
  'phonics-fishing': 'Phonics 魔法釣魚池',
  'interview-prep-flags': '面試練習室・國旗區旗',
  'interview-prep-places': '面試練習室・國家定地區',
  'interview-prep-opposites': '面試練習室・相反詞',
  'interview-prep-colors': '面試練習室・顏色',
  'interview-prep-animals': '面試練習室・動物昆蟲',
  'interview-prep-english': '面試練習室・英文睇字認圖',
  'interview-prep-logic': '面試練習室・思維邏輯王牌',
  'interview-prep-zh-grammar': '面試練習室・小一二中文語文',
  'interview-prep-en-grammar': '面試練習室・P1–P2 英文句式',
  xiaopu: '普通話・熊貓小普',
};

/** 中文認字每日三個幣位（聽／配／砌） */
const COIN_MODES = ['listen', 'match', 'build'];
/** 其他科目獨立一日一幣；唔佔中文三個幣位 */
const EXTRA_COIN_MODES = [
  'common-sense-heroes',
  'common-sense-safe',
  'common-sense-manners',
  'common-sense-transport',
  'common-sense-weather',
  'common-sense-festivals',
  'common-sense-recycle',
  'common-sense-food',
  'common-sense-body',
  'common-sense-emotions',
  'common-sense-construction-trucks',
  'common-sense-water-cycle',
  'common-sense-comic-rain',
  'common-sense-comic-mtr',
  'common-sense-comic-park',
  'common-sense-comic-lost',
  'common-sense-comic-spill',
  'common-sense-comic-share',
  'common-sense-daily-mix',
  'hanzi-write',
  'fire-rescue',
  'fire-rescue-estate',
  'fire-rescue-factory',
  'fire-rescue-office',
  'fire-rescue-school',
  'fire-rescue-restaurant',
  'fire-rescue-farm',
  'hanzi-write-ch1',
  'hanzi-write-ch2',
  'hanzi-write-ch3',
  'hanzi-write-ch4',
  'hanzi-write-ch5',
  'hanzi-write-ch6',
  'hanzi-write-ch7',
  'hanzi-write-ch8',
  'hanzi-write-ch9',
  'hanzi-write-ch10',
  'listen-find-fruit-shop',
  'listen-find-farm',
  'listen-find-zoo',
  'listen-find-construction-site',
  'phonics-rescue-l1',
  'phonics-rescue-l2',
  'phonics-rescue-l3',
  'phonics-rescue-l4',
  'phonics-rescue-l5',
  'phonics-rescue-l6',
  'phonics-magic-swap',
  'phonics-word-ladder',
  'phonics-magic-e',
  'phonics-fishing',
  'interview-prep-flags',
  'interview-prep-places',
  'interview-prep-opposites',
  'interview-prep-colors',
  'interview-prep-animals',
  'interview-prep-english',
  'interview-prep-logic',
  'interview-prep-zh-grammar',
  'interview-prep-en-grammar',
  'xiaopu',
];
const ALL_COIN_MODES = COIN_MODES.concat(EXTRA_COIN_MODES);

const PROFILE_FIELD_KEYS = Object.keys(DEFAULT_PROFILE_STATE);

function emptyProfile() {
  return {
    ...DEFAULT_PROFILE_STATE,
    starsDate: todayKey(),
    coinsDate: todayKey(),
    coinsToday: {},
    roundProgress: {},
    wordStats: {},
    phonicsSkillStats: { recognition: {}, blending: {}, segmenting: {} },
    coinLog: {},
    activityLog: {},
    storyCoinsToday: {},
    storyReadIds: {},
    passedKeys: {},
    hanziWriteProgress: { chars: {}, warmups: {}, chapters: {} },
  };
}

function emptyRoot() {
  return {
    schemaVersion: SCHEMA_VERSION,
    activeProfileId: null,
    profiles: {
      kaka: emptyProfile(),
      heihei: emptyProfile(),
    },
  };
}

function isProfileRoot(parsed) {
  return !!(
    parsed &&
    typeof parsed === 'object' &&
    (parsed.schemaVersion || 0) >= SCHEMA_VERSION &&
    parsed.profiles &&
    typeof parsed.profiles === 'object'
  );
}

function extractProfileFields(obj) {
  const out = emptyProfile();
  if (!obj || typeof obj !== 'object') return out;
  PROFILE_FIELD_KEYS.forEach((k) => {
    if (obj[k] !== undefined) out[k] = obj[k];
  });
  return out;
}

function pruneActivityLog(log) {
  const src = log && typeof log === 'object' ? log : {};
  const today = todayKey();
  const keep = {};
  for (let i = 0; i < ACTIVITY_LOG_DAYS; i += 1) {
    const day = shiftDayKey(today, -i);
    if (Array.isArray(src[day]) && src[day].length) keep[day] = src[day];
  }
  return keep;
}

function appendActivityEntry(profile, entry) {
  const day = todayKey();
  const log = pruneActivityLog(profile.activityLog);
  const list = Array.isArray(log[day]) ? [...log[day]] : [];
  list.push({
    at: new Date().toISOString(),
    kind: String(entry.kind || 'play'),
    label: String(entry.label || entry.kind || '活動'),
    coin: entry.coin ? 1 : 0,
    ...(entry.id ? { id: String(entry.id) } : {}),
  });
  log[day] = list;
  profile.activityLog = log;
}

function applyDailyReset(profile) {
  if (profile.coinsDate !== todayKey()) {
    profile.coinsDate = todayKey();
    profile.coinsToday = {};
    profile.storyCoinsToday = {};
    profile.roundProgress = {};
  }
  if (profile.starsDate !== todayKey()) {
    profile.starsToday = 0;
    profile.starsDate = todayKey();
  }
  if (!profile.coinsToday || typeof profile.coinsToday !== 'object') profile.coinsToday = {};
  if (!profile.storyCoinsToday || typeof profile.storyCoinsToday !== 'object') profile.storyCoinsToday = {};
  if (!profile.storyReadIds || typeof profile.storyReadIds !== 'object') profile.storyReadIds = {};
  if (!profile.roundProgress || typeof profile.roundProgress !== 'object') profile.roundProgress = {};
  if (!profile.wordStats || typeof profile.wordStats !== 'object') profile.wordStats = {};
  profile.phonicsSkillStats = normalizePhonicsSkillStats(profile.phonicsSkillStats);
  profile.phonicsLearningVersion = 1;
  if (!profile.coinLog || typeof profile.coinLog !== 'object') profile.coinLog = {};
  profile.activityLog = pruneActivityLog(profile.activityLog);
  if (!profile.passedKeys || typeof profile.passedKeys !== 'object') profile.passedKeys = {};
  if (!profile.hanziWriteProgress || typeof profile.hanziWriteProgress !== 'object') {
    profile.hanziWriteProgress = { chars: {}, warmups: {}, chapters: {} };
  } else {
    const hw = profile.hanziWriteProgress;
    profile.hanziWriteProgress = {
      chars: hw.chars && typeof hw.chars === 'object' ? hw.chars : {},
      warmups: hw.warmups && typeof hw.warmups === 'object' ? hw.warmups : {},
      chapters: hw.chapters && typeof hw.chapters === 'object' ? hw.chapters : {},
    };
  }
  profile.homeProgress = normalizeHomeProgress(profile.homeProgress);
  return profile;
}

const HOME_ROOM_IDS = ['living', 'bedroom', 'kitchen', 'playroom'];

function defaultHomeProgress() {
  return {
    welcomeStars: 12,
    starsSpent: 0,
    badgeBonus: 0,
    unlockedRooms: ['living'],
    ownedItems: ['sofa-warm', 'rug-sun'],
    ownedOutfits: ['daily'],
    outfit: 'daily',
    nightMode: false,
    claimedBadges: [],
    placed: {
      living: { sofa: 'sofa-warm', rug: 'rug-sun' },
      bedroom: {},
      kitchen: {},
      playroom: {},
    },
  };
}

function normalizeHomeProgress(value) {
  const base = defaultHomeProgress();
  if (!value || typeof value !== 'object') return base;
  const uniq = (arr, fallback) => {
    const src = Array.isArray(arr) ? arr : fallback;
    return Array.from(new Set(src.filter((x) => typeof x === 'string' && x)));
  };
  const unlockedRooms = uniq(value.unlockedRooms, base.unlockedRooms);
  if (!unlockedRooms.includes('living')) unlockedRooms.unshift('living');
  const ownedItems = uniq(value.ownedItems, base.ownedItems);
  const ownedOutfits = uniq(value.ownedOutfits, base.ownedOutfits);
  if (!ownedOutfits.includes('daily')) ownedOutfits.unshift('daily');
  const placed = {};
  HOME_ROOM_IDS.forEach((roomId) => {
    const srcRoom = value.placed && typeof value.placed[roomId] === 'object' && value.placed[roomId] ? value.placed[roomId] : {};
    placed[roomId] = { ...srcRoom };
  });
  return {
    welcomeStars: Math.max(0, Number(value.welcomeStars ?? base.welcomeStars) || 0),
    starsSpent: Math.max(0, Number(value.starsSpent) || 0),
    badgeBonus: Math.max(0, Number(value.badgeBonus) || 0),
    unlockedRooms,
    ownedItems,
    ownedOutfits,
    outfit: typeof value.outfit === 'string' && ownedOutfits.includes(value.outfit) ? value.outfit : 'daily',
    nightMode: Boolean(value.nightMode),
    claimedBadges: uniq(value.claimedBadges, []),
    placed,
  };
}

const PHONICS_SKILLS = ['recognition', 'blending', 'segmenting'];

function normalizePhonicsSkillStats(value) {
  const src = value && typeof value === 'object' ? value : {};
  const out = {};
  PHONICS_SKILLS.forEach((skill) => {
    out[skill] = src[skill] && typeof src[skill] === 'object' && !Array.isArray(src[skill]) ? src[skill] : {};
  });
  return out;
}

function applyEconomyMigration(profile, parsedSource) {
  const src = parsedSource && typeof parsedSource === 'object' ? parsedSource : {};
  let migrated = false;
  if (!src.economyVersion) {
    profile.coinsTotal = Math.floor((profile.totalStars || 0) / 10);
    profile.economyVersion = 1;
    migrated = true;
  }
  if ((src.economyVersion || 0) < 2) {
    profile.economyVersion = 2;
    migrated = true;
  }
  if (!profile.economyVersion) {
    profile.economyVersion = 2;
    migrated = true;
  }
  return migrated;
}

function seedCoinLogFromToday(profile) {
  if (!profile.coinLog || typeof profile.coinLog !== 'object') profile.coinLog = {};
  const today = todayKey();
  if (profile.coinLog[today] != null) return;
  const n = COIN_MODES.reduce((sum, m) => sum + (profile.coinsToday && profile.coinsToday[m] ? 1 : 0), 0);
  if (n > 0 && profile.coinsDate === today) profile.coinLog[today] = n;
}

function migrateLegacyToRoot(parsed) {
  const kaka = extractProfileFields(parsed);
  applyEconomyMigration(kaka, parsed);
  applyDailyReset(kaka);
  seedCoinLogFromToday(kaka);
  const root = emptyRoot();
  root.profiles.kaka = kaka;
  root.profiles.heihei = emptyProfile();
  root.activeProfileId = null;
  return root;
}

function readRaw() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeRaw(obj) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
  } catch {
    // iPad 私密模式等情況：忽略
  }
}

function normalizeRoot(parsed) {
  const root = emptyRoot();
  root.activeProfileId = PROFILE_IDS.includes(parsed.activeProfileId) ? parsed.activeProfileId : null;
  PROFILE_IDS.forEach((id) => {
    const src = parsed.profiles && parsed.profiles[id];
    const profile = extractProfileFields(src);
    // 已經係 Profile root 就唔可以因單一 profile 缺 economyVersion
    // 而重新用星星計幣；保留現有 coinsTotal，只補返現行版本。
    const profileSource = src && src.economyVersion ? src : { ...(src || {}), economyVersion: 2 };
    applyEconomyMigration(profile, profileSource);
    applyDailyReset(profile);
    seedCoinLogFromToday(profile);
    root.profiles[id] = profile;
  });
  return root;
}

function loadRoot() {
  const raw = readRaw();
  if (!raw) {
    const root = emptyRoot();
    writeRaw(root);
    return root;
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    const root = emptyRoot();
    writeRaw(root);
    return root;
  }

  if (isProfileRoot(parsed)) {
    const root = normalizeRoot(parsed);
    writeRaw(root);
    return root;
  }

  const root = migrateLegacyToRoot(parsed);
  writeRaw(root);
  return root;
}

function persistRoot(root) {
  writeRaw(root);
  return root;
}

function activeId(root = loadRoot()) {
  return PROFILE_IDS.includes(root.activeProfileId) ? root.activeProfileId : 'kaka';
}

function loadState() {
  const root = loadRoot();
  return { ...root.profiles[activeId(root)] };
}

function saveState(state) {
  if (isProfileRoot(state)) {
    persistRoot(normalizeRoot(state));
    return loadState();
  }
  const root = loadRoot();
  const id = activeId(root);
  const next = extractProfileFields({ ...root.profiles[id], ...state });
  applyDailyReset(next);
  root.profiles[id] = next;
  persistRoot(root);
  return { ...next };
}

function updateState(patch) {
  const next = { ...loadState(), ...patch };
  return saveState(next);
}

function hasActiveProfile() {
  return PROFILE_IDS.includes(loadRoot().activeProfileId);
}

function getActiveProfileId() {
  return loadRoot().activeProfileId;
}

function getActiveProfile() {
  const id = getActiveProfileId();
  return id ? PROFILES[id] : null;
}

function setActiveProfile(id) {
  if (!PROFILE_IDS.includes(id)) return loadState();
  const root = loadRoot();
  root.activeProfileId = id;
  persistRoot(root);
  return loadState();
}

/** 答對時嘗試加星；回傳 { state, gained, capped } */
function tryEarnStar() {
  const state = loadState();
  if (state.starsDate !== todayKey()) {
    state.starsToday = 0;
    state.starsDate = todayKey();
  }

  // 新規則：星星只係紀錄，唔再有每日上限（上限而家係「每種玩法一日一個幣」）
  state.starsToday += 1;
  state.totalStars += 1;
  saveState(state);
  return { state, gained: true, capped: false };
}

function redeemableCoins() {
  return loadState().coinsTotal || 0;
}

/** 今日每種玩法賺咗幾多個幣（每種最多 1） */
function coinsTodayMap() {
  const s = loadState();
  const out = {};
  COIN_MODES.forEach((m) => {
    out[m] = s.coinsToday && s.coinsToday[m] ? 1 : 0;
  });
  return out;
}

function coinsTodayCount() {
  const m = coinsTodayMap();
  return COIN_MODES.reduce((n, k) => n + m[k], 0);
}

/** 完成一輪：派幣。同一種玩法一日只派一次。 */
function earnCoinForMode(mode, label) {
  const state = loadState();
  if (!ALL_COIN_MODES.includes(mode)) return { state, gained: false, already: false };
  if (state.coinsToday[mode]) {
    return { state, gained: false, already: true };
  }
  const day = todayKey();
  state.coinsToday = { ...state.coinsToday, [mode]: 1 };
  state.coinsTotal = (state.coinsTotal || 0) + 1;
  state.coinLog = { ...(state.coinLog || {}), [day]: ((state.coinLog || {})[day] || 0) + 1 };
  appendActivityEntry(state, {
    kind: mode,
    label: label || COIN_MODE_LABELS[mode] || mode,
    coin: 1,
    id: mode,
  });
  saveState(state);
  return { state, gained: true, already: false };
}

// Complete the round and award its daily coin in the same profile write.
function completeFireRescueRound(chapterId, roundId, nextIndex) {
  const legacyFinalIndices = { estate: 11, factory: 10, office: 10, school: 10, restaurant: 10, farm: 12 };
  const upgradedChapters = new Set(['factory', 'office', 'school', 'restaurant']);
  if (!hasActiveProfile() || !Object.prototype.hasOwnProperty.call(legacyFinalIndices, chapterId)) return { ok: false };
  const state = loadState();
  const progress = state.fireRescueProgress;
  const round = progress?.rounds?.[chapterId];
  if (!round || round.id !== roundId || !Array.isArray(round.chars) || round.chars.length !== 10) return { ok: false };
  const expectedFinal = upgradedChapters.has(chapterId) && round.routeVersion === 2 ? 12 : legacyFinalIndices[chapterId];
  if (expectedFinal !== nextIndex) return { ok: false };
  if (round.index === nextIndex) return { ok: true, gained: false, already: true };
  if (round.index !== nextIndex - 1) return { ok: false };
  state.fireRescueProgress = { ...progress, rounds: { ...progress.rounds, [chapterId]: { ...round, index: nextIndex } } };
  // 每章獨立一粒每日金幣（與 listen-find 每章獨立一致）。
  const mode = `fire-rescue-${chapterId}`;
  const already = Boolean(state.coinsToday[mode]);
  if (!already) {
    const day = todayKey();
    state.coinsToday = { ...state.coinsToday, [mode]: 1 };
    state.coinsTotal = (state.coinsTotal || 0) + 1;
    state.coinLog = { ...state.coinLog, [day]: ((state.coinLog || {})[day] || 0) + 1 };
    appendActivityEntry(state, { kind: mode, label: COIN_MODE_LABELS[mode], coin: 1, id: mode });
  }
  saveState(state);
  return { ok: true, gained: !already, already };
}

function hasStoryCoinToday(storyId) {
  if (!storyId) return false;
  const state = loadState();
  return !!(state.storyCoinsToday && state.storyCoinsToday[storyId]);
}

function isStoryRead(storyId) {
  if (!storyId) return false;
  const state = loadState();
  return !!(state.storyReadIds && state.storyReadIds[storyId]);
}

function markStoriesRead(ids) {
  const list = Array.isArray(ids) ? ids : [];
  if (!list.length) return loadState();
  const state = loadState();
  const next = { ...(state.storyReadIds || {}) };
  list.forEach((id) => {
    if (id) next[String(id)] = true;
  });
  state.storyReadIds = next;
  saveState(state);
  return state;
}

/** 家庭日記：每本故事今日完成派 1 幣；換日可再攞。 */
function earnStoryCoin(storyId, label) {
  const state = loadState();
  if (!storyId) return { state, gained: false, already: false };
  if (state.storyCoinsToday && state.storyCoinsToday[storyId]) {
    state.storyReadIds = { ...(state.storyReadIds || {}), [storyId]: true };
    saveState(state);
    return { state, gained: false, already: true };
  }
  const day = todayKey();
  state.storyCoinsToday = { ...(state.storyCoinsToday || {}), [storyId]: 1 };
  state.storyReadIds = { ...(state.storyReadIds || {}), [storyId]: true };
  state.coinsTotal = (state.coinsTotal || 0) + 1;
  state.coinLog = { ...(state.coinLog || {}), [day]: ((state.coinLog || {})[day] || 0) + 1 };
  appendActivityEntry(state, {
    kind: 'story',
    label: label || `日記・${storyId}`,
    coin: 1,
    id: storyId,
  });
  saveState(state);
  return { state, gained: true, already: false };
}

/** 今日所有來源賺到嘅幣（含日記／寫字／常識等）。 */
function coinsEarnedToday() {
  const state = loadState();
  const day = todayKey();
  if (state.coinLog && state.coinLog[day] != null) return state.coinLog[day] || 0;
  let n = 0;
  Object.values(state.coinsToday || {}).forEach((v) => {
    if (v) n += 1;
  });
  Object.values(state.storyCoinsToday || {}).forEach((v) => {
    if (v) n += 1;
  });
  return n;
}

/** 某日活動列表（新→舊）。預設今日。 */
function activityHistoryForDay(day = todayKey()) {
  const log = loadState().activityLog || {};
  const list = Array.isArray(log[day]) ? [...log[day]] : [];
  return list.reverse();
}

function todayActivity() {
  return activityHistoryForDay(todayKey());
}

function shiftDayKey(key, delta) {
  const [y, m, d] = key.split('-').map((n) => parseInt(n, 10));
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + delta);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

/** 近 N 日賺幣（含今日），舊→新。 */
function coinHistory(days = 14) {
  const log = loadState().coinLog || {};
  const today = todayKey();
  const out = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const date = shiftDayKey(today, -i);
    out.push({ date, count: log[date] || 0, isToday: date === today });
  }
  return out;
}

/** 未完成嘅輪次：中途走咗返嚟仲喺度（key = 玩法|主題|書） */
function loadRoundProgress(key) {
  const s = loadState();
  const arr = s.roundProgress && s.roundProgress[key];
  return Array.isArray(arr) ? arr : [];
}

function saveRoundProgress(key, ids) {
  const state = loadState();
  state.roundProgress = { ...state.roundProgress, [key]: [...ids] };
  saveState(state);
  return state;
}

function clearRoundProgress(key) {
  const state = loadState();
  const next = { ...state.roundProgress };
  delete next[key];
  state.roundProgress = next;
  saveState(state);
  return state;
}

function markTopicPassed(topicId, bookId) {
  if (!topicId) return loadState();
  const state = loadState();
  const key = bookId ? `${topicId}|${bookId}` : topicId;
  state.passedKeys = { ...(state.passedKeys || {}), [key]: true };
  saveState(state);
  return state;
}

function isKeyPassed(topicId, bookId) {
  const passed = loadState().passedKeys || {};
  if (bookId) return !!passed[`${topicId}|${bookId}`];
  return !!passed[topicId];
}

function isTopicPassed(topic) {
  if (!topic) return false;
  const passed = loadState().passedKeys || {};
  if (passed[topic.id]) return true;
  if (Array.isArray(topic.books)) {
    return topic.books.some((b) => passed[`${topic.id}|${b.id}`]);
  }
  return false;
}

/** 答啱／答錯都記低，俾出題加權同進度頁統計用。 */
function recordWordResult(wordId, correct) {
  if (!wordId) return loadState();
  const state = loadState();
  const mode = arguments.length >= 3 && arguments[2] ? arguments[2] : 'recognition';
  const prev = state.wordStats[wordId] || { right: 0, wrong: 0, streak: 0, lastRightDay: null };
  const next = { ...prev, byMode: { ...(prev.byMode || {}) } };
  const modePrev = next.byMode[mode] || { right: 0, wrong: 0, streak: 0, lastRightDay: null };
  const modeNext = { ...modePrev };
  if (correct) {
    modeNext.right += 1;
    modeNext.streak += 1;
    modeNext.lastRightDay = todayKey();
  } else {
    modeNext.wrong += 1;
    modeNext.streak = 0;
  }
  next.byMode[mode] = modeNext;
  // 保持舊版 right/wrong/streak 欄位向後兼容；砌字支架不會令認字變成已掌握。
  if (mode === 'recognition') {
    next.right = modeNext.right;
    next.wrong = modeNext.wrong;
    next.streak = modeNext.streak;
    next.lastRightDay = modeNext.lastRightDay;
  }
  state.wordStats = { ...state.wordStats, [wordId]: next };
  saveState(state);
  return state;
}

function getCoinModeForGame(mode) {
  return mode === 'chain' ? 'build' : mode;
}

/**
 * 記錄 Phonics 三種能力。recent 只留最近 10 次，足夠之後判斷跨日穩定度，
 * 同時避免 localStorage 隨使用時間無限增長。
 */
function recordPhonicsSkillResult(skill, itemId, correct) {
  if (!PHONICS_SKILLS.includes(skill) || !itemId) return loadState();
  const state = loadState();
  const allStats = normalizePhonicsSkillStats(state.phonicsSkillStats);
  const day = todayKey();
  const prev = allStats[skill][itemId] || {
    right: 0,
    wrong: 0,
    streak: 0,
    lastRightDay: null,
    lastAttemptDay: null,
    recent: [],
  };
  const next = {
    ...prev,
    recent: Array.isArray(prev.recent) ? [...prev.recent] : [],
  };
  if (correct) {
    next.right = (next.right || 0) + 1;
    next.streak = (next.streak || 0) + 1;
    next.lastRightDay = day;
  } else {
    next.wrong = (next.wrong || 0) + 1;
    next.streak = 0;
  }
  next.lastAttemptDay = day;
  next.recent.push({ correct: !!correct, day });
  next.recent = next.recent.slice(-10);
  allStats[skill] = { ...allStats[skill], [itemId]: next };
  state.phonicsSkillStats = allStats;
  saveState(state);
  return state;
}

function isWordMastered(stats) {
  if (!stats) return false;
  return (stats.streak || 0) >= 3 || (stats.right || 0) >= 3;
}

/** 識咗幾多個字 + 最需要練嘅頭 10 個。 */
function summarizeMastery(wordIds) {
  const stats = loadState().wordStats || {};
  let mastered = 0;
  const ranked = [];
  wordIds.forEach((id) => {
    const s = stats[id];
    if (isWordMastered(s)) mastered += 1;
    ranked.push({
      id,
      wrong: s ? s.wrong || 0 : 0,
      streak: s ? s.streak || 0 : 0,
      score: (s ? s.wrong || 0 : 0) * 3 - (s ? s.streak || 0 : 0),
    });
  });
  ranked.sort((a, b) => b.score - a.score || a.streak - b.streak);
  const needPractice = ranked.filter((r) => r.wrong > 0).slice(0, 10);
  return { mastered, needPractice };
}

function resetStars() {
  return updateState({
    totalStars: 0,
    starsToday: 0,
    starsDate: todayKey(),
    coinsToday: {},
    storyCoinsToday: {},
    storyReadIds: {},
    coinsTotal: 0,
    coinsDate: todayKey(),
    roundProgress: {},
    wordStats: {},
    phonicsSkillStats: { recognition: {}, blending: {}, segmenting: {} },
    phonicsLearningVersion: 1,
    coinLog: {},
    activityLog: {},
    passedKeys: {},
    hanziWriteProgress: { chars: {}, warmups: {}, chapters: {} },
    fireRescueProgress: null,
  });
}

/** 唯讀：開門頁顯示各小朋友星／幣，唔觸發 migration 或寫入。 */
function getProfileSummary(id) {
  let profile = null;
  try {
    const parsed = JSON.parse(readRaw() || 'null');
    profile = parsed && parsed.profiles ? parsed.profiles[id] : null;
  } catch {
    profile = null;
  }
  if (!profile) return { totalStars: 0, coins: 0 };
  return {
    totalStars: Math.max(0, Number(profile.totalStars) || 0),
    coins: Math.max(0, Number(profile.coinsTotal) || 0),
  };
}

function loadHomeProgress() {
  return normalizeHomeProgress(loadState().homeProgress);
}

function saveHomeProgress(nextHome) {
  const state = loadState();
  state.homeProgress = normalizeHomeProgress(nextHome);
  saveState(state);
  return state.homeProgress;
}

/** 虛擬卡卡之家獨立「裝修星」：由學習幣／星星／徽章累計衍生，永不扣減現實 AEON 幣（coinsTotal）。 */
function homeStarsEarned(stateInput) {
  const state = stateInput || loadState();
  const hp = normalizeHomeProgress(state.homeProgress);
  const fromCoins = Math.max(0, Number(state.coinsTotal) || 0) * 5;
  const fromStars = Math.floor(Math.max(0, Number(state.totalStars) || 0) / 2);
  return hp.welcomeStars + fromCoins + fromStars + hp.badgeBonus;
}

function homeStarsBalance(stateInput) {
  const state = stateInput || loadState();
  const hp = normalizeHomeProgress(state.homeProgress);
  return Math.max(0, homeStarsEarned(state) - hp.starsSpent);
}

function spendHomeStars(cost) {
  const amount = Math.max(0, Math.floor(Number(cost) || 0));
  const state = loadState();
  const hp = normalizeHomeProgress(state.homeProgress);
  const balance = homeStarsBalance(state);
  if (amount > balance) {
    return { ok: false, balance, spent: hp.starsSpent };
  }
  hp.starsSpent += amount;
  state.homeProgress = hp;
  saveState(state);
  return { ok: true, balance: homeStarsBalance(state), spent: hp.starsSpent };
}

function claimHomeBadge(badgeId, bonus = 3) {
  if (!badgeId) return { ok: false, newlyClaimed: false, balance: homeStarsBalance() };
  const state = loadState();
  const hp = normalizeHomeProgress(state.homeProgress);
  if (hp.claimedBadges.includes(badgeId)) {
    return { ok: true, newlyClaimed: false, balance: homeStarsBalance(state) };
  }
  hp.claimedBadges = [...hp.claimedBadges, String(badgeId)];
  hp.badgeBonus += Math.max(0, Math.floor(Number(bonus) || 0));
  state.homeProgress = hp;
  saveState(state);
  return { ok: true, newlyClaimed: true, balance: homeStarsBalance(state) };
}

window.KakaStorage = {
  STORAGE_KEY,
  SCHEMA_VERSION,
  PROFILE_IDS,
  PROFILES,
  todayKey,
  loadState,
  saveState,
  updateState,
  tryEarnStar,
  redeemableCoins,
  resetStars,
  COIN_MODES,
  EXTRA_COIN_MODES,
  ALL_COIN_MODES,
  COIN_MODE_LABELS,
  ACTIVITY_LOG_DAYS,
  coinsTodayMap,
  coinsTodayCount,
  coinsEarnedToday,
  earnCoinForMode,
  completeFireRescueRound,
  earnStoryCoin,
  hasStoryCoinToday,
  isStoryRead,
  markStoriesRead,
  todayActivity,
  activityHistoryForDay,
  getCoinModeForGame,
  coinHistory,
  loadRoundProgress,
  saveRoundProgress,
  clearRoundProgress,
  recordWordResult,
  PHONICS_SKILLS,
  recordPhonicsSkillResult,
  isWordMastered,
  summarizeMastery,
  hasActiveProfile,
  getActiveProfileId,
  getActiveProfile,
  getProfileSummary,
  setActiveProfile,
  markTopicPassed,
  isKeyPassed,
  isTopicPassed,
  defaultHomeProgress,
  loadHomeProgress,
  saveHomeProgress,
  homeStarsEarned,
  homeStarsBalance,
  spendHomeStars,
  claimHomeBadge,
};
