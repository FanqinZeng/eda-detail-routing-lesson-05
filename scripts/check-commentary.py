"""Exercise real playback and measure the resulting Web Audio signal in Edge."""
import argparse,json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
g=(root/'site/downloads/tiny_gr.json').exists()
p=argparse.ArgumentParser()
p.add_argument('--browser',default='/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge')
p.add_argument('--url',required=True)
a=p.parse_args()
checks=[]
def ok(s):
    checks.append(s)
    print('PASS',root.name,s,flush=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=a.browser,headless=True)
    for mobile in (False,True):
        page=browser.new_page(viewport=dict(width=390 if mobile else 1440,height=900),has_touch=mobile,reduced_motion='reduce')
        page.set_default_timeout(35000)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.add_init_script("""{
          const start=AudioBufferSourceNode.prototype.start;
          window.played=[];
          AudioBufferSourceNode.prototype.start=function(...args){
            const analyser=this.context.createAnalyser();
            this.connect(analyser);
            window.meter=analyser;
            played.push(args[1]);
            window.lastSource=this;
            return start.apply(this,args);
          };
          window.peak=()=>{if(!window.meter)return 0;const x=new Float32Array(2048);
            meter.getFloatTimeDomainData(x);return Math.max(...x)};
        }""")
        L=page.locator
        E=page.evaluate
        wait=page.wait_for_function
        page.goto(a.url+'?lang=zh#film',wait_until='networkidle')
        L('#live-start').wait_for()
        assert not E("performance.getEntriesByType('resource').some(x=>x.name.includes('commentary.zh.mp3'))")
        if mobile:
            L('#live-start').tap()
        else:
            E("document.querySelector('video').volume=.25")
            L('#live-start').click()
        wait("peak()>.025")
        ok('touch unlock and speech' if mobile else 'lazy loading and audible audio')
        old=L('#comment-text').inner_text()
        tool='center' if g else 'wire'
        if mobile:
            L('[data-op="'+tool+'"]').tap()
        else:
            L('[data-op="'+tool+'"]').click()
        assert old!=L('#comment-text').inner_text()
        wait("played.length>1 && peak()>.025")
        assert E("played.at(-1)!==played[0]")
        assert ('六' if g else '直走') in L('#comment-text').inner_text()
        assert ('1 → 0' if g else '4 → 2') in L('#comment-delta').inner_text()
        L('.screen').screenshot(path=root/'.qa'/('comment-phone.png' if mobile else 'comment-desktop.png'),animations='disabled')
        assert E("document.documentElement.scrollWidth<=innerWidth")
        ok('state-specific explanation, delta and distinct recorded sentence')
        if mobile:
            L('#comment-voice').tap()
            wait('peak()===0')
            assert not errors,errors
            page.close()
            continue
        E("""g=>{for(const op of (g?['left','center','left']:['wire','wire','wire']))
              document.querySelector('[data-op="'+op+'"]').click()}""",g)
        wait("played.length>=3 && peak()>.025")
        assert E("played.length===3 && played[2]!==played[1]"),E("played")
        L('#comment-voice').click()
        wait("peak()===0")
        L('[data-op="'+tool+'"]').click()
        page.wait_for_timeout(430)
        assert E('played.length===3')
        L('#comment-voice').click()
        wait('played.length===4 && peak()>.025')
        L('#comment-replay').click()
        wait('played.length===5 && peak()>.025')
        assert E("played[4]===played[3]")
        ok('latest change wins, mute, enable, replay')
        L('#language').click()
        wait("played.length>=6 && peak()>.025 && document.querySelector('video').dataset.language==='en'")
        assert ('six' if g else 'direct') in L('#comment-text').inner_text()
        L('#live-resume').click()
        wait("peak()===0 && !document.querySelector('video').paused && document.querySelector('video').currentTime>0")
        assert L('#commentary').is_hidden()
        ok('English narration, edit retained and original film resumed without overlap')
        # Drag directly on the moving film rather than pressing a toolbar button.
        target=L('[data-hit="E"]' if g else '[data-hit="goal"]').first
        bounds=target.bounding_box()
        x,y=bounds['x']+bounds['width']/2,bounds['y']+bounds['height']/2
        box=L('#live-map').bounding_box()
        end=box['x']+box['width']*((835 if g else 873)-94)/1016
        page.mouse.move(x,y)
        page.mouse.down()
        page.mouse.move(end,y,steps=12)
        assert L('#commentary').get_attribute('data-status')=='drag'
        assert ('one to zero' if g else 'added steps') in L('#comment-text').inner_text(),L('#comment-text').inner_text()
        assert E("document.querySelector('video').paused")
        count=E('played.length')
        page.mouse.up()
        wait(f"played.length>{count} && peak()>.025")
        ok('drag during playback, live text and speech after release')
        E("document.querySelector('video').muted=true")
        wait('peak()===0')
        L('#jump').click()
        assert L('#commentary').is_hidden()
        assert not errors,errors
        ok('video mute and lab transfer')
        page.close()
    browser.close()
(root/'docs/qa/commentary.json').write_text(json.dumps(checks,indent=2)+'\n')
