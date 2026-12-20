import assert from 'node:assert/strict';
import fs from 'node:fs';
import { join, resolve } from 'node:path';
import vm from 'node:vm';
import { spawn, execFileSync } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

const base=resolve(import.meta.dirname,'../../artifacts/reach-soak-01');
const exe=join(import.meta.dirname,'bin/Release/net10.0-windows/SoakWatch.exe');
const root=fs.mkdtempSync(join(base,'test-'));
let now=100000, events=[];
const message=(kind,data,display=null)=>events.push({kind,data,display,lost:0});
const displays=[{id:'left',w:3840,h:2160,dpi:144,primary:false},
  {id:'centre',w:2560,h:1440,dpi:96,primary:true},{id:'right',w:1920,h:1080,dpi:96,primary:false}];
message('layout',{displays});
const source=fs.readFileSync(resolve(import.meta.dirname,'../../Diagnostics/soak.js'),'utf8');
const stops=[{id:'earth',label:'Earth'},{id:'moon',label:'Moon'}];
stops.length=259;
const engine={width:100,height:50,renderer:{domElement:{width:100,height:50},info:{render:{calls:12,triangles:16}}}};
const camera={position:{toArray:()=>[now,0,0]},quaternion:{toArray:()=>[0,0,0,1]}};
let state={destinationId:'earth',routeIndex:0,direction:'outbound',odometer:{roundTrips:0},
  phase:{kind:'dwell',elapsed:1,duration:20}};
const web=displays.map(({id,primary},i)=>{
  message('mapping',{renderer:900+i},id);
  const handlers={};
  const context={addEventListener:(key,fn)=>handlers[key]=fn,location:{origin:'https://reach.example'},
    performance:{now:()=>now},Date:{now:()=>Math.floor(now)},document:{visibilityState:'visible'},devicePixelRatio:1,
    chrome:{webview:{postMessage:d=>message('web',d,id),addEventListener:()=>{}}}};
  context.window=context.top=context;
  vm.runInNewContext(source,context);
  return {record:context.__reachSoak,handlers,primary};
});
const send=web[1].record;
send('restore',state,true,stops);
send('checkpoint',state,true);
const hud={phase:'DEPART',destinationId:'earth',secondsLeft:19};
const director={capture:()=>state,countdown:hud};
const sync={sentSequence:0};
const shared={...hud,sequence:0};
const start=performance.now();
for(let i=0;i<3001;i++){
  now+=1000/30;
  if(i===450){
    state={...state,phase:{kind:'departure',nextId:'moon',elapsed:0,duration:10}};
    send('checkpoint',state,true);
    hud.phase='CRUISE'; hud.destinationId='moon';
  }
  if(i===750){
    state={...state,destinationId:'moon',routeIndex:1,phase:{kind:'cruise',elapsed:0,duration:40}};
    send('checkpoint',state,true);
    hud.phase='NEXT';
  }
  if(i===1950){
    state={...state,phase:{kind:'demonstration',elapsed:0,duration:60}};
    send('checkpoint',state,true);
    hud.phase='DEPART';
  }
  state.phase.elapsed+=1/30;
  hud.secondsLeft=state.phase.duration-state.phase.elapsed;
  Object.assign(shared,hud,{sequence:i});
  if (i>900 && i<1150) shared.destinationId='mismatch';
  sync.sentSequence=i;
  for(const page of web) page.record('frame',page.primary?director:null,page.primary?null:shared,sync,engine,camera,null);
}
const timing=(performance.now()-start)/9003;
assert(!events.some(m=>m.data.event==='observerError'));
assert(events.filter(m=>m.data.event==='beat').length<70);
for (let i=0;i<100;i++) web[1].handlers.error({lineno:21,error:new Error()});
web[0].handlers.webglcontextlost({});
send('checkpoint',state,false);
message('processFailed','RenderProcessExited','right');
for (let i=0;i<200;i++) message('web',{event:'test',i,at:now},'centre');
function prepare(dir){
  fs.mkdirSync(dir);
  fs.writeFileSync(join(dir,'metadata.json'),'{}');
  fs.writeFileSync(join(dir,'events.txt'),events.map(e=>JSON.stringify(e)).join('\n'));
}
function report(dir) {
  execFileSync(process.execPath,[join(import.meta.dirname,'report.mjs'),dir]);
  return JSON.parse(fs.readFileSync(join(dir,'summary.json')));
}
async function launch(name,guard) {
  const dir=join(root,name);
  prepare(dir);
  const p=spawn(exe,[dir,String(guard),'fixture'],{windowsHide:true});
  const exited=new Promise(r=>p.on('exit',r));
  const states=new Set();
  for(let i=0;i<350;i++){
    try { states.add(JSON.parse(fs.readFileSync(join(dir,'status.json'))).state); } catch {}
    if(states.has('unexpected termination') || states.has('failed')) break;
    await sleep(100);
  }
  fs.writeFileSync(join(dir,'stop'),'');
  const code=await exited;
  const summary=report(dir);
  return {dir,states,code,summary};
}
const normal=await launch('simulated',10000000);
const {summary:s,dir,states}=normal;
console.log({root,states,code:normal.code,errors:s.errors,segments:s.segments,processes:s.processes,findings:s.missing});
const files=fs.readdirSync(dir).filter(f=>f.endsWith('.jsonl')).sort();
const rows=files.flatMap(f=>fs.readFileSync(join(dir,f),'utf8').trim().split('\n').map(JSON.parse));
assert(states.has('armed') && states.has('active') && states.has('unexpected termination'));
assert.equal(normal.code,0);
assert.equal(s.status.state,'stopped by owner');
assert.equal(s.verdict,'FAIL');
assert.equal(s.runs[0].code,7);
assert.equal(s.errors,100);
assert.deepEqual(s.diagnostics,{native:0,javascript:100});
assert.equal(s.losses,1);
assert(s.sync>0);
assert(!s.missing.includes('invalid'));
assert.equal(s.crashes,1);
assert.equal(s.failedWrites,1);
assert.equal(s.completedLegs,1);
assert.equal(s.transitions,3);
assert.equal(s.history[2].legDuration,50);
assert.equal(s.displays.length,3);
assert.equal(s.displays[0].heap,null);
assert.equal(s.events.test,200);
assert(s.processes.some(p=>p.role==='renderer' && p.kind==='gone'));
assert(s.resources.privateRAM.mean>0);
assert(s.resources.rendererCPU?.count>0);
assert(s.segments>1 && files.every(f=>fs.statSync(join(dir,f)).size<=32768));
assert(rows.every((r,i)=>r.seq===i+1));
assert(rows.some(r=>r.kind==='rapidRotation'));
assert(rows.some(r=>r.kind==='repeats' && r.data.Count===100 && r.data.Last>=r.data.First));
const disk=await launch('disk',9000000000000);
assert.equal(disk.summary.verdict,'INCONCLUSIVE');
assert.equal(disk.summary.status.state,'failed');
assert(disk.summary.missing.includes('diskGuard'));
{
  // -Hours: the recorder ends by itself, cleanly, without a stop file.
  const dir=join(root,'timed');
  prepare(dir);
  fs.writeFileSync(join(dir,'metadata.json'),JSON.stringify({hours:3/3600}));
  const p=spawn(exe,[dir,'10000000','fixture'],{windowsHide:true});
  const code=await new Promise(r=>p.on('exit',r));
  assert.equal(code,0);
  assert(!fs.existsSync(join(dir,'stop')));
  const timed=report(dir);
  assert.equal(timed.status.state,'stopped at session end');
  assert(!timed.missing.includes('Interrupted session or missing clean stop'));
}
const partial=join(root,'interrupted');
fs.mkdirSync(partial);
const sample=rows.find(x=>x.kind==='sample');
const active=rows.find(x=>x.kind==='active');
fs.writeFileSync(join(partial,'soak-001.jsonl'),[active,sample,sample].map((x,i)=>
  JSON.stringify({...x,seq:i+1,t:1000+i*20000,session:'interrupted'})).join('\n')+'\n{"truncated"');
