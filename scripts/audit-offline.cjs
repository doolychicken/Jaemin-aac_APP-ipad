const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const context = { self: {}, window: { addEventListener() {} }, console };
vm.createContext(context);
vm.runInContext(read('js/data/speech-manifest.js') + '\n' + read('js/core/offline-speech.js'), context);
const swContext = {
  self: { OFFLINE_SPEECH: context.self.OFFLINE_SPEECH, registration: { scope: 'https://example.test/app/' }, addEventListener() {} },
  importScripts() {}, URL
};
const assets = vm.runInNewContext(read('sw.js') + '\nPRECACHE_ASSETS', swContext);
if (process.argv.includes('--list-assets')) {
  console.log(JSON.stringify(assets));
  process.exit(0);
}
const data = vm.runInContext(read('js/data/study-data.js') + '\n' + read('js/data/app-data.js') + '\nDATA', context);
const missing = [];
const cacheVersion = /const CACHE_VERSION = '(v\d+)'/.exec(read('sw.js'))?.[1];
const statusVersion = /const VERSION = '(v\d+)'/.exec(read('js/core/offline-status.js'))?.[1];
if (!cacheVersion || statusVersion !== cacheVersion || !read('index.html').includes(`offline-status.js?v=${cacheVersion.slice(1)}"`)) {
  missing.push(['offline status version must match the service worker', statusVersion, cacheVersion]);
}
let count = 0;
const speechKeys = new Set(['label', 'speech', 'title', 'completeSpeech', 'completeLabel', 'imageLabel', 'prompt', 'command', 'placeholder']);
function walk(object, location) {
  if (!object || typeof object !== 'object') return;
  for (const [key, value] of Object.entries(object)) {
    if (speechKeys.has(key) && typeof value === 'string' && /[가-힣ㄱ-ㅎㅏ-ㅣa-z0-9]/i.test(value)) {
      count++;
      if (!context.window.offlineSpeech.plan(value)) missing.push([location + '.' + key, value]);
    }
    if (value && typeof value === 'object') walk(value, location + '.' + key);
  }
}
walk(data, 'DATA');
vm.runInContext(read('js/data/sticker-book-data.js'), context);
vm.runInContext(read('js/data/home-sticker-data.js'), context);
vm.runInContext(read('js/data/storage-dress-data.js'), context);
vm.runInContext(read('js/data/entry-utility-sticker-data.js'), context);
vm.runInContext(read('js/data/face-sticker-data.js'), context);
vm.runInContext(read('js/data/body-sticker-data.js'), context);
walk(context.window.STICKER_BOOKS, 'STICKER_BOOKS');
vm.runInContext(read('js/data/life-prep-data.js'), context);
const lifePrep = context.window.LIFE_PREP;
walk(lifePrep, 'LIFE_PREP');
vm.runInContext(read('js/data/life-association-data.js'), context);
const associations = context.window.LIFE_ASSOCIATIONS;
walk(associations, 'LIFE_ASSOCIATIONS');
vm.runInContext(read('js/data/communication-board-data.js'), context);
const communication = context.window.COMMUNICATION_BOARD;
walk(communication, 'COMMUNICATION_BOARD');
for (const action of communication.actions) {
  for (const item of action.items) {
    const text = communication.phrase(action, item);
    if (!context.window.offlineSpeech.plan(text)) missing.push(['communication phrase', text]);
    if (item.book && !context.window.STICKER_BOOKS.find(book => book.id === item.book)?.chapters
      .some(chapter => chapter.pieces.some(piece => piece.id === item.piece))) {
      missing.push(['communication sticker', item.book + '/' + item.piece]);
    }
  }
}
for (const text of ['오늘은 2026년 9월 29일 화요일입니다. 날씨는 맑음입니다.',
  '오늘은 2028년 2월 29일 화요일입니다.',
  '우유 아니야. 사과를 주세요', '하나로마트에 가요 완료!', '양치하기 완료했어요', '월요일 스케줄 수정',
  '11. 장애인 콜택시 타요', 'ㄱㄴㄷ',
  '칠 칠 일 일 번 버스를 타요. 버스 앞 전광판을 봐요',
  '마 포 영 팔 번 버스를 타요. 버스 앞 전광판을 봐요',
  '아빠 차 앞 범퍼의 번호판을 봐요. 일 이 구 사 오 육 일',
  '택시 번호판의 끝 네 자리를 봐요. 팔 영 삼 사']) {
  if (!context.window.offlineSpeech.plan(text)) missing.push(['dynamic', text]);
}
for (const asset of assets) if (!fs.existsSync(path.join(root, asset))) missing.push(['file', asset]);
function assetsIn(object) {
  if (!object || typeof object !== 'object') return;
  for (const value of Object.values(object)) {
    if (typeof value === 'string' && /^\.\/(images|audio|video)\//.test(value) && !assets.includes(value)) missing.push(['uncached', value]);
    if (value && typeof value === 'object') assetsIn(value);
  }
}
assetsIn(data);
assetsIn(context.window.STICKER_BOOKS);
assetsIn(lifePrep);
assetsIn(associations);
assetsIn(communication);
const associationCues = new Set(associations.groups.flatMap(group => group.tasks.map(task => task.cue.image)));
for (const card of vm.runInContext('PHOTO_AAC_SECTIONS.flatMap(section => DATA.screens[section.key].items)', context)) {
  if (!associationCues.has(card.image)) missing.push(['life association cue', card.image]);
}
for (const item of Object.values(lifePrep.objects)) {
  if (!item.book) continue;
  const book = context.window.STICKER_BOOKS.find(book => book.id === item.book);
  if (!book?.chapters.some(chapter => chapter.pieces.some(piece => piece.id === item.piece))) {
    missing.push(['life prep sticker', item.book + '/' + item.piece]);
  }
}
for (const [groups, objects] of [
  [[...lifePrep.topics, ...lifePrep.transport, ...lifePrep.christmas], lifePrep.objects],
  [associations.groups, associations.objects]
]) {
  for (const { tasks } of groups) {
    for (const task of tasks) {
      const answers = task.answers.flat();
      for (const id of [...answers, ...task.distractors]) {
        if (!Object.hasOwn(objects, id)) missing.push(['life prep object', task.id + '/' + id]);
      }
      if (task.distractors.length < 2 || task.distractors.some(id => answers.includes(id))) {
        missing.push(['life prep choices', task.id]);
      }
    }
  }
}
if (missing.length) { console.error(JSON.stringify(missing, null, 2)); process.exitCode = 1; }
else console.log(`PASS: ${count} data speech values, dynamic sentences, and ${assets.length} offline assets`);
