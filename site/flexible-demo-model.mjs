/** Fictional replay only: no live data, GitHub actions, or external writes. */
export const target='T-0165';
const make=(place,role,ticket=null,model='S6.2')=>({place,role,ticket,model:role==='Idle'?null:model,requested:true});
const fill=(overrides={})=>Array.from({length:6},(_,i)=>overrides[i+1]??make(i+1,'Implementing','DEMO-'+String(i+10).padStart(2,'0')));
const stages=[
 {title:'Five writers, one planner',note:'Five Crux build in parallel while Mint plans the next job. Follow Cobalt’s two gold folders.',agents:fill({2:make(2,'Implementing',target),6:make(6,'Planning','DEMO-PLAN','A6.2')}),gate:'Idle',moves:[]},
 {title:'Independent reviews',note:'Cobalt brings one copy to Peach for the spec check and one to Sand for the rules check.',agents:fill({2:make(2,'Implementing','DEMO-16'),4:make(4,'Spec review',target),5:make(5,'Rules review',target)}),gate:'Idle',moves:[{from:2,to:4},{from:2,to:5}]},
 {title:'Spec asks for a correction',note:'Rules passes. Spec flags a missing case. Both reviewers bring their copies back to Cobalt.',agents:fill({2:make(2,'Fixing',target),4:make(4,'Planning','DEMO-PLAN','A6.2'),5:make(5,'Idle')}),gate:'Idle',moves:[{from:4,to:2},{from:5,to:2}],verdict:'Spec: changes requested · Rules: pass'},
 {title:'A second pair of reviewers',note:'Saffron checks the corrected spec. Mint switches from writing to the rules check.',agents:fill({1:make(1,'Spec review',target),2:make(2,'Implementing','DEMO-18'),6:make(6,'Rules review',target)}),gate:'Idle',moves:[{from:2,to:1},{from:2,to:6}]},
 {title:'Both reviews pass → gate',note:'Saffron and Mint deliver both approvals. The final gate runs its tests outside the six workstations.',agents:fill({1:make(1,'Planning','DEMO-PLAN','A6.2'),6:make(6,'Idle')}),gate:'Testing T-0165',moves:[{from:1,to:'gate'},{from:6,to:'gate'}],verdict:'Spec: pass · Rules: pass'},
 {title:'Gate passes · merge recorded',note:'This fictional merge requires both reviews and the passing gate. Nothing is written to GitHub.',agents:fill({1:make(1,'Planning','DEMO-PLAN','A6.2'),5:make(5,'Idle'),6:make(6,'Idle')}),gate:'Passed T-0165',moves:[],merged:true}
];
export const replay=Object.freeze(stages.map(stage=>Object.freeze({...stage,agents:Object.freeze(stage.agents.map(Object.freeze)),moves:Object.freeze(stage.moves.map(Object.freeze))})));
export const countWriters=stage=>stage.agents.filter(a=>a.role==='Implementing'||a.role==='Fixing').length;
