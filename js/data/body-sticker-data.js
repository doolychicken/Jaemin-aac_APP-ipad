/* Picture and word matching for the body, using the shared sticker interaction. */
(function () {
  'use strict';

  const room = './images/body_sticker_game/body-parts.webp';
  const width = 1448;
  const height = 1086;
  // Drop bounds are independent of the close-up picture shown on the card.
  function part(id, label, [x, y, w, h], target, nameLabelX) {
    const px = value => Math.round(value * width / 610);
    const py = value => Math.round(value * height / 458);
    return {
      id, label, image: room, sheet: [width, height],
      crop: [px(x), py(y), px(x + w) - px(x), py(y + h) - py(y)],
      target: target.map((value, index) => value / (index % 2 ? 458 : 610)),
      nameLabelX: nameLabelX / 610, fit: true
    };
  }

  window.STICKER_BOOKS.push({
    id: 'body',
    nav: 'stickerBody',
    label: '몸',
    title: '신체 이름 맞추기',
    heading: '몸의 이름을 알아봐요',
    description: '머리, 팔, 다리, 배, 배꼽, 손, 발을 찾아 붙여요.',
    storageKey: 'jaemin-body-stickers-v1',
    width, height, room, empty: room,
    dropMinimum: 42, dropPadding: 0,
    chapters: [{
      id: 'parts',
      title: '몸의 이름 붙이기',
      subtitle: '그림 카드를 몸에서 같은 곳에 놓아요.',
      pieces: [
        part('head', '머리', [224, 1, 151, 145], [254, 25, 95, 70], 135),
        part('arm', '팔', [179, 180, 67, 57], [199, 179, 54, 36], 101),
        part('hand', '손', [408, 218, 55, 58], [414, 226, 43, 43], 510),
        part('belly', '배', [250, 195, 101, 55], [268, 194, 64, 24], 459),
        part('belly-button', '배꼽', [281, 229, 41, 24], [285, 234, 32, 14], 102),
        part('leg', '다리', [231, 332, 57, 106], [244, 354, 34, 48], 136),
        part('foot', '발', [321, 407, 68, 48], [330, 421, 50, 29], 459)
      ]
    }],
    completeMessage: '몸의 이름을 모두 찾았어요!'
  });
})();
