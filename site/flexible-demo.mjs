import {atlas,cel,art,files} from './flexible-assets.mjs';
import {replay,target,names,assignments,ticketSource,goals,planners} from './flexible-demo-model.mjs';
import {scale,home,scenes,seat,center,dock,edge,intake,sample,duration,chapters,outlet,cabinetSlot,drawerOf,columns,rackSize,waiting} from './flexible-motion.mjs';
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
// Bake the pools of light, window lattice and cast shadows once. The only
// lighting animated during playback belongs to powered tools and controls.
function pool(c,x,y,rx,ry,color){
  c.save();c.translate(x,y);c.scale(1,ry/rx);
  glow(c,0,0,rx,color);c.restore();
}
function shade(c,x,y,w,h,top,bottom){
  const band=c.createLinearGradient(0,y,0,y+h);
  band.addColorStop(0,top);band.addColorStop(1,bottom);
  c.fillStyle=band;c.fillRect(x,y,w,h);
}
function cone(c,x,y,width,height){
  c.save();c.translate(x,y);
  c.beginPath();c.moveTo(-13,0);c.lineTo(13,0);c.lineTo(width,height);
  c.lineTo(-width,height);c.clip();
  shade(c,-width,0,2*width,height,'#ffb04e52','#ffe7a000');
  c.restore();
  pool(c,x,y+height*.8,width*1.5,height*.53,'#ffbd5460');
}
function floorLight(c){
  c.fillStyle='#19194150';c.fillRect(0,210,1224,1250);
  shade(c,0,210,1224,256,'#121831b3','#14123000');
  for(const x of [70,1154]){
    pool(c,x,300,142,152,'#ffa64865');
    pool(c,x,783,150,310,'#748aff45');
  }
  c.save();c.transform(1,0,-.36,1,0,0);
  for(let i=0;i<5;i++){
    for(let j=0;j<4;j++){
      const x=590+i*51,y=249+j*72;
      shade(c,x,y,43,64,'#94ecff'+['3b','2c','20','14'][j],'#a4edff'+['34','24','1a','09'][j]);
    }
  }
  c.restore();
  for(const x of [213,612,1012]){
    pool(c,x,680,320,290,'#a5baff2b');
    pool(c,x,1030,270,240,'#878bc63a');
  }
  // Reflection of the arched window between the work islands.
  pool(c,615,292,280,143,'#85efff30');
  pool(c,300,1255,365,247,'#e2886557');
  pool(c,980,1260,286,246,'#74c5e14a');
}
function stud(c,x,y){
  box(c,x-4,y-4,9,10,4,'#1a1b37');
  box(c,x-3,y-3,6,6,3,'#c7cfee');
}
function bevel(c,x,y,w,h){
  box(c,x+3,y+6,w,h,10,'#14152c99');
  box(c,x,y,w,h,10,'#51577e','#13152e',5);
  box(c,x+3,y+3,w-6,h-10,7,'#818db2','#c9d2fa',2);
  box(c,x+9,y+9,w-18,h-20,6,'#162238','#30375a',4);
  for(const dx of [6,w-6])for(const dy of [9,h-10])stud(c,x+dx,y+dy);
}
function shelf(c){
  // Low bookcase behind the couch. It stays west of the approach from the gate.
  pool(c,360,1146,255,90,'#14112a99');
  piece(c,[392,199,139,61],[176,1109,350,85]);
  box(c,179,1110,345,12,4,'#99a1cb','#1a203a',3);
  piece(c,[1031,189,158,68],[303,1058,151,55],
    [1056,251,1062,191,1178,191,1185,205,1185,252]);
  piece(c,[1200,141,129,129],[212,990,126,126],
    [1247,232,1232,226,1226,232,1217,224,1223,208,1203,203,1213,192,1224,188,1207,175,1224,170,1232,177,1233,166,1251,182,1252,161,1260,149,1272,159,1274,166,1291,155,1286,171,1298,166,1311,174,1322,174,1316,183,1302,187,1319,200,1312,206,1304,202,1291,208,1301,215,1290,224,1293,233,1289,264,1252,265]);
  for(let n=0;n<4;n++){
    const x=461+n*15;
    box(c,x,1052+n%3*7,15,54-n%3*7,3,['#af6272','#6e82be','#d99c57','#648f90'][n],'#21213b',3);
    box(c,x+2,1092,10,4,0,'#ffd890');
    box(c,x+2,1070,10,3,0,'#f3d9ac');
    box(c,x+2,1064,10,2,0,'#fff2dc');
  }
  // Ceramic mug on the reading shelf.
  box(c,218,1080,13,16,6,'#606696','#28253b',4);
  box(c,195,1071,27,34,6,'#ccd5ee','#2a233e',3);
  box(c,197,1072,23,7,4,'#67362b','#fff5d5',2);
  cone(c,160,1081,151,252);
}

