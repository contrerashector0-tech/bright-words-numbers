import functools
import http.server
import json
from pathlib import Path
import sys
import threading

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.action_chains import ActionChains
from selenium.webdriver.support.ui import WebDriverWait

ROOT = Path(__file__).resolve().parent.parent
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
options.set_capability('goog:loggingPrefs', {'browser': 'ALL'})
driver = webdriver.Chrome(options=options)
wait = WebDriverWait(driver, 15)


def find(selector):
    return wait.until(lambda browser: next((element for element in browser.find_elements(By.CSS_SELECTOR, selector) if element.is_displayed()), None))


def click(text):
    wait.until(lambda browser: next((element for element in browser.find_elements(By.TAG_NAME, 'button') if element.is_displayed() and element.text == text), None)).click()


def canvas():
    return find('svg[aria-label^="Tracing canvas"]')


try:
    driver.execute_cdp_cmd('Page.addScriptToEvaluateOnNewDocument', {'source': '''
      window.players=[]; const NativeAudio=window.Audio;
      window.Audio=function(src){const audio=new NativeAudio(src); players.push(audio); return audio;};
    '''})
    driver.get(f'{origin}{BASE}/?release=trace-v1')
    find('[aria-label^="TRACE."]').click()
    canvas()
    click('Hear letter A')
    wait.until(lambda browser: browser.execute_script('return players.length && players.at(-1).currentTime > 0'))
    for letter in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ':
        find(f'[aria-label="Trace {letter} and {letter.lower()}"]').click()
        wait.until(lambda browser: canvas().get_attribute('aria-label') == f'Tracing canvas for {letter}{letter.lower()}')
        assert driver.execute_script('return [...document.querySelectorAll("[data-guide]")].every(p=>p.getTotalLength()>0)')
    driver.execute_script('arguments[0].scrollIntoView({block:"center"})', canvas())
    driver.save_screenshot(str(ROOT / 'previews/trace-z.png'))
    ActionChains(driver).move_to_element(canvas()).click_and_hold().move_by_offset(40, 30).release().perform()
    wait.until(lambda browser: len(browser.find_elements(By.CSS_SELECTOR, '[data-ink]')) == 1)
    click('Undo')
    wait.until(lambda browser: not browser.find_elements(By.CSS_SELECTOR, '[data-ink]'))
    click('Show strokes')
    wait.until(lambda browser: 'Showing stroke' in browser.find_element(By.TAG_NAME, 'body').text)
    click('Stop guide')
    find('input[type="checkbox"]').click()
    ActionChains(driver).move_to_element(canvas()).click_and_hold().move_by_offset(20, 20).release().perform()
    assert not driver.find_elements(By.CSS_SELECTOR, '[data-ink]')
    driver.execute_script('''
      const canvas=document.querySelector('svg[aria-label^="Tracing canvas"]');
      const rect=canvas.getBoundingClientRect();
      canvas.setPointerCapture=()=>{};
      for(const [type,offset] of [['pointerdown',0],['pointermove',30],['pointerup',40]])
        canvas.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerId:7,pointerType:'pen',button:0,clientX:rect.x+80+offset,clientY:rect.y+90+offset}));
    ''')
    wait.until(lambda browser: len(browser.find_elements(By.CSS_SELECTOR, '[data-ink]')) == 1)
    click('Clear writing')
    wait.until(lambda browser: not browser.find_elements(By.CSS_SELECTOR, '[data-ink]'))
    click('Numbers 0–20')
    select = find('[aria-label="Choose a number"]')
    assert len(select.find_elements(By.TAG_NAME, 'option')) == 21
    from selenium.webdriver.support.ui import Select
    Select(select).select_by_visible_text('20')
    wait.until(lambda browser: canvas().get_attribute('aria-label') == 'Tracing canvas for 20')
    click('Hear number 20')
    wait.until(lambda browser: browser.execute_script('return players.at(-1).currentTime > 0'))
    click('Shapes')
    for name in ['Square', 'Triangle', 'Circle', 'Rectangle', 'Heart', 'Oval', 'Star']:
        click(name)
        wait.until(lambda browser: canvas().get_attribute('aria-label') == f'Tracing canvas for {name}')
        assert len(driver.find_elements(By.CSS_SELECTOR, '[data-glyph]')) == 1
        assert driver.execute_script('return document.querySelector("[data-guide]").getTotalLength()>0')
    click('Hear shape Star')
    wait.until(lambda browser: browser.execute_script('return players.at(-1).currentTime > 0'))
    click('Show strokes')
    wait.until(lambda browser: 'Showing stroke' in browser.find_element(By.TAG_NAME, 'body').text)
    click('Stop guide')
    find('input[type="checkbox"]').click()
    ActionChains(driver).move_to_element(canvas()).click_and_hold().move_by_offset(20, 20).release().perform()
    wait.until(lambda browser: len(browser.find_elements(By.CSS_SELECTOR, '[data-ink]')) == 1)
    click('Clear writing')
    click('My word')
    word = find('#trace-word')
    word.send_keys('Olivia')
    click('Make tracing guide')
    wait.until(lambda browser: canvas().get_attribute('aria-label') == 'Tracing canvas for Olivia')
    assert driver.execute_script('return arguments[0].getAttribute("viewBox")', canvas()) == '0 0 670 170'
    assert driver.execute_script('return [...document.querySelectorAll("[data-glyph]")].every(g=>g.transform.baseVal.getItem(0).matrix.f === 8)')
    word.clear()
    word.send_keys('hello!')
    click('Make tracing guide')
    find('[role="alert"]')
    assert canvas().get_attribute('aria-label') == 'Tracing canvas for Olivia'
    for width, height in [(390, 844), (768, 1024), (1024, 768)]:
        driver.execute_cdp_cmd('Emulation.setDeviceMetricsOverride', {'width': width, 'height': height, 'deviceScaleFactor': 1, 'mobile': True})
        assert driver.execute_script('return document.documentElement.scrollWidth <= innerWidth')
        assert driver.execute_script('return arguments[0].getAttribute("viewBox")', canvas()) == '0 0 670 170'
    errors = [entry for entry in driver.get_log('browser') if entry['level'] == 'SEVERE' and 'favicon' not in entry['message']]
    assert not errors, json.dumps(errors)
    print('PASS: A-Z paired guides, real mouse drawing, undo/clear, animation, pencil-only filtering, synthetic pen, numbers, custom text/validation, responsive widths, no browser errors.')
finally:
    driver.quit()
    server.shutdown()
