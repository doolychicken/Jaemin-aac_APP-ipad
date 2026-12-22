(function () {
  'use strict';
  const { actions, library, phrase } = window.COMMUNICATION_BOARD;

  window.renderCommunicationBoard = function (ctx) {
    const { state, board, element, button, photo } = ctx;
    const selection = state.communication ??= { mode: 'actions', page: 0, group: 'needs' };
    const { mode, action, item, delivered } = selection;
    const putsNoun = mode === 'actions' && !!action;
    const hasCartoons = putsNoun && !!action.cartoon;
    const useCartoon = hasCartoons && selection.art === 'cartoon';
    const reset = values => { Object.assign(selection, values); ctx.draw(); };
    const clear = () => reset({ action: null, item: null, delivered: false, page: 0 });
    board.classList.add('cm-board');
    board.dataset.communicationView = delivered ? 'delivered' : (putsNoun ? 'nouns' : mode);
    const text = item ? phrase(putsNoun ? action : null, item) : '';

    function fill(node, card) {
      const art = photo(useCartoon && card.cartoon ? card.cartoon : card, 'cm-photo');
      node.append(art, element('strong', '', card.label));
      return node;
    }

    function printLink(label, set) {
      const link = element('a', 'cm-print', label);
      link.href = './communication-cards-print.html?set=' + encodeURIComponent(set);
      link.target = '_blank';
      link.rel = 'noopener';
      return link;
    }

    const strip = element('div', 'cm-strip');
    function drawStrip(chooseTarget = false) {
      const fixed = putsNoun ? fill(element('div', 'cm-card cm-action'), action) : null;
      const noun = item ? fill(element('div', 'cm-card cm-noun'), item) :
        element('div', 'cm-card cm-slot', putsNoun ? '카드 놓기' : '고른 카드');
      if (chooseTarget) noun.setAttribute('aria-label', '선택한 카드를 놓는 자리');
      strip.replaceChildren(noun, ...(fixed ? [fixed] : []));
      return noun;
    }

    if (delivered) {
      board.append(element('h2', 'cm-message', text));
      drawStrip();
      const controls = element('div', 'cm-controls');
      controls.append(button('다시 읽기', () => speak(text)), button('새로 말하기', clear, 'ps-primary'));
      board.append(strip, controls);
      return;
    }

    const tabs = element('div', 'cm-controls');
    for (const [value, label] of [['actions', '동사로 말하기'], ['library', '모든 사진']]) {
      const tab = button(label, () => reset({ mode: value, action: null, item: null, page: 0 }));
      tab.setAttribute('aria-pressed', String(mode === value));
      tabs.append(tab);
    }
    board.append(tabs);

    const isLibrary = mode === 'library';
    const group = library.find(entry => entry.id === selection.group);
    if (isLibrary) {
      const category = element('select', 'cm-category');
      category.setAttribute('aria-label', '사진 카테고리');
      for (const entry of library) {
        const option = element('option', '', entry.title);
        option.value = entry.id;
        option.selected = entry.id === selection.group;
        category.append(option);
      }
      category.addEventListener('change', () => reset({ group: category.value, item: null, page: 0 }));
      board.append(category);
    }
    if (hasCartoons) {
      const styles = element('div', 'cm-controls');
      styles.setAttribute('role', 'group');
      styles.setAttribute('aria-label', '카드 그림 고르기');
      for (const [value, label] of [['photo', '실물 사진'], ['cartoon', '만화 그림']]) {
        const option = button(label, () => reset({ art: value }));
        option.setAttribute('aria-pressed', String((selection.art || 'photo') === value));
        styles.append(option);
      }
      tabs.append(styles);
    }

    let target;
    if (putsNoun || isLibrary) {
      target = drawStrip(true);
      const tools = element('div', 'cm-controls');
      const send = button('전달하기', () => {
        if (!item) return;
        reset({ delivered: true });
        speak(text);
      }, 'ps-primary');
      send.disabled = !item;
      tools.append(send);
      if (putsNoun) tools.append(button('동사 바꾸기', clear));
      else if (item) tools.append(button('선택 지우기', () => reset({ item: null })));
      if (hasCartoons) tools.append(printLink('이 카드 인쇄', action.id + (useCartoon ? '-cartoon' : '')));
      board.append(strip);
      if (item) board.append(element('p', 'cm-phrase', text));
      board.append(tools);
    }
    board.append(element('h2', 'cm-guidance', putsNoun ? '원하는 카드를 골라요' : (isLibrary ? '전달할 사진을 골라요' : '하고 싶은 말을 골라요')));
    const options = isLibrary ? group.items : (putsNoun ? action.items : actions);
    const changePage = page => reset({ page });
    const pageSize = hasCartoons ? 3 : 6;
    const from = selection.page * pageSize;
    const cards = element('div', 'cm-options');
    for (const card of options.slice(from, from + pageSize)) {
      const actionSelect = !putsNoun && !isLibrary;
      const select = () => reset(actionSelect ? { action: card, item: null, page: 0 } : { item: card });
      const choice = fill(button('', select, 'cm-card ' + (actionSelect ? 'cm-action' : 'cm-noun')), card);
      if (actionSelect && card.id) choice.dataset.communicationAction = card.id;
      else choice.dataset.communicationItem = card.label;
      if (!actionSelect) {
        choice.setAttribute('aria-pressed', String(card === item));
        ctx.bindDrag(choice, target, select);
      }
      cards.append(choice);
    }
    board.append(cards);
    if (options.length > pageSize) {
      const pagination = element('div', 'cm-controls');
      const back = button('이전', () => changePage(selection.page - 1));
      const next = button('다음', () => changePage(selection.page + 1));
      back.disabled = from === 0;
      next.disabled = from + pageSize >= options.length;
      pagination.append(back, element('span', '', (selection.page + 1) + ' / ' + Math.ceil(options.length / pageSize)), next);
      board.append(pagination);
    }
    if (!hasCartoons) {
      const prints = element('div', 'cm-controls');
      prints.append(printLink('동사 카드와 문장 띠 인쇄', 'actions'));
      if (isLibrary || putsNoun) prints.append(printLink('이 사진 카드 인쇄', isLibrary ? group.id : action.id));
      board.append(prints);
    }
  };
})();
