// Native acceptance checks against an isolated host package.
// node test-native.mjs --package <dir> --work <dir> --displays 1920x1080,2560x1440 [options]
//   --checkpoints <checkpoints.json> --tag <tag>   restore that replay cruise checkpoint above the former 1e25 km limit
//   --jumps 87,217                                 packaged numeric Destination Jumps from Earth
//   --preview-package <dir> --previews <token,...> scoped stage previews in a VITE_REACH_DEV_TEST build
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { setTimeout as delay } from 'node:timers/promises';
import { evaluate, poll, screenshot } from './cdp.mjs';
import { measureCadence, nativeRun } from './native-harness.mjs';

const { values } = parseArgs({ options: { package: { type: 'string' }, work: { type: 'string' },
  displays: { type: 'string' }, port: { type: 'string', default: '9254' }, seconds: { type: 'string', default: '20' },
  'journey-key': { type: 'string', default: 'the-reach:journey:v16' }, checkpoints: { type: 'string' },
  tag: { type: 'string' }, jumps: { type: 'string' }, 'preview-package': { type: 'string' }, previews: { type: 'string' } } });
assert.ok(values.package && values.work && values.displays, '--package, --work and --displays are required');
const workRoot = resolve(values.work);
const key = values['journey-key'];
const common = { workRoot, displays: values.displays.split(','), port: Number(values.port) };
const seconds = Number(values.seconds);
const saved = client => evaluate(client, `JSON.parse(localStorage.getItem(${JSON.stringify(key)}) ?? 'null')`);
const journeyKeys = client => evaluate(client, "Object.keys(localStorage).filter(name => name.startsWith('the-reach:journey:'))");
const checkCadence = cadence => {
  assert.ok(cadence.every(row => row.fps >= 27 && row.fps <= 33), JSON.stringify(cadence));
  assert.ok(Math.max(...cadence.map(row => row.sequence)) - Math.min(...cadence.map(row => row.sequence)) <= 3);
};
const capture = (label, clients, rows) => Promise.all(clients.map((client, index) =>
  screenshot(client, join(workRoot, `${label}-${rows[index].canvas.join('x')}.jpg`))));
const results = {};
const record = (label, value) => {
  results[label] = value;
  writeFileSync(join(workRoot, 'native-results.json'), JSON.stringify(results, null, 2) + '\n');
  console.log('PASS', label, JSON.stringify(value.cadence ?? value));
};

// Fresh playback, then the same disposable profile with a seeded high-total checkpoint.
let seed = null;
if (values.checkpoints) {
  const state = JSON.parse(readFileSync(values.checkpoints, 'utf8')).observations[values.tag];
  assert.equal(state?.phase.kind, 'cruise', `Unknown cruise checkpoint ${values.tag}`);
  seed = { ...state, odometer: { ...state.odometer, roundTrips: 6, completedKm: 1.2e25 } };
}
const profile = await nativeRun(values.package, async ({ clients, primary, rows, profile: path }) => {
  const cadence = await measureCadence(clients, rows, seconds);
  checkCadence(cadence);
  const first = await poll(() => saved(primary), 'first checkpoint');
  assert.equal(first.destinationId, 'earth');
  assert.equal(first.odometer.completedKm, 0);
  await capture('fresh', clients, rows);
  // Replace the fixture's checkpoint, then stop this run from saving over it.
  if (seed) await evaluate(primary, `(() => { localStorage.setItem(${JSON.stringify(key)}, ${JSON.stringify(JSON.stringify(seed))});
    Storage.prototype.setItem = () => {}; return true; })()`);
  record('fresh playback', { cadence, odometer: first.odometer });
  return path;
}, common);
if (seed) {
  const arrivedKm = seed.odometer.completedKm + seed.odometer.leg.distanceKm;
  const last = await nativeRun(values.package, async ({ clients, primary, rows }) => {
    // The restored cruise finishes its leg, so saving must continue with a larger total.
    const arrived = await poll(async () => {
      const state = await saved(primary);
      return state.phase.kind !== 'cruise' && state;
    }, 'a checkpoint after the restored leg', 60000);
    assert.equal(arrived.destinationId, seed.destinationId);
    assert.deepEqual(arrived.odometer, { completedKm: arrivedKm, roundTrips: seed.odometer.roundTrips, leg: null });
    const cadence = await measureCadence(clients, rows, seconds);
    checkCadence(cadence);
    const later = await poll(async () => {
      const state = await saved(primary);
      return state.phase.elapsed > arrived.phase.elapsed && state;
    }, 'a later periodic checkpoint', 60000);
    await capture('restored', clients, rows);
    record('restored above former limit', { cadence, destination: later.destinationId,
      seededKm: seed.odometer.completedKm, odometer: later.odometer,
      firstElapsed: arrived.phase.elapsed, laterElapsed: later.phase.elapsed });
    return later;
  }, { ...common, profile });
  // The shutdown checkpoint must survive a clean exit.
  await nativeRun(values.package, async ({ primary }) => {
    const reopened = await saved(primary);
    assert.equal(reopened.destinationId, last.destinationId);
    assert.deepEqual(reopened.odometer, last.odometer);
    assert.ok(reopened.phase.elapsed > last.phase.elapsed);
    record('retained after shutdown', { destination: reopened.destinationId, odometer: reopened.odometer, elapsed: reopened.phase.elapsed });
  }, { ...common, profile });
}

for (const token of values.jumps?.split(',') ?? []) await nativeRun(values.package, async ({ clients, primary, rows, pages }) => {
  assert.ok(pages.every(page => new URL(page.url).searchParams.get('reachTestTo') === token));
  const name = await poll(() => evaluate(primary,
    "document.querySelector('#info:not([hidden]) #info-name')?.textContent"), 'destination card');
  await delay(3000);
  for (const client of clients) assert.deepEqual(await journeyKeys(client), []);
  await capture(`jump-${token}`, clients, rows);
  record(`jump ${token}`, { name, journeyKeys: 0 });
}, { ...common, staged: true, args: ['--reach-dev-route', '0', token, '2', '/s'] });

for (const token of values.previews?.split(',') ?? []) await nativeRun(values['preview-package'], async ({ clients, primary, rows }) => {
  const name = await poll(() => evaluate(primary,
    "document.querySelector('#info:not([hidden]) #info-name')?.textContent"), 'preview card');
  await delay(3000);
  for (const client of clients) assert.deepEqual(await journeyKeys(client), []);
  await capture(`preview-${token.replaceAll(':', '-')}`, clients, rows);
  record(`preview ${token}`, { name, journeyKeys: 0 });
}, { ...common, args: ['--reach-dev-queue', '0', `${token},2`, '2', '/s'] });
