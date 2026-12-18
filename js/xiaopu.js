/**
 * 熊貓小普・純普通話樂園（P1.5 + P2 + P3 完整版）
 * 全程 100% 純普通話語音互動：
 * - 6 大生活站：搵一搵（聽詞）→ 跟住講（錄音變聲）→ 小普商店（聽＋講句子）→ 餵竹子＋解鎖貼紙
 * - 📒 貼紙簿：點貼紙播普通話
 * - 🦖 聲母怪獸：學校 K2 拼音遊戲化溫習（重用 pth-content.js 詞庫與錄音）
 */
import {STATIONS, ALL_ITEMS, TONE_TRACKS, TONE_WORDS, stationById, itemById, clipSrc, helloClipFor} from './xiaopu-data.js?v=20261218-planb';
import {sounds, groups, groupNames} from './pth-content.js?v=20261117-focus-card';
import {wordAudioClips} from './pth-word-audio.js?v=20261004';

const $ = s => document.querySelector(s);
const player = $('#xpAudio');
const recPlayer = $('#recAudio');
const S = window.KakaStorage;
const profileId = S?.getActiveProfileId?.() || 'guest';
const persist = profileId !== 'guest' && Boolean(S);
const BAMBOO_PER_DAY = 5, MON_ROUNDS = 5;
const IMG = {
  wave: 'assets/pth/xiaopu/xiaopu-wave.webp',
  listen: 'assets/pth/xiaopu/xiaopu-listen.webp',
  cheer: 'assets/pth/xiaopu/xiaopu-cheer.webp',
};
const MON_COLORS = [
  ['#6366f1', '#4338ca'], ['#ec4899', '#be185d'], ['#10b981', '#047857'],
  ['#f59e0b', '#b45309'], ['#3b82f6', '#1d4ed8'], ['#8b5cf6', '#6d28d9'], ['#ef4444', '#b91c1c'],
];
const WARDROBE = Object.freeze([
  {id: 'none', name: '原裝小普', ico: '🐼', emoji: '', need: 0},
  {id: 'hat', name: '小草帽', ico: '👒', emoji: '👒', need: 2},
  {id: 'glasses', name: '太陽眼鏡', ico: '🕶️', emoji: '🕶️', need: 5},
  {id: 'crown', name: '小皇冠', ico: '👑', emoji: '👑', need: 8},
  {id: 'bow', name: '蝴蝶結', ico: '🎀', emoji: '🎀', need: 11},
  {id: 'space', name: '太空頭盔', ico: '🚀', emoji: '🪖', need: 14},
]);
const WEAR_KEY = `kaka-xiaopu-wear:${profileId}`;

let gen = 0, scene = 'map', station = STATIONS[0], pick = [], sessionItems = [];
let guestTalks = 0, guestBamboo = 0, guestCoinToday = false, equipped = 'none';
const guestStickers = new Set(), guestMonsters = new Set();
try { equipped = localStorage.getItem(WEAR_KEY) || 'none'; } catch { equipped = 'none'; }
const wait = ms => new Promise(r => setTimeout(r, ms));
const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const alive = g => g === gen;
const praiseClip = () => `praise-${1 + Math.floor(Math.random() * 3)}`;

/* ---------- 音頻控制器（純普通話，每次只播一段） ---------- */
let pending = null;
function settle(value) { const p = pending; pending = null; if (p) { clearTimeout(p.timer); p.resolve(value); } }
function stopAudio() { settle(false); player.onended = player.onerror = null; player.pause(); stopRecordedPlayback(); }
function playUrl(src, {rate = 1, keepPitch = true} = {}) {
  stopAudio();
  return new Promise(resolve => {
    pending = {resolve, timer: setTimeout(() => settle(true), 12000)};
    player.onended = () => settle(true);
    player.onerror = () => settle(true);
    player.src = src;
    player.playbackRate = rate;
    player.preservesPitch = keepPitch; player.webkitPreservesPitch = keepPitch;
    player.play().catch(() => settle(true));
  });
}
async function say(g, ...ids) {
  for (const id of ids) {
    if (!alive(g)) return false;
    if (!await playUrl(clipSrc(id)) || !alive(g)) return false;
  }
  return true;
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { player.pause(); stopRecording(); }
  else if (pending && player.src) player.play().catch(() => settle(true));
});

/* ---------- 進度儲存（沿用 kaka-learn-v1 Profile） ---------- */
function talkCount() { return persist ? S.loadRoundProgress('xiaopu-talk').length : guestTalks; }
function addTalk(id) {
  if (persist) S.saveRoundProgress('xiaopu-talk', [...S.loadRoundProgress('xiaopu-talk'), id]);
  else guestTalks++;
}
function passedKeys() { return persist ? Object.keys(S.loadState().passedKeys || {}) : []; }
function bambooCount() { return persist ? passedKeys().filter(k => k.startsWith('xiaopu-bamboo|')).length : guestBamboo; }
function addBamboo() {
  if (!persist) { guestBamboo++; return; }
  const day = S.todayKey();
  const today = passedKeys().filter(k => k.startsWith(`xiaopu-bamboo|${day}`)).length;
  if (today < BAMBOO_PER_DAY) S.markTopicPassed('xiaopu-bamboo', `${day}-${today + 1}`);
}
function stickerSet() {
  if (!persist) return guestStickers;
  return new Set(passedKeys().filter(k => k.startsWith('xiaopu-sticker|')).map(k => k.slice('xiaopu-sticker|'.length)));
}
function unlockStickers(ids) {
  for (const id of ids) {
    if (persist) S.markTopicPassed('xiaopu-sticker', id);
    else guestStickers.add(id);
  }
}
function monsterDoneSet() {
  if (!persist) return guestMonsters;
  return new Set(passedKeys().filter(k => k.startsWith('xiaopu-mon|')).map(k => k.slice('xiaopu-mon|'.length)));
}
function markMonsterDone(soundId) {
  if (persist) S.markTopicPassed('xiaopu-mon', soundId);
  else guestMonsters.add(soundId);
}
function hasTodayCoin() {
  if (!persist) return guestCoinToday;
  return Boolean(S.loadState().coinsToday?.xiaopu);
}
function awardTodayCoin() {
  if (!persist) { if (guestCoinToday) return false; guestCoinToday = true; return true; }
  return Boolean(S.earnCoinForMode?.('xiaopu', '普通話・熊貓小普')?.gained);
}
function todayStation() {
  const key = S?.todayKey?.() || new Date().toISOString().slice(0, 10);
  const hash = [...key].reduce((a, c) => a + c.charCodeAt(0), 0);
  return STATIONS[hash % STATIONS.length];
}
function applyAccessory() {
  const b = bambooCount();
  let item = WARDROBE.find(w => w.id === equipped) || WARDROBE[0];
  if (b < item.need) item = WARDROBE[0];
  document.querySelectorAll('.xp-acc').forEach(el => {
    el.dataset.acc = item.id;
    el.textContent = item.emoji;
  });
}
function setEquipped(id) {
  equipped = id;
  try { localStorage.setItem(WEAR_KEY, id); } catch { /* ignore */ }
  applyAccessory();
}
function renderHud() {
  const b = bambooCount(), st = stickerSet().size, mon = monsterDoneSet().size;
  $('#bambooBadge').textContent = `🎋 ${b}`;
  $('#stickerCount').textContent = String(st);
  $('#monsterSub').textContent = `學校拼音溫習・已餵飽 ${mon}/${sounds.length} 隻`;
  $('#parentStats').textContent = `今日開口講普通話：${talkCount()} 次・已收集貼紙：${st}/${ALL_ITEMS.length} 張・已餵飽怪獸：${mon}/${sounds.length} 隻・小普竹子：${b} 枝`;
  applyAccessory();
}

