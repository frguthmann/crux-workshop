import {atlas,cel,folder,art,files} from './flexible-assets.mjs';
import {replay,target} from './flexible-demo-model.mjs';
import {scale,home,center,dock,edge,sample,duration,chapters} from './flexible-motion.mjs';
import {cruxCharacters} from './crux-characters.mjs';
import {HANDOFF_ART} from './handoff-art.mjs';

const $=id=>document.getElementById(id);
const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
const assets={};
const load=async path=>{
  const img=new Image();
  img.src=globalThis.workshopArt?.[path]??'./'+path;
  await img.decode();
  assets[path]=img;
};
const gold='#ffcf74',mint='#76f6d2',ice='#a9c7ff';
const colors={'Spec review':'#d6a8ff','Rules review':'#ffb3ca',Planning:mint,
  Implementing:ice,Fixing:gold,Idle:'#acaccb',Delivering:gold,Returning:gold};
const names=['Saffron','Cobalt','Mauve','Peach','Sand','Mint'];

function box(c,x,y,w,h,r,fill,line,width=2){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
  if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke();}
}
function label(str,x,y,size,color,align='center'){
  ctx.font='bold '+size+'px monospace';
  ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(str,x,y);
}
function shadow(x,y,w){
  ctx.fillStyle='#11132b77';ctx.beginPath();
  ctx.ellipse(x,y,w,7,0,0,2*Math.PI);ctx.fill();
}

