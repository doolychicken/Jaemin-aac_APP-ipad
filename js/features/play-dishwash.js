(function () {
  'use strict';

  const steps = [
    { id: 'soap', prompt: '수세미를 세제 펌프 아래에 놓아요', tool: 'sponge', target: 'dispenser' },
    { id: 'lather', prompt: '수세미를 비벼서 거품을 내요', rub: true, frame: 0 },
    { id: 'tap', prompt: '수도꼭지 손잡이를 위로 올려요' },
    { id: 'scrub', prompt: '접시에 거품을 묻혀 슥슥 닦아요', rub: true, frame: 4 },
    { id: 'soak', prompt: '거품 묻은 접시를 물에 담가요', tool: 'plate', target: 'basin' },
    { id: 'rinse', prompt: '접시를 흐르는 물로 헹궈요', tool: 'plate', target: 'rinse' },
    { id: 'dry', prompt: '깨끗한 접시를 건조대에 놓아요', tool: 'plate', target: 'rack' },
    { id: 'close', prompt: '수도꼭지 손잡이를 아래로 내려요', frame: 7 }
  ];
  const pictures = {
    sponge: { book: 'kitchen', piece: 'sponge', name: '수세미' },
    plate: { book: 'kitchen', piece: 'plate', name: '접시' },
    cleanPlate: { image: './images/play_dishwash/clean-plate.webp' }
  };
  const targetNames = { dispenser: '세제 펌프 아래', basin: '싱크대 안 대야', rinse: '흐르는 물', rack: '건조대' };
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
    dispenser: [47.5, 56], faucet: [82, 54], basin: [69, 85], rinse: [69, 49], rack: [93, 61]
  };
  const sources = {
    soap: [60, 55, 15, 22],
    soak: [53, 65, 25, 46],
    rinse: [66, 84, 27, 29],
    dry: [53, 58, 18, 42]
  };
  const finish = '설거지를 마쳤어요';
  const water = './audio/watersound.mp3';
  const sheet = './images/play_dishwash/jaemin-dishwashing-storyboard.png';
  const gestures = './images/play_dishwash/jaemin-dishwashing-gestures.png';
  const scenePhotos = {
    soap: './images/play_dishwash/soap-pump.webp',
    spongeUnderPump: './images/play_dishwash/soap-sponge-under-pump.webp',
    finish: './images/play_dishwash/dishwashing-counter.webp'
  };
  const pumpPrompt = '세제 펌프를 눌러요';

  function putAt(node, [x, y]) {
    node.style.setProperty('--dw-x', x + '%');
    node.style.setProperty('--dw-y', y + '%');
  }

  function enableFaucetDrag(faucet, direction, action) {
    let start;
    faucet.addEventListener('click', event => {
      if (event.detail === 0) action();
    });
    faucet.addEventListener('pointerdown', event => {
      if (event.button !== 0 || !event.isPrimary) return;
      start = { id: event.pointerId, y: event.clientY };
      faucet.setPointerCapture(event.pointerId);
    });
    faucet.addEventListener('pointermove', event => {
      if (start?.id !== event.pointerId) return;
      const offset = Math.max(-18, Math.min(18, event.clientY - start.y));
      faucet.style.setProperty('--dw-lever-offset', offset + 'px');
    });
    faucet.addEventListener('pointerup', event => {
      if (start?.id !== event.pointerId) return;
      const lift = start.y - event.clientY;
      reset();
      if (Math.abs(lift) < 10 || lift * direction >= 10) action();
    });
    faucet.addEventListener('pointercancel', reset);
    faucet.addEventListener('lostpointercapture', reset);

    function reset() {
      start = undefined;
      faucet.style.removeProperty('--dw-lever-offset');
    }
  }

  function enableRub(ctx, scene, stage, progress, active, next) {
    const lather = stage.id === 'lather';
    const area = ctx.element('div', 'dw-rub-area');
    area.tabIndex = 0;
    area.setAttribute('role', 'group');
    area.setAttribute('aria-label', stage.prompt);
    const sponge = ctx.photo(pictures.sponge, 'dw-moving-sponge');
    const canvas = ctx.element('canvas', 'dw-foam');
    sponge.setAttribute('aria-hidden', 'true');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.width = 800;
    canvas.height = 405;
    const foam = canvas.getContext('2d');
    scene.append(area, sponge, canvas);

    // Keep the brush on the real sponge or inside the plate's rim.
    const center = lather ? [0.467, 0.51] : [0.535, 0.65];
    const radius = lather ? [0.057, 0.069] : [0.113, 0.212];
    const points = progress.foamPoints ??= [];
    points.forEach(paint);
    let pointer, lastPoint;
    let keyPosition = center;
    const limit = lather ? 0.29 : 0.55;

    function onSurface(x, y) {
      const dx = (x - center[0]) / radius[0], dy = (y - center[1]) / radius[1];
      const scale = Math.max(1, Math.hypot(dx, dy));
      return [center[0] + dx * radius[0] / scale, center[1] + dy * radius[1] / scale];
    }

    function paint([x, y], index) {
      const px = x * canvas.width, py = y * canvas.height;
      const reach = lather ? 11 : 31;
      foam.save();
      if (!lather) {
        foam.beginPath();
        foam.ellipse(center[0] * canvas.width, center[1] * canvas.height,
          radius[0] * canvas.width, radius[1] * canvas.height, -0.16, 0, Math.PI * 2);
        foam.clip();
      }
      const suds = foam.createRadialGradient(px, py, 1, px, py, reach);
      suds.addColorStop(0, lather ? '#fffef5be' : '#f1eee5ca');
      suds.addColorStop(0.6, '#fffef599');
      suds.addColorStop(1, '#fffef500');
      foam.fillStyle = suds;
      foam.fillRect(px - reach, py - reach, reach * 2, reach * 2);
      for (let i = 0; i < 9; i++) {
        const angle = i * 2.4 + index * 1.7;
        const distance = reach * (0.28 + (i % 4) * 0.19);
        const bx = px + Math.cos(angle) * distance, by = py + Math.sin(angle) * distance;
        const size = 0.7 + (i % 4) * (lather ? 1 : 1.35);
        const glow = foam.createRadialGradient(bx - size * 0.24, by - size * 0.34, 0, bx, by, size);
        glow.addColorStop(0, '#ffffffee');
        glow.addColorStop(0.55, '#fffefe41');
        glow.addColorStop(0.84, '#f6ffffad');
        glow.addColorStop(1, '#ffffff00');
        foam.fillStyle = glow;
        foam.fillRect(bx - size, by - size, size * 2, size * 2);
      }
      foam.restore();
    }

    function rub(point) {
      if (progress.rubDistance >= limit) return;
      const [x, y] = point;
      putAt(sponge, [x * 100, y * 100]);
      const distance = lastPoint && Math.hypot(x - lastPoint[0], (y - lastPoint[1]) * 0.52);
      if (!lastPoint || distance < 0.008) {
        lastPoint ??= point;
        return;
      }
      const segments = Math.ceil(distance / 0.012);
      for (let i = 1; i <= segments; i++) {
        const mark = lastPoint.map((value, axis) => value + (point[axis] - value) * i / segments);
        paint(mark, points.length);
        points.push(mark);
      }
      lastPoint = point;
      progress.rubDistance += distance;
      area.classList.add('dw-rubbed');
      if (progress.rubDistance >= limit) {
        progress.rubComplete = true;
        area.classList.remove('dw-rubbing');
        ctx.after(620, next);
      }
    }
    area.classList.toggle('dw-rubbed', points.length > 0);

    area.addEventListener('pointerdown', event => {
      if (!active() || event.button !== 0 || !event.isPrimary || pointer !== undefined || progress.rubDistance >= limit) return;
      pointer = event.pointerId;
      area.setPointerCapture(pointer);
      area.classList.add('dw-rubbing');
      move(event);
    });
    area.addEventListener('pointermove', move);
    function move(event) {
      if (!active() || pointer !== event.pointerId) return;
      const bounds = scene.getBoundingClientRect();
      rub(onSurface((event.clientX - bounds.left) / bounds.width, (event.clientY - bounds.top) / bounds.height));
    }
    function release(event) {
      if (pointer !== event.pointerId) return;
      pointer = lastPoint = undefined;
      area.classList.remove('dw-rubbing');
    }
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => area.addEventListener(type, release));
    area.addEventListener('keydown', event => {
      const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      const step = arrows[event.key];
      if (!step || !active()) return;
      event.preventDefault();
      lastPoint ??= keyPosition;
      keyPosition = onSurface(...keyPosition.map((value, axis) => value + step[axis] * .045));
      area.classList.toggle('dw-rubbing', progress.rubDistance < limit);
      rub(keyPosition);
    });
    if (progress.rubDistance >= limit) ctx.after(620, next);
  }

  window.renderPlayDishwash = function (ctx) {
    const { board, state, element, button, photo, draw } = ctx;
    const index = state.step;
    const stage = steps[index];
    const finished = state.phase === 'reward';
    const progress = state.dishes ??= { rubDistance: 0, selected: false };
    const rinsing = stage.id === 'rinse' && progress.rinsing;
    const frame = finished ? 7 : stage.frame ?? index + Number(!!(progress.showWater || rinsing));
    const soap = stage.id === 'soap';
    const beneathPump = soap && progress.beneathPump;
    const tapAtEnd = stage.id === 'close';
    const drying = stage.id === 'dry';
    const rackSettling = drying && progress.rackPlaced;
    const finishing = drying || tapAtEnd;
    const alternate = stage.id === 'lather';
    const scenePhoto = finishing ? scenePhotos.finish : beneathPump ? scenePhotos.spongeUnderPump : scenePhotos[stage.id];
    const active = () => board.isConnected && state.phase === 'question' && !state.paused && state.step === index;
    const prompt = finished ? finish : beneathPump ? pumpPrompt : stage.prompt;
    board.classList.add('dw-board');
    board.dataset.dishStage = finished ? 'done' : stage.id;
    if (rinsing || rackSettling) board.dataset.dishActivity = rinsing ? 'rinsing' : 'rack-placed';

    const heading = element('div', 'dw-heading');
    const title = element('h2', 'ps-question', prompt);
    title.setAttribute('role', 'status');
    heading.append(title, element('span', 'dw-step', (finished ? steps.length : index + 1) + ' / ' + steps.length));
    const scene = element('div', 'dw-scene');
    const picture = element('div', 'dw-frame');
    picture.dataset.frame = frame;
    picture.style.backgroundImage = 'url("' + (scenePhoto || (alternate ? gestures : sheet)) + '")';
    if (alternate) picture.classList.add('dw-alternate-frame');
    if (scenePhoto) picture.classList.add('dw-single-frame');
    else picture.style.backgroundPosition = (frame % 2 * 100) + '% ' + (Math.floor(frame / 2) * 100 / 3) + '%';
    picture.setAttribute('role', 'img');
    const photoLabel = beneathPump ? '수세미가 세제 펌프 아래에 있어요.'
      : soap || alternate ? '재민이가 수세미를 손에 들고 있어요.'
      : finishing ? '재민이 앞 싱크대에 수도꼭지가 있고 오른쪽에 건조대가 있어요.'
      : captions[frame];
    picture.setAttribute('aria-label', photoLabel);
    scene.appendChild(picture);
    if (!scenePhoto && !alternate && !ctx.still && frame >= 3 && frame <= 6) {
      const movingWater = element('div', 'dw-frame dw-water-motion');
      movingWater.dataset.waterFrame = frame;
      movingWater.style.backgroundImage = picture.style.backgroundImage;
      movingWater.style.backgroundPosition = picture.style.backgroundPosition;
      movingWater.setAttribute('aria-hidden', 'true');
      scene.appendChild(movingWater);
    }
    if (finishing && !finished) {
      const stream = element('div', 'dw-running-stream');
      stream.setAttribute('aria-hidden', 'true');
      scene.appendChild(stream);
    }
    if (tapAtEnd || rackSettling) {
      const placedPlate = photo(pictures.cleanPlate, 'dw-plate-in-rack');
      placedPlate.alt = '건조대에 놓인 깨끗한 접시';
      const rackFront = element('div', 'dw-frame dw-single-frame dw-rack-front');
      rackFront.style.backgroundImage = picture.style.backgroundImage;
      rackFront.setAttribute('aria-hidden', 'true');
      scene.append(placedPlate, rackFront);
    }
    board.append(heading, scene);
    if (finished) return;

    const actions = element('div', 'dw-actions');
    if (beneathPump) {
      const pump = button('', () => {
        if (!active() || progress.pumping) return;
        progress.pumping = true;
        draw();
      }, 'dw-hotspot dw-pump');
      pump.dataset.dishPump = '';
      pump.setAttribute('aria-label', pumpPrompt);
      putAt(pump, [34.8, 39]);
      if (progress.pumping) {
        const head = element('div', 'dw-frame dw-single-frame dw-pump-head');
        head.style.backgroundImage = picture.style.backgroundImage;
        const liquid = element('div', 'dw-soap-liquid');
        const bead = element('div', 'dw-soap-bead');
        [head, liquid, bead].forEach(effect => effect.setAttribute('aria-hidden', 'true'));
        scene.append(head, liquid, bead);
        ctx.after(925, next);
      } else scene.appendChild(pump);
    } else if (rinsing || rackSettling) {
      ctx.after(rinsing ? 3200 : 1100, next);
    } else if (progress.showWater) {
      ctx.after(950, next);
    } else if (stage.rub) {
      enableRub(ctx, scene, stage, progress, active, next);
    } else if (stage.tool) {
      const item = drying ? pictures.cleanPlate : pictures[stage.tool];
      const tool = button('', () => {
        progress.selected = !progress.selected;
        updateSelection();
        if (progress.selected) ctx.say(targetNames[stage.target]);
      }, 'dw-hotspot dw-in-scene-tool');
      tool.dataset.dishTool = stage.tool;
      const name = drying ? '깨끗한 접시' : item.name;
      tool.setAttribute('aria-label', name);
      tool.append(photo(item, 'dw-tool-photo'), element('strong', 'dw-tool-label', name));
      const [x, y, width, height] = sources[stage.id];
      putAt(tool, [x, y]);
      tool.style.setProperty('--dw-tool-width', width + '%');
      tool.style.setProperty('--dw-tool-height', height + '%');
      scene.appendChild(tool);

      const target = button(drying || soap ? '' : targetNames[stage.target], () => {
        if (progress.selected) place();
        else ctx.say(prompt);
      }, 'dw-hotspot ps-drop-target');
      target.setAttribute('aria-label', targetNames[stage.target]);
      if (drying) {
        target.classList.add('dw-rack-target');
        tool.classList.add('dw-plate-source');
      }
      if (soap) {
        target.classList.add('dw-under-pump');
        tool.classList.add('dw-sponge-source');
      }
      target.dataset.dishTarget = stage.target;
      putAt(target, spots[stage.target]);
      scene.appendChild(target);
      ctx.bindDrag(tool, target, place);
      updateSelection();

      function updateSelection() {
        tool.setAttribute('aria-pressed', String(progress.selected));
        target.classList.toggle('dw-selected', progress.selected);
      }
      function place() {
        if (!active()) return;
        if (soap) {
          progress.beneathPump = true;
          progress.selected = false;
          draw();
        } else if (stage.id === 'rinse') {
          progress.rinsing = true;
          ctx.playEffect(water, .36);
          draw();
        } else if (drying) {
          progress.rackPlaced = true;
          draw();
        } else next();
      }
    } else if (tapAtEnd) {
      addFaucet(-1, next);
    } else {
      addFaucet(1, () => {
        if (!active()) return;
        progress.showWater = true;
        ctx.playEffect(water, .36);
        draw();
      });
    }
    const replay = button('다시 듣기', () => {
      if (!progress.rubComplete) ctx.say(prompt);
    }, 'ps-control');
    replay.disabled = !!(progress.showWater || progress.pumping || rinsing || rackSettling);
    actions.appendChild(replay);
    board.appendChild(actions);
    if (!replay.disabled) ctx.promptOnce(prompt);

    function addFaucet(direction, action) {
      const faucet = element('button', 'dw-hotspot dw-faucet');
      faucet.type = 'button';
      const arrow = element('span', 'dw-faucet-arrow', direction > 0 ? '↑' : '↓');
      arrow.setAttribute('aria-hidden', 'true');
      faucet.appendChild(arrow);
      faucet.setAttribute('aria-label', prompt);
      faucet.dataset.dishFaucet = '';
      putAt(faucet, tapAtEnd ? [77, 54.5] : spots.faucet);
      enableFaucetDrag(faucet, direction, action);
      scene.appendChild(faucet);
    }

    function next() {
      if (!active()) return;
      progress.rubDistance = 0;
      progress.rubComplete = false;
      progress.foamPoints = undefined;
      progress.selected = false;
      progress.showWater = false;
      progress.beneathPump = false;
      progress.pumping = false;
      progress.rinsing = false;
      progress.rackPlaced = false;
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
