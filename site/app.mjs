import {phases,stations,poses,stats,isFree,folderHandoff,folderKind,fixtureDocks} from './model.mjs';
import {buildTheatre} from './theatre.mjs';
import {handoffSvg,folderSvg} from './handoff-art.mjs';
import {stationV7Pose,stationV7Decor} from './station-v7.mjs';
import {createArchive} from './archive-v7.mjs';
import {floorRoute,dockAisle,workPoint,nearDesk,inCounter,waitingSpot,besideSpot,isBench,isCouch,compactCouchSpot} from './floor-v8.mjs';
import {createLiveBoard,stationAssignments} from './live-board.mjs';
import {createMaintenancePanel} from './maintenance-panel.mjs';
import {createBacklogCabinet} from './backlog-cabinet.mjs';
import {createOrchestratorScreen} from './orchestrator-screen.mjs';
import {createWorkstationDossiers,workstationDossiers} from './ticket-dossiers.mjs';
import {createBenchWaits,workstationWaitStatuses,benchMotionKind} from './bench-wait-monitor.mjs';
import {workstationModelBadges} from './slot-model.mjs';
import {automaticConsoleStates,updateAutomaticConsoles} from './automatic-consoles.mjs';
import {cruxCharacters,cruxFrame as baked} from './crux-characters.mjs';
import {reviewV8Pose,reviewMotion,REVIEW_V8_FPS,REVIEW_V8_FRAMES} from './review-v8.mjs';
import {dockFoot,canvasAtFoot,FROM_ART_X,FROM_ART_Y} from './art-alignment.mjs';
const $=id=>document.getElementById(id);
const imgFor=(name)=>'./actors/'+name+'.png';
const loadedFrames=new Map();
function prepareFrame(name){
 if(loadedFrames.has(name))return;
 const image=new Image();image.src=imgFor(name);loadedFrames.set(name,image);
}
function frameReady(name){const im=loadedFrames.get(name);return !!im?.complete&&im.naturalWidth>0;}
const sprites=cruxCharacters.map(({id,color},i)=>{
 const el=document.createElement('span');el.className='sprite';el.dataset.cruxId=id;el.style.setProperty('--access',color);
 const img=document.createElement('img');img.className='actor';img.alt='';img.src=imgFor(baked(i,'stand'));el.append(img);
 $('sprites').append(el);
 return {el,img,point:null,walk:null,role:'rest',stamp:-1,arrive:0,facing:1};
});
const theatre=buildTheatre($('deskfx'));
const atlases={
 walk:['walk-0','walk-1','walk-2','walk-3'],
 plan:['write-0','write-1'],bench:['build-0','build-1'],
 inspect:['stand'],waiting:['stand'],benchIdle:['stand'],rest:['sit-0','sit-1','sit-2','sit-3'],git:['git-0'],
 climb:['stand'],stamp:['merge-0']
};
function warmPoses(roles,kinds=[]){
 if(!roles)return;
 for(let i=0;i<roles.length;i++){
  const group=roleAtlas(roles[i],kinds[i]);
  for(const name of atlases[group])prepareFrame(baked(i,name));
 }
}
warmPoses(phases[0].roles);
const climbSeq=[0,1,2,3,4,5,4,3,2,1],climbTimes=[780,105,125,125,110,900,110,125,125,105];
const climbDuration=climbTimes.reduce((a,b)=>a+b,0);
prepareFrame('upper-hold');for(let f=0;f<=5;f++)prepareFrame('v4-climb-'+f);
let wallLast='upper-hold';
function renderClimber(now){
 const actor=sprites.find(a=>a.role==='climb'&&!a.walk&&(!liveMode||a.liveKind==='free'));
 let frame='upper-hold';
 if(actor){
  let t=reduce.matches?0:Math.max(0,now-actor.arrive)%climbDuration,i=0;
  while(t>=climbTimes[i]&&i<climbTimes.length-1){t-=climbTimes[i];i++;}
  frame='v4-climb-'+climbSeq[i];
 }
 if(frame!==wallLast&&frameReady(frame)){wallLast=frame;$('wallclimber').src=imgFor(frame);}
}
const segment=(p,q)=>Math.hypot((q[0]-p[0])*1.5,q[1]-p[1]);
function buildMove(path,now,speed=64){
 const legs=[];let total=0;
 for(let j=1;j<path.length;j++){
  const d=segment(path[j-1],path[j]);if(!d)continue;
  const duration=d/speed*1000;legs.push({f:path[j-1],t:path[j],start:total,end:total+duration});total+=duration;
 }
 return legs.length?{legs,start:now,total}:null;
}
function sampleMove(m,now){
 const elapsed=Math.max(0,now-m.start),last=m.legs[m.legs.length-1];
 if(elapsed>=m.total)return {point:last.t,done:true};
 const leg=m.legs.find(x=>elapsed<=x.end)??last;
 const t=(elapsed-leg.start)/(leg.end-leg.start),dx=leg.t[0]-leg.f[0];
 return {point:[leg.f[0]+dx*t,leg.f[1]+(leg.t[1]-leg.f[1])*t],face:Math.abs(dx)>.01?(dx>0?1:-1):null,done:false};
}
function roleAtlas(role,kind){
 if(role==='plan')return kind==='unknown'?'waiting':'plan';
 if(role==='diagnostic')return 'bench';
 if(isBench(role))return kind==='waiting'?'benchIdle':'bench';
 if(role==='spec'||role==='rules'||role==='final')return 'inspect';
 if(role==='climb')return 'climb';
 if(role==='git')return 'git';
 if(waitingSpot(role))return 'waiting';
 if(besideSpot(role))return role.startsWith('beside-bench')?'bench':'inspect';
 return 'rest';
}
let liveMode=true,liveStarted=false,liveSlots=[],liveAssignments=[],frameId=0,handoff=null,heldGit=null,sceneAction=false,phaseStart=0,stampStart=null;
let liveTestingBenches=new Set();
let liveModels=new Map();
let diagnosticFresh=false,plannerStale=false;
const visualKind=(role,kind)=>role==='plan'&&plannerStale?'unknown':benchMotionKind(role,kind,liveTestingBenches);
const folderEl=$('folder'),map=$('map'),archive=createArchive(map);
const bakedLayer=document.createElement('span');bakedLayer.className='baked-handoff';bakedLayer.hidden=true;bakedLayer.setAttribute('aria-hidden','true');map.append(bakedLayer);
const deco=document.createElement('span');deco.className='v7-decor layer';deco.setAttribute('aria-hidden','true');map.append(deco);
const frameDock=(kind)=>{
 if(kind==='upright')return '<svg viewBox="0 0 62 44"><path d="M5 5h53l-4 36H6z" fill="#19243a" stroke="#7186ac" stroke-width="2"/><path d="M10 9h43l-3 27H11z" fill="#2c3d5a" stroke="#152239" stroke-width="2"/><path d="M7 39h48" stroke="#9fb4d0" stroke-width="2"/></svg>';
 return '<svg viewBox="0 0 62 44"><path d="M13 11h44L49 32H5z" fill="#3b5176" fill-opacity=".72" stroke="#93adce" stroke-width="1.4"/><path d="M14 13h39l-6 16H8z" fill="#172740" fill-opacity=".52"/><path d="M6 32h43" stroke="#283b59" stroke-width="1.8"/></svg>';
};
for(const d of fixtureDocks){
 if(d.point!==phases[1].folder)continue;
 const el=document.createElement('span');el.className='ticket-dock '+d.kind;el.innerHTML=frameDock(d.kind);
 place(el,...d.point);deco.append(el);
}

