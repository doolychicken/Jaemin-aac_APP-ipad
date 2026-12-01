"""Check the name badge, car parking and today calendar at iPad screen sizes."""
from datetime import datetime, timezone
from functools import partial
from http.server import ThreadingHTTPServer
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import sys
import threading

ROOT = Path(__file__).resolve().parents[1]
spec = spec_from_file_location("test_app", ROOT / "scripts/test-app.py")
base = module_from_spec(spec)
spec.loader.exec_module(base)


def drag(page, piece, target):
    start = piece.bounding_box()
    end = target.bounding_box()
    page.mouse.move(start["x"] + start["width"] / 2, start["y"] + start["height"] / 2)
    page.mouse.down()
    page.mouse.move(end["x"] + end["width"] / 2, end["y"] + end["height"] / 2, steps=10)
    page.mouse.up()


def check_layout(page, width, height):
    size = {"width": width, "height": height}
    if page.viewport_size != size:
        revision = page.evaluate("renderRevision")
        page.set_viewport_size(size)
        page.wait_for_function("revision => renderRevision > revision", arg=revision)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.wait_for_function("""height => {
        const controls = [...document.querySelectorAll('.study-play img, .study-play button, .study-play__bay')];
        return controls.length > 0 && controls.every(control => {
            const box = control.getBoundingClientRect();
            return box.height > 0 && box.top >= 0 && box.bottom <= height
                && (!(control instanceof HTMLImageElement) || (control.complete && control.naturalWidth > 0));
        });
    }""", arg=height, timeout=5000)


def check_calendar(page):
    # This instant is Feb 28 in the test browser's timezone and Feb 29 in Korea.
    page.clock.set_fixed_time(datetime(2028, 2, 28, 15, 15, tzinfo=timezone.utc))
    base.go(page, "studyAppLearning")
    base.tile(page, "날짜").tap()
    menu = page.locator(".date-mode-select")
    menu.get_by_text("한 장씩 하기", exact=True).wait_for()
    menu.get_by_text("오늘 달력", exact=True).tap()
    activity = page.locator(".study-play--calendar")
    activity.wait_for()
    target = activity.locator(".study-play__date-target")
    choices = activity.locator(".study-play__date-piece")
    chosen = activity.locator(".study-play__date-marker.is-filled strong")
    check_layout(page, 1024, 768)
    choices.get_by_text("2027년", exact=True).tap()
    assert chosen.count() == 0
    assert "같은 카드" in activity.get_by_role("status").inner_text()
    drag(page, choices.get_by_text("2028년", exact=True), target)
    assert chosen.all_text_contents() == ["2028년"]
    check_layout(page, 768, 1024)
    for answer in ("2월", "29일", "화요일"):
        choices.get_by_text(answer, exact=True).tap()
    assert chosen.all_text_contents() == ["2028년", "2월", "29일", "화요일"]
    assert activity.locator(".study-play__day").count() == 29
    assert activity.locator("[aria-current=date]").inner_text() == "29"
    assert activity.locator("[aria-current=date]").evaluate("cell => [...cell.parentNode.children].indexOf(cell) % 7") == 2
    sentence = "오늘은 2028년 2월 29일 화요일입니다."
    assert page.evaluate("window.spoken.at(-1)") == sentence
    activity.get_by_role("button", name="오늘 날짜 듣기").tap()
    assert page.evaluate("window.spoken.at(-1)") == sentence
    check_layout(page, 1024, 768)
    page.clock.set_fixed_time(datetime(2028, 2, 29, 15, 0, tzinfo=timezone.utc))
    activity.get_by_role("button", name="다시 하기").tap()
    for answer in ("2028년", "3월", "1일", "수요일"):
        choices.get_by_text(answer, exact=True).tap()
    assert activity.locator(".study-play__day").count() == 31
    assert activity.locator("[aria-current=date]").inner_text() == "1"
    page.locator("#backButton").tap()
    assert menu.get_by_text("한 장씩 하기", exact=True).is_visible()


