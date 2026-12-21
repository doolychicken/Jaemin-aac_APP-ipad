(function () {
  'use strict';

  const picture = new URLSearchParams(location.search).get('set') === 'picture';
  const title = picture ? '그림 문장 카드' : '사진 문장 카드';
  const filename = picture ? '02_picture_cards_A4.jpg' : '01_photo_cards_A4.jpg';
  const url = './images/play_sentences/print/' + filename;
  const sheet = document.getElementById('cardSheet');
  const save = document.getElementById('saveFile');
  const print = document.getElementById('printButton');
  const status = document.getElementById('printStatus');

  document.title = title;
  document.getElementById('printTitle').textContent = title;
  document.getElementById(picture ? 'pictureSet' : 'photoSet').setAttribute('aria-current', 'page');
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
