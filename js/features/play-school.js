(function () {
  const GAMES = [
    { id: 'christmas', title: '크리스마스 놀이', subtitle: '트리와 산타 썰매를 꾸며요', image: './images/play_christmas/christmas-tree.webp', tone: 'rose', group: 'daily', rounds: 3 },
    { id: 'kiosk', title: '식당 키오스크', subtitle: '음식을 고르고 카드로 결제해요', image: './images/play_kiosk/gimbap.webp', tone: 'peach', group: 'daily' },
    { id: 'dishwash', title: '설거지 놀이', subtitle: '수세미로 접시를 씻고 건조대에 놓아요', book: 'kitchen', piece: 'sponge', tone: 'mint', group: 'daily', rounds: 1 },
    { id: 'laundry', title: '세탁기 돌리기', subtitle: '빨래를 세탁하고 건조대에 널어요', image: './images/home_storage/utility-room.webp', tone: 'blue', group: 'daily', rounds: 1 },
    { id: 'appliances', title: '거실 가전 켜기', subtitle: '선풍기, 에어컨, 텔레비전을 켜요', book: 'living', piece: 'tv', tone: 'blue', group: 'daily', rounds: 3 },
    { id: 'watersteps', title: '물 마시기 순서', subtitle: '컵을 놓고 물을 받아 마셔요', book: 'kitchen', piece: 'purifier', tone: 'blue', group: 'daily', rounds: 1 },
    { id: 'fryegg', title: '계란프라이 만들기', subtitle: '팬을 올리고 달걀을 뒤집어요', book: 'kitchen', piece: 'fried-egg', tone: 'yellow', group: 'daily', rounds: 1 },
    { id: 'riceserving', title: '밥통에서 밥 푸기', subtitle: '밥을 퍼서 식탁에 놓고 먹어요', book: 'kitchen', piece: 'cooker', tone: 'yellow', group: 'daily', rounds: 1 },
    { id: 'fruitblend', title: '과일 주스 만들기', subtitle: '믹서기로 과일을 갈고 컵에 따라요', book: 'kitchen', piece: 'blender', tone: 'peach', group: 'daily', rounds: 1 },
    { id: 'waterplant', title: '화분에 물주기', subtitle: '싱크대에서 물을 받아 화분에 줘요', book: 'living', piece: 'flowering-pot', tone: 'mint', group: 'daily', rounds: 1 },
    { id: 'recycling', nav: 'studyRecyclingMaterials', title: '분리수거 놀이', subtitle: '종이, 캔, 비닐, 스티로폼, 유리를 나눠요', image: './images/recycling_station.png', tone: 'mint', group: 'daily' },
    { id: 'tablesetting', title: '밥상 차리기', subtitle: '밥과 국, 반찬과 수저를 놓아요', book: 'kitchen', piece: 'side-dishes', tone: 'yellow', group: 'daily' },
    { id: 'objectnames', title: '물건 이름 찾기', subtitle: '전자기기와 우리 집 물건을 구분해요', image: './images/play_household/laptop.webp', tone: 'blue', group: 'daily' },
    { id: 'yesno', title: '오엑스 놀이', subtitle: '내 마음을 말하고 사진 퀴즈를 풀어요', badge: '○ ×', tone: 'lavender', group: 'daily' },
    { id: 'elevator', title: '엘리베이터 놀이', subtitle: '위·아래 버튼을 누르고 층을 골라요', image: './images/school_elevator.png', tone: 'blue', group: 'daily' },
    { id: 'lifeprep', title: '무엇이 필요할까요?', subtitle: '사진을 보고 필요한 물건을 골라요', book: 'kitchen', piece: 'paddle', tone: 'mint', group: 'daily' },
    { id: 'transportmatch', title: '교통수단 연결하기', subtitle: '탈것과 관련 있는 장소·사람·물건을 찾아요', image: './images/bus.png', tone: 'blue', group: 'daily' },
    { id: 'vehiclenumbers', title: '차량 번호 맞추기', subtitle: '버스, 아빠 차, 택시의 번호를 찾아요', image: './images/play_vehicle_numbers/bus-7711.jpg', tone: 'blue', group: 'daily', rounds: 1 },
    { id: 'martcart', nav: 'studyMartCartGame', title: '마트 카트', subtitle: '음식을 카트에 담고 카드로 계산해요', image: './images/mart_cart_jaemin.png', tone: 'yellow', group: 'daily' },
    { id: 'parentphones', title: '부모님 전화번호 맞추기', subtitle: '숫자를 한 자리씩 붙여요', image: './images/play_household/phone.webp', tone: 'lavender', group: 'daily', rounds: 1 },
    { id: 'crosswalk', title: '신호등 건너기', subtitle: '빨간불에 멈추고 초록불에 건너요', image: './images/traffic_game/traffic_tile.jpg', tone: 'mint', group: 'daily', rounds: 1 },
    { id: 'carwash', title: '반짝 세차장', subtitle: '자동차를 씻고 닦아요', image: './images/traffic_game/car_blue.png', tone: 'blue', group: 'cars' },
    { id: 'snackshop', title: '내가 고르는 매점', subtitle: '먹고 싶은 것을 주문해요', image: './images/meal_eggtart.png', tone: 'peach', group: 'study' },
    { id: 'family', title: '우리 가족 찾기', subtitle: '나, 엄마, 아빠를 찾아요', image: './images/outing_person_me.png', tone: 'peach', group: 'study' },
    { id: 'peoplenames', title: '인물 이름 맞추기', subtitle: '이름을 듣고 사진을 눌러요', image: './images/school_friends.png', tone: 'mint', group: 'study' },
    { id: 'name', title: '내 이름 완성', subtitle: '홍 · 재 · 민을 하나씩 맞춰요', badge: '홍 재 민', tone: 'lavender', group: 'study' },
    { id: 'life', title: '생활 그림 연결', subtitle: '그림과 어울리는 짝을 찾아요', image: './images/dad_carkey.png', tone: 'mint', group: 'study' },
    { id: 'photosentences', title: '사진으로 문장 만들기', subtitle: '우리 사진으로 낱말과 동사를 붙여요', image: './images/play_rice/eating-rice.webp', tone: 'mint', group: 'study', rounds: 3 },
    { id: 'symbolsentences', title: '그림카드로 문장 만들기', subtitle: '먹고 싶은 음식 카드를 골라요', image: './images/play_sentences/eat.webp', tone: 'peach', group: 'study', rounds: 1 },
    { id: 'communication', title: '사진 의사소통판', subtitle: '원하는 사진을 골라 상대에게 전달해요', image: './images/play_rice/eating-rice.webp', tone: 'mint', group: 'study' },
    { id: 'animals', title: '동물 짝 맞추기', subtitle: '동물 사진과 그림을 선으로 이어요', image: './images/play_animals/dog-photo.webp', tone: 'mint', group: 'pairs' },
    { id: 'animalphotos', title: '동물 사진 짝 맞추기', subtitle: '사진을 끌어서 같은 사진에 놓아요', image: './images/play_animals/rabbit-photo.webp', tone: 'peach', group: 'pairs' },
    { id: 'symbolmatching', nav: 'studySymbolMatchingMenu', title: '상징 매칭', subtitle: '그림을 보고 맞는 말을 골라요', image: './images/birthday.png', tone: 'lavender', group: 'pairs' },
    { id: 'numbers', title: '숫자 짝 맞추기', subtitle: '숫자와 자동차 수를 연결해요', badge: '1 2 3', tone: 'blue', group: 'pairs' },
    { id: 'pairs', title: '그림 짝 맞추기', subtitle: '끌어서 같은 그림을 연결해요', badge: '● ●', tone: 'mint', group: 'pairs' },
    { id: 'memory', title: '기억 카드 놀이', subtitle: '카드를 뒤집어 같은 짝을 찾아요', badge: '★ ?', tone: 'lavender', group: 'pairs' },
    { id: 'drive', title: '자동차 출발', subtitle: '누르면 자동차가 지나가요', image: './images/traffic_game/car_red.png', tone: 'peach' },
    { id: 'match', title: '같은 그림 찾기', subtitle: '같은 사진을 골라요', image: './images/meal_juice.png', tone: 'mint' },
    { id: 'listen', title: '듣고 골라요', subtitle: '주스와 화장실부터 천천히', image: './images/pee.png', tone: 'blue' },
    { id: 'parking', title: '색깔 주차장', subtitle: '차와 같은 색을 찾아요', image: './images/traffic_game/car_blue.png', tone: 'lavender' },
    { id: 'delivery', title: '주스 배달', subtitle: '물건을 싣고 출발해요', image: './images/mart_items/juice.png', tone: 'yellow' },
    { id: 'count', title: '자동차 세기', subtitle: '한 대, 두 대를 살펴봐요', image: './images/traffic_game/car_silver.png', tone: 'rose' },
    { id: 'music', title: '악기 소리 놀이', subtitle: '누르면 악기 소리가 나요', image: './images/piano.png', tone: 'yellow' },
    { id: 'pianokeys', title: '피아노 놀이', subtitle: '도부터 높은 도까지 연주해요', image: './images/piano.png', tone: 'mint', group: 'sounds' },
    { id: 'hangulsongs', title: '한글 노래', subtitle: '가부터 하까지 글자 노래를 들어요', image: './images/real_items/hangul_learning.jpg', tone: 'yellow', group: 'sounds' }
  ];
  const ITEMS = [
    { id: 'juice', label: '주스', image: './images/meal_juice.png' },
    { id: 'toilet', label: '화장실', image: './images/pee.png' },
    { id: 'water', label: '물', image: './images/water.png' },
    { id: 'car', label: '자동차', image: './images/transport_car.png' },
    { id: 'apple', label: '사과', image: './images/apple.png' },
    { id: 'milk', label: '우유', image: './images/meal_milk_large_v2.png' }
  ];
  const CARS = [
    { id: 'red', label: '빨강', image: './images/traffic_game/car_red.png', color: '#e25c56' },
    { id: 'blue', label: '파랑', image: './images/traffic_game/car_blue.png', color: '#467fd6' },
    { id: 'silver', label: '회색', image: './images/traffic_game/car_silver.png', color: '#7a8793' }
  ];
  const KEY = 'jaemin-play-school-v1';
  const DEFAULTS = { choices: 2, rounds: 3, motion: 'slow', vocabulary: 'familiar', sound: true, numberRange: 3 };
  const ANIMAL_PAIR_GAMES = ['animals', 'animalphotos'];
  const PAIR_GAMES = [...ANIMAL_PAIR_GAMES, 'numbers', 'pairs', 'memory'];
  const ANIMALS = [
    ['dog', '강아지'], ['cat', '고양이'], ['rabbit', '토끼'],
    ['elephant', '코끼리'], ['giraffe', '기린'], ['lion', '사자']
  ].map(([id, label]) => ({
    id, label, image: './images/play_animals/' + id + '-photo.webp',
    drawing: './images/play_animals/' + id + '-drawing.webp'
  }));

  window.createPlaySchoolFeature = function (deps) {
    const { gridEl, appMainEl, spotlightViewEl, spotlightBtnEl, heroEl, helperEl, speak, render, pushScreen } = deps;
    const tasks = window.createTaskScope();
    const studyContent = deps.studyContent;
    const instruments = window.createInstrumentPlayer();
    const instrumentCards = [
      { id: 'piano', label: '피아노', icon: '🎹' },
      { id: 'drum', label: '북', icon: '🥁' },
      { id: 'guitar', label: '기타', icon: '🎸' },
      { id: 'bell', label: '종', icon: '🔔' }
    ];
    let musicVolume = 0.3;
    let musicRequest = 0;
    let activityEffect = null;
    let carol = null;
    let carolOn = false;
    let carolSpeech = null;
    let carolMuted = false;

    function updateCarolButton() {
      const control = gridEl.querySelector('[data-christmas-carol]');
      if (!control) return;
      control.textContent = carolOn ? '캐럴 끄기' : '캐럴 켜기';
    }

    function pauseCarol() {
      if (!carol?.source) return;
      carol.offset += carol.context.currentTime - carol.startedAt;
      const source = carol.source;
      carol.source = null;
      source.onended = null;
      source.stop();
      source.disconnect();
    }

    async function resumeCarol() {
      const player = carol;
      if (!carolOn || carolSpeech || !player || player.source) return;
      try {
        const track = await player.track;
        if (carol !== player || !carolOn || carolSpeech || player.source) return;
        if (!track) throw new Error('Carol audio unavailable');
        const source = player.context.createBufferSource();
        source.buffer = track;
        source.connect(player.context.destination);
        source.onended = () => {
          if (player.source !== source) return;
          source.disconnect();
          player.source = null;
          player.offset = 0;
          setCarol(false);
        };
        player.startedAt = player.context.currentTime;
        source.start(0, Math.min(player.offset, track.duration));
        player.source = source;
      } catch (_) {
        if (carol === player) {
          carol = null;
          setCarol(false);
        }
      }
    }

    function setCarol(enabled) {
      let context;
      if (enabled && settings.sound) {
        try { context = window.offlineSpeech?.unlock(); } catch (_) {}
      }
      carolOn = !!context;
      if (carolOn) {
        if (!carol) {
          const track = fetch('./audio/christmas/jingle-bells.wav').then(response => {
            if (!response.ok) throw new Error('Carol audio unavailable');
            return response.arrayBuffer();
          }).then(bytes => context.decodeAudioData(bytes)).catch(() => null);
          carol = { context, track, offset: 0 };
        }
        resumeCarol();
      } else {
        pauseCarol();
      }
      updateCarolButton();
    }
    function stopActivityEffect() {
      activityEffect?.pause();
      activityEffect = null;
    }
    function stopInstruments() {
      musicRequest++;
      instruments.stop();
      gridEl.querySelectorAll('[data-instrument]').forEach(node => node.classList.remove('ps-playing'));
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { stopInstruments(); stopActivityEffect(); setCarol(false); dragCleanup?.(); }
    });
    const saved = window.appStorage.load(KEY, { settings: DEFAULTS, stats: {} }, value =>
      value && value.settings && [2, 3].includes(value.settings.choices)
      && [3, 5].includes(value.settings.rounds) && ['slow', 'still'].includes(value.settings.motion)
      && ['familiar', 'extended'].includes(value.settings.vocabulary) && typeof value.settings.sound === 'boolean'
      && (value.settings.numberRange === undefined || [3, 5].includes(value.settings.numberRange))
      && value.stats && typeof value.stats === 'object' && !Array.isArray(value.stats)
      && Object.entries(value.stats).every(([key, row]) => GAMES.some(game => game.id === key)
        && row && ['completed', 'first', 'help'].every(k => Number.isSafeInteger(row[k]) && row[k] >= 0)));
    let settings = { ...DEFAULTS, ...saved.settings };
    const stats = saved.stats;
    let state = null;
    let dragCleanup = null;
    let pairLineObserver = null;
    let settingsOpen = false;
    const activityViews = {
      pianokeys: window.renderPianoKeys, hangulsongs: window.renderHangulSongs,
      communication: window.renderCommunicationBoard,
      photosentences: window.renderPlaySentenceCards, symbolsentences: window.renderPlaySentenceCards,
      carwash: window.renderPlayCarwash, snackshop: window.renderPlaySnackshop,
      kiosk: window.renderPlayKiosk, dishwash: window.renderPlayDishwash,
      tablesetting: window.renderPlayTableSetting, objectnames: window.renderPlayObjectNames,
      yesno: window.renderPlayYesNo, elevator: window.renderPlayElevator,
      life: window.renderPlayLifePrep, lifeprep: window.renderPlayLifePrep, transportmatch: window.renderPlayLifePrep,
      christmas: window.renderPlayLifePrep,
      watersteps: window.renderPlayWaterSteps,
      appliances: window.renderPlayAppliances,
      laundry: window.renderPlayLaundry,
      fryegg: window.renderPlayFriedEgg,
      riceserving: window.renderPlayRiceServing,
      fruitblend: window.renderPlayFruitBlend,
      waterplant: window.renderPlayWaterPlant,
      vehiclenumbers: window.renderPlayVehicleNumbers,
      parentphones: window.renderPlayParentPhones,
      crosswalk: window.renderPlayCrosswalk
    };
    let menuGroup = 'daily';
    let menuPage = 0;

    function save() { window.appStorage.save(KEY, { settings, stats }); }
    function say(text) {
      if (!settings.sound) return Promise.resolve();
      if (state?.id !== 'christmas' || !text) return speak(text);
      const request = {};
      carolSpeech = request;
      pauseCarol();
      return speak(text).finally(() => {
        if (carolSpeech !== request) return;
        carolSpeech = null;
        resumeCarol();
      });
    }
    function clear() {
      dragCleanup?.();
      pairLineObserver?.disconnect();
      pairLineObserver = null;
      tasks.clear();
      stopInstruments();
      stopActivityEffect();
      setCarol(false);
      carol = null;
      carolSpeech = null;
      carolMuted = false;
      gridEl.scrollTop = 0;
      document.querySelectorAll('.ps-drag-ghost').forEach(el => el.remove());
      state = null;
    }
    function element(tag, className, text) {
      const node = document.createElement(tag);
      node.className = className;
      if (text !== undefined) node.textContent = text;
      return node;
    }
    function button(text, action, className = 'ps-control') {
      const node = element('button', className, text);
      node.type = 'button';
      node.addEventListener('click', event => { if (performance.now() >= Number(node.dataset.suppressClickUntil || 0)) action(event); });
      return node;
    }
    function photo(item, className = 'ps-photo') {
      if (item.book || item.crop) {
        const piece = item.book
          ? window.STICKER_BOOKS.find(book => book.id === item.book).chapters
            .flatMap(chapter => chapter.pieces).find(piece => piece.id === item.piece)
          : item;
        const svgNS = 'http://www.w3.org/2000/svg';
        const frame = document.createElementNS(svgNS, 'svg');
        const crop = document.createElementNS(svgNS, 'svg');
        const image = document.createElementNS(svgNS, 'image');
        const [, , width, height] = piece.crop;
        frame.setAttribute('class', className);
        frame.setAttribute('aria-hidden', 'true');
        frame.setAttribute('focusable', 'false');
        frame.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
        crop.setAttribute('viewBox', piece.crop.join(' '));
        crop.setAttribute('width', width);
        crop.setAttribute('height', height);
        crop.setAttribute('overflow', 'hidden');
        image.setAttribute('href', piece.image);
        image.setAttribute('width', piece.sheet[0]);
        image.setAttribute('height', piece.sheet[1]);
        crop.appendChild(image);
        frame.appendChild(crop);
        return frame;
      }
      const image = element('img', className);
      image.src = item.image;
      image.alt = '';
      image.draggable = false;
      return image;
    }
    function open(game) {
      pushScreen(game.nav || 'playSchool_' + game.id, game.title);
      render();
      if (game.id === 'christmas') setCarol(true);
    }
    function menu() {
      say('놀이 목록');
      // Return to the existing menu entry, rather than growing the history stack.
      deps.returnToMenu();
    }
    function settingsPanel() {
      const details = element('details', 'ps-settings');
      details.open = settingsOpen;
      details.addEventListener('toggle', () => { settingsOpen = details.open; });
      details.appendChild(element('summary', '', '보호자 설정 · 놀이 기록'));
      const controls = element('div', 'ps-settings-fields');
      function select(label, key, values) {
        const field = element('label', 'ps-field');
        field.appendChild(element('span', '', label));
        const input = element('select', '');
        input.setAttribute('aria-label', label);
        values.forEach(([value, text]) => {
          const option = element('option', '', text);
          option.value = String(value);
          option.selected = String(settings[key]) === String(value);
          input.appendChild(option);
        });
        input.addEventListener('change', () => {
          settings[key] = ['choices', 'rounds', 'numberRange'].includes(key) ? Number(input.value)
            : key === 'sound' ? input.value === 'true' : input.value;
          save();
        });
        field.appendChild(input);
        controls.appendChild(field);
      }
      select('고르는 그림 수', 'choices', [[2, '2개부터'], [3, '3개로 늘리기']]);
      select('한 번에 하는 수', 'rounds', [[3, '3번 짧게'], [5, '5번 하기']]);
      select('숫자 놀이 범위', 'numberRange', [[3, '1부터 3까지'], [5, '1부터 5까지']]);
      select('자동차 움직임', 'motion', [['slow', '천천히 지나가기'], ['still', '움직임 없이 보기']]);
      select('그림 범위', 'vocabulary', [['familiar', '주스 · 화장실부터'], ['extended', '물 · 자동차 · 과일도']]);
      select('놀이 안내 음성', 'sound', [[true, '소리 켜기'], [false, '조용히 하기']]);
      details.appendChild(controls);
      details.appendChild(element('p', 'ps-parent-note', '이름과 짝 맞추기는 조각을 끌어 놓아요. 악기와 기억 카드는 눌러요. 시간 제한과 감점은 없어요.'));
      const records = element('div', 'ps-records');
      GAMES.forEach(game => {
        if (game.id === 'music' || game.nav) return;
        const row = stats[game.id] || { completed: 0, first: 0, help: 0 };
        records.appendChild(element('p', '', game.title + ' · 완료 ' + row.completed
          + (game.id === 'drive' || activityViews[game.id] ? '' : ' · 첫 선택 성공 ' + row.first + ' · 도움 ' + row.help)));
      });
      details.appendChild(records);
      return details;
    }
    function renderMenu() {
      const gamesInGroup = GAMES.filter(game => {
        const group = game.group || (['drive', 'parking', 'delivery', 'count'].includes(game.id) ? 'cars' : 'sounds');
        return menuGroup === 'first' ? ['carwash', 'snackshop'].includes(game.id) : menuGroup === 'all' || menuGroup === group;
      });
      const pageSize = 4;
      const pageCount = Math.max(1, Math.ceil(gamesInGroup.length / pageSize));
      menuPage = Math.min(menuPage, pageCount - 1);
      gridEl.classList.add('play-school--menu');
      const content = element('div', 'ps-menu-scroll');
      content.dataset.group = menuGroup;
      const total = Object.values(stats).reduce((sum, row) => sum + row.completed, 0);
      const collection = element('div', 'ps-collection');
      collection.appendChild(element('strong', '', '나의 자동차 스티커'));
      const stickers = element('div', 'ps-stickers');
      for (let i = 0; i < 6; i++) {
        const slot = element('span', 'ps-sticker' + (i < Math.min(total, 6) ? ' is-collected' : ''));
        slot.appendChild(i < Math.min(total, 6) ? photo(CARS[i % 3]) : element('span', '', '☆'));
        stickers.appendChild(slot);
      }
      collection.appendChild(stickers);
      collection.appendChild(element('span', 'ps-collection-note', total ? '완료한 놀이 ' + total + '번' : '놀이를 끝내면 하나씩 모아요'));
      const tabs = element('div', 'ps-tabs');
      tabs.setAttribute('role', 'group');
      tabs.setAttribute('aria-label', '놀이 종류');
      [['daily', '생활 놀이'], ['first', '먼저 해봐요'], ['all', '전체'], ['study', '우리집 · 앱 공부'], ['pairs', '숫자 · 짝 맞추기'], ['cars', '자동차 놀이'], ['sounds', '그림 · 소리']].forEach(([id, label]) => {
        const tab = button(label, () => {
          if (menuGroup === id) return;
          menuGroup = id;
          menuPage = 0;
          render();
          gridEl.querySelector('.ps-tab[aria-pressed="true"]')?.focus({ preventScroll: true });
        }, 'ps-tab');
        tab.setAttribute('aria-pressed', String(menuGroup === id));
        tabs.appendChild(tab);
      });
      gridEl.append(tabs);
      if (pageCount > 1) {
        const pager = element('nav', 'ps-menu-pager');
        pager.setAttribute('aria-label', '놀이 페이지');
        const changePage = (direction) => {
          menuPage += direction;
          render();
          const preferred = gridEl.querySelector(direction > 0 ? '.ps-menu-next' : '.ps-menu-prev');
          const other = gridEl.querySelector(direction > 0 ? '.ps-menu-prev' : '.ps-menu-next');
          (preferred.disabled ? other : preferred).focus({ preventScroll: true });
        };
        const previous = button('이전', () => changePage(-1), 'ps-control ps-menu-prev');
        const next = button('다음', () => changePage(1), 'ps-control ps-menu-next');
        previous.disabled = menuPage === 0;
        next.disabled = menuPage === pageCount - 1;
        const indicator = element('span', 'ps-menu-page', (menuPage + 1) + ' / ' + pageCount);
        indicator.setAttribute('aria-label', pageCount + '쪽 중 ' + (menuPage + 1) + '쪽');
        pager.append(previous, indicator, next);
        gridEl.append(pager);
      }
      const games = element('div', 'ps-menu-grid');
      gamesInGroup.slice(menuPage * pageSize, (menuPage + 1) * pageSize).forEach(game => {
        const card = button('', () => open(game), 'ps-game-card ps-tone-' + game.tone);
        card.dataset.game = game.id;
        card.appendChild(game.badge ? element('span', 'ps-game-art ps-art-' + game.id, game.badge) : photo(game));
        const copy = element('div', 'ps-game-copy');
        copy.appendChild(element('strong', '', game.title));
        copy.appendChild(element('span', '', game.subtitle));
        card.appendChild(copy);
        games.appendChild(card);
      });
      content.appendChild(games);
      content.appendChild(collection);
      content.appendChild(button('기존 앱 공부 열기', deps.returnToStudy));
      content.appendChild(settingsPanel());
      gridEl.append(content);
      gridEl.appendChild(button('화장실', () => { say('화장실'); pushScreen('toilet', '화장실'); render(); }, 'ps-toilet'));
    }
    function buildRound() {
      state.phase = 'question';
      state.hint = false;
      state.mistakes = 0;
      state.helpRecorded = false;
      state.prompted = false;
      const id = state.id;
      if (id === 'peoplenames') {
        state.target = state.people[state.round];
        const others = shuffled(state.people.filter(person => person !== state.target));
        state.options = shuffled([state.target, ...others.slice(0, settings.choices - 1)]);
        return;
      }
      if (activityViews[id]) {
        state.step = 0;
        state.washSelected = false;
        state.shopChoice = null;
        state.lastPrompt = '';
        return;
      }
      if (id === 'name') {
        state.nameIndex = 0;
        buildNameChoices();
        return;
      }
      if (PAIR_GAMES.includes(id)) {
        const pool = id === 'numbers'
          ? Array.from({ length: settings.numberRange }, (_, i) => ({ id: String(i + 1), label: String(i + 1), number: i + 1 }))
          : [ITEMS[3], ITEMS[0], ITEMS[4], ITEMS[2], ITEMS[5]];
        const start = state.round * settings.choices;
        state.pairItems = ANIMAL_PAIR_GAMES.includes(id) ? ANIMALS.slice(start, start + settings.choices)
          : Array.from({ length: settings.choices }, (_, i) => pool[(state.round + i) % pool.length]);
        state.left = shuffled(state.pairItems);
        state.right = shuffled(state.pairItems);
        state.matched = [];
        state.selected = null;
        state.pairMessage = '';
        state.target = { id: 'board' };
        state.deck = shuffled(state.pairItems.flatMap(item => [{ item }, { item }]));
        state.openCards = [];
        state.showCards = false;
        return;
      }
      let pool;
      if (id === 'family') pool = studyContent.family;
      else if (id === 'parking') pool = CARS.slice(0, settings.choices);
      else if (id === 'count') pool = Array.from({ length: settings.choices }, (_, i) => ({ id: String(i + 1), label: String(i + 1) }));
      else if (id === 'delivery') pool = [ITEMS[0], ITEMS[2], ITEMS[4], ITEMS[5]].slice(0, settings.vocabulary === 'familiar' ? 2 : 4);
      else pool = ITEMS.slice(0, settings.vocabulary === 'familiar' ? 2 : ITEMS.length);
      state.target = pool[state.round % pool.length];
      const others = pool.filter(item => item.id !== state.target.id);
      if (others.length < settings.choices - 1 && id !== 'parking' && id !== 'count') {
        others.push(...ITEMS.filter(item => !pool.some(known => known.id === item.id)));
      }
      state.options = [state.target, ...others.slice(0, settings.choices - 1)];
      // Stable within a question, varied between questions; location is not the answer.
      for (let i = state.options.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [state.options[i], state.options[j]] = [state.options[j], state.options[i]];
      }
    }
    function prompt() {
      if (state.id === 'family') return state.target.label + ' 찾아주세요';
      if (state.id === 'name') return '글자를 끌어서 파란 칸에 놓아요';
      if (state.id === 'numbers') return '숫자를 끌어서 자동차 수와 맞춰요';
      if (state.id === 'animals') return '같은 동물을 선으로 이어요';
      if (state.id === 'animalphotos') return '사진을 끌어서 같은 사진에 놓아요';
      if (state.id === 'pairs') return '그림을 끌어서 같은 짝에 놓아요';
      if (state.id === 'memory') return '카드 두 장을 눌러 같은 짝을 찾아요';
      if (state.id === 'drive') return '출발을 누르면 자동차가 지나가요';
      if (state.id === 'match') return '같은 그림을 찾아요';
      if (state.id === 'listen') return state.target.label + ' 찾아주세요';
      if (state.id === 'parking') return '자동차와 같은 색을 찾아요';
      if (state.id === 'delivery') return state.target.label + ' 주세요';
      return '자동차가 몇 대일까요';
    }
    function recordHelp() {
      if (!state.helpRecorded) {
        state.helpRecorded = true;
        stats[state.id].help++;
        save();
      }
    }
    function hint() {
      if (!state || state.phase !== 'question' || state.paused) return;
      tasks.clear();
      recordHelp();
      state.hint = true;
      if (PAIR_GAMES.includes(state.id)) {
        if (state.id === 'memory') { state.showCards = true; state.openCards = []; }
        else state.selected = { side: 'left', id: state.pairItems.find(item => !state.matched.includes(item.id)).id };
      }
      say('이 그림을 함께 찾아요');
      render();
    }
    function answer(id, rewardSpeech) {
      if (!state || state.phase !== 'question' || state.paused) return;
      tasks.clear();
      if (state.id !== 'drive' && id !== state.target.id) {
        state.mistakes++;
        hint();
        return;
      }
      if (state.id === 'name' && state.nameIndex < studyContent.name.letters.length - 1) {
        say(state.target.label);
        state.nameIndex++;
        buildNameChoices();
        render();
        return;
      }
      if (state.id !== 'drive' && !state.mistakes && !state.hint && (state.id !== 'peoplenames' || settings.sound)) {
        stats[state.id].first++;
        if (state.id === 'peoplenames') state.firstMatches.add(state.target.id);
      }
      state.phase = 'reward';
      save();
      if (rewardSpeech) say(rewardSpeech);
      else if (state.id === 'peoplenames') say(state.target.label);
      else say(state.id === 'drive' ? '자동차 출발' : state.id === 'name' ? '내 이름은 홍재민이야' : '찾았어요. 잘했어요');
      render();
    }
    function roundLimit() {
      if (state.christmasDecoration) return 1;
      if (ANIMAL_PAIR_GAMES.includes(state.id)) return Math.ceil(ANIMALS.length / settings.choices);
      return state.id === 'peoplenames' ? state.people.length : GAMES.find(game => game.id === state.id)?.rounds || settings.rounds;
    }
    function next() {
      if (!state || state.phase !== 'reward' || state.paused) return;
      tasks.clear();
      state.round++;
      if (state.round >= roundLimit()) {
        state.phase = 'complete';
        stats[state.id].completed++;
        save();
        say('다 했어요. 잘했어요');
      } else buildRound();
      render();
    }
    function shuffled(items) {
      const list = items.slice();
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      return list;
    }
    function buildNameChoices() {
      const letters = studyContent.name.letters;
      state.target = letters[state.nameIndex];
      state.options = shuffled([state.target, ...letters.filter(letter => letter.id !== state.target.id).slice(0, settings.choices - 1)]);
    }
    function renderName() {
      const panel = element('div', 'ps-name-panel');
      panel.appendChild(photo(studyContent.name));
      const slots = element('div', 'ps-name-slots');
      studyContent.name.letters.forEach((letter, index) => {
        const slot = element('span', 'ps-name-slot' + (index < state.nameIndex ? ' is-filled' : '') + (index === state.nameIndex ? ' is-current' : ''), letter.label);
        slot.setAttribute('aria-label', letter.label + (index < state.nameIndex ? ' 완료' : index === state.nameIndex ? ' 맞출 차례' : ''));
        if (index === state.nameIndex) slot.classList.add('ps-drop-target');
        slots.appendChild(slot);
      });
      panel.appendChild(slots);
      return panel;
    }
    function finishPair(id) {
      state.matched.push(id);
      state.selected = null;
      state.openCards = [];
      const animal = ANIMAL_PAIR_GAMES.includes(state.id) && state.pairItems.find(item => item.id === id);
      state.pairMessage = animal ? animal.label + ' 짝을 찾았어요!' : '짝을 찾았어요!';
      if (state.matched.length === state.pairItems.length) answer('board', animal?.label);
      else { say(animal ? animal.label : '짝을 찾았어요'); render(); }
    }
    function dropPair(id, targetId) {
      if (!state || state.paused || state.phase !== 'question' || state.matched.includes(id) || state.matched.includes(targetId)) return;
      tasks.clear();
      if (targetId === id) { finishPair(id); return; }
      state.mistakes++;
      state.pairMessage = '다시 살펴볼까요?';
      say('다시 살펴볼까요');
      render();
    }
    function flipCard(index) {
      if (!state || state.paused || state.phase !== 'question' || state.showCards || state.openCards.length === 2
        || state.openCards.includes(index) || state.matched.includes(state.deck[index].item.id)) return;
      tasks.clear();
      state.openCards.push(index);
      if (state.openCards.length === 2) {
        const [first, second] = state.openCards.map(i => state.deck[i].item.id);
        if (first === second) { finishPair(first); return; }
        state.mistakes++;
        state.pairMessage = '다른 그림이에요. 천천히 다시 해봐요.';
        say('다시 살펴볼까요');
      }
      render();
    }
    function pairFace(item, quantity) {
      const face = element('span', quantity ? 'ps-quantity' : 'ps-pair-face');
      if (item.number && quantity) {
        for (let i = 0; i < item.number; i++) face.appendChild(photo(CARS[0]));
      } else if (item.number) face.appendChild(element('span', 'ps-pair-number', item.label));
      else face.appendChild(photo(item));
      return face;
    }
    function pairLines(board) {
      const ns = 'http://www.w3.org/2000/svg';
      const overlay = document.createElementNS(ns, 'svg');
      overlay.classList.add('ps-pair-lines');
      overlay.setAttribute('aria-hidden', 'true');
      function line(className) {
        const path = document.createElementNS(ns, 'line');
        path.classList.add(className);
        overlay.append(path);
        return path;
      }
      const completed = state.matched.map(id => {
        const path = line('ps-pair-connection');
        path.dataset.pair = id;
        path.style.stroke = ['#147653', '#335fa4', '#9d5227'][state.pairItems.findIndex(item => item.id === id)];
        return path;
      });
      const preview = line('ps-pair-trace');
      preview.setAttribute('visibility', 'hidden');
      board.append(overlay);

      const center = node => {
        const rect = node.getBoundingClientRect();
        return [rect.left + rect.width / 2, rect.top + rect.height / 2];
      };
      function positionLine(path, start, end) {
        const rect = board.getBoundingClientRect();
        path.setAttribute('x1', start[0] - rect.left);
        path.setAttribute('y1', start[1] - rect.top);
        path.setAttribute('x2', end[0] - rect.left);
        path.setAttribute('y2', end[1] - rect.top);
      }
      return {
        refresh() {
          for (const path of completed) {
            const ends = board.querySelectorAll(`.ps-pair-card[data-pair="${path.dataset.pair}"] .ps-pair-dot`);
            positionLine(path, center(ends[0]), center(ends[1]));
          }
        },
        trace(card, x, y) {
          if (x === undefined) { preview.setAttribute('visibility', 'hidden'); return; }
          positionLine(preview, center(card.querySelector('.ps-pair-dot')), [x, y]);
          preview.setAttribute('visibility', 'visible');
        }
      };
    }
    function renderPairs() {
      const animals = ANIMAL_PAIR_GAMES.includes(state.id);
      const lineMode = state.id === 'animals';
      const photoDrop = state.id === 'animalphotos';
      gridEl.classList.add('ps-pair-game');
      gridEl.classList.toggle('ps-animal-pairs', animals);
      gridEl.classList.toggle('ps-three-pairs', settings.choices === 3);
      gridEl.appendChild(element('h2', 'ps-question', prompt()));
      const meter = element('div', 'ps-pair-meter', state.matched.length + ' / ' + state.pairItems.length + ' 짝');
      meter.setAttribute('aria-label', '찾은 짝 ' + state.matched.length + '개');
      gridEl.appendChild(meter);
      if (state.id === 'memory') {
        const board = element('div', 'ps-memory-board');
        board.style.setProperty('--pairs', settings.choices);
        state.deck.forEach(({ item }, index) => {
          const matched = state.matched.includes(item.id);
          const revealed = matched || state.showCards || state.openCards.includes(index);
          const card = button('', () => flipCard(index), 'ps-memory-card' + (revealed ? ' is-revealed' : '') + (matched ? ' is-matched' : ''));
          card.dataset.card = index;
          card.disabled = matched || state.showCards;
          card.setAttribute('aria-label', matched ? item.label + ' 짝 완료' : revealed ? item.label : '뒤집힌 카드 ' + (index + 1));
          card.appendChild(revealed ? pairFace(item) : element('span', 'ps-card-back', '★'));
          if (matched) card.appendChild(element('span', 'ps-pair-check', '✓'));
          board.appendChild(card);
        });
        gridEl.appendChild(board);
        if (state.showCards || state.openCards.length === 2) {
          gridEl.appendChild(button('다시 뒤집기', () => { state.openCards = []; state.showCards = false; state.pairMessage = ''; render(); }, 'ps-primary ps-flip-again'));
        }
      } else {
        const board = element('div', 'ps-pair-board' + (lineMode ? ' ps-pair-board--lines' : photoDrop ? ' ps-pair-board--photo-drop' : ''));
        const connections = lineMode ? pairLines(board) : null;
        ['left', 'right'].forEach(side => {
          const column = element('div', 'ps-pair-column');
          if (lineMode) column.appendChild(element('h3', 'ps-animal-column-label', side === 'left' ? '동물 사진' : '동물 그림'));
          state[side].forEach(item => {
            const matched = state.matched.includes(item.id);
            const selected = state.selected?.side === side && state.selected.id === item.id;
            const hinted = state.hint && state.selected?.id === item.id;
            function selectCard() {
              if (photoDrop && side === 'right' && !state.selected) { say(item.label); return; }
              if (state.selected && state.selected.side !== side) {
                dropPair(state.selected.id, item.id);
              } else {
                tasks.clear();
                state.selected = { side, id: item.id };
                say(item.label);
                render();
                gridEl.querySelector(`[data-side="${side}"][data-pair="${item.id}"]`)?.focus({ preventScroll: true });
              }
            }
            const card = button('', event => {
              if (animals && event.detail === 0) selectCard();
            }, 'ps-pair-card' + (matched ? ' is-matched' : ' ps-drop-target') + (selected ? ' is-selected' : '') + (hinted ? ' ps-hint' : ''));
            card.dataset.side = side; card.dataset.pair = item.id;
            card.disabled = matched;
            card.setAttribute('aria-pressed', String(selected));
            card.setAttribute('aria-label', (side === 'left' ? '왼쪽 ' : '오른쪽 ') + (item.number && side === 'right' ? '자동차 ' + item.number + '대' : item.label) + (matched ? ' 짝 완료' : ''));
            const art = lineMode && side === 'right' ? { ...item, image: item.drawing } : item;
            card.appendChild(pairFace(art, side === 'right' && !animals));
            if (lineMode) card.appendChild(element('span', 'ps-pair-dot'));
            if (photoDrop && matched && side === 'right') {
              const placed = pairFace(item, false);
              placed.classList.add('ps-pair-landed');
              card.prepend(placed);
            }
            if (matched) card.appendChild(element('span', 'ps-pair-check', '✓'));
            const targets = () => [...board.querySelectorAll('.ps-pair-card:not(:disabled)')].filter(node => node.dataset.side !== side);
            if (!matched && (!photoDrop || side === 'left')) drag(card, (x, y) => {
              const target = dropTarget(targets(), x, y);
              if (target) dropPair(item.id, target.dataset.pair);
            }, targets, lineMode ? selectCard : undefined, connections ? (x, y) => connections.trace(card, x, y) : undefined);
            column.appendChild(card);
          });
          board.appendChild(column);
        });
        gridEl.appendChild(board);
        if (connections) {
          connections.refresh();
          pairLineObserver = new ResizeObserver(connections.refresh);
          pairLineObserver.observe(board);
        }
      }
      const instruction = animals ? ''
        : state.id === 'memory' ? '카드 두 장을 하나씩 눌러요' : '조각을 끌어서 반대쪽 짝에 놓아요';
      const status = element('p', 'ps-pair-status', state.pairMessage || instruction);
      status.setAttribute('role', 'status');
      gridEl.appendChild(status);
      const assist = element('div', 'ps-assist');
      if (state.phase === 'reward') {
        assist.appendChild(button(state.round + 1 === roundLimit() ? '다 했어요' : '다음', next, 'ps-primary'));
      } else {
        assist.appendChild(button('다시 듣기', () => say(prompt())));
        assist.appendChild(button('도와주세요', hint));
      }
      gridEl.appendChild(assist);
      gridEl.appendChild(footer());
      if (!state.prompted) {
        state.prompted = true;
        tasks.setTimeout(() => { if (state && !state.paused && state.phase === 'question') say(prompt()); }, 200);
      }
    }
    function drag(source, onDrop, targets = () => [...gridEl.querySelectorAll('.ps-drop-target')], onTap, trace) {
      source.classList.add('ps-draggable');
      source.addEventListener('pointerdown', event => {
        if (event.button !== 0 || event.isPrimary === false || !state || state.phase !== 'question' || state.paused || dragCleanup) return;
        const rect = source.getBoundingClientRect();
        let ghost = null;
        let moved = false;
        const clean = () => {
          source.removeEventListener('pointermove', move);
          source.removeEventListener('pointerup', finish);
          source.removeEventListener('pointercancel', finish);
          source.removeEventListener('lostpointercapture', finish);
          if (source.hasPointerCapture(event.pointerId)) source.releasePointerCapture(event.pointerId);
          ghost?.remove();
          trace?.();
          source.classList.remove('ps-dragging');
          gridEl.querySelectorAll('.ps-drop-over').forEach(node => node.classList.remove('ps-drop-over'));
          dragCleanup = null;
        };
        const move = ev => {
          if (ev.pointerId !== event.pointerId) return;
          if (!moved && Math.hypot(ev.clientX - event.clientX, ev.clientY - event.clientY) < 8) return;
          ev.preventDefault();
          if (!moved) {
            moved = true;
            tasks.clear();
            if (!trace) {
              ghost = source.cloneNode(true);
              ghost.removeAttribute('id');
              ghost.classList.add('ps-drag-ghost');
              ghost.setAttribute('aria-hidden', 'true');
              ghost.tabIndex = -1;
              ghost.style.width = rect.width + 'px';
              ghost.style.height = rect.height + 'px';
              document.body.appendChild(ghost);
              source.classList.add('ps-dragging');
            }
          }
          if (ghost) {
            ghost.style.left = ev.clientX - rect.width / 2 + 'px';
            ghost.style.top = ev.clientY - rect.height / 2 + 'px';
          }
          trace?.(ev.clientX, ev.clientY);
          gridEl.querySelectorAll('.ps-drop-over').forEach(node => node.classList.remove('ps-drop-over'));
          dropTarget(targets(), ev.clientX, ev.clientY)?.classList.add('ps-drop-over');
        };
        const finish = ev => {
          if (ev.pointerId !== event.pointerId) return;
          if (moved) {
            source.dataset.suppressClickUntil = String(performance.now() + 350);
          }
          const dropped = moved && ev.type === 'pointerup';
          clean();
          if (dropped) onDrop(ev.clientX, ev.clientY);
          else if (ev.type === 'pointerup') onTap?.();
        };
        dragCleanup = clean;
        source.addEventListener('pointermove', move);
        source.addEventListener('pointerup', finish);
        source.addEventListener('pointercancel', finish);
        source.addEventListener('lostpointercapture', finish);
        source.setPointerCapture(event.pointerId);
      });
    }
    function dropTarget(nodes, x, y) {
      const bounds = gridEl.getBoundingClientRect();
      if (x < bounds.left || x > bounds.right || y < bounds.top || y > bounds.bottom) return null;
      return nodes.filter(node => contains(node, x, y)).sort((a, b) => {
        const distance = node => {
          const rect = node.getBoundingClientRect();
          return Math.hypot(Math.max(rect.left - x, 0, x - rect.right), Math.max(rect.top - y, 0, y - rect.bottom));
        };
        return distance(a) - distance(b);
      })[0];
    }
    function contains(node, x, y) {
      const box = node.getBoundingClientRect();
      return x >= box.left - 18 && x <= box.right + 18 && y >= box.top - 18 && y <= box.bottom + 18;
    }
    function road(driving, car = CARS[0]) {
      const scene = element('div', 'ps-road');
      scene.appendChild(element('div', 'ps-sun'));
      scene.appendChild(element('div', 'ps-cloud ps-cloud-one'));
      scene.appendChild(element('div', 'ps-cloud ps-cloud-two'));
      scene.appendChild(element('div', 'ps-hill'));
      scene.appendChild(element('div', 'ps-asphalt'));
      const vehicle = photo(car, 'ps-road-car' + (driving ? ' is-driving' : ''));
      scene.appendChild(vehicle);
      scene.setAttribute('aria-label', driving ? '자동차가 지나가요' : '자동차');
      return scene;
    }
    function choice(item) {
      const node = button('', () => {}, 'ps-choice');
      node.dataset.choice = item.id;
      node.setAttribute('aria-label', item.label);
      if (state.hint && item.id === state.target.id) node.classList.add('ps-hint');
      if (state.id === 'parking') {
        const bay = element('span', 'ps-parking-bay', 'P');
        bay.style.backgroundColor = item.color;
        node.appendChild(bay);
      } else if (state.id === 'name') {
        node.appendChild(element('span', 'ps-letter', item.label));
      } else if (state.id === 'count') {
        node.appendChild(element('span', 'ps-number', item.label));
        const dots = element('span', 'ps-dots', '● '.repeat(Number(item.id)).trim());
        dots.setAttribute('aria-hidden', 'true');
        node.appendChild(dots);
      } else node.appendChild(photo(item));
      if (state.id !== 'name') node.appendChild(element('strong', '', item.label));
      if (state.id === 'parking') node.classList.add('ps-drop-target');
      else drag(node, (x, y) => {
        if (dropTarget([...gridEl.querySelectorAll('.ps-drop-target')], x, y)) answer(item.id);
      });
      return node;
    }
    function footer() {
      const row = element('div', 'ps-footer');
      row.appendChild(button('놀이 목록', menu));
      row.appendChild(button('쉬어요', () => {
        tasks.clear();
        stopInstruments();
        stopActivityEffect();
        setCarol(false);
        state.paused = true;
        say('쉬어요');
        render();
      }));
      row.appendChild(button('화장실', () => { say('화장실'); pushScreen('toilet', '화장실'); render(); }, 'ps-control ps-toilet'));
      return row;
    }
    function renderMusic() {
      gridEl.appendChild(element('h2', 'ps-question', '악기를 눌러봐요'));
      gridEl.appendChild(element('p', 'ps-music-note', '좋아하는 악기를 누르면 소리가 나요. 또 눌러도 좋아요.'));
      const choices = element('div', 'ps-instruments');
      const status = element('p', 'ps-music-status', '어떤 소리가 날까요?');
      status.setAttribute('role', 'status');
      const offset = state.instrumentPage || 0;
      instrumentCards.slice(offset, offset + 2).forEach(item => {
        const card = button('', async () => {
          tasks.clear();
          stopInstruments();
          window.offlineSpeech?.cancel();
          try { window.speechSynthesis?.cancel(); } catch (_) {}
          const request = ++musicRequest;
          const ok = await instruments.play(item.id, musicVolume);
          if (request !== musicRequest || !card.isConnected) return;
          if (!ok) { status.textContent = '소리를 다시 눌러 주세요'; return; }
          card.classList.add('ps-playing');
          status.textContent = item.label;
          tasks.setTimeout(() => card.classList.remove('ps-playing'), 1800);
        }, 'ps-instrument');
        card.dataset.instrument = item.id;
        card.setAttribute('aria-label', item.label);
        const icon = element('span', 'ps-instrument-icon', item.icon);
        icon.setAttribute('aria-hidden', 'true');
        card.appendChild(icon);
        card.appendChild(element('strong', '', item.label));
        choices.appendChild(card);
      });
      gridEl.appendChild(choices);
      gridEl.appendChild(status);
      const controls = element('div', 'ps-assist');
      controls.appendChild(button('다른 악기', () => {
        tasks.clear(); stopInstruments();
        state.instrumentPage = offset === 0 ? 2 : 0;
        render();
      }));
      controls.appendChild(button('소리 멈추기', () => {
        tasks.clear(); stopInstruments(); status.textContent = '소리를 멈췄어요';
      }));
      const volume = element('label', 'ps-music-volume', '악기 소리 크기');
      const slider = element('input', '');
      slider.type = 'range'; slider.min = '0.1'; slider.max = '0.6'; slider.step = '0.1'; slider.value = String(musicVolume);
      slider.setAttribute('aria-label', '악기 소리 크기');
      slider.addEventListener('input', () => { musicVolume = Number(slider.value); stopInstruments(); });
      volume.appendChild(slider);
      controls.appendChild(volume);
      gridEl.appendChild(controls);
      gridEl.appendChild(footer());
    }
    function startPeopleNames(group) {
      tasks.clear();
      Object.assign(state, {
        peopleGroup: group,
        people: shuffled(studyContent.peopleNames[group]),
        firstMatches: new Set(),
        round: 0
      });
      buildRound();
    }
    function renderPeopleNames() {
      const groups = element('div', 'ps-tabs ps-people-groups');
      groups.setAttribute('role', 'group');
      groups.setAttribute('aria-label', '인물 선택');
      for (const [group, label] of [['friends', '학교 친구'], ['family', '가족']]) {
        const tab = button(label, () => {
          if (state.peopleGroup === group) return;
          startPeopleNames(group);
          render();
        }, 'ps-tab');
        tab.setAttribute('aria-pressed', String(state.peopleGroup === group));
        groups.appendChild(tab);
      }
      gridEl.appendChild(groups);
      if (state.phase === 'reward') {
        const result = element('div', 'ps-people-result');
        result.append(photo(state.target), element('h2', 'ps-question', state.target.label));
        const actions = element('div', 'ps-reward-actions');
        actions.appendChild(button(state.round + 1 === roundLimit() ? '다 했어요' : '다음', next, 'ps-primary'));
        gridEl.append(result, actions);
      } else {
        const controls = element('div', 'ps-people-controls');
        if (settings.sound) {
          const replay = button('이름 다시 듣기', () => {
            tasks.clear();
            say(state.target.label);
          }, 'ps-control');
          controls.appendChild(replay);
        } else controls.appendChild(element('strong', 'ps-question', state.target.label));
        controls.appendChild(button('도와주세요', hint, 'ps-control'));
        gridEl.appendChild(element('h2', 'ps-question', settings.sound ? '이름을 듣고 사진을 골라요' : '이름을 보고 사진을 골라요'));
        gridEl.appendChild(controls);
        const options = element('div', 'ps-choices ps-people-choices');
        options.style.setProperty('--choice-count', state.options.length);
        state.options.forEach((item, index) => {
          const card = button('', () => answer(item.id), 'ps-choice ps-people-choice');
          card.dataset.choice = item.id;
          card.setAttribute('aria-label', '사진 ' + (index + 1));
          if (state.hint && item === state.target) card.classList.add('ps-hint');
          card.appendChild(photo(item));
          options.appendChild(card);
        });
        gridEl.appendChild(options);
        if (!state.prompted) {
          state.prompted = true;
          tasks.setTimeout(() => { if (settings.sound && !state.paused) say(state.target.label); }, 200);
        }
      }
      gridEl.appendChild(footer());
    }
    function renderGame(game) {
      if (!state || state.id !== game.id) {
        state = { id: game.id, round: 0, paused: false };
        stats[game.id] ||= { completed: 0, first: 0, help: 0 };
        if (game.id === 'peoplenames') startPeopleNames('friends');
        else buildRound();
      }
      const still = settings.motion === 'still' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      gridEl.classList.toggle('ps-still', still);
      const header = element('div', 'ps-game-header');
      header.appendChild(element('span', 'ps-eyebrow', game.title));
      const progress = element('div', 'ps-progress');
      const rounds = roundLimit();
      progress.setAttribute('aria-label', '전체 ' + rounds + '번 중 ' + Math.min(state.round + 1, rounds) + '번째');
      for (let i = 0; i < rounds; i++) progress.appendChild(element('span', i <= state.round ? 'is-done' : ''));
      const choosingLifeCategory = game.id === 'life' && !state.prepGroup;
      if (!state.christmasDecoration && !choosingLifeCategory &&
          !['music', 'communication', 'pianokeys', 'hangulsongs'].includes(game.id) &&
          (game.id !== 'yesno' || state.oxMode === 'quiz')) header.appendChild(progress);
      if (game.id === 'christmas' && settings.sound && !state.paused) {
        const control = button('', () => {
          carolMuted = carolOn;
          setCarol(!carolMuted);
        });
        control.dataset.christmasCarol = '';
        header.appendChild(control);
      }
      gridEl.appendChild(header);
      updateCarolButton();
      if (state.paused) {
        const rest = element('div', 'ps-rest');
        rest.appendChild(element('span', 'ps-rest-icon', '☁'));
        rest.appendChild(element('h2', '', '잠깐 쉬어요'));
        rest.appendChild(button('이어서 할래요', () => { state.paused = false; render(); }, 'ps-primary'));
        rest.appendChild(button('놀이 목록', menu));
        gridEl.appendChild(rest);
        gridEl.appendChild(button('화장실', () => { pushScreen('toilet', '화장실'); render(); }, 'ps-control ps-toilet'));
        return;
      }
      if (game.id === 'music') { renderMusic(); return; }
      if (state.phase === 'complete') {
        const complete = element('div', 'ps-complete');
        complete.appendChild(element('div', 'ps-stars', '★ ★ ★'));
        complete.appendChild(element('h2', '', '다 했어요!'));
        if (game.id === 'peoplenames' && settings.sound) {
          complete.classList.add('ps-people-complete');
          complete.appendChild(element('p', 'ps-people-score', '첫 선택에서 맞힌 이름 ' + state.firstMatches.size + ' / ' + rounds));
          const review = element('details', 'ps-settings');
          review.appendChild(element('summary', '', '이름별 결과'));
          const results = element('ul', 'ps-people-review');
          for (const person of state.people) {
            results.appendChild(element('li', '', person.label + ' · ' + (state.firstMatches.has(person.id) ? '첫 선택 성공' : '다시 연습')));
          }
          review.appendChild(results);
          complete.appendChild(review);
        }
        complete.appendChild(photo(CARS[(Object.values(stats).reduce((sum, row) => sum + row.completed, 0) - 1) % CARS.length], 'ps-earned-car'));
        complete.appendChild(element('p', '', '자동차 스티커를 모았어요!'));
        complete.appendChild(button('한 번 더', () => { clear(); render(); }, 'ps-primary'));
        complete.appendChild(button('다른 놀이', menu));
        gridEl.appendChild(complete);
        gridEl.appendChild(footer());
        return;
      }
      if (ANIMAL_PAIR_GAMES.includes(game.id)) { renderPairs(); return; }
      if (game.id === 'peoplenames') { renderPeopleNames(); return; }
      if (activityViews[game.id]) {
        const board = element('div', 'ps-activity');
        gridEl.appendChild(board);
        const active = () => board.isConnected && state?.id === game.id && state.phase === 'question' && !state.paused;
        activityViews[game.id]({
          board, state, settings, element, button, photo, shuffled, road, still, draw: render,
          after(delay, action) {
            tasks.setTimeout(() => { if (active()) action(); }, delay);
          },
          playEffect(url, volume, { intentional = false } = {}) {
            if ((!intentional && !settings.sound) || !active()) return;
            stopActivityEffect();
            activityEffect = new Audio(url);
            activityEffect.volume = volume;
            activityEffect.play().catch(() => {});
          },
          stopEffect: stopActivityEffect,
          say(text) {
            tasks.clear();
            return say(text);
          },
          bindDrag(source, target, onHit) {
            drag(source, (x,y) => { if (active() && dropTarget([target], x, y)) onHit(); }, () => [target]);
          },
          promptOnce(text) {
            if (!active() || state.lastPrompt === text) return;
            state.lastPrompt = text;
            tasks.setTimeout(() => { if (active() && state.lastPrompt === text) say(text); }, 180);
          },
          win(text, { restartCarol = false } = {}) {
            if (!active()) return;
            tasks.clear();
            state.phase = 'reward';
            say(text);
            if (restartCarol && state.id === 'christmas' && !carolMuted) {
              if (carol) carol.offset = 0;
              setCarol(true);
            }
            render();
          }
        });
        if (state.phase === 'reward') {
          const actions = element('div', 'ps-reward-actions');
          actions.appendChild(button(state.round + 1 === rounds ? '다 했어요' : '다음', next, 'ps-primary'));
          gridEl.appendChild(actions);
        }
        gridEl.appendChild(footer());
        return;
      }
      if (state.phase === 'reward') {
        if (PAIR_GAMES.includes(state.id)) gridEl.appendChild(element('div', 'ps-success-banner', '✓  모든 짝을 찾았어요!'));
        gridEl.appendChild(element('h2', 'ps-question', state.id === 'drive' ? '자동차가 지나가요' : '찾았어요!'));
        gridEl.appendChild(road(true, state.id === 'parking' ? state.target : CARS[state.round % CARS.length]));
        const actions = element('div', 'ps-reward-actions');
        actions.appendChild(button('자동차 한 번 더', () => {
          const old = gridEl.querySelector('.ps-road');
          old.replaceWith(road(true, CARS[state.round % CARS.length]));
          say('자동차 출발');
        }));
        actions.appendChild(button(state.round + 1 === settings.rounds ? '다 했어요' : '다음', next, 'ps-primary'));
        gridEl.appendChild(actions);
        gridEl.appendChild(footer());
        return;
      }
      if (PAIR_GAMES.includes(state.id)) { renderPairs(); return; }
      const question = prompt();
      gridEl.appendChild(element('h2', 'ps-question', question));
      if (state.id === 'drive') {
        gridEl.appendChild(road(false, CARS[state.round % CARS.length]));
        gridEl.appendChild(button('출발', () => answer('go'), 'ps-primary ps-go'));
      } else {
        const stage = element('div', 'ps-target');
        if (!['name', 'parking'].includes(state.id)) {
          stage.classList.add('ps-drop-target');
          stage.setAttribute('aria-label', '조각 놓는 곳');
        }
        if (state.id === 'name') stage.appendChild(renderName());
        else if (state.id === 'match' || (['listen', 'family'].includes(state.id) && (state.hint || !settings.sound))) stage.appendChild(photo(state.target));
        else if (['listen', 'family'].includes(state.id)) {
          const replay = button('다시 듣기', () => say(question), 'ps-listen');
          replay.prepend(element('span', '', '♪'));
          stage.appendChild(replay);
        } else if (state.id === 'parking') {
          const car = button('', () => say(state.target.label), 'ps-park-car');
          car.setAttribute('aria-label', state.target.label + ' 자동차');
          car.appendChild(photo(state.target));
          drag(car, (x, y) => {
            const bay = dropTarget([...gridEl.querySelectorAll('.ps-choice')], x, y);
            if (bay) answer(bay.dataset.choice);
          });
          stage.appendChild(car);
        } else if (state.id === 'delivery') {
          stage.classList.add('ps-delivery-zone');
          stage.appendChild(photo(CARS[0], 'ps-delivery-car'));
          const request = element('div', 'ps-request');
          request.appendChild(photo(state.target));
          request.appendChild(element('span', '', state.target.label + ' 주세요'));
          stage.appendChild(request);
        } else if (state.id === 'count') {
          stage.classList.add('ps-count-road');
          for (let i = 0; i < Number(state.target.id); i++) stage.appendChild(photo(CARS[i % CARS.length]));
          stage.setAttribute('aria-label', '자동차 ' + state.target.id + '대');
        }
        gridEl.appendChild(stage);
        const options = element('div', 'ps-choices');
        options.style.setProperty('--choice-count', state.options.length);
        state.options.forEach(item => options.appendChild(choice(item)));
        gridEl.appendChild(options);
        gridEl.appendChild(element('p', 'ps-drag-instruction', state.id === 'parking' ? '자동차를 끌어서 같은 색 주차장에 놓아요' : '아래 조각을 끌어서 위의 칸에 놓아요'));
        const assist = element('div', 'ps-assist');
        assist.appendChild(button('다시 듣기', () => say(question)));
        assist.appendChild(button('도와주세요', hint));
        if (state.hint) assist.appendChild(element('span', 'ps-hint-copy', '테두리가 있는 그림을 눌러요'));
        gridEl.appendChild(assist);
      }
      gridEl.appendChild(footer());
      if (!state.prompted) {
        state.prompted = true;
        tasks.setTimeout(() => { if (state && !state.paused && state.phase === 'question') say(question); }, 200);
      }
    }
    function renderFeature(screen) {
      dragCleanup?.();
      pairLineObserver?.disconnect();
      pairLineObserver = null;
      appMainEl.classList.remove('app--spotlight');
      spotlightViewEl.style.display = 'none';
      spotlightBtnEl.onclick = null;
      heroEl.style.display = 'none';
      helperEl.style.display = 'none';
      gridEl.style.display = '';
      gridEl.className = 'play-school';
      gridEl.innerHTML = '';
      const game = GAMES.find(item => item.id === screen.game);
      if (game) renderGame(game);
      else renderMenu();
    }
    return { render: renderFeature, clear };
  };
})();
