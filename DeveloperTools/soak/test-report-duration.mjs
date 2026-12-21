// Duration and ending rules of report.mjs, on synthetic sessions. No recorder, screensaver or owner state involved.
// node test-report-duration.mjs [path of another report.mjs]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import { join } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const report=process.argv[2] ?? join(import.meta.dirname,'report.mjs');
const root=fs.mkdtempSync(join(os.tmpdir(),'reach-soak-report-'));
const HOUR=3600000, T0=1_800_000_000_000, PID=100;
const screens=[{id:'left',w:3840,h:2160,dpi:144,primary:false},{id:'centre',w:2560,h:1440,dpi:96,primary:true},
  {id:'right',w:1920,h:1080,dpi:96,primary:false}];
const settings={selected:true,active:'1',timeout:'60',secure:'1',idleMs:60000};

// options: hours of playback; end: 'timed' | 'owner' | 'none'; exit: {code,normal}; silentFrom: {display: ms};
// hole: [from,to] ms without any telemetry; truncated: cut the last line
async function session(name,{hours,end='timed',exit,silentFrom={},deadFrom=Infinity,hole,truncated,state}) {
  const dir=join(root,name), rows=[], length=hours*HOUR, start=T0+10000;
  const put=(t,kind,data)=>rows.push({t,kind,data});
  const host=(t,kind,data,display=null)=>put(t,'host',{pid:PID,msg:{kind,display,data,lost:0}});
  put(T0,'start',{schema:1,fixture:false,settings,screens,metadata:{release:'synthetic',executable:'E',manifest:'M'}});
  put(T0+1,'baseline',{});
  put(start+500,'active',{pid:PID,start,settings});
  put(start+501,'created',{id:PID,role:'host'});
  screens.forEach((s,i)=>put(start+502+i,'created',{id:PID+1+i,role:'renderer'}));
  host(start+510,'layout',{displays:screens});
  screens.forEach((s,i)=>host(start+511+i,'mapping',{renderer:PID+1+i},s.id));
  let serial=0;
  // 60 s dwell on the first stop, a 60 s cruise, then a dwell that lasts for the rest of the session.
  const journey=ms=>{
    const [id,i,phase,from]=ms<60000 ? ['a',0,'dwell',0] : ms<120000 ? ['b',1,'cruise',60000] : ['b',1,'dwell',120000];
    return {id,i,total:259,trips:0,phase,elapsed:(ms-from)/1000,duration:1e6,remaining:1};
  };
  for (let ms=1000;ms<=length;ms+=5000) {
    if (hole && ms>hole[0] && ms<hole[1]) continue;
    const t=start+ms, s=journey(ms);
    if (ms===1000) host(t,'web',{event:'restore',writable:true,state:s},'centre');
    if ((ms-1000)%30000===0) host(t,'web',{event:'checkpoint',serial:++serial,ok:true,state:s},'centre');
    for (const {id} of screens) if (ms<(silentFrom[id]??Infinity))
      host(t+10,'web',{event:'beat',at:t,frames:ms*.03,seq:ms*.03,size:[9,9],pose:'p',hud:['a','NEXT',1],
        visibility:'visible',fps:30,p95:34,max:35,long:0,heap:1,calls:1,triangles:1,state:s,serial},id);
    put(t+20,'sample',{ms:0,sample:{resident:2e9,commit:4e9,dedicated:2e9,shared:1e7,available:5e10,cpu:2,pages:0,
      tree:(ms<deadFrom ? [PID] : []).concat(PID+1,PID+2,PID+3).map(p=>[p,1])}});
  }
  if (exit) {
    host(start+length+100,'closing','keyboard');
    put(start+length+1000,'exit',{pid:PID,end:start+length+200,...exit});
  }
  if (end!=='none') put(start+length+2000,'stop',{active:!exit,timedOut:end==='timed'});
  fs.mkdirSync(dir);
  let text=rows.map((r,i)=>JSON.stringify({...r,session:name,seq:i+1})).join('\n')+'\n';
  if (truncated) text+='{"session":"'+name+'","seq":';
  fs.writeFileSync(join(dir,'soak-001.jsonl'),text);
  fs.writeFileSync(join(dir,'status.json'),JSON.stringify({state:state ??
    {timed:'stopped at session end',owner:'stopped by owner',none:'active'}[end]}));
  const before=fs.readdirSync(dir), out=join(root,name+'-out');
  await promisify(execFile)(process.execPath,[report,dir,out]);
  assert.deepEqual(fs.readdirSync(dir),before,'the session folder is only read');
  assert.equal(fs.readFileSync(join(dir,'soak-001.jsonl'),'utf8'),text);
  return {...JSON.parse(fs.readFileSync(join(out,'summary.json'))),md:fs.readFileSync(join(out,'report.md'),'utf8')};
}
const near=(actual,expected)=>assert(Math.abs(actual-expected)<=6,actual+' is not about '+expected);
const no95='No uninterrupted 9.5-hour run', interrupted='Interrupted session or missing clean stop';
const noExit=r=>{
  assert.equal(r.runs[0].end,undefined);
  assert.equal(r.runs[0].code,undefined);
  assert(!r.md.includes('screensaver exited'));
};
const cases={
  async 'timed shutdown during an active run'() {
    const r=await session('timed',{hours:10});
    assert.deepEqual([r.verdict,r.failures,r.missing],['PASS',[],[]]);
    near(r.activeSeconds,36000);
    assert.equal(r.activeSeconds,r.runs[0].verifiedSeconds);
    assert.equal(r.runs[0].ending,'observation ended on schedule, screensaver still running');
    noExit(r);
  },
  async 'timed shutdown credits only what every display confirms'() {
    // One display goes silent at 9.6 h: no credit after it, and the lost coverage is still reported.
    const r=await session('silent',{hours:10,silentFrom:{right:9.6*HOUR}});
    near(r.activeSeconds,9.6*3600);
    assert.equal(r.verdict,'INCONCLUSIVE');
    assert(r.missing.includes('Incomplete renderer mapping or coverage'));
  },
  async 'timed shutdown credits only samples that contain the process'() {
    const r=await session('absent',{hours:10,deadFrom:5*HOUR});
    near(r.activeSeconds,5*3600);
    assert(r.missing.includes(no95));
  },
  async 'owner stop during an active run'() {
    const r=await session('owner',{hours:10,end:'owner'});
    near(r.activeSeconds,36000);
    assert.equal(r.runs[0].ending,'observation stopped by owner, screensaver still running');
    assert.deepEqual(r.missing,[interrupted]);
    noExit(r);
  },
  async 'normal exit'() {
    const r=await session('normal',{hours:10,exit:{code:0,normal:true}});
    assert.deepEqual([r.verdict,r.missing],['PASS',[]]);
    assert.equal(r.activeSeconds,36000.2);
    assert.equal(r.runs[0].ending,'screensaver exited on input');
    assert.equal(r.runs[0].verifiedUntil,r.runs[0].end);
  },
  async 'crash'() {
    const r=await session('crash',{hours:10,exit:{code:-1073741819,normal:false}});
    assert.equal(r.verdict,'FAIL');
    assert(r.failures.includes('Abnormal host exit'));
    assert.equal(r.activeSeconds,36000.2);
    assert.equal(r.runs[0].ending,'screensaver exited abnormally, code -1073741819');
  },
  async 'interrupted telemetry'() {
    const r=await session('cut',{hours:10,end:'none',truncated:true});
    assert.equal(r.verdict,'INCONCLUSIVE');
    near(r.activeSeconds,36000);
    assert.equal(r.runs[0].ending,'telemetry interrupted, screensaver outcome unknown');
    for (const x of [interrupted,'Malformed or truncated telemetry','Run without an exit record or a recorded end of observation'])
      assert(r.missing.includes(x),x);
    noExit(r);
  },
  async 'telemetry hole before a timed shutdown'() {
    const r=await session('hole',{hours:10,hole:[4*HOUR,4.5*HOUR]});
    assert.equal(r.verdict,'INCONCLUSIVE');
    for (const x of ['Resource sample gap','Heartbeat gap']) assert(r.missing.includes(x),x);
  },
  async 'insufficient runtime'() {
    const r=await session('short',{hours:9.4});
    assert.equal(r.verdict,'INCONCLUSIVE');
    assert.deepEqual(r.missing,[no95]);
    near(r.activeSeconds,9.4*3600);
    assert.equal(r.runs[0].ending,'observation ended on schedule, screensaver still running');
  },
};
let failed=0;
await Promise.all(Object.entries(cases).map(async ([name,run])=>{
  try { await run(); console.log('PASS',name); }
  catch (e) { failed++; console.log('FAIL',name,'\n ',e.message.split('\n').slice(0,12).join('\n  ')); }
}));
fs.rmSync(root,{recursive:true});
process.exitCode=failed ? 1 : 0;
