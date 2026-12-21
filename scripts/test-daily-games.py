"""Exercise the activities through the child's daily play-school menu."""
import importlib.util
import threading
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("app_tests", ROOT / "scripts/test-app.py")
base = importlib.util.module_from_spec(spec)
spec.loader.exec_module(base)
from playwright.sync_api import sync_playwright


def named(page, name):
    return page.get_by_role("button", name=name, exact=True)


def assert_photos(container):
    # Includes both individual food photos and the cropped household sticker sheets.
    sizes = container.locator("img, svg image").evaluate_all("""async nodes =>
      Promise.all(nodes.map(async node => {
        const img = new Image();
        img.src = node.getAttribute('src') || node.getAttribute('href');
        await img.decode();
        return img.naturalWidth;
      }))""")
    assert sizes and all(size > 0 for size in sizes), sizes


def order_meal(page):
    menu = page.locator(".pk-menu")
    menu.locator('[data-kiosk-meal="gimbap"]').tap()
    named(page, "다시 고르기").tap()
    previous = page.locator('[data-kiosk-page="previous"]')
    following = page.locator('[data-kiosk-page="next"]')
    assert previous.is_disabled()
    assert menu.locator('.pk-meal').count() == 3
    page.wait_for_function("""() => {
      const nav = document.querySelector('.pk-menu-nav');
      const edge = nav.closest('.play-school').getBoundingClientRect().bottom;
      return nav.getBoundingClientRect().bottom <= Math.min(innerHeight, edge);
    }""")
    seen = []
    while True:
        assert_photos(menu)
        cards = menu.locator('.pk-meal')
        seen.append(cards.evaluate_all("cards => cards.map(card => card.dataset.kioskMeal)"))
        if following.is_disabled():
            break
        following.tap()
    assert seen == [
        ['gimbap', 'tteokbokki', 'fishcake'],
        ['curry-rice', 'omurice', 'pork-cutlet'],
        ['jjajang-rice', 'jjajang-noodles', 'jjampong'],
        ['hamburger', 'pizza', 'fried-chicken'],
        ['sushi', 'udon'],
        ['corn'],
    ]
    last_page = page.locator('.pk-menu-page').inner_text()
    previous.tap()
    previous.tap()
    assert menu.locator('[data-kiosk-meal="hamburger"], [data-kiosk-meal="sushi"]').count()
    following.tap()
    following.tap()
    menu.locator('[data-kiosk-meal="corn"]').tap()
    named(page, "다시 고르기").tap()
    assert page.locator('.pk-menu-page').inner_text() == last_page
    previous.tap()
    previous.tap()
    menu.locator('[data-kiosk-meal="pizza"]').tap()
    assert page.locator('.pk-prompt').inner_text() == '피자를 주문할까요?'
    assert_photos(page.locator('.pk-review'))
    named(page, "음료 고르기").tap()
    assert_photos(menu)
    assert menu.locator('.pk-meal').evaluate_all("cards => cards.map(card => card.dataset.kioskDrink)") == ['water', 'juice', 'cola']
    menu.locator('[data-kiosk-drink="water"]').tap()
    review = page.locator('.pk-review')
    assert review.locator('.pk-total').inner_text() == '합계 13,000원'
    named(page, "음료 바꾸기").tap()
    named(page, "음료 없이 주문하기").tap()
    assert not review.locator('[data-kiosk-drink]').count()
    assert review.locator('.pk-total').inner_text() == '합계 12,000원'
    named(page, "음료 고르기").tap()
    menu.locator('[data-kiosk-drink="juice"]').tap()
    named(page, "카드로 결제하기").tap()
    reader = page.locator("[data-kiosk-reader]")
    reader.tap()
    assert reader.is_visible() and not page.locator(".pk-collect").count()
    assert page.locator('.pk-summary .pk-total').inner_text() == '합계 14,000원'
    page.locator("[data-kiosk-card]").drag_to(reader)
    page.locator('.pk-collect').tap()
    served = page.locator('[data-kiosk-step="served"]')
    assert served.locator('[data-kiosk-meal="pizza"]').is_visible()
    assert served.locator('[data-kiosk-drink="juice"]').is_visible()
    assert_photos(served)


def sentence_cards(page):
    board = page.locator('.sc-board')
    for noun, action, phrase in (
        ('clothes', 'wear', '옷을 입어요'),
        ('rice', 'eat', '밥을 먹어요'),
        ('juice', 'drink', '주스를 마셔요'),
    ):
        assert board.get_attribute('data-sentence-round') == noun
        assert_photos(board)
        picture = board.locator('.sc-noun img, .sc-noun svg image')
        source = picture.get_attribute('src') or picture.get_attribute('href')
        assert '/play_sentences/' not in source
        target = board.locator('.sc-target')
        if noun == 'clothes':
            board.locator('[data-sentence-verb="drink"]').drag_to(target)
            assert not page.locator('.ps-reward-actions').count()
        card = board.locator(f'[data-sentence-verb="{action}"]')
        if noun == 'rice':
            card.tap()
            target.tap()
        else:
            card.drag_to(target)
        assert board.get_by_role('heading', name=phrase, exact=True).is_visible()
        named(page, '문장 다시 듣기').tap()
        page.wait_for_function('phrase => window.spoken.at(-1) === phrase', arg=phrase)
        named(page, '다 했어요' if noun == 'juice' else '다음').tap()
    assert page.locator('.ps-complete').is_visible()


def food_sentence_cards(page):
    board = page.locator('.sc-board')
    pair = board.locator('.sc-pair')
    target = pair.locator('.sc-target')
    assert pair.locator(':scope > button').last.inner_text() == '먹어요'
    assert target.inner_text() == '음식 카드 놓기'
    assert board.locator('.sc-print-link').get_attribute('href').endswith('?set=food')
    assert_photos(board)
    for food, phrase in (('rice','밥을 먹어요'), ('banana','바나나를 먹어요'), ('tart','에그타르트를 먹어요')):
        selected = board.locator(f'[data-sentence-food="{food}"]')
        if food == 'banana':
            selected.tap()
            target.tap()
        else:
            selected.drag_to(target)
        assert board.get_by_role('heading', name=phrase, exact=True).is_visible()
        assert pair.locator(':scope > button').last.inner_text() == '먹어요'
        page.wait_for_function('phrase => window.spoken.at(-1) === phrase', arg=phrase)
        if food != 'tart':
            named(page, '다른 음식 고르기').tap()
            assert target.inner_text() == '음식 카드 놓기'
    named(page, '다 했어요').tap()
    assert page.locator('.ps-complete').is_visible()


