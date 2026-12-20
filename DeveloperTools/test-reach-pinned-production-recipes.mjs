// Every recipe the V18 production build pins is registered, selected at its pinned revision and given its
// configured observation, whichever module the bundle happens to evaluate first.
// Usage: node DeveloperTools/test-reach-pinned-production-recipes.mjs
// REACH_WEB_ROOT selects another Universe tree. Needs the ignored kernel in artifacts/v18-batch03/host.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { directorFixture, host, parseReachCheckpoint, read, web } from './reach-timing-fixture.mjs';

// Recorded independently of the source table, so a dropped or changed pin fails here.
const PINS = {
  'l-v14-bootes': 3, 'l-v18-coma': 1, 'saturn-rings': 1,
  'l-v18-trappist1': 1, 'l-v18-wd1856': 1, 'l-v18-kepler16': 1, hyperion: 1, didymos: 1, chariklo: 1, atlas3i: 1,
  sun: 2, 'star:c80155': 2, 'star:c15247': 1, 'star:c29786': 1,
};
const STELLAR = { sun: 2, 'star:c80155': 2, 'star:c15247': 1, 'star:c29786': 1 };

// --- 1. Registration and selection in every module order. These modules share an import cycle.
const { rolldown } = await import(pathToFileURL(createRequire(resolve(web, 'package.json')).resolve('rolldown')));
const define = Object.fromEntries(['V18_BATCH1', 'V18_BATCH2', 'V18_BATCH3', 'V18_PRODUCTION_SUCCESSOR',
  'V18_INTEGRATION_COMA', 'V18_INTEGRATION_SATURN'].map(flag => ['__REACH_' + flag + '__', 'true']));
const reach = name => JSON.stringify(resolve(web, 'src/reach', name + '.ts').replaceAll('\\', '/'));
const firsts = ['ReachRecipeRevisions', 'ReachStellarPhotosphereIntegration', 'ReachV18IntegrationGate', 'JourneyState',
  'ReachExpeditionTiming', 'ReachVoyageDirector', 'ReachNavigation', 'ReachDestinations'];
const { modules, make, step } = await directorFixture(true);
const problems = [];
for (const first of firsts) {
  const bundle = await rolldown({ input: '\0pins', external: id => id === 'three' || id.includes('i18n'),
    transform: { define: { ...define, 'import.meta.env.DEV': 'false' } },
    plugins: [{ name: 'pins', resolveId: id => id === '\0pins' ? id : null,
      load: id => id === '\0pins' ? `import ${reach(first)};
        export * as recipes from ${reach('ReachRecipeRevisions')}; export * as timing from ${reach('ReachExpeditionTiming')};`
        : id.endsWith('?raw') ? `export default ${JSON.stringify(readFileSync(id.slice(0, -4), 'utf8'))};` : null }] });
  const { output } = await bundle.generate({ format: 'cjs' });
  await bundle.close();
  const THREE = await import(pathToFileURL(resolve(web, 'node_modules/three/build/three.module.js')));
  const loaded = { exports: {} };
  new Function('require', 'module', 'exports', output[0].code)(
    id => id === 'three' ? THREE : { _: text => text, fixed: String, fmtNum: String, localeTag: () => 'en' }, loaded, loaded.exports);
  const { recipes, timing } = loaded.exports;
  const timer = timing.localProductionTiming();
  for (const [id, revision] of Object.entries(PINS)) {
    const registered = recipes.REACH_RECIPE_REVISIONS.get(id)?.get(revision);
    const selected = timer.selectRecipe(id);
    if (!registered || registered.status !== 'accepted' || recipes.recipeIdFor(id) !== id || selected?.recipeId !== id || selected.revision !== revision)
      problems.push(`${first} first: ${id} expected @${revision}, registered ${!!registered}, selected ${selected ? recipes.recipeKey(selected) : 'none'}`);
  }
  if (recipes.PRODUCTION_SUCCESSOR_ACCEPTED) assert.deepEqual({ ...recipes.PRODUCTION_SUCCESSOR_ACCEPTED }, PINS, 'source pins match this record');
}
assert.deepEqual(problems, [], 'pinned recipes');

// --- 2. Presentation-only recipes never shorten, split or replace the configured observation.
const { pilot, solar, kernel, journey, timing, recipes } = modules;
// The V18 kernel, which also carries the Batch 2 and 3 bodies.
const kernelDir = resolve(host, 'artifacts/v18-batch03/host/dist/reach-kernel');
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(kernelDir, 'index.json')),
    new Uint8Array(readFileSync(resolve(kernelDir, 'positions.bin'))).buffer));
