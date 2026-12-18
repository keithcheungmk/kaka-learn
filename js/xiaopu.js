/**
 * 熊貓小普・動物朋友（普通話 P1 MVP）
 * 流程：打招呼 → 遊戲 1「小普搵動物」（聽普通話撳圖）→ 遊戲 2「粵普變聲機」（錄音跟讀）→ 餵竹子。
 * 錄音只存在記憶體（blob URL），播完即棄；唔上傳、唔寫 localStorage。
 */
import {ANIMALS, clipSrc} from './xiaopu-data.js?v=20261218-mvp';

const $ = s => document.querySelector(s);
const player = $('#xpAudio');
const S = window.KakaStorage;
const profileId = S?.getActiveProfileId?.() || 'guest';
const persist = profileId !== 'guest' && Boolean(S);
const G1_ROUNDS = 6, G2_ROUNDS = 4, BAMBOO_PER_DAY = 3;
const IMG = {wave: 'assets/pth/xiaopu/xiaopu-wave.webp', listen: 'assets/pth/xiaopu/xiaopu-listen.webp', cheer: 'assets/pth/xiaopu/xiaopu-cheer.webp'};

let gen = 0, pick = [], guestTalks = 0, guestBamboo = 0, greeted = false;
const wait = ms => new Promise(r => setTimeout(r, ms));
const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const alive = g => g === gen;

/* ---------- 音頻：每次只播一段；被打斷嘅 promise 即刻 resolve(false) ---------- */
let pending = null;
function settle(value) { const p = pending; pending = null; if (p) { clearTimeout(p.timer); p.resolve(value); } }
function stopAudio() { settle(false); player.onended = player.onerror = null; player.pause(); }
function playClip(src, {rate = 1, keepPitch = true} = {}) {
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
    if (!await playClip(clipSrc(id)) || !alive(g)) return false;
  }
  return true;
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { player.pause(); stopRecording(); }
  else if (pending && player.src) player.play().catch(() => settle(true));
});

/* ---------- 進度（只用 kaka-learn-v1 Profile：roundProgress 每日自動清、passedKeys 長存） ---------- */
function talkCount() { return persist ? S.loadRoundProgress('xiaopu-talk').length : guestTalks; }
function addTalk(id) {
  if (persist) S.saveRoundProgress('xiaopu-talk', [...S.loadRoundProgress('xiaopu-talk'), id]);
  else guestTalks++;
}
function bambooKeys() { return persist ? Object.keys(S.loadState().passedKeys || {}).filter(k => k.startsWith('xiaopu-bamboo|')) : []; }
function bambooCount() { return persist ? bambooKeys().length : guestBamboo; }
function addBamboo() {
  if (!persist) { guestBamboo++; return; }
  const day = S.todayKey();
  const today = bambooKeys().filter(k => k.startsWith(`xiaopu-bamboo|${day}`)).length;
  if (today < BAMBOO_PER_DAY) S.markTopicPassed('xiaopu-bamboo', `${day}-${today + 1}`);
}
function renderBadge() {
  $('#bambooBadge').textContent = `🎋 ${bambooCount()}`;
  $('#parentStats').textContent = `今日開口講普通話：${talkCount()} 次・小普累積竹子：${bambooCount()} 枝`;
}

/* ---------- 場景 ---------- */
const ORDER = ['g1', 'g2', 'feed'];
function show(id) {
  document.body.dataset.scene = id;
  document.querySelectorAll('.xp-scene').forEach(s => { s.hidden = s.id !== id; });
  const at = ORDER.indexOf(id);
  document.querySelectorAll('.xp-steps li').forEach((li, i) => {
    li.classList.toggle('done', at > i);
    li.classList.toggle('now', at === i);
  });
  window.scrollTo(0, 0);
}
function dots(el, total, done) {
  el.innerHTML = Array.from({length: total}, (_, i) => `<span class="${i < done ? 'on' : ''}"></span>`).join('');
}
function setPanda(el, pose) { el.src = IMG[pose]; el.classList.remove('xp-hop'); void el.offsetWidth; el.classList.add('xp-hop'); }

/* ---------- 開始 ---------- */
async function start() {
  const g = ++gen;
  stopRecording(); releaseMic();
  pick = shuffle(ANIMALS).slice(0, G1_ROUNDS);
  $('#startBtn').disabled = true;
  if (!greeted) {
    setPanda($('.xp-panda-hero'), 'wave');
    if (!await say(g, 'm-hello', `c-intro-${profileId in {kaka: 1, heihei: 1} ? profileId : 'guest'}`)) return;
    greeted = true;
  }
  show('g1');
  if (!await say(g, 'c-g1')) return;
  g1Round(g, 0);
}

