(function () {
  'use strict';

  function menuPhoto(sheetName, column, row) {
    const size = 627;
    return {
      image: './images/play_kiosk/' + sheetName + '.webp',
      sheet: [size * 2, size * 2],
      crop: [column * size, row * size, size, size]
    };
  }

  const menuPages = [
    [
      { id: 'gimbap', label: '김밥', price: 3500, confirm: '김밥을 주문할까요?', image: './images/play_kiosk/gimbap.webp' },
      { id: 'tteokbokki', label: '떡볶이', price: 4500, confirm: '떡볶이를 주문할까요?', ...menuPhoto('snacks', 0, 0) },
      { id: 'fishcake', label: '오뎅', price: 2000, confirm: '오뎅을 주문할까요?', ...menuPhoto('snacks', 0, 1) }
    ],
    [
      { id: 'curry-rice', label: '카레밥', price: 7000, confirm: '카레밥을 주문할까요?', ...menuPhoto('rice-noodles', 1, 0) },
      { id: 'omurice', label: '오므라이스', price: 6500, confirm: '오므라이스를 주문할까요?', image: './images/play_kiosk/omurice.webp' },
      { id: 'pork-cutlet', label: '돈가스', price: 9000, confirm: '돈가스를 주문할까요?', ...menuPhoto('rice-noodles', 0, 0) }
    ],
    [
      { id: 'jjajang-rice', label: '짜장밥', price: 7000, confirm: '짜장밥을 주문할까요?', ...menuPhoto('rice-noodles', 0, 1) },
      { id: 'jjajang-noodles', label: '짜장면', price: 7000, confirm: '짜장면을 주문할까요?', ...menuPhoto('rice-noodles', 1, 1) },
      { id: 'jjampong', label: '짬뽕', price: 8000, confirm: '짬뽕을 주문할까요?', image: './images/play_kiosk/jjampong.webp' }
    ],
    [
      { id: 'hamburger', label: '햄버거', price: 6000, confirm: '햄버거를 주문할까요?', ...menuPhoto('favorites', 0, 0) },
      { id: 'pizza', label: '피자', price: 12000, confirm: '피자를 주문할까요?', ...menuPhoto('favorites', 0, 1) },
      { id: 'fried-chicken', label: '치킨', price: 11000, confirm: '치킨을 주문할까요?', ...menuPhoto('favorites', 1, 1) }
    ],
    [
      { id: 'sushi', label: '초밥', price: 10000, confirm: '초밥을 주문할까요?', ...menuPhoto('favorites', 1, 0) },
      { id: 'udon', label: '우동', price: 5000, confirm: '우동을 주문할까요?', image: './images/play_kiosk/udon.webp' }
    ],
    [
      { id: 'corn', label: '옥수수', price: 2500, confirm: '옥수수를 주문할까요?', ...menuPhoto('snacks', 1, 0) }
    ]
  ];
  const drinks = [
    { id: 'water', label: '물', price: 1000, image: './images/sticker_food/drinks.png', sheet: [1086, 1448], crop: [770, 1089, 187, 327] },
    { id: 'juice', label: '주스', price: 2000, image: './images/storage_dress/storage-items.png', sheet: [1254, 1254], crop: [1034, 345, 115, 291] },
    { id: 'cola', label: '콜라', price: 2000, image: './images/real_items/coca_cola_can_v2.png' }
  ];
  const meals = menuPages.flat();
  const won = new Intl.NumberFormat('ko-KR');
  const priceLabel = price => won.format(price) + '원';
  const steps = ['음식 고르기', '주문 확인', '카드 결제', '음식 받기'];
  const prompts = ['먹고 싶은 음식을 골라요', '', '카드를 단말기에 대요', '주문한 음식을 받아요'];

  window.renderPlayKiosk = function (ctx) {
    const { board, state, element, button, photo } = ctx;
    const finished = state.phase === 'reward';
    const step = state.step;
    const chosen = meals.find(meal => meal.id === state.kioskMeal);
    const drink = drinks.find(item => item.id === state.kioskDrink);
    const order = drink ? [chosen, drink] : [chosen];
    const choosingDrink = step === 'drink';
    const progressStep = choosingDrink ? 1 : step;
    const kiosk = element('section', 'pk-kiosk');
    kiosk.dataset.kioskStep = finished ? 'served' : String(step);
    board.appendChild(kiosk);

    function active() {
      return board.isConnected && !state.paused && state.phase === 'question' && state.step === step;
    }
    function go(next) {
      if (!active()) return;
      state.step = next;
      ctx.draw();
    }
    function itemCard(item, className, photoClass, choose) {
      const card = choose ? button('', choose, className) : element('div', className);
      if (drinks.includes(item)) card.dataset.kioskDrink = item.id;
      else card.dataset.kioskMeal = item.id;
      card.append(photo(item, photoClass), element('strong', '', item.label));
      return card;
    }
    function orderItems(photoClass, showPrices = false) {
      const items = element('div', 'pk-order-items');
      for (const item of order) {
        const card = itemCard(item, 'pk-order-item', photoClass);
        if (showPrices) card.appendChild(element('span', '', priceLabel(item.price)));
        items.appendChild(card);
      }
      return items;
    }
    function orderTotal() {
      return element('strong', 'pk-total', '합계 ' + priceLabel(chosen.price + (drink?.price || 0)));
    }

    const progress = element('ol', 'pk-progress');
    progress.setAttribute('aria-label', '주문 순서');
    steps.forEach((label, i) => {
      const marker = element('li', i < progressStep || finished ? 'pk-past' : '', label);
      if (!finished && i === progressStep) marker.setAttribute('aria-current', 'step');
      progress.appendChild(marker);
    });
    kiosk.appendChild(progress);

    let prompt = prompts[step];
    if (finished) prompt = '맛있게 먹어요!';
    else if (choosingDrink) prompt = '마시고 싶은 음료를 골라요';
    else if (step === 1) prompt = drink ? '주문을 확인해요' : chosen.confirm;
    const heading = element('div', 'pk-heading');
    heading.appendChild(element('h2', 'pk-prompt', prompt));
    if (!finished) {
      ctx.promptOnce(prompt);
      heading.appendChild(button('다시 듣기', () => ctx.say(prompt), 'pk-replay'));
    }
    kiosk.appendChild(heading);
    if (finished || step === 3) {
      const pickup = finished ? element('div', 'pk-pickup') : button('', () => {
        if (active()) ctx.win('음식을 받았어요');
      }, 'pk-pickup pk-collect');
      pickup.appendChild(orderItems('pk-served-photo'));
      if (!finished) pickup.appendChild(element('span', 'pk-primary', '음식 받기'));
      kiosk.appendChild(pickup);
      return;
    }
    if (step === 0 || choosingDrink) {
      const menu = element('div', 'pk-menu');
      const pageCount = menuPages.length;
      const page = Math.min(state.kioskMenuPage || 0, pageCount - 1);
      const offered = choosingDrink ? drinks : menuPages[page];
      menu.style.setProperty('--pk-count', String(offered.length));
      for (const item of offered) {
        const card = itemCard(item, 'pk-meal', 'pk-food', () => {
          if (!active()) return;
          if (choosingDrink) state.kioskDrink = item.id;
          else state.kioskMeal = item.id;
          go(1);
        });
        card.appendChild(element('span', '', priceLabel(item.price)));
        menu.appendChild(card);
      }
      if (choosingDrink) {
        const actions = element('div', 'pk-actions');
        actions.appendChild(button('음료 없이 주문하기', () => {
          state.kioskDrink = null;
          go(1);
        }, 'pk-secondary'));
        kiosk.append(menu, actions);
        return;
      }
      const navigation = element('div', 'pk-menu-nav');
      const previous = button('‹ 이전 메뉴', () => showPage(page - 1), 'pk-secondary');
      const next = button('다음 메뉴 ›', () => showPage(page + 1), 'pk-secondary');
      previous.dataset.kioskPage = 'previous';
      next.dataset.kioskPage = 'next';
      previous.disabled = page === 0;
      next.disabled = page === pageCount - 1;
      const pageLabel = element('span', 'pk-menu-page', (page + 1) + ' / ' + pageCount);
      pageLabel.setAttribute('aria-label', '메뉴 ' + (page + 1) + '쪽, 전체 ' + pageCount + '쪽');
      navigation.append(previous, pageLabel, next);
      kiosk.append(menu, navigation);
      return;

      function showPage(nextPage) {
        if (!active() || nextPage < 0 || nextPage >= pageCount) return;
        const container = board.parentElement;
        state.kioskMenuPage = nextPage;
        ctx.draw();
        const direction = nextPage > page ? 'next' : 'previous';
        const control = container.querySelector('[data-kiosk-page="' + direction + '"]:not(:disabled)');
        (control || container.querySelector('.pk-meal'))?.focus({ preventScroll: true });
      }
    }
    if (step === 1) {
      const review = element('div', 'pk-review');
      review.append(orderItems('pk-review-photo', true), orderTotal());
      const actions = element('div', 'pk-actions');
      const back = button('다시 고르기', () => go(0), 'pk-secondary');
      const confirm = button('카드로 결제하기', () => {
        state.kioskCardSelected = false;
        go(2);
      }, 'pk-primary');
      const chooseDrink = button(drink ? '음료 바꾸기' : '음료 고르기', () => go('drink'), 'pk-secondary');
      actions.append(back, chooseDrink, confirm);
      kiosk.append(review, actions);
      return;
    }

    const summary = element('div', 'pk-summary');
    summary.append(orderItems('pk-thumb'), orderTotal());
    kiosk.appendChild(summary);
    const payment = element('div', 'pk-payment');
    const card = button('', () => {
      if (!active()) return;
      state.kioskCardSelected = true;
      card.setAttribute('aria-pressed', 'true');
      reader.classList.add('pk-ready');
      ctx.say('이제 카드 단말기를 눌러요');
    }, 'pk-card');
    card.dataset.kioskCard = '';
    card.setAttribute('aria-pressed', String(state.kioskCardSelected));
    const chip = element('span', 'pk-chip');
    chip.setAttribute('aria-hidden', 'true');
    card.append(chip, element('strong', '', '놀이 카드'));
    const reader = button('', () => {
      if (state.kioskCardSelected) go(3);
      else ctx.say('먼저 놀이 카드를 골라요');
    }, 'pk-reader ps-drop-target');
    reader.dataset.kioskReader = '';
    reader.classList.toggle('pk-ready', !!state.kioskCardSelected);
    reader.append(photo({ image: './images/play_kiosk/reader.webp' }, 'pk-reader-photo'), element('strong', '', '카드 단말기'));
    const arrow = element('span', 'pk-arrow', '→');
    arrow.setAttribute('aria-hidden', 'true');
    payment.append(card, arrow, reader);
    kiosk.appendChild(payment);
    ctx.bindDrag(card, reader, () => go(3));
  };
})();
