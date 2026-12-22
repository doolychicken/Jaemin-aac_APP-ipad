(function () {
  'use strict';

  const images = './images/play_appliances/';
  const living = piece => ({ book: 'living', piece });
  const poses = {
    waiting: [229, 1, 211, 616],
    aiming: [824, 1, 278, 616],
    cool: [109, 623, 379, 631],
    dancing: [722, 640, 319, 614]
  };
  const cartoon = [
    [43, 0, 787, 879],
    [955, 8, 758, 871]
  ];
  const lessons = [
    { id: 'fan', name: '선풍기', press: '선풍기 버튼을 눌러요', result: '선풍기 바람이 시원해요!' },
    { id: 'aircon', name: '에어컨', remote: 'acremote', pick: '에어컨 리모컨을 집어요',
      aim: '리모컨을 에어컨 쪽으로 향해요', press: '리모컨 전원 버튼을 눌러요', result: '에어컨 바람이 시원해요!' },
    { id: 'tv', name: '텔레비전', remote: 'remote', pick: '텔레비전 리모컨을 집어요',
      aim: '리모컨을 텔레비전 쪽으로 향해요', press: '리모컨 전원 버튼을 눌러요', result: '텔레비전에서 만화가 나와요!' }
  ];

  window.renderPlayAppliances = function (ctx) {
    const { state, board, element, button, photo } = ctx;
    const lesson = lessons[state.round];
    const { id, remote } = lesson;
    const turnedOn = state.step >= 3;
    const reacting = state.step >= 4;
    const complete = state.phase === 'reward';
    const instruction = turnedOn ? lesson.result : remote && state.step < 2
      ? [lesson.pick, lesson.aim][state.step] : lesson.press;

    board.classList.add('ap-board');
    board.dataset.appliance = id;
    board.dataset.step = state.step;
    const heading = element('h2', 'ap-heading', instruction);
    heading.setAttribute('role', 'status');
    const scene = element('div', 'ap-scene');
    scene.setAttribute('role', 'group');
    scene.setAttribute('aria-label', lesson.name + ' 켜기');
    scene.classList.toggle('ap-on', turnedOn);
    scene.classList.toggle('ap-reacting', reacting);
    board.append(heading, scene);

    function moveTo(step) {
      if (!board.isConnected || complete) return;
      state.step = step;
      ctx.draw();
    }
    function tap(label, action, classes) {
      const control = button('', action, classes);
      control.setAttribute('aria-label', label);
      return control;
    }
    function object(piece, classes) {
      const item = photo(living(piece), 'ap-object ' + classes);
      scene.append(item);
      return item;
    }
    function turnOn() {
      if (!board.isConnected || turnedOn) return;
      state.applianceStarted = performance.now();
      ctx.playEffect(id === 'tv' ? './audio/effects/appliance-cartoon.wav' : './audio/effects/appliance-breeze.wav',
        id === 'tv' ? 0.42 : 0.25);
      moveTo(3);
    }

    object('sofa', 'ap-sofa');
    if (id === 'tv') object('console', 'ap-console');
    object(id, 'ap-device');
    if (remote) object('table', 'ap-table');

    if (id === 'tv' && turnedOn) {
      const screen = element('div', 'ap-cartoon');
      screen.setAttribute('role', 'img');
      screen.setAttribute('aria-label', '개구리와 병아리가 춤추는 만화');
      screen.append(element('span', 'ap-cloud'), element('span', 'ap-cloud ap-cloud--small'));
      cartoon.forEach((crop, index) => {
        screen.append(photo({ image: images + 'cartoon-friends.webp', sheet: [1774, 887], crop },
          'ap-cartoon-friend ap-cartoon-friend--' + index));
      });
      scene.append(screen);
    } else if (id === 'aircon') {
      const display = element('span', 'ap-temperature', turnedOn ? '23°' : '');
      display.setAttribute('aria-hidden', 'true');
      scene.append(display);
    }
    if (turnedOn && id !== 'tv') {
      const breeze = element('div', 'ap-breeze');
      breeze.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 4; i++) breeze.append(element('span', 'ap-air-line'));
      scene.append(breeze);
      if (id === 'fan') scene.append(element('span', 'ap-spinning-fan'));
    }

    const pose = reacting ? (id === 'tv' ? 'dancing' : 'cool')
      : remote && state.step >= 2 ? 'aiming' : 'waiting';
    scene.append(photo({ image: images + 'child-poses.webp', sheet: [1254, 1254], crop: poses[pose] },
      'ap-object ap-child ap-child--' + pose));

    if (remote && !reacting) {
      if (state.step === 0) {
        const pick = tap(lesson.name + ' 리모컨 집기', () => moveTo(1), 'ap-pick ap-active');
        pick.append(photo(living(remote), 'ap-remote'));
        scene.append(pick);
      } else if (state.step === 1) {
        const aim = tap(lesson.name + ' 쪽으로 리모컨 향하기', () => moveTo(2), 'ap-device-target ap-active');
        const held = tap('손에 든 리모컨', () => aim.focus(), 'ap-held ap-held--ready ap-active');
        held.append(photo(living(remote), 'ap-remote'));
        ctx.bindDrag(held, aim, () => moveTo(2));
        scene.append(aim, held);
      } else {
        const held = element('span', 'ap-held ap-held--aiming');
        held.append(photo(living(remote), 'ap-remote'));
        scene.append(held);
        if (!turnedOn) {
          const heldPower = tap('손에 든 리모컨 전원 버튼', turnOn, 'ap-held-power ap-active');
          scene.append(heldPower);
          const closeup = element('div', 'ap-closeup');
          closeup.append(photo(living(remote), 'ap-remote'));
          const power = tap('리모컨 전원 버튼', turnOn, 'ap-remote-power ap-active');
          power.append(element('span', 'ap-power-icon', '⏻'));
          closeup.append(power);
          scene.append(closeup);
        } else {
          const signal = element('span', 'ap-signal');
          signal.setAttribute('aria-hidden', 'true');
          scene.append(signal);
        }
      }
    } else if (id === 'fan' && !turnedOn) {
      const power = tap('선풍기 전원 버튼', turnOn, 'ap-fan-power ap-active');
      power.append(element('span', 'ap-power-icon', '⏻'));
      scene.append(power);
    }

    if (!turnedOn) {
      ctx.promptOnce(instruction);
      const listen = button('다시 듣기', () => ctx.say(instruction), 'ps-control ap-listen');
      board.append(listen);
    } else if (!complete) {
      const elapsed = performance.now() - state.applianceStarted;
      if (!reacting) {
        ctx.after(Math.max(0, 750 - elapsed), () => moveTo(4));
      } else {
        if (id !== 'tv') ctx.promptOnce(lesson.result);
        ctx.after(Math.max(0, (id === 'tv' ? 5250 : 3600) - elapsed), () => ctx.win(id === 'tv' ? lesson.result : ''));
      }
    }
  };
})();
