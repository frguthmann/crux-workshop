import assert from 'node:assert/strict';
import {phases,poses,stations,stats} from '../site/model.mjs';
assert.equal(phases.length,10);
for(const p of phases){
 assert.equal(p.roles.length,6);
 assert.equal(stats(p.roles).busy+stats(p.roles).free,6);
 assert.ok(stations.some(s=>s[0]===p.station));
 for(const role of p.roles){assert.ok(poses[role]);assert.ok(poses[role].every(v=>v>=0&&v<=100));}
 assert.ok(p.folder.every(v=>v>=0&&v<=100));
 if(p.merge){assert.equal(p.spec,2);assert.equal(p.rules,2);}
 if(p.git){assert.equal(p.merge,2);}
}
const parallel=phases.find(p=>p.spec===1&&p.rules===1);
assert.ok(parallel.roles.includes('spec')&&parallel.roles.includes('rules'));
assert.deepEqual(phases[4].folder,phases[5].folder);
assert.deepEqual(stats(phases.at(-1).roles),{busy:0,free:6});
console.log('10 étapes, 6 places, revue parallèle, fusion et sauvegarde ordonnées.');
const {routeBetween,folderHandoff}=await import('../site/model.mjs');
for(const [a,b] of Object.entries(poses).flatMap(([k,v])=>Object.entries(poses).map(([m,w])=>[[k,v],[m,w]]))){
 const route=routeBetween(a[1],b[1]);
 assert.deepEqual(route.at(-1),b[1]);
 for(let i=1;i<route.length;i++){
  const [x0,y0]=route[i-1],[x1,y1]=route[i];
  assert.ok(x0===x1||y0===y1);
  if(Math.min(y0,y1)<49.8&&Math.max(y0,y1)>49.8)assert.ok(x0<=6||x0>=94);
 }
}
const moves=[];
for(let i=1;i<phases.length;i++){
 const h=folderHandoff(i-1,i);
 const same=JSON.stringify(phases[i-1].folder)===JSON.stringify(phases[i].folder);
 assert.equal(!h,same);
 if(h){moves.push(h.carrier);assert.deepEqual(h.from,phases[i-1].folder);assert.deepEqual(h.to,phases[i].folder);}
}
assert.deepEqual(moves,[0,1,1,2,4,5,5]);
assert.equal(folderHandoff(0,2),null);assert.equal(folderHandoff(9,10),null);
assert.deepEqual(phases[6].folder,phases[7].folder);
assert.notDeepEqual(phases[7].folder,phases[8].folder);
assert.notDeepEqual(phases[8].folder,phases[9].folder);
assert.equal(folderHandoff(7,8).keepHeld,true);
assert.equal(folderHandoff(8,9).resumeHeld,true);
console.log('Trajets orthogonaux ; transitions traversant le rang uniquement par les allées latérales.');
assert.equal(folderHandoff(0,1).deskOnly,true);
assert.equal(folderHandoff(1,2).deskOnly,false);
const {readFileSync}=await import('node:fs');
const workshopHtml=readFileSync(new URL('../site/index.html',import.meta.url),'utf8');
const liveMonitorsAt=workshopHtml.indexOf('id="live-bench-waits"');
assert.ok(liveMonitorsAt>workshopHtml.indexOf('id="map"')&&liveMonitorsAt<workshopHtml.indexOf('id="deskfx"'));
assert.equal(workshopHtml.split('id="live-bench-waits"').length,2);
for(let i=0;i<6;i++) for(const name of ['stand','write-0','write-1','build-0','build-1','walk-0','walk-1','walk-2','walk-3','sit-0','sit-1','sit-2','sit-3','git-0']){
 const bytes=readFileSync(new URL('../site/actors/v5-a'+i+'-'+name+'.png',import.meta.url));
 assert.equal(bytes.readUInt32BE(16),128);assert.equal(bytes.readUInt32BE(20),140);
}
console.log('Accessoires intégrés ; dimensions cohérentes sur les six Crux, pendant la marche, le travail et le repos.');
const {dockFoot,canvasAtFoot,dockCheck,FROM_ART_X,FROM_ART_Y}=await import('../site/art-alignment.mjs');
for(const p of phases)for(const facing of [-1,1]){
 const actual=dockCheck(p.folder,facing);
 assert.ok(actual.every((x,i)=>Math.abs(x-p.folder[i])<1e-8));
}
const {folderSvg,handoffSvg,HANDOFF_ART}=await import('../site/handoff-art.mjs');
assert.deepEqual(HANDOFF_ART.folderSize,[52,36]);
assert.match(folderSvg('rack',true,false),/upright/);
assert.match(handoffSvg({actor:5,phase:'copy',stamp:true}),/copy-0/);
assert.match(handoffSvg({actor:4,phase:'place',frame:5,facing:-1}),/place-5/);
console.log('Raccord de placement identique, transport par Menthe puis classement après la sauvegarde.');
const {inCounter,floorRoute,workPoint,dockAisle,waitingSpot,besideSpot,compactCouchSpot}=await import('../site/floor-v8.mjs');
const floorPoints=[...Object.entries(poses).map(([role,pt])=>workPoint(role,pt)),...phases.map(p=>dockAisle(dockFoot(p.folder)))];
let routeCount=0;
for(const a of floorPoints)for(const b of floorPoints){
 const walk=floorRoute(a,b);routeCount++;
 assert.deepEqual(walk.at(0),a);assert.deepEqual(walk.at(-1),b);
 for(let i=1;i<walk.length;i++){
  const [x,y]=walk[i-1],[u,v]=walk[i];
  assert.ok(x===u||y===v);
  for(let k=0;k<=100;k++)assert.ok(!inCounter([x+(u-x)*k/100,y+(v-y)*k/100]),'walking through a worktop');
 }
}
assert.equal(routeCount,floorPoints.length**2);
const {reviewV8Pose}=await import('../site/review-v8.mjs');
assert.ok(reviewV8Pose('spec',.5).src&&reviewV8Pose('rules-idle',0).src);
console.log(routeCount+' trajets échantillonnés : aucun passage dans le rang des établis.');
const {createLiveBoard,validateLive,liveView,visualSlots,allocateVisualSlots,stationAssignments,testMonitorState}=await import('../site/live-board.mjs');
const {workstationWaitStatuses,benchMotionKind}=await import('../site/bench-wait-monitor.mjs');
const {activeSlotModel,splitSlotModel,workstationModelBadges}=await import('../site/slot-model.mjs');
const {isReadOnlySlot}=await import('../site/slot-write-access.mjs');
const observedAt='2026-12-20T13:00:00.000Z';
const testLive={version:1,observedAt,slots:Array.from({length:6},(_,i)=>({id:i+1,state:i===1?'active':i===2?'unknown':'free',role:'implementer',label:'Exemple de test'})),gate:{state:'waiting',label:'Suite complète en attente'}};
assert.equal(validateLive(testLive).slots[1].state,'active');
assert.equal(validateLive({...testLive,slots:testLive.slots.map(s=>({...s,id:1}))}),null);
assert.equal(stationAssignments(validateLive(testLive).slots)[1].role,'bench1');
assert.equal(stationAssignments(validateLive(testLive).slots)[2].kind,'unknown');
assert.equal(liveView(validateLive(testLive),Date.parse(observedAt)+121*60_000).slots[1].state,'unknown');
const reportedRun={state:'active',label:'Tests en cours : contrôle ciblé',pr:383};
assert.deepEqual(testMonitorState(reportedRun,{}),{status:'running',text:'Tests running'});
assert.equal(testMonitorState({...reportedRun,state:'waiting'},{}).status,'off');
assert.equal(testMonitorState({state:'active',label:'Format du plan en cours'},{}).status,'off');
assert.equal(testMonitorState({state:'idle',label:'Dernier test réussi'},{}).status,'off');
assert.deepEqual(testMonitorState(reportedRun,{stale:true}),{status:'unknown',text:'Tests unverified'});
assert.equal(testMonitorState({state:'unknown',label:'Aucun relevé'},{}).status,'unknown');
const slotsWithReasons=[
 {id:1,state:'waiting',role:'implementer',ticket:'T-0219',pr:393,label:'Tests en cours : cache vérifié'},
 {id:2,state:'waiting',role:'implementer',ticket:'T-0221',pr:392,label:'Tests réussis, revues à faire'},
 {id:3,state:'waiting',role:'implementer',ticket:'T-0217',label:'Session en lecture seule'},
 {id:4,state:'free',role:'implementer',ticket:'T-0213',pr:383,label:'Ancien travail'},
 {id:5,state:'waiting',role:'implementer',label:'Pas de dossier réservé'},
 {id:6,state:'active',role:'planner',label:'Prépare un lot'}
];
const reasonPositions=stationAssignments(slotsWithReasons);
const testedGate={state:'active',label:'Tests en cours',pr:393};
const waits=workstationWaitStatuses(slotsWithReasons,reasonPositions,testedGate,{});
assert.deepEqual(waits.map(r=>[r.role,r.kind,r.short]),[
 ['bench1','testing','Tests running'],['bench2','waiting','Review needed'],['bench3','read-only','Read-only']
]);
assert.equal(waits[1].reason,'Tests passed, reviews needed');
assert.deepEqual(waits.map(r=>[r.x,r.y]),[[27.5,51.35],[38.62,51.35],[49.55,51.35]]);
const activeReview=slotsWithReasons.map(s=>s.id===2?{...s,label:'Revue en cours • PR 392'}:s);
assert.equal(workstationWaitStatuses(activeReview,reasonPositions,testedGate,{}).find(r=>r.role==='bench2').short,'Review running');
const completedReview=activeReview.map(s=>s.id===2?{...s,label:'Revues terminées, contrôle à lancer'}:s);
assert.equal(workstationWaitStatuses(completedReview,reasonPositions,testedGate,{}).find(r=>r.role==='bench2').short,'Check waiting');
const currentTestBenches=new Set(waits.filter(r=>r.kind==='testing').map(r=>r.role));
assert.equal(benchMotionKind('bench1','waiting',currentTestBenches),'active');
assert.equal(benchMotionKind('bench2','waiting',currentTestBenches),'waiting');
assert.equal(benchMotionKind('bench1','waiting',new Set()),'waiting');
assert.equal(benchMotionKind('bench1','unknown',currentTestBenches),'unknown');
const crossReview=slotsWithReasons.map(s=>s.id===2?{...s,label:'Correction relue'}:s.id===4?{id:4,state:'active',role:'spec',label:'Revue en cours',pr:392}:s);
const crossAssignments=stationAssignments(crossReview,reasonPositions);
assert.equal(workstationWaitStatuses(crossReview,crossAssignments,testedGate,{}).find(r=>r.role==='bench2').short,'Review running');
const wrongReview=crossReview.map(s=>s.id===4?{...s,pr:391}:s);
assert.equal(workstationWaitStatuses(wrongReview,crossAssignments,testedGate,{}).find(r=>r.role==='bench2').short,'Reason unspecified');
assert.equal(workstationWaitStatuses(wrongReview,crossAssignments,{state:'waiting',pr:392,label:'Contrôle à lancer'},{}).find(r=>r.role==='bench2').short,'Check waiting');
const overlappingRuns=slotsWithReasons.map(s=>s.id===2?{...s,label:'Tests en cours'}:s);
assert.equal(workstationWaitStatuses(overlappingRuns,reasonPositions,{state:'active',label:'Tests en cours'},{}).some(r=>r.kind==='testing'),false);
const queuedBehindRunner=slotsWithReasons.map(s=>s.id===2?{...s,label:'Test à lancer après la suite en cours'}:s);
const queuedWaits=workstationWaitStatuses(queuedBehindRunner,reasonPositions,testedGate,{});
assert.equal(queuedWaits.find(r=>r.role==='bench1').kind,'testing');
assert.equal(queuedWaits.find(r=>r.role==='bench2').kind,'waiting');
assert.equal(queuedWaits.find(r=>r.role==='bench2').short,'Waiting for Chromium');
assert.equal(testMonitorState({state:'active',label:'Test à lancer après la suite en cours'},{}).status,'off');
assert.equal(testMonitorState({state:'active',label:'Tests en cours de préparation'},{}).status,'off');
assert.deepEqual(splitSlotModel('Écrit le test · Modèle A6.2'),{label:'Écrit le test',badge:'A6.2',requested:false});
assert.deepEqual(splitSlotModel('Écrit le test · Modèle demandé S6.2'),{label:'Écrit le test',badge:'S6.2',requested:true});
for(const suffix of ['Modèle A 6.2','Modèle demandé S6.2 puis A6.2','Modèle X6.2','Modèle A6.2*','Modèle demandé S6.2 ','Modèle demandé S6.2\n','Modèle A6.2 · Modèle demandé S6.2']){
 assert.equal(splitSlotModel('Écrit le test · '+suffix).badge,null);
}
const separateModels=[...slotsWithReasons];
separateModels[0]={...separateModels[0],state:'active',label:'Écrit le test · Modèle A6.2'};
separateModels[1]={...separateModels[1],label:'Revue à faire · Modèle S6.2'};
separateModels[5]={...separateModels[5],label:'Prépare · Modèle demandé T6.1'};
const modelAssignments=stationAssignments(separateModels,reasonPositions);
assert.deepEqual([...workstationModelBadges(separateModels,modelAssignments,{})],[
 ['bench1',{text:'A6.2',requested:false,description:'Model confirmed: A6.2'}],
 ['plan',{text:'T6.1*',requested:true,description:'Model requested, not confirmed: T6.1'}]
]);
assert.deepEqual([...workstationModelBadges(separateModels,modelAssignments,{stale:true})],[
 ['plan',{text:'T6.1*',requested:true,stale:true,description:'Last snapshot: Model requested, not confirmed: T6.1'}]
]);
assert.equal(workstationModelBadges(separateModels,modelAssignments,{expired:true,stale:true}).size,0);
assert.equal(activeSlotModel(separateModels[1],{}),null);
assert.equal(activeSlotModel(separateModels[5],{expired:true}),null);
const duplicatedPlanner=separateModels.map(s=>s.id===4?{...s,state:'active',role:'planner',label:'Prépare'}:s);
assert.equal(workstationModelBadges(duplicatedPlanner,stationAssignments(duplicatedPlanner),{}).has('plan'),false);
const noWriteWithoutTicket={id:5,state:'waiting',role:'implementer',label:'Lecture seule'};
assert.equal(isReadOnlySlot(noWriteWithoutTicket,{}),true);
assert.equal(isReadOnlySlot(noWriteWithoutTicket,{stale:true}),false);
assert.equal(isReadOnlySlot({...noWriteWithoutTicket,state:'free'},{}),false);
assert.equal(isReadOnlySlot({...noWriteWithoutTicket,label:'Vérifie si la session est en lecture seule'},{}),false);
assert.equal(stationAssignments(slotsWithReasons.map(s=>s.id===5?noWriteWithoutTicket:s),reasonPositions)[4].role,'rest');
assert.deepEqual(workstationWaitStatuses(slotsWithReasons,reasonPositions,testedGate,{stale:true}).map(r=>r.kind),['unknown','unknown','unknown']);
assert.equal(workstationWaitStatuses(slotsWithReasons,reasonPositions,{...testedGate,state:'waiting'},{}).some(r=>r.kind==='testing'),false);
assert.equal(workstationWaitStatuses(slotsWithReasons,reasonPositions,{...testedGate,label:'Format du plan en cours'},{}).some(r=>r.kind==='testing'),false);
const withoutExplicit=slotsWithReasons.map(s=>s.id===1?{...s,label:'Contrôle à confirmer'}:s);
assert.equal(workstationWaitStatuses(withoutExplicit,reasonPositions,testedGate,{}).find(r=>r.role==='bench1').kind,'waiting');
assert.equal(workstationWaitStatuses(slotsWithReasons,reasonPositions,{...testedGate,pr:392},{}).some(r=>r.kind==='testing'),false);
const sharedPr=withoutExplicit.map(s=>s.id===3?{...s,pr:393,label:'Attribution à confirmer'}:s);
assert.equal(workstationWaitStatuses(sharedPr,reasonPositions,testedGate,{}).some(r=>r.kind==='testing'),false);
console.log('Flux réel : données invalides écartées, aucune activité inventée quand le relevé manque.');

