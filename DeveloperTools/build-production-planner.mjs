// V18 Destination Planner host: the current Universe working tree (259 stops) with the installed executable.
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { plannerTransform } from './build-destination-planner.mjs';
import { gitHead, plannerPacks, productionPlannerDigest, treeDigest } from './production-candidate-provenance.mjs';

export async function buildProductionPlanner({ web, root, installed, inputs, plannerDocument }) {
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
    copyFileSync(resolve(installed, 'TheReachScreensaver.exe'), resolve(pending, 'TheReachScreensaver.exe'));
    writeFileSync(resolve(pending, 'PRODUCTION-PLANNER-MANIFEST.json'), JSON.stringify({
      ...inputs,
      packageDigest: productionPlannerDigest(inputs),
      distDigest: treeDigest(pending, ['dist']),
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