const wall = Date.parse('2026-12-10T12:00:00Z');
const select = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall), id: 'local:v17-1' });
const timer = timing.localProductionTiming();
const save = run => JSON.parse(JSON.stringify(run.director.capture()));
const rules = read(resolve(web, 'src/reach/ReachTimingDefaults.json')).ruleSets.expedition;
const { destinations } = read(resolve(web, 'src/reach/ReachTimingCatalogue.json'));
const configured = id => rules.categoryObservationSeconds[destinations[id][0]] ?? rules.observationSeconds;
const summary = [];

for (const [id, revision] of Object.entries(STELLAR)) {
  assert.equal(recipes.hasAuthoredDemonstration(id), false, id + ' has no demonstration');
  assert.equal(recipes.recipeRevision({ recipeId: id, revision }, id).demonstrationSeconds, 0);
  const run = make(null, select, timer);
  const route = select(run.world);
  const restore = saved => {
    const parsed = parseReachCheckpoint(journey, run, route, saved);
    assert.ok(parsed, id + ' ' + saved.phase.kind + ' checkpoint is accepted');
    return make(parsed, select, timing.localProductionTiming());
  };
  const samePhotosphere = (a, b, tag) => {
    assert.deepEqual({ ...b.director.integratedStellarPhotosphereVisit, seconds: 0 },
      { ...a.director.integratedStellarPhotosphereVisit, seconds: 0 }, id + ' ' + tag);
    assert.ok(Math.abs(a.director.integratedStellarPhotosphereVisit.seconds
      - b.director.integratedStellarPhotosphereVisit.seconds) < 1e-9, id + ' ' + tag + ' clock');
  };
  const checkpoint = tag => {
    const saved = save(run);
    assert.equal(saved.timing.recipe, undefined, id + ' ' + tag + ' keeps the established checkpoint format');
    samePhotosphere(run, restore(saved), tag);
  };
  run.director.startAstronomicalApproach(id, 'outbound');
  for (let i = 0; i < 8000 && ['departure', 'cruise'].includes(run.director.capture().phase.kind); i++) {
    const { elapsed, duration } = run.director.capture().phase;
    if (run.director.capture().phase.kind === 'cruise' && duration - elapsed < 2 && duration - elapsed > 1) checkpoint('cruise');
    step(run, 0.5);
  }
  const held = save(run);
  assert.equal(held.phase.kind, 'dwell', id + ' observes without a demonstration');
  assert.equal(held.phase.completedDemonstration, 0);
  const budget = timer.resolve({ ...run.director.resolvedTiming, authoredRecipe: undefined, phase: 'dwell', completedDemonstration: 0 }).seconds;
  assert.equal(held.phase.duration, budget, id + ' gets its whole budget');
  const [low, high] = configured(id);
  assert.ok(budget >= low && budget <= high, id + ' budget is inside the configured range');
  assert.equal(run.director.activeRecipeKey, id + '@' + revision);
  assert.equal(run.director.integratedStellarPhotosphereVisit.revision, revision);
  assert.ok(run.camera.autoOrbit > 0, id + ' keeps its slow orbit');
  assert.equal(run.director.hudPresentation.activity, null, id + ' keeps its countdown wording');
  let seconds = 0, midway = false;
  while (run.director.capture().phase.kind === 'dwell') {
    step(run, 0.5); seconds += 0.5;
    if (!midway && seconds > budget / 2) { midway = true; checkpoint('observation'); }
    assert.ok(seconds < budget + 2, id + ' leaves on time');
  }
  assert.ok(Math.abs(seconds - budget) <= 0.5, id + ' observes once, for the whole budget');
  assert.equal(run.director.capture().phase.kind, 'departure');
  step(run, 0.5);
  const leaving = save(run);
  assert.equal(leaving.phase.encounterMotion.revision, revision);
  samePhotosphere(run, restore(leaving), 'departure');
  for (let i = 0; i < 3; i++) step(run, 0.5);
  assert.equal(run.director.integratedStellarPhotosphereVisit.revision, revision, id + ' departs with its photosphere');
  summary.push(`${id}@${revision} ${budget.toFixed(1)} s of ${low}-${high}`);
}
console.log(`PASS test-reach-pinned-production-recipes: ${Object.keys(PINS).length} pins in ${firsts.length} module orders; `
  + `one uninterrupted observation: ${summary.join(', ')}`);
