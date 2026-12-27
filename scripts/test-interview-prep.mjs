#!/usr/bin/env node
/**
 * 小一面試班練習室 定向測試
 *   node scripts/test-interview-prep.mjs
 *
 * 覆蓋：資料完整性（對照三份工作紙）、無重複答案、雙模式切換、只溫弱項、
 *       進度／幣記錄（kaka-learn-v1 Profile 隔離）、無 drag-and-drop。
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

const html = read('interview-prep.html');
const css = read('css/interview-prep.css');
const js = read('js/interview-prep.js');
const dataSrc = read('data/interview-prep-data.js');
const storageSrc = read('js/storage.js');
const index = read('index.html');

/* ───────────── 1. 靜態結構 ───────────── */

assert.match(html, /id="back-link"/);
assert.match(html, /href="index\.html#screen-home"/, '無 history 時要返主頁畫面');
assert.match(html, /nav-back\.js/, '要用 nav-back.js 處理返回');
assert.match(html, /interview-comics\.html/, '要有面試四格直通捷徑');
assert.match(html, /id="mode-kid"/);
assert.match(html, /id="mode-parent"/);
assert.match(html, /id="weak-toggle"/);
assert.match(html, /id="btn-speak"/, '要提供手動讀一次');
assert.match(html, /家長引導小貼士/, '陪考模式要顯示家長小貼士');
assert.match(html, /id="view-match"/, '相反詞要有連線配對');
assert.match(html, /id="view-list"/, '要有詞彙表');
assert.doesNotMatch(html, /draggable|ondrop|ondragstart/i, '嚴禁 drag-and-drop');
assert.doesNotMatch(js, /draggable|ondrop|ondragstart|DragEvent/i, '嚴禁 drag-and-drop');
assert.doesNotMatch(css, /touch-action:\s*none/, '唔可以封鎖觸控捲動');

assert.match(js, /earnCoinForMode/, '完成一輪要派幣');
assert.match(js, /tryEarnStar/, '答啱要記星');
assert.match(js, /今日已經攞咗呢一關嘅幣/, '已攞過唔可以誤導再派幣');
assert.match(js, /speakEnglishTerm/, '英文答啱要播標準英文發音');
assert.match(js, /zh-HK|en-GB|en-US|speakTerm/, '要有語音引導');
assert.match(js, /cancelAllSpeech/, '切去陪考模式要靜音');

/* 主頁捷徑卡 */
const homeStart = index.indexOf('id="screen-home"');
const home = homeStart >= 0 ? index.slice(homeStart, index.indexOf('</section>', homeStart)) : '';
assert.match(home, /id="btn-start-interview-prep"/, '主頁要有練習室捷徑卡');
assert.match(home, /interview-prep\.html/, '主頁卡要連去獨立頁');
// 用穩定 id 檢查入口；唔好斷言卡名／副標中文字（改版時成日誤報，見 check_tests_use_stable_selectors）。
for (const id of ['btn-start-topics', 'btn-start-english', 'btn-start-math', 'btn-start-common-sense']) {
  assert.ok(home.includes(`id="${id}"`), `主頁科目入口唔可以冇咗：${id}`);
}
const topics = index.includes('id="screen-topics"') ? index.slice(index.indexOf('id="screen-topics"')) : '';
assert.doesNotMatch(topics, /interview-prep/, '練習室唔可以掛喺中文主題頁下面');

/* ───────────── 2. 載入資料 ───────────── */

function loadData() {
  const sandbox = { window: {} };
  sandbox.window.window = sandbox.window;
  vm.createContext(sandbox);
  vm.runInContext(dataSrc, sandbox);
  return sandbox.window.KAKA_INTERVIEW_PREP;
}

const DATA = loadData();