/* ---------- 通用繪製 ---------- */
function renderArt(item, {word = false, hideWord = false} = {}) {
  let art = '';
  if (item.img) art = `<img class="xp-art-img" src="${item.img}" alt="" draggable="false">`;
  else if (item.swatch) art = `<span class="xp-art-swatch" style="background:${item.swatch};${item.stroke ? `--swatch-stroke:${item.stroke}` : ''}"></span>`;
  else if (item.num != null) art = `<span class="xp-art-num"><b>${item.num}</b><span class="xp-art-num-dots">${'⭐'.repeat(item.num)}</span></span>`;
  else art = `<span class="xp-art-emoji" style="background:${item.bg || '#fff'}">${item.emoji}</span>`;
  return art + (word ? `<span class="xp-card-word"${hideWord ? ' hidden' : ''}>${item.word}</span>` : '');
}
function dots(el, total, done) {
  el.innerHTML = Array.from({length: total}, (_, i) => `<span class="${i < done ? 'on' : ''}"></span>`).join('');
}
function setPanda(el, pose) { el.src = IMG[pose]; el.classList.remove('xp-hop'); void el.offsetWidth; el.classList.add('xp-hop'); }

const ORDER = ['g1', 'g2', 'g3', 'feed'];
function show(id) {
  scene = id;
  document.body.dataset.scene = id;
  document.querySelectorAll('.xp-scene').forEach(s => { s.hidden = s.id !== id; });
  const at = ORDER.indexOf(id);
  document.querySelectorAll('.xp-steps li').forEach((li, i) => {
    li.classList.toggle('done', at > i);
    li.classList.toggle('now', at === i);
  });
  $('#backBtn').textContent = id === 'map' ? '← 普通話' : '← 地圖';
  window.scrollTo(0, 0);
}

/* ---------- 錄音模組（iOS Safari 兼容：錄完即釋放咪高峰 + Web Audio 穩定回放與變聲） ---------- */
let stream = null, recorder = null, recordTimer = null, lastClip = null, lastBuffer = null;
let playCtx = null, activeSource = null, recPending = null;
const micSupported = () => Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
let micBlocked = false;

function unlockPlayback() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx && !playCtx) playCtx = new Ctx();
    if (playCtx && playCtx.state === 'suspended') playCtx.resume().catch(() => {});
  } catch { /* ignore */ }
}
function stopMicTracks() {
  if (!stream) return;
  stream.getTracks().forEach(t => { try { t.stop(); } catch { /* ignore */ } });
  stream = null;
}
function stopRecordedPlayback() {
  if (activeSource) {
    try { activeSource.onended = null; activeSource.stop(); } catch { /* ignore */ }
    activeSource = null;
  }
  if (recPending) { clearTimeout(recPending.timer); const r = recPending.resolve; recPending = null; r(false); }
  recPlayer.onended = recPlayer.onerror = null;
  recPlayer.pause();
}
function dropClip() {
  stopRecordedPlayback();
  if (lastClip) URL.revokeObjectURL(lastClip);
  lastClip = null; lastBuffer = null;
}
function stopRecording() {
  clearTimeout(recordTimer); recordTimer = null;
  if (recorder && recorder.state !== 'inactive') { try { recorder.stop(); } catch { recorder = null; } }
}
function releaseMic() {
  stopRecording(); stopMicTracks(); dropClip();
}
async function prepareRecordedClip(blob) {
  dropClip();
  if (!blob || blob.size === 0) return false;
  lastClip = URL.createObjectURL(blob);
  if (playCtx) {
    try {
      const ab = await blob.arrayBuffer();
      lastBuffer = await playCtx.decodeAudioData(ab.slice(0));
    } catch { lastBuffer = null; }
  }
  return true;
}
async function playRecorded({rate = 1} = {}) {
  stopAudio();
  if (playCtx && lastBuffer) {
    try {
      if (playCtx.state === 'suspended') await playCtx.resume();
      return await new Promise(resolve => {
        const src = playCtx.createBufferSource();
        src.buffer = lastBuffer;
        src.playbackRate.value = rate;
        src.connect(playCtx.destination);
        activeSource = src;
        const done = ok => {
          if (activeSource === src) activeSource = null;
          if (recPending) { clearTimeout(recPending.timer); recPending = null; }
          resolve(ok);
        };
        recPending = {resolve: () => done(false), timer: setTimeout(() => done(true), 8000)};
        src.onended = () => done(true);
        src.start(0);
      });
    } catch { /* fallback to <audio> */ }
  }
  if (!lastClip) return false;
  return new Promise(resolve => {
    const done = ok => {
      if (recPending) { clearTimeout(recPending.timer); recPending = null; }
      recPlayer.onended = recPlayer.onerror = null;
      resolve(ok);
    };
    recPending = {resolve: () => done(false), timer: setTimeout(() => done(true), 8000)};
    recPlayer.onended = () => done(true);
    recPlayer.onerror = () => done(false);
    recPlayer.src = lastClip;
    recPlayer.playbackRate = rate;
    recPlayer.preservesPitch = rate === 1; recPlayer.webkitPreservesPitch = rate === 1;
    recPlayer.play().catch(() => done(false));
  });
}
async function beginRecord(g, micEl, onDone, onFail) {
  unlockPlayback();
  if (recorder) { stopRecording(); return; }
  stopAudio();
  stopMicTracks();
  try {
    stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true}});
  } catch { micBlocked = true; onFail(); return; }
  if (!alive(g)) { stopMicTracks(); return; }
  const type = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find(t => {
    try { return MediaRecorder.isTypeSupported(t); } catch { return false; }
  });
  const chunks = [];
  try { recorder = type ? new MediaRecorder(stream, {mimeType: type}) : new MediaRecorder(stream); }
  catch {
    try { recorder = new MediaRecorder(stream); } catch { recorder = null; }
  }
  if (!recorder) { stopMicTracks(); micBlocked = true; onFail(); return; }
  const active = recorder;
  active.ondataavailable = e => { if (e.data?.size) chunks.push(e.data); };
  active.onstop = () => {
    stopMicTracks();
    if (recorder === active) recorder = null;
    micEl.classList.remove('rec');
    if (!alive(g)) return;
    const blob = new Blob(chunks, {type: active.mimeType || type || chunks[0]?.type || 'audio/mp4'});
    onDone(blob);
  };
  micEl.classList.remove('ready'); micEl.classList.add('rec');
  try { active.start(250); } catch { active.start(); }
  recordTimer = setTimeout(stopRecording, 2800);
}
window.addEventListener('pagehide', () => { stopAudio(); releaseMic(); });

