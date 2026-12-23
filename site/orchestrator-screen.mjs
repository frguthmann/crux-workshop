const labels={
 running:['In progress','Coordination','The coordination loop is active.'],
 assigning:['Assignment','Assigned','Jarvis is assigning a ticket.'],
 qualifying:['Checking','Check','Jarvis is checking a candidate.'],
 merged:['Merged','Merge','Jarvis merged a PR.'],
 awaiting_owner:['Decision needed','Decision','Jarvis is waiting for François’s decision.'],
 blocked:['Blocked','Blocker','Jarvis is blocked at this step.'],
 resuming:['Resuming','Resuming','Jarvis is resuming coordination.']
};
const TI=/^T-[0-9]{4,8}$/;
const UTC=/^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}[.][0-9]{3}Z$/;
const byId=id=>document.getElementById(id);
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const localDate=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const record=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const own=(record,key)=>Object.prototype.hasOwnProperty.call(record,key);
const hasOnly=(record,keys)=>Object.keys(record).every(key=>keys.includes(key));

function normalizeEvent(value){
 if(!record(value)||!hasOnly(value,['kind','at','ticket','pr'])||!own(labels,value.kind)
 ||typeof value.at!=='string'||!UTC.test(value.at))return null;
 const date=new Date(value.at);
 if(!Number.isFinite(date.getTime())||date.toISOString()!==value.at)return null;
 const event={kind:value.kind,at:value.at};
 if(own(value,'ticket')){
  if(typeof value.ticket!=='string'||!TI.test(value.ticket))return null;
  event.ticket=value.ticket;
 }
 if(own(value,'pr')){
  if(!Number.isSafeInteger(value.pr)||value.pr<1||value.pr>=100_000_000)return null;
  event.pr=value.pr;
 }
 return event;
}
export function normalizeOrchestrator(value){
 if(!record(value)||!hasOnly(value,['current','history'])||!Array.isArray(value.history)||value.history.length>3)return null;
 const current=normalizeEvent(value.current);
 const history=value.history.map(normalizeEvent);
 return current&&!history.includes(null)?{current,history}:null;
}
export function orchestratorState(snapshot,{stale=false,expired=false}={}){
 if(expired)return {kind:'expired',snapshot:null};
 if(!snapshot)return {kind:'unknown',snapshot:null};
 return {kind:stale?'stale':'fresh',snapshot};
}

function stamp(at,detailed=false){
 const el=document.createElement('time');
 const date=new Date(at);
 el.dateTime=at;
 el.textContent=(detailed?localDate:clock).format(date);
 return el;
}
function refs(node,{ticket,pr}){
 if(ticket)node.append(' · ',ticket);
 if(pr){
  const href=document.createElement('a');
  href.href='https://github.com/frguthmann/Agentic_WebGPU/pull/'+pr;
  href.textContent='#'+pr;
  href.target='_blank';href.rel='noopener noreferrer';
  node.append(' · ',href);
 }
}
export function createOrchestratorScreen(){
 const screen=byId('orchestrator-monitor'),heading=byId('orchestrator-current');
 const freshness=byId('orchestrator-freshness'),history=byId('orchestrator-monitor-events');
 const eyes=byId('orchestrator-eyes');
 const dialog=byId('orchestrator-dialog'),description=byId('orchestrator-status-description');
 const currentDetail=byId('orchestrator-current-detail'),fullHistory=byId('orchestrator-history');
 const historyNote=byId('orchestrator-history-note'),historyHeading=byId('orchestrator-history-title');
 screen.addEventListener('click',()=>{if(!dialog.open)dialog.showModal();});
 let last='';
 function update({kind,snapshot}){
  const key=JSON.stringify({kind,snapshot});if(key===last)return;last=key;
  screen.dataset.kind=kind;
  const current=snapshot?.current,events=snapshot?.history??[];
  if(current)screen.dataset.activity=current.kind;
  else delete screen.dataset.activity;
  const state=current?labels[current.kind][0]:kind==='expired'?'Snapshot expired':'Unverified';
  heading.textContent=state;
  freshness.textContent=kind==='stale'?'STALE':kind==='expired'?'EXPIRED':kind==='unknown'?'?':'';
  freshness.hidden=kind==='fresh';
  screen.setAttribute('aria-label','Open Jarvis’s screen · '+(kind==='stale'?'Stale snapshot · ':'')+state);
  const recentStatus=kind==='stale'?'Last known snapshot, possibly outdated. It does not confirm current activity.':
   kind==='expired'?'The last snapshot expired. Jarvis’s current activity is unverified.':
   kind==='unknown'?'No orchestration activity verified.':
   'Jarvis’s activity at the last snapshot.';
  description.textContent=recentStatus;
  currentDetail.replaceChildren();
  if(current){
   const activity=document.createElement('strong');activity.textContent=labels[current.kind][2];
   currentDetail.append(activity,' ',stamp(current.at,true));refs(currentDetail,current);
  }
  currentDetail.hidden=!current;
  history.replaceChildren(...events.map(({kind,at})=>{
   const row=document.createElement('span');row.className='orchestrator-mini-event';
   const label=document.createElement('span');label.textContent=labels[kind][1];
   row.append(stamp(at),label);
   return row;
  }));
  historyHeading.hidden=!snapshot;
  historyNote.hidden=!snapshot||!!events.length;
  fullHistory.hidden=!events.length;
  fullHistory.replaceChildren(...events.map(event=>{
   const row=document.createElement('li');row.append(stamp(event.at,true),' · ',labels[event.kind][1]);
   refs(row,event);return row;
  }));
 }
 // Why: Use only actual motion supplied by the existing atelier frame loop.
 // Quantize the glance to keep DOM writes out of frames that don't change it.
 let gaze='';
 function track(point){
  const pair=point?[Math.max(-3,Math.min(3,Math.round((point[0]-51.5)/13))),
   Math.max(-2,Math.min(3,Math.round((point[1]-16)/16)))]:null;
  const next=pair?pair.join(':'):'';
  if(next===gaze)return;
  gaze=next;
  eyes.toggleAttribute('data-focused',!!pair);
  eyes.style.setProperty('--gaze-x',String(pair?.[0]??0));
  eyes.style.setProperty('--gaze-y',String(pair?.[1]??0));
 }
 update(orchestratorState(null));
 return {update,track,close:()=>{if(dialog.open)dialog.close();}};
}
