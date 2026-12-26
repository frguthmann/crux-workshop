/** A clear corridor behind the desks; reaching across an edge is not a walking lane. */
export const FRONT=56.25,BACK=36.8,WORK=42.2;
export const WEST=5.45,EAST=95.15;
// In artwork coordinates (%), leave the yellow aisle open above the queue.
// The standing cels fit between the lounge lamp and the garage, above the sofa back.
const WAITING_SPOTS=[41.2,35.2,47.2,29.2,23.2,17.2].map(x=>[x,69.5]);
export const waitingSpot=role=>role.startsWith('wait')?WAITING_SPOTS[Number(role.slice(4))-1]:undefined;
// In front of the gaps between the desks, so that the screens and the files on the desks stay visible.
const BESIDE_SPOTS={'beside-bench1':[21.9,58.6],'beside-bench2':[33.1,58.6],'beside-bench3':[44.1,58.6],'beside-spec':[58.4,58.6],'beside-rules':[71.5,58.6]};
export const besideSpot=role=>BESIDE_SPOTS[role];
export const isBench=role=>/^bench[123]$/.test(role);
export const isCouch=role=>/^rest[2-6]?$/.test(role);
const COMPACT_SEATS=[11.6,15.6,19.6,23.6,27.6,31.6].map(x=>[x,78.65]);
export const compactCouchSpot=role=>COMPACT_SEATS[(Number(role.slice(4))||1)-1];
export function inCounter([x,y]){return x>6.35&&x<93.72&&y>44.05&&y<52.65;}
const back=p=>p[1]<=44.05;
const southAisle=p=>p[1]>=74?86.4:FRONT;
export const workPoint=(role,point)=>/^(plan|bench[123]|spec|rules|final|diagnostic)$/.test(role)?[point[0],WORK]:point;
export const dockAisle=(foot)=>foot[1]<56?[foot[0],WORK]:[foot[0],Math.max(foot[1],84.4)];
export function floorRoute(from,to){
 const a=back(from),b=back(to);
 const ya=a?BACK:southAisle(from),yb=b?BACK:southAisle(to);
 if(a===b&&ya===yb)return [from,[from[0],ya],[to[0],yb],to];
 // The side aisle has room for a full Crux silhouette. Never use gaps between art tables.
 const x=a!==b?((from[0]+to[0])/2<50?WEST:EAST):(from[0]>75||to[0]>75?EAST:41.5);
 return [from,[from[0],ya],[x,ya],[x,yb],[to[0],yb],to];
}
export const nearDesk=(point)=>point[1]<56;
