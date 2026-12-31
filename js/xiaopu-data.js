/**
 * 熊貓小普・全普通話 6 大生活站內容。
 * 動物名沿用核心 24 動物表面形（不改字）；hans 只用作 Tingting 普通話合成輸入。
 * 全程 100% 純普通話錄音（Tingting zh_CN），無廣東話音頻。
 */
export const AUDIO_DIR = 'assets/pth/xiaopu/audio';
export const IMG_DIR = 'assets/pth/xiaopu';

export const STATIONS = Object.freeze([
  {
    id: 'animals', title: '動物朋友', icon: '🐾', color: '#dff3d2', accent: '#3d7a32',
    g1Rounds: 5, g2Rounds: 3, g3Rounds: 4,
    g3Type: 'show', // 這是___
    items: [
      {id: 'cat', word: '貓', hans: '猫', img: 'assets/animals/wild/cat.webp'},
      {id: 'dog', word: '狗', hans: '狗', img: 'assets/animals/wild/dog.webp'},
      {id: 'rabbit', word: '兔子', hans: '兔子', img: 'assets/animals/wild/rabbit.webp'},
      {id: 'pig', word: '豬', hans: '猪', img: 'assets/animals/wild/pig.webp'},
      {id: 'cow', word: '牛', hans: '牛', img: 'assets/animals/wild/cow.webp'},
      {id: 'sheep', word: '羊', hans: '羊', img: 'assets/animals/wild/sheep.webp'},
      {id: 'horse', word: '馬', hans: '马', img: 'assets/animals/wild/horse.webp'},
      {id: 'chicken', word: '雞', hans: '鸡', img: 'assets/animals/wild/chicken.webp'},
      {id: 'duck', word: '鴨', hans: '鸭', img: 'assets/animals/wild/duck.webp'},
      {id: 'frog', word: '青蛙', hans: '青蛙', img: 'assets/animals/wild/frog.webp'},
      {id: 'lion', word: '獅子', hans: '狮子', img: 'assets/animals/wild/lion.webp'},
      {id: 'tiger', word: '老虎', hans: '老虎', img: 'assets/animals/wild/tiger.webp'},
      {id: 'elephant', word: '大象', hans: '大象', img: 'assets/animals/wild/elephant.webp'},
      {id: 'monkey', word: '猴子', hans: '猴子', img: 'assets/animals/wild/monkey.webp'},
      {id: 'bear', word: '熊', hans: '熊', img: 'assets/animals/wild/brown-bear.webp'},
      {id: 'fish', word: '魚', hans: '鱼', img: 'assets/animals/wild/clownfish.webp'},
    ],
  },
  {
    id: 'food', title: '好好吃', icon: '🍎', color: '#ffe8d6', accent: '#c4511a',
    g1Rounds: 4, g2Rounds: 3, g3Rounds: 4,
    g3Type: 'shop', // 我要___
    items: [
      {id: 'apple', word: '蘋果', hans: '苹果', emoji: '🍎', bg: '#fff0ee'},
      {id: 'banana', word: '香蕉', hans: '香蕉', emoji: '🍌', bg: '#fff9db'},
      {id: 'baozi', word: '包子', hans: '包子', emoji: '🥟', bg: '#fff5e6'},
      {id: 'noodle', word: '麪條', hans: '面条', emoji: '🍜', bg: '#fff1dc'},
      {id: 'milk', word: '牛奶', hans: '牛奶', emoji: '🥛', bg: '#eef7ff'},
      {id: 'egg', word: '雞蛋', hans: '鸡蛋', emoji: '🥚', bg: '#fff8e8'},
      {id: 'melon', word: '西瓜', hans: '西瓜', emoji: '🍉', bg: '#e9f9ee'},
      {id: 'bread', word: '麵包', hans: '面包', emoji: '🍞', bg: '#fff2de'},
    ],
  },
  {
    id: 'body', title: '我的身體', icon: '👃', color: '#fce7f3', accent: '#b8326a',
    g1Rounds: 4, g2Rounds: 3, g3Rounds: 4,
    g3Type: 'touch', // 摸摸你的___
    items: [
      {id: 'eye', word: '眼睛', hans: '眼睛', emoji: '👀', bg: '#eef4ff'},
      {id: 'nose', word: '鼻子', hans: '鼻子', emoji: '👃', bg: '#fff2e8'},
      {id: 'mouth', word: '嘴巴', hans: '嘴巴', emoji: '👄', bg: '#ffeef2'},
      {id: 'ear', word: '耳朵', hans: '耳朵', emoji: '👂', bg: '#fff4e6'},
      {id: 'hand', word: '手', hans: '手', emoji: '✋', bg: '#fff8db'},
      {id: 'foot', word: '腳', hans: '脚', emoji: '🦶', bg: '#f4eefc'},
      {id: 'head', word: '頭', hans: '头', emoji: '🧒', bg: '#eaf7ef'},
      {id: 'belly', word: '肚子', hans: '肚子', emoji: '🐻', bg: '#fff3df'},
    ],
  },
  {
    id: 'colors', title: '顏色王國', icon: '🎨', color: '#e6f0ff', accent: '#2b59b5',
    g1Rounds: 4, g2Rounds: 3, g3Rounds: 4,
    g3Type: 'color', // 這是___的
    items: [
      {id: 'red', word: '紅色', hans: '红色', swatch: '#e53935'},
      {id: 'yellow', word: '黃色', hans: '黄色', swatch: '#fbc02d'},
      {id: 'blue', word: '藍色', hans: '蓝色', swatch: '#1e88e5'},
      {id: 'green', word: '綠色', hans: '绿色', swatch: '#43a047'},
      {id: 'white', word: '白色', hans: '白色', swatch: '#ffffff', stroke: '#cbd5e1'},
      {id: 'black', word: '黑色', hans: '黑色', swatch: '#222222'},
      {id: 'orange', word: '橙色', hans: '橙色', swatch: '#fb8c00'},
      {id: 'pink', word: '粉紅色', hans: '粉红色', swatch: '#f06292'},
    ],
  },
  {
    id: 'numbers', title: '數一數', icon: '🔢', color: '#fef3c7', accent: '#b45309',
    g1Rounds: 4, g2Rounds: 3, g3Rounds: 4,
    g3Type: 'count', // 我有___個
    items: [
      {id: 'n1', word: '一', hans: '一', num: 1},
      {id: 'n2', word: '二', hans: '二', num: 2},
      {id: 'n3', word: '三', hans: '三', num: 3},
      {id: 'n4', word: '四', hans: '四', num: 4},
      {id: 'n5', word: '五', hans: '五', num: 5},
      {id: 'n6', word: '六', hans: '六', num: 6},
      {id: 'n7', word: '七', hans: '七', num: 7},
      {id: 'n8', word: '八', hans: '八', num: 8},
      {id: 'n9', word: '九', hans: '九', num: 9},
      {id: 'n10', word: '十', hans: '十', num: 10},
    ],
  },
  {
    id: 'family', title: '我愛家人', icon: '👨‍👩‍👦', color: '#ede9fe', accent: '#6d28d9',
    g1Rounds: 4, g2Rounds: 3, g3Rounds: 4,
    g3Type: 'greet', // ___你好！
    items: [
      {id: 'baba', word: '爸爸', hans: '爸爸', emoji: '👨', bg: '#eaf2ff'},
      {id: 'mama', word: '媽媽', hans: '妈妈', emoji: '👩', bg: '#ffeef4'},
      {id: 'gege', word: '哥哥', hans: '哥哥', emoji: '👦', bg: '#e8f8ee'},
      {id: 'didi', word: '弟弟', hans: '弟弟', emoji: '👶', bg: '#fff6db'},
      {id: 'yeye', word: '爺爺', hans: '爷爷', emoji: '👴', bg: '#f3f0ff'},
      {id: 'nainai', word: '奶奶', hans: '奶奶', emoji: '👵', bg: '#fff0e6'},
      {id: 'nihao', word: '你好', hans: '你好', emoji: '👋', bg: '#e9f7ff'},
      {id: 'zaijian', word: '再見', hans: '再见', emoji: '🤗', bg: '#fef2e4'},
    ],
  },
  {
    id: 'hkdaily', title: '生活小詞', icon: '🍦', color: '#dff7f6', accent: '#0f766e',
    g1Rounds: 4, g2Rounds: 3, g3Rounds: 4,
    g3Type: 'daily', // 生活常用普通話詞（對應港普易錯詞）
    items: [
      {id: 'icecream', word: '冰淇淋', hans: '冰淇淋', emoji: '🍦', bg: '#fff0f5', q: '我要吃冰淇淋！'},
      {id: 'school', word: '上學', hans: '上学', emoji: '🎒', bg: '#eef6ff', q: '我去上学！'},
      {id: 'water', word: '喝水', hans: '喝水', emoji: '🥤', bg: '#e8f9ff', q: '我要喝水！'},
      {id: 'bath', word: '洗澡', hans: '洗澡', emoji: '🛁', bg: '#f0f7ff', q: '我去洗澡！'},
      {id: 'shoes', word: '穿鞋', hans: '穿鞋', emoji: '👟', bg: '#fff5e6', q: '我自己穿鞋！'},
      {id: 'waigong', word: '外公', hans: '外公', emoji: '👴', bg: '#f3f0ff', q: '外公在哪里？'},
      {id: 'waipo', word: '外婆', hans: '外婆', emoji: '👵', bg: '#fff0e8', q: '外婆在哪里？'},
      {id: 'play', word: '玩耍', hans: '玩耍', emoji: '🛝', bg: '#eaf9ee', q: '一起玩耍吧！'},
    ],
  },
]);

