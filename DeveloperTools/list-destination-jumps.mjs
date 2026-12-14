// Read the production definitions and the local isolated V15 registry when present.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
const universe = process.argv[2] ? resolve(process.argv[2])
  : resolve(dirname(fileURLToPath(import.meta.url)), '../../Universe');
const v15Registry = resolve(dirname(fileURLToPath(import.meta.url)),
  '../artifacts/v15-consolidation/Universe/src/reach/ReachV15Preview.ts');
const v15Export = existsSync(v15Registry)
  ? `export { REACH_V15_STOPS } from ${JSON.stringify(v15Registry.replaceAll('\\', '/'))};` : '';
const reviewExports = [
  ['ReachRecipeRevisions.ts', '* as recipes'], ['ReachAudit02Order.json', '{ default as reviewOrder }'],
  ['ReachExpeditionTiming.ts', '{ REACH_TIMING_LIMITS, localProductionTiming }'],
].filter(([file]) => existsSync(resolve(universe, 'src/reach', file)))
  .map(([file, names]) => `export ${names} from ${JSON.stringify(resolve(universe, 'src/reach', file).replaceAll('\\', '/'))};`)
  .join('\n');
const { rolldown } = await import(pathToFileURL(resolve(universe, 'node_modules/rolldown/dist/index.mjs')));
const THREE = await import(pathToFileURL(resolve(universe, 'node_modules/three/build/three.module.js')));
const bundle = await rolldown({
  input: '\0destination-list',
  external: (id) => id === 'three' || id.includes('i18n'),
  plugins: [{ name: 'destination-list',
    resolveId(id, importer) {
      if (id === '\0destination-list') return id;
      if (id.endsWith('?raw') && importer) return `${resolve(dirname(importer), id.slice(0, -4))}?raw`;
    },
    load(id) {
      if (id === '\0destination-list') return `
        export { REACH_PRODUCTION_ROUTE, REACH_DESTINATION_JUMP_STOPS, reachPreviewRoute } from ${JSON.stringify(resolve(universe, 'src/reach/ReachVoyageDirector.ts').replaceAll('\\', '/'))};
        export * as director from ${JSON.stringify(resolve(universe, 'src/reach/ReachVoyageDirector.ts').replaceAll('\\', '/'))};
        export { destinationRef } from ${JSON.stringify(resolve(universe, 'src/reach/ReachDestinations.ts').replaceAll('\\', '/'))};
        export { REACH_CONSOLIDATED_CATALOGUE } from ${JSON.stringify(resolve(universe, 'src/reach/ReachExtendedCatalogue.ts').replaceAll('\\', '/'))};
        export { convertReachDistance } from ${JSON.stringify(resolve(universe, 'src/reach/ReachDistanceUnits.ts').replaceAll('\\', '/'))};
        ${reviewExports}
        ${v15Export}`;
      if (id.endsWith('?raw')) return `export default ${JSON.stringify(readFileSync(id.slice(0, -4), 'utf8'))};`;
    },
  }],
});
const output = await bundle.generate({ format: 'cjs' });
await bundle.close();
const module = { exports: {} };
new Function('require', 'module', 'exports', output.output[0].code)(
  (id) => id === 'three' ? THREE : { _: (text) => text, fixed: String, fmtNum: String }, module, module.exports);
const { REACH_PRODUCTION_ROUTE, REACH_DESTINATION_JUMP_STOPS, reachPreviewRoute, destinationRef, director, REACH_V15_STOPS = [],
  REACH_CONSOLIDATED_CATALOGUE, convertReachDistance } = module.exports;
// Earth is the distance origin. Other Solar System separations are epoch-dependent and are not
// static catalogue waypoints. Unresolved catalogue entries stay null for the planner sort.
function plannerDistanceKm(id) {
  if (id === 'earth') return 0;
  // The host galaxy surrounds Earth; a single navigation anchor distance is not a meaningful sort key.
  if (id === 'galaxy:g0') return null;
  const entry = REACH_CONSOLIDATED_CATALOGUE.get(id);
  if (!entry) return null;
  const km = convertReachDistance(entry.anchor.distance.navigation, 'km').value;
  return Number.isFinite(km) && km >= 0 ? km : null;
}
const indices = new Map(REACH_DESTINATION_JUMP_STOPS.map((stop, index) => [stop.id, index]));
const stops = REACH_PRODUCTION_ROUTE.stops.map((stop, journeyIndex) => ({
  journeyIndex, distanceKm: plannerDistanceKm(stop.id),
  index: indices.get(stop.id), id: stop.id, token: String(indices.get(stop.id)), content: `V${REACH_PRODUCTION_ROUTE.version} production`,
  name: stop.label ?? stop.id.replace(/(^|[-:])([a-z])/g,
    (_, separator, letter) => `${separator === ':' ? ' ' : separator}${letter.toUpperCase()}`),
  fromSupported: destinationRef(stop).kind !== 'landmark',
}));
const stages = [...[1, 2, 3, 4].map(stage => [`v9-stage${stage}`, `V9 stage ${stage} DEV`]),
  ['v10-stage1', 'V10 stage 1 DEV'], ['v10-stage2', 'V10 stage 2 DEV'], ['v10-stage3', 'V10 stage 3 DEV'],
  ...[1, 2, 3].map(stage => [`v11-stage${stage}`, `V11 stage ${stage} DEV`])];
