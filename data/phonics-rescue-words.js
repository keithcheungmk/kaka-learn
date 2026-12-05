/**
 * 卡卡 Phonics 救援冒險 & 換頭魔術箱 — 題庫資料
 * 對齊 Alphablocks Red/Orange 順序與媽媽錄製的 49 個純淨音素（assets/phonemes/*.mp3）。
 */
(function () {
  const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);

  const PHONICS_RESCUE_CHAPTERS = [
    {
      id: 'l1',
      coinMode: 'phonics-rescue-l1',
      levelTag: 'LEVEL 1',
      phonemeSet: 's · a · t · p · i · n',
      name: '屋邨起步救援',
      subtitle: 's, a, t, p, i, n・拼 8 個起步字救寵物',
      image: 'assets/fire-rescue/corridor-clean.webp',
      scenes: [
        'assets/fire-rescue/corridor-clean.webp',
        'assets/fire-rescue/corridor-corner.webp',
        'assets/fire-rescue/corridor-turned.webp',
      ],
      finishImage: 'assets/fire-rescue/kaka-heihei-rescue-team.webp',
      petKind: 'pets',
      turnAfter: 4,
      turnDir: '左',
      words: [
        { id: 'sat', word: 'sat', letters: ['s', 'a', 't'], emoji: '🪑', zh: '坐低', distractors: ['p', 'n'] },
        { id: 'pat', word: 'pat', letters: ['p', 'a', 't'], emoji: '✋', zh: '輕輕拍', distractors: ['s', 'i'] },
        { id: 'tap', word: 'tap', letters: ['t', 'a', 'p'], emoji: '🚰', zh: '水龍頭', distractors: ['n', 's'] },
        { id: 'pin', word: 'pin', letters: ['p', 'i', 'n'], emoji: '📌', zh: '大頭針', distractors: ['a', 't'] },
        { id: 'tin', word: 'tin', letters: ['t', 'i', 'n'], emoji: '🥫', zh: '罐頭', distractors: ['s', 'a'] },
        { id: 'pan', word: 'pan', letters: ['p', 'a', 'n'], emoji: '🍳', zh: '煎鍋', distractors: ['i', 't'] },
        { id: 'nap', word: 'nap', letters: ['n', 'a', 'p'], emoji: '😴', zh: '午睡', distractors: ['s', 'i'] },
        { id: 'sit', word: 'sit', letters: ['s', 'i', 't'], emoji: '🧍', zh: '坐好', distractors: ['a', 'p'] },
      ],
    },
    {
      id: 'l2',
      coinMode: 'phonics-rescue-l2',
      levelTag: 'LEVEL 2',
      phonemeSet: 'm · d · g · o · c · k',
      name: '農場動物救援',
      subtitle: 'cat, dog, pig, pot… 拼字救農場動物',
      image: 'assets/fire-rescue/farm-entry.webp',
      scenes: [
        'assets/fire-rescue/farm-entry.webp',
        'assets/fire-rescue/farm-barn.webp',
        'assets/fire-rescue/farm-pasture.webp',
      ],
      finishImage: 'assets/fire-rescue/farm-rescue-team.webp',
      petKind: 'farm',
      turnAfter: 4,
      turnDir: '右',
      words: [
        { id: 'cat', word: 'cat', letters: ['c', 'a', 't'], emoji: '🐱', zh: '貓仔', distractors: ['d', 'o'] },
        { id: 'dog', word: 'dog', letters: ['d', 'o', 'g'], emoji: '🐶', zh: '狗仔', distractors: ['c', 'a'] },
        { id: 'pig', word: 'pig', letters: ['p', 'i', 'g'], emoji: '🐷', zh: '豬仔', distractors: ['m', 'o'] },
        { id: 'mat', word: 'mat', letters: ['m', 'a', 't'], emoji: '🟫', zh: '地墊', distractors: ['g', 'i'] },
        { id: 'map', word: 'map', letters: ['m', 'a', 'p'], emoji: '🗺️', zh: '地圖', distractors: ['d', 'o'] },
        { id: 'cap', word: 'cap', letters: ['c', 'a', 'p'], emoji: '🧢', zh: '鴨舌帽', distractors: ['g', 'i'] },
        { id: 'pot', word: 'pot', letters: ['p', 'o', 't'], emoji: '🍲', zh: '煲', distractors: ['c', 'a'] },
        { id: 'mop', word: 'mop', letters: ['m', 'o', 'p'], emoji: '🧹', zh: '地拖', distractors: ['d', 'a'] },
      ],
    },
    {
      id: 'l3',
      coinMode: 'phonics-rescue-l3',
      levelTag: 'LEVEL 3',
      phonemeSet: 'e · u · r · h · b · f · l',
      name: '校園大冒險',
      subtitle: 'hat, bus, sun, bug… 挑戰 5 個短母音',
      image: 'assets/fire-rescue/chapter-school.webp',
      scenes: [
        'assets/fire-rescue/chapter-school.webp',
        'assets/fire-rescue/school-playground.webp',
        'assets/fire-rescue/school-library.webp',
      ],
      finishImage: 'assets/fire-rescue/kaka-heihei-rescue-team.webp',
      petKind: 'pets',
      turnAfter: 4,
      turnDir: '左',
      words: [
        { id: 'hat', word: 'hat', letters: ['h', 'a', 't'], emoji: '🎩', zh: '帽', distractors: ['b', 'e'] },
        { id: 'bat', word: 'bat', letters: ['b', 'a', 't'], emoji: '🦇', zh: '蝙蝠', distractors: ['f', 'u'] },
        { id: 'bus', word: 'bus', letters: ['b', 'u', 's'], emoji: '🚌', zh: '巴士', distractors: ['e', 'r'] },
        { id: 'sun', word: 'sun', letters: ['s', 'u', 'n'], emoji: '☀️', zh: '太陽', distractors: ['h', 'e'] },
        { id: 'bug', word: 'bug', letters: ['b', 'u', 'g'], emoji: '🐞', zh: '小甲蟲', distractors: ['f', 'e'] },
        { id: 'bed', word: 'bed', letters: ['b', 'e', 'd'], emoji: '🛏️', zh: '床', distractors: ['u', 'l'] },
        { id: 'fan', word: 'fan', letters: ['f', 'a', 'n'], emoji: '🪭', zh: '風扇', distractors: ['r', 'u'] },
        { id: 'log', word: 'log', letters: ['l', 'o', 'g'], emoji: '🪵', zh: '木頭', distractors: ['h', 'e'] },
      ],
    },
  ];

  const PHONICS_MAGIC_FAMILIES = [
    {
      id: 'at',
      label: '-at',
      rime: ['a', 't'],
      items: [
        { onset: 'c', word: 'cat', emoji: '🐱', zh: '貓仔' },
        { onset: 'h', word: 'hat', emoji: '🎩', zh: '帽' },
        { onset: 'b', word: 'bat', emoji: '🦇', zh: '蝙蝠' },
        { onset: 'r', word: 'rat', emoji: '🐀', zh: '老鼠' },
        { onset: 'm', word: 'mat', emoji: '🟫', zh: '地墊' },
      ],
      // 搞笑假字：唔係常用英文、唔撞同組真字開頭
      silly: { onset: 'z', word: 'zat' },
    },
    {
      id: 'an',
      label: '-an',
      rime: ['a', 'n'],
      items: [
        { onset: 'c', word: 'can', emoji: '🥫', zh: '汽水罐' },
        { onset: 'p', word: 'pan', emoji: '🍳', zh: '煎鍋' },
        { onset: 'm', word: 'man', emoji: '👨', zh: '男人' },
        { onset: 'v', word: 'van', emoji: '🚐', zh: '客貨車' },
        { onset: 'f', word: 'fan', emoji: '🪭', zh: '風扇' },
      ],
      silly: { onset: 'z', word: 'zan' },
    },
    {
      id: 'ap',
      label: '-ap',
      rime: ['a', 'p'],
      items: [
        { onset: 'c', word: 'cap', emoji: '🧢', zh: '鴨舌帽' },
        { onset: 'm', word: 'map', emoji: '🗺️', zh: '地圖' },
        { onset: 't', word: 'tap', emoji: '🚰', zh: '水龍頭' },
        { onset: 'n', word: 'nap', emoji: '😴', zh: '午睡' },
      ],
      silly: { onset: 'j', word: 'jap' },
    },
    {
      id: 'in',
      label: '-in',
      rime: ['i', 'n'],
      items: [
        { onset: 'p', word: 'pin', emoji: '📌', zh: '大頭針' },
        { onset: 't', word: 'tin', emoji: '🥫', zh: '罐頭' },
        { onset: 'b', word: 'bin', emoji: '🗑️', zh: '垃圾桶' },
        { onset: 'w', word: 'win', emoji: '🏆', zh: '贏咗' },
      ],
      silly: { onset: 'z', word: 'zin' },
    },
    {
      id: 'ig',
      label: '-ig',
      rime: ['i', 'g'],
      items: [
        { onset: 'p', word: 'pig', emoji: '🐷', zh: '豬仔' },
        { onset: 'd', word: 'dig', emoji: '⛏️', zh: '掘地' },
        { onset: 'b', word: 'big', emoji: '🐘', zh: '好大' },
        { onset: 'w', word: 'wig', emoji: '💇', zh: '假髮' },
      ],
      silly: { onset: 'm', word: 'mig' },
    },
    {
      id: 'ot',
      label: '-ot',
      rime: ['o', 't'],
      items: [
        { onset: 'p', word: 'pot', emoji: '🍲', zh: '煲' },
        { onset: 'h', word: 'hot', emoji: '🥵', zh: '好熱' },
        { onset: 'c', word: 'cot', emoji: '🛏️', zh: 'BB床' },
        { onset: 'd', word: 'dot', emoji: '🔴', zh: '圓點' },
      ],
      silly: { onset: 'z', word: 'zot' },
    },
    {
      id: 'og',
      label: '-og',
      rime: ['o', 'g'],
      items: [
        { onset: 'd', word: 'dog', emoji: '🐶', zh: '狗仔' },
        { onset: 'f', word: 'fog', emoji: '🌫️', zh: '大霧' },
        { onset: 'l', word: 'log', emoji: '🪵', zh: '木頭' },
        { onset: 'j', word: 'jog', emoji: '🏃', zh: '慢跑' },
      ],
      silly: { onset: 'v', word: 'vog' },
    },
    {
      id: 'ug',
      label: '-ug',
      rime: ['u', 'g'],
      items: [
        { onset: 'b', word: 'bug', emoji: '🐞', zh: '小甲蟲' },
        { onset: 'm', word: 'mug', emoji: '☕', zh: '大杯' },
        { onset: 'h', word: 'hug', emoji: '🤗', zh: '抱抱' },
        { onset: 'r', word: 'rug', emoji: '🧶', zh: '地毯' },
      ],
      silly: { onset: 'z', word: 'zug' },
    },
  ];

  window.KAKA_PHONICS_RESCUE = {
    VOWELS,
    CHAPTERS: PHONICS_RESCUE_CHAPTERS,
    MAGIC_FAMILIES: PHONICS_MAGIC_FAMILIES,
  };
})();
