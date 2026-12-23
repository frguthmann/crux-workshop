// Fixed camera plane, 1536 × 1024. Every pose is a complete, pre-authored cel.
// x/y are the bottom centre, in percent. No CSS translation inside the cel.
const url = n => './actors/v7-station-'+n+'.png';
function item(id,name,[left,top,width,height],z=0){
  return {id,src:url(name),x:100*(left+width/2)/1536,y:100*(top+height)/1024,w:100*width/1536,z};
}
const bench=[539,383,152,112],final=[1260,390,149,110];
const name=(prefix,index)=>prefix+'-'+String(index).padStart(2,'0');
export const STATION_V7_IMPACT=.70, STATION_V7_DONE=1.5;
const times=[0,.10,.20,.32,.44,.55,.63,.70,.79,.90,1.02,1.15,1.27,1.39,1.50];
export function stationV7Pose(station,t=0,actorId){
  if(station==='bench'||station==='bench2'){
    const k=Math.floor(Math.max(0,t)*8)%10;
    return item('bench',name('bench',k),bench,9);
  }
  if(station==='stamp'||station==='final'){
    let k=0;
    for(let i=1;i<times.length;i++){if(t<times[i])break;k=i;}
    return item('stamp',name('stamp',k),final,9);
  }
  if(station==='stamp-parked')return item('stamp-parked','stamp-parked',final,6);
  return null;
}
export function stationV7Decor(){
  return [item('stamp-desk-repair','desk-repair',[1366,440,56,57],4),
    item('rack','rack-recess',[851,433,75,100],4),
    item('rack-lip','rack-lip',[851,433,75,100],8),
    ...[['plan',17.45,47.1],['bench',37,47],['out',67.65,47.65],['final',88.1,47.3]].map(([id,x,y])=>
       item('recess-'+id,'recess',[x*15.36-36,y*10.24-15.5,72,31],4))];
}
