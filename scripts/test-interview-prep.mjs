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

/* 模組一：國旗 */
assert.equal(DATA.FLAGS.length, 6, '國旗／區旗要 6 面');
const flagNames = DATA.FLAGS.map((f) => f.name).sort();
assert.equal(flagNames.join('|'), ['中國', '日本', '美國', '英國', '韓國', '香港區旗'].sort().join('|'), '國旗名單要啱');
for (const id of ['china', 'hongkong', 'uk', 'korea', 'japan', 'usa']) {
  assert.equal(typeof DATA.FLAG_SVG[id], 'function', `缺少國旗 SVG：${id}`);
  const svg = DATA.FLAG_SVG[id]();
  assert.match(svg, /^<svg/, `${id} 要輸出 SVG`);
  assert.match(svg, /viewBox="0 0 90 60"/, `${id} 要有 viewBox`);
}
for (const f of DATA.FLAGS) {
  assert.ok(f.mnemonic && f.mnemonic.length > 4, `${f.name} 要有粵語記憶口訣`);
  assert.ok(f.tip && f.tip.length > 4, `${f.name} 要有家長小貼士`);
}
assert.equal(DATA.FLAGS.filter((f) => f.star).map((f) => f.name).sort().join('|'), ['日本', '美國', '英國', '韓國'].sort().join('|'), '☆ 重點要係英／韓／日／美');

/* 模組一：國家定地區 */
assert.equal(DATA.PLACES.length, 14, '地名要 14 個');
const countries = DATA.PLACES.filter((p) => p.isCountry).map((p) => p.name).sort();
const nonCountries = DATA.PLACES.filter((p) => !p.isCountry).map((p) => p.name).sort();
assert.equal(countries.join('|'), ['中國', '日本', '泰國', '美國', '英國', '韓國', '法國'].sort().join('|'), '國家要 7 個');
assert.equal(nonCountries.join('|'), ['上海', '北京', '九龍', '巴黎', '東京', '尖沙咀', '香港'].sort().join('|'), '非國家要 7 個');
for (const p of DATA.PLACES) assert.ok(p.why && p.why.length > 4, `${p.name} 要有點解提示`);

/* 模組二：相反詞 */
assert.equal(DATA.OPPOSITES.length, 12, '相反詞要 12 對');
const oppWords = new Set(DATA.OPPOSITES.flatMap((o) => [o.a, o.b]));
for (const word of ['大', '小', '高', '矮', '深', '淺', '長', '短', '多', '少', '快', '慢', '上', '下', '開', '關', '冷', '熱', '新', '舊', '黑', '白', '哭', '笑']) {
  assert.ok(oppWords.has(word), `相反詞缺少「${word}」`);
}
assert.equal(DATA.OPPOSITES.filter((o) => o.star).map((o) => o.a).sort().join('|'), ['新', '深', '開'].sort().join('|'), '☆ 相反詞要係深／開／新');

/* 模組二：顏色 */
assert.equal(DATA.ZH_COLORS.length, 9, '中文顏色要 9 色');
for (const zh of ['紅色', '黃色', '橙色', '綠色', '藍色', '紫色', '黑色', '金色', '銀色']) {
  assert.ok(DATA.ZH_COLORS.some((c) => c.zh === zh), `缺少顏色：${zh}`);
}
assert.ok(DATA.ZH_COLORS.find((c) => c.zh === '銀色').star, '銀色係老師劃線重點');
assert.match(DATA.ZH_COLORS.find((c) => c.zh === '金色').css, /gradient/, '金色要有質感色卡');

/* 模組二：動物 */
assert.equal(DATA.ANIMALS.length, 24, '動物與昆蟲要 24 詞');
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

/* 模組三：英文 */
const allEn = DATA.EN_THEMES.flatMap((t) => t.words);
const enSet = new Set(allEn.map((w) => w.en));
assert.ok(DATA.EN_THEMES.length >= 16, '英文主題至少 16 個');
assert.ok(allEn.length >= 129, `英文詞至少 129 個（實際 ${allEn.length}）`);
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
  assert.ok(enSet.has(word), `英文詞彙缺少：${word}`);
}
for (const w of allEn) {
  assert.ok(w.zh && w.zh.length > 0, `${w.en} 要有繁體中文意思`);
  assert.ok(w.e || w.art || w.sw, `${w.en} 要有圖像`);
}
for (const art of DATA.EN_THEMES.flatMap((t) => t.words).filter((w) => w.art).map((w) => w.art)) {
  assert.equal(typeof DATA.ART[art], 'function', `缺少自製示意圖：${art}`);
}

