export function createArchive(map){
 const add=(name,at,w,h,body)=>{
  const e=map.ownerDocument.createElement('span');
  e.className='archive-art '+name;e.setAttribute('aria-hidden','true');
  Object.assign(e.style,{left:at[0]+'%',top:at[1]+'%',width:w+'%',height:h+'%'});
  e.innerHTML=body;map.append(e);return e;
 };
 const cabinet=add('archive-cabinet',[88.1,81],4.65,5.1,
 '<svg viewBox="0 0 74 53"><path d="M5 11h65l-2 36-8 5H8L3 45z" fill="#192743"/><path d="M7 17h60l-3 29-8 4H12L7 44z" fill="#557598" stroke="#1b2c47" stroke-width="2"/><path d="M7 16h60L60 5H15z" fill="#243550" stroke="#7395b8" stroke-width="2"/><path d="M17 10h40l3 5H15z" fill="#142137"/><path d="M27 29h21v7H27z" fill="#182d49" stroke="#7798aa"/><path d="M31 32h12" stroke="#e0b66f" stroke-width="2"/><path d="M10 19h53" stroke="#a2c2d9" stroke-width="2"/></svg>');
 const terminal=add('archive-terminal',[91,76.4],3.05,3.8,
 '<svg viewBox="0 0 60 40"><path d="M10 4h47l-7 32H1z" fill="#1b3341" stroke="#8bbcaf" stroke-width="2"/><path d="M14 13h31M11 19h28" stroke="#94e9c2" stroke-width="2"/><path d="M9 29h35" stroke="#415d64" stroke-width="5"/><path class="archive-progress" stroke="#b6ffd7" stroke-width="4" d="M9 29h35"/></svg>');
 const keyboard=add('archive-keys',[90.15,80.25],3.05,1.72,
 '<svg viewBox="0 0 74 28"><path d="M12 5h60l-6 20H2z" fill="#243756" stroke="#132238" stroke-width="2"/><path d="M14 7h53l-5 14H7z" fill="#7e98b7"/><path d="M17 10h45m-48 4h46m-49 4h27" stroke="#334764" stroke-width="2" stroke-dasharray="3 2"/></svg>');
 keyboard.hidden=false;
 terminal.hidden=true;
 let started=null;
 return {reset(){started=null;terminal.hidden=true;},draw(now,active,ready,reduced){
  terminal.hidden=!active||!ready;
  cabinet.classList.toggle('classified',active==='filed');
  if(!active)return {done:true};
  if(active==='filed')return {done:true};
  if(!ready)return {done:false};
  if(started===null)started=now;
  const u=reduced?1:Math.min(1,Math.max(0,now-started)/1700);
  terminal.style.setProperty('--backup-progress',u);
  return {done:u>=1};
 }};
}
