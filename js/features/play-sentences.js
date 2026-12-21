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

  window.renderPlaySentenceCards = function (ctx) {
    const { state, board, button, element, photo } = ctx;
    const noun = rounds[state.round];
    const illustrated = state.id === 'symbolsentences';
    const finished = state.phase === 'reward';
    if (state.sentence?.round !== state.round) state.sentence = { round: state.round, selected: null, answer: null };
    const round = state.sentence;
    const phrase = verb => noun.object + ' ' + verb.label;
    board.classList.add('sc-board');
    board.dataset.sentenceRound = noun.id;

    function fill(card, item) {
      card.append(photo(illustrated ? symbol(item.id) : item, 'sc-art'), element('strong', '', item.label));
    }

    const heading = element('h2', 'sc-heading', finished ? phrase(round.answer) : '문장을 완성해요');
    const header = element('div', 'sc-header');
    const print = element('a', 'sc-print-link', '실물 카드 인쇄');
    print.href = './sentence-cards-print.html?set=' + (illustrated ? 'picture' : 'photo');
    print.target = '_blank';
    print.rel = 'noopener';
    header.append(heading, print);
    board.append(header);
    const sentence = element('div', 'sc-pair');
    const left = button('', () => ctx.say(noun.label), 'sc-card sc-noun');
    fill(left, noun);
    const right = button('', () => {
      if (finished) ctx.say(phrase(round.answer));
      else if (round.selected) place(round.selected);
      else ctx.say(instruction);
    }, 'sc-card sc-verb sc-target ps-drop-target');
    if (finished) fill(right, round.answer);
    else right.append(element('span', '', '동사 카드 놓기'));
    sentence.append(left, right);
    board.append(sentence);
    if (finished) {
      board.append(button('문장 다시 듣기', () => ctx.say(phrase(round.answer)), 'sc-replay'));
      return;
    }

    const status = element('p', 'sc-status', '동사 카드를 오른쪽 빈칸에 놓아요');
    status.setAttribute('role', 'status');
    const choices = element('div', 'sc-options');
    const controls = [];
    for (const verb of verbs) {
      const card = button('', () => {
        round.selected = round.selected === verb ? null : verb;
        status.textContent = round.selected ? '오른쪽 빈칸을 눌러요' : '동사 카드를 오른쪽 빈칸에 놓아요';
        update();
        if (round.selected) ctx.say(verb.label);
      }, 'sc-card sc-verb');
      card.dataset.sentenceVerb = verb.id;
      fill(card, verb);
      ctx.bindDrag(card, right, () => place(verb));
      controls.push([card, verb]);
      choices.append(card);
    }
    board.append(status, choices);
    ctx.promptOnce(instruction);
    update();

    function update() {
      right.classList.toggle('sc-ready', !!round.selected);
      for (const [card, verb] of controls) card.setAttribute('aria-pressed', String(round.selected === verb));
    }

    function place(verb) {
      if (!board.isConnected) return;
      round.selected = null;
      if (!noun.answers.includes(verb.id)) {
        status.textContent = '왼쪽 그림을 보고 다시 골라요';
        ctx.say(status.textContent);
        update();
        return;
      }
      round.answer = verb;
      ctx.win(phrase(verb));
    }
  };
})();
