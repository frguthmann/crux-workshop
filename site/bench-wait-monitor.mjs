import {publicLabel} from './public-label.mjs';
import {stations} from './model.mjs';
import {isRunningTestLabel,testMonitorState} from './live-board.mjs';
import {prNumber,ticketId} from './ticket-dossiers.mjs';
import {splitSlotModel} from './slot-model.mjs';
import {isReadOnlySlot,readOnlyReason} from './slot-write-access.mjs';

// The display mounts to each painted front panel, not the floating station pin.
const panelCenters={bench1:27.5,bench2:38.62,bench3:49.55};
const benches=new Map(stations.filter(([key])=>Object.hasOwn(panelCenters,key))
 .map(([key,title])=>[key,{title,x:panelCenters[key],y:51.35}]));
function shortReason(label){
 if(/(?:revues?\s+(?:en cours|démarrées?)|reviews?\s+(?:running|in progress|started)|reviewing)/i.test(label))return 'Review running';
 if(/(?:contrôle|suite complète|full check|check).*(?:lancer|attend|confirmer|bloqu|waiting|needed|pending|confirm|block)/i.test(label))return 'Check waiting';
 if(/revue|review/i.test(label))return 'Review needed';
 if(/fusion|merg/i.test(label))return 'Merge waiting';
 if(/(?:après\s+la\s+suite|créneau.*chromium|chromium.*créneau|after the running suite|waiting for chromium|chromium.*slot)/i.test(label))return 'Waiting for Chromium';
 if(/(?:test|chromium).*(?:lancer|attend|confirmer|needed|waiting|confirm)/i.test(label))return 'Test needed';
 if(/contrôle|validation|check/i.test(label))return 'Check waiting';
 const display=publicLabel(label);
 return display.length>32?display.slice(0,29).trimEnd()+'…':display;
}

export function workstationWaitStatuses(slots,assignments,gate,freshness){
 const waiting=slots.flatMap((s,i)=>{
  const a=assignments[i],bench=benches.get(a?.role);
  if(!bench||a.kind!=='waiting'||s.state!=='waiting'||!ticketId(s.ticket))return [];
  return [{s,bench,role:a.role}];
 });
 const running=testMonitorState(gate,freshness).status==='running';
 const matchingTests=waiting.filter(({s})=>isRunningTestLabel(splitSlotModel(s.label).label.trim())&&(!prNumber(gate?.pr)||s.pr===gate.pr));
 return waiting.map(({s,bench,role})=>{
  const common={role,...bench,ticket:s.ticket,pr:prNumber(s.pr)?s.pr:null};
  if(freshness?.stale||freshness?.expired)return {...common,kind:'unknown',short:'Snapshot too old',reason:'The current wait reason is no longer confirmed.'};
  if(isReadOnlySlot(s,freshness))return {...common,kind:'read-only',short:'Read-only',reason:readOnlyReason};
  const label=splitSlotModel(s.label).label.trim().slice(0,120);
  const explicit=isRunningTestLabel(label);
  // The PR number alone never establishes that this bench is waiting for its test.
  if(running&&explicit&&matchingTests.length===1&&matchingTests[0].s===s)
   return {...common,kind:'testing',short:'Tests running',reason:'Tests are running for this ticket.'};
  if(explicit)return {...common,kind:'unknown',short:'Test unconfirmed',reason:'No active test is confirmed for this ticket.'};
  const reviews=common.pr?slots.filter(r=>r.state==='active'&&r.pr===common.pr&&['spec','rules'].includes(r.role)):[];
  if(reviews.length){
   const roles=[...new Set(reviews.map(r=>r.role==='spec'?'Spec review':'Rules review'))];
   return {...common,kind:'waiting',short:'Review running',reason:roles.join(' and ')+' running for this ticket.'};
  }
  if(/^(?:correction relue|revues? (?:validées?|terminées?|réussies?)|fix reviewed|reviews? (?:complete|completed|passed))[.!]?$/i.test(label)){
   const next=common.pr&&gate?.pr===common.pr&&gate.state==='waiting'?gate.label?.trim():'';
   if(next)return {...common,kind:'waiting',short:shortReason(next),reason:publicLabel(next)};
   return {...common,kind:'unknown',short:'Reason unspecified',reason:'Review is complete; the next step is unconfirmed.'};
  }
  return {...common,kind:'waiting',short:label?shortReason(label):'Unknown reason',reason:publicLabel(label)||'No wait reason was supplied.'};
 });
}

// Visual state only: the source reservation and identity do not change.
export function benchMotionKind(role,kind,testingBenches){
 return kind==='waiting'&&benches.has(role)&&testingBenches.has(role)?'active':kind;
}

export function createBenchWaits(layer){
 const known=new Map();
 function update(rows){
  const byRole=new Map(rows.map(row=>[row.role,row]));
  for(const [role,bench] of benches){
   const row=byRole.get(role)??{role,...bench,kind:'standby'};
   const key=JSON.stringify(row),old=known.get(row.role);
   if(old?.key===key)continue;
   const el=document.createElement('span');
   el.className='bench-wait';
   el.dataset.kind=row.kind;el.dataset.bench=row.role;
   el.style.left=row.x+'%';el.style.top=row.y+'%';
   if(row.kind==='standby'){
    el.setAttribute('aria-hidden','true');
    const glass=document.createElement('span');glass.className='bench-wait-glass';
    el.append(glass);
    if(old)old.el.replaceWith(el);else layer.append(el);
    known.set(row.role,{key,el});
    continue;
   }
   const button=document.createElement('button');
   const detail=(row.pr?'PR #'+row.pr+' · ':'')+row.reason;
   button.type='button';button.className='bench-wait-button';button.title=detail;
   button.setAttribute('aria-label',row.title+' · '+row.short+(row.pr?' · PR #'+row.pr:''));
   const glass=document.createElement('span');glass.className='bench-wait-glass';
   const lamp=document.createElement('i');lamp.setAttribute('aria-hidden','true');
   const label=document.createElement('span');label.className='bench-wait-label';label.textContent=row.short;
   glass.append(lamp,label);button.append(glass);
   const reason=document.createElement('span');
   reason.className='bench-wait-reason';reason.id='bench-wait-reason-'+row.role;reason.textContent=detail;
   button.setAttribute('aria-controls',reason.id);
   const set=open=>{reason.hidden=!open;button.setAttribute('aria-expanded',String(open));};
   set(old?.ticket===row.ticket&&old?.reason?.hidden===false);
   button.addEventListener('click',()=>set(reason.hidden));
   el.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!reason.hidden){set(false);button.focus();event.stopPropagation();}
   });
   el.append(button,reason);
   const focused=old?.button===document.activeElement;
   if(old)old.el.replaceWith(el);else layer.append(el);
   if(focused)button.focus();
   known.set(row.role,{key,el,button,reason,ticket:row.ticket});
  }
 }
 return {update,clear:()=>update([])};
}