/* ---------- 主地圖 ---------- */
function renderMap() {
  const unlocked = stickerSet();
  const todaySt = todayStation();
  const coinDone = hasTodayCoin();
  $('#dailyMission').classList.toggle('done', coinDone);
  $('#missionBadge').textContent = coinDone ? '✅ 今日完成' : '⭐ 今日任務';
  $('#missionText').textContent = coinDone
    ? `今日普通話金幣已領取！再玩「${todaySt.title}」賺竹子`
    : `玩「${todaySt.title}」賺今日普通話金幣`;
  $('#missionCoin').textContent = coinDone ? '🪙 已領' : '🪙 +1';
  $('#dailyMission').onclick = () => startStation(todaySt.id);

  $('#stationGrid').innerHTML = STATIONS.map(st => {
    const got = st.items.filter(it => unlocked.has(it.id)).length;
    const isToday = st.id === todaySt.id;
    return `<button type="button" class="xp-station ${isToday ? 'is-today' : ''}" data-station="${st.id}" style="--st-bg:${st.color};--st-accent:${st.accent}">
      ${isToday ? '<span class="xp-station-star" aria-hidden="true">⭐</span>' : ''}
      <span class="xp-station-ico" aria-hidden="true">${st.icon}</span>
      <span class="xp-station-title">${st.title}</span>
      <span class="xp-station-meta">📒 ${got}/${st.items.length}</span>
    </button>`;
  }).join('');
  $('#stationGrid').querySelectorAll('[data-station]').forEach(btn => {
    btn.onclick = () => startStation(btn.dataset.station);
  });
  renderHud();
}
function openMap() {
  gen++; stopAudio(); releaseMic();
  renderMap(); show('map');
}
$('#heroPandaBtn').onclick = () => {
  const g = ++gen; setPanda($('#mapPanda'), 'wave');
  say(g, helloClipFor(profileId));
};

/* ---------- 開始一站（G1 → G2 → G3 → 餵竹子） ---------- */
async function startStation(stationId) {
  const g = ++gen;
  stopAudio(); releaseMic();
  station = stationById(stationId);
  pick = shuffle(station.items).slice(0, station.g1Rounds);
  sessionItems = [...pick];
  show('g1');
  if (!await say(g, 'g1-intro')) return;
  g1Round(g, 0);
}

/* ---------- 遊戲 1：聽詞搵圖 ---------- */
let g1 = null;
function g1Round(g, index) {
  if (!alive(g)) return;
  if (index >= station.g1Rounds) { g2Start(g); return; }
  const target = pick[index];
  const others = shuffle(station.items.filter(it => it.id !== target.id)).slice(0, 2);
  g1 = {g, index, target, busy: false, wrong: 0};
  dots($('#g1Dots'), station.g1Rounds, index);
  setPanda($('#g1Panda'), 'listen');
  $('#g1Cards').innerHTML = shuffle([target, ...others]).map(it =>
    `<button type="button" class="xp-card" data-id="${it.id}" aria-label="${it.word}">${renderArt(it, {word: true, hideWord: true})}</button>`
  ).join('');
  $('#g1Cards').querySelectorAll('.xp-card').forEach(card => { card.onclick = () => g1Tap(card); });
  say(g, `q-${target.id}`);
}
$('#g1Replay').onclick = () => { if (g1 && !g1.busy && alive(g1.g)) say(g1.g, `q-${g1.target.id}`); };
async function g1Tap(card) {
  const round = g1;
  if (!round || round.busy || !alive(round.g)) return;
  round.busy = true;
  const {g, target} = round;
  const item = itemById(card.dataset.id);
  if (item.id === target.id) {
    card.classList.add('yes'); card.querySelector('.xp-card-word').hidden = false;
    $('#g1Cards').querySelectorAll('.xp-card').forEach(c => { if (c !== card) c.classList.add('fade'); });
    setPanda($('#g1Panda'), 'cheer');
    dots($('#g1Dots'), station.g1Rounds, round.index + 1);
    if (!await say(g, 'yes', `w-${target.id}`, praiseClip())) return;
    await wait(300);
    g1Round(g, round.index + 1);
    return;
  }
  round.wrong++;
  card.classList.remove('nope'); void card.offsetWidth; card.classList.add('nope');
  card.querySelector('.xp-card-word').hidden = false;
  if (!await say(g, 'this-is', `w-${item.id}`)) return;
  card.querySelector('.xp-card-word').hidden = true;
  if (round.wrong >= 2) $('#g1Cards').querySelector(`[data-id="${target.id}"]`)?.classList.add('hint');
  round.busy = false;
  say(g, `q-${target.id}`);
}