/* ---------- 遊戲 1：小普搵動物 ---------- */
let g1 = null;
function g1Round(g, index) {
  if (!alive(g)) return;
  if (index >= G1_ROUNDS) { g2Start(g); return; }
  const target = pick[index];
  const others = shuffle(pick.filter(a => a.id !== target.id)).slice(0, 2);
  g1 = {g, index, target, busy: false, wrong: 0};
  dots($('#g1Dots'), G1_ROUNDS, index);
  setPanda($('#g1Panda'), 'listen');
  $('#g1Cards').innerHTML = shuffle([target, ...others]).map(a => `<button type="button" class="xp-card" data-id="${a.id}" aria-label="${a.word}">
      <img src="${a.img}" alt="" width="800" height="800" draggable="false"><span class="xp-card-word" hidden>${a.word}</span></button>`).join('');
  $('#g1Cards').querySelectorAll('.xp-card').forEach(card => { card.onclick = () => g1Tap(card); });
  say(g, `m-where-${target.id}`);
}
$('#g1Replay').onclick = () => { if (g1 && !g1.busy && alive(g1.g)) say(g1.g, `m-where-${g1.target.id}`); };
async function g1Tap(card) {
  const round = g1;
  if (!round || round.busy || !alive(round.g)) return;
  round.busy = true;
  const {g, target} = round;
  const animal = ANIMALS.find(a => a.id === card.dataset.id);
  if (animal.id === target.id) {
    card.classList.add('yes'); card.querySelector('.xp-card-word').hidden = false;
    $('#g1Cards').querySelectorAll('.xp-card').forEach(c => { if (c !== card) c.classList.add('fade'); });
    setPanda($('#g1Panda'), 'cheer');
    dots($('#g1Dots'), G1_ROUNDS, round.index + 1);
    if (!await say(g, `m-yes-${target.id}`)) return;
    await wait(350);
    g1Round(g, round.index + 1);
    return;
  }
  round.wrong++;
  card.classList.remove('nope'); void card.offsetWidth; card.classList.add('nope');
  card.querySelector('.xp-card-word').hidden = false;
  if (!await say(g, `m-this-${animal.id}`)) return;
  card.querySelector('.xp-card-word').hidden = true;
  if (round.wrong >= 2) $('#g1Cards').querySelector(`[data-id="${target.id}"]`)?.classList.add('hint');
  round.busy = false;
  say(g, `m-where-${target.id}`);
}