def communication_board(page):
    board = page.locator('.cm-board')
    board.locator('[data-communication-action="eat"]').tap()
    assert named(page, '전달하기').is_disabled()
    board.locator('[data-communication-item="바나나"]').drag_to(board.locator('.cm-slot'))
    assert board.locator('.cm-phrase').inner_text() == '바나나를 먹고 싶어요'
    named(page, '전달하기').tap()
    assert board.get_attribute('data-communication-view') == 'delivered'
    page.wait_for_function("window.spoken.at(-1) === '바나나를 먹고 싶어요'")
    named(page, '새로 말하기').tap()
    board.locator('[data-communication-action="drink"]').tap()
    board.locator('[data-communication-item="물"]').tap()
    named(page, '전달하기').tap()
    assert board.locator('.cm-message').inner_text() == '물을 마시고 싶어요'
    named(page, '새로 말하기').tap()
    board.locator('[data-communication-action="go"]').tap()
    assert board.locator('.cm-strip .cm-action').inner_text() == '가다'
    for destination in ('학교', '산책', '마트', '빵가게', '커피숍'):
        assert board.locator(f'[data-communication-item="{destination}"]').is_visible()
    board.locator('[data-communication-item="산책"]').tap()
    named(page, '전달하기').tap()
    assert board.locator('.cm-message').inner_text() == '산책 가고 싶어요'
    named(page, '새로 말하기').tap()
    for action, card_label, choices, example, phrase in (
        ('wear', '입어요', ('옷', '팬티', '윗도리', '바지', '잠바', '잠옷'), '팬티', '팬티 입어요'),
        ('remove', '벗어요', ('옷', '팬티', '윗도리', '바지', '잠바', '잠옷'), '옷', '옷 벗어요'),
        ('ride', '타다', ('차', '버스', '자전거', '지하철', '기차'), '기차', '기차 타요'),
    ):
        board.locator(f'[data-communication-action="{action}"]').tap()
        assert board.locator('.cm-strip .cm-action').inner_text() == card_label
        assert tuple(board.locator('[data-communication-item]').evaluate_all(
            'cards => cards.map(card => card.dataset.communicationItem)'
        )) == choices
        assert_photos(board)
        board.locator(f'[data-communication-item="{example}"]').tap()
        named(page, '전달하기').tap()
        assert board.locator('.cm-message').inner_text() == phrase
        named(page, '새로 말하기').tap()
    named(page, '모든 사진').tap()
    categories = board.get_by_role('combobox', name='사진 카테고리')
    assert categories.locator('option').count() == page.evaluate(
        'PHOTO_AAC_SECTIONS.length + window.STICKER_BOOKS.length + 2'
    )
    categories.select_option('quick')
    board.locator('[data-communication-item="에그타르트"]').tap()
    named(page, '전달하기').tap()
    assert board.locator('.cm-message').inner_text() == '에그타르트 주세요'
    named(page, '새로 말하기').tap()
    assert board.locator('.cm-print').count() == 2


def life_associations(page):
    board = page.locator('.lp-associations')
    topics = board.locator('[data-prep-topic]')
    ids = []
    for index in range(3):
        assert_photos(board.locator('.lp-topics'))
        ids.extend(topics.evaluate_all("topics => topics.map(topic => topic.dataset.prepTopic)"))
        if index < 2:
            board.get_by_role('button', name='다음', exact=True).tap()
    assert len(ids) == len(set(ids)) == 13
    assert board.get_by_role('button', name='다음', exact=True).is_disabled()
    board.get_by_role('button', name='이전', exact=True).tap()
    board.get_by_role('button', name='이전', exact=True).tap()
    board.locator('[data-prep-topic="life-bathroom"]').tap()
    scene = board.locator('.lp-scene')
    wrong = board.locator('[data-prep-choice="wateringCan"], [data-prep-choice="tvRemote"], [data-prep-choice="bag"]').first
    wrong.drag_to(scene)
    assert not board.locator('.lp-picked').count()
    remaining = {'toothbrush', 'toothpaste', 'rinseCup'}
    while remaining:
        assert_photos(board)
        possible = ','.join(f'[data-prep-choice="{key}"]' for key in remaining)
        card = board.locator(possible).first
        remaining.remove(card.get_attribute('data-prep-choice'))
        if len(remaining) == 1:
            card.tap()
            scene.tap()
        else:
            card.drag_to(scene)
        assert board.locator('.lp-picked').count() == 3 - len(remaining)
    assert page.locator('.ps-reward-actions').is_visible()
    board.get_by_role('button', name='종류 바꾸기', exact=True).tap()
    board.locator('[data-prep-topic="life-bathroom"]').tap()
    assert board.get_attribute('data-prep-task') == 'life-bathroom-2'
    board.get_by_role('button', name='종류 바꾸기', exact=True).tap()


def serve_rice(page):
    board = page.locator('.kc-rice')

    def stage(number):
        page.locator(f'.kc-rice[data-kitchen-stage="{number}"]').wait_for()

    def transfer(tool, destination, tap=False):
        card = board.locator(f'[data-kitchen-tool="{tool}"]')
        target = board.locator(destination)
        if tap:
            card.tap()
            target.tap()
        else:
            card.drag_to(target)

    stage(0)
    assert board.locator('.kc-rice-cooker').is_visible()
    assert not board.locator('.kc-rice-cooker-open').count()
    board.locator('.kc-rice-lid').tap()
    stage(1)
    assert_photos(board)
    bowl = board.locator('[data-kitchen-tool="empty-bowl"]')
    assert board.locator('.kc-scene [data-kitchen-tool="empty-bowl"]').count() == 1
    bowl.drag_to(board.locator('.kc-heading'))
    assert bowl.is_visible()
    transfer('empty-bowl', '.kc-rice-left-hand')
    stage(2)
    assert board.locator('[data-rice-frame="holding-bowl"]').is_visible()
    counter_paddle = board.locator('.kc-rice-counter-paddle').bounding_box()
    transfer('paddle', '.kc-rice-right-hand', tap=True)
    stage(3)
    assert board.locator('[data-rice-frame="holding-both"]').is_visible()
    hand_paddle = board.locator('.kc-rice-hand-paddle[data-kitchen-tool="paddle"]').bounding_box()
    assert abs(counter_paddle['height'] - hand_paddle['height']) < 1
    assert abs(counter_paddle['width'] - hand_paddle['width']) < 1
    transfer('paddle', '.kc-rice-pot')
    stage(4)
    assert board.locator('[data-rice-frame="scooping"]').is_visible()
    transfer('paddle', '.kc-rice-bowl-target')
    stage(5)
    assert board.locator('[data-rice-frame="serving-bowl"]').is_visible()
    assert not board.locator('[data-rice-frame="dining"]').count()
    lid = board.locator('.kc-rice-lid').bounding_box()
    close = board.locator('.kc-rice-lid-destination').bounding_box()
    page.mouse.move(lid['x'] + lid['width'] / 2, lid['y'] + lid['height'] / 2)
    page.mouse.down()
    page.mouse.move(close['x'] + close['width'] / 2, close['y'] + close['height'] / 2, steps=10)
    page.mouse.up()
    stage(6)
    assert board.locator('[data-rice-frame="dining"]').is_visible()
    for index, item in enumerate(('bowl', 'soup', 'side-dishes', 'glass', 'spoon', 'chopsticks')):
        transfer(item, '.kc-target.kc-rice-place-' + item)
        stage(7 + index)
    assert board.locator('[data-rice-setting]').count() == 5
    assert board.locator('.kc-rice-place-spoon .kc-rice-utensil').evaluate(
        "art => new DOMMatrix(getComputedStyle(art).transform).d"
    ) == -1
    transfer('spoon', '.kc-rice-table-target')
    stage(13)
    assert board.locator('.kc-rice-loaded-spoon .kc-rice-grains').is_visible()
    transfer('spoon', '.kc-rice-mouth')
    board.locator('[data-rice-frame="eating-rice"]').evaluate('image => image.decode()')
    stage(14)
    assert board.locator('[data-rice-setting]').count() == 6
    for item in ('spoon', 'chopsticks'):
        assert board.locator(f'[data-rice-setting="{item}"]').evaluate(
            "art => new DOMMatrix(getComputedStyle(art).transform).d"
        ) == -1
    setting = {
        item: board.locator(f'[data-rice-setting="{item}"]').bounding_box()
        for item in ('bowl', 'soup', 'side-dishes', 'spoon', 'chopsticks')
    }
    assert setting['spoon']['x'] < setting['chopsticks']['x'] < setting['soup']['x'] < setting['side-dishes']['x'] < setting['bowl']['x']
    assert setting['side-dishes']['y'] > max(setting['bowl']['y'], setting['soup']['y'])
    assert_photos(board)
    assert page.locator('.ps-reward-actions').is_visible()