const slotFixture=Array.from({length:6},(_,i)=>({id:i+1,state:i<2?'waiting':i===2?'active':'free',role:i===2?'planner':'implementer'}));
assert.deepEqual(stationAssignments(slotFixture).map(s=>s.role),['rest','rest2','plan','rest3','rest4','rest5']);
const planAtDesk=slotFixture.map((s,i)=>i<2?{...s,state:'active',ticket:'T-018'+i}:s);
const first=stationAssignments(planAtDesk);
assert.deepEqual(first.map(s=>s.role),['bench1','bench2','plan','rest','rest2','rest3']);
const pauseAtDesk=planAtDesk.map((s,i)=>i<2?{...s,state:'waiting'}:s);
const paused=stationAssignments(pauseAtDesk,first);
assert.deepEqual(paused.map(s=>s.role),first.map(s=>s.role));
assert.deepEqual(paused.slice(0,2).map(s=>s.kind),['waiting','waiting']);
assert.deepEqual(stationAssignments(planAtDesk,paused),first);
const retiring=planAtDesk.map((s,i)=>i===0?{...s,state:'free'}:i===2?{...s,role:'implementer'}:s);
assert.deepEqual(stationAssignments(retiring,paused).slice(0,3).map(s=>s.role),['rest','bench2','bench1']);
const allReserved=slotFixture.map(s=>({...s,role:'implementer',state:'waiting',ticket:'T-018'+s.id}));
const reserved=stationAssignments(allReserved);
assert.deepEqual(reserved.map(s=>s.role),['bench1','bench2','bench3','rest','rest2','rest3']);
assert.equal(new Set(reserved.map(s=>s.role)).size,6);
assert.ok(reserved.every(s=>s.kind==='waiting'));
const crowded=stationAssignments(allReserved.map(s=>({...s,state:'active'})));
assert.deepEqual(crowded.map(s=>s.role),['bench1','bench2','bench3','beside-bench1','beside-bench2','beside-bench3'],'who works is never on the sofa');
assert.ok(crowded.every(s=>s.kind==='active'));
const allWaiting=allReserved.map(s=>({...s,ticket:null}));
assert.deepEqual(stationAssignments(allWaiting).map(s=>s.role),['rest','rest2','rest3','rest4','rest5','rest6']);
assert.ok(stationAssignments(allWaiting).every(s=>s.seating==='compact'));
const withFree=stationAssignments(allWaiting.map((s,i)=>i===0?{...s,state:'free'}:s));
assert.deepEqual(withFree.map(s=>s.role),['climb','rest','rest2','rest3','rest4','rest5']);
assert.equal(withFree[0].kind,'free');
const wideCouch=stationAssignments(allWaiting).map(s=>compactCouchSpot(s.role));
assert.ok(wideCouch.every(([x,y],i)=>y===78.65&&(i===0||x-wideCouch[i-1][0]>3.8)));
for(const role of ['bench1','bench2','bench3']){
 const dock=workPoint(role,poses[role]);
 assert.equal(dock[0],poses[role][0]);
 assert.ok(dock[1]<poses[role][1]&&!inCounter(dock),'waiters use the same path behind the worktop');
}
const {cruxCharacters,cruxFrame}=await import('../site/crux-characters.mjs');
assert.deepEqual(cruxCharacters.map(x=>x.id),[1,2,3,4,5,6]);
assert.equal(new Set(cruxCharacters.map(x=>x.name)).size,6);
assert.equal(new Set(cruxCharacters.map(x=>x.accessory)).size,6);
for(let i=0;i<6;i++)assert.equal(cruxFrame(i,'stand'),'v5-a'+i+'-stand');
console.log('Réservations stables actif/attente, pas de double établi ni de chevauchement au canapé.');
for(let count=0;count<=6;count++){
 const standing=stationAssignments(slotFixture.map((s,i)=>({...s,role:'other',state:i<count?'active':'free'})))
  .filter(s=>s.kind==='active').map(s=>waitingSpot(s.role));
 assert.equal(standing.length,count);
 // At the minimum mobile board width, allow for the complete standing cel and shadow.
 const footprints=standing.map(([x,y])=>[x-3.1,y-12.65,x+2.8,y-.25]);
 for(const [i,[left,top,right,bottom]] of footprints.entries()){
  assert.ok(left>14&&right<50.5&&top>56.75&&bottom<70.25,'standing cel must stay on open tiles');
  for(const [j,[otherLeft,,otherRight]] of footprints.entries()){
   if(i!==j)assert.ok(right<otherLeft||left>otherRight,'waiting cels must not overlap');
  }
 }
 for(const wait of standing)for(const other of floorPoints){
  for(const walk of [floorRoute(other,wait),floorRoute(wait,other)]){
   for(let i=1;i<walk.length;i++){
    const [x,y]=walk[i-1],[u,v]=walk[i];
    assert.ok(x===u||y===v);
    for(let k=0;k<=100;k++)assert.ok(!inCounter([x+(u-x)*k/100,y+(v-y)*k/100]));
   }
  }
 }
}
console.log('Activité sans poste représenté : silhouettes distinctes, trajets sans traverser les établis.');

