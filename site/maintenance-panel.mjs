// Public read-only projection of the loop. Never display arbitrary journal text.
const PHASES={
 production:'Production',drain:'Drain',qualification:'Qualification',diagnostic:'Diagnosis',
 correction:'Correction',requalification:'Requalification',blocked:'Blocked · owner intervention'
};
const RESULTS={
 pass:'Passed',fail:'Failed',stale:'Stale',interrupted:'Interrupted',reboot:'Runner restarted',
 expired:'Expired'
};
const MODES={full:'Full',shadow:'Shadow',targeted:'Targeted'};
const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const plainObject=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const enumOf=(v,allowed)=>own(allowed,v)?v:null;
const bool=v=>typeof v==='boolean'?v:null;
const count=v=>Number.isSafeInteger(v)&&v>=0?v:null;
const positive=v=>Number.isSafeInteger(v)&&v>0?v:null;
const signed=v=>Number.isSafeInteger(v)?v:null;
const rate=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=1?v:null;
const iso=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString()===v?v:null;
const dateOnly=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)&&iso(v+'T00:00:00.000Z')?v:null;
const sha=v=>typeof v==='string'&&/^[a-f0-9]{40}$/.test(v)?v:null;
const normalizeRecord=v=>{
 if(!plainObject(v)||!iso(v.startedAt))return null;
 return {
  startedAt:iso(v.startedAt),drainMs:count(v.drainMs),testMs:count(v.testMs),totalMs:count(v.totalMs),
  result:enumOf(v.result,RESULTS),qualifications:count(v.qualifications),bugsDetected:count(v.bugsDetected),
  bugsCorrected:count(v.bugsCorrected),flakyTests:count(v.flakyTests),reverts:count(v.reverts),
  pendingDecisions:count(v.pendingDecisions),reportIssue:positive(v.reportIssue),firstPass:bool(v.firstPass)
 };
};
const normalizeHistory=v=>{
 if(!Array.isArray(v)||v.length>7)return null;
 const records=v.map(normalizeRecord);
 if(records.some(r=>!r)||new Set(records.map(r=>r.startedAt)).size!==records.length)return null;
 return records.sort((a,b)=>b.startedAt.localeCompare(a.startedAt));
};
const normalizeMetrics=v=>{
 if(!plainObject(v))v={};
 const firstPassSample=count(v.firstPassSample);
 const mergedDate=dateOnly(v.mergedDate);
 return {
  firstPassRate:firstPassSample>0?rate(v.firstPassRate):null,firstPassSample,
  meanMaintenanceMs:count(v.meanMaintenanceMs),fullGates:count(v.fullGates),targetedGates:count(v.targetedGates),
  measuredSavingsMs:signed(v.measuredSavingsMs),estimatedSavingsMs:signed(v.estimatedSavingsMs),
  mergedToday:mergedDate?count(v.mergedToday):null,mergedDate,
  falsePositives:count(v.falsePositives),missedDefects:count(v.missedDefects)
 };
};
/** Old feeds have no maintenance field. Unknown and zero deliberately differ. */
export function normalizeMaintenance(v){
 if(!plainObject(v)||v.version!==1||!plainObject(v.config))return null;
 const c=v.config;
 return {
  version:1,phase:enumOf(v.phase,PHASES),
  config:{enabled:bool(c.enabled),hour:c.hour===4?4:null,timeZone:c.timeZone==='Europe/Paris'?c.timeZone:null,
   delegated:bool(c.delegated),gateMode:enumOf(c.gateMode,MODES),nextAt:iso(c.nextAt)},
  lastQualifiedSha:sha(v.lastQualifiedSha),last:normalizeRecord(v.last),
  history:normalizeHistory(v.history),metrics:normalizeMetrics(v.metrics)
 };
}
export function maintenanceState(snapshot,freshness={}){
 if(freshness.expired)return {kind:'expired',snapshot:null};
 if(!snapshot)return {kind:'unknown',snapshot:null};
 if(freshness.stale)return {kind:'stale',snapshot};
 return {kind:'live',snapshot};
}
const unavailable='Unavailable';
const shown=(v,fn=String)=>v===null||v===undefined?unavailable:fn(v);
const yesNo=v=>shown(v,b=>b?'Yes':'No');
const date=v=>shown(v,s=>new Intl.DateTimeFormat('en-GB',{
 timeZone:'Europe/Paris',dateStyle:'medium',timeStyle:'short'
}).format(new Date(s)));
const duration=v=>shown(v,ms=>{
 const seconds=Math.round(ms/1000);
 if(ms>0&&seconds===0)return '<1s';
 const parts=[];
 if(seconds>=3600)parts.push(Math.floor(seconds/3600)+'h');
 if(seconds>=60)parts.push(Math.floor(seconds%3600/60)+'m');
 if(seconds%60||!parts.length)parts.push(seconds%60+'s');
 return parts.join(' ');
});
const savings=v=>shown(v,ms=>ms<0?'Additional '+duration(-ms):duration(ms));
const number=v=>shown(v,n=>String(n));
const phase=v=>shown(v,p=>PHASES[p]);
const result=v=>shown(v,p=>RESULTS[p]);
const mode=v=>shown(v,m=>MODES[m]);
function addPair(dl,name,value){
 const dt=document.createElement('dt'),dd=document.createElement('dd');
 dt.textContent=name;
 if(typeof value==='string')dd.textContent=value;
 else dd.append(value);
 dl.append(dt,dd);
}
function report(issue){
 if(issue===null||issue===undefined)return unavailable;
 const a=document.createElement('a');
 a.href='https://github.com/frguthmann/Agentic_WebGPU/issues/'+issue;
 a.textContent='GitHub report #'+issue;
 a.target='_blank';a.rel='noopener noreferrer';
 return a;
}
function recordPairs(record){
 return [
  ['Started (Paris)',date(record?.startedAt)],['Result',result(record?.result)],
  ['Drain duration',duration(record?.drainMs)],['Test duration',duration(record?.testMs)],
  ['Total maintenance',duration(record?.totalMs)],['Full qualifications',number(record?.qualifications)],
  ['Registered bugs',number(record?.bugsDetected)],['Bugs corrected',number(record?.bugsCorrected)],
  ['Registered flaky tests',number(record?.flakyTests)],['Reverts integrated',number(record?.reverts)],
  ['Pending decisions',number(record?.pendingDecisions)],['Detailed report',report(record?.reportIssue)]
 ];
}
export function createMaintenancePanel(node){
 const get=id=>node.querySelector('#'+id);
 const status=get('maintenance-status'),config=get('maintenance-config'),latest=get('maintenance-latest'),
  history=get('maintenance-history'),summary=get('maintenance-metrics'),historyStatus=get('maintenance-history-status');
 let lastKey;
 function update(state){
  const key=JSON.stringify(state);
  if(lastKey===key)return;
  lastKey=key;
  const s=state.snapshot;
  node.dataset.freshness=state.kind;
  status.textContent=state.kind==='live'?phase(s.phase):
    state.kind==='stale'?'Last known: '+phase(s.phase)+' · possibly outdated':
    state.kind==='expired'?'Snapshot expired · state unavailable':'Maintenance data unavailable';
  const c=s?.config;
  config.replaceChildren();latest.replaceChildren();history.replaceChildren();summary.replaceChildren();
  const schedule=c?.hour!==null&&c?.hour!==undefined&&c?.timeZone?'04:00 · Europe/Paris':unavailable;
  for(const [name,value] of [
   ['Daily maintenance enabled',yesNo(c?.enabled)],['Schedule',schedule],
   ['Corrective delegation',yesNo(c?.delegated)],['Daytime gate mode',mode(c?.gateMode)],
   ['Next scheduled maintenance',date(c?.nextAt)],['Last qualified SHA',shown(s?.lastQualifiedSha)]
  ])addPair(config,name,value);
  for(const [name,value] of recordPairs(s?.last))addPair(latest,name,value);
  if(s?.history===null||s?.history===undefined)historyStatus.textContent='Maintenance history unavailable.';
  else if(!s.history.length)historyStatus.textContent='No maintenance recorded.';
  else{
   historyStatus.textContent='Last '+s.history.length+' recorded maintenance'+(s.history.length===1?'':'s')+'.';
   for(const r of s.history){
    const li=document.createElement('li'),heading=document.createElement('strong'),detail=document.createElement('span');
    heading.textContent=date(r.startedAt)+' · '+result(r.result);
    detail.textContent=duration(r.totalMs)+' total · '+number(r.qualifications)+' qualifications';
    li.append(heading,detail);
    if(r.reportIssue!==null)li.append(report(r.reportIssue));
    history.append(li);
   }
  }
  const m=s?.metrics;
  const passRate=m?.firstPassRate===null||m?.firstPassRate===undefined?unavailable:
   Math.round(100*m.firstPassRate)+'% ('+m.firstPassSample+' recorded)';
  for(const [name,value] of [
   ['First-pass success rate',passRate],['Mean maintenance duration',duration(m?.meanMaintenanceMs)],
   ['Full gates (recorded)',number(m?.fullGates)],['Targeted gates (recorded)',number(m?.targetedGates)],
   ['Machine savings · measured',savings(m?.measuredSavingsMs)],['Machine savings · estimated',savings(m?.estimatedSavingsMs)],
   ['PRs merged'+(m?.mergedDate?' ('+m.mergedDate+')':''),number(m?.mergedToday)],
   ['Confirmed false positives',number(m?.falsePositives)],['Confirmed missed defects',number(m?.missedDefects)]
  ])addPair(summary,name,value);
 }
 update({kind:'unknown',snapshot:null});
 return {update};
}
