// STAR-11: which renderer draws each star on the production route, asked of the production modules themselves.
// Bundles Universe with the RC3 build switches (V18_PRODUCTION_FLAGS), then runs the route, recipe and photosphere
// selection functions for every stop. Headless; no journey, profile or installed file is touched.
// node development/star-11/audit-stellar-coverage.mjs [output.json]
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { directorFixture, host, read, V18_PRODUCTION_FLAGS, web } from '../../DeveloperTools/reach-timing-fixture.mjs';

const outputFile = process.argv[2] && resolve(process.argv[2]);   // the fixture changes directory
const { modules, make, step, route } = await directorFixture(true);
const { recipes, pilot, solar, kernel, timing } = modules;

// The two renderer-choice functions, bundled under the same switches.
const { rolldown } = await import(pathToFileURL(createRequire(resolve(web, 'package.json')).resolve('rolldown')));
const from = path => JSON.stringify(resolve(web, 'src', path).replaceAll('\\', '/'));
const bundle = await rolldown({ input: '\0star11', external: id => id === 'three' || id.includes('i18n'),
  transform: { define: { 'import.meta.env.DEV': 'false',
    ...Object.fromEntries(V18_PRODUCTION_FLAGS.map(flag => ['__REACH_' + flag + '__', 'true'])) } },
  plugins: [{ name: 'star11', resolveId: id => id === '\0star11' ? id : null,
    load: id => id === '\0star11' ? `export { stellarPhotosphereBinding } from ${from('reach/ReachStellarPhotosphereIntegration.ts')};
      export { stellarConvection } from ${from('render/StellarConvection.ts')};`
      : id.endsWith('?raw') ? `export default ${JSON.stringify(readFileSync(id.slice(0, -4), 'utf8'))};` : null }] });
const { output } = await bundle.generate({ format: 'cjs' });
await bundle.close();
const loaded = { exports: {} };
const THREE = await import(pathToFileURL(resolve(web, 'node_modules/three/build/three.module.js')));
new Function('require', 'module', 'exports', output[0].code)(
  id => id === 'three' ? THREE : { _: text => text, fixed: String, fmtNum: String, localeTag: () => 'en' }, loaded, loaded.exports);
const { stellarPhotosphereBinding, stellarConvection } = loaded.exports;

// Production route setup, as in test-reach-pinned-production-recipes.mjs.
const kernelDir = resolve(host, 'artifacts/v18-batch03/host/dist/reach-kernel');
const ephemeris = new solar.ReachSolarEphemeris(read(resolve(web, 'src/reach/ReachSolarEphemerisData.json')),
  await kernel.ReachKernelEphemeris.open(read(resolve(kernelDir, 'index.json')),
    new Uint8Array(readFileSync(resolve(kernelDir, 'positions.bin'))).buffer));
const wall = Date.parse('2026-12-21T12:00:00Z');
const select = world => ({ ...pilot.reachAstronomicalPilotRoute(world, 'D-H', ephemeris, () => wall), id: 'local:v17-1' });
const run = make(null);

/** Fly the production director to a stop and report the photosphere it asks the renderer for. */
function visit(id) {
  const live = make(null, select, timing.localProductionTiming());
  live.director.startAstronomicalApproach(id, 'outbound');
  const phase = () => live.director.capture().phase.kind;
  const seen = {};
  for (let i = 0; i < 8000 && ['departure', 'cruise'].includes(phase()); i++) {
    const v = live.director.integratedStellarPhotosphereVisit;
    if (phase() === 'cruise') seen.cruise = v ? v.destinationId + '@' + v.revision : null;
    step(live, 0.5);
  }
  const v = live.director.integratedStellarPhotosphereVisit;
  return { ...seen, [phase()]: v ? v.destinationId + '@' + v.revision : null };
}
const usesStarFrag = a => a.kind === 'star' || a.kind === 'pulsar';   // BodyRenderer.ts, BodyView constructor
const rows = [];
for (const stop of route.stops) {
  const recipe = recipes.selectRecipe(stop.id, 'accepted');
  const revision = recipe?.revision ?? 1;
  const binding = stellarPhotosphereBinding(stop.id, revision);
  const ref = stop.ref ?? { kind: 'body', systemId: 'c0', bodyId: stop.id };
  const systemId = ref.kind === 'star' ? ref.starId : ref.systemId ?? null;
  let bodies = [];
  if (systemId) {
    const system = run.world.system(systemId);
    bodies = system.bodies.filter(b => usesStarFrag(b.data.appearance)).map(b => ({
      id: b.id, kind: b.data.appearance.kind, temperatureK: b.data.appearance.temperature ?? null,
      radiusSolar: +(b.equatorialRadius / 695700).toPrecision(4), convection: stellarConvection(b.data.id) }));
  }
  rows.push({ index: rows.length, id: stop.id, label: stop.label ?? stop.id, profile: stop.profile, ref, recipe: recipe
    ? recipe.recipeId + '@' + recipe.revision : null, recipeStatus: recipe?.status ?? null,
    presentation: stop.starPresentation ?? null, legacyMaintenance: !!stop.legacyMaintenance,
    photosphere: binding ? { profile: binding.profile.id, revision: binding.revision } : null, bodies,
    flight: stop.id === 'sun' || stop.profile === 'star' ? visit(stop.id) : null });
}
const out = { universe: execFileSync('git', ['-C', web, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  stops: rows.length, profiles: Object.groupBy(rows, r => r.profile), rows };
for (const k in out.profiles) out.profiles[k] = out.profiles[k].length;
if (outputFile) writeFileSync(outputFile, JSON.stringify(out, null, 1) + '\n');
console.log(out.universe, out.stops, out.profiles);
for (const r of rows) if (r.flight) console.log(r.index, r.id, r.label, '|', r.recipe, r.recipeStatus, '|',
  r.photosphere?.profile ?? 'none', JSON.stringify(r.flight), '|', r.bodies.map(b => b.id + (b.convection ? ':' + b.convection : '')).join(' '));
