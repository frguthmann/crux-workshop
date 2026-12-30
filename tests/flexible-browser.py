"""Run from the repository root with Python Playwright, Chromium and Node.
Supply a dedicated output directory. Only the local export is served.
The contact sheet has one row per trip, with lift, carry and placement.
"""
from playwright.sync_api import sync_playwright
import subprocess, json, sys, shutil
from pathlib import Path
out = Path(sys.argv[1]).resolve()
out.mkdir(parents=True, exist_ok=True)
html = out / 'Crux-Workshop-Two-Rows.html'
subprocess.run(['node', 'tools/export-flexible-demo.mjs', str(html)], check=True)
timeline = """
import {scenes,sample,duration} from './site/flexible-motion.mjs';
const at=(s,t=.5)=>sample(s.start+(s.end-s.start)*t);
const frames=[];
for (const s of scenes.filter(s=>s.kind==='lift')){
  const trip=scenes.filter(q=>q.stage===s.stage&&q.copy===s.copy);
  const lane=trip.filter(q=>q.kind==='carry'&&q.a.y===q.b.y)
    .sort((a,b)=>b.distance-a.distance)[0];
  frames.push(at(s),at(lane),at(trip.find(q=>q.kind==='lower')));
}
const checks=scenes.map(s=>at(s));
console.log(JSON.stringify({duration,frames,checks}));
"""
data = json.loads(subprocess.check_output(['node','--input-type=module','-e',timeline]))
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=shutil.which('chromium'))
    for w, h in [(1360, 1060), (390, 844), (360, 740), (844, 390), (320, 640), (740, 360)]:
        p = b.new_page(viewport={'width': w, 'height': h}, reduced_motion='reduce', is_mobile=w < 900, has_touch=w < 900)
        errors = []
        blocked = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        url = 'https://workshop.invalid/Crux-Workshop.html'

        def intercept(route):
            if route.request.url == url:
                route.fulfill(path=html, content_type='text/html')
            else:
                blocked.append(route.request.url[:70])
                route.abort()
        p.route('**/*', intercept)
        p.goto(url)
        p.wait_for_selector('#play:enabled', timeout=4000)
        p.context.set_offline(True)
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')

        def seek(t):
            p.locator('#seek').evaluate('(e,t)=>{e.value=t;e.oninput()}', t)
        if w == 1360:
            p.evaluate("""frames=>{
     const c=document.createElement('canvas'),g=c.getContext('2d');
     const main=document.querySelector('canvas'),seek=document.querySelector('#seek');
     c.width=900;c.height=8*155;
     frames.forEach((s,i)=>{
       seek.value=(s.start+s.end)/2;seek.oninput();
       g.drawImage(main,s.x-150,s.y-140,300,155,(i%3)*300,Math.floor(i/3)*155,300,155);
     });
     c.id='proof';c.style.width='900px';document.body.append(c)
   }""", data['frames'])
            p.locator('#proof').screenshot(path=out / 'handoffs.png')
            p.evaluate("document.querySelector('#proof').remove()")
        assert p.input_value('#speed') == '2'
        p.evaluate('scrollTo(0,0)')
        results = p.evaluate('''checks=>{
          const seek=document.querySelector('#seek'), view=document.querySelector('#view');
          const canvas=view.querySelector('canvas'), problems=[];
          for(const s of checks){
            seek.value=(s.start+s.end)/2;seek.oninput();
            const rect=canvas.getBoundingClientRect(),v=view.getBoundingClientRect();
            const msg=document.querySelector('.message').getBoundingClientRect();
            const k=rect.width/1536,x=rect.x+s.x*k,y=rect.y+s.y*k;
            if(msg.top<0||msg.right>innerWidth||msg.bottom>v.top+1||
               document.documentElement.scrollWidth>innerWidth||
               s.from&&(x-35*k<v.left||x+35*k>v.right||y-122*k<v.top||y>v.bottom+2))
               problems.push([s.kind,s.start,x,y,v.top,v.bottom]);
          }
          return problems;
        }''', data['checks'])
        assert not results, (w,results)
        for kind in ['rest','feed','sit','rise']:
            s = next(q for q in data['checks'] if q['kind']==kind)
            seek((s['start']+s['end'])/2)
            if w in (390,1360,844):
                p.screenshot(path=out/f'{kind}-{w}.png')
        if w == 1360:
            feed = next(s for s in data['checks'] if s['kind']=='feed')
            p.evaluate("""s=>{
              const c=document.createElement('canvas'),g=c.getContext('2d');
              const main=document.querySelector('canvas'),seek=document.querySelector('#seek');
              c.width=1080;c.height=374;
              [0,.55,.92].forEach((fraction,i)=>{
                seek.value=s.start+(s.end-s.start)*fraction;seek.oninput();
                g.drawImage(main,1110,600,360,374,i*360,0,360,374);
              });
              c.id='proof';c.style.width='1080px';document.body.append(c);
            }""",feed)
            p.locator('#proof').screenshot(path=out / 'gate-sequence.png')
            p.evaluate("document.querySelector('#proof').remove()")
        for s in data['frames']:
            seek((s['start'] + s['end']) / 2)
            x = p.locator('canvas').evaluate('(e,x)=>e.getBoundingClientRect().x+e.clientWidth*x/1536', s['x'])
            assert 30 < x < w - 30, (x, s)
        for n in range(6):
            p.locator('nav button').nth(n).click()
            assert p.locator('nav button').nth(n).get_attribute('aria-current') == 'true'
        seek(data['duration'])
        assert 'Replay' in p.inner_text('#play')
        p.click('#play')
        p.wait_for_timeout(300)
        p.click('#play')
        assert 0 < float(p.input_value('#seek')) < 2
        p.select_option('#speed', '2')
        if w in (360, 390):
            p.click('#camera')
            assert p.locator('canvas').bounding_box()['width'] <= w
            p.click('#camera')
            assert p.locator('canvas').bounding_box()['width'] > w
        p.click('#next')
        p.click('#prev')
        assert p.input_value('#seek') == '0'
        p.select_option('#speed', '2')
        seek(6.7 if w != 1360 else 0)
        p.evaluate('scrollTo(0,0)')
        p.screenshot(path=out / f'viewport-{w}.png')
        print(w, 'errors', errors, 'extra requests', blocked, 'player', p.locator('.player').bounding_box())
        assert not errors and (not blocked)
        for kind in ['sit','feed']:
            p.click('#'+kind)
            assert p.inner_text('#play') == 'Pause'
            assert p.locator('.message').bounding_box()['y'] >= -1
            p.click('#play')
        p.close()
    b.close()