function lounge(c){
  shelf(c);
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
  floorLight(c);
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
  for(const x of [12,1212])for(const y of [365,719,1071]){
    box(c,x-10,y-20,20,40,4,'#757cad','#171731',3);
    box(c,x-10,y-18,20,4,1,'#c7d4ff');
    stud(c,x,y+5);
  }
  lounge(c);
  for(let i=1;i<=6;i++){
    const x=center(i);
    c.save();c.translate(x,edge(i));
    pool(c,4,99,211,61,'#111531c4');
    c.scale(1.05,1);
    box(c,-145,33,294,89,13,'#12162c80');
    // Steel legs, drawers, pegboard and adjustable tool lamp.
    piece(c,[344,493,156,50],[-145,46,290,72],
      [344,495,500,493,497,506,492,510,492,542,473,542,473,532,370,532,370,542,351,542,351,510,344,504]);
    for(let n=0;n<3;n++)piece(c,[364,408,128,29],[-14,-99+33*n,156,33]);
    shade(c,-14,-96,154,86,'#13132666','#15153200');
    for(const side of [-13,137])box(c,side,-98,8,100,2,'#8894bb','#232540',3);
    if([4,3,6].includes(i)){
      lamp(c,-123,10,1.15);
      cone(c,-78,-108,107,158);
    }else{
      pool(c,-57,-36,140,110,'#a5e8ff40');
    }
    if([2,1].includes(i)){
      piece(c,[413,365,61,44],[30,-72,80,58],[415,403,415,371,419,367,467,367,471,373,471,402,466,406,419,406]);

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
    for(const side of [-1,1])stud(c,side*137,72);
    shade(c,-140,1,278,34,'#1c204253','#15193600');
    box(c,-129,57,258,54,7,'#162439','#12172e',4);
    box(c,-128,58,256,51,6,'#162439','#7585a2',2);
    box(c,11,62,113,43,5,'#3c3132','#aa8055',2);
    if([4,3,6].includes(i)){
      pool(c,-72,-3,121,54,'#ffb1585a');
      box(c,-148,-7,47,9,4,'#71565e','#241c32',2);
    }
    c.restore();
  }
  // Wall-mounted service monitor and metal ticket cabinet.
  c.save();c.translate(0,-18);
  bevel(c,725,56,257,153);
  pool(c,852,153,138,84,'#4edbc725');
  c.restore();
  {
    const x=1028;
    piece(c,[411,43,76,82],[x-33,24,66,79],
      [414,106,424,79,437,67,437,50,454,46,463,67,480,105,463,120,437,120]);
    cone(c,x,87,74,164);
  }
}
function sprite(i,pose,x,y,face=1,k=scale){
  ctx.save();ctx.translate(x,y);ctx.scale(face*k,k);
  ctx.drawImage(assets[cel(i,pose)],-64,-131);ctx.restore();
}
function behindDesk(x,y,face,pose,draw){
  ctx.save();
  // Local cel coordinates. The pencil extends past the knees. The sitting
  // pose has its shins far forward, so only its upper body may clear the lip.
  const lip=[1,2,3,4,5,6,'gate'].find(p=>Math.abs(x-center(p))<152&&Math.abs(y-edge(p))<65);
  if(!lip){draw();ctx.restore();return}
  const limit=Math.max(edge(lip), y-(pose==='walk'?60:35)*scale);
  const left=lip==='gate'?672:center(lip)-152;
  const right=lip==='gate'?1142:center(lip)+152;
  const outline=[[0,-200],[0,1480],[left,1480],[left,limit]];
  const hand={
    write:[[52,95],[71,101],[86,130],[118,130]],
    build:[[74,96],[84,111],[125,111]],
    grip:[[47,96],[56,102],[63,119],[160,119]]
  }[pose]??[];
  const path=hand.map(([u,v])=>[x+face*(u-64)*scale,Math.max(limit,y+(v-131)*scale)]);
  if(face<0)path.reverse();
  if(path.length)outline.push([path[0][0],limit],...path,[path.at(-1)[0],limit]);
  outline.push([right,limit],[right,1480],[1536,1480],[1536,-200]);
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
  if(!a.ticket||['Queued','Copying'].includes(a.role)){
    behindDesk(x,y,1,'stand',()=>sprite(i,'stand',x,y));
    return;
  }
  const tick=time+i*.57;
  const action=a.role==='Planning'?'write':a.role.includes('review')?'review':'build';
  const frame=Math.floor(tick*(action==='review'?1.9:3.3))%2;
  ctx.save();ctx.translate(0,edge(a.place)-483);tools(x,action,tick);ctx.restore();
  behindDesk(x,y,1,action,()=>sprite(i,action+'-'+frame,x,y+Math.round(Math.sin(tick*4)),1,1.3));
}
// A folder has one physical size on the worktop, in the rack, in a grip
// and on the belt. The hand exposure changes the angle, never the ID.
function paper(x,y,id=target,tilt=-.12,grip=0){
  const goal=Object.hasOwn(goals,id);
  const ink=goal?'#153b3e':'#42243a',fill=goal?'#99f3cf':'#ffce70';
  ctx.save();ctx.translate(x,y);ctx.transform(1,0,tilt,1,0,0);
  box(ctx,-54,-16,108,38,4,'#1c173988');
  box(ctx,-53,-18,106,38,3,goal?'#529c8a':'#a26439',ink,2);
  box(ctx,-51,-21,43,11,3,fill,ink,2);
  box(ctx,-53,-15,106,32,3,fill,ink,2);
  box(ctx,-49,-13,98,3,1,goal?'#ddfff2':'#fff0bb');
  label(id,grip*4,10,26,ink);
  ctx.restore();
}
function sheetInHand(s){
  const walk=s.kind==='carry';
  const [offset,height,tilt]=walk?[58,42+s.frame%2,0]:
    [[44,31,-.12],[44,31,-.12],[52,32,-.10],[56,34,-.06],[58,38,-.03],[58,42,0]][s.frame];
  return {x:s.x+s.face*offset*scale,y:s.y-height*scale,tilt};
}
function rackLabel(job){
  return 'Built · '+job.id;
}
function buildRack(a,s,y){
  const job=s.jobs[a.place],moving=s.rack&&s.from===a.place;
  if(!job.id)return;
  const state=moving?'built':job.state;
  const {x:cx,y:cy}=dock(a.place,0);
  const active=state==='active';
  const tone=state==='built'?mint:gold;
  const p=moving?Math.min(1,Math.max(0,(s.t-.12)/.73)):1;
  const eased=p*p*(3-2*p);
  const lift=active?0:eased;
  // A pair of guides and a lit carriage move the work order up the tool
  // board. The lower rail remains accessible to the visiting reviewer.
  // The cradle and guide rails stay bolted to the bench. Roll the
  // status panel down over the tools as the folder rises.
  if(lift>0){
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx-65,y-94,130,90*Math.min(1,2*lift));
    ctx.clip();
    box(ctx,cx-62,y-92,124,84,6,'#161d34','#91a3c8',3);
    label('Built',cx,y-66,23,tone);
    ctx.restore();
  }
  for(const d of [-59,54]){
    box(ctx,cx+d,y-58,6,63,2,'#8489ac','#1b1933',2);
    box(ctx,cx+d,y-7-51*lift,6,12,2,tone);
  }
  const py=cy-53*lift;
  box(ctx,cx-58,py+13,116,11,3,'#434769','#161932',3);
  box(ctx,cx-52,py+19,104,4,2,tone);
  paper(cx,py,job.id,-.12*(1-lift));
}

