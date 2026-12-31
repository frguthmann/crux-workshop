import {dock,cabinetSlot,drawerOf} from './flexible-layout.mjs';
import {ctx,label,bevel,ice,gold,mint,floor,bench,readyCabinet,couch,courier,
  resident,paper,gate,coffeeTable} from './flexible-room.mjs';
import {createMotion,seat} from './v2-motion.mjs';

const motion=createMotion();
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let current,handle,lastDraw=-Infinity;
function monitors(view){
  const count=view.agents.filter(a=>a.state==='active').length;
  const fresh=!view.stale;
  bevel(ctx,518,48,188,153);
  label('CREW',612,94,30,ice);
  label(fresh?count+' / 6':'–',612,138,38,fresh?mint:ice);
  label('ACTIVE',612,174,23,ice);
  label('● JARVIS',854,82,30,fresh&&view.jarvis?mint:ice);
  const event=fresh?view.jarvis?.current:null;
  const title=event?.kind==='awaiting_owner'?'DECISION':event?.kind.toUpperCase()??'UNKNOWN';
  label(title,854,123,Math.min(30,345/title.length),gold);
  const ref=event?.ticket??(event?.pr?'#'+event.pr:'–');
  label(ref,854,160,29,ice);
}
function paint(now){
  const view=current,poses=motion.frame(now);
  const time=reduced.matches||view.stale?0:now;
  floor(time);
  monitors(view);
  const slots=view.slots.slice();
  let drawer=view.drawer;
  // A reserved folder remains physically visible until the courier grips
  // it. It no longer contributes to the feed's available count.
  const transfers=[];
  for(const pose of poses){
    if(!pose?.pending)continue;
    const {index,id}=pose.pending;
    if(pose.order)continue;
    if(drawerOf(index))drawer=drawerOf(index);
    if(pose.kind==='release')transfers.push({id,index,t:pose.t});
    else slots[index]=id;
  }
  readyCabinet({...view,slots,drawer},view.blocked?view.blocked.length+' blocked':'Unknown');
  for(const {id,index,t} of transfers){
    const d=cabinetSlot(index);
    paper(d.x,d.y+(240-d.y)*t*t*(3-2*t),id);
  }
  for(const [i,a] of view.agents.entries()){
    const p=a.place,pose=poses[i];
    const role=a.state==='free'?'Break':view.stale?'Unverified':pose?.pending?'Collecting':pose?'Returning':a.role;
    const display={...a,role,still:a.still||!!pose,ticket:pose?.pending?null:a.ticket};
    bench(display,{locations:[]});
    if(display.ticket){
      const d=dock(p,0);
      paper(d.x,d.y,display.ticket);
    }
    if(pose||a.state==='unknown')continue;
    if(a.state==='free')couch({from:p,x:seat(p).x,y:1354,kind:'rest'},time,.9);
    else resident(display,time);
  }
  const check=view.final;
  const state=view.testing?'TESTING':{active:'ACTIVE',waiting:'WAITING',idle:'STANDBY',unknown:'UNKNOWN'}[check.kind];
  gate({state,busy:view.testing,t:time%4/4,color:view.testing?gold:ice,
    reference:check.ticket??(check.pr?'#'+check.pr:'–')},time);
  for(const pose of poses.filter(Boolean).sort((a,b)=>a.y-b.y)){
    if(['sit','rise','rest'].includes(pose.kind))couch({...pose,y:1354},time,.9);
    else if(pose.kind==='stand')courier({...pose,rack:true});
    else if(pose.kind==='release')courier({...pose,kind:'issue'});
    else courier(pose);
  }
  coffeeTable();
}
function tick(ms){
  handle=null;
  if(!current||document.hidden)return;
  if(ms-lastDraw>=1000/30){
    paint(ms/1000);
    lastDraw=ms;
  }
  if(!reduced.matches&&!current.stale)handle=requestAnimationFrame(tick);
}
export function displayFloor(view){
  current=view;
  motion.update(view,performance.now()/1000,reduced.matches||document.hidden);
  lastDraw=-Infinity;
  if(!handle)handle=requestAnimationFrame(tick);
}
reduced.addEventListener('change',()=>{if(current)displayFloor(current);});
document.addEventListener('visibilitychange',()=>{
  if(current)displayFloor(current);
});
