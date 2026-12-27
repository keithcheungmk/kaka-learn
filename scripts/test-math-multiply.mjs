import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

function seeded(seed) {
  let value = seed % 2147483647;
  if (value <= 0) value += 2147483646;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

// 1. Test Fleet Multiplication & Sharing data module
const mulCtx = { window: {}, console, Math, RangeError };
vm.createContext(mulCtx);
vm.runInContext(read('js/math-multiply-data.js'), mulCtx);
const mul = mulCtx.window.KakaMathMultiplyData;

assert.deepEqual([...mul.MODES.map((m) => m.id)], ['warmup', 'tables', 'sharing']);
assert.equal(mul.rhymeFor(3, 4), '三四十二');
assert.equal(mul.rhymeFor(2, 3), '二三得六');
assert.equal(mul.rhymeFor(7, 8), '七八五十六');

for (const mode of mul.MODES) {
  for (let seed = 1; seed <= 120; seed += 1) {
    const round = mul.makeRound(mode.id, { length: 5, random: seeded(seed) });
    assert.equal(round.length, 5);
    for (const q of round) {
      assert.equal(q.choices.length, 4, `${mode.id} must have 4 choices`);
      assert.equal(new Set(q.choices).size, 4, `${mode.id} choices must be unique`);
      assert.ok(q.choices.includes(q.answer), `${mode.id} choices must contain answer`);
      assert.ok(q.choices.every((c) => Number.isInteger(c) && c > 0));
      assert.ok(q.vehicle?.img && q.pet?.img, 'must use 3D vehicle and pet sprites');
      if (mode.id === 'sharing') {
        assert.equal(q.kind, 'sharing');
        assert.equal(q.total, q.groups * q.perGroup);
        assert.equal(q.answer, q.perGroup);
      } else {
        assert.equal(q.kind, 'multiply');
        assert.equal(q.answer, q.groups * q.perGroup);
      }
    }
  }
}
assert.throws(() => mul.makeRound('invalid-mode'), RangeError);

// 2. Test Kaka Supermarket 2.0 (two-items & make-change modes)
const lifeCtx = { window: {}, console, Math, RangeError };
vm.createContext(lifeCtx);
vm.runInContext(read('js/math-life-skills-data.js'), lifeCtx);
const life = lifeCtx.window.KakaMathLifeSkillsData;

const canPayExactly = (coins, remaining) =>
  remaining === 0 ||
  coins.some((coin, idx) => coin.value <= remaining && canPayExactly(coins.filter((_, i) => i !== idx), remaining - coin.value));

for (let seed = 1; seed <= 120; seed += 1) {
  const twoRound = life.makeMission('little-shop', { length: 5, shopMode: 'two-items', random: seeded(seed) });
  for (const q of twoRound) {
    assert.equal(q.shopMode, 'two-items');
    assert.equal(q.items.length, 2);
    assert.equal(q.price, q.items[0].price + q.items[1].price);
    assert.ok(q.items.every((it) => it.img && fs.existsSync(path.join(root, it.img.replace(/^\.\//, '')))));
    assert.ok(canPayExactly(q.coins, q.price), `two-items purse can pay $${q.price}`);
  }

  const changeRound = life.makeMission('little-shop', { length: 5, shopMode: 'make-change', random: seeded(seed) });
  for (const q of changeRound) {
    assert.equal(q.shopMode, 'make-change');
    assert.ok([20, 50].includes(q.paid), 'customer pays with HK$20 or HK$50');
    assert.equal(q.price, q.paid - q.itemTotal);
    assert.ok(q.price > 0, 'change due must be positive');
    assert.ok(canPayExactly(q.coins, q.price), `cashier drawer can make change $${q.price}`);
  }
}

// 3. Test Subtraction Level 2 variety fix (not all equal to 10)
const subCtx = { window: {}, console, Math };
vm.createContext(subCtx);
vm.runInContext(read('js/subtractionData.js'), subCtx);
const subL2 = subCtx.window.KakaSubtractionData.subtractionLevels[1];
const remainders = new Set(subL2.missions.map((m) => m.remaining));
assert.ok(remainders.size >= 5, `Subtraction Level 2 remainders should be varied, got ${[...remainders]}`);
assert.ok(subL2.missions.every((m) => m.start - m.remove === m.remaining && m.remaining > 0));

console.log('test-math-multiply (Phase 1): ok');
