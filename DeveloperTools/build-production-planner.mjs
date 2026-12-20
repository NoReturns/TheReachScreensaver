// V18 Destination Planner host: the current Universe working tree (259 stops) and the current native host source.
import { execFileSync } from 'node:child_process';
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, renameSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { plannerTransform } from './build-destination-planner.mjs';
import { gitHead, hashFile, plannerPacks, productionPlannerDigest, treeDigest } from './production-candidate-provenance.mjs';

const executable = 'TheReachScreensaver.exe';

/** The planner executable was built from this host source and has not changed since. */
export function plannerExecutableCurrent(host, manifest, inputs) {
  const path = resolve(host, executable);
  return !!manifest?.hostExeHash && manifest.hostSourceDigest === inputs.hostSourceDigest
    && existsSync(path) && hashFile(path) === manifest.hostExeHash;
}

/** Same publish settings as the local V18 packages. Nothing is installed. */
function publishHost(repo, out) {
  try {
    execFileSync('dotnet', ['publish', resolve(repo, 'TheReachScreensaver.csproj'), '-c', 'Release', '-r', 'win-x64',
      '--self-contained', 'true', '-p:PublishSingleFile=true', '-p:IncludeNativeLibrariesForSelfExtract=true',
      '-p:ReachLocal171=true', '--nologo', '-v', 'quiet', '-o', out], { cwd: repo, encoding: 'utf8', stdio: 'pipe', windowsHide: true });
  } catch (error) {
    throw new Error(error.code === 'ENOENT' ? 'The planner needs the .NET SDK to build its test host.'
      : 'The planner test host did not build.\n' + (error.stdout || error.stderr || error.message));
  }
}

export async function buildProductionPlanner({ repo, web, root, installed, inputs, plannerDocument }) {
  if (!plannerDocument.timing?.configSchemaVersion) throw new Error('The planner inventory is missing a timing bundle.');
  const host = resolve(root, 'host');
  const pending = resolve(root, 'building-' + Date.now());
  for (const key of Object.keys(process.env)) if (/^(VITE_REACH_|REACH_)/i.test(key)) delete process.env[key];
  // The pilot flags enable Preview recipe. plannerTransform enables the production paths for numeric jumps.
  Object.assign(process.env, {
    REACH_KERNEL_INPUT: resolve(installed, 'dist/reach-kernel'),
    VITE_REACH_ASTRONOMICAL_PILOT: '1',
    VITE_REACH_LONG_EPHEMERIS: '1',
    VITE_REACH_AUDIT02_DH: '1',
    BUILD_ID: inputs.buildId,
  });
  try {
    process.chdir(web);
    const { build } = await import(pathToFileURL(resolve(web, 'node_modules/vite/dist/node/index.js')));
    mkdirSync(pending, { recursive: true });
    await build({
      root: web, envDir: false, configLoader: 'runner', logLevel: 'warn',
      define: {
        __REACH_V18_BATCH1__: 'true',
        __REACH_V18_BATCH2__: 'true',
        __REACH_V18_BATCH3__: 'true',
        __REACH_V18_PRODUCTION_SUCCESSOR__: 'true',
        __REACH_V18_INTEGRATION_COMA__: 'true',
        __REACH_V18_INTEGRATION_SATURN__: 'true',
      },
      build: { outDir: resolve(pending, 'dist'), emptyOutDir: false },
      plugins: [{ name: 'reach-production-planner', enforce: 'pre',
        transform: (code, id) => plannerTransform(code, id, JSON.stringify(plannerDocument.timing)) }],
    });
    for (const pack of plannerPacks)
      cpSync(resolve(installed, 'dist', pack), resolve(pending, 'dist', pack), { recursive: true });
    // The installed program cannot select the imagery mode of an isolated test until a package with that support is installed.
    const previousManifest = resolve(host, 'PRODUCTION-PLANNER-MANIFEST.json');
    const previous = existsSync(previousManifest) ? JSON.parse(readFileSync(previousManifest, 'utf8')) : null;
    if (plannerExecutableCurrent(host, previous, inputs)) copyFileSync(resolve(host, executable), resolve(pending, executable));
    else {
      publishHost(repo, resolve(pending, 'publish'));
      copyFileSync(resolve(pending, 'publish', executable), resolve(pending, executable));
      rmSync(resolve(pending, 'publish'), { recursive: true, force: true });
    }
    writeFileSync(resolve(pending, 'PRODUCTION-PLANNER-MANIFEST.json'), JSON.stringify({
      ...inputs,
      packageDigest: productionPlannerDigest(inputs),
      distDigest: treeDigest(pending, ['dist']),
      hostExeHash: hashFile(resolve(pending, executable)),
      universeHead: gitHead(web),
      plannerStopCount: plannerDocument.stops.length,
      createdAt: new Date().toISOString(),
    }, null, 2) + '\n');

    // Windows refuses to rename a folder with a running executable, so an open preview keeps its files.
    if (existsSync(host)) {
      try { renameSync(host, resolve(root, 'retired-' + Date.now())); }
      catch { throw new Error('The renderer has changed. Close the running planner preview, then launch again.'); }
    }
    renameSync(pending, host);
  } finally {
    for (const name of readdirSync(root).filter(n => /^(building|retired)-\d+$/.test(n))) {
      try { rmSync(resolve(root, name), { recursive: true, force: true }); } catch { /* Removed by the next build. */ }
    }
  }
  return host;
}