// The trial adds slot 7 without changing any of the original slot identities or demo.
const trialSlots=[
 {id:1,state:'active',role:'implementer',ticket:'T-0401'},
 {id:2,state:'active',role:'implementer',ticket:'T-0402'},
 {id:3,state:'active',role:'planner',ticket:'T-0404'},
 {id:4,state:'active',role:'spec'},
 {id:5,state:'active',role:'rules'},
 {id:6,state:'active',role:'git'},
 {id:7,state:'active',role:'implementer',ticket:'T-0403'}
].map(s=>({...s,label:'Exemple'}));
const trial=validateLive({...testLive,slots:[...trialSlots].reverse()});
assert.deepEqual(trial.slots.map(s=>s.id),[1,2,3,4,5,6,7]);
assert.equal(trial.slots[5].role,'git');
assert.deepEqual(stationAssignments(visualSlots(trial.slots)).map(a=>a.role),['bench1','bench2','plan','spec','rules','bench3']);
assert.deepEqual(visualSlots(trial.slots).map(s=>s.id),[1,2,3,4,5,7]);
assert.equal(visualSlots(testLive.slots),testLive.slots);
const initialPool=allocateVisualSlots(trial.slots,visualSlots(liveView(null,0).slots));
assert.deepEqual(initialPool.map(s=>s.id),[1,2,3,4,5,7]);
assert.deepEqual(allocateVisualSlots(trial.slots,initialPool),initialPool);
const swappedWork=trial.slots.map(s=>s.id===1?{...trial.slots[2],id:1}:s.id===3?{...trial.slots[0],id:3,state:'waiting'}:s);
const continuedPool=allocateVisualSlots(swappedWork,initialPool);
assert.equal(continuedPool[0].ticket,'T-0401');
assert.equal(continuedPool[0].id,3);
assert.equal(continuedPool[0].state,'waiting');
assert.equal(continuedPool[2].id,1); // The planner's continuing reservation follows its work.
assert.equal(continuedPool[5].ticket,'T-0403');
const oneFree=continuedPool.map((s,i)=>i===4?{...s,state:'free'}:s);
const changedRoles=swappedWork.map(s=>s.id===2?{...s,role:'rules',ticket:null,pr:600}:s.id===5?{...s,state:'free'}:s);
const nextPool=allocateVisualSlots(changedRoles,oneFree);
assert.equal(nextPool[4].role,'rules'); // A free actor takes the new role; no costume is bound to the role.
assert.equal(nextPool[4].pr,600);
assert.equal(nextPool[0].ticket,'T-0401');
assert.deepEqual(allocateVisualSlots(changedRoles,nextPool),nextPool);

