import {atlas,cel,folder,art,files} from './flexible-assets.mjs';
import {replay,target,names,assignments} from './flexible-demo-model.mjs';
import {scale,home,scenes,seat,center,dock,edge,intake,sample,duration,chapters} from './flexible-motion.mjs';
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

// Fixed-camera set. The workstation elements use the original map's native
// sprite coordinates, clipped along the painted edges rather than tiled.
const room=document.createElement('canvas');
room.width=canvas.width;room.height=canvas.height;
function piece(c,src,dest,points){
  c.save();
  c.translate(dest[0],dest[1]);c.scale(dest[2]/src[2],dest[3]/src[3]);
  c.translate(-src[0],-src[1]);
  if(points){
    c.beginPath();
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.closePath();c.clip();
  }
  c.drawImage(assets[art],...src,...src);
  c.restore();
}
function glow(c,x,y,r,tint){
  const light=c.createRadialGradient(x,y,0,x,y,r);
  light.addColorStop(0,tint);light.addColorStop(1,'#ffb64900');
  c.fillStyle=light;c.fillRect(x-r,y-r,2*r,2*r);
}
function lamp(c,x,y,k){
  c.save();c.translate(x,y);c.scale(k,k);
  glow(c,67,-54,89,'#ffae4177');
  piece(c,[110,330,103,145],[-37,-140,103,145],
    [120,395,112,381,115,374,130,369,151,344,165,334,179,339,184,349,
      199,351,211,372,157,389,153,372,151,361,135,383,152,449,166,456,
      169,466,160,472,130,472,122,465,126,452,136,450]);
  c.restore();
}
function lounge(c){
  // Separate foreground table so feet pass behind the books and candle.
  box(c,95,1240,475,159,18,'#22233c99');
  piece(c,[151,843,83,29],[104,1250,459,139]);
  box(c,104,1250,459,139,8,'#956aaf40','#29203e',5);
  lamp(c,107,1200,1.08);
  piece(c,[61,653,109,170],[52,1117,102,168],
    [63,709,81,692,70,675,95,680,92,664,112,675,123,656,138,652,143,663,135,677,151,683,164,701,155,701,168,713,152,716,146,735,142,813,91,820,85,761,95,747,78,751,84,738,68,733,79,723]);
  const outline=[146,818,146,737,165,719,480,719,509,739,509,797,489,825,154,825];
  piece(c,[146,719,364,107],[115,1176,450,132],outline);
  // Replace the embedded coffee table with uninterrupted upholstery.
  piece(c,[166,791,65,21],[224,1267,218,27]);
  piece(c,[398,800,40,17],[224,1278,218,20]);
  piece(c,[167,801,66,8],[219,1297,237,12]);
  for(const x of [133,227,432,522])piece(c,[153,811,15,15],[x,1297,17,17]);
  glow(c,149,1143,94,'#ffc17745');
}
function coffeeTable(){
  piece(ctx,[242,800,147,79],[240,1328,175,92],
    [242,844,242,829,252,817,282,810,286,801,313,801,322,811,357,809,
      383,816,388,843,378,851,378,877,359,877,359,856,274,856,274,876,249,876,249,850]);
  glow(ctx,310,1346,49,'#ffbf463c');
}
function furnish(){
  const c=room.getContext('2d'),img=assets[art];
  c.fillStyle='#1f1d3d';c.fillRect(0,0,1224,1480);
  c.drawImage(img,0,0,1536,281,0,0,1224,224);
  const floor=new Path2D();
  floor.roundRect(32,229,1160,1203,85);
  c.save();
  for(const [color,width] of [['#131531',63],['#a3abd5',57],['#50578c',51],['#243454',32]]){
    c.strokeStyle=color;c.lineWidth=width;c.stroke(floor);
  }
  c.save();c.clip(floor);
  for(let y=216;y<1460;y+=309)c.drawImage(img,539,600,890,239,0,y,1224,310);
  c.restore();
  c.lineWidth=27;c.strokeStyle='#7faef6';c.stroke(floor);
  c.lineWidth=22;c.strokeStyle='#35588c';c.stroke(floor);
  // Shear each short dash along the normal of a rounded rectangle.
  function stripe(x,y,angle){
    c.save();c.translate(x,y);c.rotate(angle);
    c.beginPath();c.moveTo(-12,11);c.lineTo(1,-11);c.lineTo(13,-11);c.lineTo(0,11);
    c.closePath();c.fillStyle='#72a7f4';c.fill();c.restore();
  }
  for(let i=0;i<40;i++){
    stripe(129+i*24.75,229,0);stripe(1095-i*24.75,1432,Math.PI);
  }
  for(let i=0;i<42;i++){
    stripe(1192,326+i*24.6,Math.PI/2);stripe(32,1335-i*24.6,-Math.PI/2);
  }
  for(const [x,y,a] of [[117,314,Math.PI],[1107,314,-Math.PI/2],[1107,1347,0],[117,1347,Math.PI/2]]){
    for(let i=0;i<5;i++){
      const t=a+(i+.5)*Math.PI/10;
      stripe(x+85*Math.cos(t),y+85*Math.sin(t),t+Math.PI/2);
    }
  }
  c.restore();
  for(const row of [1,2]){
    c.save();c.translate(0,edge(row));
    c.beginPath();c.moveTo(98,86);c.quadraticCurveTo(98,133,141,133);
    c.lineTo(1083,133);c.quadraticCurveTo(1126,133,1126,86);
    c.lineWidth=6;c.setLineDash([25,10]);c.strokeStyle='#ffd16a';c.stroke();
    c.setLineDash([]);
    for(const x of [412,812]){
      box(c,x-40,119,80,30,3,'#505d8e');
      for(const d of [-22,0,22]){
        c.beginPath();c.moveTo(x+d-7,118);c.lineTo(x+d+7,133);c.lineTo(x+d-7,148);c.stroke();
      }
    }
    c.restore();
  }
  lounge(c);
  for(let i=1;i<=6;i++){
    const x=center(i);
    c.save();c.translate(x,edge(i));
    box(c,-145,33,294,89,13,'#12162c60');
    // Steel legs, drawers, pegboard and adjustable tool lamp.
    piece(c,[344,493,156,50],[-145,46,290,72],
      [344,495,500,493,497,506,492,510,492,542,473,542,473,532,370,532,370,542,351,542,351,510,344,504]);
    piece(c,[352,382,149,73],[-20,-95,162,100],
      [352,454,352,392,362,382,491,382,501,394,501,455]);
    if([4,3,6].includes(i))lamp(c,-126,1,.88);
    if([2,1].includes(i)){
      piece(c,[413,365,61,44],[26,-57,80,54]);

    }else{
      for(let j=0;j<3;j++){
        const dx=2+20*j;
        box(c,dx,-52,7,43-j*5,3,'#bbc7df','#242541');
        box(c,dx-3,-53,13,22,4,['#fdab6c','#83d2e3','#e9c365'][j],'#242541');
      }
    }
    // Copy the original unoccupied portion of the worktop and its rim.
    piece(c,[392,453,109,55],[-143,0,286,55],
      [397,453,501,453,497,508,392,508,392,496]);
    box(c,-145,0,289,54,4,'#ffffff00','#161933',3);
    box(c,-129,57,258,54,7,'#162439','#12172e',4);
    box(c,-128,58,256,51,6,'#162439','#7585a2',2);
    box(c,11,62,113,43,5,'#3c3132','#aa8055',2);
    if([4,3,6].includes(i))glow(c,-75,-50,118,'#ffb8664a');
    c.restore();
  }
  // Wall-mounted service monitor and metal ticket cabinet.
  for(const x of [242,725]){
    box(c,x,48,257,159,8,'#13162c','#101229',5);
    box(c,x+3,49,250,151,6,'#58678a','#adbcdc',3);
    box(c,x+11,61,235,130,5,'#0e2031','#1c243d',4);
    for(const dx of [6,246])box(c,x+dx,54,5,5,3,'#1a243a');
  }
  for(const [y,color] of [[104,'#ffd56d'],[148,'#8de6ca']]){
    box(c,256,y,229,40,3,'#334660','#7085a8',2);
    for(let j=0;j<(y===104?3:2);j++){
      box(c,263+12*j,y+6,25,24,2,color,'#25243b');
      box(c,266+12*j,y+11,19,3,1,'#fcf2ce');
    }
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
  const lip=[1,2,3,4,5,6,'gate'].find(p=>Math.abs(x-center(p))<146&&Math.abs(y-edge(p))<60);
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
  const action=a.role==='Planning'?'write':a.role.includes('review')?'review':'build';
  const frame=Math.floor(tick*(action==='review'?1.9:3.3))%2;
  ctx.save();ctx.translate(0,edge(a.place)-483);tools(x,action,tick);ctx.restore();
  behindDesk(x,y,1,action,()=>sprite(i,action+'-'+frame,x,y+Math.round(Math.sin(tick*4))));
}
function courier(s){
  const {x,y,from,face,frame}=s;
  if(![1,2,3,4,5,6,'gate'].some(p=>Math.abs(x-center(p))<146&&y>=edge(p)-2&&y<edge(p)+70))shadow(x,y,30);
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
function couch(s,time){
  const t=s.kind==='sit'?s.t:s.kind==='rise'?1-s.t:1;
  const ease=t*t*(3-2*t);
  const y=s.y-59*ease;
  shadow(s.x,y-(t>.52?31:0),31);
  const pose=t<.52?'stand':'sit-'+[0,1,1,2,2,2,3,0][Math.floor(time*1.7+s.from*2)%8];
  sprite(s.from-1,pose,s.x,y,1);
}

function machine(s,time){
  const feeding=s.kind==='feed',busy=s.stage===4&&s.kind==='work',done=s.stage===5;
  const queued=s.locations.filter(p=>p==='inside').length;
  const state=done?'PASSED':busy?'TESTING':feeding?'INTAKE':
    queued===2?'LOADED':queued?'QUEUED':s.stage===2?'BLOCKED':'STANDBY';
  const color=done?mint:s.stage===2?'#ff8b86':busy||feeding||queued?gold:ice;
  const steel='#545e94',rim='#141831';
  // Drive case, pressure pipes, roller bed and the illuminated reader.
  box(ctx,1148,871,435,92,10,'#1c193a99');
  ctx.save();ctx.translate(130,0);
  for(const x of [1289,1310,1401]){
    box(ctx,x,670,26,231,9,'#424572',rim,4);
    box(ctx,x+5,672,6,200,2,'#979ecc');
    for(const y of [702,732,760])box(ctx,x-4,y,34,10,2,'#787eab',rim);
  }
  box(ctx,1250,627,196,122,14,steel,rim,5);
  box(ctx,1261,630,172,4,2,'#bac9f4');
  for(const x of [1252,1436])for(const y of [640,730])box(ctx,x,y,8,8,4,'#a2b3dc',rim);
  box(ctx,1260,638,176,99,8,'#101830','#9aaada',3);
  label('FINAL GATE',1348,667,28,ice);
  label(state,1348,700,31,color);
  for(let j=0;j<12;j++)box(ctx,1274+j*12.5,714,10,11,2,
    done||busy&&j<s.t*12||feeding&&j<s.t*12?color:'#323a5c');
  ctx.restore();
  box(ctx,1148,837,408,104,8,steel,rim,5);
  box(ctx,1156,842,352,35,4,'#151a3b');
  ctx.save();ctx.beginPath();ctx.rect(1159,842,342,34);ctx.clip();
  for(let j=-1;j<21;j++){
    const x=1161+j*17+(feeding?intake(s.t)-730:0)%17;
    box(ctx,x,844,13,29,4,'#6976a6','#303554');
    box(ctx,x+3,846,3,24,1,'#b2bbd4');
  }
  if(s.locations.includes('gate'))paper(feeding?intake(s.t)+478:1208,856);
  ctx.restore();
  box(ctx,1160,887,284,45,4,'#181d37',rim);
  label(s.stage>=2||feeding?target:'EMPTY',1302,922,39,color);
  ctx.translate(130,0);
  box(ctx,1329,776,118,170,11,steel,rim,5);
  box(ctx,1340,785,96,144,5,'#303756','#828bb1',3);
  box(ctx,1321,828,52,57,4,'#18192e',rim);
  box(ctx,1326,833,19,47,3,'#666d96','#999fbb');
  box(ctx,1321,836,5,40,2,feeding?mint:gold);
  for(let i=0;i<5;i++)box(ctx,1381,839+i*10,42,6,2,'#111930');
  for(let i=0;i<2;i++)box(ctx,1356+i*37,798,21,16,5,
    queued>i?mint:'#1b213e',rim,3);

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
    glow(ctx,1321,855,64,'#ffd86955');
    box(ctx,1317,835,5,43,2,mint);
    for(let i=0;i<5;i++){
      if((Math.floor(time*6)+i)%5===0)box(ctx,1382,840+i*10,39,4,2,gold);
    }
  }
}
function paper(x,y){
  ctx.drawImage(assets[folder],0,0,52,36,x-26*scale,y-18*scale,52*scale,36*scale);
}
function scene(s,time,agents){
  ctx.drawImage(room,0,0);
  agents.forEach(a=>{
    const x=center(a.place),y=edge(a.place);
    const busy=a.role!=='Break';
    const color=busy?colors[a.role]??mint:'#afb8cd';
    const role=a.role==='Implementing'?'Building':a.role;
    box(ctx,x-28,y-120,179,50,6,'#19263c','#10152e',5);
    box(ctx,x-26,y-118,175,46,5,'#182539','#8494ba',2);
    ctx.font='bold 32px system-ui';ctx.textAlign='center';ctx.fillStyle=color;
    ctx.fillText(busy?role:'Free',x+62,y-85,163);
    if(busy){
      label(a.ticket,x-58,y+96,35,'#f1f3fc');
      label(a.model+'*',x+67,y+96,34,gold);
    }else{
      label('—',x-58,y+95,32,'#7787a7');
      label('—',x+67,y+95,32,'#aa8055');
    }
    const hardware=a.role==='Implementing'||a.role==='Fixing';
    const receiving=replay[s.stage].moves.some(m=>m.to===a.place);
    if(!receiving&&!s.locations.includes(a.place)&&s.from!==a.place){
      ctx.save();ctx.translate(x,y);
      if(hardware&&[4,5,3].includes(a.place)){
        piece(ctx,[565,435,96,53],[10,-20,94,53],
          [566,481,567,461,577,461,596,440,613,450,620,450,637,436,661,442,658,462,642,468,641,486,577,486]);
      }else if(hardware){
        piece(ctx,[351,440,50,53],[44,-27,52,54],
          [353,492,354,458,362,458,364,442,399,442,396,477,388,477,385,490]);
      }else if(a.role==='Planning'){
        piece(ctx,[271,422,44,64],[59,-52,49,71],
          [273,445,283,445,274,427,281,421,290,438,299,423,311,427,302,444,312,444,309,482,278,482]);
      }else if(!busy){
        piece(ctx,[179,450,68,43],[2,-9,73,46],[178,491,193,451,245,451,237,491]);
      }
      ctx.restore();
    }
    if(busy&&a.place!==s.from)resident(a,time);
  });
  for(const copy of [1,0]){
    if(copy===s.copy&&['lift','carry','lower'].includes(s.kind))continue;
    if(typeof s.locations[copy]!=='number')continue;
    const d=dock(s.locations[copy],copy);
    paper(d.x,d.y);
  }
  ctx.save();ctx.translate(-478,413);machine(s,time);ctx.restore();
  s.seated.forEach((from,i)=>couch({...seat(i),from,kind:'rest'},time));
  if(s.from){
    if(s.rest&&s.kind!=='walk')couch(s,time);
    else courier(s);
  }
  coffeeTable();
  const count=agents.filter(a=>['Implementing','Fixing'].includes(a.role)).length;
  label('READY',370,94,30,'#deecff');
  label('3 tickets',402,134,29,'#ffe2a0');
  label('2 goals',402,178,29,mint);
  label('● JARVIS',854,100,30,mint);
  label(count+' / 5 writers',854,139,26,ice);
  label(s.stage===2?'SPEC FAILED':s.stage>=4?'BOTH PASSED':titles[s.stage].toUpperCase(),
    854,176,29,s.stage===2?'#ff8b86':gold);
}
const titles=['Build','Review','Repair','Recheck','Gate','Merge'];
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function caption(s){
  if(s.rest){
    const who=names[s.from-1];
    if(s.kind==='walk')return who+(s.returning?' returns to work':' heads to the sofa');
    return who+(s.kind==='rise'?' gets up':' takes a break');
  }
  if(s.kind==='feed')return (s.copy?'Rules':'Spec')+' entering the gate';
  if(s.stage===4&&s.kind==='work')return 'Final tests running';
  if(!s.from)return ['Five builds in parallel','Two reviews','Cobalt fixes the missing case',
    'Spec and rules checked again','Both passed · Gate testing','Gate passed · Merge recorded'][s.stage];
  if(s.locations[s.copy]!==s.from)return s.to==='gate'?
    (s.copy?'Both copies received':'Spec queued · Awaiting rules'):names[s.from-1]+' returns to work';
  const destination=s.to==='gate'?'gate':names[s.to-1];
  return names[s.from-1]+' → '+destination+' · '+(s.copy?'Rules':'Spec')+' copy';
}
function verdict(s){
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
    const focus=s.kind==='feed'?{x:815,y:1180}:s.from?{x:s.x,y:s.y-28}:
      s.stage>=4?{x:830,y:1180}:home(s.stage===3?3:2);
    const k=canvas.clientWidth/canvas.width;
    const pan=playing ? .20 : 1;
    view.scrollLeft+=Math.round((focus.x*k-view.clientWidth/2-view.scrollLeft)*pan);
    view.scrollTop+=Math.round((focus.y*k-view.clientHeight/2-view.scrollTop)*pan);
  }
  const key=[s.stage,s.from,s.kind,s.copy,s.locations,s.returning].join('/');
  if(previous===key)return;
  previous=key;
  buttons.forEach((b,i)=>b.setAttribute('aria-current',i===s.stage));
  $('prev').disabled=s.stage===0;
  $('next').disabled=s.stage===5;
  $('title').textContent=stage.title;
  $('note').textContent=stage.note;
  $('status').textContent=caption(s);
  $('free').textContent=agents.filter(a=>a.role==='Break').length+' free';
  $('verdict').textContent=verdict(s);
  $('verdict').dataset.stage=s.stage;
  $('list').replaceChildren(...agents.map((a,i)=>{
    const row=document.createElement('div'),name=document.createElement('strong');
    name.style.color=cruxCharacters[i].color;
    name.textContent=names[i];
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
function camera(on){
  view.classList.toggle('tracking',on);
  $('camera').textContent=on?'Room':'Follow';
  following=on;
  $('camera').setAttribute('aria-pressed',on);
  if(on)render();else view.scrollTo(0,0);
}
async function start(){
  await Promise.all(files.map(load));
  furnish();
  let resume=false;
  for(let place=1;place<=6;place++){
    const button=document.createElement('button');
    button.className='inspect';
    button.setAttribute('aria-label','View '+names[place-1]+'’s assignment');
    button.style.left=(center(place)-144)/canvas.width*100+'%';
    button.style.top=(edge(place)-122)/canvas.height*100+'%';
    button.onclick=()=>{
      resume=playing;setPlaying(false);
      const s=sample(time),a=assignments(s)[place-1];
      $('portrait').src=assets[cel(place-1,a.role==='Break'?'sit-1':'stand')].src;
      $('person').textContent=names[place-1];
      $('task').textContent=a.role==='Break'?'Off duty':a.role+' · '+a.ticket;
      $('engine').textContent=a.model?'Requested model · '+a.model:'No model assigned';
      $('assignment').showModal();
    };
    $('world').append(button);
  }
  $('assignment').onclose=()=>{if(resume)setPlaying(true)};
  for(const id of ['shelf','cabinet'])$(id).onclick=()=>{
    resume=playing;setPlaying(false);$('drawers').showModal();
  };
  $('drawers').onclose=()=>{if(resume)setPlaying(true)};
  buttons.forEach(b=>b.disabled=false);
  $('play').disabled=false;
  $('play').onclick=()=>setPlaying(!playing);
  for(const kind of ['sit','feed']){
    const clip=scenes.find(s=>s.kind===kind);
    $(kind).onclick=()=>{
      setPlaying(false);

      jump(clip.start-(kind==='sit'?3:2));
      view.scrollIntoView({block:'start'});
      setPlaying(true);
    };
  }
  $('prev').onclick=()=>jump(chapters[sample(time).stage-1]);
  $('next').onclick=()=>jump(chapters[sample(time).stage+1]);
  $('seek').max=duration;
  $('seek').oninput=()=>jump(Number($('seek').value));
  $('camera').onclick=()=>camera(!following);


  window.onresize=()=>{
    render();
    if(!following)view.scrollTop=0;
  };
  window.onresize();
  setPlaying(!matchMedia('(prefers-reduced-motion: reduce)').matches);
}
start().catch(e=>{ $('play').textContent='Unavailable';$('note').textContent='Could not load the workshop artwork. Reload to retry.';console.error(e); });