def christmas_cards(page):
    board = page.locator('.lp-christmas')
    topics = {
        'christmasTree': [
            ('christmas-tree-top', ['christmasStar']),
            ('christmas-tree-decorations', ['christmasBauble', 'christmasLights']),
            ('christmas-tree-gift', ['christmasGift', 'santaPerson']),
        ],
        'christmasSanta': [
            ('christmas-santa-hat', ['santaHat']),
            ('christmas-santa-sleigh', ['santaSleigh', 'rudolph']),
            ('christmas-santa-stocking', ['christmasStocking']),
        ],
    }
    for topic, rounds in topics.items():
        board.locator('.lp-topic').first.wait_for()
        assert board.locator('.lp-topic').count() == 2
        assert_photos(board.locator('.lp-topics'))
        board.locator(f'[data-prep-topic="{topic}"]').tap()
        for i, (task_id, solutions) in enumerate(rounds):
            assert board.get_attribute('data-prep-task') == task_id
            assert_photos(board)
            scene = board.locator('.lp-scene')
            if i == 0:
                wrong = board.locator(f'.lp-choice:not([data-prep-choice="{solutions[0]}"])').first
                wrong.drag_to(scene)
                assert not board.locator('.lp-picked').count()
            remaining = set(solutions)
            while remaining:
                options = ', '.join(f'[data-prep-choice="{key}"]' for key in remaining)
                card = board.locator(options).first
                remaining.remove(card.get_attribute('data-prep-choice'))
                card.drag_to(scene)
                assert board.locator('.lp-picked').count() == len(solutions) - len(remaining)
            assert not board.locator('.lp-choice').count()
            named(page, '다음' if i < 2 else '다 했어요').tap()
        if topic == 'christmasTree':
            named(page, '한 번 더').tap()
    assert page.locator('.ps-complete').is_visible()


def christmas_decoration(page):
    for mode, pieces in (
        ('tree', ['star', 'red-left', 'gold-right', 'bow', 'red-right', 'gold-left']),
        ('sleigh', ['santa', 'rudolph', 'basket']),
    ):
        page.locator(f'[data-christmas-mode="{mode}"]').tap()
        board = page.locator(f'.cd-board[data-decoration="{mode}"]')
        assert not board.locator('[data-placed]').count()
        for index, piece in enumerate(pieces):
            card = board.locator(f'[data-decoration-piece="{piece}"]')
            target = board.locator(f'[data-decoration-target="{piece}"]')
            assert_photos(board)
            if index == 0:
                card.drag_to(board.locator('.lp-heading'))
                assert card.is_visible()
            if piece == 'basket':
                card.tap()
                target.tap()
            else:
                card.drag_to(target)
            if mode != 'sleigh' or index < len(pieces) - 1:
                assert board.locator('[data-placed]').count() == index + 1
        assert board.get_by_text('메리 크리스마스!', exact=True).is_visible()
        assert not board.locator('[data-decoration-target]').count()
        if mode == 'sleigh':
            assert_photos(board)
            team = board.locator('[data-sleigh-team]')
            journey = board.locator('.cd-sleigh-journey')
            replay = named(page, '썰매 다시 출발')
            assert team.is_visible()
            assert replay.is_disabled()
            page.wait_for_function("""() => {
              const track = document.querySelector('.cd-sleigh-departing');
              const frame = track?.closest('.cd-scene').getBoundingClientRect();
              return frame && track.getBoundingClientRect().left > frame.right;
            }""")
            replay.tap()
            assert journey.locator('[data-sleigh-team]').is_visible()
            assert replay.is_disabled()
        named(page, '다 했어요').tap()
        assert page.locator('.ps-complete').is_visible()
        named(page, '한 번 더').tap()


