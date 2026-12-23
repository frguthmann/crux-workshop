import {publicLabel} from './public-label.mjs';
import {ticketId,prNumber} from './ticket-dossiers.mjs';

const labels={active:'In progress',waiting:'Waiting',idle:'Idle',unknown:'Unverified'};
const unknown=(reason='No recent state verified.')=>({kind:'unknown',label:labels.unknown,reason,pr:null,ticket:null});
function uniqueTicket(slots,pr){
 if(!prNumber(pr))return null;
 const matching=new Set(slots.filter(s=>(s?.state==='active'||s?.state==='waiting')&&s.pr===pr&&ticketId(s.ticket)).map(s=>s.ticket));
 return matching.size===1?[...matching][0]:null;
}
function fromSource(source,slots,name){
 const kind=source?.state==='free'?'idle':source?.state;
 const reason=typeof source?.label==='string'&&source.label.length<=180&&!/[\p{C}<>]/u.test(source.label)?source.label.trim():'';
 if(kind==='idle'){
  const saved=name==='git'&&/^(?:Dernière fusion vérifiée|Last merge verified)$/i.test(reason)&&prNumber(source.pr)?source.pr:null;
  return {kind,label:labels.idle,reason:saved?'Last merge verified':'No operation in progress.',pr:saved,ticket:null};
 }
 if((kind!=='active'&&kind!=='waiting')||!reason)return unknown();
 const pr=prNumber(source.pr)?source.pr:null;
 return {kind,label:labels[kind],reason:publicLabel(reason),pr,ticket:uniqueTicket(slots,pr)};
}
export function automaticConsoleStates(slots,gate,freshness,orchestrator){
 if(freshness?.stale!==false||freshness.expired===true)
  return {final:unknown('Last snapshot unverified.'),git:unknown('Last snapshot unverified.')};
 const observed=Array.isArray(slots)?slots:[];
 const git=observed.filter(slot=>slot?.role==='git');
 const lastMerge=[orchestrator?.current,...(orchestrator?.history??[])].find(event=>event?.kind==='merged'&&prNumber(event.pr));
 const saved=lastMerge?{kind:'idle',label:'Idle',reason:'Last merge verified',pr:lastMerge.pr,ticket:null}:unknown();
 return {final:fromSource(gate,observed,'final'),git:git.length===1?fromSource(git[0],observed,'git'):git.length===0?saved:unknown()};
}
export function updateAutomaticConsoles(root,states){
 for(const name of ['final','git']){
  const node=root?.querySelector(`[data-console="${name}"]`);
  if(!node)continue;
  const state=states?.[name]??unknown(),pr=prNumber(state.pr)?state.pr:null;
  const dossier=[ticketId(state.ticket)?state.ticket:null,pr?'#'+pr:null].filter(Boolean).join(' · ');
  node.dataset.state=state.kind;
  for(const [selector,text] of [['[data-console-label]',state.label],['[data-console-reason]',state.reason],['[data-console-dossier]',dossier]]){
   const field=node.querySelector(selector);
   if(field&&field.textContent!==text)field.textContent=text;
  }
  node.title=[state.label,state.reason,dossier].filter(Boolean).join(' · ');
  node.setAttribute('aria-label',(name==='final'?'Final check':'Git backup')+' · '+node.title);
  if(pr){node.href='https://github.com/frguthmann/Agentic_WebGPU/pull/'+pr;node.target='_blank';node.rel='noopener noreferrer';}
  else{node.removeAttribute('href');node.removeAttribute('target');node.removeAttribute('rel');}
 }
}