// Agents with places: each one is the Crux of its place, and two that share a slot of the feed are both there.
const crewFeed=[
 {place:1,state:'active',role:'implementer',ticket:'T-0401'},
 {place:2,state:'active',role:'spec',pr:601},
 {place:4,state:'active',role:'spec',pr:602},
 {place:5,state:'active',role:'rules',pr:601},
 {place:6,state:'waiting',role:'rules',pr:602}
].map(a=>({...a,label:'Example'}));
const crewSlots=trialSlots.map(s=>[1,4,5].includes(s.id)?s:{...s,state:'free'});
const crewLive=validateLive({...testLive,slots:crewSlots,agents:crewFeed}),crew=crewLive.agents;
assert.deepEqual(crew.map(a=>a.id),[1,2,3,4,5,6]);
assert.equal(crew[2].state,'free');assert.equal(crew[3].pr,602);
const crewStations=stationAssignments(crew);
assert.deepEqual(crewStations.map(a=>a.role),['bench1','spec','rest2','beside-spec','rules','rest']);
assert.equal(liveView(crewLive,Date.parse(observedAt)+121*60_000).agents,null,'an old snapshot shows nobody at work');
assert.equal(validateLive({...testLive,slots:trialSlots,agents:crewFeed.slice(0,2)}).agents,null,'agents from before the places are only in the slots');
for(const wrong of [undefined,'x',[{...crewFeed[0],place:7}],[crewFeed[0],crewFeed[0]],[{...crewFeed[0],state:'free'}],[{...crewFeed[0],role:'git'}],[{...crewFeed[0],label:''}]]){
 const live=validateLive({...testLive,slots:crewSlots.map(s=>({...s,state:'free'})),agents:wrong});
 assert.ok(live);assert.equal(live.agents,null);
}
for(const role of ['beside-bench1','beside-bench2','beside-bench3','beside-spec','beside-rules'])
 for(const other of ['plan','bench2','rules','rest','climb'])for(const walk of [floorRoute(besideSpot(role),workPoint(other,poses[other])),floorRoute(workPoint(other,poses[other]),besideSpot(role))])
  for(let i=1;i<walk.length;i++){
   const [x,y]=walk[i-1],[u,v]=walk[i];
   for(let k=0;k<=100;k++)assert.ok(!inCounter([x+(u-x)*k/100,y+(v-y)*k/100]),role+' is reached without crossing a desk');
  }

