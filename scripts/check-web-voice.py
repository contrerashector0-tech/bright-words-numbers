import functools
import http.server
import json
from pathlib import Path
import threading

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait


ROOT = Path(__file__).resolve().parent.parent
BASE = "/bright-words-numbers"


class SiteHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.startswith(BASE):
            self.path = self.path[len(BASE):] or "/"
        if not (ROOT / "dist" / self.path.split("?")[0].lstrip("/")).exists():
            self.path = "/index.html"
        super().do_GET()

    def log_message(self, *args):
        pass


server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(SiteHandler, directory=str(ROOT / "dist")))
threading.Thread(target=server.serve_forever, daemon=True).start()
options = webdriver.ChromeOptions()
options.add_argument("--headless=new")
options.add_argument("--window-size=1024,1366")
options.add_argument("--autoplay-policy=no-user-gesture-required")
driver = webdriver.Chrome(options=options)
driver.set_script_timeout(60)
try:
    driver.execute_cdp_cmd("Page.addScriptToEvaluateOnNewDocument", {"source": """
      window.voicePlayers = [];
      window.fallbackCount = 0;
      const NativeAudio = window.Audio;
      window.Audio = function(source) {
        const player = new NativeAudio(source);
        window.voicePlayers.push(player);
        return player;
      };
      const originalSpeak = speechSynthesis.speak.bind(speechSynthesis);
      speechSynthesis.speak = function(utterance) {
        window.fallbackCount++;
        originalSpeak(utterance);
      };
    """})
    driver.get(f"http://127.0.0.1:{server.server_port}{BASE}/")
    wait = WebDriverWait(driver, 20)
    wait.until(lambda browser: browser.find_element(By.CSS_SELECTOR, '[aria-label^="WORDS."]')).click()
    wait.until(lambda browser: browser.find_element(By.XPATH, "//*[text()='big']")).click()
    word = wait.until(lambda browser: browser.find_element(By.CSS_SELECTOR, '[aria-label="Hear the word big"]'))
    word.click()
    wait.until(lambda browser: browser.execute_script("return voicePlayers.length && voicePlayers.at(-1).currentTime > 0"))
    driver.execute_script("arguments[0].click(); arguments[0].click(); arguments[0].click();", word)
    wait.until(lambda browser: browser.execute_script("return voicePlayers.at(-1).currentTime > 0"))
    assert driver.execute_script("return voicePlayers.slice(0,-1).every(player => player.paused)"), "Overlapping audio"
    assert driver.execute_script("return fallbackCount") == 0, "Unexpected device voice"
    driver.find_element(By.CSS_SELECTOR, '[aria-label="Blend the sounds in big"]').click()
    wait.until(lambda browser: browser.execute_script("return voicePlayers.at(-1).currentTime > 0"))
    driver.find_element(By.CSS_SELECTOR, '[aria-label^="b makes the sound"]').click()
    wait.until(lambda browser: browser.execute_script("return voicePlayers.at(-1).currentTime > 0"))
    driver.get(f"http://127.0.0.1:{server.server_port}{BASE}/number/17")
    wait.until(lambda browser: browser.find_element(By.CSS_SELECTOR, '[aria-label="Hear the number seventeen"]')).click()
    wait.until(lambda browser: browser.execute_script("return voicePlayers.length && voicePlayers.at(-1).currentTime > 0"))
    driver.find_element(By.CSS_SELECTOR, '[aria-label="7, seven"]').click()
    wait.until(lambda browser: browser.execute_script("return voicePlayers.at(-1).currentTime > 0"))
    assert driver.execute_script("return fallbackCount") == 0, "Unexpected device voice"
    clips = list(json.loads((ROOT / "src/data/audio-clips.json").read_text()).values())
    result = driver.execute_async_script("""
      const [clips, base, done] = arguments;
      const context = new AudioContext();
      Promise.all(clips.map(async path => {
        const response = await fetch(base + '/' + path);
        if (!response.ok) throw new Error(path);
        const decoded = await context.decodeAudioData(await response.arrayBuffer());
        if (decoded.duration <= 0) throw new Error('Empty audio: ' + path);
      })).then(() => { context.close(); done({ok: true, count: clips.length}); })
        .catch(error => done({ok: false, error: String(error)}));
    """, clips, BASE)
    assert result["ok"], result
    print(json.dumps({"wordNumberDigitBlendLetterPlayback": "passed", "rapidTapCancellation": "passed", "decodedClips": result["count"]}))
finally:
    driver.quit()
    server.shutdown()