/* 模組一：國旗（18 面，含原 6 面） */
assert.ok(DATA.FLAGS.length >= 18, `國旗／區旗至少 18 面（實際 ${DATA.FLAGS.length}）`);
const flagNames = new Set(DATA.FLAGS.map((f) => f.name));
for (const name of ['中國', '日本', '美國', '英國', '韓國', '香港區旗', '加拿大', '法國', '澳洲', '瑞士', '澳門區旗']) {
  assert.ok(flagNames.has(name), `缺少國旗／區旗：${name}`);
}
for (const f of DATA.FLAGS) {
  assert.equal(typeof DATA.FLAG_SVG[f.id], 'function', `缺少國旗 SVG：${f.id}`);
  const svg = DATA.FLAG_SVG[f.id]();
  assert.match(svg, /^<svg/, `${f.id} 要輸出 SVG`);
  assert.match(svg, /viewBox="0 0 90 60"/, `${f.id} 要有 viewBox`);
  assert.ok(f.mnemonic && f.mnemonic.length > 4, `${f.name} 要有粵語記憶口訣`);
  assert.ok(f.tip && f.tip.length > 4, `${f.name} 要有家長小貼士`);
}
assert.equal(DATA.FLAGS.filter((f) => f.star).map((f) => f.name).sort().join('|'), ['日本', '美國', '英國', '韓國'].sort().join('|'), '☆ 重點要係英／韓／日／美');
assert.ok(DATA.FLAG_LANDMARKS.length >= 12, '世界地標配對至少 12 題');

/* 模組一：國家定地區（30 地名含原 14 地名＋香港四區＋首都） */
assert.ok(DATA.PLACES.length >= 30, `地名至少 30 個（實際 ${DATA.PLACES.length}）`);
const lv1Countries = DATA.PLACES.filter((p) => p.level === 1 && p.isCountry).map((p) => p.name).sort();
const lv1NonCountries = DATA.PLACES.filter((p) => p.level === 1 && !p.isCountry).map((p) => p.name).sort();
assert.equal(lv1Countries.join('|'), ['中國', '日本', '泰國', '美國', '英國', '韓國', '法國'].sort().join('|'), 'Lv.1 國家要 7 個');
assert.equal(lv1NonCountries.join('|'), ['上海', '北京', '九龍', '巴黎', '東京', '尖沙咀', '香港'].sort().join('|'), 'Lv.1 非國家要 7 個');
for (const p of DATA.PLACES) assert.ok(p.why && p.why.length > 4, `${p.name} 要有點解提示`);
assert.ok(DATA.HK_DISTRICTS.length >= 12, '香港四區至少 12 題');
assert.ok(DATA.CAPITAL_QUIZ.length >= 8, '世界首都配對至少 8 題');

/* 模組二：相反詞（22 對含原 12 對）＋近義詞＋句子填詞 */
assert.ok(DATA.OPPOSITES.length >= 22, `相反詞至少 22 對（實際 ${DATA.OPPOSITES.length}）`);
const oppWords = new Set(DATA.OPPOSITES.flatMap((o) => [o.a, o.b]));
for (const word of ['大', '小', '高', '矮', '深', '淺', '長', '短', '多', '少', '快', '慢', '上', '下', '開', '關', '冷', '熱', '新', '舊', '黑', '白', '哭', '笑', '安全', '危險', '整齊', '凌亂']) {
  assert.ok(oppWords.has(word), `相反詞缺少「${word}」`);
}
assert.equal(DATA.OPPOSITES.filter((o) => o.star).map((o) => o.a).sort().join('|'), ['新', '深', '開'].sort().join('|'), '☆ 相反詞要係深／開／新');
assert.ok(DATA.SYNONYMS.length >= 8, '近義詞至少 8 對');
assert.ok(DATA.OPPOSITE_CLOZE.length >= 8, '句子語境選詞至少 8 題');

/* 模組二：顏色（14 色含原 9 色＋描寫詞） */
assert.ok(DATA.ZH_COLORS.length >= 14, `中文顏色至少 14 色（實際 ${DATA.ZH_COLORS.length}）`);
for (const zh of ['紅色', '黃色', '橙色', '綠色', '藍色', '紫色', '黑色', '金色', '銀色', '白色', '粉紅色', '啡色', '灰色']) {
  assert.ok(DATA.ZH_COLORS.some((c) => c.zh === zh), `缺少顏色：${zh}`);
}
assert.ok(DATA.ZH_COLORS.find((c) => c.zh === '銀色').star, '銀色係老師劃線重點');
assert.match(DATA.ZH_COLORS.find((c) => c.zh === '金色').css, /gradient/, '金色要有質感色卡');
assert.ok(DATA.COLOR_PHRASES.length >= 8, '顏色描寫詞至少 8 題');

