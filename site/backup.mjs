/** Scenic backup animation. Independent of the ticket, application clocks and model. */
export const BACKUP_MS = 4920;
const route = [
 [0,60,80],[430,60,90],[1250,94.5,90],[1730,96.25,63.4],[2040,96.25,63.4],
 [2220,96.25,73.5],[2510,96.25,73.5],[2850,88.3,84],[3475,88.3,84],
 [3670,88.3,90],[4350,60,90],[4920,60,80]
];
const clamp = (x,lo=0,hi=1) => Math.max(lo,Math.min(hi,x));
export function sampleBackup(elapsed) {
 const t=clamp(Number.isFinite(elapsed)?elapsed:0,0,BACKUP_MS);
 let i=1;
 while(i<route.length-1&&t>=route[i][0])i++;
 const a=route[i-1],b=route[i],u=(t-a[0])/(b[0]-a[0]);
 const west=t>=2510;
 const scale=t<1250?1:t<1730?1-.37*clamp((t-1250)/310):t<2510?.63:.63+.37*clamp((t-2510)/340);
 // Facing stays steady on the vertical route: the cart is a three-quarter side view.
 const scanning=(t>=1730&&t<2040)||(t>=2220&&t<2510);
 const transfer=clamp((t-2920)/515);
 const unloading=t>=2920&&t<3435;
 const cargo=t>=2200&&t<3435;
 return {x:a[1]+(b[1]-a[1])*u,y:a[2]+(b[2]-a[2])*u,west,scale,scanning,transfer,unloading,cargo,
   scanY:scanning?(t-(t>=2220?2220:1730))/300:0,done:t>=BACKUP_MS,
   door:Math.min(clamp((t-30)/180),clamp((BACKUP_MS-t)/160))};
}
const cartSVG = `<svg viewBox="0 0 143 84" width="100%" aria-hidden="true">
 <ellipse cx="70" cy="73" rx="59" ry="7" fill="#121b35" opacity=".55"/>
 <path d="M12 52l9-21 26-8 12-15 35 1 11 8 4 15 21 3 6 9v20l-12 9H15l-9-8V55z" fill="#14263d"/>
 <path d="M93 39l35-5 5 6v18l-37 11z" fill="#477776"/>
 <path d="M94 37l27-7 11 5-33 10z" fill="#92d1a5"/>
 <path d="M101 40l23-7 5 3-27 8z" fill="#344b66"/>
 <path d="M99 48l33-8v13l-35 11z" fill="#629e8e"/>
 <path d="M102 54l28-7v6l-28 8z" fill="#82c5a1"/>
 <path d="M20 49l14-20 21-4 3-13 34 1 9 8 5 22-12 16z" fill="#77ae9a"/>
 <path d="M35 31l9 1 6 14H24z" fill="#466a78"/>
 <path d="M57 15l4-7 33 2 14 9-12 5-39-5z" fill="#d2ebbb"/>
 <path d="M61 9l32 1 11 7-10 2-36-5z" fill="#a5dba7"/>
 <path d="M56 19l37 4 8 18-46-2z" fill="#2a455b" stroke="#1b3044" stroke-width="2"/>
 <path d="M93 24l9-4 6 21-8 1z" fill="#486982"/>
 <!-- Mint gecko driver: eyes, lavender facets, pale muzzle and steering paw. -->
 <path d="M68 29l5-6 10-1 7 3 3 8-2 6-16 1-7-4z" fill="#16293a"/>
 <path d="M70 29l4-5 8-1 8 4 1 7-4 3-12 1-5-3z" fill="#9be3ad"/>
 <path d="M74 25l5-1 3 1-2 4z" fill="#bd8fd4"/>
 <path d="M87 26l3 2-1 3-3-3z" fill="#a980c0"/>
 <path d="M73 33l8 1 9-1 1 3-7 3-8-1z" fill="#eadaac"/>
 <path d="M72 30l4-2 3 2-1 4h-3l-2-2zm12 0l2-2 3 1v3l-3 1z" fill="#493341"/>
 <path d="M73 29h2v2h-2zm12 0h2v1h-2z" fill="#f3c06b"/>
 <path d="M68 36l4-4 4 0 1 2-2 3-5 1z" fill="#8bd6a7"/>
 <path d="M58 25l4-2 2 14-6-1z" fill="#759fa5" opacity=".8"/>
 <path d="M19 48l8-6 31 1 37 4-5 12-20 9-52-5-7-5z" fill="#a6d9aa"/>
 <path d="M10 55l9-7 36 2 12 6-3 12-52-4z" fill="#6ba28c"/>
 <path d="M17 53l16 1v9l-16-2zm31 2l12 1v10l-13-2z" fill="#263951"/>
 <path d="M19 55l12 1v5l-12-1zm31 2h8v6l-8-1z" fill="#ffe49f"/>
 <path d="M33 59l11 1v4l-11-1z" fill="#376164"/>
 <path d="M68 54l27-7v12l-27 9z" fill="#508d83"/>
 <path d="M81 52l7-1v2l-7 2z" fill="#295167"/>
 <g fill="#182739" stroke="#111d31" stroke-width="2"><ellipse cx="37" cy="69" rx="9" ry="11"/><ellipse cx="86" cy="69" rx="11" ry="12"/><ellipse cx="121" cy="62" rx="9" ry="11"/></g>
 <g fill="#7083a2" stroke="#435575" stroke-width="2"><ellipse cx="38" cy="69" rx="4" ry="6"/><ellipse cx="87" cy="69" rx="5" ry="7"/><ellipse cx="122" cy="62" rx="4" ry="6"/></g>
 <g class="backup-onboard"><path d="M104 39l12-3 7 2v8l-13 4-6-2z" fill="#20354b" stroke="#142538" stroke-width="1"/><path d="M105 40l7-2 9 1v5l-10 3-6-2z" fill="#8cb5cf"/><path d="M108 41l3 1v3l-3-1zm5 1l2-1v3l-2 1z" fill="#eace85"/></g>
 <path d="M49 10h8v3l-8 2z" fill="#fac976"/>
 </svg>`;
