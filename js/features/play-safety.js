(function () {
  const phoneKey = 'jaemin-parent-phones-v1';
  const parents = { mom: '엄마', dad: '아빠' };
  const phoneSpeech = {
    mom: { name: '엄마 전화번호', question: '엄마 전화번호는 몇 번이야?' },
    dad: { name: '아빠 전화번호', question: '아빠 전화번호는 몇 번이야?' }
  };
  const spokenDigits = '공 일 이 삼 사 오 육 칠 팔 구'.split(' ');
  const normalizePhone = value => String(value || '').replace(/[ -]/g, '');
  const validPhone = value => /^010\d{8}$/.test(value);
  const readDigits = value => [...value].map(digit => spokenDigits[digit]).join(' ');

  function loadPhones() {
    try {
      const saved = JSON.parse(localStorage.getItem(phoneKey));
      return Object.fromEntries(Object.keys(parents).map(key => [key, validPhone(saved?.[key]) ? saved[key] : '']));
    } catch (_) {
      return { mom: '', dad: '' };
    }
  }

  window.registerParentPhonesFromLink = function () {
    const registration = /^#phone-setup=(010\d{8})\.(010\d{8})$/.exec(location.hash);
    if (!registration) return false;
    try {
      localStorage.setItem(phoneKey, JSON.stringify({ mom: registration[1], dad: registration[2] }));
    } catch (_) {
      return false;
    }
    history.replaceState(history.state, '', '#parent-phone-practice');
    return true;
  };

  window.renderPlayParentPhones = function (ctx) {
    const { board, state, element, button, draw } = ctx;
    const phones = state.phones ??= loadPhones();
    const parent = state.phoneParent ??= (phones.mom || !phones.dad ? 'mom' : 'dad');
    const locked = state.phase === 'reward';
    const number = phones[parent];
    const voice = phoneSpeech[parent];
    board.classList.add('safety-board', 'phone-board');

    function resetPhone() {
      state.phoneCursor = 0;
      state.phonePiece = null;
    }

    if (state.editPhones) {
      const form = element('form', 'phone-form');
      form.appendChild(element('h2', 'ps-question', '보호자 설정'));
      form.appendChild(element('p', '', '전화번호는 이 기기에만 저장돼요.'));
      const fields = Object.entries(parents).map(([key, name]) => {
        const label = element('label', '', name + ' 전화번호');
        const input = element('input');
        input.type = 'tel';
        input.inputMode = 'numeric';
        input.autocomplete = 'off';
        input.maxLength = 13;
        input.value = phones[key];
        label.appendChild(input);
        form.appendChild(label);
        return [key, input];
      });
      const status = element('p', 'safety-status');
      status.setAttribute('role', 'alert');
      const save = element('button', 'ps-primary', '저장');
      save.type = 'submit';
      const cancel = button('돌아가기', () => {
        state.editPhones = false;
        draw();
      }, 'ps-control');
      form.append(status, save, cancel);
      form.addEventListener('submit', event => {
        event.preventDefault();
        const updated = Object.fromEntries(fields.map(([key, input]) => [key, normalizePhone(input.value)]));
        if (!Object.values(updated).some(Boolean) || Object.values(updated).some(value => value && !validPhone(value))) {
          status.textContent = '010으로 시작하는 전화번호 11자리를 입력해 주세요.';
          return;
        }
        try {
          localStorage.setItem(phoneKey, JSON.stringify(updated));
        } catch (_) {
          status.textContent = '이 기기에 전화번호를 저장하지 못했어요.';
          return;
        }
        state.phones = updated;
        state.phoneParent = updated[parent] ? parent : updated.mom ? 'mom' : 'dad';
        state.editPhones = false;
        resetPhone();
        draw();
      });
      board.appendChild(form);
      return;
    }

    const tabs = element('div', 'safety-controls');
    tabs.setAttribute('role', 'group');
    tabs.setAttribute('aria-label', '보호자 선택');
    Object.entries(parents).forEach(([key, name]) => {
      const tab = button(name, () => {
        ctx.say(phoneSpeech[key].name);
        if (key === parent) return;
        state.phoneParent = key;
        state.phase = 'question';
        resetPhone();
        draw();
      }, 'ps-tab');
      tab.setAttribute('aria-pressed', String(key === parent));
      tabs.appendChild(tab);
    });
    if (!locked) tabs.appendChild(button('전화번호 설정', () => {
      state.editPhones = true;
      draw();
    }, 'ps-control'));
    board.append(tabs, element('h2', 'ps-question', voice.name));
    if (!number) {
      board.appendChild(element('p', 'safety-status', '전화번호 설정을 눌러 번호를 먼저 등록해 주세요.'));
      return;
    }

    const cursor = state.phoneCursor || 0;
    const model = [number.slice(0, 3), number.slice(3, 7), number.slice(7)];
    const spokenNumber = model.map(readDigits).join(', ');
    const answer = voice.question + ' ' + spokenNumber + '.';
    tabs.appendChild(button('번호 듣기', () => ctx.say(locked ? answer : voice.name + '. ' + spokenNumber + '.'), 'ps-control'));
    const slots = element('div', 'phone-slots');
    slots.setAttribute('role', 'group');
    slots.setAttribute('aria-label', model.join('-') + ' · 전화번호를 붙이는 곳');
    let position = 0;
    for (const part of model) {
      const group = element('div', 'phone-group');
      for (const digit of part) {
        const index = position++;
        const active = index === cursor && !locked;
        const guide = element('span', 'phone-guide', digit);
        if (active) guide.classList.add('phone-guide--current');
        const slot = active ? button('', () => {
          if (state.phonePiece === index) match();
          else ctx.say(readDigits(digit));
        }, 'phone-slot phone-slot--current') : element('span', 'phone-slot', index < cursor ? digit : '');
        if (active) slot.setAttribute('aria-label', (index + 1) + '번째 자리, ' + readDigits(digit));
        if (index < cursor) slot.classList.add('phone-slot--filled');
        const pair = element('div', 'phone-pair');
        const destination = element('div', 'phone-destination');
        destination.append(guide, slot);
        pair.appendChild(destination);

        if (!locked && index < cursor) {
          const space = element('span', 'phone-piece-space');
          space.setAttribute('aria-hidden', 'true');
          pair.appendChild(space);
        } else if (!locked) {
          const piece = active ? button(digit, () => {
            state.phonePiece = state.phonePiece === index ? null : index;
            piece.setAttribute('aria-pressed', String(state.phonePiece === index));
            ctx.say(readDigits(digit));
          }, 'phone-piece phone-piece--current') : element('span', 'phone-piece', digit);
          piece.dataset.digit = digit;
          piece.dataset.index = index;
          if (active) {
            piece.setAttribute('aria-label', (index + 1) + '번째 조각, ' + readDigits(digit));
            piece.setAttribute('aria-pressed', String(state.phonePiece === index));
            ctx.bindDrag(piece, destination, match);
          }
          pair.appendChild(piece);
        }
        group.appendChild(pair);
      }
      slots.appendChild(group);
    }
    const status = element('p', 'safety-status', locked ? voice.question : '왼쪽부터 한 칸씩 위로 올려요');
    status.setAttribute('role', 'status');
    board.append(slots, status);

    function match() {
      if (!board.isConnected) return;
      state.phonePiece = null;
      state.phoneCursor = cursor + 1;
      if (state.phoneCursor === number.length) ctx.win(answer);
      else {
        ctx.say(readDigits(number[cursor]));
        draw();
      }
    }
  };

  window.renderPlayCrosswalk = function (ctx) {
    const { board, state, element, button, photo, still, draw } = ctx;
    const stage = state.crossStage || 'red';
    const red = stage === 'red' || stage === 'waiting';
    const finished = state.phase === 'reward';
    board.classList.add('safety-board', 'cross-board');
    board.dataset.stage = stage;
    const title = element('h2', 'ps-question', red ? '빨간불' : '초록불');
    const scene = element('div', 'cross-scene');
    scene.appendChild(photo({ image: './images/traffic_game/crosswalk.jpg' }, 'cross-background'));
    const signal = element('div', 'cross-signal');
    signal.setAttribute('aria-hidden', 'true');
    signal.append(element('span', 'cross-lamp cross-lamp--red'), element('span', 'cross-lamp cross-lamp--green'));
    scene.appendChild(signal);
    scene.appendChild(photo({ image: './images/traffic_game/jaemin_walk.png' }, 'cross-walker'));
    const status = element('p', 'safety-status', state.crossFeedback || '신호등을 보고 골라요');
    status.setAttribute('role', 'status');
    board.append(title, scene, status);
    if (finished) return;

    const controls = element('div', 'safety-controls');
    const waiting = stage === 'waiting' || stage === 'crossing';
    const stop = button('멈춰요', () => choose('stop'), 'ps-control cross-stop');
    const walk = button('건너요', () => choose('walk'), 'ps-control cross-walk');
    stop.disabled = walk.disabled = waiting;
    controls.append(stop, walk);
    board.appendChild(controls);
    if (stage === 'waiting') {
      ctx.after(1000, () => {
        state.crossStage = 'green';
        state.crossFeedback = '양쪽을 살피고 건너요';
        draw();
      });
    } else if (stage === 'crossing') {
      ctx.after(still ? 150 : 1450, () => {
        state.crossStage = 'across';
        state.crossFeedback = '안전하게 건넜어요!';
        ctx.win(state.crossFeedback);
      });
    } else ctx.promptOnce(red ? '빨간불' : '초록불');

    function choose(action) {
      if (!board.isConnected || waiting) return;
      if (red && action === 'walk') {
        state.crossFeedback = '빨간불에는 멈춰요';
      } else if (!red && action === 'stop') {
        state.crossFeedback = '초록불이에요. 양쪽을 살피고 건너요';
      } else {
        state.crossStage = red ? 'waiting' : 'crossing';
        state.crossFeedback = red ? '멈춰서 기다려요' : '건너요';
      }
      ctx.say(state.crossFeedback);
      draw();
    }
  };
})();
