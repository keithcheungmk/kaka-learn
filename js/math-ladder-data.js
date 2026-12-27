/** 路線 A・消防雲梯加減隊 2.0：兩位數進位加法、兩位數退位減法、真・湊十／破十拆數挑戰。 */
(function () {
  const PETS = [
    { id: 'dog', name: '小狗', counter: '隻', img: './assets/fire-rescue/pet-dog.webp' },
    { id: 'cat', name: '小貓', counter: '隻', img: './assets/fire-rescue/pet-cat.webp' },
    { id: 'chick', name: '小雞', counter: '隻', img: './assets/fire-rescue/pet-chick.webp' },
    { id: 'lamb', name: '小羊', counter: '隻', img: './assets/fire-rescue/pet-lamb.webp' },
    { id: 'piglet', name: '小豬', counter: '隻', img: './assets/fire-rescue/pet-piglet.webp' },
    { id: 'calf', name: '小牛', counter: '隻', img: './assets/fire-rescue/pet-calf.webp' },
    { id: 'parrot', name: '鸚鵡', counter: '隻', img: './assets/fire-rescue/pet-parrot.webp' },
    { id: 'hamster', name: '倉鼠', counter: '隻', img: './assets/fire-rescue/pet-hamster.webp' },
  ];

  const MODES = [
    {
      id: 'add-2digit',
      title: '雲梯兩位數加法',
      badge: '小一／小二・進位加法',
      iconImg: './assets/math-trucks/fire-truck.webp',
      accent: '#ea580c',
      description: '用十位水箱同個位方塊計兩位數進位加法，答啱雲梯升上目標樓層救小動物！',
    },
    {
      id: 'sub-2digit',
      title: '雲梯兩位數減法',
      badge: '小一／小二・借位減法',
      iconImg: './assets/math-trucks/water-tanker.webp',
      accent: '#0284c7',
      description: '拆開十位水箱「借一當十」，計啱兩位數退位減法幫火場降溫救援！',
    },
    {
      id: 'smart-split',
      title: '真・湊十破十拆數',
      badge: '小一心算・兩步拆數',
      iconImg: './assets/math-trucks/crane-truck.webp',
      accent: '#d97706',
      description: '唔再淨係撳格仔！第一步自己揀點拆數，第二步心算總數，練成閃電口算！',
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

  function makeNumericChoices(answer, extraPlausible = [], random = Math.random) {
    const set = new Set();
    const candidates = [
      ...extraPlausible,
      answer + 10,
      answer - 10,
      answer + 1,
      answer - 1,
      answer + 2,
      answer - 2,
      answer + 9,
      answer - 9,
    ];
    for (const v of candidates) {
      if (Number.isInteger(v) && v > 0 && v < 100 && v !== answer) set.add(v);
    }
    const distractors = shuffle([...set], random).slice(0, 3);
    while (distractors.length < 3) {
      const f = answer + distractors.length + 3;
      if (!distractors.includes(f) && f !== answer) distractors.push(f);
    }
    return shuffle([answer, ...distractors], random);
  }

  function add2DigitPool() {
    // Rich Primary 1-2 two-digit addition with carrying (and a couple clean tens combos)
    const pairs = [];
    for (let a = 15; a <= 69; a += 1) {
      const a1 = a % 10;
      if (a1 < 4) continue;
      for (let b = 12; b <= 39; b += 1) {
        const b1 = b % 10;
        if (b1 >= 10 - a1 && a + b <= 95) {
          pairs.push([a, b]);
        }
      }
    }
    return pairs;
  }

  function sub2DigitPool() {
    // Rich Primary 1-2 two-digit subtraction with borrowing
    const pairs = [];
    for (let a = 31; a <= 92; a += 1) {
      const a1 = a % 10;
      if (a1 >= 7) continue;
      for (let b = 13; b <= a - 12; b += 1) {
        const b1 = b % 10;
        if (b1 > a1 && b1 <= 9) {
          pairs.push([a, b]);
        }
      }
    }
    return pairs;
  }

  function smartSplitPool() {
    const list = [];
    // Make-ten additions (6..9 + b > 10)
    for (let a = 6; a <= 9; a += 1) {
      for (let b = 11 - a; b <= 9; b += 1) list.push({ op: 'add', a, b });
    }
    // Break-ten subtractions (11..18 - b where b > a%10)
    for (let a = 11; a <= 18; a += 1) {
      for (let b = (a % 10) + 1; b <= 9; b += 1) list.push({ op: 'sub', a, b });
    }
    return list;
  }

  function buildAddQuestion(a, b, index, random) {
    const answer = a + b;
    const pet = PETS[(index + Math.floor(random() * PETS.length)) % PETS.length];
    const aTens = Math.floor(a / 10), aOnes = a % 10;
    const bTens = Math.floor(b / 10), bOnes = b % 10;
    const onesSum = aOnes + bOnes;
    const carry = Math.floor(onesSum / 10);
    const forgotCarry = answer - 10;
    return {
      id: `ladder-add-${a}-${b}-${index}`,
      modeId: 'add-2digit',
      kind: 'add-2digit',
      a,
      b,
      aTens,
      aOnes,
      bTens,
      bOnes,
      carry,
      onesSum,
      answer,
      pet,
      floor: answer,
      equation: `${a} ＋ ${b} ＝ ?`,
      solvedEquation: `${a} ＋ ${b} ＝ ${answer}`,
      prompt: `消防雲梯要由 ${a} 樓再升高 ${b} 層救${pet.name}，要升到第幾樓？`,
      speak: `消防雲梯要由${a}樓再升高${b}層救${pet.name}，${a}加${b}等於第幾樓？`,
      hint1: `先計個位：${aOnes} 加 ${bOnes} 等於 ${onesSum}，滿十要進 1 去十位！可以撳「滿十變一條」睇清楚！`,
      explain: `個位 ${aOnes} 加 ${bOnes} 等於 ${onesSum}，寫 ${onesSum % 10} 進 1；十位 ${aTens} 加 ${bTens} 再加進位 1 係 ${Math.floor(answer / 10)}，答案係 ${answer} 樓！`,
      choices: makeNumericChoices(answer, [forgotCarry, answer + 10, answer - 1, answer + 1], random),
    };
  }

  function buildSubQuestion(a, b, index, random) {
    const answer = a - b;
    const pet = PETS[(index + Math.floor(random() * PETS.length)) % PETS.length];
    const aTens = Math.floor(a / 10), aOnes = a % 10;
    const bTens = Math.floor(b / 10), bOnes = b % 10;
    const borrowedOnes = aOnes + 10;
    const forgotBorrow = answer + 10;
    return {
      id: `ladder-sub-${a}-${b}-${index}`,
      modeId: 'sub-2digit',
      kind: 'sub-2digit',
      a,
      b,
      aTens,
      aOnes,
      bTens,
      bOnes,
      borrowedOnes,
      answer,
      pet,
      floor: answer,
      equation: `${a} － ${b} ＝ ?`,
      solvedEquation: `${a} － ${b} ＝ ${answer}`,
      prompt: `大廈有 ${a} 層，雲梯由頂樓落返 ${b} 層去搵${pet.name}，${pet.name}喺第幾樓？`,
      speak: `大廈有${a}層，雲梯落返${b}層搵${pet.name}，${a}減${b}等於第幾樓？`,
      hint1: `個位 ${aOnes} 唔夠減 ${bOnes}，要向十位「借 1 當 10」變成 ${borrowedOnes} 減 ${bOnes}！撳「借一當十」試吓！`,
      explain: `個位唔夠減，向十位借 1 變 ${borrowedOnes} 減 ${bOnes} 等於 ${borrowedOnes - bOnes}；十位剩 ${aTens - 1} 減 ${bTens} 等於 ${Math.floor(answer / 10)}，答案係 ${answer} 樓！`,
      choices: makeNumericChoices(answer, [forgotBorrow, answer - 10, answer + 1, answer - 1], random),
    };
  }

  function buildSplitQuestion(spec, index, random) {
    const pet = PETS[(index + Math.floor(random() * PETS.length)) % PETS.length];
    if (spec.op === 'add') {
      const { a, b } = spec;
      const need = 10 - a;
      const rest = b - need;
      const answer = a + b;
      const correctSplit = `${need} 和 ${rest}`;
      const wrongSplits = [];
      for (let x = 1; x < b; x += 1) {
        const label = `${x} 和 ${b - x}`;
        if (x !== need && !wrongSplits.includes(label)) wrongSplits.push(label);
      }
      const fallbackSplits = [`${need + 1} 和 ${Math.max(1, rest - 1)}`, `1 和 ${b - 1}`, `${Math.max(1, need - 1)} 和 ${rest + 1}`];
      for (const f of fallbackSplits) {
        if (f !== correctSplit && !wrongSplits.includes(f)) wrongSplits.push(f);
      }
      const step1Choices = shuffle([correctSplit, ...shuffle(wrongSplits, random).slice(0, 2)], random);
      return {
        id: `ladder-split-add-${a}-${b}-${index}`,
        modeId: 'smart-split',
        kind: 'smart-split',
        op: 'add',
        a,
        b,
        need,
        rest,
        answer,
        pet,
        floor: answer,
        equation: `${a} ＋ ${b} ＝ ?`,
        solvedEquation: `${a} ＋ ${b} ＝ ${answer}`,
        prompt: `用湊十法心算 ${a} ＋ ${b}！第一步：要把 ${b} 拆成邊兩個數，先幫 ${a} 湊成 10？`,
        speak: `用湊十法計${a}加${b}！第一步，要把${b}拆成邊兩個數，先幫${a}湊成十？`,
        step1Label: `把 ${b} 拆成：`,
        step1Answer: correctSplit,
        step1Choices,
        step2Prompt: `好叻！${a} ＋ ${need} ＝ 10，而家 10 ＋ ${rest} 等於幾多？`,
        step2Speak: `好叻！${a}加${need}等於十，而家十加${rest}等於幾多？`,
        hint1: `諗吓 ${a} 要加幾多先會變成 10？${a} 加 ${need} 就係 10！`,
        explain: `把 ${b} 拆成 ${need} 和 ${rest}，${a} 加 ${need} 係 10，10 加 ${rest} 等於 ${answer}！`,
        choices: makeNumericChoices(answer, [answer - 1, answer + 1, answer - 2], random),
      };
    }

    const { a, b } = spec;
    const units = a % 10;
    const tenMinusB = 10 - b;
    const answer = a - b;
    const correctStep1 = `10 － ${b} ＝ ${tenMinusB}`;
    const distractors = [
      `10 － ${b} ＝ ${Math.max(1, tenMinusB + 1)}`,
      `10 － ${b} ＝ ${Math.max(1, tenMinusB - 1)}`,
      `10 － ${units} ＝ ${10 - units}`,
    ].filter((s) => s !== correctStep1);
    const step1Choices = shuffle([correctStep1, ...shuffle([...new Set(distractors)], random).slice(0, 2)], random);
    return {
      id: `ladder-split-sub-${a}-${b}-${index}`,
      modeId: 'smart-split',
      kind: 'smart-split',
      op: 'sub',
      a,
      b,
      units,
      tenMinusB,
      answer,
      pet,
      floor: answer,
      equation: `${a} － ${b} ＝ ?`,
      solvedEquation: `${a} － ${b} ＝ ${answer}`,
      prompt: `用破十法心算 ${a} － ${b}！把 ${a} 拆成 10 和 ${units}，第一步先用 10 減 ${b} 等於幾多？`,
      speak: `用破十法計${a}減${b}！把${a}拆成十同${units}，第一步先用十減${b}等於幾多？`,
      step1Label: `先用 10 去減 ${b}：`,
      step1Answer: correctStep1,
      step1Choices,
      step2Prompt: `啱晒！10 － ${b} ＝ ${tenMinusB}，再加返原本個位嘅 ${units}，${tenMinusB} ＋ ${units} 等於幾多？`,
      step2Speak: `啱晒！十減${b}等於${tenMinusB}，再加返個位${units}，${tenMinusB}加${units}等於幾多？`,
      hint1: `10 減 ${b} 可以諗返數字好朋友：${b} 加幾多等於 10？`,
      explain: `把 ${a} 拆成 10 和 ${units}，10 減 ${b} 係 ${tenMinusB}，${tenMinusB} 加 ${units} 等於 ${answer}！`,
      choices: makeNumericChoices(answer, [answer - 1, answer + 1, answer + 2], random),
    };
  }

  function makeRound(modeId = 'add-2digit', { length = 5, random = Math.random } = {}) {
    const mode = MODES.find((m) => m.id === modeId);
    if (!mode) throw new RangeError(`Unknown fire ladder mode: ${modeId}`);
    if (modeId === 'add-2digit') {
      return shuffle(add2DigitPool(), random).slice(0, length).map(([a, b], i) => buildAddQuestion(a, b, i, random));
    }
    if (modeId === 'sub-2digit') {
      return shuffle(sub2DigitPool(), random).slice(0, length).map(([a, b], i) => buildSubQuestion(a, b, i, random));
    }
    return shuffle(smartSplitPool(), random).slice(0, length).map((spec, i) => buildSplitQuestion(spec, i, random));
  }

  window.KakaMathLadderData = {
    MODES,
    PETS,
    makeRound,
  };
})();