/* 模組二：動物（36 詞含原 24 詞＋部首＋科學分類） */
assert.ok(DATA.ANIMALS.length >= 36, `動物與昆蟲至少 36 詞（實際 ${DATA.ANIMALS.length}）`);
for (const zh of ['羊', '牛', '馬', '貓', '狗', '蛇', '熊', '鹿', '豬', '雞', '鴨', '鵝', '猴子', '白兔', '大象', '小鳥', '老鼠', '金魚', '獅子', '老虎', '烏龜', '毛蟲', '蝴蝶', '螞蟻']) {
  assert.ok(DATA.ANIMALS.some((a) => a.zh === zh), `缺少動物：${zh}`);
}
for (const zh of ['蛇', '雞', '鵝', '猴子', '老鼠', '獅子', '烏龜', '毛蟲', '螞蟻']) {
  assert.ok(DATA.ANIMALS.find((a) => a.zh === zh).star, `劃線字要標重點：${zh}`);
}
for (const a of DATA.ANIMALS) {
  assert.ok(a.tip && a.tip.length > 4, `${a.zh} 要有部首／記憶小貼士`);
  assert.ok(a.emoji || a.art, `${a.zh} 要有圖像`);
}
assert.match(DATA.ANIMALS.find((a) => a.zh === '蛇').tip, /虫/, '蛇要有虫字旁提示');
assert.match(DATA.ANIMALS.find((a) => a.zh === '鵝').tip, /我/, '鵝要有「我＋鳥」提示');
assert.ok(DATA.ANIMAL_RADICALS.length >= 6, '動物部首至少 6 題');
assert.ok(DATA.ANIMAL_CLASSES.length >= 6, '動物科學分類至少 6 題');

/* 模組三：英文（18 主題＋去撞樣＋句子＋猜謎） */
const allEn = DATA.EN_THEMES.flatMap((t) => t.words);
const enByWord = new Map(allEn.map((w) => [w.en, w]));
assert.ok(DATA.EN_THEMES.length >= 18, '英文主題至少 18 個');
assert.ok(allEn.length >= 180, `英文詞至少 180 個（實際 ${allEn.length}）`);
const required = [
  'Morning', 'Noon', 'Afternoon', 'Evening', 'Night', 'Midnight',
  'Hill', 'Water', 'Sky', 'Flower', 'Grass', 'Tree', 'Sun', 'Moon', 'Star', 'Cloud', 'Sea', 'Rainbow',
  'River', 'Snow', 'Leaf', 'Forest', 'Lake', 'Stone', 'Rock',
  'Dolphin', 'Jellyfish', 'Starfish', 'Shark', 'Sea turtle', 'Seahorse', 'Whale', 'Octopus',
  'Cycling', 'Basketball', 'Football', 'Running', 'Swimming', 'Dancing',
  'Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple', 'Pink', 'Black', 'White', 'Brown', 'Grey',
  'Dog', 'Cat', 'Fish', 'Bird', 'Rabbit', 'Turtle', 'Cow', 'Pig', 'Horse', 'Chicken', 'Sheep', 'Duck',
  'Lion', 'Tiger', 'Snake', 'Elephant', 'Zebra', 'Bear', 'Deer', 'Hippo',
  'School', 'Park', 'Beach', 'Airport', 'Library', 'Supermarket', 'Swimming Pool', 'Shopping Mall',
  'Hospital', 'Restaurant', 'Disneyland', 'Ocean Park', 'House',
  'Tooth / Teeth', 'Tongue', 'Face', 'Finger',
  'Elder brother', 'Younger brother', 'Elder sister', 'Younger sister',
  'Watermelon', 'Pineapple', 'Vegetable', 'Tomato', 'Carrot', 'Broccoli',
  'Ice cream', 'Chocolate', 'Candy', 'Milk', 'Soft drink',
  'Cheese', 'Soup', 'Cookie', 'Pizza', 'Block', 'Kite', 'Robot', 'Sit', 'Stand', 'Eat',
];
for (const word of required) {
  assert.ok(enByWord.has(word), `英文詞彙缺少：${word}`);
}
// 確認原本撞樣嘅 Emoji 已經全部換成獨立向量圖
assert.notEqual(enByWord.get('River').art, enByWord.get('Lake').art, 'River 同 Lake 要有獨立圖像');
assert.ok(enByWord.get('Park').art === 'park' && enByWord.get('Stone').art === 'stone' && enByWord.get('Rock').art === 'rock', 'Park/Stone/Rock 要用獨立向量圖');
assert.ok(enByWord.get('Swimming Pool').art === 'swimmingPool' && enByWord.get('Postman').art === 'postman' && enByWord.get('Ball').art === 'toyBall', 'Swimming Pool / Postman / Ball 要去撞樣');
for (const w of allEn) {
  assert.ok(w.zh && w.zh.length > 0, `${w.en} 要有繁體中文意思`);
  assert.ok(w.e || w.art || w.sw, `${w.en} 要有圖像`);
}
for (const art of [...allEn.filter((w) => w.art).map((w) => w.art), ...DATA.EN_GRAMMAR.filter((g) => g.art).map((g) => g.art)]) {
  assert.equal(typeof DATA.ART[art], 'function', `缺少自製示意圖：${art}`);
}
assert.ok(DATA.EN_SENTENCES.length >= 10, '英文填句至少 10 題');
assert.ok(DATA.EN_RIDDLES.length >= 10, '英文猜謎至少 10 題');

