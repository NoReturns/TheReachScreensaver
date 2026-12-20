// Synthetic V18 production reader/writer checks. No browser storage or installed files.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { directorFixture, host, web, read } from '../reach-timing-fixture.mjs';

process.on('uncaughtException', error => {
  console.error(error.message.slice(0,180), error.stack.split('\n').filter(line => line.includes('checkpoints.mjs')));
  process.exitCode = 1;
});
const {make,step,modules:m} = await directorFixture(true);
const pkg = host + '/artifacts/reach-soak-01/package';
const kernel = pkg + '/dist/reach-kernel/';
const bin = readFileSync(kernel + 'positions.bin');
const solar = new m.solar.ReachSolarEphemeris(read(web+'/src/reach/ReachSolarEphemerisData.json'),
  await m.kernel.ReachKernelEphemeris.open(read(kernel+'index.json'),bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.length)));
const select = world => ({...m.pilot.reachAstronomicalPilotRoute(world,'D-H',solar,
  () => Date.parse('2026-12-20T06:06:53.133Z')), id:m.nav.REACH_LOCAL_ROUTE_ID});
const current = m.timing.localProductionTiming();
const fresh = make(null,select,current);
const route = select(fresh.world);
assert.equal(route.version,10);
assert.deepEqual(route.stops.map(s=>s.id).sort(),read(pkg+'/DESTINATION-JUMPS.json').stops.map(s=>s.id).sort());
const j = m.journey;
const has = j.reachCheckpointHasBody(fresh.world,route.stops);
let writes = 0, rejected = 0;
const phases = new Set();
function memory(raw = null) {
  let recovery = null;
  return {read:()=>raw,write:x=>{raw=x; writes++;},readRecovery:()=>recovery,writeRecovery:x=>recovery=x};
}
function inspect(store) {
  return j.inspectReachJourneyStore(store,route,has,current.cosmicScaleFinale().durations);
}
function check(run, store = memory()) {
  const s = run.director.capture();
  const label = [s.odometer.roundTrips,s.destinationId,s.phase.kind,s.phase.elapsed].join('/');
  assert(j.saveReachJourneyCheckpoint(store,route,s,has), 'write '+label);
  const result = inspect(store);
  assert(result.canWrite && result.state,'restore '+label);
  const restored = make(result.state,select,current);
  const next = restored.director.capture();
  for (const field of ['destinationId','direction','routeIndex','cosmicFinale','odometer'])
    assert.deepEqual(next[field],s[field],label+' '+field);
  assert.equal(next.phase.kind,s.phase.kind);
  assert(Math.abs(next.phase.elapsed-s.phase.elapsed)<1e-8);
  assert.equal(next.phase.duration,s.phase.duration);
  assert(j.saveReachJourneyCheckpoint(store,route,next,has));
  assert(inspect(store).canWrite,'rewrite '+label);
  phases.add(s.destinationId+'/'+s.phase.kind);
  return restored;
}
function invalid(s, mutate) {
  const copy = structuredClone(s);
  if (mutate) mutate(copy);
  const raw = mutate ? JSON.stringify(copy) : '{';
  const store = memory(raw);
  assert.deepEqual(inspect(store),{state:null,canWrite:false});
  assert.equal(store.read(),raw);
  rejected++;
}
function finish(run) {
  const p = run.director.capture().phase;
  for (let left = p.duration-p.elapsed; left>0; left-=10) step(run,Math.min(10,left));
}
function outbound(run) {
  for (let i=0;i<8;i++) {
    const s = run.director.capture();
    check(run);
    if (s.routeIndex===1 && s.phase.kind!=='cruise') return;
    if (!s.odometer.roundTrips && s.phase.kind==='departure')
      invalid(s,c=>c.odometer.completedEstimatedLegs=1);
    finish(run);
  }
  assert.fail('No first observation');
}
outbound(fresh);

