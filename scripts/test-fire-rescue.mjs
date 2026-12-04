import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

class Element {
  constructor() {
    this.children = []; this.style = {}; this.hidden = false; this.disabled = false; this.complete = true;
    this.textContent = ''; this.attrs = {};
    this.classList = { add() {}, remove() {}, toggle() {} };
  }
  setAttribute(key, value) { this.attrs[key] = value; }
  append(...elements) { this.children.push(...elements); }
  replaceChildren(...elements) { this.children = elements; }
  addEventListener(event, fn) { this[event] = fn; }
  getBoundingClientRect() { return { width: 300, height: 200, left: 0, top: 0 }; }
}
const ids = ['world','scene','fires','location','chapter-name','chapter-grid','count','bar','scene-message','route-action','tip-text','nozzle','target','board','status','write-overlay','write-title','write-context','water','stream','stream-shadow','spray','win','reward-note','residents','intro','chapters','win-chapters','turn','close','guide','retry','speak','reset','replay','pool-summary','pool-head-note','pool-note','open-pool','pool-overlay','pool-list','mode-pool','mode-priority','mode-practice','pool-practice','practice-done','practice-done-close','round-choice','round-continue','round-new','round-cancel','pool-instructions','pool-count','pool-error','pool-save','pool-close','pool-all','pool-clear','pool-default','difficulty-all','difficulty-easy','difficulty-advanced','profile-overlay','profile-kaka','profile-heihei'];
const memory = new Map();
const localStorage = { getItem: key => memory.get(key) ?? null, setItem: (key, value) => memory.set(key, String(value)), removeItem: key => memory.delete(key) };
let timers = [], quiz, written = [], lastWriterOpts = null;
function boot(random = Math.random) {
  const math = Object.create(Math); math.random = random;
  const els = Object.fromEntries(ids.map(id => [id, new Element()]));
  els['write-overlay'].hidden = true;
  const context = { window: { addEventListener() {} }, document: { getElementById: id => els[id], createElement: () => new Element() }, localStorage,
    HanziWriter: { create: (_, char, opts) => { written.push(char); lastWriterOpts = opts; return { cancelQuiz() {}, animateCharacter({ onComplete }) { onComplete(); }, quiz(callbacks) { quiz = callbacks; } }; } },
    requestAnimationFrame: fn => fn(), setTimeout: (fn, ms = 0) => timers.push({ fn, ms }), clearTimeout() {}, confirm: () => true, console, Date, Math: math, JSON };
  vm.createContext(context);
  for (const file of ['js/storage.js', 'data/hanzi-write-chars.js', 'data/hanzi-family-names.js', 'data/fire-rescue-extra-chars.js', 'js/fire-rescue.js']) vm.runInContext(fs.readFileSync(file, 'utf8'), context);
  return { els, storage: context.window.KakaStorage };
}
function tick() { const item = timers.shift(); assert.ok(item, 'expected game transition'); item.fn(); return item.ms; }
// 建立筆畫數參考表（從 data 檔案 parse，供難度篩選測試用）
const strokeRef = {};
for (const file of ['data/hanzi-write-chars.js', 'data/fire-rescue-extra-chars.js', 'data/hanzi-family-names.js']) {
  const src = fs.readFileSync(file, 'utf8');
  const m = src.match(/= (\{.*?\});/s);
  if (m) for (const [char, obj] of Object.entries(JSON.parse(m[1]))) strokeRef[char] = (obj.strokes || []).length;
}
let { els, storage } = boot();
for (const pet of ['cat','dog','parrot','hamster']) {
  assert.ok(fs.existsSync(`assets/fire-rescue/pet-${pet}.webp`));
  assert.ok(fs.existsSync(`assets/fire-rescue/kaka-carry-${pet}.webp`));
  assert.ok(fs.existsSync(`assets/fire-rescue/heihei-carry-${pet}.webp`));
}
for (const pet of ['calf','lamb','piglet','chick']) {
  assert.ok(fs.existsSync(`assets/fire-rescue/pet-${pet}.webp`));
  for (const hero of ['kaka','heihei']) assert.ok(fs.existsSync(`assets/fire-rescue/${hero}-carry-${pet}.webp`));
}
assert.ok(fs.existsSync('assets/fire-rescue/heihei-firefighter.webp'));
assert.ok(fs.existsSync('assets/fire-rescue/kaka-heihei-rescue-team.webp'));
for (const scene of ['factory-warehouse','factory-workshop','office-meeting','office-pantry','school-library','school-playground','restaurant-kitchen','restaurant-exit']) {
  assert.ok(fs.existsSync(`assets/fire-rescue/${scene}.webp`), `missing scene ${scene}.webp`);
}
assert.equal(els['profile-overlay'].hidden, false);
els['profile-kaka'].onclick();
assert.equal(els['chapter-grid'].children.length, 6);
els['open-pool'].onclick();
const poolGroups = () => els['pool-list'].children.filter(el => el.className === 'pool-group');
const groupTitles = () => poolGroups().map(group => group.children[0].textContent);
const allButtons = () => poolGroups().flatMap(group => group.children[1].children);
assert.equal(els['pool-list'].children.reduce((n, el) => n + (el.className === 'pool-group' ? el.children[1].children.length : 0), 0), 200, '85 original plus 115 expanded characters');
for (const char of ['張','峻','浩']) assert.ok(allButtons().some(button => button.textContent === char), `${char} is selectable`);
// 分區：原有 10 章之後先出現「進階字庫」，兩批標題唔再平鋪混淆
const divider = els['pool-list'].children.find(el => el.className === 'pool-divider');
assert.ok(divider, 'advanced section divider exists');
assert.equal(divider.textContent, '進階字庫');
assert.equal(els['pool-list'].children.indexOf(divider), 10, 'divider sits after the 10 basic chapters');
const titles = groupTitles();
assert.equal(titles.length, 25, '10 basic chapters plus 15 advanced groups');
for (const title of ['我的名字','家人稱呼','稱呼代詞','五官同身體','飲食食物','相反詞','顏色','動作同常用字','交通同地方','室內物件','動物','大自然']) assert.ok(titles.includes(title), `${title} group exists`);
for (const title of ['我的家人','身體與飲食','時間與方向','形容與顏色','常用動作','日常物件','自然與動物']) assert.ok(!titles.includes(title), `${title} misleading group removed`);
assert.equal(titles[10], '我的名字', 'first advanced group is the child name group');
// 難度篩選：1–8 畫只顯示少筆畫字，9 畫以上只顯示多筆畫字
const strokeCount = char => strokeRef[char];
const allCount = allButtons().length;
assert.equal(allCount, 200);
els['difficulty-easy'].onclick();
assert.ok(allButtons().every(button => strokeCount(button.textContent) <= 8), 'easy filter shows only <=8 strokes');
assert.ok(allButtons().length > 0 && allButtons().length < allCount, 'easy filter narrows the list');
assert.ok(els['pool-list'].children.some(el => el.className === 'pool-divider'), 'divider stays visible when filtered');
els['difficulty-advanced'].onclick();
assert.ok(allButtons().every(button => strokeCount(button.textContent) > 8), 'advanced filter shows only >8 strokes');
els['difficulty-all'].onclick();
assert.equal(allButtons().length, allCount, 'all filter restores the full list');
els['pool-clear'].onclick();
assert.equal(els['pool-save'].disabled, true);
els['pool-default'].onclick();
els['mode-priority'].onclick();
poolGroups()[0].children[1].children[0].click();
els['pool-save'].onclick();
assert.deepEqual(Array.from(storage.loadState().fireRescueProgress.priority), ['一']);
els['chapter-grid'].children[0].click();
let round = storage.loadState().fireRescueProgress.rounds.estate;
assert.equal(round.chars.length, 10);
assert.equal(new Set(round.chars).size, 10);
assert.ok(round.chars.includes('一'));
assert.equal(round.missionVersion, 2);
assert.equal(round.events.length, 3);
assert.equal(round.events.filter(event => event.kind === 'pet').length, 2);
assert.equal(round.events.filter(event => event.kind === 'door').length, 1);
assert.equal(new Set(round.events.map(event => event.after)).size, 3);
assert.equal(new Set(round.events.filter(event => event.kind === 'pet').map(event => event.pet)).size, 2);
tick();
els.fires.children[0].click();
assert.equal(lastWriterOpts.drawingWidth, Math.max(56, Math.round(26 / ((300 - 24) / 1024))), 'drawingWidth scales to match hanzi-write 26px stroke thickness');
quiz.onComplete();
assert.equal(storage.loadState().fireRescueProgress.rounds.estate.index, 1, 'completed stroke is saved before spray animation');
els.chapters.onclick();
assert.equal(storage.loadState().fireRescueProgress.rounds.estate.index, 1);
const savedBeforePractice = JSON.stringify(storage.loadState().fireRescueProgress);
const coinsBeforePractice = storage.loadState().coinsTotal;
els['open-pool'].onclick(); els['mode-practice'].onclick();
for (const char of ['張','峻','浩']) {
  const button = allButtons().find(button => button.textContent === char);
  button.click();
}
written = [];
els['pool-practice'].onclick();
for (let i = 0; i < 3; i++) quiz.onComplete();
assert.deepEqual(written, ['張','峻','浩'], 'practice follows the chosen order');
assert.equal(JSON.stringify(storage.loadState().fireRescueProgress), savedBeforePractice, 'short practice preserves rescue round');
assert.equal(storage.loadState().coinsTotal, coinsBeforePractice, 'short practice does not award coins');
assert.equal(els['practice-done'].hidden, false);
els['practice-done-close'].onclick();
els['chapter-grid'].children[0].click();
assert.equal(els['round-choice'].hidden, false, 'in-progress round offers a choice');
els['round-cancel'].onclick();
assert.equal(JSON.stringify(storage.loadState().fireRescueProgress), savedBeforePractice, 'cancel keeps old round');
const original = Array.from(round.chars);
const fixedPlan = [{after:2,kind:'pet',pet:'cat',rescuer:'heihei'},{after:4,kind:'door'},{after:8,kind:'pet',pet:'dog',rescuer:'kaka'}];
const beforeReload=storage.loadState().fireRescueProgress;
storage.updateState({fireRescueProgress:{...beforeReload,rounds:{...beforeReload.rounds,estate:{...beforeReload.rounds.estate,events:fixedPlan}}}});
round.events=fixedPlan;
timers = []; ({ els, storage } = boot());
els['chapter-grid'].children[0].click(); els['round-continue'].onclick();
assert.deepEqual(Array.from(storage.loadState().fireRescueProgress.rounds.estate.chars), original);
assert.equal(storage.loadState().fireRescueProgress.rounds.estate.index, 1);
tick();
for (let i = 1; i < 10; i++) {
  if (i === 5) {
    assert.equal(els['route-action'].hidden, false); els.turn.onclick();
    assert.equal(storage.loadState().fireRescueProgress.rounds.estate.index, 6, 'turn saved before animation');
    els.chapters.onclick(); timers = []; els['chapter-grid'].children[0].click(); els['round-continue'].onclick(); tick();
  }
  els.fires.children[0].click();
assert.equal(lastWriterOpts.drawingWidth, Math.max(56, Math.round(26 / ((300 - 24) / 1024))), 'drawingWidth scales to match hanzi-write 26px stroke thickness');
quiz.onComplete();
  if (i === 9) { assert.equal(storage.loadState().fireRescueProgress.rounds.estate.index, 11); assert.equal(storage.loadState().coinsTotal, 1, 'coin saved before spray animation'); }
  const event = round.events.find(item => item.after === i + 1);
  if (event) {
    assert.equal(storage.loadState().fireRescueProgress.rounds.estate.pendingEvent.kind, event.kind, 'pending event is saved with the written character');
    if (i === 1) {
      els.chapters.onclick(); timers=[]; ({ els, storage } = boot());
      els['chapter-grid'].children[0].click(); els['round-continue'].onclick();
      assert.equal(storage.loadState().fireRescueProgress.rounds.estate.pendingEvent.pet, 'cat', 'reload keeps pending pet and its identity');
      assert.equal(storage.loadState().fireRescueProgress.rounds.estate.pendingEvent.rescuer, 'heihei', 'reload keeps the selected rescuer');
      assert.deepEqual(JSON.parse(JSON.stringify(storage.loadState().fireRescueProgress.rounds.estate.events)), fixedPlan, 'reload keeps the event plan');
    } else tick();
    if (event.kind === 'door') { assert.match(els.fires.children[0].attrs['aria-label'], /打開障礙門/); els.fires.children[0].click(); tick(); }
    else {
      const petName = {cat:'小貓',dog:'小狗',parrot:'鸚鵡',hamster:'倉鼠'}[event.pet];
      assert.equal(timers.length, 0, 'pet rescue waits for tap before starting animation');
      assert.equal(els.fires.children[0].attrs['aria-label'], `救${petName}`);
      assert.equal(els.fires.children[0].children[0].alt, petName);
      els.fires.children[0].click();
      const totalMs = tick() + tick();
      assert.equal(totalMs, 5000, 'pet rescue animation runs for 5 seconds total');
    }
    assert.equal(storage.loadState().fireRescueProgress.rounds.estate.pendingEvent, null);
    tick();
  } else { tick(); tick(); }
}
assert.equal(els.count.textContent, 10);
assert.equal(els.win.hidden, false);
assert.equal(storage.loadState().coinsTotal, 1);
assert.equal(els['reward-note'].textContent, '＋1 AEON 幣');
els.replay.onclick();
round = storage.loadState().fireRescueProgress.rounds.estate;
assert.equal(round.index, 0);
assert.ok(round.chars.some(char => !original.includes(char)));
assert.ok(round.chars.includes('一'));
storage.setActiveProfile('heihei');
assert.equal(storage.loadState().fireRescueProgress, null);
assert.equal(storage.loadState().coinsTotal, 0);
storage.setActiveProfile('kaka');
assert.equal(storage.loadState().coinsTotal, 1);

