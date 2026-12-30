/** Fictional replay only. Model badges describe the request, never a live observation. */
export const target='T-0165';
export const names=['Saffron','Cobalt','Mauve','Peach','Sand','Mint'];
const models=['S6.2','A6.2','S6.2','A6.2','S6.2','T6.1'];
const make=(place,role,ticket=null,model=models[place-1])=>({
  place,role,ticket,model:role==='Idle'?null:model,requested:true
});
const fill=overrides=>Array.from({length:6},(_,i)=>
  overrides[i+1]??make(i+1,'Implementing','T-0'+(171+i)));
const free=p=>make(p,'Idle');
export const goals=Object.freeze({
  'G-11':'Map texture dependencies',
  'G-12':'Make replay easier to navigate',
  'G-13':'Explain gate results at a glance'
});
const plan=(p,id)=>make(p,'Planning',id,'A6.2');
const stages=[
  {
    title:'Five builds in parallel',
    note:'Mint collects G-11 from the dispenser while Cobalt prepares two copies of T-0165.',
    agents:fill({2:make(2,'Implementing',target),6:plan(6,'G-11')}),gate:'Idle',moves:[]
  },{
    title:'Independent reviews',
    note:'T-0165 waits for reviewers. Peach finishes T-0174 and Sand finishes T-0175 before taking their copies.',
    agents:fill({2:free(2),4:make(4,'Spec review',target),5:make(5,'Rules review',target)}),
    gate:'Idle',moves:[{from:2,to:4},{from:2,to:5}]
  },{
    title:'One missing case',
    note:'The rules check passes. Peach flags a missing case. Both copies go back to Cobalt.',
    agents:fill({2:make(2,'Fixing',target),4:plan(4,'G-12'),5:free(5)}),
    gate:'Idle',moves:[{from:4,to:2},{from:5,to:2}],verdict:'Spec changes requested · Rules passed'
  },{
    title:'A fresh pair of eyes',
    note:'Saffron and Mint finish their builds before checking the revised copies.',
    agents:fill({1:make(1,'Spec review',target),2:free(2),
      4:plan(4,'G-12'),5:free(5),6:make(6,'Rules review',target)}),
    gate:'Idle',moves:[{from:2,to:1},{from:2,to:6}]
  },{
    title:'Both reviews passed',
    note:'The gate reads both copies before starting its tests.',
    agents:fill({1:plan(1,'G-13'),2:free(2),4:free(4),5:free(5),6:free(6)}),
    gate:'Testing T-0165',moves:[{from:1,to:'gate'},{from:6,to:'gate'}]
  },{
    title:'Merge recorded',
    note:'T-0165 passed the gate. Mauve continues T-0173 and Saffron plans G-13.',
    agents:fill({1:plan(1,'G-13'),2:free(2),4:free(4),5:free(5),6:free(6)}),
    gate:'Passed T-0165',moves:[],merged:true
  }
];
export const replay=Object.freeze(stages.map(stage=>Object.freeze({...stage,
  agents:Object.freeze(stage.agents.map(Object.freeze)),moves:Object.freeze(stage.moves.map(Object.freeze))
})));
export const countWriters=stage=>stage.agents.filter(a=>['Implementing','Fixing'].includes(a.role)).length;

// A build owns the worktop until its rack has fully raised the folder.
// Only physical delivery grants a review or a repair to the recipient.
export function assignments(s){
  const before=replay[Math.max(0,s.stage-1)].agents;
  return replay[s.stage].agents.map((a,i)=>{
    if(s.returning&&s.from===a.place)return make(a.place,'Returning',target,a.model);
    const away=s.seated.includes(a.place)||(s.rest&&s.from===a.place);
    if(away)return {...a,role:'Break',ticket:null,model:null};
    const job=s.jobs[a.place];
    if(s.rack&&s.from===a.place){
      return make(a.place,{finish:'Filing',open:'Opening'}[s.rack],job.id);
    }
    if(job.state==='active')return make(a.place,'Implementing',job.id);
    if(s.goal&&s.from===a.place){
      const state=s.goals[s.goal];
      return {...a,role:state==='desk'?'Planning':state==='hand'?'Carrying':'Collecting'};
    }
    if(s.from===a.place){
      const role=s.kind==='feed'?'Loading':s.locations[s.copy]===s.from?'Delivering':'Returning';
      return {...before[i],role,ticket:target};
    }
    if(s.locations.includes(a.place)){
      if(['Implementing','Fixing'].includes(before[i].role)&&a.role==='Idle')return make(a.place,'Queued',target);
      return a.ticket===target?a:before[i];
    }
    if(a.role==='Planning'&&s.goals[a.ticket]==='desk')return a;
    if(a.ticket===target)return make(a.place,'Receiving',null,a.model);
    return make(a.place,'Preparing',null,a.model);
  });
}

// Public source documents are pinned independently of the fictional timeline.
// Only entries verified against this tree can produce an outbound link.
const project='https://github.com/frguthmann/Agentic_WebGPU';
const revision='7492e65a8bb6f4bd837c2769087e810f8f3dbf21';
const sources={
  'T-0165':['Frame graph texture inventory','tasks/active/T-0165-frame-graph-texture-inventory.md'],
  'T-0166':['Baked GPU memory dump','tasks/active/T-0166-baked-gpu-memory-dump.md'],
  'T-0167':['Verified baked source batch','tasks/active/T-0167-verified-baked-source-batch.md'],
  'T-0168':['OPFS package cache fill','tasks/active/T-0168-bounded-opfs-package-cache-fill.md'],
  'T-0171':['Reverse-Z footprint','tasks/active/T-0171-hiz-bounded-reverse-z-footprint-cpu-reference.md'],
  'T-0172':['Retest bit bookkeeping','tasks/active/T-0172-hiz-retest-bit-bookkeeping-cpu-reference.md'],
  'T-0173':['Triangle discard','tasks/active/T-0173-triangle-conservative-discard-cpu-reference.md'],
  'T-0174':['Triangle index expansion','tasks/active/T-0174-bounded-triangle-index-expansion-cpu-reference.md'],
  'T-0175':['Global visibility ID','tasks/active/T-0175-global-visibility-id-cpu-reference.md'],
  'T-0176':['Hover selection','tasks/active/T-0176-picking-hover-selection-cpu-reference.md'],
  'T-0178':['Selection boxes','tasks/active/T-0178-same-asset-selection-boxes-cpu-reference.md'],
  'T-0179':['Khronos model index','tasks/active/T-0179-normalize-khronos-viewer-model-index.md']
};
export function ticketSource(id){
  if(!Object.hasOwn(sources,id))return null;
  const [title,path]=sources[id];
  return {id,title,href:project+'/blob/'+revision+'/'+path,
    pr:id===target?project+'/pull/306':null};
}
export const readyTickets=['T-0166','T-0167','T-0168','T-0172','T-0178','T-0179'];
