// Final review captures. Serial, headless, existing run.mjs only.
import {spawnSync} from 'node:child_process'
const run=(mode,o)=>{const r=spawnSync('node',['--no-warnings','run.mjs',mode,JSON.stringify(o)],{stdio:'inherit'});if(r.status)process.exit(r.status)}
const base='../runs/v18-stage04b-final/',shots=[]
for(const [concept,ts] of Object.entries({expanse:[6,70,330],through:[4,110,400],landscape:[12,90,300]}))for(const t of ts)shots.push({concept,name:concept+'-'+t,t})
run('stills',{out:base+'stills',open:{w:5760,h:1080},shots})
// Each treatment added in turn at one pose. Camera and membership are identical.
const flat={tone:0,fall:0,env:0,grow:1,gain:1.1},ladder=[['neutral',{}],['colour',{tone:1}],['distance',{fall:1.4,gain:2}],['environment',{env:.95,gain:2.8}],['scale',{grow:10}]]
let style=flat;const steps=ladder.map(([name,add])=>({concept:'through',name:'ladder-'+name,t:110,frame:{style:style={...style,...add}}}))
run('stills',{out:base+'ladder',open:{w:3840,h:720},shots:steps})
const pairs=[];for(const context of [false,true])for(const [concept,t] of [['expanse',2],['through',200]])pairs.push({concept,name:concept+'-'+context,t,open:{w:3840,h:720,context}})
run('stills',{out:base+'context',shots:pairs})
run('checks',{out:base+'checks'})
run('motion',{out:base+'motion',concept:'through',open:{w:3840,h:720},from:0,step:1/30,count:2101})
run('motion',{out:base+'overview',concept:'through',open:{w:3840,h:720},from:0,step:8/30,count:1801})
