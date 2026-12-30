import {atlas,cel,folder,art,files} from './flexible-assets.mjs';
import {replay,target} from './flexible-demo-model.mjs';
import {scale,home,scenes,station,center,dock,edge,intake,sample,duration,chapters} from './flexible-motion.mjs';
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
  c.drawImage(img,0,0,1536,324,0,0,1536,324);
  c.drawImage(img,0,590,1536,434,0,980,1536,434);
  // Extend the original floor tiles and the hazard-striped side walls.
  // Follow the perspective of the upper and lower painted walls.
  c.fillStyle='#201d3c';c.fillRect(0,324,1536,656);
  for(let y=324;y<980;y++){
    const inset=Math.round(38*(980-y)/656);
    c.drawImage(img,0,596+(y-324)%44,1536,1,inset,y,1536-2*inset,1);
    c.drawImage(img,540,631+(y-324)%167,888,1,65+inset,y,1406-2*inset,1);
  }
  for(const x of [403.5,774.5]){
    for(const y of [495,871]){
      c.save();c.translate(x,y);
      for(const dx of [-52,52]){
        c.setLineDash([10,9]);c.strokeStyle='#ffda813e';c.lineWidth=3;
        c.beginPath();c.moveTo(dx,-16);c.lineTo(dx,109);c.stroke();
      }
      c.setLineDash([]);
      for(const dy of [31,46]){
        c.strokeStyle='#ffe3a050';c.lineWidth=6;c.beginPath();
        c.moveTo(-14,dy);c.lineTo(0,dy+10);c.lineTo(14,dy);c.stroke();
      }
      c.restore();
    }
  }
  for(let i=1;i<=6;i++){
    const x=center(i),w=252;
    c.save();c.translate(x,edge(i));
    box(c,-w/2-4,38,w+8,100,10,'#16193370');
    c.drawImage(img,346,496,152,47,-w/2,36,w,94);
    box(c,-w/2,0,w,48,5,'#545788','#11132e',4);
    const top=c.createLinearGradient(0,0,0,38);
    top.addColorStop(0,'#939bcc');top.addColorStop(1,'#c7d7fa');
    box(c,-w/2,0,w,37,4,top,'#1a1c43',3);
    box(c,-w/2+3,33,w-6,3,1,'#e5e8ff');
    box(c,-w/2+8,44,w-16,77,5,'#14162e','#737bb0',3);
    box(c,35,2,55,31,4,'#67749c','#464e79');
    box(c,-53,10,49,19,3,'#596486','#374264');
    for(let j=0;j<4;j++)box(c,-49+j*11,14,9,10,1,'#a4b8db');
    for(const dx of [-114,108])box(c,dx,9,7,17,3,'#535888','#333559');
    c.restore();
  }
  // Brass display cabinet on the right wall, outside the walking lanes.
  box(c,1140,332,303,274,14,'#242448','#10102a',6);
  box(c,1150,341,282,255,10,'#565987','#999dc0',4);
  box(c,1162,355,258,139,6,'#0d1930','#242643',5);
  c.drawImage(img,1069,179,118,81,1288,507,120,80);
  c.drawImage(img,855,437,61,78,1184,506,63,81);
  for(const x of [1155,1428])for(const y of [350,590])
    box(c,x-4,y-4,8,8,4,'#8191c4','#202345');
  // Original lit work lamp and stationery on a small side table.
  c.save();
  c.beginPath();c.roundRect(1167,1020,263,239,16);c.clip();
  c.drawImage(img,96,333,232,213,1167,1020,263,239);
  c.restore();
  box(c,1167,1020,263,239,16,'#ffffff00','#394575',4);
  // A copper power conduit between the reader and the control cabinet.
  for(const x of [1293,1394]){
    box(c,x,602,14,28,3,'#da9460','#2e2440',3);
    box(c,x+3,605,3,20,1,'#ffdea0');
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
  const lip=[1,2,3,4,5,6,'gate'].find(p=>Math.abs(x-center(p))<130&&Math.abs(y-edge(p))<55);
  if(!lip){draw();ctx.restore();return}
  const limit=Math.max(edge(lip), y-(pose==='sit'?40:pose==='walk'?60:35)*scale);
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
    box(ctx,x-21,edge(a.place)-24,38,27,6,'#535589','#1a1f41');
    behindDesk(x,y,1,'sit',()=>sprite(i,'sit-'+[0,0,1,1,2,2,3,0][Math.floor(tick*2)%8],x,y));
    return;
  }
  const action=a.role==='Planning'?'write':a.role.includes('review')?'review':'build';
  const frame=Math.floor(tick*(action==='review'?1.9:3.3))%2;
  ctx.save();ctx.translate(0,edge(a.place)-483);tools(x,action,tick);ctx.restore();
  behindDesk(x,y,1,action,()=>sprite(i,action+'-'+frame,x,y+Math.round(Math.sin(tick*4))));
}
function courier(s){
  const {x,y,from,face,frame}=s;
  if(![1,2,3,4,5,6,'gate'].some(p=>Math.abs(x-center(p))<130&&y>=edge(p)-2&&y<edge(p)+70))shadow(x,y,30);
  if(s.kind==='feed'){sprite(from-1,'stand',x,y);return}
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
    if(s.rest&&a.place===3)return {...a,role:'Break',ticket:null,model:null};
    if(a.place===s.from)return {...a,role:s.kind==='feed'?'Loading':s.locations[s.copy]!==s.from?'Returning':'Delivering',ticket:target};
    if(s.locations.includes(a.place)&&a.ticket!==target){
      return replay[s.stage-1].agents[a.place-1];
    }
    if(a.ticket===target&&!s.locations.includes(a.place))return {...a,role:'Idle',ticket:null,model:null};
    return a;
  });
}
function couch(s,time){
  const t=s.kind==='sit'?s.t:s.kind==='rise'?1-s.t:1;
  const ease=t*t*(3-2*t);
  const y=s.y-42*ease;
  shadow(s.x,y-(t>.52?25:0),27);
  const pose=t<.52?'stand':'sit-'+[0,1,1,2,2,2,3,0][Math.floor(time*1.7)%8];
  sprite(2,pose,s.x,y,-1);
}

