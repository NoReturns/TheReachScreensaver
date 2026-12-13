// Stage 05B-4C harness. Patches the accepted 05B-4B harness and fixture in memory; their files are only read.
// Usage: node --no-warnings run.mjs x '{"out":"...","jobs":[...]}'
import {readFileSync as read} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const must=(s,x,y)=>{if(s.split(x).length!==2)throw Error('Source boundary changed: '+x);return s.replace(x,()=>y)}
const prior='../v18-stage05b-4b/'
let f=read(prior+'fixture.js','utf8').replaceAll('\r','')
f=must(f,'mid=[...sb].sort((a,b)=>a-b)[raw.length>>1]','mid=raw[0].sbMid')
f=must(f,"clamp((sb[i]/mid)**.4,.55,2.2),axis:.8,env:1}","clamp((sb[i]/mid)**.4,.55,2.2),axis:m.axis??.8,env:1}")
f=must(f,'n:m.kind===0?4:1','n:(m.kind===0?4:1)+(m.dust?10:0)')          // index above 9 marks a dust lane; the shader removes it
f=must(f,'const raw=await (await fetch(\'/\'+set)).json()\n const rows=','let raw=await (await fetch(\'/\'+set)).json();if(thin)raw=raw.filter(m=>Math.abs(m.p[2])<=thin)\n const rows=')
f=must(f,'async function open({set,w=5760,h=1080,n=3})','async function open({set,thin=0,w=5760,h=1080,n=3})')
// Centaurus A: a dust ring in the published disc plane hides the half of the spheroid behind its near side.
f=must(f,' const m=v.layers.members.points.material\n',` const m=v.layers.members.points.material
 let vs=must('varying vec3 vDust;\\n'+m.vertexShader,'vN = env.y;','vDust = vec3(a.z, c.z, step(9., env.y)); vN = env.y - 10.*vDust.z;')
 m.vertexShader=vs
`)
f=must(f," m.fragmentShader=f;m.needsUpdate=true"," f='varying vec3 vDust;\\n'+must(f,'float small = 1.0 - smoothstep(1.5, 5.0, vPx);',`if (vDust.z > .5) {\n   vec2 q = mat2(vDiscInv.xy, vDiscInv.zw)*p; float R = length(q), front = dot(q, vDust.xy);\n   float tear = v3(vec3(q*26., 3.)) *.6 + v3(vec3(q*61., 8.))*.4;\n   float ring = smoothstep(.03, .10, R)*(1. - smoothstep(.30, .50, R + .10*(tear - .5)));\n   float hide = ring*(.55 + .45*tear)*smoothstep(-.22, .16, front)*smoothstep(4., 9., vPx);\n   b *= 1. - .88*hide; col *= mix(vec3(1.), vec3(1.08, .86, .64), hide);\n  }\n  float small = 1.0 - smoothstep(1.5, 5.0, vPx);`)\n m.fragmentShader=f;m.needsUpdate=true")
let s=read(prior+'run.mjs','utf8').replaceAll('\r','')
s=must(s,"process.chdir(fileURLToPath(new URL('.',import.meta.url)))\n",'\n')
s=must(s,"read('fixture.js','utf8'));files.set('/compositions.js'","Buffer.from('"+Buffer.from(f).toString('base64')+"','base64').toString());files.set('/compositions.js'")
s=must(s,"for(const f of ['sheet','filament'])","for(const f of ['sheet'])")
s=must(s,"'reach-v18-05b4b-'","'reach-v18-05b4c-'")
s=must(s,'<title>Stage 05B-4B stills','<title>Stage 05B-4C stills')
s=must(s,"'../runs/v18-stage05b-4b/'","'../runs/v18-stage05b-4c/'")
await import('data:text/javascript;base64,'+Buffer.from(s).toString('base64')).catch(e=>{console.error(String(e.stack).slice(0,900));process.exitCode=1})
