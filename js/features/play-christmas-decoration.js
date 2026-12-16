(function () {
  'use strict';

  const folder = './images/play_christmas/';
  const greeting = '메리 크리스마스!';
  const treePrompt = '장식을 트리에 붙여요';
  const modes = {
    tree: {
      label: '트리 꾸미기',
      image: folder + 'bare-tree.webp',
      pieces: [
        piece('star', '별 장식', '별을 트리 꼭대기에 붙여요', 'ornament-stickers', 0, 0, [50, 12, 12, 18]),
        piece('red-left', '빨간 방울', treePrompt, 'ornament-stickers', 1, 0, [42, 44, 8, 13]),
        piece('gold-right', '금색 방울', treePrompt, 'ornament-stickers', 0, 1, [57, 34, 8, 13]),
        piece('bow', '리본', treePrompt, 'ornament-stickers', 1, 1, [51, 57, 12, 16]),
        piece('red-right', '빨간 방울', treePrompt, 'ornament-stickers', 1, 0, [63, 67, 8, 13]),
        piece('gold-left', '금색 방울', treePrompt, 'ornament-stickers', 0, 1, [37, 72, 8, 13])
      ]
    },
    sleigh: {
      label: '산타 썰매 꾸미기',
      image: folder + 'empty-sleigh.webp',
      pieces: [
        { id: 'santa', label: '산타할아버지', prompt: '산타할아버지를 썰매에 태워요',
          image: folder + 'seated-santa.webp', position: [25, 49, 24, 46] },
        piece('rudolph', '루돌프', '루돌프를 썰매 앞에 놓아요', 'sleigh-stickers', 1, 0, [75, 61, 35, 50]),
        piece('basket', '선물 바구니', '선물 바구니를 썰매에 실어요', 'sleigh-stickers', 0, 1, [13, 52, 18, 27])
      ]
    }
  };

  function piece(id, label, prompt, file, column, row, position) {
    const cell = 627;
    return { id, label, prompt, position, image: folder + file + '.webp',
      sheet: [cell * 2, cell * 2], crop: [column * cell, row * cell, cell, cell] };
  }

  function position(node, [left, top, width, height]) {
    node.style.setProperty('--cd-x', left + '%');
    node.style.setProperty('--cd-y', top + '%');
    node.style.setProperty('--cd-w', width + '%');
    node.style.setProperty('--cd-h', height + '%');
  }

  function renderSleighDeparture(ctx, scene, progress) {
    const snowfield = ctx.photo({ image: folder + 'sleigh-snowfield.webp' }, 'cd-scene-art');
    const team = ctx.photo({ image: folder + 'sleigh-team.webp' }, 'cd-sleigh-team');
    team.alt = '썰매 끈으로 연결된 루돌프와 썰매에 앉은 산타할아버지';
    team.dataset.sleighTeam = '';
    const journey = ctx.element('div', 'cd-sleigh-journey');
    journey.append(team);
    scene.append(snowfield, journey);
    if (ctx.settings.motion === 'still' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const replay = ctx.button('썰매 다시 출발', () => {
      progress.sleighDeparted = false;
      ctx.draw();
    });
    const actions = ctx.element('div', 'lp-actions');
    actions.appendChild(replay);
    ctx.board.append(actions);
    if (progress.sleighDeparted) {
      journey.classList.add('cd-sleigh-gone');
      return;
    }
    replay.disabled = true;
    journey.addEventListener('animationend', event => {
      if (event.target !== journey) return;
      progress.sleighDeparted = true;
      replay.disabled = false;
    });
    Promise.all([snowfield.decode(), team.decode()]).then(() => {
      if (journey.isConnected) journey.classList.add('cd-sleigh-departing');
    }, () => { replay.disabled = false; });
  }

  window.addChristmasDecorationChoices = function (ctx) {
    const choices = ctx.element('div', 'cd-choices');
    for (const [id, mode] of Object.entries(modes)) {
      const choice = ctx.button('', () => {
        ctx.state.christmasDecoration = { id, placed: 0, selected: false };
        ctx.state.lastPrompt = '';
        ctx.draw();
      }, 'cd-choice');
      choice.dataset.christmasMode = id;
      choice.append(ctx.photo(mode, 'lp-topic-art'), ctx.element('strong', '', mode.label));
      choices.appendChild(choice);
    }
    ctx.board.appendChild(choices);
  };

  window.renderPlayChristmasDecoration = function (ctx) {
    const { board, element, button, photo, state } = ctx;
    const progress = state.christmasDecoration;
    const mode = modes[progress.id];
    const item = mode.pieces[progress.placed];
    const finished = !item;
    board.classList.add('cd-board');
    board.dataset.decoration = progress.id;

    const heading = element('h2', 'lp-heading', finished ? greeting : item.prompt);
    heading.setAttribute('role', 'status');
    const layout = element('div', 'cd-layout' + (finished ? ' cd-finished' : ''));
    const scene = element('div', 'cd-scene');
    layout.appendChild(scene);
    board.append(heading, layout);
    if (finished && progress.id === 'sleigh') {
      renderSleighDeparture(ctx, scene, progress);
      return;
    }
    const background = photo(mode, 'cd-scene-art');
    background.alt = mode.label;
    scene.appendChild(background);
    for (const placed of mode.pieces.slice(0, progress.placed)) {
      const art = photo(placed, 'cd-placed');
      art.dataset.placed = placed.id;
      position(art, placed.position);
      scene.appendChild(art);
    }
    if (finished) return;

    const destination = button('', () => {
      if (progress.selected) place();
      else ctx.say(item.prompt);
    }, 'cd-target ps-drop-target');
    destination.dataset.decorationTarget = item.id;
    destination.setAttribute('aria-label', item.prompt);
    position(destination, item.position);
    scene.appendChild(destination);

    const tray = element('div', 'cd-tray');
    const card = button('', () => {
      progress.selected = !progress.selected;
      updateSelection();
      if (progress.selected) ctx.say(item.label);
    }, 'cd-piece');
    card.dataset.decorationPiece = item.id;
    card.append(photo(item, 'cd-piece-art'), element('strong', '', item.label));
    tray.append(card, element('span', 'cd-count', progress.placed + ' / ' + mode.pieces.length));
    layout.appendChild(tray);
    ctx.bindDrag(card, destination, place);
    updateSelection();

    const actions = element('div', 'lp-actions');
    actions.append(
      button('다시 듣기', () => ctx.say(item.prompt)),
      button('종류 바꾸기', () => {
        state.christmasDecoration = null;
        state.lastPrompt = '';
        ctx.draw();
      })
    );
    board.appendChild(actions);
    ctx.promptOnce(item.prompt);

    function updateSelection() {
      card.setAttribute('aria-pressed', String(progress.selected));
      destination.classList.toggle('cd-selected', progress.selected);
    }

    function place() {
      if (!board.isConnected) return;
      progress.placed++;
      progress.selected = false;
      if (progress.placed === mode.pieces.length) ctx.win(greeting, { restartCarol: true });
      else ctx.draw();
    }
  };
})();
