import {publicLabel} from './public-label.mjs';
import {splitSlotModel} from './slot-model.mjs';

const REPO='https://github.com/frguthmann/Agentic_WebGPU';
const REF=/^[a-f0-9]{40}$/;
const PATH=/^tasks\/(?:backlog|active|done)\/(T-[0-9]{4,8})-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;
const LIMIT=262;
export const ticketId=id=>typeof id==='string'&&/^T-[0-9]{4,8}$/.test(id);
export const prNumber=n=>Number.isSafeInteger(n)&&n>0&&n<=99_999_999;
const prHref=n=>REPO+'/pull/'+n;
const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const pathMatches=(id,path)=>typeof path==='string'&&path.length<=128&&PATH.exec(path)?.[1]===id;

export function normalizeTicketFiles(raw){
 if(!record(raw)||Object.keys(raw).length!==2||typeof raw.ref!=='string'||!REF.test(raw.ref)||!record(raw.byId))return null;
 const entries=Object.entries(raw.byId);
 if(entries.length>LIMIT||entries.some(([id,path])=>!ticketId(id)||!pathMatches(id,path)))return null;
 return {ref:raw.ref,byId:Object.fromEntries(entries)};
}

export function ticketFileHref(files,id){
 if(!ticketId(id)||typeof files?.ref!=='string'||!REF.test(files.ref))return null;
 const path=files.byId?.[id];
 return pathMatches(id,path)?REPO+'/blob/'+files.ref+'/'+path.split('/').map(encodeURIComponent).join('/'):null;
}

// The paper sits at the counter edge, clear of the main working motion and the corridor.
const DOCKS={
 plan:[17.55,47.25,'Planning'],bench1:[25.2,47.55,'Workbench A'],bench2:[37.65,47.5,'Workbench B'],
 bench3:[49.3,47.45,'Workbench C'],spec:[67.55,48.15,'Spec review'],rules:[79.2,48.15,'Rules review'],
 final:[86.25,47.35,'Final check'],git:[91.0,76.8,'Git backup'],diagnostic:[86.25,47.35,'Diagnostic'],
 // In the hands of a Crux who stands beside a station.
 'beside-bench1':[23.5,57.3,'Beside the workbenches'],'beside-bench2':[34.7,57.3,'Beside the workbenches'],'beside-bench3':[45.7,57.3,'Beside the workbenches'],
 'beside-spec':[60.0,57.3,'Second spec review'],'beside-rules':[73.1,57.3,'Second rules review']
};
export function workstationDossiers(slots,assignments,gate,files,freshness){
 const placed=new Map();
 const ticketsByPR=new Map();
 for(const s of slots)if((s.state==='active'||s.state==='waiting')&&prNumber(s.pr)&&ticketId(s.ticket)){
  if(!ticketsByPR.has(s.pr))ticketsByPR.set(s.pr,new Set());
  ticketsByPR.get(s.pr).add(s.ticket);
 }
 function linkedTicket(pr){
  const ids=ticketsByPR.get(pr);
  return ids?.size===1?[...ids][0]:null;
 }
 function add(role,ticket,pr){
  if(!Object.hasOwn(DOCKS,role)||placed.has(role))return;
  const id=ticketId(ticket)?ticket:null,number=prNumber(pr)?pr:null;
  if(!id&&!number)return;
  const [x,y,station]=DOCKS[role];
  placed.set(role,{role,x,y,station,id,number,href:number?prHref(number):ticketFileHref(files,id)});
 }
 for(const [i,s] of slots.entries()){
  const a=assignments[i];
  if(a?.kind==='active'||a?.kind==='waiting')add(a.role,s.ticket??linkedTicket(s.pr),s.pr);
 }
 // The planner can have a real subject before a ticket or pull request exists.
 if(!freshness?.expired&&(!placed.has('plan')||freshness?.stale)){
  const planners=slots.filter(s=>s.role==='planner'&&s.state==='active');
  if(planners.length===1){
   const planner=planners[0];
   const assignment=assignments[slots.indexOf(planner)];
   const topic=splitSlotModel(planner.label).label.trim();
   if(assignment?.kind==='active'&&assignment.role==='plan'&&topic){
    const dossier=placed.get('plan');
    const reference=dossier?[dossier.id,dossier.number?'#'+dossier.number:null].filter(Boolean).join(' · '):'';
    const display={role:'plan',x:13.6,y:51.35,station:DOCKS.plan[2],topic,href:dossier?.href??null};
    placed.set('plan',freshness?.stale?{...display,stale:true,reference}:display);
   }
  }
 }
 if(gate?.state==='active')add('final',linkedTicket(gate.pr),gate.pr);
 return [...placed.values()];
}