const discSVG = `<svg viewBox="0 0 42 36" width="100%" aria-hidden="true"><path d="M5 10l23-5 10 5v17l-23 5-10-6z" fill="#253952" stroke="#142339" stroke-width="2"/><path d="M7 11l20-4 9 4v13l-21 5-8-5z" fill="#7faec5"/><path d="M10 14l18-4 6 2v3l-18 4z" fill="#c6e8df"/><path d="M20 21l3-1v5l-3 1zm5-1l3-1v5l-3 1zm5-1l3-1v5l-3 1z" fill="#f3d37e"/></svg>`;
const shutterSVG = `<svg viewBox="0 0 160 128" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true"><defs><linearGradient id="backupRollerShade" x2="0" y2="1"><stop stop-color="#303b57"/><stop offset="1" stop-color="#202e49"/></linearGradient><pattern id="backupRollerLines" width="12" height="10" patternUnits="userSpaceOnUse"><path d="M0 0h12v2H0z" fill="#171f39"/><path d="M0 3h12v1H0z" fill="#4a5978" opacity=".65"/></pattern></defs><path d="M0 0h160v125l-8 3H6l-6-3z" fill="url(#backupRollerShade)"/><path d="M3 0h154v120H3z" fill="url(#backupRollerLines)"/><path d="M4 118h152v5H4z" fill="#7c8fa7"/><path d="M62 112h36v5H62z" fill="#1e293e"/><path d="M0 0h3v122H0zm157 0h3v122h-3z" fill="#172438"/></svg>`;
function styled(doc,parent,id,style,svg=''){
 const e=doc.createElement('span');e.dataset.backup=id;e.hidden=true;e.setAttribute('aria-hidden','true');
 e.style.cssText='position:absolute;pointer-events:none;'+style;
 if(svg)e.innerHTML=svg;parent.append(e);return e;
}
export function createBackup(map) {
 const d=map.ownerDocument;
 const door=styled(d,map,'shutter','left:55.5%;top:69.45%;width:10.45%;height:11.85%;z-index:2;transform-origin:top;',shutterSVG);
 const cart=styled(d,map,'cart','width:8.7%;aspect-ratio:143/84;z-index:7;transform:translate(-50%,-92%);',cartSVG);
 const cargoInCab=cart.querySelector('.backup-onboard');
 const scan=styled(d,map,'scanner','width:4.7%;height:.3%;border-radius:1px;z-index:8;background:#afffb4;box-shadow:0 0 4px #a4ffbe,0 0 9px #3fffb6;transform:translate(-100%,-50%);');
 const disc=styled(d,map,'cartridge','width:2.05%;z-index:9;transform:translate(-50%,-50%);',discSVG);
 const signal=styled(d,map,'complete','left:86.93%;top:70.8%;width:.6%;aspect-ratio:1;border-radius:20%;background:#a5ffd1;box-shadow:0 0 6px #5effad;z-index:6;');
 let started=null;
 function hide(){door.hidden=cart.hidden=scan.hidden=disc.hidden=signal.hidden=true;}
 function reset(){started=null;hide();}
 function place(el,x,y){el.style.left=x.toFixed(3)+'%';el.style.top=y.toFixed(3)+'%';}
 function draw(now,active,ready,reduced) {
   if(!active){reset();return {riding:false,done:false};}
   if(started===null&&!ready){hide();return {riding:false,done:false};}
   if(reduced){hide();signal.hidden=false;return {riding:false,done:true};}
   if(started===null)started=now;
   const elapsed=Math.max(0,now-started),p=sampleBackup(elapsed);
   if(p.done){hide();signal.hidden=false;return {riding:false,done:true};}
   door.hidden=p.door===0;door.style.transform='scaleY('+p.door.toFixed(3)+')';
   cart.hidden=false;place(cart,p.x,p.y);
   cart.style.transformOrigin='center bottom';
   cart.style.transform='translate(-50%,-92%) scale('+(p.scale*(p.west?1:-1)).toFixed(3)+','+p.scale.toFixed(3)+')';
   if(cargoInCab)cargoInCab.style.visibility=p.cargo&&!p.unloading?'visible':'hidden';
   scan.hidden=!p.scanning; if(p.scanning)place(scan,p.x-1.5,p.y-3.85+3.0*p.scanY);
   disc.hidden=!p.unloading;
   if(p.unloading){
    const u=p.transfer*p.transfer*(3-2*p.transfer);
    place(disc,86.55+.33*u,81.1-9.85*u);
    disc.style.transform='translate(-50%,-50%) scale('+(1-.46*u).toFixed(3)+')';
   }
   signal.hidden=elapsed<3435;return {riding:true,done:false};
 }
 return {reset,draw};
}
