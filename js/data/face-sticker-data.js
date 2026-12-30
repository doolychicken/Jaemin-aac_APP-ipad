/* Cartoon face pieces share a transparent image sheet. */
(function () {
  'use strict';

  const assets = './images/face_sticker_book/';
  const room = assets + 'blank-face.webp';
  const cover = assets + 'cover.webp';
  const photoRoom = assets + 'photo-face-background.webp';
  const girlRoom = assets + 'photo-girl-background.webp';
  const girlBlank = assets + 'photo-girl-blank.webp';
  const width = 1448;
  const height = 1086;
  // Positions are measured on a 610 × 458 preview of the face background.
  function sticker(id, label, crop, [x, y, w, h], positionCue) {
    return {
      id, label, image: assets + 'stickers.webp', sheet: [1448, 1086], crop,
      target: [x / 610, y / 458, w / 610, h / 458], fit: true, positionCue
    };
  }

  const features = [
    sticker('eyes', '눈', [62, 67, 387, 173], [197, 224, 212, 78], '눈 자리'),
    sticker('brows', '눈썹', [534, 98, 382, 75], [203, 192, 200, 32], '눈 위'),
    sticker('nose', '코', [1113, 66, 178, 176], [275, 274, 55, 53], '얼굴 가운데'),
    sticker('mouth', '입', [97, 332, 319, 182], [245, 335, 116, 54], '코 아래'),
    sticker('left-ear', '왼쪽 귀', [628, 295, 166, 228], [89, 232, 60, 89], '얼굴 왼쪽'),
    sticker('right-ear', '오른쪽 귀', [1131, 295, 166, 228], [459, 232, 60, 89], '얼굴 오른쪽')
  ];
  const glasses = sticker('glasses', '안경', [975, 596, 450, 192], [170, 212, 268, 101], '눈 위에 씌워요');
  const hat = sticker('hat', '모자', [66, 823, 365, 244], [139, 6, 329, 159], '머리 위에 씌워요');
  const straight = { ...sticker('straight-hair', '짧은 머리', [45, 563, 407, 236], [115, 53, 377, 184], '머리 위'), behind: true };
  const wavy = { ...sticker('wavy-hair', '물결 머리', [501, 549, 433, 250], [103, 42, 399, 183], '머리 위'), behind: true };

  function photoSticker(part, crop, [x, y, w, h]) {
    return {
      ...part, image: assets + 'photo-face-stickers.webp', sheet: [1920, 900], crop,
      target: [x / 610, y / 458, w / 610, h / 458]
    };
  }
  const photoGeometry = [
    [[0, 0, 446, 149], [217, 155, 176, 53]],
    [[480, 0, 465, 82], [211, 135, 187, 27]],
    [[960, 0, 259, 230], [276, 177, 58, 69]],
    [[1440, 0, 393, 204], [249, 252, 111, 50]],
    [[0, 300, 167, 240], [150, 174, 45, 81]],
    [[480, 300, 164, 240], [414, 174, 45, 81]]
  ];
  const photoFeatures = features.map((part, index) => photoSticker(part, ...photoGeometry[index]));
  const photoStraight = photoSticker(straight, [960, 300, 407, 277], [171, 33, 268, 119]);
  const photoWavy = photoSticker(wavy, [1440, 300, 434, 275], [166, 26, 277, 122]);
  const photoGlasses = photoSticker(glasses, [0, 600, 469, 167], [191, 146, 227, 79]);
  const photoHat = photoSticker(hat, [480, 600, 349, 238], [174, 4, 262, 128]);

  // The girl's stickers and portrait use the same placement coordinates.
  function portraitSticker(image, sheet, id, label, crop, [x, y, w, h], positionCue, previewScale = 1) {
    return {
      id, label, crop, image: assets + image, sheet,
      target: [x / width, y / height, w / width, h / height], fit: true, positionCue, previewScale
    };
  }
  const girlFeature = portraitSticker.bind(null, 'photo-girl-features.webp', [1774, 887]);
  const girlFeatures = [
    girlFeature('eyes', '눈', [453, 171, 428, 112], [555, 460, 327, 84], '눈 자리'),
    girlFeature('brows', '눈썹', [887, 616, 448, 87], [553, 407, 332, 60], '눈 위'),
    girlFeature('nose', '코', [966, 112, 286, 260], [656, 517, 124, 113], '얼굴 가운데'),
    girlFeature('mouth', '입', [1353, 152, 400, 167], [620, 638, 194, 70], '코 아래'),
    girlFeature('left-ear', '왼쪽 귀', [96, 477, 229, 385], [438, 464, 95, 176], '얼굴 왼쪽'),
    girlFeature('right-ear', '오른쪽 귀', [547, 477, 241, 385], [905, 463, 94, 176], '얼굴 오른쪽'),
    { ...girlFeature('long-hair', '머리', [39, 10, 367, 444], [387, 118, 656, 791], '머리 위'), behind: true }
  ];
  const accessory = portraitSticker.bind(null, 'photo-girl-accessories.webp', [1536, 1024]);
  const girlAccessories = [
    accessory('headband', '머리띠', [38, 553, 433, 423], [481, 119, 481, 240], '머리 위'),
    accessory('hairpin', '머리핀', [1084, 150, 387, 196], [848, 351, 124, 63], '머리 옆', 2),
    accessory('left-earring', '귀걸이', [183, 151, 151, 239], [486, 602, 40, 65], '화면 왼쪽 귀', 4),
    accessory('right-earring', '귀걸이', [692, 151, 151, 239], [910, 601, 40, 65], '화면 오른쪽 귀', 4),
    accessory('necklace', '목걸이', [560, 581, 415, 382], [560, 814, 327, 184], '목 아래')
  ];

  window.STICKER_BOOKS.push({
    id: 'face',
    nav: 'stickerFace',
    label: '얼굴',
    title: '얼굴 스티커북',
    heading: '얼굴 꾸미기',
    description: '눈·코·입을 붙이고 머리와 안경, 모자로 꾸며요.',
    storageKey: 'jaemin-face-stickers-v1',
    preservePlacedOnReorder: true,
    width, height, room, empty: room, cover,
    chapterMenus: [
      { id: 'cartoon', title: '만화 얼굴', chapters: ['shortHair', 'wavyHair'] },
      { id: 'photoBoy', title: '실물 남자아이', chapters: ['photoShortHair', 'photoWavyHair'] },
      { id: 'photoGirl', title: '실물 여자아이', chapters: ['photoGirl'] }
    ],
    chapters: [
      { id: 'shortHair', title: '짧은 머리 얼굴', subtitle: '짧은 머리에 안경과 모자를 씌워요.',
        startingPiece: straight.id, pieces: [...features, straight, glasses, hat] },
      { id: 'wavyHair', title: '물결 머리 얼굴', subtitle: '물결 머리에 안경과 모자를 씌워요.',
        startingPiece: wavy.id, pieces: [...features, wavy, glasses, hat] },
      { id: 'photoShortHair', title: '실물 사진 · 짧은 머리', subtitle: '사진 속 얼굴을 완성해요.', room: photoRoom,
        startingPiece: photoStraight.id, pieces: [...photoFeatures, photoStraight, photoGlasses, photoHat] },
      { id: 'photoWavyHair', title: '실물 사진 · 물결 머리', subtitle: '물결 머리 사진으로 꾸며요.', room: photoRoom,
        startingPiece: photoWavy.id, pieces: [...photoFeatures, photoWavy, photoGlasses, photoHat] },
      { id: 'photoGirl', title: '실물 여자아이', subtitle: '얼굴을 맞추고 장신구를 붙여요.',
        room: girlBlank, thumbnail: girlRoom, pieces: [...girlFeatures, ...girlAccessories],
        completedPortrait: { image: girlRoom, parts: girlFeatures.map(piece => piece.id) } }
    ],
    completeMessage: '얼굴 꾸미기를 완성했어요!'
  });
})();
