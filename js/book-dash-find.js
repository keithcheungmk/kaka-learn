(function () {
  'use strict';
  const root = document.querySelector('[data-find-game]');
  const launch = document.querySelector('[data-find-open]');
  if (!root || !launch) return;
  const storyAudio = document.querySelector('[data-book-audio]');
  const choices = root.querySelector('[data-find-choices]');
  const feedback = root.querySelector('[data-find-feedback]');
  const progress = root.querySelector('[data-find-progress]');
  const next = root.querySelector('[data-find-next]');
  const replay = root.querySelector('[data-find-replay]');
  const prefix = 'assets/book-dash/its-my-birthday/find/';
  const questions = [
    { answer: 'rooster', spoken: 'chicken', options: ['bowl', 'rooster'] },
    { answer: 'bowl', spoken: 'porridge', options: ['bowl', 'rooster'] },
    { answer: 'five', spoken: 'five', options: ['two', 'five'] },
  ];
  const labels = { rooster: '雞', bowl: '粥', five: '數字五', two: '數字二' };
  let index = 0;
  let solved = false;
  let clip = null;
  function stop() { if (clip) { clip.pause(); clip.currentTime = 0; clip = null; } }
  function speak(name) {
    stop();
    clip = new Audio(prefix + name + '.mp3');
    const current = clip;
    current.play().catch(() => { if (clip === current) feedback.textContent = '撳「再聽一次」聽題目。'; });
  }
  function showQuestion() {
    const question = questions[index];
    solved = false;
    progress.textContent = `${index + 1} / ${questions.length}`;
    feedback.textContent = '';
    next.hidden = true;
    choices.replaceChildren();
    question.options.forEach((option) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'find-choice';
      button.setAttribute('aria-label', labels[option]);
      const image = document.createElement('img');
      image.src = prefix + option + '.webp';
      image.alt = labels[option];
      button.append(image);
      button.addEventListener('click', () => {
        if (solved) return;
        if (option === question.answer) {
          solved = true;
          button.classList.add('is-correct');
          feedback.textContent = '叻呀，搵到喇！';
          next.textContent = index === questions.length - 1 ? '完成 ⭐' : '下一題 →';
          next.hidden = false;
          speak('good-' + question.spoken);
        } else {
          feedback.textContent = '再試一次，聽清楚呀！';
          speak('retry');
        }
      });
      choices.append(button);
    });
  }
  launch.addEventListener('click', () => {
    storyAudio.pause();
    root.hidden = false;
    replay.hidden = false;
    index = 0;
    showQuestion();
    root.scrollIntoView({ block: 'nearest' });
    speak(questions[index].spoken);
  });
  replay.addEventListener('click', () => speak(questions[index].spoken));
  root.querySelector('[data-find-close]').addEventListener('click', () => { stop(); root.hidden = true; launch.focus(); });
  next.addEventListener('click', () => {
    if (!solved) return;
    if (index === questions.length - 1) {
      stop();
      choices.replaceChildren();
      progress.textContent = '完成！';
      feedback.textContent = '⭐ 你搵到晒喇！';
      next.hidden = true;
      replay.hidden = true;
      return;
    }
    index++;
    showQuestion();
    speak(questions[index].spoken);
  });
  storyAudio.addEventListener('play', stop);
  document.querySelector('[data-story-back]')?.addEventListener('click', stop);
  window.addEventListener('pagehide', stop);
})();