const held=stationAssignments(visualSlots(trial.slots));
assert.equal(stationAssignments(visualSlots(trial.slots).map(s=>s.id===7?{...s,state:'waiting'}:s),held)[5].role,'bench3');
assert.equal(liveView(trial,Date.parse(observedAt)+121*60_000).slots.length,7);
assert.ok(liveView(trial,Date.parse(observedAt)+121*60_000).slots.every(s=>s.state==='unknown'));
assert.deepEqual(visualSlots(liveView(trial,Date.parse(observedAt)+121*60_000).slots).map(s=>s.id),[1,2,3,4,5,7]);
assert.equal(validateLive({...testLive,slots:trialSlots.slice(1)}),null);
assert.equal(validateLive({...testLive,slots:[...trialSlots.slice(0,6),{...trialSlots[6],id:6}]}),null);
assert.equal(validateLive({...testLive,slots:[...trialSlots,{...trialSlots[6],id:8}]}),null);
const {cabinetState}=await import('../site/backlog-cabinet.mjs');
const backlogInput={ready:['T-0194','T-0195','T-00000001'],blocked:['T-0193']};
const snapshotWithBacklog=validateLive({...testLive,backlog:{...backlogInput,privateTitle:'Ne pas reprendre'}});
assert.deepEqual(snapshotWithBacklog.backlog,backlogInput);
assert.equal(validateLive(testLive).backlog,null);
assert.equal(validateLive({...testLive,backlog:null}).backlog,null);
assert.equal(validateLive({...testLive,backlog:{ready:[]}}).backlog,null);
assert.equal(validateLive({...testLive,backlog:{ready:['T-0194'],blocked:['T-0194']}}).backlog,null);
assert.equal(validateLive({...testLive,backlog:{ready:['T-abc1'],blocked:[]}}).backlog,null);
assert.equal(validateLive({...testLive,backlog:{ready:Array.from({length:257},(_,i)=>'T-'+String(i).padStart(4,'0')),blocked:[]}}).backlog,null);
const reportedEmpty=validateLive({...testLive,backlog:{ready:[],blocked:[]}}).backlog;
assert.deepEqual(cabinetState(reportedEmpty),{kind:'fresh',tickets:{ready:[],blocked:[]}});
assert.deepEqual(cabinetState(null),{kind:'unknown',tickets:null});
assert.deepEqual(cabinetState(backlogInput,{stale:true}),{kind:'stale',tickets:backlogInput});
assert.deepEqual(cabinetState(backlogInput,{stale:true,expired:true}),{kind:'expired',tickets:null});
assert.deepEqual(liveView(snapshotWithBacklog,Date.parse(observedAt)+4*60_000).backlog,backlogInput);
assert.equal(liveView(snapshotWithBacklog,Date.parse(observedAt)+121*60_000).backlog,null);
console.log('Armoire : IDs prêts/bloqués vérifiés, zéro explicite, relevé absent/ancien/expiré distingué.');

const {orchestratorState}=await import('../site/orchestrator-screen.mjs');
const currentPilot={kind:'qualifying',at:'2026-12-20T13:00:00.000Z',ticket:'T-0192',pr:346};
const pilotEvents=[
 {kind:'assigning',at:'2026-12-20T12:56:00.000Z',ticket:'T-0192'},
 {kind:'merged',at:'2026-12-20T12:54:00.000Z',pr:345},
 {kind:'resuming',at:'2026-12-20T12:52:00.000Z'}
];
const withPilot=validateLive({...testLive,orchestrator:{current:currentPilot,history:pilotEvents}});
const knownPilot={current:currentPilot,history:pilotEvents};
assert.deepEqual(withPilot.orchestrator,knownPilot);
assert.equal(validateLive(testLive).orchestrator,null);
assert.equal(validateLive({...testLive,orchestrator:null}).orchestrator,null);
assert.equal(validateLive({...testLive,orchestrator:{...knownPilot,history:[...pilotEvents,currentPilot]}}).orchestrator,null);
assert.equal(validateLive({...testLive,orchestrator:{...knownPilot,current:{...currentPilot,kind:'secret'}}}).orchestrator,null);
assert.equal(validateLive({...testLive,orchestrator:{...knownPilot,current:{...currentPilot,at:'2026-02-31T13:00:00.000Z'}}}).orchestrator,null);
assert.equal(validateLive({...testLive,orchestrator:{...knownPilot,current:{...currentPilot,title:'Pas de texte libre'}}}).orchestrator,null);
assert.deepEqual(orchestratorState(knownPilot,{stale:true}),{kind:'stale',snapshot:knownPilot});
assert.deepEqual(orchestratorState(knownPilot,{expired:true}),{kind:'expired',snapshot:null});
assert.deepEqual(orchestratorState(null),{kind:'unknown',snapshot:null});
assert.equal(liveView(withPilot,Date.parse(observedAt)+121*60_000).orchestrator,null);
console.log('Écran Jarvis : catégories et horodatages bornés, pas de texte libre, aucun état supposé.');

