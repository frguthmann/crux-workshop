import assert from 'node:assert/strict';
import test from 'node:test';
import {replay,countWriters,target,assignments,planners} from '../site/flexible-demo-model.mjs';
test('six stable places, at most five writers, explicitly requested models',()=>{
 for(const s of scenes){
  const agents=assignments(s);
  assert.deepEqual(agents.map(a=>a.place),[1,2,3,4,5,6]);
  assert.ok(countWriters({agents})<=5);
  for(const a of agents)assert.equal(a.requested,true);
 }
 assert.equal(countWriters({agents:assignments(scenes[0])}),4);
 assert.equal(countWriters({agents:working(0)}),5);
});
const working=stage=>assignments(scenes.find(s=>s.stage===stage&&s.kind==='work'));
test('fictional dossier goes through parallel review, correction, second review, gate and only then merge',()=>{
 assert.deepEqual(replay[1].moves,[{from:2,to:4},{from:2,to:5}]);
 assert.deepEqual(working(1).filter(a=>a.ticket===target).map(a=>a.role),['Spec review','Rules review']);
 assert.deepEqual(replay[2].moves,[{from:4,to:2},{from:5,to:2}]);assert.equal(working(2)[1].role,'Fixing');
 assert.deepEqual(replay[3].moves,[{from:2,to:1},{from:2,to:6}]);
 assert.deepEqual(replay[4].moves,[{from:1,to:'gate'},{from:6,to:'gate'}]);
 assert.equal(replay[4].gate,'Testing T-0165');assert.equal(replay.filter(s=>s.merged).length,1);assert.equal(replay.at(-1).gate,'Passed T-0165');
});

import {scenes,sample,chapters,duration,home,seat,dock,aisle,scale} from '../site/flexible-motion.mjs';
const initialFeet=()=>[home(1),seat(0),home(3),home(4),home(5),home(6)];
test('each courier reaches a seat or a workbench and neither copy changes desks without a delivery',()=>{
 const copies=[],feet=initialFeet();
 assert.equal(chapters.length,6);
 for(const s of scenes){
  assert.deepEqual(s.locations,copies);
  if(s.kind==='duplicate')copies.push(2,2);
  if(!s.from)continue;
  assert.deepEqual(s.a,feet[s.from-1]);
  feet[s.from-1]=s.b;
  if(s.goal||s.order)continue;
  if(s.kind==="feed")copies[s.copy]="inside";
  if(["carry","lift","lower"].includes(s.kind))assert.equal(copies[s.copy],s.from);
  if(s.kind==='lift'||s.kind==='lower'){
   const d=dock(s.kind==='lift'?s.from:s.to,s.copy);
   assert.ok(Math.abs(s.a.x+44*scale*s.face-d.x)<.001);
   assert.ok(Math.abs(s.a.y-31*scale-d.y)<.001);
   if(s.kind==='lower')copies[s.copy]=s.to;
  }
  if(!s.rest&&Math.abs(s.a.x-s.b.x)>205)assert.ok([aisle(1),aisle(2),aisle('gate')].includes(s.a.y));
 }
 assert.deepEqual(copies,["inside","inside"]);
 feet.forEach((f,i)=>{
   const pos=scenes.at(-1).seated.indexOf(i+1);
   assert.deepEqual(f,pos<0?home(i+1):seat(pos));
 });
});
test('sample at 60 Hz to check clearance and continuous feet',()=>{
 let last=initialFeet();
 for(let t=0;t<duration;t+=1/60){
  const s=sample(t);

  if(!s.from)continue;
  // During another actor's trip the previous courier rests at the exact
  // endpoint, not the last sample taken just before reaching that endpoint.
  const prev=last[s.from-1];
  const p=prev.end<=t-1/60?prev.b:prev;
  assert.ok(Math.hypot(p.x-s.x,p.y-s.y)<4);
  last[s.from-1]=s;
  assert.ok(s.y<=1354 && s.x>=80 && s.x<1160);
  last.forEach((other,i)=>{
   if(i!==s.from-1)assert.ok(Math.hypot(other.x-s.x,other.y-s.y)>64);
  });
 }
});

