const acces = [
 ["Haut-de-forme", '<path fill="#191a32" d="M56 19l3-6V-7l19-7 26 6-1 24 11 2 2 5-18 7-35-3-14-4z"/><path fill="#423452" d="M63 16V-5l15-5 22 5-2 23-22 4z"/><path fill="#78627e" d="M65-5l13-5 20 4-20 4z"/><path fill="#c490ba" d="M63 12l15 4 21-4-1 6-20 4-15-4z"/><path fill="#665074" d="M54 21l8-2 18 5 23-5 8 2-13 6-32-2z"/>'],
 ["Casquette", '<path fill="#172d50" d="M47 25l2-11 13-10 20-2 15 7 11 13h8v6H51z"/><path fill="#568bdd" d="M51 23l1-8 12-9 16-2 16 7 5 10 12 2v2H53z"/><path fill="#243f78" d="M69 4l10 1 11 7 3 6-7-1-5-7-8-3z"/><path fill="#c6dfef" d="M55 15l4-5 11-2-2 3z"/>'],
 ["Lunettes", '<g fill="none" stroke="#382951" stroke-width="4"><circle cx="75" cy="38" r="13"/><ellipse cx="106" cy="35" rx="8" ry="11"/><path d="M55 32l11 1m21 0q6-5 11-1"/></g><g fill="none" stroke="#d7a8ef" stroke-width="2"><circle cx="75" cy="38" r="13"/><ellipse cx="106" cy="35" rx="8" ry="11"/></g><path stroke="#eff0fc" stroke-width="2" d="M67 36l4-5m30 3l3-4"/>'],
 ["Bandeau", '<path fill="#613751" d="M50 23l20-13 30 6 7 11-20-5-21 1-15 8-7-4-9 4 5-10-8-6 15 2z"/><path fill="#e788a0" d="M51 24l20-12 28 6 5 7-18-5-20 1-15 8-6-4-6 3 3-7-5-4 9 2z"/>'],
 ["Casque", '<path fill="#233047" d="M50 24v-8l9-10 15-3 15 1 14 9 5 11 10 2v6H47v-6z"/><path fill="#ffdb7e" d="M53 24v-8l8-8 13-3 14 1 13 9 4 10 10 3v2H50v-3z"/><path fill="#af763c" d="M71 27V12l4-7h4l-3 8v14m14 0-3-15 2-4 4 8 3 11z"/><path fill="#ffe9ad" d="M53 27h57v2H53z"/>'],
 ["Sacoche", '<path fill="none" stroke="#2b344b" stroke-width="8" d="M76 58L60 79l-9 5"/><path fill="none" stroke="#7abcca" stroke-width="5" d="M76 58L60 79l-9 5"/><path fill="#203545" d="M38 78h23l6 7v15l-6 5H42l-6-6V82z"/><path fill="#5393aa" d="M40 80h20l5 6v12l-5 4H43l-5-5V83z"/><path fill="#aed4dd" d="M40 83h20v7H40z"/><path fill="#f3d37e" d="M48 89h7v5h-7z"/>']
];
export function accessory(i){
 const [label,body]=acces[i];
 return '<svg class="costume" viewBox="0 0 128 120" aria-hidden="true" focusable="false" data-accessoire="'+label+'">'+body+'</svg>';
}
const marks={
 plan:['13.7,46.6','plan-fx','<svg viewBox="0 0 96 50"><g class="page"><path fill="#324666" d="M22 18h47l-6 28H13z"/><path fill="#f3e7ae" d="M24 20h42l-6 24H16z"/><path d="M27 27h27m-30 5h36m-38 5h31m-33 5h29" fill="none" stroke="#775968" stroke-width="2.5" class="ink"/></g></svg>'],
 bench2:['40.1,47.9','bench-fx','<svg viewBox="0 0 96 58"><path d="M14 37h67l4 10-10 6H14l-6-6z" fill="#243b63"/><g class="gear"><path fill="#e7a869" d="M35 10h8v8l5 3 8-4 4 7-7 4v7l6 5-5 7-7-5-5 3v8h-8v-8l-6-3-7 5-5-7 6-4v-7l-6-5 5-7 7 4 6-3zm4 15a9 9 0 1 0 0 18 9 9 0 0 0 0-18"/><circle cx="39" cy="34" r="3" fill="#f9dda0"/></g><g class="piece"><path fill="#9dbcd9" d="M64 31h16v13H64z"/><path fill="#67779d" d="M64 37h16v7H64z"/><path stroke="#deedff" d="M68 34h10"/></g><g class="spark" fill="#ffdf91"><path d="M70 12h3v11h-3zM65 16h13v3H65zm14 12h4v4h-4zM61 6h4v5h-4z"/></g></svg>'],
 spec:['68.4,41.45','scan-fx','<svg viewBox="0 0 64 40"><path fill="#133b3d" d="M0 0h64v40H0z"/><path d="M2 9h60M2 18h60M2 27h60M12 2v36m12-36v36m12-36v36m12-36v36" stroke="#286763" fill="none"/><g class="wire" fill="none" stroke="#b6ffab" stroke-width="1.7"><path d="M8 16l13-8 22 1 11 9v9l-12 6H22L8 25zM21 8l7 10v10l-6 5m21-24-6 10v10l5 4M8 16l14 3 15 0 17-1M8 25l14 3h15l17-1"/><circle cx="32" cy="21" r="4"/></g><path class="scan-line" stroke="#e4ffe9" stroke-width="2" d="M6 1v39"/></svg>'],
 rules:['79.6,41.45','scan-fx rules-fx','<svg viewBox="0 0 64 40"><path fill="#173844" d="M0 0h64v40H0z"/><path d="M4 10h56M4 20h56M4 30h56" stroke="#2b646d" fill="none"/><g fill="none" stroke="#a9fee2" stroke-width="2" class="wire"><path d="M19 11h30v20H19zM19 11l-6 5v16l6-1m30 0-6 5H13m9-14h20"/><circle cx="28" cy="22" r="6"/><path d="M33 26l6 5"/></g><path class="scan-line" stroke="#e5ffeb" stroke-width="2" d="M6 1v39"/></svg>'],
 'spec-input':['64,46.05','review-input',''],
 'rules-input':['75.2,46.05','review-input',''],
 'stamp-desk':['90.8,46.05','stamp-desk','<svg viewBox="0 0 78 66"><defs><linearGradient id="stamp-steel" x2="0" y2="1"><stop stop-color="#647da7"/><stop offset="1" stop-color="#98b9ec"/></linearGradient></defs><path fill="#344363" d="M11 1h55v25H11z"/><path fill="#293d62" d="M10 19h58v6H10z"/><path fill="url(#stamp-steel)" d="M9 25h59l6 34H5z"/><path d="M6 57h67" stroke="#cbddf6" stroke-width="2"/></svg>'],
 'stamp-machine':['90.8,46.05','stamp-machine','<svg viewBox="0 0 78 66"><path class="stamp-arm" fill="none" stroke="#324854" stroke-width="12" stroke-linecap="round"/><path class="stamp-skin" fill="none" stroke="#a9d8a4" stroke-width="8" stroke-linecap="round"/><g class="real-stamp"><ellipse cx="46" cy="50" rx="20" ry="3" fill="#222e49" opacity=".65"/><path d="M27 48h37l-4-10H32z" fill="#381e32"/><path d="M29 45h32l-4-7H33z" fill="#ca5a5a"/><path d="M40 23h10v17H40z" fill="#532338"/><path d="M42 25h4v11h-4z" fill="#ee7774"/><circle cx="45" cy="18" r="13" fill="#452335"/><circle cx="45" cy="18" r="10.5" fill="#c24245"/><path d="M36 17q2-9 12-7" fill="none" stroke="#ee9a85" stroke-width="3"/><g class="stamp-fingers" fill="#a9d8a4" stroke="#304753" stroke-width="1.5"><path d="M38 9q-5 0-5 6l3 5q2 3 6 1 4-2 2-5l-4-1 4-1 4 2q2-1 0-4l-3-3z"/><path d="M44 21l5 1q2 2 0 4l-6-1q-2-2 1-4z"/></g></g></svg>']

};
const input='<svg viewBox="0 0 124 48"><path d="M17 25h75l7 16H11z" fill="#222e49" stroke="#142238" stroke-width="2"/><path d="M20 26h70l5 11H15z" fill="#a3b4d7"/><path d="M24 28h62m-64 4h66m-69 4h49" stroke="#475778" stroke-dasharray="3 2" stroke-width="2"/><path d="M106 36q1-8 7-7t7 7v4h-14z" fill="#9ebad9" stroke="#202a43" stroke-width="2"/><path d="M113 31v3" stroke="#6b90ac"/><path class="keys-live" d="M47 29h7m6 3h7m-33 0h8m27-4h5" stroke="#9effd2" stroke-width="2"/></svg>';
export function buildTheatre(parent){
 const table=new Map();
 for(const [role,[xy,cls,shape]] of Object.entries(marks)){
  const [x,y]=xy.split(',');
  const el=document.createElement('span');
  el.className='deskfx '+cls;el.style.left=x+'%';el.style.top=y+'%';el.innerHTML=role.endsWith('-input')?input:shape;if(role==='stamp-machine')el.id=role;
  parent.append(el);table.set(role,el);
 }
 return table;
}
