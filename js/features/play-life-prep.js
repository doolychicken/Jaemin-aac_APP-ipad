(function () {
  'use strict';
  const { topics, transport, christmas } = window.LIFE_PREP;
  const associations = window.LIFE_ASSOCIATIONS.groups;
  const library = PHOTO_AAC_SECTIONS.map(section => ({
    id: section.key,
    label: section.title,
    cards: DATA.screens[section.key].items
  }));
  const catalog = [...topics, ...transport, ...christmas, ...library, ...associations];
  const key = 'jaemin-life-prep-v1';
  const cursor = window.appStorage.load(key, {}, value =>
    value && typeof value === 'object' && !Array.isArray(value) &&
    Object.entries(value).every(([id, n]) => {
      const group = catalog.find(entry => entry.id === id);
      return group && Number.isInteger(n) && n >= 0 && n < (group.tasks || group.cards).length;
    }));

  function saveAnswer(group, index) {
    cursor[group.id] = (index + 1) % (group.tasks || group.cards).length;
    window.appStorage.save(key, cursor);
  }

  function menu(ctx) {
    const { board, button, element, photo, state } = ctx;
    const mode = state.prepMode || 'tools';
    const transportGame = state.id === 'transportmatch';
    const christmasGame = state.id === 'christmas';
    const associationGame = state.id === 'life';
    if (christmasGame) window.addChristmasDecorationChoices(ctx);
    if (!transportGame && !christmasGame && !associationGame) {
      const switcher = element('div', 'lp-tabs');
      for (const [value, label] of [['tools', '물건 준비하기'], ['photos', '사진 AAC 퀴즈']]) {
        const tab = button(label, () => { state.prepMode = value; ctx.draw(); });
        tab.setAttribute('aria-pressed', String(mode === value));
        switcher.append(tab);
      }
      board.append(switcher);
    }
    const groups = element('div', 'lp-topics');
    let groupList = christmasGame ? christmas : transportGame ? transport : (mode === 'tools' ? topics : library);
    const pageSize = 6;
    const page = state.associationPage || 0;
    if (associationGame) groupList = associations.slice(page * pageSize, (page + 1) * pageSize);
    for (const group of groupList) {
      const topic = button('', () => {
        state.prepGroup = group.id;
        state.prepRound = null;
        state.lastPrompt = '';
        if (associationGame) state.round = 0;
        ctx.draw();
      }, 'lp-topic');
      topic.dataset.prepTopic = group.id;
      topic.append(photo(group.tasks?.[0].cue || group.cards[0], 'lp-topic-art'), element('strong', '', group.label));
      groups.append(topic);
    }
    board.append(groups);
    if (associationGame) {
      const pagination = element('nav', 'lp-actions lp-category-pages');
      pagination.setAttribute('aria-label', '카테고리 페이지');
      const count = Math.ceil(associations.length / pageSize);
      const previous = button('이전', () => changePage(page - 1));
      const next = button('다음', () => changePage(page + 1));
      previous.disabled = page === 0;
      next.disabled = page === count - 1;
      pagination.append(previous, element('span', '', (page + 1) + ' / ' + count), next);
      board.append(pagination);

      function changePage(index) {
        const parent = board.parentElement;
        state.associationPage = index;
        ctx.draw();
        parent.querySelector('.lp-topic')?.focus({ preventScroll: true });
      }
    }
  }

  function displayChoices(ctx, entries, onChoose) {
    const choices = ctx.element('div', 'lp-choices');
    choices.style.setProperty('--lp-columns', entries.length);
    for (const [id, item] of entries) {
      const option = ctx.button('', () => onChoose(id, item), 'lp-choice');
      option.dataset.prepChoice = id;
      option.append(ctx.photo(item, 'lp-choice-art'), ctx.element('strong', '', item.label));
      choices.append(option);
    }
    return choices;
  }

  function questionFor(ctx, group) {
    const { state, settings, shuffled } = ctx;
    if (state.prepRound?.round === state.round) return state.prepRound;
    const index = cursor[group.id] ?? 0;
    const question = { round: state.round, index, picked: [], hint: false };
    if (group.tasks) {
      question.task = group.tasks[index];
      question.remaining = question.task.answers.map(answer => [].concat(answer));
    } else {
      const answer = group.cards[index];
      const alternatives = shuffled(group.cards.filter(card => card.label !== answer.label && card.image !== answer.image));
      const unique = new Map();
      for (const card of alternatives) if (!unique.has(card.label)) unique.set(card.label, card);
      question.target = answer;
      question.options = shuffled([answer, ...[...unique.values()].slice(0, settings.choices - 1)]);
    }
    state.prepRound = question;
    return question;
  }

  function toolsQuestion(ctx, group, q) {
    const { element, board, state, button, photo, shuffled } = ctx;
    const task = q.task;
    const done = state.phase === 'reward';
    const total = task.answers.length;
    const associationGame = state.id === 'life';
    const objects = associationGame ? window.LIFE_ASSOCIATIONS.objects : window.LIFE_PREP.objects;
    const relatedGame = associationGame || state.id === 'transportmatch' || state.id === 'christmas';
    const countLabel = relatedGame ? '찾은 사진' : '준비한 물건';
    const completion = relatedGame ? '관련 있는 사진을 모두 찾았어요' : '필요한 물건을 모두 찾았어요';
    board.classList.add('lp-tools');
    board.dataset.prepTask = task.id;
    board.append(element('h2', 'lp-heading', done ? (relatedGame ? completion : total + '개 모두 준비했어요') : task.prompt));
    const scene = done ? element('div', 'lp-scene') : button('', () => {
      if (q.selected) place(q.selected);
    }, 'lp-scene');
    if (done) scene.setAttribute('role', 'group');
    const sceneLabel = task.cue.label + ' · ' + countLabel + ' ' + q.picked.length + ' / ' + total;
    const pickedLabels = q.picked.map(id => objects[id].label).join(', ');
    scene.setAttribute('aria-label', pickedLabels ? sceneLabel + ' · ' + pickedLabels : sceneLabel);
    const art = photo(task.cue, 'lp-cue');
    const tray = element('span', 'lp-tray');
    const count = element('span', 'lp-count', countLabel + ' ' + q.picked.length + ' / ' + total);
    const slots = element('span', 'lp-slots' + (total > 2 ? ' lp-two-rows' : ''));
    if (total === 3) slots.classList.add('lp-three-items');
    slots.style.setProperty('--lp-columns', Math.min(total, 2));
    slots.style.setProperty('--lp-slot-count', total);
    for (let index = 0; index < total; index++) {
      const item = objects[q.picked[index]];
      const slot = element('span', 'lp-slot' + (item ? ' lp-picked' : ''));
      if (item) {
        slot.append(photo(item, 'lp-picked-art'), element('strong', '', item.label));
      } else {
        slot.append(element('span', 'lp-empty-mark', '+'));
        slot.setAttribute('aria-hidden', 'true');
      }
      slots.append(slot);
    }
    tray.append(count, slots);
    scene.append(art, tray);
    board.append(scene);
    if (done) {
      if (associationGame) {
        const actions = element('div', 'lp-actions');
        actions.append(button('종류 바꾸기', () => showTopics(ctx)));
        board.append(actions);
      }
      return;
    }
    if (!q.choiceIds) {
      const possible = shuffled(q.remaining.flat()).slice(0, ctx.settings.choices - 1);
      const wrong = shuffled(task.distractors).slice(0, ctx.settings.choices - possible.length);
      q.choiceIds = shuffled([...possible, ...wrong]);
    }
    const status = element('p', 'lp-status');
    status.setAttribute('role', 'status');
    const placeInstruction = relatedGame ? '관련 있는 사진을 빈칸으로 끌어다 놓아요' : '물건을 빈칸으로 끌어다 놓아요';
    const selectedInstruction = '빈칸을 눌러서 놓아요';
    status.textContent = q.selected ? selectedInstruction : placeInstruction;
    function place(id) {
      if (!scene.isConnected) return;
      const index = q.remaining.findIndex(set => set.includes(id));
      q.selected = null;
      if (index === -1) {
        choices.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
        scene.classList.remove('lp-ready');
        status.textContent = relatedGame ? '사진을 보고 다시 골라요' : '무엇에 쓰는 물건인지 다시 봐요';
        ctx.say(status.textContent);
        return;
      }
      q.remaining.splice(index, 1);
      q.picked.push(id);
      if (!q.remaining.length) {
        saveAnswer(group, q.index);
        ctx.win(completion);
      } else {
        q.choiceIds = null;
        q.hint = false;
        ctx.say(objects[id].label);
        ctx.draw();
      }
    }
    const choices = displayChoices(ctx, q.choiceIds.map(id => [id, objects[id]]), (id, item) => {
      if (!choices.isConnected) return;
      q.selected = q.selected === id ? null : id;
      for (const option of choices.children) {
        option.setAttribute('aria-pressed', String(option.dataset.prepChoice === q.selected));
      }
      scene.classList.toggle('lp-ready', !!q.selected);
      status.textContent = q.selected ? selectedInstruction : placeInstruction;
      if (q.selected) ctx.say(item.label);
    });
    scene.classList.toggle('lp-ready', !!q.selected);
    for (const option of choices.children) {
      const id = option.dataset.prepChoice;
      option.setAttribute('aria-pressed', String(id === q.selected));
      ctx.bindDrag(option, scene, () => place(id));
      if (q.hint && q.remaining.some(set => set.includes(id))) option.classList.add('lp-hint');
    }
    board.append(status, choices);
    addActions(ctx, task.prompt, () => { q.hint = true; ctx.draw(); });
  }

  function photosQuestion(ctx, group, q) {
    const { state, board, element, photo } = ctx;
    const done = state.phase === 'reward';
    board.dataset.prepPhoto = String(q.index);
    const phrase = q.target.speech || q.target.label;
    board.append(element('h2', 'lp-heading', done ? q.target.label : q.target.label + ' 사진을 찾아요'));
    if (done || q.hint) board.append(photo(q.target, 'lp-photo-hint'));
    if (done) return;
    const status = element('p', 'lp-status');
    status.setAttribute('role', 'status');
    let choices;
    choices = displayChoices(ctx, q.options.map((item, number) => [String(number), item]), (_, item) => {
      if (!choices.isConnected) return;
      if (item === q.target) {
        saveAnswer(group, q.index);
        ctx.win('찾았어요');
      } else {
        status.textContent = '괜찮아요. 다시 골라요.';
        ctx.say(phrase);
      }
    });
    board.append(choices, status);
    addActions(ctx, phrase, () => { q.hint = true; ctx.draw(); });
  }

  function addActions(ctx, phrase, showHint) {
    const actions = ctx.element('div', 'lp-actions');
    actions.append(ctx.button('다시 듣기', () => ctx.say(phrase)),
      ctx.button('사진 힌트', showHint),
      ctx.button('종류 바꾸기', () => showTopics(ctx)));
    ctx.board.append(actions);
    ctx.promptOnce(phrase);
  }

  function showTopics(ctx) {
    ctx.say('');
    ctx.state.prepGroup = null;
    ctx.state.lastPrompt = '';
    ctx.state.phase = 'question';
    ctx.draw();
  }

  window.renderPlayLifePrep = function (ctx) {
    ctx.board.classList.add('lp-board');
    if (ctx.state.id === 'christmas') ctx.board.classList.add('lp-christmas');
    if (ctx.state.id === 'life') ctx.board.classList.add('lp-associations');
    if (ctx.state.christmasDecoration) {
      window.renderPlayChristmasDecoration(ctx);
      return;
    }
    const group = catalog.find(item => item.id === ctx.state.prepGroup);
    if (!group) { menu(ctx); return; }
    const question = questionFor(ctx, group);
    if (group.tasks) toolsQuestion(ctx, group, question);
    else photosQuestion(ctx, group, question);
  };
})();