def wash_dish(page):
    board = page.locator('.dw-board')

    def stage(name, frame):
        page.locator(f'.dw-board[data-dish-stage="{name}"] .dw-frame[data-frame="{frame}"]').wait_for()

    def transfer(tool, target, tap=False):
        source = board.locator(f'.dw-scene [data-dish-tool="{tool}"]')
        destination = board.locator(f'.dw-scene [data-dish-target="{target}"]')
        if tap:
            source.tap()
            destination.tap()
        else:
            source.drag_to(destination)

    def slide_faucet(distance, moves_lever=False):
        faucet = board.locator(".dw-scene [data-dish-faucet]").bounding_box()
        x = faucet["x"] + faucet["width"] / 2
        y = faucet["y"] + faucet["height"] / 2
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x, y + distance, steps=6)
        if moves_lever:
            lever = board.locator('.dw-faucet-lever, .dw-opening-lever')
            assert lever.is_visible()
            assert float(lever.evaluate("node => getComputedStyle(node).getPropertyValue('--dw-lever-travel')")) > .5
            if board.get_attribute('data-dish-stage') == 'close':
                assert board.locator('.dw-scene[data-reaching] .dw-tap-reach').count() == 1
        page.mouse.up()

    def scrub():
        surface = board.locator(".dw-rub-area").bounding_box()
        y = surface["y"] + surface["height"] / 2
        left = surface["x"] + surface["width"] * .15
        right = surface["x"] + surface["width"] * .84
        canvas = board.locator('.dw-foam')
        painted = "canvas => canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data.some(value => value > 0)"
        assert not canvas.evaluate(painted)
        page.mouse.click(left, y)
        assert not canvas.evaluate(painted)
        assert not named(page, "눌러서 거품 내기").count() and not named(page, "눌러서 닦기").count()
        page.mouse.move(left, y)
        page.mouse.down()
        hands = board.locator('.dw-rubbing-hands')
        assert hands.is_visible()
        before = hands.bounding_box()['x']
        assert_photos(board)
        page.mouse.move(right, y, steps=8)
        assert canvas.evaluate(painted)
        assert hands.bounding_box()['x'] > before
        for _ in range(4):
            page.mouse.move(left, y, steps=4)
            page.mouse.move(right, y, steps=4)
        page.mouse.up()

    stage('soap', 0)
    board.locator('.dw-frame').evaluate("""async node => {
      const image = new Image();
      image.src = getComputedStyle(node).backgroundImage.slice(5, -2);
      await image.decode();
      if (image.naturalWidth < 1000) throw Error('Expected the photo storyboard');
    }""")
    assert not board.locator('[data-dish-faucet]').count()
    assert not board.locator('.dw-actions [data-dish-tool]').count()
    assert not board.locator('[data-dish-pump], .dw-soap-liquid').count()
    transfer('sponge', 'dispenser')
    pump = board.locator('[data-dish-pump]')
    assert pump.is_visible()
    assert not board.locator('[data-dish-tool], .dw-soap-liquid').count()
    assert 'soap-sponge-under-pump.webp' in board.locator('.dw-frame').evaluate('node => node.style.backgroundImage')
    pump.tap()
    board.locator('.dw-soap-liquid').wait_for()
    stage('lather', 0)
    scrub()
    stage('scrub', 4)
    assert board.locator('.dw-step').inner_text() == '3 / 8'
    assert not board.locator('[data-dish-faucet], .dw-running-stream, .dw-water-motion').count()
    scrub_image = board.locator('.dw-frame[role="img"]').evaluate('node => node.style.backgroundImage')
    assert 'scrub-with-water-off.webp' in scrub_image
    scrub()
    stage('tap', 4)
    assert board.locator('.dw-step').inner_text() == '4 / 8'
    assert board.locator('.dw-frame[role="img"]').evaluate('node => node.style.backgroundImage') == scrub_image
    assert board.locator('img.dw-foam').is_visible()
    assert not board.locator('.dw-running-stream, .dw-water-motion').count()
    slide_faucet(25)
    stage('tap', 4)
    slide_faucet(-26, moves_lever=True)
    stage('tap', 3)
    assert board.locator('.dw-water-motion').is_visible()
    stage('soak', 4)
    assert board.locator('.dw-soak-stream').is_visible()
    assert not board.locator('[data-dish-target="rack"]').count()
    transfer('plate', 'basin')
    stage('soak', 5)
    assert board.locator('.dw-basin-ripple').is_visible()
    stage('rinse', 5)
    transfer('plate', 'rinse')
    stage('rinse', 6)
    assert board.get_attribute('data-dish-activity') == 'rinsing'
    assert board.locator('.dw-rinse-plate-motion').is_visible()
    assert not board.locator('[data-dish-target="rack"]').count()
    page.wait_for_timeout(1700)
    assert board.get_attribute('data-dish-activity') == 'rinsing'
    stage('dry', 6)
    assert not board.locator('[data-dish-faucet]').count()
    rack = board.locator('[data-dish-target="rack"]').bounding_box()
    background = board.locator('.dw-frame[role="img"]')
    source = background.evaluate('node => node.style.backgroundImage')
    assert 'dishwashing-motion-counter.webp' in source
    assert_photos(board)
    assert not board.locator('.dw-plate-in-rack').count()
    page.wait_for_timeout(1200)
    assert board.get_attribute('data-dish-stage') == 'dry'
    assert board.locator('[data-dish-tool="plate"], [data-dish-target="rack"]').count() == 2
    transfer('plate', 'rack')
    assert board.get_attribute('data-dish-activity') == 'rack-placed'
    assert board.locator('.dw-plate-in-rack').is_visible()
    assert 'reach-drying-rack.webp' in board.locator('.dw-rack-reach').evaluate('node => node.style.backgroundImage')
    page.wait_for_function("Number(getComputedStyle(document.querySelector('.dw-rack-reach')).opacity) > .8")
    assert not board.locator('[data-dish-faucet]').count()
    stage('close', 7)
    assert not board.locator('[data-dish-tool], [data-dish-target]').count()
    assert board.locator('.dw-running-stream').is_visible()
    assert background.evaluate('node => node.style.backgroundImage') == source
    assert board.locator('.dw-plate-in-rack').is_visible()
    faucet = board.locator('[data-dish-faucet]').bounding_box()
    plate = board.locator('.dw-plate-in-rack').bounding_box()
    assert faucet['x'] + faucet['width'] < rack['x']
    assert faucet['x'] + faucet['width'] < plate['x']
    slide_faucet(-26)
    stage('close', 7)
    slide_faucet(26, moves_lever=True)
    assert board.get_attribute('data-dish-activity') == 'closing'
    assert board.locator('.dw-droplets').count() == 1
    assert 'reach-faucet.webp' in board.locator('.dw-tap-reach').evaluate('node => node.style.backgroundImage')
    assert float(board.locator('.dw-tap-reach').evaluate('node => getComputedStyle(node).opacity')) > .8
    stage('done', 7)
    assert not board.locator('[data-dish-tool], [data-dish-faucet], .dw-running-stream').count()
    assert not board.locator('.dw-tap-reach, .dw-rack-reach').count()
    assert background.evaluate('node => node.style.backgroundImage') == source
    assert board.locator('.dw-plate-in-rack').is_visible()


def set_table(page):
    pieces = ["bowl", "soup", "side-dishes", "spoon", "chopsticks", "glass"]
    for index, piece in enumerate(pieces):
        tool = page.locator(f'[data-table-piece="{piece}"]')
        target = page.locator("button[data-slot]")
        assert page.locator(".hh-placed").count() == index
        if index % 2:
            tool.tap()
            target.tap()
        else:
            tool.drag_to(target)
    assert page.locator(".hh-placed").count() == len(pieces)
    assert_photos(page.locator(".hh-mat"))


def find_names(page):
    topics = ["devices", "appliances", "kitchen", "living", "bathroom", "bedroom"]
    assert_photos(page.locator(".hh-groups"))
    for topic in topics:
        page.locator(f'[data-word-group="{topic}"]').tap()
        choices = page.locator("[data-word-choice]")
        assert choices.count() == 3
        assert_photos(page.locator(".hh-word-choices"))
        if topic == "devices":
            ids = choices.evaluate_all("nodes => nodes.map(n => n.dataset.wordChoice)")
            assert set(ids) == {"phone", "laptop", "tablet"}, ids
        named(page, "종류 바꾸기").tap()

    for mode in ["이름 듣고 사진 찾기", "사진 보고 이름 고르기"]:
        named(page, mode).tap()
        page.locator('[data-word-group="devices"]').tap()
        target = page.locator("[data-word-target]").get_attribute("data-word-target")
        page.locator(f'[data-word-choice]:not([data-word-choice="{target}"])').first.tap()
        assert page.locator(".hh-word-status").inner_text()
        assert page.locator("[data-word-target]").get_attribute("data-word-target") == target
        if mode == "사진 보고 이름 고르기":
            named_option = page.locator(f'[data-word-choice="{target}"]').inner_text()
            named(page, named_option + " 이름 듣기").tap()
            page.wait_for_function("word => window.spoken.includes(word)", arg=named_option)
        else:
            named(page, "사진 힌트").tap()
        assert page.locator(".hh-word-cue").is_visible()
        page.locator(f'[data-word-choice="{target}"]').tap()
        assert page.locator(".hh-word-result").is_visible()
        if mode == "이름 듣고 사진 찾기":
            named(page, "다음").tap()
            named(page, "종류 바꾸기").tap()


