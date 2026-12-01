"""Check the name badge and car parking activities at iPad screen sizes."""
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


def main():
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(base.QuietHandler, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        with base.sync_playwright() as playwright:
            use_webkit = "--webkit" in sys.argv
            browser = playwright.webkit.launch() if use_webkit else playwright.chromium.launch(channel="chrome")
            context = browser.new_context(
                viewport={"width": 1024, "height": 768}, has_touch=True, service_workers="block"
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
            assert not errors, errors
            browser.close()
    finally:
        server.shutdown()
    print("PASS: study menus, touch taps, drag-and-drop, speech, reset and landscape/portrait layout")


if __name__ == "__main__":
    main()
