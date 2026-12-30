import assert from 'node:assert/strict';
import test from 'node:test';
import {replay,countWriters,target} from '../site/flexible-demo-model.mjs';
test('six stable places, at most five writers, explicitly requested models',()=>{
 for(const s of replay){assert.deepEqual(s.agents.map(a=>a.place),[1,2,3,4,5,6]);assert.ok(countWriters(s)<=5);for(const a of s.agents)assert.equal(a.requested,true)}
 assert.equal(countWriters(replay[0]),5);
});
test('fictional dossier goes through parallel review, correction, second review, gate and only then merge',()=>{
 assert.deepEqual(replay[1].moves,[{from:2,to:4},{from:2,to:5}]);
 assert.deepEqual(replay[1].agents.filter(a=>a.ticket===target).map(a=>a.role),['Spec review','Rules review']);
 assert.deepEqual(replay[2].moves,[{from:4,to:2},{from:5,to:2}]);assert.equal(replay[2].agents[1].role,'Fixing');
 assert.deepEqual(replay[3].moves,[{from:2,to:1},{from:2,to:6}]);
 assert.deepEqual(replay[4].moves,[{from:1,to:'gate'},{from:6,to:'gate'}]);
 assert.equal(replay[4].gate,'Testing T-0165');assert.equal(replay.filter(s=>s.merged).length,1);assert.equal(replay.at(-1).gate,'Passed T-0165');
});

import {scenes,sample,chapters,duration,home,dock,aisle,scale} from '../site/flexible-motion.mjs';
test('each courier walks home and neither copy changes desks without a delivery',()=>{
 const copies=[2,2],feet=Array.from({length:6},(_,i)=>home(i+1));
 assert.equal(chapters.length,6);
 for(const s of scenes){
  assert.deepEqual(s.locations,copies);
  if(s.kind==='work')continue;
  assert.deepEqual(s.a,feet[s.from-1]);
  feet[s.from-1]=s.b;
  if(s.kind==="feed")copies[s.copy]="inside";
  if(["carry","lift","lower"].includes(s.kind))assert.equal(copies[s.copy],s.from);
  if(s.kind==='lift'||s.kind==='lower'){
   const d=dock(s.kind==='lift'?s.from:s.to,s.copy);
   assert.ok(Math.abs(s.a.x+44*scale*s.face-d.x)<.001);
   assert.ok(Math.abs(s.a.y-31*scale-d.y)<.001);
   if(s.kind==='lower')copies[s.copy]=s.to;
  }
  if(!s.rest&&Math.abs(s.a.x-s.b.x)>176)assert.ok([aisle(1),aisle(2)].includes(s.a.y));
 }
 assert.deepEqual(copies,["inside","inside"]);
 feet.forEach((f,i)=>assert.deepEqual(f,home(i+1)));
});
test('sample at 60 Hz to check clearance and continuous feet',()=>{
 let last=Array.from({length:6},(_,i)=>home(i+1));
 for(let t=0;t<duration;t+=1/60){
  const s=sample(t);
  last=last.map((p,i)=>s.from===i+1?p:home(i+1));
  if(!s.from)continue;
  const p=last[s.from-1];
  assert.ok(Math.hypot(p.x-s.x,p.y-s.y)<4);
  last[s.from-1]=s;
  assert.ok(s.y<=1250 && s.x>=80 && s.x<1450);
  last.forEach((other,i)=>{
   if(i!==s.from-1)assert.ok(Math.hypot(other.x-s.x,other.y-s.y)>64);
  });
 }
});