/* ---------- 遊戲 2：純普通話跟講變聲機 ---------- */
let g2 = null;
async function g2Start(g) { show('g2'); g2Round(g, 0, true); }
async function g2Round(g, index, first = false) {
  if (!alive(g)) return;
  if (index >= station.g2Rounds) { g3Start(g); return; }
  const item = pick[index % pick.length];
  g2 = {g, index, item, busy: true};
  dropClip();
  dots($('#g2Dots'), station.g2Rounds, index);
  $('#g2Item').innerHTML = renderArt(item, {word: true});
  $('#g2Next').hidden = true; $('#g2Mine').hidden = true; $('#g2Funny').hidden = true; $('#g2MicNote').hidden = true;
  $('#g2Mic').disabled = true; $('#g2Mic').classList.remove('ready', 'rec');
  setPanda($('#g2Panda'), 'wave');
  if (first && !await say(g, 'g2-intro')) return;
  if (!await say(g, 'listen-me', `w-${item.id}`)) return;
  await g2Prompt(g);
}
async function g2Prompt(g) {
  if (!micSupported() || micBlocked) {
    if (!await say(g, 'nomic', `w-${g2.item.id}`)) return;
    await wait(2000); if (!alive(g)) return;
    addTalk(g2.item.id); renderHud();
    setPanda($('#g2Panda'), 'cheer');
    if (!await say(g, praiseClip())) return;
    g2.busy = false; $('#g2Next').hidden = false;
    return;
  }
  setPanda($('#g2Panda'), 'listen');
  if (!await say(g, 'yourturn')) return;
  g2.busy = false;
  $('#g2Mic').disabled = false; $('#g2Mic').classList.add('ready');
}
$('#g2Hear').onclick = () => { if (g2 && !g2.busy && !recorder && alive(g2.g)) say(g2.g, `w-${g2.item.id}`); };
$('#g2Next').onclick = () => { if (g2 && alive(g2.g)) { stopAudio(); g2Round(g2.g, g2.index + 1); } };
$('#g2Mine').onclick = () => { unlockPlayback(); if (lastClip && g2 && !g2.busy) playRecorded({rate: 1}); };
$('#g2Funny').onclick = () => { unlockPlayback(); if (lastClip && g2 && !g2.busy) playRecorded({rate: 1.42}); };
$('#g2Mic').onclick = () => {
  if (!g2 || g2.busy || !alive(g2.g)) return;
  const round = g2;
  $('#g2MicNote').hidden = true;
  beginRecord(round.g, $('#g2Mic'), async blob => {
    if (round !== g2) return;
    round.busy = true; $('#g2Mic').disabled = true;
    const ok = await prepareRecordedClip(blob);
    if (!ok) {
      round.busy = false;
      $('#g2Mic').disabled = false; $('#g2Mic').classList.add('ready');
      $('#g2MicNote').textContent = '未錄到聲音，再撳紅色咪大聲講一次！';
      $('#g2MicNote').hidden = false;
      return;
    }
    addTalk(round.item.id); renderHud();
    setPanda($('#g2Panda'), 'listen');
    const played = await playRecorded({rate: 1});
    if (!alive(round.g) || round !== g2) return;
    if (!played) {
      $('#g2MicNote').textContent = '錄好喇！撳 ▶ 聽返你把聲';
      $('#g2MicNote').hidden = false;
    }
    if (!await say(round.g, `w-${round.item.id}`)) return;
    setPanda($('#g2Panda'), 'cheer');
    if (!await say(round.g, praiseClip())) return;
    round.busy = false;
    $('#g2Mic').disabled = false; $('#g2Mic').classList.add('ready');
    $('#g2Mine').hidden = !lastClip; $('#g2Funny').hidden = !lastClip; $('#g2Next').hidden = false;
  }, () => { $('#g2Mic').disabled = true; $('#g2Mic').classList.remove('ready'); g2Prompt(round.g); });
};

