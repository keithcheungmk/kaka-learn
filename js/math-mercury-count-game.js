/** 數字探險・以生活物件五個一組，數到 20 後揀數字。 */
(function () {
  let deps = null;
  let learnIndex = 0;
  let mission = [];
  let missionIndex = 0;
  let wrongAttempts = 0;
  let busy = false;
  let generation = 0;

  const data = () => window.KakaMathMercuryCountData;
  const $ = (id) => document.getElementById(id);

  function speak(text, done) {
    const token = generation;
    const finish = () => {
      if (token === generation) done?.();
    };
    if (deps?.speech?.speakThen) {
      deps.speech.speakThen(text, {
        muted: deps.isMuted?.(), rate: 0.9, pitch: 1.05, delayMs: 80,
      }, finish);
      return;
    }
    deps?.speak?.(text, { rate: 0.9 });
    const fallbackMs = Math.min(9000, 1300 + String(text || '').length * 115);
    setTimeout(finish, deps?.isMuted?.() ? 250 : fallbackMs);
  }

  const ZH_NUMS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十'];
  let tappedCount = 0;

  function renderCountSet(root, count, object, { numbered = false, interactive = false } = {}) {
    if (!root) return;
    tappedCount = 0;
    root.className = 'math-counting-set';
    root.setAttribute('role', 'group');
    root.setAttribute('aria-label', `${count}${object.counter}${object.name}`);
    root.replaceChildren();
    let group = null;
    for (let i = 0; i < count; i += 1) {
      if (count > 5 && i % 5 === 0) {
        group = document.createElement('div');
        group.className = 'math-counting-five-group';
        const groupLabel = document.createElement('span');
        groupLabel.className = 'math-counting-five-label';
        groupLabel.textContent = count - i >= 5 ? '一組 5 個' : '剩低嗰組';
        group.append(groupLabel);
        root.append(group);
      }
      const item = document.createElement(interactive ? 'button' : 'span');
      if (interactive) item.type = 'button';
      item.className = `math-counting-object${interactive ? ' is-tappable' : ''}`;
      item.setAttribute('aria-label', `點一下數${object.name}`);
      if (object.img) {
        const sprite = document.createElement('img');
        sprite.className = 'math-counting-sprite';
        sprite.src = object.img;
        sprite.alt = '';
        sprite.setAttribute('aria-hidden', 'true');
        item.append(sprite);
      } else {
        const emoji = document.createElement('span');
        emoji.className = 'math-counting-emoji';
        emoji.setAttribute('aria-hidden', 'true');
        emoji.textContent = object.emoji;
        item.append(emoji);
      }
      if (numbered) {
        const number = document.createElement('span');
        number.className = 'math-counting-number';
        number.setAttribute('aria-hidden', 'true');
        number.textContent = String(i + 1);
        item.append(number);
      }
      if (interactive) {
        item.addEventListener('click', () => {
          if (busy || item.dataset.counted === '1') return;
          tappedCount += 1;
          item.dataset.counted = '1';
          item.classList.add('is-counted');
          const badge = document.createElement('span');
          badge.className = 'math-counting-number';
          badge.setAttribute('aria-hidden', 'true');
          badge.textContent = String(tappedCount);
          item.append(badge);
          deps?.playToyPop?.(tappedCount - 1);
          deps?.speak?.(ZH_NUMS[tappedCount] || String(tappedCount), { rate: 1.05 });
        });
      }
      (group || root).append(item);
    }
  }

  function renderLearn(autoSpeak = false) {
    const step = data().LEARN_STEPS[learnIndex];
    const title = $('math-relations-learn-title');
    const progress = $('math-relations-learn-progress');
    const prompt = $('math-relations-learn-prompt');
    const feedback = $('math-relations-learn-feedback');
    if (title) title.textContent = `數字探險・${step.title}`;
    if (progress) progress.textContent = `${learnIndex + 1}/${data().LEARN_STEPS.length}`;
    if (prompt) prompt.textContent = step.prompt;
    if (feedback) feedback.textContent = '';
    renderCountSet($('math-relations-learn-line'), step.count, step.object, { numbered: true });
    const prev = $('btn-math-relations-learn-prev');
    const next = $('btn-math-relations-learn-next');
    const start = $('btn-math-relations-start-mission');
    if (prev) prev.disabled = learnIndex === 0;
    if (next) next.hidden = learnIndex >= data().LEARN_STEPS.length - 1;
    if (start) start.hidden = learnIndex < data().LEARN_STEPS.length - 1;
    if (autoSpeak) speak(step.speak);
  }

  function openLearn() {
    generation += 1;
    learnIndex = 0;
    renderLearn(true);
    deps.showMathScreen('relationsLearn');
  }

  function openMission() {
    generation += 1;
    const state = deps?.loadState?.() || {};
    const completedRounds = data().completedRoundsFromState(state);
    mission = data().generateMission({ completedRounds });
    missionIndex = 0;
    wrongAttempts = 0;
    busy = false;
    deps.showMathScreen('relationsPlay');
    renderQuestion(true);
  }

  function setChoiceButtonsDisabled(disabled) {
    $('math-relations-distance-choices')?.querySelectorAll('button').forEach((button) => {
      button.disabled = disabled;
    });
  }

  function renderQuestion(autoSpeak = false) {
    const question = mission[missionIndex];
    const progress = $('math-relations-progress');
    const prompt = $('math-relations-prompt');
    const title = $('math-relations-play-title');
    const feedback = $('math-relations-feedback');
    const choices = $('math-relations-distance-choices');
    const explain = $('math-relations-explain');
    const next = $('btn-math-relations-explain-next');
    const demo = $('btn-math-relations-explain-demo');
    if (title) title.textContent = '消防數數隊・逐個撳';
    if (progress) progress.textContent = `${missionIndex + 1}/${mission.length}`;
    if (prompt) prompt.textContent = question.prompt;
    if (feedback) feedback.textContent = '';
    renderCountSet($('math-relations-line'), question.count, question.object, { interactive: true });
    if (choices) {
      choices.className = 'math-counting-choices';
      choices.replaceChildren();
      question.choices.forEach((value) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'math-counting-choice';
        button.textContent = String(value);
        button.setAttribute('aria-label', `答案 ${value}`);
        button.addEventListener('click', () => chooseAnswer(value, button));
        choices.append(button);
      });
    }
    // Reuse the existing explanation panel as a child-paced confirmation step.
    if (explain) explain.hidden = true;
    if (next) {
      next.disabled = true;
      next.textContent = missionIndex === mission.length - 1 ? '完成任務' : '下一題';
    }
    if (demo) demo.hidden = true;
    ['btn-math-relations-stop', 'btn-math-relations-change-first', 'btn-math-relations-hint', 'btn-math-relations-answer'].forEach((id) => {
      const button = $(id);
      if (button) button.hidden = true;
    });
    if (autoSpeak) speak(question.speak);
  }

  function recordAttempt(question, correct) {
    if (!deps?.mastery?.recordAttempt) return;
    const state = deps.loadState?.() || {};
    const updated = deps.mastery.recordAttempt(state, {
      skillId: question.skillId,
      firstTryCorrect: correct && wrongAttempts === 0,
      assisted: false,
      hints: 0,
      errorType: correct ? undefined : 'wrong-count',
      answer: correct ? question.answer : undefined,
      expected: question.answer,
      representation: 'countable-objects',
    });
    deps.storage?.saveState?.(updated);
  }

  function chooseAnswer(value, button) {
    const question = mission[missionIndex];
    if (busy || !question) return;
    busy = true;
    setChoiceButtonsDisabled(true);
    const feedback = $('math-relations-feedback');
    if (value !== question.answer) {
      wrongAttempts += 1;
      recordAttempt(question, false);
      button.classList.add('is-wrong');
      deps?.speech?.playTryAgainCue?.({ muted: deps.isMuted?.() });
      if (wrongAttempts === 1) {
        if (feedback) feedback.textContent = '差少少！試吓逐個撳嚟再數一次？';
        speak('差少少！試吓逐個撳嚟再數一次？', () => {
          button.classList.remove('is-wrong');
          busy = false;
          setChoiceButtonsDisabled(false);
        });
        return;
      }
      const groups = Array.from({ length: Math.floor(question.count / 5) }, (_, i) => (i + 1) * 5);
      const remainder = question.count % 5;
      const guide = question.count >= 5
        ? `一齊五個一組數：${groups.join('、')}${remainder ? `，再加${remainder}` : ''}。`
        : '';
      renderCountSet($('math-relations-line'), question.count, question.object, { numbered: true });
      if (feedback) feedback.textContent = `${guide}總共有 ${question.answer} ${question.object.counter}！`;
      speak(`唔緊要，${guide}總共有${question.answer}${question.object.counter}${question.object.name}。`, () => {
        button.classList.remove('is-wrong');
        busy = false;
        setChoiceButtonsDisabled(false);
      });
      return;
    }

    // A retry already recorded the incorrect tap. Do not log the eventual
    // correct selection as another failed first attempt in mastery history.
    if (wrongAttempts === 0) recordAttempt(question, true);
    button.classList.add('is-correct');
    deps?.celebrateMathCorrect?.(button);
    // Leave the chosen answer visible and make room for the explanation.
    $('math-relations-distance-choices')?.querySelectorAll('button').forEach((choice) => {
      if (choice !== button) choice.hidden = true;
    });
    deps?.speech?.playCorrectCue?.({ muted: deps.isMuted?.() });

    if (feedback) feedback.textContent = '答啱喇！';
    const explain = $('math-relations-explain');
    const message = $('math-relations-explain-msg');
    const next = $('btn-math-relations-explain-next');
    if (message) message.textContent = question.spokenCorrect;
    if (explain) explain.hidden = false;
    speak(question.spokenCorrect, () => {
      if (next) next.disabled = false;
      busy = false;
    });
  }

  function completeMission() {
    const state = deps?.loadState?.() || {};
    const progress = state.mercuryCountProgress || {};
    deps?.tryEarnStar?.();
    deps?.updateState?.({
      mercuryCountProgress: {
        completedRounds: (progress.completedRounds || 0) + 1,
        lastCompletedAt: new Date().toISOString(),
        questionTypeCounts: { ...(progress.questionTypeCounts || {}), 'count-objects': mission.length },
      },
    });
    deps?.showMathRoundReward?.('消防數數隊 5 題完成！逐個數得好清楚，攞到一粒星星！', () => openMission());
  }

  function advance() {
    if (busy) return;
    if (missionIndex >= mission.length - 1) {
      completeMission();
      return;
    }
    missionIndex += 1;
    wrongAttempts = 0;
    renderQuestion(true);
  }

  function init(dependencies) {
    deps = dependencies || {};
    $('math-relations-learn-stage')?.addEventListener('click', () => speak(data().LEARN_STEPS[learnIndex].speak));
    $('btn-math-relations-learn-prev')?.addEventListener('click', () => {
      if (learnIndex <= 0) return;
      learnIndex -= 1;
      renderLearn(true);
    });
    $('btn-math-relations-learn-next')?.addEventListener('click', () => {
      if (learnIndex >= data().LEARN_STEPS.length - 1) return;
      learnIndex += 1;
      renderLearn(true);
    });
    $('btn-math-relations-start-mission')?.addEventListener('click', openMission);
    $('btn-back-math-relations-learn')?.addEventListener('click', () => deps.openGalaxy?.());
    $('btn-back-math-relations-play')?.addEventListener('click', () => deps.openGalaxy?.());
    $('btn-math-relations-speak')?.addEventListener('click', () => {
      const question = mission[missionIndex];
      if (question) speak(question.speak);
    });
    $('btn-math-relations-explain-demo')?.addEventListener('click', () => {
      const question = mission[missionIndex];
      if (question) speak(question.spokenCorrect);
    });
    $('btn-math-relations-explain-next')?.addEventListener('click', () => {
      if ($('btn-math-relations-explain-next')?.disabled) return;
      $('math-relations-explain').hidden = true;
      advance();
    });
  }

  window.KakaMathMercuryCountGame = { init, openLearn, openMission };
})();
