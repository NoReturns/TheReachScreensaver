// Stage an isolated native host package for V18 production successor validation (no installation).
// Usage: node DeveloperTools/v18-integration/stage-production-native.mjs [output root]
import { execFileSync } from 'node:child_process';
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  expectedBuildId,
  manifestCurrent,
  productionBundleDigest,
  productionBundleInputs,
  productionNativeDigest,
  productionNativeInputs,
  readJson,
} from '../production-candidate-provenance.mjs';

const repo = resolve(import.meta.dirname, '../..');
const web = resolve(repo, '../Universe');
const root = resolve(repo, process.argv[2] ?? 'artifacts/v18-production-candidate');
const webRoot = resolve(root, 'web');
const webDist = resolve(webRoot, 'dist');
const nativeHost = resolve(root, 'native-host');
const installed = resolve(process.env.LOCALAPPDATA, 'Programs/TheReachScreensaver');
const exe = resolve(installed, 'TheReachScreensaver.exe');
const scr = resolve(installed, 'TheReachScreensaver.scr');
const manifestPath = resolve(installed, 'PAYLOAD-SHA256.json');

function run(script, args = []) {
  execFileSync(process.execPath, [resolve(import.meta.dirname, script), ...args], {
    cwd: repo, stdio: 'inherit', maxBuffer: 1 << 28,
  });
}

if (!existsSync(exe) || !existsSync(manifestPath)) {
  throw new Error('Installed V17.1 RC3 host is required to stage the native production candidate.');
}

const expectedWebDigest = productionBundleDigest(productionBundleInputs(repo, web));
let webOk = false;
if (existsSync(resolve(webRoot, 'PRODUCTION-CANDIDATE-MANIFEST.json')) && existsSync(webDist)) {
  const manifest = readJson(resolve(webRoot, 'PRODUCTION-CANDIDATE-MANIFEST.json'));
  webOk = manifestCurrent(manifest, expectedWebDigest)
    && existsSync(resolve(webDist, 'reach-kernel/positions.bin'));
}
if (!webOk) run('build-production-candidate.mjs', ['web', root]);

const installedPayload = readJson(manifestPath);
const exeEntry = installedPayload.Files.find(f => f.Path === 'TheReachScreensaver.exe');
if (!exeEntry) throw new Error('Installed manifest is missing TheReachScreensaver.exe.');
const exeHash = exeEntry.SHA256;

const expectedNative = productionNativeDigest(await productionNativeInputs(repo, web, exeHash, webDist));
const hostManifestPath = resolve(nativeHost, 'PRODUCTION-NATIVE-MANIFEST.json');
let nativeOk = false;
if (existsSync(hostManifestPath) && existsSync(resolve(nativeHost, 'dist/index.html'))) {
  const manifest = readJson(hostManifestPath);
  nativeOk = manifest.packageDigest === expectedNative && manifest.exeHash === exeHash;
}
if (nativeOk) {
  console.log(JSON.stringify({ host: nativeHost, buildId: expectedBuildId, status: 'current', packageDigest: expectedNative }, null, 2));
  process.exit(0);
}

if (existsSync(nativeHost)) rmSync(nativeHost, { recursive: true, force: true });
mkdirSync(nativeHost, { recursive: true });
cpSync(webDist, resolve(nativeHost, 'dist'), { recursive: true });
for (const name of ['TheReachScreensaver.exe', 'TheReachScreensaver.scr']) {
  copyFileSync(resolve(installed, name), resolve(nativeHost, name));
}
for (const rel of ['ATTRIBUTION.md', 'LICENSE']) {
  const source = resolve(installed, rel);
  if (existsSync(source)) copyFileSync(source, resolve(nativeHost, rel));
}
const licenses = resolve(installed, 'licenses');
if (existsSync(licenses)) cpSync(licenses, resolve(nativeHost, 'licenses'), { recursive: true });
writeFileSync(resolve(nativeHost, 'reach-survey-acknowledgements.json'), JSON.stringify({
  bootes: readFileSync(resolve(webDist, 'reach-survey/bootes-void/manifest.json'), 'utf8'),
  comaDesi: readFileSync(resolve(webDist, 'reach-survey/coma-cluster/manifest.json'), 'utf8'),
}, null, 2) + '\n');

const nativeInputs = await productionNativeInputs(repo, web, exeHash, webDist);
const packageDigest = productionNativeDigest(nativeInputs);
writeFileSync(hostManifestPath, JSON.stringify({
  ...nativeInputs,
  packageDigest,
  stagedWebManifest: readJson(resolve(webRoot, 'PRODUCTION-CANDIDATE-MANIFEST.json')).packageDigest,
  createdAt: new Date().toISOString(),
}, null, 2) + '\n');

execFileSync('python', [resolve(repo, 'DeveloperTools/release/package-manifest.py'), nativeHost], { cwd: repo, stdio: 'inherit' });
console.log(JSON.stringify({ host: nativeHost, buildId: expectedBuildId, packageDigest, webDigest: expectedWebDigest }, null, 2));