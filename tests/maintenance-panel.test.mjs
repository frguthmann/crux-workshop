import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeMaintenance,maintenanceState,createMaintenancePanel} from '../site/maintenance-panel.mjs';
import {validateLive,liveView} from '../site/live-board.mjs';

const at='2026-12-30T03:00:00.000Z';
const record={startedAt:at,drainMs:0,testMs:null,totalMs:840000,result:'pass',
 qualifications:1,bugsDetected:0,bugsCorrected:0,flakyTests:null,reverts:0,pendingDecisions:0,
 reportIssue:1052,firstPass:true};
const maintenance={version:1,phase:'production',
 config:{enabled:true,hour:4,timeZone:'Europe/Paris',delegated:false,gateMode:'shadow',nextAt:'2026-12-31T03:00:00.000Z'},
 lastQualifiedSha:'a'.repeat(40),last:record,history:[record],
 metrics:{firstPassRate:0,firstPassSample:2,meanMaintenanceMs:840000,fullGates:0,targetedGates:null,
 measuredSavingsMs:0,estimatedSavingsMs:null,mergedToday:0,mergedDate:'2026-12-30',falsePositives:0,missedDefects:null}};
assert.deepEqual(normalizeMaintenance(maintenance),maintenance);
const cost=normalizeMaintenance({...maintenance,metrics:{...maintenance.metrics,measuredSavingsMs:-61000,estimatedSavingsMs:-1000}});
assert.equal(cost.metrics.measuredSavingsMs,-61000);
assert.equal(cost.metrics.estimatedSavingsMs,-1000);
assert.equal(normalizeMaintenance({...maintenance,metrics:{measuredSavingsMs:-.5}}).metrics.measuredSavingsMs,null);
assert.equal(normalizeMaintenance(undefined),null);
assert.equal(normalizeMaintenance({...maintenance,version:0}),null);
for(const phase of ['production','drain','qualification','diagnostic','correction','requalification','blocked'])
 assert.equal(normalizeMaintenance({...maintenance,phase}).phase,phase);
for(const gateMode of ['full','shadow','targeted'])
 assert.equal(normalizeMaintenance({...maintenance,config:{...maintenance.config,gateMode}}).config.gateMode,gateMode);
const forged='SECRET token <script>alert(1)</script>';
const dirty=normalizeMaintenance({...maintenance,phase:forged,token:forged,lastQualifiedSha:forged,
 config:{...maintenance.config,gateMode:forged,timeZone:forged,hour:0,nextAt:'2026-02-31T03:00:00.000Z',delegated:'no'},
 last:{...record,reportIssue:'javascript:alert(1)',bugsDetected:-1,flakyTests:NaN,qualifications:'0',result:forged,note:forged},
 history:[{...record,startedAt:'2026-02-31T00:00:00.000Z',prompt:forged}],
 metrics:{...maintenance.metrics,mergedDate:'2026-02-31',mergedToday:12,firstPassSample:0,firstPassRate:1}
});
assert.equal(dirty.phase,null);
assert.deepEqual(dirty.config,{enabled:true,hour:null,timeZone:null,delegated:null,gateMode:null,nextAt:null});
assert.equal(dirty.last.reportIssue,null);
assert.equal(dirty.last.bugsDetected,null);
assert.equal(dirty.last.flakyTests,null);
assert.equal(dirty.last.qualifications,null);
assert.equal(dirty.last.result,null);
assert.equal(dirty.lastQualifiedSha,null);
assert.equal(dirty.history,null);
assert.equal(dirty.metrics.mergedDate,null);
assert.equal(dirty.metrics.mergedToday,null);
assert.equal(dirty.metrics.firstPassRate,null);
assert.ok(!JSON.stringify(dirty).includes(forged));
assert.deepEqual(normalizeMaintenance({...maintenance,history:[]}).history,[]);
assert.equal(normalizeMaintenance({...maintenance,history:Array(8).fill(record)}).history,null);
assert.equal(normalizeMaintenance({...maintenance,history:[record,record]}).history,null);
assert.equal(normalizeMaintenance({...maintenance,history:[{...record,startedAt:'2026-12-29T03:00:00.000Z'},record]}).history[0].startedAt,at);
assert.equal(maintenanceState(null).kind,'unknown');
assert.deepEqual(maintenanceState(maintenance,{stale:true}),{kind:'stale',snapshot:maintenance});
assert.deepEqual(maintenanceState(maintenance,{expired:true,stale:true}),{kind:'expired',snapshot:null});

