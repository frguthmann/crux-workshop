import {home,aisle,row,dock,cabinetSlot,drawerOf,scale} from './flexible-layout.mjs';

// Each identity has a permanent place on the lounge bench, including when
// all six are free. The approach runs in front of the occupied seats.
export const seat=p=>({x:146+(p-1)*77,y:1295});
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
const point=(x,y)=>({x,y});
const grip=(d,face)=>point(d.x-44*face*scale,d.y+31*scale);
const loungeExit=point(610,1027);
function deskPath(p){
  const desk=home(p),lane=aisle(p),gap=desk.x<612?412:812;
  return [point(gap,1027),point(gap,lane),point(desk.x,lane),desk];
}

// A handoff is a visual interpolation between two observations, never a
// new source of work. Do not infer a pickup on load, re-sync or ambiguity.
function pickup(before,after,a){
  if(!a.ticket||a.state!=='active'||a.role!=='Implementing'||!after.ready)return null;
  const index=before.slots.indexOf(a.ticket);
  if(index<0||after.ready.includes(a.ticket)||after.slots[index]||after.blocked.includes(a.ticket))return null;
  if(before.agents.some(b=>b.ticket===a.ticket)||after.agents.filter(b=>b.ticket===a.ticket).length!==1)return null;
  if(drawerOf(index)&&before.drawer!==drawerOf(index))return null;
  return {index,id:a.ticket};
}

function journey(p,leaving,order){
  const chair=seat(p);
  const approach=[chair,point(chair.x,1354),point(chair.x,1396),point(610,1396),loungeExit];
  const steps=[];
  let at=leaving?chair:home(p),elapsed=0;
  function step(b,kind='walk',seconds=distance(at,b)/360,face=Math.sign(b.x-at.x)||1){
    if(seconds<=0)return;
    steps.push({a:at,b,start:elapsed,end:elapsed+seconds,kind,face});
    elapsed+=seconds;
    at=b;
  }
  if(leaving){
    step(approach[1],'rise',.45);
    for(const pos of approach.slice(2))step(pos);
    if(order){
      const slot=cabinetSlot(order.index),drop=dock(p,0);
      const face=drop.x<slot.x?-1:1;
      const start=grip(point(slot.x,240),face),finish=grip(drop,face);
      const top=aisle(2),lane=aisle(p);
      for(const pos of [point(412,1027),point(412,top),point(start.x,top),start])step(pos);
      step(start,'release',.45,face);
      step(start,'pickup',.65,face);
      const road=[point(start.x,top)];
      if(row(p)){
        const gap=p===6?812:412;
        road.push(point(gap,top),point(gap,lane));
      }
      for(const pos of [...road,point(finish.x,lane),finish])step(pos,'carry',distance(at,pos)/320,face);
      step(finish,'deliver',.65,face);
      step(home(p));
    }else for(const pos of deskPath(p))step(pos);
  }else{
    for(const pos of [...approach.slice(1),...deskPath(p)].reverse())step(pos);
    step(chair,'sit',.45);
  }
  return {p,steps,order,length:elapsed};
}

function position(path,now){
  const elapsed=now-path.start;
  const step=path.steps.find(s=>elapsed<s.end);
  if(!step)return null;
  const t=Math.max(0,(elapsed-step.start)/(step.end-step.start));
  const {kind,face,a,b}=step;
  const frame=kind==='walk'||kind==='carry'?Math.floor(distance(a,b)*t/21)%4:Math.min(5,Math.floor(t*6));
  const held=path.order&&['pickup','carry','deliver'].includes(kind);
  return {...mix(a,b,t),from:path.p,kind,t,face,frame:kind==='deliver'?5-frame:frame,
    order:held?path.order.id:null,pending:path.order&&elapsed<path.delivery?path.order:null};
}

// Reserve only conflicting stretches of time. Walkers on separate routes
// can depart together. Two pickups cannot operate the same cabinet at once.
function conflict(a,b){
  const start=Math.max(a.start,b.start),end=Math.min(a.end,b.end);
  if(a.order&&b.order&&Math.max(a.release,b.release)<Math.min(a.cleared,b.cleared))return true;
  for(let t=start;t<end;t+=.05){
    const first=position(a,t),second=position(b,t);
    if(first&&second&&distance(first,second)<78)return true;
  }
  return false;
}

export function createMotion(){
  let last,paths=[];
  function trim(now){paths=paths.filter(path=>path.end>now);}
  function update(next,now,reduced=false){
    trim(now);
    if(!last||last.stale||next.stale||next.resync||reduced){
      paths=[];
    }else for(const [i,a] of next.agents.entries()){
      const old=last.agents[i],p=a.place;
      const prior=paths.filter(path=>path.p===p);
      if(a.state==='unknown'||old.state==='unknown'){
        paths=paths.filter(path=>path.p!==p);
        continue;
      }
      // Never keep carrying a cancelled or reassigned ticket.
      for(const path of prior){
        if(path.order&&(path.order.id!==a.ticket||next.slots[path.order.index]||!next.ready||
          next.ready.includes(a.ticket)||next.blocked.includes(a.ticket)||a.role!=='Implementing'||
          next.agents.some(b=>b.place!==p&&b.ticket===a.ticket))){
          path.order=null;
        }
      }
      const leaving=old.state==='free';
      if(leaving===(a.state==='free'))continue;
      const order=leaving&&!prior.length?pickup(last,next,a):null;
      const path=journey(p,leaving,order);
      path.delivery=path.steps.find(s=>s.kind==='deliver')?.end;
      path.start=prior.at(-1)?.end??now;
      path.end=path.start+path.length;
      const release=order?path.steps.find(s=>s.kind==='release').start:0;
      const cleared=order?path.steps.find(s=>s.kind==='pickup').end+.5:0;
      while(true){
        path.release=path.start+release;
        path.cleared=path.start+cleared;
        if(!paths.some(other=>other.p!==p&&conflict(path,other)))break;
        path.start+=.2;
        path.end=path.start+path.length;
      }
      paths.push(path);
    }
    last=next;
  }
  function frame(now){
    trim(now);
    return last.agents.map(a=>{
      const path=paths.find(path=>path.p===a.place);
      if(!path)return null;
      const pos=position(path,now);
      if(now<path.start)return {...pos,kind:path.steps[0].kind==='rise'?'rest':'stand'};
      if(!path.order&&['pickup','carry','deliver','release'].includes(pos.kind)){
        pos.kind=pos.kind==='carry'?'walk':'stand';
        pos.frame%=4;
      }
      return pos;
    });
  }
  return {update,frame};
}