/* ---------- 遊戲 3：小普商店／句子時間（前 2 題聽句子、後 2 題講句子） ---------- */
let g3 = null;
function sentenceText(item) {
  if (item.q) return item.q;
  if (station.g3Type === 'shop') return `我要${item.word}！`;
  if (station.g3Type === 'touch') return `摸摸你的${item.word}！`;
  return `這是${item.word}。`;
}
function sentenceClips(item) {
  if (item.q || station.g3Type === 'shop' || station.g3Type === 'touch') return [`q-${item.id}`];
  return ['this-is', `w-${item.id}`];
}
async function g3Start(g) { show('g3'); g3Round(g, 0); }
async function g3Round(g, index) {
  if (!alive(g)) return;
  if (index >= station.g3Rounds) { releaseMic(); feedStart(g); return; }
  const speakPhase = index >= 2;
  const item = pick[index % pick.length];
  g3 = {g, index, item, speakPhase, busy: true};
  dropClip();
  dots($('#g3Dots'), station.g3Rounds, index);
  $('#g3Cards').hidden = speakPhase;
  $('#g3Speak').hidden = !speakPhase;
  $('#g3Sentence').textContent = speakPhase ? sentenceText(item) : (station.g3Type === 'shop' ? '🛒 小普商店' : '🗣️ 聽句子');

  if (!speakPhase) {
    setPanda($('#g3Panda'), 'listen');
    const others = shuffle(station.items.filter(it => it.id !== item.id)).slice(0, 2);
    $('#g3Cards').innerHTML = shuffle([item, ...others]).map(it =>
      `<button type="button" class="xp-card" data-id="${it.id}" aria-label="${it.word}">${renderArt(it, {word: true})}</button>`
    ).join('');
    $('#g3Cards').querySelectorAll('.xp-card').forEach(card => { card.onclick = () => g3Tap(card); });
    if (index === 0) {
      const intro = station.g3Type === 'shop' ? 'g3-shop-listen' : station.g3Type === 'touch' ? 'g3-touch-listen' : 'g3-show-listen';
      if (!await say(g, intro)) return;
    }
    g3.busy = false;
    say(g, ...sentenceClips(item));
    return;
  }

  // 角色互換：卡卡講句子
  $('#g3Target').innerHTML = renderArt(item, {word: true});
  $('#g3Next').hidden = true; $('#g3Mine').hidden = true; $('#g3Funny').hidden = true; $('#g3MicNote').hidden = true;
  $('#g3Mic').disabled = true; $('#g3Mic').classList.remove('ready', 'rec');
  setPanda($('#g3Panda'), 'wave');
  if (index === 2) {
    const intro = station.g3Type === 'shop' ? 'g3-shop-speak' : station.g3Type === 'touch' ? 'g3-touch-speak' : 'g3-show-speak';
    if (!await say(g, intro)) return;
  }
  const ask = station.g3Type === 'shop' ? 'g3-want-ask' : 'g3-what-ask';
  if (!await say(g, ask, ...sentenceClips(item))) return;
  await g3PromptSpeak(g);
}
async function g3PromptSpeak(g) {
  if (!micSupported() || micBlocked) {
    if (!await say(g, 'nomic', ...sentenceClips(g3.item))) return;
    await wait(2200); if (!alive(g)) return;
    addTalk(g3.item.id); renderHud();
    setPanda($('#g3Panda'), 'cheer');
    if (!await say(g, station.g3Type === 'shop' ? 'g3-give' : praiseClip())) return;
    g3.busy = false; $('#g3Next').hidden = false;
    return;
  }
  setPanda($('#g3Panda'), 'listen');
  if (!await say(g, 'yourturn')) return;
  g3.busy = false;
  $('#g3Mic').disabled = false; $('#g3Mic').classList.add('ready');
}
$('#g3Replay').onclick = () => { if (g3 && !g3.busy && !recorder && alive(g3.g)) say(g3.g, ...sentenceClips(g3.item)); };
$('#g3Hear').onclick = () => { if (g3 && !g3.busy && !recorder && alive(g3.g)) say(g3.g, ...sentenceClips(g3.item)); };
$('#g3Next').onclick = () => { if (g3 && alive(g3.g)) { stopAudio(); g3Round(g3.g, g3.index + 1); } };
$('#g3Mine').onclick = () => { unlockPlayback(); if (lastClip && g3 && !g3.busy) playRecorded({rate: 1}); };
$('#g3Funny').onclick = () => { unlockPlayback(); if (lastClip && g3 && !g3.busy) playRecorded({rate: 1.42}); };
async function g3Tap(card) {
  const round = g3;
  if (!round || round.busy || round.speakPhase || !alive(round.g)) return;
  round.busy = true;
  const item = itemById(card.dataset.id);
  if (item.id === round.item.id) {
    card.classList.add('yes', 'fly-up');
    setPanda($('#g3Panda'), 'cheer');
    dots($('#g3Dots'), station.g3Rounds, round.index + 1);
    if (!await say(round.g, station.g3Type === 'shop' ? 'g3-thanks' : praiseClip())) return;
    await wait(250);
    g3Round(round.g, round.index + 1);
    return;
  }
  card.classList.remove('nope'); void card.offsetWidth; card.classList.add('nope');
  if (!await say(round.g, 'this-is', `w-${item.id}`)) return;
  round.busy = false;
  say(round.g, ...sentenceClips(round.item));
}
$('#g3Mic').onclick = () => {
  if (!g3 || g3.busy || !g3.speakPhase || !alive(g3.g)) return;
  const round = g3;
  $('#g3MicNote').hidden = true;
  beginRecord(round.g, $('#g3Mic'), async blob => {
    if (round !== g3) return;
    round.busy = true; $('#g3Mic').disabled = true;
    const ok = await prepareRecordedClip(blob);
    if (!ok) {
      round.busy = false;
      $('#g3Mic').disabled = false; $('#g3Mic').classList.add('ready');
      $('#g3MicNote').textContent = '未錄到聲音，再撳紅色咪大聲講一次！';
      $('#g3MicNote').hidden = false;
      return;
    }
    addTalk(round.item.id); renderHud();
    setPanda($('#g3Panda'), 'listen');
    const played = await playRecorded({rate: 1});
    if (!alive(round.g) || round !== g3) return;
    if (!played) {
      $('#g3MicNote').textContent = '錄好喇！撳 ▶ 聽返你把聲';
      $('#g3MicNote').hidden = false;
    }
    setPanda($('#g3Panda'), 'cheer');
    if (!await say(round.g, station.g3Type === 'shop' ? 'g3-give' : praiseClip())) return;
    round.busy = false;
    $('#g3Mic').disabled = false; $('#g3Mic').classList.add('ready');
    $('#g3Mine').hidden = !lastClip; $('#g3Funny').hidden = !lastClip; $('#g3Next').hidden = false;
  }, () => { $('#g3Mic').disabled = true; $('#g3Mic').classList.remove('ready'); g3PromptSpeak(round.g); });
};

