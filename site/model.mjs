export const stations = [
 ['plan','Planning',14,31.9,'The planner Crux writes a ticket and puts it on the Ready pile only when it can be assigned.'],
 ['bench1','Workbench A',28,31.9,'The first workbench takes a ready ticket. A PR number can be added when the PR is opened.'],
 ['bench2','Workbench B',41,31.9,'An extra station can handle an independent ticket. An empty desk does not mean an agent is blocked.'],
 ['bench3','Workbench C',53,31.9,'A third workbench is available: there can be more stations than six Crux.'],
 ['spec','Spec review',64,31.9,'The first screen checks the ticket criteria against the version sent to the scanner.'],
 ['rules','Rules review',76,31.9,'The second screen checks the rules on the same version. It need not wait for the spec review.'],
 ['final','Final check',89,31.9,'There is one final-check station: final tests, then a stamp only once the merge is confirmed.'],
 ['diagnostic','Diagnostic',89,31.9,'A Crux investigates an identified failure here. Jarvis’s final-check station remains separate.'],
 ['rest','Sofa',18,86,'Resting Crux are available. Waiting tickets stay in their queue.'],
 ['climb','Climbing wall',25,20,'A climbing Crux is free, just like one on the sofa.'],
 ['git','Git backup',87.5,86,'Menthe takes the stamped ticket, copies the repository at the terminal and files the ticket.']
];
export const poses = {
 plan:[14.2,46.6], bench1:[28,46.7], bench2:[41,46.7], bench3:[52.7,46.7],
 spec:[64.1,46.2],rules:[75.4,46.2],final:[88.7,46.4],diagnostic:[88.7,46.4], rest:[12.7,78.65],rest2:[17.4,78.65],rest3:[22,78.65],
 rest4:[26.65,78.65],rest5:[31.3,78.65],climb:[24,24.5],git:[88.0,80.7]
};
export const phases=[
 {title:'The planner sketches',short:'Plan',desc:'Ticket T‑0165 is still on the desk. It is not ready yet.',station:'plan',folder:[17.45,47.1],roles:['plan','rest','rest2','rest3','climb','rest5'],spec:0,rules:0},
 {title:'On the Ready pile',short:'Ready',desc:'The numbered ticket can now be assigned. Free Crux stay on the sofa or climbing wall.',station:'plan',folder:[18.4,46.6],roles:['rest4','rest','rest2','rest3','climb','rest5'],spec:0,rules:0},
 {title:'At the workbench',short:'Code',desc:'A Crux assembles the piece at workbench B. The ticket keeps its number; the PR number is added when opened.',station:'bench2',folder:[37.0,47.0],roles:['rest4','bench2','rest2','rest3','climb','rest5'],spec:0,rules:0},
 {title:'Queued at the scanner',short:'Queue',desc:'The ticket waits at the start of the belt. The Crux who dropped it off is free for another task.',station:'spec',folder:[57.85,44.9],roles:['rest4','rest','rest2','rest3','climb','rest5'],spec:0,rules:0,pr:true},
 {title:'Two reviews in parallel',short:'Reviews',desc:'The scanner sends the same version to the spec and rules stations. One ticket waits at the end of the belt.',station:'spec',folder:[67.65,47.65],roles:['rest4','rest','spec','rules','climb','rest5'],spec:1,rules:1,pr:true},
 {title:'Spec OK, rules in progress',short:'1 stamp',desc:'The first stamp is applied. The ticket stays put until the second review finishes.',station:'rules',folder:[67.65,47.65],roles:['rest4','rest','rest2','rules','climb','rest5'],spec:2,rules:1,pr:true},
 {title:'Final check',short:'Check',desc:'Both reviews are green. The ticket moves to the final check, which handles one ticket at a time.',station:'final',folder:[88.1,47.3],roles:['rest4','rest','rest2','rest3','final','rest5'],spec:2,rules:2,merge:1,pr:true},
 {title:'Click. Merged.',short:'Merge',desc:'The check passed and the merge is confirmed in this scenario. Only then is the final stamp applied.',station:'final',folder:[88.1,47.3],roles:['rest4','rest','rest2','rest3','final','rest5'],spec:2,rules:2,merge:2,pr:true},
 {title:'Menthe backs up at the terminal',short:'Backup',desc:'Menthe takes the stamped ticket to the data centre and starts the copy at the terminal.',station:'git',folder:[90.2,77.4],roles:['rest4','rest','rest2','rest3','climb','git'],spec:2,rules:2,merge:2,git:1,pr:true},
 {title:'Copy verified, ticket filed',short:'Copy OK',desc:'Menthe files the ticket at the data centre and returns to the sofa. All six Crux are available.',station:'git',folder:[88.1,81],roles:['rest4','rest','rest2','rest3','climb','rest5'],spec:2,rules:2,merge:2,git:2,pr:true}
];
export const isFree=(role)=>role.startsWith('rest')||role==='climb';
export function stats(roles){const free=roles.filter(isFree).length;return {free,busy:roles.length-free};}

export function routeBetween(from,to){
 const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.2;
 if(near(from,to))return [to];
 const north=35.1,south=59.6;
 const side=(p)=>p[1]<49.8;
 const a=side(from),b=side(to),ya=a?north:south,yb=b?north:south;
 const x=(from[0]+to[0])/2<50?5.8:94.6;
 const pts=[from,[from[0],ya]];
 if(a!==b)pts.push([x,ya],[x,yb]);
 pts.push([to[0],yb],to);
 return pts.filter((p,i)=>!i||!near(p,pts[i-1]));
}
// A single physical dossier: approach, pick up, walk with it, set it down.
const carriers=[null,0,1,1,2,null,4,null,5,5];
export function folderHandoff(fromIndex,toIndex){
 if(toIndex!==fromIndex+1 || toIndex>=phases.length) return null;
 const from=phases[fromIndex].folder,to=phases[toIndex].folder,carrier=carriers[toIndex];
 if(carrier===null)return null;
 return {from,to,carrier,fromKind:folderKind(fromIndex),toKind:folderKind(toIndex),deskOnly:fromIndex===0,
  keepHeld:toIndex===8,resumeHeld:fromIndex===8};

}

export function folderKind(i){return i===3||i===9?'upright':'desk';}
export const fixtureDocks=[
 {kind:'desk',point:phases[0].folder},{kind:'desk',point:phases[1].folder},
 {kind:'desk',point:phases[2].folder},{kind:'upright',point:phases[3].folder},
 {kind:'desk',point:phases[4].folder},{kind:'desk',point:phases[6].folder},
 {kind:'upright',point:phases[9].folder}
];
