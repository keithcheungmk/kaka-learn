#!/usr/bin/env node
/**
 * storage.js 單元測試（P0-2 前安全網 + Profile 隔離）
 * 用法：node scripts/test-storage.mjs
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

function makeLocalStorage() {
  const map = new Map();
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
    removeItem(key) {
      map.delete(key);
    },
    clear() {
      map.clear();
    },
  };
}

function loadStorage() {
  const code = fs.readFileSync(path.join(root, 'js/storage.js'), 'utf8');
  const localStorage = makeLocalStorage();
  const context = {
    localStorage,
    window: {},
    console,
    Date,
    Math,
    JSON,
    setTimeout,
    clearTimeout,
  };
  vm.createContext(context);
  vm.runInContext(code, context);
  return { S: context.window.KakaStorage, localStorage };
}

function freshStorage() {
  const { S } = loadStorage();
  S.loadState(); // touch defaults
  return S;
}

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`  ✓ ${name}`);
  } catch (err) {
    console.error(`  ✗ ${name}`);
    throw err;
  }
}

console.log('storage.js tests');

test('舊資料遷移：冇 economyVersion → coinsTotal = floor(totalStars/10)，歸入卡卡', () => {
  const { S, localStorage } = loadStorage();
  localStorage.setItem(
    'kaka-learn-v1',
    JSON.stringify({
      pin: '1234',
      muted: false,
      deerFocus: true,
      totalStars: 47,
      starsToday: 3,
      starsDate: S.todayKey(),
      enabledWordIds: null,
      voiceURI: null,
      autoSpeak: true,
      coinHintSeen: false,
      coinsDate: S.todayKey(),
      coinsToday: {},
      coinsTotal: 0,
      roundProgress: {},
    }),
  );
  const state = S.loadState();
  assert.equal(state.coinsTotal, 4);
  assert.equal(state.economyVersion, 2);
  S.setActiveProfile('kaka');
  assert.equal(S.loadState().coinsTotal, 4);
  S.setActiveProfile('heihei');
  assert.equal(S.loadState().coinsTotal, 0);
  assert.equal(Object.keys(S.loadState().wordStats || {}).length, 0);
});

test('economyVersion 1 → 2：補 wordStats，coinsTotal 唔變', () => {
  const { S, localStorage } = loadStorage();
  localStorage.setItem(
    'kaka-learn-v1',
    JSON.stringify({
      pin: '1234',
      muted: false,
      deerFocus: true,
      totalStars: 10,
      starsToday: 0,
      starsDate: S.todayKey(),
      enabledWordIds: null,
      voiceURI: null,
      autoSpeak: true,
      coinHintSeen: false,
      coinsDate: S.todayKey(),
      coinsToday: { listen: 1 },
      coinsTotal: 7,
      roundProgress: { 'listen|animals|': ['gou'] },
      economyVersion: 1,
    }),
  );
  S.setActiveProfile('kaka');
  const state = S.loadState();
  assert.equal(state.coinsTotal, 7);
  assert.equal(state.economyVersion, 2);
  assert.ok(state.wordStats && typeof state.wordStats === 'object');
  assert.equal(state.coinsToday.listen, 1);
});

test('earnCoinForMode：同一玩法一日只派一次', () => {
  const S = freshStorage();
  S.setActiveProfile('kaka');
  const a = S.earnCoinForMode('listen');
  assert.equal(a.gained, true);
  assert.equal(a.state.coinsTotal, 1);
  const b = S.earnCoinForMode('listen');
  assert.equal(b.gained, false);
  assert.equal(b.already, true);
  assert.equal(b.state.coinsTotal, 1);
  const c = S.earnCoinForMode('match');
  assert.equal(c.gained, true);
  assert.equal(c.state.coinsTotal, 2);
});

test('recordWordResult：答錯清零 streak，答啱累積', () => {
  const S = freshStorage();
  S.recordWordResult('gou', true);
  S.recordWordResult('gou', true);
  let s = S.loadState().wordStats.gou;
  assert.equal(s.right, 2);
  assert.equal(s.streak, 2);
  S.recordWordResult('gou', false);
  s = S.loadState().wordStats.gou;
  assert.equal(s.wrong, 1);
  assert.equal(s.streak, 0);
  S.recordWordResult('gou', true);
  s = S.loadState().wordStats.gou;
  assert.equal(s.right, 3);
  assert.equal(s.streak, 1);
});

test('掌握度分玩法：砌字完成不會混入獨立認字 right/streak', () => {
  const S = freshStorage();
  S.recordWordResult('gou', true, 'build');
  let s = S.loadState().wordStats.gou;
  assert.equal(s.right, 0);
  assert.equal(s.streak, 0);
  assert.equal(s.byMode.build.right, 1);
  S.recordWordResult('gou', false, 'recognition');
  s = S.loadState().wordStats.gou;
  assert.equal(s.wrong, 1);
  assert.equal(s.byMode.recognition.wrong, 1);
});

test('接一接沿用砌字幣位：仍然只有三種每日幣，不會新增第四種', () => {
  const S = freshStorage();
  assert.equal(S.getCoinModeForGame('chain'), 'build');
  assert.equal(S.COIN_MODES.includes('chain'), false);
  assert.equal(S.earnCoinForMode(S.getCoinModeForGame('chain')).gained, true);
  assert.equal(S.earnCoinForMode('build').gained, false);
  assert.equal(S.coinsTodayCount(), 1);
});

test('常識樂園獨立幣位：一日一次，唔佔中文聽配砌三個幣位', () => {
  const S = freshStorage();
  S.setActiveProfile('kaka');
  assert.equal(S.COIN_MODES.includes('common-sense-heroes'), false);
  assert.ok(S.EXTRA_COIN_MODES.includes('common-sense-heroes'));
  assert.ok(S.EXTRA_COIN_MODES.includes('common-sense-transport'));
  assert.ok(S.EXTRA_COIN_MODES.includes('common-sense-comic-rain'));
  assert.ok(S.EXTRA_COIN_MODES.includes('common-sense-comic-lost'));
  assert.ok(S.EXTRA_COIN_MODES.includes('common-sense-comic-spill'));
  assert.ok(S.EXTRA_COIN_MODES.includes('common-sense-comic-share'));
  assert.ok(S.EXTRA_COIN_MODES.includes('common-sense-body'));
  assert.ok(S.EXTRA_COIN_MODES.includes('common-sense-emotions'));
  assert.ok(S.EXTRA_COIN_MODES.includes('common-sense-daily-mix'));
  assert.ok(S.EXTRA_COIN_MODES.includes('hanzi-write'));
  assert.ok(S.EXTRA_COIN_MODES.includes('hanzi-write-ch1'));
  assert.ok(S.EXTRA_COIN_MODES.includes('hanzi-write-ch2'));
  assert.ok(S.EXTRA_COIN_MODES.includes('hanzi-write-ch3'));
  assert.ok(S.EXTRA_COIN_MODES.includes('hanzi-write-ch4'));
  assert.ok(S.EXTRA_COIN_MODES.includes('hanzi-write-ch10'));
  const a = S.earnCoinForMode('common-sense-heroes');
  assert.equal(a.gained, true);
  assert.equal(a.state.coinsTotal, 1);
  assert.equal(S.coinsTodayCount(), 0, '中文今日幣位仍係 0／3');
  const b = S.earnCoinForMode('common-sense-heroes');
  assert.equal(b.gained, false);
  assert.equal(b.already, true);
  assert.equal(S.earnCoinForMode('listen').gained, true);
  assert.equal(S.coinsTodayCount(), 1);
  assert.equal(S.loadState().coinsTotal, 2);
});

test('常識每日小博士獨立幣位：一日一次，唔佔中文聽配砌', () => {
  const S = freshStorage();
  S.setActiveProfile('kaka');
  const a = S.earnCoinForMode('common-sense-daily-mix');
  assert.equal(a.gained, true);
  assert.equal(a.state.coinsToday['common-sense-daily-mix'], 1);
  assert.equal(S.coinsTodayCount(), 0, '中文今日幣位仍係 0／3');
  assert.equal(S.earnCoinForMode('common-sense-daily-mix').already, true);
  assert.equal(S.earnCoinForMode('common-sense-heroes').gained, true);
  assert.equal(S.earnCoinForMode('listen').gained, true);
  assert.equal(S.coinsTodayCount(), 1);
});

test('學寫字獨立幣位：一日一次，唔佔中文聽配砌', () => {
  const S = freshStorage();
  S.setActiveProfile('kaka');
  const a = S.earnCoinForMode('hanzi-write');
  assert.equal(a.gained, true);
  assert.equal(S.coinsTodayCount(), 0);
  assert.equal(S.earnCoinForMode('hanzi-write').already, true);
  assert.equal(S.earnCoinForMode('hanzi-write-ch1').gained, true);
  assert.equal(S.earnCoinForMode('listen').gained, true);
  assert.equal(S.coinsTodayCount(), 1);
});

test('學寫字進度跨日仍在：唔跟 roundProgress 清零', () => {
  const S = freshStorage();
  S.setActiveProfile('kaka');
  S.updateState({
    hanziWriteProgress: { chars: { yi: 3 }, warmups: { ch1: true }, chapters: {} },
    coinsDate: '2000-01-01',
  });
  const state = S.loadState();
  assert.equal(state.hanziWriteProgress.chars.yi, 3);
  assert.equal(state.hanziWriteProgress.warmups.ch1, true);
});

test('Phonics Phase 3A：認音／拼合／拆音分開記錄，recent 最多 10 次', () => {
  const S = freshStorage();
  S.setActiveProfile('kaka');
  S.recordPhonicsSkillResult('recognition', 'm', false);
  S.recordPhonicsSkillResult('recognition', 'm', true);
  S.recordPhonicsSkillResult('blending', 'ap_map', true);
  S.recordPhonicsSkillResult('segmenting', 'ap_map', false);
  for (let i = 0; i < 12; i += 1) S.recordPhonicsSkillResult('recognition', 'a', i % 2 === 0);

  const skills = S.loadState().phonicsSkillStats;
  assert.equal(skills.recognition.m.right, 1);
  assert.equal(skills.recognition.m.wrong, 1);
  assert.equal(skills.recognition.m.streak, 1);
  assert.equal(skills.blending.ap_map.right, 1);
  assert.equal(skills.segmenting.ap_map.wrong, 1);
  assert.equal(skills.recognition.a.recent.length, 10);
  assert.equal(skills.recognition.a.lastAttemptDay, S.todayKey());
});

test('Phonics Phase 3A：無效能力不寫入，舊 Profile 自動補空資料', () => {
  const { S, localStorage } = loadStorage();
  localStorage.setItem(
    'kaka-learn-v1',
    JSON.stringify({
      schemaVersion: 3,
      activeProfileId: 'kaka',
      profiles: { kaka: { totalStars: 5 }, heihei: {} },
    }),
  );
  let state = S.loadState();
  assert.equal(state.phonicsLearningVersion, 1);
  assert.deepEqual(Object.keys(state.phonicsSkillStats), ['recognition', 'blending', 'segmenting']);
  S.recordPhonicsSkillResult('not-a-skill', 'm', true);
  state = S.loadState();
  assert.equal(state.phonicsSkillStats['not-a-skill'], undefined);
});

test('summarizeMastery：識字同最需要練排序', () => {
  const S = freshStorage();
  S.recordWordResult('gou', false);
  S.recordWordResult('gou', false);
  S.recordWordResult('mao', true);
  S.recordWordResult('mao', true);
  S.recordWordResult('mao', true);
  const out = S.summarizeMastery(['gou', 'mao', 'yu']);
  assert.equal(out.mastered, 1);
  assert.equal(out.needPractice.length, 1);
  assert.equal(out.needPractice[0].id, 'gou');
});

test('resetStars：清空幣同 wordStats', () => {
  const S = freshStorage();
  S.tryEarnStar();
  S.earnCoinForMode('build');
  S.recordWordResult('gou', true);
  S.recordPhonicsSkillResult('recognition', 'm', true);
  S.updateState({ hanziWriteProgress: { chars: { yi: 4 }, warmups: {}, chapters: {} } });
  const next = S.resetStars();
  assert.equal(next.coinsTotal, 0);
  assert.equal(next.totalStars, 0);
  assert.equal(Object.keys(next.wordStats).length, 0);
  assert.equal(Object.keys(next.phonicsSkillStats.recognition).length, 0);
  assert.equal(JSON.stringify(next.hanziWriteProgress), JSON.stringify({ chars: {}, warmups: {}, chapters: {} }));
});

test('Profile 隔離：卡卡賺幣唔入禧禧', () => {
  const S = freshStorage();
  S.setActiveProfile('kaka');
  S.earnCoinForMode('listen');
  S.recordWordResult('gou', false);
  S.markTopicPassed('zoo');
  assert.equal(S.loadState().coinsTotal, 1);
  assert.equal(S.isKeyPassed('zoo'), true);

  S.setActiveProfile('heihei');
  assert.equal(S.loadState().coinsTotal, 0);
  assert.equal(S.loadState().wordStats.gou, undefined);
  assert.equal(S.isKeyPassed('zoo'), false);
  S.earnCoinForMode('match');
  assert.equal(S.loadState().coinsTotal, 1);

  S.setActiveProfile('kaka');
  assert.equal(S.loadState().coinsTotal, 1);
  assert.equal(S.loadState().coinsToday.listen, 1);
  assert.equal(S.loadState().coinsToday.match || 0, 0);
  assert.equal(S.loadState().wordStats.gou.wrong, 1);
});

test('Phonics Phase 3A：卡卡／禧禧能力紀錄完全隔離', () => {
  const S = freshStorage();
  S.setActiveProfile('kaka');
  S.recordPhonicsSkillResult('recognition', 'm', true);
  S.recordPhonicsSkillResult('blending', 'ap_map', false);

  S.setActiveProfile('heihei');
  assert.equal(S.loadState().phonicsSkillStats.recognition.m, undefined);
  assert.equal(S.loadState().phonicsSkillStats.blending.ap_map, undefined);
  S.recordPhonicsSkillResult('segmenting', 'ap_map', true);

  S.setActiveProfile('kaka');
  assert.equal(S.loadState().phonicsSkillStats.segmenting.ap_map, undefined);
  assert.equal(S.loadState().phonicsSkillStats.recognition.m.right, 1);
});

test('中文讀音（粵／普）按 Profile 分開，預設粵語', () => {
  const S = freshStorage();
  S.setActiveProfile('kaka');
  assert.equal(S.loadState().chineseVoice, 'yue');
  S.updateState({ chineseVoice: 'cmn' });
  assert.equal(S.loadState().chineseVoice, 'cmn');

  S.setActiveProfile('heihei');
  assert.equal(S.loadState().chineseVoice, 'yue');

  S.setActiveProfile('kaka');
  assert.equal(S.loadState().chineseVoice, 'cmn');
});

test('Profile 選擇重新載入後保留，兩邊輪次進度唔互串', () => {
  const { S, localStorage } = loadStorage();
  S.setActiveProfile('heihei');
  S.saveRoundProgress('listen|zoo|', ['gou', 'mao']);
  const saved = localStorage.getItem('kaka-learn-v1');

  const reloaded = loadStorage();
  reloaded.localStorage.setItem('kaka-learn-v1', saved);
  assert.equal(reloaded.S.getActiveProfileId(), 'heihei');
  assert.deepEqual([...reloaded.S.loadRoundProgress('listen|zoo|')], ['gou', 'mao']);

  reloaded.S.setActiveProfile('kaka');
  assert.deepEqual([...reloaded.S.loadRoundProgress('listen|zoo|')], []);
  reloaded.S.saveRoundProgress('listen|zoo|', ['yu']);
  reloaded.S.setActiveProfile('heihei');
  assert.deepEqual([...reloaded.S.loadRoundProgress('listen|zoo|')], ['gou', 'mao']);
});

test('Profile root 正規化：缺欄位會補預設，未知欄位唔污染資料', () => {
  const { S, localStorage } = loadStorage();
  localStorage.setItem(
    'kaka-learn-v1',
    JSON.stringify({
      schemaVersion: 3,
      activeProfileId: 'heihei',
      profiles: {
        kaka: { totalStars: 12, unexpected: 'drop-me' },
        heihei: { coinsTotal: 4, wordStats: null },
      },
    }),
  );
  const state = S.loadState();
  assert.equal(S.getActiveProfileId(), 'heihei');
  assert.equal(state.coinsTotal, 4);
  assert.deepEqual(Object.keys(state.wordStats), []);
  assert.deepEqual(Object.keys(state.phonicsSkillStats), ['recognition', 'blending', 'segmenting']);
  assert.equal(state.unexpected, undefined);
  S.setActiveProfile('kaka');
  assert.equal(S.loadState().totalStars, 12);
});

test('損壞 localStorage：安全重設而唔拋錯', () => {
  const { S, localStorage } = loadStorage();
  localStorage.setItem('kaka-learn-v1', '{not-json');
  assert.doesNotThrow(() => S.loadState());
  assert.equal(S.loadState().totalStars, 0);
  assert.equal(S.hasActiveProfile(), false);
});

test('coinLog：派幣寫入今日，歷史骨架有 14 日', () => {
  const S = freshStorage();
  S.setActiveProfile('kaka');
  S.earnCoinForMode('listen');
  S.earnCoinForMode('build');
  const hist = S.coinHistory(14);
  assert.equal(hist.length, 14);
  assert.equal(hist[13].isToday, true);
  assert.equal(hist[13].count, 2);
  assert.equal(hist[0].count, 0);
});

test('日記故事：每本每日一幣，同日唔重複，寫入 activityLog', () => {
  const S = freshStorage();
  S.setActiveProfile('kaka');
  const a = S.earnStoryCoin('zhuhai-two-day', '珠海兩日遊');
  assert.equal(a.gained, true);
  assert.equal(S.loadState().coinsTotal, 1);
  assert.equal(S.hasStoryCoinToday('zhuhai-two-day'), true);
  assert.equal(S.isStoryRead('zhuhai-two-day'), true);
  assert.equal(S.coinsEarnedToday(), 1);
  const again = S.earnStoryCoin('zhuhai-two-day', '珠海兩日遊');
  assert.equal(again.gained, false);
  assert.equal(again.already, true);
  assert.equal(S.loadState().coinsTotal, 1);
  const other = S.earnStoryCoin('kai-tak-cruise-terminal', '啟德郵輪碼頭的一天');
  assert.equal(other.gained, true);
  assert.equal(S.loadState().coinsTotal, 2);
  assert.equal(S.coinsEarnedToday(), 2);
  const today = S.todayActivity();
  assert.equal(today.length, 2);
  assert.equal(today[0].kind, 'story');
  assert.equal(today[0].coin, 1);
  assert.equal(today[0].id, 'kai-tak-cruise-terminal');
});

test('日記故事：換日可再攞同一本幣；讀過標記保留', () => {
  const { S, localStorage } = loadStorage();
  S.setActiveProfile('kaka');
  S.earnStoryCoin('zhuhai-two-day', '珠海兩日遊');
  assert.equal(S.hasStoryCoinToday('zhuhai-two-day'), true);
  const raw = JSON.parse(localStorage.getItem('kaka-learn-v1'));
  raw.profiles.kaka.coinsDate = '2000-01-01';
  raw.profiles.kaka.storyCoinsToday = { 'zhuhai-two-day': 1 };
  localStorage.setItem('kaka-learn-v1', JSON.stringify(raw));
  const reloaded = loadStorage();
  reloaded.localStorage.setItem('kaka-learn-v1', localStorage.getItem('kaka-learn-v1'));
  reloaded.S.setActiveProfile('kaka');
  assert.equal(reloaded.S.isStoryRead('zhuhai-two-day'), true);
  assert.equal(reloaded.S.hasStoryCoinToday('zhuhai-two-day'), false);
  const again = reloaded.S.earnStoryCoin('zhuhai-two-day', '珠海兩日遊');
  assert.equal(again.gained, true);
  assert.equal(reloaded.S.loadState().coinsTotal, 2);
});

test('earnCoinForMode 會寫 activityLog；markStoriesRead 遷移讀過', () => {
  const S = freshStorage();
  S.setActiveProfile('heihei');
  S.earnCoinForMode('listen');
  const acts = S.todayActivity();
  assert.equal(acts.length, 1);
  assert.equal(acts[0].kind, 'listen');
  assert.equal(acts[0].label, '聽一聽');
  S.markStoriesRead(['fruit-sharing', 'zhuhai-hotel']);
  assert.equal(S.isStoryRead('fruit-sharing'), true);
  assert.equal(S.isStoryRead('missing'), false);
});

test('救火：跨日保留輪次，完成及每日幣一起保存，重試不重複', () => {
  const { S, localStorage } = loadStorage();
  S.setActiveProfile('kaka');
  const chars = ['一', '二', '三', '十', '人', '大', '小', '口', '日', '月'];
  S.updateState({ hanziWriteProgress: { chars: { yi: 4 }, warmups: {}, chapters: {} },
    fireRescueProgress: { selected: chars, priority: ['一'], rounds: { estate: { id: 'r1', chars, index: 10 } } } });
  let raw = JSON.parse(localStorage.getItem('kaka-learn-v1'));
  raw.profiles.kaka.coinsDate = '2000-01-01';
  raw.profiles.kaka.roundProgress = { old: ['x'] };
  localStorage.setItem('kaka-learn-v1', JSON.stringify(raw));
  assert.equal(S.loadState().fireRescueProgress.rounds.estate.index, 10);
  assert.equal(S.loadState().roundProgress.old, undefined);
  assert.equal(S.loadState().hanziWriteProgress.chars.yi, 4);
  assert.equal(S.completeFireRescueRound('estate', 'wrong', 11).ok, false);
  assert.equal(S.completeFireRescueRound('estate', 'r1', 11).gained, true);
  assert.equal(S.loadState().fireRescueProgress.rounds.estate.index, 11);
  assert.equal(S.loadState().coinsTotal, 1);
  assert.equal(S.completeFireRescueRound('estate', 'r1', 11).gained, false);
  assert.equal(S.loadState().coinsTotal, 1);
  assert.equal(S.todayActivity()[0].kind, 'fire-rescue-estate');
  // 每章獨立一粒每日金幣：school 舊輪次（無 routeVersion）喺 index 10 正常領幣。
  S.updateState({ fireRescueProgress: { selected: chars, priority: [], rounds: { school: { id: 'r2', chars, index: 9 } } } });
  assert.equal(S.completeFireRescueRound('school', 'r2', 12).ok, false);
  assert.equal(S.completeFireRescueRound('school', 'r2', 10).gained, true);
  assert.equal(S.loadState().coinsTotal, 2);
  // 同一章重試不重複派幣。
  assert.equal(S.completeFireRescueRound('school', 'r2', 10).gained, false);
  assert.equal(S.loadState().coinsTotal, 2);
  // 升級多區域輪次（routeVersion: 2）喺 index 12 完成領幣，拒絕 index 10。
  S.updateState({ fireRescueProgress: { selected: chars, priority: [], rounds: { factory: { id: 'r3', chars, index: 11, routeVersion: 2 } } } });
  assert.equal(S.completeFireRescueRound('factory', 'r3', 10).ok, false);
  assert.equal(S.completeFireRescueRound('factory', 'r3', 12).gained, true);
  assert.equal(S.loadState().fireRescueProgress.rounds.factory.index, 12);
  assert.equal(S.loadState().coinsTotal, 3);
  assert.equal(S.todayActivity()[0].kind, 'fire-rescue-factory');
  assert.equal(S.completeFireRescueRound('factory', 'r3', 12).gained, false);
  assert.equal(S.loadState().coinsTotal, 3);
  S.setActiveProfile('heihei');
  assert.equal(S.loadState().fireRescueProgress, null);
  assert.equal(S.loadState().coinsTotal, 0);
  S.setActiveProfile('kaka');
  assert.equal(S.loadState().hanziWriteProgress.chars.yi, 4);
});

test('卡卡之家獨立裝修星：按學習幣／星累計、消費不扣 AEON 幣、卡卡禧禧分倉', () => {
  const S = freshStorage();
  S.setActiveProfile('kaka');
  assert.equal(S.homeStarsBalance(), 12);
  S.earnCoinForMode('listen'); // +1 AEON 幣 -> +5 裝修星
  assert.equal(S.loadState().coinsTotal, 1);
  assert.equal(S.homeStarsBalance(), 17);
  const spend = S.spendHomeStars(10);
  assert.equal(spend.ok, true);
  assert.equal(spend.balance, 7);
  assert.equal(S.loadState().coinsTotal, 1, '花費裝修星絕不可扣減 AEON 幣');
  assert.equal(S.spendHomeStars(99).ok, false);
  const b1 = S.claimHomeBadge('badge-home', 3);
  assert.equal(b1.newlyClaimed, true);
  assert.equal(S.homeStarsBalance(), 10);
  const b2 = S.claimHomeBadge('badge-home', 3);
  assert.equal(b2.newlyClaimed, false);
  assert.equal(S.homeStarsBalance(), 10);
  const hp = S.loadHomeProgress();
  hp.unlockedRooms.push('bedroom');
  S.saveHomeProgress(hp);
  assert.ok(S.loadHomeProgress().unlockedRooms.includes('bedroom'));
  // 切去禧禧：完全獨立
  S.setActiveProfile('heihei');
  assert.equal(S.homeStarsBalance(), 12);
  assert.deepStrictEqual(Array.from(S.loadHomeProgress().unlockedRooms), ['living']);
});

console.log(`\n${passed} passed`);
process.exit(0);
