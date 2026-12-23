// Optional public suffix in an otherwise unchanged short slot label.
// A requested model is evidence of dispatch, not evidence of the actual model.
const suffix=/ · (?:(Modèle(?: demandé)?)|(Requested model|Model)) ([ASTL][1-9][0-9]?\.[0-9]{1,2})(?![\s\S])/u;
export function splitSlotModel(value){
 const label=typeof value==='string'?value:'';
 const match=suffix.exec(label);
 const base=match?label.slice(0,match.index):'';
 return base.trim()&&!/ · (?:Modèle|Requested model|Model) /.test(base)?
  {label:base,badge:match[3],requested:match[1]==='Modèle demandé'||match[2]==='Requested model'}:{label,badge:null,requested:false};
}

export function activeSlotModel(slot,freshness){
 if(freshness?.expired||slot?.state!=='active'||slot.role==='git'||(freshness?.stale&&slot.role!=='planner'))return null;
 const {badge,requested}=splitSlotModel(slot.label);
 if(!badge)return null;
 const description='Model '+(requested?'requested, not confirmed: ':'confirmed: ')+badge;
 return freshness?.stale?{text:badge+(requested?'*':''),requested,stale:true,description:'Last snapshot: '+description}:
  {text:badge+(requested?'*':''),requested,description};
}

const stations=new Set(['plan','bench1','bench2','bench3','spec','rules','diagnostic']);
export function workstationModelBadges(slots,assignments,freshness){
 const models=new Map();
 const occupied=new Set();
 const ambiguous=new Set();
 for(const [i,s] of slots.entries()){
  const a=assignments[i];
  if(a?.kind!=='active'||s.state!=='active'||!stations.has(a.role))continue;
  if(occupied.has(a.role))ambiguous.add(a.role);
  occupied.add(a.role);
  const model=activeSlotModel(s,freshness);
  if(model)models.set(a.role,model);
 }
 for(const role of ambiguous)models.delete(role);
 return models;
}
