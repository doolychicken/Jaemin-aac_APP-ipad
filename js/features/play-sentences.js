(function () {
  'use strict';

  const symbol = name => ({ image: './images/play_sentences/' + name + '.webp' });
  const verbs = [
    { id: 'wear', label: '입어요', image: './images/photo_aac/routine_ai_11.jpg' },
    { id: 'eat', label: '먹어요', image: './images/play_rice/eating-rice.webp' },
    { id: 'drink', label: '마셔요', image: './images/play_household/drink-banana.png' }
  ];
  const rounds = [
    { id: 'clothes', label: '옷', object: '옷을', book: 'kidswardrobe', piece: 'shirt', answers: ['wear'] },
    { id: 'rice', label: '밥', object: '밥을', book: 'kitchen', piece: 'bowl', answers: ['eat'] },
    { id: 'juice', label: '주스', object: '주스를', image: './images/storage_dress/storage-items.png',
      sheet: [1254, 1254], crop: [1034, 345, 115, 291], answers: ['drink', 'eat'] }
  ];
  const instruction = '왼쪽 그림을 보고 오른쪽에 동사 카드를 놓아요';
  const foodInstruction = '먹고 싶은 음식을 왼쪽 빈칸에 놓아요';
  const foods = [
    rounds[1],
    { id: 'banana', label: '바나나', object: '바나나를', image: './images/mart_items/banana.png' },
    { id: 'tart', label: '에그타르트', object: '에그타르트를', image: './images/meal_eggtart.png' }
  ];

  window.renderPlaySentenceCards = function (ctx) {
    const { state, board, button, element, photo } = ctx;
    const chooseFood = state.id === 'symbolsentences';
    const noun = rounds[state.round];
    const finished = state.phase === 'reward';
    if (state.sentence?.round !== state.round) state.sentence = { round: state.round, selected: null, answer: null };
    const round = state.sentence;
    const phrase = item => chooseFood ? item.object + ' 먹어요' : noun.object + ' ' + item.label;
    const prompt = chooseFood ? foodInstruction : instruction;
    const placement = chooseFood ? foodInstruction : '동사 카드를 오른쪽 빈칸에 놓아요';
    const selectionPrompt = chooseFood ? '왼쪽 빈칸을 눌러요' : '오른쪽 빈칸을 눌러요';
    board.classList.add('sc-board');
    board.dataset.sentenceRound = chooseFood ? 'food' : noun.id;

    function fill(card, item, art = item) {
      card.append(photo(art, 'sc-art'), element('strong', '', item.label));
    }

    const heading = element('h2', 'sc-heading', finished ? phrase(round.answer) :
      (chooseFood ? '먹고 싶은 음식을 골라요' : '문장을 완성해요'));
    const header = element('div', 'sc-header');
    const print = element('a', 'sc-print-link', '실물 카드 인쇄');
    print.href = './sentence-cards-print.html?set=' + (chooseFood ? 'food' : 'photo');
    print.target = '_blank';
    print.rel = 'noopener';
    header.append(heading, print);
    board.append(header);
    const sentence = element('div', 'sc-pair');
    const fixed = chooseFood ? verbs[1] : noun;
    const fixedCard = button('', () => ctx.say(fixed.label), 'sc-card ' + (chooseFood ? 'sc-verb' : 'sc-noun'));
    fill(fixedCard, fixed, chooseFood ? symbol(fixed.id) : fixed);
    const target = button('', () => {
      if (finished) ctx.say(phrase(round.answer));
      else if (round.selected) place(round.selected);
      else ctx.say(prompt);
    }, 'sc-card sc-target ps-drop-target ' + (chooseFood ? 'sc-noun' : 'sc-verb'));
    if (finished) fill(target, round.answer);
    else target.append(element('span', '', chooseFood ? '음식 카드 놓기' : '동사 카드 놓기'));
    sentence.append(...(chooseFood ? [target, fixedCard] : [fixedCard, target]));
    board.append(sentence);
    if (finished) {
      const actions = element('div', 'sc-header');
      actions.append(button('문장 다시 듣기', () => ctx.say(phrase(round.answer)), 'sc-replay'));
      if (chooseFood) {
        actions.append(button('다른 음식 고르기', () => {
          ctx.say('');
          state.sentence = null;
          state.phase = 'question';
          state.lastPrompt = '';
          ctx.draw();
        }, 'sc-replay'));
      }
      board.append(actions);
      return;
    }

    const status = element('p', 'sc-status', placement);
    status.setAttribute('role', 'status');
    const choices = element('div', 'sc-options');
    const controls = [];
    for (const item of chooseFood ? foods : verbs) {
      const card = button('', () => {
        round.selected = round.selected === item ? null : item;
        status.textContent = round.selected ? selectionPrompt : placement;
        update();
        if (round.selected) ctx.say(item.label);
      }, 'sc-card ' + (chooseFood ? 'sc-noun' : 'sc-verb'));
      if (chooseFood) card.dataset.sentenceFood = item.id;
      else card.dataset.sentenceVerb = item.id;
      fill(card, item);
      ctx.bindDrag(card, target, () => place(item));
      controls.push([card, item]);
      choices.append(card);
    }
    board.append(status, choices);
    ctx.promptOnce(prompt);
    update();

    function update() {
      target.classList.toggle('sc-ready', !!round.selected);
      for (const [card, item] of controls) card.setAttribute('aria-pressed', String(round.selected === item));
    }

    function place(item) {
      if (!board.isConnected) return;
      round.selected = null;
      if (!chooseFood && !noun.answers.includes(item.id)) {
        status.textContent = '왼쪽 그림을 보고 다시 골라요';
        ctx.say(status.textContent);
        update();
        return;
      }
      round.answer = item;
      ctx.win(phrase(item));
    }
  };
})();
