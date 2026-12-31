import test from 'node:test';
import assert from 'node:assert/strict';
import {createProjection,links} from '../site/v2-state.mjs';
import {createMotion} from '../site/v2-motion.mjs';
import {home,center,edge,dock,scale} from '../site/flexible-layout.mjs';

const now=Date.UTC(2026,0,1);
const ids=Array.from({length:11},(_,i)=>'T-'+(3100+i));
function worker(place,role='implementer',ticket=ids[place-1]){
  return {place,role,ticket,state:'active',label:'Implementing · Requested model A6.3',pr:100+place};
}
function snapshot(agents=[],ready=[],at=now){
  return {version:1,observedAt:new Date(at).toISOString(),agents,backlog:{ready,blocked:[]},
    slots:Array.from({length:7},(_,i)=>({id:i+1,state:'free',role:i===5?'git':'other',label:'Free'})),
    gate:{state:'idle',label:'Idle'}};
}
function viewOf(raw){
  const source=createProjection();
  assert.ok(source.accept(raw));
  return source.view(now);
}
test('missing, old, disconnected and expired observations never become idle workers or invented tickets',()=>{
  const source=createProjection();
  assert.ok(source.view(now).agents.every(a=>a.state==='unknown'));
  assert.equal(source.view(now).ready,null);
  assert.equal(source.accept({version:1}),false);
  assert.equal(source.view(now).signal,'Invalid snapshot');
  const first=snapshot([worker(5)],ids);
  source.accept(first);
  assert.equal(source.accept(snapshot([],[],now-1)),false);
  assert.equal(source.view(now).agents[4].ticket,ids[4]);
  source.disconnect();
  assert.equal(source.view(now).signal,'Connection lost');
  assert.equal(source.view(now).agents[4].model,null);
  source.accept(first);
  assert.equal(source.view(now+2400000).signal,'Live');
  assert.equal(source.view(now+2400001).signal,'Stale');
  const expired=source.view(now+7200001);
  assert.equal(expired.signal,'Expired');
  assert.equal(expired.ready,null);
  assert.ok(expired.agents.every(a=>!a.ticket&&a.state==='unknown'));
});
test('six and seven slot producers, explicit agent places and Git stay independent',()=>{
  for(const length of [6,7]){
    const raw=snapshot();
    raw.slots.length=length;
    delete raw.agents;
    raw.slots[0]={id:1,...worker(1)};
    raw.slots[5]={id:6,role:'git',state:'active',label:'Backing up',pr:111};
    const view=viewOf(raw);
    assert.equal(view.agents.length,6);
    assert.equal(view.agents.filter(a=>a.state==='free').length,5);
    assert.equal(view.git.pr,111);
  }
  const raw=snapshot([worker(6,'spec'),worker(4,'rules'),{...worker(1),state:'waiting',label:'Lecture seule'}]);
  raw.gate={state:'active',label:'Merging',pr:106};
  const v=viewOf(raw);
  assert.equal(v.testing,false);
  assert.equal(v.agents[5].role,'Spec review');
  assert.equal(v.agents[5].badge,'A6.3*');
  assert.equal(v.agents[3].role,'Rules review');
  assert.equal(v.agents[0].role,'Read-only');
  assert.equal(v.agents[0].still,true);
  raw.gate.label='Tests running';
  assert.ok(viewOf(raw).testing);
});
test('real ticket links are validated, including PRs and explicit requested versus confirmed models',()=>{
  const raw=snapshot([{...worker(3),label:'Implementing · Model S6.2'}]);
  raw.ticketFiles={ref:'a'.repeat(40),byId:{'T-3102':'tasks/active/T-3102-fixture.md'}};
  const v=viewOf(raw);
  assert.equal(v.agents[2].badge,'S6.2');
  const urls=links(v.files,ids[2],103);
  assert.equal(urls.length,2);
  assert.match(urls[0].href,/\/blob\/a{40}\/tasks\/active\/T-3102-fixture.md$/);
  assert.deepEqual(links(v.files,ids[0],'https://invalid'),[]);
  assert.equal(viewOf({...raw,backlog:{ready:ids,blocked:[ids[0]]}}).ready,null);
});
test('ready addresses survive reordering, holes, reuse and overflow',()=>{
  const source=createProjection();
  source.accept(snapshot([],ids));
  const first=source.view(now);
  assert.equal(first.drawer,2);
  source.accept(snapshot([],ids.slice(1).reverse(),now+1));
  assert.deepEqual(source.view(now+1).slots,[null,...ids.slice(1)]);
  source.accept(snapshot([],['T-9999',...ids.slice(1)],now+2));
  assert.deepEqual(source.view(now+2).slots,['T-9999',...ids.slice(1)]);
  assert.deepEqual(first.slots,ids);
});
test('a unique ready-to-active transition produces a physical pickup and delivery, even with repeated updates',()=>{
  const m=createMotion();
  const source=createProjection();
  source.accept(snapshot([],ids.slice(0,8)));
  const free=source.view(now);
  source.accept(snapshot([worker(2,'implementer',ids[6])],ids.filter((_,i)=>i<8&&i!==6),now+1));
  const active=source.view(now+1);
  m.update(free,0);
  m.update(active,1);
  const seen=new Set();
  for(let t=1;t<20;t+=1/60){
    m.update(active,t);
    const pose=m.frame(t)[1];
    if(!pose)break;
    if(pose.order){
      assert.equal(pose.order,ids[6]);
      seen.add(pose.kind);
      if(pose.kind==='deliver'){
        const d=dock(2,0);
        assert.equal(pose.x+44*scale*pose.face,d.x);
        assert.ok(Math.abs(pose.y-31*scale-d.y)<.001);
      }
    }
  }
  assert.deepEqual([...seen],['pickup','carry','deliver']);
  assert.ok(m.frame(20).every(p=>!p));
});
test('no pickup is inferred on initial load, ambiguous assignment, stale reconnect or reduced motion',()=>{
  const idle=viewOf(snapshot([],ids));
  const next=viewOf(snapshot([worker(1),worker(2,'rules',ids[0])]));
  const m=createMotion();
  m.update(next,0);
  assert.ok(m.frame(0).every(p=>!p));
  m.update(idle,1,true);
  m.update(next,2);
  assert.ok(m.frame(2).every(p=>!p?.pending));
  m.update({...idle,stale:true},3);
  m.update(next,4);
  assert.ok(m.frame(4).every(p=>!p));
});
test('all six routes can overlap, stay in the aisles and reach their own benches and seats',()=>{
  const m=createMotion();
  const free=viewOf(snapshot()),working=viewOf(snapshot(ids.slice(0,6).map((_,i)=>worker(i+1))));
  m.update(free,0);
  for(const [at,to] of [[1,working],[31,free]]){
    m.update(to,at);
    let concurrent=0,last;
    for(let i=0;i<30*60;i++){
      const poses=m.frame(at+i/60);
      concurrent=Math.max(concurrent,poses.filter(p=>p?.kind==='walk').length);
      const points=poses.map((p,j)=>p??(to===working?home(j+1):{x:146+j*77,y:1295}));
      for(const [j,p] of points.entries()){
        if(last)assert.ok(Math.hypot(last[j].x-p.x,last[j].y-p.y)<6.1);
        for(let k=1;k<=6;k++){
          if(p.y>edge(k)+55&&p.y<edge(k)+155)assert.ok(Math.abs(p.x-center(k))>=195);
        }
        for(const q of points.slice(j+1))assert.ok(Math.hypot(p.x-q.x,p.y-q.y)>60);
      }
      last=points;
    }
    assert.ok(concurrent>=2);
    assert.ok(m.frame(at+30).every(p=>!p));
  }
});
test('a cancelled ticket drops out of a trip, and a reconnect starts at the latest observation',()=>{
  const free=viewOf(snapshot([],ids.slice(0,1)));
  const active=viewOf(snapshot([worker(1)]));
  const m=createMotion();
  m.update(free,0);
  m.update(active,1);
  assert.equal(m.frame(1)[0].pending.id,ids[0]);
  m.update(viewOf(snapshot([worker(1,'implementer',ids[1])])),2);
  assert.equal(m.frame(2)[0].pending,null);
  for(let t=2;t<15;t+=.05)assert.ok(!m.frame(t)[0]?.order);
  m.update(free,16,true);
  m.update({...active,resync:true},17);
  assert.ok(m.frame(17).every(p=>!p));
});
test('simultaneous pickups use distinct IDs and reserve the cabinet only while collecting',()=>{
  const m=createMotion();
  m.update(viewOf(snapshot([],ids.slice(0,2))),0);
  m.update(viewOf(snapshot([worker(1),worker(2)])),1);
  let together=false;
  const deliveries=new Set();
  for(let t=1;t<30;t+=1/60){
    const poses=m.frame(t).filter(Boolean);
    if(poses.filter(p=>p.kind==='walk').length===2)together=true;
    assert.ok(poses.filter(p=>p.kind==='pickup').length<2);
    for(const p of poses){
      if(p.order)assert.equal(p.order,ids[p.from-1]);
      if(p.kind==='deliver')deliveries.add(p.order);
    }
  }
  assert.ok(together);
  assert.equal(deliveries.size,2);
});
