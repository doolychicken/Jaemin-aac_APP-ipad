(function () {
  'use strict';

  const stages = [
    { id: 'gloves', prompt: '고무장갑을 손에 끼워요', source: 'gloves', target: 'hands' },
    { id: 'soap', prompt: '수세미에 주방세제를 묻혀요', source: 'dish-soap', target: 'sponge' },
    { id: 'lather', prompt: '수세미를 비벼서 거품을 내요' },
    { id: 'tap', prompt: '수도꼭지를 눌러 물을 틀어요' },
    { id: 'scrub', prompt: '접시에 거품을 묻혀 슥슥 닦아요' },
    { id: 'soak', prompt: '거품 묻은 접시를 물에 담가요', source: 'plate', target: 'basin' },
    { id: 'rinse', prompt: '접시를 흐르는 물로 헹궈요', source: 'plate', target: 'rinse' },
    { id: 'dry', prompt: '깨끗한 접시를 건조대에 놓아요', source: 'plate', target: 'rack' }
  ];
  const finishMessage = '설거지를 마쳤어요';
  const artwork = {
    gloves: { book: 'kitchen', piece: 'rubber-gloves' },
    'dish-soap': { book: 'kitchen', piece: 'dish-soap' },
    sponge: { book: 'kitchen', piece: 'sponge' },
    plate: { book: 'kitchen', piece: 'plate' },
    sink: { book: 'kitchen', piece: 'sink' },
    rack: { image: './images/play_dishwash/drying-rack.webp' }
  };

  function scrubSurface(ctx, progress, pad, surface, tool, cleaningDish, active, next) {
    const controls = ctx.element('div', 'dw-scrub-controls');
    const meter = ctx.element('progress', 'dw-meter');
    meter.max = 3;
    meter.setAttribute('aria-label', cleaningDish ? '접시 닦기' : '수세미 거품 내기');
    const again = ctx.button(cleaningDish ? '눌러서 닦기' : '눌러서 거품 내기', () => {
      if (!active()) return;
      progress.strokes++;
      paint();
      if (progress.strokes === 3) next();
    }, 'ps-control');
    again.dataset.dishScrub = '';
    controls.append(meter, again);
    ctx.board.appendChild(controls);

    function paint() {
      meter.value = progress.strokes;
      pad.dataset.strokes = progress.strokes;
    }
    paint();

    // Count one pass for a straight swipe, then wait for a reversal or a new swipe.
    let pointer = null;
    pad.addEventListener('pointerdown', event => {
      if (!active() || pointer || event.button !== 0 || event.isPrimary === false) return;
      const rect = surface.getBoundingClientRect();
      const inside = (x, y) => x >= rect.left - 12 && x <= rect.right + 12 && y >= rect.top - 12 && y <= rect.bottom + 12;
      if (!inside(event.clientX, event.clientY)) return;
      const bounds = pad.getBoundingClientRect();
      pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, dy: 0,
        distance: Math.max(20, Math.min(44, rect.width * .13)), inside, bounds };
      pad.setPointerCapture(event.pointerId);
      event.preventDefault();
      moveSponge(event);
    });
    function moveSponge(event) {
      if (!tool) return;
      const { bounds } = pointer;
      tool.style.left = event.clientX - bounds.left + 'px';
      tool.style.top = event.clientY - bounds.top + 'px';
    }
    pad.addEventListener('pointermove', event => {
      if (!pointer || event.pointerId !== pointer.id || !active() || progress.strokes === 3) return;
      if (!pointer.inside(event.clientX, event.clientY)) {
        pointer.x = null;
        return;
      }
      moveSponge(event);
      if (pointer.x === null) {
        pointer.x = event.clientX; pointer.y = event.clientY;
        pointer.dx = 0; pointer.dy = 0;
        return;
      }
      const x = event.clientX - pointer.x, y = event.clientY - pointer.y;
      const length = Math.hypot(x, y);
      const forward = x * pointer.dx + y * pointer.dy;
      if (forward > 0) {
        pointer.x = event.clientX; pointer.y = event.clientY;
        return;
      }
      if (length < pointer.distance) return;
      pointer.x = event.clientX; pointer.y = event.clientY;
      pointer.dx = x / length; pointer.dy = y / length;
      progress.strokes++;
      paint();
    });
    function release(event) {
      if (!pointer || event.pointerId !== pointer.id) return;
      pointer = null;
      if (pad.hasPointerCapture(event.pointerId)) pad.releasePointerCapture(event.pointerId);
      if (progress.strokes === 3) {
        if (event.type === 'pointerup' && active()) next();
        else { progress.strokes = 2; paint(); }
      }
    }
    pad.addEventListener('pointerup', release);
    pad.addEventListener('pointercancel', release);
    pad.addEventListener('lostpointercapture', release);
  }

  window.renderPlayDishwash = function (ctx) {
    const { board, state, element, button, photo } = ctx;
    if (!state.dishes || state.dishes.round !== state.round) {
      state.dishes = { round: state.round, strokes: 0, selected: false, rinsing: false };
    }
    const progress = state.dishes;
    const index = state.step;
    const finished = state.phase === 'reward';
    const { id, prompt, source, target } = stages[index];
    const active = () => board.isConnected && !state.paused && state.phase === 'question' && index === state.step;
    const label = finished ? finishMessage : progress.rinsing ? '거품이 씻겨 내려가요' : prompt;
    board.classList.add('dw-board');
    board.classList.toggle('dw-still', ctx.still);
    board.dataset.dishStage = finished ? 'done' : id;

    const heading = element('div', 'dw-heading');
    const title = element('h2', 'ps-question', label);
    title.setAttribute('role', 'status');
    const count = element('span', 'dw-step', (finished ? stages.length : index + 1) + ' / ' + stages.length);
    count.setAttribute('aria-label', '설거지 순서');
    heading.append(title, count);
    board.appendChild(heading);

    const scene = element('div', 'dw-scene');
    const tools = element('div', 'dw-tools');
    const sink = element('div', 'dw-sink');
    const counter = element('div', 'dw-counter');
    const lit = !finished && !progress.rinsing;
    const spots = {};
    function art(key) {
      const image = photo(artwork[key], 'dw-photo');
      image.dataset.dwModel = key === 'rack' && finished ? 'fullRack' : key;
      return image;
    }
    function bubbles(parent) { parent.appendChild(element('i', 'dw-bubbles')); }
    function spot(key, name, picture, className) {
      const role = lit && key === source ? 'source' : lit && key === target ? 'target' : '';
      const activate = role === 'source' ? () => {
        progress.selected = !progress.selected;
        updateSelection();
        if (progress.selected) ctx.say(spots[target].getAttribute('aria-label'));
      } : () => {
        if (progress.selected) transfer();
        else ctx.say(prompt);
      };
      const node = role ? button('', activate, 'dw-spot') : element('div', 'dw-spot');
      if (className) node.classList.add(className);
      node.setAttribute('aria-label', name);
      node.append(picture, element('strong', 'dw-caption', name));
      if (role) {
        node.classList.add('dw-' + role);
        node.dataset[role === 'source' ? 'dishTool' : 'dishTarget'] = key;
      }
      spots[key] = node;
      return node;
    }
    function updateSelection() {
      spots[source]?.setAttribute('aria-pressed', String(progress.selected));
      spots[target]?.classList.toggle('dw-selected', progress.selected);
    }
    function next() {
      if (!active()) return;
      progress.selected = false;
      progress.strokes = 0;
      if (index === stages.length - 1) ctx.win(finishMessage);
      else {
        state.step++;
        ctx.draw();
      }
    }
    function transfer() {
      if (!active() || progress.rinsing) return;
      if (id !== 'rinse') { next(); return; }
      progress.rinsing = true;
      progress.selected = false;
      ctx.say('거품이 씻겨 내려가요');
      ctx.playEffect('./audio/watersound.mp3', .25);
      ctx.draw();
    }

    if (id !== 'soap') {
      tools.appendChild(spot('gloves', index ? '장갑 꼈어요' : '고무장갑', art('gloves')));
    }
    tools.appendChild(spot('dish-soap', '주방세제', art('dish-soap')));
    const sponge = element('span', 'dw-art');
    sponge.appendChild(art('sponge'));
    if (index >= 2) bubbles(sponge);
    tools.appendChild(spot('sponge', '수세미', sponge));

    sink.appendChild(art('sink'));
    const waterOn = !finished && index >= 4 && index < 7;
    if (waterOn) sink.appendChild(element('i', 'dw-stream'));
    if (lit && id === 'tap') {
      const faucet = button('물 틀기', () => {
        if (!active()) return;
        ctx.playEffect('./audio/watersound.mp3', .22);
        next();
      }, 'dw-faucet dw-target');
      faucet.dataset.dishFaucet = '';
      sink.appendChild(faucet);
    }
    if (id === 'gloves') {
      const hands = element('span', 'dw-hands', '✋ ✋');
      hands.setAttribute('aria-hidden', 'true');
      sink.appendChild(spot('hands', '손', hands, 'dw-hand-spot'));
    } else if (id === 'soap') {
      sink.appendChild(spot('worn', '장갑 꼈어요', art('gloves'), 'dw-worn'));
    }

    const plate = element('span', 'dw-art dw-plate');
    plate.appendChild(art('plate'));
    if (index < 5) plate.appendChild(element('i', 'dw-stain'));
    if (index >= 5 && index <= 6) bubbles(plate);

    const basin = element('div', 'dw-basin-art');
    basin.dataset.dwModel = index >= 4 ? 'waterBasin' : 'basin';
    if (index >= 4) basin.classList.add('dw-water');
    const rack = element('div', 'dw-rack');
    rack.appendChild(art('rack'));
    if (finished) {
      rack.classList.add('dw-rack-full');
      rack.append(photo(artwork.plate, 'dw-stored-plate'), photo(artwork.rack, 'dw-rack-front'));
    }
    counter.append(spot('basin', index >= 4 ? '물 담긴 대야' : '대야', basin), spot('rack', '건조대', rack));

    let pad;
    let scrubber;
    if (!finished) {
      const dish = spot('plate', '접시', plate, 'dw-dish');
      if (id === 'rinse' && !progress.rinsing) {
        basin.appendChild(dish);
        sink.appendChild(spot('rinse', '흐르는 물', element('span', 'dw-drop-art'), 'dw-rinse-spot'));
      } else {
        sink.appendChild(dish);
        if (progress.rinsing) dish.classList.add('dw-rinsing');
      }
      if (id === 'lather') {
        pad = element('div', 'dw-pad dw-lather');
        pad.appendChild(art('sponge'));
        pad.appendChild(element('i', 'dw-detergent'));
        bubbles(pad);
        sink.appendChild(pad);
      } else if (id === 'scrub') {
        pad = dish;
        pad.classList.add('dw-pad', 'dw-scrub');
        scrubber = element('span', 'dw-scrubber dw-art');
        scrubber.appendChild(art('sponge'));
        bubbles(scrubber);
        pad.appendChild(scrubber);
        bubbles(plate);
      }
    }

    scene.append(tools, sink, counter);
    board.appendChild(scene);
    import('./play-dishwash-3d.js?v=495')
      .then(module => module.mountDishwash3D(board, { waterOn, still: ctx.still }))
      .catch(() => { /* The photo scene remains playable if 3D cannot start. */ });
    if (finished) return;
    if (lit && source) {
      updateSelection();
      ctx.bindDrag(spots[source], spots[target], transfer);
    }
    if (pad) scrubSurface(ctx, progress, pad, id === 'scrub' ? plate : pad, scrubber, id === 'scrub', active, next);
    const actions = board.querySelector('.dw-scrub-controls') || board;
    const replay = button('다시 듣기', () => ctx.say(label), 'ps-control dw-replay');
    replay.disabled = progress.rinsing;
    actions.appendChild(replay);
    if (progress.rinsing) {
      ctx.after(ctx.still ? 650 : 1200, () => {
        progress.rinsing = false;
        ctx.stopEffect();
        next();
      });
    } else ctx.promptOnce(prompt);
  };
})();
