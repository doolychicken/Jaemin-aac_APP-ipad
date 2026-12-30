/* Entryway and laundry scenes. All placement coordinates are relative to the room photo. */
(function () {
  const images = './images/home_storage/';
  const roomSize = { width: 1448, height: 1086 };

  function book(id, label, nav, scene, chapter, zones, completeMessage) {
    const room = images + scene;
    return {
      id, label, nav, title: label + ' 스티커북', heading: chapter.title,
      description: chapter.subtitle, storageKey: 'jaemin-' + id + '-stickers-v1',
      ...roomSize, room, empty: room, chapters: [chapter], sharedStorage: zones, completeMessage
    };
  }

  function shoe(bookId, id, stickerId, center, bottom, height, positionCue) {
    const source = window.STICKER_BOOKS.find(book => book.id === bookId);
    const { label, image, sheet, crop } = source.chapters.find(chapter => chapter.id === 'items')
      .pieces.find(piece => piece.id === id);
    const width = height * roomSize.height / roomSize.width * crop[2] / crop[3];
    return { id: stickerId, label, image, sheet, crop, target: [center - width / 2, bottom - height, width, height], positionCue };
  }

  function laundry(id, label, crop, target, positionCue) {
    return { id, label, image: images + 'laundry-items.webp', sheet: [1536, 1024], crop, target, positionCue };
  }

  window.STICKER_BOOKS.push(
    book('shoe-cabinet', '신발장', 'stickerShoeCabinet', 'shoe-cabinet.webp', {
      id: 'items',
      title: '신발 정리하기',
      subtitle: '운동화, 구두, 샌들과 슬리퍼를 칸에 놓아요',
      pieces: [
        shoe('kidswardrobe', 'shoes', 'velcro-sneakers', .31, .325, .185, '운동화 칸'),
        shoe('wardrobe', 'white-sneakers', 'white-sneakers', .69, .325, .185, '운동화 칸'),
        shoe('wardrobe', 'shoes', 'black-dress-shoes', .31, .589, .166, '구두 칸'),
        shoe('momwardrobe', 'pumps', 'pumps', .69, .589, .167, '구두 칸'),
        shoe('kidswardrobe', 'sandals', 'sandals', .31, .872, .160, '샌들·슬리퍼 칸'),
        shoe('momwardrobe', 'slippers', 'slippers', .69, .872, .173, '샌들·슬리퍼 칸')
      ]
    }, [
      { id: 'sneakers', label: '운동화 칸', bounds: [.09, .10, .82, .23], target: [.5, .127] },
      { id: 'dress-shoes', label: '구두 칸', bounds: [.09, .37, .82, .223], target: [.5, .402] },
      { id: 'sandals', label: '샌들·슬리퍼 칸', bounds: [.09, .63, .82, .25], target: [.5, .667] }
    ], '신발을 모두 정리했어요!'),
    { ...book('utility-room', '다용도실', 'stickerUtilityRoom', 'utility-room.webp', {
      id: 'items',
      title: '빨래 준비하기',
      subtitle: '빨랫감은 세탁기에, 세탁용품은 선반에 놓아요',
      pieces: [
        laundry('laundry', '빨랫감', [512, 530, 507, 484], [.274, .568, .143, .181], '세탁기 안'),
        laundry('detergent', '세탁 세제', [108, 15, 322, 495], [.649, .143, .093, .176], '세탁용품 칸'),
        laundry('softener', '섬유유연제', [634, 12, 255, 499], [.796, .154, .079, .165], '세탁용품 칸'),
        laundry('towels', '접은 수건', [1018, 106, 515, 373], [.204, .063, .171, .161], '수건 선반'),
        laundry('basket', '빨래 바구니', [5, 560, 502, 430], [.645, .641, .238, .202], '빨래 바구니 칸'),
        laundry('bucket', '물통', [1061, 541, 434, 461], [.706, .410, .132, .160], '청소용품 칸')
      ]
    }, [
      { id: 'washer', label: '세탁기 안', bounds: [.243, .510, .200, .260], target: [.344, .488] },
      { id: 'towels', label: '수건 선반', bounds: [.112, .041, .424, .181], target: [.326, .045] },
      { id: 'supplies', label: '세탁용품 칸', bounds: [.582, .100, .371, .226], target: [.764, .113] },
      { id: 'cleaning', label: '청소용품 칸', bounds: [.582, .363, .371, .211], target: [.764, .378] },
      { id: 'basket', label: '빨래 바구니 칸', bounds: [.582, .608, .371, .241], target: [.764, .620] }
    ], '다용도실을 모두 정리했어요!'),
      activities: [{ label: '세탁기 돌리기', description: '빨래를 세탁하고 건조대에 널어요', nav: 'playSchool_laundry' }]
    }
  );
})();
