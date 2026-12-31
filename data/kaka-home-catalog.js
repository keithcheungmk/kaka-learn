/* 卡卡之家（虛擬屋企）商品、房間、插槽、換裝與跨科成就徽章資料 + 繪本風互動 SVG */
(() => {
  'use strict';

  const ROOMS = [
    {
      id: 'living',
      name: '客廳',
      icon: '🛋️',
      cost: 0,
      bg: 'assets/kaka-home/room-living.webp',
      greet: '歡迎返到溫馨客廳！可以睇電視、坐梳化同掛徽章呀。',
      avatarPos: { left: 48, bottom: 10 },
      slots: [
        { id: 'wallTop', label: '牆頂電器位', accept: ['wall-top'], left: 50, top: 18, width: 19, z: 4 },
        { id: 'wallLeft', label: '左牆掛飾', accept: ['wall-decor', 'badge'], left: 32, top: 25, width: 10.5, z: 4 },
        { id: 'badge1', label: '徽章位 1', accept: ['badge', 'wall-decor'], left: 66, top: 27, width: 10.5, z: 4 },
        { id: 'badge2', label: '徽章位 2', accept: ['badge', 'wall-decor'], left: 78, top: 27, width: 10.5, z: 4 },
        { id: 'tv', label: '影音／書架位', accept: ['media', 'shelf'], left: 34, top: 58, width: 21, z: 5 },
        { id: 'sofa', label: '大梳化位', accept: ['sofa'], left: 66, top: 61, width: 27, z: 6 },
        { id: 'sideLeft', label: '窗邊擺設', accept: ['side', 'appliance-small', 'decor-floor'], left: 17, top: 67, width: 12.5, z: 7 },
        { id: 'sideRight', label: '右邊角落', accept: ['side', 'appliance-small', 'decor-floor'], left: 87, top: 68, width: 12.5, z: 7 },
        { id: 'rug', label: '客廳地氈', accept: ['rug'], left: 50, top: 84, width: 34, z: 2 },
      ],
    },
    {
      id: 'bedroom',
      name: '睡房',
      icon: '🛏️',
      cost: 10,
      bg: 'assets/kaka-home/room-bedroom.webp',
      greet: '呢度係卡卡嘅夢幻睡房！試下放張消防車床同小熊檯燈啦！',
      avatarPos: { left: 29, bottom: 10 },
      slots: [
        { id: 'wallTop', label: '牆頂電器位', accept: ['wall-top'], left: 52, top: 18, width: 19, z: 4 },
        { id: 'badge1', label: '徽章位 1', accept: ['badge', 'wall-decor'], left: 36, top: 28, width: 10.5, z: 4 },
        { id: 'badge2', label: '徽章位 2', accept: ['badge', 'wall-decor'], left: 72, top: 28, width: 10.5, z: 4 },
        { id: 'bed', label: '大床位', accept: ['bed'], left: 64, top: 63, width: 29, z: 6 },
        { id: 'desk', label: '書枱／書架位', accept: ['desk', 'shelf'], left: 38, top: 60, width: 20, z: 5 },
        { id: 'sideRight', label: '床頭燈位', accept: ['side', 'appliance-small', 'decor-floor'], left: 86, top: 68, width: 12.5, z: 7 },
        { id: 'sideLeft', label: '窗邊玩具位', accept: ['side', 'decor-floor', 'appliance-small'], left: 16, top: 69, width: 12.5, z: 7 },
        { id: 'rug', label: '睡房地氈', accept: ['rug'], left: 48, top: 84, width: 34, z: 2 },
      ],
    },
    {
      id: 'kitchen',
      name: '廚房',
      icon: '🍳',
      cost: 15,
      bg: 'assets/kaka-home/room-kitchen.webp',
      greet: '歡迎嚟到香噴噴嘅廚房！可以擺雪櫃、焗爐同圓圓飯枱呀！',
      avatarPos: { left: 74, bottom: 10 },
      slots: [
        { id: 'wallTop', label: '牆頂位', accept: ['wall-top', 'wall-decor'], left: 48, top: 18, width: 18, z: 4 },
        { id: 'badge1', label: '徽章位 1', accept: ['badge', 'wall-decor'], left: 32, top: 28, width: 10.5, z: 4 },
        { id: 'badge2', label: '徽章位 2', accept: ['badge', 'wall-decor'], left: 64, top: 28, width: 10.5, z: 4 },
        { id: 'fridge', label: '雪櫃位', accept: ['fridge'], left: 26, top: 56, width: 16, z: 6 },
        { id: 'counter', label: '廚櫃／焗爐位', accept: ['kitchen-counter', 'shelf'], left: 49, top: 59, width: 22, z: 5 },
        { id: 'dining', label: '飯枱位', accept: ['dining', 'desk'], left: 49, top: 78, width: 25, z: 7 },
        { id: 'sideRight', label: '角落電器位', accept: ['side', 'appliance-small', 'decor-floor'], left: 67, top: 65, width: 12.5, z: 6 },
      ],
    },
    {
      id: 'playroom',
      name: '收藏室',
      icon: '🏆',
      cost: 20,
      bg: 'assets/kaka-home/room-playroom.webp',
      greet: '呢度係夢想收藏室！可以擺滿工程車、積木城堡同全部個人徽章！',
      avatarPos: { left: 48, bottom: 10 },
      slots: [
        { id: 'badge1', label: '榮譽牆 1', accept: ['badge', 'wall-decor'], left: 25, top: 26, width: 10.5, z: 4 },
        { id: 'badge2', label: '榮譽牆 2', accept: ['badge', 'wall-decor'], left: 39, top: 26, width: 10.5, z: 4 },
        { id: 'badge3', label: '榮譽牆 3', accept: ['badge', 'wall-decor'], left: 53, top: 26, width: 10.5, z: 4 },
        { id: 'badge4', label: '榮譽牆 4', accept: ['badge', 'wall-decor'], left: 67, top: 26, width: 10.5, z: 4 },
        { id: 'shelf', label: '展示書架', accept: ['shelf', 'media'], left: 28, top: 58, width: 21, z: 5 },
        { id: 'sofa', label: '休息位', accept: ['sofa', 'desk'], left: 66, top: 61, width: 25, z: 6 },
        { id: 'toyLeft', label: '玩具展示 1', accept: ['decor-floor', 'side', 'appliance-small'], left: 17, top: 71, width: 14, z: 7 },
        { id: 'toyRight', label: '玩具展示 2', accept: ['decor-floor', 'side', 'appliance-small'], left: 82, top: 71, width: 14, z: 7 },
        { id: 'rug', label: '遊戲地氈', accept: ['rug'], left: 48, top: 84, width: 34, z: 2 },
      ],
    },
  ];

  const OUTFITS = [
    {
      id: 'daily',
      name: '日常清爽裝',
      cost: 0,
      say: '着住平時最舒服嘅衫，精神爽利！',
      svg: '',
    },
    {
      id: 'firefighter',
      name: '消防小隊長帽',
      cost: 6,
      say: '戴上消防隊長頭盔，隨時準備出發救火！',
      svg: `<svg viewBox="0 0 120 76" class="outfit-svg"><path d="M12 56 Q60 68 108 56 L102 48 Q60 56 18 48 Z" fill="#c62828" stroke="#7f1d1d" stroke-width="3"/><path d="M24 50 C24 18 42 8 60 8 C78 8 96 18 96 50 Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="3"/><path d="M52 10 L68 10 L65 44 L55 44 Z" fill="#f87171" opacity=".55"/><path d="M46 28 L60 22 L74 28 L71 44 L60 49 L49 44 Z" fill="#fbbf24" stroke="#92400e" stroke-width="2.5"/><text x="60" y="40" text-anchor="middle" font-size="14" font-weight="900" fill="#7f1d1d">★</text></svg>`,
    },
    {
      id: 'chef',
      name: '小小廚師帽',
      cost: 6,
      say: '今日做小小廚師，一齊搓薄餅同整蛋糕！',
      svg: `<svg viewBox="0 0 120 84" class="outfit-svg"><path d="M32 48 C18 46 14 28 28 22 C32 8 52 6 60 14 C68 6 88 8 92 22 C106 28 102 46 88 48 Z" fill="#fffdf8" stroke="#cbd5e1" stroke-width="3"/><rect x="30" y="46" width="60" height="22" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="3"/><rect x="30" y="58" width="60" height="7" fill="#ef4444"/><line x1="45" y1="22" x2="45" y2="44" stroke="#e2e8f0" stroke-width="3" stroke-linecap="round"/><line x1="60" y1="18" x2="60" y2="44" stroke="#e2e8f0" stroke-width="3" stroke-linecap="round"/><line x1="75" y1="22" x2="75" y2="44" stroke="#e2e8f0" stroke-width="3" stroke-linecap="round"/></svg>`,
    },
    {
      id: 'pajama',
      name: '星星睡帽',
      cost: 5,
      say: '戴好星星睡帽，夜晚聽完故事乖乖瞓覺！',
      svg: `<svg viewBox="0 0 120 82" class="outfit-svg"><path d="M24 58 C26 24 52 10 80 14 C96 17 104 28 106 42 C96 36 86 38 82 54 Z" fill="#3b82f6" stroke="#1e3a8a" stroke-width="3"/><rect x="20" y="52" width="68" height="16" rx="8" fill="#fef3c7" stroke="#b45309" stroke-width="2.5"/><circle cx="107" cy="43" r="9" fill="#fef3c7" stroke="#b45309" stroke-width="2.5"/><text x="48" y="40" font-size="16" fill="#fde047">★</text><text x="68" y="31" font-size="11" fill="#fde047">✦</text></svg>`,
    },
  ];

  // 24 件傢俬、電器、擺設 + 8 個跨科成就徽章
  const ITEMS = [
    // ── 傢俬 Furniture ──
    {
      id: 'sofa-warm',
      name: '奶油小梳化',
      category: 'furniture',
      slotType: 'sofa',
      cost: 0,
      interactive: true,
      say: '張奶油梳化軟綿綿，坐喺度睇圖書最舒服！',
      svg: `<svg viewBox="0 0 220 130"><defs><linearGradient id="g-sofa-warm-seat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0cf"/><stop offset="1" stop-color="#f4d49a"/></linearGradient><linearGradient id="g-sofa-warm-back" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9e4b8"/><stop offset="1" stop-color="#eec987"/></linearGradient></defs><ellipse cx="110" cy="116" rx="92" ry="10" fill="rgba(60,40,20,0.16)"/><rect x="34" y="102" width="12" height="14" rx="4" fill="#a16207"/><rect x="174" y="102" width="12" height="14" rx="4" fill="#a16207"/><rect x="24" y="34" width="172" height="62" rx="22" fill="url(#g-sofa-warm-back)" stroke="#b45309" stroke-width="3.5"/><rect x="32" y="58" width="156" height="46" rx="16" fill="url(#g-sofa-warm-seat)" stroke="#b45309" stroke-width="3.5"/><rect x="14" y="54" width="28" height="50" rx="14" fill="#f3d096" stroke="#b45309" stroke-width="3.5"/><rect x="178" y="54" width="28" height="50" rx="14" fill="#f3d096" stroke="#b45309" stroke-width="3.5"/><rect x="48" y="42" width="34" height="28" rx="9" transform="rotate(-8 65 56)" fill="#fb923c" stroke="#9a3412" stroke-width="2.5"/><rect x="138" y="42" width="34" height="28" rx="9" transform="rotate(8 155 56)" fill="#38bdf8" stroke="#0369a1" stroke-width="2.5"/><line x1="110" y1="62" x2="110" y2="100" stroke="#d97706" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="70" cy="43" rx="18" ry="7" fill="#fff7df" opacity=".55"/></svg>`,
    },
    {
      id: 'sofa-rainbow',
      name: '彩虹雲朵梳化',
      category: 'furniture',
      slotType: 'sofa',
      cost: 8,
      interactive: true,
      say: '哇！彩虹雲朵梳化彈下彈下，好似坐喺雲上面！',
      svg: `<svg viewBox="0 0 220 130"><ellipse cx="110" cy="116" rx="94" ry="10" fill="rgba(60,40,20,0.16)"/><rect x="34" y="102" width="12" height="14" rx="4" fill="#d97706"/><rect x="174" y="102" width="12" height="14" rx="4" fill="#d97706"/><path d="M26 70 C24 38 48 24 72 34 C86 18 134 18 148 34 C172 24 196 38 194 70 Z" fill="#fef08a" stroke="#ca8a04" stroke-width="3.5"/><rect x="26" y="60" width="168" height="44" rx="18" fill="#ffffff" stroke="#3b82f6" stroke-width="3.5"/><path d="M40 72 Q110 56 180 72" fill="none" stroke="#f43f5e" stroke-width="6" stroke-linecap="round"/><path d="M44 82 Q110 68 176 82" fill="none" stroke="#fb923c" stroke-width="6" stroke-linecap="round"/><path d="M48 92 Q110 80 172 92" fill="none" stroke="#38bdf8" stroke-width="6" stroke-linecap="round"/><circle cx="24" cy="78" r="18" fill="#fed7aa" stroke="#ea580c" stroke-width="3"/><circle cx="196" cy="78" r="18" fill="#bae6fd" stroke="#0284c7" stroke-width="3"/></svg>`,
    },
    {
      id: 'rug-sun',
      name: '太陽花地氈',
      category: 'furniture',
      slotType: 'rug',
      cost: 0,
      interactive: false,
      say: '暖笠笠嘅太陽花地氈，踩上去好舒服！',
      svg: `<svg viewBox="0 0 260 90"><defs><radialGradient id="g-rug-sun" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#fff7d6"/><stop offset=".62" stop-color="#fde68a"/><stop offset="1" stop-color="#f59e0b"/></radialGradient></defs><ellipse cx="130" cy="52" rx="118" ry="31" fill="rgba(90,55,10,0.14)"/><ellipse cx="130" cy="48" rx="116" ry="34" fill="url(#g-rug-sun)" stroke="#d97706" stroke-width="3.5"/><ellipse cx="130" cy="48" rx="92" ry="25" fill="#fef3c7" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="10 6"/><ellipse cx="130" cy="48" rx="52" ry="15" fill="#fbbf24"/><circle cx="116" cy="46" r="3.5" fill="#78350f"/><circle cx="144" cy="46" r="3.5" fill="#78350f"/><path d="M122 53 Q130 58 138 53" fill="none" stroke="#78350f" stroke-width="2.5" stroke-linecap="round"/><path d="M96 34 Q130 26 164 34" fill="none" stroke="#fffbeb" stroke-width="4" opacity=".45" stroke-linecap="round"/></svg>`,
    },
    {
      id: 'rug-road',
      name: '城市馬路地氈',
      category: 'furniture',
      slotType: 'rug',
      cost: 6,
      interactive: true,
      say: '嘟嘟！喺城市馬路地氈上面可以推消防車同工程車！',
      svg: `<svg viewBox="0 0 260 92"><rect x="14" y="14" width="232" height="66" rx="22" fill="#86efac" stroke="#15803d" stroke-width="3.5"/><path d="M36 47 C36 26 224 26 224 47 C224 68 36 68 36 47 Z" fill="none" stroke="#475569" stroke-width="18"/><path d="M36 47 C36 26 224 26 224 47 C224 68 36 68 36 47 Z" fill="none" stroke="#fef08a" stroke-width="2.5" stroke-dasharray="10 8"/><rect x="108" y="37" width="44" height="20" rx="8" fill="#60a5fa"/><circle cx="52" cy="47" r="6" fill="#ef4444"/><circle cx="206" cy="47" r="6" fill="#f59e0b"/></svg>`,
    },
    {
      id: 'bed-cloud',
      name: '星星雲朵床',
      category: 'furniture',
      slotType: 'bed',
      cost: 8,
      interactive: true,
      say: '星星雲朵床好暖呀，每晚都有個甜夢！',
      svg: `<svg viewBox="0 0 240 140"><defs><linearGradient id="g-bed-cloud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfdbfe"/><stop offset="1" stop-color="#60a5fa"/></linearGradient></defs><ellipse cx="120" cy="126" rx="102" ry="10" fill="rgba(50,40,30,0.16)"/><rect x="20" y="34" width="26" height="86" rx="10" fill="#fde68a" stroke="#b45309" stroke-width="3.5"/><rect x="196" y="64" width="22" height="56" rx="9" fill="#fde68a" stroke="#b45309" stroke-width="3.5"/><rect x="38" y="72" width="166" height="44" rx="12" fill="#f59e0b" stroke="#b45309" stroke-width="3.5"/><rect x="44" y="56" width="52" height="24" rx="11" fill="#ffffff" stroke="#93c5fd" stroke-width="3"/><path d="M72 60 L204 60 L204 102 L72 102 C64 88 64 72 72 60 Z" fill="url(#g-bed-cloud)" stroke="#1d4ed8" stroke-width="3.5"/><ellipse cx="112" cy="66" rx="36" ry="8" fill="#dbeafe" opacity=".5"/><text x="115" y="88" font-size="22" fill="#fef08a">★</text><text x="155" y="82" font-size="16" fill="#fef08a">✦</text><text x="174" y="96" font-size="14" fill="#ffffff">☁</text></svg>`,
    },
    {
      id: 'bed-firetruck',
      name: '消防車造型床',
      category: 'furniture',
      slotType: 'bed',
      cost: 14,
      interactive: true,
      say: '嗚哇嗚哇！卡卡嘅超級消防車床，閃燈出發！',
      svg: `<svg viewBox="0 0 250 145"><ellipse cx="125" cy="132" rx="106" ry="10" fill="rgba(50,30,20,0.18)"/><rect x="24" y="42" width="150" height="72" rx="14" fill="#ef4444" stroke="#991b1b" stroke-width="3.5"/><path d="M168 48 L214 48 L228 76 L228 114 L168 114 Z" fill="#dc2626" stroke="#991b1b" stroke-width="3.5"/><path d="M176 58 L206 58 L216 78 L176 78 Z" fill="#bae6fd" stroke="#0369a1" stroke-width="2.5"/><rect class="fx-beacon" x="184" y="34" width="18" height="14" rx="6" fill="#fbbf24" stroke="#92400e" stroke-width="2.5"/><rect x="34" y="54" width="128" height="26" rx="10" fill="#fef9c3" stroke="#ca8a04" stroke-width="2.5"/><rect x="40" y="44" width="38" height="18" rx="8" fill="#ffffff" stroke="#94a3b8" stroke-width="2"/><rect x="44" y="88" width="114" height="12" rx="5" fill="#fde047"/><circle cx="66" cy="116" r="18" fill="#1e293b" stroke="#0f172a" stroke-width="3"/><circle cx="66" cy="116" r="8" fill="#e2e8f0"/><circle cx="192" cy="116" r="18" fill="#1e293b" stroke="#0f172a" stroke-width="3"/><circle cx="192" cy="116" r="8" fill="#e2e8f0"/></svg>`,
    },
    {
      id: 'desk-study',
      name: '原木小書枱',
      category: 'furniture',
      slotType: 'desk',
      cost: 7,
      interactive: true,
      say: '喺原木小書枱畫畫同寫字，好專心呀！',
      svg: `<svg viewBox="0 0 180 130"><ellipse cx="90" cy="118" rx="76" ry="8" fill="rgba(60,40,20,0.14)"/><rect x="26" y="64" width="12" height="54" rx="4" fill="#b45309"/><rect x="142" y="64" width="12" height="54" rx="4" fill="#b45309"/><rect x="16" y="52" width="148" height="18" rx="7" fill="#fcd34d" stroke="#b45309" stroke-width="3.5"/><rect x="106" y="70" width="44" height="32" rx="6" fill="#fde68a" stroke="#b45309" stroke-width="3"/><circle cx="128" cy="86" r="4" fill="#92400e"/><rect x="34" y="34" width="36" height="18" rx="4" fill="#60a5fa" stroke="#1d4ed8" stroke-width="2.5"/><rect x="42" y="24" width="28" height="12" rx="3" fill="#f87171" stroke="#b91c1c" stroke-width="2"/><rect x="120" y="30" width="16" height="22" rx="4" fill="#34d399" stroke="#047857" stroke-width="2.5"/><line x1="125" y1="20" x2="126" y2="30" stroke="#f59e0b" stroke-width="3.5" stroke-linecap="round"/><line x1="132" y1="22" x2="131" y2="30" stroke="#ef4444" stroke-width="3.5" stroke-linecap="round"/></svg>`,
    },
    {
      id: 'bookshelf-tree',
      name: '大樹故事書架',
      category: 'furniture',
      slotType: 'shelf',
      cost: 9,
      interactive: true,
      say: '大樹書架擺滿晒卡卡嘅日記故事同分級讀本！',
      svg: `<svg viewBox="0 0 170 160"><ellipse cx="85" cy="148" rx="68" ry="9" fill="rgba(60,40,20,0.16)"/><rect x="24" y="22" width="122" height="124" rx="16" fill="#f5c98b" stroke="#92400e" stroke-width="3.5"/><rect x="34" y="34" width="102" height="30" rx="6" fill="#fef3c7"/><rect x="34" y="72" width="102" height="30" rx="6" fill="#fef3c7"/><rect x="34" y="110" width="102" height="26" rx="6" fill="#fef3c7"/><rect x="40" y="40" width="14" height="24" rx="3" fill="#ef4444"/><rect x="56" y="42" width="14" height="22" rx="3" fill="#3b82f6"/><rect x="72" y="38" width="15" height="26" rx="3" fill="#10b981"/><rect x="90" y="43" width="14" height="21" rx="3" fill="#f59e0b"/><rect x="42" y="78" width="16" height="24" rx="3" fill="#a855f7"/><rect x="61" y="76" width="14" height="26" rx="3" fill="#ec4899"/><rect x="79" y="80" width="16" height="22" rx="3" fill="#06b6d4"/><circle cx="116" cy="90" r="10" fill="#fbbf24" stroke="#b45309" stroke-width="2"/><rect x="44" y="115" width="38" height="20" rx="5" fill="#fb923c" stroke="#9a3412" stroke-width="2"/><rect x="90" y="115" width="38" height="20" rx="5" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/></svg>`,
    },
    {
      id: 'table-dining',
      name: '圓圓飯枱',
      category: 'furniture',
      slotType: 'dining',
      cost: 8,
      interactive: true,
      say: '開飯啦！全家一齊坐喺圓圓飯枱食好嘢！',
      svg: `<svg viewBox="0 0 210 130"><ellipse cx="105" cy="116" rx="84" ry="10" fill="rgba(60,40,20,0.16)"/><rect x="30" y="74" width="24" height="36" rx="6" fill="#fb923c" stroke="#9a3412" stroke-width="3"/><rect x="156" y="74" width="24" height="36" rx="6" fill="#fb923c" stroke="#9a3412" stroke-width="3"/><rect x="95" y="70" width="20" height="44" rx="6" fill="#b45309"/><ellipse cx="105" cy="64" rx="76" ry="22" fill="#fde68a" stroke="#b45309" stroke-width="3.5"/><ellipse cx="105" cy="58" rx="62" ry="14" fill="#fffbeb"/><circle cx="88" cy="58" r="11" fill="#ffffff" stroke="#38bdf8" stroke-width="2.5"/><circle cx="122" cy="58" r="11" fill="#ffffff" stroke="#f43f5e" stroke-width="2.5"/><circle cx="105" cy="48" r="9" fill="#ef4444"/><path d="M105 39 Q110 34 113 39" fill="none" stroke="#16a34a" stroke-width="3" stroke-linecap="round"/></svg>`,
    },
    {
      id: 'cabinet-kitchen',
      name: '奶油廚櫃組',
      category: 'furniture',
      slotType: 'kitchen-counter',
      cost: 9,
      interactive: true,
      say: '整齊乾淨嘅奶油廚櫃，入面收好晒碗碟同餐具！',
      svg: `<svg viewBox="0 0 200 135"><ellipse cx="100" cy="124" rx="86" ry="8" fill="rgba(60,40,20,0.14)"/><rect x="18" y="46" width="164" height="76" rx="12" fill="#fef3c7" stroke="#b45309" stroke-width="3.5"/><rect x="14" y="38" width="172" height="14" rx="6" fill="#d97706" stroke="#92400e" stroke-width="3"/><rect x="28" y="58" width="42" height="54" rx="6" fill="#fffbeb" stroke="#d97706" stroke-width="2.5"/><rect x="79" y="58" width="42" height="54" rx="6" fill="#fffbeb" stroke="#d97706" stroke-width="2.5"/><rect x="130" y="58" width="42" height="54" rx="6" fill="#fffbeb" stroke="#d97706" stroke-width="2.5"/><circle cx="62" cy="85" r="3.5" fill="#92400e"/><circle cx="100" cy="85" r="3.5" fill="#92400e"/><circle cx="138" cy="85" r="3.5" fill="#92400e"/><rect x="34" y="20" width="32" height="18" rx="6" fill="#60a5fa" stroke="#1d4ed8" stroke-width="2.5"/><circle cx="144" cy="28" r="10" fill="#fb923c" stroke="#9a3412" stroke-width="2.5"/></svg>`,
    },

    // ── 電器 Appliances (Interactive!) ──
    {
      id: 'tv-cinema',
      name: '家庭大電視',
      category: 'appliance',
      slotType: 'media',
      cost: 10,
      interactive: true,
      toggleable: true,
      say: '開電視啦！一齊睇卡通片，記得坐遠啲保護眼睛呀！',
      sayOff: '睇完電視關機休息，保護眼睛最醒目！',
      svg: `<svg viewBox="0 0 200 155"><defs><linearGradient id="g-tv-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#334155"/><stop offset="1" stop-color="#0f172a"/></linearGradient><linearGradient id="g-tv-screen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bae6fd"/><stop offset="1" stop-color="#7dd3fc"/></linearGradient></defs><ellipse cx="100" cy="144" rx="84" ry="8" fill="rgba(50,35,20,0.16)"/><rect x="22" y="102" width="156" height="40" rx="10" fill="#f3c98b" stroke="#92400e" stroke-width="3.5"/><rect x="34" y="112" width="58" height="20" rx="5" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><rect x="108" y="112" width="58" height="20" rx="5" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><rect x="92" y="88" width="16" height="16" fill="#334155"/><rect x="28" y="14" width="144" height="78" rx="14" fill="url(#g-tv-body)" stroke="#0f172a" stroke-width="3.5"/><rect class="tv-screen-off" x="38" y="24" width="124" height="58" rx="8" fill="#334155"/><g class="tv-screen-on"><rect x="38" y="24" width="124" height="58" rx="8" fill="url(#g-tv-screen)"/><circle cx="62" cy="44" r="10" fill="#fde047"/><path d="M38 68 Q70 50 102 66 T162 64 L162 82 L38 82 Z" fill="#4ade80"/><text x="116" y="56" font-size="22">🚀</text><ellipse cx="86" cy="30" rx="28" ry="7" fill="#ffffff" opacity=".28"/></g><circle class="tv-led" cx="158" cy="86" r="3.5" fill="#22c55e"/></svg>`,
    },
    {
      id: 'lamp-bear',
      name: '小熊暖暖檯燈',
      category: 'appliance',
      slotType: 'side',
      cost: 5,
      interactive: true,
      toggleable: true,
      isLamp: true,
      say: '開着小熊暖暖檯燈，成間房都暖笠笠！',
      sayOff: '關燈慳電，卡卡真係環保小先鋒！',
      svg: `<svg viewBox="0 0 120 145"><defs><radialGradient id="g-lamp-glow" cx="50%" cy="42%" r="58%"><stop offset="0" stop-color="#fef9c3" stop-opacity=".9"/><stop offset="1" stop-color="#facc15" stop-opacity="0"/></radialGradient><linearGradient id="g-lamp-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7ad"/><stop offset="1" stop-color="#fde047"/></linearGradient></defs><ellipse class="lamp-glow" cx="60" cy="54" rx="52" ry="44" fill="url(#g-lamp-glow)"/><ellipse cx="60" cy="134" rx="38" ry="7" fill="rgba(60,40,20,0.16)"/><rect x="34" y="114" width="52" height="18" rx="9" fill="#d97706" stroke="#92400e" stroke-width="3"/><rect x="53" y="76" width="14" height="42" rx="6" fill="#fcd34d" stroke="#b45309" stroke-width="3"/><path d="M22 76 L34 26 L86 26 L98 76 Z" fill="url(#g-lamp-shade)" stroke="#ca8a04" stroke-width="3.5" stroke-linejoin="round"/><circle cx="44" cy="24" r="9" fill="#f59e0b" stroke="#92400e" stroke-width="2.5"/><circle cx="76" cy="24" r="9" fill="#f59e0b" stroke="#92400e" stroke-width="2.5"/><circle cx="51" cy="50" r="3.5" fill="#78350f"/><circle cx="69" cy="50" r="3.5" fill="#78350f"/><path d="M55 58 Q60 63 65 58" fill="none" stroke="#78350f" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="60" cy="31" rx="22" ry="5" fill="#fffbeb" opacity=".55"/></svg>`,
    },
    {
      id: 'ac-cool',
      name: '清涼冷氣機',
      category: 'appliance',
      slotType: 'wall-top',
      cost: 9,
      interactive: true,
      toggleable: true,
      say: '呼呼～開着清涼冷氣機，夏天好涼爽呀！',
      sayOff: '關咗冷氣機，開窗吹自然風！',
      svg: `<svg viewBox="0 0 190 95"><rect x="14" y="14" width="162" height="52" rx="14" fill="#f8fafc" stroke="#64748b" stroke-width="3.5"/><rect x="26" y="46" width="138" height="12" rx="6" fill="#cbd5e1"/><circle cx="152" cy="30" r="5" fill="#22c55e"/><rect x="124" y="26" width="20" height="8" rx="4" fill="#38bdf8"/><g class="fx-breeze" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round" fill="none"><path d="M46 66 Q40 78 48 88"/><path d="M95 66 Q89 78 97 88"/><path d="M144 66 Q138 78 146 88"/></g></svg>`,
    },
    {
      id: 'fridge-mint',
      name: '薄荷雙門雪櫃',
      category: 'appliance',
      slotType: 'fridge',
      cost: 10,
      interactive: true,
      toggleable: true,
      say: '打開薄荷雪櫃，入面有新鮮水果、牛奶同雪糕！',
      sayOff: '記得關好雪櫃門，保持冰冰涼涼！',
      svg: `<svg viewBox="0 0 130 185"><defs><linearGradient id="g-fridge-mint" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d1fae5"/><stop offset="1" stop-color="#6ee7b7"/></linearGradient></defs><ellipse cx="65" cy="174" rx="50" ry="8" fill="rgba(40,60,55,0.16)"/><rect x="18" y="14" width="94" height="156" rx="18" fill="url(#g-fridge-mint)" stroke="#047857" stroke-width="3.5"/><line x1="18" y1="74" x2="112" y2="74" stroke="#047857" stroke-width="3.5"/><rect x="92" y="34" width="8" height="26" rx="4" fill="#065f46"/><rect x="92" y="90" width="8" height="36" rx="4" fill="#065f46"/><circle cx="42" cy="40" r="8" fill="#fb7185"/><text x="42" y="44" text-anchor="middle" font-size="10">🍓</text><rect x="58" y="34" width="20" height="16" rx="3" fill="#fef08a" stroke="#ca8a04" stroke-width="1.8"/><ellipse cx="56" cy="22" rx="26" ry="5" fill="#ffffff" opacity=".35"/><text class="fx-fridge-pop" x="65" y="138" text-anchor="middle" font-size="24">🥛🍎</text></svg>`,
    },
    {
      id: 'fan-breeze',
      name: '微笑電風扇',
      category: 'appliance',
      slotType: 'appliance-small',
      cost: 6,
      interactive: true,
      toggleable: true,
      say: '呼呼呼！微笑電風扇轉呀轉，好涼快呀！',
      sayOff: '電風扇停低休息一陣先！',
      svg: `<svg viewBox="0 0 120 155"><ellipse cx="60" cy="144" rx="36" ry="7" fill="rgba(50,40,30,0.15)"/><rect x="32" y="128" width="56" height="15" rx="7" fill="#60a5fa" stroke="#1d4ed8" stroke-width="3"/><rect x="54" y="92" width="12" height="38" rx="5" fill="#93c5fd" stroke="#1d4ed8" stroke-width="3"/><circle cx="60" cy="54" r="40" fill="#eff6ff" stroke="#2563eb" stroke-width="3.5"/><g class="fx-fan-blades" style="transform-origin:60px 54px"><ellipse cx="60" cy="30" rx="10" ry="18" fill="#38bdf8"/><ellipse cx="60" cy="78" rx="10" ry="18" fill="#38bdf8"/><ellipse cx="36" cy="54" rx="18" ry="10" fill="#60a5fa"/><ellipse cx="84" cy="54" rx="18" ry="10" fill="#60a5fa"/></g><circle cx="60" cy="54" r="11" fill="#fde047" stroke="#ca8a04" stroke-width="2.5"/><circle cx="56" cy="52" r="1.8" fill="#78350f"/><circle cx="64" cy="52" r="1.8" fill="#78350f"/><path d="M56 57 Q60 60 64 57" fill="none" stroke="#78350f" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    },
    {
      id: 'oven-pizza',
      name: '薄餅小焗爐',
      category: 'appliance',
      slotType: 'kitchen-counter',
      cost: 8,
      interactive: true,
      toggleable: true,
      say: '叮！香噴噴嘅菠蘿薄餅同曲奇焗好啦！',
      sayOff: '焗爐熄咗火，唔好摸燙手呀！',
      svg: `<svg viewBox="0 0 175 135"><defs><linearGradient id="g-oven-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fda4af"/><stop offset="1" stop-color="#fb7185"/></linearGradient></defs><ellipse cx="88" cy="124" rx="74" ry="8" fill="rgba(60,40,20,0.15)"/><rect x="20" y="26" width="136" height="94" rx="16" fill="url(#g-oven-body)" stroke="#be123c" stroke-width="3.5"/><rect class="fx-oven-glass" x="34" y="42" width="84" height="58" rx="10" fill="#fef3c7" stroke="#9f1239" stroke-width="3"/><text x="76" y="80" text-anchor="middle" font-size="30">🍕</text><circle cx="136" cy="54" r="9" fill="#fff1f2" stroke="#be123c" stroke-width="2.5"/><circle cx="136" cy="82" r="9" fill="#fff1f2" stroke="#be123c" stroke-width="2.5"/><line x1="136" y1="54" x2="142" y2="50" stroke="#be123c" stroke-width="2.5"/><rect x="34" y="106" width="84" height="6" rx="3" fill="#ffe4e6"/><ellipse cx="70" cy="34" rx="28" ry="5" fill="#ffffff" opacity=".32"/></svg>`,
    },
    {
      id: 'robot-vacuum',
      name: '掃地小機械人',
      category: 'appliance',
      slotType: 'appliance-small',
      cost: 11,
      interactive: true,
      toggleable: true,
      say: '咻咻！掃地小機械人幫卡卡吸到地下立立令！',
      sayOff: '掃地小機械人返去充電啦！',
      svg: `<svg viewBox="0 0 130 95"><ellipse cx="65" cy="78" rx="52" ry="12" fill="rgba(40,40,60,0.18)"/><ellipse cx="65" cy="56" rx="50" ry="26" fill="#38bdf8" stroke="#0369a1" stroke-width="3.5"/><ellipse cx="65" cy="48" rx="46" ry="21" fill="#e0f2fe" stroke="#0284c7" stroke-width="3"/><circle class="fx-beacon" cx="65" cy="46" r="10" fill="#22c55e" stroke="#15803d" stroke-width="2.5"/><circle cx="46" cy="48" r="4" fill="#0f172a"/><circle cx="84" cy="48" r="4" fill="#0f172a"/><path d="M57 58 Q65 63 73 58" fill="none" stroke="#0369a1" stroke-width="2.5" stroke-linecap="round"/></svg>`,
    },
    {
      id: 'speaker-music',
      name: '彩虹音樂喇叭',
      category: 'appliance',
      slotType: 'side',
      cost: 7,
      interactive: true,
      toggleable: true,
      say: '播首歌一齊跳舞啦！啦啦啦～',
      sayOff: '音樂暫停，靜靜地聽故事。',
      svg: `<svg viewBox="0 0 120 135"><ellipse cx="60" cy="124" rx="38" ry="7" fill="rgba(50,30,60,0.16)"/><rect x="24" y="24" width="72" height="96" rx="18" fill="#c084fc" stroke="#6b21a8" stroke-width="3.5"/><circle cx="60" cy="52" r="14" fill="#fef08a" stroke="#6b21a8" stroke-width="3"/><circle cx="60" cy="90" r="22" fill="#38bdf8" stroke="#6b21a8" stroke-width="3"/><circle cx="60" cy="90" r="9" fill="#f8fafc"/><text class="fx-notes" x="92" y="24" font-size="22">🎵</text></svg>`,
    },

    // ── 玩具與植物 Decor & Toys ──
    {
      id: 'plant-monstera',
      name: '陽光小盆栽',
      category: 'decor',
      slotType: 'side',
      cost: 4,
      interactive: true,
      say: '記得幫陽光小盆栽淋水，佢就會越長越綠！',
      svg: `<svg viewBox="0 0 120 145"><ellipse cx="60" cy="134" rx="34" ry="7" fill="rgba(50,40,20,0.16)"/><path d="M34 88 L86 88 L78 132 L42 132 Z" fill="#ea580c" stroke="#9a3412" stroke-width="3.5"/><rect x="28" y="78" width="64" height="14" rx="6" fill="#fb923c" stroke="#9a3412" stroke-width="3"/><path d="M60 80 C44 58 22 54 24 34 C44 30 58 48 60 72 Z" fill="#22c55e" stroke="#15803d" stroke-width="3"/><path d="M60 80 C76 58 98 54 96 34 C76 30 62 48 60 72 Z" fill="#4ade80" stroke="#15803d" stroke-width="3"/><path d="M60 76 C50 48 48 20 60 12 C72 20 70 48 60 76 Z" fill="#16a34a" stroke="#14532d" stroke-width="3"/></svg>`,
    },
    {
      id: 'clock-owl',
      name: '貓頭鷹掛鐘',
      category: 'decor',
      slotType: 'wall-decor',
      cost: 6,
      interactive: true,
      say: '滴答滴答！貓頭鷹掛鐘提你準時學習同休息！',
      svg: `<svg viewBox="0 0 120 120"><circle cx="60" cy="64" r="44" fill="#fbbf24" stroke="#92400e" stroke-width="3.5"/><path d="M26 30 L42 20 L48 34 Z" fill="#b45309"/><path d="M94 30 L78 20 L72 34 Z" fill="#b45309"/><circle cx="60" cy="66" r="34" fill="#fffbeb" stroke="#d97706" stroke-width="2.5"/><line x1="60" y1="66" x2="60" y2="44" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/><line x1="60" y1="66" x2="78" y2="66" stroke="#ef4444" stroke-width="3.5" stroke-linecap="round"/><circle cx="60" cy="66" r="4.5" fill="#92400e"/></svg>`,
    },
    {
      id: 'lego-tower',
      name: '彩色積木城堡',
      category: 'decor',
      slotType: 'decor-floor',
      cost: 8,
      interactive: true,
      say: '嘩！一層一層疊起嘅彩色積木城堡，好高好靚！',
      svg: `<svg viewBox="0 0 140 150"><ellipse cx="70" cy="138" rx="54" ry="8" fill="rgba(50,40,30,0.16)"/><rect x="26" y="96" width="88" height="40" rx="6" fill="#facc15" stroke="#a16207" stroke-width="3"/><rect x="36" y="64" width="68" height="34" rx="6" fill="#38bdf8" stroke="#0369a1" stroke-width="3"/><rect x="48" y="34" width="44" height="32" rx="6" fill="#f43f5e" stroke="#9f1239" stroke-width="3"/><path d="M44 36 L70 10 L96 36 Z" fill="#a855f7" stroke="#6b21a8" stroke-width="3"/><rect x="58" y="108" width="24" height="28" rx="12" fill="#92400e"/><rect x="42" y="26" width="12" height="8" rx="2" fill="#fb7185"/><rect x="86" y="26" width="12" height="8" rx="2" fill="#fb7185"/></svg>`,
    },
    {
      id: 'truck-crane',
      name: '工程吊車模型',
      category: 'decor',
      slotType: 'decor-floor',
      cost: 10,
      interactive: true,
      say: '工程吊車準備好啦！高高吊起大積木！',
      svg: `<svg viewBox="0 0 175 135"><ellipse cx="88" cy="122" rx="70" ry="8" fill="rgba(50,40,20,0.16)"/><line x1="76" y1="68" x2="146" y2="20" stroke="#f59e0b" stroke-width="11" stroke-linecap="round"/><line x1="146" y1="20" x2="146" y2="54" stroke="#475569" stroke-width="3"/><path d="M140 54 Q146 66 152 54" fill="none" stroke="#334155" stroke-width="3.5" stroke-linecap="round"/><rect x="24" y="64" width="82" height="42" rx="10" fill="#fbbf24" stroke="#b45309" stroke-width="3.5"/><path d="M98 64 L128 64 L138 86 L138 106 L98 106 Z" fill="#f59e0b" stroke="#b45309" stroke-width="3.5"/><rect x="106" y="72" width="20" height="16" rx="4" fill="#bae6fd" stroke="#0369a1" stroke-width="2"/><circle cx="48" cy="108" r="14" fill="#1e293b"/><circle cx="48" cy="108" r="6" fill="#e2e8f0"/><circle cx="116" cy="108" r="14" fill="#1e293b"/><circle cx="116" cy="108" r="6" fill="#e2e8f0"/></svg>`,
    },
    {
      id: 'globe-world',
      name: '探索地球儀',
      category: 'decor',
      slotType: 'side',
      cost: 8,
      interactive: true,
      say: '轉一轉地球儀，睇下香港、廈門同全世界！',
      svg: `<svg viewBox="0 0 120 145"><ellipse cx="60" cy="134" rx="34" ry="7" fill="rgba(40,50,60,0.16)"/><path d="M36 132 L84 132 L76 116 L44 116 Z" fill="#b45309" stroke="#78350f" stroke-width="3"/><rect x="55" y="102" width="10" height="16" fill="#d97706"/><path d="M60 18 A42 42 0 1 1 60 102" fill="none" stroke="#f59e0b" stroke-width="5"/><circle cx="60" cy="60" r="34" fill="#38bdf8" stroke="#0369a1" stroke-width="3"/><path d="M40 48 Q54 36 68 46 Q74 58 60 66 Q44 66 40 48 Z" fill="#4ade80"/><path d="M68 68 Q80 64 84 76 Q74 84 66 78 Z" fill="#22c55e"/></svg>`,
    },
    {
      id: 'aquarium-mini',
      name: '快樂小魚缸',
      category: 'decor',
      slotType: 'decor-floor',
      cost: 12,
      interactive: true,
      say: '咕嚕咕嚕！兩條小金魚喺水入面游得好開心！',
      svg: `<svg viewBox="0 0 155 125"><ellipse cx="78" cy="114" rx="64" ry="8" fill="rgba(30,60,80,0.16)"/><rect x="18" y="24" width="120" height="84" rx="16" fill="#bae6fd" stroke="#0284c7" stroke-width="3.5"/><path d="M20 88 Q52 80 78 88 T136 88 L136 106 L20 106 Z" fill="#fde68a"/><path d="M36 92 Q32 70 40 58" fill="none" stroke="#16a34a" stroke-width="5" stroke-linecap="round"/><path d="M118 92 Q124 72 114 60" fill="none" stroke="#22c55e" stroke-width="5" stroke-linecap="round"/><g class="fx-fish"><ellipse cx="64" cy="56" rx="14" ry="9" fill="#fb923c" stroke="#c2410c" stroke-width="2"/><polygon points="50,56 40,48 40,64" fill="#f97316"/><circle cx="70" cy="54" r="2.2" fill="#1e293b"/></g><g class="fx-fish-2"><ellipse cx="96" cy="70" rx="11" ry="7" fill="#f43f5e" stroke="#9f1239" stroke-width="2"/><polygon points="107,70 116,64 116,76" fill="#fb7185"/><circle cx="91" cy="69" r="2" fill="#1e293b"/></g><circle cx="74" cy="40" r="3" fill="#ffffff" opacity=".8"/><circle cx="84" cy="34" r="4" fill="#ffffff" opacity=".8"/></svg>`,
    },

    // ── 跨科個人成就徽章 Achievement Badges (免費透過學習解鎖 + 領取送 3 ⭐!) ──
    {
      id: 'badge-home',
      name: '溫馨小管家章',
      category: 'badge',
      slotType: 'badge',
      cost: 0,
      badgeBonus: 3,
      conditionText: '喺屋企擺放至少 3 件物品',
      say: '恭喜攞到溫馨小管家徽章！你把屋企佈置得好靚呀！',
      checkUnlock: (_state, hp) => countPlaced(hp) >= 3,
      svg: makeBadgeSvg('#fbbf24', '#b45309', '#fffbeb', '🏠', '小管家'),
    },
    {
      id: 'badge-reader',
      name: '日記小作家章',
      category: 'badge',
      slotType: 'badge',
      cost: 0,
      badgeBonus: 3,
      conditionText: '讀完任何 1 篇卡卡家庭日記',
      say: '日記小作家徽章！卡卡最鍾意睇日記故事！',
      checkUnlock: (state) => Object.keys(state.storyReadIds || {}).length >= 1,
      svg: makeBadgeSvg('#34d399', '#047857', '#ecfdf5', '📖', '小作家'),
    },
    {
      id: 'badge-writer',
      name: '消防寫字英雄章',
      category: 'badge',
      slotType: 'badge',
      cost: 0,
      badgeBonus: 3,
      conditionText: '玩過學寫字或寫字救火',
      say: '消防寫字英雄徽章！一筆一畫寫得最工整！',
      checkUnlock: (state) => {
        const hw = state.hanziWriteProgress || {};
        const chars = Object.keys(hw.chars || {}).length;
        const fr = Boolean(state.fireRescueProgress);
        const log = hasActivityPrefix(state, ['hanzi-write', 'fire-rescue']);
        return chars >= 1 || fr || log;
      },
      svg: makeBadgeSvg('#f87171', '#b91c1c', '#fef2f2', '🚒', '寫字王'),
    },
    {
      id: 'badge-word',
      name: '認字小達人章',
      category: 'badge',
      slotType: 'badge',
      cost: 0,
      badgeBonus: 3,
      conditionText: '認字累計答對 5 題或通過 1 個主題',
      say: '認字小達人徽章！你識咗好多中文字呀！',
      checkUnlock: (state) => {
        const rightTotal = Object.values(state.wordStats || {}).reduce((s, w) => s + (w.right || 0), 0);
        return rightTotal >= 5 || Object.keys(state.passedKeys || {}).length >= 1;
      },
      svg: makeBadgeSvg('#fb923c', '#c2410c', '#fff7ed', '🦌', '認字王'),
    },
    {
      id: 'badge-english',
      name: '英文小冒險家章',
      category: 'badge',
      slotType: 'badge',
      cost: 0,
      badgeBonus: 3,
      conditionText: '玩過英文樂園 Phonics 或故事',
      say: '英文小冒險家徽章！Well done!',
      checkUnlock: (state) => {
        const ps = state.phonicsSkillStats || {};
        const anySkill = ['recognition', 'blending', 'segmenting'].some((k) => Object.keys(ps[k] || {}).length > 0);
        return anySkill || Boolean(state.phonicsRescueProgress) || hasActivityPrefix(state, ['phonics-', 'listen-find-']);
      },
      svg: makeBadgeSvg('#60a5fa', '#1d4ed8', '#eff6ff', '🔤', '英文星'),
    },
    {
      id: 'badge-mandarin',
      name: '熊貓小普好友章',
      category: 'badge',
      slotType: 'badge',
      cost: 0,
      badgeBonus: 3,
      conditionText: '同熊貓小普玩過或讀過日記故事',
      say: '熊貓小普好友徽章！小普話你好叻呀！',
      checkUnlock: (state) => {
        let xpDone = false;
        try {
          xpDone = Boolean(localStorage.getItem('kaka-xiaopu-v1'));
        } catch { /* ignore */ }
        return xpDone || hasActivityPrefix(state, ['xiaopu']) || Object.keys(state.storyReadIds || {}).length >= 2;
      },
      svg: makeBadgeSvg('#a78bfa', '#6d28d9', '#f5f3ff', '🐼', '小普友'),
    },
    {
      id: 'badge-math',
      name: '數學工程師章',
      category: 'badge',
      slotType: 'badge',
      cost: 0,
      badgeBonus: 3,
      conditionText: '累計獲得 3 粒星星或 1 個學習幣',
      say: '數學工程師徽章！數數計數完全難唔倒你！',
      checkUnlock: (state) => (state.totalStars || 0) >= 3 || (state.coinsTotal || 0) >= 1,
      svg: makeBadgeSvg('#38bdf8', '#0369a1', '#f0f9ff', '🧮', '數理王'),
    },
    {
      id: 'badge-science',
      name: '常識小博士章',
      category: 'badge',
      slotType: 'badge',
      cost: 0,
      badgeBonus: 3,
      conditionText: '玩過常識與科學或面試特訓',
      say: '常識小博士徽章！生活常識同科學你都好清楚！',
      checkUnlock: (state) => hasActivityPrefix(state, ['common-sense-', 'interview-prep-']),
      svg: makeBadgeSvg('#2dd4bf', '#0f766e', '#f0fdfa', '☁️', '小博士'),
    },
  ];

  function makeBadgeSvg(rim, stroke, bg, icon, label) {
    const badgeId = `badge-${label.replace(/[^A-Za-z0-9]/g, "")}`;
    return `<svg viewBox="0 0 110 120"><defs><radialGradient id="${badgeId}" cx="38%" cy="30%" r="72%"><stop offset="0" stop-color="#ffffff" stop-opacity=".65"/><stop offset="1" stop-color="${rim}" stop-opacity="1"/></radialGradient></defs><polygon points="36,84 28,114 48,104 55,114 55,84" fill="${stroke}"/><polygon points="74,84 82,114 62,104 55,114 55,84" fill="${rim}"/><circle cx="55" cy="52" r="42" fill="url(#${badgeId})" stroke="${stroke}" stroke-width="4"/><circle cx="55" cy="52" r="33" fill="${bg}" stroke="${stroke}" stroke-width="2" stroke-dasharray="5 3"/><ellipse cx="42" cy="36" rx="14" ry="7" fill="#ffffff" opacity=".35"/><text x="55" y="54" text-anchor="middle" font-size="30">${icon}</text><text x="55" y="75" text-anchor="middle" font-size="13" font-weight="800" fill="${stroke}">${label}</text></svg>`;
  }

  function countPlaced(hp) {
    if (!hp || !hp.placed) return 0;
    return Object.values(hp.placed).reduce((sum, roomMap) => sum + Object.keys(roomMap || {}).length, 0);
  }

  function hasActivityPrefix(state, prefixes) {
    const todayKeys = Object.keys(state.coinsToday || {});
    if (todayKeys.some((k) => prefixes.some((p) => k.startsWith(p)))) return true;
    const log = state.activityLog || {};
    return Object.values(log).some((dayList) =>
      Array.isArray(dayList) && dayList.some((e) => prefixes.some((p) => String(e.kind || '').startsWith(p))),
    );
  }

  window.KAKA_HOME_CATALOG = {
    ROOMS,
    OUTFITS,
    ITEMS,
    roomById: (id) => ROOMS.find((r) => r.id === id) || ROOMS[0],
    itemById: (id) => ITEMS.find((it) => it.id === id) || null,
    outfitById: (id) => OUTFITS.find((o) => o.id === id) || OUTFITS[0],
    countPlaced,
  };
})();