import {center,edge,intake,rows} from '../site/flexible-motion.mjs';
test('two distinct rows, open crossings, sofa approach and clear coffee table',()=>{
 assert.deepEqual(rows,[[4,2,5],[1,3,6]]);
 const rest=scenes.find(s=>s.stage===1&&s.kind==='work');
 assert.deepEqual(rest.seated,[2]);
 assert.ok(rest.end-rest.start>=6);
 assert.deepEqual(scenes.filter(s=>s.rest&&!s.distance).map(s=>s.kind),['rise','sit','rise','sit','rise','sit','sit','sit','sit']);
 for(let t=0;t<duration;t+=1/60){
  const s=sample(t);
  if(!s.from)continue;
  // Foot space on the far side of each worktop is masked by the front panel.
  for(let p=1;p<=6;p++){
   if(s.y>edge(p)+55&&s.y<edge(p)+155)assert.ok(Math.abs(s.x-center(p))>=195);
  }
  if(s.y>1030)assert.ok(s.x<875);
  if(s.y>1140&&s.y<1310)assert.ok(s.x>545);
  if(s.y>1310)assert.ok(s.y<=1354 && s.x>=181 && s.x<=610);
  if(s.kind==='carry'&&s.a.x!==s.b.x)assert.equal(Math.sign(s.b.x-s.a.x),s.face);
 }
});
test('each physical copy crosses the reader once, before the test cycle and merge',()=>{
 const feeds=scenes.filter(s=>s.kind==='feed');
 assert.deepEqual(feeds.map(s=>s.copy),[0,1]);
 for(const s of feeds){
  assert.equal(s.locations[s.copy],'gate');
  assert.equal(intake(0),dock('gate',s.copy).x);
  assert.equal(sample(s.end).locations[s.copy],'inside');
  for(let i=1;i<=120;i++){
   const delta=intake(i/120)-intake((i-1)/120);
   assert.ok(delta>=0&&delta<3.7);
  }
  assert.ok(intake(1)-26*scale>973);
 }
 const tests=scenes.find(s=>s.stage===4&&s.kind==='work');
 assert.deepEqual(tests.locations,['inside','inside']);
 assert.ok(tests.start>=feeds[1].end&&tests.end<=chapters[5]);
});

test('free agents walk to distinct cushions and never idle at their desks',()=>{
 for(const s of scenes){
  const agents=assignments(s);
  for(const a of agents){
   const onBreak=s.seated.includes(a.place)||(!!s.rest&&!s.returning&&s.from===a.place);
   assert.equal(a.role==='Break',onBreak);
   assert.notEqual(a.role,'Idle');
   if(onBreak)assert.equal(a.model,null);
   else assert.match(a.model,/^[AST]6\.[12]$/);
  }
  assert.equal(new Set(s.seated).size,s.seated.length);
  assert.ok(countWriters({agents})<=5);
  if(s.kind==='sit')assert.deepEqual(s.a,seat(s.seated.length));
  if(s.kind==='work'){
   const free=[[6],[2],[4,5],[4,5,2],[4,5,2,6],[4,5,2,6]][s.stage];
   assert.deepEqual(new Set(s.seated),new Set(free));
  }
 }
 assert.deepEqual(scenes.at(-1).seated,[4,5,2,6]);
});

test('the lounge shelf and gate approach stay clear of all routes',()=>{
  for(let t=0;t<duration;t+=1/60){
    const s=sample(t);
    if(!s.from)continue;
    if(s.y>1040&&s.y<=1310)assert.ok(s.x>=610,'bookcase clearance at '+t);
    if(s.y>=1030)assert.ok(s.x+60<879,'press clearance at '+t);
    if(s.kind==='lower'&&s.to==='gate')assert.ok(s.x>690&&s.x<820);
  }
});

