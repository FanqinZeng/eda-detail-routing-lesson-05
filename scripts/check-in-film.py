"""Real pointer and touch input on the film, independent of the main lab."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse,json
root=Path(__file__).resolve().parents[1]
g=(root/'site/downloads/tiny_gr.json').exists()
parser=argparse.ArgumentParser()
parser.add_argument('--url',default='http://127.0.0.1:'+('8363' if g else '8373')+'/')
parser.add_argument('--browser',default='/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge')
args=parser.parse_args()
checks=[]
def ok(label):
 checks.append(label)
 print('PASS',root.name,label,flush=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=args.browser,headless=True)
 for mobile in [False,True]:
  page=browser.new_page(viewport={'width':390 if mobile else 1440,'height':844 if mobile else 980},has_touch=mobile,reduced_motion='reduce')
  page.set_default_timeout(5500)
  L=page.locator;E=page.evaluate
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(args.url+'?lang=zh#film',wait_until='networkidle')
  page.wait_for_selector('#live-start')
  E("document.querySelector('video').muted=true")
  def shot(tag):
   L('#film-frame').screenshot(path=root/f'docs/qa/film-{tag}.png',animations='disabled')
  def pos(x,y):
   b=L('#live-map').bounding_box()
   return b['x']+(x-94)/1016*b['width'],b['y']+(y-268)/556*b['height']
  def click(x,y):
   (page.touchscreen.tap if mobile else page.mouse.click)(*pos(x,y))
  def drag(a,b):
   x,y=pos(*a);x2,y2=pos(*b)
   page.mouse.move(x,y);page.mouse.down()
   page.mouse.move(x2,y2,steps=9);page.mouse.up()
  reado=L('#live-readout strong')
  if mobile:
   E("document.querySelector('#film-frame').scrollIntoView({block:'center'})")
   if g:
    pin=L('[data-hit="E"]').first
    b=pin.bounding_box()
    page.touchscreen.tap(b['x']+b['width']/2,b['y']+b['height']/2)
    L('[data-op="center"]').tap()
    assert reado.last.text_content()=='0'
   else:
    click(483,545)
    assert reado.last.text_content()=='2',L('#live-readout').inner_text()
    L('[data-op="wire"]').tap()
    assert reado.last.text_content()=='4'
   shot('mobile')
   assert E("document.documentElement.scrollWidth<=innerWidth")
   L('#live-resume').tap()
   page.wait_for_function("document.querySelector('video').currentTime>0")
   ok('touch inside poster, controls, playback')
   assert not errors,errors
   page.close();continue
  L('#interactive').uncheck()
  E("document.querySelector('video').play()")
  page.wait_for_function("document.querySelector('video').currentTime>1")
  shot('playing')
  if g:
   b=L('[data-hit="E"]').first.bounding_box()
   page.mouse.move(b['x']+b['width']/2,b['y']+b['height']/2)
   page.mouse.down();page.mouse.move(*pos(818,520),steps=12);page.mouse.up()
   assert reado.last.inner_text()=='0',L('#live-readout').inner_text()
   L('[data-op="left"]').click();assert reado.last.inner_text()=='1'
   L('[data-op="center"]').click();assert reado.last.inner_text()=='0'
  else:
   click(483,545);assert reado.last.inner_text()=='2',L('#live-readout').inner_text()
   click(483,545);assert reado.last.inner_text()=='4'
   for p in [(249,545),(405,389),(405,701)]:click(*p)
   assert reado.last.inner_text()=='12',L('#live-readout').inner_text()
  assert E("document.querySelector('video').paused && location.hash==='#film'")
  t=E("document.querySelector('video').currentTime")
  shot('editing')
  ok('pointer during playback, solver, pause without navigation')
  L('#language').click();page.wait_for_function("document.querySelector('video').dataset.language==='en'")
  assert reado.last.inner_text()==('0' if g else '12')
  L('#live-reset').click()
  assert reado.last.inner_text()==('1' if g else '4')
  L('#live-resume').click()
  page.wait_for_function("t=>document.querySelector('video').currentTime>t+.15",arg=t)
  assert E("document.querySelector('video').currentTime")<t+2
  ok('language switch, reset, resume at original time')
  L('#chapters button').nth(2 if g else 4).click()
  page.wait_for_timeout(460)
  if g:
   drag((733,495),(462,495))
   assert reado.nth(1).text_content()=='(1, 1)',L('#live-readout').inner_text()
  else:
   L('#live-start').click()
   L('[data-op="next"]').click()
   assert reado.first.text_content().startswith('2 /')
   drag((717,545),(873,545))
   assert reado.last.text_content()=='5',L('#live-readout').inner_text()
  L('#jump').click()
  assert E("location.hash==='#lab'")
  if g:assert L('#pin').input_value()=='D' and 3.8<float(L('#px').input_value())<4.2
  else:assert L('#stats strong').first.inner_text()=='5'
  L('#return button').click()
  ok('drag and transfer live inputs to main lab')
  L('#live-full').click()
  page.wait_for_function('!!document.fullscreenElement')
  L('#live-start').click();assert L('#live-resume').is_visible()
  L('#live-resume').click();E("document.exitFullscreen()")
  ok('interactive fullscreen')
  E("document.querySelector('video').pause()")
  cues=json.loads((root/'site/media/cues.json').read_text())
  for u in cues:
   E("t=>document.querySelector('video').currentTime=t",u['start']+.55*u['duration'])
   page.wait_for_function("!document.querySelector('video').seeking")
   L('#live-start').click()
   assert reado.count()==3 and 'undefined' not in L('#live-readout').inner_text()
   L('#live-close').click()
  assert not errors,errors
  ok('all 33 cue entries and exits')
  L('#interactive').check()
  stop=next(u for u in cues if u['id']==('edge-1' if g else 'cost-1'))
  E("t=>{const v=document.querySelector('video');v.currentTime=t;v.play()}",stop['start']-1.15)
  L('#live-question').click()
  assert L('#gate').is_hidden() and L('#live-resume').is_visible()
  L('#live-resume').click()
  page.wait_for_function("!document.querySelector('video').paused")
  ok('prediction to on-screen experiment')
  page.close()
 browser.close()
(root/'docs/qa/in-film.json').write_text(json.dumps(checks,indent=2)+'\n')
