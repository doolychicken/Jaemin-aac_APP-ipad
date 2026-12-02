(function () {
  const stageNames = ['place', 'button', 'filling', 'give', 'drinking'];
  const prompts = [
    '정수기 아래에 컵을 놓아요',
    '물방울 버튼을 눌러요',
    '물이 차고 있어요',
    '물컵을 아이에게 주세요',
    '물을 마셔요'
  ];
  const cup = {
    image: './images/home_books/kitchen-tools-v2.png',
    sheet: [1536, 1024],
    crop: [131, 77, 241, 394]
  };
  const purifier = { book: 'kitchen', piece: 'purifier' };
  const waiting = { image: './images/play_household/receive-water.png' };
  const drinking = { image: './images/play_household/drink-water.png' };
  const pourMs = 1800;
  const sipMs = 1600;

  window.renderPlayWaterSteps = function (ctx) {
    const { state, board, element, button, photo } = ctx;
    const step = state.step;
    const complete = state.phase === 'reward';
    board.classList.add('ws-board');
    board.classList.toggle('ws-still', ctx.settings.motion === 'still');
    board.dataset.waterPhase = complete ? 'complete' : stageNames[step];
    board.style.setProperty('--ws-pour-time', pourMs + 'ms');
    board.style.setProperty('--ws-sip-time', sipMs + 'ms');
    const instruction = element('h2', 'ws-heading', complete ? '물을 마셨어요!' : prompts[step]);
    instruction.setAttribute('role', 'status');
    board.append(instruction);

    function changeStep(next) {
      if (!board.isConnected) return;
      state.step = next;
      state.waterSelected = false;
      if (next === 2 || next === 4) state.waterEffectStart = performance.now();
      ctx.draw();
    }

    function finishEffect(duration, action) {
      const elapsed = Math.min(duration, performance.now() - state.waterEffectStart);
      board.style.setProperty('--ws-effect-delay', -elapsed + 'ms');
      ctx.after(duration - elapsed, action);
    }

    function cupArt(filled = false) {
      const art = element('span', 'ws-cup-art');
      art.setAttribute('aria-hidden', 'true');
      art.append(photo(cup, 'ws-glass'));
      if (filled) art.append(element('span', 'ws-cup-water'));
      return art;
    }

    const scene = element('div', 'ws-scene');
    const counter = element('div', 'ws-counter');
    const machine = element('div', 'ws-machine-frame');
    machine.append(photo(purifier, 'ws-machine'));
    counter.append(machine);

    const place = button('', () => {
      if (state.waterSelected) changeStep(1);
    }, 'ws-cup-target');
    place.setAttribute('aria-label', '정수기 아래 컵 놓는 자리');
    place.append(cupArt());
    if (step === 0) machine.append(place);

    const release = button('', () => {
      if (state.step !== 1 || !board.isConnected) return;
      ctx.playEffect('./audio/watersound.mp3', 0.35);
      changeStep(2);
    }, 'ws-release');
    release.setAttribute('aria-label', '물방울 출수 버튼');
    release.disabled = step !== 1;
    release.append(element('span', 'ws-droplet'));
    machine.append(release);
    if (step === 1 || step === 2) {
      const docked = element('div', 'ws-docked-cup');
      docked.append(cupArt(step === 2));
      machine.append(docked);
    }
    if (step === 2) {
      const stream = element('span', 'ws-stream');
      stream.setAttribute('aria-hidden', 'true');
      machine.append(stream);
      finishEffect(pourMs, () => {
        ctx.stopEffect();
        changeStep(3);
      });
    }

    const receiver = element('div', 'ws-receiver');
    const portrait = element('div', 'ws-portrait');
    portrait.append(photo(waiting, 'ws-child ws-waiting'), photo(drinking, 'ws-child ws-drinking'));
    receiver.append(portrait);
    const hand = button('', () => {
      if (state.waterSelected) changeStep(4);
    }, 'ws-hand-target');
    hand.setAttribute('aria-label', '아이에게 물컵 건네기');
    if (step === 3) receiver.append(hand);
    if (step === 4 && !complete) {
      const transfer = element('span', 'ws-transfer');
      transfer.append(cupArt(true));
      portrait.append(transfer);
      finishEffect(sipMs, () => ctx.win('물을 마셨어요!'));
    }

    if (step === 0 || step === 3) {
      const full = step === 3;
      const target = full ? hand : place;
      const source = button('', () => {
        state.waterSelected = !state.waterSelected;
        markSelection();
        if (state.waterSelected && source.matches(':focus-visible')) target.focus({ preventScroll: true });
      }, 'ws-cup-button ' + (full ? 'ws-full-cup' : 'ws-empty-cup'));
      source.setAttribute('aria-label', full ? '물이 든 컵' : '빈 컵');
      source.append(cupArt(full));
      function markSelection() {
        source.setAttribute('aria-pressed', String(!!state.waterSelected));
        target.classList.toggle('ws-tap-ready', !!state.waterSelected);
      }
      markSelection();
      ctx.bindDrag(source, target, () => changeStep(full ? 4 : 1));
      (full ? machine : counter).append(source);
    }

    scene.append(counter, receiver);
    board.append(scene);
    if ([0, 1, 3].includes(step)) ctx.promptOnce(prompts[step]);
  };
})();
