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

// 1. Fire Ladder 2.0 (2-digit carrying add, borrowing sub, 2-step smart split)
const ladderCtx = { window: {}, console, Math, RangeError };
vm.createContext(ladderCtx);
vm.runInContext(read('js/math-ladder-data.js'), ladderCtx);
const ladder = ladderCtx.window.KakaMathLadderData;
assert.deepEqual([...ladder.MODES.map((m) => m.id)], ['add-2digit', 'sub-2digit', 'smart-split']);

for (const mode of ladder.MODES) {
  for (let seed = 1; seed <= 120; seed += 1) {
    const round = ladder.makeRound(mode.id, { length: 5, random: seeded(seed) });
    assert.equal(round.length, 5);
    for (const q of round) {
      assert.equal(q.choices.length, 4);
      assert.equal(new Set(q.choices).size, 4);
      assert.ok(q.choices.includes(q.answer));
      assert.ok(q.pet?.img);
      if (mode.id === 'add-2digit') {
        assert.equal(q.a + q.b, q.answer);
        assert.ok(q.aOnes + q.bOnes >= 10, '2-digit add practices carrying');
        assert.ok(q.answer <= 95);
      } else if (mode.id === 'sub-2digit') {
        assert.equal(q.a - q.b, q.answer);
        assert.ok(q.bOnes > q.aOnes, '2-digit sub practices borrowing');
        assert.ok(q.answer >= 12);
      } else {
        assert.equal(q.step1Choices.length, 3);
        assert.equal(new Set(q.step1Choices).size, 3);
        assert.ok(q.step1Choices.includes(q.step1Answer));
        if (q.op === 'add') assert.equal(q.a + q.b, q.answer);
        else assert.equal(q.a - q.b, q.answer);
      }
    }
  }
}
assert.throws(() => ladder.makeRound('bad-mode'), RangeError);

// 2. Place-Value & Skip-Count Site
const pvCtx = { window: {}, console, Math, RangeError };
vm.createContext(pvCtx);
vm.runInContext(read('js/math-placevalue-data.js'), pvCtx);
const pv = pvCtx.window.KakaMathPlaceValueData;
assert.deepEqual([...pv.MODES.map((m) => m.id)], ['blocks', 'skip-track', 'compare-gate']);

for (const mode of pv.MODES) {
  for (let seed = 1; seed <= 120; seed += 1) {
    const round = pv.makeRound(mode.id, { length: 5, random: seeded(seed) });
    assert.equal(round.length, 5);
    for (const q of round) {
      if (q.kind === 'pv-build' || q.kind === 'pv-read') {
        assert.equal(q.tens * 10 + q.ones, q.target);
        assert.ok(q.target >= 11 && q.target <= 99);
        if (q.kind === 'pv-read') {
          assert.equal(q.choices.length, 4);
          assert.equal(new Set(q.choices).size, 4);
          assert.ok(q.choices.includes(q.target));
        }
      } else if (q.kind === 'skip-track') {
        assert.equal(q.sequence.length, 5);
        assert.equal(q.sequence[q.missingIndex], q.answer);
        for (let i = 1; i < 5; i += 1) {
          assert.equal(q.sequence[i] - q.sequence[i - 1], q.step * q.dir);
        }
        assert.equal(q.choices.length, 4);
        assert.equal(new Set(q.choices).size, 4);
        assert.ok(q.choices.includes(q.answer));
      } else if (q.kind === 'compare-gate') {
        const expected = q.left.value > q.right.value ? '>' : q.left.value < q.right.value ? '<' : '=';
        assert.equal(q.answer, expected);
        assert.equal(q.choices.length, 3);
      }
    }
  }
}
assert.throws(() => pv.makeRound('bad-mode'), RangeError);

// 3. Clock Tower 2.0 (5-minute precision, elapsed time, sky theme)
const clkCtx = { window: {}, console, Math };
vm.createContext(clkCtx);
vm.runInContext(read('js/math-clock-data.js'), clkCtx);
const clk = clkCtx.window.KakaMathClockData;

assert.equal(clk.addMinutes(clk.makeClockItem(2, 45), 30).digital, '3:15');
assert.equal(clk.addMinutes(clk.makeClockItem(12, 30), 45).digital, '1:15');
assert.equal(clk.addMinutes(clk.makeClockItem(11, 15), 60).digital, '12:15');
assert.equal(clk.skyThemeForHour(8).theme, 'morning');
assert.equal(clk.skyThemeForHour(12).theme, 'noon');
assert.equal(clk.skyThemeForHour(4).theme, 'evening');
assert.equal(clk.skyThemeForHour(6).theme, 'night');

for (let seed = 1; seed <= 120; seed += 1) {
  const f = clk.makeFiveMinQuestion(seeded(seed));
  assert.equal(f.options.length, 3);
  assert.equal(new Set(f.options.map((o) => o.id)).size, 3);
  assert.ok(f.options.some((o) => o.id === f.target.id));
  assert.equal(f.target.minute % 5, 0);

  const e = clk.makeElapsedQuestion(seeded(seed));
  assert.equal(e.options.length, 3);
  assert.equal(new Set(e.options.map((o) => o.id)).size, 3);
  assert.ok(e.options.some((o) => o.id === e.target.id));
  assert.equal(clk.addMinutes(e.start, e.deltaMin).id, e.target.id);
}

console.log('test-math-route-a: ok');
