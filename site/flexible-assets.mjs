import {scenes} from './flexible-motion.mjs';
import {cruxCharacters} from './crux-characters.mjs';
const poses=['stand','walk-0','walk-1','walk-2','walk-3','write-0','write-1',
  'build-0','build-1','review-0','review-1','sit-0','sit-1','sit-2','sit-3'];
const atlas=(n,face)=>'actors/v7-handoff-a'+n+'-0-'+(face<0?'l':'r')+'.webp';
const cel=(n,pose)=>'actors/v5-a'+n+'-'+pose+'.png';
const folder='actors/v7-handoff-prop-0.png';
const art='atelier-flex-demo.webp';
const files=[art,folder,...cruxCharacters.flatMap((_,i)=>poses.map(p=>cel(i,p))),
  ...new Set(scenes.filter(s=>s.kind==='lift'||s.kind==='take').map(s=>atlas(s.from-1,s.face)))];
export {atlas,cel,folder,art,files};
