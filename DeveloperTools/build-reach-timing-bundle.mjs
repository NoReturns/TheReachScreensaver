// Build the uninstrumented, isolated D-H timing bundle beside a development host.
// Usage: node DeveloperTools/build-reach-timing-bundle.mjs <host build folder> [--web-only]
// --web-only skips the check for a development host, for tests that serve the bundle themselves.
// The bundle carries the packaged timing defaults and reads external timing data only through the
// isolated development host. It never writes the installed V17 checkpoint key.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '..');
const web = resolve(root, '../Universe');
const hostFolder = process.argv[2] ? resolve(process.argv[2]) : resolve(root, 'artifacts/v17-timing-implementation/host');
assert.ok(process.argv.includes('--web-only') || existsSync(resolve(hostFolder, 'TheReachScreensaver.dll')), 'Build the development host into this folder first');
assert.ok(!hostFolder.toLowerCase().includes('\\publish\\'), 'Never build the timing bundle into a release folder');
const kernel = resolve(root, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
assert.ok(existsSync(resolve(kernel, 'index.json')), 'Accepted local kernel is missing');

process.chdir(web);
for (const key of Object.keys(process.env)) {
  if (/^(REACH_|VITE_REACH_|WEBVIEW2_)/i.test(key)) delete process.env[key];
}
Object.assign(process.env, {
  VITE_REACH_ASTRONOMICAL_PILOT: '1', VITE_REACH_LONG_EPHEMERIS: '1', VITE_REACH_AUDIT02_DH: '1',
  REACH_KERNEL_INPUT: kernel, BUILD_ID: 'v17-timing-implementation-01',
});
const require = createRequire(resolve(web, 'package.json'));
const { build } = await import(pathToFileURL(resolve(require.resolve('vite/package.json'), '../dist/node/index.js')));
await build({ configLoader: 'native', logLevel: 'warn', build: { outDir: resolve(hostFolder, 'dist'), emptyOutDir: true } });
console.log('Timing development bundle: ' + resolve(hostFolder, 'dist'));
