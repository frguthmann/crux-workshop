// The same contract and expiry policy as V1. Only validated public fields
// reach the renderer. A missing cabinet is different from an empty one.
import {validateLive,liveView,allocateVisualSlots,testMonitorState} from './live-board.mjs';
import {automaticConsoleStates} from './automatic-consoles.mjs';
import {activeSlotModel,splitSlotModel} from './slot-model.mjs';
import {isReadOnlySlot,readOnlyReason} from './slot-write-access.mjs';
import {publicLabel} from './public-label.mjs';
import {ticketFileHref,prNumber} from './ticket-dossiers.mjs';
import {drawerOf} from './flexible-layout.mjs';

export const names=['Saffron','Cobalt','Mauve','Peach','Sand','Mint'];
const roles={planner:'Planning',implementer:'Implementing',spec:'Spec review',rules:'Rules review',other:'Working'};
const status={free:'Free',waiting:'Waiting',unknown:'Unknown',active:'Active'};

export function links(files,ticket,pr){
  const href=ticketFileHref(files,ticket);
  const items=[];
  if(href)items.push({label:ticket,href});
  if(prNumber(pr))items.push({label:'PR #'+pr,href:'https://github.com/frguthmann/Agentic_WebGPU/pull/'+pr});
  return items;
}

function assignment(s,i,view){
  const auto=s.role==='git';
  const state=auto&&s.state!=='unknown'?'free':s.state;
  const occupied=state==='active'||state==='waiting';
  const ticket=occupied?s.ticket:null,pr=occupied?s.pr:null;
  const model=activeSlotModel(s,view);
  const readOnly=isReadOnlySlot(s,view);
  const detail=publicLabel(splitSlotModel(s.label).label);
  const role=readOnly?'Read-only':state==='active'?
    (s.role==='implementer'&&detail==='Fixing'?'Fixing':roles[s.role]):status[state];
  return {place:i+1,name:names[i],state,role,task:occupied?roles[s.role]:null,
    still:view.stale||state!=='active',ticket,pr,badge:model?.text??'–',model,
    detail:readOnly?readOnlyReason:occupied?detail:state==='free'?'Available':'No verified assignment'};
}

function cabinet(backlog,previous){
  if(!backlog)return {ready:null,blocked:null,slots:[],drawer:0};
  const {ready,blocked}=backlog,added=new Set(ready);
  const slots=previous.map(id=>added.delete(id)?id:null);
  for(const id of added){
    const vacant=slots.indexOf(null);
    slots[vacant<0?slots.length:vacant]=id;
  }
  while(slots.length&&!slots.at(-1))slots.pop();
  return {ready,blocked,slots,drawer:drawerOf(slots.length-1)};
}

export function createProjection(){
  let snapshot=null,previous=[],storage=[],problem=null;
  return {
    accept(raw){
      const next=validateLive(raw);
      if(!next){problem=raw===null?'No snapshot':'Invalid snapshot';return false;}
      if(snapshot&&Date.parse(next.observedAt)<Date.parse(snapshot.observedAt))return false;
      snapshot=next;
      problem=null;
      return true;
    },
    disconnect(){problem='Connection lost';},
    view(now){
      const view=liveView(snapshot,now);
      const signal=view.expired?'Expired':problem??(!snapshot?'Connecting':view.stale?'Stale':'Live');
      const stale=signal!=='Live';
      const freshness={...view,stale};
      const crew=view.agents??allocateVisualSlots(view.slots,previous);
      previous=crew;
      const inventory=cabinet(view.backlog,storage);
      storage=inventory.slots;
      const consoles=automaticConsoleStates(view.slots,view.gate,freshness,view.orchestrator);
      const testing=testMonitorState(view.gate,freshness).status==='running';
      return {...inventory,...consoles,testing,signal,stale,time:view.time,
        observedAt:view.expired?null:snapshot?.observedAt??null,
        files:view.ticketFiles,jarvis:view.orchestrator,maintenance:view.maintenance,
        agents:crew.map((s,i)=>assignment(s,i,freshness))};
    }
  };
}
