"""Real decoded-audio, video/range, interrupted-install and cache-repair checks."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys
import threading

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / '_local/test-tools'))
from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    fail_speech = False

    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.fail_speech and '/audio/speech/' in self.path:
            self.send_error(503)
        else:
            super().do_GET()


NO_NATIVE_SPEECH = """(() => {
  window.nativeSpeechCalls = 0;
  Object.defineProperty(window, 'speechSynthesis', {value: {
    getVoices: () => [], resume() {}, cancel() {},
    speak() { window.nativeSpeechCalls++; throw new Error('No device voice'); }
  }});
  window.recordedStarts = 0;
  window.recordedEnds = 0;
  window.recordedStops = 0;
  window.instrumentNotes = [];
  window.instrumentStops = 0;
  const oscillatorStart = OscillatorNode.prototype.start;
  const oscillatorStop = OscillatorNode.prototype.stop;
  OscillatorNode.prototype.start = function(...args) {
    window.instrumentNotes.push(this.frequency.value);
    return oscillatorStart.apply(this, args);
  };
  OscillatorNode.prototype.stop = function(...args) {
    if (!args.length) window.instrumentStops++;
    return oscillatorStop.apply(this, args);
  };
  const start = AudioBufferSourceNode.prototype.start;
  const stop = AudioBufferSourceNode.prototype.stop;
  AudioBufferSourceNode.prototype.start = function(...args) {
    if (this.buffer?.duration > 0.1) {
      window.recordedStarts++;
      this.addEventListener('ended', () => window.recordedEnds++);
    }
    return start.apply(this, args);
  };
  AudioBufferSourceNode.prototype.stop = function(...args) {
    if (this.buffer?.duration > 0.1) window.recordedStops++;
    return stop.apply(this, args);
  };
})();"""


def main():
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/'
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(channel='chrome', headless=True, timeout=20000)
            context = browser.new_context(viewport={'width': 1024, 'height': 768}, has_touch=True)
            context.add_init_script(NO_NATIVE_SPEECH)
            page = context.new_page()
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            # Failed installs must never report ready. Retry without deleting data.
            Handler.fail_speech = True
            page.goto(url)
            page.wait_for_function("!document.querySelector('#offlineRetry').hidden", timeout=30000)
            assert '완료 ·' not in page.locator('#offlineStatusText').inner_text()
            print('PASS: interrupted download does not report ready', flush=True)
            Handler.fail_speech = False
            page.locator('#offlineRetry').click()
            page.wait_for_function("navigator.serviceWorker.controller && document.querySelector('#offlineStatusText').textContent.includes('준비 완료')", timeout=60000)
            print('PASS: retry completes all offline files', flush=True)
            # Start the offline reload from a page already served by the activated worker.
            page.wait_for_function("navigator.serviceWorker.controller?.state === 'activated'")
            page.reload()
            page.wait_for_function("document.querySelector('#offlineStatusText').textContent.includes('준비 완료')")
            context.set_offline(True)
            page.reload()
            page.wait_for_function("document.querySelector('#offlineStatusText').textContent.includes('오프라인 사용 중')")

            ranges = page.evaluate("""async () => {
              const rows = [];
              for (const range of ['bytes=0-1', 'bytes=100-199', 'bytes=-64', 'bytes=999999999-']) {
                const response = await fetch('./video/watersound.mp4', {headers:{Range:range}});
                rows.push({status:response.status, length:(await response.arrayBuffer()).byteLength, range:response.headers.get('Content-Range')});
              }
              return rows;
            }""")
            assert [(r['status'], r['length']) for r in ranges] == [(206, 2), (206, 100), (206, 64), (416, 0)], ranges
            print('PASS: offline video byte ranges and invalid-range response', flush=True)

            page.evaluate("""() => {
              const button = document.createElement('button');
              button.id = 'speech-test'; button.textContent = '음성 확인';
              button.onclick = () => { window.speechDone = false; speak('화장실 가고 싶어요').then(() => window.speechDone = true); };
              document.querySelector('main').prepend(button);
            }""")
            page.locator('#speech-test').click()
            page.wait_for_function('window.speechDone === true', timeout=20000)
            assert page.evaluate('window.recordedStarts > 0 && window.recordedEnds > 0')
            # warmupTTS may attempt its silent utterance; reset its count after the first gesture.
            page.evaluate('window.nativeSpeechCalls = 0')
            result = page.evaluate("window.offlineSpeech.play('오늘은 2026년 9월 29일 화요일입니다. 날씨는 맑음입니다.')")
            assert result is True
            assert page.evaluate('window.nativeSpeechCalls') == 0
            print('PASS: real recorded Korean sentence plays offline without device TTS', flush=True)

            starts = page.evaluate('window.recordedStarts')
            page.evaluate("() => { window.offlineSpeech.play('오늘은 2026년 9월 29일 화요일입니다. 날씨는 맑음입니다.'); }")
            page.wait_for_function('before => window.recordedStarts > before', arg=starts)
            page.evaluate("speak('홈'); void 0")
            page.wait_for_timeout(1500)
            assert page.evaluate('window.recordedStops') > 0
            print('PASS: new speech cancels previous recorded audio', flush=True)

            page.evaluate("pushScreen('quickTalk', '바로 말하기'); render();")
            banana = page.get_by_role('button', name='바나나 주세요', exact=True)
            page.wait_for_function(
                "document.querySelector('.quick-talk-card[aria-label=\"바나나 주세요\"] img')?.naturalWidth > 0"
            )
            spoken_before = page.evaluate('window.recordedEnds')
            banana.click()
            page.wait_for_function(
                "before => window.recordedEnds > before && window.nativeSpeechCalls === 0", arg=spoken_before
            )
            assert page.evaluate("currentKey()") == 'quickTalk'
            print('PASS: the banana photo and its spoken request work offline', flush=True)

            page.evaluate("pushScreen('morningRoutine', '아침 일정'); render();")
            assert page.locator('.morning-board').count() == 1
            page.locator('.mr-date').click()
            page.get_by_role('button', name='맑음', exact=True).click()
            assert page.evaluate("window.offlineSpeech.play('강서 큰나무 병원에 가요')") is True
            assert page.evaluate("window.offlineSpeech.play('푸르메 재활병원에 가요')") is True
            assert page.evaluate('window.nativeSpeechCalls') == 0
            print('PASS: morning date/weather board and hospital speech work offline', flush=True)

            page.evaluate("pushScreen('playSchoolHome', '놀이학교'); render();")
            assert page.locator('.ps-game-card').count() == 4
            page.get_by_role('button', name='먼저 해봐요', exact=True).click()
            assert page.locator('.ps-game-card').count() == 2
            page.locator('[data-game="carwash"]').click()
            for tool in ['sponge', 'plant-sprayer', 'roll']:
                page.locator(f'[data-wash-tool="{tool}"]').drag_to(page.locator('.wash-bay'))
            assert page.locator('.wash-finished').is_visible()
            page.locator('.ps-footer').get_by_role('button', name='놀이 목록', exact=True).click()
            page.locator('[data-game="snackshop"]').click()
            page.locator('[data-shop-item="milk"]').click()
            page.locator('[data-shop-item="tart"]').click()
            recorded_before_order = page.evaluate('window.recordedEnds')
            page.locator('[data-shop-order]').click()
            assert page.locator('[data-shop-receipt="tart"]').is_visible()
            page.wait_for_function("before => window.recordedEnds > before && window.nativeSpeechCalls === 0", arg=recorded_before_order)
            page.locator('.ps-footer').get_by_role('button', name='놀이 목록', exact=True).click()
            page.get_by_role('button', name='전체', exact=True).click()
            assert page.locator('.ps-game-card').count() == 4
            while not page.locator('[data-game="match"]').count() and page.locator('.ps-menu-next').is_enabled():
                page.locator('.ps-menu-next').click()
            page.locator('[data-game="match"]').click()
            page.locator('[data-choice="juice"]').drag_to(page.locator('.ps-drop-target').first)
            assert page.locator('.ps-reward-actions').count() == 1
            assert page.evaluate("window.offlineSpeech.play('출발을 누르면 자동차가 지나가요')") is True
            assert page.evaluate('window.nativeSpeechCalls') == 0
            print('PASS: new play-school game and recorded instructions work offline', flush=True)

            page.evaluate("pushScreen('playSchool_peoplenames', '인물 이름 맞추기'); render();")
            assert page.locator('.ps-people-choice').count() == 2
            for image in page.locator('.ps-people-choice img').all():
                image.evaluate('image => image.decode()')
            assert page.evaluate("['건민', '동하', '승우', '윤희', '하린', '홍재민', '김주리', '홍진혁'].every(name => window.offlineSpeech.plan(name).length === 1)")
            recorded_before_name = page.evaluate('window.recordedEnds')
            page.get_by_role('button', name='이름 다시 듣기', exact=True).click()
            page.wait_for_function("before => window.recordedEnds > before && window.nativeSpeechCalls === 0", arg=recorded_before_name)
            print('PASS: recorded classmate names and photo choices work offline', flush=True)

            page.evaluate("pushScreen('playSchool_numbers', '숫자 짝 맞추기'); render();")
            for value in ['1', '2']:
                page.locator(f'[data-side="left"][data-pair="{value}"]').drag_to(page.locator(f'[data-side="right"][data-pair="{value}"]'))
            assert page.locator('.ps-success-banner').is_visible()
            assert page.evaluate("window.offlineSpeech.play('숫자를 끌어서 자동차 수와 맞춰요')") is True
            assert page.evaluate('window.nativeSpeechCalls') == 0
            page.evaluate("pushScreen('playSchool_memory', '기억 카드 놀이'); render();")
            page.get_by_role('button', name='도와주세요', exact=True).click()
            assert page.locator('.ps-memory-card img').count() == 4
            print('PASS: number pairing, memory cards and new recorded prompts work offline', flush=True)

            for game, answers in [('family', ['me']), ('name', ['hong', 'jae', 'min'])]:
                page.evaluate("game => { pushScreen('playSchool_' + game, game); render(); }", game)
                for answer in answers:
                    page.locator(f'[data-choice="{answer}"]').drag_to(page.locator('.ps-drop-target').first)
                assert page.locator('.ps-reward-actions').is_visible()
            page.evaluate("pushScreen('playSchool_life', '생활 그림 연결'); render();")
            page.locator('[data-prep-topic="life-meal"]').tap()
            page.locator('.lp-cue').evaluate('image => image.decode()')
            prompt = page.locator('.lp-heading').inner_text()
            assert page.evaluate("prompt => !!window.offlineSpeech.plan(prompt)", prompt)
            page.locator('[data-prep-choice="spoon"]').drag_to(page.locator('.lp-scene'))
            assert page.locator('.lp-picked').get_by_text('숟가락', exact=True).is_visible()
            assert page.evaluate("window.offlineSpeech.play('글자를 끌어서 파란 칸에 놓아요')") is True
            print('PASS: family, life associations and name game work offline with recorded guidance', flush=True)

            page.evaluate("pushScreen('studyNameBadge', '이름표 만들기'); render();")
            for letter in '홍재민':
                page.locator('.study-play__syllable').get_by_text(letter, exact=True).click()
            assert page.locator('.study-play__placed').all_text_contents() == list('홍재민')
            page.evaluate("pushScreen('studyCarParking', '자동차 주차장'); render();")
            page.get_by_role('button', name='자동차 한 대 주차하기').click()
            page.get_by_role('button', name='다음 숫자').click()
            page.get_by_role('button', name='자동차 한 대 주차하기').click()
            spoken_before = page.evaluate('window.recordedEnds')
            page.get_by_role('button', name='자동차 한 대 주차하기').click()
            assert page.locator('.study-play__parked img').count() == 2
            page.wait_for_function("before => window.recordedEnds > before && window.nativeSpeechCalls === 0", arg=spoken_before)
            print('PASS: name badge, car parking and the new recorded count work offline', flush=True)

            page.evaluate("pushScreen('studyTodayCalendar', '오늘 달력'); render();")
            for _ in range(4):
                answer = page.locator('.study-play__date-target').inner_text()
                page.get_by_role('button', name=answer, exact=True).click()
            assert page.locator('.study-play__day[aria-current=date]').is_visible()
            spoken_before = page.evaluate('window.recordedEnds')
            page.get_by_role('button', name='오늘 날짜 듣기', exact=True).click()
            page.wait_for_function(
                "before => window.recordedEnds > before && window.nativeSpeechCalls === 0", arg=spoken_before
            )
            print('PASS: the calendar shows and reads the current date offline', flush=True)

            page.evaluate("pushScreen('playSchool_watersteps', '물 마시기 순서'); render();")
            page.locator('.ws-empty-cup').click()
            page.locator('.ws-cup-target').click()
            page.locator('.ws-release').click()
            assert page.locator('.ws-stream').is_visible()
            page.locator('.ws-full-cup').click()
            page.locator('.ws-hand-target').click()
            page.wait_for_function("document.querySelector('.ws-waiting')?.naturalWidth > 0 && document.querySelector('.ws-drinking')?.naturalWidth > 0")
            spoken_before = page.evaluate('window.recordedEnds')
            page.locator('.ws-board[data-water-phase="complete"]').wait_for()
            page.wait_for_function(
                "before => window.recordedEnds > before && window.nativeSpeechCalls === 0", arg=spoken_before
            )
            print('PASS: offline water cup interaction, animation, photos and audio', flush=True)

            def place_kitchen_tool(name, target):
                page.locator(f'[data-kitchen-tool="{name}"]').click()
                page.locator(target).click()

            page.evaluate("pushScreen('playSchool_fryegg', '계란프라이 만들기'); render();")
            place_kitchen_tool('pan', '.kc-burner-target')
            page.locator('.kc-knob').click()
            for tool in ('oil', 'egg', 'turner'):
                place_kitchen_tool(tool, '.kc-pan-target')
            page.locator('.kc-knob').click()
            assert page.locator('.kc-fry .kc-serving-plate').is_visible()
            place_kitchen_tool('fried-egg', '.kc-plate-target')
            page.locator('.kc-fry[data-kitchen-stage="7"] .kc-meal-egg').wait_for()
            place_kitchen_tool('spoon', '.kc-scoop-target')
            page.wait_for_function("document.querySelector('.kc-eating-portrait')?.naturalWidth > 0")
            place_kitchen_tool('spoon', '.kc-mouth-target')
            page.locator('.kc-fry[data-kitchen-stage="9"] .kc-meal-egg--tasted').wait_for()

            page.evaluate("""() => {
                window.motorPlayed = false;
                const play = HTMLMediaElement.prototype.play;
                HTMLMediaElement.prototype.play = function (...args) {
                    if (this.src.endsWith('/blender-motor.wav')) {
                        this.addEventListener('playing', () => { window.motorPlayed = true; }, { once: true });
                    }
                    return play.apply(this, args);
                };
                pushScreen('playSchool_fruitblend', '과일 주스 만들기');
                render();
            }""")
            page.get_by_role('button', name='바나나', exact=True).click()
            page.wait_for_function("document.querySelector('.kc-peel-card img')?.naturalWidth > 0")
            assert not page.locator('.kc-jar-target').count()
            page.get_by_role('button', name='바나나 껍질 벗기기').click()
            page.wait_for_function("document.querySelector('[data-kitchen-tool=banana] img')?.naturalWidth > 0")
            assert page.locator('[data-kitchen-tool=banana] img').get_attribute('src').endswith('peeled-banana.webp')
            place_kitchen_tool('banana', '.kc-jar-target')
            place_kitchen_tool('milk', '.kc-jar-target')
            page.locator('.kc-lid').click()
            page.locator('.kc-power').click()
            page.wait_for_function("window.motorPlayed === true")
            place_kitchen_tool('jug', '.kc-empty-cup-target')
            place_kitchen_tool('juice', '.kc-hand-target')
            page.wait_for_function("document.querySelector('.kc-blend-finished .kc-sipping')?.naturalWidth > 0")
            assert page.locator('.kc-sipping').get_attribute('src').endswith('drink-banana.png')
            print('PASS: both kitchen activities, real motor audio and smoothie photo work offline', flush=True)

            page.evaluate("pushScreen('studyRecyclingMaterials', '분리수거 놀이'); render();")
            assert page.evaluate("""async () => {
                const image = new Image();
                image.src = document.querySelector('.recycling-object svg image').getAttribute('href');
                const bin = document.querySelector('.recycling-bin-photo');
                await Promise.all([image.decode(), bin.decode()]);
                return image.naturalWidth > 0 && bin.naturalWidth > 0;
            }""")
            for turn in range(5):
                item = page.locator('.recycling-object')
                material = item.get_attribute('data-kind')
                spoken_before = page.evaluate('window.recordedEnds')
                item.drag_to(page.locator(f'.recycling-bin[data-kind="{material}"]'))
                if turn < 4:
                    page.get_by_text(f'{turn + 2} / 5', exact=True).wait_for()
            assert page.locator('.recycling-complete-score').inner_text() == '5개를 맞췄어요'
            page.wait_for_function(
                "before => window.recordedEnds > before && window.nativeSpeechCalls === 0", arg=spoken_before
            )
            print('PASS: all five recycling materials and recorded feedback work offline', flush=True)

            page.evaluate("pushScreen('playSchool_music', '악기 소리 놀이'); render();")
            signatures = []
            for instrument in ['piano', 'drum', 'guitar', 'bell']:
                if instrument == 'guitar':
                    page.get_by_role('button', name='다른 악기', exact=True).click()
                page.evaluate('window.instrumentNotes = []')
                page.locator(f'[data-instrument="{instrument}"]').click()
                page.wait_for_selector(f'[data-instrument="{instrument}"].ps-playing')
                notes = page.evaluate('window.instrumentNotes')
                assert notes, instrument
                signatures.append(notes)
                page.get_by_role('button', name='소리 멈추기', exact=True).click()
                assert page.locator('.ps-playing').count() == 0
            assert len({str(notes) for notes in signatures}) == 4
            assert page.evaluate('window.instrumentStops') > 0
            page.locator('[data-instrument="bell"]').click()
            page.wait_for_selector('.ps-playing')
            stops = page.evaluate('window.instrumentStops')
            page.get_by_role('button', name='쉬어요', exact=True).click()
            assert page.evaluate('window.instrumentStops') > stops
            page.get_by_role('button', name='이어서 할래요', exact=True).click()
            page.locator('[data-instrument="bell"]').click()
            page.wait_for_selector('.ps-playing')
            stops = page.evaluate('window.instrumentStops')
            page.locator('.ps-footer').get_by_role('button', name='놀이 목록', exact=True).click()
            assert page.evaluate('window.instrumentStops') > stops
            print('PASS: four distinct instrument sounds play offline and stop on break or exit', flush=True)

            page.evaluate("pushScreen('toiletWaterVideo', '물소리'); render();")
            page.evaluate("document.querySelector('video').muted = true; document.querySelector('video').play();")
            page.wait_for_function("document.querySelector('video').currentTime > 0.2 && !document.querySelector('video').error")
            page.evaluate("document.querySelector('video').currentTime = 10")
            page.wait_for_function("document.querySelector('video').currentTime > 10.1 && !document.querySelector('video').seeking")
            print('PASS: local video plays and seeks with network disabled', flush=True)

            # Readiness must recover if a required recording disappears from storage.
            page.evaluate("async () => { const cache = await caches.open('jaemin-aac-v499'); await cache.delete(OFFLINE_SPEECH.assets[0]); }")
            page.reload()
            page.wait_for_function("document.querySelector('#offlineStatusText').textContent.includes('파일이 부족')")
            context.set_offline(False)
            page.locator('#offlineRetry').click()
            page.wait_for_function("document.querySelector('#offlineStatusText').textContent.includes('준비 완료')", timeout=30000)
            print('PASS: missing offline recording is detected and repaired', flush=True)
            assert not errors, errors
            browser.close()
            print('PASS: no browser script errors', flush=True)
    finally:
        server.shutdown()
        server.server_close()


if __name__ == '__main__':
    main()
