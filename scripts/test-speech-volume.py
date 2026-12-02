"""Measure the audio graph used when real Quick Talk cards are pressed."""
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

CAPTURE = """(() => {
  if (typeof AudioNode === 'undefined') return;
  const connect = AudioNode.prototype.connect;
  const start = AudioBufferSourceNode.prototype.start;
  AudioNode.prototype.connect = function (destination, ...args) {
    if (this instanceof AudioBufferSourceNode && destination instanceof WaveShaperNode) {
      this.speechOutput = destination;
    }
    return connect.call(this, destination, ...args);
  };
  AudioBufferSourceNode.prototype.start = function (...args) {
    if (args.length === 3 && this.speechOutput) {
      window.lastSpeech = {
        buffer: this.buffer, offset: args[1], duration: args[2], output: this.speechOutput
      };
    }
    return start.apply(this, args);
  };
})();"""

MEASURE = """async () => {
  const { buffer, offset, duration, output } = window.lastSpeech;
  const rate = buffer.sampleRate;
  const frames = Math.round(duration * rate);
  const offline = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, frames, rate);
  const copy = offline.createWaveShaper();
  copy.curve = output.curve;
  copy.oversample = output.oversample;
  copy.connect(offline.destination);
  const source = offline.createBufferSource();
  source.buffer = buffer;
  source.connect(copy);
  source.start(0, offset, duration);
  const rendered = (await offline.startRendering()).getChannelData(0);
  const start = Math.round(offset * rate);
  const raw = buffer.getChannelData(0).subarray(start, start + frames);
  let before = 0, after = 0, peak = 0;
  for (let i = 0; i < raw.length; i++) {
    before += raw[i] * raw[i];
    after += rendered[i] * rendered[i];
    peak = Math.max(peak, Math.abs(rendered[i]));
  }
  return { boostDb: 10 * Math.log10(after / before), peak };
}"""


def main():
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(base.QuietHandler, directory=str(ROOT)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        with base.sync_playwright() as playwright:
            use_webkit = "--webkit" in sys.argv
            browser = (playwright.webkit.launch() if use_webkit
                       else playwright.chromium.launch(channel="chrome", timeout=60000))
            context = browser.new_context(
                viewport={"width": 1024, "height": 768}, has_touch=True, service_workers="block"
            )
            context.add_init_script(CAPTURE)
            page = context.new_page()
            page.goto(f"http://127.0.0.1:{server.server_port}/")
            if use_webkit and not page.evaluate("Boolean(window.AudioContext || window.webkitAudioContext)"):
                print("SKIP: this WebKit build does not expose Web Audio", flush=True)
                browser.close()
                return
            base.open_home_activities(page)
            base.tile(page, "바로 말하기").tap()
            cards = page.locator("#buttonGrid .quick-talk-card")
            cards.first.wait_for()
            for label in ("우유 주세요", "화장실 갈래요", "TV 보고 싶어요", "바나나 주세요"):
                page.evaluate("window.lastSpeech = null")
                cards.and_(page.get_by_role("button", name=label, exact=True)).tap()
                page.wait_for_function("Boolean(window.lastSpeech)")
                levels = page.evaluate(MEASURE)
                assert levels["boostDb"] >= 5, (label, levels)
                assert 0.4 <= levels["peak"] < 0.99, (label, levels)
                print(f'PASS: +{levels["boostDb"]:.1f} dB, peak {levels["peak"]:.3f}', flush=True)
            browser.close()
    finally:
        server.shutdown()


if __name__ == "__main__":
    main()
