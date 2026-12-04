/* Match the number that is visible on a vehicle before it leaves. */
(function () {
  const digits = '영 일 이 삼 사 오 육 칠 팔 구'.split(' ');
  const busRoutes = [
    { number: '7711', image: './images/play_vehicle_numbers/bus-7711.jpg', ratio: '4 / 3', color: 'green', credit: 'Wikiwater2020', source: 'Seoul_Bus_7711.jpg', attributionOnly: true },
    { number: '171', image: './images/play_vehicle_numbers/bus-171.jpg', ratio: '4 / 3', color: 'blue', credit: 'Wikiwater2020', source: 'Seoul_Bus_171.jpg' },
    { number: '172', image: './images/bus.png', ratio: '400 / 352', color: 'blue' },
    { number: '7016', image: './images/play_vehicle_numbers/bus-7016.jpg', ratio: '1866 / 884', color: 'green', credit: 'STA3816', source: 'Seoul_City_Bus_7016.jpg' },
    { number: '마포08', image: './images/play_vehicle_numbers/bus-mapo08.jpg', ratio: '1200 / 794', color: 'green', credit: '김윤경 · 내 손안에 서울' },
    { number: '673', image: './images/play_vehicle_numbers/bus-673.jpg', ratio: '4 / 3', color: 'blue', credit: 'Wikiwater2020', source: 'Seoul_Bus_673.jpg' }
  ];
  const modes = {
    bus: { name: '버스', location: '버스 전광판', departure: '버스가 출발해요!' },
    dad: { name: '아빠 차', image: './images/dadcar.png', number: '12구 4561', instructions: '아빠 차 앞 범퍼의 번호판을 봐요', location: '아빠 차 번호판', departure: '아빠 차가 출발해요!' },
    taxi: { name: '택시', image: './images/photo_aac/transport/taxi.webp', instructions: '택시 번호판의 끝 네 자리를 봐요', location: '택시 번호판 끝 네 자리', departure: '택시가 출발해요!' }
  };

  function randomTaxiNumber(previous) {
    const number = Math.floor(Math.random() * 10000);
    const next = String(number).padStart(4, '0');
    return next === previous ? String((number + 1) % 10000).padStart(4, '0') : next;
  }

  function readNumber(number) {
    return Array.from(number.replace(/\s/g, ''), letter => digits[letter] || letter).join(' ');
  }

  function differentCharacter(character) {
    return { 구: '가', 마: '바', 포: '모' }[character] || String((Number(character) + 1) % 10);
  }

  window.renderPlayVehicleNumbers = function (ctx) {
    const { board, state, settings, element, button, photo, draw } = ctx;
    const kind = state.vehicleKind || 'bus';
    const mode = modes[kind];
    const route = kind === 'bus' ? busRoutes.find(item => item.number === state.vehicleBus) || busRoutes[0] : null;
    const number = route ? route.number
      : kind === 'dad' ? mode.number : (state.vehicleTaxi ??= randomTaxiNumber());
    const letters = [...number.replace(/\s/g, '')];
    const cursor = state.vehicleCursor || 0;
    const speech = readNumber(number);
    const direction = kind === 'bus' ? number + '번 버스를 타요' : mode.instructions;
    const spokenDirection = kind === 'bus'
      ? speech + ' 번 버스를 타요'
      : mode.instructions + '. ' + speech;
    const moving = state.vehicleDeparture !== undefined;
    const done = state.phase === 'reward';
    const locked = moving || done;
    const still = settings.motion === 'still' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    board.classList.add('vn-board');
    board.dataset.vehicle = kind;
    if (route) board.dataset.route = route.number;
    if (!locked) ctx.promptOnce(spokenDirection);

    const tabs = element('div', 'vn-tabs');
    tabs.setAttribute('role', 'group');
    tabs.setAttribute('aria-label', '탈것 선택');
    for (const [id, vehicle] of Object.entries(modes)) {
      const choice = button(vehicle.name, () => {
        if (kind === id) return;
        state.vehicleKind = id;
        if (id === 'taxi') state.vehicleTaxi = randomTaxiNumber(state.vehicleTaxi);
        resetNumber();
      }, 'ps-control vn-tab');
      choice.setAttribute('aria-pressed', String(kind === id));
      choice.disabled = locked;
      tabs.append(choice);
    }
    const title = element('h2', 'vn-title', locked ? mode.departure : direction);
    title.setAttribute('role', 'status');
    const listen = button('번호 듣기', () => ctx.say(spokenDirection), 'ps-control vn-listen');
    listen.disabled = locked;
    const prompt = element('div', 'vn-prompt');
    if (kind === 'bus') {
      const label = element('label', 'vn-route-picker', '버스 번호');
      const routes = element('select', '');
      for (const { number: routeNumber } of busRoutes) {
        const option = element('option', '', routeNumber);
        option.value = routeNumber;
        routes.append(option);
      }
      routes.value = number;
      routes.disabled = locked;
      routes.addEventListener('change', () => {
        state.vehicleBus = routes.value;
        resetNumber();
      });
      label.append(routes);
      prompt.append(label);
    } else {
      prompt.append(element('strong', 'vn-wanted', number));
    }
    prompt.append(listen);
    if (kind === 'taxi' && !locked) prompt.append(button('새 택시 번호', () => {
      state.vehicleTaxi = randomTaxiNumber(number);
      resetNumber();
    }, 'ps-control vn-listen'));
    board.append(tabs, title, prompt);

    const road = element('div', 'vn-road');
    const vehicle = element('div', 'vn-vehicle vn-vehicle--' + kind);
    vehicle.append(photo(route || mode, 'vn-photo'));
    if (route) {
      vehicle.style.setProperty('--vn-ratio', route.ratio);
      vehicle.dataset.color = route.color;
    }
    const plate = element('div', 'vn-plate');
    plate.setAttribute('role', 'group');
    plate.setAttribute('aria-label', mode.location);
    let target;
    let position = 0;
    for (const letter of number) {
      if (letter === ' ') {
        const space = element('span', 'vn-space');
        space.setAttribute('aria-hidden', 'true');
        plate.append(space);
        continue;
      }
      const index = position++;
      const active = index === cursor && !locked;
      const slot = active ? button(letter, () => {
        if (state.vehicleChoice != null) match(state.vehicleChoice);
        else ctx.say(readNumber(letter));
      }, 'vn-slot vn-slot--current') : element('span', 'vn-slot', letter);
      if (active) {
        target = slot;
        slot.setAttribute('aria-label', `${index + 1}번째 자리, ${readNumber(letter)}`);
      }
      slot.dataset.index = index;
      if (index < cursor) slot.classList.add('vn-slot--filled');
      plate.append(slot);
    }
    vehicle.append(plate);
    road.append(vehicle);
    board.append(road);
    const credit = route?.credit ? element('div', 'vn-credit') : null;
    if (credit) {
      const source = element('a', '', '사진 · ' + route.credit);
      source.href = route.source ? 'https://commons.wikimedia.org/wiki/File:' + route.source : 'https://mediahub.seoul.go.kr/archives/2009902';
      source.target = '_blank';
      source.rel = 'noopener noreferrer';
      const licenseName = route.attributionOnly ? 'CC BY 3.0' : route.source ? 'CC BY-SA 3.0' : 'CC BY-NC-ND';
      const license = element('a', '', licenseName);
      license.href = !route.source ? 'https://mediahub.seoul.go.kr/manage/page/privacyAgree.do'
        : route.attributionOnly ? 'https://creativecommons.org/licenses/by/3.0/' : 'https://creativecommons.org/licenses/by-sa/3.0/';
      license.target = '_blank';
      license.rel = 'noopener noreferrer';
      credit.append(source, license);
    }

    if (moving) {
      const duration = still ? 230 : 1500;
      const elapsed = Math.min(duration, performance.now() - state.vehicleDeparture);
      if (!still) {
        vehicle.classList.add('vn-vehicle--leaving');
        vehicle.style.setProperty('--vn-delay', -elapsed + 'ms');
      }
      ctx.after(duration - elapsed, () => {
        delete state.vehicleDeparture;
        ctx.win(mode.departure);
      });
    }
    if (locked) {
      if (credit) board.append(credit);
      return;
    }

    const instruction = '왼쪽부터 한 칸씩 붙여요';
    const hint = element('p', 'vn-hint', state.vehicleFeedback || instruction);
    hint.setAttribute('role', 'status');
    const options = element('div', 'vn-options');
    const choices = kind === 'bus'
      ? (state.vehiclePieces ??= ctx.shuffled(letters))
      : (state.vehiclePieces ??= ctx.shuffled([letters[cursor], differentCharacter(letters[cursor])]));
    choices.forEach((value, index) => {
      if (value === null) return;
      const choice = button(value, () => {
        state.vehicleChoice = state.vehicleChoice === index ? null : index;
        updateSelection();
        if (state.vehicleChoice != null) {
          hint.textContent = '테두리가 있는 칸을 눌러요';
          ctx.say(readNumber(value));
          if (choice.matches(':focus-visible')) target.focus({ preventScroll: true });
        } else {
          hint.textContent = instruction;
        }
      }, 'vn-card');
      choice.dataset.number = value;
      choice.dataset.piece = index;
      choice.setAttribute('aria-label', readNumber(value));
      options.append(choice);
      ctx.bindDrag(choice, target, () => match(index));
    });
    board.append(hint, options);
    if (credit) board.append(credit);
    updateSelection();

    function updateSelection() {
      target.classList.toggle('vn-slot--chosen', state.vehicleChoice != null);
      for (const choice of options.children) {
        choice.setAttribute('aria-pressed', String(Number(choice.dataset.piece) === state.vehicleChoice));
      }
    }

    function match(pieceIndex) {
      if (!board.isConnected || locked) return;
      const value = choices[pieceIndex];
      state.vehicleChoice = null;
      if (value === letters[cursor]) {
        if (kind === 'bus') choices[pieceIndex] = null;
        else delete state.vehiclePieces;
        state.vehicleCursor = cursor + 1;
        state.vehicleFeedback = '';
        if (state.vehicleCursor === letters.length) {
          state.vehicleDeparture = performance.now();
        } else {
          ctx.say(readNumber(value));
        }
        draw();
      } else {
        updateSelection();
        state.vehicleFeedback = '번호를 다시 비교해 봐요';
        hint.textContent = state.vehicleFeedback;
        ctx.say(state.vehicleFeedback);
      }
    }

    function resetNumber() {
      state.vehicleCursor = 0;
      state.vehicleChoice = null;
      state.vehicleFeedback = '';
      delete state.vehiclePieces;
      draw();
    }
  };
})();