function machine(s,time){
  const feeding=s.kind==='feed',busy=s.stage===4&&s.kind==='work',done=s.stage===5;
  const queued=s.locations.filter(p=>p==='inside').length;
  const state=done?'PASSED':busy?'TESTING':feeding?'INTAKE':
    queued===2?'LOADED':queued?'QUEUED':s.stage===2?'BLOCKED':'STANDBY';
  const color=done?mint:s.stage===2?'#ff8b86':busy||feeding||queued?gold:ice;
  const steel='#545e94',rim='#141831';
  // Drive case, pressure pipes, roller bed and the illuminated reader.
  box(ctx,1148,871,305,92,10,'#1c193a99');
  for(const x of [1289,1310,1401]){
    box(ctx,x,670,26,231,9,'#424572',rim,4);
    box(ctx,x+5,672,6,200,2,'#979ecc');
    for(const y of [702,732,760])box(ctx,x-4,y,34,10,2,'#787eab',rim);
  }
  box(ctx,1250,627,196,122,14,steel,rim,5);
  box(ctx,1260,638,176,99,8,'#101830','#9aaada',3);
  label('FINAL GATE',1348,667,23,ice);
  label(state,1348,700,27,color);
  for(let j=0;j<12;j++)box(ctx,1274+j*12.5,714,10,11,2,
    done||busy&&j<s.t*12||feeding&&j<s.t*12?color:'#323a5c');
  box(ctx,1148,837,278,104,8,steel,rim,5);
  box(ctx,1156,842,222,35,4,'#151a3b');
  ctx.save();ctx.beginPath();ctx.rect(1159,842,212,34);ctx.clip();
  for(let j=-1;j<13;j++){
    const x=1161+j*17+(feeding?intake(s.t)-1208:0)%17;
    box(ctx,x,844,13,29,4,'#6976a6','#303554');
    box(ctx,x+3,846,3,24,1,'#b2bbd4');
  }
  if(s.locations.includes('gate'))paper(feeding?intake(s.t):1208,856);
  ctx.restore();
  box(ctx,1329,776,118,170,11,steel,rim,5);
  box(ctx,1340,785,96,144,5,'#303756','#828bb1',3);
  box(ctx,1321,828,52,57,4,'#18192e',rim);
  box(ctx,1326,833,19,47,3,'#666d96','#999fbb');
  box(ctx,1321,836,5,40,2,feeding?mint:gold);
  for(let i=0;i<5;i++)box(ctx,1381,839+i*10,42,6,2,'#111930');
  for(let i=0;i<2;i++)box(ctx,1356+i*37,798,21,16,5,
    queued>i?mint:'#1b213e',rim,3);
  box(ctx,1160,887,158,45,4,'#181d37',rim);
  label(s.stage>=2||feeding?target:'EMPTY',1239,918,26,color);
  for(let j=0;j<5;j++)box(ctx,1356+j*15,901,9,15,2,j%2?rim:gold);
  // The flywheels spin with the belt, then run faster under test load.
  for(const x of [1350,1418]){
    ctx.save();ctx.translate(x,942);
    ctx.rotate((x===1350?1:-1)*(feeding?s.t*12:busy?s.t*28:0));
    for(let j=0;j<8;j++){
      ctx.rotate(Math.PI/4);box(ctx,-4,-20,8,13,2,'#edb761',rim);
    }
    box(ctx,-15,-15,30,30,15,'#aa6846',rim,3);
    box(ctx,-10,-10,20,20,10,'#ffc57a',rim);
    box(ctx,-4,-4,8,8,4,rim);
    ctx.restore();
  }
  if(busy||feeding){
    ctx.fillStyle='rgba(255,194,90,'+(.12+.08*Math.sin(time*7))+')';
    ctx.beginPath();ctx.arc(1321,855,42,0,Math.PI*2);ctx.fill();
  }
}
function paper(x,y){
  ctx.drawImage(assets[folder],0,0,52,36,x-26*scale,y-18*scale,52*scale,36*scale);
}
function scene(s,time,agents){
  ctx.drawImage(room,0,0);
  agents.forEach(a=>{
    const x=center(a.place),y=edge(a.place);
    const color=colors[a.role]??mint;
    label(station(a.place)+' '+a.role,x,y+73,23,color);
    label(a.ticket??'Available',x,y+108,31,'#fff3cc');
    if(a.place!==s.from)resident(a,time);
  });
  for(const copy of [1,0]){
    if(copy===s.copy&&['lift','carry','lower'].includes(s.kind))continue;
    if(typeof s.locations[copy]!=='number')continue;
    const d=dock(s.locations[copy],copy);
    paper(d.x,d.y);
  }
  machine(s,time);
  if(s.from){
    if(s.rest&&s.kind!=='walk')couch(s,time);
    else courier(s);
  }
  const count=agents.filter(a=>['Implementing','Fixing'].includes(a.role)).length;
  label('● JARVIS',1291,393,26,mint);
  label(count+' / 5 writers',1291,432,24,ice);
  label(s.stage===2?'SPEC FAILED':s.stage>=4?'BOTH PASSED':titles[s.stage].toUpperCase(),
    1291,471,25,s.stage===2?'#ff8b86':gold);
}
const titles=['Build','Review','Repair','Recheck','Gate','Merge'];
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function caption(s){
  if(s.rest)return s.kind==='walk'?'Mauve · Break during review':'Mauve rests · Reviews running';
  if(s.kind==='feed')return (s.copy?'Rules':'Spec')+' entering the gate';
  if(s.stage===4&&s.kind==='work')return 'Final tests running';
  if(!s.from)return ['Five builds in parallel','Two reviews','Cobalt fixes the missing case',
    'Spec and rules checked again','Both passed · Gate testing','Gate passed · Merge recorded'][s.stage];
  if(s.locations[s.copy]!==s.from)return s.to==='gate'?
    (s.copy?'Both copies received':'Spec queued · Awaiting rules'):names[s.from-1]+' returns to '+station(s.from);
  const destination=s.to==='gate'?'gate':station(s.to);
  return names[s.from-1]+' → '+destination+' · '+(s.copy?'Rules':'Spec')+' copy';
}
function verdict(s){
  if(s.stage===4&&s.locations.includes('inside')){
    if(!s.from)return 'Gate busy';
    return s.locations[1]==='inside'?'Gate loaded':'Spec queued';
  }
  return ['Building','In review','Spec failed · Rules passed','Recheck','Reviews passed','Complete'][s.stage];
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
    const focus=s.kind==='feed'?{x:1280,y:Math.min(780,603+view.clientHeight*768/canvas.clientWidth)}:s.from?{x:s.x,y:s.y-28}:
      s.stage>=4?{x:1310,y:795}:home(s.stage===3?3:2);
    const k=canvas.clientWidth/canvas.width;
    // Lock both rows in frame on taller displays. Keep the same scale when
    // the courier heads south to the lounge or a user pans to a workstation.
    if(!s.rest&&view.clientHeight/k>=735)focus.y=626;
    const pan=playing ? .20 : 1;
    view.scrollLeft+=Math.round((focus.x*k-view.clientWidth/2-view.scrollLeft)*pan);
    view.scrollTop+=Math.round((focus.y*k-view.clientHeight/2-view.scrollTop)*pan);
  }
  const key=[s.stage,s.from,s.kind,s.copy,s.locations].join('/');
  if(previous===key)return;
  previous=key;
  buttons.forEach((b,i)=>b.setAttribute('aria-current',i===s.stage));
  $('prev').disabled=s.stage===0;
  $('next').disabled=s.stage===5;
  $('title').textContent=stage.title;
  $('note').textContent=stage.note;
  $('status').textContent=caption(s);
  $('verdict').textContent=verdict(s);
  $('verdict').dataset.stage=s.stage;
  $('list').replaceChildren(...agents.map((a,i)=>{
    const row=document.createElement('div'),name=document.createElement('strong');
    name.style.color=cruxCharacters[i].color;
    name.textContent=station(a.place)+' · '+names[i];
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
  if(on)render();else if(overview)view.scrollTo(0,0);
}
async function start(){
  await Promise.all(files.map(load));
  furnish();
  buttons.forEach(b=>b.disabled=false);
  $('play').disabled=false;
  $('play').onclick=()=>setPlaying(!playing);
  for(const kind of ['sit','feed']){
    const clip=scenes.find(s=>s.kind===kind);
    $(kind).onclick=()=>{
      setPlaying(false);
      camera(true);
      jump(clip.start-(kind==='sit'?3:2));
      document.querySelector('.player').scrollIntoView({block:'nearest'});
      setPlaying(true);
    };
  }
  $('prev').onclick=()=>jump(chapters[sample(time).stage-1]);
  $('next').onclick=()=>jump(chapters[sample(time).stage+1]);
  $('seek').max=duration;
  $('seek').oninput=()=>jump(Number($('seek').value));
  $('camera').onclick=()=>camera(!following,following);
  view.onpointerdown=()=>{if(following)camera(false)};
  view.onwheel=()=>camera(false);
  window.onresize=()=>{
    render();
    if(!following)view.scrollTop=0;
  };
  window.onresize();
  setPlaying(!matchMedia('(prefers-reduced-motion: reduce)').matches);
}
start().catch(e=>{ $('play').textContent='Unavailable';$('note').textContent='Could not load the workshop artwork. Reload to retry.';console.error(e); });
