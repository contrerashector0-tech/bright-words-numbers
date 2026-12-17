import functools
import http.server
import json
from pathlib import Path
import sys
import threading

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait

ROOT = Path(__file__).resolve().parent.parent
sys.stdout.reconfigure(encoding='utf-8')
BASE = '/bright-words-numbers'


class Handler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.startswith(BASE):
            self.path = self.path[len(BASE):] or '/'
        super().do_GET()

    def log_message(self, *args):
        pass


server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Handler, directory=str(ROOT / 'dist')))
threading.Thread(target=server.serve_forever, daemon=True).start()
origin = sys.argv[1].rstrip('/') if len(sys.argv) > 1 else f'http://127.0.0.1:{server.server_port}'
options = webdriver.ChromeOptions()
options.add_argument('--headless=new')
options.add_argument('--window-size=1024,1366')
options.add_argument('--autoplay-policy=no-user-gesture-required')
driver = webdriver.Chrome(options=options)
wait = WebDriverWait(driver, 20)


def button(label):
    return clickable(f'[aria-label="{label}"]')


def clickable(selector):
    return wait.until(lambda browser: next((element for element in browser.find_elements(By.CSS_SELECTOR, selector) if element.is_displayed() and element.is_enabled()), None))


def visible_text(text):
    return wait.until(lambda browser: next((element for element in browser.find_elements(By.XPATH, f'//*[normalize-space(.)="{text}"]') if element.is_displayed()), None))


try:
    driver.execute_cdp_cmd('Page.addScriptToEvaluateOnNewDocument', {'source': '''
      window.players = [];
      const NativeAudio = window.Audio;
      window.Audio = function(src) { const audio = new NativeAudio(src); players.push(audio); return audio; };
    '''})
    driver.get(f'{origin}{BASE}/?release=shapes-test-v1')
    clickable('[aria-label^="SHAPES."]').click()
    shapes = json.loads((ROOT / 'src/data/shapes.json').read_text())
    wait.until(lambda browser: len(browser.find_elements(By.CSS_SELECTOR, '[aria-label^="Hear shape "]')) == 7)
    for shape in shapes:
        button('Hear shape ' + shape['name']).click()
        wait.until(lambda browser: browser.execute_script('return players.length && players.at(-1).currentTime > 0'))
    button('Practice a random shape').click()
    single = wait.until(lambda browser: next((element for element in browser.find_elements(By.CSS_SELECTOR, '[aria-label^="Hear the shape "]') if element.is_displayed()), None))
    first = single.get_attribute('aria-label')
    single.click()
    wait.until(lambda browser: browser.execute_script('return players.at(-1).currentTime > 0'))
    button('Practice another random shape').click()
    wait.until(lambda browser: any(element.is_displayed() and element.get_attribute('aria-label') != first for element in browser.find_elements(By.CSS_SELECTOR, '[aria-label^="Hear the shape "]')))
    assert len([element for element in driver.find_elements(By.CSS_SELECTOR, '[aria-label^="Hear the shape "]') if element.is_displayed()]) == 1
    button('Go home').click()
    clickable('[aria-label^="TEST."]').click()
    wait.until(lambda browser: len(browser.find_elements(By.CSS_SELECTOR, '[aria-label^="Start "]')) == 6)
    button('Start Shapes test').click()
    visible_text('QUESTION 1 OF 7')
    assert not driver.find_elements(By.CSS_SELECTOR, '[aria-label="Hear answer"]')
    button('Practice').click()
    button('Change mark').click()
    assert not driver.find_elements(By.CSS_SELECTOR, '[aria-label="Hear answer"]')
    button('Practice').click()
    button('Hear answer').click()
    wait.until(lambda browser: browser.execute_script('return players.at(-1).currentTime > 0'))
    button('Next question').click()
    visible_text('QUESTION 2 OF 7')
    button('Undo previous answer').click()
    visible_text('QUESTION 1 OF 7')
    for index in range(7):
        visible_text(f'QUESTION {index + 1} OF 7')
        button('Practice' if index == 0 else 'Skip' if index == 1 else 'Got it').click()
        button('See results' if index == 6 else 'Next question').click()
    visible_text('7 of 7 questions completed')
    visible_text('✓ 5 got it')
    visible_text('↻ 1 to practice')
    visible_text('→ 1 skipped')
    button('Retry practice and skipped items').click()
    visible_text('QUESTION 1 OF 2')
    for index in range(2):
        button('Got it').click()
        button('See results' if index else 'Next question').click()
    visible_text('✓ 2 got it')
    assert not driver.find_elements(By.CSS_SELECTOR, '[aria-label="Retry practice and skipped items"]')
    button('Choose another test').click()
    button('Mixed quick test · 10 questions').click()
    visible_text('QUESTION 1 OF 10')
    button('Finish test early').click()
    visible_text('0 of 10 questions completed')
    visible_text('No answers marked yet. You can try again when ready.')
    button('Choose another test').click()
    for category, count in [('Uppercase letters', 26), ('Lowercase letters', 26), ('Letter sounds', 26), ('Colors', 11), ('Numbers 1–20', 20)]:
        button(f'Start {category} test').click()
        visible_text(f'QUESTION 1 OF {count}')
        button('Finish test early').click()
        button('Choose another test').click()
    for width, height in [(390, 844), (768, 1024), (1024, 768)]:
        driver.execute_cdp_cmd('Emulation.setDeviceMetricsOverride', {'width': width, 'height': height, 'deviceScaleFactor': 1, 'mobile': True})
        assert driver.execute_script('return innerWidth') == width
        assert driver.execute_script('return document.documentElement.scrollWidth <= innerWidth'), 'Horizontal overflow'
    driver.save_screenshot(str(ROOT / 'previews/test-menu.png'))
    button('Start Shapes test').click()
    driver.save_screenshot(str(ROOT / 'previews/shape-test.png'))
    print('PASS: seven shape audio clips; six test categories; answer reveal; change/undo; scoring; skip; retry; mixed test; empty finish; responsive viewports.')
except Exception:
    driver.save_screenshot(str(ROOT / 'previews/test-failure.png'))
    print(driver.current_url)
    print(driver.execute_script('return document.body.innerText'))
    raise
finally:
    driver.quit()
    server.shutdown()
