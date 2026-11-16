// Read the live sibling definitions; no IDs, coordinates or presentation data are copied.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
const universe = resolve(dirname(fileURLToPath(import.meta.url)), '../../Universe');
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
        export { REACH_V8_ROUTE as REACH_PRODUCTION_ROUTE, reachPreviewRoute } from ${JSON.stringify(resolve(universe, 'src/reach/ReachVoyageDirector.ts').replaceAll('\\', '/'))};
        export { destinationRef } from ${JSON.stringify(resolve(universe, 'src/reach/ReachDestinations.ts').replaceAll('\\', '/'))};`;
      if (id.endsWith('?raw')) return `export default ${JSON.stringify(readFileSync(id.slice(0, -4), 'utf8'))};`;
    },
  }],
});
const output = await bundle.generate({ format: 'cjs' });
await bundle.close();
const module = { exports: {} };
new Function('require', 'module', 'exports', output.output[0].code)(
  (id) => id === 'three' ? THREE : { _: (text) => text, fixed: String, fmtNum: String }, module, module.exports);
const { REACH_PRODUCTION_ROUTE, reachPreviewRoute, destinationRef } = module.exports;
const stops = REACH_PRODUCTION_ROUTE.stops.map((stop, index) => ({
  index, id: stop.id, token: String(index), content: 'V8 production',
  name: stop.label ?? stop.id.replace(/(^|[-:])([a-z])/g,
    (_, separator, letter) => `${separator === ':' ? ' ' : separator}${letter.toUpperCase()}`),
  fromSupported: destinationRef(stop).kind !== 'landmark',
}));
const development = [1, 2, 3, 4].flatMap(stage => {
  const preview = `v9-stage${stage}`;
  const route = reachPreviewRoute(preview);
  if (!route || route.stops.length < 2) throw new Error(`Missing ${preview} definitions`);
  return route.stops.slice(1).map(stop => ({
    id: stop.id, name: stop.label ?? stop.id, content: `V9 stage ${stage} DEV`,
    token: `${preview}:${stop.id}`,
  }));
});
process.stdout.write(JSON.stringify({ version: REACH_PRODUCTION_ROUTE.version, stops, development }));