/* ---------- 遊戲 2：粵普變聲機 ---------- */
let g2 = null, stream = null, recorder = null, recordTimer = null, meter = null, lastClip = null;
const micSupported = () => Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
let micBlocked = false;
async function g2Start(g) {
  show('g2');
  g2Round(g, 0, true);
}
async function g2Round(g, index, first = false) {
  if (!alive(g)) return;
  if (index >= G2_ROUNDS) { releaseMic(); feedStart(g); return; }
  const animal = pick[index];
  g2 = {g, index, animal, busy: true};
  dropClip();
  dots($('#g2Dots'), G2_ROUNDS, index);
  $('#g2Img').src = animal.img; $('#g2Img').alt = animal.word;
  $('#g2Word').textContent = animal.word;
  $('#g2Next').hidden = true; $('#g2Funny').hidden = true;
  $('#g2Mic').disabled = true; $('#g2Mic').classList.remove('ready', 'rec');
  setPanda($('#g2Panda'), 'wave');
  if (first && !await say(g, 'c-g2')) return;
  if (!await say(g, `c-canto-${animal.id}`, `m-word-${animal.id}`)) return;
  await g2Prompt(g);
}
async function g2Prompt(g) {
  if (!micSupported() || micBlocked) {
    // 冇咪：叫小朋友跟住講，家長陪住；照樣當開口一次
    if (!await say(g, 'c-nomic', `m-word-${g2.animal.id}`)) return;
    await wait(2200); if (!alive(g)) return;
    addTalk(g2.animal.id); renderBadge();
    setPanda($('#g2Panda'), 'cheer');
    if (!await say(g, `m-praise-${1 + Math.floor(Math.random() * 3)}`)) return;
    g2.busy = false; $('#g2Next').hidden = false;
    return;
  }
  setPanda($('#g2Panda'), 'listen');
  if (!await say(g, 'm-yourturn')) return;
  g2.busy = false;
  $('#g2Mic').disabled = false; $('#g2Mic').classList.add('ready');
}
$('#g2Hear').onclick = () => { if (g2 && !g2.busy && !recorder && alive(g2.g)) say(g2.g, `m-word-${g2.animal.id}`); };
$('#g2Next').onclick = () => { if (g2 && alive(g2.g)) { stopAudio(); g2Round(g2.g, g2.index + 1); } };
$('#g2Funny').onclick = () => { if (lastClip && g2 && !g2.busy) playClip(lastClip, {rate: 1.45, keepPitch: false}); };
$('#g2Mic').onclick = async () => {
  if (!g2 || g2.busy || !alive(g2.g)) return;
  if (recorder) { stopRecording(); return; }
  const round = g2;
  round.busy = true; stopAudio();
  try {
    if (!stream) stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true}});
  } catch {
    micBlocked = true; round.busy = false;
    $('#g2Mic').disabled = true; $('#g2Mic').classList.remove('ready');
    g2Prompt(round.g);
    return;
  }
  if (!alive(round.g) || round !== g2) return;
  const chunks = [];
  try { recorder = new MediaRecorder(stream); }
  catch {
    const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(t => { try { return MediaRecorder.isTypeSupported(t); } catch { return false; } });
    try { recorder = type ? new MediaRecorder(stream, {mimeType: type}) : null; } catch { recorder = null; }
  }
  if (!recorder) { micBlocked = true; round.busy = false; g2Prompt(round.g); return; }
  const active = recorder;
  active.ondataavailable = e => { if (e.data?.size) chunks.push(e.data); };
  active.onstop = () => {
    stopMeter();
    if (recorder === active) recorder = null;
    $('#g2Mic').classList.remove('rec');
    if (!alive(round.g) || round !== g2) return;
    const blob = new Blob(chunks, {type: active.mimeType || chunks[0]?.type || ''});
    g2AfterRecord(round, blob);
  };
  $('#g2Mic').classList.remove('ready'); $('#g2Mic').classList.add('rec');
  round.busy = false; // 錄緊可以再撳一下提早停
  startMeter();
  active.start();
  recordTimer = setTimeout(stopRecording, 2600);
};
async function g2AfterRecord(round, blob) {
  round.busy = true;
  $('#g2Mic').disabled = true;
  const {g, animal} = round;
  dropClip();
  if (blob.size > 0) { lastClip = URL.createObjectURL(blob); }
  addTalk(animal.id); renderBadge();
  setPanda($('#g2Panda'), 'listen');
  if (lastClip && !await playClip(lastClip)) return;
  if (!alive(g) || round !== g2) return;
  if (!await say(g, `m-word-${animal.id}`)) return;
  setPanda($('#g2Panda'), 'cheer');
  if (!await say(g, `m-praise-${1 + Math.floor(Math.random() * 3)}`)) return;
  round.busy = false;
  $('#g2Mic').disabled = false; $('#g2Mic').classList.add('ready');
  $('#g2Funny').hidden = !lastClip; $('#g2Next').hidden = false;
}
function stopRecording() {
  clearTimeout(recordTimer); recordTimer = null;
  if (recorder && recorder.state !== 'inactive') { try { recorder.stop(); } catch { recorder = null; } }
}
function releaseMic() {
  stopRecording(); stopMeter();
  stream?.getTracks().forEach(t => t.stop()); stream = null;
  dropClip();
}
function dropClip() { if (lastClip) URL.revokeObjectURL(lastClip); lastClip = null; }
function startMeter() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx(); const source = ctx.createMediaStreamSource(stream); const analyser = ctx.createAnalyser();
    analyser.fftSize = 256; source.connect(analyser);
    const data = new Uint8Array(analyser.fftSize);
    const mic = $('#g2Mic');
    const tick = () => {
      analyser.getByteTimeDomainData(data);
      let sum = 0; for (const v of data) sum += (v - 128) ** 2;
      const level = Math.min(1, Math.sqrt(sum / data.length) / 40);
      mic.style.setProperty('--level', level.toFixed(2));
      meter.raf = requestAnimationFrame(tick);
    };
    meter = {ctx, raf: requestAnimationFrame(tick)};
  } catch { meter = null; }
}
function stopMeter() {
  if (!meter) return;
  cancelAnimationFrame(meter.raf); meter.ctx.close?.().catch?.(() => {}); meter = null;
  $('#g2Mic').style.removeProperty('--level');
}
window.addEventListener('pagehide', () => { stopAudio(); releaseMic(); });

/* ---------- 餵竹子 ---------- */
let fed = false;
function renderBambooRow() {
  const n = bambooCount();
  $('#bambooRow').innerHTML = n > 20 ? `${'🎋'.repeat(20)}<b>×${n}</b>` : '🎋'.repeat(n);
}
async function feedStart(g) {
  show('feed'); fed = false;
  setPanda($('#feedPanda'), 'listen');
  $('#feedBtn').hidden = false; $('#feedBtn').classList.remove('fly'); $('#feedBtn').disabled = true;
  $('#endActions').hidden = true;
  renderBambooRow();
  if (!await say(g, 'c-feed')) return;
  $('#feedBtn').disabled = false;
}
$('#feedBtn').onclick = async () => {
  if (fed) return;
  fed = true; const g = gen;
  stopAudio();
  $('#feedBtn').disabled = true; $('#feedBtn').classList.add('fly');
  await wait(650); if (!alive(g)) return;
  $('#feedBtn').hidden = true;
  addBamboo(); renderBadge(); renderBambooRow();
  setPanda($('#feedPanda'), 'cheer');
  if (!await say(g, 'm-thanks')) return;
  setPanda($('#feedPanda'), 'wave');
  $('#endActions').hidden = false;
  say(g, 'c-done', 'm-bye');
};
$('#againBtn').onclick = () => { stopAudio(); start(); };
$('#startBtn').onclick = start;
renderBadge();
show('intro');
