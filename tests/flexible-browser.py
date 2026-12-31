"""Run from the repository root with Python Playwright, Chromium and Node.
Supply a dedicated output directory. Only the local export is served.
The contact sheet has one row per trip, with lift, carry and placement.
"""
from playwright.sync_api import sync_playwright
import subprocess, json, sys, shutil
from pathlib import Path
out = Path(sys.argv[1]).resolve()
out.mkdir(parents=True, exist_ok=True)
html = out / 'Crux-Workshop-Atelier.html'
subprocess.run(['node', 'tools/export-flexible-demo.mjs', str(html)], check=True)
timeline = """
import {scenes,sample,duration,dock,scale,cabinetSlot} from './site/flexible-motion.mjs';
const at=(s,t=.5)=>sample(s.start+(s.end-s.start)*t);
const frames=[];
for (const s of scenes.filter(s=>s.kind==='lift')){
  const trip=scenes.filter(q=>!q.goal&&q.stage===s.stage&&q.copy===s.copy);
  const lane=trip.filter(q=>q.kind==='carry'&&q.a.y===q.b.y)
    .sort((a,b)=>b.distance-a.distance)[0];
  frames.push(at(s),at(lane),at(trip.find(q=>q.kind==='lower')));
}
const checks=scenes.map(s=>at(s));
// Sample the rendered work order at equivalent points in each chapter.
const work=stage=>checks.find(s=>s.stage===stage&&s.kind==='work');
const paper=(s,place)=>({t:(s.start+s.end)/2,...dock(place,0)});
const held=frames[1];
const widths={
  build:paper(work(0),4),
  rack:{...paper(frames[0],4),y:dock(4,0).y-53},
  carry:{t:(held.start+held.end)/2,x:held.x+held.face*58*scale,y:held.y-42*scale},
  spec:paper(work(1),4),
  rules:paper(work(1),5),
  fix:paper(work(2),2),continuous:paper(work(3),3),recheck:paper(work(3),1),
  gate:{t:checks.find(s=>s.kind==='feed').start,...dock('gate',0)}
};
for(const id of ['T-0165','T-0176']){
  const trip=checks.filter(s=>s.order===id);
  const print=trip.find(s=>s.kind==='print'),drop=trip.find(s=>s.kind==='deliver');
  widths[id+' printed']={t:print.end,...dock(print.printer,0)};
  const rise=trip.find(s=>s.kind==='rise');
  widths[id+' cabinet']={t:rise.start,...cabinetSlot(rise.slots.indexOf(id))};
  widths[id+' delivered']={t:drop.end,...dock(drop.from,0)};
  for(const collecting of [false,true]){
    const s=trip.filter(s=>s.kind==='carry'&&!!s.collecting===collecting).sort((a,b)=>b.distance-a.distance)[0];
    widths[id+(collecting?' inbound':' outbound')]={t:(s.start+s.end)/2,x:s.x+s.face*58*scale,y:s.y-42*scale};
  }
}
const full=checks.find(s=>s.ready.length===8&&s.kind==='rise');
full.slots.forEach((id,index)=>widths[id+' full']={t:full.start+.1,...cabinetSlot(index)});
console.log(JSON.stringify({duration,frames,checks,widths}));
"""
data = json.loads(subprocess.check_output(['node','--input-type=module','-e',timeline]))
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=shutil.which('chromium'))
    for w, h in [(390, 844), (1280, 720), (1360, 1060), (384, 690), (768, 1024), (360, 740), (844, 390), (320, 640), (740, 360), (412, 660), (568, 320), (540, 560)]:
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
        if w == 390:
            # Measure the solid gold strip below the ID. Allow for subpixel
            # edges when the paper tilts or moves in the courier's hand.
            widths=p.evaluate("""points=>{
              const slider=document.querySelector('#seek');
              const ctx=document.querySelector('canvas').getContext('2d');
              const result={};
              for(const [name,{t,x,y}] of Object.entries(points)){
                slider.value=t;slider.oninput();
                const pixels=ctx.getImageData(x-65,y+13,130,1).data;
                let longest=0,run=0;
                for(let i=0;i<pixels.length;i+=4){
                  const gold=pixels[i]>240&&pixels[i+1]>190&&pixels[i+1]<220&&pixels[i+2]<135;
                  run=gold?run+1:0;
                  longest=Math.max(longest,run);
                }
                result[name]=longest;
              }
              return result;
            }""", data['widths'])
            assert all(100<=value<=106 for value in widths.values()), widths
            print('Folder widths', widths)
            seek(0)
        if w == 1360:
            p.evaluate("""frames=>{
     const c=document.createElement('canvas'),g=c.getContext('2d');
     const main=document.querySelector('canvas'),seek=document.querySelector('#seek');
     c.width=900;c.height=8*180;
     frames.forEach((s,i)=>{
       seek.value=(s.start+s.end)/2;seek.oninput();
       g.drawImage(main,s.x-150,s.y-160,300,180,(i%3)*300,Math.floor(i/3)*180,300,180);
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
            const mauve=document.querySelectorAll('#list button')[2];
            if(mauve.querySelector('span').textContent!=='Implementing'||
               mauve.querySelector('em').textContent!=='T-0173')problems.push(['interrupted',s.start]);
            const stock=document.querySelector('#stock'),links=[...document.querySelectorAll('#ready a')];
            if(!stock.textContent.startsWith(s.ready.length+' tickets')||
               document.querySelector('#inventory').textContent!=='Ready tickets · '+s.ready.length||
               links.length!==s.ready.length||links.some((a,i)=>!a.href.includes('/'+s.ready[i]+'-')))
              problems.push(['inventory',s.start]);
            if(s.order&&document.querySelector('#subject').textContent!==s.order)problems.push(['order',s.start]);
            if(s.kind==='plan'&&document.querySelector('#subject').textContent!==s.file)problems.push(['goal',s.start]);
            const k=rect.width/1224,x=rect.x+s.x*k,y=rect.y+s.y*k;
            if(msg.top<0||msg.right>innerWidth||msg.bottom>innerHeight||rect.width>v.width||rect.height>v.height+1||v.right>innerWidth||
               document.documentElement.scrollWidth>innerWidth||
               s.from&&(x-55*k<v.left||x+55*k>v.right||y-146*k<v.top||y>v.bottom+2))
               problems.push([s.kind,s.start,x,y,v.top,v.bottom,rect.height]);
          }
          return problems;
        }''', data['checks'])
        assert not results, (w,results)
        phases=[s for s in data['checks'] if s.get('goal')=='G-11']
        for kind,step in [('issue','releases'),('take','picks up'),('carry','carries'),('place','sets down')]:
            phase=max((s for s in phases if s['kind']==kind),key=lambda q:q['distance'])
            seek(phase['start']+(phase['end']-phase['start'])*(.73 if kind=='issue' else .5))
            assert step in p.inner_text('#status')
            assert p.inner_text('#subject')=='G-11'
            assert p.inner_text('#stock').endswith(('3' if kind in ('issue','take') else '2')+' goals')
            if w in (1360,390,844):
                p.screenshot(path=out/f'goal-{kind}-{w}.png')
        seek(phases[-1]['end']+1)
        assert p.locator('#list button span').nth(5).inner_text()=='Planning'
        if w in (390,1360,844):
            p.screenshot(path=out/f'goal-plan-{w}.png')
        p.click('#dispenser')
        assert p.inner_text('#remaining')=='Ready goals · 2'
        assert 'G-11' in p.inner_text('#goals') and 'Planning' in p.inner_text('#goals')
        p.click('#drawers button')
        for ticket,index in [('T-0165',1),('T-0176',5)]:
            trip=[s for s in data['checks'] if s.get('order')==ticket]
            recipient=p.locator('#list button').nth(index)
            for phase in ['print','deposit','pickup','deliver']:
                s=next(s for s in trip if s['kind']==phase)
                seek((s['start']+s['end'])/2)
                carrying=phase=='deliver' or (phase=='deposit' and index==5)
                assert recipient.locator('em').inner_text()==(ticket if carrying else '')
                assert recipient.locator('small').inner_text()==''
                assert recipient.locator('span').inner_text()!='Implementing'
                if phase=='pickup':
                    total=8 if index==1 else 7
                    assert p.inner_text('#stock').startswith(f'{total} tickets')
                    p.click('#cabinet')
                    assert p.locator('#ready a').count()==total
                    assert '/'+ticket+'-' in p.locator('#ready a').nth(6).get_attribute('href')
                    assert p.locator('#ready a span').last.inner_text()=='Drawer 1 · Slot 2'
                    if index==1:
                        assert p.locator('#ready a span').nth(6).inner_text()=='Drawer 1 · Slot 1'
                    p.click('#drawers button')
                    p.wait_for_selector('#drawers',state='hidden')
                    p.evaluate('scrollTo(0,0)')
                if phase=='deliver':
                    p.click('#delivery')
                    assert p.inner_text('#person')==ticket
                    assert '/'+ticket+'-' in p.locator('#links a').first.get_attribute('href')
                    p.click('#assignment button')
                    p.wait_for_selector('#assignment',state='hidden')
                if w in (1360,390,844):
                    p.screenshot(path=out/f'{ticket}-{phase}-{w}.png')
                seek(s['end']+.01)
                counts={'print':(6,7),'deposit':(7,8),'pickup':(7,6),'deliver':(7,6)}
                assert p.inner_text('#stock').startswith(str(counts[phase][index==5])+' tickets')
            assert recipient.locator('span').inner_text()=='Implementing'
            assert recipient.locator('em').inner_text()==ticket
            seek(trip[0]['start']-1)
            assert ticket not in p.inner_text('#list')
            assert p.inner_text('#stock').startswith('6 tickets' if index==1 else '7 tickets')
        full=next(q for q in data['checks'] if len(q['ready'])==8 and q['kind']=='rise')
        seek(full['start']+.1)
        assert p.inner_text('#stock').startswith('8 tickets')
        if w in (1360,390,844):
            p.screenshot(path=out/f'full-{w}.png')
        drop=next(q for q in data['checks'] if q['kind']=='lower' and q['to']==4)
        peach=p.locator('#list button').nth(3)
        seek((drop['start']+drop['end'])/2)
        assert peach.locator('span').inner_text()=='Receiving'
        assert peach.locator('em').inner_text()==''
        assert peach.locator('small').inner_text()=='Built · T-0174'
        seek(drop['end']+3)
        assert peach.locator('span').inner_text()=='Spec review'
        assert peach.locator('em').inner_text()=='T-0165'
        assert peach.locator('small').inner_text()=='Built · T-0174'
        p.locator('.inspect').nth(3).click()
        assert '/T-0174-' in p.locator('#stored a').get_attribute('href')
        assert '/T-0165-' in p.locator('#links a').first.get_attribute('href')
        if w in (1360,390,844):
            p.screenshot(path=out/f'links-{w}.png')
        p.click('#assignment button')
        queue=next(q for q in data['checks'] if q['stage']==1)
        seek(queue['start']+.1)
        assert p.locator('#list button span').nth(1).inner_text()=='Queued'
        assert peach.locator('em').inner_text()=='T-0174'
        assert peach.locator('span').inner_text()=='Implementing'
        if w in (390,1360,844):
            p.screenshot(path=out/f'queue-{w}.png')
        handoff=next(s for s in data['checks'] if s['kind']=='lower' and s['from']==5)
        seek(handoff['end']+.1)
        assert p.inner_text('#status')=='Sand heads to the sofa'
        assert p.locator('#list button span').nth(4).inner_text()=='Free'
        submitted=next(q for q in data['checks'] if q['kind']=='lower' and q['to']==5)
        review=next(q for q in data['checks'] if q['kind']=='work' and q['stage']==1)
        seek((review['start']+review['end'])/2)
        assert p.locator('#list button span').nth(1).inner_text()=='Free'
        assert p.inner_text('#subject')=='T-0165'
        assert p.inner_text('#verdict')=='In review'
        if w in (390,1360,844):
            p.screenshot(path=out/f'review-{w}.png')
        p.locator('.inspect').nth(2).click()
        assert '/T-0173-' in p.locator('#links a').first.get_attribute('href')
        p.click('#assignment button')
        p.wait_for_selector('#assignment',state='hidden')
        for kind in ['feed','sit','rise']:
            s = next(q for q in data['checks'] if q['kind']==kind)
            seek((s['start']+s['end'])/2)
            if w in (390,1360,844):
                p.screenshot(path=out/f'{kind}-{w}.png')
        if w == 1360:
            feed = next(s for s in data['checks'] if s['kind']=='feed')
            p.evaluate("""s=>{
              const c=document.createElement('canvas'),g=c.getContext('2d');
              const main=document.querySelector('canvas'),seek=document.querySelector('#seek');
              c.width=1500;c.height=425;
              [0,.55,.92].forEach((fraction,i)=>{
                seek.value=s.start+(s.end-s.start)*fraction;seek.oninput();
                g.drawImage(main,641,981,500,425,i*500,0,500,425);
              });
              c.id='proof';c.style.width='1080px';document.body.append(c);
            }""",feed)
            p.locator('#proof').screenshot(path=out / 'gate-sequence.png')
            p.evaluate("document.querySelector('#proof').remove()")
        for s in data['frames']:
            seek((s['start'] + s['end']) / 2)
            x = p.locator('canvas').evaluate('(e,x)=>e.getBoundingClientRect().x+e.clientWidth*x/1224', s['x'])
            margin = p.locator('canvas').bounding_box()['width'] * 56 / 1224
            assert margin < x < w - margin, (x, s)
        for n in range(6):
            p.locator('nav button').nth(n).click()
            assert p.locator('nav button').nth(n).get_attribute('aria-current') == 'true'
        seek(data['duration'])
        assert 'Replay' in p.inner_text('#play')
        assert p.inner_text('#free') == '4 free'
        assert p.locator('.inspect').count()==6
        if w in (1360,390,844):
            p.evaluate('scrollTo(0,0)')
            p.screenshot(path=out / f'lounge-{w}.png')
        p.locator('.inspect').nth(1).click()
        assert p.inner_text('#engine') == 'No model assigned'
        assert p.locator('#links a').count()==0
        p.click('#assignment button')
        p.wait_for_selector('#assignment',state='hidden')
        p.click('#play')
        p.wait_for_timeout(230)
        p.click('#play')
        assert 0 < float(p.input_value('#seek')) < 2
        p.select_option('#speed', '2')
        initial = p.locator('canvas').bounding_box()['width']
        p.click('#camera')
        assert p.locator('canvas').bounding_box()['width'] > initial
        p.click('#camera')
        assert p.locator('canvas').bounding_box()['width'] == initial
        for button in ['#shelf','#cabinet']:
            p.click(button)
            assert p.locator('#drawers').is_visible()
            assert p.locator('#drawers li').count()==9
            assert p.locator('#ready a').count()==6
            for i in range(3):
                assert '/T-016'+str(6+i)+'-' in p.locator('#ready a').nth(i).get_attribute('href')
            if w==390:
                p.screenshot(path=out/'cabinet.png')
            p.click('#drawers button')
            p.wait_for_selector('#drawers',state='hidden')
        p.click('#next')
        p.click('#prev')
        assert p.input_value('#seek') == '0'
        p.select_option('#speed', '2')
        seek(0)
        for i,model in enumerate(['S6.2',None,'S6.2','A6.2','S6.2','A6.2']):
            p.locator('.inspect').nth(i).click()
            assert p.inner_text('#engine') == ('Requested model · '+model if model else 'No model assigned')
            ticket=['T-0171',None,'T-0173','T-0174','T-0175',None][i]
            if ticket:
                assert ('/'+ticket+'-') in p.locator('#links a').first.get_attribute('href')
                assert p.locator('#links a').first.get_attribute('rel')=='noopener noreferrer'
            else:
                assert p.locator('#links a').count()==0
            if w==390 and i==1:
                p.screenshot(path=out/'model.png')
            p.click('#assignment button')
        p.click('#subject')
        assert p.inner_text('#person')=='G-11'
        assert p.locator('#links a').count()==0
        p.click('#assignment button')
        p.wait_for_selector('#assignment',state='hidden')
        first=data['frames'][1]
        gate=next(q for q in data['checks'] if q['kind']=='feed')
        for control,t in [('#subject',next(s['start'] for s in data['checks'] if s['kind']=='work')+1),('#delivery',(first['start']+first['end'])/2),('#reader',gate['start']+.5)]:
            seek(t)
            p.click(control)
            assert p.inner_text('#person')=='T-0165'
            assert p.locator('#links a').count()==2
            assert p.locator('#links a').last.get_attribute('href').endswith('/pull/306')
            p.click('#assignment button')
            p.wait_for_selector('#assignment',state='hidden')
        seek(0)
        assert p.locator('#list button').count()==6
        p.locator('#list button').nth(3).click()
        assert p.inner_text('#person')=='Peach'
        assert p.inner_text('#engine')=='Requested model · A6.2'
        p.click('#assignment button')
        p.wait_for_selector('#assignment',state='hidden')
        p.evaluate('document.activeElement.blur()')
        p.keyboard.press('ArrowRight')
        assert p.locator('nav button').nth(1).get_attribute('aria-current')=='true'
        p.keyboard.press('ArrowLeft')
        assert p.input_value('#seek')=='0'
        assert not p.evaluate(r"/\b[AB][123]\b/.test(document.body.innerText)")
        seek(0)
        p.evaluate('scrollTo(0,0)')
        p.screenshot(path=out / f'viewport-{w}.png')
        print(w, 'errors', errors, 'extra requests', blocked, 'player', p.locator('#view').bounding_box())
        assert not errors and not blocked
        for kind in ['issue','second','sit','feed']:
            p.click('#'+kind)
            assert p.inner_text('#play') == 'Pause'
            if kind=='second':
                assert p.inner_text('#subject')=='G-12'
            if kind=='sit':
                assert submitted['start']-.01<=float(p.input_value('#seek'))<review['start']
                assert p.inner_text('#subject')=='T-0165'
            assert p.locator('.message').bounding_box()['y'] >= -1
            p.click('#play')
        assert not errors and not blocked
        p.close()
    b.close()
