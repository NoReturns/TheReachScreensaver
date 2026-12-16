// Builds the isolated REACH-V18-SATURN-RINGS-S1 or S2 review candidate from the current Universe working tree.
//   node DeveloperTools/v18-saturn-rings/build.mjs [name] [page]
// page: saturn-rings (S1 fixture, default) or saturn-traverse (S2 ring-plane traversal fixture).
// The candidate's web bundle is the development fixture saturn-rings.html (served as index.html), which draws Saturn with the
// production BodyView and either the production rings (control) or the S1 candidate rings. It holds no journey, itinerary or
// catalogue changes. Reads the installed package for its executable only. Writes only artifacts/v18-saturn-rings/<name>.
import { copyFileSync, existsSync, mkdirSync, renameSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const name = process.argv[2] ?? 'host';
const page = process.argv[3] ?? 'saturn-rings';
if (!['saturn-rings', 'saturn-traverse'].includes(page)) throw new Error('page: saturn-rings or saturn-traverse');
if (!/^[a-z0-9-]+$/.test(name)) throw new Error('Use a lowercase build name');
const repo = resolve(import.meta.dirname, '../..'), web = resolve(repo, '../Universe');
const installed = resolve(process.env.LOCALAPPDATA, 'Programs/TheReachScreensaver');
const root = resolve(repo, 'artifacts/v18-saturn-rings');
const host = resolve(root, name), pending = resolve(root, 'building-' + Date.now());
if (existsSync(host)) throw new Error('Build exists. Move it aside first: ' + host);
for (const key of Object.keys(process.env)) if (/^(VITE_REACH_|REACH_)/i.test(key)) delete process.env[key];
process.env.BUILD_ID = page === 'saturn-traverse' ? 'reach-v18-saturn-rings-s2' : 'reach-v18-saturn-rings-s1';
process.chdir(web);
const { build } = await import(pathToFileURL(resolve(web, 'node_modules/vite/dist/node/index.js')));
mkdirSync(pending, { recursive: true });
try {
  await build({ root: web, envDir: false, configLoader: 'runner', logLevel: 'warn', publicDir: false,
    build: { outDir: resolve(pending, 'dist'), emptyOutDir: false, rollupOptions: { input: resolve(web, page + '.html') } } });
  renameSync(resolve(pending, 'dist/' + page + '.html'), resolve(pending, 'dist/index.html'));
  if (existsSync(resolve(installed, 'TheReachScreensaver.exe'))) copyFileSync(resolve(installed, 'TheReachScreensaver.exe'), resolve(pending, 'TheReachScreensaver.exe'));
  copyFileSync(resolve(web, 'src/reach/ReachTimingDefaults.json'), resolve(pending, 'timing-defaults.json'));
  renameSync(pending, host);
} catch (error) { rmSync(pending, { recursive: true, force: true }); throw error; }
console.log('Candidate ready: ' + host);
