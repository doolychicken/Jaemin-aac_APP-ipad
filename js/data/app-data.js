/**
 * app-data.js — 일반 화면 데이터와 YouTube 목록
 *
 * 메인, 사람, 일정, 날짜, 아이패드, 밥/간식, 화장실, 외출, 날씨 화면은
 * 이 파일에서 관리합니다. 공부하기 관련 화면은 study-data.js에 있습니다.
 */

function photoAacItem(prefix, index, label) {
  const assetPrefix = prefix === "routine" ? "routine_ai" : prefix;
  const routineReplacement = {
    4: "routine_ai_04_soap.jpg",
    5: "routine_ai_05_v2.jpg",
    6: "routine_ai_06_vanity.jpg",
    7: "routine_ai_07_vanity.jpg",
    8: "routine_ai_08_photo_white_shirt.jpg",
    9: "routine_ai_09_photo.jpg"
  };
  const assetName = prefix === "routine" && routineReplacement[index]
    ? routineReplacement[index]
    : `${assetPrefix}_${String(index).padStart(2, "0")}.jpg`;
  return photoAacCard(label, assetName);
}

function photoAacCard(label, assetName, directory = "./images/photo_aac/") {
  return {
    label,
    speech: label,
    image: directory + assetName,
    imageFit: "contain",
    embeddedLabel: false
  };
}

const SCHOOL_PLACE_CARD = photoAacCard("학교", "outing_school1.png", "./images/");
const COMMUNICATION_TEACHER_PHOTO = "./images/person/사람과소통 김지은선생님1.png";

const PHOTO_AAC_CELEBRATION = {
  birthday: photoAacCard("생일 축하해요", "birthday-celebration.webp"),
  cake: photoAacCard("생일 케이크", "birthday-cake.webp"),
  candle: photoAacCard("생일 초", "birthday-candle.webp"),
  hat: photoAacCard("생일 모자", "birthday-hat.webp"),
  gift: photoAacCard("선물", "birthday-gift.webp"),
  karaoke: photoAacCard("노래방", "karaoke-room.webp"),
  microphone: photoAacCard("마이크", "karaoke-microphone.webp")
};

const PHOTO_AAC_WEATHER_ITEMS = {
  umbrella: photoAacCard("우산", "weather/umbrella.webp"),
  rainBoots: photoAacCard("장화", "weather/rain-boots.webp"),
  sunscreen: photoAacCard("선크림", "weather/sunscreen.webp"),
  sunCap: photoAacCard("햇빛을 가리는 모자", "weather/sun-cap.webp")
};

const transportAacCard = (label, name) => photoAacCard(label, `transport/${name}.webp`);
const PHOTO_AAC_TRANSPORT = {
  policeCar: photoAacCard("경찰차", "policecar.png", "./images/"),
  policeStation: photoAacCard("경찰서", "policestation.png", "./images/"),
  fireEngine: photoAacCard("소방차", "fire truck.png", "./images/"),
  fireStation: photoAacCard("소방서", "fire_station.png", "./images/"),
  firefighter: transportAacCard("불을 끄는 소방관", "firefighter"),
  ambulance: transportAacCard("구급차", "ambulance"),
  patient: transportAacCard("응급환자", "patient"),
  hospital: transportAacCard("병원", "hospital"),
  bus: photoAacCard("버스", "bus.png", "./images/"),
  transitCard: transportAacCard("교통카드", "transit-card"),
  fareReader: transportAacCard("버스 카드 단말기", "bus-fare-reader"),
  stopButton: transportAacCard("하차벨", "bus-stop-button"),
  busInterior: transportAacCard("버스 안", "bus-interior"),
  subway: transportAacCard("지하철", "subway"),
  subwayInterior: transportAacCard("지하철 안", "subway-interior"),
  subwayStation: transportAacCard("지하철역", "subway-station"),
  taxi: transportAacCard("택시", "taxi"),
  taxiDriver: transportAacCard("택시 기사님", "taxi-driver"),
  airplane: transportAacCard("비행기", "airplane"),
  airport: transportAacCard("공항", "airport"),
  pilot: transportAacCard("비행기 조종사", "pilot")
};