for (const [randomValue, expected] of [[0.49, 'kaka'], [0.5, 'heihei']]) {
  const progress = storage.loadState().fireRescueProgress;
  const plan = [{after:2,kind:'pet',pet:'cat'},{after:4,kind:'door'},{after:8,kind:'pet',pet:'dog'}];
  storage.updateState({fireRescueProgress:{...progress,rounds:{...progress.rounds,estate:{id:'random-rescuer',chars:original,index:1,missionVersion:2,events:plan,pendingEvent:null}}}});
  timers=[]; ({els,storage}=boot(() => randomValue));
  els['chapter-grid'].children[0].click(); els['round-continue'].onclick(); tick();
  els.fires.children[0].click();
assert.equal(lastWriterOpts.drawingWidth, Math.max(56, Math.round(26 / ((300 - 24) / 1024))), 'drawingWidth scales to match hanzi-write 26px stroke thickness');
quiz.onComplete();
  assert.equal(storage.loadState().fireRescueProgress.rounds.estate.pendingEvent.rescuer, expected, 'rescuer selected at the 50% boundary and saved with progress');
}

storage.updateState({coinsToday:{},coinsTotal:0});
timers=[]; ({els,storage}=boot());
els['chapter-grid'].children[5].click();
let farm = storage.loadState().fireRescueProgress.rounds.farm;
assert.equal(farm.events.filter(e => e.kind === 'pet').length, 2);
assert.ok(farm.events.filter(e => e.kind === 'pet').every(e => ['calf','lamb','piglet','chick'].includes(e.pet)));
const farmPlan=[{after:2,kind:'pet',pet:'calf',rescuer:'kaka'},{after:5,kind:'door'},{after:8,kind:'pet',pet:'lamb',rescuer:'heihei'}];
let progress=storage.loadState().fireRescueProgress;
storage.updateState({fireRescueProgress:{...progress,rounds:{...progress.rounds,farm:{...farm,events:farmPlan}}}});
timers=[]; ({els,storage}=boot());els['chapter-grid'].children[5].click();els['round-continue'].onclick();tick();
for(let i=0;i<10;i++){
  if(i===4||i===7){
    assert.equal(els['route-action'].hidden,false);
    assert.match(els.turn.textContent,i===4?/轉左/:/轉右/);
    els.chapters.onclick();timers=[];({els,storage}=boot());els['chapter-grid'].children[5].click();els['round-continue'].onclick();
    assert.match(els.turn.textContent,i===4?/轉左/:/轉右/);
    els.turn.onclick();tick();tick();
  }
  els.fires.children[0].click();quiz.onComplete();
  const event=farmPlan.find(e=>e.after===i+1);
  if(event){
    assert.equal(storage.loadState().fireRescueProgress.rounds.farm.pendingEvent.kind,event.kind);
    tick();
    if(event.kind==='door'){els.fires.children[0].click();tick()}else{assert.equal(timers.length,0,'farm pet waits for tap');els.fires.children[0].click();assert.equal(tick()+tick(),5000,'farm pet rescue runs 5 seconds')}
    tick();
  }else{tick();tick()}
}
assert.equal(storage.loadState().fireRescueProgress.rounds.farm.index,12,'farm finishes after ten characters and two turns');
assert.equal(els.win.hidden,false);
assert.equal(storage.loadState().coinsTotal,1,'farm awards the daily rescue coin on completion');