export const TONE_TRACKS = Object.freeze([
  {tone: 1, name: '平平路', mark: 'ˉ', color: '#2563eb', bg: '#dbeafe', demo: 'mā', demoWord: '媽', path: 'M 20 55 L 280 55'},
  {tone: 2, name: '上山坡', mark: 'ˊ', color: '#16a34a', bg: '#dcfce7', demo: 'yú', demoWord: '魚', path: 'M 20 115 Q 150 95 280 30'},
  {tone: 3, name: '小山谷', mark: 'ˇ', color: '#d97706', bg: '#fef3c7', demo: 'mǎ', demoWord: '馬', path: 'M 20 75 Q 125 140 280 45'},
  {tone: 4, name: '大滑梯', mark: 'ˋ', color: '#dc2626', bg: '#fee2e2', demo: 'bà', demoWord: '爸', path: 'M 20 30 Q 150 55 280 120'},
]);

export const TONE_WORDS = Object.freeze([
  {id: 't1-ma', tone: 1, word: '媽', hans: '妈', pinyin: 'mā', emoji: '👩'},
  {id: 't1-hua', tone: 1, word: '花', hans: '花', pinyin: 'huā', emoji: '🌸'},
  {id: 't1-mao', tone: 1, word: '貓', hans: '猫', pinyin: 'māo', emoji: '🐱'},
  {id: 't2-yu', tone: 2, word: '魚', hans: '鱼', pinyin: 'yú', emoji: '🐟'},
  {id: 't2-niu', tone: 2, word: '牛', hans: '牛', pinyin: 'niú', emoji: '🐮'},
  {id: 't2-cha', tone: 2, word: '茶', hans: '茶', pinyin: 'chá', emoji: '🍵'},
  {id: 't3-ma', tone: 3, word: '馬', hans: '马', pinyin: 'mǎ', emoji: '🐴'},
  {id: 't3-gou', tone: 3, word: '狗', hans: '狗', pinyin: 'gǒu', emoji: '🐶'},
  {id: 't3-wu', tone: 3, word: '五', hans: '五', pinyin: 'wǔ', emoji: '5️⃣'},
  {id: 't4-ba', tone: 4, word: '爸', hans: '爸', pinyin: 'bà', emoji: '👨'},
  {id: 't4-tu', tone: 4, word: '兔', hans: '兔', pinyin: 'tù', emoji: '🐰'},
  {id: 't4-da', tone: 4, word: '大', hans: '大', pinyin: 'dà', emoji: '🐘'},
]);

