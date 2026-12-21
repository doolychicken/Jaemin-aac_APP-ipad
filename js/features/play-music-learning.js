(function () {
  'use strict';

  const notes = [
    ['도', 60, '#ffd4ce'], ['레', 62, '#fce2b5'], ['미', 64, '#fff1a8'], ['파', 65, '#d7ecc3'],
    ['솔', 67, '#c9e8ee'], ['라', 69, '#cfdefb'], ['시', 71, '#e7d7f5'], ['도', 72, '#ffd4ce']
  ];
  const sharps = [['도♯', 61, 1], ['레♯', 63, 2], ['파♯', 66, 4], ['솔♯', 68, 5], ['라♯', 70, 6]];
  const syllables = [
    ['가', '가방'], ['나', '나무'], ['다', '다리'], ['라', '라디오'], ['마', '마늘'], ['바', '바나나'], ['사', '사과'],
    ['아', '아이'], ['자', '자동차'], ['차', '차표'], ['카', '카메라'], ['타', '타조'], ['파', '파도'], ['하', '하늘']
  ];
  const audio = './audio/music_learning/';

  function printLink(ctx, set) {
    const link = ctx.element('a', 'ml-print', '동그란 스티커 인쇄');
    link.href = './sentence-cards-print.html?set=' + set;
    link.target = '_blank';
    link.rel = 'noopener';
    return link;
  }

  window.renderPianoKeys = function (ctx) {
    const { board, element, button } = ctx;
    board.classList.add('ml-board');
    const keyboard = element('div', 'ml-keyboard');
    keyboard.setAttribute('role', 'group');
    keyboard.setAttribute('aria-label', '피아노 건반');
    const status = element('p', 'ml-status', '건반을 눌러요');
    status.setAttribute('role', 'status');
    const pressed = new WeakMap();

    function key(label, midi, className, color) {
      const name = midi === 72 ? '높은 도' : label;
      const control = button('', () => {
        ctx.playEffect(audio + 'piano-' + midi + '.wav', .68, { intentional: true });
        status.textContent = name;
        clearTimeout(pressed.get(control));
        control.classList.add('ml-playing');
        pressed.set(control, setTimeout(() => control.classList.remove('ml-playing'), 220));
      }, className);
      control.dataset.pianoNote = String(midi);
      control.setAttribute('aria-label', name);
      if (color) {
        const sticker = element('strong', 'ml-sticker', label);
        sticker.style.setProperty('--ml-color', color);
        control.append(sticker);
      }
      return control;
    }

    const whites = element('div', 'ml-white-keys');
    for (const [label, midi, color] of notes) whites.append(key(label, midi, 'ml-key ml-white', color));
    keyboard.append(whites);
    for (const [label, midi, offset] of sharps) {
      const black = key(label, midi, 'ml-key ml-black');
      black.style.setProperty('--ml-left', offset * 12.5 + '%');
      keyboard.append(black);
    }
    board.append(keyboard, status, printLink(ctx, 'piano'));
  };

  window.renderHangulSongs = function (ctx) {
    const { board, element, button } = ctx;
    board.classList.add('ml-board');
    const cards = element('div', 'ml-letter-keys');
    const status = element('p', 'ml-status', '글자를 누르면 노래가 나와요');
    status.setAttribute('role', 'status');
    let playing;
    let reset;
    function clear() {
      clearTimeout(reset);
      playing?.classList.remove('ml-playing');
      playing = null;
    }
    syllables.forEach(([syllable, word], index) => {
      const card = button('', () => {
        clear();
        ctx.playEffect(audio + 'hangul-' + (index + 1) + '.wav', .78, { intentional: true });
        playing = card;
        card.classList.add('ml-playing');
        status.textContent = syllable + ' · ' + word;
        reset = setTimeout(clear, 4850);
      }, 'ml-letter');
      card.dataset.hangulSong = String(index + 1);
      const sticker = element('strong', 'ml-sticker', syllable);
      sticker.style.setProperty('--ml-color', notes[index % notes.length][2]);
      card.append(sticker, element('span', 'ml-word', word));
      cards.append(card);
    });
    const controls = element('div', 'ml-controls');
    controls.append(button('노래 멈추기', () => {
      ctx.stopEffect();
      clear();
      status.textContent = '글자를 누르면 노래가 나와요';
    }), printLink(ctx, 'hangul'));
    board.append(cards, status, controls);
  };
})();