// 已上線多區域升級章節：3 區＋2 次轉彎＋中斷續玩＋獨立派幣
const upgradedSpecs = [
  { idx: 1, id: 'factory', turns: [/轉左/, /轉右/], scenes: ['chapter-factory', 'factory-warehouse', 'factory-workshop'], places: ['工廈貨廊', '貨倉通道', '包裝工場'] },
  { idx: 2, id: 'office', turns: [/轉右/, /轉左/], scenes: ['chapter-office', 'office-meeting', 'office-pantry'], places: ['辦公走廊', '會議室走廊', '茶水間與出口廊'] },
  { idx: 3, id: 'school', turns: [/轉左/, /轉右/], scenes: ['chapter-school', 'school-library', 'school-playground'], places: ['課室走廊', '圖書活動室', '有蓋操場'] },
  { idx: 4, id: 'restaurant', turns: [/轉右/, /轉左/], scenes: ['chapter-restaurant', 'restaurant-kitchen', 'restaurant-exit'], places: ['茶餐廳大堂', '廚房通道', '廚房安全後廊'] }
];
storage.updateState({ coinsToday: {}, coinsTotal: 0 });
for (let s = 0; s < upgradedSpecs.length; s++) {
  const spec = upgradedSpecs[s];
  timers = []; ({ els, storage } = boot());
  els['chapter-grid'].children[spec.idx].click();
  const cur = storage.loadState().fireRescueProgress.rounds[spec.id];
  assert.equal(cur.routeVersion, 2, `${spec.id} new round uses routeVersion 2`);
  const plan = [{ after: 2, kind: 'pet', pet: 'cat', rescuer: 'kaka' }, { after: 5, kind: 'door' }, { after: 8, kind: 'pet', pet: 'hamster', rescuer: 'heihei' }];
  const prog = storage.loadState().fireRescueProgress;
  storage.updateState({ fireRescueProgress: { ...prog, rounds: { ...prog.rounds, [spec.id]: { ...cur, events: plan } } } });
  timers = []; ({ els, storage } = boot());
  els['chapter-grid'].children[spec.idx].click(); els['round-continue'].onclick(); tick();
  assert.match(els.scene.style.background || els.scene.style.backgroundImage, /url\(/, `${spec.id} sets scene background`);
  assert.match(els.scene.style.background || '', /cover/, `${spec.id} forces background-size cover via shorthand`);
  const seenScenes = new Set();
  const seenPlaces = new Set();
  for (let i = 0; i < 10; i++) {
    if (i === 4 || i === 7) {
      assert.equal(els['route-action'].hidden, false, `${spec.id} shows turn button before char ${i + 1}`);
      const expectedTurn = i === 4 ? spec.turns[0] : spec.turns[1];
      assert.match(els.turn.textContent, expectedTurn, `${spec.id} turn direction matches`);
      els.chapters.onclick(); timers = []; ({ els, storage } = boot());
      els['chapter-grid'].children[spec.idx].click(); els['round-continue'].onclick();
      assert.match(els.turn.textContent, expectedTurn, `${spec.id} turn persists across reload`);
      els.turn.onclick(); tick(); tick();
    }
    seenScenes.add(els.scene.style.background || els.scene.style.backgroundImage);
    seenPlaces.add(els.location.textContent);
    els.fires.children[0].click();
assert.equal(lastWriterOpts.drawingWidth, Math.max(56, Math.round(26 / ((300 - 24) / 1024))), 'drawingWidth scales to match hanzi-write 26px stroke thickness');
quiz.onComplete();
    const ev = plan.find(e => e.after === i + 1);
    if (ev) {
      tick();
      if (ev.kind === 'door') { els.fires.children[0].click(); tick(); }
      else { assert.equal(timers.length, 0, `${spec.id} pet waits for tap`); els.fires.children[0].click(); assert.equal(tick() + tick(), 5000, `${spec.id} pet rescue runs 5 seconds`); }
      tick();
    } else { tick(); tick(); }
  }
  for (const sc of spec.scenes) assert.ok([...seenScenes].some(bg => bg.includes(`${sc}.webp`)), `${spec.id} visited scene ${sc}`);
  for (const pl of spec.places) assert.ok(seenPlaces.has(pl), `${spec.id} visited place ${pl}`);
  assert.equal(storage.loadState().fireRescueProgress.rounds[spec.id].index, 12, `${spec.id} finishes at index 12`);
  assert.equal(els.win.hidden, false);
  assert.equal(storage.loadState().coinsTotal, s + 1, `${spec.id} awards independent daily coin`);
}

// 舊存檔向後相容：無 routeVersion 的舊工廠輪次仍可沿 10 步路線正常完成至 index 10 並領幣
storage.updateState({ coinsToday: {}, coinsTotal: 0 });
const legacyProg = storage.loadState().fireRescueProgress;
storage.updateState({
  fireRescueProgress: {
    ...legacyProg,
    rounds: {
      ...legacyProg.rounds,
      factory: {
        id: 'legacy-factory-r1',
        chars: original,
        index: 9,
        missionVersion: 2,
        events: [{ after: 2, kind: 'pet', pet: 'cat', rescuer: 'kaka' }, { after: 4, kind: 'door' }, { after: 7, kind: 'pet', pet: 'dog', rescuer: 'heihei' }],
        pendingEvent: null
      }
    }
  }
});
timers = []; ({ els, storage } = boot());
els['chapter-grid'].children[1].click(); els['round-continue'].onclick(); tick();
assert.equal(els['route-action'].hidden, true, 'legacy factory round has no turn step');
els.fires.children[0].click();
assert.equal(lastWriterOpts.drawingWidth, Math.max(56, Math.round(26 / ((300 - 24) / 1024))), 'drawingWidth scales to match hanzi-write 26px stroke thickness');
quiz.onComplete();
assert.equal(storage.loadState().fireRescueProgress.rounds.factory.index, 10, 'legacy factory round finishes at index 10');
assert.equal(storage.loadState().coinsTotal, 1, 'legacy factory round awards daily coin');

console.log('fire-rescue: profile selection, word pool, priority, ten unique characters, resume, corner, multi-zone chapters, legacy compat, atomic reward, replay and isolation passed');
