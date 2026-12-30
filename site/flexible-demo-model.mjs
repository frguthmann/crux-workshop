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
const plan=p=>make(p,'Planning','G-11','A6.2');
const stages=[
  {
    title:'Five builds in parallel',
    note:'Mint plans the next job while Cobalt prepares two copies of T-0165.',
    agents:fill({2:make(2,'Implementing',target),6:plan(6)}),gate:'Idle',moves:[]
  },{
    title:'Independent reviews',
    note:'Peach checks the spec. Sand checks the rules. Mauve takes a break between builds.',
    agents:fill({2:make(2,'Implementing','T-0178'),4:make(4,'Spec review',target),5:make(5,'Rules review',target)}),
    gate:'Idle',moves:[{from:2,to:4},{from:2,to:5}]
  },{
    title:'One missing case',
    note:'The rules check passes. Peach flags a missing case. Both copies go back to Cobalt.',
    agents:fill({2:make(2,'Fixing',target),4:plan(4),5:free(5)}),
    gate:'Idle',moves:[{from:4,to:2},{from:5,to:2}],verdict:'Spec changes requested · Rules passed'
  },{
    title:'A fresh pair of eyes',
    note:'Saffron and Mint check the revised copies independently.',
    agents:fill({1:make(1,'Spec review',target),2:make(2,'Implementing','T-0179'),
      5:free(5),6:make(6,'Rules review',target)}),
    gate:'Idle',moves:[{from:2,to:1},{from:2,to:6}]
  },{
    title:'Both reviews passed',
    note:'The gate reads both copies before starting its tests.',
    agents:fill({1:plan(1),3:free(3),5:free(5),6:free(6)}),
    gate:'Testing T-0165',moves:[{from:1,to:'gate'},{from:6,to:'gate'}]
  },{
    title:'Merge recorded',
    note:'T-0165 passed the gate. The remaining jobs continue while four Crux rest.',
    agents:fill({1:plan(1),2:free(2),3:free(3),5:free(5),6:free(6)}),
    gate:'Passed T-0165',moves:[],merged:true
  }
];
export const replay=Object.freeze(stages.map(stage=>Object.freeze({...stage,
  agents:Object.freeze(stage.agents.map(Object.freeze)),moves:Object.freeze(stage.moves.map(Object.freeze))
})));
export const countWriters=stage=>stage.agents.filter(a=>['Implementing','Fixing'].includes(a.role)).length;

// Before delivery the recipient is still on the previous assignment. A courier
// also retains the model of the job that produced the copy until it is handed in.
export function assignments(s){
  const before=replay[Math.max(0,s.stage-1)].agents;
  return replay[s.stage].agents.map((a,i)=>{
    const away=s.seated.includes(a.place)||(s.rest&&s.from===a.place);
    if(away)return {...a,role:'Break',ticket:null,model:null};
    if(s.from===a.place){
      const role=s.kind==='feed'?'Loading':s.locations[s.copy]===s.from?'Delivering':'Returning';
      return {...before[i],role,ticket:target};
    }
    if((a.ticket===target)!==s.locations.includes(a.place))return before[i];
    return a;
  });
}
