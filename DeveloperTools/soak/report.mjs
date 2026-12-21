import fs from 'node:fs';
import { join, basename } from 'node:path';
import { createInterface } from 'node:readline';

// node report.mjs <session> [output folder]. With an output folder the session folder is only read.
const root = process.argv[2], session = basename(root), out = process.argv[3] ?? root;
const files = fs.readdirSync(root).filter(x => /^soak-\d+\.jsonl$/.test(x))
  .sort((a,b) => a.localeCompare(b,'en',{numeric:true}));
const iso = t => Number.isFinite(t) ? new Date(t).toISOString() : null;
const round = n => Number.isFinite(n) ? Math.round(n*1000)/1000 : null;
const MiB = 1048576, hour = 3600000;
const numeric = a => a.filter(Number.isFinite);
const mean = a => a.length ? a.reduce((s,v)=>s+v,0)/a.length : null;
const quantile = (sorted,p) => sorted[Math.max(0,Math.ceil(sorted.length*p)-1)] ?? null;
function stats(values) {
  const a=numeric(values), sorted=a.toSorted((a,b)=>a-b);
  if (!a.length) return null;
  return { count:a.length, missing:values.length-a.length, initial:round(a[0]), mean:round(mean(a)),
    min:round(sorted[0]), p05:round(quantile(sorted,.05)), p95:round(quantile(sorted,.95)),
    peak:round(sorted.at(-1)), final:round(a.at(-1)) };
}
const failures=new Set(), missing=new Set(), warnings=new Set(), incidents=[], history=[], runs=[], samples=[];
const monitors=new Map(), roles=new Map(), visited=new Set(), events={}, examples=[], processes=[];
let seq=0, bytes=0, first, last, meta, layout, stop, restore, active, cp, lastSample, leader, baseline;
let writes=0, sync=0, arrivals=0, regressions=0, failedWrites=0, losses=0, crashes=0;
const diagnostics={native:0,javascript:0};
const silent=new Map();
function countDiagnostic(msg,count) {
  diagnostics[msg.kind==='web'?'javascript':'native']+=count;
}
let t, lastCp, lastChange, current, lastRestore, previousSerial=0;
function flag(set,reason,display,detail) {
  set.add(reason);
  incidents.push({utc:iso(t),reason,display,detail,id:current?.id,phase:current?.phase});
}
const gap=(...args)=>flag(missing,...args), fail=(...args)=>flag(failures,...args), warn=(...args)=>flag(warnings,...args);
const phase=s=>s && [s.id,s.phase,s.shot,s.trips].join('/');
function monitor(id) {
  if (!monitors.has(id)) monitors.set(id,{id,beats:[],mapped:[],sync:0,losses:0,nav:0,uptime:0});
  return monitors.get(id);
}
function journey(s,checkpoint) {
  if (!s || !s.id || !s.phase || !Number.isFinite(s.elapsed) || !Number.isFinite(s.duration)) return gap('Missing journey fields');
  if (s.total!==259) gap('Unexpected itinerary length');
  const changed=phase(s)!==phase(current);
  if (current && (s.trips<current.trips || (!changed && s.elapsed+0.001<current.elapsed)
    || (s.i<current.i && !(current.i===current.total-1 && s.i===0)))) {
    regressions++;
    fail('Journey regression or reset',leader,s);
  }
  if (changed) {
    if (current && !checkpoint) gap('Phase changed without checkpoint callback',leader,s);
    const arrival=current?.phase==='cruise' && s.phase!=='cruise';
    if (arrival) arrivals++;
    history.push({utc:iso(t),arrival, ...s,name:meta?.metadata?.names?.[s.id] ?? s.name ?? s.id});
    if (s.phase==='cruise' && history.at(-2)?.phase==='departure') {
      const departure=history.at(-2);
      const entry=history.at(-1);
      departure.legDuration=entry.legDuration=departure.duration+s.duration;
      departure.legElapsed=departure.elapsed;
      departure.legRemaining=departure.remaining+s.duration;
      entry.legElapsed=departure.duration+s.elapsed;
      entry.legRemaining=s.remaining;
      entry.legProgress=entry.legElapsed/entry.legDuration;
      departure.legProgress=departure.elapsed/entry.legDuration;
    }
    if (!['departure','cruise','cosmicScale'].includes(s.phase) || arrival) visited.add(s.id);
  }
  if (changed || s.elapsed!==current?.elapsed) lastChange=t;
  else if (t-lastChange>15000 && !checkpoint) {
    gap('Journey clock stationary for over three samples',leader);
    lastChange=t;
  }
  current=s;
}
function host({msg,pid}) {
  const {kind,display,data:d,lost}=msg;
  if (lost) gap('Host queue overflow',display,lost);
  if (kind==='layout') {
    layout=d;
    leader=d.displays.find(x=>x.primary)?.id;
    for (const screen of d.displays) monitor(screen.id).primary=screen.primary;
    return;
  }
  const evt=kind==='web' ? d.event : kind;
  events[evt]=(events[evt]??0)+1;
  if (['error','unhandledrejection','observerError'].includes(evt)) {
    countDiagnostic(msg,1);
    if (evt==='error' && d.type==='CruiseTimingError') fail('Terminal cruise timing fault',display);
    if (examples.length<12) examples.push({utc:iso(t),display,evt,d,id:current?.id,phase:current?.phase});
    if (evt==='observerError') gap('Observer error',display);
    else if (evt==='error' && d.category?.startsWith('Reach console') && !d.exception) warn('Browser console diagnostic',display);
    else gap('Runtime diagnostics require review',display);
    return;
  }
  if (evt==='closing') { if (active) active.reason=d; return; }
  const m=monitor(display);
  if (evt==='navigation') {
    if (++m.nav>1) fail('Unexpected renderer navigation',display);
    if (!d) fail('Navigation failed',display);
  }
  if (evt==='mapping' && d.renderer) {
    if (m.mapped.length && !m.mapped.includes(d.renderer)) fail('Renderer restart',display);
    m.mapped.push(d.renderer);
  }
  if (evt==='processFailed') {
    if (/Exited|Crashed/.test(d)) { crashes++; fail('WebView2 process failure',display,d); }
    else gap('WebView2 unresponsive or failed',display,d);
  }
  if (evt==='webglcontextlost') { losses++; m.losses++; fail('WebGL context loss',display); }
  if (evt==='resize') gap('Unexpected dimension change',display,d.size);
  if (evt==='restore') {
    if (!d.writable) fail('Checkpoint rejected',display);
    if (!d.state) gap('No initial saved state',display);
    if (cp && (phase(cp)!==phase(d.state) || cp.elapsed!==d.state?.elapsed)) gap('Restart differs from last acknowledged save',display);
    restore ??= d;
    lastRestore=d.state;
    previousSerial=0;
    if (current) { gap('Additional journey restoration',display); current=null; }
  }
  if (evt==='checkpoint') {
    if (!lastCp && t-first>0 && runs[0] && t-runs[0].start>60000) gap('Late initial checkpoint',display);
    if (d.serial!==previousSerial+1) gap('Checkpoint sequence gap',display);
    previousSerial=d.serial;
    if (!d.ok) { failedWrites++; fail('Checkpoint write failed',display,d.serial); }
    else {
      if (lastCp && t-lastCp>45000) gap('Checkpoint gap',display,t-lastCp);
      if (lastRestore && (phase(lastRestore)!==phase(d.state) || d.state?.elapsed+0.01<lastRestore.elapsed))
        gap('Restoration mismatch',display);
      lastRestore=null;
      writes++; lastCp=t; cp=d.state;
    }
    journey(d.state,true);
  }
  if (evt!=='beat') return;
  silent.delete(display);
  if (display===leader) {
    journey(d.state,false);
    if (d.serial!==previousSerial) gap('Missing checkpoint callback',display);
  }
  if (d.lost) fail('Context reported lost',display);
  if (d.finaleError) fail('Finale presentation error',display);
  if (d.visibility!=='visible') gap('Renderer hidden during playback',display);
  if (!Number.isFinite(d.seq) || !Number.isFinite(d.frames) || !d.pose || !d.size?.every(x=>x>0)
      || !d.hud?.[0] || !Number.isFinite(d.hud?.[2]) || !Number.isFinite(d.at))
    gap('Incomplete frame evidence',display);
  const prev=m.beats.at(-1);
  if (prev) {
    const dt=t-prev.t;
    if (dt>15000 || d.at-prev.at>15000) gap('Heartbeat gap',display,dt);
    else if (d.frames>prev.frames) m.uptime+=dt;
    if (prev.frames>=d.frames || prev.seq>=d.seq) fail('Frame or panorama counter stalled',display);
    if (String(prev.size)!==String(d.size)) gap('Unexpected dimension change',display);
  }
  m.beats.push({t,at:d.at,frames:d.frames,seq:d.seq,size:d.size,fps:d.fps,p95:d.p95,max:d.max,
    long:d.long,heap:d.heap,calls:d.calls,triangles:d.triangles,hud:d.hud,context:current});
}
function read(row) {
  const {kind,data:d}=row;
  t=row.t;
  if (row.session!==session || row.seq!==seq+1 || t<last) gap('Session, clock or sequence discontinuity');
  seq=row.seq; first??=t; last=t;
  if (kind==='start') meta=d;
  if (kind==='baseline') baseline=d;
  if (kind==='stop') stop=d;
  if (kind==='host') host(d);
  if (kind==='active') {
    if (runs.length) gap('Multiple activations or restart');
    runs.push(active={...d});
    silent.clear();
    lastSample=null;
    roles.clear();
    if (d.settings?.secure!=='1') warn('Windows secure-resume flag was not set at activation');
    if (!d.settings?.selected || d.settings.active!=='1' || d.settings.timeout!=='60'
        || !(d.settings.idleMs>=59000)) gap('Normal one-minute idle activation unconfirmed');
  }
  if (kind==='exit') {
    if (active && d.pid===active.pid) Object.assign(active,d);
    else gap('Unmatched exit');
    if (d.code!==0) fail('Abnormal host exit',null,d.code);
    else if (!d.normal) gap('Exit without confirmed native input');
    if (!lastCp || d.end-lastCp>45000) gap('Missing recent checkpoint at exit');
    active=null;
  }
  if (kind==='created' || kind==='gone') {
    processes.push({utc:iso(t),kind,...d});
    if (kind==='created') roles.set(d.id,d.role);
    else if (d.role==='renderer' && [...monitors.values()].some(m=>m.mapped.includes(d.id)) && !active?.reason)
      warn('Mapped renderer exited',d.id);
  }
  if (kind==='sample' && active) {
    const s=d.sample;
    if (s.tree.some(p=>p[0]===active.pid)) active.lastLive=t;
    for (const [id,stall] of silent) {
      const alive=s.tree.some(p=>p[0]===active.pid) && s.tree.some(p=>p[0]===stall.pid);
      if (!alive || t-stall.last>15000) stall.samples=0;
      if (alive) stall.samples++;
      stall.last=t;
    }
    if (lastSample && t-lastSample>15000) gap('Resource sample gap',null,t-lastSample);
    lastSample=t;
    const cpu=role=>{
      const a=s.tree.filter(r=>roles.get(r[0])===role).map(r=>r[1]);
      return a.length && a.every(Number.isFinite) ? a.reduce((x,y)=>x+y,0) : null;
    };
    const mib=v=>Number.isFinite(v)?v/MiB:null;
    samples.push({t,id:current?.id,phase:current?.phase,values:{
      privateRAM:mib(s.resident),privateCommit:mib(s.commit),reachDedicated:mib(s.dedicated),reachShared:mib(s.shared),
      systemDedicated:mib(s.systemDedicated),systemShared:mib(s.systemShared),deviceUsed:mib(s.gpu?.used),
      availableRAM:mib(s.available),systemCommit:mib(s.systemCommit),pages:s.pages,hostCPU:cpu('host'),
      rendererCPU:cpu('renderer'),systemCPU:s.cpu,gpuPct:s.gpu?.pct,gpuC:s.gpu?.temp,
      samplerMs:d.ms,recorderRAM:mib(s.recorderWs),freeDisk:mib(s.freeDisk)}});
  }
  if (kind==='repeats' && d.Example?.msg) {
    const msg=d.Example.msg, stall=silent.get(msg.display);
    countDiagnostic(msg,d.Count-1);
    // Require another full heartbeat timeout of recurring JS faults and
    // independent process samples after the recorder's initial 15 s alarm.
    if (active && stall && !stall.confirmed && msg.kind==='web' && msg.data.event==='error'
        && stall.samples>=3 && t-stall.last<=15000 && d.Last>=Math.max(stall.since,d.First)+15000) {
      stall.confirmed=true;
      fail('Sustained renderer stall with recurring exceptions',msg.display,{pid:stall.pid,since:iso(stall.since)});
    }
  }
  if (kind==='rapidRotation') warn('Rapid segment rotation');
  if (kind==='cameraReview') gap('Static pose during cruise, review required',d);
  if (kind==='frozen') fail('Frame or panorama counter stalled',d);
  if (kind==='missing') {
    gap('Missing renderer heartbeat',d);
    const m=monitors.get(d), pid=m?.mapped.at(-1);
    if (active && pid && m.beats.at(-1)?.t>=active.start)
      silent.set(d,{pid,since:t,last:t,samples:0});
  }
  if (kind==='sync') {
    const m=monitor(d.id); m.sync++; sync++;
    if (t-m.lastSync<8000 && t-m.lastSync>2000) fail('Persistent panorama divergence',d.id,d);
    else warn('Transient panorama skew',d.id,d);
    m.lastSync=t;
  }
  if (['diskGuard','invalid'].includes(kind)) gap(kind);
}
for (const [i,file] of files.entries()) {
  const path=join(root,file), size=fs.statSync(path).size;
  bytes+=size;
  if (Number(file.slice(5,-6))!==i+1 || !size || size>50000000) gap('Missing, empty or oversize segment');
  for await (const line of createInterface({input:fs.createReadStream(path),crlfDelay:Infinity})) {
    try { read(JSON.parse(line)); } catch { gap('Malformed or truncated telemetry'); }
  }
}
let status;
try { status=JSON.parse(fs.readFileSync(join(root,'status.json'),'utf8')); } catch {}
// A session that reaches its -Hours length may end while the screensaver is still running; that is a clean stop.
if (!stop || (stop.active && !stop.timedOut)
  || !['stopped by owner', 'stopped at session end'].includes(status?.state)) gap('Interrupted session or missing clean stop');