/* 新 Topic 7–9 資料完整性 */
assert.ok(DATA.LOGIC.length >= 24, '思維邏輯至少 24 題（Lv.1–3）');
assert.ok(DATA.ZH_GRAMMAR.length >= 30, '中文量詞與重組句子至少 30 題（Lv.1–3）');
assert.ok(DATA.ZH_GRAMMAR.filter((x) => x.kind === 'reorder').length >= 8, '重組句子至少 8 題');
assert.ok(DATA.EN_GRAMMAR.length >= 32, 'P1–P2 英文句式與問答至少 32 題（Lv.1–3）');

/* 幣位（9 大單元全部註冊） */
for (const key of [
  'interview-prep-flags', 'interview-prep-places', 'interview-prep-opposites',
  'interview-prep-colors', 'interview-prep-animals', 'interview-prep-english',
  'interview-prep-logic', 'interview-prep-zh-grammar', 'interview-prep-en-grammar',
]) {
  assert.match(storageSrc, new RegExp(`'${key}'`), `storage.js 要註冊 modeKey：${key}`);
}
assert.equal(DATA.UNITS.length, 9, '要有 9 個單元');
for (const u of DATA.UNITS) {
  assert.ok(u.modeKey.startsWith('interview-prep-'), `${u.id} 要有獨立 modeKey`);
}

/* ───────────── 3. 執行期：假 DOM ───────────── */

function makeEl(tag = 'div') {
  const handlers = {};
  const classSet = new Set();
  const el = {
    tagName: tag,
    dataset: {},
    style: {},
    children: [],
    disabled: false,
    textContent: '',
    _innerHTML: '',
    classList: {
      add: (c) => classSet.add(c),
      remove: (c) => classSet.delete(c),
      toggle: (c, on) => {
        const want = on === undefined ? !classSet.has(c) : !!on;
        if (want) classSet.add(c);
        else classSet.delete(c);
        return want;
      },
      contains: (c) => classSet.has(c),
    },
    set innerHTML(v) { this._innerHTML = v; },
    get innerHTML() { return this._innerHTML; },
    setAttribute() {},
    getAttribute() { return ''; },
    appendChild(child) { this.children.push(child); return child; },
    addEventListener(type, fn) { (handlers[type] ||= []).push(fn); },
    dispatch(type, evt = {}) { (handlers[type] || []).forEach((fn) => fn({ preventDefault() {}, ...evt })); },
    get parentElement() { return makeEl(); },
    querySelectorAll() { return []; },
  };
  return el;
}

function makeLocalStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    clear: () => map.clear(),
  };
}

function boot() {
  const els = new Map();
  const getEl = (id) => {
    if (!els.has(id)) els.set(id, makeEl());
    return els.get(id);
  };
  const localStorage = makeLocalStorage();
  const win = {};
  const context = {
    window: win,
    document: {
      readyState: 'complete',
      getElementById: getEl,
      querySelectorAll: () => [],
      body: makeEl('body'),
      createElement: (tag) => makeEl(tag),
      addEventListener() {},
    },
    localStorage,
    console,
    Date,
    Math,
    JSON,
    Set,
    Array,
    Object,
    String,
    Number,
    setTimeout: (fn) => fn(),
    clearTimeout: () => {},
  };
  context.window = context;
  context.window.scrollTo = () => {};
  context.window.addEventListener = () => {};
  vm.createContext(context);
  vm.runInContext(storageSrc, context);
  context.KakaSpeech = {
    speakTerm() {},
    speakEnglishTerm() {},
    speakCorrectFeedback() {},
    speakRetryFeedback() {},
    playCorrectCue() {},
    playTryAgainCue() {},
    playStarCue() {},
    cancelAllSpeech() {},
    warmVoices() {},
    warmEnglishVoice() {},
  };
  context.KakaNav = { bindBackLink() {} };
  vm.runInContext(dataSrc, context);
  vm.runInContext(js, context);
  return { context, getEl, localStorage };
}

const { context, getEl, localStorage } = boot();
const API = context.KakaInterviewPrep;
const S = context.KakaStorage;

/* 3a. 全 9 單元 × 三級難度 題庫生成 + 無重複答案 + 防劇透 */
for (const lv of [1, 2, 3]) {
  API.setLevel(lv);
  for (const unit of DATA.UNITS) {
    const qs = API.buildQuestions(unit.id, unit.id === 'english' ? 'all' : null, lv);
    assert.ok(qs.length > 0, `${unit.id} Lv.${lv} 要出到題`);
    if (unit.id === 'english') {
      assert.equal(qs.length, 10, `英文 Lv.${lv} 一輪要 10 題`);
    }
    if (unit.id === 'animals' && lv === 1) {
      for (const q of qs) {
        assert.ok(!q.speak.includes(q.stimulus.text), `動物認字題唔可以入題就讀出答案字「${q.stimulus.text}」`);
      }
    }
    for (const q of qs) {
      if (q.kind === 'two-way') {
        assert.equal(q.choices.length, 2, '分類題要兩個選擇');
        assert.equal(new Set(q.choices.map((c) => c.value)).size, 2, '分類題選擇唔可以重複');
        continue;
      }
      if (q.kind === 'reorder') {
        assert.ok(Array.isArray(q.parts) && q.parts.length >= 3, '重組句子至少要有 3 塊詞磚');
        continue;
      }
      const size = Math.min(4, Math.max(2, q.pool.length));
      const options = API.buildChoices(q.answer, q.pool, size);
      assert.ok(options.length >= 2, `${unit.id} Lv.${lv} 題目至少要有兩個選擇`);
      const keys = options.map((o) => API.visualKey(o));
      assert.equal(new Set(keys).size, keys.length, `${unit.id} Lv.${lv} 同一題嘅選擇圖像唔可以重複：${keys.join(',')}`);
      assert.ok(keys.includes(API.visualKey(q.answer)), `${unit.id} Lv.${lv} 選擇一定要包含答案`);
    }
  }
}
API.setLevel(1);

/* 3b. 只溫弱項 + 動態錯題本（Profile 隔離，答啱 2 次自動消星） */
assert.equal(API.hasWeakItems('flags'), true);
assert.equal(API.hasWeakItems('animals'), true);
assert.equal(API.hasWeakItems('places'), false, '國家定地區初始冇老師標重點');
assert.equal(API.hasWeakItems('english'), false, '英文初始冇老師標重點');