// Check both directions at the incident epoch, plus the direct homecoming.
const epoch = route.navigation.astronomicalEpochJdTdb();
const pinned=read(pkg+'/docs/timing-v17.1.example.json').ruleSets.expedition.directedLegOverrides;
let tested = 0, preserved = 0;
function cruise(from, to, direction) {
  const scientificKm = route.navigation.legKm(from,to,epoch);
  const context = {phase:'cruise',destinationId:to,pair:from+'|'+to,
    scientificKm,direction,seed:'audit',cycle:1};
  const resolution = current.resolve(context);
  assert(Number.isFinite(resolution.seconds) && resolution.seconds>0,context.pair);
  if (['saturn|saturn-rings','saturn-rings|saturn'].includes(context.pair)) {
    assert.equal(scientificKm,0);
    assert.equal(resolution.rule,'coincident default');
    assert.equal(resolution.seconds,12);
    assert.throws(()=>current.resolve({...context,scientificKm:1}),/scientific leg classification/);
  }
  if (pinned[context.pair]?.kind==='coincident') {
    assert.equal(resolution.seconds,pinned[context.pair].travelSeconds);
    preserved++;
  }
  tested++;
}
const ids = route.stops.map(s=>s.id);
for (let i=1;i<ids.length;i++) {
  cruise(ids[i-1],ids[i],'outbound');
  cruise(ids[i],ids[i-1],'inbound');
}
cruise(ids.at(-1),ids[0],'outbound');
assert.equal(tested,517);
assert.equal(preserved,10);
console.log('PASS',tested,'directed timings');

let sat = make(null,select,current);
for (let i=0;i<150;i++) {
  const s=sat.director.capture();
  if (s.destinationId==='saturn' && s.phase.kind==='departure') break;
  step(sat,Math.max(.001,s.phase.duration-s.phase.elapsed));
}
const saved=memory();
sat=check(sat,saved);
const raw=saved.read();
assert.equal(inspect(saved).state.phase.nextId,'saturn-rings');
const invalidTimer=m.timing.localProductionTiming();
const resolve=invalidTimer.resolve.bind(invalidTimer);
let attempts=0;
invalidTimer.resolve=context=>{
  if (context.phase!=='cruise') return resolve(context);
  attempts++;
  return resolve({...context,scientificKm:1});
};
const broken=make(inspect(saved).state,select,invalidTimer).director;
broken.update(9.99,false);
const before=broken.capture();
assert.throws(()=>broken.update(.02,false),/Cruise timing failed for saturn -> saturn-rings.*classification/);
assert.equal(broken.terminalFault.name,'CruiseTimingError');
for (let i=0;i<60;i++) broken.update(.04,false);
assert.equal(attempts,1);
assert.deepEqual(broken.capture(),before);
assert.equal(saved.read(),raw);
assert(inspect(saved).canWrite);
console.log('PASS terminal fault, intact departure and persisted bytes');
for (let i=0;i<10;i++) {
  const s=sat.director.capture();
  console.log(s.destinationId,s.phase.kind,s.phase.duration);
  if (s.destinationId==='mimas' && s.phase.kind==='flyby') break;
  if (s.phase.kind==='cruise' && s.destinationId==='saturn-rings') assert.equal(s.phase.duration,12);
  step(sat,s.phase.duration/2);
  sat=check(sat,saved);
  finish(sat);
  sat=check(sat,saved);
}
for (const key of ['saturn/departure','saturn-rings/cruise','saturn-rings/demonstration',
  'saturn-rings/departure','mimas/cruise','mimas/flyby']) assert(phases.has(key),key);
