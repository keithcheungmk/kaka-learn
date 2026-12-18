/**
 * 熊貓小普・第 1 站「動物朋友」內容。
 * 動物名沿用核心 24 動物表面形（不改字）；hans 只用作 Tingting 普通話合成輸入。
 * 錄音由 scripts/build-xiaopu-audio.mjs 生成：普通話 Tingting（zh_CN）、廣東話引導 Sinji（zh_HK）。
 */
export const AUDIO_DIR = 'assets/pth/xiaopu/audio';
export const IMG_DIR = 'assets/pth/xiaopu';

export const ANIMALS = Object.freeze([
  {id: 'cat', word: '貓', hans: '猫', pinyin: 'māo', img: 'assets/animals/wild/cat.webp'},
  {id: 'dog', word: '狗', hans: '狗', pinyin: 'gǒu', img: 'assets/animals/wild/dog.webp'},
  {id: 'rabbit', word: '兔子', hans: '兔子', pinyin: 'tù zi', img: 'assets/animals/wild/rabbit.webp'},
  {id: 'pig', word: '豬', hans: '猪', pinyin: 'zhū', img: 'assets/animals/wild/pig.webp'},
  {id: 'cow', word: '牛', hans: '牛', pinyin: 'niú', img: 'assets/animals/wild/cow.webp'},
  {id: 'sheep', word: '羊', hans: '羊', pinyin: 'yáng', img: 'assets/animals/wild/sheep.webp'},
  {id: 'horse', word: '馬', hans: '马', pinyin: 'mǎ', img: 'assets/animals/wild/horse.webp'},
  {id: 'chicken', word: '雞', hans: '鸡', pinyin: 'jī', img: 'assets/animals/wild/chicken.webp'},
  {id: 'duck', word: '鴨', hans: '鸭', pinyin: 'yā', img: 'assets/animals/wild/duck.webp'},
  {id: 'frog', word: '青蛙', hans: '青蛙', pinyin: 'qīng wā', img: 'assets/animals/wild/frog.webp'},
  {id: 'lion', word: '獅子', hans: '狮子', pinyin: 'shī zi', img: 'assets/animals/wild/lion.webp'},
  {id: 'tiger', word: '老虎', hans: '老虎', pinyin: 'lǎo hǔ', img: 'assets/animals/wild/tiger.webp'},
  {id: 'elephant', word: '大象', hans: '大象', pinyin: 'dà xiàng', img: 'assets/animals/wild/elephant.webp'},
  {id: 'monkey', word: '猴子', hans: '猴子', pinyin: 'hóu zi', img: 'assets/animals/wild/monkey.webp'},
  {id: 'bear', word: '熊', hans: '熊', pinyin: 'xióng', img: 'assets/animals/wild/brown-bear.webp'},
  {id: 'fish', word: '魚', hans: '鱼', pinyin: 'yú', img: 'assets/animals/wild/clownfish.webp'},
]);

const NAMES = {kaka: '卡卡', heihei: '禧禧', guest: '小朋友'};

/** 每段錄音：id → {voice: 'mando'|'canto', text}。 */
export function audioLines() {
  const lines = {
    'm-hello': ['mando', '你好！我是小普！'],
    'm-yourturn': ['mando', '到你了！'],
    'm-praise-1': ['mando', '真棒！'],
    'm-praise-2': ['mando', '你说得真好！'],
    'm-praise-3': ['mando', '太好了！'],
    'm-thanks': ['mando', '谢谢你！竹子真好吃！'],
    'm-bye': ['mando', '再见！明天见！'],
    'c-g1': ['canto', '第一關！小普講普通話，你幫佢搵動物出嚟。'],
    'c-g2': ['canto', '第二關，變聲機！聽完小普講，就撳個大咪高峰，學佢講一次。'],
    'c-nomic': ['canto', '跟住小普，大聲講一次啦！'],
    'c-feed': ['canto', '好叻呀！小普肚餓喇，撳竹子餵佢食啦！'],
    'c-done': ['canto', '小普食飽喇！聽日再嚟玩啦！'],
  };
  for (const [id, name] of Object.entries(NAMES)) {
    lines[`c-intro-${id}`] = ['canto', `我係熊貓小普，我淨係識講普通話。${name}，同我一齊玩啦！`];
  }
  for (const a of ANIMALS) {
    lines[`m-word-${a.id}`] = ['mando', a.hans];
    lines[`m-where-${a.id}`] = ['mando', `${a.hans}在哪里？`];
    lines[`m-yes-${a.id}`] = ['mando', `对了！是${a.hans}！`];
    lines[`m-this-${a.id}`] = ['mando', `这是${a.hans}。`];
    lines[`c-canto-${a.id}`] = ['canto', `我哋講，${a.word}。`];
  }
  return Object.fromEntries(Object.entries(lines).map(([id, [voice, text]]) => [id, {voice, text}]));
}

export const clipSrc = id => `${AUDIO_DIR}/${id}.m4a`;
