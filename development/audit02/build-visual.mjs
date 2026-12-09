// Build the instrumented bundles separately from the candidate under review.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '../..');
const web = resolve(process.argv[2]);
const variant = process.argv[3];
assert.ok(['dh', '4g'].includes(variant));
const out = resolve(root, 'artifacts/v17-audit02-integration', 'visual-' + variant);
const consolidation = resolve(root, 'artifacts/v17-audit01-consolidation');
const inherited = readFileSync(resolve(root, 'artifacts/v17-remediation-stage4g/VisualUniverse/src/main.ts'), 'utf8');
const begin = inherited.indexOf("    if (window.location.hostname === 'reach-astronomy.example' && reachParams.has('stage4bEvidence'))");
const end = inherited.indexOf('    if (REACH_FLICKER)', begin);
assert.ok(begin >= 0 && end > begin);
const hook = inherited.slice(begin, end)
  .replace(" && reachParams.has('stage4bEvidence')", ' && REACH_ASTRONOMICAL_PILOT')
  .replaceAll("reachAstronomicalPilotRoute(app.universe, '4G', solarEphemeris)",
    "reachAstronomicalPilotRoute(app.universe, REACH_AUDIT02_DH ? 'D-H' : '4G', solarEphemeris)")
  .replace('enableWrites() { app.reachCheckpointWritable = true; }',
    `enableWrites() { app.reachCheckpointWritable = true; },
          checkpointNow() { app.checkpointReach(); },
          storePresent() { return app.reachStore !== null; },
          kernelBytes() {
            return performance.getEntriesByName(new URL('reach-kernel/positions.bin', location.href).href)
              .map(entry => (entry as PerformanceResourceTiming).decodedBodySize);
          }`)
  .replace('if (accelerated) timing.travel = () => 20;', 'if (accelerated) timing.travel = () => 8;');

process.chdir(web);
delete process.env.REACH_PACKAGE;
delete process.env.WEBVIEW2_USER_DATA_FOLDER;
process.env.VITE_REACH_ASTRONOMICAL_PILOT = '1';
process.env.VITE_REACH_LONG_EPHEMERIS = '1';
process.env.VITE_REACH_AUDIT02_DH = variant === 'dh' ? '1' : '0';
process.env.REACH_KERNEL_INPUT = resolve(consolidation, 'final-rebuilt-kernel');
process.env.BUILD_ID = 'audit02-visual-' + variant;
const require = createRequire(resolve(web, 'package.json'));
const vitePackage = require.resolve('vite/package.json');
const { build } = await import(pathToFileURL(resolve(vitePackage, '../dist/node/index.js')));
await build({
  configLoader: 'native',
  build: { outDir: out },
  plugins: [{
    name: 'audit02-isolated-evidence',
    enforce: 'pre',
    transform(code, id) {
      if (!id.replaceAll('\\', '/').endsWith('/src/main.ts')) return;
      const anchor = '    const app = new App(catalog, diagnosticJourney);';
      assert.equal(code.split(anchor).length, 2);
      return code.replace(anchor, anchor + '\n' + hook);
    },
  }],
});