def learn_yes_no(page):
    board = page.locator(".ox-game")
    yes = board.locator('[data-ox-answer="yes"]')
    no = board.locator('[data-ox-answer="no"]')
    assert yes.bounding_box()["x"] < no.bounding_box()["x"]
    no.tap()
    assert board.locator(".ox-stopped").is_visible()
    assert board.locator(".ps-road-car").count() == 0
    named(page, "다시 골라요").tap()
    yes.tap()
    assert board.locator(".ps-road-car.is-driving").is_visible()
    no.tap()
    assert board.locator(".ps-road-car").count() == 0
    assert not page.locator(".ps-reward-actions").count()
    named(page, "사진 오엑스 퀴즈").tap()
    no.tap()
    assert board.locator(".ox-status").inner_text() == "사진을 보고 다시 골라요"
    yes.tap()
    named(page, "다음").tap()
    no.tap()
    assert board.locator(".ox-heading").inner_text() == "아니에요. 리모컨이에요."
    named(page, "할래요·안 할래요").tap()
    assert board.locator(".ox-stopped").is_visible()
    assert not page.locator(".ps-reward-actions").count()


def ride_elevator(page):
    board = page.locator(".lift-board")
    assert board.get_attribute("data-lift-phase") == "call"
    assert board.locator("[data-lift-select]").count() == 0
    for start, goal, direction in [(1, 10, "up"), (10, 1, "down")]:
        wrong = "down" if direction == "up" else "up"
        board.locator(f'[data-lift-call="{wrong}"]').tap()
        assert board.get_attribute("data-lift-phase") == "call"
        assert board.locator(".lift-status").inner_text().endswith("버튼을 눌러요")
        board.locator(f'[data-lift-call="{direction}"]').tap()
        assert board.locator(".lift-open").count() == 1
        board.locator("[data-lift-enter]").tap()
        assert sorted(map(int, board.locator("[data-lift-select]").evaluate_all(
            "keys => keys.map(key => key.dataset.liftSelect)"))) == list(range(1, 11))
        board.locator("[data-lift-door=close]").tap()
        assert board.locator(".lift-open").count() == 0
        board.locator("[data-lift-door=open]").tap()
        assert board.locator(".lift-open").count() == 1
        board.locator(f'[data-lift-select="{start}"]').tap()
        assert board.locator(".lift-status").inner_text() == "갈 층을 다시 확인해요"
        chosen = board.locator(f'[data-lift-select="{goal}"]')
        chosen.tap()
        assert chosen.get_attribute("aria-pressed") == "true"
        board.locator("[data-lift-door=close]").tap()
        assert board.locator("[data-lift-door=open]").is_disabled()
        page.wait_for_selector(f'[data-lift-phase="arrive"] [data-lift-floor="{goal}"]')
        assert board.locator(".lift-open").count() == 1
        board.locator("[data-lift-exit]").tap()
        named(page, "다음").tap()
    board.locator(".lift-destination summary").tap()
    board.locator("select").select_option("2")
    board.locator("[data-lift-call=down]").tap()
    board.locator("[data-lift-enter]").wait_for()


def prepare_life_items(page):
    board = page.locator(".lp-board")
    scene = board.locator(".lp-scene")
    board.locator("[data-prep-topic=kitchen]").tap()
    assert board.get_attribute("data-prep-task") == "rice"
    assert scene.locator(".lp-slot:not(.lp-picked)").count() == 2
    wrong = board.locator(".lp-choice:not([data-prep-choice=paddle]):not([data-prep-choice=bowl])").first
    wrong.drag_to(scene.locator(".lp-slot").first)
    assert board.locator(".lp-picked").count() == 0
    assert wrong.get_attribute("aria-pressed") == "false"
    named(page, "사진 힌트").tap()
    assert board.locator(".lp-hint").count() == 2
    board.locator("[data-prep-choice=bowl]").tap()
    assert board.locator(".lp-picked").count() == 0
    scene.tap()
    assert board.locator(".lp-picked").count() == 1
    board.locator("[data-prep-choice=paddle]").drag_to(scene.locator(".lp-slot:not(.lp-picked)"))
    assert scene.locator(".lp-picked").count() == 2
    named(page, "다음").tap()
    assert board.get_attribute("data-prep-task") == "dishes"
    assert scene.locator(".lp-slot:not(.lp-picked)").count() == 3
    picked = []
    while board.locator(".lp-choice").count():
        tool = board.locator('.lp-choice:is([data-prep-choice=dishSoap],[data-prep-choice=sponge],[data-prep-choice=rubberGloves])').first
        target = scene.locator(".lp-slot:not(.lp-picked)").first
        picked.append(tool.inner_text())
        tool.drag_to(target)
        assert scene.locator(".lp-picked").all_inner_texts() == picked
        assert scene.locator(".lp-slot:not(.lp-picked)").count() == 3 - len(picked)
    assert scene.locator(".lp-count").inner_text() == "준비한 물건 3 / 3"
    named(page, "다음").tap()
    named(page, "종류 바꾸기").tap()
    board.locator("[data-prep-topic=weather]").tap()
    assert board.get_attribute("data-prep-task") == "hot"
    assert board.locator("[data-prep-choice=aircon]").is_visible()
    board.locator("[data-prep-choice=fan]").drag_to(scene)
    assert board.locator(".lp-picked").count() == 1
    named(page, "다 했어요").tap()
    named(page, "한 번 더").tap()
    named(page, "사진 AAC 퀴즈").tap()
    expected = page.evaluate("DATA.screens.photoAacHome.items.map(item => item.nav)")
    assert board.locator("[data-prep-topic]").evaluate_all("topics => topics.map(t => t.dataset.prepTopic)") == expected
    board.locator("[data-prep-topic=photoAacActions]").tap()
    assert board.get_attribute("data-prep-photo") == "0"
    named(page, "사진 힌트").tap()
    answer = board.locator(".lp-photo-hint").get_attribute("src")
    board.locator(f'.lp-choice:has(img[src="{answer}"])').tap()
    named(page, "다음").tap()
    assert board.get_attribute("data-prep-photo") == "1"
    named(page, "종류 바꾸기").tap()
    board.locator("[data-prep-topic=photoAacActions]").tap()
    assert board.get_attribute("data-prep-photo") == "1"
    named(page, "종류 바꾸기").tap()
    board.locator("[data-prep-topic=photoAacBirthday]").tap()
    named(page, "사진 힌트").tap()
    assert board.locator(".lp-photo-hint").get_attribute("src").endswith("birthday-celebration.webp")
    assert_photos(board)
    named(page, "종류 바꾸기").tap()
    named(page, "물건 준비하기").tap()
    board.locator("[data-prep-topic=celebration]").tap()
    scene = board.locator(".lp-scene")
    empty = scene.locator(".lp-slot:not(.lp-picked)")
    cue = scene.locator(".lp-cue")
    tray = scene.locator(".lp-tray")
    assert board.get_attribute("data-prep-task") == "birthday"
    assert empty.count() == 4
    cue_box, tray_box = cue.bounding_box(), tray.bounding_box()
    assert cue_box["x"] + cue_box["width"] <= tray_box["x"]
    assert empty.nth(0).bounding_box()["y"] == empty.nth(1).bounding_box()["y"]
    assert empty.nth(2).bounding_box()["y"] > empty.nth(0).bounding_box()["y"]
    for placed in range(1, 5):
        board.locator('[data-prep-choice^="birthday"]').first.drag_to(empty.first)
        assert scene.locator(".lp-picked").count() == placed
    assert scene.locator(".lp-count").inner_text() == "준비한 물건 4 / 4"
    assert cue.bounding_box()["height"] == cue_box["height"]
    assert_photos(scene)
    named(page, "다음").tap()
    assert board.get_attribute("data-prep-task") == "karaoke"
    board.locator("[data-prep-choice=microphone]").drag_to(empty)
    assert scene.locator(".lp-picked").inner_text() == "마이크"
    assert scene.locator(".lp-picked-art").bounding_box()["height"] >= 100
    assert_photos(scene)

    page.locator(".ps-footer").get_by_role("button", name="놀이 목록", exact=True).tap()
    base.find_play_school_game(page, "lifeprep").tap()
    board.locator("[data-prep-topic=outdoorWeather]").tap()
    for task, ids in [
        ("rain", ["umbrella"]), ("puddle", ["rainBoots"]),
        ("sunny", ["sunCap", "sunscreen"]), ("snow", ["gloves", "scarf"]),
    ]:
        assert board.get_attribute("data-prep-task") == task
        assert empty.count() == len(ids)
        choices = ",".join(f"[data-prep-choice={item}]" for item in ids)
        for _ in ids:
            board.locator(choices).first.drag_to(empty.first)
        assert scene.locator(".lp-picked").count() == len(ids)
        assert_photos(scene)
        if task == "sunny":
            named(page, "다 했어요").tap()
            named(page, "한 번 더").tap()
            board.locator("[data-prep-topic=outdoorWeather]").tap()
        elif task != "snow":
            named(page, "다음").tap()