const {normalizeTicketFiles,ticketFileHref,workstationDossiers}=await import('../site/ticket-dossiers.mjs');
assert.deepEqual(workstationDossiers(crew,crewStations,null,null,{}).map(d=>[d.role,d.number]),[['bench1',null],['spec',601],['beside-spec',602],['rules',601]]);
const ref='a'.repeat(40);
const repo='https://github.com/frguthmann/Agentic_WebGPU';
const fileA='tasks/active/T-0193-skin-remap.md',fileB='tasks/backlog/T-00001940-jacobian.md';
const links={ref,byId:{'T-0193':fileA,'T-00001940':fileB}};
assert.deepEqual(normalizeTicketFiles(links),links);
assert.notEqual(normalizeTicketFiles(links).byId,links.byId);
assert.equal(ticketFileHref(links,'T-0193'),repo+'/blob/'+ref+'/'+fileA);
assert.equal(ticketFileHref(links,'T-00001940'),repo+'/blob/'+ref+'/'+fileB);
assert.equal(ticketFileHref(links,'T-0194'),null);
for(const value of [null,undefined,{ref},{ref:'main',byId:links.byId},{ref:ref.toUpperCase(),byId:links.byId},
 {ref,byId:[]},{ref,byId:{},url:repo},{ref,byId:JSON.parse('{"__proto__":"bad"}')},
 {ref,byId:Object.fromEntries(Array.from({length:263},(_,i)=>['T-'+(1000+i),'tasks/backlog/T-'+(1000+i)+'-task.md']))}
])assert.equal(normalizeTicketFiles(value),null);
for(const bad of ['https://example.test/a','/tasks/active/T-0193-good.md','tasks/active/../T-0193-good.md',
 'tasks/active/T-0194-wrong.md','tasks/other/T-0193-wrong.md','tasks/active/T-0193-%2e%2e.md',
 'tasks/active/T-0193-path.md?next=1','tasks/active/T-0193-path.md#next','tasks/active/T-0193-path.md\n',
 'tasks/active/T-0193-'+('x'.repeat(110))+'.md']){
 const invalid={ref,byId:{'T-0193':bad}};
 assert.equal(normalizeTicketFiles(invalid),null);
 assert.equal(ticketFileHref(invalid,'T-0193'),null);
}
const liveDocInputs=Array.from({length:6},(_,i)=>({id:i+1,state:'free',role:'implementer',label:'Exemple test'}));
liveDocInputs[0]={...liveDocInputs[0],state:'active',ticket:'T-0193'};
liveDocInputs[1]={...liveDocInputs[1],state:'waiting',ticket:'T-00001940'};
liveDocInputs[2]={...liveDocInputs[2],state:'active'};
liveDocInputs[3]={...liveDocInputs[3],state:'active',role:'spec',pr:97_654_321};
liveDocInputs[4]={...liveDocInputs[4],ticket:'T-0123',pr:12}; // stale metadata on a free worker is not a dossier
liveDocInputs[5]={...liveDocInputs[5],state:'unknown',ticket:'T-0124',pr:13};
const liveDocSnapshot=validateLive({...testLive,slots:liveDocInputs,ticketFiles:links});
assert.deepEqual(liveDocSnapshot.ticketFiles,links);
assert.equal(validateLive({...testLive,ticketFiles:{ref:'not-a-ref'}}).ticketFiles,null);
assert.deepEqual(liveView(liveDocSnapshot,Date.parse(observedAt)+4*60_000).ticketFiles,links);
assert.equal(liveView(liveDocSnapshot,Date.parse(observedAt)+121*60_000).ticketFiles,null);
const dprev=stationAssignments(liveDocSnapshot.slots);
const liveDesk=workstationDossiers(liveDocSnapshot.slots,dprev,{state:'waiting',pr:347},links);
assert.deepEqual(liveDesk.map(d=>[d.role,d.href]),[
 ['bench1',repo+'/blob/'+ref+'/'+fileA],['bench3',repo+'/blob/'+ref+'/'+fileB],['spec',repo+'/pull/97654321']
]);
const repl=liveDocSnapshot.slots.map((s,i)=>i===0?{...s,state:'waiting',pr:347}:s);
const continued=workstationDossiers(repl,stationAssignments(repl,dprev),{state:'active',pr:347},links);
assert.equal(continued[0].role,liveDesk[0].role);
assert.deepEqual([continued[0].x,continued[0].y],[liveDesk[0].x,liveDesk[0].y]);
assert.equal(continued[0].href,repo+'/pull/347');
assert.deepEqual([continued[0].id,continued[0].number],['T-0193',347]);
assert.equal(continued.at(-1).role,'final');
assert.equal(continued.at(-1).href,repo+'/pull/347');
assert.equal(continued.at(-1).id,'T-0193');
const uniqueReview=repl.map((s,i)=>i===3?{...s,pr:347}:s);
assert.equal(workstationDossiers(uniqueReview,stationAssignments(uniqueReview,dprev),null,links).find(d=>d.role==='spec').id,'T-0193');
const ambiguousReview=uniqueReview.map((s,i)=>i===1?{...s,pr:347}:s);
assert.equal(workstationDossiers(ambiguousReview,stationAssignments(ambiguousReview,dprev),null,links).find(d=>d.role==='spec').id,null);
assert.equal(workstationDossiers(liveDocSnapshot.slots,dprev,null,null)[0].href,null);
const titledPlanner={role:'planner',state:'active',label:'Diagnostics shaders · Modèle demandé A6.2'};
const plannerDossier=(slots,freshness)=>workstationDossiers(slots,stationAssignments(slots),null,links,freshness).find(d=>d.role==='plan');
assert.equal(plannerDossier([titledPlanner]).topic,'Diagnostics shaders');
assert.equal(plannerDossier([titledPlanner]).href,null);
assert.equal(plannerDossier([{...titledPlanner,ticket:'T-0193'}]).href,repo+'/blob/'+ref+'/'+fileA);
const numberedPlanner=plannerDossier([{...titledPlanner,ticket:'T-0193',pr:347}]);
assert.deepEqual([numberedPlanner.id,numberedPlanner.number,numberedPlanner.href,numberedPlanner.topic],['T-0193',347,repo+'/pull/347',undefined]);
for(const state of ['waiting','free','unknown'])assert.equal(plannerDossier([{...titledPlanner,state}]),undefined);
assert.equal(plannerDossier([titledPlanner],{expired:true,stale:true}),undefined);
const lastPlanner=plannerDossier([titledPlanner],{stale:true});
assert.deepEqual([lastPlanner.topic,lastPlanner.stale,lastPlanner.href],['Diagnostics shaders',true,null]);
const lastNumberedPlanner=plannerDossier([{...titledPlanner,ticket:'T-0193',pr:347}],{stale:true});
assert.deepEqual([lastNumberedPlanner.topic,lastNumberedPlanner.stale,lastNumberedPlanner.reference,lastNumberedPlanner.href],
 ['Diagnostics shaders',true,'T-0193 · #347',repo+'/pull/347']);
