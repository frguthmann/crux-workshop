// Coordinates are foot anchors in the workshop painting.
import {replay,goals,target,readyTickets,planners} from './flexible-demo-model.mjs';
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
  return reach(dock(p,copy),face);
}
function reach(d,face){
  return {x:d.x-face*(art.dock[0]-art.feet[0])*scale,
          y:d.y+(art.feet[1]-art.dock[1])*scale};
}

export const scenes=[];
let clock=0;
const locations=[],seated=[2];
let dispatch=null;
const jobs=Object.fromEntries([1,2,3,4,5,6].map(p=>[p,
  [2,6].includes(p)?{id:null,state:'empty'}:{id:'T-0'+(170+p),state:'active'}
]));
function available(p){
  return jobs[p].state!=='active'&&!seated.includes(p)&&
    !Object.keys(planners).some(id=>planners[id]===p&&custody[id]==='desk');
}
// Fixed addresses keep neighbours still when a folder is removed.
// Two rows on display, then as many three-pocket drawers as needed.
export const columns=3, rackSize=2*columns;
export const drawerOf=index=>Math.max(0,Math.floor(index/columns)-1);
export const cabinetSlot=index=>({
  x:146+(index%columns)*136,
  y:index<rackSize?108+Math.floor(index/columns)*55:240
});
export function createCabinet(initial=[]){
  const slots=[...initial];
  if(new Set(slots).size!==slots.length)throw Error('Duplicate ready ticket');
  return {
    snapshot:()=>slots.slice(),
    vacancy(){
      const empty=slots.indexOf(null);
      return empty<0?slots.length:empty;
    },
    locate(id){
      const index=slots.indexOf(id);
      if(index<0)throw Error('Missing ready ticket '+id);
      return index;
    },
    deposit(id){
      if(slots.includes(id))throw Error('Already stored '+id);
      slots[this.vacancy()]=id;
    },
    take(id){slots[this.locate(id)]=null;}
  };
}
const cabinet=createCabinet(readyTickets);
let drawer=0;
function showDrawer(stage,order,next){
  if(drawer===next)return;
  if(drawer){
    cue(.9,{stage,order,kind:'drawer',opening:false});
    drawer=0;
  }
  if(next){
    drawer=next;
    cue(.9,{stage,order,kind:'drawer',opening:true});
  }
}

