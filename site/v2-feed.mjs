import {readFeed,followFeed} from './live-feed.mjs';
import {createProjection} from './v2-state.mjs';

// One subscription per visible page. Cancel overlapping reads so an old
// failure cannot invalidate a newer stream event.
export function watchWorkshop(render){
  const projection=createProjection();
  let stop,request,timer,lastEvent=0,revision=0,resync=true;
  function draw(){
    const view=projection.view(Date.now());
    render({...view,resync});
  }
  function accept(raw){
    const accepted=projection.accept(raw);
    draw();
    resync=!accepted;
    return accepted;
  }
  function cancel(){
    request?.abort();
    request=null;
  }
  async function refresh(){
    if(document.hidden||request)return;
    const call=request=new AbortController();
    const timeout=setTimeout(()=>call.abort(),9000);
    try{
      const data=await readFeed(call.signal);
      if(call===request)accept(data);
    }catch{
      if(call===request){projection.disconnect();draw();}
    }finally{
      clearTimeout(timeout);
      if(call===request)request=null;
    }
  }
  function connect(){
    stop?.();
    cancel();
    clearInterval(timer);
    const current=++revision;
    resync=true;
    if(document.hidden)return;
    draw();
    refresh();
    stop=followFeed(raw=>{
      if(current!==revision)return;
      if(accept(raw)){cancel();lastEvent=Date.now();}
    },()=>{
      if(current!==revision)return;
      // A server or browser may block EventSource but allow regular GETs.
      resync=true;
      lastEvent=0;
      refresh();
    });
    timer=setInterval(()=>{
      draw();
      if(Date.now()-lastEvent>=30000)refresh();
    },15000);
  }
  document.addEventListener('visibilitychange',connect);
  connect();
  return refresh;
}
