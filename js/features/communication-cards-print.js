(function () {
  'use strict';
  const { actions, library } = window.COMMUNICATION_BOARD;
  const sets = [
    { id: 'actions', title: '동사 카드와 문장 띠', items: actions },
    { id: 'all', title: '모든 사진 카드', items: library.flatMap(group => group.items) },
    ...library,
    ...actions.flatMap(action => {
      if (!action.cartoon) return [{ id: action.id, title: action.label + ' · 고르는 사진', items: action.items }];
      const items = [action, ...action.items];
      return [
        { id: action.id, title: action.label + ' · 실물 사진', items, compact: true },
        { id: action.id + '-cartoon', title: action.label + ' · 만화 그림',
          items: items.map(item => ({ ...item, ...item.cartoon })), compact: true }
      ];
    })
  ];
  const picker = document.getElementById('printSet');
  const sheets = document.getElementById('printSheets');
  const print = document.getElementById('printCards');
  const note = document.getElementById('printNote');
  const requested = new URL(location.href).searchParams.get('set');
  for (const set of sets) picker.add(new Option(set.title, set.id, false, requested === set.id));
  picker.addEventListener('change', () => {
    const url = new URL(location.href);
    url.searchParams.set('set', picker.value);
    history.replaceState(null, '', url);
    render();
  });
  print.addEventListener('click', () => window.print());

  function node(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  function cardPhoto(item, downloads) {
    const art = item.book ? window.STICKER_BOOKS.find(book => book.id === item.book)
      .chapters.flatMap(chapter => chapter.pieces).find(piece => piece.id === item.piece) : item;
    const preload = new Image();
    preload.src = art.image;
    downloads.push(preload.decode());
    if (!art.crop) return preload;
    const ns = 'http://www.w3.org/2000/svg';
    const crop = document.createElementNS(ns, 'svg');
    crop.setAttribute('viewBox', art.crop.join(' '));
    const photo = document.createElementNS(ns, 'image');
    photo.setAttribute('href', art.image);
    photo.setAttribute('width', art.sheet[0]);
    photo.setAttribute('height', art.sheet[1]);
    crop.append(photo);
    return crop;
  }

  let revision = 0;
  async function render() {
    const current = ++revision;
    const set = sets.find(entry => entry.id === picker.value);
    const downloads = [];
    const pages = [];
    print.disabled = true;
    const pageSize = set.compact ? 15 : 9;
    for (let i = 0; i < set.items.length; i += pageSize) {
      const page = node('section', set.compact ? 'cp-page cp-page--compact' : 'cp-page');
      page.append(node('h2', '', set.title));
      const cards = node('div', 'cp-cards');
      for (const item of set.items.slice(i, i + pageSize)) {
        const card = node('div', 'cp-card');
        card.append(cardPhoto(item, downloads), node('strong', '', item.label));
        cards.append(card);
      }
      page.append(cards);
      if (set.id === 'actions') {
        const strip = node('div', 'cp-strip');
        strip.append(node('span', '', '사진 놓기'), node('span', '', '동사 놓기'));
        page.append(strip);
      }
      pages.push(page);
    }
    sheets.replaceChildren(...pages);
    note.textContent = pages.length + '장 · A4 세로로 인쇄해요.';
    const loaded = await Promise.allSettled(downloads);
    if (current !== revision) return;
    if (loaded.some(result => result.status === 'rejected')) {
      note.textContent = '일부 사진을 불러오지 못했어요. 화면을 다시 열어 주세요.';
      return;
    }
    print.disabled = false;
  }
  render();
})();