export const outlet=Object.freeze({x:612,y:244});
const custody=Object.fromEntries(Object.keys(goals).map(id=>[id,'ready']));
export const waiting=s=>Object.keys(goals).filter(id=>['ready','tray'].includes(s.goals[id]));
export const seat=index=>({x:181+index*105,y:1354});
function cue(seconds,data){
  const slots=cabinet.snapshot();
  scenes.push({...data,dispatch,drawer,slots,ready:slots.filter(Boolean),jobs:{...jobs},goals:{...custody},locations:[...locations],seated:[...seated],start:clock,end:clock+seconds});
  clock+=seconds;
}
function rack(stage,from){
  const job=jobs[from];
  if(job.state!=='active'||locations.includes(from))throw Error('Occupied rack or bench at '+job.id);
  route({stage,from,face:1,rack:'finish'}).hold('rack',2.2);
  jobs[from]={id:job.id,state:'built'};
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
  // A delivery cannot finish or interrupt somebody else's work.
  if(locations[copy]!==from||(to!=='gate'&&!available(to))){
    throw Error('Recipient is unavailable at bench '+to);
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
  if(!locations.includes(from)&&!Object.entries(planners).some(([goal,p])=>p===from&&custody[goal]==='ready')){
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

// Issued goals use their own custody record. No review copy is moved by
// this trip. The pickup face is also the direction of the loaded walk.
function collect(stage,goal){
  const from=planners[goal];
  if(!available(from)||locations.includes(from)||custody[goal]!=='ready')throw Error('Cannot issue '+goal);
  const face=Math.sign(center(from)-outlet.x);
  const pickup=reach(outlet,face);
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
function sofaPath(from,index,origin){
  const gap=origin.x<612?412:812;
  const path=[origin];
  if(origin.y===home(from).y)path.push({x:origin.x,y:aisle(from)});
  if(origin.y!==aisle('gate')){
    if(path.at(-1).x!==gap)path.push({x:gap,y:path.at(-1).y});
    path.push(...approach(gap,aisle('gate')));
  }
  if(path.at(-1).x!==610)path.push({x:610,y:aisle('gate')});
  path.push({x:610,y:1354},seat(index));
  return path;
}
function lounge(stage,from,origin=home(from)){
  if(!available(from)||locations.includes(from)||dispatch?.from===from)throw Error('Unfinished assignment at '+from);
  const index=seated.length;
  const {walk,hold}=route({stage,from,origin,face:1,rest:true,index});
  for(const p of sofaPath(from,index,origin).slice(1))walk(p);
  hold('sit',.9);
  seated.push(from);
}
function recall(stage,from,order){
  const index=seated.length-1;
  if(seated[index]!==from)throw Error('Expected the implementer on the aisle seat');
  seated.pop();
  const {walk,hold}=route({stage,from,origin:seat(index),face:1,rest:true,index,returning:true,order});
  hold('rise',.9);
  const destination=order?{x:412,y:aisle(2)}:home(from);
  for(const p of sofaPath(from,index,destination).reverse().slice(1))walk(p);
  return destination;
}
// The printer, cabinet tray and both grips use the same physical sheet.
// The transfer record is replaced at each boundary, never mutated in place.
function dispatchPlan(stage,goal,order){
  const from=planners[goal];
  collect(stage,goal);
  cue(5,{stage,kind:'plan',file:goal});
  custody[goal]='filed';
  cue(2,{stage,kind:'print',printer:from,source:goal,order});
  dispatch={id:order,at:'printer',from};
  const index=cabinet.vacancy(),destination=cabinetSlot(index);
  showDrawer(stage,order,drawerOf(index));
  const face=Math.sign(destination.x-dock(from,0).x);
  const start=grip(from,0,face),slot=reach(destination,face);
  const sender=route({stage,from,face,order});
  sender.walk(start);
  sender.hold('liftOrder',1);
  dispatch={...dispatch,at:'sender'};
  sender.walk({...start,y:aisle(from)},true);
  if(row(from)){
    sender.walk({x:812,y:aisle(from)},true);
    sender.walk({x:812,y:aisle(2)},true);
  }
  sender.walk({...slot,y:aisle(2)},true);
  sender.walk(slot,true);
  sender.hold('deposit',1.2);
  cabinet.deposit(order);
  dispatch=null;
  sender.walk({...slot,y:aisle(2)});
  if(row(from)){
    sender.walk({x:812,y:aisle(2)});
    sender.walk({x:812,y:aisle(from)});
  }
  sender.walk({...home(from),y:aisle(from)});
  sender.walk(home(from));
}

// Select the actual stored ID independently of print order or planner.
function implement(stage,order,to){
  const index=cabinet.locate(order);
  showDrawer(stage,order,drawerOf(index));
  const origin=recall(stage,to,order);
  if(!available(to)||locations.includes(to))throw Error('Cannot collect '+order);
  const pickup=reach(cabinetSlot(index),1),finish=grip(to,0,1);
  const recipient=route({stage,from:to,origin,face:1,order,collecting:true});
  recipient.walk({...pickup,y:aisle(2)});
  recipient.walk(pickup);
  recipient.hold('pickup',1.2);
  cabinet.take(order);
  dispatch={id:order,at:'recipient',to};
  recipient.walk({...pickup,y:aisle(2)},true);
  if(row(to)){
    recipient.walk({x:812,y:aisle(2)},true);
    recipient.walk({x:812,y:aisle(to)},true);
  }
  recipient.walk({...finish,y:aisle(to)},true);
  recipient.walk(finish,true);
  recipient.hold('deliver',1.2);
  jobs[to]={id:order,state:'active'};
  dispatch=null;
  recipient.walk(home(to));
  if(drawer&&!cabinet.snapshot().some((id,i)=>id&&drawerOf(i)===drawer)){
    showDrawer(stage,order,0);
  }
}

// Schedule only physical operations. No future assignment is stored in a rack.
dispatchPlan(0,'G-11',target);
dispatchPlan(0,'G-12','T-0176');
implement(0,target,2);
lounge(0,6);
cue(6,{stage:0,kind:'work'});
// The original stays on Cobalt's worktop as the rules copy prints behind it.
cue(2,{stage:0,kind:'duplicate'});
jobs[2]={id:null,state:'empty'};
locations.push(2,2);
cue(2.5,{stage:1,kind:'queue'});
rack(1,4);
rack(1,5);
implement(1,'T-0176',6);
replay[1].moves.forEach((move,copy)=>deliver(1,move,copy));
cue(6,{stage:1,kind:'work'});
recall(2,2);
deliver(2,replay[2].moves[0],0);
deliver(2,replay[2].moves[1],1);
cue(6,{stage:2,kind:'work'});
cue(2.5,{stage:3,kind:'queue'});
rack(3,1);
rack(3,6);
replay[3].moves.forEach((move,copy)=>deliver(3,move,copy));
cue(5,{stage:3,kind:'work'});
deliver(4,replay[4].moves[0],0);
collect(4,'G-13');
deliver(4,replay[4].moves[1],1);
cue(7,{stage:4,kind:'work',file:'G-13'});
custody['G-13']='filed';
cue(5,{stage:5,kind:'work'});
export const duration=clock;
export const chapters=replay.map((_,i)=>scenes.find(s=>s.stage===i).start);

export function sample(time){
  const s=scenes.find(s=>time<s.end)??scenes.at(-1);
  const t=Math.max(0,Math.min(1,(time-s.start)/(s.end-s.start)));
  if(!s.from)return {...s,t};
  const frame=s.distance?Math.floor(s.distance*t/21)%4:Math.min(5,Math.floor(t*6));
  return {...s,t,frame:['lower','place','deposit','deliver'].includes(s.kind)?5-frame:frame,
    x:s.a.x+(s.b.x-s.a.x)*t,y:s.a.y+(s.b.y-s.a.y)*t};
}
export function intake(t){
  // Powered rollers take the folder from the dock through the steel opening.
  return center('gate')+269*t*t*(3-2*t);
}
