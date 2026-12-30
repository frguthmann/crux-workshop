// Coordinates are foot anchors in the workshop painting.
import {replay,goals,target} from './flexible-demo-model.mjs';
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
  y:edge(p)+17-(p===2?copy*12:0)
});
function grip(p,copy,face){
  const d=dock(p,copy);
  return {x:d.x-face*(art.dock[0]-art.feet[0])*scale,
          y:d.y+(art.feet[1]-art.dock[1])*scale};
}

export const scenes=[];
let clock=0;
const locations=[2,2],seated=[];
// Each bench has one powered rack for its parallel implementation. Store
// immutable records so seeking backwards restores the same visible papers.
const jobs=Object.fromEntries(replay[0].agents.map(({place})=>{
  const build=replay.map(stage=>stage.agents[place-1]).find(a=>a.role==='Implementing'&&a.ticket!==target);
  return [place,{id:build.ticket,state:[2,6].includes(place)?'next':'active'}];
}));
export const outlet=Object.freeze({x:612,y:244});
const custody=Object.fromEntries(Object.keys(goals).map(id=>[id,'ready']));
export const waiting=s=>Object.keys(goals).filter(id=>['ready','tray'].includes(s.goals[id]));
export const seat=index=>({x:181+index*105,y:1354});
function cue(seconds,data){
  scenes.push({...data,jobs:{...jobs},goals:{...custody},locations:[...locations],seated:[...seated],start:clock,end:clock+seconds});
  clock+=seconds;
}
function rack(stage,from,action){
  const job=jobs[from];
  const [expected,state]={
    pause:['active','paused'],finish:['active','built'],
    open:['next','active'],resume:['paused','active']
  }[action];
  if(job.state!==expected||locations.includes(from))throw Error('Occupied rack or bench at '+job.id);
  route({stage,from,face:1,rack:action}).hold('rack',2.2);
  jobs[from]={id:job.id,state};
}
function route(event){
  let foot=event.origin??home(event.from);
  return {
    walk(dest,held=false){
      const distance=Math.hypot(dest.x-foot.x,dest.y-foot.y);
      cue(distance/226,{...event,kind:held?'carry':'walk',a:foot,b:dest,distance,
        face:Math.sign(dest.x-foot.x)||(held||event.goal&&dest.y<aisle(2)?event.face:-event.face)});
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
  if(to!=='gate'&&jobs[to].state==='active'){
    rack(stage,to,[2,4].includes(to)?'pause':'finish');
  }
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
  const next=replay[stage].agents[from-1];
  if(next.role==='Planning')collect(stage,next);
}

// Issued goals use their own custody record. No review copy is moved by
// this trip. The pickup face is also the direction of the loaded walk.
function collect(stage,planner){
  const {place:from,ticket:goal}=planner;
  const face=Math.sign(center(from)-outlet.x);
  const pickup={x:outlet.x-face*(art.dock[0]-art.feet[0])*scale,
    y:outlet.y+(art.feet[1]-art.dock[1])*scale};
  const drop=grip(from,0,face);
  const {walk,hold}=route({stage,from,face,goal});
  const gap=face>0?812:412;
  const top=aisle(2),lane=aisle(from);
  walk({x:home(from).x,y:lane});
  if(top!==lane){
    walk({x:gap,y:lane});
    walk({x:gap,y:top});
  }
  walk({x:pickup.x,y:top});
  walk(pickup);
  hold('issue',1.8);
  custody[goal]='tray';
  hold('take',1.1);
  custody[goal]='hand';
  walk({x:pickup.x,y:top},true);
  if(top!==lane){
    walk({x:gap,y:top},true);
    walk({x:gap,y:lane},true);
  }
  walk({x:drop.x,y:lane},true);
  walk(drop,true);
  hold('place',1.1);
  custody[goal]='desk';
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
  if(i===1)rack(i,6,'open');
  if(i===3)rack(i,4,'resume');
  if(i===4)rack(i,3,'finish');
  if(i===5)rack(i,2,'finish');
  for(const a of stage.agents){
    if(a.role==='Planning'&&custody[a.ticket]==='ready'&&!stage.moves.some(m=>m.from===a.place)){
      collect(i,a);
    }
    if(a.role==='Idle'&&!seated.includes(a.place)&&!stage.moves.some(m=>m.from===a.place)){
      lounge(i,a.place);
    }
  }
  stage.moves.forEach((move,copy)=>deliver(i,move,copy));
  if(i===3)rack(i,2,'resume');
  if(i===1){
    rack(i,2,'open');
    rack(i,3,'pause');
    lounge(i,3,home(3),true);
    rack(i,3,'resume');
  }
  else{
    const finish=stage.agents.find(a=>a.role==='Planning'&&
      replay[i+1]&&replay[i+1].agents[a.place-1].ticket!==a.ticket);
    cue(i===4?7:5,{stage:i,kind:'work',file:finish?.ticket});
    if(finish)custody[finish.ticket]='filed';
  }
});
export const duration=clock;
export const chapters=replay.map((_,i)=>scenes.find(s=>s.stage===i).start);

export function sample(time){
  const s=scenes.find(s=>time<s.end)??scenes.at(-1);
  const t=Math.max(0,Math.min(1,(time-s.start)/(s.end-s.start)));
  if(s.kind==='work')return {...s,t};
  const frame=s.distance?Math.floor(s.distance*t/21)%4:Math.min(5,Math.floor(t*6));
  return {...s,t,frame:s.kind==='lower'||s.kind==='place'?5-frame:frame,
    x:s.a.x+(s.b.x-s.a.x)*t,y:s.a.y+(s.b.y-s.a.y)*t};
}
export function intake(t){
  // Powered rollers take the folder from the dock through the steel opening.
  return center('gate')+269*t*t*(3-2*t);
}
