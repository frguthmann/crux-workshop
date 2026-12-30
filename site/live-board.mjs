import {readFeed,followFeed} from './live-feed.mjs';
import {normalizeMaintenance,maintenanceState} from './maintenance-panel.mjs';
import {publicLabel} from './public-label.mjs';
import {cruxCharacters,cruxFrame} from './crux-characters.mjs';
import {normalizeBacklog,cabinetState} from './backlog-cabinet.mjs';
import {normalizeOrchestrator,orchestratorState} from './orchestrator-screen.mjs';
import {normalizeTicketFiles,ticketId as ticket,prNumber as pr} from './ticket-dossiers.mjs';
import {activeSlotModel,splitSlotModel} from './slot-model.mjs';
import {isReadOnlySlot,readOnlyReason} from './slot-write-access.mjs';

const CLS={active:'Active',free:'Free',waiting:'Waiting',unknown:'Unknown'};
const ROLES={implementer:'Implementation',planner:'Planning',spec:'Spec review',rules:'Rules review',git:'Git backup',other:'Other'};
const EXPIRE_MS=2*60*60_000;
const STALE_MS=40*60_000;
const GATES={active:'In progress',waiting:'Waiting',idle:'Free',unknown:'Unknown'};
const known=(o,v)=>Object.prototype.hasOwnProperty.call(o,v);
const plain=(v,n)=>typeof v==='string'&&v.length<=n&&v.length>0;
const unknown=id=>({id,state:'unknown',role:'other',label:'No verified state.'});
const empty=(length=6)=>Array.from({length},(_,i)=>unknown(i+1));
const POOL=6;
const isLabeled=s=>known(CLS,s?.state)&&known(ROLES,s.role)&&plain(s.label,180);
const working=s=>s&&s.role!=='git'&&(s.state==='active'||s.state==='waiting');
// The feed lists the agents at work, each with a place of its own, while two of them can share a slot. Place 1 is the first
// Crux, and Agent 1 of the Timeline. An agent from before the places is only in the slots: until it ends, they say more.
function readAgents(list,slots){
 if(!Array.isArray(list))return null;
 const crew=Array.from({length:POOL},(_,i)=>({id:i+1,state:'free',role:'other',label:'Free'}));
 const seen=new Set();
 for(const a of list){
  if(!Number.isInteger(a?.place)||a.place<1||a.place>POOL||seen.has(a.place)||!isLabeled(a)||!working(a))return null;
  seen.add(a.place);crew[a.place-1]={id:a.place,state:a.state,role:a.role,label:a.label,ticket:ticket(a.ticket)?a.ticket:null,pr:pr(a.pr)?a.pr:null};
 }
 return slots.filter(working).length>seen.size?null:crew;
}
export function validateLive(data){
 if(data?.version!==1||typeof data.observedAt!=='string'||!Number.isFinite(Date.parse(data.observedAt))
 ||!Array.isArray(data.slots)||![6,7].includes(data.slots.length))return null;
 const slots=empty(data.slots.length);
 const seen=new Set();
 for(const s of data.slots){
  if(!s||!Number.isInteger(s.id)||s.id<1||s.id>slots.length||seen.has(s.id)||!isLabeled(s))return null;
  seen.add(s.id);slots[s.id-1]={id:s.id,state:s.state,role:s.role,label:s.label,ticket:ticket(s.ticket)?s.ticket:null,pr:pr(s.pr)?s.pr:null};
 }
 const g=data.gate;
 if(!known(GATES,g?.state)||!plain(g.label,180))return null;
 return {version:1,observedAt:data.observedAt,slots,agents:readAgents(data.agents,slots),gate:{state:g.state,label:g.label,pr:pr(g.pr)?g.pr:null},backlog:normalizeBacklog(data.backlog),orchestrator:normalizeOrchestrator(data.orchestrator),ticketFiles:normalizeTicketFiles(data.ticketFiles),maintenance:normalizeMaintenance(data.maintenance)};
}
// The expanded feed has six agent slots and an independent Git operation.
// Visual identities belong to the pool, not to telemetry role or slot numbers.
export const visualSlots=slots=>slots.length===7?slots.filter(s=>s.id!==6):slots;
const sameWork=(a,b)=>working(a)&&working(b)&&a.role===b.role&&(
 a.ticket&&b.ticket?a.ticket===b.ticket:a.pr&&b.pr?a.pr===b.pr:
 a.id===b.id&&(!a.ticket||!b.ticket)&&(!a.pr||!b.pr));