/* ---------- 餵竹子＋解鎖貼紙 ---------- */
let fed = false;
function renderBambooRow() {
  const n = bambooCount();
  $('#bambooRow').innerHTML = n > 20 ? `${'🎋'.repeat(20)}<b>×${n}</b>` : '🎋'.repeat(n);
}
async function feedStart(g) {
  show('feed'); fed = false;
  setPanda($('#feedPanda'), 'listen');
  $('#feedBtn').hidden = false; $('#feedBtn').classList.remove('fly'); $('#feedBtn').disabled = true;
  $('#rewardBanners').hidden = true; $('#unlockedRow').hidden = true; $('#endActions').hidden = true;
  renderBambooRow();
  if (!await say(g, 'feed-ask')) return;
  $('#feedBtn').disabled = false;
}
$('#feedBtn').onclick = async () => {
  if (fed) return;
  fed = true; const g = gen;
  stopAudio();
  $('#feedBtn').disabled = true; $('#feedBtn').classList.add('fly');
  await wait(620); if (!alive(g)) return;
  $('#feedBtn').hidden = true;
  const before = bambooCount();
  addBamboo();
  const after = bambooCount();
  const gainedCoin = awardTodayCoin();
  const newWear = WARDROBE.find(w => w.need > before && w.need <= after);
  if (newWear) setEquipped(newWear.id);
  unlockStickers(sessionItems.map(it => it.id));
  renderHud(); renderBambooRow();
  const pills = [];
  if (gainedCoin) pills.push('<span class="xp-reward-pill">🪙 今日普通話金幣 +1！</span>');
  if (newWear) pills.push(`<span class="xp-reward-pill">👗 解鎖新裝扮：${newWear.ico} ${newWear.name}！</span>`);
  $('#rewardBanners').innerHTML = pills.join('');
  $('#rewardBanners').hidden = pills.length === 0;
  $('#unlockedRow').innerHTML = sessionItems.map(it => `<span class="xp-mini-sticker">✨ ${it.word}</span>`).join('');
  $('#unlockedRow').hidden = false;
  setPanda($('#feedPanda'), 'cheer');
  const clips = ['feed-thanks'];
  if (gainedCoin) clips.push('coin-win');
  if (newWear) clips.push('hat-unlock');
  if (!await say(g, ...clips)) return;
  setPanda($('#feedPanda'), 'wave');
  $('#endActions').hidden = false;
  say(g, 'done-bye');
};
$('#againBtn').onclick = () => startStation(station.id);
$('#toMapBtn').onclick = openMap;

/* ---------- 小普衣櫃（換裝成長） ---------- */
function renderWardrobeGrid() {
  const b = bambooCount();
  const nextLock = WARDROBE.find(w => b < w.need);
  $('#wardrobeSub').textContent = nextLock
    ? `目前有 ${b} 枝竹・再儲 ${nextLock.need - b} 枝解鎖 ${nextLock.ico} ${nextLock.name}`
    : `全部裝扮都解鎖喇！點一下幫小普換衫！`;
  $('#wardrobeGrid').innerHTML = WARDROBE.map(w => {
    const unlocked = b >= w.need;
    const isOn = unlocked && equipped === w.id;
    return `<button type="button" class="xp-wear-tile ${isOn ? 'active' : ''} ${unlocked ? '' : 'locked'}" data-wear="${w.id}" ${unlocked ? '' : 'disabled'}>
      <span class="xp-wear-ico" aria-hidden="true">${w.ico}</span>
      <span class="xp-wear-name">${w.name}</span>
      <span class="xp-wear-req">${isOn ? '✓ 戴緊' : unlocked ? '點我換上' : `🎋 ${b}/${w.need}`}</span>
    </button>`;
  }).join('');
  $('#wardrobeGrid').querySelectorAll('[data-wear]:not(:disabled)').forEach(btn => {
    btn.onclick = () => {
      setEquipped(btn.dataset.wear);
      setPanda($('#wardrobePanda'), 'cheer');
      renderWardrobeGrid();
      say(gen, praiseClip());
    };
  });
}
function openWardrobe() {
  const g = ++gen; stopAudio(); releaseMic();
  renderWardrobeGrid(); applyAccessory();
  show('wardrobe');
  say(g, 'wardrobe-intro');
}
$('#wardrobeBtn').onclick = openWardrobe;

/* ---------- 貼紙簿（點貼紙播普通話） ---------- */
function openStickers() {
  const g = ++gen; stopAudio(); releaseMic();
  const unlocked = stickerSet();
  $('#stickerTotal').textContent = `已收集 ${unlocked.size}/${ALL_ITEMS.length} 張・點貼紙聽普通話`;
  $('#stickerGroups').innerHTML = STATIONS.map(st => {
    const got = st.items.filter(it => unlocked.has(it.id)).length;
    return `<section class="xp-sticker-sec"><h3><span>${st.icon} ${st.title}</span><span>${got}/${st.items.length}</span></h3>
      <div class="xp-sticker-grid">${st.items.map(it => {
        const on = unlocked.has(it.id);
        return `<button type="button" class="xp-sticker-tile ${on ? 'unlocked' : 'locked'}" data-st-item="${it.id}" ${on ? '' : 'disabled'} aria-label="${on ? it.word : '未解鎖'}">
          ${renderArt(it)}<span class="lbl">${on ? it.word : '？'}</span></button>`;
      }).join('')}</div></section>`;
  }).join('');
  $('#stickerGroups').querySelectorAll('.unlocked').forEach(btn => {
    btn.onclick = () => {
      const id = btn.dataset.stItem;
      btn.classList.remove('xp-hop'); void btn.offsetWidth; btn.classList.add('xp-hop');
      say(gen, `w-${id}`);
    };
  });
  show('stickers');
  say(g, 'sticker-intro');
}
$('#stickerBtn').onclick = openStickers;

