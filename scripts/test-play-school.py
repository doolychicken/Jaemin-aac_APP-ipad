"""Touch/click games, optional dragging, saved settings, and iPad-sized layouts."""
import importlib.util
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
import threading

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('app_tests', ROOT / 'scripts/test-app.py')
base = importlib.util.module_from_spec(spec)
spec.loader.exec_module(base)
from playwright.sync_api import sync_playwright


def check_menu_pages(page, category):
    page.get_by_role('button', name=category, exact=True).tap()
    cards = page.locator('.ps-game-card')
    previous = page.locator('.ps-menu-prev')
    next_page = page.locator('.ps-menu-next')
    assert previous.is_disabled()
    seen = []
    while True:
        assert 1 <= cards.count() <= 4
        seen.extend(cards.evaluate_all("cards => cards.map(card => card.dataset.game)"))
        for button in (previous, next_page):
            bounds = button.bounding_box()
            assert bounds and 0 <= bounds['y'] < bounds['y'] + bounds['height'] <= page.viewport_size['height']
        if next_page.is_disabled():
            break
        next_page.tap()
    assert len(seen) > 4 and len(set(seen)) == len(seen)
    last_page = page.locator('.ps-menu-page').inner_text()
    cards.first.tap()
    page.locator('.ps-footer').get_by_role('button', name='놀이 목록', exact=True).tap()
    assert page.locator('.ps-menu-page').inner_text() == last_page
    previous.tap()
    assert next_page.is_enabled()
    return set(seen)


def check_safety_games(page):
    base.find_play_school_game(page, 'parentphones').tap()
    mom = '01012345678'
    dad = '01087654321'
    target = page.locator('.phone-slot--current')
    assert not page.locator('.phone-form').count()
    assert not page.locator('.phone-piece').count()
    page.get_by_role('button', name='전화번호 설정', exact=True).tap()
    page.get_by_label('엄마 전화번호').fill('010')
    page.get_by_role('button', name='저장', exact=True).tap()
    assert '11자리' in page.locator('.phone-form [role=alert]').inner_text()
    page.get_by_label('엄마 전화번호').fill(mom)
    page.get_by_label('아빠 전화번호').fill(dad)
    page.get_by_role('button', name='저장', exact=True).tap()
    page.get_by_role('button', name='엄마', exact=True).tap()
    page.wait_for_function("window.spoken.at(-1) === '엄마 전화번호'")
    assert page.locator('.phone-guide').all_text_contents() == list(mom)
    assert page.locator('.phone-slot').all_text_contents() == [''] * 11
    assert page.locator('.phone-piece').all_text_contents() == list(mom)
    page.locator('.phone-piece--current').drag_to(page.locator('.phone-slot').last)
    assert page.locator('.phone-slot--filled').count() == 0
    for i, digit in enumerate(mom):
        assert page.locator('.phone-guide--current').inner_text() == digit
        assert page.locator('.phone-piece').all_text_contents() == list(mom[i:])
        page.locator('.phone-piece--current').drag_to(target)
        assert page.locator('.phone-slot--filled').count() == i + 1
    assert page.locator('.phone-board .safety-status').inner_text() == '엄마 전화번호는 몇 번이야?'
    mom_answer = '엄마 전화번호는 몇 번이야? 공 일 공, 일 이 삼 사, 오 육 칠 팔.'
    page.wait_for_function("answer => window.spoken.at(-1) === answer", arg=mom_answer)
    page.evaluate("window.spoken.length = 0")
    page.get_by_role('button', name='번호 듣기', exact=True).tap()
    page.wait_for_function("answer => window.spoken.at(-1) === answer", arg=mom_answer)
    page.get_by_role('button', name='다 했어요', exact=True).tap()
    page.get_by_role('button', name='한 번 더', exact=True).tap()
    page.get_by_role('button', name='아빠', exact=True).tap()
    page.wait_for_function("window.spoken.at(-1) === '아빠 전화번호'")
    assert page.locator('.phone-guide').all_text_contents() == list(dad)
    assert page.locator('.phone-piece').all_text_contents() == list(dad)
    for index, digit in enumerate(dad):
        assert page.locator('.phone-piece--current').inner_text() == digit
        page.locator('.phone-piece--current').drag_to(page.locator('.phone-guide--current'))
        assert page.locator('.phone-slot--filled').count() == index + 1
    assert page.locator('.phone-board .safety-status').inner_text() == '아빠 전화번호는 몇 번이야?'
    page.wait_for_function("window.spoken.at(-1) === '아빠 전화번호는 몇 번이야? 공 일 공, 팔 칠 육 오, 사 삼 이 일.'")
    assert page.evaluate("JSON.parse(localStorage.getItem('jaemin-parent-phones-v1'))") == {'mom': mom, 'dad': dad}
    page.locator('.ps-footer').get_by_role('button', name='놀이 목록', exact=True).tap()

    base.find_play_school_game(page, 'crosswalk').tap()
    board = page.locator('.cross-board')
    assert board.get_attribute('data-stage') == 'red'
    page.get_by_role('button', name='건너요', exact=True).tap()
    assert board.get_attribute('data-stage') == 'red'
    assert board.locator('.safety-status').inner_text() == '빨간불에는 멈춰요'
    page.get_by_role('button', name='멈춰요', exact=True).tap()
    page.locator('.cross-board[data-stage="waiting"]').wait_for()
    page.locator('.cross-board[data-stage="green"]').wait_for()
    page.get_by_role('button', name='건너요', exact=True).tap()
    page.locator('.cross-board[data-stage="crossing"]').wait_for()
    page.locator('.cross-board[data-stage="across"]').wait_for()
    assert board.locator('.safety-status').inner_text() == '안전하게 건넜어요!'
    page.locator('.ps-footer').get_by_role('button', name='놀이 목록', exact=True).tap()
    print('PASS: local phone setup, all 11 slots, red blocks crossing, and green animates', flush=True)


