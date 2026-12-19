(() => {
  const BOOK_URL = new URLSearchParams(location.search).get("book")
    || "data/graded-readers/umbrella/book.json";

  const els = {
    title: document.querySelector("[data-gr-title]"),
    page: document.querySelector("[data-gr-page]"),
    art: document.querySelector("[data-gr-art]"),
    sentence: document.querySelector("[data-gr-sentence]"),
    credit: document.querySelector("[data-gr-credit]"),
    pageNo: document.querySelector("[data-gr-page-no]"),
    sound: document.querySelector("[data-gr-sound]"),
    prev: document.querySelector("[data-gr-prev]"),
    next: document.querySelector("[data-gr-next]"),
    status: document.querySelector("[data-gr-status]"),
    pinyin: document.querySelector("[data-gr-pinyin]"),
    auto: document.querySelector("[data-gr-auto]"),
    game: document.querySelector("[data-gr-game]"),
    gamePrompt: document.querySelector("[data-gr-game-prompt]"),
    gameChoices: document.querySelector("[data-gr-game-choices]"),
    gameFeedback: document.querySelector("[data-gr-game-feedback]"),
    gameReplay: document.querySelector("[data-gr-game-replay]"),
    celebrate: document.querySelector("[data-gr-celebrate]"),
    audio: document.querySelector("[data-gr-audio]"),
  };

  const state = {
    book: null,
    index: 0,
    showPinyin: false,
    autoRead: false,
    speaking: false,
    charTimers: [],
    gameDone: false,
    quizQueue: [],
    quizIndex: 0,
  };

  function isPunct(ch) {
    return /[，。！？、；：""''（）()…—·\s]/.test(ch);
  }

  function unlockSpeech() {
    if (!("speechSynthesis" in window)) return;
    try {
      const u = new SpeechSynthesisUtterance(" ");
      u.volume = 0;
      u.rate = 10;
      speechSynthesis.speak(u);
    } catch (_) { /* ignore */ }
  }

  let cachedMandarinVoice = null;

  function pickMandarinVoice() {
    if (!("speechSynthesis" in window)) return null;
    const voices = speechSynthesis.getVoices().filter(
      (v) => !/zh[-_]HK|cantonese|sinji|粵|粤/i.test(`${v.name} ${v.lang}`)
    );
    const prefer = [
      (v) => /zh[-_]CN/i.test(v.lang) && /tingting|xiaoxiao|xiaoyi|huihui|yaoyao|female/i.test(v.name),
      (v) => /zh[-_]CN/i.test(v.lang),
      (v) => /zh[-_]TW/i.test(v.lang),
      (v) => /mandarin|putonghua|普通話|普通话/i.test(`${v.name} ${v.lang}`),
    ];
    for (const test of prefer) {
      const found = voices.find(test);
      if (found) {
        cachedMandarinVoice = found;
        return found;
      }
    }
    return cachedMandarinVoice;
  }

  if ("speechSynthesis" in window && typeof speechSynthesis.addEventListener === "function") {
    speechSynthesis.addEventListener("voiceschanged", () => { pickMandarinVoice(); });
  }

  function stopSpeech() {
    state.charTimers.forEach((id) => clearTimeout(id));
    state.charTimers = [];
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    if (els.audio) {
      els.audio.pause();
      els.audio.removeAttribute("src");
      els.audio.load();
    }
    state.speaking = false;
    els.sound?.classList.remove("is-playing");
    els.sentence?.querySelectorAll(".gr-char.is-active").forEach((n) => n.classList.remove("is-active"));
  }

  function speakSynthesis(text, { rate = 0.85, onBoundary, onEnd } = {}) {
    if (!("speechSynthesis" in window)) {
      onEnd?.();
      return;
    }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "zh-CN";
    u.rate = rate;
    const voice = pickMandarinVoice();
    if (voice) u.voice = voice;
    if (onBoundary) u.onboundary = onBoundary;
    u.onend = () => onEnd?.();
    u.onerror = () => onEnd?.();
    speechSynthesis.speak(u);
  }

  function highlightByIndex(i) {
    const nodes = [...(els.sentence?.querySelectorAll(".gr-char[data-speak='1']") || [])];
    nodes.forEach((n, idx) => n.classList.toggle("is-active", idx === i));
  }

  function scheduleCharHighlight(speakableCount, durationMs) {
    const step = Math.max(220, Math.floor(durationMs / Math.max(speakableCount, 1)));
    for (let i = 0; i < speakableCount; i += 1) {
      state.charTimers.push(setTimeout(() => highlightByIndex(i), i * step));
    }
    state.charTimers.push(setTimeout(() => {
      els.sentence?.querySelectorAll(".gr-char.is-active").forEach((n) => n.classList.remove("is-active"));
    }, speakableCount * step + 80));
  }

  function playPageAudio(page, { withHighlight = true } = {}) {
    stopSpeech();
    unlockSpeech();
    const text = (page.chars || [])
      .map((x) => x.c)
      .filter((c) => !isPunct(c))
      .join("");
    const speakable = [...(els.sentence?.querySelectorAll(".gr-char[data-speak='1']") || [])];
    state.speaking = true;
    els.sound?.classList.add("is-playing");

    const finish = () => {
      state.speaking = false;
      els.sound?.classList.remove("is-playing");
      els.sentence?.querySelectorAll(".gr-char.is-active").forEach((n) => n.classList.remove("is-active"));
    };

    const startHighlight = (durationMs) => {
      if (withHighlight && speakable.length) scheduleCharHighlight(speakable.length, durationMs);
    };

    const fallback = () => {
      startHighlight(Math.max(900, text.length * 380));
      speakSynthesis(text || page.text || "", {
        onEnd: finish,
      });
    };

    if (!page.audio_cmn || !els.audio) {
      fallback();
      return;
    }

    els.audio.src = page.audio_cmn;
    const onMeta = () => {
      const dur = Number.isFinite(els.audio.duration) ? els.audio.duration * 1000 : text.length * 380;
      startHighlight(Math.max(800, dur));
    };
    els.audio.addEventListener("loadedmetadata", onMeta, { once: true });
    els.audio.onended = finish;
    els.audio.onerror = () => {
      els.audio.onended = null;
      fallback();
    };
    const playPromise = els.audio.play();
    if (playPromise?.catch) {
      playPromise.catch(() => fallback());
    }
  }

  function playChar(ch, node) {
    if (isPunct(ch)) return;
    unlockSpeech();
    node?.classList.add("is-bounce");
    setTimeout(() => node?.classList.remove("is-bounce"), 280);
    // Prefer short synthesis for single chars so MP3 page clips don't fight.
    if ("speechSynthesis" in window) {
      speechSynthesis.cancel();
    }
    speakSynthesis(ch, { rate: 0.8 });
  }

  function renderPage() {
    const book = state.book;
    const page = book.pages[state.index];
    if (!page) return;

    els.game.hidden = true;
    els.page.hidden = false;
    document.querySelector("[data-gr-nav]")?.removeAttribute("hidden");
    if (els.status) els.status.hidden = false;

    els.title.textContent = book.title;
    els.art.src = page.image;
    els.art.alt = `${book.title} 第 ${page.page} 頁插圖`;
    els.credit.textContent = page.credit || "";
    els.credit.hidden = !page.credit;
    els.pageNo.textContent = String(page.page);
    els.pageNo.dataset.side = page.page % 2 === 0 ? "left" : "right";

    els.sentence.replaceChildren();
    (page.chars || []).forEach((item) => {
      const span = document.createElement("span");
      span.className = "gr-char";
      const punct = isPunct(item.c);
      span.dataset.punct = punct ? "1" : "0";
      span.dataset.speak = punct ? "0" : "1";
      if (!punct) {
        const ruby = document.createElement("ruby");
        ruby.append(item.c);
        const rt = document.createElement("rt");
        rt.textContent = item.p || "";
        ruby.append(rt);
        span.append(ruby);
        span.addEventListener("click", (ev) => {
          ev.stopPropagation();
          playChar(item.c, span);
        });
      } else {
        span.textContent = item.c;
      }
      els.sentence.append(span);
    });

    els.prev.disabled = state.index <= 0;
    const last = state.index >= book.pages.length - 1;
    els.next.textContent = last ? "讀完啦 →" : "下一頁 →";
    const levelLabel = book.level == null ? "K1" : (/^\d+$/.test(String(book.level)) ? `Level ${book.level}` : book.level);
    els.status.textContent = `第 ${page.page} / ${book.pages.length} 頁 · ${levelLabel}`;

    if (state.autoRead) {
      playPageAudio(page);
    }
  }

  function shuffle(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function startGame() {
    stopSpeech();
    const words = state.book.focusWords || [];
    state.quizQueue = shuffle(words).slice(0, Math.min(3, words.length));
    state.quizIndex = 0;
    state.gameDone = false;
    els.page.hidden = true;
    document.querySelector("[data-gr-nav]")?.setAttribute("hidden", "");
    if (els.status) els.status.hidden = true;
    els.game.hidden = false;
    els.celebrate.classList.add("is-on");
    els.celebrate.querySelector("strong").textContent = "讀完啦！真棒！";
    setTimeout(() => els.celebrate.classList.remove("is-on"), 1200);
    renderQuiz();
  }

  function playQuizWord(item) {
    stopSpeech();
    const fallback = () => speakSynthesis(item.word, { rate: 0.8 });
    if (!item?.audio_cmn || !els.audio) {
      fallback();
      return;
    }
    els.audio.src = item.audio_cmn;
    els.audio.onended = () => { els.audio.onended = null; };
    els.audio.onerror = () => {
      els.audio.onerror = null;
      fallback();
    };
    const p = els.audio.play();
    if (p?.catch) p.catch(() => fallback());
  }

  function renderQuiz() {
    const item = state.quizQueue[state.quizIndex];
    if (!item) {
      els.gameFeedback.textContent = "全部答對！可以再讀一次。";
      els.gameChoices.replaceChildren();
      els.gamePrompt.innerHTML = "";
      state.gameDone = true;
      return;
    }

    const distractors = shuffle((state.book.focusWords || []).filter((w) => w.word !== item.word))
      .slice(0, 3)
      .map((w) => w.word);
    while (distractors.length < 3) distractors.push("下雨");
    const choices = shuffle([item.word, ...distractors.slice(0, 3)]);

    els.gameFeedback.textContent = `第 ${state.quizIndex + 1} / ${state.quizQueue.length} 題`;
    els.gamePrompt.innerHTML = "";
    const listenBtn = document.createElement("button");
    listenBtn.type = "button";
    listenBtn.className = "gr-sound";
    listenBtn.setAttribute("aria-label", "聽普通話");
    listenBtn.innerHTML = els.sound.innerHTML;
    listenBtn.addEventListener("click", () => {
      unlockSpeech();
      playQuizWord(item);
    });
    const hint = document.createElement("span");
    hint.textContent = "聽一聽，揀啱嘅詞";
    els.gamePrompt.append(listenBtn, hint);

    els.gameChoices.replaceChildren();
    choices.forEach((word) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gr-choice";
      btn.textContent = word;
      btn.addEventListener("click", () => {
        if (word === item.word) {
          btn.classList.add("is-correct");
          els.gameFeedback.textContent = "啱啦！";
          setTimeout(() => {
            state.quizIndex += 1;
            renderQuiz();
          }, 450);
        } else {
          btn.classList.add("is-wrong");
          els.gameFeedback.textContent = "再試吓～";
          setTimeout(() => btn.classList.remove("is-wrong"), 400);
        }
      });
      els.gameChoices.append(btn);
    });

    playQuizWord(item);
  }

  function go(delta) {
    const next = state.index + delta;
    if (next < 0) return;
    if (next >= state.book.pages.length) {
      startGame();
      return;
    }
    stopSpeech();
    state.index = next;
    renderPage();
  }

  function bindSwipe(target) {
    let x0 = null;
    target.addEventListener("pointerdown", (ev) => {
      x0 = ev.clientX;
    });
    target.addEventListener("pointerup", (ev) => {
      if (x0 == null) return;
      const dx = ev.clientX - x0;
      x0 = null;
      if (Math.abs(dx) < 50) return;
      if (dx < 0) go(1);
      else go(-1);
    });
  }

  async function boot() {
    const res = await fetch(BOOK_URL);
    if (!res.ok) throw new Error(`載入書本失敗：${res.status}`);
    state.book = await res.json();
    document.title = `${state.book.title}｜幼稚園分級讀本`;
    renderPage();

    els.sound.addEventListener("click", () => {
      playPageAudio(state.book.pages[state.index]);
    });
    els.prev.addEventListener("click", () => go(-1));
    els.next.addEventListener("click", () => go(1));
    els.pinyin.addEventListener("click", () => {
      state.showPinyin = !state.showPinyin;
      document.body.classList.toggle("show-pinyin", state.showPinyin);
      els.pinyin.setAttribute("aria-pressed", String(state.showPinyin));
    });
    els.auto.addEventListener("click", () => {
      state.autoRead = !state.autoRead;
      els.auto.setAttribute("aria-pressed", String(state.autoRead));
      if (state.autoRead) playPageAudio(state.book.pages[state.index]);
    });
    els.gameReplay?.addEventListener("click", () => {
      state.index = 0;
      stopSpeech();
      renderPage();
    });

    document.addEventListener("keydown", (ev) => {
      if (ev.key === "ArrowRight") go(1);
      if (ev.key === "ArrowLeft") go(-1);
      if (ev.key === " ") {
        ev.preventDefault();
        if (!els.game.hidden) return;
        playPageAudio(state.book.pages[state.index]);
      }
    });

    bindSwipe(els.page);
    if ("speechSynthesis" in window) {
      speechSynthesis.addEventListener("voiceschanged", () => pickMandarinVoice());
    }
  }

  boot().catch((err) => {
    if (els.status) els.status.textContent = String(err.message || err);
    console.error(err);
  });
})();
