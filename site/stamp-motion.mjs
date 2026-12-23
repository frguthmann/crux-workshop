const keys=[[0,0,0],[240,0,0],[400,0,-13],[565,-34,-13],[700,-34,6],[805,-34,6],[970,-34,-12],[1150,0,-12],[1280,0,0],[1500,0,0]];
export const STAMP_IMPACT=700;
export const STAMP_DONE=1500;
export function stampPose(t){
 const end=keys.findIndex(([ms])=>t<=ms);
 if(end<=0)return {x:0,y:0,grip:false,marked:t>=STAMP_IMPACT,done:t>=STAMP_DONE};
 const [t0,x0,y0]=keys[end-1],[t1,x1,y1]=keys[end];
 const u=(t-t0)/(t1-t0),s=u*u*(3-2*u);
 return {x:x0+(x1-x0)*s,y:y0+(y1-y0)*s,grip:t>=240&&t<=1280,marked:t>=STAMP_IMPACT,done:t>=STAMP_DONE};
}

export function createStamp(machine,folder){
 const tool=machine.querySelector('.real-stamp');
 const arm=machine.querySelector('.stamp-arm'),skin=machine.querySelector('.stamp-skin');
 let start=null,last=null;
 return {
  reset(){start=null;last=null;machine.classList.remove('stamping','gripping');tool.removeAttribute('transform');folder.classList.remove('inked');},
  draw(now,active,ready,reduced){
   if(!active)return {done:true,marked:false};
   if(!ready&&!reduced)return {done:false,marked:false};
   if(start===null)start=now;
   const pose=stampPose(reduced?STAMP_DONE:now-start);
   if(last?.done)return last;
   machine.classList.toggle('stamping',!pose.done);
   machine.classList.toggle('gripping',pose.grip);
   if(pose.grip){
    const x=pose.x+36,y=pose.y+16, elbowX=16+(x-16)*.54,elbowY=24+(y-24)*.42+3;
    const d='M 15 23 Q '+elbowX+' '+elbowY+' '+x+' '+y;
    arm.setAttribute('d',d);skin.setAttribute('d',d);
   }
   tool.setAttribute('transform','translate('+pose.x+' '+pose.y+')');
   folder.classList.toggle('inked',pose.marked);
   last=pose;
   return pose;
  }
 };
}
