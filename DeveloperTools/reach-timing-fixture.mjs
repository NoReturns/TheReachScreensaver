import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const host = resolve(import.meta.dirname, '..');
// REACH_WEB_ROOT selects another Universe tree (for example an extracted accepted checkpoint).
export const web = resolve(process.env.REACH_WEB_ROOT ?? resolve(host, '../Universe'));
export const fixtures = resolve(host, 'artifacts/v17-audit03-refinement');
export const read = path => JSON.parse(readFileSync(path, 'utf8'));
export const accepted = () => read(resolve(fixtures, 'directed-legs.json'));
const requireWeb = createRequire(resolve(web, 'package.json'));

export async function resolverModules() {
  const { rolldown } = await import(pathToFileURL(requireWeb.resolve('rolldown')));
  const build = await rolldown({ input: {
    resolver: resolve(web, 'src/reach/ReachExpeditionTiming.ts'),
    seed: resolve(web, 'src/reach/ReachTimingSeed.ts'),
  }, plugins: [{
    // Card text reaches the resolver through the route data. Timing never translates, so give
    // the Vite-only locale glob no dictionaries instead of an import.meta it cannot evaluate.
    name: 'reach-timing-no-locales',
    transform(code, id) {
      if (!/[\\/]src[\\/]i18n[\\/]index\.ts$/.test(id)) return null;
      const stubbed = code.replace(/import\.meta\.glob<.*?>\(['"][^'"]*['"]\)/, '({})')
        .replace(/import\.meta\.env\.DEV/g, 'false');
      if (stubbed === code) throw new Error('i18n locale glob not found');
      return stubbed;
    },
  }] });
  try {
    const { output } = await build.generate({ format: 'cjs' });
    const chunks = new Map(output.map(chunk => [chunk.fileName, chunk.code]));
    const cache = new Map();
    function load(name) {
      if (cache.has(name)) return cache.get(name);
      const module = { exports: {} };
      new Function('module', 'exports', 'require', chunks.get(name))(module, module.exports,
        id => load(id.replace(/^\.\//, '')));
      cache.set(name, module.exports);
      return module.exports;
    }
    return { ...load('resolver.js'), ...load('seed.js') };
  } finally { await build.close(); }
}

/**
 * Every recipe revision that a batch after Stage 04B-2 registered, by exact key. Batch modules list their own
 * destinations; Stage 04C-25 has no module. A revision outside these lists is unexpected and must fail.
 */
export function laterCandidateKeys(modules) {
  const keys = ['arrokoth@2', 'l-v16-ar-scorpii@2', 'l-v13-ngc300ulx1@2'];
  for (const [name, module] of Object.entries(modules)) {
    if (!/^(transient04B3|periodic04B4|specialized04B5|camera04C\d+)$/.test(name)) continue;
    const table = Object.entries(module).filter(([key]) => /^(TRANSIENT|PERIODIC|SPECIALIZED|CAMERA)_OBSERVATIONS(_04C\d+)?$/.test(key));
    if (table.length !== 1) throw new Error(name + ' observation table not found');
    keys.push(...Object.keys(table[0][1]).map(id => id + '@2'));
  }
  return keys;
}

export function legContext(leg) {
  return { destinationId: leg.to, direction: leg.direction, pair: leg.from + '|' + leg.to,
    scientificKm: leg.frozenChordKm, scientificBasis: leg.scientificBasis,
    event: 'arrival', seed: 'audit03-midpoint', cycle: 0 };
}

// The build switches of the V18 production build. test-reach-v18-production-cycle.mjs checks this list against build-local-v18-rc3.mjs.
export const V18_PRODUCTION_FLAGS = ['V18_BATCH1', 'V18_BATCH2', 'V18_BATCH3', 'V18_PRODUCTION_SUCCESSOR',
  'V18_INTEGRATION_COMA', 'V18_INTEGRATION_SATURN', 'COSMIC_SCALE_FINALE'];

export async function directorFixture(v18 = false) {
  const test = readFileSync(resolve(web, 'scripts/test-reach-production-cycle.mjs'), 'utf8');
  const end = test.indexOf('const run = make(null);');
  if (end < 0) throw new Error('Production fixture entry changed');
  const source = test.slice(0, end)
    .replace('parseArgs({ options:', 'parseArgs({ args: [], options:')
    .replace("from 'rolldown'", "from '" + pathToFileURL(requireWeb.resolve('rolldown')) + "'")
    .replace("from 'three'", "from '" + pathToFileURL(resolve(web, 'node_modules/three/build/three.module.js')) + "'")
    .replace("process.chdir(fileURLToPath(new URL('../', import.meta.url)));", 'process.chdir(' + JSON.stringify(web) + ');')
    .replace('  export * as director', [
      "  export * as pilot from './src/reach/ReachPilotRoute.ts';",
      "  export * as solar from './src/reach/ReachSolarEphemeris.ts';",
      "  export * as kernel from './src/reach/ReachKernelEphemeris.ts';",
      "  export * as nav from './src/reach/ReachNavigation.ts';",
      "  export * as timing from './src/reach/ReachExpeditionTiming.ts';",
      "  export * as panorama from './src/reach/ReachPanorama.ts';",
      "  export * as infoCard from './src/reach/ReachInfoCard.ts';",
      "  export * as alphaModule from './src/reach/ReachAlphaCentauri.ts';",
      "  export * as sagittariusModule from './src/reach/ReachSagittariusPreview.ts';",
      ...(existsSync(resolve(web, 'src/reach/ReachRecipeRevisions.ts'))
        ? ["  export * as recipes from './src/reach/ReachRecipeRevisions.ts';"] : []),
      // Stage 04A modules, present only in trees that have them.
      ...[['alphaTour', 'src/reach/recipes/AlphaBinaryTourR3.ts'], ['observationReadiness', 'src/reach/ReachObservationReadiness.ts'],
        ['spacecraft', 'src/reach/ReachSpacecraft.ts'],
        ['countdownOverlay', 'src/reach/ReachCountdownOverlay.ts'], ['nearEarth', 'src/reach/ReachNearEarthPlacement.ts'],
        ['transient04B3', 'src/reach/recipes/TransientObservation04B3.ts'],
        ['periodic04B4', 'src/reach/recipes/PeriodicObservation04B4.ts'],
        ['specialized04B5', 'src/reach/recipes/SpecializedObservation04B5.ts'],
        ['camera04C1', 'src/reach/recipes/CameraObservation04C1.ts'],
        ['camera04C2', 'src/reach/recipes/CameraObservation04C2.ts'],
        ['camera04C3', 'src/reach/recipes/CameraObservation04C3.ts'],
        ['camera04C4', 'src/reach/recipes/CameraObservation04C4.ts'],
        ['camera04C5', 'src/reach/recipes/CameraObservation04C5.ts'],
        ['camera04C6', 'src/reach/recipes/CameraObservation04C6.ts'],
        ['camera04C7', 'src/reach/recipes/CameraObservation04C7.ts'],
        ['camera04C8', 'src/reach/recipes/CameraObservation04C8.ts'],
        ['camera04C9', 'src/reach/recipes/CameraObservation04C9.ts'],
        ['camera04C10', 'src/reach/recipes/CameraObservation04C10.ts'],
        ['camera04C11', 'src/reach/recipes/CameraObservation04C11.ts'],
        ['camera04C12', 'src/reach/recipes/CameraObservation04C12.ts'],
        ['camera04C13', 'src/reach/recipes/CameraObservation04C13.ts'],
        ['camera04C14', 'src/reach/recipes/CameraObservation04C14.ts'],
        ['camera04C15', 'src/reach/recipes/CameraObservation04C15.ts'],
        ['camera04C16', 'src/reach/recipes/CameraObservation04C16.ts'],
        ['camera04C17', 'src/reach/recipes/CameraObservation04C17.ts'],
        ['camera04C18', 'src/reach/recipes/CameraObservation04C18.ts'],
        ['camera04C19', 'src/reach/recipes/CameraObservation04C19.ts'],
        ['camera04C20', 'src/reach/recipes/CameraObservation04C20.ts'],
        ['camera04C21', 'src/reach/recipes/CameraObservation04C21.ts'],
        ['camera04C22', 'src/reach/recipes/CameraObservation04C22.ts'],
        ['fieldSamples', 'src/reach/ReachV16Stage2Samples.ts'], ['fieldRng', 'src/gen/SystemGenerator.ts'],
        ['fieldFrames', 'src/math/frames.ts'],
        ['camera04C23', 'src/reach/recipes/CameraObservation04C23.ts'],
        ['irregularMesh', 'src/render/irregular/mesh.ts'], ['shapes', 'src/render/irregular/shapes.ts'],
        ['funnelSamples', 'src/reach/ReachV13Stage3Samples.ts'],
        ['radioSamples', 'src/reach/ReachV16Stage3Samples.ts'],
        ['lensSamples', 'src/reach/ReachV16Stage4Samples.ts'],
        ['camera04C24', 'src/reach/recipes/CameraObservation04C24.ts'],
        ['stage3Points', 'src/reach/ReachStage3Samples.ts'],
        ['stage3Generator', 'src/gen/SystemGenerator.ts'],
        ['stage3Galaxy', 'src/reach/ReachStage3.ts'],
        ['v17Bands', 'src/reach/ReachV17Stage1.ts'],
        ['opticalTransients', 'src/reach/ReachV14Stage4.ts'],
        ['radioSupernova', 'src/reach/ReachV13Stage2.ts'],
        ['lensAstronomy', 'src/reach/ReachLensAstronomy.ts'],
        // Stage 04B-1 modules, present only in trees that have them.
        ['subjectMotion', 'src/reach/recipes/V17SubjectMotionR2.ts'],
        ['subjectMotionLayers', 'src/reach/recipes/V17SubjectMotionR2Layers.ts'],
        ...(existsSync(resolve(web, 'src/reach/recipes/V17SubjectMotionR2.ts')) ? [['v17Stage2Layers', 'src/reach/ReachV17Stage2Layers.ts'],
          ['v17Stage3Layers', 'src/reach/ReachV17Stage3Layers.ts']] : []),
        // Stage 04B-2 modules, present only in trees that have them.
        ...(existsSync(resolve(web, 'src/reach/recipes/V17SubjectMotion04B2.ts')) ? [
          ['subjectMotion04B2', 'src/reach/recipes/V17SubjectMotion04B2.ts'],
          ['subjectMotion04B2Layers', 'src/reach/recipes/V17SubjectMotion04B2Layers.ts'],
          ['subjectMotionResolver', 'src/reach/recipes/V17SubjectMotion.ts'],
          ['v17Stage1Layers', 'src/reach/ReachV17Stage1Layers.ts'], ['v17Stage4Layers', 'src/reach/ReachV17Stage4Layers.ts'],
          ['v17Stage4', 'src/reach/ReachV17Stage4.ts']] : [])]
        .filter(([, path]) => existsSync(resolve(web, path))).map(([name, path]) => `  export * as ${name} from './${path}';`),
      '  export * as director',
    ].join('\n'))
    .replace('function make(saved, selected = route)', 'function make(saved, selected = route, timing)')
    .replace('selected.stops.some(stop => stop.id === def.id)', 'route.stops.some(stop => stop.id === def.id)')
    .replace('  if (saved) {', "  if (typeof selected === 'function') selected = selected(world);\n  if (saved) {")
    .replace('saved, undefined, selected, fov);', 'saved, undefined, selected, fov, timing);')
    .replace('function step(run) {', 'function step(run, seconds) {')
    .replaceAll('(0.5,', '(seconds,').replace('advance(0.5)', 'advance(seconds)');
  let selected = source;
  if (v18) {
    selected = source.replace('const landmarkModules = [', "const landmarkModules = ['ReachV17',")
      .replace('define: {', 'define: { ' + V18_PRODUCTION_FLAGS.map(key => '__REACH_' + key + '__: "true",').join(''))
      .replace('export * as director', "export * as cosmic from './src/reach/cosmicScale/ReachCosmicScaleRuntime.ts';\n"
        + "  export * as batch2 from './src/reach/ReachV18Batch2.ts';\n  export * as director")
      .replace(/assert.equal\(route.version[\s\S]*?const bin =/, "assert.equal(route.version, 17);\nconst bin =")
      .replace('assert.equal(expectedLegs.length, release.directedLegs);', 'assert.equal(ids.length, 259);');
  }
  const fixture = selected + '\nexport { make, step, same, hasTarget, jumpIds, route }; export const modules = module.exports;';
  return import('data:text/javascript;base64,' + Buffer.from(fixture).toString('base64'));
}

/** Production-aligned checkpoint parse (primes star frame, resolves gateway star body ids). */
export function parseReachCheckpoint(journey, run, routeInput, state) {
  const raw = typeof state === 'string' ? state : JSON.stringify(state);
  const stops = Array.isArray(routeInput) ? routeInput : routeInput.stops;
  journey.primeUniverseForReachCheckpoint(run.world, raw, 0);
  const hasBody = journey.reachCheckpointHasBody(run.world, stops);
  return journey.parseReachJourney(raw, routeInput, hasBody);
}

/**
 * Elapsed playback budget of one accepted D-H round trip, without real-time traversal.
 * Each outgoing leg is charged its origin hold, departure and cruise at draws 0, 0.5 and 1.
 */
export function routeBudget(resolver, timingRecipe, legs = accepted(),
  stops = new Map(read(resolve(fixtures, 'destinations.json')).map(stop => [stop.identity, stop]))) {
  const phases = { cruise: [0, 0, 0], departure: [0, 0, 0], demonstration: [0, 0, 0], dwell: [0, 0, 0], flyby: [0, 0, 0] };
  const rules = {};
  for (const leg of legs) {
    const context = legContext(leg);
    const origin = { ...context, pair: undefined, event: undefined, destinationId: leg.from };
    const recipe = timingRecipe(leg.from);
    [0, 0.5, 1].forEach((draw, index) => {
      const cruise = resolver.resolve({ ...context, phase: 'cruise' }, draw);
      if (index === 1) rules[cruise.rule.split(' ')[0]] = (rules[cruise.rule.split(' ')[0]] ?? 0) + 1;
      phases.cruise[index] += cruise.seconds;
      phases.departure[index] += resolver.resolve({ ...origin, phase: 'departure' }, draw).seconds;
      if (stops.get(leg.from).holdKind === 'flyby') {
        phases.flyby[index] += resolver.resolve({ ...origin, phase: 'flyby' }, draw).seconds;
        return;
      }
      const shown = recipe ? resolver.resolve({ ...origin, phase: 'demonstration' }, draw).seconds : 0;
      phases.demonstration[index] += shown;
      phases.dwell[index] += resolver.resolve({ ...origin, phase: 'dwell', completedDemonstration: shown }, draw).seconds;
    });
  }
  const totalSeconds = [0, 1, 2].map(i => Object.values(phases).reduce((sum, values) => sum + values[i], 0));
  const days = seconds => (seconds / 86400).toFixed(3);
  return { totalSeconds, totalDays: totalSeconds.map(days), phaseSeconds: phases, cruiseRules: rules };
}
