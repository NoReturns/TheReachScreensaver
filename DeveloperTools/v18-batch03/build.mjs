// Builds the isolated V18 Batch 3 candidate (3I/ATLAS), which also holds Batches 1 and 2, from the current Universe working tree.
//   node DeveloperTools/v18-batch03/build.mjs [name]
// The comet is drawn as the owner accepted it (treatment A, 'grains'). Needs kernel/ (ephemeris.py) and meshes/ (nucleus.py, dust.py)
// in artifacts/v18-batch03, and the Batch 2 meshes. Reads the installed package for its executable only. Writes only artifacts/v18-batch03/<name>.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, renameSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { plannerTransform } from '../build-destination-planner.mjs';

const name = process.argv[2] ?? 'host';
if (name === 'grains' || name === 'volume') throw new Error('There is one treatment now: node DeveloperTools/v18-batch03/build.mjs [name]');
if (!/^[a-z0-9-]+$/.test(name)) throw new Error('Use a lowercase build name');
const repo = resolve(import.meta.dirname, '../..'), web = resolve(repo, '../Universe');
const data = process.env.LOCALAPPDATA, installed = resolve(data, 'Programs/TheReachScreensaver');
const root = resolve(repo, 'artifacts/v18-batch03'), batch2 = resolve(repo, 'artifacts/v18-batch02');
const host = resolve(root, name), pending = resolve(root, 'building-' + Date.now());
if (existsSync(host)) throw new Error('Build exists. Move it aside first: ' + host);
const timing = JSON.stringify(JSON.parse(execFileSync(process.execPath, [resolve(repo, 'DeveloperTools/list-destination-jumps.mjs'), web,
  '--planner',
  resolve(data, 'TheReachScreensaver/timing-v17.1.json')], { cwd: web, encoding: 'utf8', maxBuffer: 1 << 28 })).timing);
for (const key of Object.keys(process.env)) if (/^(VITE_REACH_|REACH_)/i.test(key)) delete process.env[key];
Object.assign(process.env, { REACH_KERNEL_INPUT: resolve(root, 'kernel'), VITE_REACH_ASTRONOMICAL_PILOT: '1',
  VITE_REACH_LONG_EPHEMERIS: '1', VITE_REACH_AUDIT02_DH: '1', BUILD_ID: 'reach-v18-batch3-candidate' });
process.chdir(web);
const { build } = await import(pathToFileURL(resolve(web, 'node_modules/vite/dist/node/index.js')));
mkdirSync(pending, { recursive: true });
await build({ root: web, envDir: false, configLoader: 'runner', logLevel: 'warn',
  define: { __REACH_V18_BATCH1__: 'true', __REACH_V18_BATCH2__: 'true', __REACH_V18_BATCH3__: 'true' },
  build: { outDir: resolve(pending, 'dist'), emptyOutDir: false },
  plugins: [{ name: 'reach-planner', enforce: 'pre', transform: (code, id) => plannerTransform(code, id, timing) }] });
mkdirSync(resolve(pending, 'dist/reach-smallbodies'));
for (const body of ['didymos', 'dimorphos', 'boulder', 'hyperion', 'chariklo'])
  copyFileSync(resolve(batch2, 'meshes', body + '.bin'), resolve(pending, 'dist/reach-smallbodies', body + '.bin'));
for (const body of ['atlas3i', 'atlas3i-dust'])
  copyFileSync(resolve(root, 'meshes', body + '.bin'), resolve(pending, 'dist/reach-smallbodies', body + '.bin'));
copyFileSync(resolve(installed, 'TheReachScreensaver.exe'), resolve(pending, 'TheReachScreensaver.exe'));
copyFileSync(resolve(web, 'src/reach/ReachTimingDefaults.json'), resolve(pending, 'timing-defaults.json'));
renameSync(pending, host);
console.log('Candidate ready: ' + host);
