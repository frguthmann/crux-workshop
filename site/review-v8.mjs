// Authored station cels. Keyboard, hand contact and desk occlusion are baked.
export const REVIEW_V8_FPS=8,REVIEW_V8_FRAMES=8;
export function reviewV8Pose(station,t=0){
  const parked=station.endsWith('-idle');
  const id=parked?station.slice(0,-5):station;
  if(id!=='spec'&&id!=='rules')return null;
  const left=id==='spec'?932:1102, actor=id==='spec'?2:3;
  const k=Math.floor(Math.max(0,Number.isFinite(t)?t:0)*REVIEW_V8_FPS)%REVIEW_V8_FRAMES;
  return {id,src:'./actors/v8-station-review-'+(parked?'idle':actor+'-'+k)+'.png',
    x:(left+46.5)*100/1536,y:494*100/1024,w:93*100/1536,z:parked?5:6};
}

// A live slot can take either review role. Only matching costumes can use authored cels.
export function reviewMotion(role,actorIndex,live,active,fresh=true){
  if((role!=='spec'&&role!=='rules')||actorIndex<0||!active||!fresh)return 'idle';
  return !live||actorIndex===(role==='spec'?2:3)?'authored':'fallback';
}