const PHOTO_AAC_SECTIONS = [
  {
    key: "photoAacActions",
    title: "동작",
    items: [
      ...[2, 3, 4, 5, 7, 8, 13].map((index, position) =>
        photoAacItem("actions", index, ["악수하다", "인사하다", "뽀뽀하다", "손잡다", "만세하다", "팔들어", "하이파이브"][position])
      ),
      photoAacItem("daily", 4, "안아주다"),
      photoAacItem("outing_weather", 1, "점프하다"),
      photoAacItem("outing_weather", 2, "달리다"),
      photoAacItem("outing_weather", 3, "올라간다"),
      photoAacItem("outing_weather", 4, "내려간다")
    ]
  },
  {
    key: "photoAacDirections",
    title: "방향",
    items: [
      photoAacItem("preferred", 9, "오른쪽"),
      photoAacItem("preferred", 10, "왼쪽"),
      photoAacItem("preferred", 7, "위"),
      photoAacItem("preferred", 8, "아래")
    ]
  },
  {
    key: "photoAacFeelings",
    title: "감정과 느낌",
    items: [
      photoAacItem("preferred", 4, "울고싶다"),
      ...["짜증난다", "기쁘다", "슬프다"].map((label, index) => photoAacItem("feelings_hobbies", index + 4, label)),
      photoAacItem("daily", 8, "덥다"),
      photoAacItem("daily", 9, "춥다"),
      photoAacItem("daily", 11, "차갑다"),
      photoAacItem("daily", 12, "뜨겁다"),
      photoAacItem("daily", 16, "사랑해요")
    ]
  },
  {
    key: "photoAacHobbies",
    title: "취미와 운동",
    items: [
      photoAacItem("daily", 2, "농구공놀이"),
      photoAacItem("feelings_hobbies", 10, "자전거타기"),
      photoAacItem("feelings_hobbies", 14, "노트북 하기"),
      photoAacItem("feelings_hobbies", 15, "공부하기"),
      photoAacItem("feelings_hobbies", 16, "축구공놀이")
    ]
  },
  {
    key: "photoAacMusic",
    title: "음악",
    items: [
      photoAacItem("actions", 6, "노래하다"),
      photoAacItem("daily", 15, "춤추다"),
      photoAacItem("preferred", 2, "노래듣기"),
      photoAacItem("feelings_hobbies", 12, "기타치기"),
      photoAacItem("feelings_hobbies", 13, "피아노키보드치기"),
      photoAacItem("places_answers", 5, "피아노치기"),
      photoAacItem("places_answers", 6, "우쿨렐레연주"),
      photoAacItem("places_answers", 7, "북치기"),
      { ...photoAacItem("preferred", 3, "터치벨 연주"), imageFit: "contain" },
      PHOTO_AAC_CELEBRATION.karaoke,
      PHOTO_AAC_CELEBRATION.microphone
    ]
  },
  {
    key: "photoAacPlaces",
    title: "장소",
    items: [
      SCHOOL_PLACE_CARD,
      photoAacItem("places_answers", 2, "놀이터"),
      photoAacItem("places_answers", 3, "도서관"),
      photoAacItem("places_answers", 4, "마트"),
      photoAacItem("places_answers", 13, "공원"),
      photoAacItem("home_leisure", 12, "카페"),
      photoAacItem("outing_weather", 12, "빵가게"),
      photoAacItem("outing_weather", 10, "이케아"),
      photoAacItem("outing_weather", 11, "다이소"),
      photoAacItem("outing_weather", 9, "옷구경")
    ]
  },
  {
    key: "photoAacAnswers",
    title: "대답과 표현",
    items: [
      photoAacItem("preferred", 13, "좋아요"),
      photoAacItem("preferred", 14, "싫어요"),
      photoAacItem("preferred", 5, "네"),
      photoAacItem("preferred", 6, "아니오")
    ]
  },
  {
    key: "photoAacTransport",
    title: "이동수단",
    items: [
      photoAacItem("feelings_hobbies", 8, "버스타기"),
      photoAacItem("feelings_hobbies", 9, "지하철타기"),
      photoAacItem("feelings_hobbies", 10, "자전거타기"),
      photoAacItem("home_leisure", 14, "차타기"),
      photoAacItem("preferred", 1, "엘리베이터 타기"),
      ...Object.values(PHOTO_AAC_TRANSPORT)
    ]
  },
  {
    key: "photoAacPlayground",
    title: "놀이터 놀이",
    items: [
      photoAacItem("outing_weather", 5, "그네타다"),
      photoAacItem("outing_weather", 6, "미끄럼틀타다"),
      photoAacItem("outing_weather", 7, "시소타다"),
      photoAacItem("outing_weather", 8, "철봉에달리다")
    ]
  },
  {
    key: "photoAacWeather",
    title: "날씨",
    items: [
      photoAacItem("outing_weather", 13, "우산쓰기"),
      photoAacItem("outing_weather", 14, "맑음"),
      photoAacItem("outing_weather", 15, "비온다"),
      photoAacItem("outing_weather", 16, "눈온다"),
      ...Object.values(PHOTO_AAC_WEATHER_ITEMS)
    ]
  },
  {
    key: "photoAacRoutine",
    title: "하루 일과",
    items: [
      photoAacItem("routine", 1, "일어나기"),
      photoAacItem("routine", 2, "소변보기"),
      { label: "응가하기", speech: "응가하기", image: "./images/photo_aac/daily_01.jpg", imageFit: "contain" },
      photoAacItem("routine", 3, "아침밥 먹기"),
      { label: "양치하기", speech: "양치하기", image: "./images/photo_aac/routine_ai_brush_perio_cup.png", imageFit: "contain" },
      photoAacItem("routine", 4, "세수하기"),
      photoAacItem("routine", 5, "수건으로 얼굴닦기"),
      photoAacItem("routine", 6, "로션 바르기"),
      photoAacItem("routine", 7, "머리빗질"),
      photoAacItem("routine", 9, "팬티입기"),
      photoAacItem("routine", 10, "바지입기"),
      photoAacItem("routine", 11, "윗도리입기"),
      photoAacItem("routine", 12, "양말 신기"),
      photoAacItem("routine", 13, "겉옷 입기"),
      photoAacItem("routine", 14, "가방메기"),
      photoAacItem("routine", 16, "신발 신기"),
      photoAacItem("routine", 15, "준비완료"),
      { label: "엘리베이터 1층 누르기", speech: "엘리베이터 1층 누르기", image: "./images/photo_aac/routine_ai_elevator_1_badge.jpg", imageFit: "contain" },
      photoAacItem("routine", 17, "학교가기"),
      photoAacItem("routine", 18, "공부하기"),
      photoAacItem("routine", 19, "간식먹기"),
      photoAacItem("routine", 20, "친구랑 놀기"),
      photoAacItem("routine", 21, "숙제하기"),
      { label: "엘리베이터 10층 누르기", speech: "엘리베이터 10층 누르기", image: "./images/photo_aac/routine_ai_elevator_10_badge.jpg", imageFit: "contain" },
      photoAacItem("routine", 22, "손씻기"),
      { label: "머리감기", speech: "머리감기", image: "./images/photo_aac/routine_ai_hairwash_shampoo.jpg", imageFit: "contain" },
      photoAacItem("routine", 8, "샤워기로 몸 적시기"),
      { label: "거품목욕하기", speech: "거품목욕하기", image: "./images/photo_aac/routine_ai_bubblebath_white_shirt.jpg", imageFit: "contain" },
      { label: "물기 닦기", speech: "물기 닦기", image: "./images/photo_aac/routine_ai_dry_after_shower.jpg", imageFit: "contain" },
      { label: "드라이기로 머리 말리기", speech: "드라이기로 머리 말리기", image: "./images/photo_aac/routine_ai_hairdryer.jpg", imageFit: "contain" },
      { label: "아이패드로 유튜브 보기", speech: "아이패드로 유튜브 보기", image: "./images/photo_aac/routine_ai_ipad_youtube.jpg", imageFit: "contain" },
      { label: "TV로 베베핀 노래 듣기", speech: "텔레비전으로 베베핀 노래 듣기", image: "./images/photo_aac/routine_ai_tv_bebefinn.jpg", imageFit: "contain" },
      { label: "가족과 저녁밥 먹기", speech: "엄마 아빠와 저녁밥 먹기", image: "./images/photo_aac/routine_ai_03_family.jpg", imageFit: "contain" },
      { label: "양치하기", speech: "양치하기", image: "./images/photo_aac/routine_ai_brush_perio_cup.png", imageFit: "contain" },
      photoAacItem("routine", 23, "잠옷입기"),
      photoAacItem("routine", 24, "잠자기")
    ]
  },
  {
    key: "photoAacHomeLeisure",
    title: "집에서 하는 것",
    items: [
      photoAacItem("actions", 1, "분리수거하기"),
      photoAacItem("actions", 16, "바나나껍질까기"),
      photoAacItem("preferred", 11, "TV보기"),
      photoAacItem("daily", 1, "똥싸다"),
      photoAacItem("daily", 3, "물내리기"),
      photoAacItem("daily", 6, "에어컨 틀기"),
      photoAacItem("preferred", 15, "선풍기 틀기"),
      photoAacItem("daily", 13, "믹서기 돌리다"),
      photoAacItem("places_answers", 15, "밥푸기"),
      photoAacItem("feelings_hobbies", 1, "요리하기"),
      photoAacItem("feelings_hobbies", 2, "설거지하기"),
      photoAacItem("home_leisure", 11, "싱크대갖다놓기"),
      photoAacItem("home_leisure", 5, "세탁기넣기"),
      photoAacItem("home_leisure", 6, "손씻기"),
      photoAacItem("daily", 14, "입안 헹구다"),
      photoAacItem("home_leisure", 1, "머리감기"),
      photoAacItem("home_leisure", 2, "머리말리기"),
      photoAacItem("home_leisure", 3, "신발정리"),
      photoAacItem("home_leisure", 4, "양말벗기"),
      photoAacItem("home_leisure", 7, "겉옷벗기"),
      photoAacItem("home_leisure", 8, "윗도리벗기"),
      photoAacItem("home_leisure", 9, "바지벗기"),
      photoAacItem("home_leisure", 10, "신발벗기"),
      photoAacItem("preferred", 2, "노래듣기"),
      photoAacItem("preferred", 12, "아이패드보기"),
      photoAacItem("feelings_hobbies", 14, "노트북 하기"),
      photoAacItem("feelings_hobbies", 15, "공부하기"),
      photoAacItem("feelings_hobbies", 7, "빵먹기"),
      photoAacItem("feelings_hobbies", 11, "우유먹기"),
      photoAacItem("daily", 10, "아이스크림 먹다")
    ]
  },
  {
    key: "photoAacBirthday",
    title: "생일 축하",
    items: [
      PHOTO_AAC_CELEBRATION.birthday,
      PHOTO_AAC_CELEBRATION.cake,
      PHOTO_AAC_CELEBRATION.candle,
      PHOTO_AAC_CELEBRATION.hat,
      PHOTO_AAC_CELEBRATION.gift
    ]
  }
];

function buildPhotoAacScreens() {
  const screens = {
    photoAacHome: {
      title: "사진 AAC",
      helper: "원하는 사진 묶음을 선택하세요.",
      hero: [],
      items: PHOTO_AAC_SECTIONS.map((section) => ({
        label: section.title,
        nav: section.key,
        image: section.items?.[0]?.image || `./images/photo_aac/${section.prefix}_01.jpg`,
        imageFit: "contain"
      })),
      layout: "main",
      showPlayer: false
    }
  };

  PHOTO_AAC_SECTIONS.forEach((section) => {
    screens[section.key] = {
      title: section.title,
      helper: "사진을 누르면 음성으로 읽어줍니다.",
      hero: [],
      items: section.items || section.labels.map((label, index) => photoAacItem(section.prefix, index + 1, label)),
      layout: "main",
      showPlayer: false
    };
  });

  return screens;
}

