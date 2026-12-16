// Isolated local:v17-1 bundle with V18 Batches 1–3 insertions (257-stop successor fixture).
// Usage: node DeveloperTools/v18-integration/build-local171-expanded.mjs [name]
import { copyFileSync, mkdirSync, existsSync, renameSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const name = process.argv[2] ?? 'web';
if (!/^[a-z0-9-]+$/.test(name)) throw new Error('Use a lowercase build name');
const repo = resolve(import.meta.dirname, '../..');
const web = resolve(repo, '../Universe');
const root = resolve(repo, 'artifacts/v18-integration');
const host = resolve(root, name);
const pending = resolve(root, 'building-' + Date.now());
if (existsSync(host)) throw new Error('Build exists. Move aside first: ' + host);
const kernelInput = resolve(repo, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel');
if (!existsSync(kernelInput)) throw new Error('Missing REACH_KERNEL_INPUT tree: ' + kernelInput);
for (const key of Object.keys(process.env)) if (/^(VITE_REACH_|REACH_)/i.test(key)) delete process.env[key];
Object.assign(process.env, {
  VITE_REACH_LOCAL_171: '1',
  REACH_KERNEL_INPUT: kernelInput,
  BUILD_ID: 'reach-v18-integration-local171-expanded',
});
process.chdir(web);
const { build } = await import(pathToFileURL(resolve(web, 'node_modules/vite/dist/node/index.js')));
mkdirSync(pending, { recursive: true });
await build({
  root: web, envDir: false, configLoader: 'runner', logLevel: 'warn',
  define: { __REACH_V18_BATCH1__: 'true', __REACH_V18_BATCH2__: 'true', __REACH_V18_BATCH3__: 'true' },
  build: { outDir: resolve(pending, 'dist'), emptyOutDir: false },
});
mkdirSync(resolve(pending, 'dist/reach-smallbodies'), { recursive: true });
const batch2 = resolve(repo, 'artifacts/v18-batch02');
const batch3 = resolve(repo, 'artifacts/v18-batch03');
for (const body of ['didymos', 'dimorphos', 'boulder', 'hyperion', 'chariklo'])
  copyFileSync(resolve(batch2, 'meshes', body + '.bin'), resolve(pending, 'dist/reach-smallbodies', body + '.bin'));
for (const body of ['atlas3i', 'atlas3i-dust'])
  copyFileSync(resolve(batch3, 'meshes', body + '.bin'), resolve(pending, 'dist/reach-smallbodies', body + '.bin'));
renameSync(pending, host);
console.log('Expanded local171 bundle: ' + host);