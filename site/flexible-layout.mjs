// Workshop coordinates shared by the standalone replay and the live view.
export const scale=1.2;
export const rows=[[4,2,5],[1,3,6]];
export const row=p=>rows[0].includes(p)?0:1;
export const center=p=>p==='gate'?752:212+400*rows[row(p)].indexOf(p);
export const edge=p=>p==='gate'?1250:458+396*row(p);
// Clear the highest point of the task lamps and tool signs.
export const aisle=p=>edge(p)-(p==='gate'?115:153);
export const home=p=>({x:center(p)-82,y:edge(p)+43});
export const dock=(p,copy)=>({
  x:center(p)+(p==='gate'?0:67),
  y:edge(p)+17-(p===2?copy*12:0)
});
// Fixed addresses keep neighbours still when a folder is removed.
// Two rows on display, then as many three-pocket drawers as needed.
export const columns=3, rackSize=2*columns;
export const drawerOf=index=>Math.max(0,Math.floor(index/columns)-1);
export const cabinetSlot=index=>({
  x:146+(index%columns)*136,
  y:index<rackSize?108+Math.floor(index/columns)*55:240
});
export function intake(t){
  // Powered rollers take the folder from the dock through the steel opening.
  return center('gate')+269*t*t*(3-2*t);
}