const bp=document.createElement('img');bp.className='v7-work-pose';bp.alt='';bp.hidden=true;map.append(bp);
const sp=document.createElement('img');sp.className='v7-work-pose v7-stamp-pose';sp.alt='';sp.hidden=true;map.append(sp);
for(const d of stationV7Decor()){
 const el=document.createElement('img');el.className='v7-station-decor';el.alt='';el.src=d.src;
 place(el,d.x,d.y);el.style.width=d.w+'%';if(d.z!==undefined)el.style.zIndex=String(d.z);el.dataset.stationDecor=d.id;
 map.append(el);
}
const parked=document.createElement('img');parked.className='v7-work-pose v7-tool-parked';parked.alt='';map.append(parked);
const poseImages=new Map();
function preparePose(frame){
 if(!frame||poseImages.has(frame.src))return;
 const im=new Image();im.src=frame.src;poseImages.set(frame.src,im);
}
for(let i=0;i<10;i++)preparePose(stationV7Pose('bench',(i+.01)/8));
for(let i=0;i<=150;i++)preparePose(stationV7Pose('stamp',i/100));
const park=stationV7Pose('stamp-parked',0);if(park){parked.src=park.src;place(parked,park.x,park.y);parked.style.width=park.w+'%';}
const reviewLayers=['spec','rules'].map(role=>{
 const el=document.createElement('img');el.className='v7-work-pose review-v8-pose';el.alt='';el.hidden=true;map.append(el);
 for(let i=0;i<REVIEW_V8_FRAMES;i++)preparePose(reviewV8Pose(role,(i+.01)/REVIEW_V8_FPS));
 preparePose(reviewV8Pose(role+'-idle',0));
 return [role,el];
});


