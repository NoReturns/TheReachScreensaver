// Read the production definitions and the local isolated V15 registry when present.
import { existsSync, readFileSync } from 'node:fs';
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
  ['ReachExpeditionTiming.ts', '{ REACH_TIMING_LIMITS }'],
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
const { REACH_PRODUCTION_ROUTE, REACH_DESTINATION_JUMP_STOPS, reachPreviewRoute, destinationRef, director, REACH_V15_STOPS = [] } = module.exports;
const indices = new Map(REACH_DESTINATION_JUMP_STOPS.map((stop, index) => [stop.id, index]));
const stops = REACH_PRODUCTION_ROUTE.stops.map(stop => ({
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
const { recipes, reviewOrder, REACH_TIMING_LIMITS } = module.exports;
const review = stops.flatMap(stop => {
  if (!recipes || !reviewOrder || !REACH_TIMING_LIMITS) return [];
  const index = reviewOrder.indexOf(stop.id);
  if (index < 1 || index >= reviewOrder.length - 1) return [];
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
  return revisions.size ? [{ ...stop, outbound: reviewOrder[index - 1], inbound: reviewOrder[index + 1],
    revisions: [...revisions.values()] }] : [];
});
process.stdout.write(JSON.stringify({ version: REACH_PRODUCTION_ROUTE.version, stops, development,
  review, maxObservation: REACH_TIMING_LIMITS?.dwell ?? 0 }));