const release=meta?.metadata?.release;
const build=typeof release==='string'?release:typeof release?.value==='string'?release.value:null;
if (!baseline || !build || !meta?.settings?.selected) gap('Incomplete preflight');
if (meta?.fixture || meta?.schema!==1 || !meta?.metadata?.executable || !meta?.metadata?.manifest) gap('Missing production identity or fixture');
// Only an exit record says that the screensaver exited. A run without one is credited up to the last moment at which
// the process was sampled alive and every display had reported a frame; the time after that is unknown, not an exit.
const openRun=runs.find(r=>!r.end && r===runs.at(-1));
const observedUntil=openRun ? (stop ? last : Math.max(lastSample??0,...[...monitors.values()].map(m=>m.beats.at(-1)?.t??0))) : runs.at(-1)?.end;
for (const r of runs) {
  if (r.end) {
    r.verifiedUntil=r.end;
    r.ending=r.code!==0 ? 'screensaver exited abnormally, code '+r.code
      : r.normal ? 'screensaver exited on input' : 'screensaver exited, input not confirmed';
  } else {
    const beats=r===openRun ? [...monitors.values()].map(m=>m.beats.at(-1)?.t) : [];
    const ends=[r.lastLive,...beats];
    r.verifiedUntil=beats.length && ends.every(x=>x>=r.start) ? Math.min(...ends) : null;
    r.ending=r!==openRun || !stop?.active ? 'telemetry interrupted, screensaver outcome unknown'
      : r.reason ? 'screensaver closing ('+r.reason+'), exit not recorded'
      : stop.timedOut ? 'observation ended on schedule, screensaver still running'
      : 'observation stopped by owner, screensaver still running';
    if (r===openRun && (!lastCp || observedUntil-lastCp>45000)) gap('Missing recent checkpoint at end of observation');
  }
  r.verifiedSeconds=r.verifiedUntil ? (r.verifiedUntil-r.start)/1000 : 0;
}
const duration=runs.reduce((s,r)=>s+r.verifiedSeconds,0);
if (runs.some(r=>!r.end && !(r===openRun && stop?.active))) gap('Run without an exit record or a recorded end of observation');
if (!runs.some(r=>r.verifiedSeconds>=34200)) gap('No uninterrupted 9.5-hour run');
if (!restore || !writes || !arrivals || !visited.size) gap('Insufficient restoration, save or arrival evidence');
const expected=[[3840,2160,false],[2560,1440,true],[1920,1080,false]];
if (layout?.displays.length!==3 || meta?.screens?.length!==3 || monitors.size!==3 ||
    expected.some(([w,h,p],i)=>{
      const d=layout?.displays[i], os=meta?.screens?.[i];
      return d?.w!==w || d.h!==h || d.primary!==p || (i===0 && d.dpi!==144)
        || os?.id!==d.id || os.w!==w || os.h!==h || os.primary!==p;
    })) gap('Three-display topology mismatch');