let artKey=null,folderKey=null;
function putFolder(point,kind=folderKind(index),pr=!!phases[index].pr,stamp=phases[index].merge===2,hidden=false){
 place(folderEl,...point);
 const mode=kind==='upright'?'rack':kind;
 const key=[mode,pr,stamp].join(':');
 if(key!==folderKey){folderKey=key;folderEl.innerHTML=folderSvg(mode,pr,stamp);}
 folderEl.classList.toggle('baked-in-scene',hidden);
}
function faceFor(anchor){return anchor[0]>91?-1:1;}
function beginHandoff(data,now,wasHeld){
 const actor=sprites[data.carrier],fromFace=faceFor(data.from),toFace=faceFor(data.to);
 const start=dockFoot(data.from,fromFace),end=dockFoot(data.to,toFace);
 const nearFrom=dockAisle(start),nearTo=dockAisle(end);
 const approachRoute=floorRoute(actor.point,nearFrom);
 const approach=data.deskOnly||wasHeld?null:buildMove(approachRoute,now,84);
 const approachEnd=approach?.total??0, pickAt=approachEnd+(wasHeld?0:185);
 const liftEnd=pickAt+(wasHeld?0:600);
 const startPoint=wasHeld?wasHeld.point:nearFrom;
 const content=phases[index], previous=phases[index-1],initialPR=!!previous?.pr;
 const through=data.deskOnly?[nearFrom,nearTo]:floorRoute(startPoint,nearTo);
 const retract=!wasHeld&&nearDesk(start)?185:0,stretch=!data.keepHeld&&nearDesk(end)?185:0;
 const carry=buildMove(through,now+liftEnd+retract,data.deskOnly?26:86);
 const moveEnd=liftEnd+retract+(carry?.total??0),placeAt=moveEnd+stretch;
 const release=placeAt+(data.keepHeld?0:600),departEnd=release+(!data.keepHeld&&nearDesk(end)?185:0);
 const goal=workPoint(actor.role,poses[actor.role]);
 const finish=data.keepHeld?null:buildMove(floorRoute(nearTo,goal),now+departEnd+90,81);
 return {...data,now,start,end,approach,approachEnd,pickAt,liftEnd,retract,carry,moveEnd,placeAt,release,departEnd,finish,fromFace,toFace,nearFrom,nearTo,initialPR,pr:!!content.pr,ink:previous?.merge===2,wasHeld};
}
const handoffImages=new Map();
function prepareHandoff(options){
 const markup=handoffSvg(options),url=markup.match(/href="([^"]+)"/)?.[1];
 if(url&&!handoffImages.has(url)){const im=new Image();im.src=url;handoffImages.set(url,im);}
 return markup;
}
function warmCrossing(i){
 const h=folderHandoff(i,i+1);
 if(!h)return;
 for(const f of [-1,1])for(const p of [phases[i],phases[i+1]])prepareHandoff({actor:h.carrier,pr:!!p.pr,stamp:p.merge===2,facing:f});
}
function drawHandoff(actor,point,frame,phase,mode,pr,stamp,facing,clip=false){
 const key=[actor,frame,phase,mode,pr,stamp,facing].join(':');
 if(key!==artKey){artKey=key;bakedLayer.innerHTML=prepareHandoff({actor,mode,phase,frame,pr,stamp,facing});}
 place(bakedLayer,...canvasAtFoot(point));
 bakedLayer.classList.toggle('at-dock',clip);bakedLayer.dataset.facing=String(facing);
 bakedLayer.hidden=false;
}
const currentMode=(k)=>k==='upright'?'rack':k;
function sampleHandoff(now){
 if(!handoff)return null;
 const h=handoff,t=Math.max(0,now-h.now),a=sprites[h.carrier];
 if(t>=h.departEnd){
  if(h.keepHeld){
   const f=h.carry?sampleMove(h.carry,now):{point:h.end};
   a.point=f.point;heldGit={id:h.carrier,point:f.point,pr:h.pr,ink:h.ink,facing:1};
   putFolder(h.to,h.toKind,h.pr,h.ink,true);
  }else{
   putFolder(h.to,h.toKind,h.pr,h.ink);
   a.walk=h.finish;a.arrive=now;a.point=h.nearTo;a.facing=h.toFace;
   if(!a.walk){a.point=workPoint(a.role,poses[a.role]);place(a.el,...poses[a.role]);}
  }
  handoff=null;$('next').disabled=sceneAction||index===phases.length-1;
  return null;
 }
 if(t<h.approachEnd&&h.approach){
  const f=sampleMove(h.approach,now);a.point=f.point;if(f.face)a.facing=f.face;
  place(a.el,...a.point);putFolder(h.from,h.fromKind,h.initialPR,h.ink);
  return {id:h.carrier,motion:'walk',pose:'approach',baked:false};
 }
 if(t<h.pickAt){
  const u=(t-h.approachEnd)/(h.pickAt-h.approachEnd);
  a.point=[h.start[0],h.nearFrom[1]+(h.start[1]-h.nearFrom[1])*u];a.facing=h.fromFace;
  place(a.el,...a.point);putFolder(h.from,h.fromKind,h.initialPR,h.ink);
  return {id:h.carrier,motion:'inspect',pose:'dock-reaching',baked:false};
 }
 if(t<h.liftEnd){
  a.point=h.start;
  const frame=Math.min(5,Math.floor((t-h.pickAt)/100));
  drawHandoff(h.carrier,h.start,frame,'pick',currentMode(h.fromKind),h.initialPR,h.ink,h.fromFace,true);
  putFolder(h.from,h.fromKind,h.initialPR,h.ink,true);
 }else if(t<h.placeAt){
  const retracting=t<h.liftEnd+h.retract,stretching=t>=h.moveEnd;
  const f=h.carry?sampleMove(h.carry,now):{point:h.nearTo};
  if(retracting){
   const u=(t-h.liftEnd)/h.retract;a.point=[h.start[0],h.start[1]+(h.nearFrom[1]-h.start[1])*u];
  }else if(stretching){
   const u=(t-h.moveEnd)/Math.max(1,h.placeAt-h.moveEnd);a.point=[h.end[0],h.nearTo[1]+(h.end[1]-h.nearTo[1])*u];a.facing=h.toFace;
  }else{a.point=f.point;if(f.face)a.facing=f.face;}
  const clip=retracting||stretching;
  drawHandoff(h.carrier,a.point,clip?0:Math.floor((t-h.liftEnd)/120)%4,'walk','carry',h.pr,h.ink,a.facing,clip);
  putFolder([a.point[0]+2.5*a.facing,a.point[1]-3.2],'carry',h.pr,h.ink,true);
 }else if(t<h.release){
  a.point=h.end;
  const frame=Math.min(5,Math.floor((t-h.placeAt)/100));
  drawHandoff(h.carrier,h.end,frame,'place',currentMode(h.toKind),h.pr,h.ink,h.toFace,true);
  putFolder(h.to,h.toKind,h.pr,h.ink,true);
 }else{
  const u=(t-h.release)/Math.max(1,h.departEnd-h.release);a.point=[h.end[0],h.end[1]+(h.nearTo[1]-h.end[1])*u];
  a.facing=h.toFace;place(a.el,...a.point);putFolder(h.to,h.toKind,h.pr,h.ink);
  return {id:h.carrier,motion:'inspect',pose:'dock-reaching',baked:false};
 }
 return {id:h.carrier,motion:'inspect',pose:'baked',baked:true};
}
function roleCoords(role){
 return poses[role]??waitingSpot(role)??besideSpot(role);
}
function markLiveStation(roles){
 for(const [id,pin] of pins){
  const testing=liveTestingBenches.has(id)&&roles.some(r=>r.role===id&&r.kind==='waiting');
  const reserved=!testing&&isBench(id)&&roles.some(r=>r.role===id&&r.kind==='waiting');
  pin.classList.toggle('checked',(id!=='diagnostic'||diagnosticFresh)&&roles.some(r=>r.role===id&&visualKind(id,r.kind)==='active'));
  pin.classList.toggle('reserved',reserved);
  const model=liveModels.get(id);
  if(model){
   pin.dataset.model=model.text;
   pin.dataset.modelEvidence=model.requested?'requested':'confirmed';
   if(model.stale)pin.dataset.modelStale='true';else delete pin.dataset.modelStale;
   pin.title=model.description;
  }else{
   delete pin.dataset.model;delete pin.dataset.modelEvidence;delete pin.dataset.modelStale;pin.removeAttribute('title');
  }
  if(testing||reserved||model)pin.setAttribute('aria-label',pin.textContent+(testing?' · tests running':reserved?' · waiting':'')+(model?' · '+model.description:''));
  else pin.removeAttribute('aria-label');
 }
}
function updateLiveCount(slots,assigned){
 const stats=slots.reduce((acc,s,i)=>(acc[s.role==='git'&&s.state!=='unknown'?'free':visualKind(assigned[i]?.role,s.state)]++,acc),{active:0,waiting:0,free:0,unknown:0});
 $('count').textContent=stats.active+' active'+
   (liveTestingBenches.size?' ('+liveTestingBenches.size+' testing)':'')+' · '+stats.free+' free'+
   (stats.waiting?' · '+stats.waiting+' waiting':'')+(stats.unknown?' · '+stats.unknown+' unknown':'');
}
function showLive(slots){
 if(!liveMode)return;
 liveSlots=slots;
 const assigned=stationAssignments(slots,liveAssignments),now=performance.now();
 liveAssignments=assigned;
 for(let i=0;i<6;i++){
  const a=sprites[i],next=assigned[i];
  // Why: A reservation keeps the same deck anchor and aisle endpoint when work pauses.
  const visual=next.seating==='compact'?compactCouchSpot(next.role):roleCoords(next.role);
  const goal=workPoint(next.role,visual);
  const old=a.role,oldKind=a.liveKind,oldVisual=a.liveVisual;
  const changed=oldVisual?.[0]!==visual[0]||oldVisual?.[1]!==visual[1];
  const sameSpot=!a.walk&&((isBench(old)&&old===next.role)||(isCouch(old)&&isCouch(next.role)));
  a.role=next.role;a.liveKind=next.kind;a.liveVisual=visual;a.liveSeating=next.seating;
  if(!a.point||!liveStarted||oldKind==='unknown'||next.kind==='unknown'||reduce.matches||(changed&&sameSpot)){
   a.point=goal;a.walk=null;place(a.el,...visual);
  }else if(old!==next.role||changed){
   a.walk=buildMove(floorRoute(a.point,goal),now+i*90,80);
   if(!a.walk){a.point=goal;place(a.el,...visual);}
  }
 }
 liveStarted=true;markLiveStation(assigned);warmPoses(assigned.map(a=>a.role),assigned.map(a=>visualKind(a.role,a.kind)));ensureLoop();
}
let trackedCrux=-1;
function playFrame(now){
 frameId=0;
 let firstMoving=null,continuing=null;
 bakedLayer.hidden=true;
 const courier=sampleHandoff(now);
 if(!liveMode&&heldGit){drawHandoff(heldGit.id,heldGit.point,Math.floor(now/420)%2,'copy','carry',heldGit.pr,heldGit.ink,heldGit.facing);}
 for(let i=0;i<sprites.length;i++){
  const actor=sprites[i];let motion=roleAtlas(actor.role,liveMode?visualKind(actor.role,actor.liveKind):undefined);
  if(i===courier?.id)motion=courier.motion;
  else if(actor.walk){
   const f=sampleMove(actor.walk,now);
   const moved=actor.point&&(actor.point[0]!==f.point[0]||actor.point[1]!==f.point[1]);
   if(liveMode&&!reduce.matches&&moved&&!f.done&&actor.liveKind!=='unknown'){
    const movement={id:i,point:f.point};
    if(i===trackedCrux)continuing=movement;
    else if(!firstMoving)firstMoving=movement;
   }
   actor.point=f.point;place(actor.el,...actor.point);
   if(f.face)actor.facing=f.face;
   if(f.done){actor.walk=null;actor.facing=1;actor.arrive=now;place(actor.el,...(liveMode?actor.liveVisual:roleCoords(actor.role)));}
   else motion='walk';
  }
  if(actor.lastFacing!==actor.facing){actor.lastFacing=actor.facing;actor.el.style.setProperty('--facing',actor.facing);}
  const lounging=liveMode&&!actor.walk&&isCouch(actor.role)&&actor.liveSeating?' lounge-'+actor.liveSeating:'';
  const cls='sprite '+(i===courier?.id?(courier.desk?'work plan desk-lift':'courier '+courier.pose+(courier.motion==='walk'?' walk':'')):actor.walk?'walk':(isFree(actor.role)?'rest':motion==='benchIdle'?'work bench-idle':motion==='waiting'?'waiting':'work'))+' '+actor.role+lounging+(now-actor.arrive<180?' arrive':'')+(!actor.walk&&actor.role==='climb'?' on-wall':'');
  if(actor.cls!==cls){actor.cls=cls;actor.el.className=cls;}
  actor.el.classList.toggle('review-live-fallback',liveMode&&!actor.walk&&motion==='inspect'&&
   reviewMotion(actor.role,i,true,actor.liveKind==='active',!plannerStale)==='fallback');
  actor.el.classList.toggle('baked-away',(i===courier?.id&&courier.baked)||heldGit?.id===i||
   (liveMode&&(actor.liveKind==='unknown'||(actor.role==='diagnostic'&&!diagnosticFresh))));
  const onCounter=inCounter(actor.point);
  actor.el.classList.toggle('desk-out',motion==='walk'&&onCounter);
  const frames=atlases[motion];
  const stride=motion==='walk'?110:motion==='inspect'?630:motion==='plan'?300:motion==='bench'?270:750;
  const j=reduce.matches||(liveMode&&plannerStale&&actor.role==='plan')?0:Math.floor((now+i*173)/stride)%frames.length;
  const beat=((now-actor.arrive+i*373)%5800+5800)%5800;
  const sit=beat<1300?0:beat<1570?1:beat<4230?2:beat<4740?3:2;
  const name=baked(i,motion==='rest'?frames[reduce.matches?2:sit]:(reduce.matches?frames[0]:frames[j]));
  prepareFrame(name);
  if(actor.last!==name&&frameReady(name)){actor.last=name;actor.img.src=imgFor(name);}
 }
 const tracking=continuing??firstMoving;
 trackedCrux=tracking?.id??-1;
 if(liveMode)orchestrator.track(tracking?.point);
 const p=liveMode?{}:phases[index];
 const finalIdx=sprites.findIndex(a=>a.role==='final'&&!a.walk);
 // Why: The detailed bench cel is authored for Cobalt, the demo's fixed worker.
 // A live bench must draw its actual occupant's own costume in both states.
 const benchIdx=liveMode?-1:sprites.findIndex(a=>a.role==='bench2'&&!a.walk);
 if(p.merge===2&&!p.git&&finalIdx>=0&&stampStart===null)stampStart=now;
 const stampElapsed=stampStart===null?0:now-stampStart;
 const sm=finalIdx>=0&&!p.git?stationV7Pose('stamp',p.merge!==2?-1:reduce.matches?2:stampElapsed/1000,finalIdx):null;
 const bm=benchIdx>=0&&courier?.id!==benchIdx?stationV7Pose('bench',reduce.matches?0:(now-phaseStart)/1000,benchIdx):null;
 function pose(el,frame,idx){
  el.hidden=!frame;
  if(!frame)return;
  const im=poseImages.get(frame.src);if(!im?.complete||!im.naturalWidth){el.hidden=true;return;}
  if(el.getAttribute('src')!==frame.src)el.setAttribute('src',frame.src);
  place(el,frame.x,frame.y);el.style.width=frame.w+'%';el.style.zIndex=String(frame.z??8);
  if(idx>=0)sprites[idx].el.classList.add('baked-away');
 }
 pose(bp,bm,benchIdx);pose(sp,sm,finalIdx);parked.hidden=!!sm||!park;
 for(const [role,el] of reviewLayers){
  const who=sprites.findIndex((a,i)=>a.role===role&&!a.walk&&i!==courier?.id);
  // Why: These authored desk cels carry Mauve's or Pêche's actual costume.
  const authored=reviewMotion(role,who,liveMode,!liveMode||sprites[who]?.liveKind==='active',!liveMode||!plannerStale)==='authored';
  pose(el,reviewV8Pose(authored?role:role+'-idle',reduce.matches?0:(now-phaseStart)/1000),authored?who:-1);
 }
 folderEl.hidden=liveMode||(p.git===2&&!handoff);
 const stamping=p.merge===2&&!p.git&&!reduce.matches&&(stampStart===null||stampElapsed<1550);
 if(p.merge===2&&!p.git&&stampStart!==null&&!handoff)putFolder(p.folder,'desk',!!p.pr,stampElapsed>=700||reduce.matches);
 const copy=archive.draw(now,p.git===1?'copy':p.git===2?'filed':false,p.git===2||!!heldGit||reduce.matches,reduce.matches);
 const oldAction=sceneAction;sceneAction=stamping||!copy.done;
 if(oldAction!==sceneAction)$('next').disabled=sceneAction||!!handoff||index===phases.length-1;
 $('wallclimber').hidden=liveMode&&!sprites.some(a=>a.role==='climb'&&!a.walk&&a.liveKind==='free');
 renderClimber(now);
 for(const [r,el] of theatre){
  const who=r.endsWith('-input')?r.slice(0,-6):r;
  const fallbackInput=r.endsWith('-input')&&liveMode&&sprites.some((a,i)=>a.role===who&&!a.walk&&
   reviewMotion(a.role,i,true,a.liveKind==='active',!plannerStale)==='fallback');
  const active=r!=='bench2'&&!r.startsWith('stamp-')&&(fallbackInput||(!r.endsWith('-input')&&
   sprites.some((a,i)=>i!==courier?.id&&a.role===who&&!a.walk&&(!liveMode||visualKind(a.role,a.liveKind)==='active')&&
    (!liveMode||!['spec','rules'].includes(a.role)||!plannerStale))));

  if(el.classList.contains('on')!==active)el.classList.toggle('on',active);
 }
 if(!document.hidden&&!reduce.matches)ensureLoop();
}
function ensureLoop(){if(!frameId)frameId=requestAnimationFrame(playFrame);}
function positionActors(p,snap,prior){
 warmPoses(p.roles);warmPoses(phases[index+1]?.roles);
 const now=performance.now(), info=!snap&&!reduce.matches?folderHandoff(prior,index):null;
 const wasHeld=heldGit;heldGit=null;
 if(!info){handoff=null;putFolder(p.folder,folderKind(index),!!p.pr,p.merge===2);}
 for(let i=0;i<sprites.length;i++){
  const actor=sprites[i],role=p.roles[i],visual=poses[role],goal=workPoint(role,visual);
  if(i===info?.carrier){actor.walk=null;}
  else if(!actor.point||snap||reduce.matches){actor.point=goal;actor.walk=null;place(actor.el,...visual);}
  else if(role!==actor.role){actor.walk=buildMove(floorRoute(actor.point,goal),now+(role==='rules'&&info?.carrier===2?440:0));if(!actor.walk){actor.point=goal;place(actor.el,...visual);}}
  actor.role=role;
 }
 if(info)handoff=beginHandoff(info,now,info.resumeHeld?wasHeld:null);
 ensureLoop();
}
const pins=new Map(), nav=new Map();
let index=0, selected='plan', timer=null;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
for(const [id,title,x,y] of stations){
 for(const [parent,map] of [[$('stations'),pins],[$('station-list'),nav]]){
  if((id==='climb'||id==='rest')&&map===pins)continue;
  const b=document.createElement('button');b.type='button';b.textContent=title;b.setAttribute('aria-pressed','false');
  if(map===pins){b.className='pin';b.dataset.station=id;b.style.left=x+'%';b.style.top=y+'%';}
  b.addEventListener('click',()=>select(id,map===nav));map.set(id,b);parent.append(b);
 }
}
for(const p of phases){const li=document.createElement('li');li.textContent=p.short;$('timeline').append(li);}
function select(id,pan=false){
 selected=id;
 const [,,x,,text]=stations.find(s=>s[0]===id); 
 for(const map of [pins,nav])for(const [i,b] of map)b.setAttribute('aria-pressed',String(i===id));
 $('detail-title').textContent=stations.find(s=>s[0]===id)[1];$('detail').textContent=text;
 setDetail();
 if(pan&&$('scroller').scrollWidth>$('scroller').clientWidth){
  const panX=liveMode&&id==='final'?37:liveMode&&id==='git'?65.5:x;
  $('scroller').scrollTo({left:($('map').offsetWidth*panX/100)-$('scroller').clientWidth*.5,behavior:reduce.matches?'auto':'smooth'});
 }
}
function setDetail(){
 const p=phases[index];
 const working=p.roles.flatMap((r,i)=>{
  const there=r===selected||(selected==='rest'&&r.startsWith('rest'));
  return there?[cruxCharacters[i].name]:[];
 });
 $('station-state').textContent=(working.length?working.join(', ')+(selected==='rest'||selected==='climb'?' · free':' · at station'):'Nobody at this station in this step.')+(selected===p.station&&selected!=='git'?' · Ticket T‑0165 here':selected==='git'&&p.git===1?' · Ticket T‑0165 at data centre':selected==='git'&&p.git===2?' · Ticket filed':'');
}
function place(el,x,y){el.style.left=x+'%';el.style.top=y+'%';}
function stamp(id,base,state){const b=$(id);b.className=state===2?'ok':state===1?'live':'';b.textContent=base+(state===2?' · OK':state===1?' · in progress':' · waiting');}
function render(snap=false,prior=-1){
 phaseStart=performance.now();stampStart=null;archive.reset();warmCrossing(index);
 const p=phases[index];const {busy,free}=stats(p.roles);
 $('count').innerHTML='<strong>'+busy+' busy'+'</strong> · '+free+' free';
 $('step').textContent='FICTIONAL SCENARIO · '+(index+1)+'/'+phases.length;$('phase').textContent=p.title;$('description').textContent=p.desc;
 positionActors(p,snap,prior);
 const folder=$('folder');

 sceneAction=((p.merge===2&&!p.git)||p.git===1)&&!reduce.matches;
 folder.hidden=p.git===2&&!handoff;
 folder.setAttribute('aria-label','Open ticket T-0165'+(p.pr?' and PR 306':''));
 $('dossier-status').textContent='Simulated step: '+p.title;
 $('dossier-pr').textContent=p.pr?'Associated PR: #306':'The PR appears on the ticket when opened in the scenario. The real link remains below.';
 stamp('spec','Spec',p.spec);stamp('rules','Rules',p.rules);stamp('merge','Merge',p.merge??0);
 $('reviews').textContent=p.spec===2&&p.rules===2?'Both stamps are present: the ticket can proceed to the final check.':p.spec>0&&p.rules>0?'The same scan feeds two reviews. The ticket waits at their exit.':'Both stations work on the same ticket version.';
 Array.from($('timeline').children).forEach((el,k)=>{if(k===index)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');el.classList.toggle('past',k<index);});
 $('next').disabled=sceneAction||!!handoff||index===phases.length-1;
 select(p.station,true);
}
function stop(){if(timer!==null)clearInterval(timer);timer=null;$('play').setAttribute('aria-pressed','false');$('play').textContent='Play journey';}
function next(){if(handoff||sceneAction)return;if(index<phases.length-1){const prior=index;index++;render(false,prior);}else stop();}
$('next').addEventListener('click',()=>{stop();next();});
$('restart').addEventListener('click',()=>{stop();index=0;render(true);});
$('play').addEventListener('click',()=>{if(timer!==null){stop();return;}if(index===phases.length-1){index=0;render(true);}$('play').setAttribute('aria-pressed','true');$('play').textContent='Pause';timer=setInterval(next,4200);});
$('folder').addEventListener('click',()=>{stop();$('dossier').showModal();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else ensureLoop();});
const backlog=createBacklogCabinet();
const orchestrator=createOrchestratorScreen();
const liveDossiers=createWorkstationDossiers($('live-dossiers'));
const liveBenchWaits=createBenchWaits($('live-bench-waits'));
const maintenancePanel=createMaintenancePanel($('maintenance-panel'));
const board=createLiveBoard({
 onChange:showLive,onBacklog:backlog.update,onOrchestrator:orchestrator.update,onMaintenance:maintenancePanel.update,
 onDossiers:(slots,gate,files,freshness,orchestratorState,telemetrySlots)=>{
  diagnosticFresh=!freshness.stale&&!freshness.expired;
  plannerStale=!!freshness.stale;
  $('diagnostic-device').dataset.active=String(diagnosticFresh&&liveAssignments.some(a=>a.role==='diagnostic'&&a.kind==='active'));
  liveDossiers.update(workstationDossiers(slots,liveAssignments,gate,files,freshness).filter(d=>d.role!=='final'&&d.role!=='git'&&(d.role!=='diagnostic'||diagnosticFresh)));
  updateAutomaticConsoles($('automatic-consoles'),automaticConsoleStates(telemetrySlots,gate,freshness,orchestratorState));
  const waits=workstationWaitStatuses(slots,liveAssignments,gate,freshness);
  liveTestingBenches=new Set(waits.filter(row=>row.kind==='testing').map(row=>row.role));
  liveModels=workstationModelBadges(slots,liveAssignments,freshness);
  liveBenchWaits.update(waits);
  for(const [i,s] of slots.entries()){
   const card=$('live-roster').querySelector('[data-crux-id="'+(i+1)+'"]'), status=card?.querySelector('.live-crux-status');
   if(!status||s.state!=='waiting'||card.dataset.writeAccess==='read-only')continue;
   const testing=visualKind(liveAssignments[i]?.role,s.state)==='active';
   card.dataset.state=testing?'active':'waiting';status.textContent=testing?'Testing':'Waiting';
  }
  updateLiveCount(slots,liveAssignments);markLiveStation(liveAssignments);
  warmPoses(liveAssignments.map(a=>a.role),liveAssignments.map(a=>visualKind(a.role,a.kind)));ensureLoop();
 }
});
function setMode(on){
 liveMode=on;document.body.classList.toggle('live-view',on);
 $('mode-toggle').textContent=on?'View demo':'View tracking';
 $('mode-toggle').setAttribute('aria-pressed',String(!on));
 $('mode-label').innerHTML=on?'<i></i> Live tracking':'<i></i> Simulation';
 stop();handoff=null;heldGit=null;archive.reset();phaseStart=performance.now();stampStart=null;sceneAction=false;
 bakedLayer.hidden=true;liveStarted=false;index=0;
 if(on){folderEl.hidden=true;board.set(true);ensureLoop();}
 else{board.set(false);liveTestingBenches.clear();liveModels.clear();diagnosticFresh=false;plannerStale=false;liveDossiers.clear();liveBenchWaits.clear();backlog.close();orchestrator.close();orchestrator.track(null);markLiveStation([]);render(true);}
}
$('mode-toggle').addEventListener('click',()=>setMode(!liveMode));
reduce.addEventListener('change',()=>{if(liveMode){liveStarted=false;showLive(liveSlots);}else render(true);});
setMode(true);