export function allocateVisualSlots(slots,previous=[]){
 const current=visualSlots(slots), remaining=new Set(current), assigned=Array(current.length);
 const put=(i,s)=>{assigned[i]=s;remaining.delete(s);};
 // Retain a unique continuing reservation, even when its telemetry slot changes.
 for(const [i,old] of previous.entries()){
  const matches=[...remaining].filter(s=>sameWork(old,s));
  const exact=matches.find(s=>s.id===old.id);
  if(i<assigned.length&&(exact||matches.length===1))put(i,exact??matches[0]);
 }
 // New work gets an available, previously idle actor before reusing a released one.
 const open=()=>Array.from({length:assigned.length},(_,i)=>i).filter(i=>!assigned[i]);
 for(const s of current.filter(s=>remaining.has(s)&&working(s))){
  const choices=open(), idle=choices.filter(i=>!working(previous[i]));
  const pool=idle.length?idle:choices;
  const preferred=pool.find(i=>previous[i]?.id===s.id);
  put(preferred??pool[0],s);
 }
 // Keep idle and unknown positions stable; arbitrary rotations would imply movement.
 for(const i of open()){
  const same=[...remaining].find(s=>s.id===previous[i]?.id);
  if(same)put(i,same);
 }
 for(const i of open())put(i,remaining.values().next().value);
 return assigned;
}
export function liveView(snapshot,now){
 if(!snapshot)return {slots:empty(),agents:null,backlog:null,orchestrator:null,ticketFiles:null,maintenance:null,time:'No snapshot received',stale:true,retained:false,gate:{state:'unknown',label:'No verification observed.'}};
 const delta=Math.max(0,now-Date.parse(snapshot.observedAt));
 const stale=delta>STALE_MS, expired=delta>EXPIRE_MS;
 const date=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date(snapshot.observedAt));
 return {slots:expired?empty(snapshot.slots.length):snapshot.slots,agents:expired?null:snapshot.agents,backlog:expired?null:snapshot.backlog,orchestrator:expired?null:snapshot.orchestrator,ticketFiles:expired?null:snapshot.ticketFiles,maintenance:expired?null:snapshot.maintenance,time:date,stale,expired,retained:true,gate:expired?{state:'unknown',label:'Last snapshot too old.'}:snapshot.gate};
}
// Only an explicit marker from the publisher confirms a running test process.
// The general gate can also be busy with formatting, a merge, or another check.
export const isRunningTestLabel=label=>typeof label==='string'&&/^(?:Tests en cours|Tests running)(?:$|\s*:\s+\S)/.test(label);
export function testMonitorState(gate,freshness){
 if(freshness?.stale||freshness?.expired||!known(GATES,gate?.state)||gate.state==='unknown')
  return {status:'unknown',text:'Tests unverified'};
 if(gate.state==='active'&&isRunningTestLabel(gate.label))
  return {status:'running',text:'Tests running'};
 return {status:'off',text:'No test reported'};
}
const benches=['bench1','bench2','bench3'];
const seats=['rest','rest2','rest3','rest4','rest5','rest6'];
const roomRoles={planner:'plan',spec:'spec',rules:'rules'};
// Who finds the station of their work taken stands beside it: at work, so never on the sofa.
const besideRoles={implementer:['beside-bench1','beside-bench2','beside-bench3'],spec:['beside-spec'],rules:['beside-rules']};
const keepsBench=s=>s.role==='implementer'&&(s.state==='active'||(s.state==='waiting'&&ticket(s.ticket)));
const isDiagnosing=s=>s?.role==='other'&&s.state==='active'&&/^(?:Diagnostic en cours|Diagnosing|Diagnostic running)(?:$|\s*:\s+\S)/.test(publicLabel(splitSlotModel(s.label).label));
export function stationAssignments(slots,previous=[]){
 const available=new Set(benches), reservations=new Map();
 // Keep every existing reservation before assigning any newcomers.
 for(const [i,s] of slots.entries()){
  const bench=previous[i]?.role;
  if(keepsBench(s)&&available.delete(bench))reservations.set(s.id,bench);
 }
 for(const state of ['active','waiting'])for(const s of slots){
  if(s.state!==state||!keepsBench(s)||reservations.has(s.id)||!available.size)continue;
  const bench=available.values().next().value;
  available.delete(bench);reservations.set(s.id,bench);
 }
 const waiting=slots.filter(s=>s.role!=='git'&&s.state==='waiting'&&!reservations.has(s.id));
 const free=slots.filter(s=>s.state==='free'||(s.role==='git'&&s.state!=='unknown'));
 const lounge=[...waiting,...free];
 const compact=lounge.length===6&&!free.length;
 const seating=compact?'compact':waiting.length?'shared':undefined;
 const loungeRoles=new Map(lounge.map((s,i)=>[s.id,{role:i===5&&!compact?'climb':seats[i],kind:s.role==='git'?'free':s.state,seating}]));
 const standing=['wait1','wait2','wait3','wait4','wait5','wait6'];
 const diagnostics=slots.filter(isDiagnosing);
 const taken=new Set();
 const stationOf=s=>[roomRoles[s.role],...besideRoles[s.role]??[]].find(r=>r&&!taken.has(r)&&taken.add(r))??standing.shift();
 return slots.map(s=>{
  if(s.state==='unknown')return {role:'rest',kind:'unknown'};
  const bench=reservations.get(s.id);
  if(bench)return {role:bench,kind:s.state};
  if(loungeRoles.has(s.id))return loungeRoles.get(s.id);
  if(diagnostics.length===1&&diagnostics[0].id===s.id)return {role:'diagnostic',kind:'active'};
  return {role:stationOf(s),kind:'active'};
 });
}
function appendPR(node,n){
 if(!pr(n))return;
 const a=document.createElement('a');a.textContent='#'+n;a.href='https://github.com/frguthmann/Agentic_WebGPU/pull/'+n;
 a.target='_blank';a.rel='noopener noreferrer';node.append(' ',a);
}
export function createLiveBoard({onChange,onBacklog,onOrchestrator,onDossiers,onMaintenance=()=>{}}){
 const el=id=>document.getElementById(id);
 const out=el('live-source'),roster=el('live-roster'),gate=el('live-gate'),
  writeWarning=el('live-write-warning'),modelNote=el('live-model-note');
 let snapshot=null,pollId=null,stopFeed=null,refreshId=null,shown=false,clock=null,rosterClock=null,err=false,missingFeed=false,characters=[];
 function draw(){
  if(!shown)return;
  const view=liveView(snapshot,Date.now());
  characters=view.agents??allocateVisualSlots(view.slots,characters);
  const stateHint=!view.retained?(err?'Feed unavailable. No status assumed.':'Waiting for the first snapshot.'):(view.expired?'Data too old · states unknown.':view.stale?'Last known state, possibly outdated.':err?'Last known state; refresh unavailable.':'Last observed state.');
  const msg=[view.time,stateHint].join(' · ');
  if(out.textContent!==msg)out.textContent=msg;
  // Ticket changes and expiry do not redraw or reassign the Crux.
  const freshness={stale:view.stale||err||missingFeed,expired:view.expired};
  const readOnlyNames=characters.flatMap((s,i)=>isReadOnlySlot(s,freshness)?[cruxCharacters[i].name]:[]);
  const warning=readOnlyNames.length?'Read-only · '+readOnlyNames.join(', ')+' · write access unavailable':'';
  writeWarning.hidden=!warning;
  if(writeWarning.textContent!==warning)writeWarning.textContent=warning;
  modelNote.hidden=!characters.some(s=>activeSlotModel(s,freshness)?.requested);
  onBacklog(cabinetState(view.backlog,freshness),view.ticketFiles);
  onOrchestrator(orchestratorState(view.orchestrator,freshness));
  onMaintenance(maintenanceState(view.maintenance,freshness));
  gate.textContent=freshness.stale?'Last check unverified.':GATES[view.gate.state]+' · '+publicLabel(view.gate.label);
  if(!freshness.stale)appendPR(gate,view.gate.pr);
  const key=JSON.stringify([view.slots,view.agents])+JSON.stringify(view.gate);
  const viewKey=key+String(freshness.stale);
  if(rosterClock===viewKey){onDossiers(characters,view.gate,view.ticketFiles,freshness,view.orchestrator,view.slots);return;}
  rosterClock=viewKey;
  roster.replaceChildren();
  for(const [actorIndex,s] of characters.entries()){
   const {id:characterId,name,accessory,color}=cruxCharacters[actorIndex];
   const automatic=s.role==='git';
   const idleCrux=automatic&&s.state!=='unknown';
   const readOnly=isReadOnlySlot(s,freshness);
   const plannerStale=freshness.stale&&s.role==='planner'&&s.state==='active';
   const li=document.createElement('li');li.dataset.state=idleCrux?'free':plannerStale?'unknown':s.state;li.dataset.cruxId=characterId;li.dataset.sourceSlotId=s.id;
   if(readOnly)li.dataset.writeAccess='read-only';
   const portrait=document.createElement('img');portrait.className='live-crux-portrait';portrait.alt='';
   portrait.width=128;portrait.height=140;portrait.src='./actors/'+cruxFrame(actorIndex,'stand')+'.png';
   portrait.style.setProperty('--crux-color',color);
   const detail=document.createElement('div');detail.className='live-crux-detail';
   const caption=document.createElement('div');caption.className='live-crux-caption';
   const strong=document.createElement('strong');strong.textContent=name;
   const costume=document.createElement('span');costume.className='live-crux-costume';costume.textContent=accessory+(view.agents?' · Agent '+characterId:'');
   const status=document.createElement('span');status.className='live-crux-status';status.textContent=plannerStale?'Last snapshot':CLS[idleCrux?'free':s.state];
   if(readOnly){status.textContent='Read-only';status.title=readOnlyReason;}
   const role=document.createElement('span');role.className='live-crux-role';role.textContent=automatic||(view.agents&&s.state==='free')?'No station':isDiagnosing(s)?'Diagnostic':ROLES[s.role];
   const task=document.createElement('p');task.textContent=automatic?(idleCrux?'Crux available.':'No recent state verified.'):(s.ticket?s.ticket+' · ':'')+
    (readOnly?readOnlyReason:isReadOnlySlot(s,{})?'Last write access unverified.':publicLabel(splitSlotModel(s.label).label));
   if(!automatic)appendPR(task,s.pr);
   caption.append(strong,costume,status);
   const model=activeSlotModel(s,freshness);
   if(model){
    const badge=document.createElement('span');badge.className='live-crux-model';
    badge.dataset.evidence=model.requested?'requested':'confirmed';
    if(model.stale)badge.dataset.stale='true';
    badge.textContent=model.text;badge.title=model.description;
    badge.setAttribute('aria-hidden','true');
    const explanation=document.createElement('span');explanation.className='live-crux-model-description';
    explanation.textContent=model.description;
    caption.append(badge,explanation);
   }
   detail.append(caption,role,task);li.append(portrait,detail);roster.append(li);
  }
  if(clock!==key){clock=key;onChange(characters);}
  onDossiers(characters,view.gate,view.ticketFiles,freshness,view.orchestrator,view.slots);
 }
 function accept(state){
  if(state===null){err=false;missingFeed=true;return;}
  const next=validateLive(state);
  if(!next)throw Error('protocol');
  if(!snapshot||Date.parse(next.observedAt)>=Date.parse(snapshot.observedAt))snapshot=next;
  err=false;
  missingFeed=false;
 }
 async function refresh(){
  if(!shown||document.hidden||refreshId)return;
  const call=new AbortController();refreshId=call;
  const deadline=setTimeout(()=>call.abort(),9000);
  try{
   accept(await readFeed(call.signal));
  }catch{if(refreshId===call)err=true;}
  finally{clearTimeout(deadline);if(refreshId===call)refreshId=null;draw();}
 }
 function abort(){if(refreshId)refreshId.abort();refreshId=null;}
 function pause(){clearInterval(pollId);pollId=null;stopFeed?.();stopFeed=null;abort();}
 // The state arrives when it changes. The timer only lets its age show.
 function watch(){
  draw();
  pollId=setInterval(draw,20000);
  stopFeed=followFeed(state=>{try{accept(state);}catch{err=true;}draw();},()=>{err=true;draw();});
 }
 function set(visible){
  shown=visible;pause();clock=null;rosterClock=null;
  if(shown){draw();refresh();if(!document.hidden)watch();}
 }
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)pause();
  else if(shown&&!pollId){refresh();watch();}
 });
 el('live-refresh').addEventListener('click',refresh);
 return {set,refresh};
}
