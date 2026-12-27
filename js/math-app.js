/* 小鹿數理探險 — 獨立 IIFE（故障隔離：掛掉唔影響認字／字母隊） */
(function () {
  try {
    bootMath();
  } catch (err) {
    console.error('KakaMath: boot failed; Chinese / phonics should still work.', err);
    disableMathEntry();
  }

  function disableMathEntry() {
    const btn = document.getElementById('btn-start-math');
    if (btn) {
      btn.disabled = true;
      btn.title = '數理暫時未能開啟';
    }
  }

  function bootMath() {
    if (!window.KakaMathStorage || !window.KakaMathSkills || !window.KakaMathMercuryCountData || !window.KakaMathMercuryCountGame || !window.KakaMathLifeSkillsData || !window.KakaMathLifeSkillsGame || !window.KakaMathStrategiesData || !window.KakaMathStrategiesGame || !window.KakaAdditionData || !window.KakaAdditionGame) {
      console.error('KakaMath: math modules missing.');
      disableMathEntry();
      return;
    }

    const {
      loadState,
      saveState,
      updateState,
      tryEarnStar,
    } = window.KakaMathStorage;
    const mastery = window.KakaMathMastery || null;
    const speech = window.KakaSpeech || null;

    const LIT_TARGET = 5;

    const MATH_TRUCK_BADGES = [
      { id: 'fire-ladder', icon: '🚒', img: './assets/math-trucks/fire-truck.webp', name: '雲梯消防車', soundLine: '咇咇！雲梯消防車全速出動！' },
      { id: 'excavator', icon: '🚜', img: './assets/math-trucks/excavator.webp', name: '黃色挖掘機', soundLine: '轟隆隆！挖掘機舉起大鏟挖泥！' },
      { id: 'dump-truck', icon: '🚚', img: './assets/math-trucks/dump-truck.webp', name: '橙色泥頭車', soundLine: '咇咇！泥頭車載滿大石頭出發！' },
      { id: 'crane', icon: '🏗️', img: './assets/math-trucks/crane-truck.webp', name: '紅黃大吊車', soundLine: '吊起高高！大吊車幫手起高樓！' },
      { id: 'bulldozer', icon: '🚜', img: './assets/math-trucks/bulldozer.webp', name: '黃色推土機', soundLine: '推土機開路，前面全部暢通！' },
      { id: 'mixer-truck', icon: '🚛', img: './assets/math-trucks/mixer-truck.webp', name: '紅黃攪拌車', soundLine: '轉呀轉！水泥攪拌車嚟幫手起橋！' },
      { id: 'road-roller', icon: '🚜', img: './assets/math-trucks/road-roller.webp', name: '強力壓路機', soundLine: '壓平條馬路，車仔行得好舒服！' },
      { id: 'forklift', icon: '🏗️', img: './assets/math-trucks/forklift.webp', name: '橙黃叉車', soundLine: '舉起木箱！叉車搬貨最快手！' },
      { id: 'water-tanker', icon: '🚒', img: './assets/math-trucks/water-tanker.webp', name: '消防運水車', soundLine: '滿滿一車水！運水車去支援救火！' },
      { id: 'front-loader', icon: '🚜', img: './assets/math-trucks/front-loader.webp', name: '剷泥裝載機', soundLine: '一大鏟！剷泥裝載機好有力！' },
      { id: 'fire-captain', icon: '🧑‍🚒', img: './assets/fire-rescue/kaka-firefighter.webp', name: '消防隊長卡卡', soundLine: '我係消防隊長卡卡，全體車隊出發！' },
      { id: 'fire-heihei', icon: '🧑‍🚒', img: './assets/fire-rescue/heihei-firefighter.webp', name: '消防隊員禧禧', soundLine: '禧禧隊員報到，同哥哥一齊出動！' },
    ];

    let toyAudioCtx = null;
    function getToyAudio() {
      if (isMuted()) return null;
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!toyAudioCtx) toyAudioCtx = new Ctx();
      if (toyAudioCtx.state === 'suspended') toyAudioCtx.resume().catch(() => {});
      return toyAudioCtx;
    }

    function playToyPop(pitchIndex = 0) {
      try {
        const ctx = getToyAudio();
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const base = 420 + (pitchIndex % 10) * 42;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(base * 1.45, ctx.currentTime + 0.09);
        gain.gain.setValueAtTime(0.16, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.13);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(); osc.stop(ctx.currentTime + 0.14);
      } catch { /* ignore audio errors */ }
    }

    function playTruckHorn() {
      try {
        const ctx = getToyAudio();
        if (!ctx) return;
        [0, 0.16].forEach((offset) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(520, ctx.currentTime + offset);
          osc.frequency.setValueAtTime(440, ctx.currentTime + offset + 0.06);
          gain.gain.setValueAtTime(0.18, ctx.currentTime + offset);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.13);
          osc.connect(gain); gain.connect(ctx.destination);
          osc.start(ctx.currentTime + offset); osc.stop(ctx.currentTime + offset + 0.14);
        });
      } catch { /* ignore audio errors */ }
    }

    function playCashRegister() {
      try {
        const ctx = getToyAudio();
        if (!ctx) return;
        const notes = [1046.5, 1318.5, 1568.0];
        notes.forEach((freq, idx) => {
          const t = ctx.currentTime + idx * 0.07;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.16, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
          osc.connect(gain); gain.connect(ctx.destination);
          osc.start(t); osc.stop(t + 0.26);
        });
      } catch { /* ignore audio errors */ }
    }

    function playFleetDispatch() {
      try {
        const ctx = getToyAudio();
        if (!ctx) return;
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, idx) => {
          const t = ctx.currentTime + idx * 0.085;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.17, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
          osc.connect(gain); gain.connect(ctx.destination);
          osc.start(t); osc.stop(t + 0.2);
        });
      } catch { /* ignore audio errors */ }
    }

    function playClockChime() {
      try {
        const ctx = getToyAudio();
        if (!ctx) return;
        const notes = [659.25, 523.25, 783.99];
        notes.forEach((freq, idx) => {
          const t = ctx.currentTime + idx * 0.14;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.18, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
          osc.connect(gain); gain.connect(ctx.destination);
          osc.start(t); osc.stop(t + 0.44);
        });
      } catch { /* ignore audio errors */ }
    }

    /** 時間資料：先以整點與半點（00／30）練習，與「先學」對齊。 */
    const ZH_HOUR = ['十二', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一'];
    function clockItem(h, halfOrMinute) {
      const minute = typeof halfOrMinute === 'number' ? halfOrMinute : (halfOrMinute ? 30 : 0);
      if (window.KakaMathClockData?.makeClockItem) {
        return window.KakaMathClockData.makeClockItem(h, minute);
      }
      const zh = ZH_HOUR[h % 12];
      return {
        id: `${h}-${String(minute).padStart(2, '0')}`,
        h,
        minute,
        half: minute === 30,
        say: minute === 0 ? `${zh}點鐘` : minute === 30 ? `${zh}點半` : `${zh}點${minute}分`,
      };
    }
    const CLOCK_ITEMS = [];
    for (let h = 1; h <= 12; h += 1) {
      CLOCK_ITEMS.push(clockItem(h, 0), clockItem(h, 30));
    }

    /** 先學：模擬鐘 + 電子鐘（整點／半點／五分鐘概念） */
    const VENUS_TIME_LEARN_CARDS = [
      { ...clockItem(3, false), learnSay: '三點鐘。模擬鐘短針指住 3，長針指住 12。電子鐘寫住 3:00。' },
      { ...clockItem(3, true), learnSay: '三點半。長針指住 6，就係半點。電子鐘寫住 3:30。' },
      { ...clockItem(9, 15), learnSay: '九點十五分，廣東話叫三個字。長針指住 3，三乘五係十五分！' },
      { ...clockItem(4, 45), learnSay: '四點四十五分，長針指住 9，九乘五係四十五分！' },
      { ...clockItem(12, false), learnSay: '十二點鐘。兩支針都指住 12。電子鐘寫住 12:00。' },
      { ...clockItem(8, 20), learnSay: '八點二十分。長針指住 4，四乘五係二十分！電子鐘寫住 8:20。' },
    ];

    const $ = (sel, root = document) => root.querySelector(sel);

    const screens = {
      home: '#screen-home',
      galaxy: '#screen-math-galaxy',
      relationsLearn: '#screen-math-relations-learn',
      relationsPlay: '#screen-math-relations-play',
      additionSelect: '#screen-math-earth-addition-select',
      additionPlay: '#screen-math-earth-addition-play',
      subtractionSelect: '#screen-math-moon-subtraction-select',
      subtractionPlay: '#screen-math-moon-subtraction-play',
      vlearn: '#screen-math-venus-learn',
      vplay: '#screen-math-venus-play',
      time: '#screen-math-time',
      lifeSkill: '#screen-math-life-skill',
      strategy: '#screen-math-strategy',
      multiply: '#screen-math-multiply',
      ladder: '#screen-math-ladder',
      placevalue: '#screen-math-placevalue',
    };

    let vLearnIndex = 0;
    let timeBusy = false;
    let timeRound = null;
    let timeCorrect = 0;
    let timeMode = 'analog';
    let timeSetSelection = { h: 12, minute: 0 };
    let timeSetActiveHand = 'hour';

    function isMuted() {
      try {
        return !!(window.KakaStorage && window.KakaStorage.loadState().muted);
      } catch {
        return false;
      }
    }

    function speak(text, opts = {}) {
      if (!speech || typeof speech.speakTerm !== 'function') return;
      speech.warmAudio?.();
      speech.speakTerm(text, { muted: isMuted(), rate: 0.92, pitch: 1.05, delayMs: 80, ...opts });
    }

    function showMathScreen(name) {
      document.documentElement.classList.add('math-canvas-mode');
      document.querySelectorAll('.screen').forEach((el) => el.classList.remove('active'));
      const sel = screens[name] || screens.galaxy;
      const el = $(sel);
      el?.classList.add('active');
      window.KakaStarFx?.hideRanger?.();
      if (['relationsPlay', 'additionPlay', 'subtractionPlay', 'time', 'lifeSkill', 'strategy', 'multiply', 'ladder', 'placevalue'].includes(name)) {
        window.KakaStarFx?.ensureMathStarTarget?.(el, `${loadState().starsToday}/10`);
      }
    }

    function goHome() {
      document.documentElement.classList.remove('math-canvas-mode');
      document.querySelectorAll('.screen').forEach((el) => el.classList.remove('active'));
      $('#screen-home')?.classList.add('active');
    }

    function shuffle(arr) {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    }

    function applyClockSky(hour) {
      const info = window.KakaMathClockData?.skyThemeForHour?.(hour) || { theme: 'noon', icon: '☀️', label: '陽光中午', event: '' };
      ['#screen-math-venus-learn', '#screen-math-time'].forEach((sel) => {
        const el = $(sel);
        if (el) el.dataset.clockSky = info.theme;
      });
      const badge = $('#math-clock-sky-badge');
      if (badge) badge.textContent = `${info.icon} ${info.label}・${info.event}`;
      const learnBadge = $('#math-learn-sky-badge');
      if (learnBadge) learnBadge.textContent = `${info.icon} ${info.label}・${info.event}`;
    }

    /** 原創幼齡鐘面：純 CSS 畫（全部 1–12 數字＋可選 5 分鐘外圈輔助刻度＋兩支針），唔用外部圖 */
    function clockFaceHtml(item, { small = false, showFiveMin = false } = {}) {
      const minute = Number.isFinite(item.minute) ? item.minute : (item.half ? 30 : 0);
      const hourAng = ((item.h % 12) + minute / 60) * 30;
      const minAng = minute * 6;
      const hourLabels = [
        { h: 12, ang: 0, min: '00' },
        { h: 1, ang: 30, min: '05' },
        { h: 2, ang: 60, min: '10' },
        { h: 3, ang: 90, min: '15' },
        { h: 4, ang: 120, min: '20' },
        { h: 5, ang: 150, min: '25' },
        { h: 6, ang: 180, min: '30' },
        { h: 7, ang: 210, min: '35' },
        { h: 8, ang: 240, min: '40' },
        { h: 9, ang: 270, min: '45' },
        { h: 10, ang: 300, min: '50' },
        { h: 11, ang: 330, min: '55' },
      ];
      const markers = hourLabels
        .map((m) => {
          const rad = (m.ang * Math.PI) / 180;
          const r = showFiveMin ? 33 : 38;
          const x = 50 + r * Math.sin(rad);
          const y = 50 - r * Math.cos(rad);
          return `<span class="math-clock-marker math-clock-marker--num" style="left:${x}%;top:${y}%">${m.h}</span>`;
        })
        .join('');
      const fiveMarks = showFiveMin
        ? hourLabels
          .map((m) => {
            const rad = (m.ang * Math.PI) / 180;
            const r = 45;
            const x = 50 + r * Math.sin(rad);
            const y = 50 - r * Math.cos(rad);
            return `<span class="math-clock-min-hint" style="left:${x}%;top:${y}%">${m.min}</span>`;
          })
          .join('')
        : '';
      // 最外圈細刻度：每個鐘點一條，跟住角度轉
      const ticks = showFiveMin
        ? ''
        : hourLabels
          .map((m) => {
            const rad = (m.ang * Math.PI) / 180;
            const r = 46;
            const x = 50 + r * Math.sin(rad);
            const y = 50 - r * Math.cos(rad);
            return `<span class="math-clock-tick" style="left:${x}%;top:${y}%;transform: translate(-50%, -50%) rotate(${m.ang}deg)"></span>`;
          })
          .join('');
      return `<div class="math-clock-face math-clock-face--drawn${small ? ' math-clock-face--small' : ''}${showFiveMin ? ' math-clock-face--5min' : ''}" role="img" aria-label="${item.say}">${ticks}${fiveMarks}${markers}<span class="math-clock-hand math-clock-hand--hour" style="transform: translateX(-50%) rotate(${hourAng}deg)"></span><span class="math-clock-hand math-clock-hand--min" style="transform: translateX(-50%) rotate(${minAng}deg)"></span><span class="math-clock-center"></span></div>`;
    }

    function digitalText(item) {
      const minute = Number.isFinite(item.minute) ? item.minute : (item.half ? 30 : 0);
      return `${item.h}:${String(minute).padStart(2, '0')}`;
    }

    function digitalClockHtml(item, { small = false } = {}) {
      const text = digitalText(item);
      return `<div class="math-digital-clock${small ? ' math-digital-clock--small' : ''}" role="img" aria-label="${item.say}"><span class="math-digital-digits">${text}</span></div>`;
    }

    function flashStarBurst() {
      const burst = $('#star-burst');
      if (!burst) return;
      burst.classList.remove('show');
      // force reflow
      void burst.offsetWidth;
      burst.classList.add('show');
      setTimeout(() => burst.classList.remove('show'), 900);
    }

    /** 答啱：太空戰士射星去 header 星星位（無動畫就退回中間 burst） */
    function playMathStarReward() {
      const screen = document.querySelector('.math-screen.active');
      const fx = window.KakaStarFx;
      if (!screen || !fx?.flyStarFromRanger) {
        flashStarBurst();
        return;
      }
      const state = loadState();
      fx.mountPlayScreen(screen);
      fx.ensureMathStarTarget(screen, `${state.starsToday}/10`);
      fx.flyStarFromRanger(screen, () => {
        const s = loadState();
        fx.ensureMathStarTarget(screen, `${s.starsToday}/10`);
      });
    }

    function celebrateMathCorrect(anchorEl) {
      const screen = document.querySelector('.math-screen.active');
      if (!screen) return;
      const layer = document.createElement('div');
      layer.className = 'math-mini-confetti';
      layer.setAttribute('aria-hidden', 'true');
      const icons = ['⭐', '🚒', '🚜', '✨', '🎉', '🌟'];
      const rect = anchorEl?.getBoundingClientRect?.();
      const originX = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
      const originY = rect ? rect.top + rect.height / 2 : window.innerHeight * 0.45;
      for (let i = 0; i < 12; i += 1) {
        const piece = document.createElement('span');
        piece.className = 'math-mini-confetti-piece';
        piece.textContent = icons[i % icons.length];
        const angle = (Math.PI * 2 * i) / 12 + (Math.random() - 0.5) * 0.35;
        const dist = 55 + Math.random() * 65;
        piece.style.left = `${originX}px`;
        piece.style.top = `${originY}px`;
        piece.style.setProperty('--dx', `${Math.round(Math.cos(angle) * dist)}px`);
        piece.style.setProperty('--dy', `${Math.round(Math.sin(angle) * dist - 35)}px`);
        layer.appendChild(piece);
      }
      document.body.appendChild(layer);
      setTimeout(() => layer.remove(), 950);
    }

    function awardNextTruckBadge() {
      const state = loadState();
      const owned = Array.isArray(state.truckBadges) ? state.truckBadges : [];
      const nextBadge = MATH_TRUCK_BADGES.find((b) => !owned.includes(b.id)) || MATH_TRUCK_BADGES[owned.length % MATH_TRUCK_BADGES.length];
      window.KakaMathStorage?.unlockTruckBadge?.(nextBadge.id);
      return nextBadge;
    }

    function showMathRoundReward(message, onAgain) {
      const overlay = $('#math-round-finish');
      if (!overlay) return;
      const badge = awardNextTruckBadge();
      const msg = $('#math-round-finish-msg');
      const badgeLine = badge ? ` 解鎖車隊徽章：${badge.icon} ${badge.name}！` : '';
      if (msg) msg.textContent = `${message || '今輪玩完喇！攞到一粒星星！'}${badgeLine}`;
      overlay.hidden = false;
      playMathStarReward();
      if (window.KakaCelebrate?.play) {
        window.KakaCelebrate.play({ root: overlay, muted: isMuted() });
      } else {
        speech?.playStarCue?.({ muted: isMuted() });
        speak(`${message || '今輪玩完喇！你好叻呀！'}${badgeLine}`);
      }
      $('#btn-math-round-again').onclick = () => { overlay.hidden = true; onAgain?.(); };
      $('#btn-math-round-galaxy').onclick = () => { overlay.hidden = true; openGalaxy(); };
    }

    let activeMathCategory = 'count';

    function renderGalaxy() {
      const grid = $('#math-galaxy-grid');
      if (!grid) return;
      const state = loadState();
      grid.classList.add('math-galaxy-grid');
      grid.innerHTML = '';
      const life = (id, icon) => {
        const item = window.KakaMathLifeSkillsData.ACTIVITIES.find((activity) => activity.id === id);
        return { id, icon, name: item.title, skill: item.subtitle, copy: item.cardCopy, open: () => window.KakaMathLifeSkillsGame.start(id) };
      };
      const categories = {
        count: [
          { id: 'numbers', icon: '🚒', name: '消防數數隊', skill: '逐個撳・數一數', copy: '數消防車同工程裝備，完成 5 題攞車隊徽章。', open: () => window.KakaMathMercuryCountGame.openMission() },
          life('quantity-compare', '🔎'),
        ],
        operations: [
          { id: 'addition', icon: '🚒', name: '消防加法隊', skill: '加法・湊十法', copy: '將兩隊合埋，先湊成十。', open: () => window.KakaAdditionGame.openEarthAddition() },
          { id: 'subtraction', icon: '🚜', name: '工程車減法隊', skill: '減法・破十／平十法', copy: '用工程車搬走物件，再試點樣拆十。', open: () => window.KakaSubtractionGame?.openMoonSubtraction() },
          life('number-bonds', '🧩'),
        ],
        time: [{ id: 'clock', icon: '⏰', name: '時鐘遊樂屋', skill: '整點・半點', copy: '聽時間、認鐘面，自己轉指針。', open: () => openVenusLearn() }],
        life: [life('shape-patterns', '🔺'), life('little-shop', '🛒'), life('measure-compare', '📏')],
      };
      const routes = categories[activeMathCategory];
      routes.forEach((route) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `math-galaxy-card math-playground-card math-route-${route.id}`;
        btn.setAttribute('aria-label', `${route.name}：${route.skill}。${route.copy}`);
        btn.innerHTML = `<span class="math-route-icon" aria-hidden="true">${route.icon}</span><span class="math-galaxy-name">${route.name}</span><span class="math-galaxy-skill">${route.skill}</span><span class="math-galaxy-status">出發 →</span>`;
        btn.addEventListener('click', route.open);
        grid.appendChild(btn);
      });
      const summary = $('#math-park-star-summary');
      if (summary) summary.textContent = `⭐ 今日星星 ${state.starsToday}/10`;
      const garage = $('#math-truck-garage');
      if (garage) {
        const owned = Array.isArray(state.truckBadges) ? state.truckBadges : [];
        garage.innerHTML = MATH_TRUCK_BADGES.map((b) => {
          const unlocked = owned.includes(b.id);
          const art = b.img
            ? `<img class="math-garage-sprite${unlocked ? '' : ' is-silhouette'}" src="${b.img}" alt="${b.name}" />`
            : `<span class="math-garage-emoji${unlocked ? '' : ' is-silhouette'}" aria-hidden="true">${b.icon}</span>`;
          return `<button type="button" class="math-garage-bay${unlocked ? ' is-unlocked' : ''}" data-badge-id="${b.id}" ${unlocked ? '' : 'disabled'} aria-label="${b.name}${unlocked ? '已解鎖，點一下響咇咇聲' : '未解鎖'}">${art}<span class="math-garage-bay-name">${unlocked ? b.name : '🔒 未解鎖'}</span></button>`;
        }).join('');
        garage.querySelectorAll('.math-garage-bay.is-unlocked').forEach((bay) => {
          bay.addEventListener('click', () => {
            const badge = MATH_TRUCK_BADGES.find((b) => b.id === bay.dataset.badgeId);
            bay.classList.remove('is-honking');
            void bay.offsetWidth;
            bay.classList.add('is-honking');
            playTruckHorn();
            if (badge) speak(badge.soundLine || `咇咇！${badge.name}出動！`);
          });
        });
        const countEl = $('#math-truck-garage-count');
        if (countEl) countEl.textContent = `${owned.length}/${MATH_TRUCK_BADGES.length}`;
      }
    }

    /** Render and show the math playground. */
    function openGalaxy() {
      try {
        renderGalaxy();
        showMathScreen('galaxy');
      } catch (err) {
        console.error('KakaMath: openGalaxy failed', err);
        const grid = $('#math-galaxy-grid');
        if (grid) {
          grid.innerHTML = '<p class="section-lead">遊戲樂園暫時未能顯示，請返去再試。</p>';
        }
        showMathScreen('galaxy');
      }
    }

    /* ---------- 數字探險 ---------- */

    /* ---------- 加法果園 ---------- */

    /* ---------- 小鎮鐘樓 2.0（整點半點＋5 分鐘刻度＋經過時間＋日夜天色） ---------- */
    function openVenusLearn() {
      vLearnIndex = 0;
      const title = $('#math-venus-learn-title');
      if (title) title.textContent = '小鎮鐘樓・先學';
      renderVenusLearnCard(true);
      showMathScreen('vlearn');
    }

    function renderVenusLearnCard(autoSpeak) {
      const card = VENUS_TIME_LEARN_CARDS[vLearnIndex];
      const show5 = card.minute !== 0 && card.minute !== 30;
      const face = $('#math-venus-learn-face');
      if (face) face.innerHTML = clockFaceHtml(card, { showFiveMin: show5 });
      const dig = $('#math-venus-learn-digital');
      if (dig) dig.innerHTML = `<span class="math-digital-digits">${digitalText(card)}</span>`;
      const say = $('#math-venus-learn-say');
      if (say) say.textContent = `${card.say} · ${digitalText(card)}`;
      const progress = $('#math-venus-learn-progress');
      if (progress) progress.textContent = `${vLearnIndex + 1}/${VENUS_TIME_LEARN_CARDS.length}`;
      applyClockSky(card.h);

      const prev = $('#btn-math-venus-learn-prev');
      const next = $('#btn-math-venus-learn-next');
      const finish = $('#math-venus-learn-finish-row');
      if (prev) prev.disabled = vLearnIndex <= 0;
      if (next) next.hidden = vLearnIndex >= VENUS_TIME_LEARN_CARDS.length - 1;
      if (finish) finish.hidden = false;

      if (autoSpeak) speakVenusLearn();
    }

    function speakVenusLearn() {
      const card = VENUS_TIME_LEARN_CARDS[vLearnIndex];
      speak(card.learnSay || card.say);
    }

    function openVenusPlay() {
      const stars = $('#math-venus-play-stars');
      const state = loadState();
      if (stars) stars.textContent = `${state.starsToday}/10`;
      const title = $('#math-venus-play-title');
      if (title) title.textContent = '小鎮鐘樓・揀挑戰';
      showMathScreen('vplay');
    }

    function isSetClockMode(mode) {
      return mode === 'set' || mode === 'set-5min';
    }

    function openTimeQuiz(mode) {
      const valid = ['analog', 'digital', 'set', 'five-min', 'set-5min', 'elapsed'];
      timeMode = valid.includes(mode) ? mode : 'analog';
      timeBusy = false;
      timeCorrect = 0;
      const titleMap = {
        analog: '揀鐘面（整點／半點）',
        digital: '揀電子鐘（整點／半點）',
        set: '轉圓鐘（整點／半點）',
        'five-min': '⏰ 5 分鐘精準鐘面',
        'set-5min': '🎯 5 分鐘轉圓鐘',
        elapsed: '🚀 小鎮經過時間任務',
      };
      const title = $('#math-time-title');
      if (title) title.textContent = titleMap[timeMode] || '小鎮鐘樓';
      updateTimeProgress();
      nextTimeRound(true);
      showMathScreen('time');
    }

    function updateTimeProgress() {
      const el = $('#math-time-progress');
      if (el) el.textContent = `${timeCorrect}/${LIT_TARGET}`;
    }

    function nextTimeRound(autoSpeak) {
      const clockData = window.KakaMathClockData;
      let promptText = '';
      let speakLine = '';

      if (timeMode === 'five-min' && clockData?.makeFiveMinQuestion) {
        const q = clockData.makeFiveMinQuestion();
        timeRound = q;
        promptText = q.prompt;
        speakLine = q.speak;
      } else if (timeMode === 'elapsed' && clockData?.makeElapsedQuestion) {
        const q = clockData.makeElapsedQuestion();
        timeRound = q;
        promptText = q.prompt;
        speakLine = q.speak;
      } else if (timeMode === 'set-5min' && clockData?.makeFiveMinQuestion) {
        const q = clockData.makeFiveMinQuestion();
        timeRound = q;
        promptText = `睇電子鐘 ${digitalText(q.target)}，轉動長短針校對時間！（每格 5 分鐘）`;
        speakLine = `請將圓鐘轉去${q.target.say}，電子鐘係${digitalText(q.target)}。`;
      } else {
        const target = CLOCK_ITEMS[Math.floor(Math.random() * CLOCK_ITEMS.length)];
        const others = shuffle(CLOCK_ITEMS.filter((c) => c.id !== target.id)).slice(0, 2);
        const options = shuffle([target, ...others]);
        timeRound = { target, options, speak: `幾點？${target.say}` };
        promptText = timeMode === 'set' ? '睇電子鐘，再轉圓鐘揀返相同時間' : timeMode === 'digital' ? '聽完揀正確嘅電子鐘' : '聽完揀正確嘅鐘面';
        speakLine = `幾點？${target.say}`;
      }

      const prompt = $('#math-time-prompt');
      if (prompt) prompt.textContent = promptText;
      const fb = $('#math-time-feedback');
      if (fb) fb.textContent = '';

      const skyHour = timeMode === 'elapsed' && timeRound.start ? timeRound.start.h : timeRound.target.h;
      applyClockSky(skyHour);

      const elapsedCard = $('#math-time-elapsed-card');
      if (elapsedCard) {
        if (timeMode === 'elapsed' && timeRound.start) {
          elapsedCard.hidden = false;
          elapsedCard.innerHTML = `
            <div class="math-elapsed-start">
              <span class="math-elapsed-kicker">開始時間</span>
              ${clockFaceHtml(timeRound.start, { small: true, showFiveMin: true })}
              <strong>${digitalText(timeRound.start)}</strong>
            </div>
            <div class="math-elapsed-delta">
              <span class="math-elapsed-story-icon">${timeRound.story?.icon || '⏰'}</span>
              <strong>＋ ${timeRound.durationLabel}</strong>
              <span>之後係幾點？</span>
            </div>
          `;
        } else {
          elapsedCard.hidden = true;
          elapsedCard.innerHTML = '';
        }
      }

      const box = $('#math-time-options');
      const setPanel = $('#math-time-set');
      const inSetMode = isSetClockMode(timeMode);
      if (setPanel) setPanel.hidden = !inSetMode;
      const nudgeRow = $('#math-time-5min-nudges');
      if (nudgeRow) nudgeRow.hidden = timeMode !== 'set-5min';
      const setHint = $('#math-time-set-hint');
      if (setHint) {
        setHint.textContent = timeMode === 'set-5min'
          ? '先揀短針或長針，拖動鐘面或者撳下方「−5分／＋5分」精準校準！'
          : '先揀短針或長針，再拖動／點擊鐘面；長針指向 12（整點）或 6（半點）';
      }

      if (inSetMode) {
        timeSetSelection = { h: 12, minute: 0 };
        timeSetActiveHand = 'hour';
        const targetDig = $('#math-time-target-digital');
        if (targetDig) targetDig.innerHTML = `<span class="math-digital-digits">${digitalText(timeRound.target)}</span>`;
        renderTimeSetFace();
        if (box) box.innerHTML = '';
      }

      if (box && !inSetMode) {
        box.innerHTML = '';
        const show5 = timeMode === 'five-min' || timeMode === 'elapsed';
        timeRound.options.forEach((c) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = timeMode === 'digital' ? 'math-clock-pick math-clock-pick--digital' : 'math-clock-pick';
          btn.setAttribute('aria-label', `${c.say} ${digitalText(c)}`);
          if (timeMode === 'digital') {
            btn.innerHTML = `${digitalClockHtml(c, { small: true })}<span class="math-clock-label">${c.say}</span>`;
          } else if (timeMode === 'five-min') {
            btn.innerHTML = `${clockFaceHtml(c, { small: true, showFiveMin: true })}`;
          } else if (timeMode === 'elapsed') {
            btn.innerHTML = `${clockFaceHtml(c, { small: true, showFiveMin: true })}<span class="math-clock-label math-clock-label--digital">${digitalText(c)}</span>`;
          } else {
            btn.innerHTML = `${clockFaceHtml(c, { small: true })}<span class="math-clock-label">${c.say}</span>`;
          }
          btn.addEventListener('click', () => onTimePick(c.id, btn));
          box.appendChild(btn);
        });
      }
      if (autoSpeak) speak(speakLine);
    }

    function renderTimeSetFace() {
      const face = $('#math-time-set-face');
      if (!face) return;
      const isFiveMin = timeMode === 'set-5min';
      const item = clockItem(timeSetSelection.h, timeSetSelection.minute);
      face.innerHTML = clockFaceHtml(item, { showFiveMin: isFiveMin });
      applyClockSky(timeSetSelection.h);
      const liveRead = $('#math-time-set-live');
      if (liveRead) liveRead.textContent = `目前撥到：${digitalText(item)}（${item.say}）`;
      face.setAttribute('aria-label', `${item.say}，先揀短針或長針，再按鐘面調校；完成後按「回答」`);
      const updateFromPoint = (clientX, clientY) => {
        const rect = face.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const angle = (Math.atan2(clientY - cy, clientX - cx) * 180 / Math.PI + 90 + 360) % 360;
        if (timeSetActiveHand === 'minute') {
          timeSetSelection.minute = isFiveMin
            ? (Math.round(angle / 30) * 5) % 60
            : (Math.round(angle / 180) * 30) % 60;
        } else {
          const h = Math.max(1, Math.min(12, Math.round(angle / 30) || 12));
          timeSetSelection.h = h;
        }
        const hour = face.querySelector('.math-clock-hand--hour');
        const minute = face.querySelector('.math-clock-hand--min');
        if (hour) hour.style.transform = `translateX(-50%) rotate(${((timeSetSelection.h % 12) + timeSetSelection.minute / 60) * 30}deg)`;
        if (minute) minute.style.transform = `translateX(-50%) rotate(${timeSetSelection.minute * 6}deg)`;
        applyClockSky(timeSetSelection.h);
        const nowItem = clockItem(timeSetSelection.h, timeSetSelection.minute);
        if (liveRead) liveRead.textContent = `目前撥到：${digitalText(nowItem)}（${nowItem.say}）`;
        face.setAttribute('aria-label', `${nowItem.say}，先揀短針或長針，再按鐘面調校；完成後按「回答」`);
      };
      let dragging = false;
      face.onpointerdown = (event) => { dragging = true; face.setPointerCapture?.(event.pointerId); event.preventDefault(); updateFromPoint(event.clientX, event.clientY); };
      face.onpointermove = (event) => { if (dragging) updateFromPoint(event.clientX, event.clientY); };
      face.onpointerup = () => { dragging = false; };
      face.onpointercancel = () => { dragging = false; };
      face.onclick = (event) => updateFromPoint(event.clientX, event.clientY);
      $('#btn-math-time-hand-hour')?.classList.toggle('is-active', timeSetActiveHand === 'hour');
      $('#btn-math-time-hand-minute')?.classList.toggle('is-active', timeSetActiveHand === 'minute');
    }

    function nudgeSetClock(deltaHours, deltaMins) {
      if (timeBusy || !isSetClockMode(timeMode)) return;
      const total = (timeSetSelection.h % 12) * 60 + timeSetSelection.minute + deltaHours * 60 + deltaMins;
      const wrapped = ((total % 720) + 720) % 720;
      timeSetSelection.h = Math.floor(wrapped / 60) || 12;
      timeSetSelection.minute = wrapped % 60;
      playToyPop(2);
      renderTimeSetFace();
    }

    function onTimeSetAnswer() {
      if (timeBusy || !timeRound || !isSetClockMode(timeMode)) return;
      const chosen = clockItem(timeSetSelection.h, timeSetSelection.minute);
      onTimePick(chosen.id, $('#btn-math-time-set-answer'));
    }

    function onTimePick(id, btn) {
      if (timeBusy || !timeRound) return;
      timeBusy = true;
      const muted = isMuted();
      const fb = $('#math-time-feedback');
      const ok = id === timeRound.target.id;

      if (ok) {
        btn.classList.add('is-ok');
        playClockChime();
        speech?.playCorrectCue?.({ muted });
        celebrateMathCorrect(btn);
        applyClockSky(timeRound.target.h);
        timeCorrect += 1;
        updateTimeProgress();
        const extraExplain = timeRound.explain ? ` ${timeRound.explain}` : '';
        const praise = timeRound.explain
          ? `噹噹！答啱喇！${timeRound.explain}`
          : (speech?.speakCorrectFeedback?.({ muted }) || '你好叻呀，答啱咗！');
        if (fb) fb.textContent = praise;
        if (extraExplain) speak(praise);

        if (timeCorrect >= LIT_TARGET) {
          tryEarnStar();
          if (fb) fb.textContent = `${praise} 五題完成，攞到一粒星星！`;
          setTimeout(() => {
            timeBusy = false;
            showMathRoundReward('小鎮鐘樓 5 題完成！攞到一粒星星，你好叻呀！', () => openTimeQuiz(timeMode));
          }, extraExplain ? 1800 : 900);
          return;
        }

        const stars = $('#math-venus-play-stars');
        const state = loadState();
        if (stars) stars.textContent = `${state.starsToday}/10`;

        setTimeout(() => {
          timeBusy = false;
          nextTimeRound(true);
        }, extraExplain ? 2400 : 1100);
      } else {
        btn.classList.add('is-bad');
        speech?.playTryAgainCue?.({ muted });
        const line = timeMode === 'five-min' || timeMode === 'set-5min'
          ? `差少少！記住長針每行一大格係 5 分鐘，再睇清楚 ${digitalText(timeRound.target)} 試吓！`
          : timeMode === 'elapsed'
            ? `差少少！由 ${digitalText(timeRound.start)} 加 ${timeRound.durationLabel}，再數吓長針行幾多格！`
            : (speech?.speakRetryFeedback?.({ muted }) || '唔緊要，試多次！');
        if (fb) fb.textContent = line;
        if (timeMode === 'five-min' || timeMode === 'set-5min' || timeMode === 'elapsed') speak(line);
        setTimeout(() => {
          btn.classList.remove('is-bad');
          timeBusy = false;
        }, 700);
      }
    }

    function bind() {
      const start = $('#btn-start-math');
      if (!start) {
        console.error('KakaMath: #btn-start-math missing.');
        return;
      }
      start.addEventListener('click', () => openGalaxy());

      $('#math-playground-tabs')?.addEventListener('click', (event) => {
        const button = event.target.closest('button[data-math-category]');
        if (!button) return;
        activeMathCategory = button.dataset.mathCategory;
        $('#math-playground-tabs').querySelectorAll('button').forEach((tab) => {
          tab.setAttribute('aria-pressed', String(tab === button));
        });
        renderGalaxy();
        const tabSpeech = {
          count: '數數任務！揀一個出發啦！',
          operations: '消防車同工程車加減隊！揀一關玩啦！',
          time: '時鐘遊樂屋！一齊睇時間！',
          life: '生活數學挑戰！',
        };
        speak(tabSpeech[activeMathCategory] || '揀個任務出發啦！');
      });

      $('#btn-math-fire-guide-speak')?.addEventListener('click', () => {
        playTruckHorn();
        speak('哈囉卡卡！歡迎嚟到消防工程小鎮！撳一棟建築就出發，完成五題解鎖一架消防車或者工程車！');
      });

      const townActions = {
        numbers: () => window.KakaMathMercuryCountGame.openMission(),
        placevalue: () => window.KakaMathPlaceValueGame?.openHub(),
        'quantity-compare': () => window.KakaMathLifeSkillsGame.start('quantity-compare'),
        addition: () => window.KakaAdditionGame.openEarthAddition(),
        ladder: () => window.KakaMathLadderGame?.openHub(),
        'number-bonds': () => window.KakaMathLifeSkillsGame.start('number-bonds'),
        subtraction: () => window.KakaSubtractionGame?.openMoonSubtraction(),
        multiply: () => window.KakaMathMultiplyGame?.openHub(),
        clock: () => openVenusPlay(),
        'little-shop': () => window.KakaMathLifeSkillsGame.start('little-shop'),
        'shape-patterns': () => window.KakaMathLifeSkillsGame.start('shape-patterns'),
        'measure-compare': () => window.KakaMathLifeSkillsGame.start('measure-compare'),
      };
      document.querySelectorAll('[data-town-action]').forEach((btn) => {
        btn.addEventListener('click', () => {
          playToyPop(3);
          const fn = townActions[btn.dataset.townAction];
          fn?.();
        });
      });

      $('#btn-open-ladder-from-add')?.addEventListener('click', () => {
        playToyPop(4);
        window.KakaMathLadderGame?.startMode('add-2digit');
      });
      $('#btn-open-ladder-from-sub')?.addEventListener('click', () => {
        playToyPop(4);
        window.KakaMathLadderGame?.startMode('sub-2digit');
      });

      $('#btn-open-math-garage')?.addEventListener('click', () => {
        playTruckHorn();
        renderGalaxy();
        const modal = $('#math-garage-modal');
        if (modal) modal.hidden = false;
      });
      $('#btn-close-math-garage')?.addEventListener('click', () => {
        const modal = $('#math-garage-modal');
        if (modal) modal.hidden = true;
      });
      $('#math-garage-modal')?.addEventListener('click', (event) => {
        if (event.target === event.currentTarget) event.currentTarget.hidden = true;
      });

      $('#btn-back-math-galaxy')?.addEventListener('click', () => goHome());

      $('#btn-back-math-venus-learn')?.addEventListener('click', () => openVenusPlay());
      $('#math-venus-learn-tap')?.addEventListener('click', () => speakVenusLearn());
      $('#btn-math-venus-learn-prev')?.addEventListener('click', () => {
        if (vLearnIndex <= 0) return;
        vLearnIndex -= 1;
        renderVenusLearnCard(true);
      });
      $('#btn-math-venus-learn-next')?.addEventListener('click', () => {
        if (vLearnIndex >= VENUS_TIME_LEARN_CARDS.length - 1) return;
        vLearnIndex += 1;
        renderVenusLearnCard(true);
      });
      $('#btn-math-venus-learn-play')?.addEventListener('click', () => openVenusPlay());

      $('#btn-back-math-venus-play')?.addEventListener('click', () => openGalaxy());
      $('#btn-math-mode-time-learn')?.addEventListener('click', () => openVenusLearn());
      $('#btn-math-mode-time-analog')?.addEventListener('click', () => openTimeQuiz('analog'));
      $('#btn-math-mode-time-digital')?.addEventListener('click', () => openTimeQuiz('digital'));
      $('#btn-math-mode-time-set')?.addEventListener('click', () => openTimeQuiz('set'));
      $('#btn-math-mode-time-5min')?.addEventListener('click', () => openTimeQuiz('five-min'));
      $('#btn-math-mode-time-set5')?.addEventListener('click', () => openTimeQuiz('set-5min'));
      $('#btn-math-mode-time-elapsed')?.addEventListener('click', () => openTimeQuiz('elapsed'));

      $('#btn-back-math-time')?.addEventListener('click', () => openVenusPlay());
      $('#btn-math-time-speak')?.addEventListener('click', () => {
        if (timeRound) speak(timeRound.speak || `幾點？${timeRound.target.say}`);
      });
      $('#btn-math-time-set-answer')?.addEventListener('click', onTimeSetAnswer);
      $('#btn-math-time-hand-hour')?.addEventListener('click', () => { if (isSetClockMode(timeMode) && !timeBusy) { timeSetActiveHand = 'hour'; renderTimeSetFace(); } });
      $('#btn-math-time-hand-minute')?.addEventListener('click', () => { if (isSetClockMode(timeMode) && !timeBusy) { timeSetActiveHand = 'minute'; renderTimeSetFace(); } });
      $('#btn-math-time-minus-5')?.addEventListener('click', () => nudgeSetClock(0, -5));
      $('#btn-math-time-plus-5')?.addEventListener('click', () => nudgeSetClock(0, 5));
      $('#btn-math-time-plus-hour')?.addEventListener('click', () => nudgeSetClock(1, 0));

    }

    bind();

    window.KakaAdditionGame.init({
      storage: window.KakaMathStorage,
      loadState,
      tryEarnStar,
      openGalaxy,
      showMathScreen,
      showMathRoundReward,
      celebrateMathCorrect,
      speak,
      speech,
      isMuted,
      playMathStarReward,
    });

    window.KakaSubtractionGame?.init({
      storage: window.KakaMathStorage,
      loadState,
      tryEarnStar,
      openGalaxy,
      showMathScreen,
      showMathRoundReward,
      celebrateMathCorrect,
      speak,
      speech,
      isMuted,
      playMathStarReward,
    });

    window.KakaMathMercuryCountGame.init({
      storage: window.KakaMathStorage,
      loadState,
      updateState,
      saveState,
      mastery,
      speak,
      speech,
      tryEarnStar,
      openGalaxy,
      showMathScreen,
      showMathRoundReward,
      celebrateMathCorrect,
      playToyPop,
      isMuted,
    });

    window.KakaMathLifeSkillsGame.init({
      storage: window.KakaMathStorage,
      loadState,
      tryEarnStar,
      mastery,
      openGalaxy,
      showMathScreen,
      showMathRoundReward,
      celebrateMathCorrect,
      playToyPop,
      playCashRegister,
      speak,
      speech,
      isMuted,
      playMathStarReward,
    });

    window.KakaMathStrategiesGame.init({
      openGalaxy,
      showMathScreen,
      showMathRoundReward,
      celebrateMathCorrect,
      playToyPop,
      playTruckHorn,
      tryEarnStar,
      playMathStarReward,
      speak,
      speech,
      isMuted,
    });

    window.KakaMathMultiplyGame?.init({
      openGalaxy,
      showMathScreen,
      showMathRoundReward,
      celebrateMathCorrect,
      playToyPop,
      playTruckHorn,
      playFleetDispatch,
      tryEarnStar,
      playMathStarReward,
      speak,
      speech,
      isMuted,
    });

    window.KakaMathLadderGame?.init({
      openGalaxy,
      showMathScreen,
      showMathRoundReward,
      celebrateMathCorrect,
      playToyPop,
      playTruckHorn,
      playFleetDispatch,
      tryEarnStar,
      playMathStarReward,
      speak,
      speech,
      isMuted,
    });

    window.KakaMathPlaceValueGame?.init({
      openGalaxy,
      showMathScreen,
      showMathRoundReward,
      celebrateMathCorrect,
      playToyPop,
      playTruckHorn,
      playFleetDispatch,
      tryEarnStar,
      playMathStarReward,
      speak,
      speech,
      isMuted,
    });

    window.KakaMath = {
      goHome,
      openRelationsLearn: () => window.KakaMathMercuryCountGame.openLearn(),
      openRelationsMission: () => window.KakaMathMercuryCountGame.openMission(),
      openEarthAddition: () => window.KakaAdditionGame.openEarthAddition(),
      openMoonSubtraction: () => window.KakaSubtractionGame?.openMoonSubtraction(),
      openMultiply: (modeId) => (modeId ? window.KakaMathMultiplyGame?.startMode(modeId) : window.KakaMathMultiplyGame?.openHub()),
      openLadder: (modeId) => (modeId ? window.KakaMathLadderGame?.startMode(modeId) : window.KakaMathLadderGame?.openHub()),
      openPlaceValue: (modeId) => (modeId ? window.KakaMathPlaceValueGame?.startMode(modeId) : window.KakaMathPlaceValueGame?.openHub()),
      openVenusLearn,
      openVenusPlay,
      openTimeQuiz,
      openLifeSkill: (activityId) => window.KakaMathLifeSkillsGame.start(activityId),
      openStrategyGame: (methodId) => window.KakaMathStrategiesGame.open(methodId),
      openGalaxy,
    };
  }
})();
