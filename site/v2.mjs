import {watchWorkshop} from './v2-feed.mjs';
import {names,links} from './v2-state.mjs';
import {cruxCharacters} from './crux-characters.mjs';
import {cel} from './flexible-assets.mjs';
import {center,edge,drawerOf,columns} from './flexible-layout.mjs';
import {loadRoom,canvas} from './flexible-room.mjs';
import {displayFloor} from './v2-floor.mjs';

const $=id=>document.getElementById(id);
function element(tag,text){
  const node=document.createElement(tag);
  if(text!=null)node.textContent=text;
  return node;
}
const pretty=value=>value?value.replaceAll('_',' ').replace(/^./,c=>c.toUpperCase()):'Unverified';
const stamp=iso=>new Date(iso).toLocaleString('en-GB',{timeZone:'Europe/Paris',dateStyle:'short',timeStyle:'short'});
const systems={final:'Final gate',git:'Git backup',jarvis:'Jarvis',maintenance:'Maintenance'};
let view,selected,artReady=false;
function reference({label,href}){
  const a=element('a',label);
  a.href=href;
  a.target='_blank';
  a.rel='noopener noreferrer';
  return a;
}
function inspect(key){
  selected=key;
  const panel=$('body');
  const line=text=>panel.append(element('p',text));
  const refs=(ticket,pr)=>{
    const row=element('div');
    row.className='refs';
    row.append(...links(view.files,ticket,pr).map(reference));
    if(row.childElementCount)panel.append(row);
  };
  $('context').textContent=view.signal+' · '+view.time;
  panel.replaceChildren();
  if(view.stale)line('Current activity is unverified. Any details shown are from the last snapshot.');
  if(typeof key==='number'){
    const a=view.agents[key];
    $('heading').textContent=a.name;
    panel.append(element('h3',[a.role,a.task!==a.role?a.task:null,a.ticket].filter(Boolean).join(' · ')));
    if(a.detail!==a.role)line(a.detail);
    if(a.model)line(a.model.description);
    refs(a.ticket,a.pr);
  }else if(key==='cabinet'){
    $('heading').textContent='Ticket cabinet';
    if(!view.ready)line('No verified inventory.');
    else for(const group of ['ready','blocked']){
      const ids=view[group];
      panel.append(element('h3',pretty(group)+' · '+ids.length));
      for(const ticket of ids){
        const index=view.slots.indexOf(ticket),drawer=drawerOf(index);
        const address=index<0?'Blocked':drawer?'Drawer '+drawer+' · Slot '+(index%columns+1):'Rack · Slot '+(index+1);
        const row=element('div'),[source]=links(view.files,ticket);
        row.className='entry';
        const item=source?reference(source):element('span',ticket);
        if(!source)item.className='ticket';
        row.append(item,element('span',address));
        panel.append(row);
      }
    }
  }else{
    $('heading').textContent=systems[key];
    if(key==='jarvis'){
      if(!view.jarvis)line('No verified activity.');
      else for(const event of [view.jarvis.current,...view.jarvis.history]){
        line([pretty(event.kind),event.ticket,stamp(event.at)+' Paris'].filter(Boolean).join(' · '));
        refs(event.ticket,event.pr);
      }
    }else if(key==='maintenance'){
      const m=view.maintenance;
      line(pretty(m?.phase));
      if(m?.config.nextAt)line('Next run · '+stamp(m.config.nextAt)+' Paris');
      if(m?.last)line('Last run · '+pretty(m.last.result)+' · '+stamp(m.last.startedAt)+' Paris');
      if(m?.metrics.mergedToday!=null)line('Merged today · '+m.metrics.mergedToday);
    }else{
      const s=view[key];
      line(s.label+(s.ticket?' · '+s.ticket:''));
      line(s.reason);
      refs(s.ticket,s.pr);
    }
  }
  if(!$('details').open)$('details').showModal();
}
const cards=names.map((name,i)=>{
  const button=element('button'),portrait=element('img'),hotspot=element('button');
  portrait.alt='';
  button.style.setProperty('--tone',cruxCharacters[i].color);
  button.append(portrait,element('strong',name),element('b'),element('span'),element('em'),element('small'));
  hotspot.className='inspect';
  hotspot.style.left=(center(i+1)-151)/canvas.width*100+'%';
  hotspot.style.top=(edge(i+1)-146)/canvas.height*100+'%';
  button.onclick=hotspot.onclick=()=>inspect(i);
  $('world').append(hotspot);
  $('list').append(button);
  return {button,portrait,hotspot};
});
for(const [key,name] of Object.entries(systems)){
  const button=element('button',name);
  button.id=key;
  button.append(element('span'));
  button.onclick=()=>inspect(key);
  $('systems').append(button);
}
$('shelf').onclick=$('cabinet').onclick=()=>inspect('cabinet');
$('reader').onclick=()=>inspect('final');
$('monitor').onclick=()=>inspect('jarvis');

function update(next){
  view=next;
  const {agents,signal,stale,observedAt,ready,blocked}=view;
  const count=state=>agents.filter(a=>a.state===state).length;
  $('signal').textContent=signal;
  $('signal').dataset.state=signal;
  $('free').textContent=stale?'':count('free')+' free';
  $('summary').textContent=stale?(observedAt?'Last known workshop':'Awaiting verified data'):
    count('active')+' active · '+count('waiting')+' waiting'+(count('unknown')?' · '+count('unknown')+' unknown':'');
  $('fresh').textContent=observedAt?'Observed '+view.time+' Paris':view.time;
  $('warning').hidden=!stale||signal==='Connecting';
  $('warning').textContent='Live activity is unverified. Animation paused.';
  $('stock').textContent=ready?ready.length+' ready · '+blocked.length+' blocked':'Unverified';
  for(const [i,a] of agents.entries()){
    const {button,portrait,hotspot}=cards[i];
    button.dataset.state=stale?'unknown':a.state;
    const src=cel(i,a.state==='free'?'sit-1':'stand');
    if(portrait.getAttribute('src')!==src)portrait.src=src;
    button.querySelector('b').textContent=a.model?.text??'';
    button.querySelector('span').textContent=a.role;
    button.querySelector('em').textContent=[a.ticket,a.pr?'#'+a.pr:null].filter(Boolean).join(' · ');
    button.querySelector('small').textContent=a.state==='waiting'?a.task:a.role==='Planning'&&a.detail!==a.role?a.detail:'';
    hotspot.setAttribute('aria-label',[a.name,a.role,a.ticket].filter(Boolean).join(' · '));
  }
  for(const key of Object.keys(systems)){
    const s=view[key];
    const value=key==='jarvis'?pretty(s?.current.kind):key==='maintenance'?pretty(s?.phase):
      (key==='final'&&view.testing?'Testing':s.label)+(s.pr?' · #'+s.pr:'');
    $(key).querySelector('span').textContent=stale?'Unverified':value;
    $(key).dataset.quiet=String(stale||!s||['idle','unknown'].includes(s.kind));
  }
  if($('details').open)inspect(selected);
  if(artReady)displayFloor(view);
}

$('refresh').onclick=watchWorkshop(update);
loadRoom().then(()=>{
  artReady=true;
  displayFloor(view);
}).catch(()=>{
  const warning=element('p','Workshop artwork unavailable. The crew and inventory are still accessible.');
  $('view').replaceChildren(warning);
});
