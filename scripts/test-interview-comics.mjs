#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

const html = read('interview-comics.html');
const js = read('js/interview-comics.js');
const css = read('css/interview-comics.css');
const hub = read('common-sense.html');
const fourHtml = read('four-panel-story.html');
const fourJs = read('js/four-panel-story.js');
const index = read('index.html');

assert.match(hub, /interview-comics\.html/, '常識 hub 要連去面試四格');
assert.match(html, /← 常識/);
assert.match(html, /common-sense\.html/);
assert.match(html, /nav-back\.js/);
assert.doesNotMatch(html, /← 中文|中文樂園/);
assert.doesNotMatch(js, /← 中文|中文樂園|screen-topics/);
assert.match(js, /HUB_HREF = 'common-sense\.html'/);
assert.match(js, /goBackOr\(HUB_HREF\)/);
assert.match(js, /earnCoinForMode/);
assert.match(js, /onComicHit/);
assert.match(js, /is-preview/);
assert.match(js, /MediaRecorder/);
assert.match(js, /getUserMedia/);
assert.match(js, /bothSidesAgree/);
assert.match(js, /RETRY_LINE = '再講一次呀'/);
assert.match(js, /guidedPracticeCount < 2/, '兩次提示練習後先開自主複述');
assert.match(js, /speakLine\(current\.modelStory\)/, '入關先自動聽完整故事');
assert.match(js, /beginStepPhase/, '聽完要有逐格跟講');
assert.match(js, /finishCurrentStep/, '逐格要可進入下一格／串埋講');
assert.match(js, /panelModelLine|modelLine/, '每格要有標準句');
assert.match(js, /beginIndependent/, '要有自主複述模式');
assert.match(js, /finishLivePractice/, '無咪裝置要支援現場練習');
assert.match(js, /KakaInterviewComics/);
assert.doesNotMatch(js, /fetch\(|XMLHttpRequest|FormData|webkitSpeechRecognition|SpeechRecognition/);
assert.doesNotMatch(js, /2\/5|五星|半星|half-star/);
assert.match(css, /is-preview/);
assert.match(css, /object-fit:\s*contain/, '面試四格圖卡要全幅 contain');
assert.doesNotMatch(css, /object-fit:\s*cover/, '面試四格唔好 cover 裁圖');
assert.match(css, /data-phase="step"/, '逐格大圖舞台');
assert.match(css, /min-width:\s*744px/, 'iPad mini 斷點');
assert.match(css, /min-width:\s*834px/, 'iPad 11 斷點');
assert.match(css, /html,\s*\nbody/);
assert.match(css, /background-color:\s*#eaf7ff/);
assert.match(css, /color-scheme:\s*light/);
assert.match(css, /height:\s*auto/);
assert.match(css, /#btn-prompt/);
assert.match(css, /flex-shrink:\s*0/);
assert.doesNotMatch(css, /\.cs-comics html/);
assert.doesNotMatch(css, /#090f30|#101a43/);
assert.match(html, /extend-box/);
assert.match(html, /id="btn-prompt"/);
assert.match(html, /id="beat-cues"/, '每篇要有第一、然後、後來、最後提示');
assert.match(html, /id="btn-start-step"/, '聽完後逐格入口');
assert.match(html, /id="btn-step-done"/, '逐格講完掣');
assert.match(html, /id="btn-guided-again"/);
assert.match(html, /id="btn-independent"/);

const topicsStart = index.indexOf('id="screen-topics"');
const topics = topicsStart >= 0 ? index.slice(topicsStart) : '';
assert.doesNotMatch(topics, /interview-comics\.html/, '中文主題頁唔好放面試四格捷徑');
assert.match(fourHtml, /four-panel-story/);
assert.match(fourJs, /FOUR_PANEL_STORIES|rainbow-umbrella/);
assert.doesNotMatch(fourJs, /rain-no-umbrella/);

const context = { window: {} };
vm.runInNewContext(read('data/interview-comics.js'), context);
const levels = context.window.INTERVIEW_COMICS;
assert.equal(levels.length, 6);
assert.equal(
  levels.map((l) => l.id).join('|'),
  'rain-no-umbrella|mtr-need-seat|park-ball-lost|almost-lost|spill-water|share-toys',
);
assert.equal(
  levels.map((l) => l.coinMode).join('|'),
  'common-sense-comic-rain|common-sense-comic-mtr|common-sense-comic-park|common-sense-comic-lost|common-sense-comic-spill|common-sense-comic-share',
);
for (const book of levels) {
  assert.equal(book.startLabel, '點此開始');
  assert.doesNotMatch(book.startLabel, /兒|儿/);
  assert.equal(book.panels.length, 4);
  assert.equal(book.panels.map((p) => p.beat).join('|'), '第一|然後|後來|最後');
  assert.match(book.modelStory, /第一.+然後.+後來.+最後/s);
  assert.equal(book.panels.map((p) => p.beat).join('|'), '第一|然後|後來|最後', '每篇四個提示詞順序一致');
  assert.ok(book.extendPrompt);
  assert.ok(book.extendHints.length >= 2);
  for (const panel of book.panels) {
    assert.ok(fs.existsSync(path.join(root, panel.image)), panel.image);
    assert.ok(panel.modelLine && panel.modelLine.includes(panel.beat), `${book.id} ${panel.beat} 缺 modelLine`);
  }
  const joined = book.panels.map((p) => p.modelLine).join('');
  assert.ok(joined.length >= book.modelStory.length * 0.6, `${book.id} 每格標準句要覆蓋成篇範讀`);
}
const mtr = levels.find((level) => level.id === 'mtr-need-seat');
assert.match(mtr.modelStory, /婆婆，呢度有位呀，你坐呢個位啦，近啲/);
assert.match(mtr.modelStory, /另一個位/);
assert.equal(mtr.panels[3].image, 'assets/common-sense/comics/mtr-p04-retell.webp');
assert.match(mtr.panels[3].alt, /另一個空位/);
assert.ok(fs.existsSync(path.join(root, mtr.panels[3].image)));
const rain = levels.find((level) => level.id === 'rain-no-umbrella');
assert.match(rain.modelStory, /未帶遮/);
assert.match(rain.modelStory, /借咗把遮/);
assert.match(rain.modelStory, /收起遮/);
assert.match(rain.panels[2].modelLine, /借咗把遮/);
assert.match(rain.panels[3].modelLine, /收起遮/);
assert.equal(context.window.INTERVIEW_COMICS_SOON.length, 0);
const lost = levels.find((level) => level.id === 'almost-lost');
assert.match(lost.modelStory, /企定/);
assert.match(lost.modelStory, /職員/);
const spill = levels.find((level) => level.id === 'spill-water');
assert.match(spill.modelStory, /唔踩濕地|叫老師/);
const share = levels.find((level) => level.id === 'share-toys');
assert.match(share.modelStory, /輪流/);

console.log('PASS: interview-comics — B1–B6 可玩；聽→逐格→串埋→自主；每格 modelLine；無 soon 灰卡。');
