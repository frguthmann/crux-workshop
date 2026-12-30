// Fixed 1536 × 1024 camera. Positions are feet, never image centres.
import {replay} from './flexible-demo-model.mjs';
import {HANDOFF_ART as art} from './handoff-art.mjs';

export const scale = .8, aisle = 395, edge = 483;
export const center = place => 175 + (place - 1) * 202;
export const home = place => ({x:center(place)-55, y:525});
export const dock = (place,copy) => ({
  x:place==='gate' ? 1340 + copy*52 : center(place)+46,
  y:500 - (place===2 ? copy*12 : 0)
});
const grip = (place,copy,face) => {
  const d=dock(place,copy);
  return {x:d.x-face*(art.dock[0]-art.feet[0])*scale,
          y:d.y+(art.feet[1]-art.dock[1])*scale};
};

// Two physical copies. Both return for correction before being sent back out.
export const scenes=[];
let clock=0;
const locations=[2,2];
function cue(seconds,data){
  scenes.push({...data,locations:[...locations],start:clock,end:clock+seconds});
  clock+=seconds;
}
function deliver(stage,{from,to},copy){
  const face=center(from)<(to==='gate'?1340:center(to)) ? 1 : -1;
  const start=grip(from,copy,face), finish=grip(to,copy,face);
  let foot=home(from);
  const event={stage,from,to,copy,face};
  function walk(dest,held=false){
    const distance=Math.hypot(dest.x-foot.x,dest.y-foot.y);
    cue(distance/218,{...event,kind:held?'carry':'walk',a:foot,b:dest,distance,
      face:Math.sign(dest.x-foot.x)||(held?face:-face)});
    foot=dest;
  }
  function touch(kind){
    cue(.72,{...event,kind,a:foot,b:foot,distance:0});
  }
  walk(start);
  touch('lift');
  walk({...start,y:aisle},true);
  walk({...finish,y:aisle},true);
  walk(finish,true);
  touch('lower');
  locations[copy]=to;
  walk({...finish,y:aisle});
  walk({...home(from),y:aisle});
  walk(home(from));
}
replay.forEach((stage,i)=>{
  stage.moves.forEach((move,copy)=>deliver(i,move,copy));
  cue(i===5?3:4,{stage:i,kind:'work'});
});
export const duration=clock;
export const chapters=replay.map((_,i)=>scenes.find(s=>s.stage===i).start);

export function sample(time){
  const s=scenes.find(s=>time<s.end)??scenes.at(-1);
  const t=Math.max(0,Math.min(1,(time-s.start)/(s.end-s.start)));
  if(s.kind==='work')return {...s,t};
  const travel=s.distance*t;
  const frame=s.distance ? Math.floor(travel/21)%4 : Math.min(5,Math.floor(t*6));
  return {...s,t,frame:s.kind==='lower'?5-frame:frame,
    x:s.a.x+(s.b.x-s.a.x)*t,y:s.a.y+(s.b.y-s.a.y)*t};
}
