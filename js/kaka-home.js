/* 卡卡之家互動邏輯 — 獨立裝修星帳目、4 房間、傢俬／電器互動、個人成就徽章與電子卡卡換衫 */
(() => {
  'use strict';

  const S = window.KakaStorage;
  const CAT = window.KAKA_HOME_CATALOG;
  if (!S || !CAT) return;

  const $ = (id) => document.getElementById(id);

  let activeRoomId = 'living';
  let activeCategory = 'furniture';
  let selectedSlotId = null;
  let editMode = true;
  let activeAppliances = {}; // { "roomId:slotId": boolean }
  let bubbleTimer = null;
  let toastTimer = null;
  let audioCtx = null;

  function playChime(type = 'pop') {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const notes = type === 'unlock' ? [523.25, 659.25, 783.99, 1046.5] : type === 'badge' ? [587.33, 783.99, 1174.66] : [523.25, 783.99];
      notes.forEach((freq, i) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.0001, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.11, now + i * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.22);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.24);
      });
    } catch {
      /* ignore audio errors */
    }
  }

  function speakCantonese(text) {
    if (!text) return;
    try {
      if (window.KakaSpeech && typeof window.KakaSpeech.speak === 'function') {
        window.KakaSpeech.speak(text);
        return;
      }
      if (window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'zh-HK';
        window.speechSynthesis.speak(u);
      }
    } catch {
      /* ignore speech errors */
    }
  }

  function showToast(text) {
    const el = $('kh-toast');
    if (!el) return;
    el.textContent = text;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  function showBubble(text, speak = true) {
    const el = $('kh-speech-bubble');
    const avatar = $('kh-avatar-btn');
    if (el) {
      el.textContent = text;
      el.classList.remove('hidden');
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(() => el.classList.add('hidden'), 4200);
    }
    if (avatar) {
      avatar.classList.remove('is-bouncing');
      void avatar.offsetWidth;
      avatar.classList.add('is-bouncing');
    }
    if (speak) speakCantonese(text);
  }

  function openModal({ icon, title, desc, confirmText, onConfirm, hideCancel = false }) {
    $('kh-modal-icon').textContent = icon || '🏠';
    $('kh-modal-title').textContent = title || '';
    $('kh-modal-desc').textContent = desc || '';
    const confirmBtn = $('kh-modal-confirm');
    const cancelBtn = $('kh-modal-cancel');
    confirmBtn.textContent = confirmText || '好呀';
    cancelBtn.classList.toggle('hidden', Boolean(hideCancel));
    $('kh-modal').classList.remove('hidden');

    const close = () => $('kh-modal').classList.add('hidden');
    cancelBtn.onclick = close;
    confirmBtn.onclick = () => {
      close();
      if (typeof onConfirm === 'function') onConfirm();
    };
  }

  function profileInfo() {
    const id = S.getActiveProfileId() || 'kaka';
    const profile = S.PROFILES[id] || S.PROFILES.kaka;
    return {
      id,
      name: profile.name,
      avatarImg: id === 'heihei' ? 'assets/kaka-home/avatar-heihei.webp' : 'assets/kaka-home/avatar-kaka.webp',
    };
  }

  function getBadgeStatus(item, state, hp) {
    const claimed = hp.claimedBadges.includes(item.id);
    const unlocked = claimed || (typeof item.checkUnlock === 'function' && item.checkUnlock(state, hp));
    return { unlocked, claimed, claimable: unlocked && !claimed };
  }

  function hasAnyClaimableBadge(state, hp) {
    return CAT.ITEMS.some((it) => it.category === 'badge' && getBadgeStatus(it, state, hp).claimable);
  }

  function renderHeader() {
    const prof = profileInfo();
    const hp = S.loadHomeProgress();
    $('kh-title').textContent = `🏠 ${prof.name}之家`;
    $('kh-profile-tag').textContent = `${prof.name}的專屬屋企`;
    $('kh-avatar-img').src = prof.avatarImg;
    $('kh-avatar-img').alt = `電子版${prof.name}`;
    $('kh-star-count').textContent = String(S.homeStarsBalance());

    const modeBtn = $('kh-mode-btn');
    modeBtn.setAttribute('aria-pressed', String(editMode));
    modeBtn.textContent = editMode ? '🛠️ 佈置中' : '👀 參觀互動';

    const nightBtn = $('kh-night-btn');
    nightBtn.setAttribute('aria-pressed', String(hp.nightMode));
    nightBtn.textContent = hp.nightMode ? '🌙 夜晚' : '☀️ 日間';

    $('kh-stage').classList.toggle('is-night', hp.nightMode);
    $('kh-stage').classList.toggle('is-visit', !editMode);

    const outfit = CAT.outfitById(hp.outfit);
    $('kh-outfit-layer').innerHTML = outfit.svg || '';
  }

  function renderRoomTabs() {
    const hp = S.loadHomeProgress();
    const wrap = $('kh-room-tabs');
    wrap.innerHTML = '';
    CAT.ROOMS.forEach((room) => {
      const unlocked = hp.unlockedRooms.includes(room.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `kh-room-tab${room.id === activeRoomId ? ' active' : ''}${unlocked ? '' : ' locked'}`;
      btn.dataset.room = room.id;
      btn.innerHTML = unlocked
        ? `<span>${room.icon}</span><span>${room.name}</span>`
        : `<span>🔒</span><span>${room.name}</span><span class="kh-room-lock-cost">⭐ ${room.cost}</span>`;
      btn.addEventListener('click', () => handleRoomClick(room));
      wrap.appendChild(btn);
    });
  }

  function handleRoomClick(room) {
    const hp = S.loadHomeProgress();
    if (hp.unlockedRooms.includes(room.id)) {
      activeRoomId = room.id;
      selectedSlotId = null;
      renderAll();
      showBubble(room.greet.replace('卡卡', profileInfo().name), true);
      return;
    }
    const bal = S.homeStarsBalance();
    if (bal < room.cost) {
      openModal({
        icon: room.icon,
        title: `仲差 ${room.cost - bal} 粒裝修星`,
        desc: `解鎖「${room.name}」需要 ${room.cost} 粒裝修星（你而家有 ${bal} 粒）。去玩其他科目賺幣或領取徽章就會自動加裝修星，絕唔會扣 AEON 幣！`,
        confirmText: '知道啦',
        hideCancel: true,
      });
      return;
    }
    openModal({
      icon: room.icon,
      title: `開通「${room.name}」？`,
      desc: `用 ${room.cost} 粒裝修星解鎖新房間「${room.name}」（唔會扣現實 AEON 幣）！`,
      confirmText: `用 ⭐ ${room.cost} 開通`,
      onConfirm: () => {
        const res = S.spendHomeStars(room.cost);
        if (!res.ok) return;
        const fresh = S.loadHomeProgress();
        if (!fresh.unlockedRooms.includes(room.id)) fresh.unlockedRooms.push(room.id);
        S.saveHomeProgress(fresh);
        activeRoomId = room.id;
        selectedSlotId = null;
        playChime('unlock');
        renderAll();
        showBubble(`耶！解鎖咗全新嘅${room.name}啦！`, true);
      },
    });
  }

  function renderStage(justPlacedSlotId = null) {
    const room = CAT.roomById(activeRoomId);
    const hp = S.loadHomeProgress();
    const roomPlaced = (hp.placed && hp.placed[room.id]) || {};

    $('kh-room-bg').src = room.bg;
    $('kh-room-bg').alt = `${room.name}背景`;

    const avatar = $('kh-avatar-btn');
    avatar.style.left = `${room.avatarPos.left}%`;
    avatar.style.bottom = `${room.avatarPos.bottom}%`;

    const layer = $('kh-slots-layer');
    layer.innerHTML = '';

    room.slots.forEach((slot) => {
      const itemId = roomPlaced[slot.id];
      const item = itemId ? CAT.itemById(itemId) : null;
      const btn = document.createElement('button');
      btn.type = 'button';
      const activeKey = `${room.id}:${slot.id}`;
      const isOn = Boolean(activeAppliances[activeKey]);
      btn.className = [
        'kh-slot',
        item ? 'has-item' : 'is-empty',
        selectedSlotId === slot.id ? 'is-selected' : '',
        isOn ? 'is-active' : '',
        item && item.isLamp ? 'is-lamp' : '',
        justPlacedSlotId === slot.id ? 'just-placed' : '',
      ].filter(Boolean).join(' ');
      btn.dataset.slot = slot.id;
      btn.style.left = `${slot.left}%`;
      btn.style.top = `${slot.top}%`;
      btn.style.width = item ? `${slot.width}%` : `${Math.min(slot.width, 7.2)}%`;
      btn.style.zIndex = String(slot.z || 5);
      btn.setAttribute('aria-label', item ? `${slot.label}：${item.name}` : `${slot.label}（空位，點擊擺放物品）`);

      if (item) {
        btn.innerHTML = `${item.svg}<span class="kh-slot-tag">${item.name}</span>`;
      } else {
        btn.innerHTML = `<span class="kh-slot-plus">＋</span><span class="kh-slot-tag">${slot.label}</span>`;
      }

      btn.addEventListener('click', () => handleSlotClick(room, slot, item));
      layer.appendChild(btn);
    });

    // Update hint bar & clear button
    const clearBtn = $('kh-clear-slot-btn');
    const selectedItem = selectedSlotId && roomPlaced[selectedSlotId] ? CAT.itemById(roomPlaced[selectedSlotId]) : null;
    clearBtn.classList.toggle('hidden', !(editMode && selectedSlotId && selectedItem));

    if (!editMode) {
      $('kh-hint-text').textContent = `👀 參觀模式：點${profileInfo().name}、電視、雪櫃、電風扇或徽章都有驚喜互動！`;
    } else if (selectedSlotId) {
      const sl = room.slots.find((s) => s.id === selectedSlotId);
      $('kh-hint-text').textContent = `已揀「${sl ? sl.label : ''}」—— 喺右邊／下面揀一件物品擺上去！`;
    } else {
      $('kh-hint-text').textContent = '點房間入面嘅發光「＋」位揀傢俬，或者直接喺商店揀心水物品！';
    }
  }

  function handleSlotClick(room, slot, item) {
    if (!editMode && item) {
      triggerItemInteraction(room, slot, item);
      return;
    }

    if (item && selectedSlotId === slot.id) {
      // Tapping already selected item interacts with it!
      triggerItemInteraction(room, slot, item);
      return;
    }

    selectedSlotId = slot.id;
    // Auto-switch catalog tab to a compatible category if current tab has 0 matches
    const matchInCurrent = CAT.ITEMS.some((it) => it.category === activeCategory && slot.accept.includes(it.slotType));
    if (!matchInCurrent) {
      const preferredOrder = ['badge', 'furniture', 'appliance', 'decor'];
      const bestCat = preferredOrder.find((cat) => CAT.ITEMS.some((it) => it.category === cat && slot.accept.includes(it.slotType)));
      if (bestCat) activeCategory = bestCat;
    }

    if (item) {
      triggerItemInteraction(room, slot, item);
    } else {
      playChime('pop');
    }
    renderAll();
  }

  function triggerItemInteraction(room, slot, item) {
    const key = `${room.id}:${slot.id}`;
    if (item.toggleable) {
      activeAppliances[key] = !activeAppliances[key];
      const msg = activeAppliances[key] ? item.say : (item.sayOff || item.say);
      playChime('pop');
      renderStage();
      showBubble(msg.replace('卡卡', profileInfo().name), true);
    } else {
      playChime('pop');
      showBubble(item.say.replace('卡卡', profileInfo().name), true);
    }
  }

  function findSlotForItem(room, item) {
    const hp = S.loadHomeProgress();
    const placed = (hp.placed && hp.placed[room.id]) || {};
    if (selectedSlotId) {
      const sel = room.slots.find((s) => s.id === selectedSlotId);
      if (sel && sel.accept.includes(item.slotType)) return sel;
    }
    // Prefer an empty compatible slot first
    const empty = room.slots.find((s) => s.accept.includes(item.slotType) && !placed[s.id]);
    if (empty) return empty;
    // Otherwise replace first compatible slot in current room
    return room.slots.find((s) => s.accept.includes(item.slotType)) || null;
  }

  function renderCatalog() {
    const state = S.loadState();
    const hp = S.loadHomeProgress();
    const room = CAT.roomById(activeRoomId);
    const roomPlaced = (hp.placed && hp.placed[room.id]) || {};
    const placedIdsInRoom = new Set(Object.values(roomPlaced));

    // Update category tab active styles & badge notification dot
    document.querySelectorAll('#kh-cat-tabs .kh-cat-tab').forEach((btn) => {
      const isAct = btn.dataset.cat === activeCategory;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
    });
    $('kh-badge-dot').classList.toggle('hidden', !hasAnyClaimableBadge(state, hp));

    // Slot filter banner
    const banner = $('kh-slot-banner');
    const selectedSlot = selectedSlotId ? room.slots.find((s) => s.id === selectedSlotId) : null;
    if (selectedSlot && activeCategory !== 'outfit') {
      banner.classList.remove('hidden');
      $('kh-slot-banner-text').textContent = `正在佈置「${selectedSlot.label}」`;
    } else {
      banner.classList.add('hidden');
    }

    const grid = $('kh-catalog-grid');
    grid.innerHTML = '';

    // Outfit tab
    if (activeCategory === 'outfit') {
      CAT.OUTFITS.forEach((outfit) => {
        const owned = hp.ownedOutfits.includes(outfit.id);
        const equipped = hp.outfit === outfit.id;
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `kh-item-card${equipped ? ' is-placed' : ''}`;
        const thumb = outfit.svg
          ? outfit.svg
          : `<img src="${profileInfo().avatarImg}" alt="" style="max-height:64px;width:auto;">`;
        const tag = equipped
          ? '<span class="kh-item-badge placed">着緊 ✓</span>'
          : owned
            ? '<span class="kh-item-badge owned">立即換上</span>'
            : `<span class="kh-item-badge price">⭐ ${outfit.cost}</span>`;
        card.innerHTML = `<div class="kh-item-thumb">${thumb}</div><div class="kh-item-name">${outfit.name}</div>${tag}`;
        card.addEventListener('click', () => handleOutfitClick(outfit));
        grid.appendChild(card);
      });
      return;
    }

    // Filter items
    let items = CAT.ITEMS.filter((it) => it.category === activeCategory);
    if (selectedSlot) {
      const compatible = items.filter((it) => selectedSlot.accept.includes(it.slotType));
      if (compatible.length > 0) items = compatible;
    }

    if (!items.length) {
      grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#64748b;font-size:0.9rem;padding:16px 8px;">呢個分類暫時冇適合此位置嘅物品，可以試下其他分類！</p>';
      return;
    }

    items.forEach((item) => {
      const card = document.createElement('button');
      card.type = 'button';

      if (item.category === 'badge') {
        const status = getBadgeStatus(item, state, hp);
        const isPlaced = placedIdsInRoom.has(item.id);
        card.className = `kh-item-card${isPlaced ? ' is-placed' : ''}${!status.unlocked ? ' is-locked-badge' : ''}`;
        let pill = '';
        if (status.claimable) {
          pill = `<span class="kh-item-badge claim">領取 +${item.badgeBonus} ⭐</span>`;
        } else if (isPlaced) {
          pill = '<span class="kh-item-badge placed">已掛牆 ✓</span>';
        } else if (status.claimed) {
          pill = '<span class="kh-item-badge owned">掛上牆</span>';
        } else {
          pill = '<span class="kh-item-badge locked">🔒 未解鎖</span>';
        }
        card.innerHTML = `
          <div class="kh-item-thumb">${item.svg}</div>
          <div class="kh-item-name">${item.name}</div>
          <div class="kh-item-cond">${item.conditionText}</div>
          ${pill}
        `;
        card.addEventListener('click', () => handleBadgeClick(item, status));
        grid.appendChild(card);
        return;
      }

      const owned = hp.ownedItems.includes(item.id);
      const isPlaced = placedIdsInRoom.has(item.id);
      const compatibleInRoom = Boolean(findSlotForItem(room, item));
      card.className = `kh-item-card${isPlaced ? ' is-placed' : ''}`;
      let pill = '';
      if (isPlaced) {
        pill = '<span class="kh-item-badge placed">已擺放 ✓</span>';
      } else if (owned) {
        pill = compatibleInRoom
          ? '<span class="kh-item-badge owned">點一下擺放</span>'
          : '<span class="kh-item-badge locked">放去其他房</span>';
      } else {
        pill = `<span class="kh-item-badge price">⭐ ${item.cost}</span>`;
      }
      card.innerHTML = `
        <div class="kh-item-thumb">${item.svg}</div>
        <div class="kh-item-name">${item.name}</div>
        ${pill}
      `;
      card.addEventListener('click', () => handleShopItemClick(item));
      grid.appendChild(card);
    });
  }

  function handleOutfitClick(outfit) {
    const hp = S.loadHomeProgress();
    if (hp.ownedOutfits.includes(outfit.id)) {
      hp.outfit = outfit.id;
      S.saveHomeProgress(hp);
      playChime('pop');
      renderAll();
      showBubble(outfit.say, true);
      return;
    }
    const bal = S.homeStarsBalance();
    if (bal < outfit.cost) {
      showToast(`仲差 ${outfit.cost - bal} 粒裝修星先買到「${outfit.name}」！`);
      return;
    }
    const res = S.spendHomeStars(outfit.cost);
    if (!res.ok) return;
    const fresh = S.loadHomeProgress();
    if (!fresh.ownedOutfits.includes(outfit.id)) fresh.ownedOutfits.push(outfit.id);
    fresh.outfit = outfit.id;
    S.saveHomeProgress(fresh);
    playChime('unlock');
    renderAll();
    showBubble(outfit.say, true);
    showToast(`換上新裝扮：${outfit.name}！`);
  }

  function handleBadgeClick(item, status) {
    if (!status.unlocked) {
      showToast(`解鎖條件：${item.conditionText}`);
      showBubble(`去完成「${item.conditionText}」，就可以攞到呢個徽章啦！`, true);
      return;
    }
    if (status.claimable) {
      const res = S.claimHomeBadge(item.id, item.badgeBonus || 3);
      if (res.newlyClaimed) {
        playChime('badge');
        showToast(`🏅 領取「${item.name}」，獎勵 +${item.badgeBonus || 3} 粒裝修星！`);
      }
    }
    placeItemInRoom(item);
  }

  function handleShopItemClick(item) {
    const hp = S.loadHomeProgress();
    const owned = hp.ownedItems.includes(item.id);
    if (!owned) {
      const bal = S.homeStarsBalance();
      if (bal < item.cost) {
        showToast(`仲差 ${item.cost - bal} 粒裝修星！去玩學習遊戲就會自動加星！`);
        return;
      }
      const res = S.spendHomeStars(item.cost);
      if (!res.ok) return;
      const fresh = S.loadHomeProgress();
      if (!fresh.ownedItems.includes(item.id)) fresh.ownedItems.push(item.id);
      S.saveHomeProgress(fresh);
      playChime('unlock');
      showToast(`買咗「${item.name}」！（AEON 幣零扣減）`);
    }
    placeItemInRoom(item);
  }

  function placeItemInRoom(item) {
    const room = CAT.roomById(activeRoomId);
    const slot = findSlotForItem(room, item);
    if (!slot) {
      const homeRoom = CAT.ROOMS.find((r) => r.slots.some((s) => s.accept.includes(item.slotType)));
      showToast(`「${item.name}」適合擺喺「${homeRoom ? homeRoom.name : '其他房間'}」呀！`);
      renderAll();
      return;
    }
    const hp = S.loadHomeProgress();
    hp.placed[room.id] = { ...(hp.placed[room.id] || {}), [slot.id]: item.id };
    S.saveHomeProgress(hp);
    selectedSlotId = null;
    editMode = true;
    playChime('pop');
    renderHeader();
    renderRoomTabs();
    renderStage(slot.id);
    renderCatalog();
    showBubble(item.say.replace('卡卡', profileInfo().name), true);

    // Check if the "溫馨小管家章" just became claimable!
    const state = S.loadState();
    const freshHp = S.loadHomeProgress();
    if (hasAnyClaimableBadge(state, freshHp)) {
      $('kh-badge-dot').classList.remove('hidden');
    }
  }

  function renderAll() {
    renderHeader();
    renderRoomTabs();
    renderStage();
    renderCatalog();
  }

  // ── Wire static controls ──
  function init() {
    $('kh-back')?.addEventListener('click', (e) => {
      e.preventDefault();
      (window.KakaNav || { goBackOr: (h) => location.assign(h) }).goBackOr('index.html#screen-home');
    });

    $('kh-mode-btn')?.addEventListener('click', () => {
      editMode = !editMode;
      if (!editMode) selectedSlotId = null;
      playChime('pop');
      renderAll();
    });

    $('kh-night-btn')?.addEventListener('click', () => {
      const hp = S.loadHomeProgress();
      hp.nightMode = !hp.nightMode;
      S.saveHomeProgress(hp);
      playChime('pop');
      renderHeader();
      showBubble(hp.nightMode ? '夜晚啦！開着暖暖檯燈好溫馨！' : '天光啦！太陽伯伯晒入嚟啦！', true);
    });

    $('kh-star-pill')?.addEventListener('click', () => {
      const state = S.loadState();
      const bal = S.homeStarsBalance(state);
      const earned = S.homeStarsEarned(state);
      openModal({
        icon: '⭐',
        title: `你有 ${bal} 粒裝修星`,
        desc: `裝修星同現實 AEON 幣（${state.coinsTotal || 0} 枚）完全分開，買傢俬同開新房絕對唔會扣 AEON 幣！每次玩遊戲賺 1 個學習幣就自動送 +5 粒裝修星（累計獲得 ${earned} 粒），領取個人徽章再送 +3 粒！`,
        confirmText: '好耶！繼續佈置',
        hideCancel: true,
      });
    });

    $('kh-avatar-btn')?.addEventListener('click', () => {
      const prof = profileInfo();
      const room = CAT.roomById(activeRoomId);
      const lines = [
        `哈囉！歡迎嚟到${prof.name}嘅${room.name}！`,
        `我好鍾意自己間屋呀！今日想添置邊件新電器？`,
        `記得去「🏅 徽章」睇下解鎖咗邊個跨科個人徽章呀！`,
      ];
      playChime('pop');
      showBubble(lines[Math.floor(Math.random() * lines.length)], true);
    });

    $('kh-clear-slot-btn')?.addEventListener('click', () => {
      if (!selectedSlotId) return;
      const hp = S.loadHomeProgress();
      if (hp.placed[activeRoomId] && hp.placed[activeRoomId][selectedSlotId]) {
        delete hp.placed[activeRoomId][selectedSlotId];
        S.saveHomeProgress(hp);
        playChime('pop');
        showToast('已收起呢件物品返倉庫（隨時可以再擺出嚟）');
        renderAll();
      }
    });

    $('kh-slot-banner-close')?.addEventListener('click', () => {
      selectedSlotId = null;
      renderAll();
    });

    document.querySelectorAll('#kh-cat-tabs .kh-cat-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.cat;
        playChime('pop');
        renderCatalog();
      });
    });

    renderAll();
    setTimeout(() => {
      showBubble(`歡迎返到${profileInfo().name}之家！點發光「＋」位佈置新屋啦！`, false);
    }, 350);
  }

  init();
})();
