/** 小二皇牌：工程車乘法與平分大出動題庫（2–5 乘法熱身、2–9 九九乘法表、車隊平分除法啟蒙）。 */
(function () {
  const VEHICLES = [
    { id: 'fire-truck', name: '消防車', counter: '架', img: './assets/math-trucks/fire-truck.webp', emoji: '🚒' },
    { id: 'excavator', name: '挖掘機', counter: '架', img: './assets/math-trucks/excavator.webp', emoji: '🚜' },
    { id: 'dump-truck', name: '泥頭車', counter: '架', img: './assets/math-trucks/dump-truck.webp', emoji: '🚚' },
    { id: 'crane-truck', name: '大吊車', counter: '架', img: './assets/math-trucks/crane-truck.webp', emoji: '🏗️' },
    { id: 'mixer-truck', name: '攪拌車', counter: '架', img: './assets/math-trucks/mixer-truck.webp', emoji: '🚛' },
    { id: 'forklift', name: '叉車', counter: '架', img: './assets/math-trucks/forklift.webp', emoji: '🏗️' },
    { id: 'water-tanker', name: '運水車', counter: '架', img: './assets/math-trucks/water-tanker.webp', emoji: '🚒' },
    { id: 'front-loader', name: '剷泥機', counter: '架', img: './assets/math-trucks/front-loader.webp', emoji: '🚜' },
  ];

  const PETS = [
    { id: 'dog', name: '小狗', counter: '隻', img: './assets/fire-rescue/pet-dog.webp', emoji: '🐶' },
    { id: 'cat', name: '小貓', counter: '隻', img: './assets/fire-rescue/pet-cat.webp', emoji: '🐱' },
    { id: 'chick', name: '小雞', counter: '隻', img: './assets/fire-rescue/pet-chick.webp', emoji: '🐥' },
    { id: 'lamb', name: '小羊', counter: '隻', img: './assets/fire-rescue/pet-lamb.webp', emoji: '🐑' },
    { id: 'piglet', name: '小豬', counter: '隻', img: './assets/fire-rescue/pet-piglet.webp', emoji: '🐷' },
    { id: 'calf', name: '小牛', counter: '隻', img: './assets/fire-rescue/pet-calf.webp', emoji: '🐮' },
    { id: 'parrot', name: '鸚鵡', counter: '隻', img: './assets/fire-rescue/pet-parrot.webp', emoji: '🦜' },
    { id: 'hamster', name: '倉鼠', counter: '隻', img: './assets/fire-rescue/pet-hamster.webp', emoji: '🐹' },
  ];

  const MODES = [
    {
      id: 'warmup',
      title: '乘法熱身（2–5）',
      badge: '小一進階・乘法圖像',
      iconImg: './assets/math-trucks/fire-truck.webp',
      accent: '#ea580c',
      description: '睇住每架車載幾多隻小動物，撳車逐組連加，認識 2 至 5 嘅乘法！',
    },
    {
      id: 'tables',
      title: '乘法表大挑戰（2–9）',
      badge: '小二核心・九九乘法',
      iconImg: './assets/math-trucks/mixer-truck.webp',
      accent: '#7c3aed',
      description: '挑戰 2 至 9 乘法口訣，快速心算全隊出動，儲連對閃電！',
    },
    {
      id: 'sharing',
      title: '車隊平分任務（除法）',
      badge: '小二啟蒙・平均分配',
      iconImg: './assets/math-trucks/forklift.webp',
      accent: '#0284c7',
      description: '把小動物平均分上每架救援車，動手派一派，計出每架坐幾多隻！',
    },
  ];

  const ZH_DIGIT = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

  function numberToZh(n) {
    if (n < 10) return ZH_DIGIT[n] || String(n);
    const tens = Math.floor(n / 10);
    const ones = n % 10;
    if (tens === 1) return ones === 0 ? '十' : `十${ZH_DIGIT[ones]}`;
    return ones === 0 ? `${ZH_DIGIT[tens]}十` : `${ZH_DIGIT[tens]}十${ZH_DIGIT[ones]}`;
  }

  function rhymeFor(a, b) {
    const small = Math.min(a, b);
    const big = Math.max(a, b);
    const prod = a * b;
    const prodZh = prod < 10 ? `得${ZH_DIGIT[prod]}` : numberToZh(prod);
    return `${ZH_DIGIT[small]}${ZH_DIGIT[big]}${prodZh}`;
  }

  function shuffle(items, random = Math.random) {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function pick(items, random = Math.random) {
    return items[Math.floor(random() * items.length)];
  }

  function makeMultiplyChoices(groups, perGroup, random = Math.random) {
    const answer = groups * perGroup;
    const candidates = new Set();
    const plausible = [
      (groups + 1) * perGroup,
      (groups - 1) * perGroup,
      groups * (perGroup + 1),
      groups * (perGroup - 1),
      groups + perGroup,
      answer + 2,
      answer - 2,
      answer + 1,
      answer - 1,
      answer + 10,
    ];
    for (const val of plausible) {
      if (Number.isInteger(val) && val > 0 && val !== answer) candidates.add(val);
    }
    const distractors = shuffle([...candidates], random).slice(0, 3);
    while (distractors.length < 3) {
      const fallback = answer + distractors.length + 3;
      if (!distractors.includes(fallback) && fallback !== answer) distractors.push(fallback);
    }
    return shuffle([answer, ...distractors], random);
  }

  function makeSharingChoices(groups, perGroup, random = Math.random) {
    const answer = perGroup;
    const candidates = new Set();
    const plausible = [
      perGroup - 2,
      perGroup - 1,
      perGroup + 1,
      perGroup + 2,
      perGroup + 3,
      groups,
      groups + 1,
    ];
    for (const val of plausible) {
      if (Number.isInteger(val) && val > 0 && val !== answer) candidates.add(val);
    }
    const distractors = shuffle([...candidates], random).slice(0, 3);
    while (distractors.length < 3) {
      const fallback = answer + distractors.length + 4;
      if (!distractors.includes(fallback) && fallback !== answer) distractors.push(fallback);
    }
    return shuffle([answer, ...distractors], random);
  }

  function warmupPool() {
    const pairs = [];
    for (let g = 2; g <= 5; g += 1) {
      for (let p = 2; p <= 5; p += 1) pairs.push([g, p]);
    }
    return pairs;
  }

  function tablesPool() {
    const pairs = [];
    for (let g = 2; g <= 9; g += 1) {
      for (let p = 3; p <= 9; p += 1) {
        if (g * p >= 12) pairs.push([g, p]);
      }
    }
    return pairs;
  }

  function sharingPool() {
    const pairs = [];
    for (let g = 2; g <= 6; g += 1) {
      for (let p = 2; p <= 6; p += 1) {
        if (g * p >= 6 && g * p <= 30) pairs.push([g, p]);
      }
    }
    return pairs;
  }

  function buildQuestion(modeId, groups, perGroup, index, random = Math.random) {
    const vehicle = VEHICLES[(index + Math.floor(random() * VEHICLES.length)) % VEHICLES.length];
    const pet = PETS[(index + Math.floor(random() * PETS.length)) % PETS.length];
    const total = groups * perGroup;

    if (modeId === 'sharing') {
      const rhyme = rhymeFor(groups, perGroup);
      return {
        id: `share-${groups}-${perGroup}-${index}`,
        modeId,
        kind: 'sharing',
        groups,
        perGroup,
        total,
        answer: perGroup,
        vehicle,
        pet,
        equation: `${total} ÷ ${groups} = ?`,
        solvedEquation: `${total} ÷ ${groups} = ${perGroup}`,
        prompt: `有 ${total} ${pet.counter}${pet.name}要平均分上 ${groups} ${vehicle.counter}${vehicle.name}，每${vehicle.counter}載幾多${pet.counter}？`,
        speak: `有${total}${pet.counter}${pet.name}，要平均分上${groups}${vehicle.counter}${vehicle.name}，每${vehicle.counter}車載幾多${pet.counter}？`,
        hint1: `可以撳「逐輪派上車」，睇吓每${vehicle.counter}${vehicle.name}分到幾多${pet.counter}${pet.name}；或者諗吓 ${groups} 乘幾多等於 ${total}！`,
        explain: `${total} ${pet.counter}${pet.name}平分上 ${groups} ${vehicle.counter}${vehicle.name}，每${vehicle.counter}載 ${perGroup} ${pet.counter}！口訣：${rhyme}！`,
        choices: makeSharingChoices(groups, perGroup, random),
      };
    }

    const rhyme = rhymeFor(groups, perGroup);
    const repeatAdd = Array.from({ length: groups }, () => String(perGroup)).join('＋');
    return {
      id: `${modeId}-${groups}x${perGroup}-${index}`,
      modeId,
      kind: 'multiply',
      groups,
      perGroup,
      total,
      answer: total,
      vehicle,
      pet,
      rhyme,
      repeatAdd,
      equation: `${groups} × ${perGroup} = ?`,
      solvedEquation: `${groups} × ${perGroup} = ${total}`,
      prompt: `有 ${groups} ${vehicle.counter}${vehicle.name}，每${vehicle.counter}載 ${perGroup} ${pet.counter}${pet.name}，一共有幾多${pet.counter}？`,
      speak: `有${groups}${vehicle.counter}${vehicle.name}，每${vehicle.counter}載${perGroup}${pet.counter}${pet.name}，一共有幾多${pet.counter}？`,
      hint1: `唔緊要！可以逐${vehicle.counter}車撳一下，用 ${perGroup} 個一數幫手計（${repeatAdd}）！`,
      explain: `${rhyme}！${groups} ${vehicle.counter}${vehicle.name}，每${vehicle.counter}載 ${perGroup} ${pet.counter}${pet.name}，一共 ${total} ${pet.counter}！`,
      choices: makeMultiplyChoices(groups, perGroup, random),
    };
  }

  function makeRound(modeId = 'warmup', { length = 5, random = Math.random } = {}) {
    const mode = MODES.find((m) => m.id === modeId);
    if (!mode) throw new RangeError(`Unknown multiply mode: ${modeId}`);
    const pool = modeId === 'tables' ? tablesPool() : modeId === 'sharing' ? sharingPool() : warmupPool();
    const chosen = shuffle(pool, random).slice(0, Math.min(length, pool.length));
    return chosen.map(([groups, perGroup], index) => buildQuestion(modeId, groups, perGroup, index, random));
  }

  window.KakaMathMultiplyData = {
    MODES,
    VEHICLES,
    PETS,
    rhymeFor,
    makeRound,
    pick,
  };
})();
