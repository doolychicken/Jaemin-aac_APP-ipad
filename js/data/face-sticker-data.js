/* Cartoon face pieces share a transparent image sheet. */
(function () {
  'use strict';

  const assets = './images/face_sticker_book/';
  const room = assets + 'blank-face.webp';
  const cover = assets + 'cover.webp';
  const boyRoom = './images/face_game/jaemin_face_complete.png';
  const boyWavy = assets + 'photo-boy-wavy.webp';
  const girlRoom = assets + 'photo-girl-background.webp';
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

  function portraitBounds([x, y, w, h], [imageWidth, imageHeight]) {
    const scale = Math.min(width / imageWidth, height / imageHeight);
    const left = (width - imageWidth * scale) / 2;
    const top = (height - imageHeight * scale) / 2;
    return [(left + x * scale) / width, (top + y * scale) / height, w * scale / width, h * scale / height];
  }
  function photoPart(piece, image, sheet, crop) {
    return { ...piece, image, sheet, crop, target: portraitBounds(crop, sheet), photoMatch: true };
  }
  const boySheet = [768, 768];
  function boyAccessory(part, crop, bounds) {
    return { ...part, image: assets + 'photo-face-stickers.webp', sheet: [1920, 900], crop,
      target: portraitBounds(bounds, boySheet) };
  }
  const boyCrops = [
    [196, 344, 369, 83], [192, 293, 378, 61], [320, 401, 129, 104],
    [311, 497, 145, 82], [103, 410, 104, 152], [553, 408, 99, 155]
  ];
  const photoFeatures = features.map((piece, index) => photoPart(piece, boyRoom, boySheet, boyCrops[index]));
  const photoStraight = photoPart(straight, boyRoom, boySheet, [113, 66, 527, 249]);
  const photoWavy = photoPart(wavy, boyWavy, boySheet, [113, 66, 527, 249]);
  const photoGlasses = boyAccessory(glasses, [0, 600, 469, 167], [190, 337, 391, 108]);
  const photoHat = boyAccessory(hat, [480, 600, 349, 238], [119, 54, 530, 199]);

  // The girl's photo cards use the portrait itself, without replacing the face.
  function portraitSticker(image, sheet, id, label, crop, [x, y, w, h], positionCue, previewScale = 1) {
    return {
      id, label, crop, image: assets + image, sheet,
      target: [x / width, y / height, w / width, h / height], fit: true, positionCue, previewScale
    };
  }
  const girlFeature = portraitSticker.bind(null, 'photo-girl-features.webp', [1774, 887]);
  const girlCrops = [
    [555, 465, 336, 62], [545, 407, 349, 53], [655, 529, 134, 101],
    [627, 646, 199, 64], [447, 454, 90, 183], [908, 454, 89, 183]
  ];
  const girlFeatures = [
    { ...girlFeature('long-hair', '머리', [39, 10, 367, 444], [387, 118, 656, 791], '머리 위'), photoMatch: true },
    ...features.map((piece, index) => photoPart(piece, girlRoom, [width, height], girlCrops[index]))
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
        pieces: [straight, ...features, glasses, hat] },
      { id: 'wavyHair', title: '물결 머리 얼굴', subtitle: '물결 머리에 안경과 모자를 씌워요.',
        pieces: [wavy, ...features, glasses, hat] },
      { id: 'photoShortHair', title: '실물 사진 · 짧은 머리', subtitle: '사진 속 얼굴을 맞춰요.',
        room: boyRoom, thumbnail: boyRoom, squarePortrait: true,
        pieces: [photoStraight, ...photoFeatures, photoGlasses, photoHat] },
      { id: 'photoWavyHair', title: '실물 사진 · 물결 머리', subtitle: '물결 머리 사진으로 꾸며요.',
        room: boyRoom, squarePortrait: true, hairOverlay: boyWavy,
        pieces: [photoWavy, ...photoFeatures, photoGlasses, photoHat] },
      { id: 'photoGirl', title: '실물 여자아이', subtitle: '얼굴을 맞추고 장신구를 붙여요.',
        room: girlRoom, thumbnail: girlRoom, pieces: [...girlFeatures, ...girlAccessories] }
    ],
    completeMessage: '얼굴 꾸미기를 완성했어요!'
  });
})();
