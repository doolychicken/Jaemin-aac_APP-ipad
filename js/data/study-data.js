/**
 * study-data.js — 공부하기 화면과 퍼즐 데이터
 *
 * 숫자/한글/이름 퍼즐, 앱 공부, 교구 선택 화면은 이 파일에서 관리합니다.
 */

// ── 공부하기 화면 동적 생성 ──────────────────────────────────────────────────
function buildStudyScreensMap() {
  const BLANK_TILE_IMAGE =
    "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='%23ffffff'/></svg>";

  const stickerKinds = [
    { label: "마트",     image: "./images/stickerbook_mart.png" },
    { label: "과일",     image: "./images/stickerbook_fruit.png" },
    { label: "우리집",   image: "./images/stickerbook_myhome.png" },
    { label: "동물",     image: "./images/stickerbook_animal.png" },
    { label: "탈것",     image: "./images/stickerbook_vehicle.png" },
    { label: "숫자",     image: "./images/stickerbook_number.png" },
    { label: "눈코입",   image: "./images/stickerbook_eyenosemouth.png" },
    { label: "한글",     image: "./images/stickerbook_language.png" },
    { label: "애완동물", image: "./images/stickerbook_pet.png" },
    { label: "모양.색깔",image: "./images/stickerbook_shape.png" }
  ];

  const knobKinds = [
    { label: "숫자", image: "./images/knobpuzzle_numbers.png" },
    { label: "모양", image: "./images/knobpuzzle_shapes2.png" },
    { label: "과일", image: "./images/knobpuzzle_fruits.png" },
    { label: "탈것", image: "./images/knobpuzzle_vehicles.png" }
  ];

  function emojiImage(emoji) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><rect width="160" height="160" rx="28" fill="#fff7ed"/><text x="80" y="104" text-anchor="middle" font-size="86">${emoji}</text></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }

  const defs = [
    {
      key: "studyPeg",
      label: "페그꼽기",
      studyTileImage: "./images/study_pegboard.png",
      subs: ["페그꼽기 ①", "페그꼽기 ②", "페그꼽기 ③", "페그꼽기 ④", "페그꼽기 ⑤", "페그꼽기 ⑥"]
    },
    {
      key: "studySoundCard",
      label: "사운드북 카드",
      studyTileImage: "./images/study_soundbook_card.png",
      subs: ["사운드북 카드 ①", "사운드북 카드 ②", "사운드북 카드 ③", "사운드북 카드 ④", "사운드북 카드 ⑤", "사운드북 카드 ⑥"]
    },
    {
      key: "studyColorPencil",
      label: "색연필",
      studyTileImage: "./images/study_color_pencil.png",
      subs: ["색연필 ①", "색연필 ②", "색연필 ③", "색연필 ④", "색연필 ⑤", "색연필 ⑥"]
    },
    {
      key: "studyCard",
      label: "카드",
      subs: ["카드 ①", "카드 ②", "카드 ③", "카드 ④", "카드 ⑤", "카드 ⑥"]
    }
  ];

  const rest = {};
  const teachingAidItems = [
    { label: "스티커북", nav: "studySticker",    image: "./images/stickerbook_mart.png", teachingAidId: "studySticker" },
    { label: "꼭지퍼즐", nav: "studyKnobPuzzle", image: "./images/knobpuzzle_fruits.png", teachingAidId: "studyKnobPuzzle" },
    ...defs.map((d) => ({
      label: d.label,
      nav: d.key,
      image: d.studyTileImage || "./images/study.png",
      teachingAidId: d.key
    }))
  ];

  const appStudyItems = [
    { label: "스티커북", nav: "stickerBookHome", image: "./images/bathroom_book/room.png" },
    { label: "식판", nav: "stickerTray", image: "./images/sticker_food/tray.png" },
    { label: "옷입히기", nav: "stickerDress", image: "./images/storage_dress/dress-base.png" },
    { label: "재민이 놀이학교", nav: "playSchoolHome", image: "./images/traffic_game/car_red.png" },
    { label: "숫자",   nav: "studyNumbers",    image: "./images/knobpuzzle_numbers.png" },
    { label: "날짜",   nav: "dateHome", image: "./images/real_items/calendar_learning.jpg" },
    { label: "이름",   nav: "studyNames",      image: "./images/person/me.png" },
    { label: "사람",   nav: "studyPeople",     image: "./images/outing_person_me.png" },
    { label: "얼굴", nav: "studyFacePartsMenu", image: "./images/face_game/jaemin_face_complete.png" },
    { label: "신체 이름 맞추기", nav: "stickerBody", image: "./images/body_sticker_game/body-parts.webp" },
    { label: "탈것",   nav: "studyVehicles",   image: "./images/transport_bus.png" },
    { label: "분리수거", nav: "studyRecyclingGame", image: "./images/recycling_station.png" },
    { label: "신호등", nav: "studyTrafficLightGame", image: "./images/traffic_game/traffic_tile.jpg" },
    { label: "한글",   nav: "studyHangul",     image: "./images/real_items/hangul_learning.jpg" },
    { label: "과일",   nav: "studySticker_2",  image: "./images/mart_items/apple.png" },
    { label: "우리집", nav: "studySticker_3",  image: "./images/home.png" },
    { label: "동물",   nav: "studySticker_4",  image: "./images/real_items/animal_learning.jpg" },
    { label: "색깔",   nav: "studySticker_10", image: "./images/real_items/color_learning.jpg" }
  ];

  const hangulLetterItems = [
    ["ㄱ", "기역"], ["ㄴ", "니은"], ["ㄷ", "디귿"], ["ㄹ", "리을"],
    ["ㅁ", "미음"], ["ㅂ", "비읍"], ["ㅅ", "시옷"], ["ㅇ", "이응"],
    ["ㅈ", "지읒"], ["ㅊ", "치읓"], ["ㅋ", "키읔"], ["ㅌ", "티읕"],
    ["ㅍ", "피읖"], ["ㅎ", "히읗"]
  ].map(([letter, speech]) => ({ label: letter, icon: letter, speech }));

  const nameStudyItems = [
    { label: "이름표 만들기", nav: "studyNameBadge", image: "./images/person/me.png" },
    { label: "홍재민 버전1", nav: "studyNamePuzzleJaemin", image: "./images/person/me.png", speech: "내 이름은 홍재민이야" },
    { label: "홍재민 버전2", nav: "studyNamePuzzleJaeminV2", image: "./images/knobpuzzle_numbers.png", speech: "내 이름은 홍재민이야" },
    { label: "아빠 홍진혁 버전1", nav: "studyNamePuzzleDad", image: "./images/person/dad.png", speech: "아빠 이름은 홍진혁이야" },
    { label: "아빠 홍진혁 버전2", nav: "studyNamePuzzleDadV2", image: "./images/knobpuzzle_numbers.png", speech: "아빠 이름은 홍진혁이야" },
    { label: "엄마 김주리 버전1", nav: "studyNamePuzzleMom", image: "./images/person/mom.png", speech: "엄마 이름은 김주리야" },
    { label: "엄마 김주리 버전2", nav: "studyNamePuzzleMomV2", image: "./images/knobpuzzle_numbers.png", speech: "엄마 이름은 김주리야" }
  ];

  const studyPeopleProfiles = [
    { key: "me", label: "나", name: "홍재민", relation: "나", age: "13", image: "./images/outing_person_me.png", speech: "나는 홍재민이야. 나는 13살이야" },
    { key: "mom", label: "엄마", name: "김주리", relation: "엄마", image: "./images/outing_person_mom.png", speech: "엄마야. 엄마 이름은 김주리야" },
    { key: "dad", label: "아빠", name: "홍진혁", relation: "아빠", image: "./images/outing_person_dad.png", speech: "아빠야. 아빠 이름은 홍진혁이야" },
    { key: "activitySupportTeacher", label: "활동보조 선생님", relation: "선생님", image: "./images/outing_person_activity_support.png" },
    { key: "homeroomTeacher", label: "담임선생님", relation: "선생님", image: "./images/school_homeroom_teacher.png" },
    { key: "assistantTeacher", label: "실무사 선생님", relation: "선생님", icon: "👩‍🏫" },
    { key: "communicationTeacher", label: "사람과소통 김지은 선생님", relation: "선생님", image: "./images/person/사람과소통 김지은선생님1.png", imageFit: "cover" },
    { key: "bigTreeTeacher", label: "큰나무병원 선생님", relation: "선생님", image: "./images/therapy_class_cognitive.png" },
    { key: "severanceTeacher", label: "세브란스 병원 선생님", relation: "선생님", image: "./images/therapy_center_severance.png" },
    { key: "geonmin", label: "건민", relation: "친구", image: "./images/school_friends_건민.png" },
    { key: "dongha", label: "동하", relation: "친구", image: "./images/school_friends_동하.png" },
    { key: "seungwoo", label: "승우", relation: "친구", image: "./images/school_friends_승우.png" },
    { key: "yunhee", label: "윤희", relation: "친구", image: "./images/school_friends_윤희.png" },
    { key: "yunhee2", label: "윤희 2", relation: "친구", image: "./images/school_friends_윤희1.png" },
    { key: "harin", label: "하린", relation: "친구", image: "./images/school_friends_하린.png" },
    { key: "grandma", label: "할머니", relation: "할머니", image: "./images/outing_person_grandma.png" },
    { key: "grandpa", label: "할아버지", relation: "할아버지", image: "./images/outing_person_grandpa.png" },
    { key: "aunt", label: "큰엄마", relation: "큰엄마", icon: "👩" },
    { key: "uncle", label: "큰아빠", relation: "큰아빠", icon: "👨" },
    { key: "rahee", label: "라희", relation: "가족", image: "./images/person/rahee.png" },
    { key: "raon", label: "라온이", relation: "가족", image: "./images/person/raon.png" }
  ];

  const studyPeopleNameChoices = ["홍재민", "김주리", "홍진혁"];
  const studyPeopleRelationChoices = ["엄마", "나", "아빠"];
  const studyPeopleAgeChoices = ["12", "13", "14"];

  const symbolMatchingItems = [
    { key: "cake", symbol: "케이크", answer: "생일축하", image: "./images/cake.jpg", choices: ["생일축하", "물 마셔요", "버스 타요"] },
    { key: "carKey", symbol: "차키", answer: "자동차", image: "./images/dad_carkey.png", choices: ["자동차", "생일축하", "카트"] },
    { key: "spoon", symbol: "수저", answer: "밥", image: "./images/spoon.jpg", choices: ["밥", "칫솔", "밖에 나가자"] },
    { key: "toothpaste", symbol: "치약", answer: "칫솔", image: "./images/toothpaste.png", choices: ["칫솔", "자동차", "빵가게"] },
    { key: "shoes", symbol: "신발", answer: "밖에 나가자", image: "./images/shoes.png", choices: ["밖에 나가자", "밥", "카트"] },
    { key: "eggTart", symbol: "에그타르트", answer: "빵가게", image: "./images/meal_eggtart.png", choices: ["빵가게", "칫솔", "자동차"] },
    { key: "mart", symbol: "마트", answer: "초코우유", image: "./images/outing_mart1.png", choices: ["초코우유", "생일축하", "밖에 나가자"] },
    { key: "water", symbol: "물", answer: "물 마셔요", image: "./images/water.png", choices: ["밥", "물 마셔요", "생일축하"] },
    { key: "toilet", symbol: "화장실", answer: "소변", image: "./images/toilet.png", choices: ["소변", "유튜브 봐요", "자동차"] },
    { key: "bus", symbol: "버스", answer: "버스 타요", image: "./images/bus.png", choices: ["생일축하", "버스 타요", "물 마셔요"] },
    { key: "youtube", symbol: "유튜브", answer: "유튜브 봐요", image: "./images/youtube.png", choices: ["물 마셔요", "밥", "유튜브 봐요"] },
    { key: "fireStation", symbol: "소방서", answer: "소방차", image: "./images/fire_station.png", choices: ["소방차", "경찰차", "버스 타요"] },
    { key: "policeStation", symbol: "경찰서", answer: "경찰차", image: "./images/policestation.png", choices: ["경찰차", "소방차", "자동차"] },
    { key: "coffee", symbol: "커피", answer: "커피숍", image: "./images/places/cafe_with_dad.png", choices: ["커피숍", "빵가게", "물 마셔요"] }
  ];

  function symbolPieceImage(item) {
    if (item.key === "cake") return "./images/birthday.png";
    if (item.key === "carKey") return "./images/dadcar.png";
    if (item.key === "spoon") return "./images/meal_rice1.png";
    if (item.key === "toothpaste") return "./images/toothbush.png";
    if (item.key === "shoes") return "./images/shoes.png";
    if (item.key === "eggTart") return "./images/paris_baguatte.png";
    if (item.key === "mart") return "./images/chocomilk.jpg";
    if (item.key === "fireStation") return "./images/fire truck.png";
    if (item.key === "policeStation") return "./images/policecar.png";
    if (item.key === "coffee") return "./images/places/cafe_with_dad.png";
    if (item.key === "toilet") return "./images/pee.png";
    return "";
  }

  function symbolChoicePieces(choices) {
    return choices.map((label) => {
      let image = "";
      if (label === "생일축하") image = "./images/birthday.png";
      if (label === "자동차") image = "./images/dadcar.png";
      if (label === "밥") image = "./images/meal_rice1.png";
      if (label === "칫솔") image = "./images/toothbush.png";
      if (label === "밖에 나가자") image = "./images/shoes.png";
      if (label === "빵가게") image = "./images/paris_baguatte.png";
      if (label === "카트") image = "./images/outing_mart1.png";
      if (label === "초코우유") image = "./images/chocomilk.jpg";
      if (label === "물 마셔요") image = "./images/water.png";
      if (label === "소변") image = "./images/pee.png";
      if (label === "화장실 가요") image = "./images/pee.png";
      if (label === "유튜브 봐요") image = "./images/youtube.png";
      if (label === "버스 타요") image = "./images/bus.png";
      if (label === "소방차") image = "./images/fire truck.png";
      if (label === "경찰차") image = "./images/policecar.png";
      if (label === "커피숍") image = "./images/places/cafe_with_dad.png";
      return { label, value: label, speech: label, image };
    });
  }

  function choicePieces(choices) {
    return choices.map((label) => ({ label, value: label, speech: label }));
  }

  function ageChoicePieces(choices) {
    return choices.map((age) => ({ label: `${age}살`, value: age, speech: `${age}살` }));
  }

  function personTargetName(person) {
    return person.name || person.label;
  }

  function threeChoices(target, choices) {
    if (choices.includes(target)) return choices;
    const fallback = choices.filter((choice) => choice !== target);
    return [fallback[0] || target, target, fallback[1] || target].filter((choice, index, arr) => arr.indexOf(choice) === index);
  }

  function personRelationSpeech(person) {
    return person.label === person.relation
      ? `${person.label}야`
      : `${person.label}은 ${person.relation}이야`;
  }

  function personRelationCompleteParts(person) {
    if (person.label === person.relation) {
      return { prefix: "", answer: person.relation, suffix: "야" };
    }
    return { prefix: `${person.label}은 `, answer: person.relation, suffix: "이야" };
  }

  function symbolCompleteLabel(item) {
    return `${item.symbol}는 ${item.answer}`;
  }

  const vehicleStudyItems = [
    { label: "자동차", image: "./images/transport_car.png" },
    { label: "아빠 차", image: "./images/dad car.png" },
    { label: "버스", image: "./images/transport_bus.png" },
    { label: "버스 그림", image: "./images/bus.png", speech: "버스" },
    { label: "학교 버스", image: "./images/school bus.png" },
    { label: "콜택시", image: "./images/transport_calltaxi.png" },
    { label: "지하철", image: "./images/transport_subway.png" },
    { label: "지하철 타기", image: "./images/transport_subway_JM.png" },
    { label: "자전거", image: "./images/transport_bike.png" },
    { label: "탈것 퍼즐", image: "./images/knobpuzzle_vehicles.png", speech: "탈것" }
  ];

  const homeItems = [
    { label: "교구선택", nav: "studyTeachingAids", image: "./images/study_pegboard.png" },
    { label: "앱 공부",  nav: "studyAppLearning", image: "./images/stickerbook_number.png" }
  ];

  rest.studyTeachingAids = {
    title: "교구선택",
    helper: "교구를 선택하세요.",
    hero: [],
    items: teachingAidItems,
    layout: "main",
    showPlayer: false
  };

  rest.studyAppLearning = {
    title: "앱 공부",
    helper: "공부할 것을 선택하세요.",
    hero: [],
    items: appStudyItems,
    layout: "main",
    showPlayer: false
  };

  rest.stickerBookHome = {
    title: "스티커북", helper: "함께 꾸밀 스티커북을 골라요.", hero: [],
    items: [{ label: "화장실 스티커북", nav: "stickerBathroom", image: "./images/bathroom_book/room.png" }],
    layout: "stickerBook", bookShelf: true, showPlayer: false
  };
  rest.stickerBathroom = {
    title: "화장실 스티커북", helper: "", hero: [], items: [], layout: "stickerBook", showPlayer: false
  };
  for (const [chapter, title] of [["fixtures", "큰 물건 붙이기"], ["items", "생활용품 놓기"], ["routines", "생활 연습"]]) {
    rest["stickerBathroom_" + chapter] = {
      title, chapter, helper: "", hero: [], items: [], layout: "stickerBook", showPlayer: false
    };
  }

  for (const [book, label, nav] of [["kitchen", "주방", "stickerKitchen"], ["living", "거실", "stickerLiving"], ["bedroom", "침실", "stickerBedroom"]]) {
    rest.stickerBookHome.items.push({ label: label + " 스티커북", nav, image: "./images/home_books/" + book + "-room.png" });
    rest[nav] = { title: label + " 스티커북", book, helper: "", hero: [], items: [], layout: "stickerBook", showPlayer: false };
    for (const [chapter, title] of [["fixtures", "큰 가구 붙이기"], ["items", "생활용품 놓기"]]) {
      rest[nav + "_" + chapter] = { title: book !== "bedroom" && chapter === "fixtures" ? "가구와 가전 놓기" : title, book, chapter, helper: "", hero: [], items: [], layout: "stickerBook", showPlayer: false };
    }
  }

  rest.stickerKitchen_cooking = { title: "조리도구 올려놓기", book: "kitchen", chapter: "cooking", helper: "", hero: [], items: [], layout: "stickerBook", showPlayer: false };

  for (const [book, nav, title, chapterTitle] of [
    ["fridge", "stickerFridge", "냉장고 채우기", "냉장고 전체 채우기"],
    ["vanity", "stickerVanity", "화장대 정리하기", "화장대에 올려요"],
    ["wardrobe", "stickerWardrobe", "아빠 옷장 정리하기", "아빠 옷장에 넣어요"],
    ["momwardrobe", "stickerMomwardrobe", "엄마 옷장 정리하기", "엄마 옷장에 넣어요"],
    ["kidswardrobe", "stickerKidswardrobe", "어린이 옷장 정리하기", "어린이 옷장에 넣어요"],
    ["linen", "stickerLinen", "이불장 정리하기", "이불과 베개를 넣어요"],
    ["dress", "stickerDress", "옷입히기", "재민이 옷입히기"],
    ["shoe-cabinet", "stickerShoeCabinet", "신발장 스티커북", "신발 정리하기"],
    ["utility-room", "stickerUtilityRoom", "다용도실 스티커북", "빨래 준비하기"]
  ]) {
    rest[nav] = { title, book, helper: "", hero: [], items: [], layout: "stickerBook", showPlayer: false };
    rest[nav + "_items"] = { title: chapterTitle, book, chapter: "items", helper: "", hero: [], items: [], layout: "stickerBook", showPlayer: false };
  }

  rest.stickerTray = { title: "식판 차리기", book: "tray", helper: "", hero: [], items: [], layout: "stickerBook", showPlayer: false };
  rest.stickerBookHome.items.push({ label: "식판 스티커북", nav: "stickerTray", image: "./images/sticker_food/tray.png" });
  for (const [book, nav, chapters] of [
    ["fridge", "stickerFridge", [["drinks", "음료 넣기"], ["meals", "음식과 간식 넣기"], ["vegetables", "채소 넣기"], ["fruit", "과일 넣기"]]],
    ["tray", "stickerTray", [["rice", "밥과 국 차리기"], ["meal", "반찬 바꾸기"], ["fruit", "과일 간식 차리기"], ["snack", "맛있는 간식 차리기"]]],
    ["face", "stickerFace", [["shortHair", "짧은 머리 얼굴"], ["wavyHair", "물결 머리 얼굴"],
      ["photoShortHair", "실물 사진 · 짧은 머리"], ["photoWavyHair", "실물 사진 · 물결 머리"],
      ["photoGirl", "실물 여자아이"]]],
    ["body", "stickerBody", [["parts", "앞모습"], ["back", "뒤모습"]]]
  ]) {
    for (const [chapter, title] of chapters) rest[nav + "_" + chapter] = { title, book, chapter, helper: "", hero: [], items: [], layout: "stickerBook", showPlayer: false };
  }
  rest.stickerFace = { title: "얼굴 스티커북", book: "face", helper: "", hero: [], items: [], layout: "stickerBook", showPlayer: false };
  for (const [id, title] of [["cartoon", "만화 얼굴"], ["photoBoy", "실물 남자아이"]]) {
    rest["stickerFace_" + id] = { ...rest.stickerFace, title, chapterMenu: id };
  }
  rest.stickerBody = { title: "신체 이름 맞추기", book: "body", helper: "", hero: [], items: [], layout: "stickerBook", showPlayer: false };

  rest.studyRecyclingGame = {
    title: "분리수거 게임",
    helper: "물건을 맞는 분리수거통에 넣어보세요.",
    hero: [],
    items: [],
    layout: "recyclingGame",
    showPlayer: false,
    recycling: {
      bins: [
        { label: "캔", kind: "can", icon: "🥫", image: "./images/recycling_can.jpg" },
        { label: "종이", kind: "paper", icon: "📄", image: "./images/recycling_paper.jpg" },
        { label: "병", kind: "glass", icon: "🍾", image: "./images/recycling_glass.png" },
        { label: "플라스틱", kind: "plastic", icon: "🧴", image: "./images/recycling_plastic.jpg" },
        { label: "스티로폼", kind: "foam", icon: "□", image: "./images/recycling_foam.jpg" }
      ],
      items: [
        { label: "캔", kind: "can", icon: "🥫", image: "./images/recycling_can.jpg" },
        { label: "종이", kind: "paper", icon: "📄", image: "./images/recycling_paper.jpg" },
        { label: "병", kind: "glass", icon: "🍾", image: "./images/recycling_glass.png" },
        { label: "플라스틱병", kind: "plastic", icon: "🧴", image: "./images/recycling_plastic.jpg", speech: "플라스틱 병" },
        { label: "스티로폼", kind: "foam", icon: "□", image: "./images/recycling_foam.jpg" },
        { label: "우유팩", kind: "paper", icon: "🥛", image: "./images/recycling_paper.jpg" },
        { label: "음료캔", kind: "can", icon: "🥤", image: "./images/recycling_can.jpg" },
        { label: "유리병", kind: "glass", icon: "🍶", image: "./images/recycling_glass.png" },
        { label: "샴푸통", kind: "plastic", icon: "🧴", image: "./images/recycling_plastic.jpg" },
        { label: "스티로폼 상자", kind: "foam", icon: "□", image: "./images/recycling_foam.jpg" }
      ]
    }
  };

  const recyclingMaterials = [
    { kind: "paper", label: "종이", object: "신문지", speech: "종이 통에 넣었어요", crop: [8, 150, 516, 296] },
    { kind: "can", label: "캔", object: "음료수 캔", speech: "캔 통에 넣었어요", crop: [647, 11, 244, 490] },
    { kind: "vinyl", label: "비닐", object: "비닐봉지", speech: "비닐 통에 넣었어요", crop: [1058, 11, 422, 487] },
    { kind: "foam", label: "스티로폼", object: "스티로폼 조각", speech: "스티로폼 통에 넣었어요", crop: [11, 571, 506, 435] },
    { kind: "glass", label: "유리", object: "유리병", speech: "유리 통에 넣었어요", crop: [687, 522, 162, 495] }
  ].map(material => ({ ...material, image: "./images/recycling-materials.png", sheet: [1536, 1024] }));

  rest.studyRecyclingMaterials = {
    title: "분리수거 놀이",
    layout: "recyclingGame",
    recycling: {
      materials: true,
      bins: recyclingMaterials,
      items: recyclingMaterials.map(({ kind, object, image, sheet, crop }) => ({ kind, label: object, image, sheet, crop }))
    }
  };

  rest.studyFacePartsGame = {
    title: "얼굴 완성",
    helper: "눈, 코, 입, 눈썹, 귀를 얼굴에 붙여보세요.",
    hero: [],
    items: [],
    layout: "facePartsGame",
    showPlayer: false,
    faceParts: {
      parts: [
        { id: "eyebrows", label: "눈썹", speech: "눈썹" },
        { id: "eyes", label: "눈", speech: "눈" },
        { id: "ears", label: "귀", speech: "귀" },
        { id: "nose", label: "코", speech: "코" },
        { id: "mouth", label: "입", speech: "입" }
      ]
    }
  };

  rest.studyFacePartsMenu = {
    title: "얼굴",
    helper: "얼굴 완성 활동을 선택하세요.",
    hero: [],
    items: [
      { label: "얼굴 완성 1", nav: "studyFacePartsGame", image: "./images/face_game/jaemin_face_complete.png", imageFit: "cover" },
      { label: "얼굴 완성 2", nav: "studyFacePartsGameV2", image: "./images/face_game/face_complete_v2.png", imageFit: "cover" }
    ],
    layout: "main",
    showPlayer: false
  };

  rest.studyFacePartsGameV2 = {
    title: "얼굴 완성 2",
    helper: "눈썹, 눈, 코, 입, 귀를 얼굴에 붙여보세요.",
    hero: [],
    items: [],
    layout: "facePartsGame",
    showPlayer: false,
    faceParts: {
      version: 2,
      pieceOnlyTiles: true,
      baseImage: "./images/face_game/jaemin_face_complete.png",
      parts: [
        { id: "eyebrows", label: "눈썹", speech: "눈썹", image: "./images/face_game/jaemin_eyebrows.png" },
        { id: "eyes", label: "눈", speech: "눈", image: "./images/face_game/jaemin_eyes.png" },
        { id: "nose", label: "코", speech: "코", image: "./images/face_game/jaemin_nose.png" },
        { id: "mouth", label: "입", speech: "입", image: "./images/face_game/jaemin_mouth.png" },
        { id: "leftEar", kind: "ear", label: "왼쪽 귀", speech: "왼쪽 귀", image: "./images/face_game/jaemin_left_ear.png" },
        { id: "rightEar", kind: "ear", label: "오른쪽 귀", speech: "오른쪽 귀", image: "./images/face_game/jaemin_right_ear.png" }
      ]
    }
  };

  rest.studyMartCartGame = {
    title: "마트 카트",
    helper: "말풍선에 맞는 물건을 카트에 담아보세요.",
    hero: [],
    items: [],
    layout: "martCartGame",
    showPlayer: false,
    martCart: {
      driverImage: "./images/mart_cart_jaemin.png",
      items: [
        { id: "yogurt", label: "요플레", section: "유제품 코너", image: "./images/mart_items/yogurt.png", icon: "🥣" },
        { id: "yogurtDrink", label: "요구르트", section: "유제품 코너", image: "./images/mart_items/yogurt_drink.png", icon: "🥤" },
        { id: "milk", label: "흰우유", section: "유제품 코너", image: "./images/mart_items/milk.png", icon: "🥛" },
        { id: "strawberryMilk", label: "딸기우유", section: "유제품 코너", image: "./images/real_items/seoul_strawberry_milk_v2.png", icon: "🍓" },
        { id: "chocomilk", label: "초코우유", section: "유제품 코너", image: "./images/mart_items/chocomilk.png", icon: "🥛" },
        { id: "cheese", label: "치즈", section: "유제품 코너", image: "./images/real_items/cheese.jpg", icon: "🧀" },
        { id: "juice", label: "주스", section: "음료 코너", image: "./images/mart_items/juice.png", icon: "🧃" },
        { id: "waterJelly", label: "워터젤리", section: "음료 코너", image: "./images/mart_items/water_jelly.png", icon: "🧃" },
        { id: "soda", label: "탄산음료", section: "음료 코너", image: "./images/real_items/coca_cola_can_v2.png", icon: "🥤" },
        { id: "apple", label: "사과", section: "과일 코너", image: "./images/mart_items/apple.png", icon: "🍎" },
        { id: "strawberry", label: "딸기", section: "과일 코너", image: "./images/mart_items/strawberry.png", icon: "🍓" },
        { id: "banana", label: "바나나", section: "과일 코너", image: "./images/mart_items/banana.png", icon: "🍌" },
        { id: "grape", label: "포도", section: "과일 코너", image: "./images/mart_items/grape.png", icon: "🍇" },
        { id: "pineapple", label: "파인애플", section: "과일 코너", image: "./images/mart_items/pineapple_real_v2.png", icon: "🍍" },
        { id: "watermelon", label: "수박", section: "과일 코너", image: "./images/mart_items/watermelon.png", icon: "🍉" },
        { id: "carrot", label: "당근", section: "채소 코너", image: "./images/mart_items/carrot_real_v3.png", icon: "🥕" },
        { id: "tomato", label: "토마토", section: "채소 코너", image: "./images/mart_items/tomato.png", icon: "🍅" },
        { id: "pepper", label: "피망", section: "채소 코너", image: "./images/mart_items/pepper.png", icon: "🫑" },
        { id: "snack", label: "과자", section: "과자 코너", image: "./images/real_items/crackers_v2.png", icon: "🍪" },
        { id: "chips", label: "스낵", section: "과자 코너", image: "./images/real_items/potato_chips_v2.png", icon: "🍟" },
        { id: "cookie", label: "쿠키", section: "과자 코너", image: "./images/real_items/cookies_v2.png", icon: "🍪" },
        { id: "pork", label: "돼지고기", section: "정육 코너", image: "./images/real_items/pork.jpg", icon: "🥩" },
        { id: "chicken", label: "닭고기", section: "정육 코너", image: "./images/real_items/chicken.jpg", icon: "🍗" },
        { id: "beef", label: "소고기", section: "정육 코너", image: "./images/real_items/beef.jpg", icon: "🥩" },
        { id: "egg", label: "계란", section: "계란 코너", image: "./images/mart_items/egg.png", icon: "🥚" }
      ]
    }
  };

  rest.studyTrafficLightGame = {
    title: "신호등",
    helper: "초록불에는 건너고 빨간불에는 멈춰요.",
    hero: [],
    items: [],
    layout: "trafficLightGame",
    showPlayer: false,
    trafficLight: {
      walkerImage: "./images/traffic_game/jaemin_walk.png",
      crosswalkImage: "./images/traffic_game/crosswalk.jpg",
      trafficLightImage: "./images/traffic_game/traffic_light.jpg",
      carImages: [
        "./images/traffic_game/car_silver.png",
        "./images/traffic_game/car_blue.png",
        "./images/traffic_game/car_red.png"
      ]
    }
  };

  rest.studyNumbers = {
    title: "숫자",
    helper: "숫자 공부를 선택하세요.",
    hero: [],
    items: [
      { label: "자동차 주차장", nav: "studyCarParking", image: "./images/traffic_game/car_blue.png" },
      { label: "숫자 퍼즐", nav: "studyNumberPuzzle", image: "./images/knobpuzzle_numbers.png" },
      { label: "숫자 퍼즐 2", nav: "studyNumberPuzzle2", image: "./images/knobpuzzle_numbers2.png" },
      { label: "숫자 카드", nav: "studySticker_6", image: "./images/real_items/calendar_learning.jpg" }
    ],
    layout: "main",
    showPlayer: false
  };

  rest.studyCarParking = {
    title: "자동차 주차장",
    layout: "studyPlay",
    activity: "parking",
    image: "./images/traffic_game/car_blue.png"
  };

  rest.studyTodayCalendar = {
    title: "오늘 달력",
    layout: "studyPlay",
    activity: "calendar"
  };

  rest.studyNumberPuzzle = {
    title: "숫자 퍼즐",
    helper: "카드를 끌어서 같은 숫자 빈칸에 맞춰요.",
    hero: [],
    items: [],
    layout: "studyPuzzle",
    showPlayer: false,
    puzzle: {
      title: "1부터 10까지",
      completeSpeech: "숫자 퍼즐 완료! 정말 잘했어요!",
      slots: [
        { label: "1", value: "1", speech: "일" },
        { label: "2", value: "2", speech: "이" },
        { label: "3", value: "3", speech: "삼" },
        { label: "4", value: "4", speech: "사" },
        { label: "5", value: "5", speech: "오" },
        { label: "6", value: "6", speech: "육" },
        { label: "7", value: "7", speech: "칠" },
        { label: "8", value: "8", speech: "팔" },
        { label: "9", value: "9", speech: "구" },
        { label: "10", value: "10", speech: "십" }
      ],
      pieces: [
        { label: "1", value: "1", speech: "일" },
        { label: "2", value: "2", speech: "이" },
        { label: "3", value: "3", speech: "삼" },
        { label: "4", value: "4", speech: "사" },
        { label: "5", value: "5", speech: "오" },
        { label: "6", value: "6", speech: "육" },
        { label: "7", value: "7", speech: "칠" },
        { label: "8", value: "8", speech: "팔" },
        { label: "9", value: "9", speech: "구" },
        { label: "10", value: "10", speech: "십" }
      ]
    }
  };

  rest.studyNumberPuzzle2 = {
    title: "숫자 퍼즐 2",
    helper: "아래 숫자를 끌어서 나무판의 같은 숫자 자리에 맞춰요.",
    hero: [],
    items: [],
    layout: "studyPuzzle",
    showPlayer: false,
    puzzle: {
      title: "숫자 퍼즐 2",
      presentation: "number",
      theme: "wood",
      trayBatchSize: 3,
      successOverlay: true,
      completeSpeech: "숫자 퍼즐 2 완료! 정말 잘했어요!",
      slots: [
        { label: "1", value: "1", speech: "일" },
        { label: "2", value: "2", speech: "이" },
        { label: "3", value: "3", speech: "삼" },
        { label: "4", value: "4", speech: "사" },
        { label: "5", value: "5", speech: "오" },
        { label: "6", value: "6", speech: "육" },
        { label: "7", value: "7", speech: "칠" },
        { label: "8", value: "8", speech: "팔" },
        { label: "9", value: "9", speech: "구" },
        { label: "10", value: "10", speech: "십" }
      ],
      pieces: [
        { label: "1", value: "1", speech: "일" },
        { label: "2", value: "2", speech: "이" },
        { label: "3", value: "3", speech: "삼" },
        { label: "4", value: "4", speech: "사" },
        { label: "5", value: "5", speech: "오" },
        { label: "6", value: "6", speech: "육" },
        { label: "7", value: "7", speech: "칠" },
        { label: "8", value: "8", speech: "팔" },
        { label: "9", value: "9", speech: "구" },
        { label: "10", value: "10", speech: "십" }
      ]
    }
  };

  rest.studyHangul = {
    title: "한글",
    helper: "공부할 것을 선택하세요.",
    hero: [],
    items: [
      { label: "한글 퍼즐", nav: "studyHangulPuzzle", image: "./images/real_items/hangul_learning.jpg" },
      { label: "가나다라 버전1", nav: "studyHangulGanadaraPuzzle", image: "./images/real_items/hangul_learning.jpg" },
      { label: "가나다라 버전2", nav: "studyHangulGanadaraPuzzleV2", image: "./images/real_items/hangul_learning.jpg" },
      { label: "한글 노래", nav: "playSchool_hangulsongs", image: "./images/real_items/hangul_learning.jpg" },
      { label: "ㄱㄴㄷ", nav: "studyHangulLetters", image: "./images/real_items/hangul_learning.jpg" },
      { label: "이름", nav: "studyNames", image: "./images/person/me.png" }
    ],
    layout: "main",
    showPlayer: false
  };

  rest.studyHangulPuzzle = {
    title: "한글 퍼즐",
    helper: "글자 조각을 끌어서 같은 글자 자리에 맞춰요.",
    hero: [],
    items: [],
    layout: "studyPuzzle",
    showPlayer: false,
    puzzle: {
      title: "ㄱ부터 ㅎ까지",
      pageSize: 5,
      completeSpeech: "한글 퍼즐 완료! 정말 잘했어요!",
      slots: hangulLetterItems.map(({ label, speech }) => ({ label, value: label, speech })),
      pieces: hangulLetterItems.map(({ label, speech }) => ({ label, value: label, speech }))
    }
  };

  rest.studyHangulGanadaraPuzzle = {
    title: "가나다라 버전1",
    helper: "글자 조각을 끌어서 같은 글자 자리에 맞춰요.",
    hero: [],
    items: [],
    layout: "studyPuzzle",
    showPlayer: false,
    puzzle: {
      title: "가나다라 버전1 퍼즐",
      completeSpeech: "가나다라 버전1 퍼즐 완료! 정말 잘했어요!",
      slots: [
        { label: "가", value: "ga", speech: "가" },
        { label: "나", value: "na", speech: "나" },
        { label: "다", value: "da", speech: "다" },
        { label: "라", value: "ra", speech: "라" }
      ],
      pieces: [
        { label: "가", value: "ga", speech: "가" },
        { label: "나", value: "na", speech: "나" },
        { label: "다", value: "da", speech: "다" },
        { label: "라", value: "ra", speech: "라" }
      ]
    }
  };

  rest.studyHangulGanadaraPuzzleV2 = {
    title: "가나다라 버전2",
    helper: "아래 글자를 위로 끌어서 같은 글자 칸에 맞춰요.",
    hero: [],
    items: [],
    layout: "studyPuzzle",
    showPlayer: false,
    puzzle: {
      title: "가나다라 버전2 퍼즐",
      presentation: "number",
      completeSpeech: "가나다라 버전2 퍼즐 완료! 정말 잘했어요!",
      slots: [
        { label: "가", value: "ga", speech: "가" },
        { label: "나", value: "na", speech: "나" },
        { label: "다", value: "da", speech: "다" },
        { label: "라", value: "ra", speech: "라" }
      ],
      pieces: [
        { label: "가", value: "ga", speech: "가" },
        { label: "나", value: "na", speech: "나" },
        { label: "다", value: "da", speech: "다" },
        { label: "라", value: "ra", speech: "라" }
      ]
    }
  };

  rest.studyHangulLetters = {
    title: "ㄱㄴㄷ",
    helper: "글자를 누르면 읽어 줘요.",
    hero: [],
    items: hangulLetterItems,
    layout: "main",
    showPlayer: false
  };

  rest.studyNames = {
    title: "이름",
    helper: "이름을 누르면 읽어 줘요.",
    hero: [],
    items: nameStudyItems,
    layout: "main",
    showPlayer: false
  };

  rest.studyNameBadge = {
    title: "이름표 만들기",
    layout: "studyPlay",
    activity: "badge",
    people: [
      { label: "나", name: "홍재민", image: "./images/person/me.png", speech: "내 이름은 홍재민이야", distractors: "김진리" },
      { label: "아빠", name: "홍진혁", image: "./images/person/dad.png", speech: "아빠 이름은 홍진혁이야", distractors: "김재리" },
      { label: "엄마", name: "김주리", image: "./images/person/mom.png", speech: "엄마 이름은 김주리야", distractors: "홍재혁" }
    ]
  };

  rest.studyPeople = {
    title: "사람",
    helper: "사람을 골라 이름과 관계를 배워요.",
    hero: [],
    items: studyPeopleProfiles.map((person) => ({
      label: person.label,
      nav: `studyPerson_${person.key}`,
      image: person.image,
      icon: person.icon,
      imageFit: person.imageFit,
      speech: person.speech || person.label
    })),
    layout: "main",
    showPlayer: false
  };

  rest.studySymbolMatching = {
    title: "상징 매칭",
    helper: "그림을 보고 맞는 말을 골라요.",
    hero: [],
    items: symbolMatchingItems.map((item) => ({
      label: item.symbol,
      nav: `studySymbolMatch_${item.key}`,
      image: item.image,
      speech: item.answer
    })),
    layout: "main",
    showPlayer: false
  };

  rest.studySymbolMatchingMenu = {
    title: "상징 매칭",
    helper: "상징 매칭 활동을 선택하세요.",
    hero: [],
    items: [
      { label: "상징 매칭 1", nav: "studySymbolMatching", image: "./images/cake.jpg", imageFit: "cover" },
      { label: "상징 매칭 2", nav: "studySymbolMatchingV2", image: "./images/birthday.png", imageFit: "cover" }
    ],
    layout: "main",
    showPlayer: false
  };

  symbolMatchingItems.forEach((item) => {
    const completeLabel = symbolCompleteLabel(item);
    rest[`studySymbolMatch_${item.key}`] = {
      title: item.symbol,
      helper: `${item.symbol} 그림은 무슨 말이야?`,
      hero: [],
      items: [],
      layout: "studyPuzzle",
      showPlayer: false,
      puzzle: {
        title: `${item.symbol} 상징 매칭`,
        image: item.image,
        imageLabel: item.symbol,
        theme: "people",
        hideTrayWhenComplete: true,
        completeSpeech: completeLabel,
        slots: [
          {
            label: item.answer,
            value: item.answer,
            speech: item.answer,
            placeholder: "무슨 말?",
            completeLabel,
            completePrefix: `${item.symbol}는 `,
            completeAnswer: item.answer,
            completeSuffix: ""
          }
        ],
        pieces: symbolChoicePieces(item.choices)
      }
    };
  });

  rest.studySymbolMatchingV2 = {
    title: "상징 매칭 2",
    helper: "위의 상징 칸에 맞는 말 카드를 끌어다 놓아요.",
    hero: [],
    items: [],
    layout: "studyPuzzle",
    showPlayer: false,
    puzzle: {
      title: "상징 매칭 2",
      theme: "symbol-grid",
      pageSize: 4,
      completeSpeech: "상징 매칭 2 완료! 정말 잘했어요!",
      slots: symbolMatchingItems.map((item) => ({
        label: item.symbol,
        value: item.answer,
        image: item.image,
        speech: item.symbol,
        completeLabel: item.answer
      })),
      pieces: symbolMatchingItems.map((item) => ({
        label: item.answer,
        value: item.answer,
        speech: item.answer,
        image: symbolPieceImage(item)
      }))
    }
  };

  studyPeopleProfiles.forEach((person) => {
    const screenKey = `studyPerson_${person.key}`;
    const targetName = personTargetName(person);
    const nameChoices = threeChoices(targetName, studyPeopleNameChoices);
    const relationChoices = threeChoices(person.relation, studyPeopleRelationChoices);
    const relationParts = personRelationCompleteParts(person);
    const menuItems = [
      { label: "이름 맞추기", nav: `${screenKey}_name`, image: person.image, icon: person.icon, imageFit: person.imageFit },
      { label: "누구인지 맞추기", nav: `${screenKey}_relation`, image: person.image, icon: person.icon, imageFit: person.imageFit }
    ];
    if (person.age) {
      menuItems.splice(1, 0, { label: "나이 맞추기", nav: `${screenKey}_age`, image: "./images/stickerbook_number.png" });
    }

    rest[screenKey] = {
      title: person.label,
      helper: "무엇을 배울지 골라요.",
      hero: [],
      items: menuItems,
      layout: "main",
      showPlayer: false
    };

    rest[`${screenKey}_name`] = {
      title: `${person.label} 이름`,
      helper: person.key === "me" ? "나의 이름은 누구야?" : `${person.label} 이름은 누구야?`,
      hero: [],
      items: [],
      layout: "studyPuzzle",
      showPlayer: false,
      puzzle: {
        title: `${person.label} 이름 맞추기`,
        image: person.image,
        imageLabel: person.label,
        theme: "people",
        hideTrayWhenComplete: true,
        completeSpeech: person.key === "me" ? `내 이름은 ${targetName}이야` : `${person.label} 이름은 ${targetName}이야`,
        slots: [
          {
            label: targetName,
            value: targetName,
            speech: targetName,
            placeholder: "이름",
            completeLabel: person.key === "me" ? `내 이름은 ${targetName}이야` : `${person.label} 이름은 ${targetName}이야`,
            completePrefix: person.key === "me" ? "내 이름은 " : `${person.label} 이름은 `,
            completeAnswer: targetName,
            completeSuffix: "이야"
          }
        ],
        pieces: choicePieces(nameChoices)
      }
    };

    rest[`${screenKey}_relation`] = {
      title: `${person.label} 누구`,
      helper: `${person.label}은 누구야?`,
      hero: [],
      items: [],
      layout: "studyPuzzle",
      showPlayer: false,
      puzzle: {
        title: `${person.label} 누구인지 맞추기`,
        image: person.image,
        imageLabel: person.label,
        theme: "people",
        hideTrayWhenComplete: true,
        completeSpeech: personRelationSpeech(person),
        slots: [
          {
            label: person.relation,
            value: person.relation,
            speech: person.relation,
            placeholder: "누구",
            completeLabel: personRelationSpeech(person),
            completePrefix: relationParts.prefix,
            completeAnswer: relationParts.answer,
            completeSuffix: relationParts.suffix
          }
        ],
        pieces: choicePieces(relationChoices)
      }
    };

    if (person.age) {
      rest[`${screenKey}_age`] = {
        title: `${person.label} 나이`,
        helper: "내 나이는 몇 살이야?",
        hero: [],
        items: [],
        layout: "studyPuzzle",
        showPlayer: false,
        puzzle: {
          title: `${person.label} 나이 맞추기`,
          image: person.image,
          imageLabel: person.label,
          theme: "people",
          hideTrayWhenComplete: true,
          completeSpeech: `내 나이는 ${person.age}살이야`,
          slots: [
            {
              label: `${person.age}살`,
              value: person.age,
              speech: `${person.age}살`,
              placeholder: "몇 살",
              completeLabel: `내 나이는 ${person.age}살이야`,
              completePrefix: "내 나이는 ",
              completeAnswer: `${person.age}살`,
              completeSuffix: "이야"
            }
          ],
          pieces: ageChoicePieces(studyPeopleAgeChoices)
        }
      };
    }
  });

  rest.studyNamePuzzleJaemin = {
    title: "홍재민",
    helper: "이름 조각을 끌어서 맞춰요.",
    hero: [],
    items: [],
    layout: "studyPuzzle",
    showPlayer: false,
    puzzle: {
      title: "홍재민 이름 퍼즐",
      image: "./images/person/me.png",
      imageLabel: "홍재민",
      completeSpeech: "내 이름은 홍재민이야",
      slots: [
        { label: "홍", value: "hong", speech: "홍" },
        { label: "재", value: "jae", speech: "재" },
        { label: "민", value: "min", speech: "민" }
      ],
      pieces: [
        { label: "홍", value: "hong", speech: "홍" },
        { label: "재", value: "jae", speech: "재" },
        { label: "민", value: "min", speech: "민" }
      ]
    }
  };

  rest.studyNamePuzzleDad = {
    title: "아빠 홍진혁",
    helper: "이름 조각을 끌어서 맞춰요.",
    hero: [],
    items: [],
    layout: "studyPuzzle",
    showPlayer: false,
    puzzle: {
      title: "아빠 홍진혁 이름 퍼즐",
      image: "./images/person/dad.png",
      imageLabel: "아빠 홍진혁",
      completeSpeech: "아빠 이름은 홍진혁이야",
      slots: [
        { label: "홍", value: "hong", speech: "홍" },
        { label: "진", value: "jin", speech: "진" },
        { label: "혁", value: "hyeok", speech: "혁" }
      ],
      pieces: [
        { label: "홍", value: "hong", speech: "홍" },
        { label: "진", value: "jin", speech: "진" },
        { label: "혁", value: "hyeok", speech: "혁" }
      ]
    }
  };

  rest.studyNamePuzzleMom = {
    title: "엄마 김주리",
    helper: "이름 조각을 끌어서 맞춰요.",
    hero: [],
    items: [],
    layout: "studyPuzzle",
    showPlayer: false,
    puzzle: {
      title: "엄마 김주리 이름 퍼즐",
      image: "./images/person/mom.png",
      imageLabel: "엄마 김주리",
      completeSpeech: "엄마 이름은 김주리야",
      slots: [
        { label: "김", value: "kim", speech: "김" },
        { label: "주", value: "ju", speech: "주" },
        { label: "리", value: "ri", speech: "리" }
      ],
      pieces: [
        { label: "김", value: "kim", speech: "김" },
        { label: "주", value: "ju", speech: "주" },
        { label: "리", value: "ri", speech: "리" }
      ]
    }
  };

  rest.studyNamePuzzleJaeminV2 = {
    title: "홍재민 버전2",
    helper: "아래 이름 글자를 위로 끌어서 맞춰요.",
    hero: [],
    items: [],
    layout: "studyPuzzle",
    showPlayer: false,
    puzzle: {
      title: "홍재민 버전2 이름 퍼즐",
      presentation: "number",
      completeSpeech: "내 이름은 홍재민이야",
      slots: [
        { label: "홍", value: "hong", speech: "홍" },
        { label: "재", value: "jae", speech: "재" },
        { label: "민", value: "min", speech: "민" }
      ],
      pieces: [
        { label: "홍", value: "hong", speech: "홍" },
        { label: "재", value: "jae", speech: "재" },
        { label: "민", value: "min", speech: "민" }
      ]
    }
  };

  rest.studyNamePuzzleDadV2 = {
    title: "아빠 홍진혁 버전2",
    helper: "아래 이름 글자를 위로 끌어서 맞춰요.",
    hero: [],
    items: [],
    layout: "studyPuzzle",
    showPlayer: false,
    puzzle: {
      title: "아빠 홍진혁 버전2 이름 퍼즐",
      presentation: "number",
      completeSpeech: "아빠 이름은 홍진혁이야",
      slots: [
        { label: "홍", value: "hong", speech: "홍" },
        { label: "진", value: "jin", speech: "진" },
        { label: "혁", value: "hyeok", speech: "혁" }
      ],
      pieces: [
        { label: "홍", value: "hong", speech: "홍" },
        { label: "진", value: "jin", speech: "진" },
        { label: "혁", value: "hyeok", speech: "혁" }
      ]
    }
  };

  rest.studyNamePuzzleMomV2 = {
    title: "엄마 김주리 버전2",
    helper: "아래 이름 글자를 위로 끌어서 맞춰요.",
    hero: [],
    items: [],
    layout: "studyPuzzle",
    showPlayer: false,
    puzzle: {
      title: "엄마 김주리 버전2 이름 퍼즐",
      presentation: "number",
      completeSpeech: "엄마 이름은 김주리야",
      slots: [
        { label: "김", value: "kim", speech: "김" },
        { label: "주", value: "ju", speech: "주" },
        { label: "리", value: "ri", speech: "리" }
      ],
      pieces: [
        { label: "김", value: "kim", speech: "김" },
        { label: "주", value: "ju", speech: "주" },
        { label: "리", value: "ri", speech: "리" }
      ]
    }
  };

  rest.studyVehicles = {
    title: "탈것",
    helper: "탈것을 누르면 읽어 줘요.",
    hero: [],
    items: vehicleStudyItems,
    layout: "main",
    showPlayer: false
  };

  // 스티커북
  rest.studySticker = {
    title: "스티커북",
    helper: "원하는 종류를 선택하세요. (더 많은 종류는 「다음」)",
    hero: [],
    items: [
      ...stickerKinds.slice(0, 6).map((sub, i) => ({
        label: sub.label,
        nav: `studySticker_${i + 1}`,
        image: sub.image
      })),
      { label: "다음", nav: "studySticker_p2", image: "./images/study.png" }
    ],
    layout: "main",
    showPlayer: false
  };

  rest.studySticker_p2 = {
    title: "스티커북",
    helper: "나머지 종류를 선택하세요. (앞 화면은 「이전」)",
    hero: [],
    items: [
      ...stickerKinds.slice(6, 10).map((sub, i) => ({
        label: sub.label,
        nav: `studySticker_${i + 7}`,
        image: sub.image
      })),
      { label: "이전", nav: "studySticker", image: "./images/study.png" }
    ],
    layout: "main",
    showPlayer: false
  };

  stickerKinds.forEach((sub, i) => {
    const k = `studySticker_${i + 1}`;
    rest[k] = {
      title: sub.label,
      helper: "그림을 누르면 읽어 줘요.",
      hero: [],
      items: [],
      layout: "spotlight",
      spotlight: { image: sub.image, label: sub.label },
      teachingAidId: "studySticker",
      showPlayer: false
    };
  });

  // 꼭지퍼즐
  rest.studyKnobPuzzle = {
    title: "꼭지퍼즐",
    helper: "원하는 종류를 선택하세요.",
    hero: [],
    items: knobKinds.map((sub, i) => ({
      label: sub.label,
      nav: `studyKnobPuzzle_${i + 1}`,
      image: sub.image
    })),
    layout: "main",
    showPlayer: false
  };

  knobKinds.forEach((sub, i) => {
    const k = `studyKnobPuzzle_${i + 1}`;
    let items;
    if (sub.label === "숫자") {
      items = [
        { label: `${sub.label} · 1번`, image: "./images/knobpuzzle_numbers.png" },
        { label: `${sub.label} · 2번`, image: "./images/knobpuzzle_numbers2.png" },
        { label: `${sub.label} · 3번`, image: "./images/knobpuzzle_numbers3.png" },
        { label: `${sub.label} · 4번`, image: "./images/knobpuzzle_numbers.png" },
        { label: `${sub.label} · 5번`, image: "./images/knobpuzzle_numbers2.png" },
        { label: `${sub.label} · 6번`, image: "./images/knobpuzzle_numbers3.png" }
      ];
    } else if (sub.label === "모양") {
      items = [
        { label: `${sub.label} · 1번`, image: "./images/knobpuzzle_shapes2.png" },
        { label: `${sub.label} · 2번`, image: "./images/knobpuzzle_shapes.png" },
        { label: `${sub.label} · 3번`, image: "./images/knobpuzzle_shapes2.png" },
        { label: `${sub.label} · 4번`, image: "./images/knobpuzzle_shapes.png" },
        { label: `${sub.label} · 5번`, image: "./images/knobpuzzle_shapes2.png" },
        { label: `${sub.label} · 6번`, image: "./images/knobpuzzle_shapes.png" }
      ];
    } else {
      items = Array.from({ length: 6 }, (_, j) => ({
        label: `${sub.label} · ${j + 1}번`,
        image: sub.image
      }));
    }
    const visibleCount = sub.label === "숫자" ? 3 : (sub.label === "모양" ? 2 : 6);
    rest[k] = {
      title: sub.label,
      helper: "원하는 항목을 선택하세요.",
      hero: [],
      items: items.map((row, j) => ({
        label: row.label,
        nav: `${k}_${j + 1}`,
        image: j < visibleCount ? row.image : BLANK_TILE_IMAGE
      })),
      layout: "main",
      showPlayer: false
    };
    items.forEach((row, j) => {
      const leafKey = `${k}_${j + 1}`;
      const isBlankSlot =
        (sub.label === "숫자" && j >= 3) ||
        (sub.label === "모양" && j >= 2);
      rest[leafKey] = isBlankSlot
        ? { title: row.label, helper: "완료하려면 버튼을 눌러 주세요.", hero: [], items: [], layout: "empty", teachingAidId: "studyKnobPuzzle", showPlayer: false }
        : {
          title: row.label,
          helper: "그림을 누르면 읽어 줘요.",
          hero: [],
          items: [],
          layout: "spotlight",
          spotlight: { image: row.image, label: row.label },
          teachingAidId: "studyKnobPuzzle",
          showPlayer: false
        };
    });
  });

  // 나머지 공부하기 항목
  defs.forEach((d) => {
    const isSpotlightStudy =
      d.key === "studyPeg" || d.key === "studySoundCard" || d.key === "studyColorPencil";
    const isBlankCard = d.key === "studyCard";
    rest[d.key] = isSpotlightStudy
      ? {
        title: d.label,
        helper: "그림을 누르면 읽어 줘요.",
        hero: [],
        items: [],
        layout: "spotlight",
        spotlight: { image: d.studyTileImage || "./images/study.png", label: d.label },
        teachingAidId: d.key,
        showPlayer: false
      }
      : {
        title: d.label,
        helper: "원하는 종류를 선택하세요.",
        hero: [],
        items: d.subs.map((sub, i) => ({
          label: sub,
          nav: `${d.key}_${i + 1}`,
          image: isBlankCard ? BLANK_TILE_IMAGE : (d.studyTileImage || "./images/study.png")
        })),
        layout: "main",
        showPlayer: false
      };
    if (isSpotlightStudy) return;
    d.subs.forEach((sub, i) => {
      const k = `${d.key}_${i + 1}`;
      rest[k] = isBlankCard
        ? { title: sub, helper: "완료하려면 버튼을 눌러 주세요.", hero: [], items: [], layout: "empty", teachingAidId: d.key, showPlayer: false }
        : {
          title: sub,
          helper: "원하는 항목을 선택하세요.",
          hero: [],
          items: Array.from({ length: 6 }, (_, j) => ({
            label: `${sub} · ${j + 1}번`,
            image: "./images/study.png",
            teachingAidTaskId: `${k}_${j + 1}`,
            teachingAidId: d.key
          })),
          teachingAidId: d.key,
          layout: "main",
          showPlayer: false
        };
    });
  });

  // Reuse the family's own learning materials in the tap-based play school.
  const playContent = {
    family: studyPeopleProfiles.filter(person => ['me', 'mom', 'dad'].includes(person.key))
      .map(person => ({ id: person.key, label: person.relation, image: person.image })),
    peopleNames: {
      friends: studyPeopleProfiles.filter(person => person.relation === '친구' && person.key !== 'yunhee2')
        .map(person => ({ id: person.key, label: person.label, image: person.image })),
      family: studyPeopleProfiles.filter(person => person.name && person.image)
        .map(person => ({ id: person.key, label: person.name, image: person.image }))
    },
    associations: ['toilet', 'carKey', 'spoon', 'toothpaste', 'fireStation', 'policeStation'].map(key => {
      const item = symbolMatchingItems.find(value => value.key === key);
      const answer = symbolChoicePieces([item.answer])[0];
      return { id: item.key, label: answer.label, image: answer.image, cueImage: item.image, cueLabel: item.symbol };
    }),
    name: {
      label: rest.studyNamePuzzleJaemin.title,
      image: rest.studyNamePuzzleJaemin.puzzle.image,
      letters: rest.studyNamePuzzleJaemin.puzzle.slots.map(slot => ({ id: slot.value, label: slot.label }))
    }
  };
  return { homeItems, rest, playContent };
}

const STUDY_SCREEN_MAP = buildStudyScreensMap();

// ── 앱 전체 데이터 ────────────────────────────────────────────────────────────
