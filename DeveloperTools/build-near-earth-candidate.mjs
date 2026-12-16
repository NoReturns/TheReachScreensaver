// Builds the isolated near-Earth placement candidate for the Destination Planner from the current
// (uncommitted) Universe sources. Same private adaptation and build flags as the RC1 planner bundle.
// Reads the installed package for its executable and kernel; writes only artifacts/destination-jump/near-earth-candidate/host.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, renameSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { plannerTransform } from './build-destination-planner.mjs';

const repo = resolve(import.meta.dirname, '..');
const web = resolve(repo, '../Universe');
const data = process.env.LOCALAPPDATA;
const installed = resolve(data, 'Programs/TheReachScreensaver');
const root = resolve(repo, 'artifacts/destination-jump/near-earth-candidate');
const host = resolve(root, 'host'), pending = resolve(root, 'building-' + Date.now());
if (existsSync(host)) throw new Error('Candidate exists. Move it aside before rebuilding: ' + host);
const timing = JSON.stringify(JSON.parse(execFileSync(process.execPath, [resolve(import.meta.dirname, 'list-destination-jumps.mjs'), web,
  '--planner', resolve(data, 'TheReachScreensaver/timing-v17.1.json')], { cwd: web, encoding: 'utf8', maxBuffer: 1 << 28 })).timing);
for (const key of Object.keys(process.env)) if (/^(VITE_REACH_|REACH_)/i.test(key)) delete process.env[key];
Object.assign(process.env, { REACH_KERNEL_INPUT: resolve(installed, 'dist/reach-kernel'), VITE_REACH_ASTRONOMICAL_PILOT: '1',
  VITE_REACH_LONG_EPHEMERIS: '1', VITE_REACH_AUDIT02_DH: '1', BUILD_ID: 'reach-v17.1-near-earth-candidate' });
process.chdir(web);
const { build } = await import(pathToFileURL(resolve(web, 'node_modules/vite/dist/node/index.js')));
mkdirSync(pending, { recursive: true });
await build({ root: web, envDir: false, configLoader: 'runner', build: { outDir: resolve(pending, 'dist'), emptyOutDir: false },
  plugins: [{ name: 'reach-planner', enforce: 'pre', transform: (code, id) => plannerTransform(code, id, timing) }] });
copyFileSync(resolve(installed, 'TheReachScreensaver.exe'), resolve(pending, 'TheReachScreensaver.exe'));
renameSync(pending, host);
console.log('Candidate ready: ' + host);