const live={version:1,observedAt:at,slots:Array.from({length:6},(_,i)=>({id:i+1,state:'free',role:'implementer',label:'Free'})),gate:{state:'idle',label:'Free'}};
assert.equal(validateLive(live).maintenance,null);
assert.equal(validateLive({...live,maintenance:'invalid'}).maintenance,null,'invalid optional panel must not reject rest of Workshop');
let validated=validateLive({...live,maintenance});
assert.deepEqual(validated.maintenance,maintenance);
assert.equal(validateLive({...live,maintenance:cost}).maintenance.metrics.measuredSavingsMs,-61000);
assert.deepEqual(liveView(validated,Date.parse(at)+40*60000).maintenance,maintenance);
assert.equal(liveView(validated,Date.parse(at)+120*60000+1).maintenance,null);

class Element{
 constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.textContent='';}
 append(...nodes){this.children.push(...nodes);}
 replaceChildren(){this.children=[];}
}
const previous=globalThis.document;
try{
 globalThis.document={createElement:tag=>new Element(tag)};
 const nodes=new Map();
 const root=new Element('section');
 root.querySelector=sel=>{if(!nodes.has(sel))nodes.set(sel,new Element(sel));return nodes.get(sel);};
 const panel=createMaintenancePanel(root);
 const get=id=>nodes.get('#maintenance-'+id);
 const values=id=>new Map(get(id).children.filter((_,i)=>i%2===0).map((dt,i)=>[dt.textContent,get(id).children[2*i+1]]));
 assert.equal(get('status').textContent,'Maintenance data unavailable');
 assert.equal(values('latest').get('Registered bugs').textContent,'Unavailable');
 panel.update(maintenanceState(maintenance));
 assert.equal(get('status').textContent,'Production');
 assert.equal(values('config').get('Corrective delegation').textContent,'No');
 assert.equal(values('latest').get('Registered bugs').textContent,'0');
 assert.equal(values('latest').get('Drain duration').textContent,'0s');
 assert.equal(values('latest').get('Test duration').textContent,'Unavailable');
 assert.equal(values('metrics').get('First-pass success rate').textContent,'0% (2 recorded)');
 assert.equal(values('metrics').get('Full gates (recorded)').textContent,'0');
 assert.equal(values('metrics').get('Targeted gates (recorded)').textContent,'Unavailable');
 assert.equal(values('metrics').get('Machine savings · measured').textContent,'0s');
 assert.equal(values('metrics').get('Machine savings · estimated').textContent,'Unavailable');
 panel.update(maintenanceState(cost));
 assert.equal(values('metrics').get('Machine savings · measured').textContent,'Additional 1m 1s');
 assert.equal(values('metrics').get('Machine savings · estimated').textContent,'Additional 1s');
 assert.equal(values('metrics').get('PRs merged (2026-12-30)').textContent,'0');
 const report=values('latest').get('Detailed report').children[0];
 assert.equal(report.href,'https://github.com/frguthmann/Agentic_WebGPU/issues/1052');
 assert.equal(report.rel,'noopener noreferrer');
 assert.equal(get('history').children.length,1);
 panel.update(maintenanceState(dirty));
 assert.equal(get('history').children.length,0);
 assert.equal(get('history-status').textContent,'Maintenance history unavailable.');
 assert.equal(values('latest').get('Detailed report').textContent,'Unavailable');
 assert.ok(!JSON.stringify([...nodes.values()]).includes(forged));
 panel.update(maintenanceState({...maintenance,history:[]}));
 assert.equal(get('history-status').textContent,'No maintenance recorded.');
 panel.update(maintenanceState(maintenance,{stale:true}));
 assert.match(get('status').textContent,/^Last known: Production/);
 assert.equal(root.dataset.freshness,'stale');
 panel.update(maintenanceState(maintenance,{expired:true}));
 assert.equal(values('config').get('Daily maintenance enabled').textContent,'Unavailable');
 assert.equal(get('history').children.length,0);
 assert.match(get('status').textContent,/Snapshot expired/);
}finally{
 if(previous===undefined)delete globalThis.document;else globalThis.document=previous;
}
const html=readFileSync(new URL('../site/index.html',import.meta.url),'utf8');
const css=readFileSync(new URL('../site/style.css',import.meta.url),'utf8');
const app=readFileSync(new URL('../site/app.mjs',import.meta.url),'utf8');
const section=html.slice(html.indexOf('<section id="maintenance-panel"'),html.indexOf('<div class="below simulation-details">'));
assert.match(section,/class="card maintenance-panel live-details"/);
assert.match(section,/aria-labelledby="maintenance-title"/);
assert.match(section,/role="status"/);
assert.doesNotMatch(section,/<(?:button|form|input|textarea)\b/);
assert.match(css,/@media\(max-width:44rem\)\{\.maintenance-grid\{grid-template-columns:minmax\(0,1fr\)\}\}/);
assert.match(app,/onMaintenance:maintenancePanel\.update/);
console.log('Read-only maintenance panel: strict fields, unknown vs zero, stale/expired, report links, responsive layout.');
