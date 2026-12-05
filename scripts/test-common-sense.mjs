#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

const index = read('index.html');
const homeStart = index.indexOf('id="screen-home"');
const homeEnd = index.indexOf('</section>', homeStart);
const home = homeStart >= 0 ? index.slice(homeStart, homeEnd) : '';
const topicsStart = index.indexOf('id="screen-topics"');
const topics = topicsStart >= 0 ? index.slice(topicsStart) : '';
const html = read('common-sense.html');
const css = read('css/common-sense.css');
const js = read('js/common-sense.js');
const storage = read('js/storage.js');
const catalogSrc = read('data/common-sense-catalog.js');

assert.match(home, /id="btn-start-common-sense"/, '主頁要有常識頂層入口');
assert.match(home, /卡卡常識樂園/, '主頁卡名要係卡卡常識樂園');
assert.match(home, /common-sense\.html/, '主頁入口要連去獨立常識頁');
assert.match(home, /assets\/home-subjects\/common-sense\.webp/, '主頁常識卡要有插圖');
assert.doesNotMatch(topics, /卡卡常識樂園/, '常識唔可以掛喺中文主題頁');
assert.doesNotMatch(topics, /btn-start-common-sense/, '中文主題頁唔好放常識入口');

assert.match(html, /id="view-packs"/);
assert.match(html, /id="view-learn"/);
assert.match(html, /id="view-quiz"/);
assert.match(html, /id="view-finish"/);
assert.match(html, /id="learn-extras"/);
assert.match(html, /開始答題/);
assert.doesNotMatch(html, /即將推出/);
assert.match(html, /面試四格/);
assert.match(html, /href="index.html#screen-home"/);
assert.match(html, /id="btn-play-again"/);
assert.match(html, /再開一次/);
assert.match(html, /id="btn-back-packs"/);
assert.match(html, /nav-back\.js/);
assert.match(html, /js\/speech\.js/);
assert.match(html, /assets\/kaka-ranger-celebrate\.png/);
assert.match(html, /common-sense-catalog\.js/);
assert.match(catalogSrc, /interview-comics\.html/);
assert.doesNotMatch(html, /有講|稍後再講|拖一拖/);
assert.doesNotMatch(js, /draggable|ondrop|DragEvent|有講|稍後/);
assert.doesNotMatch(html, /返中文/);
assert.doesNotMatch(js, /返中文/);