const DATA = {
  youtube: {
    busVideo:   "https://www.youtube.com/watch?v=Bks5WybVkQ0&t=441s",
    pororo:     "https://www.youtube.com/watch?v=NUb53dtqt6E&t=1002s",
    gayo:       "https://www.youtube.com/watch?v=ekr2nIex040",
    bus1: "https://www.youtube.com/watch?v=Bks5WybVkQ0&t=441s",
    bus2: "https://www.youtube.com/watch?v=Iz1YrvCq5x4",
    bus3: "https://www.youtube.com/watch?v=qz5mck_-jXM",
    bus4: "https://www.youtube.com/watch?v=fa6RXRvixXI",
    bus5: "https://www.youtube.com/watch?v=A1JfsShN2GE",
    bus6: "https://www.youtube.com/watch?v=EZvRpLoNazg",
    pororo1: "https://www.youtube.com/watch?v=NUb53dtqt6E",
    pororo2: "https://www.youtube.com/watch?v=t8vR8wN9rXw",
    pororo3: "https://www.youtube.com/watch?v=4wW5vR3n0no",
    pororo4: "https://www.youtube.com/watch?v=W9D5ZQdYQqY",
    pororo5: "https://www.youtube.com/watch?v=G2bT3Q5h1gM",
    pororo6: "https://www.youtube.com/watch?v=u8Qx4M5cGxA",
    kongsuni1: "https://www.youtube.com/watch?v=NUb53dtqt6E",
    kongsuni2: "https://www.youtube.com/watch?v=ekr2nIex040",
    kongsuni3: "https://www.youtube.com/watch?v=Iz1YrvCq5x4",
    kongsuni4: "https://www.youtube.com/watch?v=qz5mck_-jXM",
    kongsuni5: "https://www.youtube.com/watch?v=fa6RXRvixXI",
    kongsuni6: "https://www.youtube.com/watch?v=A1JfsShN2GE",
    tayo1: "https://www.youtube.com/watch?v=Bks5WybVkQ0&t=441s",
    tayo2: "https://www.youtube.com/watch?v=Iz1YrvCq5x4",
    tayo3: "https://www.youtube.com/watch?v=qz5mck_-jXM",
    tayo4: "https://www.youtube.com/watch?v=fa6RXRvixXI",
    tayo5: "https://www.youtube.com/watch?v=A1JfsShN2GE",
    tayo6: "https://www.youtube.com/watch?v=EZvRpLoNazg",
    bebefin1: "https://www.youtube.com/watch?v=ekr2nIex040",
    bebefin2: "https://www.youtube.com/watch?v=NUb53dtqt6E",
    bebefin3: "https://www.youtube.com/watch?v=Iz1YrvCq5x4",
    bebefin4: "https://www.youtube.com/watch?v=qz5mck_-jXM",
    bebefin5: "https://www.youtube.com/watch?v=fa6RXRvixXI",
    bebefin6: "https://www.youtube.com/watch?v=A1JfsShN2GE",
    pinkfong1: "https://www.youtube.com/watch?v=ekr2nIex040",
    pinkfong2: "https://www.youtube.com/watch?v=NUb53dtqt6E",
    pinkfong3: "https://www.youtube.com/watch?v=Iz1YrvCq5x4",
    pinkfong4: "https://www.youtube.com/watch?v=qz5mck_-jXM",
    pinkfong5: "https://www.youtube.com/watch?v=fa6RXRvixXI",
    pinkfong6: "https://www.youtube.com/watch?v=A1JfsShN2GE",
    gayo1: "https://www.youtube.com/watch?v=ekr2nIex040",
    gayo2: "https://www.youtube.com/watch?v=Bks5WybVkQ0&t=441s",
    gayo3: "https://www.youtube.com/watch?v=Iz1YrvCq5x4",
    gayo4: "https://www.youtube.com/watch?v=qz5mck_-jXM",
    gayo5: "https://www.youtube.com/watch?v=fa6RXRvixXI",
    gayo6: "https://www.youtube.com/watch?v=A1JfsShN2GE",
    busrailNara: "https://www.youtube.com/@busrail-nara",
    seoulDrive: "https://www.youtube.com/@TheSeoulDrive",
    bebefinChannel: "https://www.youtube.com/@%EB%B2%A0%EB%B2%A0%ED%95%80",
    pororoChannel: "https://www.youtube.com/@%EB%BD%80%EB%A1%9C%EB%A1%9C%EA%B3%B5%EC%8B%9D%EC%B1%84%EB%84%90",
    ukuleleSearch: "https://www.youtube.com/results?search_query=%EC%9A%B0%EC%BF%A0%EB%A0%90%EB%A0%88+%EC%97%B0%EC%A3%BC",
    pianoSearch: "https://www.youtube.com/results?search_query=%ED%94%BC%EC%95%84%EB%85%B8+%EC%97%B0%EC%A3%BC",
    mealRiceYoutube: "https://www.youtube.com/watch?v=7IPlzOBDxSc&list=RD7IPlzOBDxSc&start_radio=1"
  },

  screens: {
    ...buildPhotoAacScreens(),
    morningRoutine: {
      title: "아침 일정", helper: "날짜와 날씨를 보고 오늘 일정을 붙여요.",
      layout: "morningRoutine", hero: [], items: [], showPlayer: false,
      cards: {
        school: { ...SCHOOL_PLACE_CARD, speech: "학교에 가요" },
        lunch: { label: "점심 먹기", speech: "점심을 먹어요", image: "./images/meal.png" },
        lesson: { label: "수업", speech: "수업을 해요", image: "./images/school_classroom.png" },
        calltaxi: { label: "장애인 콜택시", speech: "장애인 콜택시를 타요", image: "./images/transport_calltaxi.png" },
        bignamu: { label: "강서 큰나무 병원", speech: "강서 큰나무 병원에 가요", symbol: "🏥" },
        taxi: { label: "택시", speech: "택시를 타요", image: "./images/taxi.png" },
        communication: { label: "사람과소통", speech: "사람과소통에 가요", image: COMMUNICATION_TEACHER_PHOTO },
        walk: { label: "걸어가기", speech: "걸어서 가요", image: "./images/transport_walk.png" },
        severance: { label: "세브란스병원", speech: "세브란스병원에 가요", image: "./images/therapy_center_severance.png" },
        purme: { label: "푸르메 재활병원", speech: "푸르메 재활병원에 가요", symbol: "🏥" },
        bus: { label: "버스", speech: "버스를 타요", image: "./images/transport_bus.png" },
        home: { label: "집", speech: "집에 와요", image: "./images/home.png" }
      },
      plans: {
        1: ["school", "lunch", "calltaxi", "bignamu", "taxi", "home"],
        2: ["school", "lunch", "calltaxi", "bignamu", "taxi", "home"],
        3: ["school", "lunch", "calltaxi", "bignamu", "taxi", "home"],
        4: ["school", "lunch", "lesson", "calltaxi", "communication", "walk", "home"],
        5: ["school", "lunch", "calltaxi", "severance", "purme", "bus", "home"]
      },
      weather: [
        { label: "맑음", image: "./images/weather_cards/sunny.svg" },
        { label: "흐림", image: "./images/weather_cards/cloudy.svg" },
        { label: "비", image: "./images/weather_cards/rain.svg" },
        { label: "눈", image: "./images/weather_cards/snow.svg" }
      ]
    },
    // ── 메인 ──────────────────────────────────────────────────────────────────
    quickTalk: {
      title: "바로 말하기", helper: "",
      hero: [], layout: "quickTalk", showPlayer: false,
      items: [
        { label: "에그타르트", speech: "에그타르트 주세요", image: "./images/meal_eggtart.png" },
        { label: "우유", speech: "우유 주세요", image: "./images/meal_milk_large_v2.png" },
        { label: "밥 먹기", speech: "밥 먹고 싶어요", image: "./images/meal.png" },
        { label: "화장실", speech: "화장실 갈래요", image: "./images/pee.png" },
        { label: "양치", speech: "양치할래요", image: "./images/brush.png" },
        { label: "잠자기", speech: "자고 싶어요", image: "./images/sleep.png" },
        { label: "TV 보기", speech: "TV 보고 싶어요", image: "./images/home_books/living-stickers-v2.png", crop: [465,1118,155,330], sheet: [1086,1448] },
        { label: "아이패드", speech: "아이패드 주세요", image: "./images/ipad.png" },
        { label: "유튜브", speech: "유튜브 보고 싶어요", image: "./images/youtube.png" },
        { label: "산책하기", speech: "산책 가고 싶어요", image: "./images/shoes.png" },
        { label: "자동차 타기", speech: "자동차 타고 싶어요", image: "./images/dad_carkey.png" },
        { label: "바나나", speech: "바나나 주세요", image: "./images/mart_items/banana.png" }
      ]
    },
    studyHome: {
      title: "공부하기",
      helper: "카테고리를 선택하세요.",
      hero: [],
      items: [
        ...STUDY_SCREEN_MAP.homeItems,
        { label: "바로 말하기", nav: "quickTalk", image: "./images/meal_eggtart.png" },
        { label: "아침 일정", nav: "morningRoutine", image: "./images/app_schedule.svg" },
        { label: "치료실 일정", nav: "scheduleToday", image: "./images/therapy_center_severance.png" },
        { label: "강화물",   nav: "ipadReinforcers", image: "./images/meal_juice.png" },
        { label: "사진 AAC", nav: "photoAacHome", image: "./images/photo_aac/actions_01.jpg", imageFit: "contain" },
        { label: "사진 의사소통판", nav: "playSchool_communication", image: "./images/play_rice/eating-rice.webp", imageFit: "contain" },
        { label: "재민이 놀이학교", nav: "playSchoolHome", image: "./images/traffic_game/car_red.png", imageFit: "contain" }
      ],
      layout: "main",
      showPlayer: false
    },

    playSchoolHome: {
      title: "재민이 놀이학교", helper: "", hero: [], items: [], layout: "playSchool"
    },
    playSchool_christmas: { title: "크리스마스 놀이", helper: "", hero: [], items: [], layout: "playSchool", game: "christmas" },
    playSchool_kiosk: { title: "식당 키오스크", helper: "", hero: [], items: [], layout: "playSchool", game: "kiosk" },
    playSchool_dishwash: { title: "설거지 놀이", helper: "", hero: [], items: [], layout: "playSchool", game: "dishwash" },
    playSchool_appliances: { title: "거실 가전 켜기", helper: "", hero: [], items: [], layout: "playSchool", game: "appliances" },
    playSchool_laundry: { title: "세탁기 돌리기", helper: "", hero: [], items: [], layout: "playSchool", game: "laundry" },
    playSchool_watersteps: { title: "물 마시기 순서", helper: "", hero: [], items: [], layout: "playSchool", game: "watersteps" },
    playSchool_fryegg: { title: "계란프라이 만들기", helper: "", hero: [], items: [], layout: "playSchool", game: "fryegg" },
    playSchool_riceserving: { title: "밥통에서 밥 푸기", helper: "", hero: [], items: [], layout: "playSchool", game: "riceserving" },
    playSchool_fruitblend: { title: "과일 주스 만들기", helper: "", hero: [], items: [], layout: "playSchool", game: "fruitblend" },
    playSchool_waterplant: { title: "화분에 물주기", helper: "", hero: [], items: [], layout: "playSchool", game: "waterplant" },
    playSchool_tablesetting: { title: "밥상 차리기", helper: "", hero: [], items: [], layout: "playSchool", game: "tablesetting" },
    playSchool_objectnames: { title: "물건 이름 찾기", helper: "", hero: [], items: [], layout: "playSchool", game: "objectnames" },
    playSchool_yesno: { title: "오엑스 놀이", helper: "", hero: [], items: [], layout: "playSchool", game: "yesno" },
    playSchool_elevator: { title: "엘리베이터 놀이", helper: "", hero: [], items: [], layout: "playSchool", game: "elevator" },
    playSchool_lifeprep: { title: "무엇이 필요할까요?", helper: "", hero: [], items: [], layout: "playSchool", game: "lifeprep" },
    playSchool_transportmatch: { title: "교통수단 연결하기", helper: "", hero: [], items: [], layout: "playSchool", game: "transportmatch" },
    playSchool_vehiclenumbers: { title: "차량 번호 맞추기", helper: "", hero: [], items: [], layout: "playSchool", game: "vehiclenumbers" },
    playSchool_parentphones: { title: "부모님 전화번호 맞추기", helper: "", hero: [], items: [], layout: "playSchool", game: "parentphones" },
    playSchool_crosswalk: { title: "신호등 건너기", helper: "", hero: [], items: [], layout: "playSchool", game: "crosswalk" },
    playSchool_music: { title: "악기 소리 놀이", helper: "", hero: [], items: [], layout: "playSchool", game: "music" },
    playSchool_pianokeys: { title: "피아노 놀이", helper: "", hero: [], items: [], layout: "playSchool", game: "pianokeys" },
    playSchool_hangulsongs: { title: "한글 노래", helper: "", hero: [], items: [], layout: "playSchool", game: "hangulsongs" },
    playSchool_carwash: { title: "반짝 세차장", helper: "", hero: [], items: [], layout: "playSchool", game: "carwash" },
    playSchool_snackshop: { title: "내가 고르는 매점", helper: "", hero: [], items: [], layout: "playSchool", game: "snackshop" },
    playSchool_family: { title: "우리 가족 찾기", helper: "", hero: [], items: [], layout: "playSchool", game: "family" },
    playSchool_peoplenames: { title: "인물 이름 맞추기", helper: "", hero: [], items: [], layout: "playSchool", game: "peoplenames" },
    playSchool_name: { title: "내 이름 완성", helper: "", hero: [], items: [], layout: "playSchool", game: "name" },
    playSchool_life: { title: "생활 그림 연결", helper: "", hero: [], items: [], layout: "playSchool", game: "life" },
    playSchool_photosentences: { title: "사진으로 문장 만들기", helper: "", hero: [], items: [], layout: "playSchool", game: "photosentences" },
    playSchool_symbolsentences: { title: "그림카드로 문장 만들기", helper: "", hero: [], items: [], layout: "playSchool", game: "symbolsentences" },
    playSchool_communication: { title: "사진 의사소통판", helper: "", hero: [], items: [], layout: "playSchool", game: "communication" },
    playSchool_numbers: { title: "숫자 짝 맞추기", helper: "", hero: [], items: [], layout: "playSchool", game: "numbers" },
    playSchool_animals: { title: "동물 짝 맞추기", helper: "", hero: [], items: [], layout: "playSchool", game: "animals" },
    playSchool_animalphotos: { title: "동물 사진 짝 맞추기", helper: "", hero: [], items: [], layout: "playSchool", game: "animalphotos" },
    playSchool_pairs: { title: "그림 짝 맞추기", helper: "", hero: [], items: [], layout: "playSchool", game: "pairs" },
    playSchool_memory: { title: "기억 카드 놀이", helper: "", hero: [], items: [], layout: "playSchool", game: "memory" },
    playSchool_drive: { title: "자동차 출발", helper: "", hero: [], items: [], layout: "playSchool", game: "drive" },
    playSchool_match: { title: "같은 그림 찾기", helper: "", hero: [], items: [], layout: "playSchool", game: "match" },
    playSchool_listen: { title: "듣고 골라요", helper: "", hero: [], items: [], layout: "playSchool", game: "listen" },
    playSchool_parking: { title: "색깔 주차장", helper: "", hero: [], items: [], layout: "playSchool", game: "parking" },
    playSchool_delivery: { title: "주스 배달", helper: "", hero: [], items: [], layout: "playSchool", game: "delivery" },
    playSchool_count: { title: "자동차 세기", helper: "", hero: [], items: [], layout: "playSchool", game: "count" },

    main: {
      title: "메인 화면",
      helper: "버튼을 누르면 음성으로 읽어줍니다.",
      hero: [],
      items: [
        { label: "아이패드",   nav: "ipadHome",     image: "./images/ipad.png" },
        { label: "밥 먹기",   nav: "meal",         image: "./images/meal.png" },
        { label: "화장실",    nav: "toilet",       image: "./images/pee.png" },
        { label: "외출",      nav: "scheduleHomeOuting", image: "./images/outing.png" },
        { label: "기분·감정",  nav: "emotionHome", image: "./images/emotions/happy.jpg", imageFit: "cover" },
        { label: "공부하기",  nav: "studyHome",   image: "./images/study.png" },
        { label: "다음",      nav: "main_p2",     image: "./images/outing.png" }
      ],
      layout: "main"
    },

    main_p2: {
      title: "메인 화면 (2)",
      helper: "추가 카테고리를 선택하세요.",
      hero: [],
      items: [
        { label: "교통수단사람장소 외출", nav: "outingHome", image: "./images/outing.png" },
        { label: "차타고싶어", nav: "outingPlace", image: "./images/dadcar.png" },
        { label: "학교",      nav: "outingSchool", image: "./images/outing_school1.png" },
        { label: "화장실",    nav: "toilet",       image: "./images/pee.png" },
        { label: "요일별 스케줄", nav: "scheduleWeekly", image: "./images/app_schedule.svg" },
        { label: "날짜",      nav: "dateHome",     image: "./images/app_date.svg" },
        { label: "이전",      nav: "main",        image: "./images/home.png" },
        { label: "다음",      nav: "main_p3",     image: "./images/outing.png" }
      ],
      layout: "main",
      showPlayer: false
    },

    emotionHome: {
      title: "기분·감정",
      helper: "어떤 상황인지 선택하세요.",
      hero: [],
      items: [
        { label: "내 기분", nav: "emotionFeelings", image: "./images/emotions/happy.jpg", imageFit: "cover" },
        { label: "먹을 때", nav: "mealEmotion", image: "./images/meal_expressions/delicious.jpg", imageFit: "cover" },
        { label: "공부할 때", nav: "emotionStudy", image: "./images/study.png" },
        { label: "외출할 때", nav: "emotionOuting", image: "./images/outing.png" },
        { label: "사람과 함께", nav: "emotionPeople", image: "./images/outing_person_me.png", imageFit: "cover" },
        { label: "몸 상태", nav: "emotionBody", image: "./images/emotions/hurt.jpg", imageFit: "cover" },
        { label: "도움·휴식", nav: "emotionSupport", image: "./images/emotions/help.jpg", imageFit: "cover" }
      ],
      layout: "main",
      showPlayer: false
    },

    emotionFeelings: {
      title: "내 기분",
      helper: "지금 느끼는 기분을 선택하세요.",
      hero: [],
      items: [
        { label: "기뻐요", image: "./images/emotions/happy.jpg", imageFit: "cover" },
        { label: "슬퍼요", image: "./images/emotions/sad.jpg", imageFit: "cover" },
        { label: "화나요", image: "./images/emotions/angry.jpg", imageFit: "cover" },
        { label: "무서워요", image: "./images/emotions/scared.jpg", imageFit: "cover" }
      ],
      layout: "main",
      showPlayer: false
    },

    emotionBody: {
      title: "몸 상태",
      helper: "지금 몸이 어떤지 선택하세요.",
      hero: [],
      items: [
        { label: "아파요", image: "./images/emotions/hurt.jpg", imageFit: "cover" },
        { label: "피곤해요", image: "./images/emotions/tired.jpg", imageFit: "cover" },
        { label: "불편해요", image: "./images/emotions/uncomfortable.jpg", imageFit: "cover" }
      ],
      layout: "main",
      showPlayer: false
    },

    emotionSupport: {
      title: "도움·휴식",
      helper: "필요한 도움이나 휴식을 선택하세요.",
      hero: [],
      items: [
        { label: "도와주세요", image: "./images/emotions/help.jpg", imageFit: "cover" },
        { label: "쉬고 싶어요", image: "./images/sleep.png" }
      ],
      layout: "main",
      showPlayer: false
    },

    emotionStudy: {
      title: "공부할 때",
      helper: "공부하면서 하고 싶은 말을 선택하세요.",
      hero: [],
      items: [
        { label: "재미있어요", image: "./images/emotions/happy.jpg", imageFit: "cover" },
        { label: "어려워요", image: "./images/emotions/scared.jpg", imageFit: "cover" },
        { label: "모르겠어요", image: "./images/emotions/uncomfortable.jpg", imageFit: "cover" },
        { label: "도와주세요", image: "./images/emotions/help.jpg", imageFit: "cover" },
        { label: "쉬고 싶어요", image: "./images/sleep.png" },
        { label: "다 했어요", image: "./images/emotions/happy.jpg", imageFit: "cover" }
      ],
      layout: "main",
      showPlayer: false
    },

    emotionOuting: {
      title: "외출할 때",
      helper: "밖에서 하고 싶은 말을 선택하세요.",
      hero: [],
      items: [
        { label: "좋아요", image: "./images/emotions/happy.jpg", imageFit: "cover" },
        { label: "무서워요", image: "./images/emotions/scared.jpg", imageFit: "cover" },
        { label: "피곤해요", image: "./images/emotions/tired.jpg", imageFit: "cover" },
        { label: "화장실 가고 싶어요", nav: "toilet", image: "./images/pee.png", speech: "화장실 가고 싶어요" },
        { label: "집에 가고 싶어요", image: "./images/home.png" },
        { label: "도와주세요", image: "./images/emotions/help.jpg", imageFit: "cover" }
      ],
      layout: "main",
      showPlayer: false
    },

    emotionPeople: {
      title: "사람과 함께",
      helper: "사람과 함께 있을 때 하고 싶은 말을 선택하세요.",
      hero: [],
      items: [
        { label: "좋아요", image: "./images/emotions/happy.jpg", imageFit: "cover" },
        { label: "싫어요", image: "./images/emotions/uncomfortable.jpg", imageFit: "cover" },
        { label: "화나요", image: "./images/emotions/angry.jpg", imageFit: "cover" },
        { label: "무서워요", image: "./images/emotions/scared.jpg", imageFit: "cover" },
        { label: "도와주세요", image: "./images/emotions/help.jpg", imageFit: "cover" },
        { label: "혼자 있고 싶어요", image: "./images/sleep.png" }
      ],
      layout: "main",
      showPlayer: false
    },

    main_p3: {
      title: "메인 화면 (3)",
      helper: "추가 카테고리를 선택하세요.",
      hero: [],
      items: [
        { label: "과목",      nav: "subjectHome",  icon: "📚" },
        { label: "장소",      nav: "placeHome",    image: "./images/outing_park1.png" },
        { label: "사람",      nav: "peopleHome",   image: "./images/outing_person_me.png" },
        { label: "날씨",      nav: "weatherHome",  image: "./images/weather.png" },
        { label: "화장실",    nav: "toilet",       image: "./images/pee.png" },
        { label: "이전",      nav: "main_p2",      image: "./images/home.png" },
        { label: "다음",      nav: "main",         image: "./images/outing.png" }
      ],
      layout: "main",
      showPlayer: false
    },

    // ── 사람 ──────────────────────────────────────────────────────────────────
    peopleHome: {
      title: "사람",
      helper: "사람을 골라보세요.",
      hero: [],
      items: [
        { label: "우리집 가족", nav: "peopleHomeFamily", image: "./images/home.png" },
        { label: "선생님",     nav: "peopleTeachers",   image: "./images/school_homeroom_teacher.png" },
        { label: "학교 친구",  nav: "peopleSchoolFriends", image: "./images/school_friends.png" },
        { label: "가족",       nav: "peopleRelatives",  image: "./images/outing_person_grandma.png" },
        { label: "모든 사람",  nav: "peopleAll",        image: "./images/outing_person_me.png" }
      ],
      layout: "main",
      showPlayer: false
    },

    peopleHomeFamily: {
      title: "우리집 가족",
      helper: "우리집 가족을 선택하세요.",
      hero: [],
      items: [
        { label: "나", image: "./images/outing_person_me.png" },
        { label: "아빠", image: "./images/outing_person_dad.png" },
        { label: "엄마", image: "./images/outing_person_mom.png" },
        { label: "나 홍재민", image: "./images/outing_person_me.png", speech: "내 이름은 홍재민이야" },
        { label: "아빠 홍진혁", image: "./images/outing_person_dad.png", speech: "아빠 이름은 홍진혁이야" },
        { label: "엄마 김주리", image: "./images/outing_person_mom.png", speech: "엄마 이름은 김주리야" }
      ],
      layout: "main",
      showPlayer: false
    },

    peopleTeachers: {
      title: "선생님",
      helper: "선생님을 선택하세요.",
      hero: [],
      items: [
        { label: "활동보조 선생님", image: "./images/outing_person_activity_support.png" },
        { label: "담임선생님", image: "./images/school_homeroom_teacher.png" },
        { label: "실무사 선생님", icon: "👩‍🏫" },
        { label: "사람과소통 김지은 선생님", image: COMMUNICATION_TEACHER_PHOTO, imageFit: "cover" },
        { label: "큰나무병원 선생님", image: "./images/therapy_class_cognitive.png" },
        { label: "세브란스 병원 선생님", image: "./images/therapy_center_severance.png" }
      ],
      layout: "main",
      showPlayer: false
    },

    peopleSchoolFriends: {
      title: "학교 친구",
      helper: "친구를 선택하세요.",
      hero: [],
      items: [
        { label: "건민", image: "./images/school_friends_건민.png" },
        { label: "동하", image: "./images/school_friends_동하.png" },
        { label: "승우", image: "./images/school_friends_승우.png" },
        { label: "윤희", image: "./images/school_friends_윤희.png" },
        { label: "윤희 2", image: "./images/school_friends_윤희1.png" },
        { label: "하린", image: "./images/school_friends_하린.png" }
      ],
      layout: "main",
      showPlayer: false
    },

    peopleRelatives: {
      title: "가족",
      helper: "가족을 선택하세요.",
      hero: [],
      items: [
        { label: "할머니", image: "./images/outing_person_grandma.png" },
        { label: "할아버지", image: "./images/outing_person_grandpa.png" },
        { label: "큰엄마", icon: "👩" },
        { label: "큰아빠", icon: "👨" },
        { label: "라희", image: "./images/person/rahee.png" },
        { label: "라온이", image: "./images/person/raon.png" },
        { label: "엄마", image: "./images/outing_person_mom.png" },
        { label: "아빠", image: "./images/outing_person_dad.png" },
        { label: "나", image: "./images/outing_person_me.png" }
      ],
      layout: "main",
      showPlayer: false
    },

    peopleAll: {
      title: "모든 사람",
      helper: "사람을 선택하세요.",
      hero: [],
      items: [
        { label: "나", image: "./images/outing_person_me.png" },
        { label: "엄마", image: "./images/outing_person_mom.png" },
        { label: "아빠", image: "./images/outing_person_dad.png" },
        { label: "활동보조 선생님", image: "./images/outing_person_activity_support.png" },
        { label: "담임선생님", image: "./images/school_homeroom_teacher.png" },
        { label: "실무사 선생님", icon: "👩‍🏫" },
        { label: "사람과소통 김지은 선생님", image: COMMUNICATION_TEACHER_PHOTO, imageFit: "cover" },
        { label: "큰나무병원 선생님", image: "./images/therapy_class_cognitive.png" },
        { label: "세브란스 병원 선생님", image: "./images/therapy_center_severance.png" },
        { label: "건민", image: "./images/school_friends_건민.png" },
        { label: "동하", image: "./images/school_friends_동하.png" },
        { label: "승우", image: "./images/school_friends_승우.png" },
        { label: "윤희", image: "./images/school_friends_윤희.png" },
        { label: "윤희 2", image: "./images/school_friends_윤희1.png" },
        { label: "하린", image: "./images/school_friends_하린.png" },
        { label: "할머니", image: "./images/outing_person_grandma.png" },
        { label: "할아버지", image: "./images/outing_person_grandpa.png" },
        { label: "큰엄마", icon: "👩" },
        { label: "큰아빠", icon: "👨" },
        { label: "라희", image: "./images/person/rahee.png" },
        { label: "라온이", image: "./images/person/raon.png" }
      ],
      layout: "main",
      showPlayer: false
    },

    // ── 스케줄 ────────────────────────────────────────────────────────────────
    scheduleHome: {
      title: "스케줄표",
      helper: "스케줄 관련 항목을 선택하세요.",
      hero: [],
      items: [
        { label: "아침 일정", nav: "morningRoutine", image: "./images/app_schedule.svg" },
        { label: "오늘 일정", nav: "scheduleToday",        image: "./images/school_classroom.png" },
        { label: "집 스케줄", nav: "scheduleHomeActivity", image: "./images/home.png" },
        { label: "장보기", nav: "scheduleShopping", image: "./images/outing_mart1.png" },
        { label: "요일별 스케줄", nav: "scheduleWeekly",     image: "./images/school_classroom.png" },
        { label: "일일 스케줄표", nav: "scheduleDailyVisual", image: "./images/school_classroom.png" },
        { label: "내일 일정" }
      ],
      layout: "main",
      showPlayer: false
    },

    scheduleDailyVisual: {
      title: "일일 시각 스케줄",
      helper: "오늘 스케줄을 순서대로 볼 수 있어요.",
      hero: [],
      items: [],
      layout: "dailyVisual",
      showPlayer: false
    },

    scheduleWeekly: {
      title: "요일별 스케줄",
      helper: "",
      hero: [],
      items: [
        { label: "버전 1", nav: "scheduleWeeklyV1", image: "./images/app_schedule.svg" },
        { label: "버전 2", nav: "scheduleWeeklyV2", image: "./images/app_schedule.svg" }
      ],
      layout: "main",
      showPlayer: false
    },

    scheduleWeeklyV1: {
      title: "요일별 스케줄 버전 1",
      helper: "",
      hero: [],
      items: [],
      layout: "weeklySchedule",
      showPlayer: false
    },

    scheduleWeeklyV2: {
      title: "요일별 스케줄 버전 2",
      helper: "",
      hero: [],
      items: [],
      layout: "weeklyDayPicker",
      showPlayer: false
    },

    scheduleWeeklyDay: {
      title: "",
      helper: "",
      hero: [],
      items: [],
      layout: "weeklyDay",
      showPlayer: false
    },

    scheduleWeeklyDetail: {
      title: "",
      helper: "",
      hero: [],
      items: [],
      layout: "weeklyDetail",
      showPlayer: false
    },

    scheduleHomeOuting: {
      title: "외출",
      helper: "외출할 일을 순서대로 골라요.",
      hero: [],
      items: [],
      layout: "homeActivityPicker",
      homeActivityGroupId: "outing",
      showPlayer: false
    },

    scheduleHomeActivity: {
      title: "집 스케줄 만들기",
      helper: "할 일을 순서대로 눌러서 선택하세요. 다시 누르면 취소돼요.",
      hero: [],
      items: [],
      layout: "homeActivityPicker",
      showPlayer: false
    },

    scheduleHomeRun: {
      title: "집 스케줄",
      helper: "할 일을 완료했으면 눌러서 지워요.",
      hero: [],
      items: [],
      layout: "homeScheduleRunner",
      showPlayer: false
    },

    scheduleShopping: {
      title: "장보기",
      helper: "어디에 가고 무엇을 살지 골라요.",
      hero: [],
      items: [],
      layout: "shoppingPlanner",
      showPlayer: false
    },

    scheduleShoppingRun: {
      title: "장보기",
      helper: "큰 카드를 눌러서 완료해요.",
      hero: [],
      items: [],
      layout: "shoppingRunner",
      showPlayer: false
    },

    scheduleToday: {
      title: "오늘 일정",
      helper: "요일을 선택하세요.",
      hero: [],
      items: [
        { label: "월~목 일정", nav: "scheduleMTh",    image: "./images/school_classroom.png" },
        { label: "금요일 일정", nav: "scheduleFriday", image: "./images/transport_calltaxi.png" }
      ],
      layout: "main",
      showPlayer: false
    },

    scheduleMTh: {
      title: "월~목 일정",
      helper: "순서대로 눌러 말해 보세요. (치료실은 선택)",
      hero: [],
      items: [
        { label: "1. 학교가요",           image: "./images/school_classroom.png" },
        { label: "2. 장애인 콜택시 타요",  image: "./images/transport_calltaxi.png" },
        { label: "3. 치료실 선택",         nav: "scheduleTodayTherapy" },
        { label: "4. 장애인 콜택시 타요",  image: "./images/transport_calltaxi.png" },
        { label: "5. 집에 와요",           image: "./images/home.png" }
      ],
      layout: "main",
      showPlayer: false
    },

    scheduleFriday: {
      title: "금요일 일정",
      helper: "치료실 2개 선택 후 전체 일정을 확인하세요.",
      hero: [],
      items: [
        { label: "오전 치료실 선택",  nav: "scheduleFridayTherapy1", image: "./images/therapy_center_severance.png" },
        { label: "오후 치료실 선택",  nav: "scheduleFridayTherapy2", image: "./images/therapy_center_severance.png" },
        { label: "전체 일정 보기",    nav: "scheduleFridayFinalResult", image: "./images/school_classroom.png" }
      ],
      layout: "main",
      showPlayer: false
    },

    scheduleFridayTherapy1: {
      title: "오전 치료실 선택",
      helper: "치료실과 과목을 선택하세요.",
      hero: [],
      items: [],
      layout: "fridayClassPicker",
      fridaySlot: 1,
      showPlayer: false
    },

    scheduleFridayTherapy1Result: {
      title: "오전 수업 일정",
      helper: "선택한 수업이에요.",
      hero: [],
      items: [],
      layout: "main",
      showPlayer: false
    },

    scheduleFridayTherapy2: {
      title: "오후 치료실 선택",
      helper: "치료실과 과목을 선택하세요.",
      hero: [],
      items: [],
      layout: "fridayClassPicker",
      fridaySlot: 2,
      showPlayer: false
    },

    scheduleFridayTherapy2Result: {
      title: "오후 수업 일정",
      helper: "선택한 수업이에요.",
      hero: [],
      items: [],
      layout: "main",
      showPlayer: false
    },

    scheduleFridayFinalResult: {
      title: "금요일 전체 일정",
      helper: "순서대로 눌러 말해 보세요.",
      hero: [],
      items: [],
      layout: "main",
      showPlayer: false
    },

    // 치료실 선택 (1~2개 병원 체크 → 각 병원 수업 선택)
    scheduleTodayTherapy: {
      title: "치료실 선택",
      helper: "오늘 갈 치료실을 1~2개 선택하세요.",
      hero: [],
      items: [],
      layout: "therapyCenterPicker",
      showPlayer: false
    },

    scheduleTodayClassesA: {
      title: "수업 선택 (1번째 치료실)",
      helper: "수업을 선택하세요.",
      hero: [],
      items: [],
      layout: "therapyClassPicker",
      centerIndex: 0,
      showPlayer: false
    },

    scheduleTodayClassesB: {
      title: "수업 선택 (2번째 치료실)",
      helper: "수업을 선택하세요.",
      hero: [],
      items: [],
      layout: "therapyClassPicker",
      centerIndex: 1,
      showPlayer: false
    },

    scheduleTodayTherapyResult: {
      title: "오늘 일정",
      helper: "선택한 치료실/수업 일정이에요.",
      hero: [],
      items: [],
      layout: "main",
      showPlayer: false
    },

    // ── 과목 ──────────────────────────────────────────────────────────────────
    subjectHome: {
      title: "과목",
      helper: "과목을 선택하세요.",
      hero: [],
      items: [
        { label: "국어" },
        { label: "수학" },
        { label: "체육" },
        { label: "음악" },
        { label: "미술" }
      ],
      layout: "main",
      showPlayer: false
    },

    // ── 날짜 ──────────────────────────────────────────────────────────────────
    dateHome: {
      title: "날짜",
      helper: "날짜/요일을 말해보세요.",
      hero: [],
      items: [],
      layout: "main",
      showPlayer: false
    },

    dateWeatherPicker: {
      title: "날씨 선택",
      helper: "오늘 날씨를 선택하세요.",
      hero: [],
      items: [
        { label: "맑음",     image: "./images/weather_cards/sunny.svg" },
        { label: "흐림",     image: "./images/weather_cards/cloudy.svg" },
        { label: "비",       image: "./images/weather_cards/rain.svg" },
        { label: "눈",       image: "./images/weather_cards/snow.svg" }
      ],
      layout: "main",
      showPlayer: false
    },

    dateMonthPicker: {
      title: "월 선택",
      helper: "1월~12월 중에서 선택하세요.",
      hero: [],
      items: Array.from({ length: 12 }, (_, i) => ({ label: `${i + 1}월` })),
      layout: "main",
      showPlayer: false
    },

    dateDayPicker: {
      title: "일 선택",
      helper: "1일~30일 중에서 선택하세요.",
      hero: [],
      items: Array.from({ length: 30 }, (_, i) => ({ label: `${i + 1}일` })),
      layout: "main",
      showPlayer: false
    },

    dateWeekdayPicker: {
      title: "요일 선택",
      helper: "요일을 선택하세요.",
      hero: [],
      items: [
        { label: "월요일" }, { label: "화요일" }, { label: "수요일" },
        { label: "목요일" }, { label: "금요일" }, { label: "토요일" }, { label: "일요일" }
      ],
      layout: "main",
      showPlayer: false
    },

    ...STUDY_SCREEN_MAP.rest,

    // ── 아이패드 / 유튜브 ────────────────────────────────────────────────────
    ipadHome: {
      title: "아이패드",
      helper: "아이패드에서 사용할 기능을 선택하세요.",
      hero: [],
      items: [
        { label: "유튜브", nav: "ipadYouTube", image: "./images/youtube.png", icon: "▶️" },
        { label: "유튜브 오프라인 저장목록", videoUrl: "https://www.youtube.com/watch?v=p-6QKk0plEA&list=PPSV&t=160s", directOpen: true, icon: "📁" },
        { label: "강화물", nav: "ipadReinforcers", icon: "📁" },
        { label: "앱 공부", nav: "studyAppLearning", image: "./images/study.png" }
      ],
      layout: "main",
      showPlayer: false
    },

    ipadReinforcers: {
      title: "강화물",
      helper: "원하는 강화물을 선택하세요.",
      hero: [],
      items: [
        { label: "주스", image: "./images/meal_juice.png" },
        { label: "버스", image: "./images/bus.png", videoUrl: "https://www.youtube.com/watch?v=p-6QKk0plEA&list=PPSV&t=160s", directOpen: true }
      ],
      layout: "main",
      showPlayer: false
    },

    ipadYouTube: {
      title: "유튜브",
      helper: "원하는 메뉴를 선택하세요.",
      hero: [],
      items: [
        { label: "뚜버기의 외출", youtube: "busrailNara", image: "./images/bus.png" },
        { label: "서울드라이브", youtube: "seoulDrive", image: "./images/seouldrive.png" },
        { label: "베베핀", youtube: "bebefinChannel", image: "./images/bebefinn.png" },
        { label: "뽀로로", youtube: "pororoChannel", image: "./images/pororo.png" },
        { label: "우쿠렐레", youtube: "ukuleleSearch", image: "./images/ukulele.png" },
        { label: "피아노", youtube: "pianoSearch", image: "./images/piano.png" },
        { label: "노래",      nav: "ipadMusic",    image: "./images/sing.png" }
      ],
      layout: "main",
      showPlayer: false
    },

    ipadMusic: {
      title: "노래",
      helper: "원하는 콘텐츠를 선택하세요.",
      hero: [],
      items: [
        { label: "뽀로로", nav: "pororoList",   youtube: "pororo",   image: "https://img.youtube.com/vi/NUb53dtqt6E/hqdefault.jpg" },
        { label: "콩순이", nav: "kongsuniList", youtube: "kongsuni1",image: "https://img.youtube.com/vi/NUb53dtqt6E/hqdefault.jpg" },
        { label: "타요",   nav: "tayoList",     youtube: "tayo1",    image: "https://img.youtube.com/vi/Bks5WybVkQ0/hqdefault.jpg" },
        { label: "베베핀", nav: "bebefinList",  youtube: "bebefin1", image: "https://img.youtube.com/vi/ekr2nIex040/hqdefault.jpg" },
        { label: "핑크퐁", nav: "pinkfongList", youtube: "pinkfong1",image: "https://img.youtube.com/vi/ekr2nIex040/hqdefault.jpg" },
        { label: "가요",   nav: "gayoList",     youtube: "gayo1",    image: "https://img.youtube.com/vi/ekr2nIex040/hqdefault.jpg" }
      ],
      layout: "main",
      showPlayer: false
    },

    busVideoList: {
      title: "버스 영상",
      helper: "보고 싶은 버스 영상을 선택하세요.",
      hero: [],
      items: Array.from({ length: 6 }, (_, i) => ({ label: `버스 ${i + 1}`, youtube: `bus${i + 1}`, playInApp: true })),
      layout: "media",
      showPlayer: false
    },

    pororoList: {
      title: "뽀로로",
      helper: "보고 싶은 뽀로로 영상을 선택하세요.",
      hero: [],
      items: Array.from({ length: 6 }, (_, i) => ({ label: `뽀로로 ${i + 1}`, youtube: `pororo${i + 1}`, playInApp: true })),
      layout: "media",
      showPlayer: false
    },

    kongsuniList: {
      title: "콩순이",
      helper: "보고 싶은 콩순이 영상을 선택하세요.",
      hero: [],
      items: Array.from({ length: 6 }, (_, i) => ({ label: `콩순이 ${i + 1}`, youtube: `kongsuni${i + 1}`, playInApp: true })),
      layout: "media",
      showPlayer: false
    },

    tayoList: {
      title: "타요",
      helper: "보고 싶은 타요 영상을 선택하세요.",
      hero: [],
      items: Array.from({ length: 6 }, (_, i) => ({ label: `타요 ${i + 1}`, youtube: `tayo${i + 1}`, playInApp: true })),
      layout: "media",
      showPlayer: false
    },

    bebefinList: {
      title: "베베핀",
      helper: "보고 싶은 베베핀 영상을 선택하세요.",
      hero: [],
      items: Array.from({ length: 6 }, (_, i) => ({ label: `베베핀 ${i + 1}`, youtube: `bebefin${i + 1}`, playInApp: true })),
      layout: "media",
      showPlayer: false
    },

    pinkfongList: {
      title: "핑크퐁",
      helper: "보고 싶은 핑크퐁 영상을 선택하세요.",
      hero: [],
      items: Array.from({ length: 6 }, (_, i) => ({ label: `핑크퐁 ${i + 1}`, youtube: `pinkfong${i + 1}`, playInApp: true })),
      layout: "media",
      showPlayer: false
    },

    gayoList: {
      title: "가요",
      helper: "듣고 싶은 가요를 선택하세요.",
      hero: [],
      items: Array.from({ length: 6 }, (_, i) => ({ label: `가요 ${i + 1}`, youtube: `gayo${i + 1}`, playInApp: true })),
      layout: "media",
      showPlayer: false
    },

    youtubePlayer: {
      title: "영상 재생",
      helper: "영상을 보고 뒤로 가기로 돌아가세요.",
      hero: [],
      items: [],
      layout: "detail",
      showPlayer: true
    },

    // ── 일상 ──────────────────────────────────────────────────────────────────
    meal: {
      title: "밥 먹기",
      helper: "원하는 카테고리를 선택하세요.",
      hero: [],
      items: [
        { label: "밥",   nav: "mealRice",      image: "./images/meal.png" },
        { label: "간식", nav: "mealSnack",     image: "./images/meal_eggtart.png" },
        { label: "과일", nav: "mealFruit",     image: "./images/apple.png" },
        { label: "야채", nav: "mealVegetable", image: "./images/tomato.png" },
        { label: "음료", nav: "mealDrink",     image: "./images/meal_juice.png" },
        { label: "빵",   nav: "mealBread",     image: "./images/meal_eggtart.png" },
        { label: "커피", nav: "mealCoffee",    icon: "☕" }
      ],
      layout: "main"
    },

    mealRice: {
      title: "밥",
      helper: "먹고 싶은 것을 선택하세요.",
      hero: [],
      items: [
        { label: "밥",       image: "./images/meal_bowl_v2.png" },
        { label: "물",       image: "./images/water.png" },
        { label: "우유",     image: "./images/meal_milk_large_v2.png" },
        { label: "맛있어요", image: "./images/meal_expressions/delicious.jpg" },
        { label: "맛없어요", image: "./images/meal_expressions/not_delicious.jpg" },
        { label: "화장실",   nav: "toilet", image: "./images/pee.png", speech: "화장실" },
        { label: "감정", nav: "mealEmotion", image: "./images/emotions/happy.jpg", imageFit: "cover", sideSlot: true }
      ],
      layout: "main"
    },

    mealEmotion: {
      title: "밥 먹을 때 감정",
      helper: "먹으면서 하고 싶은 말을 선택하세요.",
      hero: [],
      items: [
        { label: "더 주세요", image: "./images/meal_expressions/more_please.jpg", imageFit: "cover" },
        { label: "그만 먹을래요", image: "./images/meal_expressions/stop_eating.jpg", imageFit: "cover" },
        { label: "맛있어요", image: "./images/meal_expressions/delicious.jpg", imageFit: "cover" },
        { label: "맛없어요", image: "./images/meal_expressions/not_delicious.jpg", imageFit: "cover" },
        { label: "뜨거워요", image: "./images/meal_expressions/hot.jpg" },
        { label: "차가워요", image: "./images/meal_expressions/cold.jpg" }
      ],
      layout: "main"
    },

    mealSnack: {
      title: "간식",
      helper: "먹고 싶은 간식을 선택하세요.",
      hero: [],
      items: [
        { label: "에그타르트", image: "./images/meal_eggtart.png" },
        { label: "요플레",     image: "./images/yogurt.png" },
        { label: "요구르트",   image: "./images/yogurt_drink.png" },
        { label: "주스",       image: "./images/meal_juice.png" },
        { label: "워터젤리",   image: "./images/water_jelly.png" },
        { label: "화장실",     image: "./images/pee.png", speech: "화장실" },
        { label: "우유",       image: "./images/meal_milk_large_v2.png" },
        { label: "두유",       image: "./images/meal_soymilk.png" },
        { label: "과자",       image: "./images/real_items/snacks.jpg", imageFit: "cover" },
        { label: "젤리",       image: "./images/real_items/gummy_jelly.jpg", imageFit: "cover" },
        { label: "아이스크림", image: "./images/real_items/ice_cream.jpg", imageFit: "cover" }
      ],
      layout: "main"
    },

    mealFruit: {
      title: "과일",
      helper: "먹고 싶은 과일을 선택하세요.",
      hero: [],
      items: [
        { label: "사과",       image: "./images/apple.png" },
        { label: "바나나",     image: "./images/bannana.png" },
        { label: "딸기",       image: "./images/strawberry.png" },
        { label: "포도",       image: "./images/grape.png" },
        { label: "수박",       image: "./images/watermelon.png" },
        { label: "귤",         image: "./images/fruit_tangerine.jpg", imageFit: "cover" },
        { label: "오렌지",     image: "./images/orange.png" },
        { label: "블루베리",   image: "./images/fruit_blueberry.jpg", imageFit: "cover" }
      ],
      layout: "main"
    },

    mealVegetable: {
      title: "야채",
      helper: "먹고 싶은 야채를 선택하세요.",
      hero: [],
      items: [
        { label: "토마토",   image: "./images/tomato.png" },
        { label: "당근",     image: "./images/mart_items/carrot_real_v3.png", imageFit: "contain" },
        { label: "오이",     image: "./images/real_items/cucumber.jpg", imageFit: "cover" },
        { label: "브로콜리", image: "./images/real_items/broccoli.jpg", imageFit: "cover" },
        { label: "옥수수",   image: "./images/real_items/corn.jpg", imageFit: "cover" },
        { label: "고구마",   image: "./images/real_items/sweet_potato.jpg", imageFit: "cover" }
      ],
      layout: "main"
    },

    mealDrink: {
      title: "음료",
      helper: "마시고 싶은 것을 선택하세요.",
      hero: [],
      items: [
        { label: "물",       image: "./images/water.png" },
        { label: "주스",     image: "./images/meal_juice.png" },
        { label: "우유",     image: "./images/meal_milk_large_v2.png" },
        { label: "두유",     image: "./images/meal_soymilk.png" },
        { label: "워터젤리", image: "./images/water_jelly.png" },
        { label: "요구르트", image: "./images/yogurt_drink.png" },
        { label: "바나나우유", image: "./images/real_items/banana_milk.jpg", imageFit: "cover" },
        { label: "딸기우유", image: "./images/real_items/seoul_strawberry_milk_v2.png", imageFit: "contain" },
        { label: "초코우유", image: "./images/real_items/chocolate_milk.jpg", imageFit: "cover" },
        { label: "수박주스", image: "./images/real_items/watermelon_juice.jpg", imageFit: "cover" },
        { label: "밀크쉐이크", image: "./images/real_items/milkshake.jpg", imageFit: "cover" },
        { label: "콜라", image: "./images/real_items/coca_cola_can_v2.png", imageFit: "contain" },
        { label: "사이다", image: "./images/real_items/lemon_lime_soda.jpg", imageFit: "cover" },
        { label: "환타", image: "./images/real_items/orange_soda.jpg", imageFit: "cover" }
      ],
      layout: "main"
    },

    mealBread: {
      title: "빵",
      helper: "먹고 싶은 빵을 선택하세요.",
      hero: [],
      items: [
        { label: "에그타르트", image: "./images/meal_eggtart.png", imageFit: "cover" },
        { label: "식빵",       image: "./images/breads/bread_sliced.jpg", imageFit: "cover" },
        { label: "크루아상",   image: "./images/breads/bread_croissant.jpg", imageFit: "cover" },
        { label: "단팥빵",     image: "./images/breads/bread_red_bean.jpg", imageFit: "cover" },
        { label: "소보로빵",   image: "./images/breads/bread_soboro.jpg", imageFit: "cover" },
        { label: "소시지빵",   image: "./images/breads/bread_sausage.jpg", imageFit: "cover" },
        { label: "케이크",     image: "./images/cake.jpg", imageFit: "cover" }
      ],
      layout: "main"
    },

    mealCoffee: {
      title: "커피",
      helper: "마시고 싶은 것을 선택하세요.",
      hero: [],
      items: [
        { label: "커피", icon: "☕" }
      ],
      layout: "main"
    },

    toilet: {
      title: "화장실",
      helper: "원하는 것을 선택하세요.",
      hero: [],
      items: [
        { label: "물소리", nav: "toiletWaterVideo", image: "./images/watersound.png", immediateNav: true, silent: true },
        { label: "똥싸고 싶어요",   image: "./images/poo.png" },
        { label: "오줌싸고 싶어요", image: "./images/pee.png" },
        { label: "양치",           image: "./images/brush.png" },
        { label: "손씻기",         image: "./images/wash_hands.png" },
        { label: "세수하기",       image: "./images/wash_face.png" },
        { label: "샤워하기",       image: "./images/shower.png" }
      ],
      layout: "media",
      showPlayer: false
    },

    toiletWaterVideo: {
      title: "물소리",
      helper: "물소리 영상을 봐요.",
      hero: [],
      items: [],
      layout: "localVideo",
      showPlayer: false,
      video: {
        src: "./video/watersound.mp4",
        poster: "./images/watersound.png",
        label: "물소리"
      }
    },

    // ── 외출하기 ──────────────────────────────────────────────────────────────
    outingHome: {
      title: "외출하기",
      helper: "사람, 장소, 이동수단을 선택할 수 있어요.",
      hero: [
        { label: "버스",   image: "./images/outing.png" },
        { label: "아빠차", image: "./images/dad car.png" }
      ],
      items: [
        { label: "사람 선택",    nav: "outingPerson" },
        { label: "장소 선택",    nav: "outingPlace" },
        { label: "이동수단 선택", nav: "outingTransport" }
      ],
      layout: "detail"
    },

    outingPerson: {
      title: "사람 선택",
      helper: "누가 함께 가나요?",
      hero: [],
      items: [
        { label: "나",            image: "./images/outing_person_me.png" },
        { label: "엄마",          image: "./images/outing_person_mom.png" },
        { label: "아빠",          image: "./images/outing_person_dad.png" },
        { label: "활동보조 선생님", image: "./images/outing_person_activity_support.png" },
        { label: "할아버지",       image: "./images/outing_person_grandpa.png" },
        { label: "할머니",         image: "./images/outing_person_grandma.png" }
      ],
      layout: "main",
      showPlayer: false
    },

    outingPlace: {
      title: "장소 선택",
      helper: "어디로 갈까요?",
      hero: [],
      items: [
        { label: "공원",                      image: "./images/outing_park1.png" },
        { label: "마트",                      image: "./images/outing_mart1.png" },
        { label: "빵가게", nav: "placeBakery", image: "./images/places/paris_baguette_buying_bread.jpg", imageFit: "cover" },
        { label: "카페",                      image: "./images/places/cafe_with_dad.png", imageFit: "cover" },
        { label: "이케아",                    image: "./images/ikea.png" },
        { label: "홈플러스", nav: "outingHomeplus", image: "./images/homeplus.png" }
      ],
      layout: "main",
      showPlayer: false
    },

    placeHome: {
      title: "장소",
      helper: "어디로 갈까요?",
      hero: [],
      items: [
        { label: "학교", nav: "outingSchool", image: "./images/school_classroom.png" },
        { label: "공원",                      image: "./images/outing_park1.png" },
        { label: "마트",                      image: "./images/outing_mart1.png" },
        { label: "빵가게", nav: "placeBakery", image: "./images/places/paris_baguette_buying_bread.jpg", imageFit: "cover" },
        { label: "카페",                      image: "./images/places/cafe_with_dad.png", imageFit: "cover" },
        { label: "이케아",                    image: "./images/ikea.png" },
        { label: "홈플러스", nav: "outingHomeplus", image: "./images/homeplus.png" }
      ],
      layout: "main",
      showPlayer: false
    },

    placeBakery: {
      title: "빵가게",
      helper: "어느 빵가게로 갈까요?",
      hero: [],
      items: [
        { label: "파리바게트", nav: "placeParisBaguette", image: "./images/paris_baguatte.png", imageFit: "cover" }
      ],
      layout: "main",
      showPlayer: false
    },

    placeParisBaguette: {
      title: "파리바게트",
      helper: "파리바게트에서 빵을 사요.",
      hero: [],
      items: [],
      layout: "main",
      showPlayer: false,
      spotlight: {
        label: "파리바게트에서 빵을 사요",
        image: "./images/places/paris_baguette_buying_bread.jpg"
      }
    },

    outingHomeplus: {
      title: "홈플러스",
      helper: "홈플러스에서 어디로 갈까요?",
      hero: [],
      items: [
        { label: "마트",   image: "./images/homeplus.png" },
        { label: "카페",   image: "./images/places/cafe_with_dad.png", imageFit: "cover" },
        { label: "식당",   image: "./images/homeplus_foodcourt.png" },
        { label: "다이소", image: "./images/stickerbook_mart.png" }
      ],
      layout: "main",
      showPlayer: false
    },

    // ── 학교 ──────────────────────────────────────────────────────────────────
    outingSchool: {
      title: "학교",
      helper: "어디로 갈까요? (더 보기는 「다음」)",
      hero: [],
      items: [
        { label: "신발장",     image: "./images/school_shoe_locker.png" },
        { label: "엘리베이터", image: "./images/school_elevator.png" },
        { label: "화장실",     image: "./images/school_restroom.png" },
        { label: "교실",       image: "./images/school_classroom.png" },
        { label: "담임선생님", image: "./images/school_homeroom_teacher.png" },
        { label: "친구들",     nav: "outingSchoolFriends", image: "./images/school_friends.png" },
        { label: "다음",       nav: "outingSchool_p2",     image: "./images/study.png" }
      ],
      layout: "main",
      showPlayer: false
    },

    outingSchoolFriends: {
      title: "친구들",
      helper: "친구를 선택하세요.",
      hero: [],
      items: [
        { label: "건민",  image: "./images/school_friends_건민.png" },
        { label: "동하",  image: "./images/school_friends_동하.png" },
        { label: "승우",  image: "./images/school_friends_승우.png" },
        { label: "윤희",  image: "./images/school_friends_윤희.png" },
        { label: "윤희 2",image: "./images/school_friends_윤희1.png" },
        { label: "하린",  image: "./images/school_friends_하린.png" }
      ],
      layout: "main",
      showPlayer: false
    },

    outingSchool_p2: {
      title: "학교",
      helper: "계속 선택하세요. (「이전」「다음」)",
      hero: [],
      items: [
        { label: "교과실",       image: "./images/school_subject_room.png" },
        { label: "급식실",       image: "./images/school_cafeteria.png" },
        { label: "무한상상실",   image: "./images/school_imagination_room.png" },
        { label: "학교정원",     image: "./images/school_garden.png" },
        { label: "디지털액티브실",image: "./images/school_digital_active_room.png" },
        { label: "체육관",       image: "./images/school_gym.png" },
        { label: "다음", nav: "outingSchool_p3", image: "./images/study.png" },
        { label: "이전", nav: "outingSchool",    image: "./images/study.png" }
      ],
      layout: "main",
      showPlayer: false
    },

    outingSchool_p3: {
      title: "학교",
      helper: "마지막 항목이에요.",
      hero: [],
      items: [
        { label: "보치아경기", image: "./images/school_boccia.png" },
        { label: "이전", nav: "outingSchool_p2", image: "./images/study.png" }
      ],
      layout: "main",
      showPlayer: false
    },

    outingTransport: {
      title: "이동수단 선택",
      helper: "어떻게 이동할까요?",
      hero: [],
      items: [
        { label: "걸어서",      image: "./images/transport_walk.png" },
        { label: "자동차 키",    image: "./images/dad_carkey.png",   subScreen: "outingCarTypes" },
        { label: "버스",        image: "./images/bus.png" },
        { label: "지하철",      image: "./images/transport_subway_JM.png" },
        { label: "자전거",      image: "./images/transport_bike.png" },
        { label: "장애인콜택시", image: "./images/transport_calltaxi.png" }
      ],
      layout: "main",
      showPlayer: false
    },

    outingCarTypes: {
      title: "자동차 종류",
      helper: "어떤 차를 탈까요?",
      hero: [],
      items: [
        { label: "아빠차",  image: "./images/dad car.png" },
        { label: "자동차1", image: "./images/transport_car.png" },
        { label: "자동차2", image: "./images/transport_car.png" }
      ],
      layout: "main",
      showPlayer: false
    },

    // ── 날씨 ──────────────────────────────────────────────────────────────────
    weatherHome: {
      title: "날씨",
      helper: "오늘 날씨를 선택하세요.",
      hero: [],
      items: [
        { label: "맑음",     image: "./images/weather_cards/sunny.svg", videoUrl: "https://www.youtube.com/watch?v=CrG6uJmNHZY", videoQuery: "맑은 하늘 짧은 영상" },
        { label: "흐림",     image: "./images/weather_cards/cloudy.svg", videoQuery: "흐린 하늘 구름 짧은 영상" },
        { label: "비",       image: "./images/weather_cards/rain.svg", videoUrl: "https://www.youtube.com/watch?v=T97dDOuJp60", videoQuery: "비 내리는 짧은 영상" },
        { label: "눈",       image: "./images/weather_cards/snow.svg", videoUrl: "https://www.youtube.com/watch?v=gs4oEpvJYAQ&list=PLy6aYif98q-gp3PHFfZCD9f8-Xt5xR2Sl", videoQuery: "눈 내리는 짧은 영상" }
      ],
      layout: "main",
      showPlayer: false
    }
  }
};
