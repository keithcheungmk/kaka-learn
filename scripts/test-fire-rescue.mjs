import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

class Element {
  constructor() {
    this.children = []; this.style = {}; this.hidden = false; this.disabled = false;
    this.textContent = ''; this.attrs = {};
    this.classList = { add() {}, remove() {}, toggle() {} };
  }
  setAttribute(key, value) { this.attrs[key] = value; }
  append(...elements) { this.children.push(...elements); }
  replaceChildren(...elements) { this.children = elements; }
  addEventListener(event, fn) { this[event] = fn; }
  getBoundingClientRect() { return { width: 300, height: 200, left: 0, top: 0 }; }
}
const ids = ['world','scene','fires','location','chapter-name','chapter-grid','count','bar','scene-message','route-action','tip-text','nozzle','target','board','status','write-overlay','write-title','water','stream','stream-shadow','spray','win','reward-note','residents','intro','chapters','win-chapters','turn','close','guide','retry','speak','reset','replay','pool-summary','open-pool','pool-overlay','pool-list','mode-pool','mode-priority','pool-instructions','pool-count','pool-error','pool-save','pool-close','pool-all','pool-clear','pool-default','difficulty-all','difficulty-easy','difficulty-advanced','profile-overlay','profile-kaka','profile-heihei'];
const memory = new Map();
const localStorage = { getItem: key => memory.get(key) ?? null, setItem: (key, value) => memory.set(key, String(value)), removeItem: key => memory.delete(key) };
let timers = [], quiz;
function boot() {
  const els = Object.fromEntries(ids.map(id => [id, new Element()]));
  els['write-overlay'].hidden = true;
  const context = { window: { addEventListener() {} }, document: { getElementById: id => els[id], createElement: () => new Element() }, localStorage,
    HanziWriter: { create: () => ({ cancelQuiz() {}, animateCharacter({ onComplete }) { onComplete(); }, quiz(callbacks) { quiz = callbacks; } }) },
    requestAnimationFrame: fn => fn(), setTimeout: fn => timers.push(fn), clearTimeout() {}, confirm: () => true, console, Date, Math, JSON };
  vm.createContext(context);
  for (const file of ['js/storage.js', 'data/hanzi-write-chars.js', 'data/hanzi-family-names.js', 'data/fire-rescue-extra-chars.js', 'js/fire-rescue.js']) vm.runInContext(fs.readFileSync(file, 'utf8'), context);
  const added = context.window.KAKA_FIRE_RESCUE_EXTRA_GROUPS.flatMap(group => group.chars);
  const old = context.window.KAKA_HANZI_WRITE_BANK.map(item => item.char);
  assert.equal(new Set([...old, ...added]).size, 200, '200 unique characters');
  for (const char of added) {
    const glyph = context.window.KAKA_FAMILY_NAME_CHARS[char] || context.window.KAKA_FIRE_RESCUE_EXTRA_CHARS[char];
    assert.ok(glyph?.strokes?.length, `missing strokes for ${char}`);
    assert.equal(glyph.strokes.length, glyph.medians.length, `stroke data mismatch for ${char}`);
  }
  const audit = JSON.parse(fs.readFileSync('docs/fire-rescue-character-audit.json', 'utf8'));
  assert.equal(audit.characters.length, added.length, 'audit covers every added character');
  assert.equal(new Set(audit.characters.map(row => row.char)).size, added.length, 'audit has no duplicates');
  for (const row of audit.characters) {
    assert.ok(added.includes(row.char), `unexpected audit entry ${row.char}`);
    const glyph = context.window.KAKA_FAMILY_NAME_CHARS[row.char] || context.window.KAKA_FIRE_RESCUE_EXTRA_CHARS[row.char];
    assert.equal(row.edb_count, glyph.strokes.length, `EDB stroke count mismatch for ${row.char}`);
  }
  for (const char of ['張', '峻', '浩']) assert.ok(added.includes(char) && context.window.KAKA_FAMILY_NAME_CHARS[char]);
  return { els, storage: context.window.KakaStorage };
}
function tick() { const fn = timers.shift(); assert.ok(fn, 'expected game transition'); fn(); }
let { els, storage } = boot();
assert.equal(els['profile-overlay'].hidden, false);
els['profile-kaka'].onclick();
assert.equal(els['chapter-grid'].children.length, 5);
els['open-pool'].onclick();
assert.equal(els['pool-list'].children.reduce((n, group) => n + group.children[1].children.length, 0), 200, '200 selectable characters');
assert.ok(els['pool-list'].children.some(group => group.children[1].children.some(button => button.textContent === '峻')), 'family name in word pool');
els['difficulty-easy'].onclick();
assert.ok(els['pool-list'].children.reduce((n, group) => n + group.children[1].children.length, 0) < 200, 'stroke filter narrows the list');
els['difficulty-all'].onclick();
assert.equal(els['pool-list'].children.reduce((n, group) => n + group.children[1].children.length, 0), 200);
els['pool-clear'].onclick();
assert.equal(els['pool-save'].disabled, true);
els['pool-default'].onclick();
els['mode-priority'].onclick();
els['pool-list'].children[0].children[1].children[0].click();
els['pool-save'].onclick();
assert.deepEqual(Array.from(storage.loadState().fireRescueProgress.priority), ['一']);
els['chapter-grid'].children[0].click();
let round = storage.loadState().fireRescueProgress.rounds.estate;
assert.equal(round.chars.length, 10);
assert.equal(new Set(round.chars).size, 10);
assert.ok(round.chars.includes('一'));
tick();
els.fires.children[0].click(); quiz.onComplete();
assert.equal(storage.loadState().fireRescueProgress.rounds.estate.index, 1, 'completed stroke is saved before spray animation');
els.chapters.onclick();
assert.equal(storage.loadState().fireRescueProgress.rounds.estate.index, 1);
const original = Array.from(round.chars);
timers = []; ({ els, storage } = boot());
els['chapter-grid'].children[0].click();
assert.deepEqual(Array.from(storage.loadState().fireRescueProgress.rounds.estate.chars), original);
assert.equal(storage.loadState().fireRescueProgress.rounds.estate.index, 1);
tick();
for (let i = 1; i < 10; i++) {
  if (i === 5) {
    assert.equal(els['route-action'].hidden, false); els.turn.onclick();
    assert.equal(storage.loadState().fireRescueProgress.rounds.estate.index, 6, 'turn saved before animation');
    els.chapters.onclick(); timers = []; els['chapter-grid'].children[0].click(); tick();
  }
  if (i === 2) assert.match(els.fires.children[0].attrs['aria-label'], /救小貓/);
  if (i === 7) assert.match(els.fires.children[0].attrs['aria-label'], /打開門/);
  els.fires.children[0].click(); quiz.onComplete();
  if (i === 2) {
    assert.equal(els.fires.children[1].className, 'rescue-hero approaching');
    tick();
    assert.equal(els.fires.children[1].className, 'rescue-hero carrying');
  }
  if (i === 9) { assert.equal(storage.loadState().fireRescueProgress.rounds.estate.index, 11); assert.equal(storage.loadState().coinsTotal, 1, 'coin saved before spray animation'); }
  tick(); tick();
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
console.log('fire-rescue: profile selection, word pool, priority, ten unique characters, resume, corner, atomic reward, replay and isolation passed');