// Exercise the real presentation clock and camera without drawing or starting a browser.
globalThis.document = {body:{appendChild(){}},createElement:()=>({style:{},remove(){}})};
globalThis.addEventListener = ()=>{};
globalThis.window = {};
globalThis.BroadcastChannel = class {close(){}};
function pose(run,split) {
  const app = {...run,reach:run.director,universe:run.world,engine:{camera:{fov:50}},
    panorama:{isPrimaryDisplay:true,viewportHeight:1440,totalPanoramaHeight:2160,viewportOffsetY:720},
    setCosmicFinaleRef(handle){this.cosmicFinaleRef=handle;}};
  const clock = run.director.cosmicScaleClock;
  assert.deepEqual(clock.durations,split);
  const primary = m.cosmic.syncPrimaryCosmicScale(app,null,0);
  primary.move(app);
  assert.equal(primary.seconds,clock.elapsed);
  assert.equal(app.time.jd,clock.epoch+clock.elapsed/86400);
  const shared = {finale:primary.seconds,finaleDurations:clock.durations};
  for (let i=0;i<2;i++) {
    const follower = {...app,panorama:null,cosmicFinaleRef:null};
    const handle = m.cosmic.syncFollowerCosmicScale(follower,shared,0);
    assert.equal(handle.seconds,clock.elapsed);
    assert.deepEqual(window.__reachCosmic.status().time,{...split,start:clock.elapsed,speed:1});
    handle.dispose();
  }
  primary.dispose();
  run.director.detachCosmicScalePresentation();
}
for (const [outward,trips] of [[120,0],[2700,0],[2700,1]]) {
  const timer = m.timing.localProductionTiming();
  const split = {outward,observation:20,back:outward};
  if (outward===120) {
    const cfg = read(web+'/src/reach/ReachTimingDefaults.json');
    Object.assign(cfg.ruleSets.expedition.cosmicScaleFinale,{outwardSeconds:120,horizonSeconds:20,returnSeconds:120});
    timer.replace(JSON.stringify(cfg));
  }
  assert.deepEqual(timer.cosmicScaleFinale().durations,split);
  const seed = read(host+'/development/v18-finale-04/evidence/pre-terminal-observation-near-complete.json');
  seed.odometer.roundTrips=trips;
  seed.cosmicFinale={latchRoundTrip:trips};
  const store = memory(JSON.stringify(seed));
  const migrated = inspect(store).state;
  assert.equal(migrated.routeIndex,258);
  let run = make(migrated,select,timer);
  for (let i=0;i<6 && !run.director.cosmicScaleActive;i++) {
    check(run,store);
    const s=run.director.capture();
    if (s.cosmicFinale.awaitingEarthFinale) {
      invalid(s,c=>delete c.cosmicFinale.awaitingEarthFinale);
      step(run,1.25);
      run=make(check(run).director.capture(),select,timer);
    }
    finish(run);
  }
  assert.equal(j.readPreExpansionRecovery(store)?.checkpointBytes,JSON.stringify(seed));
  const entry=run.director.capture();
  assert.equal(entry.phase.kind,'cosmicScale');
  assert.equal(entry.odometer.roundTrips,trips);
  assert.equal(entry.phase.duration,2*outward+20);
  check(run);
  invalid(entry);
  for (const mutate of [c=>c.phase.duration=261,c=>c.phase.elapsed=-1,c=>c.phase.elapsed=7500,
    c=>c.camera.position[0]=1e30,c=>c.direction='inbound',c=>c.odometer.completedKm=0,
    c=>c.odometer.completedEstimatedLegs=9999,c=>c.cosmicFinale.latchRoundTrip++,
    c=>c.cosmicFinale.awaitingEarthFinale=true,c=>delete c.cosmicFinale,c=>c.phase.simulationEpoch=0])
    invalid(entry,mutate);
  for (const t of [1e-7,outward/2+.25,outward+10.125,outward+65.0217,2*outward+19.99]) {
    step(run,t-run.director.cosmicScaleClock.elapsed);
    run=check(run);
    pose(run,split);
    run=check(run);
  }
  finish(run);
  const done=run.director.capture();
  assert.equal(done.phase.kind,'departure');
  assert.equal(done.odometer.roundTrips,trips+1);
  assert.equal(done.cosmicFinale.latchRoundTrip,trips+1);
  for (const key of ['completedKm','completedDistanceParts','completedEstimatedLegs'])
    assert.deepEqual(done.odometer[key],entry.odometer[key]);
  outbound(check(run));
}
console.log(JSON.stringify({writes,rejected,phases:[...phases],stops:route.stops.length}));
