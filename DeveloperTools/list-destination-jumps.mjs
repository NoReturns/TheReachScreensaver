// Read production or V18 integration definitions from Universe for the Destination Planner.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const universe = argv[0] ? resolve(argv[0]) : resolve(here, '../../Universe');
const flags = new Set(argv.slice(1).filter(a => a.startsWith('--')));
const integration = flags.has('--integration');
const productionSuccessor = flags.has('--production-successor');
const planner = flags.has('--planner');
const validate = flags.has('--validate');
const timingPath = argv.slice(1).find(a => !a.startsWith('--'));

const v15Registry = resolve(here, '../artifacts/v15-consolidation/Universe/src/reach/ReachV15Preview.ts');
const v15Export = existsSync(v15Registry)
  ? `export { REACH_V15_STOPS } from ${JSON.stringify(v15Registry.replaceAll('\\', '/'))};` : '';
const reviewExports = [
  ['ReachRecipeRevisions.ts', '* as recipes'],
  ['ReachAudit02Order.json', '{ default as reviewOrder }'],
  ['ReachExpeditionTiming.ts', '{ REACH_TIMING_LIMITS, localProductionTiming, productionSuccessorPlannerTiming }'],
  ['ReachV18IntegrationGate.ts', '{ REACH_V18_SUCCESSOR_STOP_COUNT }'],
  ['ReachStellarPhotosphereIntegration.ts', '{ integrationStellarRecipeRevision }'],
].filter(([file]) => existsSync(resolve(universe, 'src/reach', file)))
  .map(([file, names]) => `export ${names} from ${JSON.stringify(resolve(universe, 'src/reach', file).replaceAll('\\', '/'))};`)
  .join('\n');

const { rolldown } = await import(pathToFileURL(resolve(universe, 'node_modules/rolldown/dist/index.mjs')));
const THREE = await import(pathToFileURL(resolve(universe, 'node_modules/three/build/three.module.js')));
const defines = integration ? {
  __REACH_V18_BATCH1__: 'true',
  __REACH_V18_BATCH2__: 'true',
  __REACH_V18_BATCH3__: 'true',
  __REACH_V18_INTEGRATION_CANDIDATE__: 'true',
  __REACH_V18_INTEGRATION_COMA__: 'true',
  __REACH_V18_INTEGRATION_SATURN__: 'true',
} : productionSuccessor ? {
  __REACH_V18_BATCH1__: 'true',
  __REACH_V18_BATCH2__: 'true',
  __REACH_V18_BATCH3__: 'true',
  __REACH_V18_PRODUCTION_SUCCESSOR__: 'true',
  __REACH_V18_INTEGRATION_COMA__: 'true',
  __REACH_V18_INTEGRATION_SATURN__: 'true',
} : undefined;

