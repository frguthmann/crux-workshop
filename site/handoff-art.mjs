/** Complete baked exposures: there are no separately positioned live limbs or held props. */
const W=160,H=150,C=6;
export const HANDOFF_ART=Object.freeze({width:W,height:H,feet:[64,131],dock:[108,100],folderSize:[52,36],folderOrigin:[26,18],scale:.9,pickFrames:6,walkFrames:4});
const mark=(pr,stamp)=>stamp?2:(pr?1:0);
const src=name=>'./actors/v7-handoff-'+name;
const slice=(url,w,h,x,y,aw,ah,tag='')=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false" class="v7-exposure" data-art="${tag}" style="overflow:hidden"><image href="${url}" x="${-x}" y="${-y}" width="${aw}" height="${ah}" style="image-rendering:pixelated"/></svg>`;
const rack=m=>['rack','shelf','archive','upright','vertical','carry'].includes(m);
export function folderSvg(mode='desk',pr=false,stamp=false){
 return slice(src('prop-'+mark(pr,stamp)+'.png'),52,36,rack(mode)?52:0,0,104,36,'file-'+(rack(mode)?'upright':'desk'));
}
export function handoffSvg({actor=0,mode='desk',phase='pick',frame=0,pr=false,stamp=false,facing=1}={}){
 const row=phase==='copy'?3:phase==='walk'||phase==='carry'?2:rack(mode)?1:0;
 const last=row<2?5:3,i=Math.max(0,Math.min(last,Math.trunc(frame)||0));
 const col=phase==='place'?last-i:i; const n=Math.max(0,Math.min(5,Math.trunc(actor)||0));
 return slice(src('a'+n+'-'+mark(pr,stamp)+'-'+(facing<0?'l':'r')+'.webp'),W,H,col*W,row*H,C*W,4*H,phase+'-'+i);
}
