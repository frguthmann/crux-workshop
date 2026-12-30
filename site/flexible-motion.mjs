// Coordinates are foot anchors in the workshop painting.
import {replay} from './flexible-demo-model.mjs';
import {HANDOFF_ART as art} from './handoff-art.mjs';

export const scale=1.2;
export const rows=[[4,2,5],[1,3,6]];
const row=p=>rows[0].includes(p)?0:1;
export const center=p=>p==='gate'?752:212+400*rows[row(p)].indexOf(p);
export const edge=p=>p==='gate'?1250:458+396*row(p);
// Clear the highest point of the task lamps and tool signs.
export const aisle=p=>edge(p)-(p==='gate'?115:153);
export const home=p=>({x:center(p)-82,y:edge(p)+43});
export const dock=(p,copy)=>({
  x:center(p)+(p==='gate'?0:67),
  y:edge(p)+17-(p===2?copy*14:0)
});
function grip(p,copy,face){
  const d=dock(p,copy);
  return {x:d.x-face*(art.dock[0]-art.feet[0])*scale,
          y:d.y+(art.feet[1]-art.dock[1])*scale};
}

export const scenes=[];
let clock=0;
const locations=[2,2],seated=[];
export const seat=index=>({x:181+index*105,y:1354});
function cue(seconds,data){
  scenes.push({...data,locations:[...locations],seated:[...seated],start:clock,end:clock+seconds});
  clock+=seconds;
}
function route(event){
  let foot=event.origin??home(event.from);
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
// The bookcase extends to x=553. Turn above it when entering from the west.
function approach(x,y){
  if(x===412&&y===aisle('gate'))return [{x,y:1027},{x:610,y:1027},{x:610,y}];
  return [{x,y}];
}
function deliver(stage,{from,to},copy){
  const face=Math.sign(center(to)-center(from));
  const start=grip(from,copy,face),finish=grip(to,copy,face);
  const {walk,hold}=route({stage,from,to,copy,face});
  // Cross rows only through the clear space between the two columns.
  const cross=to==='gate'?(from===1?412:812):(center(from)+center(to))/2;
  const bridge=to!=='gate'&&row(from)===row(to)?[]:[{x:cross,y:aisle(from)},...approach(cross,aisle(to))];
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
  if(replay[stage].agents[from-1].role==='Idle'){
    // A reviewer leaves for the sofa as soon as the copy is down.
    // The operator stays on duty until the gate takes the folder.
    if(to!=='gate')scenes.at(-1).rest=true;
    lounge(stage,from,{...finish,y:aisle(to)});
    return;
  }
  for(const p of bridge.reverse())walk(p);
  walk({...home(from),y:aisle(from)});
  walk(home(from));
}

// Fill seats from the far arm toward the entry. A departing courier
// can continue from the delivery aisle instead of backtracking to work.
function lounge(stage,from,origin=home(from),temporary=false){
  const index=seated.length;
  const {walk,hold}=route({stage,from,origin,face:1,rest:true,index});
  const gap=origin.x<612?412:812;
  const path=[origin];
  if(origin.y===home(from).y)path.push({x:origin.x,y:aisle(from)});
  if(origin.y!==aisle('gate')){
    path.push({x:gap,y:path.at(-1).y},...approach(gap,aisle('gate')));
  }
  if(path.at(-1).x!==610)path.push({x:610,y:aisle('gate')});
  path.push({x:610,y:1354},seat(index));
  for(const p of path.slice(1))walk(p);
  hold('sit',.9);
  if(!temporary){seated.push(from);return}
  hold('rest',6);
  hold('rise',.9);
  // Mark the reverse leg for the activity log.
  for(const p of path.reverse().slice(1)){
    walk(p);
    scenes.at(-1).returning=true;
  }
}
replay.forEach((stage,i)=>{
  for(const a of stage.agents){
    if(a.role==='Idle'&&!seated.includes(a.place)&&!stage.moves.some(m=>m.from===a.place)){
      lounge(i,a.place);
    }
  }
  stage.moves.forEach((move,copy)=>deliver(i,move,copy));
  if(i===1)lounge(i,3,home(3),true);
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
  return center('gate')+269*t*t*(3-2*t);
}
