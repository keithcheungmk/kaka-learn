/** 五項生活數學任務引擎：各題型有自己的操作與視覺提示。 */
(function () {
  let deps = null, activity = null, mission = [], index = 0, locked = false, wrongAttempts = 0, generation = 0;
  let compareSelection = null, paired = { left: new Set(), right: new Set() }, shopSelected = new Set();
  const SHOP_STORY = '卡卡嚟到水果店想買水果，幫佢用硬幣付啱價錢啦！';
  const $ = (id) => document.getElementById(id);
  const data = () => window.KakaMathLifeSkillsData;

  function speakThen(text, done) {
    const token = generation;
    const finish = () => { if (token === generation) done?.(); };
    if (deps?.speech?.speakThen) { deps.speech.speakThen(text, { muted: deps.isMuted?.(), rate: .88, pitch: 1.04, delayMs: 60 }, finish); return; }
    deps?.speak?.(text, { rate: .88 });
    setTimeout(finish, Math.min(6500, 900 + String(text || '').length * 90));
  }
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function shapeDrawing(shape, color = '#ff9b39') {
    const drawing = el('span', `math-life-shape-drawing shape--${shape.id}`);
    drawing.setAttribute('aria-hidden', 'true'); drawing.style.setProperty('--shape-color', color); return drawing;
  }
  function announce(text) { const node = $('math-life-skill-feedback'); if (node) node.textContent = text; }
  function mistakeHint(question) {
    if (wrongAttempts > 1) {
      if (question.kind === 'compare' && question.left !== question.right) {
        const side = question.left > question.right ? '左邊' : '右邊';
        return `左邊有${question.left}${question.object.counter}，右邊有${question.right}${question.object.counter}；${side}多${Math.abs(question.left - question.right)}${question.object.counter}。`;
      }
      return question.explain;
    }
    if (question.kind === 'compare') return `試吓先配好${Math.min(question.left, question.right)}對，再數吓剩低幾多${question.object.counter}。`;
    if (question.kind === 'bonds') return question.total === 10
      ? `已有${question.part}粒；由${question.part}開始，喺格仔逐格數到10。`
      : `已有${question.part}粒，睇吓仲有幾多個空格，就砌成${question.total}粒。`;
    if (question.kind === 'shape') return `用手指沿住條邊行一圈，再數吓有幾多個角。`;
    if (question.kind === 'pattern') return `將頭兩個形狀當成一組，跟住睇呢組重複咗幾多次。`;
    if (question.kind === 'measure') {
      return '先確認物件一端對齊0厘米；再找最近而未超過物件尾端嘅10厘米大刻度，跟住數小格。';
    }
    return '再睇清楚水果價錢同付款盤入面嘅硬幣，加埋試吓。';
  }
  function exactShopHint(question) {
    const picked = [];
    function find(start, remaining) {
      if (remaining === 0) return true;
      for (let i = start; i < question.coins.length; i += 1) {
        if (question.coins[i].value > remaining) continue;
        picked.push(question.coins[i].value);
        if (find(i + 1, remaining - question.coins[i].value)) return true;
        picked.pop();
      }
      return false;
    }
    if (!find(0, question.price)) return '';
    return `可以揀${picked.map((value) => `$${value}`).join('加')}，${picked.reduce((sum, value) => sum + value, 0)}蚊啱啱好。`;
  }
  function renderPile(parent, count, object, side) {
    const group = el('section', `math-life-pile math-life-pile--${side}`);
    group.setAttribute('aria-label', `${side === 'left' ? '左邊' : '右邊'}有${count}${object.counter}${object.name}`);
    const items = el('div', 'math-life-pile-items');
    for (let i = 0; i < count; i += 1) {
      const isPaired = paired[side].has(i);
      const item = el('button', `math-life-object${isPaired ? ' is-paired' : ''}${compareSelection?.side === side && compareSelection.index === i ? ' is-selected' : ''}`, object.emoji);
      item.type = 'button'; item.disabled = locked || isPaired;
      item.setAttribute('aria-label', `${i + 1}${object.counter}${object.name}${isPaired ? '，已配對' : '，點一下選擇'}`);
      item.addEventListener('click', () => selectCompareItem(side, i)); items.append(item);
    }
    group.append(el('strong', 'math-life-side-label', side === 'left' ? '左邊' : '右邊'), items,
      el('span', 'math-life-pair-count', `配好 ${paired[side].size} 對`)); parent.append(group);
  }
  function renderCompare(board, question) {
    const pair = el('div', 'math-life-pair');
    renderPile(pair, question.left, question.object, 'left'); pair.append(el('span', 'math-life-vs', '⇄'));
    renderPile(pair, question.right, question.object, 'right');
    board.append(el('p', 'math-life-board-instruction', '點一件左邊物品，再點一件右邊物品，配成一對。'), pair);
  }
  function selectCompareItem(side, itemIndex) {
    if (locked) return;
    if (!compareSelection || compareSelection.side === side) compareSelection = { side, index: itemIndex };
    else {
      const leftIndex = side === 'left' ? itemIndex : compareSelection.index;
      const rightIndex = side === 'right' ? itemIndex : compareSelection.index;
    paired.left.add(leftIndex); paired.right.add(rightIndex); compareSelection = null;
    announce(`配好${paired.left.size}對。看看兩邊還有沒有剩下。`);
    }
    renderQuestionVisual(mission[index]);
    if (paired.left.size === Math.min(mission[index].left, mission[index].right)) {
      document.querySelectorAll('#math-life-skill-choices button').forEach((button) => { button.disabled = false; });
      announce(`全部配好${paired.left.size}對了！看看邊邊有物品剩下，再揀答案。`);
    }
  }
  function renderBonds(board, question) {
    const equation = el('div', 'math-life-bond-equation');
    equation.append(el('strong', 'math-life-part-number', String(question.part)), el('span', '', '＋'),
      el('strong', 'math-life-missing-number', '?'), el('span', '', '＝'), el('strong', 'math-life-target-number', String(question.total)));
    const frame = el('div', 'math-life-ten-frame');
    for (let i = 0; i < question.total; i += 1) {
      const filled = i < question.part;
      const cell = el('span', `math-life-ten-cell${filled ? ' is-filled' : ' is-empty'}`, filled ? '⭐' : '');
      cell.setAttribute('aria-hidden', 'true'); frame.append(cell);
    }
    frame.setAttribute('aria-label', `目標${question.total}粒星的格子，已經有${question.part}粒，還有${question.total - question.part}個空格`);
    board.append(el('p', 'math-life-board-instruction', `已有${question.part}粒，看看還有幾個空格。`), equation, frame);
  }
  function coinFace(value, extraClass = '') {
    const coin = el('span', `math-life-hk-coin math-life-hk-coin--${value}${extraClass ? ` ${extraClass}` : ''}`, `$${value}`);
    coin.setAttribute('aria-hidden', 'true');
    return coin;
  }
  function renderShop(board, question) {
    const shop = el('div', 'math-life-shop-scene');
    const product = el('div', 'math-life-product-card');
    product.append(el('span', 'math-life-shop-item', question.item.emoji), el('strong', '', question.item.name), el('span', 'math-life-price-tag', `$${question.price}`));
    const wallet = el('div', 'math-life-wallet');
    wallet.append(el('strong', '', '👛 卡卡的小錢包'));
    const coins = el('div', 'math-life-coins');
    question.coins.forEach((coin, index) => {
      const selected = shopSelected.has(index);
      const button = el('button', `math-life-coin-button math-life-shop-coin${selected ? ' is-selected' : ''}`);
      button.type = 'button'; button.disabled = locked; button.dataset.coinIndex = String(index);
      button.setAttribute('aria-label', `${coin.value}蚊硬幣${selected ? '，已放入付款盤，點一下取回' : '，點一下放入付款盤'}`);
      button.setAttribute('aria-pressed', String(selected)); button.append(coinFace(coin.value));
      button.addEventListener('click', () => {
        if (locked) return;
        const returning = shopSelected.has(index);
        if (returning) shopSelected.delete(index); else shopSelected.add(index);
        button.classList.toggle('is-selected', shopSelected.has(index));
        button.setAttribute('aria-pressed', String(shopSelected.has(index)));
        button.setAttribute('aria-label', `${coin.value}蚊硬幣${shopSelected.has(index) ? '，已放入付款盤，點一下取回' : '，點一下放入付款盤'}`);
        updateShopPayment(question, returning ? null : index);
      });
      coins.append(button);
    });
    wallet.append(coins);
    const tray = el('div', 'math-life-payment-tray');
    tray.append(el('strong', '', '付款盤'));
    const selectedCoins = el('div', 'math-life-payment-coins'); selectedCoins.id = 'math-life-payment-coins';
    const total = el('output', 'math-life-payment-total', '$0'); total.id = 'math-life-payment-total'; total.setAttribute('aria-label', '付款盤總額');
    tray.append(selectedCoins, total);
    shop.append(product, wallet, tray); board.append(shop); updateShopPayment(question);
  }
  function updateShopPayment(question, arrivingCoinIndex = null) {
    const selectedCoins = $('math-life-payment-coins'); const totalNode = $('math-life-payment-total');
    if (!selectedCoins || !totalNode) return;
    const values = [...shopSelected].map((coinIndex) => ({ index: coinIndex, value: question.coins[coinIndex]?.value })).filter(({ value }) => Number.isFinite(value));
    selectedCoins.replaceChildren();
    values.forEach(({ index, value }) => selectedCoins.append(coinFace(value, index === arrivingCoinIndex ? 'is-arriving' : '')));
    const total = values.reduce((sum, { value }) => sum + value, 0);
    totalNode.textContent = `$${total}`;
    totalNode.setAttribute('aria-label', `付款盤總額${total}蚊`);
  }
  function renderShopPaymentAction(question, choices) {
    const pay = el('button', 'btn math-life-shop-pay-button', '付錢啦'); pay.type = 'button';
    pay.addEventListener('click', () => answer(question, { id: 'pay' }, pay)); choices.append(pay);
  }
  function renderMeasure(board, question) {
    const card = el('div', 'math-life-measure-object math-life-measure-reading');
    const ruler = el('div', 'math-life-ruler');
    const bar = el('span', 'math-life-measure-bar');
    bar.style.width = `${Math.round(question.cm / 20 * 100)}%`;
    bar.append(el('span', 'math-life-measure-object-icon', question.item.emoji));
    ruler.append(bar);
    for (let cm = 0; cm <= 20; cm += 1) {
      const tick = el('span', `math-life-ruler-tick${cm % 5 === 0 ? ' is-major' : ''}`);
      tick.dataset.cm = String(cm); tick.style.left = `${cm / 20 * 100}%`;
      if (cm % 5 === 0) tick.append(el('span', 'math-life-ruler-number', String(cm)));
      ruler.append(tick);
    }
    const endpoint = el('span', 'math-life-ruler-endpoint', '?');
    endpoint.style.left = `${question.cm / 20 * 100}%`; ruler.append(endpoint);
    card.append(el('strong', 'math-life-measure-item-label', `${question.item.emoji} ${question.item.name}`),
      el('span', 'math-life-ruler-alignment', '物件一端對齊尺上嘅0 cm'), ruler,
      el('span', 'math-life-measure-mark', '先找0／10厘米大刻度，再數小格'));
    board.append(card);
  }
  function renderQuestionVisual(question) {
    const board = $('math-life-skill-board'); if (!board) return;
    board.replaceChildren(); board.dataset.kind = question.kind;
    if (question.kind === 'compare') renderCompare(board, question);
    else if (question.kind === 'bonds') renderBonds(board, question);
    else if (question.kind === 'shape') {
      const card = el('div', 'math-life-shape-card');
      card.append(shapeDrawing(question.shape), el('span', 'math-life-shape-silhouette-caption', '看看它的邊和角'));
      board.append(card);
    } else if (question.kind === 'pattern') {
      const row = el('div', 'math-life-pattern-row');
      question.sequence.forEach((shape, i) => { const tile = el('div', 'math-life-pattern-tile'); tile.append(shapeDrawing(shape, data().COLORS[i % 2])); row.append(tile); });
      row.append(el('div', 'math-life-pattern-missing', '?')); board.append(el('p', 'math-life-board-instruction', '找找重複的形狀小隊。'), row);
    } else if (question.kind === 'shop-payment') renderShop(board, question);
    else if (question.kind === 'measure') renderMeasure(board, question);
  }
  function recordAttempt(question, correct, picked) {
    if (!deps?.mastery?.recordAttempt) return;
    const updated = deps.mastery.recordAttempt(deps.loadState?.() || {}, {
      skillId: question.skillId, firstTryCorrect: correct && wrongAttempts === 0, assisted: correct && wrongAttempts > 0,
      hints: wrongAttempts > 0 ? 1 : 0, errorType: correct ? undefined : `${question.kind}-choice`,
      answer: picked, expected: question.answer, representation: question.kind,
    }); deps.storage?.saveState?.(updated);
  }
  function answer(question, choice, button) {
    if (locked) return;
    if (question.kind === 'shop-payment') {
      const total = [...shopSelected].reduce((sum, coinIndex) => sum + (question.coins[coinIndex]?.value || 0), 0);
      if (total !== question.price) {
        wrongAttempts += 1; recordAttempt(question, false, String(total)); button.classList.add('is-bad');
        let hint = total === 0
          ? '未揀硬幣喎，喺錢包撳幾個放入付款盤先。'
          : total < question.price
            ? `而家有$${total}，仲差$${question.price - total}。睇吓錢包有冇啱嘅硬幣。`
            : `而家有$${total}，多咗$${total - question.price}。撳付款盤入面嘅硬幣收返，再試吓。`;
        if (wrongAttempts > 1) hint += ` ${exactShopHint(question)}`;
        announce(hint); deps?.speech?.playTryAgainCue?.({ muted: deps.isMuted?.() }); speakThen(hint, () => {});
        setTimeout(() => button.classList.remove('is-bad'), 420); return;
      }
    }
    if (question.kind === 'compare' && paired.left.size < Math.min(question.left, question.right)) {
      announce('先把兩邊的物品一對一配好，才揀答案喔。'); return;
    }
    if (choice.id !== question.answer) {
      wrongAttempts += 1; recordAttempt(question, false, choice.id); button.classList.add('is-bad');
      const hint = mistakeHint(question);
      announce(hint); deps?.speech?.playTryAgainCue?.({ muted: deps.isMuted?.() }); speakThen(hint, () => {});
      setTimeout(() => button.classList.remove('is-bad'), 420); return;
    }
    locked = true; document.querySelectorAll('#math-life-skill-choices button').forEach((item) => { item.disabled = true; });
    button.classList.add('is-ok');
    const pickedAnswer = question.kind === 'shop-payment'
      ? [...shopSelected].map((coinIndex) => question.coins[coinIndex].value).join('+')
      : choice.id;
    recordAttempt(question, true, pickedAnswer); deps?.speech?.playCorrectCue?.({ muted: deps.isMuted?.() });
    deps?.celebrateMathCorrect?.(button);
    const explanation = question.kind === 'shop-payment'
      ? `${[...shopSelected].map((coinIndex) => `$${question.coins[coinIndex].value}`).join('＋')}＝$${question.price}，啱啱好！`
      : question.explain;
    announce(`答啱喇！${explanation}`);
    document.querySelectorAll('.math-life-shop-coin').forEach((coin) => { coin.disabled = true; });
    const nextButton = $('btn-math-life-skill-next'); if (nextButton) nextButton.hidden = true;
    speakThen(`答啱喇！${explanation}你好叻！`, () => { if (nextButton) nextButton.hidden = false; });
  }
  function renderChoice(question, choice, choices) {
    const button = el('button', 'btn math-life-choice'); button.type = 'button'; button.dataset.choiceId = String(choice.id);
    if (question.kind === 'shape' || question.kind === 'pattern') {
      const shape = data().SHAPES.find((item) => item.id === choice.id);
      if (shape) button.append(shapeDrawing(shape, '#ffd064')); button.append(el('strong', '', choice.label));
    } else if (question.kind === 'bonds') {
      button.append(el('span', 'math-life-answer-number', String(choice.id)), el('span', 'math-life-answer-unit', '粒'));
    } else button.textContent = choice.label;
    if (question.kind === 'compare' && paired.left.size < Math.min(question.left, question.right)) button.disabled = true;
    button.addEventListener('click', () => answer(question, choice, button)); choices.append(button);
  }
  function renderQuestion() {
    const question = mission[index]; if (!question) return;
    locked = false; wrongAttempts = 0; compareSelection = null; paired = { left: new Set(), right: new Set() }; shopSelected = new Set();
    $('math-life-skill-progress').textContent = `${index + 1}/${mission.length}`;
    $('math-life-skill-prompt').textContent = question.prompt || activity.title;
    $('math-life-skill-feedback').textContent = ''; $('btn-math-life-skill-next').hidden = true;
    $('math-life-skill-answers-heading').textContent = question.kind === 'shop-payment' ? '🧺 完成付款' : '💡 揀答案';
    renderQuestionVisual(question); const choices = $('math-life-skill-choices'); choices.replaceChildren();
    if (question.kind === 'shop-payment') renderShopPaymentAction(question, choices);
    else question.choices.forEach((choice) => renderChoice(question, choice, choices));
  }
  function start(activityId) {
    const found = data().ACTIVITIES.find((item) => item.id === activityId); if (!found) return;
    generation += 1; activity = found; mission = data().makeMission(activityId, { length: 5 }); index = 0;
    $('math-life-skill-title').textContent = found.title; $('math-life-skill-planet').textContent = `生活挑戰・${found.subtitle}`;
    const screen = $('screen-math-life-skill'); if (screen) screen.dataset.activity = activityId;
    $('btn-back-math-life-skill').onclick = () => deps?.openGalaxy?.();
    renderQuestion();
    deps.showMathScreen('lifeSkill');
    if (activityId === 'little-shop') speakThen(`${SHOP_STORY} ${mission[0].prompt}`, () => {});
    else speakThen(mission[0].prompt || found.title, () => {});
  }
  function next() {
    if (!locked) return;
    if (index + 1 < mission.length) { index += 1; renderQuestion(); speakThen(mission[index].prompt || activity.title, () => {}); return; }
    const current = activity; deps.tryEarnStar?.(); deps.showMathRoundReward(`${current.title} 5 題完成！攞到一粒星星，你好叻呀！`, () => start(current.id));
  }
  function preloadCoins() {
    [1, 2, 5, 10].forEach((val) => {
      const img = new Image();
      img.src = `./assets/math-life/coin-${val}.svg`;
    });
  }
  function init(dependencies) {
    deps = dependencies; $('btn-math-life-skill-next')?.addEventListener('click', next);
    $('btn-math-life-skill-speak')?.addEventListener('click', () => {
      const q = mission[index];
      if (q) speakThen(q.prompt || activity?.title || '', () => {});
    });
    preloadCoins();
    const grid = $('math-extra-mission-grid'); if (!grid) return; grid.replaceChildren();
    data().ACTIVITIES.forEach((item, index) => {
      const button = el('button', `math-extra-mission-card mission-${index + 1}`); button.type = 'button';
      const icon = ['🔎', '🧩', '🔺', '🛒', '📏'][index];
      button.append(el('span', 'math-extra-mission-icon', icon), el('span', 'math-extra-mission-location', '生活挑戰'),
        el('strong', '', item.title), el('span', 'math-extra-mission-description', item.subtitle), el('span', 'math-extra-mission-arrow', '開始 →'));
      button.setAttribute('aria-label', `生活挑戰：${item.title}。${item.subtitle}`);
      button.addEventListener('click', () => start(item.id)); grid.append(button);
    });
  }
  window.KakaMathLifeSkillsGame = { init, start };
})();