// Reuse the open floor, desk fronts and lighting from the proposal map.
// Build the furniture once. The rear edge masks legs while the hands clear it.
const room=document.createElement('canvas');
room.width=canvas.width;room.height=canvas.height;
function furnish(){
  const c=room.getContext('2d'),img=assets[art];
  c.drawImage(img,0,0);
  c.drawImage(img,540,601,888,228,101,326,1334,275);
  c.setLineDash([25,10]);
  c.strokeStyle='#edbd68';c.lineWidth=5;
  c.beginPath();c.moveTo(117,608);c.lineTo(1419,608);c.stroke();
  c.setLineDash([]);
  for(let i=1;i<=7;i++){
    const x=i===7?1365:center(i),w=i===7?152:184;
    c.save();c.translate(x,edge);
    box(c,-w/2-4,38,w+8,69,10,'#16193370');
    c.drawImage(img,346,496,152,47,-w/2,36,w,60);
    box(c,-w/2,0,w,48,5,'#545788','#11132e',4);
    const top=c.createLinearGradient(0,0,0,38);
    top.addColorStop(0,'#939bcc');top.addColorStop(1,'#c7d7fa');
    box(c,-w/2,0,w,37,4,top,'#1a1c43',3);
    box(c,-w/2+3,33,w-6,3,1,'#e5e8ff');
    box(c,-w/2+8,48,w-16,46,5,'#14162e','#737bb0',3);
    if(i<7){
      box(c,20,2,52,29,4,'#67749c','#464e79');
      box(c,-43,10,49,19,3,'#596486','#374264');
      for(let j=0;j<4;j++)box(c,-39+j*11,14,9,10,1,'#a4b8db');
    }else{
      box(c,-54,5,109,24,3,'#494975','#22243e');
    }
    c.restore();
  }
  for(const [x,w] of [[548,477],[1047,385]]){
    box(c,x,683,w,153,13,'#16183688');
    box(c,x,667,w,158,13,'#595f90','#12152d',5);
    box(c,x+3,669,w-6,5,2,'#acb8f3');
    box(c,x+10,678,w-20,133,8,'#111831','#34395f',4);
    for(let j=685;j<808;j+=5)box(c,x+14,j,w-28,1,0,'#728ad010');
    for(let j=0;j<3;j++)box(c,x+w-68+15*j,815,10,4,1,j===2?mint:'#383865');
  }
}
function sprite(i,pose,x,y,face=1){
  ctx.save();ctx.translate(x,y);ctx.scale(face*scale,scale);
  ctx.drawImage(assets[cel(i,pose)],-64,-131);ctx.restore();
}
function behindDesk(x,y,face,pose,draw){
  ctx.save();
  // Local cel coordinates. The pencil extends past the knees. The sitting
  // pose has its shins far forward, so only its upper body may clear the lip.
  const limit=Math.max(edge, y-(pose==='sit'?40:pose==='walk'?60:35)*scale);
  const outline=[[0,-200],[0,limit]];
  const hand={
    write:[[52,95],[71,101],[86,130],[118,130]],
    build:[[74,96],[84,111],[125,111]],
    grip:[[47,96],[56,102],[79,104],[83,115],[140,115]]
  }[pose]??[];
  const path=hand.map(([u,v])=>[x+face*(u-64)*scale,Math.max(limit,y+(v-131)*scale)]);
  if(face<0)path.reverse();
  if(path.length)outline.push([path[0][0],limit],...path,[path.at(-1)[0],limit]);
  outline.push([1536,limit],[1536,-200]);
  ctx.beginPath();
  for(const [u,v] of outline)ctx.lineTo(u,v);
  ctx.clip();draw();ctx.restore();
}
function tools(x,action,tick){
  if(action==='write'){
    box(ctx,x+10,489,36,23,2,'#fff1c8','#6c5266');
    for(let i=0;i<3;i++)box(ctx,x+16,493+i*6,20-i*3,2,1,'#b09991');
  }
  if(action==='build'){
    ctx.save();ctx.translate(x+33,497);
    ctx.scale(1,.8);ctx.rotate(Math.floor(tick*3.3)*.17);
    for(let i=0;i<8;i++){
      ctx.rotate(Math.PI/4);box(ctx,-3,-14,6,9,1,'#f1bc64','#49394b');
    }
    box(ctx,-10,-10,20,20,10,'#edb554','#69484d');
    box(ctx,-5,-5,10,10,5,'#625372','#ffe599');
    ctx.restore();
  }
}
function resident(a,time){
  const i=a.place-1,{x,y}=home(a.place);
  const tick=time+i*.57;
  if(a.role==='Idle'){
    box(ctx,x-21,edge-24,38,27,6,'#535589','#1a1f41');
    behindDesk(x,y,1,'sit',()=>sprite(i,'sit-'+[0,0,1,1,2,2,3,0][Math.floor(tick*2)%8],x,y));
    return;
  }
  const action=a.role==='Planning'?'write':a.role.includes('review')?'review':'build';
  const frame=Math.floor(tick*(action==='review'?1.9:3.3))%2;
  tools(x,action,tick);
  behindDesk(x,y,1,action,()=>sprite(i,action+'-'+frame,x,y+Math.round(Math.sin(tick*4))));
}
function courier(s){
  const {x,y,from,face,frame}=s;
  if(y<edge-2)shadow(x,y,30);
  behindDesk(x,y,face,s.kind==='walk'?'walk':'grip',()=>{
    if(s.kind==='walk')sprite(from-1,'walk-'+frame,x,y,face);
    else{
      const {width:w,height:h}=HANDOFF_ART;
      ctx.drawImage(assets[atlas(from-1,face)],frame*w,s.kind==='carry'?2*h:0,w,h,
        x-64*scale,y-131*scale,w*scale,h*scale);
    }
  });
}
function assignments(s){
  const stage=replay[s.stage];
  if(!s.from)return stage.agents;
  return stage.agents.map(a=>{
    if(a.place===s.from)return {...a,role:s.locations[s.copy]===s.to?'Returning':'Delivering',ticket:target};
    if(s.locations.includes(a.place)&&a.ticket!==target){
      return replay[s.stage-1].agents[a.place-1];
    }
    if(a.ticket===target&&!s.locations.includes(a.place))return {...a,role:'Idle',ticket:null,model:null};
    return a;
  });
}
function scene(s,time,agents){
  ctx.drawImage(room,0,0);
  agents.forEach(a=>{
    const x=center(a.place),color=colors[a.role];
    label(a.role,x,550,19,color);
    label(a.ticket??'Available',x,571,16,'#e1e3ff');
    if(a.place!==s.from)resident(a,time);
  });
  for(const copy of [1,0]){
    if(copy===s.copy&&s.kind!=='walk')continue;
    const d=dock(s.locations[copy],copy);
    ctx.drawImage(assets[folder],0,0,52,36,d.x-26*scale,d.y-18*scale,52*scale,36*scale);
  }
  if(s.from)courier(s);
  const testing=s.stage===4&&s.kind==='work',done=s.stage===5;
  const gate=done?'Passed':testing?'Testing':'Waiting';
  label('FINAL GATE',1365,550,18,mint);
  for(let i=0;i<2;i++){
    const received=s.locations[i]==='gate';
    box(ctx,1327+52*i,edge+31,25,4,2,received?mint:'#404566');
  }
  label(gate,1365,571,16,'#eeeaff');
  const count=agents.filter(a=>['Implementing','Fixing'].includes(a.role)).length;
  label('● JARVIS',585,716,23,mint,'left');
  label(count+' / 5 writers',988,716,20,ice,'right');
  label(replay[s.stage].title,585,756,22,'#edf0ff','left');
  label(caption(s),585,792,19,gold,'left');
  label('FINAL GATE',1083,716,22,ice,'left');
  label(gate,1393,716,21,done?mint:gold,'right');
  const results=s.stage>=4?['Pass','Pass']:s.stage===2?['Fix','Pass']:['—','—'];
  ['Spec','Rules'].forEach((r,i)=>{
    label(r+'  '+results[i],1083+i*166,758,21,results[i]==='Fix'?gold:mint,'left');
  });
  for(let i=0;i<20;i++)box(ctx,1084+i*15.5,781,12,10,2,
    done||testing&&i<20*s.t?mint:'#343b5d');
}