def match_transport(page):
    board = page.locator(".lp-board")
    scene = board.locator(".lp-scene")
    empty = scene.locator(".lp-slot:not(.lp-picked)")
    groups = {
        "emergencyVehicles": {
            "police": ["policeStation"], "fire": ["fireStation", "firefighter"],
            "ambulance": ["patient", "hospital"],
        },
        "publicTransit": {
            "bus": ["transitCard", "fareReader", "stopButton", "busInterior"],
            "subway": ["subwayInterior", "subwayStation"],
        },
        "taxiAndPlane": {
            "taxi": ["taxiDriver"], "airplane": ["airport", "pilot"],
        },
    }
    for group, tasks in groups.items():
        board.locator(f"[data-prep-topic={group}]").tap()
        for index, (task, answers) in enumerate(tasks.items(), 1):
            assert board.get_attribute("data-prep-task") == task
            assert empty.count() == len(answers)
            wanted = ",".join(f"[data-prep-choice={answer}]" for answer in answers)
            if task == "bus":
                board.locator(f".lp-choice:not(:is({wanted}))").first.drag_to(empty.first)
                assert empty.count() == len(answers)
            for _ in answers:
                board.locator(wanted).first.drag_to(empty.first)
            assert scene.locator(".lp-count").inner_text() == f"찾은 사진 {len(answers)} / {len(answers)}"
            assert_photos(scene)
            if index < len(tasks):
                named(page, "다음").tap()
        if group != "taxiAndPlane":
            page.locator(".ps-footer").get_by_role("button", name="놀이 목록", exact=True).tap()
            base.find_play_school_game(page, "transportmatch").tap()
    assert page.evaluate("""() => Object.values(PHOTO_AAC_TRANSPORT)
        .every(card => DATA.screens.photoAacTransport.items.includes(card))""")


def drink_water(page):
    board = page.locator(".ws-board")
    release = named(page, "물방울 출수 버튼")
    base_target = board.locator(".ws-cup-target")
    receiver = board.locator(".ws-receiver")
    empty_cup = board.locator(".ws-empty-cup")
    assert release.is_disabled()
    base_target.tap()
    empty_cup.drag_to(receiver)
    assert board.get_attribute("data-water-phase") == "place"
    empty_cup.drag_to(base_target)
    assert release.is_enabled()
    assert board.locator(".ws-docked-cup").is_visible()
    release.tap()
    assert board.get_attribute("data-water-phase") == "filling"
    assert board.locator(".ws-stream").is_visible()
    assert board.locator(".ws-cup-water").evaluate("water => getComputedStyle(water).animationName") == "ws-rise"
    page.evaluate("render()")  # The animation must finish even if the tablet redraws the scene.
    full_cup = board.locator(".ws-full-cup")
    full_cup.wait_for()
    assert board.locator(".ws-stream").count() == 0
    full_cup.drag_to(board.locator(".ws-hand-target"))
    assert board.get_attribute("data-water-phase") == "drinking"
    assert board.locator(".ws-transfer").is_visible()
    page.locator('.ws-board[data-water-phase="complete"]').wait_for()
    assert board.locator(".ws-drinking").evaluate("photo => getComputedStyle(photo).opacity") == "1"
    assert_photos(board)
    page.locator(".ps-reward-actions").get_by_role("button", name="다 했어요", exact=True).tap()
    named(page, "한 번 더").tap()
    assert board.get_attribute("data-water-phase") == "place"

    # A child can select the cup with two taps if dragging is tiring.
    empty_cup.tap()
    assert base_target.evaluate("target => target.classList.contains('ws-tap-ready')")
    base_target.tap()
    release.tap()
    full_cup.wait_for()
    full_cup.tap()
    board.locator(".ws-hand-target").tap()
    page.locator('.ws-board[data-water-phase="complete"]').wait_for()


