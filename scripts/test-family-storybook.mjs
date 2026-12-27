#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

const html = read('family-storybook.html');
const js = read('js/family-storybook.js');
const css = read('css/family-storybook.css');
const celebrateCss = read('css/celebrate-finish.css');

assert.match(html, /id="replay-story"/);
assert.match(html, /再玩一次/);
assert.match(html, /返回故事書目/);
assert.match(html, /id="story-finish-actions"/);
assert.match(html, /id="completion-line"/);
assert.match(html, /你好叻啊，完成咗啦，獎勵你一個金幣！/);
assert.match(html, /class="play-finish completion hidden"/);
assert.match(js, /function replayCurrentStory/);
assert.match(js, /root:\s*completion/);
assert.doesNotMatch(js, /scrollHeight/);
const afterHeard = js.match(/function afterPageHeard\([^)]*\) \{[\s\S]*?\n  \}/)?.[0] || '';
assert.match(afterHeard, /function afterPageHeard/);
assert.doesNotMatch(afterHeard, /audioLocked\s*=\s*true/);
assert.doesNotMatch(afterHeard, /speakStory\(/);
assert.match(celebrateCss, /position:\s*fixed/);
assert.match(css, /min-height:\s*52px/);
assert.match(js, /!story\.hidden && !story\.retired/);
assert.match(css, /\.word-choice[\s\S]*transform:\s*none/);
assert.doesNotMatch(css, /\.word-choice:not\(:disabled\):hover[^}]*transform:\s*translateY/);
assert.doesNotMatch(css, /@keyframes\s+[^{]*(shake|bounce|pulse|flash|wiggle)/i);
assert.match(js, /if \(!state\.wordPool\) \{[\s\S]*?state\.wordPool = shuffle\(/);
assert.match(js, /const pool = state\.wordPool/);
assert.equal([...js.matchAll(/\bshuffle\(/g)].length, 3, 'shuffle 只可以喺填詞池同熱身圖／字首次入頁各叫一次');
assert.doesNotMatch(js, /addEventListener\('click'[\s\S]{0,500}shuffle\(/);
assert.match(js, /imageOrder: shuffle\(/);
assert.match(js, /wordOrder: shuffle\(/);
assert.match(js, /function speakPlacedChip/);
assert.match(js, /requireMandarinVoice: true, voice/);
assert.match(js, /speakThen\(word, opts, ding\)/);
assert.doesNotMatch(js, /function speakWordWithStoryVoice/);
assert.doesNotMatch(js, /speakStory\(word, \{ onEnd:/);
assert.match(js, /speakThen\(word, \{ muted, lang \}/);
assert.match(js, /pendingMandarinSpeak = false/);
assert.match(js, /pendingMandarinSpeak/);
assert.match(js, /releaseSolvedSpeech/);
assert.match(js, /continueSolved: true/);
assert.match(js, /writingActive \|\| parentMode/);
assert.match(js, /if \(\$\('reader'\)\?\.classList\.contains\('hidden'\)\) return;/);
assert.match(js, /if \(pageStates\[pageIndex\]\?\.unlocked\) \{\s*pendingMandarinSpeak = false;/);
assert.doesNotMatch(js, /getVoices\(\)\.length\) \{\s*pendingMandarinSpeak = false;/);
assert.match(js, /const lang = wantMandarin \? 'zh-CN' : 'zh-HK'/);
assert.match(js, /usesMandarinReadAloud/);
assert.match(js, /不會改用廣東話聲線/);
assert.match(js, /btn\.textContent = mandarinMissing \|\| cantoMissing \? '由家長朗讀' : '聽本頁'/);
assert.doesNotMatch(js, /目前：普通話朗讀|目前：廣東話朗讀/);
assert.doesNotMatch(js, /聽普通話/);
assert.doesNotMatch(js, /正在用普通話讀本頁/);
assert.doesNotMatch(js, /廣東話朗讀（讀完普通話並到最後才解鎖）/);
assert.match(html, />聽本頁</);
assert.match(html, />聽廣東話</);
assert.doesNotMatch(js, /storyLang === 'cantonese' \? 'mandarin'/);
assert.match(js, /\$\('lang-cantonese'\)\?\.addEventListener\('click'[\s\S]{0,280}storyLang = 'cantonese'/);
assert.match(js, /enterWriting/);
assert.match(html, /id="story-write"/);
assert.match(html, /story-write-overlay/);
assert.match(css, /#story-write\.story-write-overlay[\s\S]*position:\s*fixed/);
assert.match(css, /\.story-write-card[\s\S]*background:\s*#fffdf8/);
assert.match(css, /@media \(max-width: 500px\) and \(orientation: portrait\)/);
assert.match(css, /@media \(max-width: 500px\) and \(orientation: portrait\)[\s\S]*\.story-jiugong[\s\S]*min-width:\s*220px/);
assert.doesNotMatch(css, /\.storybook-shell\.is-writing \.lesson-spread \{ display: none/);
assert.doesNotMatch(js, /lesson-spread[\s\S]{0,40}classList\.add\('hidden'\)/);
assert.match(js, /if \(writingActive\) return;/);
assert.doesNotMatch(js, /← 填詞/);
assert.doesNotMatch(html, /story-write-close|關閉寫字/);
assert.match(html, /id="unlock-canto"/);
assert.match(html, /family-story-write\.js/);
assert.doesNotMatch(html, /普通話/);
assert.doesNotMatch(html, /跳過寫字|略過寫字/);
assert.doesNotMatch(js, /跳過寫字|略過寫字/);
const writeJs = read('js/family-story-write.js');
assert.match(writeJs, /繼續看故事/);
assert.match(writeJs, /story-continue-write/);
assert.match(writeJs, /disabled/);
assert.match(writeJs, /typeof HanziWriter === 'undefined'\) return false/);
assert.match(js, /const mounted = window\.KakaFamilyStoryWrite\?\.mount/);
assert.match(js, /if \(!mounted\) hideWriteOverlay\(\)/);
assert.match(js, /is-xiamen-write/);
assert.match(js, /forceMandarin/);
assert.match(js, /你真棒！完成了，獎勵你一個金幣！/);
assert.match(js, /今天已領 1 個金幣/);
assert.match(js, /這本今天的金幣已經領過了/);
assert.match(js, /溫習真棒，明天再領金幣/);
assert.match(js, /配齊喇！而家入故事。/);
assert.match(js, /唔係呢個，再試吓。/);
assert.match(js, /你好叻啊，完成咗啦，獎勵你一個金幣！/);
assert.match(css, /is-xiamen-write[\s\S]*word-bank-wrap[\s\S]*flex:\s*0 0 auto/);
assert.match(css, /is-xiamen-write\.is-reading \.activity \{[\s\S]*height:\s*auto/);
assert.match(css, /@media \(orientation: portrait\) and \(max-width: 850px\)/);
assert.match(writeJs, /我們現在一起學寫這些字/);
assert.match(writeJs, /你真棒！寫完這個詞了。現在回去繼續看故事吧。/);
assert.doesNotMatch(writeJs, /寫完這個字了/);
assert.match(writeJs, /chars\.length !== 2/);
assert.match(writeJs, /id="story-write-say"/);
assert.match(writeJs, /afterSpeak\(openingLine/);
assert.match(writeJs, /local\.phase = 'speak'/);
assert.match(writeJs, /local\.phase === 'done' \|\| local\.phase === 'speak'/);
assert.match(writeJs, /story-replay-guide" type="button" disabled/);
assert.match(js, /onCancel: finish/);
assert.match(js, /ok === 'canceled'/);
assert.doesNotMatch(writeJs, /跳過|關閉/);
const celebrateJs = read('js/celebrate-finish.js');
assert.match(celebrateJs, /requireMandarinVoice/);
assert.match(celebrateJs, /const spokenLine/);
const writeChars = read('data/family-stories/xiamen-write-chars.js');
for (const ch of Array.from('方便街道美食自拍院子草地')) {
  assert.match(writeChars, new RegExp(`"${ch}"`));
}
assert.match(js, /playCorrectCue\(\{ muted \}\)/);
assert.match(js, /speakPlacedChip\(word, word === activeSlots\[index\]\)/);
assert.match(html, /id="activity"[\s\S]*id="next-page"[\s\S]*id="completion"/);
assert.match(css, /\.storybook-shell\.is-reading[\s\S]*\.reader-controls/);
assert.match(css, /align-items:\s*stretch/);
assert.match(css, /\.activity \.reader-controls/);

const context = { window: {} };
vm.runInNewContext(read('data/family-stories/manifest.js'), context);
const christmas = context.window.FAMILY_STORIES.find(story => story.id === 'central-christmas-family');
assert.ok(christmas.characters.includes('澄澄') && christmas.characters.includes('喬喬'));
assert.equal(christmas.pages.length, 8);
for (let i = 1; i < christmas.pages.length; i++) {
  const image = christmas.pages[i].imageOverride;
  assert.ok(image && fs.existsSync(path.join(root, image)), `聖誕故事第 ${i + 1} 頁新圖不存在`);
}
assert.notEqual(christmas.pages[3].imageOverride, christmas.pages[4].imageOverride);
const hiddenIds = ['park-kite', 'red-balloon', 'zhuhai-aquarium', 'chimelong-safari'];
for (const id of hiddenIds) {
  const retired = context.window.FAMILY_STORIES.find((item) => item.id === id);
  assert.ok(retired, `要保留 ${id} 喺 catalog`);
  assert.ok(retired.hidden || retired.retired, `${id} 要 hidden/retired，唔好出現喺書架`);
}
const playable = context.window.FAMILY_STORIES.filter((item) => !item.hidden && !item.retired);
const bunny = context.window.FAMILY_STORIES.find(story => story.id === 'bunny-wonderland-trip');
assert.ok(playable.length >= 31, `可玩故事數不可少於 31（現為 ${playable.length}）`);
assert.ok(context.window.FAMILY_STORIES.length >= 39, `總故事數不可少於 39（現為 ${context.window.FAMILY_STORIES.length}）`);
assert.equal(new Set(context.window.FAMILY_STORIES.map((item) => item.id)).size, context.window.FAMILY_STORIES.length, '故事 id 不可重複');
const pizza = context.window.FAMILY_STORIES.find((item) => item.id === 'ma-on-shan-pizza');
assert.ok(pizza, '要有馬鞍山搓薄餅的一天');
assert.equal(pizza.pages.length, 8);
assert.ok(!pizza.hidden);
assert.equal(pizza.date, '2026-11-21');
assert.ok(pizza.characters.includes('洋洋'));
assert.ok(pizza.characters.includes('洋洋媽媽'));
assert.ok(pizza.characters.includes('蛙蛙'));
const pizzaText = [
  pizza.title, pizza.summary, pizza.extensionWords.join(' '),
  ...pizza.pages.flatMap((page) => [
    page.sentence, page.dialogue.text, ...page.tiles, page.focusWords.join(' '), page.distractors.join(' '),
  ]),
].join(' ');
assert.doesNotMatch(pizzaText, /娃娃|Numberblocks/);
assert.ok(pizza.pages.every(page => page.focusWords.length === 2));
assert.equal(pizza.pages[6].focusWords.join(','), '爭着,輪流');
assert.ok(pizza.pages.every(page => page.image && page.image.startsWith('assets/family-stories/scenes/ma-on-shan-pizza-p')));
const zhuhai = context.window.FAMILY_STORIES.find((item) => item.id === 'zhuhai-two-day');
assert.ok(zhuhai, '珠海兩日遊要出現在書架');
assert.equal(zhuhai.pages.length, 8);
assert.ok(zhuhai.pages.every(page => page.focusWords.length === 2 && !page.dialogue));
assert.match(zhuhai.pages[5].sentence, /頭盔.*保護裝備/);
assert.match(zhuhai.pages[7].sentence, /山姆超市.*香港/);
const farm = context.window.FAMILY_STORIES.find((item) => item.id === 'zhongshan-happy-farm');
assert.ok(farm, '要有中山開心農莊');
assert.equal(farm.pages.length, 8);
assert.equal(farm.hidden, undefined);
assert.ok(farm.characters.includes('蛙蛙'));
assert.ok(farm.characters.includes('禧禧'));
assert.doesNotMatch(JSON.stringify(farm), /娃娃/);
assert.equal(farm.pages[3].focusWords[0], '拖拉機');
assert.ok(Array.isArray(farm.warmupPairs) && farm.warmupPairs.length === 3, '農莊要有三對圖字熱身');
assert.equal(JSON.stringify(Array.from(farm.warmupPairs, (pair) => pair.word)), JSON.stringify(['拖拉機', '白鴿', '葡萄']));
const farmFocus = new Set(farm.pages.flatMap((page) => page.focusWords));
for (const pair of farm.warmupPairs) {
  assert.ok(farmFocus.has(pair.word), `熱身詞 ${pair.word} 要喺該篇填空 focusWords`);
  assert.match(pair.image, new RegExp(`scenes/${farm.id}-p0[0-9]\\.webp$`));
}
for (const item of playable) {
  if (item.date >= '2026-12-05') {
    assert.ok(Array.isArray(item.warmupPairs) && item.warmupPairs.length === 3, `${item.id}（${item.date}）要有 3 對圖字熱身`);
  }
  if (item.warmupPairs) {
    assert.equal(item.warmupPairs.length, 3, `${item.id} 熱身必須剛好 3 對`);
    const itemFocus = new Set(item.pages.flatMap((page) => page.focusWords));
    for (const pair of item.warmupPairs) {
      assert.ok(itemFocus.has(pair.word), `${item.id} 熱身詞 ${pair.word} 要屬該篇 focusWords`);
      assert.ok(pair.image && fs.existsSync(path.join(root, pair.image)), `${item.id} 熱身圖不存在：${pair.image}`);
    }
  }
}
assert.match(html, /id="warmup"/);
assert.match(html, /圖字配對熱身/);
assert.doesNotMatch(html, /图字|配对|热身/);
assert.match(html, /每個故事有 6 至 10 頁/);
const warmupHtml = html.split('id="warmup"')[1].split('id="reader"')[0];
assert.doesNotMatch(warmupHtml, /檢查|Check|生命|愛心|lives|heart/i);
assert.match(js, /function beginWarmup/);
assert.match(js, /function pickWarmup/);
assert.match(js, /function leaveWarmup/);
assert.match(js, /speakPlacedChip\(word, true\)/);
assert.match(js, /type === 'image'[\s\S]{0,80}speakPlacedChip\(word, false\)/);
assert.match(js, /className = 'warmup-listen'/);
assert.match(js, /stopPropagation\(\)/);
assert.match(js, /唔係呢個，再試吓/);
assert.match(js, /← 書目/);
assert.match(js, /← 熱身/);
assert.match(js, /, 2200\)/);
assert.match(css, /#warmup-feedback\.success/);
const pickFn = js.match(/function pickWarmup[\s\S]*?\n  function leaveWarmup/)?.[0] || '';
assert.equal((pickFn.match(/warmupState\.selected = null/g) || []).length, 1, '錯配要留住原先選中');
assert.match(js, /if \(current && storyWarmupPairs\(current\)\)/);
assert.match(js, /is-warmup[\s\S]*leaveWarmup/);
assert.match(js, /get\('story'\)/);
assert.match(css, /aspect-ratio:\s*4\s*\/\s*3/);
assert.match(css, /object-fit:\s*cover/);
const warmupFns = js.match(/function beginWarmup[\s\S]*function leaveWarmup[\s\S]*?\n  \}/)?.[0] || '';
assert.doesNotMatch(warmupFns, /finishedKey|earnCoin|tryEarnStar|KakaCelebrate/);
const story = context.window.FAMILY_STORIES.find((item) => item.id === 'xiyu-fullmoon-party');
assert.ok(story, '要有浠榆滿月派對');
assert.equal(story.pages[2].dialogue.speaker, '爸爸');
assert.match(story.pages[2].sentence, /爸爸/);
assert.equal(JSON.stringify(story.pages[4].focusWords), JSON.stringify(['樓梯', '上上落落']));
assert.match(story.pages[4].sentence, /上上落落/);
assert.doesNotMatch(story.pages[4].sentence, /走上走下/);
assert.ok(story.characters.includes('爸爸'));
const tianye = context.window.FAMILY_STORIES.find((item) => item.id === 'tianye-happy-day');
assert.ok(tianye, '要有田野部落開心日');
assert.equal(tianye.pages.length, 8);
assert.equal(tianye.title, '田野部落開心日');
assert.equal(tianye.date, '2026-10-25');
assert.ok(tianye.characters.includes('浠榆妹妹'));
assert.ok(tianye.characters.includes('護士姐姐'));
assert.match(tianye.pages[0].sentence, /浠榆妹妹/);
assert.doesNotMatch(JSON.stringify(tianye), /希恩/);
assert.equal(JSON.stringify(tianye.pages[7].focusWords), JSON.stringify(['細心', '溫柔', '安全']));
assert.match(tianye.pages[7].sentence, /學會/);
assert.doesNotMatch(tianye.pages[7].sentence, /學識/);
assert.doesNotMatch(tianye.pages[7].sentence, /學懂/);
assert.match(tianye.pages[7].sentence, /細心照顧妹妹/);
assert.match(tianye.pages[7].sentence, /溫柔餵動物/);
assert.match(tianye.pages[7].sentence, /安全開車開船/);
assert.equal(tianye.pages[7].dialogue.text, '細心照顧妹妹。溫柔餵動物。和爸爸安全開車開船。');
assert.match(tianye.pages[2].sentence, /開車去田野部落農莊/);
assert.equal(tianye.hidden, undefined);
assert.equal(tianye.warmupPairs, undefined);
const samZoo = context.window.FAMILY_STORIES.find((item) => item.id === 'sam-supermarket-zoo');
assert.ok(samZoo, '要有山姆超市和室內動物園');
assert.equal(samZoo.title, '山姆超市和室內動物園');
assert.equal(samZoo.date, '2026-10-24');
assert.equal(samZoo.series, '卡卡日記');
assert.equal(samZoo.pages.length, 8);
assert.ok(samZoo.characters.includes('浠榆妹妹'));
assert.ok(samZoo.characters.includes('禧禧'));
assert.ok(samZoo.characters.includes('虹姑姑'));
assert.doesNotMatch(JSON.stringify(samZoo), /希恩/);
assert.doesNotMatch(JSON.stringify(samZoo), /小鸡|选购|质量|认真储币|白鸽/);
assert.match(samZoo.pages[0].sentence, /浠榆妹妹/);
assert.equal(samZoo.pages[0].dialogue.text, '我很想念你們！');
assert.doesNotMatch(JSON.stringify(samZoo), /你哋|掛住|學識/);
assert.match(samZoo.pages[1].sentence, /山姆超市/);
assert.match(samZoo.pages[1].sentence, /毛公仔/);
assert.match(samZoo.pages[2].sentence, /儲幣幣/);
assert.match(samZoo.pages[3].sentence, /室內動物園/);
assert.match(samZoo.pages[3].sentence, /羊駝/);
assert.match(samZoo.pages[4].sentence, /手推車/);
assert.match(samZoo.pages[5].sentence, /小鸚鵡/);
assert.doesNotMatch(samZoo.pages[5].sentence, /白鴿/);
assert.match(samZoo.pages[6].sentence, /小馬/);
assert.match(samZoo.pages[6].sentence, /小雞/);
assert.equal(JSON.stringify(samZoo.pages[7].focusWords), JSON.stringify(['慢慢揀', '溫柔', '儲幣幣']));
assert.match(samZoo.pages[7].sentence, /學會/);
assert.doesNotMatch(samZoo.pages[7].sentence, /學識/);
assert.match(samZoo.pages[7].sentence, /超市慢慢揀/);
assert.match(samZoo.pages[7].sentence, /溫柔餵動物/);
assert.match(samZoo.pages[7].sentence, /認真儲幣幣/);
assert.equal(samZoo.pages[7].dialogue.text, '超市慢慢揀。溫柔餵動物。認真儲幣幣。');
assert.equal(samZoo.hidden, undefined);
assert.equal(samZoo.warmupPairs, undefined);
const kaiTak = context.window.FAMILY_STORIES.find((item) => item.id === 'kai-tak-cruise-terminal');
assert.ok(kaiTak, '要有啟德郵輪碼頭的一天');
assert.equal(kaiTak.title, '啟德郵輪碼頭的一天');
assert.equal(kaiTak.place, '香港啟德郵輪碼頭');
assert.equal(kaiTak.date, '2026-11-15');
assert.equal(kaiTak.series, '卡卡日記');
assert.equal(kaiTak.hidden, false);
assert.equal(kaiTak.pages.length, 6);
assert.equal(JSON.stringify(kaiTak.characters), JSON.stringify(['卡卡', '禧禧', '謙謙']));
assert.ok(playable.some((item) => item.id === 'kai-tak-cruise-terminal'), '新日記要出現喺書架');
// 2026-11-15（啟德郵輪碼頭）起嘅真實日記按日期由舊到新排；書架渲染倒轉顯示最新喺最上面。
const monotonicStart = playable.findIndex((item) => item.id === 'kai-tak-cruise-terminal');
assert.ok(monotonicStart >= 0, '找不到日期排序基準故事 kai-tak-cruise-terminal');
for (let i = monotonicStart + 1; i < playable.length; i += 1) {
  assert.ok(
    String(playable[i].date) >= String(playable[i - 1].date),
    `書架日記日期必須由舊到新排：${playable[i - 1].id} (${playable[i - 1].date}) > ${playable[i].id} (${playable[i].date})`,
  );
}
assert.equal(bunny.date, '2026-12-01');
assert.equal(christmas.date, '2026-11-29');
const oli = context.window.FAMILY_STORIES.find((item) => item.id === 'oli-reunion-day');
assert.ok(oli && !oli.hidden && oli.series === '卡卡日記');
assert.equal(oli.pages.length, 8);
assert.ok(oli.pages.every(page => page.focusWords.length === 2));
assert.ok(oli.pages.every(page => !/[。！？]/.test(page.sentence.slice(0, -1))));
assert.ok(oli.pages.every(page => page.image && page.image.startsWith('assets/family-stories/scenes/oli-reunion-day-p')));
const oliBlob = JSON.stringify(oli);
assert.ok(!oliBlob.includes('娃娃'), 'Oli 篇唔可以用「娃娃」');
assert.ok(!/[a-zA-Z]/.test(oli.pages.map(page => page.sentence).join('').replaceAll('Oli', '')), 'Oli 篇正文除咗名「Oli」唔可以有其他英文');
assert.ok(oli.pages.some(page => page.dialogue && page.dialogue.speaker === 'Oli'), 'Oli 要有對白');
assert.match(kaiTak.summary, /2026年11月15日/);
assert.match(kaiTak.pages[0].sentence, /2026年11月15日/);
assert.match(kaiTak.pages[0].sentence, /郵輪碼頭/);
assert.equal(JSON.stringify(kaiTak.pages[0].focusWords), JSON.stringify(['郵輪碼頭', '大海']));
assert.equal(kaiTak.pages[0].dialogue.text, '郵輪好大啊！');
assert.equal(JSON.stringify(kaiTak.pages[1].focusWords), JSON.stringify(['花園', '滑板車']));
assert.equal(kaiTak.pages[1].dialogue.speaker, '禧禧');
assert.equal(kaiTak.pages[1].dialogue.text, '我們一起玩滑板車吧！');
assert.equal(JSON.stringify(kaiTak.pages[2].focusWords), JSON.stringify(['泡泡', '分享']));
assert.match(kaiTak.pages[2].sentence, /分享/);
assert.equal(kaiTak.pages[2].dialogue.text, '我們一起分享玩具吧！');
assert.equal(JSON.stringify(kaiTak.pages[3].focusWords), JSON.stringify(['野餐', '水果']));
assert.match(kaiTak.pages[3].sentence, /菠蘿/);
assert.equal(kaiTak.pages[3].dialogue.speaker, '謙謙');
assert.equal(JSON.stringify(kaiTak.pages[4].focusWords), JSON.stringify(['餐廳', '遊樂場']));
assert.equal(kaiTak.pages[4].dialogue.speaker, '禧禧');
assert.equal(JSON.stringify(kaiTak.pages[5].focusWords), JSON.stringify(['回家', '睡着了']));
assert.match(kaiTak.pages[5].sentence, /睡着了/);
assert.doesNotMatch(JSON.stringify(kaiTak), /眠著|傑叔叔|爸爸|媽媽|你哋|冇|喺|睇咩|玩得好開心/);
assert.equal(kaiTak.warmupPairs, undefined);
for (const [index, page] of kaiTak.pages.entries()) {
  assert.equal(page.tiles.join('').replace(/[，。！？、\s]/g, ''), page.sentence.replace(/[，。！？、\s]/g, ''), `第 ${index + 1} 頁詞磚要重組句子`);
  assert.ok(fs.existsSync(path.join(root, page.image)), `要有第 ${index + 1} 頁插圖`);
}

const oralRe = /[哋唔嚟咗喺冇睇攞俾啲咁喇啦喎㗎咩嘢嘅哦]|係咪|你哋|我哋|佢哋|掛住|揸車|沖涼|好味|落樓|食雪糕/;
assert.match(html, /id="parent-review-entry"/);
assert.match(html, />家長檢視</);
assert.match(html, /快速查看全部插圖和文字，不用聽語音、不用答題。/);
assert.match(html, />開始檢視</);
assert.match(html, /id="parent-confirm-cancel"/);
assert.match(html, /家長檢視中，只看書圖，不會計算獎勵幣/);
assert.match(html, />離開檢視</);
assert.match(html, /id="parent-preview"/);
assert.match(html, /id="parent-page-jump"/);
assert.match(html, /id="parent-daily-report"/);
assert.match(html, /js\/storage\.js/);
assert.match(js, /故事／點這裏開始/);
assert.match(js, /今日可攞幣/);
assert.match(js, /今日幣✓/);
assert.match(js, /earnStoryCoin/);
assert.match(js, /renderParentDailyReport/);
assert.match(js, /檢視全書/);
assert.match(js, /get\('view'\) === 'parent'/);
assert.match(js, /if \(parentMode\) \{\s*showParentPreview\(\);\s*return;\s*\}/);
assert.match(js, /function completeStory\(\) \{\s*if \(parentMode\) return;/);
assert.match(css, /\.coin-tag\.is-open/);
assert.match(css, /\.parent-daily-report/);
assert.match(js, /本頁學詞：/);
assert.match(js, /speakStory\(pageReadingText\(current\.pages\[index\]\)\)/);
assert.match(js, /leaveParentPreview\(\)/);
assert.match(js, /exitParentMode/);
assert.doesNotMatch(js, /localStorage\.setItem\([^)]*parent/);
assert.match(css, /\.parent-page-frame img[\s\S]*object-fit:\s*contain/);
assert.doesNotMatch(css, /\.parent-page-frame img[\s\S]*object-fit:\s*cover/);
assert.match(css, /\.parent-review-entry[\s\S]*background:\s*none/);
const parentBlock = js.slice(js.indexOf('function parentViewRequested'), js.indexOf('speech.warmVoices'));
assert.match(parentBlock, /function renderParentPreview/);
assert.doesNotMatch(parentBlock, /finishedKey|completeStory|earnCoin|tryEarnStar|localStorage\.setItem/);
assert.doesNotMatch(parentBlock, /unlockPage:\s*true/);
assert.doesNotMatch(parentBlock, /beginWarmup|renderWordTask|showReader\(/);
assert.doesNotMatch(read('family-storybook-en.html'), /家長檢視|parent-preview|view=parent/);
assert.doesNotMatch(read('js/family-storybook-en.js'), /家長檢視|parentMode|view=parent|檢視全書/);
const parentUi = [
  html.match(/id="parent-review-banner"[\s\S]*?<\/div>/)?.[0] || '',
  html.match(/id="parent-confirm"[\s\S]*?<\/div>\s*<\/div>/)?.[0] || '',
].join('\n');
assert.match(parentUi, /快速查看全部插圖和文字/);
assert.doesNotMatch(parentUi, oralRe);
for (const item of context.window.FAMILY_STORIES) {
  const blob = [
    item.title,
    item.summary,
    ...(item.extensionWords || []),
    ...item.pages.flatMap((page) => [
      page.sentence,
      page.dialogue?.text,
      ...(page.tiles || []),
      ...(page.learn || []),
      ...(page.focusWords || []),
      ...(page.distractors || []),
    ]),
  ].join('\n');
  assert.doesNotMatch(blob, oralRe, `${item.id} 故事學習欄位要用書面中文`);
}

// 2026-12-05 日記：10 頁、三組圖字配對、倒轉書架但保留原有編號。
const ocean = context.window.FAMILY_STORIES.find((item) => item.id === 'ocean-pride-tsuen-wan-day');
assert.ok(ocean, '要有 2026-12-05 海之戀、葵芳運動場、荃灣廣場日記');
assert.equal(ocean.date, '2026-12-05');
assert.equal(ocean.series, '卡卡日記');
assert.equal(ocean.pages.length, 10);
assert.ok(ocean.pages.every((page) => page.focusWords.length === 2));
assert.ok(ocean.pages.every((page) => page.image && fs.existsSync(path.join(root, page.image))));
assert.equal(ocean.warmupPairs.length, 3);
assert.deepStrictEqual(Array.from(ocean.warmupPairs.map((pair) => pair.word)), ['運動場', '火鍋', '遊樂場']);
assert.ok(ocean.warmupPairs.every((pair) => pair.image.startsWith(`assets/family-stories/scenes/${ocean.id}-`) && fs.existsSync(path.join(root, pair.image))));
assert.match(js, /const shelfStories = stories\.map\([\s\S]*?\.reverse\(\)/);
assert.match(js, /String\(number\)\.padStart\(2, ?'0'\)/);
assert.match(js, /current\.pages\.length/);
assert.match(read('scripts/draft-family-story.mjs'), /pages must contain 6–10 pages/);

const westKowloon = context.window.FAMILY_STORIES.find((item) => item.id === '20261211-west-kowloon-christmas-market');
assert.ok(westKowloon, '要有 2026-12-11 西九文化區聖誕市集日記');
assert.equal(westKowloon.date, '2026-12-11');
assert.equal(westKowloon.series, '卡卡日記');
assert.equal(westKowloon.title, '聖誕市集與維港燈飾');
assert.equal(westKowloon.place, '西九文化區');
assert.equal(westKowloon.pages.length, 8);
assert.ok(westKowloon.pages.every((page) => page.focusWords.length === 2));
assert.ok(westKowloon.pages.every((page) => page.image && fs.existsSync(path.join(root, page.image))));
assert.equal(westKowloon.warmupPairs.length, 3);
assert.deepStrictEqual(Array.from(westKowloon.warmupPairs.map((pair) => pair.word)), ['野餐', '聖誕樹', '聖誕鐘']);
assert.ok(westKowloon.warmupPairs.every((pair) => pair.image.startsWith(`assets/family-stories/scenes/${westKowloon.id}-`) && fs.existsSync(path.join(root, pair.image))));
assert.equal(JSON.stringify(westKowloon.pages[3].focusWords), JSON.stringify(['海風', '攝影師']));
assert.match(westKowloon.pages[5].sentence, /小船/);
assert.doesNotMatch(westKowloon.pages[5].sentence, /小船長/);

const kikiParty = context.window.FAMILY_STORIES.find((item) => item.id === '20261212-tuen-mun-kiki-christmas-party');
assert.ok(kikiParty, '要有 2026-12-12 屯門兆康琪琪契媽家聖誕派對日記');
assert.equal(kikiParty.date, '2026-12-12');
assert.equal(kikiParty.series, '卡卡日記');
assert.equal(kikiParty.title, '屯門兆康琪琪契媽家：熱鬧溫馨的聖誕派對');
assert.equal(kikiParty.place, '屯門兆康');
assert.equal(kikiParty.pages.length, 10);
assert.ok(kikiParty.pages.every((page) => page.focusWords.length === 2));
assert.ok(kikiParty.pages.every((page) => !page.dialogue));
assert.ok(kikiParty.pages.every((page) => page.image && fs.existsSync(path.join(root, page.image))));
assert.equal(kikiParty.warmupPairs.length, 3);
assert.deepStrictEqual(Array.from(kikiParty.warmupPairs.map((pair) => pair.word)), ['扭蛋', '大餐', '聖誕襪']);
assert.ok(kikiParty.warmupPairs.every((pair) => pair.image.startsWith(`assets/family-stories/scenes/${kikiParty.id}-`) && fs.existsSync(path.join(root, pair.image))));
assert.equal(JSON.stringify(kikiParty.pages[5].focusWords), JSON.stringify(['洗澡', '泡泡']));
assert.match(kikiParty.pages[5].sentence, /洗澡/);
assert.doesNotMatch(kikiParty.pages[5].sentence, /沖涼/);
assert.equal(kikiParty.pages[5].sentence, '玩得滿頭大汗後，卡卡和禧禧先在琪琪契媽家一起洗澡，開心地玩水和泡泡。洗得香噴噴換上舒服的衣服，兩人精神飽滿地準備吃大餐！');

const tkoCycling = context.window.FAMILY_STORIES.find((item) => item.id === '20261213-tseung-kwan-o-cycling');
assert.ok(tkoCycling, '要有 2026-12-13 將軍澳單車之旅日記');
assert.equal(tkoCycling.date, '2026-12-13');
assert.equal(tkoCycling.series, '卡卡日記');
assert.equal(tkoCycling.title, '將軍澳單車公園與避風塘：小小男子漢的單車之旅');
assert.equal(tkoCycling.pages.length, 8);
assert.ok(tkoCycling.pages.every((page) => page.focusWords.length === 2));
assert.ok(tkoCycling.pages.every((page) => !page.dialogue));
assert.ok(tkoCycling.pages.every((page) => page.image && fs.existsSync(path.join(root, page.image))));
assert.equal(tkoCycling.warmupPairs.length, 3);
assert.deepStrictEqual(Array.from(tkoCycling.warmupPairs.map((pair) => pair.word)), ['單車', '挖土機', '漁船']);
assert.ok(tkoCycling.warmupPairs.every((pair) => pair.image.startsWith(`assets/family-stories/scenes/${tkoCycling.id}-`) && fs.existsSync(path.join(root, pair.image))));

const pandaPlace = context.window.FAMILY_STORIES.find((item) => item.id === '20261214-panda-place-birthday-beyblade');
assert.ok(pandaPlace, '要有 2026-12-14 悅來坊生日聚餐與陀螺大激戰日記');
assert.equal(pandaPlace.date, '2026-12-14');
assert.equal(pandaPlace.series, '卡卡日記');
assert.equal(pandaPlace.title, '悅來坊生日聚餐與陀螺大激戰');
assert.equal(pandaPlace.place, '悅來坊');
assert.equal(pandaPlace.pages.length, 9);
assert.ok(pandaPlace.pages.every((page) => page.focusWords.length === 2));
assert.ok(pandaPlace.pages.every((page) => !page.dialogue));
assert.ok(pandaPlace.pages.every((page) => page.image && fs.existsSync(path.join(root, page.image))));
assert.equal(pandaPlace.warmupPairs.length, 3);
assert.deepStrictEqual(Array.from(pandaPlace.warmupPairs.map((pair) => pair.word)), ['生日卡', '奶黃包', '陀螺']);
assert.ok(pandaPlace.warmupPairs.every((pair) => pair.image.startsWith(`assets/family-stories/scenes/${pandaPlace.id}-`) && fs.existsSync(path.join(root, pair.image))));
assert.equal(JSON.stringify(pandaPlace.pages[0].focusWords), JSON.stringify(['鉛筆', '生日卡']));
assert.equal(JSON.stringify(pandaPlace.pages[2].focusWords), JSON.stringify(['餐牌', '奶黃包']));
assert.equal(JSON.stringify(pandaPlace.pages[4].focusWords), JSON.stringify(['陀螺', '戰士']));
assert.equal(pandaPlace.pages[0].sentence, '出發前，卡卡在家裡乖乖用鉛筆畫了一張生日卡，準備送給馬叔叔的太太綺雯姨姨。他在卡上寫了英文「Happy Birthday」和「十八歲生日」，還畫了可愛的火柴人姨姨！');

const xiamenTrip = context.window.FAMILY_STORIES.find((item) => item.id === '20261218-xiamen-family-trip-part1');
assert.ok(xiamenTrip, '要有 2026-12-18 廈門探親之旅（上）日記');
assert.equal(xiamenTrip.date, '2026-12-18');
assert.equal(xiamenTrip.series, '卡卡日記');
assert.equal(xiamenTrip.title, '廈門探親之旅（上）：坐高鐵、吃冰糖葫蘆與理想大汽車');
assert.doesNotMatch(xiamenTrip.title, /歎/);
assert.equal(xiamenTrip.place, '廈門');
assert.equal(xiamenTrip.pages.length, 8);
assert.ok(xiamenTrip.pages.every((page) => page.focusWords.length === 2));
assert.ok(xiamenTrip.pages.every((page) => !page.dialogue));
assert.ok(xiamenTrip.pages.every((page) => page.image && fs.existsSync(path.join(root, page.image))));
assert.equal(xiamenTrip.warmupPairs.length, 3);
assert.deepStrictEqual(Array.from(xiamenTrip.warmupPairs.map((pair) => pair.word)), ['高鐵', '冰糖葫蘆', '大屏幕']);
assert.ok(xiamenTrip.warmupPairs.every((pair) => pair.image.startsWith(`assets/family-stories/scenes/${xiamenTrip.id}-`) && fs.existsSync(path.join(root, pair.image))));
assert.equal(JSON.stringify(xiamenTrip.pages[0].focusWords), JSON.stringify(['高鐵', '畫簿']));
assert.match(xiamenTrip.pages[0].sentence, /很開心/);
assert.doesNotMatch(xiamenTrip.pages[0].sentence, /好開心/);
assert.equal(xiamenTrip.pages[5].scene_title, '街邊酒樓吃熱鬧晚飯');
assert.match(xiamenTrip.pages[3].sentence, /草莓糖葫蘆/);
assert.doesNotMatch(xiamenTrip.pages[3].sentence, /士多啤梨/);
assert.match(xiamenTrip.pages[4].sentence, /這輛/);
assert.doesNotMatch(xiamenTrip.pages[4].sentence, /這架/);
assert.match(xiamenTrip.pages[6].sentence, /這輛/);
assert.doesNotMatch(xiamenTrip.pages[6].sentence, /這架/);
assert.match(xiamenTrip.summary, /到了之後/);
assert.doesNotMatch(xiamenTrip.summary, /抵達後/);
assert.equal(xiamenTrip.pages[2].sentence, '列車終於到了廈門，大家在一面長滿綠葉、寫著大大「廈門」二字的牆前合照。卡卡站在高高的石梯級上，精神飽滿地迎接三天假期！');
assert.equal(JSON.stringify(xiamenTrip.pages[2].focusWords), JSON.stringify(['列車', '合照']));
assert.ok(xiamenTrip.extensionWords.includes('列車'));
assert.ok(!xiamenTrip.extensionWords.includes('抵達'));
assert.match(xiamenTrip.pages[5].sentence, /吃廈門美食/);
assert.doesNotMatch(xiamenTrip.pages[5].sentence, /品嚐/);
assert.equal(xiamenTrip.readAloudDefault, 'mandarin');
assert.deepStrictEqual(JSON.parse(JSON.stringify(xiamenTrip.writeWords)), { 2: '方便', 4: '街道', 6: '美食' });

const xiamenTripPart2 = context.window.FAMILY_STORIES.find((item) => item.id === '20261219-xiamen-family-trip-part2');
assert.ok(xiamenTripPart2, '要有 2026-12-19 廈門探親之旅（下）日記');
assert.equal(xiamenTripPart2.date, '2026-12-19');
assert.equal(xiamenTripPart2.series, '卡卡日記');
assert.equal(xiamenTripPart2.title, '廈門探親之旅（下）：鄉下大屋探太婆、田園看大鵝與晚上放煙花');
assert.equal(xiamenTripPart2.place, '廈門');
assert.equal(xiamenTripPart2.pages.length, 8);
assert.ok(xiamenTripPart2.pages.every((page) => page.focusWords.length === 2));
assert.ok(xiamenTripPart2.pages.every((page) => !page.dialogue));
assert.ok(xiamenTripPart2.pages.every((page) => page.image && fs.existsSync(path.join(root, page.image))));
assert.equal(xiamenTripPart2.warmupPairs.length, 3);
assert.deepStrictEqual(Array.from(xiamenTripPart2.warmupPairs.map((pair) => pair.word)), ['太婆', '大鵝', '煙花']);
assert.ok(xiamenTripPart2.warmupPairs.every((pair) => pair.image.startsWith(`assets/family-stories/scenes/${xiamenTripPart2.id}-`) && fs.existsSync(path.join(root, pair.image))));
assert.equal(JSON.stringify(xiamenTripPart2.pages[0].focusWords), JSON.stringify(['鄉下', '花園']));
assert.equal(JSON.stringify(xiamenTripPart2.pages[1].focusWords), JSON.stringify(['太婆', '自拍']));
assert.equal(JSON.stringify(xiamenTripPart2.pages[5].focusWords), JSON.stringify(['草地', '大鵝']));
assert.equal(JSON.stringify(xiamenTripPart2.pages[6].focusWords), JSON.stringify(['煙花', '夜空']));
assert.equal(xiamenTripPart2.pages[0].sentence, '第二天，我們回到廈門鄉下，那裡有很大的五層大屋、大花園，還有紅磚小巷。莉莉姨媽帶著卡卡和表哥們在紅磚巷子裡走來走去，看見很多新東西！');
assert.equal(xiamenTripPart2.readAloudDefault, 'mandarin');
assert.deepStrictEqual(JSON.parse(JSON.stringify(xiamenTripPart2.writeWords)), { 2: '自拍', 4: '院子', 6: '草地' });
const szTripPart1 = context.window.FAMILY_STORIES.find((item) => item.id === '20261225-shenzhen-christmas-trip-part1');
const szTripPart2 = context.window.FAMILY_STORIES.find((item) => item.id === '20261226-shenzhen-christmas-trip-part2');
assert.ok(szTripPart1 && szTripPart2, '要有深圳聖誕之旅上下兩集');
assert.equal(szTripPart1.date, '2026-12-25');
assert.equal(szTripPart2.date, '2026-12-26');
assert.equal(szTripPart1.pages.length, 8);
assert.equal(szTripPart2.pages.length, 8);
assert.ok(szTripPart1.pages.every((page) => page.focusWords.length === 2));
assert.ok(szTripPart2.pages.every((page) => page.focusWords.length === 2));
assert.ok(szTripPart1.pages.every((page) => !page.dialogue));
assert.ok(szTripPart2.pages.every((page) => !page.dialogue));
assert.ok(szTripPart1.pages.every((page) => page.image && fs.existsSync(path.join(root, page.image))));
assert.ok(szTripPart2.pages.every((page) => page.image && fs.existsSync(path.join(root, page.image))));
assert.deepStrictEqual(Array.from(szTripPart1.warmupPairs.map((pair) => pair.word)), ['機械人', '碰碰車', '保齡球']);
assert.deepStrictEqual(Array.from(szTripPart2.warmupPairs.map((pair) => pair.word)), ['陶瓷', '電子狗', '薄餅']);

// 動態核對全部故事嘅普通話朗讀＋第 2/4/6 頁兩字寫字＋筆畫字庫（唔再手抄 id／字表）
const writeCharCtx = { window: {} };
vm.runInNewContext(writeChars, writeCharCtx);
const writeCharMap = writeCharCtx.window.KAKA_XIAMEN_WRITE_CHARS || {};
for (const item of context.window.FAMILY_STORIES) {
  const isHidden = Boolean(item.hidden || item.retired);
  if (isHidden) {
    assert.equal(item.readAloudDefault, undefined, `隱藏故事 ${item.id} 不可設 readAloudDefault`);
    assert.equal(item.writeWords, undefined, `隱藏故事 ${item.id} 不可設 writeWords`);
    continue;
  }
  if (item.legacyCantoneseOnly) continue;
  assert.equal(item.readAloudDefault, 'mandarin', `${item.id} 必須預設普通話朗讀`);
  assert.ok(item.writeWords && typeof item.writeWords === 'object', `${item.id} 必須有 writeWords`);
  const keys = Object.keys(item.writeWords).map(Number).sort((a, b) => a - b);
  assert.deepStrictEqual(keys, [2, 4, 6], `${item.id} 寫字頁必須剛好為第 2、4、6 頁`);
  for (const pageNo of keys) {
    const word = item.writeWords[pageNo] ?? item.writeWords[String(pageNo)];
    const chars = Array.from(String(word || ''));
    assert.equal(chars.length, 2, `${item.id} 第 ${pageNo} 頁寫字詞「${word}」必須剛好 2 字`);
    for (const ch of chars) {
      const entry = writeCharMap[ch];
      assert.ok(
        entry && Array.isArray(entry.strokes) && entry.strokes.length > 0 && Array.isArray(entry.medians) && entry.medians.length > 0,
        `${item.id} 第 ${pageNo} 頁字庫缺少「${ch}」筆畫資料`,
      );
    }
  }
}

assert.match(js, /第 \$\{pageIndex\+1\} \/ \$\{current\.pages\.length\} 頁/);
assert.match(js, /你完成了《\$\{current\.title\}》的 \$\{current\.pages\.length\} 頁/);
assert.doesNotMatch(js, /第 \$\{pageIndex\+1\} \/ 8/);
assert.doesNotMatch(js, /的 8 頁/);

console.log('test-family-storybook: ok');
