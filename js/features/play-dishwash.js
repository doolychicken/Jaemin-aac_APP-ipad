(function () {
  'use strict';

  const steps = [
    { id: 'soap', prompt: '수세미에 주방세제를 묻혀요', tool: 'dish-soap', target: 'sponge' },
    { id: 'lather', prompt: '수세미를 비벼서 거품을 내요', rub: '눌러서 거품 내기' },
    { id: 'tap', prompt: '수도꼭지를 눌러 물을 틀어요', target: 'faucet' },
    { id: 'scrub', prompt: '접시에 거품을 묻혀 슥슥 닦아요', rub: '눌러서 닦기' },
    { id: 'soak', prompt: '거품 묻은 접시를 물에 담가요', tool: 'plate', target: 'basin' },
    { id: 'rinse', prompt: '접시를 흐르는 물로 헹궈요', tool: 'plate', target: 'rinse' },
    { id: 'dry', prompt: '깨끗한 접시를 건조대에 놓아요', tool: 'plate', target: 'rack' }
  ];
  const pictures = {
    'dish-soap': { book: 'kitchen', piece: 'dish-soap', name: '주방세제' },
    sponge: { book: 'kitchen', piece: 'sponge', name: '수세미' },
    plate: { book: 'kitchen', piece: 'plate', name: '접시' }
  };
  const targetNames = { sponge: '수세미', faucet: '수도꼭지', basin: '싱크대 안 대야', rinse: '흐르는 물', rack: '건조대' };
  const captions = [
    '재민이 앞에 주방세제와 수세미가 있고, 양념이 묻은 접시가 싱크대 안 대야에 있어요.',
    '재민이가 세제 통을 기울여 수세미 위에 세제를 짜요.',
    '재민이가 손으로 수세미를 비벼 하얀 거품을 내요.',
    '재민이가 수도꼭지를 틀자 물이 싱크대 안 대야로 흘러요.',
    '재민이가 거품 묻은 수세미로 접시를 닦아요.',
    '재민이가 거품 묻은 접시를 싱크대 안 물 담긴 대야에 담가요.',
    '재민이가 수도꼭지의 흐르는 물에 접시를 헹궈요.',
    '재민이가 깨끗한 접시를 건조대에 올려요.'
  ];
  const spots = {
    sponge: [48, 85], faucet: [83, 54], basin: [69, 81], rinse: [68, 56], rack: [87, 56],
    lather: [44, 73], scrub: [54, 66]
  };
  const finish = '설거지를 마쳤어요';
  const water = './audio/watersound.mp3';
  const sheet = './images/play_dishwash/jaemin-dishwashing-storyboard.png';

  function putAt(node, [x, y]) {
    node.style.setProperty('--dw-x', x + '%');
    node.style.setProperty('--dw-y', y + '%');
  }

  function enableRub(ctx, area, progress, label, active, next) {
    const { element, button } = ctx;
    const controls = element('div', 'dw-actions');
    const meter = element('progress', 'dw-meter');
    meter.max = 2;
    meter.value = progress.rubs;
    meter.setAttribute('aria-label', label);
    const rub = button(label, pass, 'ps-control');
    rub.dataset.dishScrub = '';
    controls.append(meter, rub);

    function pass() {
      if (!active()) return;
      meter.value = ++progress.rubs;
      if (progress.rubs >= meter.max) next();
    }
    let pointer;
    area.addEventListener('pointerdown', event => {
      if (!active() || event.button !== 0 || !event.isPrimary || pointer) return;
      pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
      area.setPointerCapture(event.pointerId);
    });
    area.addEventListener('pointermove', event => {
      if (pointer?.id !== event.pointerId) return;
      if (Math.hypot(pointer.x - event.clientX, pointer.y - event.clientY) >= 20) pointer.moved = true;
    });
    area.addEventListener('pointerup', event => {
      if (pointer?.id !== event.pointerId) return;
      const { moved } = pointer;
      pointer = undefined;
      if (moved) pass();
    });
    const cancel = event => {
      if (pointer?.id === event.pointerId) pointer = undefined;
    };
    area.addEventListener('pointercancel', cancel);
    area.addEventListener('lostpointercapture', cancel);
    return controls;
  }

  window.renderPlayDishwash = function (ctx) {
    const { board, state, element, button, photo, draw } = ctx;
    const index = state.step;
    const stage = steps[index];
    const finished = state.phase === 'reward';
    const progress = state.dishes ??= { rubs: 0, selected: false };
    const frame = finished ? steps.length : index + Number(!!progress.showWater || stage.id === 'scrub');
    const active = () => board.isConnected && state.phase === 'question' && !state.paused && state.step === index;
    const prompt = finished ? finish : stage.prompt;
    board.classList.add('dw-board');
    board.dataset.dishStage = finished ? 'done' : stage.id;

    const heading = element('div', 'dw-heading');
    const title = element('h2', 'ps-question', prompt);
    title.setAttribute('role', 'status');
    heading.append(title, element('span', 'dw-step', (finished ? steps.length : index + 1) + ' / ' + steps.length));
    const scene = element('div', 'dw-scene');
    const picture = element('div', 'dw-frame');
    picture.dataset.frame = frame;
    picture.style.backgroundImage = 'url("' + sheet + '")';
    picture.style.backgroundPosition = (frame % 2 * 100) + '% ' + (Math.floor(frame / 2) * 100 / 3) + '%';
    picture.setAttribute('role', 'img');
    picture.setAttribute('aria-label', captions[frame]);
    scene.appendChild(picture);
    if (!ctx.still && frame >= 3 && frame <= 6) {
      const movingWater = element('div', 'dw-frame dw-water-motion');
      movingWater.dataset.waterFrame = frame;
      movingWater.style.backgroundImage = picture.style.backgroundImage;
      movingWater.style.backgroundPosition = picture.style.backgroundPosition;
      movingWater.setAttribute('aria-hidden', 'true');
      scene.appendChild(movingWater);
    }
    board.append(heading, scene);
    if (finished) return;

    let actions = element('div', 'dw-actions');
    if (stage.rub) {
      const area = element('div', 'dw-rub-area');
      putAt(area, spots[stage.id]);
      area.setAttribute('aria-hidden', 'true');
      scene.appendChild(area);
      actions = enableRub(ctx, area, progress, stage.rub, active, next);
    } else if (stage.tool) {
      const item = pictures[stage.tool];
      const tool = button('', () => {
        progress.selected = !progress.selected;
        updateSelection();
        if (progress.selected) ctx.say(targetNames[stage.target]);
      }, 'dw-tool');
      tool.dataset.dishTool = stage.tool;
      const name = stage.id === 'dry' ? '깨끗한 접시' : item.name;
      tool.append(photo(item, 'dw-tool-photo'), element('strong', '', name));
      actions.appendChild(tool);

      const target = button(targetNames[stage.target], () => {
        if (progress.selected) next();
        else ctx.say(prompt);
      }, 'dw-hotspot ps-drop-target');
      target.dataset.dishTarget = stage.target;
      putAt(target, spots[stage.target]);
      scene.appendChild(target);
      ctx.bindDrag(tool, target, next);
      updateSelection();

      function updateSelection() {
        tool.setAttribute('aria-pressed', String(progress.selected));
        target.classList.toggle('dw-selected', progress.selected);
      }
    } else if (progress.showWater) {
      ctx.after(950, next);
    } else {
      const faucet = button('물 틀기', () => {
        if (!active()) return;
        progress.showWater = true;
        ctx.playEffect(water, .36);
        draw();
      }, 'dw-hotspot');
      faucet.dataset.dishFaucet = '';
      putAt(faucet, spots.faucet);
      scene.appendChild(faucet);
    }
    const replay = button('다시 듣기', () => ctx.say(prompt), 'ps-control');
    replay.disabled = !!progress.showWater;
    actions.appendChild(replay);
    board.appendChild(actions);
    if (!progress.showWater) ctx.promptOnce(prompt);

    function next() {
      if (!active()) return;
      progress.rubs = 0;
      progress.selected = false;
      progress.showWater = false;
      if (stage.id === 'rinse') ctx.playEffect(water, .36);
      if (index === steps.length - 1) {
        ctx.stopEffect();
        ctx.win(finish);
      } else {
        state.step++;
        draw();
      }
    }
  };
})();
