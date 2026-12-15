"""Run from a served site with a real H.264 capable Chromium browser."""
from playwright.sync_api import sync_playwright
import argparse,json,pathlib
root=pathlib.Path(__file__).resolve().parents[1];g=(root/'site/downloads/tiny_gr.json').exists()
p=argparse.ArgumentParser()
p.add_argument('--url',default='http://127.0.0.1:'+('8363' if g else '8373')+'/')
p.add_argument('--browser',default='/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge')
a=p.parse_args();checks=[]
def passed(s):
 print('PASS',s,flush=True);checks.append(s)
with sync_playwright() as t:
 b=t.chromium.launch(executable_path=a.browser,headless=True)
 errors=[];requests=[]
 page=b.new_page(viewport={'width':1440,'height':980},reduced_motion='reduce')
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('request',lambda r:requests.append(r.url))
 page.on('response',lambda r:errors.append(str((r.status,r.url))) if r.status>=400 else None)
 page.set_default_timeout(12000)
 L=page.locator;E=page.evaluate
 def ready(lang):
  page.goto('about:blank');requests.clear();page.goto(a.url+'?lang='+lang,wait_until='networkidle')
  assert L('#chapters button').count()==11 and L('#lines button').count()==33
  assert not any('.mp4' in r or 'wasm' in r for r in requests),requests
  assert L('video').get_attribute('data-language')==lang
  assert E('document.documentElement.scrollWidth<=innerWidth')
  passed(lang+' lazy start')
 ready('zh')
 L('#swap').click();L('#swap').click()
 if g:
  L('#exact').click();assert '6.00' in L('#compare output').inner_text()
  L('#sweepRun').click();page.wait_for_timeout(250);L('#sweepRun').click();assert 0<int(L('#sweep').input_value())<1200
 else:
  assert '55' in L('.trio').inner_text() and '21' in L('.trio').inner_text()
  L('#raceRun').click();page.wait_for_timeout(350);L('#raceRun').click();assert 1<int(L('#race').input_value())<55
  L('#racecase').select_option('wall');assert '不可达' in L('.trio').inner_text()
 passed('live synchronized comparison')
 if g:
  L('#px').fill('5.99');assert '1, 0' in L('#stats').inner_text()
  L('#px').fill('6');assert '2, 0' in L('#stats').inner_text()
  L('#px').fill('');L('#language').click()
  assert L('#px').get_attribute('aria-invalid')=='true' and 'valid' in L('#warning').inner_text()
  L('#reset').click();assert not L('#warning').inner_text()
  L('#px').fill('2.45');L('#py').fill('1.04')
  L('#board').scroll_into_view_if_needed()
  area=L('#board').bounding_box();k=area['width']/720
  p=area['x']+(60+2.45*50)*k;q=area['y']+(430-1.04*50)*k
  page.mouse.move(p,q);page.mouse.down();page.mouse.move(p+25*k,q,steps=4);page.mouse.up()
  assert abs(float(L('#px').input_value())-2.95)<.04 and L('#py').input_value()=='1.04'
  L('#net').select_option('all');L('#grid').select_option('6');L('#capacity').select_option('1')
  passed('pin boundary, invalid state, language, real pointer drag and grid')
 else:
  assert L('#stats strong').first.inner_text()=='4'
  L('#usage').select_option('0');assert L('#stats strong').first.inner_text()=='2'
  L('#usage').select_option('1');L('#capacity').select_option('2');assert L('#stats strong').first.inner_text()=='2'
  L('#reset').click()
  for v in ('1,0','0,1','1,2'):L('[data-node="'+v+'"]').click()
  assert L('#stats strong').first.inner_text()=='12'
  L('#tool').select_option('wire');L('#board').focus();page.keyboard.press('ArrowDown');page.keyboard.press('Shift+ArrowRight')
  assert L('#usage').input_value()=='0'
  L('[data-id=wall]').click();assert L('#stats strong').first.inner_text()=='—'
  L('[data-id=short]').click()
  passed('capacity, blocked sites, keyboard tracks, unreachable state')
 L('#transfer').click()
 page.wait_for_function("!document.querySelector('#run').disabled")
 assert L('#example').input_value()=='imported'
 L('#run').click()
 page.wait_for_function("document.querySelector('#output').textContent.length>3")
 assert not L('#errors').inner_text()
 assert ('(4, [' in L('#output').inner_text()) if not g else ('(1, 0)' in L('#output').inner_text())
 page.go_back(wait_until='domcontentloaded');L('#tabletitle').wait_for()
 passed('lab input to independent Python')
 L('#prev').click();L('#next').click();L('#play').click();page.wait_for_timeout(180);L('#play').click()
 assert L('#step').input_value()=='0'
 L('#tabletitle').click();assert L('#tables').is_visible()
 L('.choice').nth(1).click();assert L('#question .pass').count()==1
 L('#language').click();assert L('#question .pass').count()==1
 passed('playback, tables, quiz and language retention')
 ready('en')
 E("document.querySelector('video').muted=true")
 L('#chapters button').nth(3).click()
 page.wait_for_function("document.querySelector('video').currentTime>65 && !document.querySelector('video').paused && document.querySelector('video').readyState>=3")
 page.wait_for_timeout(650)
 E("document.querySelector('.screen').scrollIntoView({block:'center'})")
 page.screenshot(path=root/'.qa/playing.png')
 E("document.querySelector('video').pause()")
 t0=E("document.querySelector('video').currentTime")
 L('#video-speed').select_option('1.5');L('#caption-mode').select_option('en')
 L('#voice-language').select_option('zh')
 page.wait_for_function("document.querySelector('video').dataset.language==='zh'")
 assert abs(E("document.querySelector('video').currentTime")-t0)<.5 and E("document.querySelector('video').playbackRate") ==1.5
 assert 'zh.en.vtt' in L('track').get_attribute('src')
 passed('real playback, language, speed, subtitle and chapter seek')
 L('#caption-mode').select_option('bilingual')
 L('#video-transcript').click()
 L('#search').fill('引脚' if g else '容量')
 assert 0<L('#lines button').count()<33
 L('#lines button').first.click()
 E("document.querySelector('video').pause()")
 L('#jump').click();assert L('#return').is_visible()
 L('#return button').click();page.wait_for_function("!document.querySelector('video').paused")
 cues=json.loads((root/'site/media/cues.json').read_text())
 start=next(c['start'] for c in cues if c['id']==('edge-1' if g else 'cost-1'))
 E("t=>{let v=document.querySelector('video');v.currentTime=t;v.play()}",start-1.3)
 L('#gate').wait_for(state='visible')
 assert E("document.querySelector('video').paused")
 L('[data-try]').nth(1).click();L('#resume').click()
 page.wait_for_function("!document.querySelector('video').paused")
 passed('search, transfer, return and timed prediction')
 page.set_viewport_size({'width':360,'height':800})
 page.wait_for_function("document.querySelector('#inline-captions').textContent.length>5")
 assert E('document.documentElement.scrollWidth<=innerWidth')
 E("document.querySelector('.screen').scrollIntoView({block:'center'})");page.screenshot(path=root/'.qa/mobile-video.png')
 L('#interactive').uncheck()
 L('.codeLink').click()
 L('#run').wait_for()
 page.wait_for_function("!document.querySelector('#run').disabled",timeout=45000)
 L('#run').click();page.wait_for_function("document.querySelector('#output').textContent.length>5")
 assert not L('#errors').inner_text()
 assert E('document.documentElement.scrollWidth<=innerWidth')
 L('#code').fill("raise ValueError('example')");L('#run').click()
 page.wait_for_function("document.querySelector('#errors').textContent.includes('ValueError')")
 L('#code').fill('while True: pass');L('#run').click();L('#stop').click()
 page.wait_for_function("!document.querySelector('#run').disabled")
 L('#run').click();page.wait_for_timeout(5400);page.wait_for_function("!document.querySelector('#run').disabled")
 L('#code').fill("print(73 * 63)");L('#run').click();page.wait_for_function("document.querySelector('#output').textContent.includes('4599')")
 passed('mobile captions, Pyodide, error, stop, timeout, recovery')
 L('#back').click()
 page.wait_for_url('**/?lang=*')
 page.go_back()
 page.wait_for_function("!document.querySelector('#run').disabled")
 L('#code').fill('print(7788)');L('#run').click();page.wait_for_function("document.querySelector('#output').textContent.includes('7788')")
 passed('Python after back navigation')
 page.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}})")
 for width in [320,390,768,1024]:
  page.set_viewport_size({'width':width,'height':860})
  ready('zh' if width==390 else 'en')
  for x in L('#presets button').all():
   x.click();assert E('document.documentElement.scrollWidth<=innerWidth')
 passed('all presets at 320/390/768/1024 without storage')
 assert not errors,errors
 b.close()
(root/'docs/qa/browser.json').write_text(json.dumps(checks,indent=2)+'\n')