assert.equal(plannerDossier([titledPlanner,{...titledPlanner,label:'Duplicate'}]),undefined);
assert.equal(plannerDossier([{...titledPlanner,label:' '}]),undefined);
const {automaticConsoleStates}=await import('../site/automatic-consoles.mjs');
const automationSlots=[
 {id:1,state:'waiting',role:'implementer',ticket:'T-0230',pr:403,label:'Revue à faire'},
 {id:2,state:'active',role:'git',pr:407,label:'Sauvegarde en cours'}
];
let panels=automaticConsoleStates(automationSlots,{state:'active',label:'Tests en cours',pr:403},{stale:false});
assert.deepEqual(panels.final,{kind:'active',label:'In progress',reason:'Tests running',pr:403,ticket:'T-0230'});
assert.deepEqual(panels.git,{kind:'active',label:'In progress',reason:'Backing up',pr:407,ticket:null});
assert.ok(stationAssignments(automationSlots)[1].role.startsWith('rest'));
panels=automaticConsoleStates(automationSlots,{state:'waiting',label:'Attend Chromium',pr:403},{stale:false});
assert.equal(panels.final.kind,'waiting');assert.equal(panels.final.reason,'Waiting for Chromium');
assert.equal(automaticConsoleStates(automationSlots,{state:'active',label:'Tests en cours',pr:403},{stale:true}).final.kind,'unknown');
assert.equal(automaticConsoleStates(automationSlots,{state:'idle',label:'Libre'},{stale:false}).final.kind,'idle');
assert.equal(automaticConsoleStates([...automationSlots,automationSlots[1]],null,{stale:false}).git.kind,'unknown');
assert.equal(automaticConsoleStates([automationSlots[0]],null,{stale:false},{history:[{kind:'merged',pr:407}]}).git.pr,407);
assert.equal(automaticConsoleStates([automationSlots[0]],null,{stale:true},{history:[{kind:'merged',pr:407}]}).git.pr,null);
const technician={id:3,state:'active',role:'other',pr:403,ticket:'T-0230',label:'Diagnostic en cours : lecture des écarts'};
assert.equal(stationAssignments([...automationSlots,technician]).at(-1).role,'diagnostic');
assert.notEqual(stationAssignments([{...technician,label:'Diagnostic en cours de préparation'}])[0].role,'diagnostic');
assert.notEqual(stationAssignments([{...technician,state:'waiting'}])[0].role,'diagnostic');
assert.ok(stationAssignments([technician,{...technician,id:4}]).every(a=>a.role!=='diagnostic'));
assert.ok(workstationDossiers([technician],stationAssignments([technician]),null,null).some(d=>d.role==='diagnostic'&&d.number===403&&d.id==='T-0230'));
console.log('Dossiers réels : URL PR prioritaire, fichiers épinglés validés, établis conservés et aucune navigation supposée.');

