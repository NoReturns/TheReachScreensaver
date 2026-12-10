// Build an isolated D-H timing-pilot web bundle for Stage 01 full-app evidence.
// Usage: node build-app-bundle.mjs <web root> <out dir> <build id>
// Same flags as DeveloperTools/build-reach-timing-bundle.mjs, but into a disposable artifacts
// folder and from either the candidate tree or the reconstructed 2f0a713 baseline tree.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [webArg, outArg, buildId] = process.argv.slice(2);
assert.ok(webArg && outArg && buildId, 'usage: <web root> <out dir> <build id>');
const root = resolve(import.meta.dirname, '../..');
const web = resolve(webArg);
const out = resolve(outArg);
assert.ok(out.startsWith(resolve(root, 'artifacts')), 'Stage 01 bundles stay under artifacts/');
const kernel = resolve(root, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
assert.ok(existsSync(resolve(kernel, 'index.json')), 'Accepted local kernel is missing');
process.chdir(web);
for (const key of Object.keys(process.env)) if (/^(REACH_|VITE_REACH_|WEBVIEW2_)/i.test(key)) delete process.env[key];
Object.assign(process.env, {
  VITE_REACH_ASTRONOMICAL_PILOT: '1', VITE_REACH_LONG_EPHEMERIS: '1', VITE_REACH_AUDIT02_DH: '1',
  REACH_KERNEL_INPUT: kernel, BUILD_ID: buildId,
});
const require = createRequire(resolve(web, 'package.json'));
const { build } = await import(pathToFileURL(resolve(require.resolve('vite/package.json'), '../dist/node/index.js')));
await build({ root: web, configLoader: 'native', logLevel: 'warn', build: { outDir: out, emptyOutDir: true } });
console.log('Stage 01 app bundle: ' + out);
