/**
 * 小一面試班練習室題庫（方案 A：集中練習＋家長陪考）
 *
 * 內容對照 Keith 提供嘅三份面試班工作紙掃描檔（2026-12-05）：
 *   A. 《面試班》4 頁 —— 相反詞連線 12 對、9 色、24 動物／昆蟲、認識國旗／區旗 6 面、圈出國家名稱 14 地名
 *   B. 《中英詞彙(一)》10 頁 —— 18 組中英詞對
 *   C. 《小一面試英文練習（一）》10 頁 —— 16 主題睇字認圖
 *
 * 全部圖像用自製向量 SVG、系統 Emoji 或 CSS 色卡；**唔複製任何工作紙掃描圖**。
 * 國旗／區旗為自製示意 SVG（香港區旗嘅洋紫荊為簡化畫法）。
 */
(function (global) {
  'use strict';

  /* ───────────────────────── SVG 小工具 ───────────────────────── */

  function starPoints(cx, cy, R, rotDeg) {
    const pts = [];
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 === 0 ? R : R * 0.382;
      const a = ((rotDeg - 90 + i * 36) * Math.PI) / 180;
      pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
    }
    return pts.join(' ');
  }

  function svgWrap(inner, extraClass) {
    return `<svg class="ip-svg${extraClass ? ` ${extraClass}` : ''}" viewBox="0 0 90 60" role="img" aria-hidden="true" focusable="false">${inner}</svg>`;
  }

  /* ───────────────────────── 國旗／區旗（自製示意） ───────────────────────── */

  function chinaFlag() {
    const big = { x: 15, y: 15 };
    const small = [
      [30, 6],
      [36, 12],
      [36, 21],
      [30, 27],
    ];
    let s = '<rect width="90" height="60" fill="#DE2910"/>';
    s += `<polygon fill="#FFDE00" points="${starPoints(big.x, big.y, 9, 0)}"/>`;
    small.forEach(([x, y]) => {
      const theta = (Math.atan2(big.y - y, big.x - x) * 180) / Math.PI;
      s += `<polygon fill="#FFDE00" points="${starPoints(x, y, 3, theta + 90)}"/>`;
    });
    return svgWrap(s, 'ip-flag');
  }

  function hkFlag() {
    let s = '<rect width="90" height="60" fill="#DE2910"/>';
    s += '<g transform="translate(45,30)">';
    for (let i = 0; i < 5; i += 1) {
      s += `<g transform="rotate(${i * 72})">`;
      s += '<path d="M0,0 C-7,-5 -6,-14 0,-17 C6,-14 7,-5 0,0 Z" fill="#FFFFFF"/>';
      s += `<polygon fill="#DE2910" points="${starPoints(0, -9, 2.1, 0)}"/>`;
      s += '</g>';
    }
    s += '</g>';
    return svgWrap(s, 'ip-flag');
  }

  function ukFlag() {
    let s = '<rect width="90" height="60" fill="#012169"/>';
    s += '<line x1="0" y1="0" x2="90" y2="60" stroke="#FFFFFF" stroke-width="12"/>';
    s += '<line x1="0" y1="60" x2="90" y2="0" stroke="#FFFFFF" stroke-width="12"/>';
    s += '<line x1="0" y1="0" x2="90" y2="60" stroke="#C8102E" stroke-width="5"/>';
    s += '<line x1="0" y1="60" x2="90" y2="0" stroke="#C8102E" stroke-width="5"/>';
    s += '<rect x="38" y="0" width="14" height="60" fill="#FFFFFF"/>';
    s += '<rect x="0" y="23" width="90" height="14" fill="#FFFFFF"/>';
    s += '<rect x="41" y="0" width="8" height="60" fill="#C8102E"/>';
    s += '<rect x="0" y="26" width="90" height="8" fill="#C8102E"/>';
    return svgWrap(s, 'ip-flag');
  }

  function koreaTrigram(cx, cy, rot, pattern) {
    const L = 15;
    const T = 3;
    const G = 2;
    const mid = 3;
    let bars = '';
    pattern.forEach((solid, i) => {
      const y = (i - 1) * (T + G) - T / 2;
      if (solid) {
        bars += `<rect x="${-L / 2}" y="${y}" width="${L}" height="${T}" fill="#000000"/>`;
      } else {
        const half = (L - mid) / 2;
        bars += `<rect x="${-L / 2}" y="${y}" width="${half}" height="${T}" fill="#000000"/>`;
        bars += `<rect x="${mid / 2}" y="${y}" width="${half}" height="${T}" fill="#000000"/>`;
      }
    });
    return `<g transform="translate(${cx},${cy}) rotate(${rot})">${bars}</g>`;
  }

  function koreaFlag() {
    let s = '<rect width="90" height="60" fill="#FFFFFF"/>';
    s += '<circle cx="45" cy="30" r="12" fill="#0047A0"/>';
    s += '<path d="M33,30 A12,12 0 0 1 57,30 A6,6 0 0 1 45,30 A6,6 0 0 0 33,30 Z" fill="#CD2E3A"/>';
    s += koreaTrigram(22.5, 15, -56.31, [1, 1, 1]);
    s += koreaTrigram(67.5, 15, 56.31, [1, 0, 1]);
    s += koreaTrigram(22.5, 45, 56.31, [0, 1, 0]);
    s += koreaTrigram(67.5, 45, -56.31, [0, 0, 0]);
    return svgWrap(s, 'ip-flag');
  }

  function japanFlag() {
    return svgWrap('<rect width="90" height="60" fill="#FFFFFF"/><circle cx="45" cy="30" r="18" fill="#BC002D"/>', 'ip-flag');
  }

  function usaFlag() {
    const stripeH = 60 / 13;
    let s = '';
    for (let i = 0; i < 13; i += 1) {
      s += `<rect x="0" y="${(i * stripeH).toFixed(3)}" width="90" height="${(stripeH + 0.06).toFixed(3)}" fill="${i % 2 === 0 ? '#B22234' : '#FFFFFF'}"/>`;
    }
    const cw = 36;
    const ch = stripeH * 7;
    s += `<rect x="0" y="0" width="${cw}" height="${ch.toFixed(3)}" fill="#3C3B6E"/>`;
    for (let row = 0; row < 9; row += 1) {
      const y = (ch * (row + 1)) / 10;
      const cols = row % 2 === 0 ? 6 : 5;
      for (let j = 0; j < cols; j += 1) {
        const x = row % 2 === 0 ? (cw * (2 * j + 1)) / 12 : (cw * (2 * j + 2)) / 12;
        s += `<polygon fill="#FFFFFF" points="${starPoints(x, y, 1.5, 0)}"/>`;
      }
    }
    return svgWrap(s, 'ip-flag');
  }

  const FLAG_SVG = {
    china: chinaFlag,
    hongkong: hkFlag,
    uk: ukFlag,
    korea: koreaFlag,
    japan: japanFlag,
    usa: usaFlag,
  };

  /* ───────────────────────── 其他自製示意圖 ───────────────────────── */

  let gradientSeq = 0;

  function skyCard(skyTop, skyBottom, extra) {
    gradientSeq += 1;
    const gid = `ipsky${gradientSeq}`;
    return svgWrap(
      `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skyTop}"/><stop offset="1" stop-color="${skyBottom}"/></linearGradient></defs>` +
        `<rect width="90" height="60" fill="url(#${gid})"/>` +
        extra
    );
  }

  const ART = {
    dawn: () => skyCard('#ffd6a5', '#fff1d0', '<circle cx="20" cy="44" r="10" fill="#ff9f1c"/><rect x="0" y="46" width="90" height="14" fill="#5b8c5a"/>'),
    noon: () => skyCard('#8fd3ff', '#d9f1ff', '<circle cx="45" cy="13" r="10" fill="#ffcf33"/><g stroke="#ffcf33" stroke-width="2"><line x1="45" y1="0" x2="45" y2="2"/><line x1="24" y1="13" x2="22" y2="13"/><line x1="68" y1="13" x2="66" y2="13"/></g><rect x="0" y="46" width="90" height="14" fill="#5b8c5a"/>'),
    afternoon: () => skyCard('#6ec1ff', '#cdeaff', '<circle cx="68" cy="24" r="10" fill="#ffcf33"/><rect x="0" y="46" width="90" height="14" fill="#5b8c5a"/>'),
    evening: () => skyCard('#ff9e6b', '#ffd9a0', '<circle cx="70" cy="44" r="10" fill="#ff7043"/><rect x="0" y="46" width="90" height="14" fill="#4a6b4a"/>'),
    night: () => skyCard('#1b2a5c', '#32477f', '<circle cx="62" cy="18" r="9" fill="#fdf6d8"/><circle cx="58" cy="15" r="8" fill="#22335f"/><circle cx="22" cy="14" r="1.6" fill="#fff"/><circle cx="36" cy="24" r="1.3" fill="#fff"/><rect x="0" y="46" width="90" height="14" fill="#1c2b4a"/>'),
    midnight: () => skyCard('#070b24', '#141d47', '<circle cx="45" cy="14" r="9" fill="#fdf6d8"/><circle cx="41" cy="11" r="8" fill="#0c1233"/><circle cx="18" cy="12" r="1.6" fill="#fff"/><circle cx="26" cy="26" r="1.3" fill="#fff"/><circle cx="70" cy="22" r="1.5" fill="#fff"/><circle cx="76" cy="34" r="1.2" fill="#fff"/><rect x="0" y="46" width="90" height="14" fill="#0b1030"/>'),

    starfish: () => svgWrap('<rect width="90" height="60" fill="#d8f3fb"/><path d="M45,8 L52,24 L70,24 L56,35 L61,52 L45,42 L29,52 L34,35 L20,24 L38,24 Z" fill="#f4a340" stroke="#d9822b" stroke-width="2" stroke-linejoin="round"/><circle cx="45" cy="30" r="2" fill="#d9822b"/>'),
    seahorse: () => svgWrap('<rect width="90" height="60" fill="#d8f3fb"/><path d="M46,10 C38,10 34,16 36,22 C38,28 42,30 40,36 C38,42 42,48 48,50 C52,48 50,44 47,42 C44,40 46,36 50,32 C54,28 54,20 50,14 C48,11 47,10 46,10 Z" fill="#f08a5d" stroke="#c9643a" stroke-width="2"/><path d="M50,13 L58,10 L53,17 Z" fill="#f08a5d"/><circle cx="44" cy="16" r="1.6" fill="#3b2a20"/>'),
    jellyfish: () => svgWrap('<rect width="90" height="60" fill="#d8f3fb"/><path d="M26,28 A19,17 0 0 1 64,28 Z" fill="#f7a8d8" stroke="#d972b0" stroke-width="2"/><g stroke="#d972b0" stroke-width="2.4" fill="none" stroke-linecap="round"><path d="M32,29 C30,38 34,44 31,52"/><path d="M40,29 C39,38 43,45 40,53"/><path d="M48,29 C49,38 45,45 48,53"/><path d="M56,29 C58,38 54,44 57,52"/></g><circle cx="39" cy="22" r="1.8" fill="#7a2f5c"/><circle cx="51" cy="22" r="1.8" fill="#7a2f5c"/>'),
    goose: () => svgWrap('<rect width="90" height="60" fill="#eaf7ff"/><path d="M26,38 C26,30 34,28 42,30 C50,32 58,32 62,30 C64,34 60,44 48,46 C36,48 26,46 26,38 Z" fill="#ffffff" stroke="#9aa5b1" stroke-width="2"/><path d="M58,31 C60,22 60,16 56,12 C60,10 66,12 66,18 C66,24 64,28 62,31 Z" fill="#ffffff" stroke="#9aa5b1" stroke-width="2"/><path d="M56,12 L48,14 L56,16 Z" fill="#f39c12"/><circle cx="59" cy="14" r="1.4" fill="#2c3e50"/><path d="M32,46 L30,54 M44,46 L44,54" stroke="#f39c12" stroke-width="2.4" stroke-linecap="round"/>'),
    skirt: () => svgWrap('<rect width="90" height="60" fill="#fff7fb"/><path d="M34,14 L56,14 L70,50 L20,50 Z" fill="#ff8fb1" stroke="#d9628a" stroke-width="2" stroke-linejoin="round"/><rect x="33" y="10" width="24" height="6" fill="#d9628a"/><path d="M32,30 L58,30 M28,40 L62,40" stroke="#d9628a" stroke-width="1.6"/>'),
    doll: () => svgWrap('<rect width="90" height="60" fill="#fff7fb"/><circle cx="45" cy="16" r="10" fill="#ffd9b8" stroke="#c98d5f" stroke-width="2"/><path d="M33,14 C33,6 57,6 57,14 C52,10 38,10 33,14 Z" fill="#8d5524"/><circle cx="41" cy="17" r="1.6" fill="#3b2a20"/><circle cx="49" cy="17" r="1.6" fill="#3b2a20"/><path d="M42,21 Q45,23 48,21" stroke="#c98d5f" stroke-width="1.6" fill="none"/><path d="M36,28 L54,28 L60,52 L30,52 Z" fill="#ff8fb1" stroke="#d9628a" stroke-width="2" stroke-linejoin="round"/><circle cx="45" cy="36" r="2.2" fill="#fff"/>'),
    nurse: () => svgWrap('<rect width="90" height="60" fill="#f2fbff"/><circle cx="45" cy="20" r="11" fill="#ffd9b8" stroke="#c98d5f" stroke-width="2"/><path d="M32,14 L58,14 L56,6 L34,6 Z" fill="#ffffff" stroke="#7f8c8d" stroke-width="2"/><path d="M45,7 L45,12 M42.5,9.5 L47.5,9.5" stroke="#e74c3c" stroke-width="2"/><circle cx="41" cy="21" r="1.6" fill="#3b2a20"/><circle cx="49" cy="21" r="1.6" fill="#3b2a20"/><path d="M34,34 L56,34 L60,56 L30,56 Z" fill="#ffffff" stroke="#7f8c8d" stroke-width="2"/><path d="M45,40 L45,50 M40,45 L50,45" stroke="#e74c3c" stroke-width="2.6"/>'),
    sit: () => svgWrap('<rect width="90" height="60" fill="#fffaf0"/><rect x="26" y="34" width="16" height="4" fill="#b07d4f"/><rect x="26" y="34" width="4" height="18" fill="#b07d4f"/><rect x="38" y="34" width="4" height="18" fill="#b07d4f"/><circle cx="34" cy="16" r="7" fill="#ffd9b8" stroke="#c98d5f" stroke-width="2"/><path d="M34,23 L34,34 L48,34 L48,50" stroke="#3d6fb5" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M34,27 L44,30" stroke="#3d6fb5" stroke-width="4" stroke-linecap="round"/>'),
    stand: () => svgWrap('<rect width="90" height="60" fill="#fffaf0"/><circle cx="45" cy="12" r="7" fill="#ffd9b8" stroke="#c98d5f" stroke-width="2"/><path d="M45,19 L45,36" stroke="#3d6fb5" stroke-width="5" stroke-linecap="round"/><path d="M45,36 L39,54 M45,36 L51,54" stroke="#3d6fb5" stroke-width="5" stroke-linecap="round"/><path d="M45,24 L34,34 M45,24 L56,34" stroke="#3d6fb5" stroke-width="4" stroke-linecap="round"/>'),
    eat: () => svgWrap('<rect width="90" height="60" fill="#fffaf0"/><circle cx="36" cy="16" r="8" fill="#ffd9b8" stroke="#c98d5f" stroke-width="2"/><circle cx="33" cy="15" r="1.4" fill="#3b2a20"/><circle cx="39" cy="15" r="1.4" fill="#3b2a20"/><ellipse cx="36" cy="20" rx="3" ry="2" fill="#c0392b"/><path d="M36,24 L36,46" stroke="#3d6fb5" stroke-width="6" stroke-linecap="round"/><path d="M36,30 L48,27" stroke="#3d6fb5" stroke-width="4" stroke-linecap="round"/><path d="M50,24 A9,7 0 0 0 68,24 Z" fill="#ffffff" stroke="#95a5a6" stroke-width="2"/><path d="M52,24 A7,4 0 0 0 66,24 Z" fill="#e67e22"/><path d="M58,20 L62,14" stroke="#7f8c8d" stroke-width="2" stroke-linecap="round"/>'),
    elderBrother: () => siblingCard('#3d6fb5', '#2c3e50', 1, 'boy'),
    youngerBrother: () => siblingCard('#6fa8dc', '#34495e', 0.72, 'boy'),
    elderSister: () => siblingCard('#e07aa8', '#6d3b2a', 1, 'girl'),
    youngerSister: () => siblingCard('#f4a6c8', '#6d3b2a', 0.72, 'girl'),
  };

  function siblingCard(shirt, hair, scale, kind) {
    const body = kind === 'girl'
      ? '<path d="M36,30 L54,30 L62,58 L28,58 Z" fill="' + shirt + '" stroke="#b85c88" stroke-width="2" stroke-linejoin="round"/><path d="M33,14 C33,4 57,4 57,14 C57,22 54,24 54,24 L36,24 C36,24 33,22 33,14 Z" fill="' + hair + '"/>'
      : '<path d="M35,30 L55,30 L57,58 L33,58 Z" fill="' + shirt + '" stroke="#2a4f86" stroke-width="2" stroke-linejoin="round"/><path d="M33,15 C33,5 57,5 57,15 Z" fill="' + hair + '"/>';
    return svgWrap(
      '<rect width="90" height="60" fill="#fffaf0"/>' +
        `<g transform="translate(45,58) scale(${scale}) translate(-45,-58)">` +
        body +
        '<circle cx="45" cy="18" r="10" fill="#ffd9b8" stroke="#c98d5f" stroke-width="2"/>' +
        '<circle cx="41" cy="18" r="1.6" fill="#3b2a20"/><circle cx="49" cy="18" r="1.6" fill="#3b2a20"/>' +
        '<path d="M42,23 Q45,25 48,23" stroke="#c98d5f" stroke-width="1.6" fill="none"/>' +
        '</g>' +
        '<rect x="6" y="10" width="4" height="48" fill="#bdc3c7"/>' +
        `<rect x="10" y="${(58 - 48 * scale).toFixed(1)}" width="6" height="${(48 * scale).toFixed(1)}" fill="#f39c12"/>`
    );
  }

  /* ───────────────────────── 模組一：常識 ───────────────────────── */

  /** 國旗／區旗配對（6 個）。star = 老師圈起嘅重點。 */
  const FLAGS = [
    {
      id: 'china',
      name: '中國',
      kind: 'country',
      star: false,
      mnemonic: '紅底加五粒黃星：一粒大星，四粒細星圍住佢。',
      tip: '先數星：一大四細，全部黃色，底色全紅。',
    },
    {
      id: 'hongkong',
      name: '香港區旗',
      kind: 'region',
      star: false,
      mnemonic: '紅底加一朵白色洋紫荊，五塊花瓣，每瓣有粒小紅星。',
      tip: '同中國國旗一樣紅底，但中間係白色花，唔係黃星。呢面係區旗，唔係國旗。',
    },
    {
      id: 'uk',
      name: '英國',
      kind: 'country',
      star: true,
      mnemonic: '米字旗：藍底，一個白色交叉加一個紅色十字。',
      tip: '記「米」字：斜線加十字，四邊有藍色。',
    },
    {
      id: 'korea',
      name: '韓國',
      kind: 'country',
      star: true,
      mnemonic: '白底，中間紅藍太極圈，四角各有三條黑線。',
      tip: '記「太極加四組黑線」：上面紅、下面藍，四角係黑色橫條。',
    },
    {
      id: 'japan',
      name: '日本',
      kind: 'country',
      star: true,
      mnemonic: '白底中間一個大紅圓圈，好似一個太陽。',
      tip: '最易認：全白底，得一個紅色圓形，冇星冇條紋。',
    },
    {
      id: 'usa',
      name: '美國',
      kind: 'country',
      star: true,
      mnemonic: '紅白十三條紋，左上角藍色方格入面有好多白色星星。',
      tip: '記「星星加紅白條紋」：左上藍色多星，其餘紅白相間。',
    },
  ];

  /** 「國家」定「城市／地區」點擊分類（14 地名）。 */
  const PLACES = [
    { id: 'china', name: '中國', isCountry: true, why: '中國係國家。' },
    { id: 'japan', name: '日本', isCountry: true, why: '日本係國家。' },
    { id: 'korea', name: '韓國', isCountry: true, why: '韓國係國家。' },
    { id: 'uk', name: '英國', isCountry: true, why: '英國係國家。' },
    { id: 'usa', name: '美國', isCountry: true, why: '美國係國家。' },
    { id: 'thailand', name: '泰國', isCountry: true, why: '泰國係國家。' },
    { id: 'france', name: '法國', isCountry: true, why: '法國係國家。' },
    { id: 'hongkong', name: '香港', isCountry: false, why: '香港同九龍、尖沙咀一樣，都係中國嘅地方／地區，唔係國家！' },
    { id: 'kowloon', name: '九龍', isCountry: false, why: '九龍係香港嘅一部分，係地區，唔係國家。' },
    { id: 'tst', name: '尖沙咀', isCountry: false, why: '尖沙咀係香港九龍嘅一個地方，唔係國家。' },
    { id: 'beijing', name: '北京', isCountry: false, why: '北京係中國嘅城市，中國先係國家！' },
    { id: 'shanghai', name: '上海', isCountry: false, why: '上海係中國嘅城市，中國先係國家！' },
    { id: 'tokyo', name: '東京', isCountry: false, why: '東京係日本嘅城市，日本先係國家！' },
    { id: 'paris', name: '巴黎', isCountry: false, why: '巴黎係法國嘅城市，法國先係國家！' },
  ];

  /* ───────────────────────── 模組二：中文 ───────────────────────── */

  /** 相反詞 12 對。star = 工作紙上老師標 ☆ 嘅弱項。 */
  const OPPOSITES = [
    { id: 'big-small', a: '大', b: '小', star: false, tip: '大象好大隻，老鼠好細隻。' },
    { id: 'tall-short', a: '高', b: '矮', star: false, tip: '哥哥高，弟弟矮。' },
    { id: 'deep-shallow', a: '深', b: '淺', star: true, tip: '深水區好深，池邊水好淺；「深」三點水，「淺」都有三點水。' },
    { id: 'long-short', a: '長', b: '短', star: false, tip: '長褲長，短褲短。' },
    { id: 'many-few', a: '多', b: '少', star: false, tip: '多係好多個，少係好少個。' },
    { id: 'fast-slow', a: '快', b: '慢', star: false, tip: '快車快，烏龜慢。' },
    { id: 'up-down', a: '上', b: '下', star: false, tip: '上樓梯向上，下樓梯向下。' },
    { id: 'open-close', a: '開', b: '關', star: true, tip: '「開」門字框入面係「开」；「關」門字框入面有兩支「𢇇」。兩字都係門字框。' },
    { id: 'cold-hot', a: '冷', b: '熱', star: false, tip: '冷有兩點水，熱有四點火。' },
    { id: 'new-old', a: '新', b: '舊', star: true, tip: '「新」右邊係「斤」；「舊」中間有一橫，下面係「臼」。' },
    { id: 'black-white', a: '黑', b: '白', star: false, tip: '黑漆漆，白雪雪。' },
    { id: 'cry-laugh', a: '哭', b: '笑', star: false, tip: '「哭」下面有四點；「笑」上面係竹字頭。' },
  ];

  /** 中文顏色 9 色（銀色為老師劃線重點）。 */
  const ZH_COLORS = [
    { id: 'red', zh: '紅色', css: '#e53935', tip: '紅色：蘋果、消防車。' },
    { id: 'yellow', zh: '黃色', css: '#fdd835', tip: '黃色：香蕉、太陽。' },
    { id: 'orange', zh: '橙色', css: '#fb8c00', tip: '橙色：橙、紅蘿蔔。' },
    { id: 'green', zh: '綠色', css: '#43a047', tip: '綠色：草、樹葉。' },
    { id: 'blue', zh: '藍色', css: '#1e88e5', tip: '藍色：天空、大海。' },
    { id: 'purple', zh: '紫色', css: '#8e24aa', tip: '紫色：提子、茄子。' },
    { id: 'black', zh: '黑色', css: '#212121', tip: '黑色：夜晚、頭髮。' },
    { id: 'gold', zh: '金色', css: 'linear-gradient(135deg,#fff3b0 0%,#f1c40f 45%,#b8860b 100%)', tip: '金色：獎牌、金幣，睇落有閃光。' },
    { id: 'silver', zh: '銀色', css: 'linear-gradient(135deg,#ffffff 0%,#cfd8dc 45%,#90a4ae 100%)', star: true, tip: '銀色：銀幣、匙羹，淺灰帶光澤（老師劃線重點）。' },
  ];

  /** 動物與昆蟲 24 詞。star = 工作紙劃線字。 */
  const ANIMALS = [
    { id: 'sheep', zh: '羊', emoji: '🐑', tip: '「羊」上面兩點好似兩隻角。' },
    { id: 'cow', zh: '牛', emoji: '🐮', tip: '「牛」字一撇一橫好似牛角。' },
    { id: 'horse', zh: '馬', emoji: '🐴', tip: '「馬」有四點底，尾巴長。' },
    { id: 'cat', zh: '貓', emoji: '🐱', tip: '「貓」係反犬旁「犭」，加「苗」。' },
    { id: 'dog', zh: '狗', emoji: '🐶', tip: '「狗」係反犬旁「犭」，加「句」。' },
    { id: 'snake', zh: '蛇', emoji: '🐍', star: true, tip: '蛇、蝴蝶、螞蟻都有「虫」字旁。' },
    { id: 'bear', zh: '熊', emoji: '🐻', tip: '「熊」下面四點火。' },
    { id: 'deer', zh: '鹿', emoji: '🦌', tip: '「鹿」上面有「广」，下面有「比」。' },
    { id: 'pig', zh: '豬', emoji: '🐷', tip: '「豬」係反犬旁「犭」，加「者」。' },
    { id: 'chicken', zh: '雞', emoji: '🐔', star: true, tip: '「雞」左邊係「奚」，右邊係「鳥」。' },
    { id: 'duck', zh: '鴨', emoji: '🦆', tip: '「鴨」左邊係「甲」，右邊係「鳥」。' },
    { id: 'goose', zh: '鵝', emoji: null, art: 'goose', star: true, tip: '「鵝」左邊係「我」，右邊係「鳥」。' },
    { id: 'monkey', zh: '猴子', emoji: '🐵', star: true, tip: '「猴」係反犬旁「犭」，加「侯」。' },
    { id: 'rabbit', zh: '白兔', emoji: '🐰', tip: '「兔」字最後一點係尾巴。' },
    { id: 'elephant', zh: '大象', emoji: '🐘', tip: '「象」字上面有「𠂊」，下面有四點。' },
    { id: 'bird', zh: '小鳥', emoji: '🐦', tip: '「鳥」字有四點底。' },
    { id: 'mouse', zh: '老鼠', emoji: '🐭', star: true, tip: '「鼠」字下面有四點，尾巴好長。' },
    { id: 'goldfish', zh: '金魚', emoji: '🐠', tip: '「魚」下面有四點。' },
    { id: 'lion', zh: '獅子', emoji: '🦁', star: true, tip: '「獅」係反犬旁「犭」，加「師」。' },
    { id: 'tiger', zh: '老虎', emoji: '🐯', tip: '「虎」字下面有「几」。' },
    { id: 'turtle', zh: '烏龜', emoji: '🐢', star: true, tip: '「龜」字有好多格好似龜殼。' },
    { id: 'caterpillar', zh: '毛蟲', emoji: '🐛', star: true, tip: '「蟲」字有三個「口」；蛇、蝴蝶、螞蟻都有「虫」字旁。' },
    { id: 'butterfly', zh: '蝴蝶', emoji: '🦋', tip: '「蝶」係「虫」字旁；蛇、蝴蝶、螞蟻都有「虫」字旁。' },
    { id: 'ant', zh: '螞蟻', emoji: '🐜', star: true, tip: '「螞」「蟻」都係「虫」字旁；蛇、蝴蝶、螞蟻都有「虫」字旁。' },
  ];

  /* ───────────────────────── 模組三：英文睇字認圖 ───────────────────────── */

  function w(en, zh, vis, opts) {
    return { en, zh, ...vis, ...(opts || {}) };
  }
  const E = (e) => ({ e });
  const S = (art) => ({ art });
  const C = (css) => ({ sw: css });

  const EN_THEMES = [
    {
      id: 'times',
      zh: '一日時間',
      words: [
        w('Morning', '早上', S('dawn')),
        w('Noon', '中午', S('noon')),
        w('Afternoon', '下午', S('afternoon')),
        w('Evening', '黃昏', S('evening')),
        w('Night', '晚上', S('night')),
        w('Midnight', '黑夜', S('midnight')),
      ],
    },
    {
      id: 'nature',
      zh: '自然',
      words: [
        w('Hill', '山', E('⛰️')),
        w('Water', '水', E('💧')),
        w('Sky', '天空', E('🌤️')),
        w('Flower', '花朵', E('🌸')),
        w('Grass', '草', E('🌿')),
        w('Tree', '樹', E('🌳')),
        w('Sun', '太陽', E('☀️')),
        w('Moon', '月亮', E('🌙')),
        w('Star', '星星', E('⭐')),
        w('Cloud', '雲', E('☁️')),
        w('Sea', '大海', E('🌊')),
        w('Rainbow', '彩虹', E('🌈')),
        w('River', '河流', E('🏞️')),
        w('Snow', '雪', E('❄️')),
        w('Leaf', '葉子', E('🍃')),
        w('Forest', '樹林', E('🌲')),
        w('Lake', '湖', E('🏞️')),
        w('Stone', '石頭', E('🪨')),
        w('Rock', '石頭', E('🪨')),
      ],
    },
    {
      id: 'sea',
      zh: '海洋生物',
      words: [
        w('Dolphin', '海豚', E('🐬')),
        w('Jellyfish', '水母', S('jellyfish')),
        w('Starfish', '海星', S('starfish')),
        w('Shark', '鯊魚', E('🦈')),
        w('Sea turtle', '海龜', E('🐢')),
        w('Seahorse', '海馬', S('seahorse')),
        w('Whale', '鯨魚', E('🐳')),
        w('Octopus', '八爪魚', E('🐙')),
      ],
    },
    {
      id: 'sports',
      zh: '運動',
      words: [
        w('Cycling', '踏單車', E('🚴')),
        w('Basketball', '籃球', E('🏀')),
        w('Football', '足球', E('⚽')),
        w('Running', '跑步', E('🏃')),
        w('Swimming', '游水', E('🏊')),
        w('Dancing', '跳舞', E('💃')),
      ],
    },
    {
      id: 'colors',
      zh: '顏色',
      words: [
        w('Red', '紅', C('#e53935')),
        w('Orange', '橙', C('#fb8c00')),
        w('Yellow', '黃', C('#fdd835')),
        w('Green', '綠', C('#43a047')),
        w('Blue', '藍', C('#1e88e5')),
        w('Purple', '紫', C('#8e24aa')),
        w('Pink', '粉紅', C('#f48fb1')),
        w('Black', '黑', C('#212121')),
        w('White', '白', C('#ffffff')),
        w('Brown', '啡', C('#795548')),
        w('Grey', '灰', C('#9e9e9e')),
      ],
    },
    {
      id: 'pets-farm',
      zh: '寵物與農場動物',
      words: [
        w('Dog', '狗', E('🐶')),
        w('Cat', '貓', E('🐱')),
        w('Fish', '魚', E('🐟')),
        w('Bird', '小鳥', E('🐦')),
        w('Rabbit', '白兔', E('🐰')),
        w('Turtle', '烏龜', E('🐢')),
        w('Cow', '牛', E('🐮')),
        w('Pig', '豬', E('🐷')),
        w('Horse', '馬', E('🐴')),
        w('Chicken', '雞', E('🐔')),
        w('Sheep', '羊', E('🐑')),
        w('Duck', '鴨', E('🦆')),
        w('Goat', '山羊', E('🐐')),
      ],
    },
    {
      id: 'zoo',
      zh: '動物園與森林動物',
      words: [
        w('Lion', '獅子', E('🦁')),
        w('Tiger', '老虎', E('🐯')),
        w('Snake', '蛇', E('🐍')),
        w('Elephant', '大象', E('🐘')),
        w('Zebra', '斑馬', E('🦓')),
        w('Bear', '熊', E('🐻')),
        w('Deer', '鹿', E('🦌')),
        w('Hippo', '河馬', E('🦛')),
        w('Monkey', '猴子', E('🐵')),
        w('Fox', '狐狸', E('🦊')),
      ],
    },
    {
      id: 'places',
      zh: '地方',
      words: [
        w('School', '學校', E('🏫')),
        w('Park', '公園', E('🏞️')),
        w('Beach', '沙灘', E('🏖️')),
        w('Airport', '機場', E('🛫')),
        w('Library', '圖書館', E('📚')),
        w('Supermarket', '超級市場', E('🛒')),
        w('Swimming Pool', '游泳池', E('🏊')),
        w('Shopping Mall', '商場', E('🏬')),
        w('Hospital', '醫院', E('🏥')),
        w('Restaurant', '餐廳', E('🍽️')),
        w('Disneyland', '迪士尼', E('🏰')),
        w('Ocean Park', '海洋公園', E('🎡')),
        w('House', '屋', E('🏠')),
      ],
    },
    {
      id: 'body',
      zh: '身體',
      words: [
        w('Head', '頭', E('🧑')),
        w('Face', '臉', E('😊')),
        w('Eyes', '眼睛', E('👀')),
        w('Ears', '耳朵', E('👂')),
        w('Nose', '鼻子', E('👃')),
        w('Mouth', '嘴巴', E('👄')),
        w('Hand', '手', E('✋')),
        w('Arm', '手臂', E('💪')),
        w('Leg', '腿', E('🦵')),
        w('Foot / Feet', '腳', E('🦶')),
        w('Finger', '手指', E('☝️')),
        w('Hair', '頭髮', E('💇')),
        w('Tooth / Teeth', '牙齒', E('🦷')),
        w('Tongue', '舌頭', E('👅')),
      ],
    },
    {
      id: 'family',
      zh: '家人',
      words: [
        w('Father', '爸爸', E('👨')),
        w('Mother', '媽媽', E('👩')),
        w('Baby', '寶寶', E('👶')),
        w('Elder brother', '哥哥', S('elderBrother')),
        w('Younger brother', '弟弟', S('youngerBrother')),
        w('Elder sister', '姐姐', S('elderSister')),
        w('Younger sister', '妹妹', S('youngerSister')),
        w('Brother', '哥哥或弟弟', E('👦'), { quiz: false }),
        w('Sister', '姐姐或妹妹', E('👧'), { quiz: false }),
      ],
    },
    {
      id: 'fruit',
      zh: '水果',
      words: [
        w('Apple', '蘋果', E('🍎')),
        w('Orange', '橙', E('🍊')),
        w('Banana', '香蕉', E('🍌')),
        w('Pear', '梨', E('🍐')),
        w('Grape', '葡萄', E('🍇')),
        w('Lemon', '檸檬', E('🍋')),
        w('Mango', '芒果', E('🥭')),
        w('Watermelon', '西瓜', E('🍉')),
        w('Pineapple', '菠蘿', E('🍍')),
      ],
    },
    {
      id: 'food',
      zh: '食物與飲品',
      words: [
        w('Bread', '麵包', E('🍞')),
        w('Rice', '米飯', E('🍚')),
        w('Milk', '牛奶', E('🥛')),
        w('Egg', '雞蛋', E('🥚')),
        w('Cheese', '芝士', E('🧀')),
        w('Cake', '蛋糕', E('🎂')),
        w('Soup', '湯', E('🍲')),
        w('Juice', '果汁', E('🧃')),
        w('Cookie', '曲奇', E('🍪')),
        w('Pizza', '薄餅', E('🍕')),
        w('Vegetable', '菜', E('🥬')),
        w('Tomato', '番茄', E('🍅')),
        w('Carrot', '蘿蔔', E('🥕')),
        w('Broccoli', '西蘭花', E('🥦')),
        w('Ice cream', '雪糕', E('🍦')),
        w('Chocolate', '巧克力', E('🍫')),
        w('Candy', '糖果', E('🍬')),
        w('Soft drink', '汽水', E('🥤')),
      ],
    },
    {
      id: 'toys',
      zh: '玩具',
      words: [
        w('Block', '積木', E('🧱')),
        w('Teddy', '泰迪熊', E('🧸')),
        w('Doll', '公仔', S('doll')),
        w('Kite', '風箏', E('🪁')),
        w('Ball', '波', E('⚽')),
        w('Robot', '機械人', E('🤖')),
      ],
    },
    {
      id: 'actions',
      zh: '動作',
      words: [
        w('Run', '跑', E('🏃')),
        w('Jump', '跳', E('🤸')),
        w('Walk', '行', E('🚶')),
        w('Sit', '坐', S('sit')),
        w('Stand', '站', S('stand')),
        w('Clap', '拍手', E('👏')),
        w('Read', '讀', E('📖')),
        w('Write', '寫', E('✏️')),
        w('Eat', '食', S('eat')),
        w('Sleep', '睡', E('😴')),
      ],
    },
    {
      id: 'clothes',
      zh: '衣物',
      words: [
        w('Hat', '帽', E('🧢')),
        w('Shirt', '恤衫', E('👕')),
        w('Dress', '連身裙', E('👗')),
        w('Pants', '褲', E('👖')),
        w('Skirt', '半截裙', S('skirt')),
        w('Coat', '外套', E('🧥')),
        w('Shoes', '鞋', E('👟')),
        w('Socks', '襪', E('🧦')),
        w('Scarf', '圍巾', E('🧣')),
        w('Gloves', '手套', E('🧤')),
      ],
    },
    {
      id: 'jobs',
      zh: '職業',
      words: [
        w('Doctor', '醫生', E('🧑‍⚕️')),
        w('Police', '警察', E('👮')),
        w('Nurse', '護士', S('nurse')),
        w('Postman', '郵差', E('📮')),
        w('Fireman', '消防員', E('🧑‍🚒')),
        w('Pilot', '機師', E('🧑‍✈️')),
        w('Farmer', '農夫', E('🧑‍🌾')),
        w('Astronaut', '太空人', E('🧑‍🚀')),
      ],
    },
    {
      id: 'weather',
      zh: '天氣',
      words: [
        w('Sunny', '晴', E('☀️')),
        w('Cloudy', '多雲', E('⛅')),
        w('Windy', '有風', E('🌬️')),
        w('Stormy', '暴風雨', E('⛈️')),
        w('Rainy', '落雨', E('🌧️')),
        w('Snowy', '落雪', E('🌨️')),
      ],
    },
  ];

  /* ───────────────────────── 單元（每一關一個 modeKey） ───────────────────────── */

  const UNITS = [
    {
      id: 'flags',
      modeKey: 'interview-prep-flags',
      group: '常識',
      title: '國旗・區旗配對',
      detail: '6 面旗：中國、香港區旗、英國、韓國、日本、美國',
      icon: '🏳️',
    },
    {
      id: 'places',
      modeKey: 'interview-prep-places',
      group: '常識',
      title: '國家定城市／地區',
      detail: '14 個地名：分清邊啲係國家',
      icon: '🌍',
    },
    {
      id: 'opposites',
      modeKey: 'interview-prep-opposites',
      group: '中文',
      title: '相反詞',
      detail: '12 對相反詞：連線配對＋單詞抽考',
      icon: '↔️',
    },
    {
      id: 'colors',
      modeKey: 'interview-prep-colors',
      group: '中文',
      title: '顏色',
      detail: '9 色：紅黃橙綠藍紫黑金銀',
      icon: '🎨',
    },
    {
      id: 'animals',
      modeKey: 'interview-prep-animals',
      group: '中文',
      title: '動物與昆蟲',
      detail: '24 個字：連部首小貼士一齊記',
      icon: '🐾',
    },
    {
      id: 'english',
      modeKey: 'interview-prep-english',
      group: '英文',
      title: '睇字認圖',
      detail: '17 個主題共 176 個詞：先睇字，再揀圖',
      icon: '🔤',
    },
  ];

  global.KAKA_INTERVIEW_PREP = {
    FLAGS,
    PLACES,
    OPPOSITES,
    ZH_COLORS,
    ANIMALS,
    EN_THEMES,
    UNITS,
    FLAG_SVG,
    ART,
  };
})(window);
