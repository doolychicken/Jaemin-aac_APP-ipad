/* Match the number that is visible on a vehicle before it leaves. */
(function () {
  const storageKey = 'jaemin-vehicle-practice-numbers-v1';
  const digits = '영 일 이 삼 사 오 육 칠 팔 구'.split(' ');
  const modes = {
    bus: { name: '버스', image: './images/bus.png', number: '7711', instructions: '버스 앞 전광판을 봐요', location: '버스 앞 전광판', departure: '버스가 출발해요!' },
    dad: { name: '아빠 차', image: './images/dadcar.png', number: '12가 3456', instructions: '아빠 차 앞 범퍼의 번호판을 봐요', location: '아빠 차 번호판', departure: '아빠 차가 출발해요!' },
    taxi: { name: '택시', image: './images/photo_aac/transport/taxi.webp', number: '5823', instructions: '택시 번호판의 끝 네 자리를 봐요', location: '택시 번호판 끝 네 자리', departure: '택시가 출발해요!' }
  };

  function normalizePlate(value) {
    const match = /^(\d{2,3}[가-힣])(\d{4})$/.exec(value.normalize('NFKC').replace(/\s+/g, ''));
    return match ? match[1] + ' ' + match[2] : '';
  }

  function savedNumbers() {
    return window.appStorage.load(storageKey, { dad: '', taxi: '' }, value => value
      && typeof value.dad === 'string' && (!value.dad || normalizePlate(value.dad) === value.dad)
      && typeof value.taxi === 'string' && (!value.taxi || /^\d{4}$/.test(value.taxi)));
  }

  function readNumber(number) {
    return Array.from(number.replace(/\s/g, ''), letter => digits[letter] || letter).join(' ');
  }

  function differentNumber(number) {
    const last = Number(number.at(-1));
    return number.slice(0, -1) + ((last + 1) % 10);
  }

  function numberSettings(ctx, saved) {
    const { element, state, draw } = ctx;
    const details = element('details', 'vn-settings');
    details.append(element('summary', '', '연습 번호 설정'));
    const form = element('form', 'vn-form');
    form.noValidate = true;
    const dad = element('input', '');
    dad.value = saved.dad;
    dad.placeholder = '예시 12가 3456';
    dad.maxLength = 18;
    dad.autocomplete = 'off';
    const taxi = element('input', '');
    taxi.value = saved.taxi;
    taxi.placeholder = '예시 5823';
    taxi.inputMode = 'numeric';
    taxi.maxLength = 8;
    taxi.autocomplete = 'off';
    const dadLabel = element('label', '', '아빠 차번호');
    dadLabel.append(dad);
    const taxiLabel = element('label', '', '택시 번호 끝 네 자리');
    taxiLabel.append(taxi);
    const error = element('p', 'vn-form-error');
    error.setAttribute('role', 'status');
    const save = element('button', 'ps-control', '저장');
    save.type = 'submit';
    form.append(dadLabel, taxiLabel, save, error);
    details.append(form);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const dadValue = normalizePlate(dad.value);
      const taxiValue = taxi.value.normalize('NFKC').trim();
      const problem = dad.value.trim() && !dadValue
        ? [dad, '아빠 차번호는 12가 3456처럼 입력해요.']
        : taxiValue && !/^\d{4}$/.test(taxiValue) ? [taxi, '택시 번호는 끝 네 자리만 입력해요.'] : null;
      if (problem) {
        error.textContent = problem[1];
        problem[0].focus();
        return;
      }
      if (!window.appStorage.save(storageKey, { dad: dadValue, taxi: taxiValue })) {
        error.textContent = '번호를 저장하지 못했어요.';
        return;
      }
      state.vehicleChoice = null;
      state.vehicleFeedback = '연습 번호를 저장했어요.';
      draw();
    });
    return details;
  }

  window.renderPlayVehicleNumbers = function (ctx) {
    const { board, state, settings, element, button, photo, draw } = ctx;
    const kind = state.vehicleKind || 'bus';
    const mode = modes[kind];
    const saved = savedNumbers();
    const number = saved[kind] || mode.number;
    const speech = readNumber(number);
    const direction = kind === 'bus' ? number + '번 버스를 타요' : mode.instructions;
    const spokenDirection = kind === 'bus'
      ? speech + ' 번 버스를 타요. ' + mode.instructions
      : mode.instructions + '. ' + speech;
    const moving = state.vehicleDeparture !== undefined;
    const done = state.phase === 'reward';
    const locked = moving || done;
    const still = settings.motion === 'still' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    board.classList.add('vn-board');
    board.dataset.vehicle = kind;
    if (!locked) ctx.promptOnce(spokenDirection);

    const tabs = element('div', 'vn-tabs');
    tabs.setAttribute('role', 'group');
    tabs.setAttribute('aria-label', '탈것 선택');
    for (const [id, vehicle] of Object.entries(modes)) {
      const choice = button(vehicle.name, () => {
        if (kind === id) return;
        state.vehicleKind = id;
        state.vehicleChoice = null;
        state.vehicleFeedback = '';
        state.vehicleCorrectFirst = Math.random() < .5;
        draw();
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
    if (kind !== 'bus') prompt.append(element('strong', 'vn-wanted', number));
    prompt.append(listen);
    if (kind !== 'bus' && !saved[kind]) prompt.append(element('span', 'vn-example', '연습 번호'));
    board.append(tabs, title, prompt);

    const road = element('div', 'vn-road');
    const vehicle = element('div', 'vn-vehicle vn-vehicle--' + kind);
    vehicle.append(photo(mode, 'vn-photo'));
    const target = button('', () => {
      if (state.vehicleChoice) match(state.vehicleChoice);
      else ctx.say(mode.location + '. ' + speech);
    }, 'vn-plate');
    target.setAttribute('aria-label', mode.location + ' ' + speech);
    target.disabled = locked;
    if (kind === 'taxi') target.append(element('span', 'vn-plate-prefix', '서울 23차'));
    target.append(element('strong', '', number));
    vehicle.append(target);
    road.append(vehicle);
    board.append(road);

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
    if (locked) return;

    const hint = element('p', 'vn-hint', state.vehicleFeedback || '같은 번호를 붙여요');
    hint.setAttribute('role', 'status');
    const options = element('div', 'vn-options');
    const choices = [number, differentNumber(number)];
    state.vehicleCorrectFirst ??= Math.random() < .5;
    if (!state.vehicleCorrectFirst) choices.reverse();
    for (const value of choices) {
      const choice = button(value, () => {
        state.vehicleChoice = state.vehicleChoice === value ? null : value;
        updateSelection();
        if (state.vehicleChoice) {
          hint.textContent = '차에서 같은 번호 자리를 눌러요';
          ctx.say(readNumber(value));
          if (choice.matches(':focus-visible')) target.focus({ preventScroll: true });
        } else {
          hint.textContent = '같은 번호를 붙여요';
        }
      }, 'vn-card');
      choice.dataset.number = value;
      choice.setAttribute('aria-label', readNumber(value));
      options.append(choice);
      ctx.bindDrag(choice, target, () => match(value));
    }
    board.append(hint, options, numberSettings(ctx, saved));
    updateSelection();

    function updateSelection() {
      target.classList.toggle('vn-plate--chosen', !!state.vehicleChoice);
      for (const choice of options.children) {
        choice.setAttribute('aria-pressed', String(choice.dataset.number === state.vehicleChoice));
      }
    }

    function match(value) {
      if (!board.isConnected || locked) return;
      state.vehicleChoice = null;
      if (value === number) {
        state.vehicleDeparture = performance.now();
        draw();
      } else {
        updateSelection();
        state.vehicleFeedback = '번호를 다시 비교해 봐요';
        hint.textContent = state.vehicleFeedback;
        ctx.say(state.vehicleFeedback);
      }
    }
  };
})();
