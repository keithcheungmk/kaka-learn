(function () {
  'use strict';
  const root = document.querySelector('[data-fill-game]');
  const launch = document.querySelector('[data-fill-open]');
  if (!root || !launch) return;
  const passage = root.querySelector('[data-fill-passage]');
  const choices = root.querySelector('[data-fill-choices]');
  const feedback = root.querySelector('[data-fill-feedback]');
  const progress = root.querySelector('[data-fill-progress]');
  const next = root.querySelector('[data-fill-next]');
  const replay = root.querySelector('[data-fill-replay]');
  const storyAudio = document.querySelector('[data-book-audio]');
  const prefix = 'assets/book-dash/its-my-birthday/fill/';
  const rounds = [
    { pieces: ['This is your ', ' porridge. Now, quickly, eat up and get ', '.'], answers: ['birthday', 'ready'], options: ['birthday', 'ready', 'cake', 'happy'], audio: 'porridge' },
    { pieces: ['At ', ' everyone knows it’s my ', '. They sing happy birthday and give me handmade love notes.'], answers: ['preschool', 'birthday'], options: ['porridge', 'birthday', 'chicken', 'preschool'], audio: 'school' }
  ];
  let index = 0, filled = 0, clip = null, shuffled = [];
  function stop() { if (clip) { clip.pause(); clip.currentTime = 0; clip = null; } }
  function play(name, after) {
    stop();
    const current = clip = new Audio(prefix + name + '.mp3');
    if (after) current.addEventListener('ended', () => { if (clip === current) play(after); }, { once: true });
    current.play().catch(() => { if (clip === current) feedback.textContent = '撳「聽故事」再試一次。'; });
  }
  function render() {
    const round = rounds[index];
    progress.textContent = `${index + 1} / ${rounds.length}`;
    passage.replaceChildren();
    round.answers.forEach((answer, i) => {
      passage.append(document.createTextNode(round.pieces[i]));
      const blank = document.createElement('span');
      blank.className = 'fill-blank' + (i === filled ? ' is-current' : '');
      blank.textContent = i < filled ? answer : '＿';
      blank.setAttribute('aria-label', i < filled ? answer : (i === filled ? '請填這個空格' : '空格'));
      passage.append(blank);
    });
    passage.append(document.createTextNode(round.pieces[round.answers.length]));
    choices.replaceChildren();
    shuffled.forEach(word => {
      const button = document.createElement('button');
      button.type = 'button'; button.textContent = word;
      button.disabled = round.answers.slice(0, filled).includes(word) || filled === round.answers.length;
      button.addEventListener('click', () => {
        if (word !== round.answers[filled]) { feedback.textContent = '再試一次，聽聽故事呀！'; return; }
        filled++;
        feedback.textContent = filled === round.answers.length ? '叻呀，填好喇！' : '啱喇！繼續填下一格。';
        render();
        if (filled === round.answers.length) { next.hidden = false; play(round.audio, 'praise'); }
      });
      choices.append(button);
    });
  }
  function show() { filled = 0; shuffled = [...rounds[index].options]; for (let i = shuffled.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]; } feedback.textContent = ''; next.hidden = true; next.textContent = index === rounds.length - 1 ? '完成 ⭐' : '下一段 →'; render(); play(rounds[index].audio); }
  launch.addEventListener('click', () => { storyAudio.pause(); root.hidden = false; index = 0; show(); root.scrollIntoView({ block: 'nearest' }); });
  replay.addEventListener('click', () => play(rounds[index].audio));
  root.querySelector('[data-fill-close]').addEventListener('click', () => { stop(); root.hidden = true; launch.focus(); });
  next.addEventListener('click', () => { if (filled !== rounds[index].answers.length) return; if (index < rounds.length - 1) { index++; show(); } else { stop(); next.hidden = true; choices.replaceChildren(); progress.textContent = '完成！'; feedback.textContent = '⭐ 你完成故事填字喇！'; } });
  storyAudio.addEventListener('play', stop);
  document.querySelector('[data-story-back]')?.addEventListener('click', stop);
  window.addEventListener('pagehide', stop);
})();