S.setActiveProfile('kaka');
API.recordMistake('places:beijing');
assert.equal(API.countProfileMistakes('places'), 1, '卡卡錯題本要記低 places:beijing');
assert.equal(API.hasWeakItems('places'), true, '有錯題後 hasWeakItems 要變 true');
S.setActiveProfile('heihei');
assert.equal(API.countProfileMistakes('places'), 0, '錯題本必須 Profile 隔離，唔可以影響禧禧');
S.setActiveProfile('kaka');
API.recordFirstTryCorrect('places:beijing');
assert.equal(API.countProfileMistakes('places'), 1, '首次答啱累積 streak=1，未消星');
API.recordFirstTryCorrect('places:beijing');
assert.equal(API.countProfileMistakes('places'), 0, '連續 2 次答啱後自動移出錯題本');

/* 3c. 雙模式與三級難度切換 */
getEl('mode-kid').dispatch('click');
assert.equal(API.getState().mode, 'kid', '預設／切返要係卡卡自玩');
getEl('mode-parent').dispatch('click');
assert.equal(API.getState().mode, 'parent', '要切到媽媽陪考');
getEl('mode-kid').dispatch('click');
assert.equal(API.getState().mode, 'kid');

getEl('level-2').dispatch('click');
assert.equal(API.getState().level, 2, '要切到 Lv.2 小一進階');
getEl('level-3').dispatch('click');
assert.equal(API.getState().level, 3, '要切到 Lv.3 小二挑戰');
getEl('level-1').dispatch('click');
assert.equal(API.getState().level, 1, '要切返 Lv.1 面試基礎');

/* 3d. 弱項開關 + 持久化 */
getEl('weak-toggle').dispatch('click');
assert.equal(API.getState().weakOnly, true, '要開到只溫弱項');
assert.match(localStorage.getItem('kaka-interview-prep-prefs'), /"weakOnly":true/);
const weakFlags = API.buildQuestions('flags', null, 1);
assert.equal(weakFlags.length, 8, '只溫弱項時 Lv.1 國旗要 8 題（4 面 ☆ × 2 種考法）');
getEl('weak-toggle').dispatch('click');
assert.equal(API.getState().weakOnly, false);

/* 3e. 進度／幣記錄（Profile 隔離，含新關卡） */
S.setActiveProfile('kaka');
const before = S.loadState();
const first = S.earnCoinForMode('interview-prep-flags', '面試練習室・國旗區旗');
assert.equal(first.gained, true, '第一次完成要派幣');
assert.equal(S.loadState().coinsTotal, (before.coinsTotal || 0) + 1);
const logicCoin = S.earnCoinForMode('interview-prep-logic', '面試練習室・思維邏輯王牌');
assert.equal(logicCoin.gained, true, '新關卡思維邏輯要有獨立每日幣');
const second = S.earnCoinForMode('interview-prep-flags', '面試練習室・國旗區旗');
assert.equal(second.gained, false, '同一日唔可以重複派幣');
assert.equal(second.already, true, '要回報今日已攞');
const star = S.tryEarnStar();
assert.equal(star.gained, true, '答啱要加星');
const kakaAfter = S.loadState();
assert.equal(kakaAfter.coinsToday['interview-prep-flags'], 1, '幣要記喺當前 Profile');
assert.equal(kakaAfter.coinsToday['interview-prep-logic'], 1, '新關卡幣要記喺當前 Profile');

const root2 = JSON.parse(localStorage.getItem('kaka-learn-v1'));
assert.equal(root2.profiles.kaka.coinsToday['interview-prep-flags'], 1);
assert.ok(!root2.profiles.heihei.coinsToday['interview-prep-flags'], '另一個 Profile 唔可以被影響');
assert.ok(!root2.profiles.heihei.coinsToday['interview-prep-logic'], '另一個 Profile 唔可以被新關卡影響');

console.log('✓ interview-prep 2.0：9 大單元 × 三級難度、防劇透、去撞樣、動態錯題本、重組句子、雙模式與幣隔離全部通過');