const titles=['Build','Review','Repair','Recheck','Gate','Merge'];
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function caption(s){
  if(!s.from)return [target+'  ·  Two review copies','Two independent checks',
    'Spec correction in progress','Checking the revised copies','Running final tests','Merge recorded'][s.stage];
  const action=s.kind==='walk'?(s.locations[s.copy]===s.to?'Returning':'Collecting'):
    {lift:'Picking up',carry:'Carrying',lower:'Setting down'}[s.kind];
  return names[s.from-1]+' · '+action+' · '+(s.copy?'Rules':'Spec');
}
let time=0,playing=false,following=true,previous='',last=0;
const view=$('view');
const buttons=titles.map((title,i)=>{
  const b=document.createElement('button');
  b.disabled=true;
  b.textContent=(i+1)+'  '+title;
  b.onclick=()=>jump(chapters[i]);
  document.querySelector('nav').append(b);
  return b;
});
function render(){
  const s=sample(time),stage=replay[s.stage],agents=assignments(s);
  scene(s,time,agents);
  $('seek').value=time;
  $('clock').textContent=clock(time)+' / '+clock(duration);
  if(following){
    const focus=s.x??[center(2),center(4.5),center(2),center(3.5),1330,1330][s.stage];
    const dest=focus*canvas.clientWidth/1536-view.clientWidth/2;
    view.scrollLeft+=Math.round((dest-view.scrollLeft)*(playing ? .12 : 1));
  }
  const key=s.start;
  if(previous===key)return;
  previous=key;
  buttons.forEach((b,i)=>b.setAttribute('aria-current',i===s.stage));
  $('prev').disabled=s.stage===0;
  $('next').disabled=s.stage===5;
  $('title').textContent=stage.title;
  $('note').textContent=stage.note;
  $('status').textContent=caption(s);
  $('list').replaceChildren(...agents.map((a,i)=>{
    const row=document.createElement('div'),name=document.createElement('strong');
    name.style.color=cruxCharacters[i].color;
    name.textContent=a.place+' · '+names[i];
    row.append(name,document.createElement('br'),a.role+' · '+(a.ticket??'Available'),
      a.model?' · '+a.model+'*':'');
    return row;
  }));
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
function camera(on,overview=false){
  view.classList.toggle('overview',overview);
  $('camera').textContent=on?'Room':'Follow';
  following=on;
  $('camera').setAttribute('aria-pressed',on);
  if(on)render();
}
async function start(){
  await Promise.all(files.map(load));
  furnish();
  buttons.forEach(b=>b.disabled=false);
  $('play').disabled=false;
  $('play').onclick=()=>setPlaying(!playing);
  $('prev').onclick=()=>jump(chapters[sample(time).stage-1]);
  $('next').onclick=()=>jump(chapters[sample(time).stage+1]);
  $('seek').max=duration;
  $('seek').oninput=()=>jump(Number($('seek').value));
  $('camera').onclick=()=>camera(!following,following);
  view.onpointerdown=()=>{if(following)camera(false)};
  view.onwheel=e=>{if(e.deltaX)camera(false)};
  window.onresize=()=>{
    render();
    view.scrollTop=canvas.clientHeight*.46-view.clientHeight/2;
  };
  window.onresize();
  setPlaying(!matchMedia('(prefers-reduced-motion: reduce)').matches);
}
start().catch(e=>{ $('play').textContent='Unavailable';$('note').textContent='Could not load the workshop artwork. Reload to retry.';console.error(e); });
