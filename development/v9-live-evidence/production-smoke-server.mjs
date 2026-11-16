import { createServer } from 'node:http';
import { readFileSync, statSync } from 'node:fs';
import { resolve, extname } from 'node:path';
const root=resolve('artifacts/v9-live/stage/dist');
const cases=JSON.parse(readFileSync('development/v9-live-evidence/native-smoke-fixtures.json','utf8'));
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.wasm':'application/wasm','.jpg':'image/jpeg','.png':'image/png','.bin':'application/octet-stream','.glb':'model/gltf-binary'};
createServer((req,res)=>{try{
 const url=new URL(req.url,'http://127.0.0.1:5198');
 if(url.pathname==='/seed'){
  const sample=cases.find(x=>x.name===url.searchParams.get('case'));if(!sample)throw Error('Unknown fixture');
  res.setHeader('Content-Type','text/html');res.end(`<script>localStorage.setItem('the-reach:journey:v1','isolated-browser-v8-sentinel');localStorage.setItem('the-reach:journey:v9',${JSON.stringify(JSON.stringify(sample.state))});location.replace('/index.html?reach=1&lang=en');</script>`);return;
 }
 if(url.pathname==='/review') {res.setHeader('Content-Type','text/html');res.end(cases.map(x=>`<p><a href='/seed?case=${x.name}'>${x.name}</a></p>`).join(''));return;}
 const path=resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
 if(!path.startsWith(root+'\\')||!statSync(path).isFile())throw Error('Not found');
 res.setHeader('Content-Type',mime[extname(path)]??'application/octet-stream');res.end(readFileSync(path));
 }catch(e){res.statusCode=404;res.end(String(e));}
}).listen(5198,'127.0.0.1',()=>console.log('Unmodified V9 production smoke: http://127.0.0.1:5198/review'));
