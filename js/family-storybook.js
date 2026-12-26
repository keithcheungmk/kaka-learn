(() => {
  'use strict';
  const allStories = window.FAMILY_STORIES || [];
  const isPlayable = story => !story.hidden && !story.retired;
  const stories = allStories.filter(isPlayable);
  const bookTitles = {rb_anan:'《貪吃的安安》',rb_dongdong:'《冬冬請客》',rb_fenguo:'《分果果》',rb_fengwan:'《風跟我玩》',rb_huangye:'《黃葉》',rb_kuaipao:'《快跑呀》',rb_qiqiu:'《我的氣球呢？》',rb_shuijiao:'《誰在叫？》',rb_xiaoming:'《小明和氣球》',rb_xin:'《信》',rb_yishuhua:'《一束花》',rb_yusan:'《雨傘》'};
  const cast = [
    ['卡卡','4歲・106 cm','短黑髮；黃衣深藍邊','kaka-turnaround.webp'],
    ['禧禧','3歲・約96 cm','圓臉大眼；深藍衣黃衣領','heihei-turnaround.webp'],
    ['虹姑姑','161 cm','身形較高、面尖、長髮','auntie-turnaround.webp'],
    ['蛙蛙','155 cm','禧禧的媽媽；身形較矮、圓臉大眼','wawa-turnaround.webp'],
    ['傑叔叔','170 cm','卡卡的爸爸；深藍外套','jie-turnaround.webp'],
    ['耀叔叔','175 cm','禧禧的爸爸；灰綠外套','yao-turnaround.webp'],
    ['浠榆','初生寶寶','卡卡的妹妹；淡粉色花紋包被','xiyu-turnaround.webp'],
    ['姨媽','約163 cm','虹姑姑的家姐；孔雀綠開襟衫、短黑髮','yima-turnaround.webp'],
    ['爺爺','約165 cm','光頭；米色 polo、卡其長褲','yeye-turnaround.webp']
  ];
  const $ = id => document.getElementById(id);
  const library = $('library'), reader = $('reader');
  const finishedKey = 'kaka-family-storybook-finished-v1';
  const storage = window.KakaStorage || {};
  const speech = window.KakaSpeech || {};
  const libraryTitle = '卡卡和禧禧一齊玩';
  const heldUtters = [];
  let current = null, pageIndex = 0, pageStates = [], activeUtterance = null, activeSpeechFallback = null, activeSpeechRetry = null, activeSpeechCancel = null, activeSlots = [], activeSlot = 0, warmupState = null, warmupMissTimer = null, parentMode = false, storyLang = 'cantonese', writingActive = false, finishedMandarin = {}, pendingMandarinSpeak = false;
  const cantoUnlockKey = 'kaka-family-story-canto-unlock-v1';
  const storyLangKey = 'kaka-family-story-lang-v1';
  const safeRead = key => { try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; } };
  const safeReadMap = key => { try { const v = JSON.parse(localStorage.getItem(key) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch { return {}; } };
  const usesMandarinReadAloud = (story = current) => story?.readAloudDefault === 'mandarin';
  const writeWordForPage = (story, index) => {
    const map = story?.writeWords;
    if (!map) return '';
    return map[index + 1] || map[String(index + 1)] || '';
  };
  const needsWrite = (story = current, index = pageIndex) => Boolean(writeWordForPage(story, index));
  const writeDone = (index = pageIndex) => Boolean(pageStates[index]?.wrote);
  const isCantoUnlocked = id => Boolean(safeReadMap(cantoUnlockKey)[id]);
  const setCantoUnlocked = id => {
    const data = safeReadMap(cantoUnlockKey);
    data[id] = true;
    try { localStorage.setItem(cantoUnlockKey, JSON.stringify(data)); } catch { /* ignore */ }
  };
  const savedStoryLang = id => safeReadMap(storyLangKey)[id] || '';
  const persistStoryLang = (id, lang) => {
    const data = safeReadMap(storyLangKey);
    data[id] = lang;
    try { localStorage.setItem(storyLangKey, JSON.stringify(data)); } catch { /* ignore */ }
  };
  const isCantoneseNamed = voice => {
    const lang = String(voice.lang || '').replaceAll('_', '-').toLowerCase();
    const name = String(voice.name || '');
    return /zh-hk|zh-mo/.test(lang) || /^yue\b/.test(lang) || /cantonese|粵語|粤语|廣東話|广东话|sinji|思睿|曉佳|曉曼/i.test(name);
  };
  const isMandarinNamed = voice => {
    const lang = String(voice.lang || '').replaceAll('_', '-').toLowerCase();
    const name = String(voice.name || '').toLowerCase();
    if (isCantoneseNamed(voice)) return false;
    return /^(cmn)(-|$)/.test(lang) || /^zh-(hans-)?(cn|sg)(-|$)/.test(lang) || /^zh-(hant-)?tw(-|$)/.test(lang) || /普通话|普通話|mandarin|putonghua|國語|国语/.test(name);
  };
  const pickMandarinVoice = () => {
    const voices = canAttemptSpeech() ? window.speechSynthesis.getVoices() : [];
    return voices.find(isMandarinNamed) || null;
  };
  const initialStoryLang = story => {
    if (!usesMandarinReadAloud(story)) return 'cantonese';
    if (!isCantoUnlocked(story.id)) return 'mandarin';
    return savedStoryLang(story.id) === 'cantonese' ? 'cantonese' : 'mandarin';
  };
  const migrateLegacyFinished = () => {
    const finished = safeRead(finishedKey);
    if (!finished.length) return;
    storage.markStoriesRead?.(finished);
  };
  const storyWasRead = id => Boolean(storage.isStoryRead?.(id) || safeRead(finishedKey).includes(id));
  const storyCoinToday = id => Boolean(storage.hasStoryCoinToday?.(id));
  const markLegacyFinished = id => {
    const completed = safeRead(finishedKey);
    if (!completed.includes(id)) {
      completed.push(id);
      try { localStorage.setItem(finishedKey, JSON.stringify(completed)); } catch { /* ignore */ }
    }
  };
  const storyHeading = story => {
    const place = String(story?.place || '').trim();
    const title = String(story?.title || '').trim();
    return place ? `${place}：${title}` : title;
  };
  const storyWarmupPairs = story => {
    const pairs = Array.isArray(story?.warmupPairs)
      ? story.warmupPairs.filter(pair => pair && pair.word && pair.image)
      : [];
    return pairs.length ? pairs : null;
  };
  const setReadingChrome = (on, mode = on ? 'reading' : 'library') => {
    const view = mode === 'warmup' ? 'warmup' : mode === 'parent' ? 'parent' : on ? 'reading' : 'library';
    $('story-topbar').classList.toggle('is-reading', view === 'reading');
    $('story-topbar').classList.toggle('is-warmup', view === 'warmup');
    $('story-topbar').classList.toggle('is-parent-preview', view === 'parent');
    const shell = document.querySelector('.storybook-shell');
    shell?.classList.toggle('is-reading', view === 'reading');
    shell?.classList.toggle('is-warmup', view === 'warmup');
    shell?.classList.toggle('is-parent-preview', view === 'parent');
    shell?.classList.toggle('is-xiamen-write', Boolean(current && usesMandarinReadAloud(current) && view === 'reading'));
    $('brand-title').textContent = view !== 'library' && current ? storyHeading(current) : libraryTitle;
    const back = $('back-chinese');
    if (back) {
      if (view === 'warmup') {
        back.textContent = '← 書目';
        back.setAttribute('href', '#library');
        back.setAttribute('aria-label', '返回故事書目');
      } else if (view === 'parent') {
        back.textContent = '← 書目';
        back.setAttribute('href', '#library');
        back.setAttribute('aria-label', '返回故事書目');
      } else if (view === 'reading' && current && storyWarmupPairs(current)) {
        back.textContent = '← 熱身';
        back.setAttribute('href', '#library');
        back.setAttribute('aria-label', '返回圖字配對熱身');
      } else if (view === 'reading') {
        back.textContent = '← 中文';
        back.setAttribute('href', '#library');
        back.setAttribute('aria-label', '返回故事書目');
      } else {
        back.textContent = '← 中文';
        back.setAttribute('href', 'index.html#screen-topics');
        back.setAttribute('aria-label', '返回中文主題');
      }
    }
    if (view === 'warmup') $('page-count').textContent = '圖字熱身';
    if (view === 'parent' && current) $('page-count').textContent = `全書 ${current.pages.length} 頁`;
  };
  const isMuted = () => Boolean(window.KakaStorage?.loadState?.()?.muted);
  function speakPlacedChip(word, correct) {
    pendingMandarinSpeak = false;
    speech.unlockSpeech?.();
    speech.warmAudio?.();
    const muted = isMuted();
    const mandarin = usesMandarinReadAloud() && storyLang === 'mandarin';
    if (activeUtterance) stopSpeech();
    if (mandarin) {
      const voice = pickMandarinVoice();
      const ding = () => {
        if (correct) speech.playCorrectCue?.({ muted });
      };
      if (!voice) {
        ding();
        return;
      }
      const opts = { muted, lang: voice.lang || 'zh-CN', requireMandarinVoice: true, voice };
      if (correct && speech.speakThen && speech.playCorrectCue) {
        speech.speakThen(word, opts, ding);
        return;
      }
      if (speech.speakTerm) {
        speech.speakTerm(word, opts);
        return;
      }
      ding();
      return;
    }
    const lang = 'zh-HK';
    if (correct && speech.speakThen && speech.playCorrectCue) {
      speech.speakThen(word, { muted, lang }, () => speech.playCorrectCue({ muted }));
      return;
    }
    if (speech.speakTerm) {
      speech.speakTerm(word, { muted, lang });
      return;
    }
    speakStory(word);
  };
  const refreshStars = () => {
    const todayCoins = stories.filter(story => storyCoinToday(story.id)).length;
    $('star-total').textContent = String(todayCoins);
    const pill = $('star-pill');
    if (pill) pill.setAttribute('aria-label', `今日已攞 ${todayCoins} 個日記幣`);
  };
  const renderParentDailyReport = () => {
    const report = $('parent-daily-report');
    const list = $('parent-daily-list');
    const summary = $('parent-daily-coin-summary');
    if (!report || !list) return;
    if (!parentMode) {
      report.classList.add('hidden');
      return;
    }
    report.classList.remove('hidden');
    const acts = storage.todayActivity?.() || [];
    const coinN = storage.coinsEarnedToday?.() ?? acts.filter(item => item.coin).length;
    if (summary) summary.textContent = `今日 ${coinN} 個幣`;
    if (!acts.length) {
      list.innerHTML = '<li class="is-empty">今日還沒有遊戲紀錄。</li>';
      return;
    }
    list.innerHTML = acts.map(item => {
      const coinNote = item.coin ? '＋1 幣' : '已完成';
      return `<li><strong>${item.label || item.kind}</strong><span>${coinNote}</span></li>`;
    }).join('');
  };
  const shuffle = values => [...values].map(value => [Math.random(), value]).sort((a,b) => a[0]-b[0]).map(pair => pair[1]);
  function renderLibrary() {
    migrateLegacyFinished();
    const shelfStories = stories.map((story, index) => ({ story, number: index + 1 })).reverse();
    $('story-grid').innerHTML = shelfStories.map(({ story, number }) => {
      const read = storyWasRead(story.id);
      const todayCoin = storyCoinToday(story.id);
      const image = story.coverImage || `assets/family-stories/scenes/${story.id}-p01.webp`;
      const hasBookWords = story.bookWords.length > 0;
      const displayedWords = hasBookWords
        ? story.bookWords.slice(0,4)
        : story.pages.flatMap(page => page.focusWords).slice(0,4);
      const wordLabel = hasBookWords ? '讀本詞' : '學習詞語';
      const badges = [
        read ? '<span class="read-tag">讀過</span>' : '',
        todayCoin
          ? '<span class="coin-tag is-done">今日幣✓</span>'
          : '<span class="coin-tag is-open">今日可攞幣</span>'
      ].filter(Boolean).join('');
      const cta = parentMode
        ? '檢視全書'
        : (todayCoin ? '再玩一次（今日幣已攞）' : '故事／點這裏開始');
      const aria = parentMode
        ? `檢視全書：${story.title}`
        : `開始故事：${story.title}${todayCoin ? '，今日幣已攞' : '，今日可攞幣'}`;
      const dateTag = story.date ? `<span class="story-cover-date">${story.date}</span>` : '';
      return `<button class="story-card" type="button" data-story="${story.id}" aria-label="${aria}"><span class="story-cover-wrap"><img class="story-cover" src="${image}" alt="${story.title}插圖" onerror="this.src='assets/family-stories/characters/family-height-lineup.webp'">${dateTag}</span><span><strong class="story-title">${String(number).padStart(2,'0')}・${story.title}</strong><p class="card-badges">${badges}</p><p>${story.place} · ${story.pages.length}頁</p><p>${story.summary}</p><p class="card-words">${wordLabel}：${displayedWords.join('、')}</p>${story.artNote?`<p class="art-note">${story.artNote}</p>`:''}<p class="card-cta">${cta}</p></span></button>`;
    }).join('');
    const castGrid = $('cast-grid');
    if (castGrid) castGrid.innerHTML = cast.map(([name,height,traits,file]) => `<article class="cast-card"><img src="assets/family-stories/characters/${file}" alt="${name}角色三視圖"><div><strong>${name}</strong><p>${height} · ${traits}</p></div></article>`).join('');
    $('story-grid').querySelectorAll('[data-story]').forEach(button => button.addEventListener('click', () => openStory(button.dataset.story)));
    refreshStars();
    renderParentDailyReport();
  }
  function openStory(id) {
    current = allStories.find(story => story.id === id);
    if (!current || !isPlayable(current)) return;
    storyLang = initialStoryLang(current);
    hideWriteOverlay();
    if (parentMode) {
      showParentPreview();
      return;
    }
    pageIndex = 0;
    pageStates = current.pages.map(page => ({ unlocked: false, solved: false, answers: Array(page.focusWords.length).fill(''), wrote: false, trace: null }));
    library.classList.add('hidden');
    $('parent-preview')?.classList.add('hidden');
    $('completion').classList.add('hidden');
    if (storyWarmupPairs(current)) {
      beginWarmup({ reset: true });
      window.scrollTo({top:0,behavior:'smooth'});
      return;
    }
    showReader();
    window.scrollTo({top:0,behavior:'smooth'});
  }
  function showReader() {
    $('warmup')?.classList.add('hidden');
    $('parent-preview')?.classList.add('hidden');
    library.classList.add('hidden');
    reader.classList.remove('hidden');
    setReadingChrome(true, 'reading');
    renderPage();
  }
  function beginWarmup({ reset = true } = {}) {
    const pairs = storyWarmupPairs(current);
    if (!pairs) {
      showReader();
      return;
    }
    if (reset || !warmupState || warmupState.storyId !== current.id) {
      const indexes = pairs.map((_, index) => index);
      warmupState = {
        storyId: current.id,
        pairs,
        imageOrder: shuffle(indexes),
        wordOrder: shuffle([...indexes]),
        matched: new Set(),
        selected: null,
        miss: null,
        done: false
      };
    }
    if (warmupMissTimer) window.clearTimeout(warmupMissTimer);
    warmupMissTimer = null;
    library.classList.add('hidden');
    reader.classList.add('hidden');
    $('parent-preview')?.classList.add('hidden');
    $('warmup').classList.remove('hidden');
    setWarmupFeedback('', '');
    setReadingChrome(true, 'warmup');
    renderWarmup();
  }
  function makeWarmupListen(word) {
    const listen = document.createElement('button');
    listen.type = 'button';
    listen.className = 'warmup-listen';
    listen.textContent = '🔊';
    listen.setAttribute('aria-label', `聽：${word}`);
    listen.addEventListener('click', event => {
      event.stopPropagation();
      speakPlacedChip(word, false);
    });
    return listen;
  }
  function setWarmupFeedback(text, kind) {
    const feedback = $('warmup-feedback');
    feedback.textContent = text;
    feedback.classList.toggle('success', kind === 'success');
    feedback.classList.toggle('is-retry', kind === 'retry');
  }
  function renderWarmup() {
    if (!warmupState) return;
    const { pairs, imageOrder, wordOrder, matched, selected, miss } = warmupState;
    const pictures = $('warmup-pictures');
    const words = $('warmup-words');
    pictures.replaceChildren();
    words.replaceChildren();
    imageOrder.forEach((pairIndex, displayIndex) => {
      const pair = pairs[pairIndex];
      const card = document.createElement('div');
      card.className = 'warmup-picture-card';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'warmup-picture';
      if (selected?.type === 'image' && selected.pairIndex === pairIndex) button.classList.add('is-selected');
      if (matched.has(pairIndex)) button.classList.add('is-matched');
      if (miss && miss.some(item => item.type === 'image' && item.pairIndex === pairIndex)) button.classList.add('is-miss');
      button.disabled = matched.has(pairIndex) || warmupState.done;
      button.setAttribute('aria-label', `故事圖 ${displayIndex + 1}`);
      const image = document.createElement('img');
      image.src = pair.image;
      image.alt = '';
      image.width = 900;
      image.height = 600;
      button.append(image);
      button.addEventListener('click', () => pickWarmup('image', pairIndex));
      card.append(makeWarmupListen(pair.word), button);
      pictures.append(card);
    });
    wordOrder.forEach(pairIndex => {
      const pair = pairs[pairIndex];
      const card = document.createElement('div');
      card.className = 'warmup-word-card';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'warmup-word';
      button.textContent = pair.word;
      if (selected?.type === 'word' && selected.pairIndex === pairIndex) button.classList.add('is-selected');
      if (matched.has(pairIndex)) button.classList.add('is-matched');
      if (miss && miss.some(item => item.type === 'word' && item.pairIndex === pairIndex)) button.classList.add('is-miss');
      button.disabled = matched.has(pairIndex) || warmupState.done;
      button.addEventListener('click', () => pickWarmup('word', pairIndex));
      card.append(makeWarmupListen(pair.word), button);
      words.append(card);
    });
    $('warmup-progress').textContent = `已配對 ${matched.size}／${pairs.length}`;
  }
  function pickWarmup(type, pairIndex) {
    if (!warmupState || warmupState.done || warmupState.matched.has(pairIndex)) return;
    const selected = warmupState.selected;
    const word = warmupState.pairs[pairIndex].word;
    if (!selected) {
      warmupState.selected = { type, pairIndex };
      warmupState.miss = null;
      setWarmupFeedback('', '');
      if (type === 'image') speakPlacedChip(word, false);
      renderWarmup();
      return;
    }
    if (selected.type === type) {
      warmupState.selected = selected.pairIndex === pairIndex ? null : { type, pairIndex };
      warmupState.miss = null;
      setWarmupFeedback('', '');
      if (warmupState.selected && type === 'image') speakPlacedChip(word, false);
      renderWarmup();
      return;
    }
    if (selected.pairIndex === pairIndex) {
      warmupState.matched.add(pairIndex);
      warmupState.selected = null;
      warmupState.miss = null;
      speakPlacedChip(word, true);
      if (warmupState.matched.size === warmupState.pairs.length) {
        warmupState.done = true;
        setWarmupFeedback('配齊喇！而家入故事。', 'success');
        renderWarmup();
        window.setTimeout(() => {
          if (current && warmupState?.done) showReader();
        }, 2200);
        return;
      }
      setWarmupFeedback('', '');
      renderWarmup();
      return;
    }
    warmupState.miss = [{ type, pairIndex }];
    setWarmupFeedback('唔係呢個，再試吓。', 'retry');
    renderWarmup();
    if (warmupMissTimer) window.clearTimeout(warmupMissTimer);
    warmupMissTimer = window.setTimeout(() => {
      if (!warmupState) return;
      warmupState.miss = null;
      renderWarmup();
    }, 800);
  }
  function leaveWarmup() {
    stopSpeech();
    if (warmupMissTimer) window.clearTimeout(warmupMissTimer);
    warmupMissTimer = null;
    warmupState = null;
    current = null;
    $('warmup').classList.add('hidden');
    setWarmupFeedback('', '');
    library.classList.remove('hidden');
    reader.classList.add('hidden');
    setReadingChrome(false, 'library');
    renderLibrary();
    window.scrollTo({top:0,behavior:'smooth'});
  }
  function releaseSolvedSpeech() {
    const state = pageStates[pageIndex];
    if (!state?.speechSequenceActive) return;
    state.speechSequenceActive = false;
    setSolvedSpeechControls(false);
    if (current) renderWordTask(current.pages[pageIndex], state);
    if ($('next-page')) {
      $('next-page').disabled = !state.solved;
      updateNextButtonLabel();
    }
  }
  function stopSpeech() {
    clearReadingHighlight();
    if (activeSpeechFallback) window.clearTimeout(activeSpeechFallback);
    activeSpeechFallback = null;
    if (activeSpeechRetry) window.clearTimeout(activeSpeechRetry);
    activeSpeechRetry = null;
    speech.cancelAllSpeech?.();
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    const cancel = activeSpeechCancel;
    activeSpeechCancel = null;
    activeUtterance = null;
    pendingMandarinSpeak = false;
    if (typeof cancel === 'function') {
      try { cancel(); } catch { /* ignore */ }
    }
  }
  window.addEventListener('pagehide', stopSpeech);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && activeUtterance) {
      stopSpeech();
      $('audio-feedback').textContent = '已暫停。返回後可按「聽本頁」重聽。';
    }
  });
  function holdUtter(utter) {
    heldUtters.push(utter);
    const drop = () => {
      const i = heldUtters.indexOf(utter);
      if (i >= 0) heldUtters.splice(i, 1);
    };
    utter.addEventListener('end', drop);
    utter.addEventListener('error', drop);
  }
  function canAttemptSpeech() {
    return 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  }
  function isCantoneseVoice(voice) {
    const lang = String(voice.lang || '').replaceAll('_', '-').toLowerCase();
    const name = String(voice.name || '');
    return /zh-hk/.test(lang) || /^yue\b/.test(lang) || /cantonese|粵語|粤语|廣東話|广东话|sinji|思睿|曉佳|曉曼/i.test(name);
  }
  function pickStoryVoice() {
    if (usesMandarinReadAloud() && storyLang === 'mandarin') {
      return pickMandarinVoice();
    }
    const voices = canAttemptSpeech() ? window.speechSynthesis.getVoices() : [];
    const fromSpeech = speech.currentVoice?.();
    if (fromSpeech && isCantoneseVoice(fromSpeech)) return fromSpeech;
    const canto = voices.find(isCantoneseVoice);
    if (usesMandarinReadAloud() && storyLang === 'cantonese') return canto || null;
    return canto || fromSpeech || null;
  }
  function pageReadingText(page) {
    const sentence = String(page.sentence || '').replace(/[。！？]$/, '');
    const dialogue = String(page.dialogue?.text || '').replace(/^「|」$/g, '');
    return dialogue ? `${sentence}。${page.dialogue?.speaker || ''}說：「${dialogue}」` : `${sentence}。`;
  }

  function clearReadingHighlight() {
    $('page-reading')?.querySelectorAll('.reading-current').forEach(el => el.classList.remove('reading-current'));
    $('task-sentence')?.querySelectorAll('.reading-current').forEach(el => el.classList.remove('reading-current'));
  }

  function renderReadingText(page) {
    const text = pageReadingText(page);
    const names = [...(current?.characters || []), ...(current?.extensionWords || []), ...(page.focusWords || []), ...(page.tiles || [])]
      .filter(word => word && /[\p{L}\p{N}]/u.test(word) && !/[，。！？；、,.!?;\n]/u.test(word) && word !== page.sentence)
      .sort((a, b) => b.length - a.length);
    const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('zh-Hant', { granularity: 'word' }) : null;
    const fallback = segmenter ? [...segmenter.segment(text)] : [];
    const host = $('page-reading');
    host.replaceChildren();
    let index = 0;
    while (index < text.length) {
      const known = names.find(word => text.startsWith(word, index));
      const part = fallback.find(item => item.index === index)?.segment || Array.from(text.slice(index))[0];
      const word = known || part;
      const span = document.createElement('span');
      span.textContent = word;
      span.dataset.start = index;
      span.dataset.end = index + word.length;
      host.append(span);
      index += word.length;
    }
  }

  function highlightReadingAt(index) {
    clearReadingHighlight();
    for (const id of ['page-reading', 'task-sentence']) {
      const word = [...$(id).children].find(el => index >= Number(el.dataset.start) && index < Number(el.dataset.end));
      if (word && word.classList.contains('word-slot') && word.dataset.wrong === 'true') continue;
      if (word && (word.classList.contains('word-slot') || /[\p{L}\p{N}]/u.test(word.textContent))) word.classList.add('reading-current');
    }
  }
  function leaveReader() {
    stopSpeech();
    hideWriteOverlay();
    window.KakaCelebrate?.hide?.();
    $('completion').classList.add('hidden');
    if (current && storyWarmupPairs(current)) {
      reader.classList.add('hidden');
      beginWarmup({ reset: true });
      window.scrollTo({top:0,behavior:'smooth'});
      return;
    }
    current = null;
    reader.classList.add('hidden');
    library.classList.remove('hidden');
    setReadingChrome(false);
    renderLibrary();
    window.scrollTo({top:0,behavior:'smooth'});
  }
  function replayCurrentStory() {
    if (!current) return;
    window.KakaCelebrate?.hide?.();
    $('completion').classList.add('hidden');
    openStory(current.id);
  }
  $('next-story').addEventListener('click', leaveReader);
  $('replay-story').addEventListener('click', replayCurrentStory);
  $('back-chinese').addEventListener('click', event => {
    event.preventDefault();
    if (writingActive) return;
    if ($('story-topbar').classList.contains('is-parent-preview')) {
      leaveParentPreview();
      return;
    }
    if ($('story-topbar').classList.contains('is-warmup')) {
      leaveWarmup();
      return;
    }
    if ($('story-topbar').classList.contains('is-reading')) {
      leaveReader();
      return;
    }
    (window.KakaNav || { goBackOr: (href) => { location.assign(href); } }).goBackOr('index.html#screen-topics');
  });
  function hideWriteOverlay() {
    window.KakaFamilyStoryWrite?.unmount();
    writingActive = false;
    $('story-write')?.classList.add('hidden');
    $('story-topbar')?.classList.remove('is-writing');
    $('story-topbar')?.removeAttribute('inert');
    $('lesson-spread')?.removeAttribute('inert');
    document.querySelector('.storybook-shell')?.classList.remove('is-writing');
    updateNextButtonLabel();
  }
  function updateNextButtonLabel() {
    const next = $('next-page');
    if (!next || !current) return;
    const word = writeWordForPage(current, pageIndex);
    if (word && !writeDone()) {
      next.textContent = pageStates[pageIndex]?.solved ? `寫「${word}」→` : (pageIndex === current.pages.length - 1 ? '完成故事 →' : '下一頁 →');
      return;
    }
    next.textContent = pageIndex === current.pages.length - 1 ? '完成故事 →' : '下一頁 →';
  }
  function renderLangRow() {
    const row = $('story-lang-row');
    if (!row) return;
    const badge = $('story-lang-badge');
    const mandarinBtn = $('lang-mandarin');
    const cantoBtn = $('lang-cantonese');
    badge?.classList.add('hidden');
    mandarinBtn?.classList.add('hidden');
    const unlocked = Boolean(current && usesMandarinReadAloud() && isCantoUnlocked(current.id));
    if (!unlocked) {
      row.classList.add('hidden');
      return;
    }
    row.classList.remove('hidden');
    if (cantoBtn) {
      cantoBtn.classList.remove('hidden');
      cantoBtn.textContent = '聽廣東話';
      cantoBtn.disabled = false;
      cantoBtn.setAttribute('aria-pressed', String(storyLang === 'cantonese'));
    }
  }
  function updateSpeakButton() {
    const btn = $('speak-sentence');
    if (!btn) return;
    const mandarinMissing = usesMandarinReadAloud() && storyLang === 'mandarin' && !pickMandarinVoice();
    const cantoMissing = usesMandarinReadAloud() && storyLang === 'cantonese' && !pickStoryVoice();
    btn.textContent = mandarinMissing || cantoMissing ? '由家長朗讀' : '聽本頁';
  }
  function enterWriting() {
    const word = writeWordForPage(current, pageIndex);
    if (!current || !word) return;
    const page = current.pages[pageIndex];
    const exampleWord = Array.from(word).length === 1
      ? ([...(page?.learn || []), ...(page?.focusWords || [])].find(item => typeof item === 'string' && item.length > 1 && item.includes(word)) || word)
      : word;
    stopSpeech();
    writingActive = true;
    const state = pageStates[pageIndex];
    if (!state.trace) state.trace = Array.from(word).map(() => 0);
    $('completion')?.classList.add('hidden');
    const host = $('story-write');
    if (!host) return;
    host.classList.remove('hidden');
    $('story-topbar')?.classList.add('is-writing');
    $('story-topbar')?.setAttribute('inert', '');
    $('lesson-spread')?.setAttribute('inert', '');
    document.querySelector('.storybook-shell')?.classList.add('is-writing');
    window.scrollTo({ top: 0 });
    const mounted = window.KakaFamilyStoryWrite?.mount({
      host,
      word,
      exampleWord,
      progress: state.trace,
      alreadyDone: Boolean(state.wrote),
      speakLine(text, onEnd) {
        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          if (typeof onEnd === 'function') onEnd();
        };
        const ok = speakStory(text, {
          forceMandarin: true,
          continueSolved: true,
          onEnd: finish,
          onError: finish,
          onCancel: finish
        });
        if (!ok) finish();
      },
      onComplete() { state.wrote = true; updateNextButtonLabel(); },
      onContinue() {
        state.wrote = true;
        hideWriteOverlay();
        if (pageIndex < current.pages.length - 1) { pageIndex += 1; renderPage(); }
        else completeStory();
      }
    });
    if (!mounted) hideWriteOverlay();
  }
  function renderPage() {
    const page = current.pages[pageIndex], state = pageStates[pageIndex];
    hideWriteOverlay();
    stopSpeech();
    $('page-count').textContent = `第 ${pageIndex+1} / ${current.pages.length} 頁`;
    $('page-progress').style.width = `${((pageIndex+1)/current.pages.length)*100}%`;
    $('scene-image').src = page.imageOverride || `assets/family-stories/scenes/${current.id}-p${String(pageIndex+1).padStart(2,'0')}.webp`;
    $('scene-image').alt = `${current.title}，第 ${pageIndex+1} 頁`;
    $('scene-image').onerror = () => { $('scene-image').src = 'assets/family-stories/characters/family-height-lineup.webp'; };
    $('scene-caption').textContent = `${current.title}・第 ${pageIndex+1} 頁${current.artNote?`｜${current.artNote}`:''}`;
    renderReadingText(page);
    $('audio-feedback').textContent = '';
    $('prev-page').disabled = pageIndex === 0;
    $('next-page').disabled = !state.solved;
    updateNextButtonLabel();
    renderLangRow();
    updateSpeakButton();
    $('activity').classList.remove('hidden'); $('completion').classList.add('hidden');
    $('answer-celebration').classList.add('hidden');
    $('answer-celebration').classList.remove('play');
    $('task-feedback').textContent = state.solved ? (needsWrite() && !writeDone() ? '本頁填詞完成，請寫這個詞。' : '本頁完成！可以繼續下一頁。') : '';
    $('task-feedback').classList.toggle('success', state.solved);
    $('guardian-unlock').classList.toggle('hidden', state.unlocked || canAttemptSpeech());
    activeSlot = 0;
    renderWordTask(page, state);
    speakStory(pageReadingText(page), { unlockPage: true });
  }
  $('prev-page').addEventListener('click', () => { if (writingActive) return; if (pageIndex > 0) { pageIndex--; renderPage(); } });
  $('next-page').addEventListener('click', () => {
    if (writingActive) return;
    if (!pageStates[pageIndex]?.solved) return;
    if (needsWrite() && !writeDone()) {
      enterWriting();
      return;
    }
    if (pageIndex < current.pages.length-1) { pageIndex++; renderPage(); }
    else completeStory();
  });
  $('lang-mandarin')?.addEventListener('click', () => {
    if (!usesMandarinReadAloud() || !current) return;
    storyLang = 'mandarin';
    persistStoryLang(current.id, 'mandarin');
    renderLangRow();
    updateSpeakButton();
    speakStory(pageReadingText(current.pages[pageIndex]), { unlockPage: true });
  });
  $('lang-cantonese')?.addEventListener('click', () => {
    if (!usesMandarinReadAloud() || !current || !isCantoUnlocked(current.id)) return;
    storyLang = 'cantonese';
    persistStoryLang(current.id, 'cantonese');
    renderLangRow();
    updateSpeakButton();
    speakStory(pageReadingText(current.pages[pageIndex]), { unlockPage: true });
  });

  function afterPageHeard(unlockedPageIndex) {
    if (!current || !pageStates[unlockedPageIndex]) return;
    const unlockedPage = current.pages[unlockedPageIndex];
    const unlockedState = pageStates[unlockedPageIndex];
    unlockedState.unlocked = true;
    unlockedState.audioLocked = false;
    pendingMandarinSpeak = false;
    $('guardian-unlock').classList.add('hidden');
    $('task-feedback').textContent = '聽完了，請把兩個重點詞放回句子。';
    $('speak-sentence').disabled = false;
    renderWordTask(unlockedPage, unlockedState);
  }

  function speakStory(text, { unlockPage = false, trackSentence = false, onEnd = null, onError = null, onCancel = null, continueSolved = false, forceMandarin = false } = {}) {
    const interruptingSolved = Boolean(pageStates[pageIndex]?.speechSequenceActive) && !continueSolved;
    speech.unlockSpeech?.();
    speech.warmAudio?.();
    stopSpeech();
    if (interruptingSolved) releaseSolvedSpeech();
    if (!canAttemptSpeech()) {
      $('audio-feedback').textContent = '此瀏覽器不支援語音合成；可由家長朗讀。';
      $('guardian-unlock').classList.remove('hidden');
      return false;
    }
    const wantMandarin = Boolean(forceMandarin) || (usesMandarinReadAloud() && storyLang === 'mandarin');
    if (wantMandarin && !pickMandarinVoice()) {
      const voicesPending = canAttemptSpeech() && window.speechSynthesis.getVoices().length === 0;
      if (voicesPending) {
        pendingMandarinSpeak = true;
        $('audio-feedback').textContent = '正在準備普通話聲線……可由家長朗讀。';
      } else {
        pendingMandarinSpeak = false;
        $('audio-feedback').textContent = '這部裝置找不到普通話聲線，可由家長朗讀。不會改用廣東話聲線。';
      }
      if (current && !pageStates[pageIndex]?.unlocked) $('guardian-unlock').classList.remove('hidden');
      updateSpeakButton();
      return false;
    }
    pendingMandarinSpeak = false;
    const lang = wantMandarin ? 'zh-CN' : 'zh-HK';
    const startUtterance = (utteranceText) => {
      const utterance = new SpeechSynthesisUtterance(utteranceText);
      const voice = wantMandarin ? pickMandarinVoice() : pickStoryVoice();
      if (wantMandarin && !voice) {
        return null;
      }
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang || lang;
      } else {
        utterance.lang = lang;
      }
      utterance.rate = 0.95;
      holdUtter(utterance);
      return utterance;
    };
    let currentUtter = startUtterance(text);
    if (!currentUtter) {
      $('audio-feedback').textContent = '這部裝置找不到普通話聲線，可由家長朗讀。不會改用廣東話聲線。';
      if (current && !pageStates[pageIndex]?.unlocked) $('guardian-unlock').classList.remove('hidden');
      return false;
    }
    activeUtterance = currentUtter;
    let started = false;
    let finished = false;
    const estimatedMs = speech.estimateSpeakMs
      ? speech.estimateSpeakMs(text, { rate: 0.95, delayMs: 80 })
      : Math.max(10000, Math.min(60000, text.length * 600 + 5000));
    const isActive = () => activeUtterance === currentUtter;
    const finish = (ok, event) => {
      if (finished) return;
      if (ok !== 'canceled' && !isActive()) return;
      finished = true;
      if (activeSpeechCancel === notifyCancel) activeSpeechCancel = null;
      if (activeUtterance === currentUtter) activeUtterance = null;
      clearReadingHighlight();
      if (activeSpeechFallback) window.clearTimeout(activeSpeechFallback);
      if (activeSpeechRetry) window.clearTimeout(activeSpeechRetry);
      activeSpeechFallback = null;
      activeSpeechRetry = null;
      if (ok === true) {
        $('audio-feedback').textContent = '播放完畢。';
        if (unlockPage && current) afterPageHeard(pageIndex);
        if (typeof onEnd === 'function') onEnd();
      } else if (ok === 'canceled') {
        if (typeof onCancel === 'function') onCancel();
      } else {
        $('audio-feedback').textContent = `語音播放失敗${event && event.error ? `（${event.error}）` : ''}。可以再撳喇叭，或由家長朗讀。`;
        if (current && !pageStates[pageIndex]?.unlocked) $('guardian-unlock').classList.remove('hidden');
        if (typeof onError === 'function') onError(event || { error: 'failed' });
      }
    };
    const notifyCancel = () => {
      if (finished) return;
      finish('canceled', { error: 'canceled' });
    };
    if (typeof onCancel === 'function') activeSpeechCancel = notifyCancel;
    const bindUtter = utter => {
      utter.onstart = () => { if (activeUtterance === utter) started = true; };
      utter.onboundary = event => {
        if ((unlockPage || trackSentence) && activeUtterance === utter && event.name === 'word') highlightReadingAt(event.charIndex);
      };
      utter.onend = () => { if (activeUtterance === utter) finish(true); };
      utter.onerror = event => {
        if (activeUtterance !== utter) return;
        if (event && (event.error === 'interrupted' || event.error === 'canceled')) {
          if (typeof onCancel === 'function') finish('canceled', event);
          return;
        }
        finish(false, event);
      };
    };
    bindUtter(currentUtter);
    activeSpeechFallback = window.setTimeout(() => {
      if (!isActive() || finished) return;
      if (started) {
        window.speechSynthesis.cancel();
        $('audio-feedback').textContent = '語音播放時間較長，已停止；可以再按喇叭重播。';
        finish(false, { error: 'timeout' });
        return;
      }
      finish(false, { error: 'silent' });
    }, estimatedMs);
    $('audio-feedback').textContent = usesMandarinReadAloud() ? '' : '正在用粵語讀本頁……';
    try {
      if (window.speechSynthesis.paused) window.speechSynthesis.resume();
    } catch { /* ignore */ }
    try {
      window.speechSynthesis.speak(currentUtter);
    } catch {
      finish(false, { error: 'speak' });
      return false;
    }
    activeSpeechRetry = window.setTimeout(() => {
      if (finished || started || !isActive()) return;
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) return;
        const retry = startUtterance(text);
        bindUtter(retry);
        currentUtter = retry;
        activeUtterance = retry;
        window.speechSynthesis.speak(retry);
      } catch { /* ignore */ }
      window.setTimeout(() => {
        if (finished || started) return;
        if (current && !pageStates[pageIndex]?.unlocked) $('guardian-unlock').classList.remove('hidden');
        $('audio-feedback').textContent = wantMandarin ? '未聽到普通話。可以再撳喇叭，或由家長朗讀。' : '未聽到粵語。可以再撳喇叭，或由家長朗讀。';
      }, 1100);
    }, 700);
    return true;
  }
  $('speak-sentence').addEventListener('click', () => {
    if (!current) return;
    speakStory(pageReadingText(current.pages[pageIndex]), {unlockPage:true});
  });
  $('guardian-unlock').addEventListener('click', () => {
    if (!current) return;
    pendingMandarinSpeak = false;
    pageStates[pageIndex].unlocked = true;
    $('guardian-unlock').classList.add('hidden');
    $('audio-feedback').textContent = '家長已代為朗讀本頁句子。';
    $('task-feedback').textContent = '現在可以開始填詞。';
    renderWordTask(current.pages[pageIndex], pageStates[pageIndex]);
  });
  $('speak-task-sentence').addEventListener('click', () => {
    if (!current || !pageStates[pageIndex]?.unlocked) return;
    speakStory(current.pages[pageIndex].sentence, { trackSentence: true });
  });

  function setSolvedSpeechControls(disabled) {
    $('speak-sentence').disabled = disabled;
    $('speak-task-sentence').disabled = disabled || !pageStates[pageIndex]?.unlocked;
  }

  function renderWordTask(page, state) {
    const targets = page.focusWords.map(word => ({ word, start: page.sentence.indexOf(word) })).sort((a,b) => a.start-b.start);
    activeSlots = targets.map(target => target.word);
    if (activeSlot < 0 || activeSlot >= activeSlots.length || state.answers[activeSlot]) {
      activeSlot = state.answers.findIndex(value => !value);
      if (activeSlot < 0) activeSlot = 0;
    }
    const pieces = [];
    function appendWords(start, end) {
      for (const source of $('page-reading').children) {
        const from = Math.max(start, Number(source.dataset.start));
        const to = Math.min(end, Number(source.dataset.end));
        if (from >= to) continue;
        const span = document.createElement('span');
        span.textContent = page.sentence.slice(from, to);
        span.dataset.start = from;
        span.dataset.end = to;
        pieces.push(span);
      }
    }
    let cursor = 0;
    targets.forEach((target, index) => {
      appendWords(cursor, target.start);
      const slot = document.createElement('button');
      slot.type = 'button'; slot.className = 'word-slot'; slot.dataset.slot = String(index);
      slot.dataset.start = target.start; slot.dataset.end = target.start + target.word.length;
      slot.dataset.wrong = String(Boolean(state.answers[index]) && state.answers[index] !== target.word);
      slot.textContent = state.answers[index] || '＿＿＿＿';
      slot.setAttribute('aria-label', state.answers[index] ? `空格 ${index+1}：${state.answers[index]}，按一下移除` : `第 ${index+1} 個詞語空格`);
      slot.disabled = !state.unlocked || state.solved || state.audioLocked;
      slot.addEventListener('click', () => {
        if (state.solved || !state.unlocked) return;
        if (state.answers[index]) state.answers[index] = '';
        activeSlot = index; renderWordTask(page, state);
      });
      pieces.push(slot);
      cursor = target.start + target.word.length;
    });
    appendWords(cursor, page.sentence.length);
    $('task-sentence').replaceChildren(...pieces);
    $('speak-task-sentence').disabled = !state.unlocked || state.audioLocked || state.speechSequenceActive;
    const distractors = (page.distractors || []).slice(0,2);
    if (!state.wordPool) {
      state.wordPool = shuffle([...new Set([...activeSlots, ...distractors])]);
    }
    const pool = state.wordPool;
    const bank = $('word-bank'); bank.replaceChildren();
    pool.forEach(word => {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'word-choice'; button.textContent = word;
      button.disabled = !state.unlocked || state.solved || state.audioLocked || state.answers.includes(word);
      button.setAttribute('aria-pressed', String(state.answers.includes(word)));
      button.addEventListener('click', () => {
        if (button.disabled) return;
        let index = activeSlot;
        if (state.answers[index]) index = state.answers.findIndex(value => !value);
        if (index < 0) return;
        speakPlacedChip(word, word === activeSlots[index]);
        state.answers[index] = word;
        activeSlot = state.answers.findIndex(value => !value);
        if (activeSlot < 0) activeSlot = index;
        renderWordTask(page, state);
      });
      bank.append(button);
    });
    $('submit-page').disabled = !state.unlocked || state.solved || state.audioLocked || state.answers.some(answer => !answer);
    $('reset-page').disabled = !state.unlocked || state.solved || state.audioLocked;
    $('task-instruction').textContent = state.unlocked ? '詞語池中有兩個干擾詞；按空格再選詞，或直接選詞填入下一格。' : '先聽左邊故事，聽完再開始；可以按「聽本頁」重聽，播唔到可請家長代讀。';
  }
  $('reset-page').addEventListener('click', () => {
    const state = pageStates[pageIndex];
    if (!state?.unlocked || state.solved) return;
    state.answers = Array(activeSlots.length).fill(''); activeSlot = 0;
    $('task-feedback').textContent = ''; $('task-feedback').classList.remove('success');
    renderWordTask(current.pages[pageIndex], state);
  });
  $('submit-page').addEventListener('click', () => {
    const page = current?.pages[pageIndex], state = pageStates[pageIndex];
    if (!page || !state.unlocked || state.solved || state.answers.some(answer => !answer)) return;
    const expected = [...page.focusWords].sort((a,b) => page.sentence.indexOf(a)-page.sentence.indexOf(b));
    if (state.answers.every((answer,index) => answer === expected[index])) {
      state.solved = true;
      state.speechSequenceActive = true;
      $('task-feedback').textContent = '答對了！正在重讀完整句子……';
      $('task-feedback').classList.add('success');
      $('next-page').disabled = true;
      setSolvedSpeechControls(true);
      renderWordTask(page, state);
      const celebration = $('answer-celebration');
      celebration.classList.remove('hidden');
      celebration.classList.remove('play');
      void celebration.offsetWidth;
      celebration.classList.add('play');
      const praiseWord = usesMandarinReadAloud() ? '你真棒！' : '你好叻！';
      const praiseLine = `${praiseWord}你已把本頁句子補完整。`;
      const finishSolvedSpeech = () => {
        $('task-feedback').textContent = praiseLine;
        releaseSolvedSpeech();
      };
      const sentenceRead = speakStory(page.sentence, {
        trackSentence: true,
        continueSolved: true,
        onEnd: () => {
          $('task-feedback').textContent = praiseLine;
          const praiseRead = speakStory(praiseWord, {
            onEnd: finishSolvedSpeech,
            onError: finishSolvedSpeech,
            continueSolved: true,
            forceMandarin: usesMandarinReadAloud()
          });
          if (!praiseRead) finishSolvedSpeech();
        },
        onError: finishSolvedSpeech
      });
      if (!sentenceRead) {
        $('task-feedback').textContent = `答對了！${praiseLine}`;
        finishSolvedSpeech();
      }
    } else {
      $('task-feedback').textContent = '再看一次句子中的位置，調整詞語後再提交。';
      $('task-feedback').classList.remove('success');
    }
  });
  function completeStory() {
    if (parentMode) return;
    hideWriteOverlay();
    if (usesMandarinReadAloud() && storyLang === 'mandarin') finishedMandarin[current.id] = true;
    markLegacyFinished(current.id);
    const coin = storage.earnStoryCoin
      ? storage.earnStoryCoin(current.id, current.title)
      : { gained: false, already: false };
    refreshStars();
    $('activity').classList.add('hidden');
    const completion = $('completion');
    completion.classList.remove('hidden');
    const line = $('completion-line');
    const summary = $('completion-summary');
    const xiamenPraise = usesMandarinReadAloud();
    if (coin.gained) {
      if (line) line.textContent = xiamenPraise ? '你真棒！完成了，獎勵你一個金幣！' : '你好叻啊，完成咗啦，獎勵你一個金幣！';
      if (summary) summary.textContent = xiamenPraise
        ? `你完成了《${current.title}》的 ${current.pages.length} 頁，今天已領 1 個金幣。`
        : `你完成了《${current.title}》的 ${current.pages.length} 頁，今日已攞 1 個幣。`;
      window.KakaCelebrate?.play?.({
        root: completion,
        actions: $('story-finish-actions'),
        muted: Boolean(storage.loadState?.()?.muted),
        ...(xiamenPraise ? {
          line: '你真棒！完成了，獎勵你一個金幣！',
          requireMandarinVoice: true
        } : {})
      });
    } else {
      if (line) line.textContent = xiamenPraise
        ? '這本今天的金幣已經領過了，明天再來，或者試試另一本吧！'
        : '呢本今日幣攞咗喇，聽日再嚟或者試第二本！';
      if (summary) summary.textContent = xiamenPraise
        ? `你又完成了《${current.title}》。溫習真棒，明天再領金幣。`
        : `你又完成了《${current.title}》。溫習好叻，聽日再攞幣。`;
      $('story-finish-actions')?.classList.remove('hidden');
      $('story-finish-actions')?.removeAttribute('aria-hidden');
    }
    renderCantoUnlockPanel();
  }
  function renderCantoUnlockPanel() {
    const panel = $('canto-unlock-panel');
    const copy = $('canto-unlock-copy');
    const unlockBtn = $('unlock-canto');
    const listenBtn = $('listen-canto-now');
    if (!panel) return;
    if (!usesMandarinReadAloud()) {
      panel.classList.add('hidden');
      return;
    }
    const unlocked = isCantoUnlocked(current.id);
    const canUnlock = Boolean(finishedMandarin[current.id]) || unlocked;
    panel.classList.remove('hidden');
    if (unlocked) {
      if (copy) {
        copy.textContent = '';
        copy.classList.add('hidden');
      }
      if (unlockBtn) unlockBtn.classList.add('hidden');
      if (listenBtn) listenBtn.classList.remove('hidden');
      return;
    }
    if (canUnlock) {
      if (copy) {
        copy.textContent = '';
        copy.classList.add('hidden');
      }
      if (unlockBtn) unlockBtn.classList.remove('hidden');
      if (listenBtn) listenBtn.classList.add('hidden');
      return;
    }
    panel.classList.add('hidden');
    if (unlockBtn) unlockBtn.classList.add('hidden');
    if (listenBtn) listenBtn.classList.add('hidden');
  }
  function storyIdFromLocation() {
    try {
      const queryId = new URLSearchParams(location.search).get('story');
      if (queryId) return queryId;
    } catch { /* ignore */ }
    const hash = String(location.hash || '').replace(/^#/, '');
    return hash && hash !== 'library' ? hash : '';
  }
  function parentViewRequested() {
    try {
      return new URLSearchParams(location.search).get('view') === 'parent';
    } catch {
      return false;
    }
  }
  function hideParentConfirm() {
    $('parent-confirm')?.classList.add('hidden');
  }
  function showParentConfirm() {
    $('parent-confirm')?.classList.remove('hidden');
    $('parent-confirm-start')?.focus();
  }
  function applyParentMode(on) {
    parentMode = Boolean(on);
    document.querySelector('.storybook-shell')?.classList.toggle('is-parent-mode', parentMode);
    $('parent-review-banner')?.classList.toggle('hidden', !parentMode);
    hideParentConfirm();
  }
  function enterParentMode() {
    applyParentMode(true);
    if ($('story-topbar')?.classList.contains('is-parent-preview')) return;
    renderLibrary();
  }
  function leaveParentPreview() {
    stopSpeech();
    current = null;
    $('parent-preview')?.classList.add('hidden');
    library.classList.remove('hidden');
    reader.classList.add('hidden');
    $('warmup')?.classList.add('hidden');
    setReadingChrome(false, 'library');
    renderLibrary();
    window.scrollTo({top:0,behavior:'smooth'});
  }
  function exitParentMode() {
    const previewing = $('story-topbar')?.classList.contains('is-parent-preview');
    applyParentMode(false);
    if (previewing) leaveParentPreview();
    else renderLibrary();
  }
  function showParentPreview() {
    if (!current || !isPlayable(current)) return;
    stopSpeech();
    window.KakaCelebrate?.hide?.();
    library.classList.add('hidden');
    $('warmup')?.classList.add('hidden');
    reader.classList.add('hidden');
    $('completion')?.classList.add('hidden');
    $('parent-preview')?.classList.remove('hidden');
    setReadingChrome(true, 'parent');
    renderParentPreview();
    window.scrollTo({top:0,behavior:'smooth'});
  }
  function renderParentPreview() {
    if (!current) return;
    const jump = $('parent-page-jump');
    const pages = $('parent-pages');
    if (!jump || !pages) return;
    jump.replaceChildren();
    pages.replaceChildren();
    current.pages.forEach((page, index) => {
      const pageNo = index + 1;
      const jumpLink = document.createElement('button');
      jumpLink.type = 'button';
      jumpLink.className = 'parent-jump-link';
      jumpLink.textContent = `第 ${pageNo} 頁`;
      jumpLink.addEventListener('click', () => {
        document.getElementById(`parent-page-${pageNo}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      jump.append(jumpLink);
      const article = document.createElement('article');
      article.className = 'parent-page';
      article.id = `parent-page-${pageNo}`;
      const head = document.createElement('header');
      head.className = 'parent-page-head';
      const num = document.createElement('p');
      num.className = 'parent-page-num';
      num.textContent = `第 ${pageNo} / ${current.pages.length} 頁`;
      const speakBtn = document.createElement('button');
      speakBtn.type = 'button';
      speakBtn.className = 'parent-speak';
      speakBtn.textContent = '🔊 朗讀';
      speakBtn.setAttribute('aria-label', `朗讀第 ${pageNo} 頁`);
      speakBtn.addEventListener('click', () => {
        if (!current) return;
        speakStory(pageReadingText(current.pages[index]));
      });
      head.append(num, speakBtn);
      const frame = document.createElement('figure');
      frame.className = 'parent-page-frame';
      const image = document.createElement('img');
      image.src = page.imageOverride || `assets/family-stories/scenes/${current.id}-p${String(pageNo).padStart(2, '0')}.webp`;
      image.alt = `${current.title}，第 ${pageNo} 頁`;
      image.width = 900;
      image.height = 600;
      image.addEventListener('error', () => {
        image.src = 'assets/family-stories/characters/family-height-lineup.webp';
      });
      frame.append(image);
      const reading = document.createElement('p');
      reading.className = 'parent-page-reading';
      reading.textContent = pageReadingText(page);
      const words = document.createElement('p');
      words.className = 'parent-page-words';
      words.textContent = `本頁學詞：${(page.focusWords || []).join('、')}`;
      article.append(head, frame, reading, words);
      pages.append(article);
    });
  }
  $('parent-review-entry')?.addEventListener('click', showParentConfirm);
  $('parent-confirm-start')?.addEventListener('click', enterParentMode);
  $('parent-confirm-cancel')?.addEventListener('click', hideParentConfirm);
  $('parent-confirm')?.addEventListener('click', event => {
    if (event.target === $('parent-confirm')) hideParentConfirm();
  });
  $('exit-parent-review')?.addEventListener('click', exitParentMode);
  $('unlock-canto')?.addEventListener('click', () => {
    if (!current || !usesMandarinReadAloud()) return;
    setCantoUnlocked(current.id);
    renderCantoUnlockPanel();
    renderLangRow();
  });
  $('listen-canto-now')?.addEventListener('click', () => {
    if (!current || !isCantoUnlocked(current.id)) return;
    storyLang = 'cantonese';
    persistStoryLang(current.id, 'cantonese');
    replayCurrentStory();
  });
  if (window.speechSynthesis?.addEventListener) {
    window.speechSynthesis.addEventListener('voiceschanged', () => {
      if (!current || writingActive || parentMode) return;
      updateSpeakButton();
      if (!pendingMandarinSpeak || storyLang !== 'mandarin') return;
      if ($('reader')?.classList.contains('hidden')) return;
      if (!$('completion')?.classList.contains('hidden')) return;
      if (!$('warmup')?.classList.contains('hidden')) return;
      if ($('story-topbar')?.classList.contains('is-parent-preview')) return;
      if (pageStates[pageIndex]?.unlocked) {
        pendingMandarinSpeak = false;
        return;
      }
      if (!pickMandarinVoice()) return;
      speakStory(pageReadingText(current.pages[pageIndex]), { unlockPage: !pageStates[pageIndex].unlocked });
    });
  }
  speech.warmVoices?.();
  setReadingChrome(false);
  renderLibrary();
  if (parentViewRequested()) enterParentMode();
  const bootStory = storyIdFromLocation();
  if (bootStory) openStory(bootStory);
})();
