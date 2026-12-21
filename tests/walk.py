"""Run from the root with Playwright, Chromium and software WebGL 2."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from chapter import url, server, chapter

def run(browser, touch=False, fallback=False):
    lang='en' if touch else 'ro'
    t=json.loads(Path(f'i18n/{lang}.json').read_text())
    page=browser.new_page(viewport={'width':1024,'height':768},has_touch=touch)
    page.set_default_timeout(10000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('request',lambda r: errors.append(r.url) if not r.url.startswith(url) else None)
    page.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
    press=page.keyboard.press
    session=page.context.new_cdp_session(page)
    def state():
        return page.evaluate("JSON.parse(localStorage['negative.dev']).runs.ch1")
    def select(selector):
        element=page.locator(selector).first
        element.tap() if touch else element.click()
    def shot(name):
        if os.getenv('QA_DIR'):
            page.screenshot(path=os.path.join(os.environ['QA_DIR'],lang+'-'+name+'.png'))
    def pose():
        return [state()['walk'][k] for k in ('x','z','yaw','pitch')]
    def finger(event,coords=None):
        session.send('Input.dispatchTouchEvent',{'type':'touch'+event,'touchPoints':[coords] if coords else []})
    def walk(key,until):
        page.evaluate("""() => {
          window.times=[]
          function sample(now){times.push(now);window.raf=requestAnimationFrame(sample)}
          sample(performance.now())
        }""")
        if touch:
            rect=page.locator(f'[data-step="{key}"]').bounding_box()
            finger('Start',dict(x=rect['x']+20,y=rect['y']+20))
        else:
            page.keyboard.down(key)
        page.wait_for_function(until,timeout=35000)
        if touch:
            finger('End')
        else:
            page.keyboard.up(key)
        page.wait_for_timeout(200)
        fps=page.evaluate("cancelAnimationFrame(raf);1000*(times.length-1)/(times.at(-1)-times[0])")
        print(lang,key,pose(),round(fps,1),'rAF/s')
    try:
        if fallback:
            page.add_init_script("""const context=HTMLCanvasElement.prototype.getContext
                HTMLCanvasElement.prototype.getContext=function(type,...args){
                  return type==='webgl2'?null:context.call(this,type,...args)
                }""")
        # The prologue has no walk: open chapter one directly.
        page.goto(url+'?dev=1&chapter=1')
        select('button[lang='+lang+']')
        select('.primary')
        if touch: select('button:has-text("'+t['senior']+'")')
        select('.primary')
        select('.primary')
        if fallback:
            press('d')
            assert state()['view']==1 and t['noGL'] in page.inner_text('.tag')
            assert not errors,errors
            return
        page.wait_for_selector('.street canvas')
        page.wait_for_timeout(700)
        assert t['touchHint' if touch else 'walkHint'] in page.inner_text('.bar')
        shot('station')
        if not touch:
            for target in ['.view','.street canvas']:
                press('Escape')
                select('button:has-text("'+t['settings']+'")')
                select('[data-setting="photoOnly"]')
                press('Escape')
                press('Escape')
                page.wait_for_selector(target)
        press('e')
        assert page.locator('.street').count()
        walk('w',"!document.querySelector('.inspect').hidden")
        assert pose()[1]<-11
        if touch:
            finger('Start',dict(x=720,y=320))
            finger('Move',dict(x=830,y=350))
            finger('End')
        else:
            page.mouse.move(720,320)
            page.mouse.down()
            page.mouse.move(830,350)
            page.mouse.up()
        page.wait_for_timeout(250)
        saved=pose()
        assert saved[2]<-.3 and saved[3]<-.1,saved
        assert t['vigilHint'] in page.inner_text('.bar')
        shot('house')
        def interact():
            select('.inspect') if touch else press('e')
        interact()
        page.wait_for_selector('.view')
        press('w')
        assert pose()==saved
        shot('board')
        select('.spot:has-text("'+('Speak' if touch else 'Vorbește')+'")')
        select('[data-option="1"]')
        assert chapter['dialogs']['woman']['choices'][0]['reply'][lang] in page.inner_text('.dialog')
        select('.dialog .primary')
        press('d')
        select('.spot')
        select('.dialog .primary')
        press('a')
        select('.spot:has-text("'+('Photograph' if touch else 'Fotografiază')+'")')
        while page.locator('.dialog .primary').count():select('.dialog .primary')
        assert len(state()['photos'])==1 and state()['eye']==60
        assert state()['cards']['vigil'][0]['source']=='woman'
        assert [x['source'] for x in state()['cards']['watch']]==['self']
        interact()
        assert pose()==saved
        select('.hud button:has-text("'+t['book']+'")')
        for k in ['direct','witness']:assert t[k] in page.inner_text('body')
        select('nav button:has-text("'+t['photos']+'")')
        shot('print')
        press('Escape')
        press('Escape')
        select('button:has-text("'+t['settings']+'")')
        select('button:has-text("'+('Română' if touch else 'English')+'")')
        press('Escape')
        press('Escape')
        assert page.locator('html').get_attribute('lang')!=lang and pose()==saved
        page.reload()
        select('button[lang='+lang+']')
        select('.primary')
        select('.primary')
        page.wait_for_selector('.street canvas')
        assert state()['flags']['woman'] and pose()==saved
        assert t['sourcesHint'] in page.inner_text('.bar')
        if not touch:
            page.mouse.move(830,350)
            page.mouse.down()
            page.mouse.move(720,320)
            page.mouse.up()
            walk('s',"""document.querySelector('[data-place]').textContent==='Piața Maria'""")
            page.keyboard.down('d')
            page.wait_for_timeout(2100)
            page.keyboard.up('d')
            assert 4<pose()[0]<4.5
        else:
            interact()
            select('.spot:has-text("Stay")')
            assert state()['time']=='F-1.2' and not page.locator('.street').count()
        assert not errors,errors
        print(lang,'touch' if touch else 'desktop','OK')
    except Exception:
        print(errors,page.inner_text('body')[:500])
        raise
    finally:
        page.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
        run(browser,fallback=True)
        run(browser)
        run(browser,touch=True)
        browser.close()
    server.shutdown()
