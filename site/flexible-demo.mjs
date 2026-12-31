import {cel} from './flexible-assets.mjs';
import {replay,target,names,assignments,ticketSource,goals,planners} from './flexible-demo-model.mjs';
import {home,scenes,seat,center,dock,edge,sample,duration,chapters,outlet,cabinetSlot,drawerOf,columns,rackSize,waiting} from './flexible-motion.mjs';
import {cruxCharacters} from './crux-characters.mjs';
import {canvas,ctx,assets,gold,mint,ice,box,label,glow,pool,bevel,coffeeTable,loadRoom,
  resident,paper,sheetInHand,buildRack,readyCabinet,courier,couch,gate,floor,bench} from './flexible-room.mjs';

const $=id=>document.getElementById(id);
function rackLabel(job){
  return 'Built · '+job.id;
}
function printer(place,s){
  const d=dock(place,0),copy=s.kind==='duplicate';
  const t=Math.min(1,s.t*1.22),ease=t*t*(3-2*t);
  // A second pass feeds the rules sheet behind the original spec folder.
  const slot=d.y-(copy?36:24);
  box(ctx,d.x-60,slot-7,120,12,3,'#11172d','#8999bd',2);
  box(ctx,d.x-50,slot-4,100,3,1,gold);
  glow(ctx,d.x,slot,68,'#ffb54544');
  ctx.save();
  ctx.beginPath();ctx.rect(d.x-60,slot,120,49);ctx.clip();
  paper(d.x,slot-23+47*ease,s.order??target);
  ctx.restore();
}

function dispenser(s,time){
  const pending=waiting(s),running=s.kind==='issue',loaded=s.kind==='take';
  const x=outlet.x,y=outlet.y;
  const color=pending.length?mint:ice;
  pool(ctx,x,y+12,109,26,'#10112f91');
  for(const post of [x-60,x+38]){
    box(ctx,post,156,22,92,3,'#646992','#1c1936',3);
    box(ctx,post+3,163,6,78,2,'#b9c9df');
  }
  bevel(ctx,x-94,48,188,174);
  label('GOALS',x,90,30,ice);
  label(pending[0]??'EMPTY',x,129,36,color);
  for(let i=0;i<3;i++)box(ctx,x-60+i*43,144,35,7,3,i<pending.length?color:'#404966');
  for(let i=0;i<6;i++)box(ctx,x-51+i*18,165,11,22,3,'#454e6c','#1a2039');
  box(ctx,x-67,192,134,25,6,'#090f23','#939abe',3);
  box(ctx,x-79,218,158,43,8,'#525982','#101125',4);
  box(ctx,x-67,221,134,30,4,'#363e60','#a4accf',2);
  for(const dx of [-59,-46,42,55])box(ctx,x+dx,224,5,24,2,'#8796bb');
  if(running||loaded){
    glow(ctx,x,223,80,'#74f3c94a');
    box(ctx,x-52,207,104,4,2,mint);
    for(let i=0;i<3;i++)box(ctx,x+71,147+14*i,7,9,2,
      loaded||Math.floor(time*6)%3===i?gold:'#51444c');
  }
  if(running){
    const t=Math.min(1,s.t*1.35);
    ctx.save();ctx.beginPath();ctx.rect(x-63,211,126,56);ctx.clip();
    paper(x,187+57*t*t*(3-2*t),s.goal);
    ctx.restore();
  }
}
function planDesk(a,s,x,y){
  const d=dock(a.place,0);
  // A low filing slot in the rear lip takes the completed plan before
  // the ticket printer uses the same slot.
  box(ctx,d.x-59,y-10,118,10,3,'#1c1c36','#525978',2);
  const t=s.file===a.ticket?Math.max(0,(s.t-.70)/.30):0;
  ctx.save();ctx.beginPath();ctx.rect(d.x-61,y-8,122,57);ctx.clip();
  paper(d.x,d.y-50*t*t*(3-2*t),a.ticket);
  ctx.restore();
  if(t>0)box(ctx,d.x-35,y-9,70,3,1,mint);
}

