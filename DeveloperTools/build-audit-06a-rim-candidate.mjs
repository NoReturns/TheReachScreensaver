// REACH-AUDIT-06A-R1: isolated planner host from current Universe (galaxy rim sampler fix).
// Same procedure as build-near-earth-candidate.mjs; separate output folder only.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, renameSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { plannerTransform } from './build-destination-planner.mjs';

const repo = resolve(import.meta.dirname, '..');
const web = resolve(repo, '../Universe');
const data = process.env.LOCALAPPDATA;
const installed = resolve(data, 'Programs/TheReachScreensaver');
const root = resolve(repo, 'artifacts/reach-audit-06a-r1/candidate-host');
const host = resolve(root, 'host');
const pending = resolve(root, 'building-' + Date.now());
if (existsSync(host)) throw new Error('Candidate exists. Remove or rename: ' + host);
const timing = JSON.stringify(JSON.parse(execFileSync(process.execPath, [
  resolve(import.meta.dirname, 'list-destination-jumps.mjs'), web,
  resolve(data, 'TheReachScreensaver/timing-v17.1.json'),
], { cwd: web, encoding: 'utf8', maxBuffer: 1 << 28 })).timing);
for (const key of Object.keys(process.env)) if (/^(VITE_REACH_|REACH_)/i.test(key)) delete process.env[key];
Object.assign(process.env, {
  REACH_KERNEL_INPUT: resolve(installed, 'dist/reach-kernel'),
  VITE_REACH_ASTRONOMICAL_PILOT: '1',
  VITE_REACH_LONG_EPHEMERIS: '1',
  VITE_REACH_AUDIT02_DH: '1',
  BUILD_ID: 'reach-audit-06a-r1-rim',
});
process.chdir(web);
const { build } = await import(pathToFileURL(resolve(web, 'node_modules/vite/dist/node/index.js')));
mkdirSync(pending, { recursive: true });
await build({
  root: web, envDir: false, configLoader: 'runner',
  build: { outDir: resolve(pending, 'dist'), emptyOutDir: false },
  plugins: [{ name: 'reach-planner', enforce: 'pre', transform: (code, id) => plannerTransform(code, id, timing) }],
});
copyFileSync(resolve(installed, 'TheReachScreensaver.exe'), resolve(pending, 'TheReachScreensaver.exe'));
renameSync(pending, host);
console.log('REACH-AUDIT-06A-R1 candidate host ready:', host);
console.log('See development/reach-audit-06a-r1/OWNER-REVIEW.md');