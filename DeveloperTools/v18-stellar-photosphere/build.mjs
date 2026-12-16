// Builds the isolated REACH-V18-STELLAR-PHOTOSPHERE-S1 review candidate from the current Universe working tree.
//   node DeveloperTools/v18-stellar-photosphere/build.mjs [name] [entry]
// entry: stellar-photosphere (S1, default) or stellar-photosphere-s2 (S2: four stars, revisions, candidate corona; build host-s2).
// The web bundle is the development fixture stellar-photosphere.html (served as index.html). It draws Barnard's Star with the
// production catalogue, Universe.system and BodyView, and either the production photosphere (control) or the S1 candidate.
// It holds no journey, itinerary or catalogue changes. Reads the installed package for its executable only.
// Writes only artifacts/v18-stellar-photosphere/<name>.
import { copyFileSync, existsSync, mkdirSync, renameSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const name = process.argv[2] ?? 'host';
if (!/^[a-z0-9-]+$/.test(name)) throw new Error('Use a lowercase build name');
const entry = process.argv[3] ?? 'stellar-photosphere';
if (!['stellar-photosphere', 'stellar-photosphere-s2'].includes(entry)) throw new Error('Unknown entry ' + entry);
const repo = resolve(import.meta.dirname, '../..'), web = resolve(repo, '../Universe');
const installed = resolve(process.env.LOCALAPPDATA, 'Programs/TheReachScreensaver');
const root = resolve(repo, 'artifacts/v18-stellar-photosphere');
const host = resolve(root, name), pending = resolve(root, 'building-' + Date.now());
if (existsSync(host)) throw new Error('Build exists. Move it aside first: ' + host);
for (const key of Object.keys(process.env)) if (/^(VITE_REACH_|REACH_)/i.test(key)) delete process.env[key];
process.env.BUILD_ID = entry === 'stellar-photosphere' ? 'reach-v18-stellar-photosphere-s1' : 'reach-v18-stellar-photosphere-s2';
process.chdir(web);
const { build } = await import(pathToFileURL(resolve(web, 'node_modules/vite/dist/node/index.js')));
mkdirSync(pending, { recursive: true });
try {
  await build({ root: web, envDir: false, configLoader: 'runner', logLevel: 'warn', publicDir: false,
    build: { outDir: resolve(pending, 'dist'), emptyOutDir: false, rollupOptions: { input: resolve(web, entry + '.html') } } });
  renameSync(resolve(pending, 'dist/' + entry + '.html'), resolve(pending, 'dist/index.html'));
  // The production star catalogue, unchanged, so the fixture builds Barnard's Star exactly as production does.
  mkdirSync(resolve(pending, 'dist/data'), { recursive: true });
  for (const file of ['stars.bin', 'star-names.json']) copyFileSync(resolve(web, 'public/data', file), resolve(pending, 'dist/data', file));
  if (existsSync(resolve(installed, 'TheReachScreensaver.exe'))) copyFileSync(resolve(installed, 'TheReachScreensaver.exe'), resolve(pending, 'TheReachScreensaver.exe'));
  copyFileSync(resolve(web, 'src/reach/ReachTimingDefaults.json'), resolve(pending, 'timing-defaults.json'));
  renameSync(pending, host);
} catch (error) { rmSync(pending, { recursive: true, force: true }); throw error; }
console.log('Candidate ready: ' + host);
