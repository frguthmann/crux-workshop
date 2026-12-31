// Bundle the fictional replay only. No server, npm packages or network required.
import {readFileSync,writeFileSync} from 'node:fs';
import {files} from '../site/flexible-assets.mjs';
const read=path=>readFileSync(new URL('../site/'+path,import.meta.url));
const data=(mime,bytes)=>'data:'+mime+';base64,'+bytes.toString('base64');
const art=Object.fromEntries(files.map(path=>[path,data('image/'+path.split('.').pop(),read(path))]));
const modules=new Set(['flexible-layout','flexible-room','flexible-motion','flexible-assets','flexible-demo-model','handoff-art','crux-characters']);
function inline(name){
  const source=read(name+'.mjs').toString().replace(/from '\.\/(.+?)\.mjs'/g,(_,dependency)=>{
    if(!modules.has(dependency))throw new Error('Unexpected dependency: '+dependency);
    return "from '"+inline(dependency)+"'";
  });
  return data('text/javascript',Buffer.from(source));
}
const html=read('flexible-demo.html').toString()
  .replace('<link rel="stylesheet" href="./flexible-demo.css">','<style>'+read('flexible-demo.css')+'</style>')
  .replace('<script type="module" src="./flexible-demo.mjs"></script>',()=>
    '<script>globalThis.workshopArt='+JSON.stringify(art)+'</script>\n'+
    '<script type="module" src="'+inline('flexible-demo')+'"></script>');
writeFileSync(process.argv[2]??'Crux-Workshop.html',html);
