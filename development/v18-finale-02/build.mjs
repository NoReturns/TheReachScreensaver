// Builds the isolated finale R3 candidate: node build.mjs [--replace]
// Output: artifacts/v18-integration/planner-host-cmb-r3-candidate-261218 (git-ignored). The working planner host, the preserved R2
// host and the installed screensaver are not written. The pinned executable and the data assets are copied from the R2 host.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { plannerTransform } from '../../DeveloperTools/build-destination-planner.mjs';
import { gitHead, kernelDigest, universeReachDigest } from '../../DeveloperTools/integration-planner-provenance.mjs';
import { bootstrap, finalePlugin } from './integrate.mjs';

const repo = resolve(import.meta.dirname, '../..'), web = resolve(repo, '../Universe'), root = resolve(repo, 'artifacts/v18-integration');
const r2 = resolve(root, 'planner-host-cmb-r2-accepted-261218'), host = resolve(root, 'planner-host-cmb-r3-candidate-261218');
const pending = host + '-building';
const BUILD = 'reach-v18-finale-02-r3';
const sha = path => createHash('sha256').update(readFileSync(path)).digest('hex');
const walk = dir => readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(resolve(dir, e.name)) : [resolve(dir, e.name)]);
if (existsSync(host) && !process.argv.includes('--replace')) throw new Error('The R3 candidate exists. Use --replace to rebuild it.');
rmSync(pending, { recursive: true, force: true });

const roster = JSON.parse(execFileSync(process.execPath, [resolve(repo, 'DeveloperTools/list-destination-jumps.mjs'), web, '--planner', '--integration', '--validate'], { cwd: web, encoding: 'utf8', maxBuffer: 1 << 28 }));
const moon = roster.stops.find(s => s.id === 'moon')?.index;
if (!Number.isInteger(moon) || moon === 0) throw new Error('The Moon is missing from the roster.');
for (const key of Object.keys(process.env)) if (/^(VITE_REACH_|REACH_)/i.test(key)) delete process.env[key];
Object.assign(process.env, { REACH_KERNEL_INPUT: resolve(repo, 'artifacts/v18-batch03/kernel'), VITE_REACH_LOCAL_171: '1', BUILD_ID: BUILD });
process.chdir(web);
const { build } = await import(pathToFileURL(resolve(web, 'node_modules/vite/dist/node/index.js')));
mkdirSync(pending, { recursive: true });
const timing = JSON.stringify(roster.timing);
await build({ root: web, envDir: false, configLoader: 'runner', logLevel: 'warn',
  define: Object.fromEntries(['BATCH1', 'BATCH2', 'BATCH3', 'INTEGRATION_CANDIDATE', 'INTEGRATION_COMA', 'INTEGRATION_SATURN'].map(k => [`__REACH_V18_${k}__`, 'true'])),
  build: { outDir: resolve(pending, 'dist'), emptyOutDir: false },
  plugins: [{ name: 'reach-integration-planner', enforce: 'pre', transform: (code, id) => plannerTransform(code, id, timing) }, finalePlugin(web)] });
process.chdir(repo);
for (const part of ['dist/cmb-journey', 'dist/reach-smallbodies', 'dist/reach-survey', 'TheReachScreensaver.exe', 'timing-defaults.json']) cpSync(resolve(r2, part), resolve(pending, part), { recursive: true });
const page = resolve(pending, 'dist/index.html'), html = readFileSync(page, 'utf8');
if (html.split('<head>').length !== 2) throw new Error('Expected one head element in the planner page.');
writeFileSync(page, html.replace('<head>', () => '<head>' + bootstrap(moon)));
const files = Object.fromEntries(walk(pending).map(f => [relative(pending, f).replaceAll('\\', '/'), sha(f)]).sort(([a], [b]) => a < b ? -1 : 1));
writeFileSync(resolve(pending, 'FINALE-R3-MANIFEST.json'), JSON.stringify({ schema: 'reach.v18-finale-r3.v1', buildId: BUILD, universeHead: gitHead(web),
  universeReachDigest: universeReachDigest(web), kernel: kernelDigest(repo), hostSource: 'planner-host-cmb-r2-accepted-261218',
  sources: Object.fromEntries(['path.js', 'sky.js', 'finale.js', 'integrate.mjs'].map(f => [f, sha(resolve(import.meta.dirname, f))]).concat([['r2/web.js', sha(resolve(repo, 'development/v18-batch11-stage04/finale/web.js'))]])),
  files, createdAt: new Date().toISOString() }, null, 1) + '\n');
rmSync(host, { recursive: true, force: true });
renameSync(pending, host);
console.log(host, Object.keys(files).length, 'files');