const displays=[];
const primary=monitors.get(leader)?.beats??[];
for (const m of monitors.values()) {
  const a=m.beats;
  let pairCount=0;
  if (!m.primary) {
    let j=0;
    for (const b of a) {
      while (j<primary.length && primary[j].at<b.at-1000) j++;
      if (j<primary.length && Math.abs(primary[j].at-b.at)<=1000) pairCount++;
    }
    if (pairCount<primary.length*.95) gap('Insufficient simultaneous panorama samples',m.id);
  }
  if (!a.length || !m.mapped.length || !m.mapped.every(id=>processes.some(p=>p.id===id && p.role==='renderer'))
      || a[0].t-runs[0]?.start>60000 || observedUntil-a.at(-1)?.t>15000 || m.uptime<duration*950)
    gap('Incomplete renderer mapping or coverage',m.id);
  const metric=k=>stats(a.map(b=>b[k]));
  const fps=metric('fps'), frameP95=metric('p95');
  if (!fps || !frameP95 || fps.count<duration/5*.95 || frameP95.count<duration/5*.95) gap('Missing frame statistics',m.id);
  let slow=0;
  for (let i=0;i<a.length;i++) {
    const b=a[i];
    if (b.p95>2*(frameP95?.mean??Infinity)) slow++; else slow=0;
    if (slow===3) {t=b.t;current=b.context;warn('Sustained frame-time degradation',m.id,b.p95);}
  }
  displays.push({id:m.id,primary:m.primary,rendererPids:m.mapped,uptimeSeconds:round(m.uptime/1000),
    pairs:m.primary?null:pairCount,sync:m.sync,losses:m.losses,beats:a.length,frames:a.at(-1)?.frames,fps,frameP95,frameMax:metric('max'),
    longFrames:a.reduce((s,b)=>s+b.long,0),heap:metric('heap'),calls:metric('calls'),triangles:metric('triangles')});
}
const resources={}, trends={}, changes=[];
if (!samples.length || samples.length<duration/5*.95 || samples[0].t-runs[0]?.start>15000 || observedUntil-samples.at(-1)?.t>15000)
  gap('Incomplete active sampling');
