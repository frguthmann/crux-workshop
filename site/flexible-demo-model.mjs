/** Fictional replay only. Model badges describe the request, never a live observation. */
export const target='T-0165';
export const names=['Saffron','Cobalt','Mauve','Peach','Sand','Mint'];
const models=['S6.2','A6.2','S6.2','A6.2','S6.2','T6.1'];
const make=(place,role,ticket=null,model=models[place-1])=>({
  place,role,ticket,model:role==='Break'?null:model,requested:true
});
export const goals=Object.freeze({
  'G-11':'Map texture dependencies',
  'G-12':'Make hover selection easier to follow',
  'G-13':'Explain gate results at a glance'
});
export const planners=Object.freeze({'G-11':6,'G-12':6,'G-13':1});
const stages=[
  {
    title:'From plan to build',
    note:'Mint files two tickets before the first pickup. Cobalt takes T-0165 while T-0176 stays in its own drawer slot.',
    gate:'Idle',moves:[]
  },{
    title:'Independent reviews',
    note:'T-0165 waits for reviewers. Peach finishes T-0174 and Sand finishes T-0175 before taking their copies.',
    gate:'Idle',moves:[{from:2,to:4},{from:2,to:5}]
  },{
    title:'One missing case',
    note:'Peach requests a fix. Both review copies return to Cobalt while Mint works on T-0176.',
    gate:'Idle',moves:[{from:4,to:2},{from:5,to:2}],verdict:'Spec changes requested · Rules passed'
  },{
    title:'A fresh pair of eyes',
    note:'Saffron and Mint finish their builds before checking the revised copies.',
    gate:'Idle',moves:[{from:2,to:1},{from:2,to:6}]
  },{
    title:'Both reviews passed',
    note:'The gate reads both copies before starting its tests.',
    gate:'Testing T-0165',moves:[{from:1,to:'gate'},{from:6,to:'gate'}]
  },{
    title:'Merge recorded',
    note:'T-0165 passed the gate. Mauve continues T-0173 and Saffron records the result.',
    gate:'Passed T-0165',moves:[],merged:true
  }
];
export const replay=Object.freeze(stages.map(stage=>Object.freeze({...stage,
  moves:Object.freeze(stage.moves.map(Object.freeze))
})));
export const countWriters=stage=>stage.agents.filter(a=>['Implementing','Fixing'].includes(a.role)).length;

// Chapters describe the story. Only the papers in this snapshot grant work.
export function assignments(s){
  return names.map((_,i)=>{
    const p=i+1,acting=s.from===p,job=s.jobs[p];
    if(acting&&s.returning)return make(p,'Returning',s.order?null:target);
    if(s.seated.includes(p)||(acting&&s.rest))return make(p,'Break');
    if(acting&&s.rack)return make(p,'Filing',job.id);
    if(s.kind==='duplicate'&&p===2)return make(p,'Copying',target);
    if(job.state==='active')return make(p,'Implementing',job.id);
    if(s.printer===p||s.dispatch?.at==='printer'&&s.dispatch.from===p&&!acting)return make(p,'Printing',null,'A6.2');
    if(acting&&s.order){
      if(s.collecting&&s.ready.includes(s.order))return make(p,'Collecting');
      if(s.ready.includes(s.order))return make(p,'Returning',null,'A6.2');
      return make(p,s.collecting?'Carrying':'Delivering',s.order,s.collecting?models[i]:'A6.2');
    }
    const plan=Object.keys(planners).find(id=>planners[id]===p&&s.goals[id]==='desk');
    if(plan)return make(p,'Planning',plan,'A6.2');
    if(acting&&s.goal)return make(p,s.goals[s.goal]==='hand'?'Carrying':'Collecting',s.goal,'A6.2');
    if(acting&&s.copy!=null){
      const role=s.kind==='feed'?'Loading':s.locations[s.copy]===p?'Delivering':'Returning';
      return make(p,role,target);
    }
    const copy=s.locations.indexOf(p);
    if(copy!==-1){
      if(p===2)return make(p,s.stage===2?'Fixing':'Queued',target);
      return make(p,copy===0?'Spec review':'Rules review',target);
    }
    if(p===1&&s.goals['G-13']==='filed')return make(p,'Recording',null,'A6.2');
    if((p===2&&s.stage===2)||replay[s.stage].moves.some(m=>m.to===p))return make(p,'Receiving');
    return make(p,'Preparing');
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
