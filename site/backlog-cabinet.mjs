import {ticketFileHref} from './ticket-dossiers.mjs';

const ID=/^T-[0-9]{4,8}$/;
const LIMIT=256;
const byId=id=>document.getElementById(id);
const quantity=(n,word)=>n+' '+word;

export function normalizeBacklog(value){
 if(!value||!Array.isArray(value.ready)||!Array.isArray(value.blocked))return null;
 const {ready,blocked}=value;
 if(ready.length+blocked.length>LIMIT)return null;
 const seen=new Set();
 for(const shelf of [ready,blocked])for(const id of shelf){
  if(typeof id!=='string'||!ID.test(id)||seen.has(id))return null;
  seen.add(id);
 }
 return {ready:[...ready],blocked:[...blocked]};
}

export function cabinetState(tickets,{stale=false,expired=false}={}){
 if(expired)return {kind:'expired',tickets:null};
 if(!tickets)return {kind:'unknown',tickets:null};
 return {kind:stale?'stale':'fresh',tickets};
}

export function createBacklogCabinet(){
 const cabinet=byId('backlog-cabinet'),glance=byId('backlog-glance'),dialog=byId('backlog-dialog');
 const headline=byId('backlog-status'),lists=byId('backlog-lists');
 const modeTag=cabinet.querySelector('[data-cabinet-status]');
 const shelves=['ready','blocked'].map(kind=>{
  const shelf=cabinet.querySelector('[data-shelf='+kind+']');
  return {
   kind,list:byId('backlog-'+kind+'-list'),amount:byId('backlog-'+kind+'-count'),
   empty:byId('backlog-'+kind+'-empty'),label:shelf.querySelector('[data-drawer-label]'),
   note:shelf.querySelector('[data-drawer-note]'),extra:shelf.querySelector('[data-drawer-extra]'),
   folders:[...shelf.querySelectorAll('[data-drawer-folder]')]
  };
 });
 const open=()=>{if(!dialog.open)dialog.showModal();};
 cabinet.addEventListener('click',open);
 glance.addEventListener('click',open);
 let previous='';
 function update({kind,tickets},files){
  const key=JSON.stringify({kind,tickets,files});
  if(previous===key)return;
  previous=key;
  cabinet.dataset.kind=kind;
  glance.dataset.kind=kind;
  modeTag.textContent=kind==='stale'?'STALE':kind==='expired'?'EXPIRED':kind==='unknown'?'?':'';
  const recent=kind==='fresh',readyTotal=tickets?.ready.length,blockedTotal=tickets?.blocked.length;
  const counts=tickets?quantity(readyTotal,'ready')+' · '+quantity(blockedTotal,'blocked'):'';
  const glanceText=recent?(readyTotal?'Tickets · '+quantity(readyTotal,'ready'):'No ready tickets'):
   kind==='stale'?'Tickets · stale snapshot':kind==='expired'?'Tickets · expired snapshot':'Tickets · unverified';
  glance.textContent=glanceText;
  const label=recent?(readyTotal?counts:'No ready tickets · '+quantity(blockedTotal,'blocked')):
   kind==='stale'?'Last snapshot, out of date · '+counts:kind==='expired'?'Last snapshot expired':'No verified ticket snapshot';
  cabinet.setAttribute('aria-label','Open ticket cabinet · '+label);
  glance.setAttribute('aria-label','Open ticket cabinet · '+label);
  headline.textContent=recent?(readyTotal?'Unreserved tickets from the last snapshot.':'No ready tickets at the last snapshot.'):
   kind==='stale'?'Last known snapshot, possibly outdated. It does not confirm current ticket states.':
   kind==='expired'?'The last snapshot expired. The number of ready tickets is unverified.':
   'No verified ticket snapshot. It is unknown whether tickets are ready.';
  lists.hidden=!tickets;
  for(const shelf of shelves){
   const ids=tickets?.[shelf.kind]??null;
   const isReady=shelf.kind==='ready',name=isReady?'READY':'WAITING';
   shelf.label.textContent=name+' · '+(ids?ids.length:'—');
   shelf.note.textContent=ids?(ids.length?'':recent?(isReady?'NONE READY':'NONE BLOCKED'):'0 AT SNAPSHOT'):(isReady?'UNVERIFIED':'NO COUNT');
   const extra=ids?Math.max(0,ids.length-shelf.folders.length):0;
   shelf.extra.textContent=extra?'+'+extra:'';
   for(const [index,folder] of shelf.folders.entries()){
    const id=ids?.[index];
    folder.setAttribute('visibility',id?'visible':'hidden');
    const text=folder.querySelector('text');
    text.textContent=id??'';
    text.setAttribute('font-size',isReady?(id?.length>6?'15':'19'):(id?.length>6?'11':'15'));
   }
   shelf.amount.textContent=ids?String(ids.length):'';
   shelf.empty.hidden=!ids||!!ids.length;
   shelf.empty.textContent=recent?(isReady?'No ready tickets.':'No blocked tickets.'):'None at this snapshot.';
   if(ids&&ids.length>8)shelf.list.tabIndex=0;
   else shelf.list.removeAttribute('tabindex');
   shelf.list.replaceChildren(...(ids??[]).map(id=>{
    const folder=document.createElement('li');
    const href=ticketFileHref(files,id);
    if(href){
     const a=document.createElement('a');
     a.href=href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=id;
     folder.append(a);
    }else folder.textContent=id;
    return folder;
   }));
  }
 }
 update(cabinetState(null));
 return {update,close:()=>{if(dialog.open)dialog.close();}};
}
