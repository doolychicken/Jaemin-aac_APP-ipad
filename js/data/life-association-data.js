/* Match each distinct Photo AAC image with a related scene or household item. */
(function () {
  'use strict';

  const photoCards = new Map();
  for (const section of PHOTO_AAC_SECTIONS) {
    for (const card of DATA.screens[section.key].items) {
      const name = card.image.split('/').at(-1).replace(/\.[^.]+$/, '');
      if (!photoCards.has(name)) photoCards.set(name, card);
    }
  }

  const extras = {
    piano: ['피아노', 'piano.png'],
    ukulele: ['우쿨렐레', 'ukulele.png'],
    classRoom: ['교실', 'school_classroom.png'],
    liftButton: ['엘리베이터 버튼', 'play_elevator/steel-button.webp'],
    iceCream: ['아이스크림', 'real_items/ice_cream.jpg'],
    cart: ['마트 카트', 'mart_cart_jaemin.png'],
    recycling: ['분리수거함', 'recycling-bin.webp']
  };
  for (const { id, label, image, cueLabel, cueImage } of STUDY_SCREEN_MAP.playContent.associations) {
    if (id === 'fireStation' || id === 'policeStation') continue;
    photoCards.set('legacy-' + id, { label: cueLabel, image: cueImage });
    photoCards.set('legacy-' + id + '-answer', { label, image });
  }
  const objects = {};
  function resolve(key) {
    if (objects[key]) return objects[key];
    if (key.includes(':')) {
      const [book, piece] = key.split(':');
      const sticker = window.STICKER_BOOKS.find(item => item.id === book)?.chapters
        .flatMap(chapter => chapter.pieces).find(item => item.id === piece);
      if (sticker) return (objects[key] = { label: sticker.label, book, piece });
    }
    if (extras[key]) {
      const [label, path] = extras[key];
      return (objects[key] = { label, image: './images/' + path });
    }
    const item = photoCards.get(key) || window.LIFE_PREP.objects[key];
    if (!item) throw new Error('Missing life association photo: ' + key);
    return (objects[key] = item);
  }

  function group(id, label, distractors, rows) {
    const tasks = rows.map(([source, answers, prompt], index) => {
      const cue = resolve(source);
      const answerIds = answers.split(' ');
      const wrongIds = distractors.split(' ');
      [...answerIds, ...wrongIds].forEach(resolve);
      return { id: id + '-' + (index + 1), cue, answers: answerIds, distractors: wrongIds,
        prompt: prompt || cue.label + '. 그림과 어울리는 짝을 찾아요' };
    });
    return { id, label, tasks };
  }

  const groups = [
    group('life-meal', '식사·간식', 'dryer socks acRemote', [
      ['routine_ai_03', 'spoon'],
      ['routine_ai_03_family', 'kitchen:table'],
      ['routine_ai_19', 'fridge:tart'],
      ['actions_16', 'kitchen:banana'],
      ['feelings_hobbies_07', 'outing_weather_12', '빵은 어느 가게에서 살까요?'],
      ['feelings_hobbies_11', 'kitchen:milk'],
      ['daily_10', 'iceCream'],
      ['legacy-spoon', 'legacy-spoon-answer']
    ]),
    group('life-kitchen', '주방·설거지', 'scarf acRemote dryer', [
      ['feelings_hobbies_02', 'dishSoap sponge rubberGloves'],
      ['places_answers_15', 'paddle bowl'],
      ['purifier', 'glass', '정수기에서 물을 받을 컵을 찾아요'],
      ['daily_13', 'blender'],
      ['feelings_hobbies_01', 'kitchen:hob', '냄비를 올려 요리하는 곳을 찾아요'],
      ['home_leisure_11', 'kitchen:sink']
    ]),
    group('life-bathroom', '화장실·몸단장', 'wateringCan tvRemote bag', [
      ['routine_ai_brush_perio_cup', 'toothbrush toothpaste rinseCup'],
      ['routine_ai_02', 'bathroom:toilet'],
      ['daily_01', 'bathroom:toilet'],
      ['daily_03', 'bathroom:toilet', '어디에 있는 물을 내릴까요?'],
      ['routine_ai_04_soap', 'bathroom:sink'],
      ['routine_ai_05_v2', 'towel'],
      ['routine_ai_06_vanity', 'lotion'],
      ['routine_ai_07_vanity', 'comb'],
      ['routine_ai_22', 'soap'],
      ['home_leisure_06', 'soap'],
      ['daily_14', 'rinseCup'],
      ['routine_ai_hairwash_shampoo', 'shampoo'],
      ['home_leisure_01', 'shampoo'],
      ['routine_ai_08_photo_white_shirt', 'bathroom:shower'],
      ['routine_ai_bubblebath_white_shirt', 'bathroom:bath'],
      ['routine_ai_dry_after_shower', 'towel'],
      ['routine_ai_hairdryer', 'dryer'],
      ['home_leisure_02', 'dryer'],
      ['legacy-toilet', 'legacy-toilet-answer'],
      ['legacy-toothpaste', 'legacy-toothpaste-answer']
    ]),
    group('life-dressing', '옷 입기·신발', 'spoon comb carKey', [
      ['routine_ai_14', 'bag'],
      ['routine_ai_09_photo', 'kidswardrobe:underwear'],
      ['routine_ai_10', 'kidswardrobe:pants'],
      ['routine_ai_11', 'kidswardrobe:shirt'],
      ['routine_ai_12', 'socks'],
      ['routine_ai_13', 'coat'],
      ['routine_ai_16', 'shoes'],
      ['home_leisure_03', 'shoe-cabinet:velcro-sneakers'],
      ['home_leisure_04', 'socks'],
      ['home_leisure_07', 'coat'],
      ['home_leisure_08', 'kidswardrobe:shirt'],
      ['home_leisure_09', 'kidswardrobe:pants'],
      ['home_leisure_10', 'shoes'],
      ['routine_ai_23', 'pajamas']
    ]),
    group('life-day', '하루 일과·학교', 'acRemote shampoo kettle', [
      ['routine_ai_01', 'bedroom:bed'],
      ['routine_ai_15', 'routine_ai_17', '학교 갈 준비가 끝났어요. 이제 어디로 갈까요?'],
      ['routine_ai_17', 'places_answers_01'],
      ['routine_ai_18', 'classRoom'],
      ['feelings_hobbies_15', 'classRoom'],
      ['routine_ai_20', 'actions_13', '친구와 손바닥을 마주치는 놀이를 찾아요'],
      ['routine_ai_21', 'routine_ai_18', '숙제처럼 책상에서 공부하는 사진을 찾아요'],
      ['routine_ai_24', 'bedroom:bed'],
      ['places_answers_01', 'classRoom'],
      ['routine_ai_elevator_1_badge', 'liftButton'],
      ['routine_ai_elevator_10_badge', 'liftButton']
    ]),
    group('life-home', '거실·집안일', 'toothbrush socks pot', [
      ['preferred_11', 'tvRemote'],
      ['routine_ai_tv_bebefinn', 'tvRemote'],
      ['daily_06', 'acRemote'],
      ['preferred_15', 'fan'],
      ['actions_01', 'recycling'],
      ['home_leisure_05', 'utility-room:laundry'],
      ['preferred_12', 'tablet'],
      ['routine_ai_ipad_youtube', 'tablet'],
      ['feelings_hobbies_14', 'laptop'],
      ['plant', 'wateringCan', '화분에 물을 주려면 무엇을 쓸까요?'],
      ['living:aircon', 'acRemote', '에어컨을 켤 리모컨을 찾아요']
    ]),
    group('life-travel', '교통·안전', 'sponge lotion kettle', [
      ['feelings_hobbies_08', 'bus transitCard'],
      ['feelings_hobbies_09', 'subway'],
      ['home_leisure_14', 'carKey'],
      ['preferred_01', 'liftButton'],
      ['policecar', 'policeStation'],
      ['policestation', 'policeCar'],
      ['fire truck', 'fireStation firefighter'],
      ['fire_station', 'fireEngine'],
      ['firefighter', 'fireEngine'],
      ['ambulance', 'patient hospital'],
      ['patient', 'ambulance', '응급환자를 병원으로 데려가는 차를 찾아요'],
      ['hospital', 'ambulance'],
      ['bus', 'fareReader stopButton busInterior'],
      ['transit-card', 'fareReader'],
      ['bus-fare-reader', 'transitCard'],
      ['bus-stop-button', 'busInterior'],
      ['bus-interior', 'bus'],
      ['subway', 'subwayStation subwayInterior'],
      ['subway-interior', 'subway'],
      ['subway-station', 'subway'],
      ['taxi', 'taxiDriver'],
      ['taxi-driver', 'taxi'],
      ['airplane', 'airport pilot'],
      ['airport', 'airplane'],
      ['pilot', 'airplane'],
      ['legacy-carKey', 'legacy-carKey-answer']
    ]),
    group('life-weather', '날씨·온도', 'tvRemote spoon toothbrush', [
      ['outing_weather_15', 'umbrella'],
      ['outing_weather_13', 'umbrella'],
      ['outing_weather_14', 'sunCap sunscreen', '햇볕이 강한 날에 쓸 물건을 골라요'],
      ['outing_weather_16', 'gloves scarf'],
      ['umbrella', 'outing_weather_15'],
      ['rain-boots', 'outing_weather_15'],
      ['sunscreen', 'outing_weather_14'],
      ['sun-cap', 'outing_weather_14'],
      ['daily_08', 'fan', '더울 때 시원한 바람을 내는 물건을 찾아요'],
      ['daily_09', 'coat', '추울 때 밖에 입고 나갈 옷을 찾아요'],
      ['daily_11', 'iceCream', '차가운 간식을 찾아요'],
      ['daily_12', 'kitchen:soup', '뜨거울 수 있는 음식을 찾아요']
    ]),
    group('life-places', '가게·놀이터', 'dryer toothpaste acRemote', [
      ['places_answers_02', 'outing_weather_05', '놀이터에서 타는 그네를 찾아요'],
      ['places_answers_03', 'routine_ai_18', '도서관처럼 조용히 공부하는 그림을 찾아요'],
      ['places_answers_04', 'cart'],
      ['places_answers_13', 'outing_weather_02', '공원에서 달리는 그림을 찾아요'],
      ['home_leisure_12', 'kitchen:mug'],
      ['outing_weather_12', 'feelings_hobbies_07'],
      ['outing_weather_10', 'bedroom:bed', '가구 가게에서 볼 수 있는 침대를 찾아요'],
      ['outing_weather_11', 'sponge', '생활용품 가게에서 살 수 있는 수세미를 찾아요'],
      ['outing_weather_09', 'kidswardrobe:shirt'],
      ['outing_weather_05', 'places_answers_02'],
      ['outing_weather_06', 'places_answers_02'],
      ['outing_weather_07', 'places_answers_02'],
      ['outing_weather_08', 'places_answers_02']
    ]),
    group('life-motion', '동작·방향·운동', 'microphone shampoo kettle', [
      ['actions_02', 'actions_03', '악수처럼 인사하는 동작을 찾아요'],
      ['actions_03', 'actions_02', '손을 잡고 인사하는 악수를 찾아요'],
      ['actions_04', 'actions_05', '두 사람이 손을 잡은 사진을 찾아요'],
      ['actions_05', 'actions_02', '손을 내밀어 악수하는 사진을 찾아요'],
      ['actions_07', 'actions_08', '만세처럼 팔을 위로 드는 동작을 찾아요'],
      ['actions_08', 'actions_07', '두 팔을 높이 드는 만세를 찾아요'],
      ['actions_13', 'routine_ai_20', '친구와 함께 노는 그림을 찾아요'],
      ['daily_04', 'daily_16', '안아 주는 그림과 함께 사랑해요 그림을 찾아요'],
      ['outing_weather_01', 'daily_02', '점프를 할 수 있는 공놀이 중 농구를 찾아요'],
      ['outing_weather_02', 'places_answers_13', '달리기를 할 수 있는 공원 사진을 찾아요'],
      ['outing_weather_03', 'preferred_07', '올라가는 방향인 위를 찾아요'],
      ['outing_weather_04', 'preferred_08', '내려가는 방향인 아래를 찾아요'],
      ['preferred_09', 'preferred_10', '오른쪽의 반대 방향을 찾아요'],
      ['preferred_10', 'preferred_09', '왼쪽의 반대 방향을 찾아요'],
      ['preferred_07', 'preferred_08', '위의 반대 방향을 찾아요'],
      ['preferred_08', 'preferred_07', '아래의 반대 방향을 찾아요'],
      ['daily_02', 'feelings_hobbies_16', '농구처럼 공을 쓰는 운동 중 축구를 찾아요'],
      ['feelings_hobbies_16', 'daily_02', '축구처럼 공을 쓰는 운동 중 농구를 찾아요'],
      ['feelings_hobbies_10', 'places_answers_13', '자전거를 탈 수 있는 공원을 찾아요']
    ]),
    group('life-feelings', '감정·대답', 'outing_weather_02 routine_ai_16 places_answers_02', [
      ['preferred_04', 'feelings_hobbies_06', '울고 싶을 때처럼 슬픈 얼굴을 찾아요'],
      ['feelings_hobbies_04', 'preferred_14', '짜증나는 상황에서 싫어요를 표현하는 그림을 찾아요'],
      ['feelings_hobbies_05', 'preferred_13', '기분이 좋을 때 좋아요를 표현하는 그림을 찾아요'],
      ['feelings_hobbies_06', 'preferred_04', '울고 싶어요를 표현하는 얼굴을 찾아요'],
      ['daily_16', 'daily_04', '사랑하는 사람을 안아 주는 그림을 찾아요'],
      ['preferred_13', 'feelings_hobbies_05', '좋아요와 함께 기쁜 얼굴을 찾아요'],
      ['preferred_14', 'preferred_13', '싫어요와 반대인 좋아요를 찾아요'],
      ['preferred_05', 'preferred_06', '네와 반대인 아니오를 찾아요'],
      ['preferred_06', 'preferred_05', '아니오와 반대인 네를 찾아요']
    ]),
    group('life-music', '음악·악기', 'rubberGloves shampoo carKey', [
      ['actions_06', 'microphone'],
      ['daily_15', 'preferred_02', '춤출 때처럼 음악을 듣는 그림을 찾아요'],
      ['preferred_02', 'daily_15', '음악에 맞춰 춤추는 그림을 찾아요'],
      ['feelings_hobbies_12', 'ukulele', '기타처럼 줄을 튕겨 연주하는 우쿨렐레를 찾아요'],
      ['feelings_hobbies_13', 'piano', '건반이 있는 악기를 찾아요'],
      ['places_answers_05', 'piano'],
      ['places_answers_06', 'ukulele'],
      ['places_answers_07', 'preferred_03', '북과 터치벨은 모두 두드려요. 터치벨을 찾아요'],
      ['preferred_03', 'places_answers_07', '터치벨처럼 두드려 소리 내는 북을 찾아요'],
      ['karaoke-room', 'microphone'],
      ['karaoke-microphone', 'karaoke-room']
    ]),
    group('life-birthday', '생일·축하', 'acRemote comb glass', [
      ['birthday-celebration', 'birthdayCake birthdayCandle birthdayHat birthdayGift'],
      ['birthday-cake', 'birthdayCandle', '생일 케이크 위에 꽂을 것을 찾아요'],
      ['birthday-candle', 'birthdayCake'],
      ['birthday-hat', 'birthday-celebration'],
      ['birthday-gift', 'birthday-celebration']
    ])
  ];
  window.LIFE_ASSOCIATIONS = { groups, objects };
})();