def fry_egg(page, utensil="fork"):
    board = page.locator(".kc-fry")
    knob = board.locator(".kc-knob")
    tool = lambda name: board.locator(f'[data-kitchen-tool="{name}"]')
    assert knob.is_disabled()
    tool("pan").drag_to(board.locator(".kc-burner-target"))
    knob.tap()
    assert board.locator(".kc-flame").is_visible()
    tool("oil").drag_to(board.locator(".kc-pan-target"))
    assert board.get_attribute("data-kitchen-motion") == "oil"
    tool("egg").wait_for()
    tool("egg").tap()
    board.locator(".kc-pan-target").tap()
    assert board.locator(".kc-shells").is_visible()
    tool("turner").wait_for()
    tool("turner").drag_to(board.locator(".kc-pan-target"))
    assert board.locator(".kc-turner-flip").is_visible()
    page.evaluate("render()")
    named(page, "가스레인지 불 끄기").tap()
    assert board.get_attribute("data-kitchen-stage") == "6"
    assert board.locator(".kc-flame").count() == 0
    assert board.locator(".kc-serving-plate").is_visible()
    assert not board.locator(".kc-plated-egg").count()
    assert not page.locator(".ps-reward-actions").count()
    tool("fried-egg").drag_to(board.locator(".kc-plate-target"))
    board.locator(".kc-meal-egg").wait_for()
    assert tool("spoon").is_visible() and tool("fork").is_visible()
    assert not page.locator(".ps-reward-actions").count()
    tool(utensil).drag_to(board.locator(".kc-scoop-target"))
    assert board.locator(".kc-fed-tool").count() == 1
    assert tool(utensil).locator(".kc-egg-bite").is_visible()
    assert_photos(board)
    tool(utensil).drag_to(board.locator(".kc-mouth-target"))
    assert board.locator(".kc-feeding-path").is_visible()
    page.locator(".ps-reward-actions").wait_for()
    assert board.get_attribute("data-kitchen-stage") == "9"
    assert board.locator(".kc-meal-egg--tasted").is_visible()
    assert not board.locator(".kc-cooked-egg").count()
    assert_photos(board)


def blend_fruit(page):
    board = page.locator(".kc-blend")
    power = board.locator(".kc-power")
    target = board.locator(".kc-jar-target")
    tool = lambda name: board.locator(f'[data-kitchen-tool="{name}"]')
    page.evaluate("""() => {
        window.blenderSoundRequested = 0;
        const play = HTMLMediaElement.prototype.play;
        HTMLMediaElement.prototype.play = function (...args) {
            if (this.src.endsWith('/blender-motor.wav')) window.blenderSoundRequested++;
            return play.apply(this, args);
        };
    }""")
    for round_number, fruit in enumerate(("strawberry", "banana"), 1):
        assert named(page, "딸기").is_visible() and named(page, "바나나").is_visible()
        named(page, "바나나" if fruit == "banana" else "딸기").tap()
        peel = named(page, "바나나 껍질 벗기기")
        if fruit == "banana":
            assert peel.is_visible() and not target.count()
            assert_photos(board)
            peel.tap()
            assert board.get_attribute("data-kitchen-motion") == "peel"
            assert board.locator(".kc-prep-photo").get_attribute("src").endswith("peeled-banana.webp")
            tool(fruit).wait_for()
            assert tool(fruit).locator("img").get_attribute("src").endswith("peeled-banana.webp")
        else:
            assert not peel.count()
        assert power.is_disabled()
        tool(fruit).drag_to(target)
        tool("milk").wait_for()
        tool("milk").tap()
        target.tap()
        named(page, "믹서기 뚜껑 닫기").tap()
        power.tap()
        assert board.get_attribute("data-kitchen-motion") == "blend"
        assert page.evaluate("window.blenderSoundRequested") == round_number
        assert board.locator(".kc-jar-juice").is_visible()
        jug = tool("jug")
        jug.wait_for()
        jug.drag_to(board.locator(".kc-empty-cup-target"))
        assert board.locator(".kc-pour-stream").is_visible()
        tool("juice").wait_for()
        tool("juice").drag_to(board.locator(".kc-hand-target"))
        assert board.locator(".kc-sip-cup").is_visible()
        board.locator(".kc-sipping").wait_for()
        page.locator(".kc-blend-finished").wait_for()
        assert board.locator(".kc-sipping").get_attribute("src").endswith(f"drink-{fruit}.png")
        assert_photos(board)
        if fruit == "strawberry":
            page.locator(".ps-reward-actions button").tap()
            named(page, "한 번 더").tap()


def match_vehicle_numbers(page):
    board = page.locator(".vn-board")
    target = board.locator(".vn-slot--current")
    slots = board.locator(".vn-slot")
    routes = page.get_by_label("버스 번호")

    def finish(number, tap=False):
        letters = list(number.replace(" ", ""))
        is_bus = board.get_attribute("data-vehicle") == "bus"
        assert slots.all_text_contents() == letters
        for index, letter in enumerate(letters):
            assert target.get_attribute("data-index") == str(index)
            assert not board.locator(".vn-vehicle--leaving").count()
            if is_bus:
                assert sorted(board.locator(".vn-card").all_text_contents()) == sorted(letters[index:])
            correct = board.locator(f'.vn-card[data-number="{letter}"]').first
            if tap:
                correct.tap()
                target.tap()
            else:
                correct.drag_to(target)
            assert board.locator(".vn-slot--filled").count() == index + 1
        assert board.locator(".vn-vehicle--leaving").is_visible()
        page.evaluate("render()")
        page.locator(".ps-reward-actions").wait_for()

    def replay():
        page.locator(".ps-reward-actions button").tap()
        named(page, "한 번 더").tap()

    named(page, "번호 듣기").tap()
    page.wait_for_function("window.spoken.some(text => text.startsWith('칠 칠 일 일'))")
    expected_routes = {
        "7711": ("bus-7711.jpg", "green"),
        "171": ("bus-171.jpg", "blue"),
        "172": ("bus.png", "blue"),
        "7016": ("bus-7016.jpg", "green"),
        "마포08": ("bus-mapo08.jpg", "green"),
        "673": ("bus-673.jpg", "blue"),
    }
    assert routes.locator("option").all_text_contents() == list(expected_routes)
    assert_photos(board)
    board.locator('.vn-card[data-number="7"]').first.drag_to(slots.last)
    assert board.locator(".vn-slot--filled").count() == 0
    board.locator('.vn-card[data-number="1"]').first.drag_to(target)
    assert board.locator(".vn-hint").inner_text() == "번호를 다시 비교해 봐요"
    assert board.locator(".vn-slot--filled").count() == 0
    for number, (image, color) in expected_routes.items():
        routes.select_option(number)
        assert board.get_attribute("data-route") == number
        assert board.locator(".vn-photo").get_attribute("src").endswith("/" + image)
        assert board.locator(".vn-vehicle").get_attribute("data-color") == color
        assert_photos(board)
        finish(number)
        replay()

    # A number saved by the previous version must not override the fixed plate.
    page.evaluate("""localStorage.setItem('jaemin-vehicle-practice-numbers-v1',
        JSON.stringify({dad:'58나 4012',taxi:'8034'}))""")
    named(page, "아빠 차").tap()
    finish("12구 4561")
    replay()
    named(page, "택시").tap()
    previous = board.locator(".vn-wanted").inner_text()
    named(page, "새 택시 번호").tap()
    random_number = board.locator(".vn-wanted").inner_text()
    assert len(random_number) == 4 and random_number.isascii() and random_number.isdecimal()
    assert random_number != previous
    finish(random_number, tap=True)


