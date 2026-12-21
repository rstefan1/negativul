"""Exercise the optional street under the same Pages-style prefix as chapter.py."""
import os
from playwright.sync_api import sync_playwright
from chapter import url, server

def run(browser, touch=False):
    page=browser.new_page(viewport={'width':1024,'height':768},has_touch=touch)
    page.set_default_timeout(7000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('request',lambda r: errors.append(r.url) if not r.url.startswith(url) else None)
    page.on('console',lambda m: print(m.text) if 'ReadPixels' not in m.text else None)
    def state():
        return page.evaluate("JSON.parse(localStorage['negative.save']).runs.ch1")
    def move(key,seconds):
        page.evaluate("window.framesDrawn=0; window.sample=()=>{framesDrawn++;window.raf=requestAnimationFrame(sample)};sample()")
        page.keyboard.down(key)
        page.wait_for_timeout(seconds*1000)
        page.keyboard.up(key)
        print(key,state()['walk'],'fps',round(page.evaluate('cancelAnimationFrame(raf);framesDrawn')/seconds,1))
    def shot(name):
        if os.getenv('QA_DIR'):
            page.screenshot(path=os.path.join(os.environ['QA_DIR'],name+'.png'))
    try:
        page.goto(url+'?dev=1&explore=3d')
        for _ in range(4): page.locator('.primary').first.click()
        page.wait_for_selector('.street canvas')
        page.wait_for_timeout(600)
        shot('station')
        move('w',11.7)
        page.keyboard.down('ArrowRight')
        page.wait_for_timeout(350)
        page.keyboard.up('ArrowRight')
        shot('house')
        page.keyboard.down('ArrowLeft')
        page.wait_for_timeout(350)
        page.keyboard.up('ArrowLeft')
        assert state()['walk']['z'] < -12
        move('d',2)
        assert state()['walk']['x'] < 4.5
        move('a',1.45)
        move('s',17)
        assert state()['walk']['z'] > 19
        assert not errors,errors
    except Exception:
        print(errors,page.inner_text('body')[:500])
        raise
    finally:
        page.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
        run(browser)
        browser.close()
    server.shutdown()