/* ---------- 遊戲 4：聲母怪獸（學校 K2 拼音溫習） ---------- */
let monGroup = groups[0], monTarget = null, monRound = 0, monBusy = false, monCurrentWord = null;
function playPthWord(g, word) {
  const clip = wordAudioClips[word.audioKey];
  if (!clip) return Promise.resolve(true);
  return playUrl(clip.src);
}
function openMonster() {
  const g = ++gen; stopAudio(); releaseMic();
  show('monster');
  renderMonsterGroups();
  selectMonsterGroup(monGroup, true);
  say(g, 'mon-intro');
}
function renderMonsterGroups() {
  const done = monsterDoneSet();
  $('#monGroups').innerHTML = groups.map(grp => {
    const list = sounds.filter(s => s.group === grp);
    const got = list.filter(s => done.has(s.id)).length;
    return `<button type="button" class="xp-chip ${grp === monGroup ? 'active' : ''}" data-mgrp="${grp}">${groupNames[grp]}${got ? ` (${got}/${list.length})` : ''}</button>`;
  }).join('');
  $('#monGroups').querySelectorAll('[data-mgrp]').forEach(btn => {
    btn.onclick = () => selectMonsterGroup(btn.dataset.mgrp, false);
  });
}
function selectMonsterGroup(grp, silent = false) {
  monGroup = grp;
  const list = sounds.filter(s => s.group === grp);
  const done = monsterDoneSet();
  const color = MON_COLORS[groups.indexOf(grp) % MON_COLORS.length];
  $('#monAvatar').style.setProperty('--mon-c', color[0]);
  $('#monAvatar').style.setProperty('--mon-h', color[1]);
  renderMonsterGroups();
  $('#monInitials').innerHTML = list.map((s, i) =>
    `<button type="button" class="xp-chip xp-chip-init ${i === 0 ? 'active' : ''}" data-minit="${s.id}">${s.name}${done.has(s.id) ? ' ⭐' : ''}</button>`
  ).join('');
  $('#monInitials').querySelectorAll('[data-minit]').forEach(btn => {
    btn.onclick = () => startMonsterFor(btn.dataset.minit);
  });
  startMonsterFor(list[0].id, silent);
}
function startMonsterFor(soundId, silent = false) {
  const g = silent ? gen : ++gen;
  if (!silent) stopAudio();
  monTarget = sounds.find(s => s.id === soundId);
  monRound = 0; monBusy = false;
  $('#monBadge').textContent = monTarget.name;
  $('#monEnd').hidden = true; $('#monCards').hidden = false;
  $('#monInitials').querySelectorAll('[data-minit]').forEach(b => b.classList.toggle('active', b.dataset.minit === soundId));
  nextMonsterRound(g, silent);
}
function nextMonsterRound(g, silent = false) {
  if (!alive(g)) return;
  if (monRound >= MON_ROUNDS) {
    $('#monCards').hidden = true; $('#monEnd').hidden = false;
    markMonsterDone(monTarget.id);
    addBamboo(); renderHud();
    renderMonsterGroups();
    const activeBtn = $('#monInitials').querySelector(`[data-minit="${monTarget.id}"]`);
    if (activeBtn && !activeBtn.textContent.includes('⭐')) activeBtn.textContent = `${monTarget.name} ⭐`;
    popMonster('🎉');
    say(g, 'mon-win');
    return;
  }
  dots($('#monDots'), MON_ROUNDS, monRound);
  const sameGroup = sounds.filter(s => s.group === monGroup && s.id !== monTarget.id);
  const rightWord = monTarget.examples[monRound % monTarget.examples.length];
  monCurrentWord = rightWord;
  const distractors = shuffle(sameGroup.flatMap(s => s.examples)).slice(0, 2);
  const choices = shuffle([rightWord, ...distractors]);
  $('#monCards').innerHTML = choices.map(w => `
    <div class="xp-card xp-mon-card" role="button" tabindex="0" data-mword="${w.audioKey}" data-minit="${w.initial}" aria-label="餵怪獸食${w.word}">
      <button type="button" class="xp-mon-card-listen" data-mlisten="${w.audioKey}" aria-label="聽${w.word}">🔊</button>
      <span class="xp-mon-card-emoji" aria-hidden="true">${w.emoji}</span>
      <span class="xp-mon-card-word">${w.word}</span>
    </div>`).join('');
  $('#monCards').querySelectorAll('[data-mlisten]').forEach(btn => {
    btn.onclick = e => {
      e.stopPropagation();
      const w = choices.find(x => x.audioKey === btn.dataset.mlisten);
      if (w && !monBusy) playPthWord(gen, w);
    };
  });
  $('#monCards').querySelectorAll('.xp-mon-card').forEach(card => {
    const feed = () => feedMonster(card, choices.find(x => x.audioKey === card.dataset.mword));
    card.onclick = feed;
    card.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); feed(); } };
  });
  if (!silent) playPthWord(g, rightWord);
}
function popMonster(text) {
  const el = $('#monPop'); el.textContent = text; el.hidden = false;
  setTimeout(() => { el.hidden = true; }, 900);
}
async function feedMonster(card, word) {
  if (monBusy || !word) return;
  const g = gen; monBusy = true;
  const av = $('#monAvatar');
  if (word.initial === monTarget.id) {
    card.classList.add('yes', 'fly-up');
    av.classList.remove('chomp'); void av.offsetWidth; av.classList.add('chomp');
    popMonster('啊嗚！');
    monRound++;
    dots($('#monDots'), MON_ROUNDS, monRound);
    if (!await playPthWord(g, word) || !alive(g)) return;
    if (!await say(g, 'mon-yum') || !alive(g)) return;
    monBusy = false;
    nextMonsterRound(g);
    return;
  }
  card.classList.remove('nope'); void card.offsetWidth; card.classList.add('nope');
  av.classList.remove('spit'); void av.offsetWidth; av.classList.add('spit');
  popMonster('呸！');
  if (!await playPthWord(g, word) || !alive(g)) return;
  if (!await say(g, 'mon-yuck') || !alive(g)) return;
  monBusy = false;
}
$('#monHintAudio').onclick = () => { if (monCurrentWord && !monBusy) playPthWord(gen, monCurrentWord); };
$('#monAgainBtn').onclick = () => startMonsterFor(monTarget.id);
$('#monMapBtn').onclick = openMap;
$('#openMonsterBtn').onclick = openMonster;