const bundle = await rolldown({
  input: '\0destination-list',
  external: (id) => id === 'three' || id.includes('i18n'),
  transform: defines ? { define: defines } : undefined,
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
  REACH_CONSOLIDATED_CATALOGUE, convertReachDistance, REACH_V18_SUCCESSOR_STOP_COUNT } = module.exports;

function plannerDistanceKm(id) {
  if (id === 'earth') return 0;
  if (id === 'galaxy:g0') return null;
  const entry = REACH_CONSOLIDATED_CATALOGUE.get(id);
  if (!entry) return null;
  const km = convertReachDistance(entry.anchor.distance.navigation, 'km').value;
  return Number.isFinite(km) && km >= 0 ? km : null;
}

const jumpById = new Map(REACH_DESTINATION_JUMP_STOPS.map((stop, index) => [stop.id, index]));
const routeStops = REACH_PRODUCTION_ROUTE.stops;
const successorRoute = integration || productionSuccessor;
const expectedStopCount = successorRoute ? REACH_V18_SUCCESSOR_STOP_COUNT : routeStops.length;

if (routeStops.length !== expectedStopCount) {
  throw new Error(`Itinerary stop count ${routeStops.length} does not match expected ${expectedStopCount}.`);
}
if (REACH_DESTINATION_JUMP_STOPS.length < expectedStopCount) {
  throw new Error(`Jump registry has ${REACH_DESTINATION_JUMP_STOPS.length} stops; expected at least ${expectedStopCount}.`);
}
for (const stop of routeStops) {
  if (!jumpById.has(stop.id)) throw new Error('Route stop missing from jump registry: ' + stop.id);
}
if (new Set(routeStops.map(s => s.id)).size !== routeStops.length) {
  throw new Error('Duplicate destination ids in the integration itinerary.');
}

const stops = routeStops.map((stop, journeyIndex) => ({
  journeyIndex,
  routeIndex: journeyIndex,
  distanceKm: plannerDistanceKm(stop.id),
  index: jumpById.get(stop.id),
  id: stop.id,
  token: String(jumpById.get(stop.id)),
  content: integration ? 'V18 integration' : productionSuccessor ? 'V18 production successor' : `V${REACH_PRODUCTION_ROUTE.version} production`,
  name: stop.label ?? stop.id.replace(/(^|[-:])([a-z])/g,
    (_, separator, letter) => `${separator === ':' ? ' ' : separator}${letter.toUpperCase()}`),
  fromSupported: destinationRef(stop).kind !== 'landmark',
}));

let development = [];
if (!successorRoute) {
  const stages = [...[1, 2, 3, 4].map(stage => [`v9-stage${stage}`, `V9 stage ${stage} DEV`]),
    ['v10-stage1', 'V10 stage 1 DEV'], ['v10-stage2', 'V10 stage 2 DEV'], ['v10-stage3', 'V10 stage 3 DEV'],
    ...[1, 2, 3].map(stage => [`v11-stage${stage}`, `V11 stage ${stage} DEV`])];
  development = stages.flatMap(([preview, content]) => {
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
  for (const [stage, scoped] of director.REACH_SCOPED_PREVIEW_STOPS ?? []) {
    if (!stage.startsWith('v17-')) continue;
    development.push(...scoped.map(stop => ({ id: stop.id, name: stop.label ?? stop.id,
      content: `V17 stage ${stage.at(-1)} DEV`, token: `${stage}:${stop.id}` })));
  }
}

// Development only: the Batch 11 scale journey from Earth. It is not a stop, so the itinerary, jump tokens and checkpoints are unchanged.
if (integration) development.push({ id: 'cmb-journey', name: 'Cosmic Microwave Background — Journey from Earth',
  content: 'V18 Batch 11 DEV', token: 'cmb-journey' });

const { recipes, reviewOrder: audit02ReviewOrder, REACH_TIMING_LIMITS, localProductionTiming } = module.exports;
const reviewOrder = successorRoute ? routeStops.map(s => s.id) : audit02ReviewOrder;

const { productionSuccessorPlannerTiming } = module.exports;
const timer = planner && !successorRoute ? localProductionTiming()
  : planner && productionSuccessor && productionSuccessorPlannerTiming ? productionSuccessorPlannerTiming() : undefined;
let timing = planner ? JSON.parse(readFileSync(resolve(universe, 'src/reach/ReachTimingDefaults.json'), 'utf8')) : undefined;
if (timingPath && existsSync(timingPath)) {
  try {
    if (statSync(timingPath).size > 1048576) throw new Error('Configuration exceeds 1 MiB');
    const json = readFileSync(timingPath, 'utf8').replace(/^\uFEFF/, '');
    timer?.replace(json);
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
    stop.content = integration ? 'reach-v18-integration-stage-03d' : productionSuccessor ? 'reach-v18-production-successor' : 'V17.1 production';
  }
  if (!successorRoute) stops.sort((a, b) => audit02ReviewOrder.indexOf(a.id) - audit02ReviewOrder.indexOf(b.id));
}

function integrationDefaultChannel(destinationId, revisions) {
  const accepted = recipes.selectRecipe(destinationId, 'accepted');
  const candidate = recipes.selectRecipe(destinationId, 'candidate');
  const acceptedKey = accepted ? recipes.recipeKey(accepted) : null;
  const candidateKey = candidate ? recipes.recipeKey(candidate) : null;
  if (candidateKey && candidateKey !== acceptedKey) {
    const row = revisions.get(candidate.revision);
    if (row && row.key === candidateKey) return { key: candidateKey, channel: 'candidate' };
  }
  if (acceptedKey) {
    const row = revisions.get(accepted.revision);
    if (row && row.key === acceptedKey) return { key: acceptedKey, channel: 'accepted' };
  }
  return null;
}

const review = stops.flatMap(stop => {
  if (!recipes || !REACH_TIMING_LIMITS) return [];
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
  const pin = !successorRoute ? timer?.selectRecipe(stop.id) : null;
  if (pin) {
    const preferred = revisions.get(pin.revision);
    if (!preferred || preferred.key !== recipes.recipeKey(pin)) throw new Error('Missing preferred recipe ' + stop.id);
    preferred.channel = timer.recipeChannel;
    const recipe = recipes.selectRecipe(stop.id, preferred.channel);
    preferred.composition = recipe.observation.kind;
    preferred.production = true;
  }
  const integrationDefault = integration ? integrationDefaultChannel(stop.id, revisions) : null;
  if (integrationDefault) {
    for (const row of revisions.values()) {
      row.integrationPreferred = row.key === integrationDefault.key && row.channel === integrationDefault.channel;
    }
  }
  const sorted = [...revisions.values()].sort((a, b) =>
    Number(!!b.integrationPreferred) - Number(!!a.integrationPreferred)
    || Number(!!b.production) - Number(!!a.production)
    || a.revision - b.revision);
  return sorted.length ? [{ ...stop, outbound: reviewOrder[index - 1], inbound: reviewOrder[index + 1] ?? null,
    revisions: sorted }] : [];
});

if (planner && validate) {
  const milkyWay = stops.find(stop => stop.id === 'galaxy:g0');
  if (!milkyWay || milkyWay.distanceKm !== null) throw new Error('Milky Way must remain outside static Earth-distance sorting.');
  for (const from of stops) for (const to of stops) {
    const route = director.reachDestinationTestRoute(from.index, to.index);
    if (from.fromSupported && from.id !== to.id
      ? route?.stops[0].id !== from.id || route.stops[1].id !== to.id : route !== null)
      throw new Error('Unexpected FROM/TO mapping: ' + from.id + ' to ' + to.id);
  }
  const tokens = stops.map(s => s.token);
  if (new Set(tokens).size !== tokens.length) throw new Error('Duplicate jump tokens.');
  for (const stop of stops) {
    if (REACH_DESTINATION_JUMP_STOPS[stop.index]?.id !== stop.id) {
      throw new Error(`Jump registry mismatch at token ${stop.token} for ${stop.id}.`);
    }
  }
}

const { integrationStellarRecipeRevision } = module.exports;
const integrationChecks = integration ? Object.fromEntries([
  'l-v14-bootes', 'l-v18-coma', 'sun', 'star:c80155', 'star:c15247', 'star:c29786',
].map(id => {
  const stellarRev = integrationStellarRecipeRevision?.(id, 'accepted');
  const accepted = recipes.selectRecipe(id, 'accepted');
  const candidate = recipes.selectRecipe(id, 'candidate');
  return [id, {
    accepted: stellarRev != null ? `${id}@${stellarRev}` : (accepted ? recipes.recipeKey(accepted) : null),
    candidate: candidate ? recipes.recipeKey(candidate) : null,
  }];
})) : undefined;

process.stdout.write(JSON.stringify({
  mode: integration ? 'v18-integration' : productionSuccessor ? 'v18-production-successor' : 'production',
  buildId: integration ? 'reach-v18-integration-stage-03d' : productionSuccessor ? 'reach-v18-production-candidate-stabilization-04' : 'reach-v17.1-planner',
  expectedStopCount,
  version: REACH_PRODUCTION_ROUTE.version,
  jumpStopCount: REACH_DESTINATION_JUMP_STOPS.length,
  stops, development, review, timing,
  maxObservation: REACH_TIMING_LIMITS?.dwell ?? 0,
  integrationChecks,
}));