function readyCabinet(s){
  function pocket(index){
    const {x,y}=cabinetSlot(index),id=s.slots[index];
    box(ctx,x-64,y-25,128,50,5,'#354467','#12172d',3);
    box(ctx,x-58,y-20,116,38,4,'#1c2943');
    if(id&&!(s.kind==='pickup'&&id===s.order))paper(x,y,id);
    for(const dx of [-63,58])box(ctx,x+dx,y-12,5,24,2,id?mint:'#7585a9');
    box(ctx,x-58,y+21,116,4,2,'#8293b7');
  }

  // Draw the sliding pockets behind the fixed face of the rack.
  const t=s.kind==='drawer'?(s.opening?s.t:1-s.t):Number(!!s.drawer);
  const travel=76*t*t*(3-2*t);
  ctx.save();
  ctx.translate(0,travel-76);
  bevel(ctx,65,194,434,86);
  if(s.drawer){
    const first=rackSize+(s.drawer-1)*columns;
    for(let i=0;i<columns;i++)pocket(first+i);
  }
  box(ctx,232,268,100,9,4,'#c7d4ef','#273154',2);
  ctx.restore();

  bevel(ctx,56,22,452,181);
  const overflow=s.slots.slice(rackSize).filter(Boolean).length;
  label('READY '+s.ready.length,161,68,33,gold);
  box(ctx,252,40,234,37,6,'#293a54','#536784');
  label(overflow?overflow+' in drawers':goalCount(s),369,67,26,mint);
  for(let i=0;i<rackSize;i++)pocket(i);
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

function courier(s){
  const {x,y,from,face,frame}=s;
  if(s.rack){
    behindDesk(x,y,1,'stand',()=>sprite(from-1,'stand',x,y));
    return;
  }
  if(![1,2,3,4,5,6,'gate'].some(p=>Math.abs(x-center(p))<152&&y>=edge(p)-2&&y<edge(p)+70))shadow(x,y,30);
  if(s.kind==='issue'){sprite(from-1,'stand',x,y,face);return}
  if(s.kind==='feed'){sprite(from-1,'stand',x,y);return}
  behindDesk(x,y,face,s.kind==='walk'?'walk':'grip',()=>{
    if(s.kind==='walk')sprite(from-1,'walk-'+frame,x,y,face);
    else{
      const {width:w,height:h}=HANDOFF_ART;
      const strip=assets[atlas(from-1,face)],walk=s.kind==='carry';
      const row=walk?2*h:0;
      // Trim the small printed prop from the baked exposure. Keep the
      // forearm, then layer its grip over the edge of the large folder.
      const [cut,top]=walk?[72,73]:
        [[85,88],[85,88],[85,88],[83,83],[77,78],[72,73]][frame];
      ctx.save();
      ctx.translate(x,y);
      ctx.scale(scale,scale);
      ctx.translate(-64,-131);
      ctx.beginPath();
      ctx.rect(0,0,w,h);
      ctx.rect(face>0?cut:0,top,face>0?w-cut:128-cut,40);
      ctx.clip('evenodd');
      ctx.drawImage(strip,frame*w,row,w,h,0,0,w,h);
      ctx.restore();
      const held=sheetInHand(s);
      paper(held.x,held.y,s.order??s.goal??target,held.tilt,face);
      // The tip of the glove stays on the margin, clear of the digits.
      const [u,v,tw,th]=walk?[65,85-frame%2,15,9]:
        [[0,0,0,0],[61,89,20,9],[64,94,20,9],[68,90,17,9],[68,86,16,10],[65,85,15,9]][frame];
      if(tw){
        const tx=face===1?u:128-u-tw;
        ctx.drawImage(strip,frame*w+tx,row+v,tw,th,
          x+(tx-64)*scale,y+(v-131)*scale,tw*scale,th*scale);
      }
    }
  });
}
function couch(s,time){
  const t=s.kind==='sit'?s.t:s.kind==='rise'?1-s.t:1;
  const ease=t*t*(3-2*t);
  const y=s.y-59*ease;
  shadow(s.x,y-(t>.52?31:0),31);
  const pose=t<.52?'stand':'sit-'+[0,1,1,2,2,2,3,0][Math.floor(time*1.7+s.from*2)%8];
  sprite(s.from-1,pose,s.x,y,1,1.1);
}

function machine(s,time){
  const feeding=s.kind==='feed',busy=s.stage===4&&s.kind==='work',done=s.stage===5;
  const queued=s.locations.filter(p=>p==='inside').length;
  const landed=s.locations.includes('gate');
  const state=done?'PASSED':busy?'TESTING':feeding?'INTAKE':landed?'ON BELT':
    queued===2?'LOADED':queued?'QUEUED':s.stage===2?'BLOCKED':'STANDBY';
  const color=done?mint:s.stage===2?'#ff8b86':busy||feeding||landed||queued?gold:ice;
  // The press is fixed to the far end of the belt. The screen and motor
  // stay east of the unloading position, including the courier's tail.
  const steel='#646da0',rim='#141831';
  const power=feeding||busy;
  const phase=queued*269+(feeding?intake(s.t)-center('gate'):busy?s.t*628:done?628:0);
  pool(ctx,928,1363,284,52,'#0d0e25df');
  box(ctx,675,1310,466,67,13,'#16163299');
  for(const x of [897,928,1102]){
    box(ctx,x,1153,25,156,10,steel,rim,5);
    box(ctx,x+6,1157,7,128,3,'#c9d7fb');
    for(const y of [1187,1231])box(ctx,x-4,y,33,12,3,'#919ac3',rim,3);
  }
  bevel(ctx,879,1042,263,137);
  pool(ctx,1010,1110,129,69,color+'33');
  label('FINAL GATE',1011,1091,33,ice);
  label(state,1011,1130,39,color);
  for(let j=0;j<12;j++)box(ctx,906+j*17.6,1144,14,12,2,
    done||power&&j<s.t*12?color:'#354161');

  // Belt shadows, steel rail, roller highlights and exposed return wheels.
  bevel(ctx,672,1244,414,116);
  box(ctx,681,1250,342,36,4,'#10132e');
  ctx.save();ctx.beginPath();ctx.rect(682,1245,342,44);ctx.clip();
  for(let j=-1;j<21;j++){
    const x=683+j*17+(feeding?intake(s.t)-center('gate'):0)%17;
    box(ctx,x,1252,14,32,4,'#565e8d','#242442');
    shade(ctx,x+2,1254,10,26,'#adb8e6','#676796');
    box(ctx,x+3,1255,3,23,1,'#d7e5ff');
  }
  if(landed)paper(feeding?intake(s.t):center('gate'),1267);
  ctx.restore();
  box(ctx,689,1293,277,49,6,'#101d32','#a6acd5',3);
  label(s.stage>=2||feeding?target:'EMPTY',826,1332,42,color);
  for(const x of [713,828,943]){
    piece(ctx,[954,498,114,32],[x-48,1348,110,32]);
  }

  bevel(ctx,963,1190,181,173);
  for(let i=0;i<2;i++){
    box(ctx,983+i*51,1209,42,22,6,queued>i?mint:'#373f5f',rim,3);
    if(queued>i)glow(ctx,1004+i*51,1220,41,'#62ffd244');
  }
  // Motor, intake jaws and slotted side vents.
  piece(ctx,[1129,98,63,64],[1080,1203,50,51]);
  box(ctx,956,1240,94,58,8,'#0e1228',rim,4);
  box(ctx,970,1245,64,46,3,'#606693','#b3bbe1',3);
  for(const y of [1251,1266,1281])box(ctx,984,y,47,5,2,'#30365d');
  box(ctx,957,1246,8,46,2,power?mint:gold);
  for(let i=0;i<5;i++){
    box(ctx,1071,1260+i*12,56,8,3,'#121831','#606995');
    if(power&&(Math.floor(time*6)+i)%5===0)box(ctx,1074,1262+i*12,50,4,2,gold);
  }
  for(const [x,r,dir] of [[1004,1330,1],[1060,1344,-1],[1115,1344,1]]){
    ctx.save();ctx.translate(x,r);ctx.rotate(dir*phase*.036+(dir<0?.39:0));
    piece(ctx,[403,154,58,59],[-31,-31,62,62],
      [406,179,413,177,414,174,409,167,416,161,424,166,427,165,428,156,
       439,156,440,165,444,167,450,161,457,169,452,176,452,178,460,179,
       460,189,451,190,450,193,455,200,448,206,441,201,438,202,437,210,
       426,210,426,202,422,200,414,205,408,197,414,191,412,188,405,188]);
    box(ctx,-9,-9,18,18,9,power?gold:'#987756',rim,3);
    stud(ctx,0,0);
    ctx.restore();
  }
  if(power){
    glow(ctx,959,1268,95,'#64ffe777');
    box(ctx,951,1249,5,39,2,'#dbfff9');
  }
}
// The brass ticket holder stays on the bench while the two review copies
// of T-0165 travel. Other jobs have their own paper, clear of the tool hand.
function ticketHolder(a,x,y){
  const goal=Object.hasOwn(goals,a.ticket);
  if(!a.ticket||goal&&a.role!=='Planning'){
    for(let i=0;i<3;i++)box(ctx,x-95+i*28,y+80,14,8,2,'#70b3a5');
    return;
  }
  const face=goal?'#a1f2d5':'#ffd780';
  box(ctx,x-131,y+59,142,50,5,'#342c39','#0e1930',3);
  box(ctx,x-127,y+55,53,12,4,face,'#302745',2);
  box(ctx,x-128,y+60,136,44,4,face,'#493048',2);
  box(ctx,x-123,y+62,125,2,1,'#fff2c9');
  label(a.ticket,x-60,y+95,34,'#292236');
}
function scene(s,time,agents){
  ctx.drawImage(room,0,0);
  for(let i=0;i<14;i++){
    const x=194+(i%2)*834+42*Math.sin(time*.49+i*1.73);
    const y=95+((time*9+i*31)%120);
    ctx.fillStyle='#ffeca5';ctx.globalAlpha=.78*Math.sin((y-95)*Math.PI/120);
    ctx.fillRect(x,y,3,3);
  }
  ctx.globalAlpha=1;
  dispenser(s,time);
  readyCabinet(s);
  monitors(s,agents);
  agents.forEach(a=>{
    const x=center(a.place),y=edge(a.place);
    const busy=a.role!=='Break';
    const filing=s.from===a.place&&s.rack==='finish';
    const color=busy?colors[a.role]??mint:'#afb8cd';
    const role=a.role==='Implementing'?'Building':a.role;
    box(ctx,x-22,y-144,173,54,7,'#14152b','#10152e',5);
    box(ctx,x-22,y-144,173,49,7,'#17243a','#9baac8',2);
    box(ctx,x-17,y-142,163,2,1,'#c6d6ee66');

    ctx.font='bold 32px system-ui';ctx.textAlign='center';ctx.fillStyle=color;
    ctx.fillText(busy?role:'Free',x+64,y-109,161);
    if(busy){
      ticketHolder(a,x,y);
      label(a.model+'*',x+67,y+96,34,gold);
    }else{
      for(const dx of [-130,1]){
        box(ctx,x+dx,y+58,129,53,4,'#596592','#151834',4);
        shade(ctx,x+dx+2,y+60,125,48,'#323d65','#8a97c4');
        box(ctx,x+dx+5,y+61,119,3,1,'#a2afe0');
        box(ctx,x+dx+43,y+69,42,15,3,'#212847');
        box(ctx,x+dx+44,y+70,40,9,3,'#b3c2e3','#3d4463',2);
      }
    }
    if(busy){
      const onTask=s.from!==a.place&&a.role!=='Queued'&&a.role!=='Receiving';
      box(ctx,x-117,y+114,237,5,2,'#161932');
      box(ctx,x-116,y+115,onTask?235:62,3,1,color);
    }
    const hardware=filing||a.role==='Implementing'||a.role==='Fixing';
    if(filing){
      ctx.save();
      ctx.translate(0,y-483);
      tools(home(a.place).x,'build',0);
      ctx.restore();
    }
    if(filing||(!s.locations.includes(a.place)&&s.from!==a.place)){
      ctx.save();ctx.translate(x,y);
      if(hardware&&[4,5,3].includes(a.place)){
        piece(ctx,[565,435,96,53],[-36,-16,46,43],
          [566,481,567,461,577,461,596,440,613,450,620,450,637,436,661,442,658,462,642,468,641,486,577,486]);
      }else if(hardware){
        piece(ctx,[351,440,50,53],[-27,-27,36,54],
          [353,492,354,458,362,458,364,442,399,442,396,477,388,477,385,490]);
      }else if(a.role==='Planning'){
        piece(ctx,[271,422,44,64],[-29,-51,34,61],
          [273,445,283,445,274,427,281,421,290,438,299,423,311,427,302,444,312,444,309,482,278,482]);
      }
      ctx.restore();
    }
    if(s.printer===a.place||s.kind==='duplicate'&&a.place===2)printer(a.place,s);
    if(s.dispatch?.from===a.place&&s.dispatch.at==='printer'&&s.kind!=='liftOrder'){
      const d=dock(a.place,0);
      paper(d.x,d.y,s.dispatch.id);
    }
    buildRack(a,s,y);
    if(a.role==='Planning')planDesk(a,s,x,y);
    if(busy&&a.place!==s.from)resident(a,time);
  });
  for(const copy of [1,0]){
    if(copy===s.copy&&['lift','carry','lower'].includes(s.kind))continue;
    if(typeof s.locations[copy]!=='number')continue;
    const d=dock(s.locations[copy],copy);
    paper(d.x,d.y);
  }
  machine(s,time);
  s.seated.forEach((from,i)=>couch({...seat(i),from,kind:'rest'},time));
  if(s.from){
    if(s.rest&&s.kind!=='walk')couch(s,time);
    else courier(s);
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
  await Promise.all(files.map(load));
  furnish();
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