def water_plant(page):
    board = page.locator(".kc-water-plant")
    can = board.locator('[data-kitchen-tool="watering-can"]')
    to_sink = board.locator(".kc-watering-sink-target")
    to_pot = board.locator(".kc-watering-pot-target")
    assert_photos(board)
    assert not to_pot.count()
    can.drag_to(to_sink)
    board.locator(".kc-watering-faucet").tap()
    assert board.locator(".kc-watering-stream--fill").is_visible()
    assert not to_pot.count()
    to_pot.wait_for()
    to_pot.tap()
    assert board.get_attribute("data-kitchen-stage") == "2"
    can.tap()
    to_pot.tap()
    assert board.locator(".kc-watering-stream--pour path").count() == 3
    page.evaluate("render()")
    page.locator(".ps-reward-actions").wait_for()
    assert board.get_attribute("data-kitchen-stage") == "3"
    assert not board.locator(".kc-watering-stream").count()
    assert_photos(board)


def sort_recycling(page):
    game = page.locator(".recycling-game--materials")
    source = game.locator(".recycling-object")
    bins = game.locator(".recycling-bin")
    expected = ["paper", "can", "vinyl", "foam", "glass"]
    assert bins.evaluate_all("nodes => nodes.map(bin => bin.dataset.kind)") == expected
    assert_photos(game)
    assert bins.locator(".recycling-bin-body > img.recycling-bin-photo").count() == 5
    assert bins.locator(".recycling-bin-sticker > .recycling-bin-image").count() == 5
    first = source.get_attribute("data-kind")
    wrong = game.locator(f".recycling-bin:not([data-kind='{first}'])").first
    wrong.tap()
    assert source.get_attribute("data-kind") == first
    source.drag_to(wrong)
    assert "다른 통" in game.get_by_role("status").inner_text()
    assert source.get_attribute("data-kind") == first

    seen = []
    for index in range(5):
        kind = source.get_attribute("data-kind")
        seen.append(kind)
        target = bins.and_(game.locator(f'[data-kind="{kind}"]'))
        if index == 1:
            source.tap()
            assert source.get_attribute("aria-pressed") == "true"
            target.tap()
        else:
            source.drag_to(target)
        assert target.evaluate("bin => bin.classList.contains('is-correct')")
        assert target.locator(".recycling-bin-body > .recycling-drop-photo").count() == 1
        if index < 4:
            game.locator(".recycling-status").get_by_text(f"{index + 2} / 5", exact=True).wait_for()
    assert set(seen) == set(expected)
    assert game.locator(".recycling-complete-score").inner_text() == "5개를 맞췄어요"
    named(page, "처음부터 다시").tap()
    assert source.is_visible()


def shop_mart(page):
    cart = page.locator(".mart-cart-cart")
    assert page.locator(".mart-cart-round").inner_text() == "1/4"
    for product in ("plain-milk", "water", "apple"):
        food = page.locator(f'.mart-cart-item[data-id="fridge-{product}"]')
        assert_photos(food)
        food.drag_to(cart)
        assert page.locator(".mart-cart-mini svg image").is_visible()
        page.locator(".mart-cart-mini").wait_for(state="detached")
    page.locator(".mart-cart-card").drag_to(page.locator(".mart-cart-terminal"))
    assert page.locator(".mart-cart-complete-score").inner_text() == "3개를 사고 계산했어요"
    named(page, "계속 장보기").tap()
    assert page.locator(".mart-cart-speech").inner_text().endswith("달걀을 주세요")
    named(page, "뒤로").tap()


def main():
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(base.QuietHandler, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(channel="chrome", headless=True)
            context = browser.new_context(viewport={"width": 1024, "height": 768}, has_touch=True, service_workers="block")
            context.add_init_script(base.MOCK_SPEECH)
            page = context.new_page()
            page.set_default_timeout(10000)
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(f"http://127.0.0.1:{server.server_port}/")
            base.open_study_menu(page)
            page.get_by_text("재민이 놀이학교", exact=True).tap()
            named(page, "우리집 · 앱 공부").tap()
            for game, check in (("photosentences", sentence_cards), ("symbolsentences", food_sentence_cards),
                                ("communication", communication_board)):
                base.find_play_school_game(page, game).tap()
                check(page)
                page.locator(".ps-footer").get_by_role("button", name="놀이 목록", exact=True).tap()
                print("PASS: " + game, flush=True)
            base.find_play_school_game(page, "life").tap()
            life_associations(page)
            page.locator(".ps-footer").get_by_role("button", name="놀이 목록", exact=True).tap()
            print("PASS: life association categories, matching, and saved progress", flush=True)
            named(page, "생활 놀이").tap()
            page.locator(".ps-settings summary").click()
            page.get_by_label("고르는 그림 수").select_option("3")
            page.locator(".ps-settings summary").click()
            games = [("christmas", christmas_decoration), ("christmas", christmas_cards),
                     ("kiosk", order_meal), ("dishwash", wash_dish), ("watersteps", drink_water),
                     ("fryegg", fry_egg), ("riceserving", serve_rice), ("fruitblend", blend_fruit), ("waterplant", water_plant),
                     ("tablesetting", set_table),
                     ("objectnames", find_names), ("yesno", learn_yes_no), ("elevator", ride_elevator),
                     ("lifeprep", prepare_life_items), ("transportmatch", match_transport),
                     ("vehiclenumbers", match_vehicle_numbers)]
            for game, check in games:
                base.find_play_school_game(page, game).tap()
                check(page)
                page.locator(".ps-footer").get_by_role("button", name="놀이 목록", exact=True).tap()
                assert named(page, "생활 놀이").get_attribute("aria-pressed") == "true"
                print("PASS: " + game, flush=True)
            base.find_play_school_game(page, "martcart").tap()
            shop_mart(page)
            assert named(page, "생활 놀이").get_attribute("aria-pressed") == "true"
            print("PASS: mart cart, checkout, continue and return to play school", flush=True)
            base.find_play_school_game(page, "recycling").tap()
            sort_recycling(page)
            page.locator("#backButton").tap()
            assert page.locator("[data-game=recycling]").is_visible()
            base.go(page, "studyRecyclingGame")
            page.locator('.recycling-bin[data-kind="plastic"]').wait_for()
            legacy = page.locator(".recycling-object")
            kind = legacy.get_attribute("data-kind")
            legacy.drag_to(page.locator(f'.recycling-bin[data-kind="{kind}"]'))
            page.locator(".recycling-status").get_by_text("미션 2/10", exact=True).wait_for()
            print("PASS: five recycling materials, tap alternative, restart and previous game", flush=True)
            assert not errors, errors
            browser.close()
    finally:
        server.shutdown()


if __name__ == "__main__":
    main()
