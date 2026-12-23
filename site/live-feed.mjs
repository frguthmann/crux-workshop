// The live state of the loop. Its script writes one JSON text there, at each step. A text rather than
// an object, because Firebase drops empty lists and nulls, which mean something in this state.
export const FEED_URL='https://crux-workshop-default-rtdb.europe-west1.firebasedatabase.app/live.json';
const parse=value=>value===null?null:JSON.parse(value);
/** Reads the state once. Null when nothing was ever published. */
export async function readFeed(signal){
 const r=await fetch(FEED_URL,{cache:'no-store',signal,headers:{accept:'application/json'},redirect:'follow'});
 if(!r.ok)throw Error('http');
 return parse(await r.json());
}
/** Receives the state as soon as it changes. The browser reconnects by itself. Returns what stops it. */
export function followFeed(onState,onError){
 if(typeof EventSource==='undefined')return ()=>{};
 const source=new EventSource(FEED_URL);
 source.addEventListener('put',event=>{
  let state;
  try{const {path,data}=JSON.parse(event.data);if(path!=='/')return;state=parse(data);}catch{onError();return;}
  onState(state);
 });
 source.addEventListener('error',onError);
 source.addEventListener('cancel',()=>{source.close();onError();});
 return ()=>source.close();
}
