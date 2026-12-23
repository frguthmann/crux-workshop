export const SCENE_W=1536,SCENE_H=1024,ART_SCALE=.9;
export const FOOT_X=64,FOOT_Y=131,DOCK_Y=100;
export const DOCK_X=(facing=1)=>facing===1?108:20;
export const FROM_ART_X=x=>x*ART_SCALE*100/SCENE_W;
export const FROM_ART_Y=y=>y*ART_SCALE*100/SCENE_H;
export const dockFoot=([x,y],facing=1)=>[x-FROM_ART_X(DOCK_X(facing)-FOOT_X),y+FROM_ART_Y(FOOT_Y-DOCK_Y)];
export const canvasAtFoot=([x,y])=>[x-FROM_ART_X(FOOT_X),y-FROM_ART_Y(FOOT_Y)];
export const dockCheck=(point,facing=1)=>{
 const [x,y]=canvasAtFoot(dockFoot(point,facing));
 return [x+FROM_ART_X(DOCK_X(facing)),y+FROM_ART_Y(DOCK_Y)];
};
