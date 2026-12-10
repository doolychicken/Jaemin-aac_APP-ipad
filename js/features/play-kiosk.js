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

  const meals = [
    { id: 'gimbap', label: '김밥', price: '3,500원', confirm: '김밥을 주문할까요?', image: './images/play_kiosk/gimbap.webp' },
    { id: 'udon', label: '우동', price: '5,000원', confirm: '우동을 주문할까요?', image: './images/play_kiosk/udon.webp' },
    { id: 'omurice', label: '오므라이스', price: '6,500원', confirm: '오므라이스를 주문할까요?', image: './images/play_kiosk/omurice.webp' },
    { id: 'tteokbokki', label: '떡볶이', price: '4,500원', confirm: '떡볶이를 주문할까요?', ...menuPhoto('snacks', 0, 0) },
    { id: 'corn', label: '옥수수', price: '2,500원', confirm: '옥수수를 주문할까요?', ...menuPhoto('snacks', 1, 0) },
    { id: 'fishcake', label: '오뎅', price: '2,000원', confirm: '오뎅을 주문할까요?', ...menuPhoto('snacks', 0, 1) },
    { id: 'pork-cutlet', label: '돈가스', price: '9,000원', confirm: '돈가스를 주문할까요?', ...menuPhoto('rice-noodles', 0, 0) },
    { id: 'curry-rice', label: '카레밥', price: '7,000원', confirm: '카레밥을 주문할까요?', ...menuPhoto('rice-noodles', 1, 0) },
    { id: 'jjajang-rice', label: '짜장밥', price: '7,000원', confirm: '짜장밥을 주문할까요?', ...menuPhoto('rice-noodles', 0, 1) },
    { id: 'jjajang-noodles', label: '짜장면', price: '7,000원', confirm: '짜장면을 주문할까요?', ...menuPhoto('rice-noodles', 1, 1) },
    { id: 'hamburger', label: '햄버거', price: '6,000원', confirm: '햄버거를 주문할까요?', ...menuPhoto('favorites', 0, 0) },
    { id: 'sushi', label: '초밥', price: '10,000원', confirm: '초밥을 주문할까요?', ...menuPhoto('favorites', 1, 0) },
    { id: 'pizza', label: '피자', price: '12,000원', confirm: '피자를 주문할까요?', ...menuPhoto('favorites', 0, 1) },
    { id: 'fried-chicken', label: '치킨', price: '11,000원', confirm: '치킨을 주문할까요?', ...menuPhoto('favorites', 1, 1) }
  ];
  const steps = ['음식 고르기', '주문 확인', '카드 결제', '음식 받기'];
  const prompts = ['먹고 싶은 음식을 골라요', '', '카드를 단말기에 대요', '주문한 음식을 받아요'];

  window.renderPlayKiosk = function (ctx) {
    const { board, state, settings, element, button, photo } = ctx;
    const finished = state.phase === 'reward';
    const step = state.step;
    const chosen = meals.find(meal => meal.id === state.kioskMeal);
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
    function mealSummary(meal) {
      const summary = element('div', 'pk-summary');
      summary.append(photo(meal, 'pk-thumb'), element('strong', '', meal.label), element('span', '', meal.price));
      return summary;
    }

    const progress = element('ol', 'pk-progress');
    progress.setAttribute('aria-label', '주문 순서');
    steps.forEach((label, i) => {
      const marker = element('li', i < step || finished ? 'pk-past' : '', label);
      if (!finished && i === step) marker.setAttribute('aria-current', 'step');
      progress.appendChild(marker);
    });
    kiosk.appendChild(progress);

    const prompt = finished ? '맛있게 먹어요!' : step === 1 ? chosen.confirm : prompts[step];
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
      pickup.dataset.kioskMeal = chosen.id;
      pickup.append(photo(chosen, 'pk-served-photo'), element('strong', '', chosen.label));
      if (!finished) pickup.appendChild(element('span', 'pk-primary', '음식 받기'));
      kiosk.appendChild(pickup);
      return;
    }
    if (step === 0) {
      const menu = element('div', 'pk-menu');
      const pageSize = settings.choices === 3 ? 3 : 2;
      const pageCount = Math.ceil(meals.length / pageSize);
      const page = Math.min(state.kioskMenuPage || 0, pageCount - 1);
      const offered = meals.slice(page * pageSize, (page + 1) * pageSize);
      menu.style.setProperty('--pk-count', String(pageSize));
      offered.forEach(meal => {
        const card = button('', () => {
          if (!active()) return;
          state.kioskMeal = meal.id;
          go(1);
        }, 'pk-meal');
        card.dataset.kioskMeal = meal.id;
        card.append(photo(meal, 'pk-food'), element('strong', '', meal.label), element('span', '', meal.price));
        menu.appendChild(card);
      });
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
      review.append(photo(chosen, 'pk-review-photo'), element('strong', '', chosen.label), element('span', '', chosen.price));
      const actions = element('div', 'pk-actions');
      const back = button('다시 고르기', () => go(0), 'pk-secondary');
      const confirm = button('카드로 결제하기', () => {
        state.kioskCardSelected = false;
        go(2);
      }, 'pk-primary');
      actions.append(back, confirm);
      kiosk.append(review, actions);
      return;
    }

    kiosk.appendChild(mealSummary(chosen));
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
