"""Run from the repository root with Python Playwright and Chromium."""
import json
import os
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

class Site(SimpleHTTPRequestHandler):
    def do_GET(self):
        if not self.path.startswith('/negativul/'):
            self.send_error(404)
            return
        self.path = self.path[len('/negativul'):]
        super().do_GET()

    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(('127.0.0.1', 0), Site)
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/negativul/'
prologue = json.loads(Path('content/chapters/ch0.json').read_text())
background = json.loads(Path('content/background.json').read_text())
glossary = json.loads(Path('content/history/glossary.json').read_text())
chapter = json.loads(Path('content/chapters/ch1.json').read_text())
second = json.loads(Path('content/chapters/ch2.json').read_text())
third = json.loads(Path('content/chapters/ch3.json').read_text())
fourth = json.loads(Path('content/chapters/ch4.json').read_text())
fifth = json.loads(Path('content/chapters/ch5.json').read_text())
sixth = json.loads(Path('content/chapters/ch6.json').read_text())
seventh = json.loads(Path('content/chapters/ch7.json').read_text())
epilogue = json.loads(Path('content/epilogue.json').read_text())

def run(browser, lang, junior, method='keyboard'):
    errors = []
    touch = method == 'touch'
    page = browser.new_page(viewport={'width':1024, 'height':768}, has_touch=touch)
    page.set_default_timeout(4000)
    page.on('pageerror', lambda e:errors.append(str(e)))
    page.on('console', lambda m:errors.append(m.text) if m.type=='error' else None)
    page.on('request', lambda r:errors.append(r.url) if not r.url.startswith(url) else None)
    t = json.loads(Path(f'i18n/{lang}.json').read_text())
    press = page.keyboard.press
    photo='Fotografiază' if lang=='ro' else 'Photograph'
    def inspect(name):
        if method=='mouse' and os.getenv('QA_DIR'):
            page.screenshot(path=str(Path(os.environ['QA_DIR'])/(name+'.png')))
    def click(selector):
        assert not errors, errors
        target = page.locator(selector).first
        target.wait_for(state='attached')
        if touch:
            target.tap()
        elif method=='mouse':
            target.click()
        else:
            for _ in range(64):
                if target.evaluate('e=>e===document.activeElement'):
                    press('Enter')
                    break
                press('Tab')
            else:
                raise AssertionError(selector)

    def label(key):
        click('button:has-text('+json.dumps(t.get(key,key),ensure_ascii=False)+')')

    def spot(part=''):
        while page.locator('.dialog .primary').count():
            click('.dialog .primary')
        click('.spot'+(':has-text("'+part+'")' if part else ':not(:has-text("'+photo+'"))'))
        while page.locator('.dialog .primary').count():
            click('.dialog .primary')

    def talk(part=''):
        spot(part)
        if method=='keyboard':
            # A wary witness may offer a single way out.
            single=page.locator('[data-option]').count()==1
            press('1' if junior or single else '2')
        else:
            click('[data-option="1"]')
        click('.dialog .primary')

    def begin():
        # A day after one ended above the Eye's threshold opens with its consequence.
        if page.locator('[data-consequence]').count():
            click('.primary')

    def state(id='ch1'):
        return page.evaluate("JSON.parse(localStorage['negative.save']).runs."+id)

    def check_view(name):
        image=page.locator('img.view')
        image.evaluate('img=>img.decode()')
        assert image.get_attribute('src')=='assets/images/'+name+'.webp'
        assert t['scene'] in page.locator('.tag').inner_text()

    try:
        page.goto(url+'?explore=photo')
        page.wait_for_selector('.primary')
        label('Română' if lang=='ro' else 'English')
        inspect('warning')
        other=json.loads(Path('i18n/'+('en' if lang=='ro' else 'ro')+'.json').read_text())
        assert t['warning'] in page.inner_text('body') and other['warning'] not in page.inner_text('body')
        click('.primary')
        label('junior' if junior else 'senior')
        label('Ana')
        click('.primary')
        level='junior' if junior else 'senior'
        assert all(item[level][lang] in page.inner_text('body') for item in background['items'])
        other='senior' if junior else 'junior'
        assert background['items'][0][other][lang] not in page.inner_text('body')
        click('.primary')
        assert prologue['intro'][lang] in page.inner_text('body')
        assert (t['prologue']+' · '+prologue['date'][lang]).upper() in page.inner_text('header').upper()
        click('.primary')
        ro=lang=='ro'
        talk('Bârsan')
        click('.next')
        spot('fereastră' if ro else 'window')
        spot('Ieși' if ro else 'Leave')
        talk('femeia' if ro else 'woman at')
        spot('vitrina' if ro else 'shop window')
        spot(('Coboară' if ro else 'Lower') if junior else ('Rafturile goale' if ro else 'empty shelves'))
        spot('acasă' if ro else 'Go home')
        talk('bunica' if ro else 'Grandma')
        click('.next')
        spot('televizorul' if ro else 'television')
        spot('programul' if ro else 'TV listings')
        click('.prev')
        spot('bucătărie' if ro else 'kitchen')
        label('book')
        cards=page.inner_text('body')
        assert t['confirmed'] in cards and t['rumour'] in cards
        label('words')
        assert page.locator('.words article').count()==len(glossary)
        label('close')
        spot('icoanei' if ro else 'behind the icon')
        assert prologue['paper']['headline'][lang] in page.inner_text('body')
        click('.primary')
        assert page.locator('article').count()==len(prologue['archive']['facts'])
        assert prologue['archive']['note'][lang] in page.inner_text('body')
        # A period word in the archive opens its explanation over the page.
        eviction=next(g for g in glossary if g['id']=='eviction')
        click('.term:text-is("'+('evacueze' if ro else 'evict')+'")')
        assert eviction['text'][lang] in page.inner_text('.gloss')
        if method=='keyboard':
            press('Escape')
        else:
            click('.gloss button')
        assert not page.locator('.gloss').count()
        click('.primary')
        assert t['prologueEnd'] in page.inner_text('body')
        assert state('ch0')['flags']['hide']=='icon'
        assert state('ch0')['flags']['queue']==('lowered' if junior else 'shelves')
        assert len(state('ch0')['photos'])==(0 if junior else 1)
        assert t['filmLeft'] in page.inner_text('body')
        label('nextChapter')
        begin()
        # The film is one supply for the whole game: the first day starts with what the prologue left.
        assert state('ch1')['film']==24-len(state('ch0')['photos'])
        assert chapter['intro'][lang] in page.inner_text('body')
        click('.primary')
        assert page.locator('html').get_attribute('lang')==lang
        if touch:
            session=page.context.new_cdp_session(page)
            for event,x in [('touchStart',820),('touchMove',560),('touchEnd',0)]:
                session.send('Input.dispatchTouchEvent',{'type':event,'touchPoints':[{'x':x,'y':380}] if x else []})
            assert state()['view']==1
            click('.prev')
        else:
            press('d')
            assert state()['view']==1
            press('ArrowLeft')
        spot()
        spot()
        assert t['scene'] in page.locator('.tag').inner_text()
        # On a 4:3 tablet the photographer must still see the notebook on the right.
        image=page.locator('img.view')
        image.evaluate('img=>img.decode()')
        assert image.evaluate('img=>[img.naturalWidth,img.naturalHeight]')==[2560,1440]
        frame=page.locator('.targets').bounding_box()
        assert abs(frame['width']/frame['height']-16/9)<0.001
        assert abs(image.bounding_box()['width']-frame['width'])<1
        assert abs(image.bounding_box()['height']-frame['height'])<1
        page.wait_for_timeout(550)
        inspect('scene')
        if method=='mouse':
            session=page.context.new_cdp_session(page)
            session.send('Performance.enable')
            def busy():
                return next(m['value'] for m in session.send('Performance.getMetrics')['metrics'] if m['name']=='TaskDuration')
            page.wait_for_timeout(600)
            initial=busy()
            page.wait_for_timeout(2000)
            print('Idle main thread time over 2 seconds:',busy()-initial)
        spot(photo)
        assert state()['flags']['checked']
        talk()
        before=state()
        # Reopening the game keeps the save and goes straight to the resume screen.
        page.reload()
        assert page.locator('button[lang]').count()==0 and t['warning'] not in page.inner_text('body')
        assert page.locator('html').get_attribute('lang')==lang
        click('.primary')
        assert state()==before
        label('menu')
        label('settings')
        label('English' if lang=='ro' else 'Română')
        assert page.locator('html').get_attribute('lang')!=lang
        label('Română' if lang=='ro' else 'English')
        press('Escape')
        press('Escape')
        assert state()==before
        spot()
        talk()
        spot(photo)
        click('.next')
        spot()
        click('.prev')
        spot()
        spot(photo)
        click('.next')
        spot(photo)
        if method=='keyboard':
            click('.prev')
        else:
            # Revisit the stop without changing the report or spending more film.
            evening=state()
            spot()
            check_view('ch1_cipariu_street_0_evening')
            click('.next')
            check_view('ch1_cipariu_street_1_evening')
            spot('stație' if lang=='ro' else 'tram stop')
            for i in range(3):
                check_view(f'ch1_maria_square_{i}_evening')
                click('.next')
            spot()
            spot()
            check_view('ch1_parish_house_0_evening')
            assert state()==dict(evening,view=0)
        spot('Apropie' if lang=='ro' else 'Move')
        talk()
        for _ in range(3):
            spot()
        label('book')
        assert t['conflict'] in page.inner_text('body')
        assert t['confirmed'] in page.inner_text('body')
        label('photos')
        assert page.locator('.print').count()==4
        inspect('prints')
        label('timeline')
        assert page.locator('.sketch').count()==1
        assert t['sketch'] not in page.locator('.sketch').inner_text()
        inspect('sketch')
        label('map')
        assert page.inner_text('.map-title')==t['mapTitle']
        inspect('map')
        click('.pin:nth-of-type(2)')
        click('.row button')
        label('center')
        label('close')
        spot()
        talk()
        spot()
        talk()
        spot('Borcan' if lang=='ro' else 'Sugar')
        for event in chapter['timeline']:
            label(event['label'][lang])
        label('check')
        assert chapter['paper']['name'] in page.inner_text('body')
        click('.primary')
        assert page.locator('article').count()==8
        click('.primary')
        assert state()['flags']['article']==('delay' if junior or method!='keyboard' else 'write')
        eye=state()['eye']
        watched=bool(state()['flags'].get('watched'))
        assert watched==(eye>=chapter['threshold'])
        label('nextChapter')
        assert bool(page.locator('[data-consequence]').count())==watched
        assert state('ch2')['flags'].get('followed',False)==watched
        begin()
        assert second['title'][lang] in page.inner_text('body')
        assert state('ch2')['eye']==eye and state('ch2')['flags']['article']==state()['flags']['article']
        click('.primary')
        ro=lang=='ro'
        face=method=='keyboard' and not junior
        talk('Dragan')
        click('.next')
        spot('fereastra' if ro else 'window')
        click('.prev')
        spot('Așteaptă' if ro else 'Wait by')
        talk('vatman' if ro else 'driver')
        spot('Ascultă' if ro else 'Listen')
        spot(('cu fața' if ro else 'face in') if face else ('din spate' if ro else 'from behind'))
        spot('Rămâi' if ro else 'Stay in')
        click('.next')
        talk('baptist' if ro else 'Baptist')
        click('.prev')
        spot('Așteaptă' if ro else 'Wait')
        spot('Urmează' if ro else 'Follow')
        spot('Mergi cu' if ro else 'Go with')
        talk('milițian' if ro else 'militiaman')
        click('.next')
        spot('Examinează' if ro else 'Examine')
        click('.prev')
        spot('Rămâi pe' if ro else 'Stay on')
        spot('Retrage' if ro else 'Slip away')
        spot('Așteaptă să' if ro else 'Wait for')
        spot('radio')
        spot('Încearcă' if ro else 'Try')
        label('book')
        label('cards')
        body=page.inner_text('body')
        assert t['rumour'] in body and t['confirmed'] in body
        assert (t['conflict'] in body)==(junior or method!='keyboard')
        label('close')
        spot('Mergi la Ilona' if ro else 'Go to Ilona')
        assert page.locator('.safelight .glow').count()==1
        spot('Vorbește cu Ilona' if ro else 'Talk to Ilona')
        click('[data-option="1"]')
        click('.dialog .primary')
        if face:
            spot('Taie' if ro else 'Cut out')
        spot('Lasă filmul' if ro else 'Leave the film')
        for event in second['timeline']:
            label(event['label'][lang])
        label('check')
        click('.primary')
        assert page.locator('article').count()==len(second['archive']['facts'])
        click('.primary')
        assert state('ch2')['flags']['faces']==('cut' if face else 'back')
        assert state('ch2')['flags']['stash']=='lab'
        label('nextChapter')
        begin()
        assert third['notice'][lang] in page.inner_text('body')
        click('.primary')
        click('.primary')
        assert state('ch3')['flags']['faces']==state('ch2')['flags']['faces']
        talk('bătrânul' if ro else 'old man')
        spot('Observă' if ro else 'Watch')
        click('.next')
        spot('Ascultă' if ro else 'Listen')
        click('.prev')
        spot('Mergi spre' if ro else 'Head for')
        talk('studentul' if ro else 'student')
        spot('Privește' if ro else 'Look towards')
        spot('Rămâi' if ro else 'Stay by')
        talk('femeia' if ro else 'woman')
        spot('Pleacă' if ro else 'Head home')
        if not junior:
            talk('bărbatul' if ro else 'man by')
            spot('Notează' if ro else 'Note what')
            spot('Intră' if ro else 'Go into')
        while page.locator('.dialog .primary').count():
            click('.dialog .primary')
        assert t['darkTag'] in page.inner_text('body') and not page.locator('img.view').count()
        spot('Notează' if ro else 'Note the')
        talk('Răspunde' if ro else 'Answer')
        spot('Așteaptă' if ro else 'Wait until')
        spot('Privește' if ro else 'Look at')
        spot('Mergi acasă' if ro else 'Go home')
        talk('bunica' if ro else 'Grandma')
        spot('Borcan' if ro else 'Sugar')
        for event in third['timeline']:
            label(event['label'][lang])
        label('check')
        click('.primary')
        assert page.locator('article').count()==len(third['archive']['facts'])
        click('.primary')
        assert state('ch3')['flags']['help'] and state('ch3')['flags']['hide']=='jar'
        label('nextChapter')
        begin()
        click('.primary')
        assert state('ch4')['flags']['help']==state('ch3')['flags']['help']
        talk('coada' if ro else 'queue')
        spot('Oprește' if ro else 'Stop at')
        spot('Spitalul' if ro else 'County Hospital')
        spot('Privește' if ro else 'Watch the')
        talk('bărbatul' if ro else 'man who')
        spot('Catedrală' if ro else 'Cathedral')
        spot('lumânările' if ro else 'candles')
        talk('tânăra' if ro else 'young woman')
        click('.next')
        spot('steagul' if ro else 'Look at the flag')
        click('.prev')
        spot('Rămâi' if ro else 'Stay on')
        assert t['darkTag'] in page.inner_text('body')
        spot('Notează' if ro else 'Note the')
        spot('Doina')
        talk('Vorbește cu Doina' if ro else 'Talk to Doina')
        spot('copia' if ro else 'Take the copy')
        spot('fără numele' if ro else 'without her name')
        spot('scara' if ro else 'service stairs')
        assert page.locator('.spot:has-text("'+('Încearcă' if ro else 'Try the door')+'")').count()==(0 if junior else 1)
        spot('registrul' if ro else 'register')
        spot('acasă' if ro else 'Go home')
        label('book')
        label('cards')
        assert third['claims']['gunfire'][lang] not in page.inner_text('body')
        assert fourth['claims']['morgue'][lang] in page.inner_text('body')
        label('close')
        talk('bunica' if ro else 'Grandma')
        spot('Borcan' if ro else 'Sugar')
        for event in fourth['timeline']:
            label(event['label'][lang])
        label('check')
        click('.primary')
        assert page.locator('article').count()==len(fourth['archive']['facts'])
        click('.primary')
        assert state('ch4')['flags']['source']=='anonymous'
        label('nextChapter')
        begin()
        click('.primary')
        assert state('ch5')['flags']['hide']=='jar'
        spot('grupul' if ro else 'group at')
        talk('nea Petru' if ro else 'Uncle Petru')
        talk('Electrotimiș')
        spot('Intră' if ro else 'Go into')
        spot('utilajele' if ro else 'idle machines')
        click('.next')
        spot('fereastră' if ro else 'window')
        click('.prev')
        talk('din nou' if ro else 'again')
        talk('strung' if ro else 'lathe')
        spot('Rămâi' if ro else 'Stay by')
        talk('Ascultă' if ro else 'Listen')
        spot('redacție' if ro else 'newsroom')
        talk('Bârsan')
        talk('căciulă' if ro else 'fur hat')
        if not junior:
            spot('Citește' if ro else 'Read the')
        spot('Refuză' if ro else 'Refuse')
        spot('acasă' if ro else 'Go home')
        spot('camera' if ro else 'room')
        spot('borcanul' if ro else 'sugar jar')
        talk('bunica' if ro else 'Grandma')
        spot('Strânge' if ro else 'Gather')
        for event in fifth['timeline']:
            label(event['label'][lang])
        label('check')
        click('.primary')
        assert page.locator('article').count()==len(fifth['archive']['facts'])
        click('.primary')
        label('nextChapter')
        begin()
        click('.primary')
        assert state('ch6')['eye']==100 and state('ch6')['alert']
        assert sixth['warning'][lang] in page.inner_text('body')
        spot('coloana' if ro else 'Look at the column')
        talk('nea Petru' if ro else 'Uncle Petru')
        talk('soldatul' if ro else 'soldier')
        spot('Mergi cu' if ro else 'March with')
        spot('blindatele' if ro else 'armoured carriers')
        talk('femeia' if ro else 'woman')
        spot('culoarul' if ro else 'passage')
        talk('organizatorul' if ro else 'organiser')
        assert page.locator('.spot:has-text("'+('fotografiile' if ro else 'your photographs')+'")').count()==0
        spot('cronologia' if ro else 'timeline')
        spot('balcon' if ro else 'balcony')
        spot('Privește piața' if ro else 'Look down')
        if not junior:
            talk('cât de mulți' if ro else 'how many')
        spot('cuvântările' if ro else 'speeches')
        spot('fereastră' if ro else 'window')
        spot('Coboară' if ro else 'Go down')
        talk('eliberat' if ro else 'released')
        spot('Ascultă' if ro else 'Listen')
        spot('acasă' if ro else 'Go home')
        assert t['darkTag'] in page.inner_text('body')
        spot('Compară' if ro else 'Compare')
        label('book')
        label('cards')
        assert t['conflict'] in page.inner_text('body')
        label('close')
        spot('Închide' if ro else 'Switch off')
        for event in sixth['timeline']:
            label(event['label'][lang])
        label('check')
        click('.primary')
        assert page.locator('article').count()==len(sixth['archive']['facts'])
        click('.primary')
        label('nextChapter')
        begin()
        click('.primary')
        spot('oamenii care coboară' if ro else 'people getting off')
        talk('călătorul' if ro else 'traveller')
        spot('Mergi cu ei' if ro else 'Walk with them')
        spot('împart' if ro else 'handing out')
        talk('coșul' if ro else 'basket')
        spot('tipografie' if ro else 'printing works')
        talk('tipograful' if ro else 'the printer')
        spot('acasă' if ro else 'Go home')
        assert t['darkTag'] in page.inner_text('body')
        spot('Ieși' if ro else 'Go out')
        spot('Ia un' if ro else 'Take a')
        talk('bătrânul' if ro else 'old man')
        spot('radioul' if ro else 'radio')
        assert state('ch7')['eye']<=60
        spot('ofițerul' if ro else 'officer')
        spot('redacție' if ro else 'newsroom')
        talk('Bârsan')
        spot('telexul' if ro else 'telex')
        spot('masa de scris' if ro else 'writing desk')
        spot('Ascultă' if ro else 'Listen')
        talk('titlul' if ro else 'headline')
        talk('Dragan')
        talk('citatele' if ro else 'quotations')
        talk('fotografiile' if ro else 'photographs')
        label('book')
        label('cards')
        assert t['rumour'] in page.inner_text('body') and t['confirmed'] in page.inner_text('body')
        label('close')
        spot('Predă' if ro else 'Hand in')
        # The chapter covers two days, so the hours are shown with their day.
        if junior:
            body=page.inner_text('body')
            assert all(x in body for x in (['21 decembrie, 19:30','22 decembrie, 10:30'] if ro else ['21 December, 19:30','22 December, 10:30'])), body
        for event in seventh['timeline']:
            label(event['label'][lang])
        label('check')
        assert seventh['paper']['variants'][5 if junior else 4]['text'][lang] in page.inner_text('body')
        click('.primary')
        assert page.locator('article').count()==len(seventh['archive']['facts'])
        click('.primary')
        label('epilogue')
        assert epilogue['intro'][lang] in page.inner_text('body')
        click('.primary')
        for _ in range(4):
            click('.picks button[aria-pressed=false]:has(b:text-is("'+t['confirmed']+'"))')
        if page.locator('.shot').count():
            click('.shot')
        label('submit')
        ending=page.locator('[data-ending]').get_attribute('data-ending')
        assert ending in [e['id'] for e in epilogue['endings']]
        assert page.locator('.press p').count()==4 and '/ 10' in page.inner_text('body')
        click('.primary')
        assert epilogue['lesson']['title'][lang] in page.inner_text('body')
        assert epilogue['lesson'][('junior' if junior else 'senior')][lang] in page.inner_text('body')
        click('.primary')
        page.wait_for_selector('.pin')
        # Returning to the parish house compares the notes of Chapter 1 with the archive.
        house=next(p for p in json.loads(Path('content/history/places.json').read_text()) if p['id']=='house')
        click('.legend button:has-text("'+house['name1989'][lang]+'")')
        compare=page.inner_text('.compare').upper()
        assert all(x.upper() in compare for x in [t['notedThen'],t['archiveShows'],t['chapter']+' 1']), compare
        # Facts from several days show their day before the hour; one with neither starts with its text.
        assert ('15 decembrie, 8:30' if lang=='ro' else '15 December, 8:30').upper() in compare, compare
        assert not page.locator('.compare p').filter(has_text='Mineu').first.inner_text().startswith('·')
        # The prologue happens away from the map, so its notes are gathered under the map.
        other=page.inner_text('.elsewhere').upper()
        assert t['otherNotes'].upper() in other and t['prologue'].upper() in other, other
        label('silence')
        assert page.locator('.silence .candle').count()==1
        if method=='keyboard':
            press('Escape')
        else:
            click('.silence button')
        assert not page.locator('.silence').count()
        click('.primary')
        for q in epilogue['quiz']:
            label(next(o for o in q['options'] if o.get('correct'))['text'][lang])
        assert t['score']+' · 5 / 5' in page.inner_text('body')
        click('.primary')
        assert epilogue['final'][lang] in page.inner_text('body')
        # After the final screen, what came to light later. The game lists no sources.
        click('.primary')
        level='junior' if junior else 'senior'
        body=page.inner_text('body')
        assert all(x[level][lang] in body for x in epilogue['development']['sections'])
        assert page.locator('.developed small').count()==0
        click('button:text-is("'+t['back']+'")')
        assert epilogue['final'][lang] in page.inner_text('body')
        flags=state('ch7')['flags']
        assert flags['rumour']==('refused' if junior else 'flagged') and flags['handed']=='notes'
        assert state('ch7')['cards']['fled'] and state('ch7')['cards']['thousands']
        assert state('ch6')['flags']['handed']=='notes'
        flags=state('ch5')['flags']
        assert flags['statement']=='refused' and flags['found']=='lost' and flags['hat']==('work' if junior else 'silent')
        assert state('ch5')['cards']['weapons']
        # A finished day can be played again from the chapter list; the other days keep their record.
        kept={id: state(id) for id in ['ch0','ch1','ch3','ch7']}
        label('chapters')
        click('button:has-text("'+second['title'][lang]+'")')
        assert t['replayDay'] in page.inner_text('body') and t['replayArticle'] in page.inner_text('body')
        label('seeEnd')
        assert second['lesson'][lang] in page.inner_text('body')
        # The next day is finished as well, so it is offered again instead of opening on its last page.
        label('nextChapter')
        assert t['replayDay'] in page.inner_text('body') and third['title'][lang] in page.inner_text('body')
        press('Escape')
        label('menu')
        label('chapters')
        click('button:has-text("'+second['title'][lang]+'")')
        label('again')
        again=state('ch2')
        assert again['page'] in ['consequence','notice','context'] and again['cards']=={} and again['photos']==[]
        assert {id: state(id) for id in kept}==kept
        label('menu')
        label('chapters')
        assert page.locator('button:has-text("'+third['title'][lang]+'")').count()==1
        # Escape goes back to the menu the list was opened from.
        press('Escape')
        label('reset')
        assert t['sure'] in page.inner_text('body')
        click('.primary')
        # Everything is deleted, settings included, and the game starts again from the language choice.
        page.wait_for_selector('button[lang]')
        assert page.evaluate("Object.keys(JSON.parse(localStorage['negative.save']??'{\"runs\":{}}').runs).length")==0
        assert page.evaluate("localStorage['negative.dev']")==None
        page.goto(url+'?dev=true&chapter=3&explore=photo&article=write')
        label('Română' if lang=='ro' else 'English')
        click('.primary')
        click('.primary')
        assert third['notice'][lang] in page.inner_text('body')
        dev=page.evaluate("JSON.parse(localStorage['negative.dev'])")
        assert dev['active']=='ch3' and dev['runs']['ch3']['flags']['article']=='write'
        assert page.evaluate("Object.keys(JSON.parse(localStorage['negative.save']).runs).length")==0
        page.goto(url+'?dev=1&places=1')
        page.wait_for_selector('.pin')
        places=json.loads(Path('content/history/places.json').read_text())
        assert page.locator('.pin:visible').count()==len(places)
        # Check the actual hit targets at the overview scale, including the two
        # nearest locations, and ensure the numbers still follow the drawing.
        def check_map():
            assert page.locator('.plan').evaluate('''(plan,places)=>{
                const matrix=plan.querySelector('svg').getScreenCTM()
                return [...plan.querySelectorAll('button')].every((button,i)=>{
                    if(button.hidden)return true
                    const {x,y}=DOMPoint.fromPoint(places[i].point).matrixTransform(matrix)
                    const box=button.getBoundingClientRect()
                    return Math.abs(x-box.left-box.width/2)<1 && Math.abs(y-box.top-box.height/2)<1 &&
                        document.elementFromPoint(x,y)===button
                })
            }''',places)
        page.locator('.plan').scroll_into_view_if_needed()
        check_map()
        page.locator('.plan').press('+')
        check_map()
        page.locator('.plan').press('ArrowRight')
        check_map()
        assert not errors,errors
        print(lang,junior,method,'OK')
    except Exception:
        print(errors, page.inner_text('body')[:600])
        raise
    finally:
        page.close()

if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        for lang in ['ro','en']:
            for junior in [True,False]:
                run(browser,lang,junior)
        run(browser,'ro',True,'touch')
        run(browser,'en',True,'mouse')
        browser.close()
    server.shutdown()