for (const key of Object.keys(samples[0]?.values??{})) {
  const v=samples.map(s=>s.values[key]);
  resources[key]=stats(v);
  if (!['privateRAM','privateCommit','reachDedicated','reachShared','availableRAM'].includes(key)) continue;
  const bins=[];
  for (const s of samples) {
    const i=Math.floor((s.t-samples[0].t)/hour);
    if (Number.isFinite(s.values[key])) (bins[i]??=[]).push(s.values[key]);
  }
  const medians=bins.map(a=>a.length>=684?round(quantile(a.sort((a,b)=>a-b),.5)):null);
  const deltas=samples.slice(1).flatMap((s,i)=> Number.isFinite(v[i]) && Number.isFinite(v[i+1])
    ? [{utc:iso(s.t),id:s.id,phase:s.phase,key,delta:round(v[i+1]-v[i])}] : []);
  changes.push(...deltas.sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta)).slice(0,3));
  const rates=medians.slice(1).flatMap((x,i)=>Number.isFinite(x)&&Number.isFinite(medians[i])?[x-medians[i]]:[]);
  const sustained=rates.length>=3 && rates.slice(-3).every(x=>x>0);
  trends[key]={hourlyMedianMiB:medians,MiBPerHour:round(mean(rates)),sustained};
  if (sustained && key!=='availableRAM') warnings.add('Rising hourly medians for '+key+'; review caching, lifecycle and paging');
}
for (const k of ['privateRAM','privateCommit','hostCPU','rendererCPU','systemCPU','availableRAM'])
  if (!resources[k] || resources[k].missing>samples.length*.05) missing.add('Insufficient '+k+' data');
