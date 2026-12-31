"""Exercise V2 with local files and a controlled read-only feed. Run from repo root."""
from datetime import datetime, timezone, timedelta
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
import shutil
import sys

out = Path(sys.argv[1]).resolve()
out.mkdir(parents=True, exist_ok=True)
root = Path('site').resolve()
url = 'https://workshop.invalid/'
feed = 'https://crux-workshop-default-rtdb.europe-west1.firebasedatabase.app/live.json'
now = datetime.now(timezone.utc)
ids = [f'T-{n}' for n in range(3100, 3110)]

def worker(place, role, ticket, state='active'):
    return dict(place=place, role=role, state=state, ticket=ticket,
                label='Implementing · Requested model A6.3', pr=124)

def snapshot(agents, ready, seconds=0):
    return dict(version=1, observedAt=(now+timedelta(seconds=seconds)).isoformat(),
                slots=[dict(id=i, state='free', role='other', label='Free') for i in range(1,7)],
                agents=agents, backlog=dict(ready=ready,blocked=[ids[9]]),
                gate=dict(state='active',label='Tests running',pr=124),
                ticketFiles=dict(ref='a'*40, byId={t:f'tasks/active/{t}-test.md' for t in ids}))

initial=snapshot([],ids[:8])
active=snapshot([worker(2,'implementer',ids[6]),worker(4,'planner',None),
                 worker(5,'spec',ids[8]),worker(6,'rules',ids[8])],ids[:6]+[ids[7]],1)
active['agents'][1]['label']='Planning'
errors=[]
requests=[]

def intercept(route):
    req=route.request
    requests.append(req.url)
    if req.method=='GET' and req.url==feed:
        route.fulfill(json=json.dumps(initial),headers={'Access-Control-Allow-Origin':'*'})
    elif req.method=='GET' and req.url.startswith(url):
        path=(root/req.url[len(url):]).resolve()
        if path.is_file() and root in path.parents:
            route.fulfill(path=path,content_type='text/javascript' if path.suffix=='.mjs' else None)
        else:
            errors.append(req.url)
            route.abort()
    else:
        errors.append((req.method,req.url))
        route.abort()

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
    p=browser.new_page(viewport=dict(width=1360,height=1060))
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.route('**/*',intercept)
    p.add_init_script("""
      window.EventSource=class extends EventTarget{
        constructor(url){super();window.stream=this;this.url=url}
        close(){this.closed=true}
      };
      window.sendSnapshot=s=>stream.dispatchEvent(new MessageEvent('put',{
        data:JSON.stringify({path:'/',data:JSON.stringify(s)})
      }));
      const fill=CanvasRenderingContext2D.prototype.fillText;
      const draw=CanvasRenderingContext2D.prototype.drawImage;
      window.labels=[];
      CanvasRenderingContext2D.prototype.drawImage=function(...args){
        if(args[0] instanceof HTMLCanvasElement)window.labels=[];
        return draw.apply(this,args);
      };
      CanvasRenderingContext2D.prototype.fillText=function(text,x,y,...rest){
        if(this.canvas.isConnected)labels.push([text,this.getTransform().e,this.getTransform().f]);
        return fill.call(this,text,x,y,...rest)
      };
    """)
    p.goto(url+'v2.html')
    p.wait_for_function("labels.some(([text])=>text==='READY 8')")
    assert p.evaluate('stream.url')==feed
    assert feed in requests and not any('flexible-demo-model' in u or 'flexible-motion' in u for u in requests)
    assert p.inner_text('#free')=='6 free'
    p.screenshot(path=out/'free.png')
    p.click('#shelf')
    assert p.locator('.entry').count()==9
    assert p.locator('.entry').nth(7).inner_text().endswith('Drawer 1 · Slot 2')
    p.keyboard.press('Escape')
    p.evaluate('s=>sendSnapshot(s)',active)
    p.wait_for_function("labels.some(([text])=>text==='Collecting')")
    assert p.inner_text('#free')=='2 free'
    assert p.inner_text('#stock')=='7 ready · 1 blocked'
    # The reserved folder stays on its shelf until the exclusive pickup.
    assert p.evaluate("labels.some(([id,x])=>id==='T-3106' && x===146)")
    p.wait_for_function("labels.some(([id,x,y])=>id==='T-3106' && y>255 && y<450)",timeout=18000)
    p.screenshot(path=out/'pickup.png')
    p.wait_for_function("labels.some(([id,x,y])=>id==='T-3106' && x===679 && y===475)",timeout=12000)
    p.click('.inspect:nth-last-child(5)')
    assert p.inner_text('#heading')=='Cobalt'
    assert 'requested' in p.inner_text('#body')
    assert p.locator('#body a').count()==2
    assert p.locator('#body a').last.get_attribute('href').endswith('/pull/124')
    p.keyboard.press('Escape')
    assert 'Testing' in p.inner_text('#final')
    for w,h in [(390,844),(1280,720),(1360,1060),(384,690),(768,1024),(360,740),
                (844,390),(320,640),(740,360),(412,660),(568,320),(540,560)]:
        p.set_viewport_size(dict(width=w,height=h))
        assert p.evaluate("""()=>{
          const el=document.documentElement;
          const nodes=[...document.querySelectorAll('header,#view,aside,#list button,#systems button')];
          return el.scrollWidth<=innerWidth&&nodes.every(n=>n.getBoundingClientRect().right<=innerWidth+1&&n.scrollWidth<=n.clientWidth+1)
        }"""),w
        assert p.locator('.inspect').count()==6
        if w in (320,390,844,1360):
            p.screenshot(path=out/f'active-{w}.png',full_page=True)
    p.evaluate('s=>sendSnapshot(s)',initial)
    assert p.inner_text('#free')=='2 free'
    p.evaluate('()=>sendSnapshot(null)')
    assert p.text_content('#signal')=='No snapshot'
    assert p.is_visible('#warning')
    p.evaluate('s=>sendSnapshot(s)',active)
    assert p.text_content('#signal')=='Live'
    p.emulate_media(reduced_motion='reduce')
    p.evaluate('s=>sendSnapshot(s)',snapshot([],[],2))
    p.wait_for_function("labels.some(([text])=>text==='READY 0')")
    assert p.inner_text('#free')=='6 free'
    assert not errors,errors
    print('12 viewports, six seats, GET/SSE, cabinet pickup, links, stale event, recovery and reduced motion passed')
    browser.close()
