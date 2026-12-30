/** Fictional replay only: no live data, GitHub actions, or external writes. */
export const target='T-0165';
const make=(place,role,ticket=null,model='S6.2')=>({place,role,ticket,model:role==='Idle'?null:model,requested:true});
const fill=(overrides={})=>Array.from({length:6},(_,i)=>overrides[i+1]??make(i+1,'Implementing','DEMO-'+String(i+10).padStart(2,'0')));
const stages=[
 {title:'Five writers, one planner',note:'A fifth implementer borrows the flexible slot. Place identity does not depend on role.',agents:fill({2:make(2,'Implementing',target),6:make(6,'Planning','DEMO-PLAN','A6.2')}),gate:'Idle',moves:[]},
 {title:'Independent reviews',note:'The completed dossier fans out to two reviewers; other writers keep working.',agents:fill({2:make(2,'Implementing','DEMO-16'),4:make(4,'Spec review',target),5:make(5,'Rules review',target)}),gate:'Idle',moves:[{from:2,to:4},{from:2,to:5}]},
 {title:'Spec asks for a correction',note:'One review passes, the other returns a correction. The dossier heads back to the original implementer.',agents:fill({2:make(2,'Fixing',target),4:make(4,'Planning','DEMO-PLAN','A6.2'),5:make(5,'Idle')}),gate:'Idle',moves:[{from:4,to:2},{from:5,to:2}],verdict:'Spec: changes requested · Rules: pass'},
 {title:'Re-review at different benches',note:'The corrected dossier goes to two available reviewers. People and places do not get reshuffled.',agents:fill({1:make(1,'Spec review',target),2:make(2,'Implementing','DEMO-18'),6:make(6,'Rules review',target)}),gate:'Idle',moves:[{from:2,to:1},{from:2,to:6}]},
 {title:'Both reviews pass → gate',note:'The final gate is outside the six agent slots. Two review receipts travel to its monitor.',agents:fill({1:make(1,'Planning','DEMO-PLAN','A6.2'),6:make(6,'Idle')}),gate:'Testing T-0165',moves:[{from:1,to:'gate'},{from:6,to:'gate'}],verdict:'Spec: pass · Rules: pass'},
 {title:'Gate passes · merge recorded',note:'This fictional merge requires both reviews and the passing gate. Nothing is written to GitHub.',agents:fill({1:make(1,'Planning','DEMO-PLAN','A6.2'),5:make(5,'Idle'),6:make(6,'Idle')}),gate:'Passed T-0165',moves:[],merged:true}
];
export const replay=Object.freeze(stages.map(stage=>Object.freeze({...stage,agents:Object.freeze(stage.agents.map(Object.freeze)),moves:Object.freeze(stage.moves.map(Object.freeze))})));
export const countWriters=stage=>stage.agents.filter(a=>a.role==='Implementing'||a.role==='Fixing').length;
export const places=Object.freeze([14,27.5,38.5,50,66,77.5].map((x,i)=>({place:i+1,x,y:48})));
export const point=place=>place==='gate'?{x:64,y:20}:places.find(p=>p.place===place);