const development = stages.flatMap(([preview, content]) => {
  const route = reachPreviewRoute(preview);
  if (!route || route.stops.length < 2) throw new Error(`Missing ${preview} definitions`);
  return route.stops.slice(1).filter(stop => !preview.startsWith('v11-') || stop.developerEncounter).map(stop => ({
    id: stop.id, name: stop.label ?? stop.id, content,
    token: `${preview}:${stop.id}`,
  }));
});
development.push(...REACH_V15_STOPS.map(stop => ({
  id: stop.id, name: stop.label ?? stop.id, content: 'V15 isolated DEV',
  token: `v15:${stop.id}`,
})));
// Older Universe checkouts have no scoped stage registry.
for (const [stage, scoped] of director.REACH_SCOPED_PREVIEW_STOPS ?? []) {
  if (!stage.startsWith('v17-')) continue;
  development.push(...scoped.map(stop => ({ id: stop.id, name: stop.label ?? stop.id,
    content: `V17 stage ${stage.at(-1)} DEV`, token: `${stage}:${stop.id}` })));
}
const { recipes, reviewOrder, REACH_TIMING_LIMITS, localProductionTiming } = module.exports;
// Keep the registry emitted for packaging unchanged. Only the planner supplies a timing path.
const planner = Boolean(process.argv[3]);
const timer = planner ? localProductionTiming() : undefined;
let timing = planner ? JSON.parse(readFileSync(resolve(universe, 'src/reach/ReachTimingDefaults.json'), 'utf8')) : undefined;
if (process.argv[3] && existsSync(process.argv[3])) {
  try {
    if (statSync(process.argv[3]).size > 1048576) throw new Error('Configuration exceeds 1 MiB');
    const json = readFileSync(process.argv[3], 'utf8').replace(/^\uFEFF/, '');
    timer.replace(json);
    timing = JSON.parse(json);
  } catch (error) { console.error('Using V17.1 timing defaults:', error.message); }
}
const labels = { iss: 'ISS', jwst: 'JWST', newhorizons: 'New Horizons', pioneer10: 'Pioneer 10',
  pioneer11: 'Pioneer 11', voyager1: 'Voyager 1', voyager2: 'Voyager 2', parker: 'Parker Solar Probe',
  hubble: 'Hubble Space Telescope', halley: "Halley's Comet" };
if (planner) {
  for (const stop of stops) {
    stop.registryName = stop.name;
    stop.name = labels[stop.id] ?? stop.name;
    stop.content = 'V17.1 production';
  }
  stops.sort((a,b) => reviewOrder.indexOf(a.id) - reviewOrder.indexOf(b.id));
}
const review = stops.flatMap(stop => {
  if (!recipes || !reviewOrder || !REACH_TIMING_LIMITS) return [];
  const index = reviewOrder.indexOf(stop.id);
  if (index < 1) return [];
  const revisions = new Map();
  for (const channel of recipes.RECIPE_CHANNELS) {
    const recipe = recipes.selectRecipe(stop.id, channel);
    if (recipe && !revisions.has(recipe.revision)) {
      revisions.set(recipe.revision, {
        key: recipes.recipeKey(recipe), revision: recipe.revision, status: recipe.status,
        channel, demonstrationSeconds: recipe.demonstrationSeconds,
      });
    }
  }
  const pin = timer?.selectRecipe(stop.id);
  if (pin) {
    const preferred = revisions.get(pin.revision);
    if (!preferred || preferred.key !== recipes.recipeKey(pin)) throw new Error('Missing preferred recipe ' + stop.id);
    preferred.channel = timer.recipeChannel;
    const recipe = recipes.selectRecipe(stop.id, preferred.channel);
    preferred.composition = recipe.observation.kind;
    preferred.production = true;
  }
  return revisions.size ? [{ ...stop, outbound: reviewOrder[index - 1], inbound: reviewOrder[index + 1] ?? null,
    revisions: [...revisions.values()].sort((a,b) => Number(!!b.production) - Number(!!a.production)) }] : [];
});
if (planner && process.argv.includes('--validate')) {
  const milkyWay = stops.find(stop => stop.id === 'galaxy:g0');
  if (!milkyWay || milkyWay.distanceKm !== null) throw new Error('Milky Way must remain outside static Earth-distance sorting.');
  for (const from of stops) for (const to of stops) {
    const route = director.reachDestinationTestRoute(from.index, to.index);
    if (from.fromSupported && from.id !== to.id
      ? route?.stops[0].id !== from.id || route.stops[1].id !== to.id : route !== null)
      throw new Error('Unexpected FROM/TO mapping: ' + from.id + ' to ' + to.id);
  }
}
process.stdout.write(JSON.stringify({ version: REACH_PRODUCTION_ROUTE.version, stops, development,
  review, timing, maxObservation: REACH_TIMING_LIMITS?.dwell ?? 0 }));