def main():
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(base.QuietHandler, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        with base.sync_playwright() as playwright:
            use_webkit = "--webkit" in sys.argv
            browser = playwright.webkit.launch() if use_webkit else playwright.chromium.launch(channel="chrome")
            context = browser.new_context(
                viewport={"width": 1024, "height": 768}, has_touch=True, service_workers="block",
                timezone_id="America/Los_Angeles"
            )
            context.add_init_script(base.MOCK_SPEECH)
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(f"http://127.0.0.1:{server.server_port}/")
            base.go(page, "studyNames")
            assert base.tile(page, "홍재민 버전1").is_visible()
            base.tile(page, "이름표 만들기").tap()
            activity = page.locator(".study-play")
            activity.wait_for()
            check_layout(page, 1024, 768)
            letters = activity.locator(".study-play__syllable")
            current = activity.locator(".study-play__next")
            letters.get_by_text("김", exact=True).tap()
            assert activity.locator(".study-play__placed").count() == 0
            assert "홍" in activity.get_by_role("status").inner_text()
            drag(page, letters.get_by_text("홍", exact=True), current)
            assert activity.locator(".study-play__placed").count() == 1
            check_layout(page, 768, 1024)
            for letter in "재민":
                letters.get_by_text(letter, exact=True).tap()
            assert activity.locator(".study-play__placed").all_text_contents() == list("홍재민")
            assert page.evaluate("window.spoken.at(-1)") == "내 이름은 홍재민이야"
            activity.get_by_role("button", name="다시 하기").tap()
            assert current.inner_text() == "홍"
            for relation, name, ending in [("아빠", "홍진혁", "이야"), ("엄마", "김주리", "야")]:
                activity.get_by_role("button", name=relation, exact=True).tap()
                for letter in name:
                    letters.get_by_text(letter, exact=True).tap()
                assert activity.locator(".study-play__placed").all_text_contents() == list(name)
                assert page.evaluate("window.spoken.at(-1)") == f"{relation} 이름은 {name}{ending}"

            base.go(page, "studyNumbers")
            assert base.tile(page, "숫자 퍼즐").is_visible()
            base.tile(page, "자동차 주차장").tap()
            activity.locator(".study-play__number").wait_for()
            check_layout(page, 1024, 768)
            assert activity.get_by_role("button", name="1~3").get_attribute("aria-pressed") == "true"
            car = activity.get_by_role("button", name="자동차 한 대 주차하기")
            bays = activity.locator(".study-play__bay")
            park_count = activity.locator(".study-play__parked").count
            drag(page, car, activity.locator(".study-play__number"))
            assert park_count() == 0
            drag(page, car, bays.first)
            assert park_count() == 1
            activity.get_by_role("button", name="다음 숫자").tap()
            drag(page, car, bays.nth(1))
            assert "study-play__parked" in bays.nth(1).get_attribute("class")
            check_layout(page, 768, 1024)
            car.tap()
            assert park_count() == 2
            assert page.evaluate("window.spoken.at(-1)") == "두 대 주차했어요"
            activity.get_by_role("button", name="1~5").tap()
            for number in range(1, 6):
                assert bays.count() == number
                for _ in range(number):
                    car.tap()
                assert park_count() == number
                if number < 5:
                    activity.get_by_role("button", name="다음 숫자").tap()
            check_layout(page, 1024, 768)
            assert page.evaluate("window.spoken.at(-1)") == "다섯 대 주차했어요"
            activity.get_by_role("button", name="다시 하기").tap()
            assert bays.count() == 1 and park_count() == 0
            check_calendar(page)
            assert not errors, errors
            browser.close()
    finally:
        server.shutdown()
    print("PASS: study menus, touch and drag, speech, tablet layout, and Seoul date across leap day")


if __name__ == "__main__":
    main()
