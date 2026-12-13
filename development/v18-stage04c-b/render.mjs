// Final review captures. Serial and headless.
import {spawnSync} from 'node:child_process'
const run=o=>{const r=spawnSync('node',['--no-warnings','run.mjs','x',JSON.stringify(o)],{stdio:'inherit'});if(r.status)process.exit(r.status)}
const R='../runs/v18-stage04c-b/',png='image/png'
const times=[8,24,36,48,60,110,240,420]
run({out:R+'stills',jobs:[
 {open:{},shots:[...times.map(t=>({name:'refined-'+t,t,type:png})),
  ...['modest','off'].flatMap(look=>[8,60,240].map(t=>({name:look+'-'+t,t,look,type:png})))]},
 {open:{population:'original',camera:'original'},shots:[0,4,...times].map(t=>({name:'original-'+t,t,type:png}))}]})
const open={w:3840,h:720}
run({out:R+'video',jobs:[{open,motion:{name:'approach',from:0,step:1/30,count:2701}}]})
run({out:R+'video',jobs:[{open,motion:{name:'overview',from:0,step:8/30,count:1801}}]})
