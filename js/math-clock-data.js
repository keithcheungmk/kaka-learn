/** 路線 A・小鎮鐘樓 2.0 題庫：5 分鐘刻度（:05–:55）、小二經過時間任務、實時日夜天色映射。 */
(function () {
  const ZH_HOUR = ['十二', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一'];
  const HK_QUARTER = { 5: '一個字', 10: '兩個字', 15: '三個字（一刻鐘）', 20: '四個字', 25: '五個字', 35: '七個字', 40: '八個字', 45: '九個字（三刻鐘）', 50: '十個字', 55: '十一個字' };

  function makeClockItem(h, minute = 0) {
    const normH = ((h - 1) % 12 + 12) % 12 + 1;
    const normM = ((minute % 60) + 60) % 60;
    const zh = ZH_HOUR[normH % 12];
    const say = normM === 0
      ? `${zh}點鐘`
      : normM === 30
        ? `${zh}點半`
        : normM < 10
          ? `${zh}點零${normM}分`
          : `${zh}點${normM}分`;
    return {
      id: `${normH}-${String(normM).padStart(2, '0')}`,
      h: normH,
      minute: normM,
      half: normM === 30,
      digital: `${normH}:${String(normM).padStart(2, '0')}`,
      say,
      hkColloquial: HK_QUARTER[normM] || '',
    };
  }

  function addMinutes(item, deltaMin) {
    const totalMin = (item.h % 12) * 60 + item.minute + deltaMin;
    const wrapped = ((totalMin % 720) + 720) % 720;
    const h = Math.floor(wrapped / 60) || 12;
    const m = wrapped % 60;
    return makeClockItem(h, m);
  }

  function skyThemeForHour(h) {
    const norm = ((h - 1) % 12 + 12) % 12 + 1;
    if (norm >= 7 && norm <= 10) {
      return { theme: 'morning', icon: '🌅', label: '朝早小鎮', event: '消防車朝早出勤！' };
    }
    if (norm === 11 || norm === 12 || norm === 1 || norm === 2) {
      return { theme: 'noon', icon: '☀️', label: '陽光中午', event: '小鎮中午好曬太陽！' };
    }
    if (norm >= 3 && norm <= 5) {
      return { theme: 'evening', icon: '🌇', label: '金色黃昏', event: '下晝放學去公園玩！' };
    }
    return { theme: 'night', icon: '🌙', label: '星空夜晚', event: '夜晚點亮鐘樓睇星星！' };
  }

  function shuffle(arr, random = Math.random) {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  const FIVE_MIN_STEPS = [5, 10, 15, 20, 25, 35, 40, 45, 50, 55];

  function makeFiveMinQuestion(random = Math.random) {
    const h = Math.floor(random() * 12) + 1;
    const minute = FIVE_MIN_STEPS[Math.floor(random() * FIVE_MIN_STEPS.length)];
    const target = makeClockItem(h, minute);
    const pointerNum = minute / 5;

    const distractors = [];
    const candidates = [
      makeClockItem(h, (minute + 5) % 60),
      makeClockItem(h, (minute + 55) % 60),
      makeClockItem(h, (minute + 15) % 60),
      makeClockItem((h % 12) + 1, minute),
      makeClockItem(pointerNum, (h % 12) * 5),
    ];
    for (const c of shuffle(candidates, random)) {
      if (c.id !== target.id && !distractors.some((d) => d.id === c.id)) {
        distractors.push(c);
        if (distractors.length === 2) break;
      }
    }

    const extra = target.hkColloquial ? `（廣東話又叫「${target.hkColloquial}」）` : '';
    return {
      kind: 'five-min',
      target,
      options: shuffle([target, ...distractors], random),
      prompt: `聽一聽，再揀出「${target.say}」嘅鐘面！`,
      speak: `幾點呀？${target.say}。提示：長針每行一格代表五分鐘！`,
      explain: `短針指住 ${target.h}，長針指住 ${pointerNum}（${pointerNum} × 5 ＝ ${minute} 分）${extra}，就係 ${target.digital}！`,
    };
  }

  const ELAPSED_STORIES = [
    { icon: '🚒', verb: '消防車出發救火，用咗', endVerb: '返到消防局' },
    { icon: '🚜', verb: '挖掘機開始起橋，過咗', endVerb: '順利完工' },
    { icon: '🛒', verb: '卡卡去超級市場買水果，行咗', endVerb: '返到屋企' },
    { icon: '🚛', verb: '攪拌車開工送水泥，過咗', endVerb: '送到工地' },
  ];

  const ELAPSED_DELTAS = [15, 20, 30, 45, 60];

  function makeElapsedQuestion(random = Math.random) {
    const startH = Math.floor(random() * 12) + 1;
    const startM = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45][Math.floor(random() * 10)];
    const start = makeClockItem(startH, startM);
    const deltaMin = ELAPSED_DELTAS[Math.floor(random() * ELAPSED_DELTAS.length)];
    const target = addMinutes(start, deltaMin);
    const story = ELAPSED_STORIES[Math.floor(random() * ELAPSED_STORIES.length)];

    const distractors = [];
    const candDeltas = [deltaMin + 15, Math.max(5, deltaMin - 15), deltaMin + 30, deltaMin + 60, deltaMin - 5];
    for (const d of shuffle(candDeltas, random)) {
      const cand = addMinutes(start, d);
      if (cand.id !== target.id && !distractors.some((x) => x.id === cand.id)) {
        distractors.push(cand);
        if (distractors.length === 2) break;
      }
    }

    const durationLabel = deltaMin === 60 ? '1 小時（60 分鐘）' : `${deltaMin} 分鐘`;
    return {
      kind: 'elapsed',
      start,
      deltaMin,
      durationLabel,
      story,
      target,
      options: shuffle([target, ...distractors], random),
      prompt: `${story.icon} ${story.verb} ${durationLabel} ${story.endVerb}，由 ${start.digital} 開始，完咗係幾點？`,
      speak: `由${start.say}開始，${story.verb}${durationLabel}${story.endVerb}，完咗係幾點鐘？`,
      explain: `由 ${start.digital} 加 ${durationLabel}，去到 ${target.digital}（${target.say}）！`,
    };
  }

  window.KakaMathClockData = {
    FIVE_MIN_STEPS,
    makeClockItem,
    addMinutes,
    skyThemeForHour,
    makeFiveMinQuestion,
    makeElapsedQuestion,
  };
})();
