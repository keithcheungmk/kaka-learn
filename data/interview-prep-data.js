/**
 * 小一面試班 & 小一二進階練習室題庫（2.0：Lv.1 面試基礎 / Lv.2 小一進階 / Lv.3 小二挑戰）
 *
 * 完整保留原工作紙全部基礎題目（6 國旗、14 地名、12 對相反詞、9 色、24 動物、17 主題英文），
 * 並擴充至 9 大單元、三級難度、無撞樣自製向量 SVG，涵蓋香港名校小一面試與 P1–P2 核心語文思維。
 * 全部圖像用自製向量 SVG、系統 Emoji 或 CSS 色卡；唔複製任何掃描圖。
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

  /* ───────────────────────── 國旗／區旗（18 面自製向量示意） ───────────────────────── */

  function chinaFlag() {
    const big = { x: 15, y: 15 };
    const small = [[30, 6], [36, 12], [36, 21], [30, 27]];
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

  function macaoFlag() {
    let s = '<rect width="90" height="60" fill="#00785E"/>';
    s += `<polygon fill="#FFDE00" points="${starPoints(45, 11, 4.2, 0)}"/>`;
    [[33, 15], [39, 12], [51, 12], [57, 15]].forEach(([x, y]) => {
      s += `<polygon fill="#FFDE00" points="${starPoints(x, y, 2.4, 0)}"/>`;
    });
    s += '<path d="M45,20 C41,26 41,34 45,38 C49,34 49,26 45,20 Z" fill="#FFFFFF"/>';
    s += '<path d="M44,37 C34,35 28,29 30,24 C36,26 41,31 44,37 Z" fill="#FFFFFF"/>';
    s += '<path d="M46,37 C56,35 62,29 60,24 C54,26 49,31 46,37 Z" fill="#FFFFFF"/>';
    s += '<path d="M26,41 Q45,36 64,41 L60,44 Q45,40 30,44 Z" fill="#FFFFFF"/>';
    s += '<path d="M32,47 Q45,44 58,47 M36,51 Q45,49 54,51" stroke="#FFFFFF" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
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
    const L = 15, T = 3, G = 2, mid = 3;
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
    const cw = 36, ch = stripeH * 7;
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

  function canadaFlag() {
    let s = '<rect width="90" height="60" fill="#FFFFFF"/>';
    s += '<rect x="0" y="0" width="22" height="60" fill="#D80621"/>';
    s += '<rect x="68" y="0" width="22" height="60" fill="#D80621"/>';
    s += '<path d="M45,12 L48,22 L54,20 L51,28 L59,29 L55,34 L57,38 L47,37 L47,48 L43,48 L43,37 L33,38 L35,34 L31,29 L39,28 L36,20 L42,22 Z" fill="#D80621"/>';
    return svgWrap(s, 'ip-flag');
  }

  function franceFlag() {
    return svgWrap('<rect x="0" width="30" height="60" fill="#002395"/><rect x="30" width="30" height="60" fill="#FFFFFF"/><rect x="60" width="30" height="60" fill="#ED2939"/>', 'ip-flag');
  }

  function germanyFlag() {
    return svgWrap('<rect y="0" width="90" height="20" fill="#000000"/><rect y="20" width="90" height="20" fill="#DD0000"/><rect y="40" width="90" height="20" fill="#FFCE00"/>', 'ip-flag');
  }

  function italyFlag() {
    return svgWrap('<rect x="0" width="30" height="60" fill="#009246"/><rect x="30" width="30" height="60" fill="#FFFFFF"/><rect x="60" width="30" height="60" fill="#CE2B37"/>', 'ip-flag');
  }

  function singaporeFlag() {
    let s = '<rect y="0" width="90" height="30" fill="#EF3340"/><rect y="30" width="90" height="30" fill="#FFFFFF"/>';
    s += '<circle cx="21" cy="15" r="9.5" fill="#FFFFFF"/><circle cx="24.5" cy="15" r="8.5" fill="#EF3340"/>';
    [[29, 9.5], [34, 13], [32, 19], [26, 19], [24, 13]].forEach(([x, y]) => {
      s += `<polygon fill="#FFFFFF" points="${starPoints(x, y, 2.2, 0)}"/>`;
    });
    return svgWrap(s, 'ip-flag');
  }

  function thailandFlag() {
    return svgWrap(
      '<rect y="0" width="90" height="10" fill="#A51931"/>' +
      '<rect y="10" width="90" height="10" fill="#F4F5F8"/>' +
      '<rect y="20" width="90" height="20" fill="#2D2A4A"/>' +
      '<rect y="40" width="90" height="10" fill="#F4F5F8"/>' +
      '<rect y="50" width="90" height="10" fill="#A51931"/>',
      'ip-flag',
    );
  }

  function australiaFlag() {
    let s = '<rect width="90" height="60" fill="#00008B"/>';
    s += '<g transform="scale(0.5)">';
    s += '<rect width="90" height="60" fill="#012169"/>';
    s += '<line x1="0" y1="0" x2="90" y2="60" stroke="#FFFFFF" stroke-width="12"/>';
    s += '<line x1="0" y1="60" x2="90" y2="0" stroke="#FFFFFF" stroke-width="12"/>';
    s += '<line x1="0" y1="0" x2="90" y2="60" stroke="#C8102E" stroke-width="5"/>';
    s += '<line x1="0" y1="60" x2="90" y2="0" stroke="#C8102E" stroke-width="5"/>';
    s += '<rect x="38" y="0" width="14" height="60" fill="#FFFFFF"/>';
    s += '<rect x="0" y="23" width="90" height="14" fill="#FFFFFF"/>';
    s += '<rect x="41" y="0" width="8" height="60" fill="#C8102E"/>';
    s += '<rect x="0" y="26" width="90" height="8" fill="#C8102E"/>';
    s += '</g>';
    s += `<polygon fill="#FFFFFF" points="${starPoints(22, 45, 7, 0)}"/>`;
    [[68, 12, 4], [58, 28, 4], [78, 24, 4], [68, 48, 4], [72, 34, 2.5]].forEach(([x, y, r]) => {
      s += `<polygon fill="#FFFFFF" points="${starPoints(x, y, r, 0)}"/>`;
    });
    return svgWrap(s, 'ip-flag');
  }

  function switzerlandFlag() {
    return svgWrap(
      '<rect width="90" height="60" fill="#DA291C"/>' +
      '<rect x="39" y="13" width="12" height="34" fill="#FFFFFF"/>' +
      '<rect x="28" y="24" width="34" height="12" fill="#FFFFFF"/>',
      'ip-flag',
    );
  }

  function brazilFlag() {
    let s = '<rect width="90" height="60" fill="#009C3B"/>';
    s += '<polygon points="45,7 81,30 45,53 9,30" fill="#FFDF00"/>';
    s += '<circle cx="45" cy="30" r="13" fill="#002776"/>';
    s += '<path d="M32.5,27 Q45,23 57.5,32" stroke="#FFFFFF" stroke-width="2.5" fill="none"/>';
    return svgWrap(s, 'ip-flag');
  }

  function spainFlag() {
    return svgWrap(
      '<rect y="0" width="90" height="15" fill="#AA151B"/>' +
      '<rect y="15" width="90" height="30" fill="#F1BF00"/>' +
      '<rect y="45" width="90" height="15" fill="#AA151B"/>' +
      '<rect x="20" y="21" width="12" height="16" rx="3" fill="#AA151B" stroke="#8C6D1F" stroke-width="1.5"/>' +
      '<rect x="22" y="18" width="8" height="3" rx="1" fill="#D4AF37"/>',
      'ip-flag',
    );
  }

  function indiaFlag() {
    let s = '<rect y="0" width="90" height="20" fill="#FF9933"/><rect y="20" width="90" height="20" fill="#FFFFFF"/><rect y="40" width="90" height="20" fill="#138808"/>';
    s += '<circle cx="45" cy="30" r="7.5" fill="none" stroke="#000080" stroke-width="1.4"/>';
    for (let i = 0; i < 12; i += 1) {
      const a = (i * 30 * Math.PI) / 180;
      s += `<line x1="45" y1="30" x2="${(45 + 7 * Math.cos(a)).toFixed(1)}" y2="${(30 + 7 * Math.sin(a)).toFixed(1)}" stroke="#000080" stroke-width="0.8"/>`;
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
    canada: canadaFlag,
    france: franceFlag,
    germany: germanyFlag,
    italy: italyFlag,
    singapore: singaporeFlag,
    thailand: thailandFlag,
    australia: australiaFlag,
    switzerland: switzerlandFlag,
    brazil: brazilFlag,
    spain: spainFlag,
    india: indiaFlag,
    macao: macaoFlag,
  };

  /* ───────────────────────── 自製精細向量插圖（去撞樣＋方位介詞場景） ───────────────────────── */

  let gradientSeq = 0;

  function skyCard(skyTop, skyBottom, extra) {
    gradientSeq += 1;
    const gid = `ipsky${gradientSeq}`;
    return svgWrap(
      `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skyTop}"/><stop offset="1" stop-color="${skyBottom}"/></linearGradient></defs>` +
        `<rect width="90" height="60" fill="url(#${gid})"/>` +
        extra,
    );
  }

  function catSvg(cx, cy, scale = 1) {
    return (
      `<g transform="translate(${cx},${cy}) scale(${scale})">` +
      '<ellipse cx="0" cy="8" rx="9" ry="7" fill="#ff9f43" stroke="#b85c12" stroke-width="1.5"/>' +
      '<circle cx="0" cy="-2" r="7.5" fill="#ff9f43" stroke="#b85c12" stroke-width="1.5"/>' +
      '<polygon points="-6.5,-6 -5,-12 -1,-8" fill="#ff9f43" stroke="#b85c12" stroke-width="1.3"/>' +
      '<polygon points="6.5,-6 5,-12 1,-8" fill="#ff9f43" stroke="#b85c12" stroke-width="1.3"/>' +
      '<circle cx="-2.6" cy="-2.5" r="1.2" fill="#2f2a22"/><circle cx="2.6" cy="-2.5" r="1.2" fill="#2f2a22"/>' +
      '<polygon points="-1.4,0.2 1.4,0.2 0,1.8" fill="#e17055"/>' +
      '<path d="M8,10 Q14,6 12,1" stroke="#b85c12" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '</g>'
    );
  }

  function boxSvg(x, y, w, h) {
    return (
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#d9a066" stroke="#8d5524" stroke-width="2"/>` +
      `<line x1="${x}" y1="${y + 6}" x2="${x + w}" y2="${y + 6}" stroke="#8d5524" stroke-width="1.4"/>`
    );
  }

  const ART = {
    dawn: () => skyCard('#ffd6a5', '#fff1d0', '<circle cx="20" cy="44" r="10" fill="#ff9f1c"/><rect x="0" y="46" width="90" height="14" fill="#5b8c5a"/>'),
    noon: () => skyCard('#8fd3ff', '#d9f1ff', '<circle cx="45" cy="13" r="10" fill="#ffcf33"/><g stroke="#ffcf33" stroke-width="2"><line x1="45" y1="0" x2="45" y2="2"/><line x1="24" y1="13" x2="22" y2="13"/><line x1="68" y1="13" x2="66" y2="13"/></g><rect x="0" y="46" width="90" height="14" fill="#5b8c5a"/>'),
    afternoon: () => skyCard('#6ec1ff', '#cdeaff', '<circle cx="68" cy="24" r="10" fill="#ffcf33"/><rect x="0" y="46" width="90" height="14" fill="#5b8c5a"/>'),
    evening: () => skyCard('#ff9e6b', '#ffd9a0', '<circle cx="70" cy="44" r="10" fill="#ff7043"/><rect x="0" y="46" width="90" height="14" fill="#4a6b4a"/>'),
    night: () => skyCard('#1b2a5c', '#32477f', '<circle cx="62" cy="18" r="9" fill="#fdf6d8"/><circle cx="58" cy="15" r="8" fill="#22335f"/><circle cx="22" cy="14" r="1.6" fill="#fff"/><circle cx="36" cy="24" r="1.3" fill="#fff"/><rect x="0" y="46" width="90" height="14" fill="#1c2b4a"/>'),
    midnight: () => skyCard('#070b24', '#141d47', '<circle cx="45" cy="14" r="9" fill="#fdf6d8"/><circle cx="41" cy="11" r="8" fill="#0c1233"/><circle cx="18" cy="12" r="1.6" fill="#fff"/><circle cx="26" cy="26" r="1.3" fill="#fff"/><circle cx="70" cy="22" r="1.5" fill="#fff"/><circle cx="76" cy="34" r="1.2" fill="#fff"/><rect x="0" y="46" width="90" height="14" fill="#0b1030"/>'),

    /* 去撞樣自然與生活精細插圖 */
    river: () => skyCard('#bce7ff', '#e8f7ff', '<rect x="0" y="24" width="90" height="36" fill="#7ec850"/><path d="M56,24 C42,32 66,42 36,60 L14,60 C44,42 26,32 42,24 Z" fill="#2e9df7"/><path d="M46,28 Q42,35 35,44" stroke="#bce7ff" stroke-width="2" fill="none" stroke-linecap="round"/>'),
    lake: () => skyCard('#bce7ff', '#eaf8ff', '<rect x="0" y="26" width="90" height="34" fill="#77c355"/><ellipse cx="45" cy="44" rx="30" ry="11" fill="#3498db" stroke="#a6dbff" stroke-width="2"/><circle cx="14" cy="24" r="8" fill="#2d7d46"/><circle cx="76" cy="24" r="8" fill="#2d7d46"/><rect x="12" y="30" width="4" height="7" fill="#7b4f2b"/><rect x="74" y="30" width="4" height="7" fill="#7b4f2b"/>'),
    park: () => skyCard('#cdeeff', '#eef9ff', '<rect x="0" y="38" width="90" height="22" fill="#79c850"/><circle cx="20" cy="22" r="11" fill="#3b9a4f"/><rect x="17" y="31" width="6" height="12" fill="#8b5a2b"/><rect x="44" y="36" width="24" height="5" rx="2" fill="#c97b36"/><rect x="47" y="41" width="3" height="9" fill="#6b4423"/><rect x="62" y="41" width="3" height="9" fill="#6b4423"/><path d="M72,26 L84,46" stroke="#ff7043" stroke-width="4" stroke-linecap="round"/>'),
    stone: () => svgWrap('<rect width="90" height="60" fill="#f7f4ec"/><ellipse cx="45" cy="36" rx="22" ry="13" fill="#95a5a6" stroke="#636e72" stroke-width="2"/><ellipse cx="38" cy="31" rx="8" ry="4" fill="#bdc3c7"/>'),
    rock: () => svgWrap('<rect width="90" height="60" fill="#eef3f5"/><polygon points="16,49 24,22 44,12 66,20 75,49" fill="#7f8c8d" stroke="#4b5556" stroke-width="2" stroke-linejoin="round"/><polygon points="24,22 44,12 48,30 30,36" fill="#95a5a6"/>'),
    swimmingPool: () => svgWrap('<rect width="90" height="60" fill="#f2f6f9"/><rect x="8" y="12" width="74" height="40" rx="8" fill="#3bb2f6" stroke="#90caf9" stroke-width="4"/><line x1="14" y1="25" x2="76" y2="25" stroke="#ffffff" stroke-width="2" stroke-dasharray="6 4"/><line x1="14" y1="39" x2="76" y2="39" stroke="#ffffff" stroke-width="2" stroke-dasharray="6 4"/><path d="M68,6 L68,20 M75,6 L75,20 M68,12 L75,12" stroke="#b0bec5" stroke-width="2.4" stroke-linecap="round"/>'),
    postman: () => svgWrap('<rect width="90" height="60" fill="#eef9f3"/><circle cx="38" cy="20" r="10" fill="#ffd9b8" stroke="#c98d5f" stroke-width="2"/><path d="M27,15 L49,15 L47,8 L29,8 Z" fill="#1e8449"/><circle cx="35" cy="20" r="1.4" fill="#2f2a22"/><circle cx="41" cy="20" r="1.4" fill="#2f2a22"/><path d="M27,33 L49,33 L52,55 L24,55 Z" fill="#27ae60" stroke="#1e8449" stroke-width="2"/><rect x="54" y="28" width="24" height="16" rx="2" fill="#ffffff" stroke="#d35400" stroke-width="2"/><path d="M54,28 L66,37 L78,28" fill="none" stroke="#d35400" stroke-width="2"/>'),
    toyBall: () => svgWrap('<rect width="90" height="60" fill="#fff7ec"/><circle cx="45" cy="30" r="21" fill="#ffcf33" stroke="#d97706" stroke-width="2"/><path d="M45,9 A21,21 0 0 1 66,30 L45,30 Z" fill="#ef4444"/><path d="M45,51 A21,21 0 0 1 24,30 L45,30 Z" fill="#3b82f6"/><circle cx="45" cy="30" r="5" fill="#ffffff"/>'),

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

    /* 英文方位介詞場景 SVG */
    prepIn: () => svgWrap('<rect width="90" height="60" fill="#fff9ee"/><rect x="0" y="48" width="90" height="12" fill="#efe2c6"/>' + catSvg(45, 25, 0.95) + boxSvg(27, 29, 36, 22)),
    prepOn: () => svgWrap('<rect width="90" height="60" fill="#fff9ee"/><rect x="0" y="48" width="90" height="12" fill="#efe2c6"/>' + boxSvg(27, 32, 36, 20) + catSvg(45, 19, 0.95)),
    prepUnder: () => svgWrap('<rect width="90" height="60" fill="#fff9ee"/><rect x="0" y="49" width="90" height="11" fill="#efe2c6"/><rect x="16" y="18" width="58" height="6" rx="2" fill="#b07d4f" stroke="#7a4f25" stroke-width="1.6"/><rect x="20" y="24" width="5" height="27" fill="#8d5524"/><rect x="65" y="24" width="5" height="27" fill="#8d5524"/>' + catSvg(45, 38, 0.92)),
    prepNextTo: () => svgWrap('<rect width="90" height="60" fill="#fff9ee"/><rect x="0" y="48" width="90" height="12" fill="#efe2c6"/>' + boxSvg(18, 28, 28, 22) + catSvg(62, 36, 0.95)),
    prepBehind: () => svgWrap('<rect width="90" height="60" fill="#fff9ee"/><rect x="0" y="48" width="90" height="12" fill="#efe2c6"/>' + catSvg(54, 24, 0.95) + boxSvg(24, 24, 34, 26)),
    prepBetween: () => svgWrap('<rect width="90" height="60" fill="#fff9ee"/><rect x="0" y="48" width="90" height="12" fill="#efe2c6"/>' + boxSvg(8, 28, 22, 22) + catSvg(45, 36, 0.9) + boxSvg(60, 28, 22, 22)),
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
        `<rect x="10" y="${(58 - 48 * scale).toFixed(1)}" width="6" height="${(48 * scale).toFixed(1)}" fill="#f39c12"/>`,
    );
  }

  /* ───────────────────────── 模組一：國旗・區旗與世界視野（18 面） ───────────────────────── */

  const FLAGS = [
    /* Lv.1：原工作紙 6 面 */
    { id: 'china', name: '中國', kind: 'country', level: 1, star: false, capital: '北京', landmark: '萬里長城・大熊貓', mnemonic: '紅底加五粒黃星：一粒大星，四粒細星圍住佢。', tip: '先數星：一大四細，全部黃色，底色全紅。' },
    { id: 'hongkong', name: '香港區旗', kind: 'region', level: 1, star: false, capital: '香港', landmark: '洋紫荊・維多利亞港', mnemonic: '紅底加一朵白色洋紫荊，五塊花瓣，每瓣有粒小紅星。', tip: '同中國國旗一樣紅底，但中間係白色花，唔係黃星。呢面係區旗，唔係國旗。' },
    { id: 'uk', name: '英國', kind: 'country', level: 1, star: true, capital: '倫敦', landmark: '大笨鐘・紅色雙層巴士', mnemonic: '米字旗：藍底，一個白色交叉加一個紅色十字。', tip: '記「米」字：斜線加十字，四邊有藍色。' },
    { id: 'korea', name: '韓國', kind: 'country', level: 1, star: true, capital: '首爾', landmark: '韓服・景福宮', mnemonic: '白底，中間紅藍太極圈，四角各有三條黑線。', tip: '記「太極加四組黑線」：上面紅、下面藍，四角係黑色橫條。' },
    { id: 'japan', name: '日本', kind: 'country', level: 1, star: true, capital: '東京', landmark: '富士山・櫻花', mnemonic: '白底中間一個大紅圓圈，好似一個太陽。', tip: '最易認：全白底，得一個紅色圓形，冇星冇條紋。' },
    { id: 'usa', name: '美國', kind: 'country', level: 1, star: true, capital: '華盛頓', landmark: '自由神像', mnemonic: '紅白十三條紋，左上角藍色方格入面有好多白色星星。', tip: '記「星星加紅白條紋」：左上藍色多星，其餘紅白相間。' },
    /* Lv.2：小一常見 6 面 */
    { id: 'canada', name: '加拿大', kind: 'country', level: 2, star: false, capital: '渥太華', landmark: '楓葉・尼亞加拉大瀑布', mnemonic: '左右兩條紅色直條，中間白底加一塊大紅色楓葉。', tip: '見到紅楓葉就係加拿大！' },
    { id: 'france', name: '法國', kind: 'country', level: 2, star: false, capital: '巴黎', landmark: '巴黎鐵塔', mnemonic: '由左至右三條直間：藍、白、紅。', tip: '法國係「藍白紅」直條，記住左邊係藍色。' },
    { id: 'germany', name: '德國', kind: 'country', level: 2, star: false, capital: '柏林', landmark: '新天鵝堡・汽車工業', mnemonic: '由上至下三條橫間：黑、紅、黃。', tip: '德國係「黑紅黃」三條橫間。' },
    { id: 'italy', name: '意大利', kind: 'country', level: 2, star: false, capital: '羅馬', landmark: '薄餅・比薩斜塔', mnemonic: '由左至右三條直間：綠、白、紅。', tip: '意大利似薄餅三色：綠色羅勒、白色芝士、紅色番茄！' },
    { id: 'singapore', name: '新加坡', kind: 'country', level: 2, star: false, capital: '新加坡', landmark: '魚尾獅', mnemonic: '上紅下白，左上角有白色彎月加五粒小白星。', tip: '見到紅白兩層加白色彎月星星，就係新加坡。' },
    { id: 'thailand', name: '泰國', kind: 'country', level: 2, star: false, capital: '曼谷', landmark: '大象・芒果糯米飯', mnemonic: '紅、白、粗藍、白、紅五條橫間，中間藍色最粗。', tip: '上下對稱紅白藍白紅，中間深藍最粗。' },
    /* Lv.3：小二進階 6 面 */
    { id: 'australia', name: '澳洲', kind: 'country', level: 3, star: false, capital: '坎培拉', landmark: '樹熊・袋鼠・悉尼歌劇院', mnemonic: '深藍底，左上角有小英國旗，其餘有六粒白色星星。', tip: '藍底左上米字＋右邊南十字星，就係澳洲。' },
    { id: 'switzerland', name: '瑞士', kind: 'country', level: 3, star: false, capital: '伯恩', landmark: '雪山・朱古力・手錶', mnemonic: '全紅底，中間一個正方白色大十字。', tip: '紅底白十字好似急救箱，就係瑞士！' },
    { id: 'brazil', name: '巴西', kind: 'country', level: 3, star: false, capital: '巴西利亞', landmark: '足球王國・亞馬遜雨林', mnemonic: '綠底加黃色大菱形，中間有深藍色圓球。', tip: '綠草地＋黃菱形＋藍球，記巴西足球！' },
    { id: 'spain', name: '西班牙', kind: 'country', level: 3, star: false, capital: '馬德里', landmark: '佛蘭明高舞・巴塞隆拿教堂', mnemonic: '上紅、中粗黃、下紅三條橫間，黃帶偏左有個小徽章。', tip: '紅黃紅橫間加左邊小徽章，就係西班牙。' },
    { id: 'india', name: '印度', kind: 'country', level: 3, star: false, capital: '新德里', landmark: '泰姬陵・咖喱', mnemonic: '上橙、中白、下綠三條橫間，中間有藍色車輪。', tip: '橙白綠三橫間加中間藍色輪子，就係印度。' },
    { id: 'macao', name: '澳門區旗', kind: 'region', level: 3, star: false, capital: '澳門', landmark: '大三巴牌坊・白蓮花', mnemonic: '青綠底，中間白色三瓣蓮花，上面五粒黃星，下面大橋同海浪。', tip: '青綠底白色蓮花，係澳門特別行政區區旗。' },
  ];

  const FLAG_LANDMARKS = [
    { id: 'lm-china', level: 2, prompt: '「萬里長城」同「大熊貓」係邊個國家嘅代表？', answer: '中國', pool: ['中國', '日本', '法國', '英國'], tip: '萬里長城同大熊貓都係中國最出名嘅代表。' },
    { id: 'lm-japan', level: 2, prompt: '「富士山」同「櫻花」最出名係邊個國家？', answer: '日本', pool: ['日本', '韓國', '泰國', '德國'], tip: '富士山係日本最高嘅火山。' },
    { id: 'lm-france', level: 2, prompt: '「巴黎鐵塔」位於邊個國家？', answer: '法國', pool: ['法國', '英國', '意大利', '加拿大'], tip: '巴黎係法國首都，巴黎鐵塔就喺巴黎。' },
    { id: 'lm-canada', level: 2, prompt: '國旗中間有「紅楓葉」嘅係邊個國家？', answer: '加拿大', pool: ['加拿大', '美國', '瑞士', '新加坡'], tip: '加拿大又叫「楓葉之國」。' },
    { id: 'lm-italy', level: 2, prompt: '「薄餅（Pizza）」同「比薩斜塔」源自邊個國家？', answer: '意大利', pool: ['意大利', '法國', '西班牙', '德國'], tip: '薄餅同意大利粉都係意大利傳統美食。' },
    { id: 'lm-singapore', level: 2, prompt: '著名地標「魚尾獅」喺邊個國家？', answer: '新加坡', pool: ['新加坡', '泰國', '日本', '韓國'], tip: '魚尾獅（Merlion）係新加坡嘅象徵。' },
    { id: 'lm-australia', level: 3, prompt: '「樹熊」、「袋鼠」同「悉尼歌劇院」喺邊個國家？', answer: '澳洲', pool: ['澳洲', '英國', '美國', '巴西'], tip: '袋鼠同樹熊係澳洲獨有嘅代表動物。' },
    { id: 'lm-uk', level: 3, prompt: '「大笨鐘」同「紅色雙層巴士」係邊個國家首都倫敦嘅標誌？', answer: '英國', pool: ['英國', '法國', '美國', '德國'], tip: '倫敦係英國首都。' },
    { id: 'lm-usa', level: 3, prompt: '「自由神像」位於邊個國家？', answer: '美國', pool: ['美國', '英國', '加拿大', '澳洲'], tip: '自由神像企喺美國紐約港。' },
    { id: 'lm-switzerland', level: 3, prompt: '以雪山、朱古力同精密手錶聞名，國旗係紅底白十字嘅國家係？', answer: '瑞士', pool: ['瑞士', '德國', '意大利', '法國'], tip: '瑞士位於阿爾卑斯山脈，國旗係紅底白十字。' },
    { id: 'lm-brazil', level: 3, prompt: '有「足球王國」之稱，擁有亞馬遜雨林嘅國家係？', answer: '巴西', pool: ['巴西', '西班牙', '印度', '泰國'], tip: '巴西位於南美洲，係足球強國。' },
    { id: 'lm-macao', level: 3, prompt: '地標「大三巴牌坊」位於邊度？', answer: '澳門區旗', pool: ['澳門區旗', '香港區旗', '新加坡', '中國'], tip: '大三巴牌坊係澳門最著名嘅歷史建築。' },
  ];

  /* ───────────────────────── 模組一 B：國家定城市／地區 ＋ 香港地理（30 地名＋12 港區） ───────────────────────── */

  const PLACES = [
    /* Lv.1：原工作紙 14 地名（7 國家 + 7 非國家） */
    { id: 'china', name: '中國', isCountry: true, level: 1, why: '中國係國家。' },
    { id: 'japan', name: '日本', isCountry: true, level: 1, why: '日本係國家。' },
    { id: 'korea', name: '韓國', isCountry: true, level: 1, why: '韓國係國家。' },
    { id: 'uk', name: '英國', isCountry: true, level: 1, why: '英國係國家。' },
    { id: 'usa', name: '美國', isCountry: true, level: 1, why: '美國係國家。' },
    { id: 'thailand', name: '泰國', isCountry: true, level: 1, why: '泰國係國家。' },
    { id: 'france', name: '法國', isCountry: true, level: 1, why: '法國係國家。' },
    { id: 'hongkong', name: '香港', isCountry: false, level: 1, why: '香港同九龍、尖沙咀一樣，都係中國嘅特別行政區／地方，唔係國家！' },
    { id: 'kowloon', name: '九龍', isCountry: false, level: 1, why: '九龍係香港嘅一部分，係地區，唔係國家。' },
    { id: 'tst', name: '尖沙咀', isCountry: false, level: 1, why: '尖沙咀係香港九龍嘅一個地方，唔係國家。' },
    { id: 'beijing', name: '北京', isCountry: false, level: 1, why: '北京係中國嘅首都城市，中國先係國家！' },
    { id: 'shanghai', name: '上海', isCountry: false, level: 1, why: '上海係中國嘅城市，中國先係國家！' },
    { id: 'tokyo', name: '東京', isCountry: false, level: 1, why: '東京係日本嘅首都城市，日本先係國家！' },
    { id: 'paris', name: '巴黎', isCountry: false, level: 1, why: '巴黎係法國嘅首都城市，法國先係國家！' },
    /* Lv.2：小一擴充（10 地名） */
    { id: 'canada', name: '加拿大', isCountry: true, level: 2, why: '加拿大係北美洲嘅國家。' },
    { id: 'australia', name: '澳洲', isCountry: true, level: 2, why: '澳洲係一個國家，亦係一塊大洲。' },
    { id: 'singapore', name: '新加坡', isCountry: true, level: 2, why: '新加坡係東南亞嘅島國，係一個國家！' },
    { id: 'germany', name: '德國', isCountry: true, level: 2, why: '德國係歐洲嘅國家。' },
    { id: 'italy', name: '意大利', isCountry: true, level: 2, why: '意大利係歐洲嘅國家。' },
    { id: 'macao', name: '澳門', isCountry: false, level: 2, why: '澳門同香港一樣，係中國嘅特別行政區，唔係國家。' },
    { id: 'shenzhen', name: '深圳', isCountry: false, level: 2, why: '深圳係中國廣東省嘅城市，唔係國家。' },
    { id: 'london', name: '倫敦', isCountry: false, level: 2, why: '倫敦係英國嘅首都城市，英國先係國家。' },
    { id: 'seoul', name: '首爾', isCountry: false, level: 2, why: '首爾係韓國嘅首都城市，韓國先係國家。' },
    { id: 'shatin', name: '沙田', isCountry: false, level: 2, why: '沙田係香港新界嘅一個地區，唔係國家。' },
    /* Lv.3：小二進階（6 地名） */
    { id: 'switzerland', name: '瑞士', isCountry: true, level: 3, why: '瑞士係歐洲嘅國家。' },
    { id: 'brazil', name: '巴西', isCountry: true, level: 3, why: '巴西係南美洲嘅國家。' },
    { id: 'newyork', name: '紐約', isCountry: false, level: 3, why: '紐約係美國嘅大城市，唔係國家（亦唔係首都）。' },
    { id: 'sydney', name: '悉尼', isCountry: false, level: 3, why: '悉尼係澳洲嘅大城市，澳洲先係國家。' },
    { id: 'bangkok', name: '曼谷', isCountry: false, level: 3, why: '曼谷係泰國嘅首都城市，泰國先係國家。' },
    { id: 'rome', name: '羅馬', isCountry: false, level: 3, why: '羅馬係意大利嘅首都城市，意大利先係國家。' },
  ];

  const HK_DISTRICTS = [
    { id: 'hk-central', name: '中環', region: '香港島', level: 2, why: '中環位於香港島，有 IFC 同電車！' },
    { id: 'hk-cwb', name: '銅鑼灣', region: '香港島', level: 2, why: '銅鑼灣位於香港島，有維多利亞公園。' },
    { id: 'hk-peak', name: '太平山頂', region: '香港島', level: 2, why: '太平山頂位於香港島，可以坐山頂纜車上去。' },
    { id: 'hk-tst', name: '尖沙咀', region: '九龍', level: 2, why: '尖沙咀位於九龍南端，可以搭天星小輪過海。' },
    { id: 'hk-mk', name: '旺角', region: '九龍', level: 2, why: '旺角位於九龍，非常熱鬧。' },
    { id: 'hk-kaitak', name: '啟德', region: '九龍', level: 2, why: '啟德郵輪碼頭位於九龍東。' },
    { id: 'hk-shatin', name: '沙田', region: '新界', level: 2, why: '沙田位於新界，有城門河同單車徑。' },
    { id: 'hk-tsuenwan', name: '荃灣', region: '新界', level: 2, why: '荃灣位於新界西，有荃灣西海濱長廊。' },
    { id: 'hk-tko', name: '將軍澳', region: '新界', level: 2, why: '將軍澳位於新界東，有香港單車館公園。' },
    { id: 'hk-lantau', name: '大嶼山', region: '離島', level: 2, why: '大嶼山係香港最大嘅離島，有香港國際機場同迪士尼樂園！' },
    { id: 'hk-cheungchau', name: '長洲', region: '離島', level: 2, why: '長洲係離島，要搭渡輪去，有太平清醮搶包山。' },
    { id: 'hk-lamma', name: '南丫島', region: '離島', level: 2, why: '南丫島係離島，島上冇私家車，行山同食海鮮好出名。' },
  ];

  const CAPITAL_QUIZ = [
    { id: 'cap-china', level: 3, city: '北京', country: '中國', why: '北京係中國嘅首都。' },
    { id: 'cap-japan', level: 3, city: '東京', country: '日本', why: '東京係日本嘅首都。' },
    { id: 'cap-uk', level: 3, city: '倫敦', country: '英國', why: '倫敦係英國嘅首都。' },
    { id: 'cap-france', level: 3, city: '巴黎', country: '法國', why: '巴黎係法國嘅首都。' },
    { id: 'cap-korea', level: 3, city: '首爾', country: '韓國', why: '首爾係韓國嘅首都。' },
    { id: 'cap-thailand', level: 3, city: '曼谷', country: '泰國', why: '曼谷係泰國嘅首都。' },
    { id: 'cap-italy', level: 3, city: '羅馬', country: '意大利', why: '羅馬係意大利嘅首都。' },
    { id: 'cap-germany', level: 3, city: '柏林', country: '德國', why: '柏林係德國嘅首都。' },
  ];

  /* ───────────────────────── 模組二：中文相反詞・近義詞・句子選詞 ───────────────────────── */

  const OPPOSITES = [
    /* Lv.1：原工作紙 12 對 */
    { id: 'big-small', a: '大', b: '小', level: 1, star: false, tip: '大象好大隻，老鼠好細隻。' },
    { id: 'tall-short', a: '高', b: '矮', level: 1, star: false, tip: '哥哥高，弟弟矮。' },
    { id: 'deep-shallow', a: '深', b: '淺', level: 1, star: true, tip: '深水區好深，池邊水好淺；「深」三點水，「淺」都有三點水。' },
    { id: 'long-short', a: '長', b: '短', level: 1, star: false, tip: '長褲長，短褲短。' },
    { id: 'many-few', a: '多', b: '少', level: 1, star: false, tip: '多係好多個，少係好少個。' },
    { id: 'fast-slow', a: '快', b: '慢', level: 1, star: false, tip: '快車快，烏龜慢。' },
    { id: 'up-down', a: '上', b: '下', level: 1, star: false, tip: '上樓梯向上，下樓梯向下。' },
    { id: 'open-close', a: '開', b: '關', level: 1, star: true, tip: '「開」門字框入面係「开」；「關」門字框入面有兩支「𢇇」。兩字都係門字框。' },
    { id: 'cold-hot', a: '冷', b: '熱', level: 1, star: false, tip: '冷有兩點水，熱有四點火。' },
    { id: 'new-old', a: '新', b: '舊', level: 1, star: true, tip: '「新」右邊係「斤」；「舊」中間有一橫，下面係「臼」。' },
    { id: 'black-white', a: '黑', b: '白', level: 1, star: false, tip: '黑漆漆，白雪雪。' },
    { id: 'cry-laugh', a: '哭', b: '笑', level: 1, star: false, tip: '「哭」下面有四點；「笑」上面係竹字頭。' },
    /* Lv.2：小一雙字反義詞 10 對 */
    { id: 'safe-danger', a: '安全', b: '危險', level: 2, star: false, tip: '過馬路要看交通燈才安全，衝紅燈很危險。' },
    { id: 'tidy-messy', a: '整齊', b: '凌亂', level: 2, star: false, tip: '收拾好玩具後房間很整齊，不收拾便很凌亂。' },
    { id: 'brave-timid', a: '勇敢', b: '膽小', level: 2, star: false, tip: '不怕困難去嘗試是勇敢，什麼都害怕是膽小。' },
    { id: 'polite-rude', a: '禮貌', b: '粗魯', level: 2, star: false, tip: '見人打招呼有禮貌，推撞別人很粗魯。' },
    { id: 'quiet-noisy', a: '安靜', b: '嘈吵', level: 2, star: false, tip: '圖書館要保持安靜，不可嘈吵。' },
    { id: 'diligent-lazy', a: '勤力', b: '懶惰', level: 2, star: false, tip: '每天認真溫習是勤力，不肯做事是懶惰。' },
    { id: 'wide-narrow', a: '寬闊', b: '狹窄', level: 2, star: false, tip: '大馬路很寬闊，鄉間小巷較狹窄。' },
    { id: 'start-end', a: '開始', b: '結束', level: 2, star: false, tip: '比賽鳴笛開始，衝過終點結束。' },
    { id: 'easy-hard', a: '容易', b: '困難', level: 2, star: false, tip: '熟習了就覺得容易，未學過會覺得困難。' },
    { id: 'happy-sad', a: '開心', b: '難過', level: 2, star: false, tip: '收到禮物很開心，弄壞玩具會難過。' },
  ];

  const SYNONYMS = [
    { id: 'syn-happy', a: '高興', b: '快樂', level: 3, tip: '高興和快樂都是指心裏很開心。' },
    { id: 'syn-now', a: '立刻', b: '馬上', level: 3, tip: '立刻和馬上都是指立即去做，不拖延。' },
    { id: 'syn-pretty', a: '漂亮', b: '美麗', level: 3, tip: '漂亮和美麗都是形容花朵或風景很好看。' },
    { id: 'syn-careful', a: '仔細', b: '細心', level: 3, tip: '仔細和細心都是指很認真地觀察或做事。' },
    { id: 'syn-help', a: '幫助', b: '幫忙', level: 3, tip: '幫助和幫忙都是指協助別人。' },
    { id: 'syn-protect', a: '保護', b: '愛護', level: 3, tip: '保護和愛護都是指珍惜和照顧動物或環境。' },
    { id: 'syn-quiet', a: '安靜', b: '寧靜', level: 3, tip: '安靜和寧靜都是形容環境沒有吵鬧聲。' },
    { id: 'syn-clever', a: '聰明', b: '機靈', level: 3, tip: '聰明和機靈都是形容腦筋轉得快。' },
  ];

  const OPPOSITE_CLOZE = [
    { id: 'oc-1', level: 2, sentence: '在圖書館看書時，大家要保持＿＿，不可以大聲說話。', answer: '安靜', choices: ['安靜', '嘈吵', '危險', '凌亂'], tip: '「不可以大聲說話」提示要保持安靜。' },
    { id: 'oc-2', level: 2, sentence: '走完斑馬線才過馬路很＿＿，亂衝馬路非常危險。', answer: '安全', choices: ['安全', '膽小', '狹窄', '困難'], tip: '「危險」的相反詞是「安全」。' },
    { id: 'oc-3', level: 2, sentence: '卡卡把積木放回盒裏，桌面變得非常＿＿。', answer: '整齊', choices: ['整齊', '凌亂', '粗魯', '懶惰'], tip: '收拾好玩具之後就會變得整齊。' },
    { id: 'oc-4', level: 2, sentence: '雖然溜冰有點難，但卡卡很＿＿，放開雙手自己滑行。', answer: '勇敢', choices: ['勇敢', '膽小', '難過', '安靜'], tip: '敢於自己嘗試就是勇敢。' },
    { id: 'oc-5', level: 3, sentence: '聽到上課鈴聲響起，同學們＿＿回到座位坐好。', answer: '立刻', choices: ['立刻', '慢慢', '粗魯', '狹窄'], tip: '「立刻」等於「馬上」，形容即時行動。' },
    { id: 'oc-6', level: 3, sentence: '春天來了，公園裏開滿了五顏六色的花，十分＿＿。', answer: '美麗', choices: ['美麗', '凌亂', '危險', '困難'], tip: '「美麗」和「漂亮」是近義詞。' },
    { id: 'oc-7', level: 3, sentence: '檢查功課時要＿＿看清楚每一題，減少出錯。', answer: '仔細', choices: ['仔細', '粗魯', '懶惰', '嘈吵'], tip: '「仔細」和「細心」是近義詞。' },
    { id: 'oc-8', level: 3, sentence: '我們要＿＿大自然，不可以亂拋垃圾。', answer: '愛護', choices: ['愛護', '結束', '困難', '膽小'], tip: '「愛護」和「保護」意思相近。' },
  ];

  /* ───────────────────────── 模組二 B：中文顏色（14 色）＋描寫詞配搭 ───────────────────────── */

  const ZH_COLORS = [
    /* Lv.1：原工作紙 9 色 + 補齊 5 種常用色 */
    { id: 'red', zh: '紅色', level: 1, css: '#e53935', tip: '紅色：蘋果、消防車。' },
    { id: 'yellow', zh: '黃色', level: 1, css: '#fdd835', tip: '黃色：香蕉、太陽。' },
    { id: 'orange', zh: '橙色', level: 1, css: '#fb8c00', tip: '橙色：橙、紅蘿蔔。' },
    { id: 'green', zh: '綠色', level: 1, css: '#43a047', tip: '綠色：草、樹葉。' },
    { id: 'blue', zh: '藍色', level: 1, css: '#1e88e5', tip: '藍色：天空、大海。' },
    { id: 'purple', zh: '紫色', level: 1, css: '#8e24aa', tip: '紫色：提子、茄子。' },
    { id: 'black', zh: '黑色', level: 1, css: '#212121', tip: '黑色：夜晚、頭髮。' },
    { id: 'gold', zh: '金色', level: 1, css: 'linear-gradient(135deg,#fff3b0 0%,#f1c40f 45%,#b8860b 100%)', tip: '金色：獎牌、金幣，睇落有閃光。' },
    { id: 'silver', zh: '銀色', level: 1, css: 'linear-gradient(135deg,#ffffff 0%,#cfd8dc 45%,#90a4ae 100%)', star: true, tip: '銀色：銀幣、匙羹，淺灰帶光澤（老師劃線重點）。' },
    { id: 'white', zh: '白色', level: 2, css: '#ffffff', tip: '白色：白雲、牛奶、白雪。' },
    { id: 'pink', zh: '粉紅色', level: 2, css: '#f48fb1', tip: '粉紅色：櫻花、桃子。' },
    { id: 'brown', zh: '啡色', level: 2, css: '#795548', tip: '啡色：朱古力、樹幹、泥土。' },
    { id: 'grey', zh: '灰色', level: 2, css: '#9e9e9e', tip: '灰色：大象、陰天烏雲。' },
    { id: 'skyblue', zh: '天藍色', level: 2, css: '#4fc3f7', tip: '天藍色：晴朗的天空、清澈淺水。' },
  ];

  const COLOR_PHRASES = [
    { id: 'cp-cloud', level: 2, prompt: '哪個顏色描寫詞最適合形容「＿＿的雲朵」？', answer: '雪白', choices: ['雪白', '漆黑', '碧綠', '火紅'], tip: '雲朵像雪一樣白，用「雪白」。' },
    { id: 'cp-grass', level: 2, prompt: '哪個顏色描寫詞最適合形容「＿＿的草地」？', answer: '碧綠', choices: ['碧綠', '雪白', '金黃', '粉紅'], tip: '青翠的草地用「碧綠」。' },
    { id: 'cp-banana', level: 2, prompt: '哪個顏色描寫詞最適合形容「＿＿的香蕉」？', answer: '金黃', choices: ['金黃', '漆黑', '蔚藍', '雪白'], tip: '成熟的香蕉像金色一樣黃，用「金黃」。' },
    { id: 'cp-sun', level: 2, prompt: '哪個顏色描寫詞最適合形容「＿＿的太陽」？', answer: '火紅', choices: ['火紅', '碧綠', '深啡', '銀白'], tip: '夕陽和烈日紅得像火，用「火紅」。' },
    { id: 'cp-sea', level: 3, prompt: '哪個顏色描寫詞最適合形容「＿＿的大海」？', answer: '蔚藍', choices: ['蔚藍', '火紅', '金黃', '深啡'], tip: '清澈遼闊的天空和大海常用「蔚藍」。' },
    { id: 'cp-night', level: 3, prompt: '哪個顏色描寫詞最適合形容「＿＿的夜空」？', answer: '漆黑', choices: ['漆黑', '雪白', '粉紅', '碧綠'], tip: '沒有燈光的黑夜用「漆黑」。' },
    { id: 'cp-peach', level: 3, prompt: '哪個顏色描寫詞最適合形容「＿＿的櫻花」？', answer: '粉紅', choices: ['粉紅', '漆黑', '蔚藍', '深啡'], tip: '春天的櫻花是淡雅的粉紅色。' },
    { id: 'cp-moon', level: 3, prompt: '哪個顏色描寫詞最適合形容「＿＿的月光」？', answer: '銀白', choices: ['銀白', '火紅', '碧綠', '深啡'], tip: '明亮柔和的月光像銀子一樣白，用「銀白」。' },
  ];

  /* ───────────────────────── 模組二 C：動物與昆蟲（36 詞）＋部首＋科學分類 ───────────────────────── */

  const ANIMALS = [
    /* Lv.1：原工作紙 24 詞（全部保留原名與劃線重點） */
    { id: 'sheep', zh: '羊', emoji: '🐑', level: 1, radical: '其他', cls: '哺乳類', tip: '「羊」上面兩點好似兩隻角。' },
    { id: 'cow', zh: '牛', emoji: '🐮', level: 1, radical: '其他', cls: '哺乳類', tip: '「牛」字一撇一橫好似牛角。' },
    { id: 'horse', zh: '馬', emoji: '🐴', level: 1, radical: '其他', cls: '哺乳類', tip: '「馬」有四點底，尾巴長。' },
    { id: 'cat', zh: '貓', emoji: '🐱', level: 1, radical: '犭', cls: '哺乳類', tip: '「貓」係反犬旁「犭」，加「苗」。' },
    { id: 'dog', zh: '狗', emoji: '🐶', level: 1, radical: '犭', cls: '哺乳類', tip: '「狗」係反犬旁「犭」，加「句」。' },
    { id: 'snake', zh: '蛇', emoji: '🐍', level: 1, star: true, radical: '虫', cls: '爬行類', tip: '蛇、蝴蝶、螞蟻都有「虫」字旁。' },
    { id: 'bear', zh: '熊', emoji: '🐻', level: 1, radical: '其他', cls: '哺乳類', tip: '「熊」下面四點火。' },
    { id: 'deer', zh: '鹿', emoji: '🦌', level: 1, radical: '其他', cls: '哺乳類', tip: '「鹿」上面有「广」，下面有「比」。' },
    { id: 'pig', zh: '豬', emoji: '🐷', level: 1, radical: '犭', cls: '哺乳類', tip: '「豬」係反犬旁「犭」，加「者」。' },
    { id: 'chicken', zh: '雞', emoji: '🐔', level: 1, star: true, radical: '鳥', cls: '鳥類', tip: '「雞」左邊係「奚」，右邊係「鳥」。' },
    { id: 'duck', zh: '鴨', emoji: '🦆', level: 1, radical: '鳥', cls: '鳥類', tip: '「鴨」左邊係「甲」，右邊係「鳥」。' },
    { id: 'goose', zh: '鵝', emoji: null, art: 'goose', level: 1, star: true, radical: '鳥', cls: '鳥類', tip: '「鵝」左邊係「我」，右邊係「鳥」。' },
    { id: 'monkey', zh: '猴子', emoji: '🐵', level: 1, star: true, radical: '犭', cls: '哺乳類', tip: '「猴」係反犬旁「犭」，加「侯」。' },
    { id: 'rabbit', zh: '白兔', emoji: '🐰', level: 1, radical: '其他', cls: '哺乳類', tip: '「兔」字最後一點係尾巴。' },
    { id: 'elephant', zh: '大象', emoji: '🐘', level: 1, radical: '其他', cls: '哺乳類', tip: '「象」字上面有「𠂊」，下面有四點。' },
    { id: 'bird', zh: '小鳥', emoji: '🐦', level: 1, radical: '鳥', cls: '鳥類', tip: '「鳥」字有四點底。' },
    { id: 'mouse', zh: '老鼠', emoji: '🐭', level: 1, star: true, radical: '其他', cls: '哺乳類', tip: '「鼠」字下面有四點，尾巴好長。' },
    { id: 'goldfish', zh: '金魚', emoji: '🐠', level: 1, radical: '魚', cls: '水生動物', tip: '「魚」下面有四點。' },
    { id: 'lion', zh: '獅子', emoji: '🦁', level: 1, star: true, radical: '犭', cls: '哺乳類', tip: '「獅」係反犬旁「犭」，加「師」。' },
    { id: 'tiger', zh: '老虎', emoji: '🐯', level: 1, radical: '其他', cls: '哺乳類', tip: '「虎」字下面有「几」。' },
    { id: 'turtle', zh: '烏龜', emoji: '🐢', level: 1, star: true, radical: '其他', cls: '爬行類', tip: '「龜」字有好多格好似龜殼。' },
    { id: 'caterpillar', zh: '毛蟲', emoji: '🐛', level: 1, star: true, radical: '虫', cls: '昆蟲', tip: '「蟲」字有三個「口」；蛇、蝴蝶、螞蟻都有「虫」字旁。' },
    { id: 'butterfly', zh: '蝴蝶', emoji: '🦋', level: 1, radical: '虫', cls: '昆蟲', tip: '「蝶」係「虫」字旁；蛇、蝴蝶、螞蟻都有「虫」字旁。' },
    { id: 'ant', zh: '螞蟻', emoji: '🐜', level: 1, star: true, radical: '虫', cls: '昆蟲', tip: '「螞」「蟻」都係「虫」字旁；蛇、蝴蝶、螞蟻都有「虫」字旁。' },
    /* Lv.2–3：擴充 12 種高頻動物 */
    { id: 'panda', zh: '熊貓', emoji: '🐼', level: 2, radical: '犭', cls: '哺乳類', tip: '熊貓是中國國寶，喜歡吃竹子。' },
    { id: 'penguin', zh: '企鵝', emoji: '🐧', level: 2, radical: '鳥', cls: '鳥類', tip: '企鵝是鳥類，不會飛但非常擅長游泳！' },
    { id: 'giraffe', zh: '長頸鹿', emoji: '🦒', level: 2, radical: '其他', cls: '哺乳類', tip: '長頸鹿脖子很長，可以吃到高樹上的嫩葉。' },
    { id: 'kangaroo', zh: '袋鼠', emoji: '🦘', level: 2, radical: '其他', cls: '哺乳類', tip: '袋鼠肚子上有育兒袋，生活在澳洲。' },
    { id: 'dolphin', zh: '海豚', emoji: '🐬', level: 2, radical: '其他', cls: '水生動物', tip: '海豚住在海洋裏，很聰明，其實是水生哺乳類。' },
    { id: 'bee', zh: '蜜蜂', emoji: '🐝', level: 2, radical: '虫', cls: '昆蟲', tip: '「蜜」「蜂」都有「虫」部，會採花蜜。' },
    { id: 'crab', zh: '螃蟹', emoji: '🦀', level: 2, radical: '虫', cls: '水生動物', tip: '「螃」「蟹」都有「虫」部，有兩隻大鉗子。' },
    { id: 'owl', zh: '貓頭鷹', emoji: '🦉', level: 2, radical: '鳥', cls: '鳥類', tip: '「鷹」下面是「鳥」，牠在晚上出來活動。' },
    { id: 'whale', zh: '鯨魚', emoji: '🐳', level: 3, radical: '魚', cls: '水生動物', tip: '「鯨」字是「魚」字旁，但牠其實是海洋最大的哺乳動物。' },
    { id: 'shark', zh: '鯊魚', emoji: '🦈', level: 3, radical: '魚', cls: '水生動物', tip: '「鯊」字下面是「魚」，住在海洋裏。' },
    { id: 'fox', zh: '狐狸', emoji: '🦊', level: 3, radical: '犭', cls: '哺乳類', tip: '「狐」「狸」都是反犬旁「犭」。' },
    { id: 'ladybug', zh: '瓢蟲', emoji: '🐞', level: 3, radical: '虫', cls: '昆蟲', tip: '瓢蟲有六隻腳和硬翅膀，會吃害蟲。' },
  ];

  const ANIMAL_RADICALS = [
    { id: 'rad-bug1', level: 2, prompt: '以下哪個動物的字有「虫」字旁？', answer: '蝴蝶', choices: ['蝴蝶', '小鳥', '老虎', '白兔'], tip: '「蝶」字左邊是「虫」字旁，與蟲類有關。' },
    { id: 'rad-bug2', level: 2, prompt: '「螞蟻」和「蜜蜂」都有哪個相同的部首？', answer: '虫字部', choices: ['虫字部', '鳥字部', '魚字部', '反犬旁'], tip: '螞、蟻、蜜、蜂全部都有「虫」部。' },
    { id: 'rad-dog1', level: 2, prompt: '以下哪個字是「犭」（反犬旁），常與走獸有關？', answer: '獅子', choices: ['獅子', '金魚', '鵝', '烏龜'], tip: '「獅」左邊是反犬旁「犭」，加右邊「師」。' },
    { id: 'rad-dog2', level: 2, prompt: '「貓、狗、豬、猴」四個字都有哪個相同部首？', answer: '反犬旁（犭）', choices: ['反犬旁（犭）', '虫字旁', '鳥字邊', '三點水'], tip: '貓、狗、豬、猴、獅、狐都是反犬旁「犭」。' },
    { id: 'rad-bird1', level: 2, prompt: '「雞、鴨、鵝」三個字右邊都有哪個字？', answer: '鳥', choices: ['鳥', '魚', '虫', '馬'], tip: '雞、鴨、鵝都是鳥類，右邊都有「鳥」。' },
    { id: 'rad-fish1', level: 2, prompt: '「鯨魚」和「鯊魚」第一個字都有哪個部首？', answer: '魚字部', choices: ['魚字部', '鳥字部', '虫字部', '木字旁'], tip: '「鯨」左邊是魚，「鯊」下面是魚。' },
  ];

  const ANIMAL_CLASSES = [
    { id: 'cls-insect', level: 3, prompt: '昆蟲有六隻腳。以下哪一種是昆蟲？', answer: '蜜蜂', choices: ['蜜蜂', '烏龜', '企鵝', '海豚'], tip: '蜜蜂、蝴蝶、螞蟻、瓢蟲都是六隻腳的昆蟲。' },
    { id: 'cls-bird', level: 3, prompt: '哪一種動物雖然不會飛，但有羽毛和翅膀，屬於鳥類？', answer: '企鵝', choices: ['企鵝', '鯊魚', '海豚', '烏龜'], tip: '企鵝是擅長游泳的鳥類，有羽毛而且會生蛋。' },
    { id: 'cls-nocturnal', level: 3, prompt: '哪一種鳥類主要在晚上活動，眼睛大大的？', answer: '貓頭鷹', choices: ['貓頭鷹', '公雞', '白鴿', '小鴨'], tip: '貓頭鷹是夜行性鳥類。' },
    { id: 'cls-australia', level: 3, prompt: '哪一種動物肚子上有育兒袋，擅長跳躍？', answer: '袋鼠', choices: ['袋鼠', '長頸鹿', '大象', '熊貓'], tip: '袋鼠是澳洲著名的有袋類動物。' },
    { id: 'cls-bamboo', level: 3, prompt: '哪一種黑白色的動物最喜歡吃竹子？', answer: '熊貓', choices: ['熊貓', '斑馬', '企鵝', '狐狸'], tip: '大熊貓喜歡吃竹子和竹筍。' },
    { id: 'cls-metamorphosis', level: 3, prompt: '「毛蟲」長大結繭之後，會變成哪種昆蟲？', answer: '蝴蝶', choices: ['蝴蝶', '螞蟻', '螃蟹', '烏龜'], tip: '毛蟲變蛹，最後羽化成美麗的蝴蝶！' },
  ];

  /* ───────────────────────── 模組三：英文睇字認圖（18 主題，全面去撞樣）＋句子＋猜謎 ───────────────────────── */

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
        w('River', '河流', S('river')),
        w('Snow', '雪', E('❄️')),
        w('Leaf', '葉子', E('🍃')),
        w('Forest', '樹林', E('🌲')),
        w('Lake', '湖', S('lake')),
        w('Stone', '小石頭', S('stone')),
        w('Rock', '大岩石', S('rock')),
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
        w('Giraffe', '長頸鹿', E('🦒')),
        w('Panda', '熊貓', E('🐼')),
      ],
    },
    {
      id: 'places',
      zh: '地方',
      words: [
        w('School', '學校', E('🏫')),
        w('Park', '公園', S('park')),
        w('Beach', '沙灘', E('🏖️')),
        w('Airport', '機場', E('🛫')),
        w('Library', '圖書館', E('📚')),
        w('Supermarket', '超級市場', E('🛒')),
        w('Swimming Pool', '游泳池', S('swimmingPool')),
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
        w('Ball', '波', S('toyBall')),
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
        w('Postman', '郵差', S('postman')),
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
    {
      id: 'school',
      zh: '學校文具',
      words: [
        w('Pencil', '鉛筆', E('✏️')),
        w('Book', '書本', E('📘')),
        w('Ruler', '間尺', E('📏')),
        w('Backpack', '書包', E('🎒')),
        w('Scissors', '剪刀', E('✂️')),
        w('Crayon', '蠟筆', E('🖍️')),
        w('Bell', '鐘聲', E('🔔')),
        w('Globe', '地球儀', E('🌍')),
      ],
    },
  ];

  const EN_SENTENCES = [
    { id: 'es-1', level: 2, sentence: 'The little bird is flying high in the ____.', answer: 'sky', choices: ['sky', 'soup', 'sock', 'chair'], zh: '小鳥正在高高的天空中飛翔。' },
    { id: 'es-2', level: 2, sentence: 'We go to the ____ to borrow storybooks.', answer: 'library', choices: ['library', 'beach', 'hospital', 'kitchen'], zh: '我們去圖書館借故事書。' },
    { id: 'es-3', level: 2, sentence: 'A ____ puts out fires and keeps people safe.', answer: 'fireman', choices: ['fireman', 'farmer', 'pilot', 'baker'], zh: '消防員撲滅大火保護大家。' },
    { id: 'es-4', level: 2, sentence: 'Take an umbrella because it is ____ outside.', answer: 'rainy', choices: ['rainy', 'sunny', 'sweet', 'quiet'], zh: '帶把雨傘，因為外面正在下雨。' },
    { id: 'es-5', level: 2, sentence: 'I wear a warm ____ when the weather is cold.', answer: 'coat', choices: ['coat', 'kite', 'cup', 'fork'], zh: '天氣冷時我穿保暖的外套。' },
    { id: 'es-6', level: 2, sentence: 'An ____ flies an airplane high above the clouds.', answer: 'pilot', choices: ['pilot', 'nurse', 'postman', 'doctor'], zh: '機師在雲層之上駕駛飛機。' },
    { id: 'es-7', level: 2, sentence: 'My brother loves ____ his bicycle in the park.', answer: 'riding', choices: ['riding', 'eating', 'reading', 'sleeping'], zh: '哥哥喜歡在公園踏單車。' },
    { id: 'es-8', level: 2, sentence: 'We use our ____ to listen to music.', answer: 'ears', choices: ['ears', 'eyes', 'noses', 'feet'], zh: '我們用耳朵聽音樂。' },
    { id: 'es-9', level: 2, sentence: 'You can buy fresh apples and milk at the ____.', answer: 'supermarket', choices: ['supermarket', 'airport', 'playground', 'pool'], zh: '你可以在超級市場買新鮮蘋果和牛奶。' },
    { id: 'es-10', level: 2, sentence: 'Please ____ your hands before dinner.', answer: 'wash', choices: ['wash', 'jump', 'fly', 'draw'], zh: '晚飯前請先洗手。' },
  ];

  const EN_RIDDLES = [
    { id: 'er-1', level: 3, riddle: 'I have a very long neck and eat leaves from tall trees. What am I?', answer: 'Giraffe', choices: ['Giraffe', 'Penguin', 'Turtle', 'Rabbit'], zh: '長頸鹿：脖子長長吃高樹葉。' },
    { id: 'er-2', level: 3, riddle: 'I live in the ocean and have eight long arms. What am I?', answer: 'Octopus', choices: ['Octopus', 'Dolphin', 'Whale', 'Shark'], zh: '八爪魚：住在大海有八隻觸手。' },
    { id: 'er-3', level: 3, riddle: 'I wear a white coat and help sick people get well. Who am I?', answer: 'Doctor', choices: ['Doctor', 'Pilot', 'Farmer', 'Postman'], zh: '醫生：穿白袍幫助病人康復。' },
    { id: 'er-4', level: 3, riddle: 'I shine in the sky at night and look bright beside the stars. What am I?', answer: 'Moon', choices: ['Moon', 'Rainbow', 'Cloud', 'Leaf'], zh: '月亮：在夜空與星星一同發亮。' },
    { id: 'er-5', level: 3, riddle: 'I am green outside, red inside, and super juicy in summer. What am I?', answer: 'Watermelon', choices: ['Watermelon', 'Banana', 'Lemon', 'Carrot'], zh: '西瓜：外綠內紅夏天多汁。' },
    { id: 'er-6', level: 3, riddle: 'I fly into space in a rocket to explore the moon. Who am I?', answer: 'Astronaut', choices: ['Astronaut', 'Fireman', 'Farmer', 'Teacher'], zh: '太空人：乘火箭探索太空。' },
    { id: 'er-7', level: 3, riddle: 'I am black and white, love eating bamboo, and live in China. What am I?', answer: 'Panda', choices: ['Panda', 'Zebra', 'Tiger', 'Bear'], zh: '熊貓：黑白色愛吃竹子。' },
    { id: 'er-8', level: 3, riddle: 'I have seven bright colors and appear after rain and sun. What am I?', answer: 'Rainbow', choices: ['Rainbow', 'Snow', 'Wind', 'Storm'], zh: '彩虹：雨後陽光下出現七色。' },
    { id: 'er-9', level: 3, riddle: 'I carry a bag of letters and deliver mail to every house. Who am I?', answer: 'Postman', choices: ['Postman', 'Nurse', 'Chef', 'Police'], zh: '郵差：背著郵袋派送信件。' },
    { id: 'er-10', level: 3, riddle: 'I am a bird that cannot fly, but I swim super fast in icy water. What am I?', answer: 'Penguin', choices: ['Penguin', 'Duck', 'Eagle', 'Butterfly'], zh: '企鵝：不會飛但擅長在冰水游泳的鳥。' },
  ];

  /* ───────────────────────── 新 Topic 7：🧠 思維邏輯王牌（Lv.1–3） ───────────────────────── */

  const LOGIC = [
    /* Lv.1：視覺找不同類（Odd-One-Out） */
    { id: 'lg-1', level: 1, kind: 'odd-visual', prompt: '邊一個同其他三個唔同類？', items: [{ id: 'apple', e: '🍎', text: '蘋果' }, { id: 'banana', e: '🍌', text: '香蕉' }, { id: 'grape', e: '🍇', text: '葡萄' }, { id: 'bus', e: '🚌', text: '巴士' }], answerId: 'bus', tip: '蘋果、香蕉、葡萄都係水果；巴士係交通工具！' },
    { id: 'lg-2', level: 1, kind: 'odd-visual', prompt: '邊一個同其他三個唔同類？', items: [{ id: 'bird', e: '🐦', text: '小鳥' }, { id: 'butterfly', e: '🦋', text: '蝴蝶' }, { id: 'bee', e: '🐝', text: '蜜蜂' }, { id: 'turtle', e: '🐢', text: '烏龜' }], answerId: 'turtle', tip: '小鳥、蝴蝶、蜜蜂都識飛；烏龜喺地上爬同游水，唔識飛！' },
    { id: 'lg-3', level: 1, kind: 'odd-visual', prompt: '邊一個同其他三個唔同類？', items: [{ id: 'dog', e: '🐶', text: '狗' }, { id: 'cat', e: '🐱', text: '貓' }, { id: 'rabbit', e: '🐰', text: '白兔' }, { id: 'pencil', e: '✏️', text: '鉛筆' }], answerId: 'pencil', tip: '狗、貓、白兔都係動物；鉛筆係文具！' },
    { id: 'lg-4', level: 1, kind: 'odd-visual', prompt: '邊一個同其他三個唔同類？', items: [{ id: 'car', e: '🚗', text: '私家車' }, { id: 'train', e: '🚆', text: '火車' }, { id: 'bike', e: '🚲', text: '單車' }, { id: 'ship', e: '🚢', text: '輪船' }], answerId: 'ship', tip: '私家車、火車、單車喺陸地上行；輪船喺水上行！' },
    { id: 'lg-5', level: 1, kind: 'odd-visual', prompt: '邊一個同其他三個唔同類？', items: [{ id: 'hat', e: '🧢', text: '帽' }, { id: 'shirt', e: '👕', text: '恤衫' }, { id: 'shoes', e: '👟', text: '鞋' }, { id: 'pizza', e: '🍕', text: '薄餅' }], answerId: 'pizza', tip: '帽、恤衫、鞋都係穿戴衣物；薄餅係食物！' },
    { id: 'lg-6', level: 1, kind: 'odd-visual', prompt: '邊一個同其他三個唔同類？', items: [{ id: 'fish', e: '🐠', text: '金魚' }, { id: 'whale', e: '🐳', text: '鯨魚' }, { id: 'octopus', e: '🐙', text: '八爪魚' }, { id: 'lion', e: '🦁', text: '獅子' }], answerId: 'lion', tip: '金魚、鯨魚、八爪魚住喺水裏；獅子住喺陸地草原！' },
    { id: 'lg-7', level: 1, kind: 'odd-visual', prompt: '邊一個同其他三個唔同類？', items: [{ id: 'sun', e: '☀️', text: '太陽' }, { id: 'moon', e: '🌙', text: '月亮' }, { id: 'star', e: '⭐', text: '星星' }, { id: 'cake', e: '🎂', text: '蛋糕' }], answerId: 'cake', tip: '太陽、月亮、星星都喺天上；蛋糕係食物！' },
    { id: 'lg-8', level: 1, kind: 'odd-visual', prompt: '邊一個同其他三個唔同類？', items: [{ id: 'carrot', e: '🥕', text: '紅蘿蔔' }, { id: 'broccoli', e: '🥦', text: '西蘭花' }, { id: 'tomato', e: '🍅', text: '番茄' }, { id: 'robot', e: '🤖', text: '機械人' }], answerId: 'robot', tip: '紅蘿蔔、西蘭花、番茄都係蔬菜食物；機械人係玩具！' },
    /* Lv.2：P1 功能與屬性分類＋生活推理 */
    { id: 'lg-9', level: 2, kind: 'odd-text', prompt: '以下四個詞語，邊一個唔同類？', stimulus: '鉛筆・間尺・擦膠・雪糕', answer: '雪糕', choices: ['鉛筆', '間尺', '擦膠', '雪糕'], tip: '鉛筆、間尺、擦膠都是文具；雪糕是食物。' },
    { id: 'lg-10', level: 2, kind: 'odd-text', prompt: '以下四個詞語，邊一個唔同類？', stimulus: '羽絨外套・毛冷圍巾・手套・泳衣', answer: '泳衣', choices: ['羽絨外套', '毛冷圍巾', '手套', '泳衣'], tip: '羽絨、圍巾、手套都是冬天保暖衣物；泳衣是夏天游泳穿的。' },
    { id: 'lg-11', level: 2, kind: 'odd-text', prompt: '以下四個地方，邊一個主要唔係用來買嘢或食飯？', stimulus: '超級市場・餐廳・圖書館・麵包店', answer: '圖書館', choices: ['超級市場', '餐廳', '圖書館', '麵包店'], tip: '圖書館是用來閱讀和借書的，不是買賣飲食。' },
    { id: 'lg-12', level: 2, kind: 'odd-text', prompt: '早上起床後，最合理的先後次序係：起床 → 刷牙洗臉 → 換校服 → ＿＿？', stimulus: '起床 → 刷牙 → 換校服 → ？', answer: '吃早餐返學', choices: ['吃早餐返學', '換睡衣睡覺', '晚上看星星', '沖涼準備瞓覺'], tip: '早上洗漱換好校服後，下一步便是吃早餐上學。' },
    { id: 'lg-13', level: 2, kind: 'odd-text', prompt: '以下四樣嘢，邊一樣唔係用電運作？', stimulus: '電風扇・電視機・雪櫃・木凳', answer: '木凳', choices: ['電風扇', '電視機', '雪櫃', '木凳'], tip: '電風扇、電視機、雪櫃都是電器；木凳是木製家具。' },
    { id: 'lg-14', level: 2, kind: 'odd-text', prompt: '天色忽然變黑，仲聽到隆隆雷聲，出街最應該準備乜？', stimulus: '烏雲密佈 ＋ 雷聲隆隆', answer: '帶雨傘或雨衣', choices: ['帶雨傘或雨衣', '戴太陽眼鏡去沙灘', '只穿背心去放風箏', '去泳池游水'], tip: '烏雲加雷聲代表快要下雷雨，應該帶雨具並留在室內安全地方。' },
    { id: 'lg-15', level: 2, kind: 'odd-text', prompt: '以下四個詞語，邊一個唔係「節日」？', stimulus: '農曆新年・中秋節・聖誕節・星期日', answer: '星期日', choices: ['農曆新年', '中秋節', '聖誕節', '星期日'], tip: '農曆新年、中秋節、聖誕節是一年一度的節日；星期日每星期都有。' },
    { id: 'lg-16', level: 2, kind: 'odd-text', prompt: '以下四位社區幫手，邊一位主要負責保護治安、捉壞人？', stimulus: '警察・醫生・農夫・郵差', answer: '警察', choices: ['警察', '醫生', '農夫', '郵差'], tip: '警察維持治安；醫生治病；農夫種植；郵差送信。' },
    /* Lv.3：P2 圖形／數字規律＋高階邏輯 */
    { id: 'lg-17', level: 3, kind: 'odd-text', prompt: '搵規律：下一個應該係邊個圖形？', stimulus: '🔴 🔵 🔴 🔵 🔴 ❓', answer: '🔵', choices: ['🔵', '🔴', '🟢', '🟡'], tip: '規律是「紅、藍」兩個一組重複，紅之後是藍。' },
    { id: 'lg-18', level: 3, kind: 'odd-text', prompt: '搵規律：下一個應該係邊個圖形？', stimulus: '▲ ● ■ ▲ ● ❓', answer: '■', choices: ['■', '▲', '●', '★'], tip: '規律是「三角、圓形、正方形」三個一組循環。' },
    { id: 'lg-19', level: 3, kind: 'odd-text', prompt: '數字規律：問號應該填咩數？', stimulus: '2 , 4 , 6 , 8 , ❓', answer: '10', choices: ['10', '9', '11', '12'], tip: '每次加 2（雙數遞增）：8 + 2 = 10。' },
    { id: 'lg-20', level: 3, kind: 'odd-text', prompt: '數字規律：問號應該填咩數？', stimulus: '5 , 10 , 15 , 20 , ❓', answer: '25', choices: ['25', '22', '30', '21'], tip: '每次加 5（五個一數）：20 + 5 = 25。' },
    { id: 'lg-21', level: 3, kind: 'odd-text', prompt: '數字規律：問號應該填咩數？', stimulus: '20 , 18 , 16 , 14 , ❓', answer: '12', choices: ['12', '13', '10', '15'], tip: '每次減 2（倒數雙數）：14 - 2 = 12。' },
    { id: 'lg-22', level: 3, kind: 'odd-text', prompt: '四季次序推理：春天 → 夏天 → 秋天 → ❓', stimulus: '春 → 夏 → 秋 → ❓', answer: '冬天', choices: ['冬天', '春天', '秋天', '雨天'], tip: '一年四季順序：春夏秋冬。' },
    { id: 'lg-23', level: 3, kind: 'odd-text', prompt: '以下四個詞語，邊一個係「動作」（唔係物品）？', stimulus: '書包・鉛筆・跑步・橡皮擦', answer: '跑步', choices: ['書包', '鉛筆', '跑步', '橡皮擦'], tip: '跑步是動詞，其他三個都是文具名詞。' },
    { id: 'lg-24', level: 3, kind: 'odd-text', prompt: '推理題：卡卡比禧禧高，禧禧比浠榆高。邊個最高？', stimulus: '卡卡 ＞ 禧禧 ＞ 浠榆', answer: '卡卡', choices: ['卡卡', '禧禧', '浠榆', '一樣高'], tip: '卡卡高過禧禧，而禧禧又高過浠榆，所以卡卡最高！' },
  ];

  /* ───────────────────────── 新 Topic 8：📝 小一二中文語文（量詞・關聯詞・點擊重組句子） ───────────────────────── */

  const ZH_GRAMMAR = [
    /* Lv.1：常用量詞配對（12 題） */
    { id: 'zg-m1', level: 1, kind: 'cloze', prompt: '揀出最啱嘅量詞', stimulus: '一＿＿馬', answer: '匹', choices: ['匹', '條', '朵', '把'], tip: '形容馬匹要用量詞「一匹馬」。' },
    { id: 'zg-m2', level: 1, kind: 'cloze', prompt: '揀出最啱嘅量詞', stimulus: '一＿＿金魚', answer: '條', choices: ['條', '匹', '張', '雙'], tip: '魚類和長形動物多用量詞「一條」。' },
    { id: 'zg-m3', level: 1, kind: 'cloze', prompt: '揀出最啱嘅量詞', stimulus: '一＿＿小花', answer: '朵', choices: ['朵', '輛', '本', '塊'], tip: '花和雲朵都用量詞「一朵」。' },
    { id: 'zg-m4', level: 1, kind: 'cloze', prompt: '揀出最啱嘅量詞', stimulus: '一＿＿雨傘', answer: '把', choices: ['把', '匹', '棵', '條'], tip: '有手柄的用具（雨傘、剪刀、椅子）常用「一把」。' },
    { id: 'zg-m5', level: 1, kind: 'cloze', prompt: '揀出最啱嘅量詞', stimulus: '一＿＿故事書', answer: '本', choices: ['本', '雙', '朵', '輛'], tip: '書本、簿冊用量詞「一本」。' },
    { id: 'zg-m6', level: 1, kind: 'cloze', prompt: '揀出最啱嘅量詞', stimulus: '一＿＿運動鞋', answer: '雙', choices: ['雙', '棵', '張', '把'], tip: '成對出現的物品（鞋、襪、筷子、眼睛）用「一雙」。' },
    { id: 'zg-m7', level: 1, kind: 'cloze', prompt: '揀出最啱嘅量詞', stimulus: '一＿＿電動車', answer: '輛', choices: ['輛', '本', '朵', '條'], tip: '正式書面中文形容車子用「一輛」（口語才說一架）。' },
    { id: 'zg-m8', level: 1, kind: 'cloze', prompt: '揀出最啱嘅量詞', stimulus: '一＿＿大樹', answer: '棵', choices: ['棵', '匹', '雙', '盞'], tip: '植物樹木用量詞「一棵大樹」。' },
    { id: 'zg-m9', level: 1, kind: 'cloze', prompt: '揀出最啱嘅量詞', stimulus: '一＿＿書桌', answer: '張', choices: ['張', '條', '輛', '棵'], tip: '有平面的家具（桌子、床、紙、生日卡）用「一張」。' },
    { id: 'zg-m10', level: 1, kind: 'cloze', prompt: '揀出最啱嘅量詞', stimulus: '一＿＿外套', answer: '件', choices: ['件', '本', '匹', '朵'], tip: '上衣和外套用量詞「一件」。' },
    { id: 'zg-m11', level: 1, kind: 'cloze', prompt: '揀出最啱嘅量詞', stimulus: '一＿＿檯燈', answer: '盞', choices: ['盞', '條', '把', '雙'], tip: '燈具用量詞「一盞燈」。' },
    { id: 'zg-m12', level: 1, kind: 'cloze', prompt: '揀出最啱嘅量詞', stimulus: '一＿＿大象', answer: '頭', choices: ['頭', '朵', '本', '輛'], tip: '大象、牛等大型動物常用「一頭」或「一隻」。' },
    /* Lv.2：P1 動詞與關聯詞填句（10 題） */
    { id: 'zg-c1', level: 2, kind: 'cloze', prompt: '揀出最通順嘅關聯詞', stimulus: '因為外面下大雨，＿＿我們帶了雨傘。', answer: '所以', choices: ['所以', '但是', '如果', '或者'], tip: '「因為……所以……」是一對表示因果關係的關聯詞。' },
    { id: 'zg-c2', level: 2, kind: 'cloze', prompt: '揀出最通順嘅關聯詞', stimulus: '妹妹先洗手，＿＿才坐下來吃蘋果。', answer: '然後', choices: ['然後', '因為', '雖然', '但是'], tip: '「先……然後……」表示事情的先後次序。' },
    { id: 'zg-c3', level: 2, kind: 'cloze', prompt: '揀出最通順嘅關聯詞', stimulus: '這條路雖然很長，＿＿風景十分美麗。', answer: '但是', choices: ['但是', '所以', '然後', '因為'], tip: '「雖然……但是……」表示轉折關係。' },
    { id: 'zg-c4', level: 2, kind: 'cloze', prompt: '揀出最通順嘅關聯詞', stimulus: '卡卡一面唱歌，＿＿開心地拍手。', answer: '一面', choices: ['一面', '所以', '但是', '如果'], tip: '「一面……一面……」表示同時做兩件事。' },
    { id: 'zg-c5', level: 2, kind: 'cloze', prompt: '揀出最啱嘅書面動詞', stimulus: '星期天，爸爸帶我去單車公園＿＿單車。', answer: '踏', choices: ['踏', '穿', '喝', '戴'], tip: '書面中文配搭「踏單車」或「騎單車」。' },
    { id: 'zg-c6', level: 2, kind: 'cloze', prompt: '揀出最啱嘅書面動詞', stimulus: '天冷了，記得＿＿上厚厚的外套才出門。', answer: '穿', choices: ['穿', '戴', '拿', '開'], tip: '衣服鞋襪用「穿」，帽子眼鏡手套才用「戴」。' },
    { id: 'zg-c7', level: 2, kind: 'cloze', prompt: '揀出最啱嘅書面動詞', stimulus: '坐上單車前，必須先＿＿好頭盔保護自己。', answer: '戴', choices: ['戴', '穿', '寫', '掃'], tip: '頭盔、帽子、圍巾戴在頭頸上，要用「戴」。' },
    { id: 'zg-c8', level: 2, kind: 'cloze', prompt: '揀出最通順嘅關聯詞', stimulus: '＿＿明天天氣晴朗，我們便去海灘玩沙。', answer: '如果', choices: ['如果', '所以', '但是', '然後'], tip: '「如果……便……」表示假設條件。' },
    { id: 'zg-c9', level: 2, kind: 'cloze', prompt: '揀出最通順嘅關聯詞', stimulus: '課室裏不但很整齊，＿＿非常明亮。', answer: '而且', choices: ['而且', '但是', '如果', '或者'], tip: '「不但……而且……」表示更進一步的意思。' },
    { id: 'zg-c10', level: 2, kind: 'cloze', prompt: '揀出最啱嘅書面詞語', stimulus: '媽媽在廚房裏認真地＿＿香噴噴的晚飯。', answer: '煮', choices: ['煮', '看', '跳', '讀'], tip: '配搭「煮晚飯」最準確通順。' },
    /* Lv.3：P2 點擊式重組句子（10 題，無拖曳） */
    { id: 'zg-r1', level: 3, kind: 'reorder', prompt: '按次序點擊詞磚，砌出完整通順嘅句子', parts: ['星期日，', '爸爸帶我', '去公園', '踏單車。'], tip: '先說時間「星期日，」，再說人物「爸爸帶我」，最後說地點和動作。' },
    { id: 'zg-r2', level: 3, kind: 'reorder', prompt: '按次序點擊詞磚，砌出完整通順嘅句子', parts: ['卡卡', '在圖書館裏', '安靜地', '看故事書。'], tip: '次序：誰 → 在哪裏 → 怎樣地 → 做什麼。' },
    { id: 'zg-r3', level: 3, kind: 'reorder', prompt: '按次序點擊詞磚，砌出完整通順嘅句子', parts: ['因為下雨了，', '所以我們', '撐起雨傘', '慢慢走路。'], tip: '先「因為……」，再「所以……」。' },
    { id: 'zg-r4', level: 3, kind: 'reorder', prompt: '按次序點擊詞磚，砌出完整通順嘅句子', parts: ['可愛的小鳥', '在碧綠的', '大樹上', '快樂地唱歌。'], tip: '主語「可愛的小鳥」→ 地點「在碧綠的大樹上」→ 動作「快樂地唱歌。」。' },
    { id: 'zg-r5', level: 3, kind: 'reorder', prompt: '按次序點擊詞磚，砌出完整通順嘅句子', parts: ['早上起床後，', '我先刷牙，', '然後吃', '營養早餐。'], tip: '時間「早上起床後，」→ 先做什麼 → 然後做什麼。' },
    { id: 'zg-r6', level: 3, kind: 'reorder', prompt: '按次序點擊詞磚，砌出完整通順嘅句子', parts: ['同學們', '排好隊伍，', '有禮貌地', '走進課室。'], tip: '主語「同學們」→ 動作一「排好隊伍，」→ 怎樣地走進課室。' },
    { id: 'zg-r7', level: 3, kind: 'reorder', prompt: '按次序點擊詞磚，砌出完整通順嘅句子', parts: ['晚上，', '五顏六色的', '煙花在夜空中', '亮起來。'], tip: '時間「晚上，」→ 形容詞「五顏六色的」→ 主語地點 → 動作。' },
    { id: 'zg-r8', level: 3, kind: 'reorder', prompt: '按次序點擊詞磚，砌出完整通順嘅句子', parts: ['弟弟把', '散落的積木', '一個一個', '放回盒裏。'], tip: '「把」字句：誰把什麼 → 怎樣 → 放到哪裏。' },
  ];

  /* ───────────────────────── 新 Topic 9：💬 P1–P2 英文句式與問答（Lv.1–3） ───────────────────────── */

  const EN_GRAMMAR = [
    /* Lv.1：方位介詞 Prepositions（配精細 SVG）＋ a / an（12 題） */
    { id: 'eg-p1', level: 1, kind: 'prep', art: 'prepIn', prompt: 'Where is the cat?', sentence: 'The cat is ____ the box.', answer: 'in', choices: ['in', 'on', 'under', 'behind'], tip: 'in = 在……裏面（貓咪坐在盒子裏）。' },
    { id: 'eg-p2', level: 1, kind: 'prep', art: 'prepOn', prompt: 'Where is the cat?', sentence: 'The cat is ____ the box.', answer: 'on', choices: ['on', 'in', 'under', 'between'], tip: 'on = 在……上面（貓咪坐在盒子頂）。' },
    { id: 'eg-p3', level: 1, kind: 'prep', art: 'prepUnder', prompt: 'Where is the cat?', sentence: 'The cat is ____ the table.', answer: 'under', choices: ['under', 'on', 'in', 'between'], tip: 'under = 在……下面（貓咪在桌子底下）。' },
    { id: 'eg-p4', level: 1, kind: 'prep', art: 'prepNextTo', prompt: 'Where is the cat?', sentence: 'The cat is ____ the box.', answer: 'next to', choices: ['next to', 'in', 'under', 'between'], tip: 'next to = 在……旁邊。' },
    { id: 'eg-p5', level: 1, kind: 'prep', art: 'prepBehind', prompt: 'Where is the cat?', sentence: 'The cat is ____ the box.', answer: 'behind', choices: ['behind', 'on', 'under', 'between'], tip: 'behind = 在……後面（躲在盒子後面探頭）。' },
    { id: 'eg-p6', level: 1, kind: 'prep', art: 'prepBetween', prompt: 'Where is the cat?', sentence: 'The cat is ____ the two boxes.', answer: 'between', choices: ['between', 'in', 'on', 'under'], tip: 'between = 在兩個東西中間。' },
    { id: 'eg-a1', level: 1, kind: 'en-cloze', prompt: 'Choose "a" or "an"', sentence: 'I eat ____ apple every day.', answer: 'an', choices: ['an', 'a'], tip: 'apple 以母音 a 開頭，前面要用 an！' },
    { id: 'eg-a2', level: 1, kind: 'en-cloze', prompt: 'Choose "a" or "an"', sentence: 'Look! That is ____ elephant.', answer: 'an', choices: ['an', 'a'], tip: 'elephant 以母音 e 開頭，要用 an elephant。' },
    { id: 'eg-a3', level: 1, kind: 'en-cloze', prompt: 'Choose "a" or "an"', sentence: 'Take ____ umbrella on rainy days.', answer: 'an', choices: ['an', 'a'], tip: 'umbrella 以母音 u 讀音開頭，要用 an umbrella。' },
    { id: 'eg-a4', level: 1, kind: 'en-cloze', prompt: 'Choose "a" or "an"', sentence: 'Karl has ____ yellow robot.', answer: 'a', choices: ['a', 'an'], tip: 'yellow 以子音 y 開頭，要用 a yellow robot。' },
    { id: 'eg-a5', level: 1, kind: 'en-cloze', prompt: 'Choose "a" or "an"', sentence: 'She peels ____ sweet orange.', answer: 'a', choices: ['a', 'an'], tip: '緊貼在空格後的是 sweet（子音 s 開頭），所以用 a sweet orange！' },
    { id: 'eg-a6', level: 1, kind: 'en-cloze', prompt: 'Choose "a" or "an"', sentence: 'There is ____ orange on the plate.', answer: 'an', choices: ['an', 'a'], tip: 'orange 以母音 o 開頭，要用 an orange。' },
    /* Lv.2：面試高頻 Wh- Questions ＋ is/are ＋ 單複數（10 題） */
    { id: 'eg-w1', level: 2, kind: 'en-cloze', prompt: 'Answer the interview question!', sentence: 'Where do you go to borrow books?', answer: 'To the library.', choices: ['To the library.', 'To the airport.', 'To the hospital.', 'To the kitchen.'], tip: 'Where 問地點：借書去 library（圖書館）。' },
    { id: 'eg-w2', level: 2, kind: 'en-cloze', prompt: 'Answer the interview question!', sentence: 'Who helps sick people in a hospital?', answer: 'A doctor.', choices: ['A doctor.', 'A pilot.', 'A farmer.', 'A postman.'], tip: 'Who 問人物：在醫院醫病的是 doctor（醫生）。' },
    { id: 'eg-w3', level: 2, kind: 'en-cloze', prompt: 'Answer the interview question!', sentence: 'When do we see the moon and stars?', answer: 'At night.', choices: ['At night.', 'At noon.', 'In the morning.', 'In the afternoon.'], tip: 'When 問時間：月亮星星在晚上（at night）出現。' },
    { id: 'eg-w4', level: 2, kind: 'en-cloze', prompt: 'Answer the interview question!', sentence: 'How many legs does a dog have?', answer: 'Four legs.', choices: ['Four legs.', 'Two legs.', 'Six legs.', 'Eight legs.'], tip: 'How many 問數量：小狗有四條腿。' },
    { id: 'eg-w5', level: 2, kind: 'en-cloze', prompt: 'Choose the right verb', sentence: 'The red apples ____ sweet and crunchy.', answer: 'are', choices: ['are', 'is', 'am', 'be'], tip: 'apples 是複數（多過一個），配 are！' },
    { id: 'eg-w6', level: 2, kind: 'en-cloze', prompt: 'Choose the right verb', sentence: 'My little sister ____ sleeping now.', answer: 'is', choices: ['is', 'are', 'am', 'were'], tip: 'My little sister 是一個人（單數），配 is。' },
    { id: 'eg-w7', level: 2, kind: 'en-cloze', prompt: 'Choose the right plural word', sentence: 'I brush my ____ every morning and night.', answer: 'teeth', choices: ['teeth', 'tooth', 'foots', 'foot'], tip: '牙齒的複數不規則：tooth → teeth！' },
    { id: 'eg-w8', level: 2, kind: 'en-cloze', prompt: 'Choose the right plural word', sentence: 'Karl puts socks on both of his ____.', answer: 'feet', choices: ['feet', 'foot', 'tooth', 'hand'], tip: '腳的複數不規則：foot → feet！' },
    { id: 'eg-w9', level: 2, kind: 'en-cloze', prompt: 'Choose the right Wh- word', sentence: '____ is your favorite fruit? — Mango!', answer: 'What', choices: ['What', 'Who', 'Where', 'When'], tip: '問「什麼」用 What。' },
    { id: 'eg-w10', level: 2, kind: 'en-cloze', prompt: 'Choose the right Wh- word', sentence: '____ do you live? — I live in Hong Kong.', answer: 'Where', choices: ['Where', 'Who', 'What', 'When'], tip: '問「哪裏」用 Where。' },
    /* Lv.3：P2 英文時態、代名詞與語境理解（10 題） */
    { id: 'eg-t1', level: 3, kind: 'en-cloze', prompt: 'Present Continuous（現在進行式）', sentence: 'Look! The kids are ____ in the pool.', answer: 'swimming', choices: ['swimming', 'swim', 'swam', 'swims'], tip: 'Look! ＋ are 後面要用動詞 -ing：swimming。' },
    { id: 'eg-t2', level: 3, kind: 'en-cloze', prompt: 'Past Simple（過去式）', sentence: 'Yesterday, Karl and Dad ____ to the zoo.', answer: 'went', choices: ['went', 'go', 'going', 'goes'], tip: 'Yesterday（昨天）用過去式：go → went！' },
    { id: 'eg-t3', level: 3, kind: 'en-cloze', prompt: 'Past Simple（過去式）', sentence: 'Last Sunday, we ____ yummy pizza together.', answer: 'ate', choices: ['ate', 'eat', 'eating', 'eats'], tip: 'Last Sunday（上星期日）用過去式：eat → ate！' },
    { id: 'eg-t4', level: 3, kind: 'en-cloze', prompt: 'Pronouns（代名詞）', sentence: 'This is Auntie Lily. ____ gave Karl a yellow robot.', answer: 'She', choices: ['She', 'He', 'It', 'They'], tip: 'Auntie Lily 是女士，代名詞用 She。' },
    { id: 'eg-t5', level: 3, kind: 'en-cloze', prompt: 'Pronouns（代名詞）', sentence: 'Karl and HeiHei are friends. ____ play blocks together.', answer: 'They', choices: ['They', 'He', 'She', 'It'], tip: '兩個人（Karl and HeiHei）要用複數代名詞 They。' },
    { id: 'eg-t6', level: 3, kind: 'en-cloze', prompt: 'Opposites in Context', sentence: 'Ice cream is cold, but hot soup is ____.', answer: 'warm', choices: ['warm', 'freezing', 'snowy', 'dark'], tip: 'but 表示對比：雪糕冰冷，湯則是溫暖（warm）。' },
    { id: 'eg-t7', level: 3, kind: 'en-cloze', prompt: 'Everyday Politeness', sentence: 'When someone gives you a gift, you say "____!"', answer: 'Thank you', choices: ['Thank you', 'Excuse me', 'Good night', 'See you'], tip: '收到禮物要有禮貌說 Thank you!。' },
    { id: 'eg-t8', level: 3, kind: 'en-cloze', prompt: 'Mini Reading', sentence: 'Tom has 3 red apples and 2 green apples. How many apples does he have?', answer: 'Five', choices: ['Five', 'Four', 'Six', 'Three'], tip: '3 + 2 = 5（Five apples）。' },
    { id: 'eg-t9', level: 3, kind: 'en-cloze', prompt: 'Conjunctions（連接詞）', sentence: 'I wanted to play outside, ____ it started to rain.', answer: 'but', choices: ['but', 'and', 'or', 'so'], tip: '想出去玩，卻開始下雨（轉折），用 but。' },
    { id: 'eg-t10', level: 3, kind: 'en-cloze', prompt: 'Present Simple（第三身單數）', sentence: 'Every morning, Karl ____ his teeth before breakfast.', answer: 'brushes', choices: ['brushes', 'brush', 'brushing', 'brushed'], tip: 'Every morning（每天習慣）＋單數主語 Karl → brushes。' },
  ];

  /* ───────────────────────── 單元牆（9 大單元，保留原本 6 個 id 與 modeKey） ───────────────────────── */

  const UNITS = [
    {
      id: 'flags',
      modeKey: 'interview-prep-flags',
      group: '常識',
      title: '國旗・區旗與世界視野',
      detail: '18 面旗＋世界地標與首都（Lv.1–3）',
      icon: '🏳️',
    },
    {
      id: 'places',
      modeKey: 'interview-prep-places',
      group: '常識',
      title: '國家・城市・香港地理',
      detail: '30 地名分類＋香港四區＋首都配對',
      icon: '🌍',
    },
    {
      id: 'opposites',
      modeKey: 'interview-prep-opposites',
      group: '中文',
      title: '反義詞・近義詞',
      detail: '連線配對＋雙字詞＋句子語境選詞',
      icon: '↔️',
    },
    {
      id: 'colors',
      modeKey: 'interview-prep-colors',
      group: '中文',
      title: '顏色與描寫詞',
      detail: '14 色認字＋雪白／碧綠／蔚藍配搭',
      icon: '🎨',
    },
    {
      id: 'animals',
      modeKey: 'interview-prep-animals',
      group: '中文',
      title: '動物・部首與分類',
      detail: '36 動物認字＋虫／犭／鳥部首＋科普',
      icon: '🐾',
    },
    {
      id: 'english',
      modeKey: 'interview-prep-english',
      group: '英文',
      title: '英文詞彙・句子與猜謎',
      detail: '18 主題睇字認圖＋P1 填句＋P2 猜謎',
      icon: '🔤',
    },
    {
      id: 'logic',
      modeKey: 'interview-prep-logic',
      group: '思維・新',
      title: '思維邏輯王牌',
      detail: '找不同類・生活推理・圖形與數字規律',
      icon: '🧠',
    },
    {
      id: 'zh-grammar',
      modeKey: 'interview-prep-zh-grammar',
      group: '中文・小一二',
      title: '中文量詞與重組句子',
      detail: '精準量詞・關聯詞・點擊砌完整句',
      icon: '📝',
    },
    {
      id: 'en-grammar',
      modeKey: 'interview-prep-en-grammar',
      group: '英文・小一二',
      title: 'P1–P2 英文句式與問答',
      detail: '方位介詞・Wh- 面試問答・a/an 與時態',
      icon: '💬',
    },
  ];

  global.KAKA_INTERVIEW_PREP = {
    FLAGS,
    FLAG_LANDMARKS,
    PLACES,
    HK_DISTRICTS,
    CAPITAL_QUIZ,
    OPPOSITES,
    SYNONYMS,
    OPPOSITE_CLOZE,
    ZH_COLORS,
    COLOR_PHRASES,
    ANIMALS,
    ANIMAL_RADICALS,
    ANIMAL_CLASSES,
    EN_THEMES,
    EN_SENTENCES,
    EN_RIDDLES,
    LOGIC,
    ZH_GRAMMAR,
    EN_GRAMMAR,
    UNITS,
    FLAG_SVG,
    ART,
  };
})(window);