import {ticketSource,readyTickets} from '../site/flexible-demo-model.mjs';
test('each build and cabinet ticket resolves to its own pinned source',()=>{
 const ids=new Set(readyTickets);
 for(const scene of scenes){
  for(const a of assignments(scene)){
   if(a.role==='Implementing'||a.role==='Fixing')assert.match(a.ticket,/^T-\d{4}$/);
   if(a.ticket?.startsWith('T-'))ids.add(a.ticket);
   else assert.equal(ticketSource(a.ticket),null);
  }
 }
 assert.equal(ids.size,12);
 for(const id of ids){
  const source=ticketSource(id);
  assert.match(source.href,/^https:\/\/github\.com\/frguthmann\/Agentic_WebGPU\/blob\/[0-9a-f]{40}\/tasks\/active\//);
  assert.ok(source.href.includes('/'+id+'-')&&source.href.endsWith('.md'));
  assert.equal(source.pr,id===target?'https://github.com/frguthmann/Agentic_WebGPU/pull/306':null);
 }
 for(const id of ['T-0000','constructor','T-0165/..','G-11',null])assert.equal(ticketSource(id),null);
});

import {goals} from '../site/flexible-demo-model.mjs';
import {outlet,waiting} from '../site/flexible-motion.mjs';
test('every planning job comes from the dispenser, travels in hand and lands before work',()=>{
 const ids=Object.keys(goals);
 assert.deepEqual(scenes.filter(s=>s.kind==='issue').map(s=>s.goal),ids);
 assert.deepEqual(scenes.filter(s=>s.kind==='take').map(s=>s.from),[6,6,1]);
 assert.deepEqual(waiting(scenes[0]),ids);
 assert.deepEqual(waiting(scenes.at(-1)),[]);
 for(const id of ids){
  const trip=scenes.filter(s=>s.goal===id);
  const steps=trip.filter(s=>s.kind!=='walk'&&s.kind!=='carry');
  assert.deepEqual(steps.map(s=>s.kind),['issue','take','place']);
  const [issue,take,place]=steps;
  assert.equal(issue.goals[id],'ready');
  assert.equal(take.goals[id],'tray');
  assert.deepEqual(issue.b,take.a);
  assert.ok(waiting(take).includes(id));
  assert.ok(!waiting(sample(take.end)).includes(id));
  for(const s of trip.filter(s=>s.kind==='carry'||s.kind==='place'))assert.equal(s.goals[id],'hand');
  for(const [s,d] of [[take,outlet],[place,dock(place.from,0)]]){
   assert.ok(Math.abs(s.a.x+44*scale*s.face-d.x)<.001);
   assert.ok(Math.abs(s.a.y-31*scale-d.y)<.001);
  }
  assert.equal(sample(place.end).goals[id],'desk');
  assert.deepEqual(trip.at(-1).b,home(place.from));
 }
 for(const s of scenes){
  for(const a of assignments(s)){
   if(a.role==='Planning')assert.equal(s.goals[a.ticket],'desk');
   if(s.goal&&['Collecting','Carrying'].includes(a.role))assert.equal(a.ticket,s.goal);
  }
 }
 assert.deepEqual(scenes.filter(s=>s.file).map(s=>s.file),ids);
 for(const id of ids){
  const file=scenes.find(s=>s.file===id);
  const place=scenes.find(s=>s.goal===id&&s.kind==='place');
  for(const s of scenes.filter(s=>s.start>=place.end)){
   assert.equal(s.goals[id],s.start<file.end?'desk':'filed');
   if(s.start<file.end)assert.equal(assignments(s)[planners[id]-1].ticket,id);
  }
 }
});
test('a delivery can only use an available bench after the assigned build has ended',()=>{
 const finished=new Set();
 const checked=[];
 for(const scene of scenes){
  const s=sample((scene.start+scene.end)/2);
  const agents=assignments(s);
  for(const a of agents){
   const job=s.jobs[a.place];
   if(job.state==='active'){
    assert.equal(a.ticket,job.id);
    assert.ok(!s.locations.includes(a.place));
    assert.ok(!Object.entries(s.goals).some(([goal,state])=>
     state==='desk'&&planners[goal]===a.place));
   }
   if(a.role==='Implementing')assert.ok(job.state==='active');
  }
  if(s.kind==='rack'){
   const job=s.jobs[s.from],next=sample(s.end).jobs[s.from];
   assert.equal(s.rack,'finish');
   assert.deepEqual(next,{id:job.id,state:'built'});
   if(s.rack==='finish')finished.add(job.id);
  }
  for(const a of agents){
   if(a.role==='Implementing')assert.ok(!finished.has(a.ticket));
   if(a.role==='Spec review'||a.role==='Rules review')assert.ok(finished.has(s.jobs[a.place].id));
  }
  if(s.kind==='lower'&&s.to!=='gate'){
   const job=s.jobs[s.to];
   assert.ok(['empty','built'].includes(job.state));
   if(!s.locations.includes(s.to)){
    assert.equal(agents[s.to-1].role,'Receiving');
    assert.equal(agents[s.to-1].ticket,null);
   }
   assert.equal(assignments(sample(s.end))[s.to-1].ticket,target);
   assert.deepEqual(sample(s.end).jobs[s.to],job);
   checked.push(job.id);
  }
 }
 assert.deepEqual(checked,['T-0174','T-0175',null,null,'T-0171','T-0176']);
 assert.deepEqual([...finished],['T-0174','T-0175','T-0171','T-0176']);
});

test('Mauve works uninterrupted and the spec verdict calls Cobalt back for the fix',()=>{
 for(const s of scenes){
  const agents=assignments(s);
  assert.equal(agents[2].ticket,'T-0173');
  assert.equal(agents[2].role,'Implementing');
  assert.equal(s.jobs[3].state,'active');
  assert.notEqual(s.from,3);
  assert.ok(agents.every(a=>a.ticket!=='T-0178'));
  for(const a of agents.filter(a=>a.role==='Break')){
   assert.ok(!s.locations.includes(a.place));
   assert.notEqual(s.jobs[a.place].state,'active');
  }
  if(s.stage===1&&s.rest&&!s.order){
   assert.equal(s.from,2);
   assert.deepEqual(s.locations,[4,5]);
  }
  if(s.returning&&!s.order){
   assert.equal(s.stage,2);
   assert.equal(s.from,2);
   assert.deepEqual(s.locations,[4,5]);
   assert.equal(replay[s.stage].verdict,'Spec changes requested · Rules passed');
  }
 }
 assert.ok(readyTickets.includes('T-0178'));
 for(const stage of [1,3]){
  const queue=scenes.find(s=>s.stage===stage);
  assert.equal(assignments(queue)[1].role,'Queued');
  assert.deepEqual(queue.locations,[2,2]);
 }
});

import {cabinetSlot,createCabinet,drawerOf,rackSize} from '../site/flexible-motion.mjs';
for(const [goal,id,from,to] of [['G-11',target,6,2],['G-12','T-0176',6,6]]){
 test(goal+' produces exactly one physical '+id+' via the ready cabinet',()=>{
  const steps=scenes.filter(s=>s.order===id&&['print','liftOrder','deposit','pickup','deliver'].includes(s.kind));
  assert.deepEqual(steps.map(s=>s.kind),['print','liftOrder','deposit','pickup','deliver']);
  const [print,lift,deposit,pickup,deliver]=steps;
  assert.equal(print.source,goal);
  assert.equal(print.printer,from);
  assert.equal(print.goals[goal],'filed');
  assert.equal(print.start,scenes.find(s=>s.file===goal).end);
  assert.deepEqual([lift.from,deposit.from,pickup.from,deliver.from],[from,from,to,to]);
  const cabinet=cabinetSlot(pickup.slots.indexOf(id));
  for(const [s,d] of [[lift,dock(from,0)],[deposit,cabinet],[pickup,cabinet],[deliver,dock(to,0)]]){
   assert.ok(Math.abs(s.a.x+44*scale*s.face-d.x)<.001);
   assert.ok(Math.abs(s.a.y-31*scale-d.y)<.001);
  }
  assert.equal(assignments(sample(deliver.end))[to-1].role,'Implementing');
  for(const s of scenes){
   const t=s.start,agents=assignments(s);
   if(t<print.start)assert.ok(agents.every(a=>a.ticket!==id));
   if(t<deliver.end){
    assert.ok(Object.values(s.jobs).every(job=>job.id!==id));
    assert.ok(!agents.some(a=>a.ticket===id&&['Implementing','Fixing','Spec review','Rules review'].includes(a.role)));
    if(id===target)assert.deepEqual(s.locations,[]);
   }
   if(t<pickup.end&&(from!==to||t>=deposit.end))assert.notEqual(agents[to-1].ticket,id);
   if(t>=print.end&&t<deliver.end){
    const at=t<lift.end?'printer':t<deposit.end?'sender':t<pickup.end?'cabinet':'recipient';
    if(at==='cabinet'){
     assert.equal(s.slots[pickup.slots.indexOf(id)],id);
     assert.notEqual(s.dispatch?.id,id);
    }else{
     assert.equal(s.dispatch.id,id);
     assert.equal(s.dispatch.at,at);
    }
    if(at==='sender'||at==='recipient'){
     assert.equal(s.from,at==='sender'?from:to);
     assert.ok(['carry','deposit','deliver'].includes(s.kind));
    }
   }
   assert.equal(s.ready.includes(id),t>=deposit.end&&t<pickup.end);
  }
 });
}
test('seeking in either direction restores the full inventory and crew',()=>{
 const snapshots=scenes.map(s=>structuredClone(sample((s.start+s.end)/2)));
 for(const s of [...snapshots].reverse().concat(snapshots)){
  assert.deepEqual(sample((s.start+s.end)/2),s);
  assert.deepEqual(s.ready,s.slots.filter(Boolean));
  assert.deepEqual(s.slots.slice(0,rackSize),readyTickets);
  assert.equal(new Set(s.ready).size,s.ready.length);
  if(s.kind==='rise'&&s.order)assert.ok(s.ready.includes(s.order));
  for(const a of assignments(s)){
   if(a.role.includes('review'))assert.equal(s.locations[a.role==='Spec review'?0:1],a.place);
  }
 }
});
test('the delivered originals stay on their worktops until copying or filing',()=>{
 const duplicate=scenes.filter(s=>s.kind==='duplicate');
 assert.equal(duplicate.length,1);
 for(const [id,p] of [[target,2],['T-0176',6]]){
  const drop=scenes.find(s=>s.kind==='deliver'&&s.order===id);
  const finish=id===target?duplicate[0]:scenes.find(s=>s.rack&&s.from===p);
  assert.ok(finish.start>drop.end);
  for(const s of scenes){
   const onBench=s.start>=drop.end&&s.start<finish.end;
   const papers=Object.values(s.jobs).filter(j=>j.id===id);
   if(onBench){
    assert.deepEqual(s.jobs[p],{id,state:'active'});
    assert.equal(papers.length,1);
    assert.ok(!s.seated.includes(p));
    if(s!==finish)assert.equal(assignments(s)[p-1].role,'Implementing');
   }else if(id!==target&&s.start>=finish.end){
    assert.deepEqual(papers,[{id,state:'built'}]);
    assert.equal(s.jobs[p].id,id);
   }else assert.equal(papers.length,0);
   if(s.start>=drop.end)assert.notEqual(s.dispatch?.id,id);
   assert.equal(s.locations.length,s.start>=duplicate[0].end?2:0);
  }
 }
});
test('Mint fills two pockets before pickup and the second stays put through the first build',()=>{
 const changes=scenes.filter((s,i)=>!i||scenes[i-1].ready.length!==s.ready.length);
 assert.deepEqual(changes.map(s=>s.ready.length),[6,7,8,7,6]);
 assert.deepEqual(scenes.filter(s=>s.kind==='deposit').map(s=>s.from),[6,6]);
 const [first,second]=scenes.filter(s=>s.kind==='pickup');
 assert.deepEqual(first.slots,[...readyTickets,target,'T-0176']);
 assert.deepEqual(second.slots,[...readyTickets,null,'T-0176']);
 assert.deepEqual(scenes.filter(s=>s.kind==='drawer').map(s=>s.opening),[true,false]);
 for(const s of scenes){
  if(s.ready.length>6)assert.equal(s.drawer,1);
  if(s.start>=first.end&&s.start<second.end)assert.equal(s.slots[7],'T-0176');
 }
});
test('shared storage reuses empty pockets and preserves IDs across drawer boundaries',()=>{
 const store=createCabinet(readyTickets);
 for(const id of ['a','b','c','d'])store.deposit(id);
 const full=store.snapshot();
 assert.equal(drawerOf(store.locate('d')),2);
 assert.throws(()=>store.deposit('b'));
 store.take('b');
 assert.throws(()=>store.take('b'));
 store.deposit('e');
 assert.deepEqual(store.snapshot(),[...readyTickets,'a','e','c','d']);
 store.take(readyTickets[0]);
 store.deposit('f');
 assert.equal(store.locate('f'),0);
 assert.deepEqual(full,[...readyTickets,'a','b','c','d']);
});
