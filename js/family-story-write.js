(() => {
  'use strict';

  const CHAR_DATA = window.KAKA_XIAMEN_WRITE_CHARS || {};
  const GUIDE_ORANGE = '#ff8a1a';
  const OUTLINE_INK = '#8aa0c8';
  const DRAWING_INK = '#16325c';
  const SVG_NS = ['http:', 'www.w3.org/2000/svg'].join('//');
  let session = null;

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function strokeCount(ch) {
    return CHAR_DATA[ch]?.strokes?.length || 0;
  }

  function cancelSession() {
    if (!session) return;
    session.token += 1;
    if (session.writer?.cancelQuiz) {
      try { session.writer.cancelQuiz(); } catch { /* ignore */ }
    }
    session = null;
  }

  function writerGroup(host) {
    return host ? host.querySelector('svg > g') : null;
  }

  function clearGuide(host) {
    host?.querySelectorAll('.story-guide').forEach(el => el.remove());
  }

  function showGuide(host, ch, strokeIndex) {
    clearGuide(host);
    const group = writerGroup(host);
    const data = CHAR_DATA[ch];
    if (!group || !data || strokeIndex >= data.strokes.length) return;
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', data.strokes[strokeIndex]);
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', GUIDE_ORANGE);
    path.setAttribute('stroke-width', '10');
    path.setAttribute('stroke-dasharray', '16 10');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    path.setAttribute('vector-effect', 'non-scaling-stroke');
    path.setAttribute('pointer-events', 'none');
    path.setAttribute('class', 'story-guide');
    group.appendChild(path);
    const pt = data.medians[strokeIndex] && data.medians[strokeIndex][0];
    if (pt) {
      const dot = document.createElementNS(SVG_NS, 'circle');
      dot.setAttribute('cx', String(pt[0]));
      dot.setAttribute('cy', String(pt[1]));
      dot.setAttribute('r', '22');
      dot.setAttribute('fill', GUIDE_ORANGE);
      dot.setAttribute('fill-opacity', '0.95');
      dot.setAttribute('pointer-events', 'none');
      dot.setAttribute('class', 'story-guide');
      group.appendChild(dot);
    }
  }

  function mount(opts) {
    const hostRoot = opts?.host;
    const word = String(opts?.word || '');
    const chars = Array.from(word);
    const progress = Array.isArray(opts?.progress) ? opts.progress : chars.map(() => 0);
    while (progress.length < chars.length) progress.push(0);
    if (!hostRoot || !word || typeof HanziWriter === 'undefined') return false;
    cancelSession();
    const local = {
      token: 0,
      writer: null,
      charIndex: 0,
      phase: 'demo',
      demoChar: 0,
      chars,
      progress,
      word,
      hostRoot,
      onComplete: opts.onComplete,
      onContinue: opts.onContinue,
      speakLine: opts.speakLine
    };
    session = local;

    hostRoot.innerHTML =
      '<div class="story-write-card">' +
        '<h2>寫「' + escapeHtml(word) + '」</h2>' +
        '<p class="story-write-lead" id="story-write-say">先看筆順示範，再跟著橙色虛線寫。</p>' +
        '<div class="story-char-tabs" id="story-char-tabs">' + chars.map((ch, i) =>
          '<span class="story-char-tab" data-tab="' + i + '"><b>' + escapeHtml(ch) + '</b><small>第 ' + (i + 1) + ' 個字</small></span>'
        ).join('') + '</div>' +
        '<div class="story-jiugong" id="story-write-board" aria-label="九宮格">' +
          '<svg class="story-jiugong-grid" viewBox="0 0 100 100" aria-hidden="true">' +
            '<rect x="1.5" y="1.5" width="97" height="97" rx="2"></rect>' +
            '<line x1="33.33" y1="2" x2="33.33" y2="98"></line>' +
            '<line x1="66.67" y1="2" x2="66.67" y2="98"></line>' +
            '<line x1="2" y1="33.33" x2="98" y2="33.33"></line>' +
            '<line x1="2" y1="66.67" x2="98" y2="66.67"></line>' +
          '</svg>' +
          '<div id="story-hanzi-target" class="story-hanzi-target"></div>' +
        '</div>' +
        '<p class="story-write-status" id="story-write-status">先看筆順，再自己寫。</p>' +
        '<div class="story-write-actions"><button class="story-write-replay" id="story-replay-guide" type="button" disabled>看筆順</button></div>' +
        '<p class="story-write-msg" id="story-write-msg"></p>' +
        '<button class="primary-button" id="story-continue-write" type="button" disabled>繼續看故事</button>' +
      '</div>';

    const target = document.getElementById('story-hanzi-target');
    const board = document.getElementById('story-write-board');
    const status = document.getElementById('story-write-status');
    const replay = document.getElementById('story-replay-guide');
    const cont = document.getElementById('story-continue-write');
    const alive = () => session === local && document.getElementById('story-hanzi-target') === target;

    function paintTabs() {
      hostRoot.querySelectorAll('.story-char-tab').forEach(el => {
        const i = Number(el.dataset.tab);
        const done = progress[i] >= strokeCount(chars[i]);
        const current = local.phase === 'demo' ? i === local.demoChar : i === local.charIndex;
        el.classList.toggle('done', done);
        el.classList.toggle('current', current && !done);
        el.classList.toggle('demo', local.phase === 'demo' && i === local.demoChar);
      });
    }
    function setStatus(text) { if (status) status.textContent = text; }
    function setSay(text) {
      const say = document.getElementById('story-write-say');
      if (say) say.textContent = text;
    }
    const example = String(opts?.exampleWord || word);
    function openingLine(ch) {
      return '我們現在一起學寫這些字。例如，' + example + '的『' + ch + '』。';
    }
    function afterCharLine(doneIndex) {
      const done = chars[doneIndex];
      const next = chars[doneIndex + 1];
      if (next) return '你真棒！寫完『' + done + '』了。現在寫『' + next + '』。';
      if (chars.length === 1) return '你真棒！寫完這個字了。現在回去繼續看故事吧。';
      return '你真棒！寫完這個詞了。現在回去繼續看故事吧。';
    }
    function doneLine() {
      return chars.length === 1
        ? '你真棒！寫完這個字了。現在回去繼續看故事吧。'
        : '你真棒！寫完這個詞了。現在回去繼續看故事吧。';
    }
    function afterSpeak(text, then) {
      setSay(text);
      if (local.phase !== 'done') local.phase = 'speak';
      if (replay) replay.disabled = true;
      const token = ++local.token;
      const done = () => {
        if (!alive() || token !== local.token) return;
        if (typeof then === 'function') then();
      };
      if (typeof local.speakLine === 'function') {
        try { local.speakLine(text, done); }
        catch { done(); }
        return;
      }
      done();
    }
    function boardSize() {
      const w = Math.round(board.getBoundingClientRect().width) || 300;
      return Math.max(220, w);
    }
    function makeWriter(ch) {
      target.innerHTML = '';
      const size = boardSize();
      target.style.width = size + 'px';
      target.style.height = size + 'px';
      local.writer = HanziWriter.create(target, ch, {
        width: size,
        height: size,
        padding: 14,
        strokeColor: GUIDE_ORANGE,
        highlightColor: GUIDE_ORANGE,
        outlineColor: OUTLINE_INK,
        drawingColor: DRAWING_INK,
        drawingWidth: 28,
        showOutline: true,
        showCharacter: false,
        showHintAfterMisses: false,
        highlightOnComplete: false,
        strokeAnimationSpeed: 1.6,
        delayBetweenStrokes: 220,
        charDataLoader: (c, onComplete) => { onComplete(CHAR_DATA[c]); }
      });
      return local.writer;
    }

    function finishWord() {
      local.phase = 'done';
      paintTabs();
      setStatus(chars.length === 1 ? '這個字寫好了。' : '兩個字都寫好了。');
      const msg = document.getElementById('story-write-msg');
      if (msg) msg.textContent = '寫完「' + word + '」了。';
      if (cont) cont.disabled = false;
      if (replay) replay.disabled = true;
      if (typeof local.onComplete === 'function') local.onComplete();
      afterSpeak(doneLine());
    }

    function startQuiz(strokeIndex) {
      const ch = chars[local.charIndex];
      local.phase = 'write';
      board.classList.remove('is-demo');
      board.classList.add('is-write');
      if (replay) replay.disabled = false;
      setStatus('跟著橙色虛線，寫「' + ch + '」。');
      paintTabs();
      local.writer.quiz({
        quizStartStrokeNum: strokeIndex || 0,
        leniency: 1.15,
        showHintAfterMisses: false,
        onCorrectStroke(data) {
          if (!alive()) return;
          progress[local.charIndex] = (typeof data?.strokeNum === 'number' ? data.strokeNum : progress[local.charIndex]) + 1;
          showGuide(target, ch, progress[local.charIndex]);
        },
        onMistake() {
          if (!alive()) return;
          setStatus('再沿着橙色虛線寫這一筆。');
        },
        onComplete() {
          if (!alive()) return;
          progress[local.charIndex] = strokeCount(ch);
          clearGuide(target);
          if (local.charIndex < chars.length - 1) {
            const doneIndex = local.charIndex;
            local.charIndex += 1;
            afterSpeak(afterCharLine(doneIndex), () => {
              demoThenWrite(local.charIndex);
            });
          } else {
            finishWord();
          }
        }
      });
      showGuide(target, ch, strokeIndex || 0);
    }

    function showCharForWriting(index) {
      local.charIndex = index;
      local.phase = 'write';
      const writer = makeWriter(chars[index]);
      const token = local.token;
      const ready = () => {
        if (!alive() || token !== local.token) return;
        startQuiz(progress[index] || 0);
      };
      if (writer && writer._withDataPromise) writer._withDataPromise.then(ready);
      else setTimeout(ready, 60);
    }

    function animateOne(index, done) {
      const token = local.token;
      local.demoChar = index;
      local.phase = 'demo';
      board.classList.add('is-demo');
      board.classList.remove('is-write');
      if (replay) replay.disabled = true;
      paintTabs();
      setStatus('先看筆順：「' + chars[index] + '」（第 ' + (index + 1) + ' 個字）');
      const writer = makeWriter(chars[index]);
      const run = () => {
        if (!alive() || token !== local.token) return;
        writer.animateCharacter({
          onComplete() {
            if (!alive() || token !== local.token) return;
            done();
          }
        });
      };
      if (writer && writer._withDataPromise) writer._withDataPromise.then(run);
      else setTimeout(run, 80);
    }

    function demoThenWrite(index) {
      local.token += 1;
      local.charIndex = index;
      animateOne(index, () => {
        if (!alive()) return;
        showCharForWriting(index);
      });
    }
    local.demoThenWrite = demoThenWrite;
    local.afterSpeak = afterSpeak;

    function replayCurrent() {
      if (local.phase === 'done' || local.phase === 'speak') return;
      const index = local.phase === 'demo' ? local.demoChar : local.charIndex;
      const keep = progress[index] || 0;
      local.token += 1;
      if (local.writer?.cancelQuiz) {
        try { local.writer.cancelQuiz(); } catch { /* ignore */ }
      }
      clearGuide(target);
      animateOne(index, () => {
        if (!alive()) return;
        local.charIndex = index;
        const writer = makeWriter(chars[index]);
        const token = local.token;
        const ready = () => {
          if (!alive() || token !== local.token) return;
          startQuiz(keep);
        };
        if (writer && writer._withDataPromise) writer._withDataPromise.then(ready);
        else setTimeout(ready, 60);
      });
    }

    if (replay) replay.addEventListener('click', replayCurrent);
    if (cont) cont.addEventListener('click', () => {
      if (cont.disabled) return;
      if (typeof local.onContinue === 'function') local.onContinue();
    });
    hostRoot.onclick = event => {
      if (event.target === hostRoot) event.preventDefault();
    };

    const already = chars.every((ch, i) => progress[i] >= strokeCount(ch)) || opts.alreadyDone;
    if (already) {
      local.phase = 'done';
      local.charIndex = chars.length - 1;
      makeWriter(chars[chars.length - 1]);
      paintTabs();
      setStatus(chars.length === 1 ? '這個字寫好了。' : '兩個字都寫好了。');
      const msg = document.getElementById('story-write-msg');
      if (msg) msg.textContent = '寫完「' + word + '」了。';
      if (cont) cont.disabled = false;
      if (replay) replay.disabled = true;
      if (typeof local.onComplete === 'function') local.onComplete();
      afterSpeak(doneLine());
      return true;
    }
    const resume = chars.findIndex((ch, i) => progress[i] < strokeCount(ch));
    const startIndex = resume < 0 ? 0 : resume;
    afterSpeak(openingLine(chars[startIndex]), () => {
      demoThenWrite(startIndex);
    });
    return true;
  }

  function unmount() {
    cancelSession();
  }

  function completeCharForTest() {
    if (!session || session.phase === 'done') return false;
    const ch = session.chars[session.charIndex];
    session.progress[session.charIndex] = strokeCount(ch);
    if (session.writer?.cancelQuiz) {
      try { session.writer.cancelQuiz(); } catch { /* ignore */ }
    }
    clearGuide(document.getElementById('story-hanzi-target'));
    if (session.charIndex < session.chars.length - 1) {
      const doneIndex = session.charIndex;
      session.charIndex += 1;
      const next = session.chars[session.charIndex];
      const done = session.chars[doneIndex];
      const line = '你真棒！寫完『' + done + '』了。現在寫『' + next + '』。';
      const say = document.getElementById('story-write-say');
      if (say) say.textContent = line;
      const go = () => {
        if (session && typeof session.demoThenWrite === 'function') {
          session.demoThenWrite(session.charIndex);
        }
      };
      if (typeof session.afterSpeak === 'function') {
        session.afterSpeak(line, go);
      } else if (typeof session.speakLine === 'function') {
        try { session.speakLine(line, go); }
        catch { go(); }
      } else {
        go();
      }
      return true;
    }
    return completeWordForTest();
  }

  function completeWordForTest() {
    if (!session) return false;
    session.chars.forEach((ch, i) => { session.progress[i] = strokeCount(ch); });
    session.phase = 'done';
    session.charIndex = session.chars.length - 1;
    const cont = document.getElementById('story-continue-write');
    if (cont) cont.disabled = false;
    const replay = document.getElementById('story-replay-guide');
    if (replay) replay.disabled = true;
    const status = document.getElementById('story-write-status');
    if (status) status.textContent = session.chars.length === 1 ? '這個字寫好了。' : '兩個字都寫好了。';
    const msg = document.getElementById('story-write-msg');
    if (msg) msg.textContent = '寫完「' + session.word + '」了。';
    const doneText = session.chars.length === 1
      ? '你真棒！寫完這個字了。現在回去繼續看故事吧。'
      : '你真棒！寫完這個詞了。現在回去繼續看故事吧。';
    const say = document.getElementById('story-write-say');
    if (say) say.textContent = doneText;
    session.hostRoot?.querySelectorAll('.story-char-tab').forEach(el => el.classList.add('done'));
    if (typeof session.onComplete === 'function') session.onComplete();
    if (typeof session.speakLine === 'function') {
      try { session.speakLine(doneText, () => {}); } catch { /* ignore */ }
    }
    return true;
  }

  window.KakaFamilyStoryWrite = {
    mount,
    unmount,
    isMounted: () => Boolean(session),
    completeCharForTest,
    completeWordForTest,
    CHAR_DATA
  };
})();