/* 幣位 */
for (const key of ['interview-prep-flags', 'interview-prep-places', 'interview-prep-opposites', 'interview-prep-colors', 'interview-prep-animals', 'interview-prep-english']) {
  assert.match(storageSrc, new RegExp(`'${key}'`), `storage.js 要註冊 modeKey：${key}`);
}
assert.equal(DATA.UNITS.length, 6, '要有 6 個單元');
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

/* 3a. 題庫生成 + 無重複答案 */
for (const unit of DATA.UNITS) {
  for (const weak of [false, true]) {
    const qs = API.buildQuestions(unit.id, unit.id === 'english' ? 'all' : null);
    assert.ok(qs.length > 0, `${unit.id} 要出到題`);
    if (unit.id === 'english') {
      assert.equal(qs.length, 10, '英文一輪 10 題');
    }
    for (const q of qs) {
      if (q.kind === 'two-way') {
        assert.equal(q.choices.length, 2, '分類題要兩個選擇');
        assert.equal(new Set(q.choices.map((c) => c.value)).size, 2, '分類題選擇唔可以重複');
        continue;
      }
      const options = API.buildChoices(q.answer, q.pool, 4);
      assert.ok(options.length >= 2, `${unit.id} 題目至少要有兩個選擇`);
      const keys = options.map((o) => API.visualKey(o));
      assert.equal(new Set(keys).size, keys.length, `${unit.id} 同一題嘅選擇圖像唔可以重複：${keys.join(',')}`);
      assert.ok(keys.includes(API.visualKey(q.answer)), `${unit.id} 選擇一定要包含答案`);
    }
  }
}

/* 3b. 只溫弱項 */
assert.equal(API.hasWeakItems('flags'), true);
assert.equal(API.hasWeakItems('animals'), true);
assert.equal(API.hasWeakItems('places'), false, '國家定地區冇老師標重點');
assert.equal(API.hasWeakItems('english'), false, '英文冇老師標重點');

/* 3c. 雙模式切換 */
getEl('mode-kid').dispatch('click');
assert.equal(API.getState().mode, 'kid', '預設／切返要係卡卡自玩');
getEl('mode-parent').dispatch('click');
assert.equal(API.getState().mode, 'parent', '要切到媽媽陪考');
getEl('mode-kid').dispatch('click');
assert.equal(API.getState().mode, 'kid');

/* 3d. 弱項開關 + 持久化 */
getEl('weak-toggle').dispatch('click');
assert.equal(API.getState().weakOnly, true, '要開到只溫弱項');
assert.match(localStorage.getItem('kaka-interview-prep-prefs'), /"weakOnly":true/);
const weakFlags = API.buildQuestions('flags', null);
assert.equal(weakFlags.length, 8, '只溫弱項時國旗要 8 題（4 面 ☆ × 2 種考法）');
getEl('weak-toggle').dispatch('click');
assert.equal(API.getState().weakOnly, false);

/* 3e. 進度／幣記錄（Profile 隔離） */
S.setActiveProfile('kaka');
const before = S.loadState();
const first = S.earnCoinForMode('interview-prep-flags', '面試練習室・國旗區旗');
assert.equal(first.gained, true, '第一次完成要派幣');
assert.equal(S.loadState().coinsTotal, (before.coinsTotal || 0) + 1);
const second = S.earnCoinForMode('interview-prep-flags', '面試練習室・國旗區旗');
assert.equal(second.gained, false, '同一日唔可以重複派幣');
assert.equal(second.already, true, '要回報今日已攞');
const star = S.tryEarnStar();
assert.equal(star.gained, true, '答啱要加星');
const heiheiBefore = S.loadState();
assert.equal(heiheiBefore.coinsToday['interview-prep-flags'], 1, '幣要記喺當前 Profile');

const root2 = JSON.parse(localStorage.getItem('kaka-learn-v1'));
assert.equal(root2.profiles.kaka.coinsToday['interview-prep-flags'], 1);
assert.ok(!root2.profiles.heihei.coinsToday['interview-prep-flags'], '另一個 Profile 唔可以被影響');

console.log('✓ interview-prep：資料完整性、無重複答案、雙模式切換、弱項篩選、進度／幣隔離全部通過');