assert.match(js, /earnCoinForMode/);
assert.match(js, /common-sense-heroes/);
assert.match(js, /已答啱/);
assert.match(js, /function quizGoal/);
assert.match(js, /correctCount >= quizGoal\(\)/);
assert.doesNotMatch(js, /correctCount >= 10/);
assert.match(js, /今輪玩完喇！攞到一個 AEON 幣！/);
assert.match(js, /今日已攞/);
assert.match(js, /HOME_HREF = 'index\.html#screen-home'/);
assert.match(js, /goBackOr\(HOME_HREF\)/);
assert.match(js, /next === 'finish'[\s\S]{0,180}← 學習牆/);
assert.match(js, /view === 'quiz' \|\| view === 'finish'/);
assert.match(js, /btn-play-again[\s\S]{0,160}startQuiz/);
assert.doesNotMatch(js, /btn-play-again[\s\S]{0,160}goLearn/);
assert.match(js, /btn-back-packs[\s\S]{0,80}goPacks/);
assert.match(js, /type === 'map'/);
assert.match(js, /type === 'process'/);
assert.match(js, /type === 'comics'/);
assert.match(js, /status === 'playable'/);
assert.match(js, /speak-yue/);
assert.match(js, /speak-pth/);
assert.match(js, /zh-CN/);
assert.match(js, /currentFestival/);
assert.match(js, /currentSeason/);
assert.match(js, /openSeason/);
assert.match(js, /← 四季/);
assert.match(js, /← \$\{currentSeason\.name\}/);
assert.doesNotMatch(js, /← 季節/);
assert.match(js, /if \(currentSeason\) return seasonQuizItems\(currentSeason\)/);
assert.doesNotMatch(js, /own\.concat\(all\.filter/);
assert.match(js, /cs-media/);
assert.match(js, /cs-shimmer/);
assert.match(html, /class="cs-shimmer"/);
assert.match(js, /markMediaReady/);
assert.match(js, /revealMedia/);
assert.match(js, /img\.decode/);
assert.match(js, /is-instant/);
assert.match(js, /loading="\$\{eager \? 'eager' : 'lazy'\}"/);
assert.match(js, /rel = 'preload'/);
assert.match(css, /cs-shimmer/);
assert.match(css, /\.learn-grid\.season-grid/);
assert.match(
  css,
  /\.learn-card img \{ max-height: 112px; \}[\s\S]{0,180}\.season-card \.cs-media/,
  '橫向四季大卡 max-height 要寫喺學習卡 112px 之後，唔好被壓扁'
);
assert.match(css, /\.season-card img \{ max-height: none; \}/);
assert.match(html, /quiz-frame cs-media/);
assert.doesNotMatch(js, /lifeAnchor/);
const speechSrc = read('js/speech.js');
assert.match(speechSrc, /speakMandarinTerm/);
assert.match(speechSrc, /pickMandarinVoice/);
assert.match(speechSrc, /zh-CN/);
assert.match(storage, /EXTRA_COIN_MODES/);
assert.match(storage, /common-sense-heroes/);
assert.match(storage, /common-sense-transport/);
assert.match(storage, /common-sense-food/);
assert.match(storage, /common-sense-body/);
assert.match(storage, /common-sense-emotions/);
assert.match(storage, /common-sense-animals/);
assert.match(storage, /common-sense-comic-rain/);
assert.match(storage, /common-sense-daily-mix/);
assert.match(storage, /COIN_MODES = \['listen', 'match', 'build'\]/);

assert.match(css, /--answer-ink/);
assert.match(css, /min-height:\s*44px/);
assert.match(css, /min-height:\s*52px/);
assert.match(css, /\.cs-map/);
assert.match(css, /\.cs-process/);
assert.match(css, /\.cs-comics/);
assert.match(css, /\.speak-duo/);
assert.match(css, /\.comic-strip img[\s\S]{0,80}aspect-ratio:\s*4\s*\/\s*3/);
assert.match(html, /quiz-frame/);
assert.match(css, /\.quiz-frame/);
assert.match(css, /aspect-ratio:\s*4\s*\/\s*3/);
assert.match(css, /object-fit:\s*contain/);
assert.doesNotMatch(css, /\.quiz-hero img[\s\S]{0,180}object-fit:\s*cover/);
assert.match(css, /\.choice-speak/);
assert.match(css, /\.choices\.is-listening \.choice/);
assert.match(css, /\.choice\.is-playing/);
assert.match(js, /choice-speak/);
assert.match(js, /dataset\.answer/);
assert.match(js, /stopPropagation/);
assert.match(js, /speakBtn[\s\S]{0,220}speak\(text\)/);
assert.match(js, /ASK_UNLOCK_MS = 2000/);
assert.match(js, /startAskUnlockGate/);
assert.match(js, /unlockChoices/);
assert.match(js, /is-listening/);
assert.match(js, /speak\(quizLine/);
assert.match(js, /btn-quiz-listen[\s\S]{0,280}speak\(q\.ask\)/);
assert.doesNotMatch(js, /btn-quiz-listen[\s\S]{0,280}q\.audio/);
assert.match(js, /if \(choicesLocked && !isTestFast\(\)\) return/);
assert.match(js, /if \(answering\) return/);
assert.doesNotMatch(js, /紅叉|確認答案|兩步確認/);

const context = { window: {} };
vm.runInNewContext(catalogSrc, context);
for (const rel of [
  'data/common-sense-heroes.js',
  'data/common-sense-safe-outing.js',
  'data/common-sense-manners-hygiene.js',
  'data/common-sense-transport-hk.js',
  'data/common-sense-weather-seasons.js',
  'data/common-sense-festivals-hk.js',
  'data/common-sense-recycle-green.js',
  'data/common-sense-food-health.js',
  'data/common-sense-body-senses.js',
  'data/common-sense-emotions.js',
  'data/common-sense-animals-plants.js',
]) {
  vm.runInNewContext(read(rel), context);
}

const catalog = context.window.COMMON_SENSE_CATALOG;
const packs = context.window.COMMON_SENSE_PACKS;
const playableA = [
  'community-heroes',
  'safe-outing',
  'manners-hygiene',
  'transport-hk',
  'weather-seasons',
  'festivals-hk',
  'recycle-green',
  'food-health',
  'body-senses',
  'emotions',
  'animals-plants',
];
const soonA = [
  'family-roles',
  'school-day',
  'time-sense',
  'color-shape-life',
];

const hanLen = (text) => (String(text || '').match(/[\u4e00-\u9fff]/g) || []).length;
const metaById = Object.fromEntries((catalog.packs || []).map((p) => [p.packId, p]));

function quizPool(pack) {
  if (Array.isArray(pack.festivals) && pack.festivals.length) return null;
  if (Array.isArray(pack.seasons) && pack.seasons.length) return null;
  return pack.items || pack.careers || [];
}

function assertQuizEntry(id, entry) {
  assert.ok(fs.existsSync(path.join(root, entry.image)), `${entry.image} 要存在`);
  assert.match(entry.image, /assets\/common-sense\/scenes\/.+\.webp$/, `${id}/${entry.id} 答題圖要係 4:3 場景，唔好用抽象 icon 或方形職業字卡`);
  assert.equal(entry.wrong.length, 3, `${id}/${entry.id} 要有 3 個錯選`);
  for (const choice of [entry.correct, ...entry.wrong]) {
    const n = hanLen(choice);
    assert.ok(n >= 8 && n <= 16, `${id}/${entry.id} 「${choice}」字數 ${n} 要 8–16`);
  }
  assert.ok(hanLen(entry.audio) > hanLen(entry.correct), `${id}/${entry.id} 錄音稿要長過掣面`);
}

for (const id of playableA) {
  assert.equal(metaById[id].status, 'playable', `${id} 要可玩`);
  const pack = packs[id];
  assert.ok(pack, `${id} 要有題庫`);
  const expectedRound = id === 'recycle-green' ? 9 : id === 'body-senses' ? 8 : 10;
  assert.equal(pack.roundSize, expectedRound, `${id} roundSize 要 ${expectedRound}`);
  assert.ok(!pack.lifeAnchor, `${id} 學習牆唔好再重複生活錨點卡`);
  assert.ok(pack.intro, `${id} 要有一句說明`);
  assert.ok(pack.coinMode.startsWith('common-sense-'), `${id} 獨立 modeKey`);
  assert.match(storage, new RegExp(pack.coinMode.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  if (id === 'festivals-hk' || id === 'weather-seasons') continue;
  const items = quizPool(pack);
  assert.equal(items.length, expectedRound, `${id} 要有 ${expectedRound} 個學習項`);
  for (const entry of items) {
    assertQuizEntry(id, entry);
    assert.ok(entry.whyYue, `${id}/${entry.id} 要有 whyYue 粵語點解`);
    const whyN = hanLen(entry.whyYue);
    assert.ok(whyN >= 8 && whyN <= 28, `${id}/${entry.id} whyYue 字數 ${whyN} 要短句`);
  }
}

assert.equal((catalog.shelves || []).length, 3, '常識樂園要有 3 條生活書架');
for (const shelf of catalog.shelves) {
  const count = (catalog.packs || []).filter((p) => p.status === 'playable' && !p.featured && p.shelf === shelf.id).length;
  if (shelf.id === 'habits-body') {
    assert.equal(count, 4, `${shelf.id} 書架要有 4 張主題卡（含情緒）`);
  } else if (shelf.id === 'nature-fest') {
    assert.equal(count, 4, `${shelf.id} 書架要有 4 張主題卡（含動植物）`);
  } else {
    assert.equal(count, 3, `${shelf.id} 書架要滿格 3 張主題卡`);
  }
}
assert.match(js, /cols-2/);
assert.match(css, /\.cs-shelf-grid\.cols-2/);
assert.match(html, /common-sense-emotions\.js/);
assert.match(html, /common-sense-animals-plants\.js/);
const emotions = packs['emotions'];
assert.equal(emotions.roundSize, 10);
assert.equal(emotions.coinMode, 'common-sense-emotions');
assert.ok((emotions.sections || []).some((s) => s.type === 'comics'), '情緒包要有冷靜連環圖');
const calm = (emotions.sections || []).find((s) => s.type === 'comics');
assert.equal(calm.strips[0].steps.length, 3, '冷靜法要 3 步');
assert.ok(metaById.emotions?.buttonId === 'btn-pack-emotions');
const animals = packs['animals-plants'];
assert.equal(animals.roundSize, 10);
assert.equal(animals.coinMode, 'common-sense-animals');
assert.equal(metaById['animals-plants']?.status, 'playable');
assert.equal(metaById['animals-plants']?.shelf, 'nature-fest');
assert.ok(metaById['animals-plants']?.buttonId === 'btn-pack-animals');
const animalComics = (animals.sections || []).find((s) => s.type === 'comics');
assert.ok(animalComics, '動植物包要有連環圖');
assert.equal(animalComics.strips.length, 2, '要有種子發芽同蝴蝶變身兩條');
assert.equal(animalComics.strips[0].steps.length, 4, '種子發芽要 4 格');
assert.equal(animalComics.strips[1].steps.length, 4, '蝴蝶變身要 4 格');
const natureFestPlayable = (catalog.packs || []).filter((p) => p.status === 'playable' && p.shelf === 'nature-fest');
assert.equal(natureFestPlayable.length, 4, '節日與大自然書架要 4 卡用 cols-2');
for (const meta of (catalog.packs || []).filter((p) => p.status === 'playable')) {
  assert.doesNotMatch(meta.kicker, /^[AB]\s*[·・]/, `${meta.packId} 唔好顯示工程前綴 A/B：${meta.kicker}`);
}
{
  const iconBlock = js.match(/const CHOICE_ICONS = \[([\s\S]*?)\];/);
  assert.ok(iconBlock, '要有 CHOICE_ICONS');
  const CHOICE_ICONS = new Function(`return [${iconBlock[1]}];`)();
  const choiceEmoji = (text) => {
    const s = String(text || '');
    for (const [re, icon] of CHOICE_ICONS) {
      if (re.test(s)) return icon;
    }
    return '💬';
  };
  const emotionIconCases = [
    ['先停一停，唔打人摔嘢', '😮‍💨'],
    ['即刻打身邊其他小朋友', '💢'],
    ['搵身邊信任嘅大人幫手', '🤝'],
    ['拖住大人手講自己驚', '🤝'],
    ['同身邊大人慢慢講出嚟', '🤝'],
    ['跟陌生街外人一齊走', '🚫'],
    ['跟唔識嘅人一齊過', '🚫'],
    ['隨便分畀唔識嘅人', '🚫'],
    ['用力打枕頭當深呼吸', '💢'],
    ['慢慢吸氣再慢慢呼氣', '😮‍💨'],
    ['用說話講出自己心情', '🗣️'],
  ];
  for (const [text, want] of emotionIconCases) {
    assert.equal(choiceEmoji(text), want, `情緒選項圖示「${text}」應為 ${want}`);
  }
}
assert.match(js, /choiceEmoji/);
assert.match(js, /choice-icon/);
assert.match(js, /quizType/);
assert.match(js, /recycle-bins/);
assert.match(js, /yes-no/);
assert.match(js, /startDailyMix/);
assert.match(js, /sampleDailyMixRound/);
assert.match(js, /common-sense-daily-mix/);
assert.match(js, /今日 \$\{earned\}／\$\{total\} 幣/);
assert.match(js, /\|\| 16/);
assert.match(js, /✅ 做得/);
assert.match(js, /❌ 唔做得/);
assert.match(js, /binAnswer/);
assert.match(js, /yesNoAnswer/);
assert.match(css, /\.cs-featured-grid/);
assert.match(css, /grid-template-columns:\s*repeat\(3/);
assert.match(css, /\.cs-featured-card\.is-daily/);
assert.match(css, /\.cs-shelf-grid/);
assert.match(css, /\.choice-icon/);
assert.match(css, /\.choices\.is-yes-no/);
assert.match(css, /\.choices\.is-bins/);
assert.match(css, /\.choice\.yes-no-btn/);
assert.match(css, /\.choice\.bin-btn/);
assert.match(catalogSrc, /daily-mix/);
assert.match(catalogSrc, /btn-daily-mix/);
assert.match(catalogSrc, /每日常識小博士|常識小博士/);

const recycle = packs['recycle-green'];
assert.equal(recycle.items.length, 9);
assert.ok(!recycle.items.some((entry) => entry.id === 'straw'), '環保回收唔好再出飲筒題');
assert.doesNotMatch(JSON.stringify(recycle), /飲筒/);
const lights = recycle.items.find((entry) => entry.id === 'lights-off');
assert.equal(lights.name, '走人要熄燈');
assert.equal(lights.wallLine, '離開房間——記得熄燈');
assert.match(lights.ask, /冇人/);
assert.match(lights.correct, /熄/);
assert.equal(lights.quizType, 'yes-no');
assert.equal(lights.yesNoAnswer, true);
for (const id of ['paper', 'plastic', 'metal', 'glass']) {
  const entry = recycle.items.find((item) => item.id === id);
  assert.equal(entry.quizType, 'recycle-bins', `${id} 要用回收桶玩法`);
  assert.equal(entry.binAnswer, id, `${id} binAnswer 要對`);
}
const featuredPlayable = (catalog.packs || []).filter((p) => p.status === 'playable' && p.featured);
assert.equal(featuredPlayable.length, 3, '皇牌互動基地要有 3 欄');
assert.ok(featuredPlayable.some((p) => p.packId === 'daily-mix' && p.coinMode === 'common-sense-daily-mix'));
const interactivePool = [];
for (const id of ['community-heroes', 'safe-outing', 'manners-hygiene', 'transport-hk', 'recycle-green', 'food-health', 'body-senses']) {
  const pack = packs[id];
  const items = pack.items || pack.careers || [];
  for (const entry of items) {
    if (entry.quizType === 'recycle-bins' || entry.quizType === 'yes-no') interactivePool.push(entry);
  }
}
assert.ok(interactivePool.some((e) => e.quizType === 'recycle-bins'), '要有回收桶互動題');
assert.ok(interactivePool.some((e) => e.quizType === 'yes-no'), '要有做得／唔做得互動題');
const yesNoItems = interactivePool.filter((e) => e.quizType === 'yes-no');
const yesCount = yesNoItems.filter((e) => e.yesNoAnswer === true).length;
const noCount = yesNoItems.filter((e) => e.yesNoAnswer === false).length;
assert.ok(yesCount >= 3 && noCount >= 3, `yes-no 正反要平衡（做得 ${yesCount}／唔做得 ${noCount}）`);
assert.ok(Math.abs(yesCount - noCount) <= 2, `yes-no 正反差距唔好太大（做得 ${yesCount}／唔做得 ${noCount}）`);
assert.match(js, /whyYue/);
assert.match(js, /skipWhyAndAdvance/);
assert.match(js, /btn-quiz-next/);
assert.match(html, /id="btn-quiz-next"/);
assert.match(html, /id="quiz-why"/);
assert.match(html, /下一題/);
assert.match(css, /\.quiz-why/);
assert.match(metaById['body-senses'].blurb, /八題/);
assert.match(js, /function hanRoundLabel/);
assert.doesNotMatch(js, /學完再答十題/);
assert.doesNotMatch(html, /再答十題/);
assert.doesNotMatch(html, /答啱 10 題/);
assert.match(metaById['recycle-green'].blurb, /九題/);
assert.doesNotMatch(metaById['recycle-green'].blurb, /十題|10 題/);
assert.match(recycle.intro, /九題/);
assert.doesNotMatch(`${recycle.intro}${recycle.goal}`, /十題|10 題/);

const LATIN_JUNK = /[A-Za-z]{2,}/;
const SKIP_LATIN_KEYS = new Set([
  'id', 'packId', 'topicId', 'coinMode', 'image', 'cover', 'src', 'type',
  'href', 'buttonId', 'status', 'line', 'emoji', 'pth', 'kind',
  'quizType', 'binAnswer', 'yesNoAnswer', 'action', 'badge', 'shelf', 'tone',
  'featured', 'coinModes',
]);
function walkKidCopy(node, path, visit) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    node.forEach((child, i) => walkKidCopy(child, `${path}[${i}]`, visit));
    return;
  }
  for (const [key, value] of Object.entries(node)) {
    if (SKIP_LATIN_KEYS.has(key)) continue;
    const next = path ? `${path}.${key}` : key;
    if (typeof value === 'string') visit(next, value);
    else walkKidCopy(value, next, visit);
  }
}
for (const [id, pack] of Object.entries(packs)) {
  walkKidCopy(pack, id, (path, text) => {
    assert.doesNotMatch(text, LATIN_JUNK, `${path} 中文標題／文案唔好混入英文垃圾字：${text}`);
  });
}

for (const id of soonA) {
  assert.equal(metaById[id].status, 'soon', `${id} 資料可留`);
  assert.match(js, /status === 'playable'/, '包牆只顯示可玩主題');
}

const comicsMeta = metaById['interview-comics'];
assert.equal(comicsMeta.status, 'playable');
assert.equal(comicsMeta.href, 'interview-comics.html');
assert.equal(comicsMeta.buttonId, 'btn-pack-comics');
assert.equal(metaById['community-heroes'].buttonId, 'btn-pack-heroes');

const heroes = packs['community-heroes'];
assert.equal(heroes.packId, 'community-heroes');
assert.equal(heroes.coinMode, 'common-sense-heroes');
const doctor = heroes.careers.find((c) => c.id === 'yisheng');
const medic = heroes.careers.find((c) => c.id === 'jiuhuyuan');
const chef = heroes.careers.find((c) => c.id === 'chushi');
const nurse = heroes.careers.find((c) => c.id === 'hushi');
for (const career of heroes.careers) {
  assert.equal(
    career.image,
    `assets/common-sense/scenes/${career.id}.webp`,
    `${career.id} 答題圖檔名要同職業 id 對上`
  );
}
assert.match(chef.wallLine, /煮飯煮餸/);
assert.match(chef.correct, /煮飯煮餸/);
assert.match(chef.audio, /煮飯煮餸/);
assert.ok(nurse.wrong.some((w) => /煮飯煮餸/.test(w)), '護士錯選要用廚師煮飯煮餸');
assert.doesNotMatch(JSON.stringify(heroes.careers), /餾/);
assert.equal((JSON.stringify(heroes.careers).match(/煮餸/g) || []).length, 4);
assert.match(doctor.correct, /醫院/);
assert.match(medic.correct, /救護車/);
assert.ok(doctor.wrong.includes(medic.correct));
assert.doesNotMatch(doctor.ask, /邊個係/);
assert.match(doctor.ask, /做啲咩/);

const transport = packs['transport-hk'];
const map = (transport.sections || []).find((s) => s.type === 'map');
assert.ok(map, 'P3 要有地圖區');
assert.equal(map.src, 'assets/common-sense/mtr-family-map.svg');
assert.ok(fs.existsSync(path.join(root, map.src)));
const pinNames = map.pins.map((p) => p.name).join('|');
assert.match(pinNames, /荃灣西/);
assert.match(pinNames, /馬鞍山/);
assert.match(pinNames, /沙田/);
assert.match(pinNames, /深水埗/);
assert.match(pinNames, /迪士尼/);
assert.match(pinNames, /尖沙咀/);
assert.match(pinNames, /旺角/);
assert.match(map.caption, /非官方/);
const asks = transport.items.map((i) => i.ask + i.correct).join('\n');
assert.match(asks, /荃灣西/);
assert.match(asks, /深水埗/);
assert.match(asks, /沙田/);
assert.match(asks, /馬鞍山/);
assert.match(asks, /迪士尼/);
assert.doesNotMatch(asks, /羅湖邊境站.*正確|正確定義/);

const food = packs['food-health'];
const comics = (food.sections || []).find((s) => s.type === 'comics');
assert.ok(comics, 'P7 要有牛奶／麵包連環圖');
assert.equal(comics.strips.length, 2);
assert.match(comics.strips[0].title, /牛奶/);
assert.match(comics.strips[1].title, /麵包/);
for (const strip of comics.strips) {
  assert.ok(strip.steps.length >= 4 && strip.steps.length <= 6, `${strip.id} 要 4–6 格`);
  for (const step of strip.steps) {
    assert.ok(fs.existsSync(path.join(root, step.image)), step.image);
    assert.match(step.image, /\.webp$/);
    assert.ok(step.caption, `${strip.id} 每格要有短句`);
    assert.ok(step.audio, `${strip.id} 每格要有朗讀`);
  }
}
assert.equal(food.intro.split(/[。！]/).filter(Boolean).length <= 2, true, '飲食包說明最多一兩句');
const foodAsk = food.items.map((i) => i.ask + i.correct).join('\n');
assert.match(foodAsk, /牛奶/);
assert.match(foodAsk, /麵包|麵粉|小麥/);
assert.match(foodAsk, /洗手/);

const festivals = packs['festivals-hk'];
assert.ok(Array.isArray(festivals.festivals) && festivals.festivals.length >= 6, '節日包要分節日');
assert.doesNotMatch(JSON.stringify(festivals), /元宵/);
const newYear = festivals.festivals.find((f) => f.id === 'new-year');
const xmas = festivals.festivals.find((f) => f.id === 'christmas');
assert.ok(newYear.words.some((w) => w.id === 'lai-see-safe'), '利是問大人要併入新年');
assert.ok(newYear.words.some((w) => w.name.includes('利是封')));
assert.ok(xmas.words.some((w) => w.name.includes('觀光巴士')));
assert.ok(xmas.words.some((w) => w.name.includes('尖沙咀')));
assert.ok(xmas.words.some((w) => w.name.includes('商場')));
for (const fest of festivals.festivals) {
  const items = (fest.words || []).concat(fest.quizExtra || []);
  assert.equal(items.length, 10, `${fest.id} 要有 10 題`);
  assert.ok((fest.words || []).length >= 3, `${fest.id} 生字 poster 至少三個詞`);
  for (const word of fest.words || []) {
    assert.ok(word.pth, `${fest.id}/${word.id} 要有普通話讀法`);
    assertQuizEntry(`festivals-hk/${fest.id}`, word);
  }
  for (const extra of fest.quizExtra || []) assertQuizEntry(`festivals-hk/${fest.id}`, extra);
}

const weather = packs['weather-seasons'];
assert.ok(Array.isArray(weather.seasons) && weather.seasons.length === 4, '天氣包要四個季節入口');
assert.equal(weather.seasons.map((s) => s.id).join(','), 'spring,summer,autumn,winter');
assert.match(weather.intro, /春/);
assert.equal(weather.intro.split(/[。！]/).filter(Boolean).length <= 2, true, '天氣包說明最多一兩句');
const weatherEvents = weather.seasons.flatMap((s) => s.events || []);
assert.ok(weatherEvents.length >= 10, '四季活動合計要夠十題');
const weatherNames = weatherEvents.map((e) => e.name).join('|');
assert.match(weatherNames, /潮濕/);
assert.match(weatherNames, /回南天/);
assert.match(weatherNames, /大霧/);
assert.match(weatherNames, /清明/);
assert.match(weatherNames, /戴帽/);
assert.match(weatherNames, /打風/);
assert.match(weatherNames, /雪糕/);
assert.match(weatherNames, /沙灘/);
assert.match(weatherNames, /天朗氣清/);
assert.match(weatherNames, /行山/);
assert.match(weatherNames, /賞月/);
assert.match(weatherNames, /外套/);
assert.match(weatherNames, /打邊爐/);
assert.match(weatherNames, /露營/);
assert.match(weatherNames, /白氣/);
for (const season of weather.seasons) {
  assert.ok(fs.existsSync(path.join(root, season.cover)), season.cover);
  assert.ok((season.events || []).length >= 4, `${season.id} 至少四張活動卡`);
  assert.ok(season.intro, `${season.id} 要有一句香港天氣`);
  const pool = (season.events || []).concat(season.quizExtra || []);
  assert.equal(pool.length, 10, `${season.id} 該季題庫要補夠十題`);
  for (const entry of season.events) assertQuizEntry(`weather-seasons/${season.id}`, entry);
  for (const extra of season.quizExtra || []) assertQuizEntry(`weather-seasons/${season.id}`, extra);
}
const summerAsk = weather.seasons.find((s) => s.id === 'summer').events
  .concat(weather.seasons.find((s) => s.id === 'summer').quizExtra)
  .map((e) => e.ask + e.correct + e.name).join('\n');
assert.doesNotMatch(summerAsk, /回南天|清明/, '夏天題庫唔好混入春天');
const winterAsk = weather.seasons.find((s) => s.id === 'winter').events
  .concat(weather.seasons.find((s) => s.id === 'winter').quizExtra)
  .map((e) => e.ask + e.correct + e.name).join('\n');
assert.doesNotMatch(winterAsk, /回南天|清明|雪糕|沙灘/, '冬天題庫唔好混入春夏');
const weatherAsks = weatherEvents.map((e) => e.ask + e.correct).join('\n');
assert.match(weatherAsks, /打邊爐/);
assert.match(weatherAsks, /天文台/);
assert.match(weatherAsks, /邊個季節|春天|夏天|秋天|冬天/);

assert.doesNotMatch(js, /揀一個職業再入/);
assert.match(js, /sampleRound|shuffle/);

console.log('PASS: common-sense — P0–P7 可玩、身體同五感八題點解、節日生字、飲食連環圖、四季入口、圖載入佔位、隱藏即將推出、獨立 modeKey、8–16 字選項、回收 9 題無 vis／飲筒。');
