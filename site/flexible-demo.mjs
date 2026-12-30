import {replay,places,point,target,countWriters} from './flexible-demo-model.mjs';
import {cruxCharacters,cruxFrame} from './crux-characters.mjs';
const $=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let step=0,timer=null;
const create=(name,cls,parent)=>{const el=document.createElement(name);el.className=cls;parent.append(el);return el};
const benches=places.map(p=>{
 const el=create('div','bench',$('bench-layer'));el.style.left=p.x+'%';
 return {el,badge:create('div','badge',el),model:create('div','model',el)};
});
const actors=places.map(p=>{const el=create('img','actor',$('actors'));el.alt='';return el});
const tickets=places.map(p=>{const el=create('div','ticket',$('dossiers'));el.style.left=p.x+'%';el.style.top='53%';return el});
const cards=places.map(()=>{const el=create('article','',$('roster'));return {name:create('strong','',el),role:create('span','',el),subject:create('span','subject',el)}});
const ns='http://www.w3.org/2000/svg';
function moveDossiers(moves,animate){
 $('route').replaceChildren();document.querySelectorAll('.travel').forEach(el=>el.remove());
 for(const {from,to} of moves){
  const a=point(from),b=point(to),ay=53,by=to==='gate'?b.y:53;
  const path=document.createElementNS(ns,'path');
  const mid=to==='gate'?59:64;
  path.setAttribute('d',`M ${a.x},${ay} Q ${a.x},${mid} ${(a.x+b.x)/2},${mid} T ${b.x},${by}`);
  path.setAttribute('stroke','#ffdc7d');path.setAttribute('stroke-width','.38');path.setAttribute('stroke-dasharray','1 .6');path.setAttribute('fill','none');$('route').append(path);
  const el=create('div','ticket target travel',$('dossiers'));el.textContent=target;
  const distance=path.getTotalLength(),duration=reduced.matches||!animate?0:1700,start=performance.now();
  function frame(now){if(!el.isConnected)return;const t=duration?Math.min(1,(now-start)/duration):1;const p=path.getPointAtLength(distance*t);el.style.left=p.x+'%';el.style.top=p.y+'%';if(t<1)requestAnimationFrame(frame);else el.remove()}
  requestAnimationFrame(frame);
 }
}
function render(index,animate=true){
 step=Math.max(0,Math.min(index,replay.length-1));const stage=replay[step];
 $('headline').textContent=stage.title;$('writers').textContent=countWriters(stage)+' / 5 writers · 6 places';
 $('gate').textContent=stage.gate;$('verdict').textContent=stage.verdict??'No verdict yet';
 $('counter').textContent='Step '+(step+1)+' / '+replay.length;$('prev').disabled=step===0;$('next').disabled=step===replay.length-1;
 $('stage-title').textContent=stage.title;$('stage-note').textContent=stage.note;
 $('stage-status').textContent=stage.merged?'✓ Fictional merge recorded':'● Fictional replay';
 $('handoffs').textContent=stage.moves.length?'Handoffs: '+stage.moves.map(m=>'Place '+m.from+' → '+(m.to==='gate'?'Final gate':'Place '+m.to)).join(' · '):'No transfer in this step.';
 stage.agents.forEach((a,i)=>{
  const p=places[i],c=cruxCharacters[i],bench=benches[i],actor=actors[i],ticket=tickets[i],card=cards[i];
  bench.el.dataset.role=a.role;bench.badge.textContent=a.role;bench.model.textContent=a.model?a.model+'*':'Place '+a.place;bench.model.title=a.model?'Model requested, not confirmed':'Idle';
  actor.src='./actors/'+cruxFrame(i,a.role==='Idle'?'sit-0':(a.role==='Implementing'||a.role==='Fixing')?'build-0':a.role==='Planning'?'write-0':'stand')+'.png';
  actor.style.left=(a.role==='Idle'?13+i*3:p.x)+'%';actor.style.top=(a.role==='Idle'?79:p.y)+'%';
  ticket.hidden=!a.ticket;ticket.classList.toggle('target',a.ticket===target);ticket.textContent=a.ticket??'';
  card.name.textContent='Place '+a.place+' · '+c.name;card.name.style.color=c.color;card.role.textContent=a.role+(a.model?' · '+a.model+'*':'');card.subject.textContent=a.ticket??'Available';
 });
 moveDossiers(stage.moves,animate);
}
function pause(){clearInterval(timer);timer=null;$('play').textContent='▶ Play';$('play').setAttribute('aria-pressed','false')}
function play(){if(timer){pause();return}if(step===replay.length-1)render(0);$('play').textContent='Ⅱ Pause';$('play').setAttribute('aria-pressed','true');timer=setInterval(()=>{if(step===replay.length-1){pause();return}render(step+1)},3600)}
$('prev').addEventListener('click',()=>{pause();render(step-1,false)});$('next').addEventListener('click',()=>{pause();render(step+1)});$('restart').addEventListener('click',()=>{pause();render(0,false)});$('play').addEventListener('click',play);
const initial=Number(new URLSearchParams(location.search).get('step')||1);render(Number.isInteger(initial)?initial-1:0,false);
