"""Run from the repository root with Python Playwright, Chromium and Node.
Supply a dedicated output directory. Only the local export is served.
The contact sheet has one row per trip, with lift, carry and placement.
"""
from playwright.sync_api import sync_playwright
import subprocess, json, sys, shutil
from pathlib import Path
out = Path(sys.argv[1]).resolve()
out.mkdir(parents=True, exist_ok=True)
html = out / 'Crux-Workshop.html'
subprocess.run(['node', 'tools/export-flexible-demo.mjs', str(html)], check=True)
data = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', "import {scenes,sample,duration} from './site/flexible-motion.mjs';\nconsole.log(JSON.stringify({duration,frames:scenes.filter(s=>['lift','lower'].includes(s.kind)||s.kind==='carry'&&s.a.y===s.b.y).map(s=>sample((s.start+s.end)/2))}))"]))
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=shutil.which('chromium'))
    for w, h in [(1360, 1060), (390, 844), (360, 740), (844, 390)]:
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
            p.evaluate("frames=>{\n     const c=document.createElement('canvas'),g=c.getContext('2d');\n     const main=document.querySelector('canvas'),seek=document.querySelector('#seek');\n     c.width=900;c.height=8*155;\n     frames.forEach((s,i)=>{\n       seek.value=(s.start+s.end)/2;seek.oninput();\n       g.drawImage(main,s.x-150,s.y-140,300,155,(i%3)*300,Math.floor(i/3)*155,300,155);\n     });\n     c.id='proof';c.style.width='900px';document.body.append(c)\n   }", data['frames'])
            p.locator('#proof').screenshot(path=out / 'handoffs.png')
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
        p.select_option('#speed', '1')
        seek(6.7 if w != 1360 else 0)
        p.evaluate('scrollTo(0,0)')
        p.screenshot(path=out / f'viewport-{w}.png')
        print(w, 'errors', errors, 'extra requests', blocked, 'player', p.locator('.player').bounding_box())
        assert not errors and (not blocked)
        p.close()
    b.close()
