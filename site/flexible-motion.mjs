// Coordinates are foot anchors in the workshop painting.
import {replay} from './flexible-demo-model.mjs';
import {HANDOFF_ART as art} from './handoff-art.mjs';

export const scale=1.08;
export const rows=[[4,2,5],[1,3,6]];
const row=p=>rows[0].includes(p)?0:1;
export const station=p=>'AB'[row(p)]+(rows[row(p)].indexOf(p)+1);
export const center=p=>p==='gate'?730:212+400*rows[row(p)].indexOf(p);
export const edge=p=>p==='gate'?1250:458+396*row(p);
export const aisle=p=>edge(p)-115;
export const home=p=>({x:center(p)-80,y:edge(p)+38});
export const dock=(p,copy)=>({
  x:center(p)+(p==='gate'?0:71),
  y:edge(p)+19-(p===2?copy*14:0)
});
function grip(p,copy,face){
  const d=dock(p,copy);
  return {x:d.x-face*(art.dock[0]-art.feet[0])*scale,
          y:d.y+(art.feet[1]-art.dock[1])*scale};
}

export const scenes=[];
let clock=0;
const locations=[2,2];
function cue(seconds,data){
  scenes.push({...data,locations:[...locations],start:clock,end:clock+seconds});
  clock+=seconds;
}
function route(event){
  let foot=home(event.from);
  return {
    walk(dest,held=false){
      const distance=Math.hypot(dest.x-foot.x,dest.y-foot.y);
      cue(distance/226,{...event,kind:held?'carry':'walk',a:foot,b:dest,distance,
        face:Math.sign(dest.x-foot.x)||(held?event.face:-event.face)});
      foot=dest;
    },
    hold(kind,seconds=.8){
      cue(seconds,{...event,kind,a:foot,b:foot,distance:0});
    }
  };
}
function deliver(stage,{from,to},copy){
  const face=Math.sign(center(to)-center(from));
  const start=grip(from,copy,face),finish=grip(to,copy,face);
  const {walk,hold}=route({stage,from,to,copy,face});
  // Cross rows only through the clear space between the two columns.
  const cross=to==='gate'?(from===1?412:812):(center(from)+center(to))/2;
  const bridge=to!=='gate'&&row(from)===row(to)?[]:[{x:cross,y:aisle(from)},{x:cross,y:aisle(to)}];
  walk(start);
  hold('lift');
  walk({...start,y:aisle(from)},true);
  for(const p of bridge)walk(p,true);
  walk({...finish,y:aisle(to)},true);
  walk(finish,true);
  hold('lower');
  locations[copy]=to;
  walk({...finish,y:aisle(to)});
  if(to==='gate'){
    hold('feed',3.2);
    locations[copy]='inside';
  }
  for(const p of bridge.reverse())walk(p);
  walk({...home(from),y:aisle(from)});
  walk(home(from));
}

function breakTime(){
  const {walk,hold}=route({stage:1,from:3,face:1,rest:true});
  // Keep clear of both sofa arms and the coffee table. Approach from the front.
  const path=[home(3),{x:home(3).x,y:aisle(3)},{x:412,y:aisle(3)},{x:412,y:1135},
    {x:570,y:1135},{x:570,y:1336},{x:413,y:1336}];
  for(const p of path.slice(1))walk(p);
  hold('sit',.9);
  hold('rest',6);
  hold('rise',.9);
  for(const p of path.reverse().slice(1))walk(p);
}
replay.forEach((stage,i)=>{
  stage.moves.forEach((move,copy)=>deliver(i,move,copy));
  if(i===1)breakTime();
  else cue(i===4?7:5,{stage:i,kind:'work'});
});
export const duration=clock;
export const chapters=replay.map((_,i)=>scenes.find(s=>s.stage===i).start);

export function sample(time){
  const s=scenes.find(s=>time<s.end)??scenes.at(-1);
  const t=Math.max(0,Math.min(1,(time-s.start)/(s.end-s.start)));
  if(s.kind==='work')return {...s,t};
  const frame=s.distance?Math.floor(s.distance*t/21)%4:Math.min(5,Math.floor(t*6));
  return {...s,t,frame:s.kind==='lower'?5-frame:frame,
    x:s.a.x+(s.b.x-s.a.x)*t,y:s.a.y+(s.b.y-s.a.y)*t};
}
export function intake(t){
  // Powered rollers take the folder from the dock through the steel opening.
  return center('gate')+291*t*t*(3-2*t);
}
