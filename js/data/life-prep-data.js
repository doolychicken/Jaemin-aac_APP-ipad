/* Photo AAC provides the situations. Household sticker books provide the objects. */
(function () {
  'use strict';

  const sticker = (label, book, piece) => ({ label, book, piece });
  const image = (label, file) => ({ label, image: './images/' + file });
  const situation = (label, file) => image(label, 'photo_aac/' + file);
  const task = (id, prompt, cue, answers, distractors) => ({ id, prompt, cue, answers, distractors });
  const christmasScene = (label, file) => image(label, 'play_christmas/' + file + '.webp');
  function christmasCard(label, file, column, row) {
    const cell = 627;
    return { ...christmasScene(label, file), sheet: [cell * 2, cell * 2], crop: [column * cell, row * cell, cell, cell] };
  }

  const objects = {
    paddle: sticker('밥주걱', 'kitchen', 'paddle'),
    bowl: sticker('밥그릇', 'kitchen', 'bowl'),
    plate: sticker('접시', 'kitchen', 'plate'),
    spoon: sticker('숟가락', 'kitchen', 'spoon'),
    dishSoap: sticker('퐁퐁', 'kitchen', 'dish-soap'),
    sponge: sticker('수세미', 'kitchen', 'sponge'),
    rubberGloves: sticker('고무장갑', 'kitchen', 'rubber-gloves'),
    purifier: sticker('정수기', 'kitchen', 'purifier'),
    glass: sticker('물컵', 'kitchen', 'glass'),
    pot: sticker('냄비', 'kitchen', 'pot'),
    kettle: sticker('주전자', 'kitchen', 'kettle'),
    blender: sticker('믹서기', 'kitchen', 'blender'),
    toothbrush: sticker('칫솔', 'bathroom', 'brush'),
    toothpaste: sticker('치약', 'bathroom', 'paste'),
    rinseCup: sticker('양치컵', 'bathroom', 'cup'),
    dryer: sticker('드라이기', 'bathroom', 'dryer'),
    towel: sticker('수건', 'bathroom', 'roll'),
    soap: sticker('비누', 'bathroom', 'soap'),
    shampoo: sticker('샴푸', 'bathroom', 'shampoo'),
    lotion: sticker('로션', 'bathroom', 'lotion'),
    comb: image('머리빗', 'play_life_prep/comb.webp'),
    heatedMat: image('전기장판', 'play_life_prep/heated-mat.webp'),
    tv: sticker('텔레비전', 'living', 'tv'),
    tvRemote: sticker('TV 리모컨', 'living', 'remote'),
    acRemote: sticker('에어컨 리모컨', 'living', 'acremote'),
    aircon: sticker('에어컨', 'living', 'aircon'),
    fan: sticker('선풍기', 'living', 'fan'),
    plant: sticker('꽃 화분', 'living', 'flowering-pot'),
    wateringCan: sticker('물뿌리개', 'living', 'watering-can'),
    carKey: image('차키', 'dad_carkey.png'),
    laptop: image('노트북', 'play_household/laptop.webp'),
    tablet: image('아이패드', 'play_household/tablet.webp'),
    bag: sticker('가방', 'kidswardrobe', 'bag'),
    coat: sticker('겉옷', 'kidswardrobe', 'jacket'),
    shoes: sticker('신발', 'kidswardrobe', 'shoes'),
    socks: sticker('양말', 'kidswardrobe', 'socks'),
    gloves: sticker('장갑', 'kidswardrobe', 'gloves'),
    scarf: sticker('목도리', 'kidswardrobe', 'scarf'),
    pajamas: sticker('잠옷', 'kidswardrobe', 'pajamas'),
    birthdayCake: PHOTO_AAC_CELEBRATION.cake,
    birthdayCandle: PHOTO_AAC_CELEBRATION.candle,
    birthdayHat: PHOTO_AAC_CELEBRATION.hat,
    birthdayGift: PHOTO_AAC_CELEBRATION.gift,
    microphone: PHOTO_AAC_CELEBRATION.microphone,
    christmasStar: christmasCard('별 장식', 'tree-decorations', 0, 0),
    christmasBauble: christmasCard('트리 방울 장식', 'tree-decorations', 1, 0),
    christmasLights: christmasCard('트리 전구', 'tree-decorations', 0, 1),
    christmasStocking: christmasCard('크리스마스 양말', 'tree-decorations', 1, 1),
    christmasGift: christmasCard('크리스마스 선물', 'santa-objects', 0, 0),
    santaSleigh: christmasCard('산타 썰매', 'santa-objects', 1, 0),
    rudolph: christmasCard('루돌프', 'santa-objects', 0, 1),
    santaHat: christmasCard('산타 모자', 'santa-objects', 1, 1),
    santaPerson: christmasScene('산타할아버지', 'santa'),
    ...PHOTO_AAC_TRANSPORT,
    ...PHOTO_AAC_WEATHER_ITEMS
  };

  const topics = [
    { id: 'kitchen', label: '주방', tasks: [
      task('rice', '밥을 푸려면 무엇이 필요할까요?', situation('밥 푸기', 'places_answers_15.jpg'), ['paddle', 'bowl'], ['rubberGloves', 'glass', 'kettle']),
      task('dishes', '손으로 설거지할 물건을 골라요', situation('설거지하기', 'feelings_hobbies_02.jpg'), ['dishSoap', 'sponge', 'rubberGloves'], ['paddle', 'kettle', 'lotion']),
      task('water', '정수기에서 물을 받으려면 무엇이 필요할까요?', objects.purifier, ['glass'], ['plate', 'paddle', 'pot']),
      task('soup', '국을 끓일 물건을 골라요', situation('요리하기', 'feelings_hobbies_01.jpg'), ['pot'], ['sponge', 'glass', 'plate']),
      task('blend', '과일을 갈 때 어떤 기계를 쓸까요?', situation('믹서기 돌리기', 'daily_13.jpg'), ['blender'], ['purifier', 'kettle']),
      task('eat', '밥을 떠먹을 때 무엇이 필요할까요?', situation('아침밥 먹기', 'routine_ai_03.jpg'), ['spoon'], ['rubberGloves', 'kettle', 'paddle'])
    ] },
    { id: 'bathroom', label: '화장실·몸단장', tasks: [
      task('brush', '양치할 물건을 골라요', situation('양치하기', 'routine_ai_brush_perio_cup.png'), ['toothbrush', 'toothpaste', 'rinseCup'], ['comb', 'lotion', 'rubberGloves']),
      task('dry', '머리를 말리려면 무엇이 필요할까요?', situation('머리 말리기', 'routine_ai_hairdryer.jpg'), ['dryer'], ['lotion', 'rinseCup', 'toothpaste']),
      task('comb', '머리를 빗으려면 무엇이 필요할까요?', situation('머리빗질', 'routine_ai_07_vanity.jpg'), ['comb'], ['rinseCup', 'soap', 'paddle']),
      task('wash', '손을 깨끗이 씻으려면 무엇을 쓸까요?', situation('손씻기', 'routine_ai_22.jpg'), ['soap'], ['paddle', 'comb', 'toothpaste']),
      task('hair', '머리를 감으려면 무엇을 쓸까요?', situation('머리감기', 'routine_ai_hairwash_shampoo.jpg'), ['shampoo'], ['dryer', 'comb', 'lotion']),
      task('face', '얼굴에 묻은 물기를 무엇으로 닦을까요?', situation('수건으로 얼굴닦기', 'routine_ai_05_v2.jpg'), ['towel'], ['rinseCup', 'paddle', 'comb']),
      task('lotion', '얼굴에 바를 물건을 골라요', situation('로션 바르기', 'routine_ai_06_vanity.jpg'), ['lotion'], ['toothpaste', 'soap', 'dryer'])
    ] },
    { id: 'living', label: '거실·외출', tasks: [
      task('tv', 'TV를 켤 리모컨을 골라요', situation('TV 보기', 'routine_ai_tv_bebefinn.jpg'), ['tvRemote'], ['acRemote', 'carKey', 'comb']),
      task('ac', '에어컨을 켤 리모컨을 골라요', situation('에어컨 틀기', 'daily_06.jpg'), ['acRemote'], ['tvRemote', 'carKey', 'paddle']),
      task('car', '자동차 시동을 걸 때 무엇이 필요할까요?', situation('차 타기', 'home_leisure_14.jpg'), ['carKey'], ['tvRemote', 'acRemote', 'tablet']),
      task('laptop', '어떤 기기를 쓰고 있나요?', situation('노트북 하기', 'feelings_hobbies_14.jpg'), ['laptop'], ['tv', 'tablet', 'acRemote']),
      task('tablet', '유튜브를 보고 있는 기기를 골라요', situation('아이패드 보기', 'routine_ai_ipad_youtube.jpg'), ['tablet'], ['laptop', 'carKey', 'fan']),
      task('bag', '학교에 갈 가방을 골라요', situation('가방메기', 'routine_ai_14.jpg'), ['bag'], ['pajamas', 'towel', 'wateringCan']),
      task('shoes', '밖에 나갈 때 발에 신을 것을 골라요', situation('신발 신기', 'routine_ai_16.jpg'), ['shoes'], ['coat', 'bag', 'pajamas']),
      task('socks', '신발을 신기 전에 발에 신을 것을 골라요', situation('양말 신기', 'routine_ai_12.jpg'), ['socks'], ['coat', 'bag', 'comb'])
    ] },
    { id: 'weather', label: '날씨·식물', tasks: [
      task('hot', '더울 때 바람이 나오는 물건을 골라요', situation('덥다', 'daily_08.jpg'), [['aircon', 'fan']], ['heatedMat', 'pot', 'tv']),
      task('cold', '추울 때 이불 아래를 따뜻하게 해 주는 물건을 골라요', situation('춥다', 'daily_09.jpg'), ['heatedMat'], ['fan', 'aircon', 'wateringCan']),
      task('flowers', '화분에 물을 주려면 무엇이 필요할까요?', objects.plant, ['wateringCan'], ['dryer', 'acRemote', 'paddle'])
    ] },
    { id: 'celebration', label: '생일·노래방', tasks: [
      task('birthday', '생일 축하에 필요한 물건 네 가지를 준비해요', PHOTO_AAC_CELEBRATION.birthday,
        ['birthdayCake', 'birthdayCandle', 'birthdayHat', 'birthdayGift'], ['microphone', 'tvRemote', 'kettle']),
      task('karaoke', '노래방에서 노래하려면 무엇이 필요할까요?', PHOTO_AAC_CELEBRATION.karaoke,
        ['microphone'], ['tvRemote', 'birthdayGift', 'laptop'])
    ] },
    { id: 'outdoorWeather', label: '날씨와 옷차림', tasks: [
      task('rain', '비가 와요. 비를 막으려면 무엇을 펼칠까요?', situation('비 오는 날', 'outing_weather_15.jpg'),
        ['umbrella'], ['sunscreen', 'scarf', 'dryer']),
      task('puddle', '물웅덩이가 있어요. 발이 젖지 않게 무엇을 신을까요?', situation('물웅덩이가 있는 날', 'outing_weather_15.jpg'),
        ['rainBoots'], ['shoes', 'socks', 'gloves']),
      task('sunny', '햇볕이 강해요. 모자와 피부에 바를 것을 찾아요', situation('햇볕이 강한 날', 'outing_weather_14.jpg'),
        ['sunCap', 'sunscreen'], ['gloves', 'scarf', 'rainBoots']),
      task('snow', '눈이 오고 추워요. 손과 목에 무엇을 할까요?', situation('눈 오는 날', 'outing_weather_16.jpg'),
        ['gloves', 'scarf'], ['sunCap', 'sunscreen', 'bag'])
    ] }
  ];
  const transport = [
    { id: 'emergencyVehicles', label: '우리를 도와주는 차', tasks: [
      task('police', '경찰차와 관련 있는 장소를 찾아요', objects.policeCar,
        ['policeStation'], ['fireStation', 'airport']),
      task('fire', '소방차와 관련 있는 장소와 사람을 찾아요', objects.fireEngine,
        ['fireStation', 'firefighter'], ['policeStation', 'taxiDriver', 'pilot']),
      task('ambulance', '구급차와 관련 있는 사람과 장소를 찾아요', objects.ambulance,
        ['patient', 'hospital'], ['taxiDriver', 'airport', 'subwayStation'])
    ] },
    { id: 'publicTransit', label: '버스·지하철', tasks: [
      task('bus', '버스를 탈 때 볼 수 있는 사진을 찾아요', objects.bus,
        ['transitCard', 'fareReader', 'stopButton', 'busInterior'], ['taxiDriver', 'pilot', 'subwayInterior']),
      task('subway', '지하철 안과 지하철역 사진을 찾아요', objects.subway,
        ['subwayInterior', 'subwayStation'], ['busInterior', 'airport', 'fireStation'])
    ] },
    { id: 'taxiAndPlane', label: '택시·비행기', tasks: [
      task('taxi', '택시를 운전하는 사람을 찾아요', objects.taxi,
        ['taxiDriver'], ['pilot', 'firefighter']),
      task('airplane', '비행기와 관련 있는 장소와 사람을 찾아요', objects.airplane,
        ['airport', 'pilot'], ['hospital', 'firefighter', 'taxiDriver'])
    ] }
  ];
  const tree = christmasScene('크리스마스 트리', 'christmas-tree');
  const santa = objects.santaPerson;
  const christmas = [
    { id: 'christmasTree', label: '크리스마스 트리', tasks: [
      task('christmas-tree-top', '크리스마스 트리 꼭대기에 무엇을 올릴까요?', tree,
        ['christmasStar'], ['santaSleigh', 'santaHat', 'rudolph']),
      task('christmas-tree-decorations', '트리에 달 방울 장식과 전구를 찾아요', tree,
        ['christmasBauble', 'christmasLights'], ['santaHat', 'santaSleigh', 'rudolph']),
      task('christmas-tree-gift', '트리 아래에 놓을 선물과 선물을 가져오는 사람을 찾아요', tree,
        ['christmasGift', 'santaPerson'], ['rudolph', 'santaHat', 'christmasLights'])
    ] },
    { id: 'christmasSanta', label: '산타할아버지', tasks: [
      task('christmas-santa-hat', '산타할아버지가 쓰는 빨간 모자를 찾아요', santa,
        ['santaHat'], ['christmasBauble', 'christmasStar', 'christmasStocking']),
      task('christmas-santa-sleigh', '산타할아버지가 타는 썰매와 썰매를 끄는 루돌프를 찾아요', santa,
        ['santaSleigh', 'rudolph'], ['christmasBauble', 'christmasLights', 'christmasStar']),
      task('christmas-santa-stocking', '산타할아버지가 선물을 넣을 크리스마스 양말을 찾아요', santa,
        ['christmasStocking'], ['santaHat', 'christmasBauble', 'christmasLights'])
    ] }
  ];
  window.LIFE_PREP = { objects, topics, transport, christmas };
})();