const interrupted=report(partial);
assert.equal(interrupted.verdict,'INCONCLUSIVE');
assert(interrupted.missing.includes('Resource sample gap'));
assert(interrupted.missing.includes('Malformed or truncated telemetry'));
// Missing evidence alone cannot prove a stall. Reproduce a mapped, live
// renderer with both a missed heartbeat and a continuing error burst.
for (const corroborated of [false,true]) {
  const name=corroborated?'confirmed':'missing', folder=join(root,name);
  fs.mkdirSync(folder);
  const msg=(kind,data)=>({kind:'host',data:{msg:{kind,display:'left',data}}});
  const a={...active,data:{...active.data,start:1,pid:101}};
  const live={kind:'sample',data:{sample:{tree:[[101,1],[102,1]]}}};
  const errors={kind:'repeats',data:{First:10000,Last:41000,Count:30,
    Example:msg('web',{event:'error'}).data}};
  const input=[[0,{kind:'start',data:{metadata:{release:{value:'fixture build'}}}}],[1,a],
    [2,msg('mapping',{renderer:102})],[3,msg('web',{event:'beat',frames:5,seq:5})],
    [16000,{kind:'missing',data:'left'}],[21000,live],[26000,live],[31000,live],[36000,live]];
  if (corroborated) input.push([42000,errors]);
  fs.writeFileSync(join(folder,'soak-001.jsonl'),input.map(([t,row],i)=>
    JSON.stringify({...row,t,session:name,seq:i+1})).join('\n')+'\n');
  const result=report(folder);
  assert.equal(result.build,'fixture build');
  assert.equal(result.verdict,corroborated?'FAIL':'INCONCLUSIVE');
  assert.equal(result.failures.includes('Sustained renderer stall with recurring exceptions'),corroborated);
}
const receipt={screens:rows[0].data.screens,simulatedFrameCallbackUs:timing*1000,
  segments:s.segments,bytes:s.bytes,events:s.events,states:[...states],summary:s.verdict,
  guard:disk.summary.verdict,interruption:interrupted.verdict,resources:s.resources};
fs.writeFileSync(join(root,'receipt.json'),JSON.stringify(receipt,null,2));
console.log('PASS',receipt.screens,timing*1000,'us',s.resources.samplerMs);