if (trends.privateCommit?.sustained && numeric(trends.availableRAM.hourlyMedianMiB).slice(-4).length===4 &&
    numeric(trends.availableRAM.hourlyMedianMiB).slice(-4).every((x,i,a)=>!i || x<a[i-1]))
  missing.add('Sustained commit growth with declining headroom requires review');
const verdict=failures.size?'FAIL':missing.size?'INCONCLUSIVE':'PASS';
const limitations='Renderer callbacks measure completed render iterations, not compositor delivery. Draw calls and triangles describe only the last render pass. Owner inspection is required for black screens, corruption and alignment. Checkpoint acknowledgement is not a disk flush. Growth alone does not establish a leak.';
const unavailable=Object.keys(resources).filter(k=>!resources[k]).concat(meta?.metadata?.unavailable??[]);
for (const m of displays) for (const key of ['heap','calls','triangles','fps','frameP95'])
  if (!m[key]) unavailable.push(m.id+' '+key);
const restarts=displays.reduce((n,d)=>n+Math.max(0,new Set(d.rendererPids).size-1),0);
const result={session,verdict,failures:[...failures],missing:[...missing],warnings:[...warnings],
  start:iso(first),end:iso(last),status,build,manifest:meta?.metadata?.manifest,executable:meta?.metadata?.executable,
  activeSeconds:round(duration),runs,segments:files.length,bytes,records:seq,events,displays,resources,trends,changes,
  destinations:visited.size,completedLegs:arrivals,transitions:Math.max(0,history.length-1),history,restore,lastCheckpoint:cp,
  writes,failedWrites,regressions,losses,crashes,restarts,sync,diagnostics,errors:diagnostics.native+diagnostics.javascript,examples,processes,incidents,unavailable,limitations,
  baseline,layout,settings:meta?.settings,screens:meta?.screens};
