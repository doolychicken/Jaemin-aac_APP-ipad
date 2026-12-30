(function () {
  'use strict';

  const art = './images/play_laundry/';
  const utility = './images/home_storage/utility-room.webp';
  const dryingRoom = './images/home_books/living-room.png';
  const supply = piece => ({ book: 'utility-room', piece });
  const garments = [
    { name: '빨간 티셔츠', crop: [26, 109, 819, 833] },
    { name: '파란 수건', crop: [897, 84, 568, 881] }
  ];
  const steps = [
    ['load', '바구니의 빨랫감을 세탁기에 넣어요'],
    ['detergent', '어른과 함께 세탁 세제를 넣어요'],
    ['softener', '어른과 함께 섬유유연제를 넣어요'],
    ['close', '세탁기 문을 닫아요'],
    ['power', '전원 버튼을 눌러요'],
    ['start', '시작 버튼을 눌러요'],
    ['wash', '빨래가 돌고 있어요'],
    ['open', '세탁이 끝났어요. 문을 열어요'],
    ['unload', '빨래를 꺼내 바구니에 담아요'],
    ['hang', '빨래를 건조대에 널어요']
  ];
  const finished = '빨래를 모두 널었어요!';
  const washTime = 5200;
  const pourTime = 1080;

  window.renderPlayLaundry = function (ctx) {
    const { state, board, element, button, photo } = ctx;
    const done = state.phase === 'reward';
    const [step, prompt] = steps[state.step];
    const index = state.laundryIndex || 0;
    const pouring = state.laundryPourStarted !== undefined;
    const drying = step === 'hang';
    const closed = state.step >= 4 && state.step <= 7;
    const usingDrawer = step === 'detergent' || step === 'softener';

    board.classList.add('lw-board');
    board.dataset.laundryStep = done ? 'finished' : step;
    const heading = element('h2', 'lw-heading', done ? finished : prompt);
    heading.setAttribute('role', 'status');
    const meter = element('span', 'lw-meter', `${state.step + 1} / ${steps.length}`);
    const top = element('div', 'lw-top');
    top.append(heading, meter);
    const scene = element('div', 'lw-scene');
    scene.classList.toggle('lw-drying-room', drying);
    scene.setAttribute('role', 'group');
    scene.setAttribute('aria-label', drying ? '빨래 건조대와 바구니' : '세탁기와 빨래 바구니');
    scene.append(photo({ image: drying ? dryingRoom : closed ? art + 'washer-closed.webp' : utility }, 'lw-room'));
    board.append(top, scene);

    function advance() {
      if (!board.isConnected || done) return;
      state.step++;
      state.laundryIndex = 0;
      delete state.laundryPourStarted;
      ctx.draw();
    }
    function nextGarment() {
      if (!board.isConnected || done) return;
      if (index + 1 < garments.length) {
        state.laundryIndex = index + 1;
        ctx.draw();
      } else if (drying) {
        state.laundryIndex = garments.length;
        ctx.win(finished);
      } else if (step === 'unload') {
        state.laundryIndex = garments.length;
        ctx.draw();
      } else advance();
    }
    function garment(number, classes) {
      const item = photo({ image: art + 'clothes.webp', sheet: [1536, 1024], crop: garments[number].crop }, classes);
      item.dataset.garment = number;
      return item;
    }
    function control(label, action, classes, symbol) {
      const node = button(symbol || '', event => {
        if (!symbol || event.detail === 0) action();
      }, classes);
      if (symbol) {
        let pointerId = null;
        node.addEventListener('pointerdown', event => {
          if (event.isPrimary && event.button === 0) pointerId = event.pointerId;
        });
        node.addEventListener('pointercancel', () => { pointerId = null; });
        node.addEventListener('pointerup', event => {
          if (event.pointerId !== pointerId) return;
          pointerId = null;
          const rect = node.getBoundingClientRect();
          if (event.clientX >= rect.left && event.clientX <= rect.right &&
              event.clientY >= rect.top && event.clientY <= rect.bottom) action();
        });
      }
      node.setAttribute('aria-label', label);
      scene.append(node);
      return node;
    }
    function transfer(label, image, from, toLabel, to, onMove) {
      let selected = false;
      const target = control(toLabel, () => { if (selected) onMove(); }, 'lw-target ' + to);
      const source = control(label, () => {
        selected = !selected;
        source.setAttribute('aria-pressed', String(selected));
        target.classList.toggle('lw-selected', selected);
        if (selected && source.matches(':focus-visible')) target.focus({ preventScroll: true });
      }, 'lw-source ' + from);
      source.setAttribute('aria-pressed', 'false');
      source.append(image);
      ctx.bindDrag(source, target, onMove);
    }

    if (drying) {
      scene.append(photo({ image: art + 'drying-rack.webp' }, 'lw-rack'));
      for (let i = 0; i < index; i++) scene.append(garment(i, 'lw-hung'));
      scene.append(photo(supply('basket'), 'lw-basket'));
      if (!done) transfer(garments[index].name, garment(index, 'lw-art'), 'lw-from-basket',
        index ? '건조대 오른쪽 자리' : '건조대 왼쪽 자리', index ? 'lw-hang-right' : 'lw-hang-left', nextGarment);
    } else {
      scene.append(photo(supply('basket'), 'lw-basket'));
      const drum = element('div', 'lw-drum');
      const contents = element('div', 'lw-drum-contents');
      const first = step === 'unload' ? index + 1 : 0;
      const last = step === 'load' ? index : garments.length;
      for (let i = first; i < last; i++) {
        contents.append(garment(i, 'lw-drum-garment'));
      }
      drum.append(contents);
      if (step === 'wash') {
        drum.classList.add('lw-washing');
        const water = element('span', 'lw-water');
        contents.append(water);
        for (let i = 0; i < 8; i++) {
          const bubble = element('span', 'lw-bubble');
          bubble.style.width = 8 + i % 3 * 3 + '%';
          bubble.style.left = 17 + i % 4 * 17 + '%';
          bubble.style.top = 24 + (i * 3 % 7) * 9 + '%';
          contents.append(bubble);
        }
      }
      if (closed) drum.classList.add('lw-behind-glass');
      scene.append(drum);
      if (step === 'load') {
        if (!index) scene.append(garment(1, 'lw-basket-back'));
        transfer(garments[index].name, garment(index, 'lw-art'), 'lw-from-basket', '세탁기 안', 'lw-drum-target', nextGarment);
      } else if (step === 'unload') {
        if (index) scene.append(garment(0, 'lw-basket-back'));
        if (index < garments.length) {
          transfer(garments[index].name, garment(index, 'lw-art'), 'lw-from-drum', '빨래 바구니', 'lw-basket-target', nextGarment);
        } else {
          scene.append(garment(1, 'lw-basket-back lw-basket-front'));
          ctx.after(650, advance);
        }
      }
      if (usingDrawer) {
        const drawer = element('div', 'lw-drawer');
        ['세제', '유연제'].forEach((label, slot) => {
          const bin = element('span', 'lw-bin', label);
          if (step === 'softener' && slot === 0) bin.classList.add('lw-bin-filled');
          drawer.append(bin);
        });
        scene.append(drawer);
        const softener = step === 'softener';
        const kind = softener ? 'softener' : 'detergent';
        const label = softener ? '섬유유연제' : '세탁 세제';
        if (!pouring) {
          transfer(label, photo(supply(kind), 'lw-art'), 'lw-bottle lw-bottle--' + kind, label + ' 칸',
            'lw-drawer-target lw-drawer-target--' + kind, () => {
              if (!board.isConnected) return;
              state.laundryPourStarted = performance.now();
              ctx.playEffect('./audio/watersound.mp3', .18);
              ctx.draw();
            });
        } else {
          scene.append(photo(supply(kind), 'lw-pouring-bottle lw-pouring--' + kind),
            element('span', 'lw-liquid lw-liquid--' + kind));
          ctx.after(Math.max(0, pourTime - (performance.now() - state.laundryPourStarted)), () => {
            ctx.stopEffect();
            advance();
          });
        }
      }
      if (step === 'close') control('세탁기 문 닫기', advance, 'lw-target lw-door-open', '문 닫기');
      if (step === 'power') control('전원 버튼', advance, 'lw-machine-button lw-power', '⏻');
      if (step === 'start') control('시작 버튼', () => {
        if (!board.isConnected) return;
        state.laundryWashStarted = performance.now();
        ctx.playEffect('./audio/watersound.mp3', .22);
        advance();
      }, 'lw-machine-button lw-start', '▶');
      if (step === 'open') control('세탁기 문 열기', advance, 'lw-target lw-door-closed', '문 열기');
      if (state.step >= 5 && state.step <= 7) {
        const display = element('div', 'lw-display', step === 'wash' ? '세탁 중' : step === 'open' ? '완료' : '준비');
        scene.append(display);
      }
      if (step === 'wash') {
        const elapsed = performance.now() - state.laundryWashStarted;
        const timer = element('div', 'lw-wash-progress');
        timer.setAttribute('aria-label', '빨래가 돌고 있어요');
        timer.style.setProperty('--lw-wash-time', washTime + 'ms');
        timer.style.setProperty('--lw-wash-delay', -Math.min(washTime, elapsed) + 'ms');
        timer.append(element('span', 'lw-wash-fill'));
        scene.append(timer);
        ctx.after(Math.max(0, washTime - elapsed), () => { ctx.stopEffect(); advance(); });
      }
    }

    if (!done && !pouring) {
      ctx.promptOnce(prompt);
      if (step !== 'wash' && !(step === 'unload' && index === garments.length)) {
        board.append(button('다시 듣기', () => ctx.say(prompt), 'ps-control'));
      }
    }
  };
})();
