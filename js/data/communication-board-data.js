(function () {
  'use strict';

  const photo = (label, path) => ({ label, image: './images/' + path });
  const kitchen = (label, piece) => ({ label, book: 'kitchen', piece });
  const rice = kitchen('밥', 'bowl');
  const soup = kitchen('국', 'soup');
  const banana = photo('바나나', 'mart_items/banana.png');
  const tart = photo('에그타르트', 'meal_eggtart.png');
  const juice = { ...photo('주스', 'storage_dress/storage-items.png'), sheet: [1254, 1254], crop: [1034, 345, 115, 291] };
  const water = kitchen('물', 'glass');
  const milk = photo('우유', 'meal_milk_large_v2.png');
  const ipad = photo('아이패드', 'ipad.png');
  const shoe = photo('운동화', 'shoes.png');
  const wardrobe = (label, piece) => ({ label, book: 'kidswardrobe', piece });
  const clothes = [
    wardrobe('옷', 'folded-shirt'), wardrobe('팬티', 'underwear'), wardrobe('윗도리', 'shirt'),
    wardrobe('바지', 'pants'), wardrobe('잠바', 'jacket'), wardrobe('잠옷', 'pajamas')
  ];
  const tv = { label: '텔레비전', book: 'living', piece: 'tv' };
  const direct = [
    { ...photo('도와줘요', 'emotions/help.jpg'), speech: '도와줘요' },
    { ...photo('쉬고 싶어요', 'sleep.png'), speech: '쉬고 싶어요' },
    { ...photo('화장실 가고 싶어요', 'pee.png'), speech: '화장실 가고 싶어요' }
  ];
  function withCartoon(card, index) {
    const size = 256;
    return {
      ...card,
      cartoon: {
        image: './images/communication_board/travel-cartoons.webp',
        sheet: [4 * size, 4 * size],
        crop: [(index % 4) * size, Math.floor(index / 4) * size, size, size]
      }
    };
  }
  const destinations = [
    SCHOOL_PLACE_CARD,
    photo('병원', 'photo_aac/transport/hospital.webp'),
    photo('화장실', 'toilet.png'),
    { ...photo('산책', 'shoes.png'), particle: '' },
    photo('마트', 'photo_aac/places_answers_04.jpg'),
    photo('빵가게', 'photo_aac/outing_weather_12.jpg'),
    photo('커피숍', 'places/cafe_with_dad.png'),
    photo('놀이터', 'photo_aac/places_answers_02.jpg'),
    photo('공원', 'photo_aac/places_answers_13.jpg')
  ].map((card, index) => withCartoon(card, index + 1));
  const vehicles = [
    photo('차', 'traffic_game/car_red.png'),
    photo('버스', 'bus.png'),
    photo('자전거', 'transport_bike.png'),
    photo('지하철', 'photo_aac/transport/subway.webp'),
    photo('기차', 'communication_board/train.webp')
  ].map((card, index) => withCartoon(card, index + 11));
  const actions = [
    { id: 'eat', ...photo('먹고 싶어요', 'play_rice/eating-rice.webp'),
      items: [rice, banana, tart, soup, kitchen('계란프라이', 'fried-egg'), kitchen('반찬', 'side-dishes')] },
    { id: 'drink', ...photo('마시고 싶어요', 'play_household/drink-banana.png'), items: [water, juice, milk] },
    { id: 'wear', ...photo('입어요', 'photo_aac/routine_ai_11.jpg'), particle: '', items: clothes },
    { id: 'remove', ...photo('벗어요', 'photo_aac/home_leisure_08.jpg'), particle: '', items: clothes },
    { id: 'go', ...withCartoon(photo('가다', 'communication_board/go-photo.webp'), 0),
      spoken: '가고 싶어요', particle: '에', items: destinations },
    { id: 'ride', ...withCartoon(photo('타다', 'communication_board/ride-photo.webp'), 10),
      spoken: '타요', particle: '', items: vehicles },
    { id: 'watch', ...photo('보고 싶어요', 'photo_aac/routine_ai_tv_bebefinn.jpg'),
      items: [tv, photo('유튜브', 'youtube.png')] },
    { id: 'do', ...photo('하고 싶어요', 'photo_aac/feelings_hobbies_16.jpg'),
      items: [photo('공놀이', 'photo_aac/feelings_hobbies_16.jpg'), photo('공부', 'photo_aac/feelings_hobbies_15.jpg'),
        photo('양치', 'brush.png')] },
    { id: 'give', ...photo('주세요', 'communication_board/give-photo.webp'), particle: '',
      items: [rice, banana, tart, juice, water, milk, ipad, shoe] }
  ];
  const library = [
    { id: 'needs', title: '도움·쉬기', items: direct },
    { id: 'quick', title: '바로 말하기', items: DATA.screens.quickTalk.items },
    ...PHOTO_AAC_SECTIONS.map(section => ({ id: section.key, title: section.title, items: DATA.screens[section.key].items })),
    ...window.STICKER_BOOKS.map(book => {
      const unique = new Map();
      for (const chapter of book.chapters) {
        for (const piece of chapter.pieces) {
          if (!unique.has(piece.id)) unique.set(piece.id, { label: piece.label, book: book.id, piece: piece.id });
        }
      }
      return { id: 'book-' + book.id, title: book.label + ' 스티커', items: [...unique.values()] };
    })
  ];

  function phrase(action, item) {
    if (!action) return item.speech || item.label;
    const last = item.label.charCodeAt(item.label.length - 1);
    const particle = item.particle ?? action.particle ?? ((last - 0xac00) % 28 ? '을' : '를');
    return item.label + particle + ' ' + (action.spoken || action.label);
  }

  window.COMMUNICATION_BOARD = { actions, library, phrase };
})();
