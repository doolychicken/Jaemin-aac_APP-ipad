(function () {
  'use strict';

  const sets = new Map([
    ['photo', ['사진 문장 카드', '01_photo_cards_A4.jpg']],
    ['picture', ['그림 문장 카드', '02_picture_cards_A4.jpg']],
    ['food', ['먹고 싶은 음식 카드', '03_food_choice_cards_A4.jpg']],
    ['piano', ['피아노 계이름 스티커', '04_piano_stickers_A4.jpg']],
    ['hangul', ['한글 동그라미 스티커', '05_hangul_stickers_A4.jpg']],
    ['numbers', ['숫자 스티커 1–10 · 3세트', '07_number_1-10_3sets_A4.jpg']]
  ]);
  const requested = new URLSearchParams(location.search).get('set');
  const set = sets.has(requested) ? requested : 'photo';
  const [title, filename] = sets.get(set);
  const url = './images/play_sentences/print/' + filename;
  const sheet = document.getElementById('cardSheet');
  const save = document.getElementById('saveFile');
  const print = document.getElementById('printButton');
  const status = document.getElementById('printStatus');

  document.title = title;
  document.getElementById('printTitle').textContent = title;
  document.getElementById(set + 'Set').setAttribute('aria-current', 'page');
  save.href = url;
  save.download = filename;
  print.addEventListener('click', () => window.print());
  sheet.addEventListener('load', () => { print.disabled = false; });
  sheet.addEventListener('error', () => {
    status.hidden = false;
    status.textContent = '카드 이미지를 불러오지 못했어요. 화면을 다시 열어 주세요.';
  });
  sheet.src = url;
})();
