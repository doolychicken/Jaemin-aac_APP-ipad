/* Picture and word matching for the body, using the shared sticker interaction. */
(function () {
  'use strict';

  const images = './images/body_sticker_game/';
  const room = images + 'body-parts.webp';
  const back = images + 'body-back.webp';
  const headAndFace = images + 'body-head-face.webp';
  const width = 1448;
  const height = 1086;
  function namedPart(id, label, target, nameLabelX, image, sheet, crop) {
    return {
      id, label, image, sheet, crop,
      target: target.map((value, index) => value / (index % 2 ? 458 : 610)),
      nameLabelX: nameLabelX / 610, fit: true
    };
  }
  // Drop bounds are independent of the close-up picture shown on the card.
  function part(id, label, [x, y, w, h], target, nameLabelX, image = room) {
    const px = value => Math.round(value * width / 610);
    const py = value => Math.round(value * height / 458);
    return namedPart(id, label, target, nameLabelX, image, [width, height],
      [px(x), py(y), px(x + w) - px(x), py(y + h) - py(y)]);
  }

  window.STICKER_BOOKS.push({
    id: 'body',
    nav: 'stickerBody',
    label: '몸',
    title: '신체 이름 맞추기',
    heading: '몸의 이름을 알아봐요',
    description: '몸의 앞모습과 뒤모습에 이름을 붙여요.',
    storageKey: 'jaemin-body-stickers-v1',
    width, height, room, empty: room,
    dropMinimum: 42, dropPadding: 0,
    chapters: [{
      id: 'parts',
      title: '앞모습',
      subtitle: '머리와 얼굴을 구분하고 몸에 이름을 붙여요.',
      nextChapter: 'back',
      pieces: [
        namedPart('head', '머리', [226, 3, 149, 82], 135, headAndFace, [1024, 512], [0, 0, 480, 347]),
        part('arm', '팔', [179, 180, 67, 57], [199, 179, 54, 36], 101),
        part('hand', '손', [408, 218, 55, 58], [414, 226, 43, 43], 510),
        part('belly', '배', [250, 195, 101, 55], [268, 194, 64, 24], 459),
        part('belly-button', '배꼽', [281, 229, 41, 24], [285, 234, 32, 14], 102),
        part('leg', '다리', [231, 332, 57, 106], [244, 354, 34, 48], 136),
        part('foot', '발', [321, 407, 68, 48], [330, 421, 50, 29], 459),
        namedPart('face', '얼굴', [251, 77, 106, 63], 455, headAndFace, [1024, 512], [512, 0, 480, 431])
      ]
    }, {
      id: 'back',
      title: '뒤모습',
      subtitle: '반바지 뒤쪽에서 엉덩이 자리를 찾아요.',
      room: back,
      pieces: [
        part('bottom', '엉덩이', [243, 247, 118, 65], [251, 267, 101, 41], 465, back)
      ]
    }],
    completeMessage: '몸의 이름을 모두 찾았어요!'
  });
})();
