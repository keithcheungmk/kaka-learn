/** 路線 A・百格積木工地題庫：100 以內十位／個位積木、跳數補路軌（2/5/10 順數倒數）、貨車比大小（兩位數＋算式 > < =）。 */
(function () {
  const MODES = [
    {
      id: 'blocks',
      title: '十位個位砌積木（1–99）',
      badge: '小一核心・百格位值',
      iconImg: './assets/math-trucks/crane-truck.webp',
      accent: '#d97706',
      description: '用「10 件大木箱」同「1 件小積木」動手砌數同認數，一眼分清十位同個位！',
    },
    {
      id: 'skip-track',
      title: '跳數補路軌（2・5・10）',
      badge: '小一／小二・跳數與倒數',
      iconImg: './assets/math-trucks/road-roller.webp',
      accent: '#0284c7',
      description: '幫工程車補返斷咗嘅路軌！練習 2 個、5 個、10 個一數同倒數規律！',
    },
    {
      id: 'compare-gate',
      title: '貨車比大小（> < =）',
      badge: '小一／小二・數與算式比較',
      iconImg: './assets/math-trucks/dump-truck.webp',
      accent: '#16a34a',
      description: '比較兩架貨車載住嘅兩位數或者算式，揀啱大於、等於定細於號先開閘！',
    },
  ];

  function shuffle(items, random = Math.random) {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function intBetween(min, max, random = Math.random) {
    return Math.floor(random() * (max - min + 1)) + min;
  }

  function makeBlockChoices(target, random) {
    const tens = Math.floor(target / 10);
    const ones = target % 10;
    const swapped = ones * 10 + tens;
    const candidates = new Set();
    [swapped, target + 10, target - 10, target + 1, target - 1, target + 2, target - 2].forEach((v) => {
      if (Number.isInteger(v) && v >= 11 && v <= 99 && v !== target) candidates.add(v);
    });
    const distractors = shuffle([...candidates], random).slice(0, 3);
    while (distractors.length < 3) {
      const f = ((target + distractors.length * 7 + 3) % 88) + 11;
      if (f !== target && !distractors.includes(f)) distractors.push(f);
    }
    return shuffle([target, ...distractors], random);
  }

  function buildBlockQuestion(index, random) {
    const tens = intBetween(1, 9, random);
    const ones = intBetween(1, 9, random);
    const target = tens * 10 + ones;
    // Alternate interactive crane builder (even rounds) and read-blocks recognition (odd rounds)
    const interactiveBuild = index % 2 === 0;
    if (interactiveBuild) {
      return {
        id: `pv-build-${target}-${index}`,
        modeId: 'blocks',
        kind: 'pv-build',
        target,
        tens,
        ones,
        answer: target,
        prompt: `幫大吊車砌出數字 ${target}！撳「＋10」同「＋1」裝滿十位大木箱同個位小積木！`,
        speak: `幫大吊車砌出${target}！諗吓要幾多個十同幾多個一！`,
        hint1: `${target} 嘅十位係 ${tens}（要 ${tens} 條十位木箱），個位係 ${ones}（要 ${ones} 粒小積木）！`,
        explain: `${tens} 個十係 ${tens * 10}，加 ${ones} 個一就係 ${target}！`,
      };
    }
    return {
      id: `pv-read-${target}-${index}`,
      modeId: 'blocks',
      kind: 'pv-read',
      target,
      tens,
      ones,
      answer: target,
      choices: makeBlockChoices(target, random),
      prompt: `睇吓工地有幾多條「10 件大木箱」同幾多粒「小積木」，合埋係咩數字？`,
      speak: `睇吓有幾多個十同幾多個一，合埋係邊個數字？`,
      hint1: `先數十位長條有 ${tens} 條（即係 ${tens * 10}），再加右邊 ${ones} 粒小積木！`,
      explain: `${tens} 個十加 ${ones} 個一，寫成數字就係 ${target}！`,
    };
  }

  function buildSkipQuestion(index, random) {
    const stepConfigs = [
      { step: 2, dir: 1, label: '2 個一數（順數）', minStart: 12, maxStart: 78 },
      { step: 2, dir: -1, label: '2 個一倒數', minStart: 24, maxStart: 88 },
      { step: 5, dir: 1, label: '5 個一數（順數）', minStart: 15, maxStart: 70 },
      { step: 5, dir: -1, label: '5 個一倒數', minStart: 35, maxStart: 90 },
      { step: 10, dir: 1, label: '10 個一數（順數）', minStart: 11, maxStart: 55 },
      { step: 10, dir: -1, label: '10 個一倒數', minStart: 52, maxStart: 98 },
    ];
    const cfg = stepConfigs[(index + Math.floor(random() * stepConfigs.length)) % stepConfigs.length];
    let start = intBetween(cfg.minStart, cfg.maxStart, random);
    if (cfg.step === 5) start = Math.round(start / 5) * 5;
    if (cfg.step === 2 && start % 2 !== 0) start += 1;
    const delta = cfg.step * cfg.dir;
    const sequence = Array.from({ length: 5 }, (_, i) => start + i * delta);
    const missingIndex = intBetween(1, 3, random);
    const answer = sequence[missingIndex];
    const candidates = new Set();
    [answer + cfg.step, answer - cfg.step, answer + 1, answer - 1, answer + 2, answer - 2, answer + 10, answer - 10].forEach((v) => {
      if (Number.isInteger(v) && v > 0 && v < 110 && v !== answer) candidates.add(v);
    });
    const distractors = shuffle([...candidates], random).slice(0, 3);
    const choices = shuffle([answer, ...distractors], random);
    const dirWord = cfg.dir > 0 ? `每次加 ${cfg.step}` : `每次減 ${cfg.step}`;
    return {
      id: `pv-skip-${start}-${delta}-${missingIndex}-${index}`,
      modeId: 'skip-track',
      kind: 'skip-track',
      step: cfg.step,
      dir: cfg.dir,
      stepLabel: cfg.label,
      sequence,
      missingIndex,
      answer,
      choices,
      prompt: `路軌少咗一塊！搵出規律（${cfg.label}），問號應該放邊個數？`,
      speak: `路軌少咗一塊！睇吓前面同後面嘅數字，搵出規律，問號應該放邊個數？`,
      hint1: `睇吓隔離兩個數差幾多？呢條路軌係${dirWord}，由 ${sequence[missingIndex - 1]} ${cfg.dir > 0 ? '加' : '減'} ${cfg.step} 就係答案！`,
      explain: `規律係${dirWord}！${sequence[missingIndex - 1]} ${cfg.dir > 0 ? '加' : '減'} ${cfg.step} 等於 ${answer}，路軌修好喇！`,
    };
  }

  function makeSideExpression(hard, random) {
    if (!hard) {
      const val = intBetween(12, 96, random);
      return { text: String(val), value: val, spoken: String(val) };
    }
    const type = intBetween(0, 2, random);
    if (type === 0) {
      const a = intBetween(12, 38, random);
      const b = intBetween(4, 15, random);
      return { text: `${a} ＋ ${b}`, value: a + b, spoken: `${a}加${b}` };
    }
    if (type === 1) {
      const a = intBetween(25, 58, random);
      const b = intBetween(5, 16, random);
      return { text: `${a} － ${b}`, value: a - b, spoken: `${a}減${b}` };
    }
    const g = intBetween(2, 6, random);
    const p = intBetween(3, 6, random);
    return { text: `${g} × ${p}`, value: g * p, spoken: `${g}乘${p}` };
  }

  function buildCompareQuestion(index, random) {
    // Round 0-1: tricky 2-digit compare (including digit-swap & equal); Round 2-4: P1-P2 arithmetic compare!
    let left;
    let right;
    if (index === 0) {
      const t = intBetween(2, 8, random);
      let o = intBetween(1, 9, random);
      if (o === t) o = (o % 9) + 1;
      left = { text: String(t * 10 + o), value: t * 10 + o, spoken: String(t * 10 + o) };
      right = { text: String(o * 10 + t), value: o * 10 + t, spoken: String(o * 10 + t) };
    } else if (index === 2) {
      // Equal or near-equal expression showdown
      left = makeSideExpression(true, random);
      const makeEqual = random() < 0.45;
      const rightVal = makeEqual ? left.value : Math.max(5, left.value + (random() < 0.5 ? 2 : -2));
      right = { text: String(rightVal), value: rightVal, spoken: String(rightVal) };
    } else {
      left = makeSideExpression(index >= 2, random);
      right = index >= 3 ? makeSideExpression(random() < 0.45, random) : { text: String(Math.max(5, left.value + intBetween(-6, 6, random))), value: 0, spoken: '' };
      if (!right.value) {
        right.value = Number(right.text);
        right.spoken = right.text;
      }
    }
    const answer = left.value > right.value ? '>' : left.value < right.value ? '<' : '=';
    const symbolName = answer === '>' ? '大於號 >' : answer === '<' ? '細於號 <' : '等於號 =';
    return {
      id: `pv-cmp-${left.value}-${right.value}-${index}`,
      modeId: 'compare-gate',
      kind: 'compare-gate',
      left,
      right,
      answer,
      choices: [
        { id: '>', label: '>', sub: '左邊大啲' },
        { id: '=', label: '=', sub: '一樣大' },
        { id: '<', label: '<', sub: '右邊大啲' },
      ],
      prompt: `比較兩架貨車邊邊大啲！揀啱 >、= 或者 < 開閘通車！`,
      speak: `比較左邊${left.spoken}同右邊${right.spoken}，揀大於、等於定細於號？`,
      hint1: left.text !== String(left.value) || right.text !== String(right.value)
        ? `先計清楚兩邊嘅數：左邊係 ${left.value}，右邊係 ${right.value}！邊邊大啲呢？`
        : `先比較十位數字：左邊十位係 ${Math.floor(left.value / 10)}，右邊十位係 ${Math.floor(right.value / 10)}！`,
      explain: `左邊係 ${left.value}，右邊係 ${right.value}，所以用${symbolName}！`,
    };
  }

  function makeRound(modeId = 'blocks', { length = 5, random = Math.random } = {}) {
    const mode = MODES.find((m) => m.id === modeId);
    if (!mode) throw new RangeError(`Unknown place-value mode: ${modeId}`);
    return Array.from({ length }, (_, idx) => {
      if (modeId === 'blocks') return buildBlockQuestion(idx, random);
      if (modeId === 'skip-track') return buildSkipQuestion(idx, random);
      return buildCompareQuestion(idx, random);
    });
  }

  window.KakaMathPlaceValueData = {
    MODES,
    makeRound,
  };
})();