/* ---------- 遊戲 5：聲調過山車（四聲聽辨＋試坐小車） ---------- */
const TONE_ROUNDS = 5;
let toneMode = 'play', toneList = [], toneIdx = 0, toneBusy = false, toneWrong = 0, cartRaf = null;
function setCoasterTrack(track) {
  const path = $('#coasterTrack'), bg = $('#coasterTrackBg'), cart = $('#coasterCart');
  path.setAttribute('d', track.path);
  bg.setAttribute('d', track.path);
  path.setAttribute('stroke', track.color);
  const pt = path.getPointAtLength(0);
  cart.setAttribute('transform', `translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)})`);
}
function rideCoaster(track, duration = 900) {
  if (cartRaf) cancelAnimationFrame(cartRaf);
  setCoasterTrack(track);
  const path = $('#coasterTrack'), cart = $('#coasterCart');
  const total = path.getTotalLength();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const end = path.getPointAtLength(total);
    cart.setAttribute('transform', `translate(${end.x.toFixed(1)},${end.y.toFixed(1)})`);
    return Promise.resolve();
  }
  return new Promise(resolve => {
    const start = performance.now();
    const step = now => {
      const t = Math.min(1, (now - start) / duration);
      const pt = path.getPointAtLength(t * total);
      cart.setAttribute('transform', `translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)})`);
      if (t < 1) cartRaf = requestAnimationFrame(step);
      else { cartRaf = null; resolve(); }
    };
    cartRaf = requestAnimationFrame(step);
  });
}
function renderToneChoices() {
  $('#toneChoices').innerHTML = TONE_TRACKS.map(tr => `
    <button type="button" class="xp-tone-card" data-tone="${tr.tone}" style="--t-bg:${tr.bg};--t-c:${tr.color}">
      <svg viewBox="0 0 300 150" aria-hidden="true">
        <path d="${tr.path}" fill="none" stroke="${tr.color}" stroke-width="14" stroke-linecap="round"/>
      </svg>
      <strong>${tr.name}</strong>
      <small>${tr.tone} 聲 · ${tr.demo}</small>
    </button>`).join('');
  $('#toneChoices').querySelectorAll('[data-tone]').forEach(btn => {
    btn.onclick = () => onTonePick(Number(btn.dataset.tone), btn);
  });
}
function setToneMode(mode) {
  const g = ++gen; stopAudio();
  toneMode = mode; toneBusy = false;
  $('#toneModePlay').classList.toggle('active', mode === 'play');
  $('#toneModeTry').classList.toggle('active', mode === 'try');
  $('#toneEnd').hidden = true; $('#toneChoices').hidden = false;
  $('#toneWordCard').hidden = mode === 'try';
  $('#toneDots').hidden = mode === 'try';
  renderToneChoices();
  if (mode === 'try') {
    setCoasterTrack(TONE_TRACKS[0]);
    $('#coasterLabel').textContent = '點一條軌道，試坐小車！';
    say(g, 'tone-try');
    return;
  }
  toneList = shuffle(TONE_WORDS).slice(0, TONE_ROUNDS);
  toneIdx = 0;
  startToneRound(g, true);
}
async function startToneRound(g, first = false) {
  if (!alive(g)) return;
  if (toneIdx >= TONE_ROUNDS) {
    $('#toneChoices').hidden = true; $('#toneEnd').hidden = false;
    $('#coasterLabel').textContent = '🎉 過山車到站啦！';
    addBamboo(); renderHud();
    say(g, 'tone-win');
    return;
  }
  const tw = toneList[toneIdx];
  toneWrong = 0; toneBusy = true;
  dots($('#toneDots'), TONE_ROUNDS, toneIdx);
  $('#toneEmoji').textContent = tw.emoji;
  $('#toneWord').textContent = tw.word;
  $('#coasterLabel').textContent = '聽聲音，揀軌道！';
  setCoasterTrack({path: 'M 20 75 L 280 75', color: '#94a3b8'});
  $('#toneChoices').querySelectorAll('.xp-tone-card').forEach(c => c.classList.remove('yes', 'nope', 'hint'));
  if (first && !await say(g, 'tone-intro')) return;
  toneBusy = false;
  say(g, `tw-${tw.id}`);
}
async function onTonePick(tone, btn) {
  if (toneBusy) return;
  const g = gen;
  const track = TONE_TRACKS.find(t => t.tone === tone);
  if (toneMode === 'try') {
    toneBusy = true;
    const sample = TONE_WORDS.find(w => w.tone === tone);
    $('#coasterLabel').textContent = `${track.tone} 聲・${track.name}（${sample.word} ${sample.pinyin}）`;
    await Promise.all([rideCoaster(track, 950), say(g, `tone-${tone}`, `tw-${sample.id}`)]);
    toneBusy = false;
    return;
  }
  const tw = toneList[toneIdx];
  toneBusy = true;
  if (tone === tw.tone) {
    btn.classList.add('yes');
    $('#coasterLabel').textContent = `✨ ${tw.word}（${tw.pinyin}）· ${track.name}！`;
    toneIdx++;
    dots($('#toneDots'), TONE_ROUNDS, toneIdx);
    await Promise.all([rideCoaster(track, 950), say(g, 'yes', `tone-${tone}`, praiseClip())]);
    if (!alive(g)) return;
    await wait(300);
    startToneRound(g);
    return;
  }
  toneWrong++;
  btn.classList.remove('nope'); void btn.offsetWidth; btn.classList.add('nope');
  $('#coasterLabel').textContent = `呢條係 ${track.name}，再聽多次！`;
  if (!await say(g, `tone-${tone}`, 'tone-wrong', `tw-${tw.id}`)) return;
  if (toneWrong >= 2) $('#toneChoices').querySelector(`[data-tone="${tw.tone}"]`)?.classList.add('hint');
  toneBusy = false;
}
function openTones() {
  stopAudio(); releaseMic();
  show('tones');
  setToneMode('play');
}
$('#openTonesBtn').onclick = openTones;
$('#toneModePlay').onclick = () => setToneMode('play');
$('#toneModeTry').onclick = () => setToneMode('try');
$('#toneReplay').onclick = () => { if (toneMode === 'play' && !toneBusy && toneList[toneIdx]) say(gen, `tw-${toneList[toneIdx].id}`); };
$('#toneAgainBtn').onclick = () => setToneMode('play');
$('#toneMapBtn').onclick = openMap;

/* ---------- 返回掣：子頁返地圖，地圖返普通話 Hub ---------- */
$('#backBtn').addEventListener('click', event => {
  event.preventDefault();
  if (scene !== 'map') { openMap(); return; }
  (window.KakaNav || {goBackOr: href => location.assign(href)}).goBackOr('index.html#screen-putonghua-hub');
});

openMap();
