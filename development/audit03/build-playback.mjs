// Vite-only instrumentation. No edits to the canonical Universe checkout.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { addDirectedTiming, replaceOnce as replace } from './directed-timing.mjs';

const root = resolve(import.meta.dirname, '../..');
const web = resolve(root, '../Universe');
const output = resolve(root, 'artifacts/v17-audit03-refinement');
const bundle = process.argv[2] ?? 'dist';
assert.match(bundle, /^dist(?:-[a-z0-9]+)?$/);
const head = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: web, encoding: 'utf8' }).trim();
assert.equal(head, '77b1a92e6f8d6b84a1b6dd1890acae40fbee5a0f');
assert.equal(execFileSync('git', ['status', '--porcelain'], { cwd: web, encoding: 'utf8' }), '');
const table = JSON.parse(readFileSync(resolve(output, 'playback-timing-v1.json'), 'utf8'));
for (const rows of Object.values(table)) {
  assert.equal(Object.keys(rows.cruise).length, 498);
  assert.equal(Object.keys(rows.hold).length, 250);
  assert.ok([...Object.values(rows.cruise), ...Object.values(rows.hold)].every(s => s > 0 && s <= 1000));
}
const hook = readFileSync(resolve(import.meta.dirname, 'playback-hook.ts.txt'), 'utf8');

process.chdir(web);
for (const key of Object.keys(process.env)) {
  if (/^(REACH_|VITE_REACH_|WEBVIEW2_)/i.test(key)) delete process.env[key];
}
Object.assign(process.env, {
  VITE_REACH_ASTRONOMICAL_PILOT: '1', VITE_REACH_LONG_EPHEMERIS: '1', VITE_REACH_AUDIT02_DH: '1',
  REACH_KERNEL_INPUT: resolve(root, 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel'),
  BUILD_ID: 'audit03-isolated-timing-v1',
});
const require = createRequire(resolve(web, 'package.json'));
const { build } = await import(pathToFileURL(resolve(require.resolve('vite/package.json'), '../dist/node/index.js')));
await build({
  configLoader: 'native',
  cacheDir: resolve(output, 'vite-cache'),
  build: { outDir: resolve(output, bundle), emptyOutDir: false },
  plugins: [{
    name: 'audit03-timing-v1',
    enforce: 'pre',
    transform(source, id) {
      const path = id.replaceAll('\\', '/');
      const emit = `(window as Window & { audit03Signal?: (type: string, detail: unknown) => void }).audit03Signal?.`;
      if (path.endsWith('/src/render/BodyRenderer.ts')) {
        const start = '    this.modelRequested = true;';
        const ready = '      this.model = wrapper;';
        source = replace(source, start, `${start}\n    ${emit}('spacecraftModelStart', { bodyId: this.body.id });`);
        return replace(source, ready, `${ready}\n      ${emit}('spacecraftModelReady', { bodyId: this.body.id });`);
      }
      if (path.endsWith('/src/reach/ReachStage1View.ts')) {
        const eligible = '    const opacity = exterior * phaseOpacity * (1 - reachEncounterEase((distance - visibleRadius) / 3.0));';
        source = replace(source, eligible, `${eligible}
    if (distance < visibleRadius + 3 && exterior > 0) ${emit}('geometryEligible', { encounter, distance, visibleRadius });`);
        const reflected = '        window.clearTimeout(attempt.timer);';
        return replace(source, reflected, `${reflected}
        ${emit}('pointProgramReady', { encounter });`);
      }
      if (path.endsWith('/src/reach/ReachVoyageDirector.ts')) return addDirectedTiming(source);
      if (!path.endsWith('/src/main.ts')) return;
      const flag = "const REACH_AUDIT02_DH = REACH_LONG_EPHEMERIS && import.meta.env.VITE_REACH_AUDIT02_DH === '1';";
      source = replace(source, flag, `${flag}
const AUDIT03_PROFILE = REACH_AUDIT02_DH && window.location.hostname === 'reach-astronomy.example'
  ? window.localStorage.getItem('the-reach:audit03:profile') : null;
const AUDIT03_ASTRONOMICAL_CLOCK = () => Date.parse('2026-12-03T12:00:00Z');
const AUDIT03_TABLE: Record<string, { cruise: Record<string, number>; hold: Record<string, number> }> = ${JSON.stringify(table)};
function audit03Timing(profile: string): ReachTiming {
  const timing = new ReachTiming('production', () => 0.5);
  const rows = AUDIT03_TABLE[profile];
  if (!rows) throw new Error('Unknown Audit 03 timing profile');
  const required = (seconds: number | undefined, id: string) => {
    if (seconds === undefined) throw new Error('Missing Audit 03 timing: ' + id);
    return seconds;
  };
  timing.observe = stop => required(rows.hold[stop.id], stop.id);
  return Object.assign(timing, { travelDirected: (from: string, to: string) =>
    required(rows.cruise[from + '|' + to], from + '|' + to) });
}`);
      source = replace(source, '    const route = REACH_ASTRONOMICAL_PILOT', '    let route = REACH_ASTRONOMICAL_PILOT');
      source = replace(source, ": REACH_LONG_EPHEMERIS ? '4G' : solarEphemeris ? '4F' : '4E', solarEphemeris)",
        ": REACH_LONG_EPHEMERIS ? '4G' : solarEphemeris ? '4F' : '4E', solarEphemeris,\n          AUDIT03_PROFILE ? AUDIT03_ASTRONOMICAL_CLOCK : Date.now)");
      source = replace(source, '    this.reachStore = this.createReachStore(route);',
        `    if (AUDIT03_PROFILE) route = { ...route, id: 'development:v17-audit03-' + AUDIT03_PROFILE.toLowerCase() + '-timing-v1' };
    this.reachStore = this.createReachStore(route);`);
      source = replace(source, '        new ReachTiming(REACH_TIMING_MODE, Math.random,',
        '        AUDIT03_PROFILE ? audit03Timing(AUDIT03_PROFILE) : new ReachTiming(REACH_TIMING_MODE, Math.random,');
      const anchor = '    const app = new App(catalog, diagnosticJourney);';
      return replace(source, anchor, anchor + '\n' + hook);
    },
  }],
});