export const ALL_ITEMS = Object.freeze(STATIONS.flatMap(s => s.items.map(it => ({...it, stationId: s.id}))));
export const stationById = id => STATIONS.find(s => s.id === id) || STATIONS[0];
export const itemById = id => ALL_ITEMS.find(it => it.id === id);

const NAMES = {kaka: '卡卡', heihei: '禧禧', guest: '小朋友'};

/** 全部純普通話錄音清單：id → 簡體普通話語音輸入。 */
export function audioLines() {
  const lines = {
    'hello-kaka': '你好！我是熊猫小普！卡卡，和我一起玩吧！',
    'hello-heihei': '你好！我是熊猫小普！禧禧，和我一起玩吧！',
    'hello-guest': '你好！我是熊猫小普！小朋友，和我一起玩吧！',
    'g1-intro': '第一关！听小普说，找一找！',
    'g2-intro': '第二关！听小普说，按下麦克风，跟着我大声说！',
    'g3-shop-listen': '第三关，小普商店！听一听，小普要买什么？',
    'g3-shop-speak': '现在换你买东西啦！按下麦克风，说，我要！',
    'g3-show-listen': '第三关！听小普说句子，点一点！',
    'g3-show-speak': '现在换你说句子啦！按下麦克风，跟着说！',
    'g3-touch-listen': '第三关！听小普的口令，点一点！',
    'g3-touch-speak': '现在换你发口令啦！按下麦克风，跟着说！',
    'g3-want-ask': '你要什么？',
    'g3-what-ask': '这是什么？',
    'g3-give': '给你！你说得真好！',
    'g3-thanks': '谢谢你！真棒！',
    'listen-me': '听小普说。',
    'yourturn': '到你了！',
    'nomic': '跟着小普，大声说一次！',
    'yes': '对了！',
    'this-is': '这是',
    'i-want': '我要',
    'touch-your': '摸摸你的',
    'praise-1': '真棒！',
    'praise-2': '你说得真好！',
    'praise-3': '太好了！',
    'feed-ask': '你真棒！小普肚子饿了，点竹子喂我吃吧！',
    'feed-thanks': '谢谢你！竹子真好吃！',
    'done-bye': '小普吃饱了！贴纸也收好啦，明天见！',
    'sticker-intro': '这是你的贴纸簿！点贴纸听普通话吧！',
    'mon-intro': '声母怪兽肚子饿了！只吃同一个声母的食物哦！',
    'mon-yum': '啊呜！真好吃！',
    'mon-yuck': '呸！不对哦，再试试！',
    'mon-win': '怪兽吃饱啦！你真厉害！',
    'coin-win': '太棒了！你得到了今天的普通话金币！',
    'hat-unlock': '哇！小普解锁了新装扮！快去衣柜看看吧！',
    'wardrobe-intro': '欢迎来到小普的衣柜！点一点，帮我换装吧！',
    'tone-intro': '声调过山车出发啦！听听声音，选对小车的轨道吧！',
    'tone-try': '试坐小车！点一条轨道，听听小车怎么开！',
    'tone-1': '一声，平平路！',
    'tone-2': '二声，上山坡！',
    'tone-3': '三声，小山谷！',
    'tone-4': '四声，大滑梯！',
    'tone-wrong': '不对哦，再听一次！',
    'tone-win': '过山车到站啦！你太厉害了！',
  };
  for (const s of STATIONS) {
    for (const it of s.items) {
      lines[`w-${it.id}`] = it.hans;
      if (it.q) lines[`q-${it.id}`] = it.q;
      else if (s.id === 'food') lines[`q-${it.id}`] = `我要${it.hans}！`;
      else if (s.id === 'body') lines[`q-${it.id}`] = `摸摸你的${it.hans}！`;
      else if (s.id === 'numbers') lines[`q-${it.id}`] = `数字${it.hans}在哪里？`;
      else if (s.id === 'family' && (it.id === 'nihao' || it.id === 'zaijian')) lines[`q-${it.id}`] = `哪一个是${it.hans}？`;
      else lines[`q-${it.id}`] = `${it.hans}在哪里？`;
    }
  }
  for (const tw of TONE_WORDS) {
    lines[`tw-${tw.id}`] = `${tw.hans}，${tw.hans}。`;
  }
  return lines;
}

export const clipSrc = id => `${AUDIO_DIR}/${id}.m4a`;
export const helloClipFor = profileId => `hello-${profileId in NAMES ? profileId : 'guest'}`;