const md=['# Reach overnight soak - '+verdict,'',session,iso(first)+' to '+iso(last),
  result.build??'Build unavailable','Manifest '+(result.manifest??'NA'),'SCR '+(result.executable??'NA'),
  round(duration)+' confirmed active seconds, '+runs.length+' activations, '+files.length+' segments, '+bytes+' bytes',
  visited.size+' destinations, '+arrivals+' completed legs, '+result.transitions+' phase changes',
  writes+' checkpoint successes, '+failedWrites+' failures, '+regressions+' regressions',
  crashes+' process failures, '+restarts+' renderer replacements, '+losses+' context losses, '+sync+' sync observations',
  diagnostics.native+' native and '+diagnostics.javascript+' JavaScript diagnostics (channels may overlap)',
  '## Findings',...['failures','missing','warnings','unavailable'].map(k=>'- '+k+' - '+(result[k].join(', ')||'none')),
  limitations,'## Monitor status',status?.state??'unavailable',status?.reason??'',
  '## Activations','Start | verified until | seconds | PID | ending | exit time | exit code','---|---|---|---|---|---|---',
  ...runs.map(r=>[iso(r.start),iso(r.verifiedUntil)??'NA',round(r.verifiedSeconds),r.pid,r.ending,iso(r.end)??'none recorded',r.code??'none recorded'].join(' | ')),
  '## Displays','Display | PID | seconds | sync | FPS min / mean / p05 | mean window p95 ms | long frames',
  '---|---|---|---|---|---|---',...displays.map(m=>[m.id+(m.primary?' leader':' follower'),m.rendererPids.join(','),
    m.uptimeSeconds,m.sync,[m.fps?.min,m.fps?.mean,m.fps?.p05].map(x=>x??'NA').join(' / '),m.frameP95?.mean??'NA',m.longFrames].join(' | ')),
  '## Resources','Memory and disk in MiB, CPU and GPU in percent, temperatures in C. NA means unavailable.',
  'Metric | initial | mean | peak | final | missing','---|---|---|---|---|---',
  ...Object.entries(resources).map(([k,v])=>[k,...['initial','mean','peak','final','missing'].map(x=>v?.[x]??'NA')].join(' | ')),
  '## Hourly medians and mean hourly change',...Object.entries(trends).map(([k,v])=>'- '+k+' '+v.hourlyMedianMiB.map(x=>x??'NA').join(', ')+' / '+(v.MiBPerHour??'NA')+' MiB/h'),
  '## Largest changes',...changes.map(s=>'- '+[s.utc,s.key,s.delta,s.id,s.phase].join(' ')),
  '## Diagnostic examples',...examples.map(e=>'- '+JSON.stringify(e)),
  '## Incidents (first 50, full list in summary.json)',...incidents.slice(0,50).map(e=>'- '+JSON.stringify(e)),
  '## Journey UTC','Time | destination | index | direction | phase | duration s','---|---|---|---|---|---',
  ...history.map(s=>[s.utc,s.name+' ('+s.id+')',s.i,s.direction,(s.arrival?'arrival / ':'')+s.phase+' '+(s.shot??''),s.duration].join(' | '))];
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(join(out,'summary.json'),JSON.stringify(result,null,2));
fs.writeFileSync(join(out,'report.md'),md.join('\n')+'\n');
console.log(verdict,join(out,'report.md'));