// Exercise the real live-board render, including a freshness-only change.
class TestElement{
 constructor(){
  this.children=[];this.dataset={};this.style={setProperty:()=>{}};this.hidden=false;
 }
 append(...v){this.children.push(...v);}
 replaceChildren(){this.children=[];}
 addEventListener(){}
 setAttribute(key,value){this[key]=value;}
}
const liveNodes=new Map();
const originalDocument=globalThis.document,originalFetch=globalThis.fetch,originalNow=Date.now;
let now=Date.parse(observedAt), assignmentUpdates=0, board, observedCharacters, observedTelemetry, observedGit, observedMaintenance;
const liveForDom=separateModels.map(s=>s.id===5?noWriteWithoutTicket:s);
function byClass(node,cls){
 if(node?.className===cls)return node;
 return node?.children?.map(child=>byClass(child,cls)).find(Boolean);
}
try{
 globalThis.document={
  hidden:false,addEventListener(){},createElement:()=>new TestElement(),
  getElementById(id){if(!liveNodes.has(id))liveNodes.set(id,new TestElement());return liveNodes.get(id);}
 };
 globalThis.fetch=async()=>({ok:true,json:async()=>JSON.stringify({...testLive,slots:liveForDom})});
 Date.now=()=>now;
 board=createLiveBoard({onChange:slots=>{assignmentUpdates++;observedCharacters=slots;},onBacklog(){},onOrchestrator(){},onMaintenance(v){observedMaintenance=v;},onDossiers(slots,gate,files,freshness,orchestrator,telemetry){observedTelemetry=telemetry;observedGit=automaticConsoleStates(telemetry,gate,freshness,orchestrator).git;}});
 board.set(true);
 await new Promise(setImmediate);
 const liveCard=i=>liveNodes.get('live-roster').children[i];
 assert.match(liveNodes.get('live-write-warning').textContent,/^Read-only · /);
 assert.equal(byClass(liveCard(4),'live-crux-status').textContent,'Read-only');
 assert.equal(byClass(liveCard(0),'live-crux-model').textContent,'A6.2');
 assert.equal(byClass(liveCard(5),'live-crux-model').textContent,'T6.1*');
 assert.equal(byClass(liveCard(5),'live-crux-model-description').textContent,'Model requested, not confirmed: T6.1');
 assert.equal(liveNodes.get('live-model-note').hidden,false);
 assert.equal(observedMaintenance.kind,'unknown');
 const maintenanceStateChange={version:1,phase:'drain',config:{enabled:true,gateMode:'shadow'}};
 globalThis.fetch=async()=>({ok:true,json:async()=>JSON.stringify({...testLive,slots:liveForDom,maintenance:maintenanceStateChange})});
 await board.refresh();
 assert.equal(observedMaintenance.kind,'live');
 assert.equal(observedMaintenance.snapshot.phase,'drain');
 const updatesWhileFresh=assignmentUpdates;
 now+=41*60_000;
 await board.refresh();
 assert.equal(liveNodes.get('live-write-warning').hidden,true);
 assert.equal(liveNodes.get('live-model-note').hidden,false);
 assert.equal(byClass(liveCard(5),'live-crux-model').textContent,'T6.1*');
 assert.equal(byClass(liveCard(5),'live-crux-model').dataset.stale,'true');
 assert.equal(byClass(liveCard(5),'live-crux-model-description').textContent,'Last snapshot: Model requested, not confirmed: T6.1');
 assert.equal(byClass(liveCard(0),'live-crux-model'),undefined);
 assert.equal(byClass(liveCard(5),'live-crux-status').textContent,'Last snapshot');
 assert.equal(byClass(liveCard(4),'live-crux-status').textContent,'Waiting');
 assert.equal(assignmentUpdates,updatesWhileFresh);
 assert.equal(observedMaintenance.kind,'stale');
 globalThis.fetch=async()=>({ok:true,json:async()=>JSON.stringify({...testLive,observedAt:new Date(now).toISOString(),slots:trialSlots})});
 await board.refresh();
 assert.equal(liveNodes.get('live-roster').children.length,6);
 assert.deepEqual(observedCharacters.map(s=>s.id).sort((a,b)=>a-b),[1,2,3,4,5,7]);
 assert.deepEqual(observedTelemetry.map(s=>s.id),[1,2,3,4,5,6,7]);
 assert.equal(observedGit.kind,'active');
 assert.equal(byClass(liveCard(5),'live-crux-role').textContent,'Implementation');
 assert.equal(liveCard(5).dataset.cruxId,6);
 assert.equal(liveCard(5).dataset.sourceSlotId,7);
 assert.equal(byClass(liveCard(5),'live-crux-portrait').src,'./actors/'+cruxFrame(5,'stand')+'.png');
 assert.equal(new Set(liveNodes.get('live-roster').children.map(card=>card.dataset.cruxId)).size,6);
 globalThis.fetch=async()=>({ok:true,json:async()=>JSON.stringify({...testLive,observedAt:new Date(now).toISOString()})});
 await board.refresh();
 assert.equal(liveNodes.get('live-roster').children.length,6);
 assert.equal(liveCard(5).dataset.sourceSlotId,6);
 assert.equal(byClass(liveCard(5),'live-crux-portrait').src,'./actors/'+cruxFrame(5,'stand')+'.png');
}finally{
 board?.set(false);
 if(originalDocument===undefined)delete globalThis.document;else globalThis.document=originalDocument;
 globalThis.fetch=originalFetch;
 Date.now=originalNow;
}

// Both producer generations must have identical presentation and allocation semantics.
const {publicLabel}=await import('../site/public-label.mjs');
for(const [fr,en] of [
 ['Libre','Free'],['Dernière fusion vérifiée','Last merge verified'],
 ['Implémentation en cours','Implementing'],['Correction en cours','Fixing'],
 ['Planification en cours','Planning'],['Revue de spec en cours','Reviewing the spec'],
 ['Revue des règles en cours','Reviewing the rules'],['Fusion en cours','Merging'],
 ['Démarrage','Starting'],['Tests en cours : contrôle complet de 2 PR','Tests running: full check of 2 PRs'],
 ['Contrôle complet en attente de 2 PR','Full check waiting of 2 PRs']
]){assert.equal(publicLabel(fr),en);assert.equal(publicLabel(en),en);}
for(const label of ['Tests en cours : contrôle complet de 2 PR','Tests running: full check of 2 PRs']){
 assert.equal(testMonitorState({state:'active',label},{}).status,'running');
}
assert.equal(testMonitorState({state:'active',label:'Tests running soon'},{}).status,'off');
for(const label of ['Diagnostic en cours : check','Diagnosing: check','Diagnostic running: check']){
 assert.equal(stationAssignments([{...technician,label}])[0].role,'diagnostic');
}
assert.notEqual(stationAssignments([{...technician,label:'Diagnosing soon'}])[0].role,'diagnostic');
for(const label of ['Fixing · Requested model S6.2','Fixing · Modèle demandé S6.2']){
 assert.deepEqual(splitSlotModel(label),{label:'Fixing',badge:'S6.2',requested:true});
}
assert.equal(splitSlotModel('Fixing · Model A6.2').requested,false);
assert.equal(splitSlotModel('Fixing · Modèle A6.2 · Requested model S6.2').badge,null);
assert.equal(splitSlotModel('Fixing · Requested model S6.2 ').badge,null);
for(const label of ['Dernière fusion vérifiée','Last merge verified']){
 assert.deepEqual(automaticConsoleStates([{id:6,role:'git',state:'free',label,pr:407}],null,{stale:false}).git,
 {kind:'idle',label:'Idle',reason:'Last merge verified',pr:407,ticket:null});
}
for(const label of ['Contrôle complet en attente de 2 PR','Full check waiting of 2 PRs']){
 const changed=slotsWithReasons.map(s=>s.id===2?{...s,label}:s);
 assert.equal(workstationWaitStatuses(changed,reasonPositions,testedGate,{}).find(r=>r.role==='bench2').short,'Check waiting');
}
const {compactPlannerTopic}=await import('../site/ticket-dossiers.mjs');
assert.equal(compactPlannerTopic('Planning'),'Subject unspecified');
assert.equal(compactPlannerTopic('Planification en cours'),'Subject unspecified');
assert.equal(isReadOnlySlot({...noWriteWithoutTicket,label:'Read-only session'},{}),true);
assert.equal(liveView(validateLive(testLive),Date.parse(observedAt)+40*60_000).stale,false);
assert.equal(liveView(validateLive(testLive),Date.parse(observedAt)+40*60_000+1).stale,true);
assert.equal(liveView(validateLive(testLive),Date.parse(observedAt)+120*60_000).expired,false);
assert.equal(liveView(validateLive(testLive),Date.parse(observedAt)+120*60_000+1).expired,true);
console.log('English and French producer labels; exact 40-minute freshness and 2-hour expiry boundaries preserved.');

// Includes the optional read-only maintenance dashboard and publication boundary.
await import('./maintenance-panel.test.mjs');
