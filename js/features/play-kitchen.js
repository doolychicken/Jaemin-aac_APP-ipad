(function () {
  const kitchen = (piece, label) => ({ id: piece, book: 'kitchen', piece, label });
  const ingredientSheet = './images/play_household/frying-ingredients.png';
  const ingredient = (id, label, crop) => ({ id, label, image: ingredientSheet, sheet: [1254, 1254], crop });
  const oil = ingredient('oil', '식용유', [164, 99, 319, 1059]);
  const uncappedOil = { ...oil, crop: [164, 207, 319, 951] };
  const egg = ingredient('egg', '달걀', [735, 421, 384, 508]);
  const pan = kitchen('pan', '프라이팬');
  const stove = kitchen('hob', '가스레인지');
  const turner = kitchen('turner', '뒤집개');
  const friedEgg = kitchen('fried-egg', '계란프라이');
  const plate = kitchen('plate', '접시');
  const utensils = { spoon: kitchen('spoon', '숟가락'), fork: kitchen('fork', '포크') };
  const drinks = './images/sticker_food/drinks.png';
  const drinkCrop = crop => ({ image: drinks, sheet: [1086, 1448], crop });
  const blenderLid = drinkCrop([146, 1060, 142, 58]);
  const blenderJar = drinkCrop([146, 1118, 142, 169]);
  const blenderBase = drinkCrop([146, 1287, 142, 152]);
  const milk = { id: 'milk', label: '우유', ...drinkCrop([422, 737, 246, 316]) };
  const cup = { image: './images/home_books/kitchen-tools-v2.png', sheet: [1536, 1024], crop: [131, 77, 241, 394] };
  const waiting = { image: './images/play_household/receive-water.png' };
  const readyForBite = { image: './images/play_household/eat-egg-ready.webp' };
  const peelingBanana = { image: './images/photo_aac/actions_16.jpg' };
  const fruits = {
    banana: {
      id: 'banana', label: '바나나', image: './images/mart_items/banana.png',
      prepared: { id: 'banana', label: '껍질 벗긴 바나나', image: './images/play_household/peeled-banana.webp' },
      drink: './images/play_household/drink-banana.png', color: '#ffe39b', light: '#fff3c4'
    },
    strawberry: {
      id: 'strawberry', label: '딸기', image: './images/mart_items/strawberry.png',
      drink: './images/play_household/drink-strawberry.png', color: '#f197ad', light: '#ffd3da'
    }
  };

  const fryStep = { plate: 6, scoop: 7, feed: 8, done: 9 };
  const fryPrompts = [
    '프라이팬을 가스레인지에 올려요', '손잡이를 돌려 불을 켜요', '팬에 식용유를 둘러요',
    '팬 위에서 달걀을 깨요', '뒤집개로 달걀을 뒤집어요', '손잡이를 돌려 불을 꺼요',
    '계란프라이를 접시에 담아요',
    '숟가락으로 뜨거나 포크로 찍어요', '프라이 한입을 아이에게 먹여요',
    '계란프라이를 한입 먹었어요!'
  ];
  const blendStep = { choose: 0, peel: 1, fruit: 2, milk: 3, lid: 4, blend: 5, pour: 6, serve: 7, done: 8 };
  const blendPrompts = [
    '바나나나 딸기를 골라요', '바나나 껍질을 벗겨요', '과일을 믹서기에 넣어요',
    '믹서기에 우유를 부어요', '뚜껑을 닫아요',
    '믹서기 버튼을 눌러요', '갈린 주스를 컵에 따라요', '주스 컵을 아이에게 주세요', '주스를 마셨어요!'
  ];
  const wateringCan = { id: 'watering-can', label: '물뿌리개', book: 'living', piece: 'watering-can' };
  const floweringPot = { book: 'living', piece: 'flowering-pot' };
  const wateringPrompts = [
    '물뿌리개를 싱크대에 놓아요', '수도꼭지를 눌러 물을 받아요',
    '물이 든 물뿌리개를 화분으로 옮겨요', '화분에 물을 줬어요!'
  ];
  const ricePhoto = name => ({ image: './images/play_rice/' + name + '.webp' });
  const riceCooker = kitchen('cooker', '밥솥');
  const ricePaddle = kitchen('paddle', '밥주걱');
  const filledRiceBowl = kitchen('bowl', '밥이 든 그릇');
  const emptyRiceBowl = { id: 'empty-bowl', label: '빈 밥그릇', ...ricePhoto('empty-bowl') };
  const riceBite = ricePhoto('rice-bite');
  const riceSetting = [
    [filledRiceBowl, '밥그릇을 식탁 위에 놓아요'],
    [kitchen('soup', '국'), '밥 옆에 국을 놓아요'],
    [kitchen('side-dishes', '반찬'), '밥과 같이 먹을 반찬을 놓아요'],
    [kitchen('glass', '물컵'), '식탁에 물컵을 놓아요'],
    [utensils.spoon, '식탁에 숟가락을 놓아요'],
    [kitchen('chopsticks', '젓가락'), '숟가락 옆에 젓가락을 놓아요']
  ];
  const riceStage = { open: 0, bowl: 1, paddle: 2, scoop: 3, fill: 4, close: 5, table: 6,
    spoon: 6 + riceSetting.length, bite: 7 + riceSetting.length, done: 8 + riceSetting.length };
  const ricePrompts = [
    '밥솥 뚜껑을 열어요', '조리대에 있는 밥그릇을 왼손에 들어요', '조리대에 있는 주걱을 오른손에 들어요',
    '손에 든 주걱으로 밥을 퍼요', '주걱에 푼 밥을 그릇에 담아요', '밥솥 뚜껑을 닫아요',
    ...riceSetting.map(([, prompt]) => prompt),
    '숟가락으로 밥을 한입 떠요', '숟가락을 입으로 가져가요', '밥을 맛있게 한입 먹었어요!'
  ];

  function activity(ctx, kind, prompts) {
    const { board, state, element } = ctx;
    const final = prompts.length - 1;
    const motion = state.kitchenMotion;
    board.classList.add('kc-board', 'kc-' + kind);
    board.classList.toggle('kc-still', ctx.settings.motion === 'still');
    board.dataset.kitchenStage = String(state.step);
    const instruction = element('h2', 'kc-heading', prompts[state.step]);
    instruction.setAttribute('role', 'status');
    board.append(instruction);
    const layout = element('div', 'kc-layout');
    const tray = element('div', 'kc-tools');
    const scene = element('div', 'kc-scene');
    layout.append(tray, scene);
    board.append(layout);

    function advance(step) {
      if (!board.isConnected) return;
      state.kitchenPicked = null;
      state.step = step;
      if (step === final) ctx.win(prompts[final]);
      else ctx.draw();
    }

    function animate(name, next, duration, sound) {
      if (!board.isConnected || state.kitchenMotion) return;
      state.kitchenPicked = null;
      state.kitchenMotion = { name, next, duration, started: performance.now() };
      if (sound) ctx.playEffect(sound, 0.6);
      ctx.draw();
    }

    if (motion) {
      const elapsed = Math.min(motion.duration, performance.now() - motion.started);
      board.dataset.kitchenMotion = motion.name;
      board.style.setProperty('--kc-time', motion.duration + 'ms');
      board.style.setProperty('--kc-delay', -elapsed + 'ms');
      ctx.after(motion.duration - elapsed, () => {
        ctx.stopEffect();
        state.kitchenMotion = null;
        advance(motion.next);
      });
    } else if (state.step !== final) {
      ctx.promptOnce(prompts[state.step]);
    }
    return { tray, scene, advance, animate, motion: motion?.name };
  }

  function dropZone(ctx, label, apply, className) {
    const sources = new Map();
    const { state, board, button } = ctx;
    const target = button('', () => {
      if (sources.has(state.kitchenPicked)) accept(state.kitchenPicked);
    }, 'kc-target ' + className);
    target.setAttribute('aria-label', label);
    function update() {
      target.classList.toggle('kc-selected', sources.has(state.kitchenPicked));
      for (const [id, source] of sources) source.setAttribute('aria-pressed', String(id === state.kitchenPicked));
    }
    function accept(id) {
      if (board.isConnected && !state.kitchenMotion) apply(id);
    }
    return {
      target,
      source(id, name, style = 'kc-tool') {
        const control = button('', () => {
          state.kitchenPicked = state.kitchenPicked === id ? null : id;
          update();
          if (state.kitchenPicked && control.matches(':focus-visible')) target.focus({ preventScroll: true });
        }, style);
        control.dataset.kitchenTool = id;
        control.setAttribute('aria-label', name);
        sources.set(id, control);
        ctx.bindDrag(control, target, () => accept(id));
        update();
        return control;
      }
    };
  }

  function supply(ctx, tray, zone, item) {
    const control = zone.source(item.id, item.label);
    control.append(ctx.photo(item, 'kc-tool-photo'), ctx.element('strong', '', item.label));
    tray.append(control);
  }

  window.renderPlayRiceServing = function (ctx) {
    const { state, photo, element, button } = ctx;
    const { scene, advance, animate, motion } = activity(ctx, 'rice', ricePrompts);
    const s = riceStage;
    const step = state.step;
    ctx.board.classList.toggle('kc-rice-complete', step === s.done);
    const dining = step >= s.table;
    const opening = motion === 'rice-open';
    const closing = motion === 'rice-close';
    const picturedCooker = step === s.fill || motion === 'rice-scoop' || motion === 'rice-fill' || step === s.close;
    const cookerArt = open => photo(open ? ricePhoto('open-cooker') : riceCooker,
      'kc-rice-prop ' + (open ? 'kc-rice-cooker-open' : 'kc-rice-cooker'));
    let frame = 'counter';
    if (dining) frame = step === s.done ? 'finished-bite' : 'dining';
    else if (motion === 'rice-fill' || step === s.close) frame = 'serving-bowl';
    else if (step === s.fill || motion === 'rice-scoop') frame = 'scooping';
    else if (step === s.scoop) frame = 'holding-both';
    else if (step === s.paddle) frame = 'holding-bowl';
    const base = photo(ricePhoto(frame), 'kc-rice-background');
    base.dataset.riceFrame = frame;
    scene.append(base);
    if (closing) {
      base.classList.add('kc-rice-background-closing');
      scene.prepend(photo(ricePhoto('counter'), 'kc-rice-background'));
      const cooker = cookerArt(false);
      cooker.classList.add('kc-rice-appearing');
      scene.append(cooker, prop(filledRiceBowl, 'kc-rice-hand-bowl', 'kc-rice-appearing'));
    }
    if (!motion && step < s.done) {
      const actions = element('div', 'kc-rice-actions');
      actions.append(button('다시 듣기', () => ctx.say(ricePrompts[step])));
      ctx.board.append(actions);
    }
    if (opening) {
      const fading = cookerArt(false);
      fading.classList.add('kc-rice-fading');
      scene.append(fading);
    }
    if (!dining && !picturedCooker) {
      const cooker = cookerArt(step > s.open || opening);
      if (opening) cooker.classList.add('kc-rice-appearing');
      scene.append(cooker);
    }

    function utensilArt(utensil, loaded) {
      const art = element('span', 'kc-rice-utensil');
      art.append(photo(utensil, 'kc-rice-utensil-photo'));
      if (loaded) art.append(photo(riceBite, 'kc-rice-grains'));
      return art;
    }

    function prop(item, spot, extra = '') {
      return photo(item, 'kc-rice-prop ' + spot + ' ' + extra);
    }

    function movingTool(zone, item, spot, loaded = false, label = item.label, pictured = false) {
      const source = zone.source(item.id, label, 'kc-rice-source ' + spot + (pictured ? ' kc-rice-picture-tool' : ''));
      source.append(item === ricePaddle || item === utensils.spoon
        ? utensilArt(item, loaded) : photo(item, 'kc-rice-utensil-photo'));
      scene.append(source, zone.target);
      return source;
    }

    function animatedUtensil(utensil, className) {
      const wrapper = element('span', className);
      wrapper.append(utensilArt(utensil, true));
      scene.append(wrapper);
    }

    if (dining) {
      const count = Math.min(step - s.table, riceSetting.length);
      for (const [item] of riceSetting.slice(0, count)) {
        if (item === utensils.spoon && step >= s.spoon && step < s.done) continue;
        const placed = prop(item, 'kc-rice-place-' + item.id);
        placed.dataset.riceSetting = item.id;
        scene.append(placed);
      }
      if (motion === 'rice-eat') animatedUtensil(utensils.spoon, 'kc-rice-to-mouth');
      else if (step === s.spoon) {
        const zone = dropZone(ctx, '밥그릇에서 밥 뜨기', () => advance(s.bite), 'kc-rice-table-target');
        movingTool(zone, utensils.spoon, 'kc-rice-place-spoon');
      } else if (step === s.bite) {
        const zone = dropZone(ctx, '입으로 밥 먹기', () => animate('rice-eat', s.done, 1200), 'kc-rice-mouth');
        movingTool(zone, utensils.spoon, 'kc-rice-loaded-spoon', true, '밥을 뜬 숟가락');
      } else if (count < riceSetting.length) {
        const [item] = riceSetting[count];
        const zone = dropZone(ctx, item.label + ' 놓을 자리', () => advance(step + 1), 'kc-rice-place-' + item.id);
        zone.target.append(element('span', 'kc-rice-place-label', item.label));
        movingTool(zone, item, 'kc-rice-table-supply');
      }
      return;
    }

    if (step <= s.bowl || opening) scene.append(prop(ricePaddle, 'kc-rice-counter-paddle'));
    if (step === s.open) scene.append(prop(emptyRiceBowl, 'kc-rice-counter-bowl'));
    if (motion) return;

    switch (step) {
      case s.open:
      case s.close: {
        const opens = step === s.open;
        const moveLid = () => animate(opens ? 'rice-open' : 'rice-close', opens ? s.bowl : s.table, 550);
        const lid = button(opens ? '↑' : '↓', moveLid, 'kc-target kc-rice-lid ' + (opens ? '' : 'kc-rice-lid-up'));
        lid.setAttribute('aria-label', ricePrompts[step]);
        const lift = element('span', 'kc-rice-lid-destination ' + (opens ? '' : 'kc-rice-lid-destination-low'));
        lift.setAttribute('aria-hidden', 'true');
        ctx.bindDrag(lid, lift, moveLid);
        scene.append(lid, lift);
        break;
      }
      case s.bowl:
      case s.paddle: {
        const isBowl = step === s.bowl;
        const tool = isBowl ? emptyRiceBowl : ricePaddle;
        const zone = dropZone(ctx, isBowl ? '왼손에 밥그릇 들기' : '오른손에 밥주걱 들기',
          () => advance(step + 1), isBowl ? 'kc-rice-left-hand' : 'kc-rice-right-hand');
        movingTool(zone, tool, isBowl ? 'kc-rice-counter-bowl' : 'kc-rice-counter-paddle');
        break;
      }
      case s.scoop: {
        const zone = dropZone(ctx, '밥솥에서 밥 푸기', () => animate('rice-scoop', s.fill, 690), 'kc-rice-pot');
        movingTool(zone, ricePaddle, 'kc-rice-hand-paddle', false, ricePaddle.label, true);
        break;
      }
      case s.fill: {
        const zone = dropZone(ctx, '밥그릇에 밥 담기', () => animate('rice-fill', s.close, 900), 'kc-rice-bowl-target');
        movingTool(zone, ricePaddle, 'kc-rice-loaded-paddle', true, '밥을 푼 주걱', true);
        break;
      }
    }
  };

  function wateringCanArt(ctx, filled) {
    const art = ctx.element('span', 'kc-watering-can-art');
    art.append(ctx.photo(wateringCan, 'kc-water-photo'));
    if (filled) art.append(ctx.element('span', 'kc-can-water'));
    return art;
  }

  function wateringStream(paths, kind) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 320 360');
    svg.setAttribute('class', 'kc-watering-stream kc-watering-stream--' + kind);
    svg.setAttribute('aria-hidden', 'true');
    for (const curve of paths) {
      const path = document.createElementNS(ns, 'path');
      path.setAttribute('d', curve);
      svg.append(path);
    }
    return svg;
  }

  window.renderPlayWaterPlant = function (ctx) {
    const { state, element, button, photo } = ctx;
    const { tray, scene, advance, animate, motion } = activity(ctx, 'water-plant', wateringPrompts);
    const step = state.step;
    const filling = motion === 'fill-can';
    const pouring = motion === 'water-pot';
    const done = step === 3;
    const sinkSide = element('div', 'kc-watering-station kc-watering-sink');
    const potSide = element('div', 'kc-watering-station kc-watering-pot');
    sinkSide.append(element('span', 'kc-station-label', '싱크대'), photo(kitchen('sink', '싱크대'), 'kc-watering-sink-photo'));
    potSide.append(element('span', 'kc-station-label', '화분'), photo(floweringPot, 'kc-flowering-pot'));
    scene.append(sinkSide, potSide);

    if (step === 0) {
      const place = dropZone(ctx, '싱크대에 물뿌리개 놓기', () => advance(1), 'kc-watering-sink-target');
      sinkSide.append(place.target);
      supply(ctx, tray, place, wateringCan);
      return;
    }

    const waterSound = './audio/watersound.mp3';
    if (step === 1 && !filling) {
      const faucet = button('💧', () => animate('fill-can', 2, 1600, waterSound), 'kc-watering-faucet');
      faucet.setAttribute('aria-label', '수도꼭지 눌러 물 받기');
      sinkSide.append(faucet);
    }
    if (step === 2 && !pouring) {
      const water = dropZone(ctx, '화분에 물 주기', () => animate('water-pot', 3, 2100, waterSound), 'kc-watering-pot-target');
      const can = water.source(wateringCan.id, '물이 든 물뿌리개', 'kc-watering-can kc-watering-tool');
      can.append(wateringCanArt(ctx, true));
      sinkSide.append(can);
      potSide.append(water.target);
    } else {
      const can = element('span', 'kc-watering-can');
      can.append(wateringCanArt(ctx, filling));
      if (pouring || done) potSide.append(can);
      else sinkSide.append(can);
    }
    if (filling) sinkSide.append(wateringStream(['M144 111 Q144 143 149 177', 'M146 112 Q146 150 151 174'], 'fill'));
    if (pouring) potSide.append(wateringStream([
      'M158 151 Q158 192 113 263', 'M158 151 Q163 194 121 264', 'M158 151 Q166 196 129 265'
    ], 'pour'));
  };

  function cupArt(ctx, fill) {
    const art = ctx.element('span', 'kc-cup-art');
    art.setAttribute('aria-hidden', 'true');
    art.append(ctx.photo(cup, 'kc-cup-photo'));
    if (fill) art.append(ctx.element('span', 'kc-cup-juice' + (fill === 'pour' ? ' kc-juice-rising' : '')));
    return art;
  }

  function utensilWithBite(ctx, utensil) {
    const art = ctx.element('span', 'kc-bite-art');
    art.append(ctx.photo(utensil, 'kc-bite-utensil'), ctx.photo(friedEgg, 'kc-egg-bite'));
    return art;
  }

  function serveFriedEgg(ctx, tray, scene, advance, animate, motion) {
    const { state, element, photo } = ctx;
    const step = state.step;
    const plateSide = element('div', 'kc-eating-panel kc-eating-plate');
    const portrait = element('div', 'kc-eating-panel kc-eating-child');
    plateSide.append(photo(plate, 'kc-meal-plate'), photo(friedEgg,
      step === fryStep.scoop ? 'kc-meal-egg' : 'kc-meal-egg kc-meal-egg--tasted'));
    portrait.append(photo(step === fryStep.feed ? readyForBite : waiting, 'kc-eating-portrait'));
    scene.classList.add('kc-eating-scene');
    scene.append(plateSide, portrait);

    if (step === fryStep.scoop) {
      const scoop = dropZone(ctx, '접시에서 계란프라이 뜨기', id => {
        state.kitchenUtensil = id;
        advance(fryStep.feed);
      }, 'kc-scoop-target');
      plateSide.append(scoop.target);
      Object.values(utensils).forEach(utensil => supply(ctx, tray, scoop, utensil));
      return;
    }

    const utensil = utensils[state.kitchenUtensil] || utensils.spoon;
    if (motion === 'eat-bite') {
      const bite = element('span', 'kc-feeding-path');
      bite.append(utensilWithBite(ctx, utensil));
      portrait.append(bite);
    } else if (step === fryStep.feed) {
      const feed = dropZone(ctx, '아이에게 한입 먹이기', () => animate('eat-bite', fryStep.done, 1350), 'kc-mouth-target');
      const name = utensil.id === 'fork' ? '포크에 찍은 프라이' : '숟가락에 담긴 프라이';
      const control = feed.source(utensil.id, name, 'kc-tool kc-fed-tool');
      control.append(utensilWithBite(ctx, utensil), element('strong', '', utensil.label));
      portrait.append(feed.target);
      tray.append(control);
    }
  }

  window.renderPlayFriedEgg = function (ctx) {
    const { state, element, button, photo } = ctx;
    const { tray, scene, advance, animate, motion } = activity(ctx, 'fry', fryPrompts);
    const step = state.step;
    if (step >= fryStep.scoop) {
      serveFriedEgg(ctx, tray, scene, advance, animate, motion);
      return;
    }
    const plating = step === fryStep.plate && !motion;
    const burning = step >= 2 && step < fryStep.plate;
    scene.classList.toggle('kc-serving-scene', step === fryStep.plate);
    scene.append(photo(stove, 'kc-stove'));
    if (burning) scene.append(element('span', 'kc-flame'));
    if (step > 0) scene.append(photo(pan, 'kc-pan'));
    if (step >= 3 || motion === 'oil') scene.append(element('span', 'kc-oil-pool'));
    if (step >= 4 && step < fryStep.plate) scene.append(photo(friedEgg, 'kc-cooked-egg'));
    if (step === fryStep.plate) scene.append(photo(plate, 'kc-serving-plate'));
    if (motion === 'plate') scene.append(photo(friedEgg, 'kc-plated-egg'));

    const knob = button('', () => {
      if (step === 1) advance(2);
      if (step === 5) advance(fryStep.plate);
    }, 'kc-knob' + (burning ? ' kc-knob-on' : ''));
    knob.setAttribute('aria-label', step >= 2 ? '가스레인지 불 끄기' : '가스레인지 불 켜기');
    knob.disabled = step !== 1 && step !== 5;
    knob.append(element('span', 'kc-knob-mark'));
    scene.append(knob);

    if (plating) {
      const zone = dropZone(ctx, '접시에 계란프라이 담기', () => animate('plate', fryStep.scoop, 620), 'kc-plate-target');
      const cooked = zone.source(friedEgg.id, friedEgg.label, 'kc-cooked-egg kc-egg-tool');
      cooked.append(photo(friedEgg, 'kc-egg-photo'));
      scene.append(cooked, zone.target);
    } else if (motion === 'oil') {
      scene.append(photo(uncappedOil, 'kc-oil-tilt'), element('span', 'kc-oil-stream'));
    } else if (motion === 'crack') {
      const shells = element('div', 'kc-shells');
      shells.append(photo(egg, 'kc-shell-left'), photo(egg, 'kc-shell-right'));
      const raw = element('span', 'kc-raw-egg');
      raw.append(element('span', 'kc-yolk'));
      scene.append(shells, raw);
    } else if (motion === 'flip') {
      scene.append(photo(turner, 'kc-turner-flip'));
    } else {
      const tool = { 0: pan, 2: oil, 3: egg, 4: turner }[step];
      if (!tool) return;
      const zone = dropZone(ctx, step === 0 ? '가스레인지 위 프라이팬 자리' : '프라이팬 안', () => {
        if (step === 0) advance(1);
        if (step === 2) animate('oil', 3, 950);
        if (step === 3) animate('crack', 4, 1250, './audio/effects/egg-sizzle.wav');
        if (step === 4) animate('flip', 5, 1150);
      }, step === 0 ? 'kc-burner-target' : 'kc-pan-target');
      if (step === 0) zone.target.append(photo(pan, 'kc-pan-guide'));
      scene.append(zone.target);
      supply(ctx, tray, zone, tool);
    }
  };

  function jarArt(ctx, fruit, stage, motion) {
    const { element, photo } = ctx;
    const frame = element('span', 'kc-jar-art');
    frame.append(photo(blenderJar, 'kc-part-photo'));
    if (stage > blendStep.fruit || motion === 'fruit') {
      const contents = element('span', 'kc-jar-contents');
      if (stage >= blendStep.pour || motion === 'blend') contents.append(element('span', 'kc-jar-juice'));
      if (stage < blendStep.pour) {
        if (stage > blendStep.milk || motion === 'milk') contents.append(element('span', 'kc-jar-milk'));
        if (fruit.id === 'banana') contents.append(photo(fruit, 'kc-fruit-piece kc-fruit-cluster'));
        else for (let i = 0; i < 3; i++) contents.append(photo(fruit, 'kc-fruit-piece'));
      }
      frame.append(contents);
    }
    return frame;
  }

  window.renderPlayFruitBlend = function (ctx) {
    const { state, element, button, photo, board } = ctx;
    const { tray, scene, advance, animate, motion } = activity(ctx, 'blend', blendPrompts);
    const step = state.step;
    const fruit = fruits[state.kitchenFruit] || fruits.banana;
    const ingredient = fruit.prepared || fruit;
    if (step === blendStep.choose || step === blendStep.peel) {
      scene.classList.add('kc-prep-scene');
      tray.hidden = true;
      if (step === blendStep.choose) {
        for (const item of Object.values(fruits)) {
          const choice = button('', () => {
            state.kitchenFruit = item.id;
            advance(item.prepared ? blendStep.peel : blendStep.fruit);
          }, 'kc-prep-card');
          choice.setAttribute('aria-label', item.label);
          choice.append(photo(item, 'kc-prep-photo'), element('strong', '', item.label));
          scene.append(choice);
        }
      } else {
        const peel = button('', () => animate('peel', blendStep.fruit, 950), 'kc-prep-card kc-peel-card');
        peel.setAttribute('aria-label', '바나나 껍질 벗기기');
        peel.disabled = !!motion;
        peel.append(
          photo(motion ? ingredient : peelingBanana, 'kc-prep-photo'),
          element('strong', '', motion ? ingredient.label : '껍질 벗기기')
        );
        scene.append(peel);
      }
      return;
    }

    board.classList.toggle('kc-blend-finished', step === blendStep.done);
    board.style.setProperty('--kc-fruit', fruit.color);
    board.style.setProperty('--kc-fruit-light', fruit.light);
    const counter = element('div', 'kc-mix-counter');
    const device = element('div', 'kc-device');
    const receiver = element('div', 'kc-receiver');
    const portrait = element('div', 'kc-portrait');
    portrait.append(photo(waiting, 'kc-child kc-waiting'), photo({ image: fruit.drink }, 'kc-child kc-sipping'));
    receiver.append(portrait);
    scene.append(counter, receiver);
    counter.append(device);
    device.append(photo(blenderBase, 'kc-motor-base'));

    const lid = button('', () => animate('lid', blendStep.blend, 600), 'kc-lid');
    lid.setAttribute('aria-label', '믹서기 뚜껑 닫기');
    lid.disabled = step !== blendStep.lid || !!motion;
    lid.classList.toggle('kc-lid-open', step !== blendStep.blend);
    lid.append(photo(blenderLid, 'kc-part-photo'));
    device.append(lid);

    const power = button('', () => animate('blend', blendStep.pour, 2100, './audio/effects/blender-motor.wav'), 'kc-power');
    power.setAttribute('aria-label', '믹서기 작동 버튼');
    power.disabled = step !== blendStep.blend || !!motion;
    power.append(element('span', 'kc-power-mark'));
    device.append(power);

    if (step === blendStep.pour && !motion) {
      const pour = dropZone(ctx, '빈 컵에 주스 따르기', () => animate('pour', blendStep.serve, 1450), 'kc-empty-cup-target');
      const jar = pour.source('jug', '주스가 든 믹서기 통', 'kc-jar kc-jar-tool');
      jar.append(jarArt(ctx, ingredient, step, motion));
      device.append(jar);
      pour.target.append(cupArt(ctx, false));
      counter.append(pour.target);
    } else if (motion === 'pour') {
      const tilt = element('span', 'kc-jar-tilt');
      tilt.append(jarArt(ctx, ingredient, step, motion));
      const glass = element('span', 'kc-juice-cup');
      glass.append(cupArt(ctx, 'pour'));
      counter.append(tilt, element('span', 'kc-pour-stream'), glass);
    } else if (step < blendStep.serve) {
      const jar = element('div', 'kc-jar');
      jar.append(jarArt(ctx, ingredient, step, motion));
      device.append(jar);
    } else {
      const jar = element('div', 'kc-jar');
      jar.append(jarArt(ctx, ingredient, blendStep.choose));
      device.append(jar);
      if (step === blendStep.serve && !motion) {
        const give = dropZone(ctx, '아이에게 주스 컵 건네기', () => animate('sip', blendStep.done, 1600), 'kc-hand-target');
        const glass = give.source('juice', '주스가 담긴 컵', 'kc-juice-cup kc-full-cup-tool');
        glass.append(cupArt(ctx, true));
        counter.append(glass);
        receiver.append(give.target);
      } else if (motion === 'sip') {
        const transfer = element('span', 'kc-sip-cup');
        transfer.append(cupArt(ctx, true));
        portrait.append(transfer);
      }
    }

    if (motion === 'fruit') counter.append(photo(ingredient, 'kc-fruit-drop'));
    if (motion === 'milk') counter.append(photo(milk, 'kc-milk-tilt'), element('span', 'kc-milk-stream'));
    if (!motion && (step === blendStep.fruit || step === blendStep.milk)) {
      const addingFruit = step === blendStep.fruit;
      const zone = dropZone(ctx, '믹서기 통에 넣기', () => {
        if (addingFruit) animate('fruit', blendStep.milk, 850);
        else animate('milk', blendStep.lid, 1050);
      }, 'kc-jar-target');
      device.append(zone.target);
      supply(ctx, tray, zone, addingFruit ? ingredient : milk);
    }
  };
})();
