// Isolated director checks. Read the actual local package kernel and never run a route loop.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { directorFixture, read, web } from './reach-timing-fixture.mjs';

const output = resolve(process.argv[2]);
const { make, step, hasTarget, modules, jumpIds } = await directorFixture();
const { pilot, solar, kernel, journey, timing } = modules;
const dir = resolve(output,'package/dist/reach-kernel');
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(dir, 'index.json')),
    new Uint8Array(readFileSync(resolve(dir, 'positions.bin'))).buffer));
const routeId = 'local:v17-1';
const select = world => ({ ...pilot.reachAstronomicalPilotRoute(world,'D-H',ephemeris,
  () => Date.parse('2026-12-12T12:00:00Z')), id: routeId });
const timer = timing.localProductionTiming();
const live = make(null, select, timer);
const route = select(live.world);
const capture = r => JSON.parse(JSON.stringify(r.director.capture()));
const parse = (s, run = live) => journey.parseReachJourney(JSON.stringify(s), route, hasTarget(run));
const initial = capture(live);
assert.equal(initial.destinationId,'earth');
assert.equal(initial.timing.profileId,'screensaver-power');
assert.ok(initial.phase.duration >= 420 && initial.phase.duration <= 600);
assert.ok(parse(initial));
assert.deepEqual(route.stops.map(s=>s.id),read(resolve(web,'src/reach/ReachAudit02Order.json')));
assert.equal(route.stops.length,250);
assert.equal(timing.REACH_TIMING_APPROVED_ENDPOINTS.size,139);
const reviewed = read(resolve(output,'preferred.json'));
assert.equal(reviewed.length,139);
const results = [];
for (const {destination,token,recipe,preferredRevision,demoSeconds} of reviewed) {
  assert.equal(jumpIds[+token],destination);
  const pin = timer.selectRecipe(destination);
  assert.deepEqual(pin,{recipeId:recipe,revision:+preferredRevision});
  assert.ok(timing.canHoldTimingEndpoint(pin,routeId));
  assert.ok(!timing.canHoldTimingEndpoint(pin,timing.REACH_TIMING_ROUTE_ID));
  assert.equal(timing.timingRecipe(destination).revision,1);
  const ctx = {routeId,destinationId:destination,direction:'outbound',seed:'local',cycle:0,event:'arrival'};
  const demo = timer.resolve({...ctx,phase:'demonstration'}).seconds;
  assert.equal(demo,+demoSeconds);
  const holds = [0,1].map(draw=>timer.resolve({...ctx,phase:'dwell',completedDemonstration:demo},draw).seconds);
  assert.ok(holds[1]>0,destination);
  results.push({destination,pin,demo,holds});
}
// Static phase allocation only. No voyage transit.
const ids=route.stops.map(s=>s.id);
const catalog=read(resolve(web,'src/reach/ReachTimingCatalogue.json'));
const bundle=read(resolve(web,'src/reach/ReachTimingDefaults.json'));
const overrides=bundle.ruleSets.expedition.directedLegOverrides;
const counts={ordinary:0,local:0,coincident:0,authored:0};
for(const direction of ['outbound','inbound']) {
  const order=direction==='outbound'?ids:[...ids].reverse();
  for (const [index,destinationId] of order.slice(1).entries()) {
    const pair=order[index]+'|'+destinationId;
    const kind=catalog.legs[pair][0];
    counts[kind]++;
    const context={routeId,destinationId,pair,direction,cycle:0,event:'arrival',seed:'rc1'};
    const times=(kind==='coincident'?[0]:[1,1e16,1e24]).map(scientificKm=>timer.resolve({...context,scientificKm,phase:'cruise'},0.5).seconds);
    if(kind==='ordinary') {
      assert.equal(times[0],600);
      assert.equal(times[2],2700);
      assert.ok(times[1]>600 && times[1]<2700);
    } else assert.ok(times.every(x=>x===overrides[pair].travelSeconds));
    if(timer.selectRecipe(destinationId)) {
      counts.authored++;
      const completedDemonstration=timer.resolve({...context,phase:'demonstration'}).seconds;
      assert.ok(timer.resolve({...context,phase:'dwell',completedDemonstration},1).seconds>0);
    }
  }
}
assert.deepEqual(counts,{ordinary:478,local:10,coincident:10,authored:277});
const configured=timing.localProductionTiming();
bundle.revision='local-test';
bundle.ruleSets.expedition.destinationOverrides.earth.observationSeconds=[401,401];
configured.replace(JSON.stringify(bundle));
assert.equal(capture(make(null,select,configured)).phase.duration,401);
assert.equal(capture(make(parse(initial),select,configured)).phase.duration,initial.phase.duration);
assert.throws(()=>configured.replace('{}'));
assert.equal(configured.revision,'local-test');
const fixtures = {};
for (const id of ['comet-67p','alpha-centauri-ab','sgra','arrokoth','l-v838-echo']) {
  const r = make(null,select,timer);
  r.director.startAstronomicalApproach(id,'outbound');
  for (let i=0;i<450;i++) {
    const s = capture(r);
    if(s.phase.kind==='dwell') {
      assert.ok(s.phase.completedDemonstration>0);
      step(r,2);
      const state=capture(r);
      assert.deepEqual(state.timing.recipe,timer.selectRecipe(id));
      const parsed=parse(state,r);
      assert.ok(parsed,id);
      const resumed=capture(make(parsed,select,timing.localProductionTiming()));
      assert.deepEqual(resumed.phase,state.phase);
      assert.deepEqual(resumed.timing.recipe,state.timing.recipe);
      assert.ok(!parse({...state,timing:{...state.timing,recipe:{...state.timing.recipe,revision:99}}},r));
      fixtures[id]=state;
      break;
    }
    step(r,Math.min(10,s.phase.duration-s.phase.elapsed || .001));
  }
  assert.ok(fixtures[id],id);
}
writeFileSync(resolve(output,'fixtures.json'),JSON.stringify(fixtures,null,2));
writeFileSync(resolve(output,'selection.json'),JSON.stringify({initial,counts,results},null,2));
console.log('Passed D-H order, Earth, 139 preferred recipes and five directed observation restores');