function machine(s,time){
  const feeding=s.kind==='feed',busy=s.stage===4&&s.kind==='work',done=s.stage===5;
  const queued=s.locations.filter(p=>p==='inside').length;
  const landed=s.locations.includes('gate');
  const state=done?'PASSED':busy?'TESTING':feeding?'INTAKE':landed?'ON BELT':
    queued===2?'LOADED':queued?'QUEUED':s.stage===2?'BLOCKED':'STANDBY';
  const color=done?mint:s.stage===2?'#ff8b86':busy||feeding||landed||queued?gold:ice;
  gate({feeding,busy,done,queued,landed,state,color,t:s.t,folder:target,
    reference:s.stage>=2||feeding?target:'EMPTY'},time);
}
function scene(s,time,agents){
  floor(time);
  dispenser(s,time);
  readyCabinet(s,goalCount(s));
  monitors(s,agents);
  agents.forEach(a=>{
    const x=center(a.place),y=edge(a.place);
    bench(a,s);
    if(s.printer===a.place||s.kind==='duplicate'&&a.place===2)printer(a.place,s);
    if(s.dispatch?.from===a.place&&s.dispatch.at==='printer'&&s.kind!=='liftOrder'){
      const d=dock(a.place,0);
      paper(d.x,d.y,s.dispatch.id);
    }
    buildRack(a,s,y);
    if(a.role==='Planning')planDesk(a,s,x,y);
    if(a.role!=='Break'&&a.place!==s.from)resident(a,time);
  });
  for(const copy of [1,0]){
    if(copy===s.copy&&['lift','carry','lower'].includes(s.kind))continue;
    if(typeof s.locations[copy]!=='number')continue;
    const d=dock(s.locations[copy],copy);
    paper(d.x,d.y,target);
  }
  machine(s,time);
  s.seated.forEach((from,i)=>couch({...seat(i),from,kind:'rest'},time));
  if(s.from){
    if(s.rest&&s.kind!=='walk')couch(s,time);
    else courier({...s,order:s.order??s.goal??target});
  }
  coffeeTable();
}
function monitors(s,agents){
  const count=agents.filter(a=>['Implementing','Fixing'].includes(a.role)).length;
  ctx.save();ctx.translate(0,-18);
  label('● JARVIS',854,100,30,mint);
  label(count+' / 5 writers',854,139,26,ice);
  label(s.stage===2?'SPEC FAILED':s.stage>=4?'BOTH PASSED':titles[s.stage].toUpperCase(),
    854,176,29,s.stage===2?'#ff8b86':gold);
  ctx.restore();
}
const titles=['Build','Review','Repair','Recheck','Gate','Merge'];
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function goalCount(s){
  const count=waiting(s).length;
  return count+(count===1?' goal':' goals');
}
function caption(s){
  const who=names[s.from-1];
  if(s.kind==='drawer')return 'Overflow drawer '+(s.opening?'opens':'closes');
  if(s.kind==='queue')return 'Waiting for both builds to finish';
  if(s.kind==='plan')return names[planners[s.file]-1]+' completes '+s.file;
  if(s.kind==='print')return names[s.printer-1]+' prints '+s.order+' for '+s.source;
  if(s.kind==='duplicate')return 'Cobalt prepares two review copies';
  if(s.order){
    if(s.kind==='liftOrder')return who+' lifts the printed folder';
    if(s.kind==='deposit')return who+' files '+s.order+' in Ready';
    if(s.kind==='pickup')return who+' collects '+s.order;
    if(s.kind==='deliver')return who+' sets down '+s.order;
    if(s.kind==='carry')return who+' carries it to the '+(s.collecting?'bench':'cabinet');
    if(s.ready.includes(s.order)){
      if(s.returning||s.collecting)return who+' heads to the cabinet';
      return who+' returns to the bench';
    }
    if(!s.dispatch)return who+' starts '+s.order;
    return who+' approaches the printer';
  }
  if(s.rack){
    const id=s.jobs[s.from].id;
    return who+' finishes '+id;
  }
  if(s.goal){
    if(s.kind==='issue')return 'Dispenser releases '+s.goal;
    if(s.kind==='take')return who+' picks up '+s.goal;
    if(s.kind==='carry')return who+' carries '+s.goal+' to the bench';
    if(s.kind==='place')return who+' sets down '+s.goal;
    return who+(s.goals[s.goal]==='desk'?' starts planning':' heads to the dispenser');
  }
  if(s.rest){
    if(s.returning)return who+' returns for the fix';
    return who+(s.kind==='walk'?' heads to the sofa':' sits down');
  }
  if(s.kind==='feed')return (s.copy?'Rules':'Spec')+' entering the gate';
  if(s.locations.includes('gate'))return (s.copy?'Rules':'Spec')+' copy on the belt';
  if(s.stage===4&&s.kind==='work')return 'Final tests running';
  if(!s.from)return ['Five builds in parallel','Both reviews in progress','Cobalt fixes the missing case',
    'Spec and rules checked again','Both passed · Gate testing','Gate passed · Merge recorded'][s.stage];
  if(s.locations[s.copy]!==s.from)return s.to==='gate'?
    (s.copy?'Both copies received':'Spec queued · Awaiting rules'):names[s.from-1]+' returns to work';
  const destination=s.to==='gate'?'gate':names[s.to-1];
  return names[s.from-1]+' → '+destination+' · '+(s.copy?'Rules':'Spec')+' copy';
}
function subjectOf(s){
  return s.rack?s.jobs[s.from].id:s.order??s.goal??(s.kind==='plan'?s.file:target);
}
function verdict(s){
  if(s.rack)return 'Build finished';
  if(s.kind==='plan')return 'Planning';
  if(s.kind==='duplicate')return 'Copying';
  if(s.order){
    if(s.kind==='print')return 'Printing';
    if(s.kind==='drawer'||s.ready.includes(s.order))return s.ready.length+' ready';
    if(!s.dispatch)return 'Building';
    return s.collecting?'To worktop':'To cabinet';
  }
  if((s.stage===1||s.stage===3)&&s.locations.every(place=>place===2))return 'Awaiting review';
  if(s.goal)return s.goals[s.goal]==='desk'?'Planning':'Goal pickup';
  if(s.stage===2&&s.locations[1]===5)return 'Spec changes requested';
  if(s.stage===4&&s.locations.includes('inside')){
    if(!s.from)return 'Gate busy';
    return s.locations[1]==='inside'?'Gate loaded':'Spec queued';
  }
  return ['Building','In review','Spec failed · Rules passed','Recheck','Reviews passed','Complete'][s.stage];
}
let time=0,playing=false,following=false,previous='',last=0;
const view=$('view');
const buttons=titles.map((title,i)=>{
  const b=document.createElement('button');
  b.disabled=true;
  const number=document.createElement('span');
  number.textContent=i+1;
  b.append(number,title);
  b.onclick=()=>{
    jump(chapters[i]);
    if(window.scrollY>0)window.scrollTo(0,0);
  };
  document.querySelector('nav').append(b);
  return b;
});
function portrait(img,actor,pose){
  const key=cel(actor,pose);
  if(img.dataset.cel===key)return;
  img.dataset.cel=key;
  img.src=assets[key].src;
}
function render(){
  const s=sample(time),stage=replay[s.stage],agents=assignments(s);
  scene(s,time,agents);
  const carried=['lift','carry','lower','take','place','liftOrder','deposit','pickup','deliver'].includes(s.kind);
  $('delivery').hidden=!carried;
  if(carried){
    const held=sheetInHand(s);
    $('delivery').style.left=held.x/canvas.width*100+'%';
    $('delivery').style.top=held.y/canvas.height*100+'%';
  }
  $('reader').hidden=s.stage<2;
  $('seek').value=time;
  $('clock').textContent=clock(time)+' / '+clock(duration);
  if(following){
    const focus=s.kind==='drawer'?cabinetSlot(7):s.printer?home(s.printer):s.kind==='plan'?home(planners[s.file]):s.kind==='feed'?{x:815,y:1180}:s.from?{x:s.x,y:s.y-28}:
      s.stage>=4?{x:830,y:1180}:home(s.stage===3?3:2);
    const k=canvas.clientWidth/canvas.width;
    const pan=playing ? .20 : 1;
    view.scrollLeft+=Math.round((focus.x*k-view.clientWidth/2-view.scrollLeft)*pan);
    view.scrollTop+=Math.round((focus.y*k-view.clientHeight/2-view.scrollTop)*pan);
  }
  const key=s.start;
  if(previous===key)return;
  previous=key;
  buttons.forEach((b,i)=>{
    b.setAttribute('aria-current',i===s.stage);
    b.classList.toggle('past',i<s.stage);
  });
  $('prev').disabled=s.stage===0;
  $('next').disabled=s.stage===5;
  const plan=s.goal??(s.kind==='plan'?s.file:null);
  $('title').textContent=plan?'Planning · '+plan:s.order?'Ready cabinet · '+s.order:stage.title;
  $('note').textContent=plan?goals[plan]:s.order?
    (s.ready.length>rackSize+1?'Both folders are ready. Cobalt takes T-0165 first. T-0176 stays in its own slot.':
    'Mint plans both tickets. Each stays in the cabinet until a writer collects it.'):stage.note;
  const subject=subjectOf(s);
  $('subject').textContent=subject;
  $('subject').setAttribute('aria-label','Inspect '+subject);
  $('delivery').setAttribute('aria-label','Inspect '+subject);
  $('stock').textContent=s.ready.length+' tickets · '+goalCount(s);
  $('inventory').textContent='Ready tickets · '+s.ready.length;
  $('ready').replaceChildren(...s.ready.map(id=>{
    const source=ticketSource(id),li=document.createElement('li');
    const slot=s.slots.indexOf(id),drawer=drawerOf(slot);
    const location=drawer?'Drawer '+drawer+' · Slot '+(slot%columns+1):'Rack · Slot '+(slot+1);
    const a=link(source.href,id+' · '+source.title);
    const address=document.createElement('span');
    address.textContent=location;
    a.prepend(address);
    li.append(a);
    return li;
  }));
  $('remaining').textContent='Ready goals · '+waiting(s).length;
  $('goals').replaceChildren(...Object.entries(goals).map(([id,title])=>{
    const row=document.createElement('li'),number=document.createElement('b');
    number.textContent=id;
    const state={ready:'Ready',tray:'In tray',hand:'In transit',desk:'Planning',filed:'Filed'}[s.goals[id]];
    row.append(number,' '+title+' · '+state);
    return row;
  }));
  $('status').textContent=caption(s);
  const lead=(s.from??s.printer??planners[plan]??2)-1;
  portrait($('lead'),lead,s.kind==='sit'?'sit-1':'stand');
  $('lead').hidden=s.kind==='drawer'||(!s.from&&s.stage>=4);
  $('lead').style.setProperty('--tone',cruxCharacters[lead].color);
  $('free').textContent=agents.filter(a=>a.role==='Break').length+' free';
  $('verdict').textContent=verdict(s);
  $('verdict').dataset.stage=s.stage;
  agents.forEach((a,i)=>{
    const card=$('list').children[i];
    const role=a.role==='Break'?'Free':a.role;
    portrait(card.querySelector('img'),i,a.role==='Break'?'sit-1':'stand');
    card.querySelector('span').textContent=role;
    const job=s.jobs[a.place];
    card.querySelector('em').textContent=a.ticket??'';
    const extra=job.id&&job.state!=='active'&&job.id!==a.ticket?rackLabel(job):'';
    card.querySelector('small').textContent=extra;
    const bench=document.querySelectorAll('.inspect')[i];
    bench.setAttribute('aria-label',names[i]+' · '+role+(a.ticket?' · '+a.ticket:'')+(extra?' · '+extra:''));
    bench.title=bench.getAttribute('aria-label')+' · View details';
    card.querySelector('b').textContent=a.model?a.model+'*':'';
  });
}
function jump(t){
  time=duration-t<.001?duration:t;
  render();
  if(!playing)setPlaying(false);
}
function tick(now){
  if(!playing)return;
  time=Math.min(duration,time+Math.max(0,Math.min(.08,(now-last)/1000))*Number($('speed').value));
  last=now;render();
  if(time===duration)setPlaying(false);
  else handle=requestAnimationFrame(tick);
}
let handle;
function setPlaying(on){
  if(on&&time===duration)time=0;
  if(on&&!playing){last=performance.now();handle=requestAnimationFrame(tick);}
  if(!on)cancelAnimationFrame(handle);
  playing=on;
  $('play').textContent=on?'Pause':time===duration?'↻ Replay':'Play';
}
function camera(on){
  view.classList.toggle('tracking',on);
  $('camera').textContent=on?'Room':'Follow';
  following=on;
  $('camera').setAttribute('aria-pressed',on);
  if(on)render();else view.scrollTo(0,0);
}
function link(href,text){
  const a=document.createElement('a');
  a.href=href;a.textContent=text;
  a.target='_blank';a.rel='noopener noreferrer';
  return a;
}
function references(id,job){
  const stored=$('stored');
  stored.replaceChildren();
  stored.hidden=!job?.id||job.state==='active'||job.id===id;
  if(!stored.hidden)stored.append(link(ticketSource(job.id).href,rackLabel(job)));
  const source=ticketSource(id);
  $('links').replaceChildren();
  $('references').hidden=!source;
  if(!source)return;
  $('ticketTitle').textContent=source.title;
  $('links').append(link(source.href,'Open '+id+' on GitHub'));
  if(source.pr)$('links').append(link(source.pr,'PR #306'));
}
async function start(){
  await loadRoom();
  let resume=false;
  for(const id of ['subject','reader','delivery'])$(id).onclick=()=>{
    const s=sample(time);
    resume=playing;setPlaying(false);
    $('portrait').hidden=true;
    const idToShow=id==='reader'?target:subjectOf(s);
    $('person').textContent=idToShow;
    $('task').textContent=goals[idToShow]??(id==='reader'?replay[s.stage].gate:verdict(s));
    $('engine').hidden=true;
    references(idToShow);
    $('assignment').showModal();
  };
  for(let place=1;place<=6;place++){
    const button=document.createElement('button');
    button.className='inspect';
    button.setAttribute('aria-label','View '+names[place-1]+'’s assignment');
    button.style.left=(center(place)-151)/canvas.width*100+'%';
    button.style.top=(edge(place)-146)/canvas.height*100+'%';
    button.onclick=()=>{
      resume=playing;setPlaying(false);
      const s=sample(time),a=assignments(s)[place-1];
      $('portrait').hidden=false;
      $('engine').hidden=false;
      references(a.ticket,s.jobs[place]);
      $('portrait').src=assets[cel(place-1,a.role==='Break'?'sit-1':'stand')].src;
      $('person').textContent=names[place-1];
      $('task').textContent=a.role==='Break'?'Available':a.role+(a.ticket?' · '+a.ticket:'');
      if(goals[a.ticket])$('task').textContent+=' · '+goals[a.ticket];
      $('engine').textContent=a.model?'Requested model · '+a.model:'No model assigned';
      $('assignment').showModal();
    };
    $('world').append(button);
    const card=document.createElement('button');
    card.innerHTML='<img alt=""><strong></strong><b></b><span></span><em></em><small></small>';
    card.querySelector('strong').textContent=names[place-1];
    card.style.setProperty('--tone',cruxCharacters[place-1].color);
    card.onclick=button.onclick;
    $('list').append(card);
  }
  $('assignment').onclose=()=>{if(resume)setPlaying(true)};
  for(const id of ['shelf','cabinet','dispenser'])$(id).onclick=()=>{
    resume=playing;setPlaying(false);$('drawers').showModal();
  };
  $('drawers').onclose=()=>{if(resume)setPlaying(true)};
  buttons.forEach(b=>b.disabled=false);
  $('play').disabled=false;
  $('play').onclick=()=>setPlaying(!playing);
  for(const kind of ['sit','feed','issue','second']){
    const clip=scenes.find(s=>kind==='second'?s.goal==='G-12':s.kind===kind&&(kind!=='sit'||s.stage===1));
    const start=kind==='sit'?scenes.find(s=>s.from===clip.from&&s.kind==='lower'&&s.copy===1).start:
      kind==='issue'?0:kind==='second'?clip.start:clip.start-2;
    $(kind).onclick=()=>{
      setPlaying(false);
      jump(start);
      window.scrollTo(0,0);
      setPlaying(true);
    };
  }
  $('prev').onclick=()=>jump(chapters[sample(time).stage-1]);
  $('next').onclick=()=>jump(chapters[sample(time).stage+1]);
  $('seek').max=duration;
  $('seek').oninput=()=>jump(Number($('seek').value));
  $('camera').onclick=()=>camera(!following);
  document.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.repeat||
       document.querySelector('dialog[open]')||event.target.matches('button,input,select'))return;
    if(event.code==='Space'){event.preventDefault();$('play').click();}
    if(event.key==='ArrowRight')$('next').click();
    if(event.key==='ArrowLeft')$('prev').click();
  });

  window.onresize=()=>{
    render();
    if(!following)view.scrollTop=0;
  };
  window.onresize();
  setPlaying(!matchMedia('(prefers-reduced-motion: reduce)').matches);
}
start().catch(e=>{ $('play').textContent='Unavailable';$('note').textContent='Could not load the workshop artwork. Reload to retry.';console.error(e); });
