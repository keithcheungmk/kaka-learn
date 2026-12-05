/**
 * 換頭魔術箱 Phase 2 資料約束：每組詞族 1 粒假字、唔撞真字、有對應音素 MP3。
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.join(repo, 'data/phonics-rescue-words.js'), 'utf8');
const context = { window: {} };
vm.createContext(context);
vm.runInContext(source, context);

const families = context.window.KAKA_PHONICS_RESCUE.MAGIC_FAMILIES;
assert.equal(families.length, 8, '應有 8 組詞族');

const COMMON_REAL = new Set([
  'cat', 'hat', 'bat', 'rat', 'mat', 'sat', 'pat', 'fat', 'vat',
  'can', 'pan', 'man', 'van', 'fan', 'ran', 'tan', 'ban',
  'cap', 'map', 'tap', 'nap', 'lap', 'sap', 'gap', 'rap', 'zap', 'jap', 'yap',
  'pin', 'tin', 'bin', 'win', 'fin', 'din',
  'pig', 'dig', 'big', 'wig', 'fig', 'jig', 'rig', 'zig',
  'pot', 'hot', 'cot', 'dot', 'lot', 'got', 'not', 'rot',
  'dog', 'fog', 'log', 'jog', 'hog', 'bog',
  'bug', 'mug', 'hug', 'rug', 'tug', 'jug', 'dug',
]);

for (const fam of families) {
  assert.ok(fam.silly?.onset && fam.silly?.word, `${fam.id} 需要 silly`);
  const realOnsets = new Set(fam.items.map((it) => it.onset));
  const realWords = new Set(fam.items.map((it) => it.word));
  assert.equal(fam.silly.word, `${fam.silly.onset}${fam.rime.join('')}`, `${fam.id} silly word 須等於 onset+rime`);
  assert.ok(!realOnsets.has(fam.silly.onset), `${fam.id} silly onset 唔好撞真字開頭`);
  assert.ok(!realWords.has(fam.silly.word), `${fam.id} silly word 唔好撞同組真字`);
  assert.ok(!COMMON_REAL.has(fam.silly.word), `${fam.id} silly「${fam.silly.word}」唔應係常用真字`);

  for (const ch of [fam.silly.onset, ...fam.rime]) {
    assert.ok(
      fs.existsSync(path.join(repo, 'assets/phonemes', `${ch}.mp3`)),
      `${fam.id} 需要音素 ${ch}.mp3`,
    );
  }
  for (const item of fam.items) {
    assert.ok(fs.existsSync(path.join(repo, 'assets/phonemes', `${item.onset}.mp3`)), `${item.word} onset 音檔`);
  }
}

const js = fs.readFileSync(path.join(repo, 'js/phonics-rescue.js'), 'utf8');
assert.match(js, /playOnsetRimeBlend/, '應有 onset-rime 兩段式連讀');
assert.match(js, /is-mystery|聽下要變邊個字/, '挑戰模式先聽唔睇圖');
assert.match(js, /playSfxSilly|is-silly|silly/, '應有搞笑假字流程');
assert.match(js, /magicQuizMisses/, '挑戰錯題提示計次');

console.log('✓ magic-swap Phase 2 data checks passed');