const graphic='<svg viewBox="0 0 100 48" aria-hidden="true" focusable="false"><path class="dossier-shadow" d="M22 9H96L83 43H4z"/><path class="dossier-card" d="M22 6h23l6 4h43L82 39H6z"/><path class="dossier-fold" d="M7 39h75l-2 3H5z"/><text x="50" y="29" class="dossier-number dossier-primary"></text><text x="48" y="34" class="dossier-number dossier-secondary"></text></svg>';

// General role labels do not identify a planning subject; keep that uncertainty visible.
export function compactPlannerTopic(topic,reference=''){
 const cleaned=topic.trim();
 if(/^(?:planification en cours|planning)[.!]?$/i.test(cleaned))return reference||'Subject unspecified';
 const display=publicLabel(cleaned);
 return reference?reference+' · '+display:display;
}

export function createWorkstationDossiers(layer){
 const known=new Map();
 function update(dossiers){
  const wanted=new Set(dossiers.map(d=>d.role));
  for(const [role,{el}] of known)if(!wanted.has(role)){el.remove();known.delete(role);}
  for(const d of dossiers){
   const key=JSON.stringify(d),old=known.get(d.role);
   if(old?.key===key)continue;
   const el=document.createElement(d.href?'a':d.topic?'button':'span');
   if(d.topic){
    el.className='live-plan-topic';
    el.dataset.station=d.role;el.style.left=d.x+'%';el.style.top=d.y+'%';
    const subject=d.reference?d.reference+' · '+publicLabel(d.topic):publicLabel(d.topic);
    el.title=(d.stale?'Dernier relevé · ':'')+d.station+' : '+subject;
    const label=document.createElement('span');label.className='live-plan-topic-label';
    label.textContent=compactPlannerTopic(d.topic,d.reference);
    if(d.stale){
     el.dataset.stale='true';
     const hint=document.createElement('span');hint.className='live-plan-topic-hint';hint.textContent='Last snapshot';el.append(hint);
    }
    el.append(label);
    if(d.href){el.href=d.href;el.target='_blank';el.rel='noopener noreferrer';el.setAttribute('aria-label',el.title);}
    else{
     el.type='button';el.setAttribute('aria-label',el.title);
     const detail=document.createElement('span');detail.className='live-plan-topic-detail';detail.textContent=subject;detail.hidden=true;
     el.append(detail);el.setAttribute('aria-expanded','false');
     const set=open=>{detail.hidden=!open;el.setAttribute('aria-expanded',String(open));};
     el.addEventListener('click',()=>set(detail.hidden));
     el.addEventListener('keydown',e=>{if(e.key==='Escape')set(false);});
    }
    if(old)old.el.replaceWith(el);
    else layer.append(el);
    known.set(d.role,{key,el});
    continue;
   }
   const label=d.id??'#'+d.number;
   const detail='Ticket '+label+' · '+d.station+(d.id&&d.number?' · PR #'+d.number:'');
   const dual=!!(d.id&&d.number);
   el.className='live-dossier'+(dual?' dossier-dual':'');
   el.dataset.station=d.role;el.style.left=d.x+'%';el.style.top=d.y+'%';
   el.innerHTML=graphic;
   const text=el.querySelector('.dossier-primary'),secondary=el.querySelector('.dossier-secondary');
   text.textContent=label;
   if(dual){
    text.setAttribute('y','22');
    secondary.textContent='#'+d.number;
    if(secondary.textContent.length>7)secondary.setAttribute('textLength','62');
   }
   if(label.length>8)text.setAttribute('textLength','62');
   if(d.href){
    el.href=d.href;el.target='_blank';el.rel='noopener noreferrer';
    el.setAttribute('aria-label',detail+(d.number?' · open PR':' · open ticket'));
   }else{
    el.setAttribute('role','img');
    el.setAttribute('aria-label',detail+' · unverified link');
   }
   el.title=detail;
   if(old)old.el.replaceWith(el);
   else layer.append(el);
   known.set(d.role,{key,el});
  }
 }
 return {update,clear:()=>update([])};
}