def main():
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(base.QuietHandler, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}/'
    output = ROOT / '_local/play-school'
    output.mkdir(parents=True, exist_ok=True)
    errors = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(channel='chrome', headless=True, timeout=20000)
            context = browser.new_context(viewport={'width': 1024, 'height': 768}, has_touch=True, service_workers='block')
            context.add_init_script(base.MOCK_SPEECH)
            page = context.new_page()
            page.set_default_timeout(10000)
            page.on('pageerror', lambda error: errors.append(str(error)))
            link_page = context.new_page()
            link_page.goto(url + '#phone-setup=01012345678.01087654321', wait_until='domcontentloaded', timeout=35000)
            link_page.wait_for_selector('.phone-board')
            assert link_page.evaluate('location.hash') == '#parent-phone-practice'
            assert link_page.locator('.phone-piece').all_text_contents() == list('01012345678')
            link_page.get_by_role('button', name='아빠', exact=True).tap()
            assert link_page.locator('.phone-piece').all_text_contents() == list('01087654321')
            link_page.evaluate("localStorage.removeItem('jaemin-parent-phones-v1')")
            link_page.close()
            page.goto(url, wait_until="domcontentloaded", timeout=35000)
            base.open_study_menu(page)
            page.get_by_text('재민이 놀이학교', exact=True).click()
            page.wait_for_selector('.ps-menu-grid')
            assert page.locator('.ps-game-card').count() == 4
            daily = check_menu_pages(page, '생활 놀이')
            all_games = check_menu_pages(page, '전체')
            assert {'kiosk', 'recycling', 'martcart', 'parentphones', 'crosswalk'} <= daily < all_games
            page.get_by_role('button', name='생활 놀이', exact=True).tap()
            assert page.locator('.ps-menu-prev').is_disabled()
            print('PASS: touch pagination, unique games, and returning to the same page', flush=True)
            check_safety_games(page)
            page.get_by_role('button', name='우리집 · 앱 공부', exact=True).tap()
            base.find_play_school_game(page, 'peoplenames').tap()
            friends = dict(zip(['geonmin', 'dongha', 'seungwoo', 'yunhee', 'harin'], ['건민', '동하', '승우', '윤희', '하린']))
            heard = set()
            for round_index in range(len(friends)):
                cards = page.locator('.ps-people-choice')
                assert cards.count() == 2
                assert all(text == '' for text in cards.all_text_contents())
                page.evaluate('window.spoken = []')
                page.get_by_role('button', name='이름 다시 듣기', exact=True).tap()
                page.wait_for_function('window.spoken.length > 0')
                name = page.evaluate('window.spoken.at(-1)')
                assert name in friends.values() and name not in heard
                heard.add(name)
                key = next(key for key, label in friends.items() if label == name)
                correct = page.locator(f'.ps-people-choice[data-choice="{key}"]')
                if round_index == 0:
                    page.locator(f'.ps-people-choice:not([data-choice="{key}"])').tap()
                    assert correct.evaluate("node => node.classList.contains('ps-hint')")
                correct.tap()
                assert page.locator('.ps-people-result h2').inner_text() == name
                page.locator('.ps-reward-actions .ps-primary').tap()
            assert page.locator('.ps-people-score').inner_text().endswith('4 / 5')
            page.get_by_text('이름별 결과', exact=True).tap()
            assert page.locator('.ps-people-review li').count() == 5
            assert page.locator('.ps-people-review li').filter(has_text='다시 연습').count() == 1
            page.get_by_role('button', name='한 번 더', exact=True).tap()
            page.get_by_role('button', name='가족', exact=True).tap()
            page.evaluate('window.spoken = []')
            page.get_by_role('button', name='이름 다시 듣기', exact=True).tap()
            page.wait_for_function('window.spoken.length > 0')
            assert page.evaluate('window.spoken.at(-1)') in ['홍재민', '김주리', '홍진혁']
            page.locator('.ps-footer').get_by_role('button', name='놀이 목록', exact=True).tap()
            print('PASS: friend and family name audio, unlabelled choices, retries and per-name outcomes', flush=True)
            page.get_by_role('button', name='먼저 해봐요', exact=True).click()
            assert page.locator('.ps-game-card').count() == 2
            page.locator('[data-game="carwash"]').click()
            page.locator('.wash-bay').click()
            assert page.locator('[data-wash-tool="sponge"]').is_visible()
            page.locator('[data-wash-tool="sponge"]').drag_to(page.locator('.wash-bay'))
            page.locator('[data-wash-tool="plant-sprayer"]').click()
            page.get_by_role('button', name='쉬어요', exact=True).click()
            page.get_by_role('button', name='이어서 할래요', exact=True).click()
            page.locator('.wash-bay').click()
            page.locator('[data-wash-tool="roll"]').drag_to(page.locator('.wash-bay'))
            assert page.locator('.wash-finished').is_visible()
            page.locator('.ps-footer').get_by_role('button', name='놀이 목록', exact=True).click()
            page.locator('[data-game="snackshop"]').click()
            page.locator('[data-shop-item="tart"]').click()
            page.locator('[data-shop-reset]').click()
            assert page.locator('[data-shop-order]').get_attribute('aria-disabled') == 'true'
            page.locator('[data-shop-item="milk"]').drag_to(page.locator('[data-shop-order]'))
            assert page.locator('[data-shop-receipt="milk"]').is_visible()
            page.wait_for_function("window.spoken.includes('우유 주세요')")
            page.get_by_role('button', name='다음', exact=True).click()
            page.locator('[data-shop-item="juice"]').click()
            page.locator('[data-shop-order]').click()
            assert page.locator('[data-shop-receipt="juice"]').is_visible()
            page.locator('.ps-footer').get_by_role('button', name='놀이 목록', exact=True).click()
            print('PASS: both starter games, wash stages, pause and resume, changing and voicing an order', flush=True)
            page.get_by_role('button', name='전체', exact=True).click()
            assert page.locator('.ps-game-card').count() == 4
            page.screenshot(path=str(output / 'menu-landscape.png'))

            def open_game(game):
                if not page.locator('.ps-menu-grid').count():
                    page.locator('.ps-footer').get_by_role('button', name='놀이 목록', exact=True).click()
                if not page.locator(f'[data-game="{game}"]').count():
                    page.get_by_role('button', name='전체', exact=True).click()
                base.find_play_school_game(page, game).click()

            open_game('match')
            assert page.locator('.ps-choice').count() == 2
            page.locator('[data-choice="toilet"]').drag_to(page.locator('.ps-drop-target').first)
            assert page.locator('[data-choice="juice"]').evaluate("node => node.classList.contains('ps-hint')")
            page.locator('[data-choice="toilet"]').drag_to(page.locator('.ps-drop-target').first)
            assert page.evaluate("JSON.parse(localStorage.getItem('jaemin-play-school-v1')).stats.match.help") == 1
            page.locator('[data-choice="juice"]').drag_to(page.locator('.ps-drop-target').first)
            page.screenshot(path=str(output / 'reward-landscape.png'))
            page.get_by_role('button', name='다음', exact=True).click()
            page.locator('[data-choice="toilet"]').drag_to(page.locator('.ps-drop-target').first)
            page.get_by_role('button', name='다음', exact=True).click()
            page.locator('[data-choice="juice"]').drag_to(page.locator('.ps-drop-target').first)
            page.get_by_role('button', name='다 했어요', exact=True).click()
            assert page.locator('.ps-complete').is_visible()
            stats = page.evaluate("JSON.parse(localStorage.getItem('jaemin-play-school-v1')).stats.match")
            assert stats == {'completed': 1, 'first': 2, 'help': 1}, stats
            print('PASS: familiar choices, gentle hints, three rounds and accurate saved counters', flush=True)

            open_game('drive')
            page.get_by_role('button', name='출발', exact=True).click()
            assert page.locator('.ps-road-car.is-driving').count() == 1
            page.wait_for_timeout(700)
            assert page.locator('.ps-reward-actions').count() == 1
            page.get_by_role('button', name='자동차 한 번 더', exact=True).click()
            assert page.locator('.ps-road-car.is-driving').count() == 1
            print('PASS: passing car can be replayed without timed questions', flush=True)

            open_game('listen')
            assert page.locator('.ps-target > img').count() == 0
            page.get_by_role('button', name='도와주세요', exact=True).click()
            assert page.locator('.ps-target > img').count() == 1
            page.get_by_role('button', name='쉬어요', exact=True).click()
            assert page.locator('.ps-rest').is_visible()
            page.get_by_role('button', name='이어서 할래요', exact=True).click()
            page.locator('[data-choice="juice"]').drag_to(page.locator('.ps-drop-target').first)
            print('PASS: listening, visual help, break and resume', flush=True)

            open_game('parking')
            page.screenshot(path=str(output / 'parking-landscape.png'))
            page.locator('.ps-park-car').drag_to(page.locator('[data-choice="red"]'))
            assert page.locator('.ps-reward-actions').count() == 1
            open_game('delivery')
            page.locator('[data-choice="juice"]').drag_to(page.locator('.ps-drop-target').first)
            assert page.locator('.ps-reward-actions').count() == 1
            open_game('count')
            page.locator('[data-choice="1"]').drag_to(page.locator('.ps-drop-target').first)
            assert page.locator('.ps-reward-actions').count() == 1
            print('PASS: parking, delivery and counting use drag-and-drop', flush=True)

            open_game('delivery')
            page.locator('[data-choice="juice"]').drag_to(page.locator('.ps-delivery-zone'))
            assert page.locator('.ps-reward-actions').count() == 1
            assert page.locator('.ps-drag-ghost').count() == 0
            open_game('parking')
            page.locator('.ps-park-car').drag_to(page.locator('[data-choice="red"]'))
            assert page.locator('.ps-reward-actions').count() == 1
            print('PASS: delivery and parking drag controls', flush=True)

            open_game('family')
            assert page.locator('[data-choice="me"] img').get_attribute('src') == page.evaluate('STUDY_SCREEN_MAP.playContent.family[0].image')
            assert page.locator('.ps-target > img').count() == 0
            page.locator('[data-choice="mom"]').drag_to(page.locator('.ps-drop-target').first)
            assert page.locator('.ps-target > img').count() == 1
            page.locator('[data-choice="me"]').drag_to(page.locator('.ps-drop-target').first)
            assert page.locator('.ps-reward-actions').count() == 1
            open_game('life')
            assert page.locator('.ps-target > img').get_attribute('src') == page.evaluate('STUDY_SCREEN_MAP.playContent.associations[0].cueImage')
            assert page.locator('[data-choice="toilet"] img').get_attribute('src') == page.evaluate('STUDY_SCREEN_MAP.playContent.associations[0].image')
            page.locator('[data-choice="toilet"]').drag_to(page.locator('.ps-drop-target').first)
            assert page.locator('.ps-reward-actions').count() == 1
            open_game('name')
            page.locator('[data-choice="hong"]').click()
            assert page.locator('.ps-name-slot.is-filled').count() == 0
            page.locator('[data-choice="hong"]').drag_to(page.locator('.ps-game-header'))
            assert page.locator('.ps-name-slot.is-filled').count() == 0
            touch = context.new_cdp_session(page)

            def touch_letter(cancel=False, exit_game=False):
                source = page.locator('[data-choice="hong"]').bounding_box()
                target = page.locator('.ps-name-slot.is-current').bounding_box()
                start = {'x': source['x'] + source['width'] / 2, 'y': source['y'] + source['height'] / 2}
                end = {'x': target['x'] + target['width'] / 2, 'y': target['y'] + target['height'] / 2}
                touch.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [dict(start, id=1)]})
                for step in range(1, 7):
                    point = {key: start[key] + (end[key] - start[key]) * step / 6 for key in ['x', 'y']}
                    touch.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [dict(point, id=1)]})
                assert page.locator('.ps-drag-ghost').count() == 1
                assert page.locator('.ps-drop-over').count() == 1
                if exit_game:
                    page.evaluate('homeBtn.click()')
                touch.send('Input.dispatchTouchEvent', {'type': 'touchCancel' if cancel else 'touchEnd', 'touchPoints': []})
                assert page.locator('.ps-drag-ghost').count() == 0
                assert page.locator('.ps-drop-over').count() == 0

            touch_letter(cancel=True)
            assert page.locator('.ps-name-slot.is-filled').count() == 0
            touch_letter(exit_game=True)
            assert page.evaluate('currentKey()') == 'main'
            base.open_study_menu(page)
            page.get_by_text('재민이 놀이학교', exact=True).click()
            page.wait_for_selector('.ps-menu-grid')
            open_game('name')
            touch_letter()
            assert page.locator('.ps-name-slot.is-filled').count() == 1
            open_game('name')
            print('PASS: touch drag/drop, hover, cancel, outside drop, tap rejection and exit cleanup', flush=True)
            for round_index in range(3):
                if round_index == 0:
                    page.locator('[data-choice="jae"]').drag_to(page.locator('.ps-drop-target').first)
                page.locator('[data-choice="hong"]').drag_to(page.locator('.ps-drop-target').first)
                assert page.locator('.ps-name-slot.is-filled').count() == 1
                page.get_by_role('button', name='쉬어요', exact=True).click()
                page.get_by_role('button', name='이어서 할래요', exact=True).click()
                assert page.locator('.ps-name-slot.is-filled').count() == 1
                page.locator('[data-choice="jae"]').drag_to(page.locator('.ps-drop-target').first)
                page.locator('[data-choice="min"]').drag_to(page.locator('.ps-drop-target').first)
                assert page.locator('.ps-reward-actions').count() == 1
                page.get_by_role('button', name='다 했어요' if round_index == 2 else '다음', exact=True).click()
            assert page.evaluate("JSON.parse(localStorage.getItem('jaemin-play-school-v1')).stats.name") == {'completed': 1, 'first': 2, 'help': 1}
            page.locator('.ps-footer').get_by_role('button', name='놀이 목록', exact=True).click()
            page.get_by_role('button', name='기존 앱 공부 열기', exact=True).click()
            page.wait_for_function("currentKey() === 'studyAppLearning'")
            assert page.evaluate('navStack.length') == 2
            base.open_study_menu(page)
            page.get_by_text('재민이 놀이학교', exact=True).click()
            page.wait_for_selector('.ps-menu-grid')
            open_game('name')
            for width, height in [(1024, 768), (768, 1024), (390, 844)]:
                page.set_viewport_size({'width': width, 'height': height})
                page.screenshot(path=str(output / f'name-{width}.png'))
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.set_viewport_size({'width': 1024, 'height': 768})
            print('PASS: existing family/photos/associations reused; name pieces, pause, records and app-study navigation', flush=True)

            page.locator('.ps-footer').get_by_role('button', name='놀이 목록', exact=True).click()
            page.locator('.ps-settings summary').click()
            page.get_by_label('고르는 그림 수').select_option('3')
            page.get_by_label('자동차 움직임').select_option('still')
            page.get_by_label('놀이 안내 음성').select_option('false')
            page.reload()
            base.open_study_menu(page)
            page.get_by_text('재민이 놀이학교', exact=True).click()
            page.wait_for_selector('.ps-menu-grid')
            open_game('listen')
            assert page.locator('.ps-choice').count() == 3
            assert page.locator('.ps-target > img').count() == 1
            page.locator('[data-choice="juice"]').drag_to(page.locator('.ps-drop-target').first)
            assert page.locator('.ps-road-car').evaluate("node => getComputedStyle(node).animationName") == 'none'
            print('PASS: caregiver choices persist; silent mode has a visual prompt; still mode stops motion', flush=True)

            open_game('music')
            assert page.locator('[data-instrument]').count() == 2
            page.locator('[data-instrument="piano"]').click()
            page.wait_for_selector('[data-instrument="piano"].ps-playing')
            page.get_by_role('button', name='다른 악기', exact=True).click()
            assert page.locator('[data-instrument="guitar"]').count() == 1
            page.locator('[data-instrument="guitar"]').click()
            page.wait_for_selector('.ps-playing')
            page.get_by_label('악기 소리 크기').fill('0.2')
            assert page.locator('.ps-playing').count() == 0
            page.get_by_role('button', name='쉬어요', exact=True).click()
            page.get_by_role('button', name='이어서 할래요', exact=True).click()
            assert page.locator('[data-instrument="guitar"]').count() == 1
            for width, height in [(1024, 768), (768, 1024), (390, 844)]:
                page.set_viewport_size({'width': width, 'height': height})
                page.screenshot(path=str(output / f'music-{width}.png'))
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            print('PASS: instrument free play, two large choices, volume, rest and responsive layouts', flush=True)

            for width, height in [(1024, 768), (768, 1024), (390, 844)]:
                page.set_viewport_size({'width': width, 'height': height})
                page.wait_for_timeout(250)
                open_game('match')
                page.screenshot(path=str(output / f'match-{width}.png'))
                assert page.locator('.ps-choice').count() == 3
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                page.locator('.ps-footer .ps-toilet').click()
                assert page.evaluate('currentKey()') == 'toilet'
                page.evaluate("while(navStack.length > 1) popScreen(); pushScreen('playSchoolHome', '놀이'); render();")
            print('PASS: landscape, portrait, small-screen layouts and always-available toilet navigation', flush=True)

            open_game('listen')
            page.evaluate("homeBtn.click(); window.spoken = []")
            page.wait_for_timeout(650)
            assert page.evaluate('window.spoken') == []
            assert page.evaluate('currentKey()') == 'main'
            assert not errors, errors
            print('PASS: exit cancels pending prompts; no browser errors', flush=True)
            browser.close()
    finally:
        server.shutdown()
        server.server_close()


if __name__ == '__main__':
    main()
