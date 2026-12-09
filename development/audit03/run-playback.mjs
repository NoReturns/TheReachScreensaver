// Play complete adjacent legs in isolated copies of the existing windowed host.
import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { cp, mkdir, readFile, symlink, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { promisify } from 'node:util';
import { connect, evaluate, poll, screenshot } from '../../DeveloperTools/native/cdp.mjs';

const root = resolve(import.meta.dirname, '../..');
const work = resolve(root, 'artifacts/v17-audit03-refinement');
const accepted = resolve(root, 'artifacts/v17-audit02-integration');
const sourceHost = resolve(root, 'artifacts/v17-remediation-stage4g/native');
const read = async name => JSON.parse(await readFile(name, 'utf8'));
const checkpoints = await read(resolve(accepted, 'checkpoints-dh.json'));
const legs = await read(resolve(work, 'directed-legs.json'));
const exec = promisify(execFile);
const pairs = {
  'earth-iss': ['earth', 'iss'],
  'near-earth': ['iss', 'jwst'],
  'mars-moons': ['venus', 'deimos'],
  'mars-local': ['mars', 'deimos'],
  'jupiter-family': ['ceres', 'callisto'],
  'jupiter-local': ['juno', 'europa'],
  'saturn-family': ['comet-67p', 'iapetus'],
  'saturn-local': ['mimas', 'tethys'],
  'outer-probes': ['pioneer11', 'star:c64548'],
  'luhman-and-alpha': ['star:c64548', 'star:c108500'],
  'late-luhman': ['alpha-centauri-ab', 'l-v17-luhman16'],
  'wasp': ['l-m42', 'l-vela'],
  'late-wasp': ['l-m42', 'l-v17-wasp121'],
  'epsilon': ['l-v16-guitar-nebula', 'l-v16-spaghetti'],
  'late-epsilon': ['l-v16-guitar-nebula', 'l-v17-epsaur'],
  'galactic-centre': ['l-v13-fermi', 'galaxy:g0'],
  'late-radio': ['l-v13-fermi', 'l-v17-radioarc'],
  'late-radio-return': ['l-v17-radioarc', 'sgra'],
  'galactic-core': ['sgra', 'galaxy:g0'],
  'crab': ['l-m1', 'l-crabpsr'],
  'andromeda': ['galaxy:g1', 'm31star'],
  'centaurus': ['galaxy:g17', 'cenastar'],
  'virgo': ['galaxy:g25', 'm87star'],
  'magellanic': ['galaxy:g0', 'galaxy:g3'],
  'nearby-galaxies': ['m31star', 'm33x7'],
  'lenses': ['l-v16-zigzag', 'l-v16-dragon-arc'],
  'deep': ['l-v14-bootes', 'l-v14-sloan'],
  'reversal': ['l-hoag', 'l-hoag'],
};
const flags = Object.fromEntries(process.argv.slice(2).map(arg => arg.slice(2).split('=')));
const bundle = flags.bundle ?? 'dist';
assert.match(bundle, /^dist(?:-[a-z0-9]+)?$/);
const focused = ['galactic-core', 'late-luhman', 'late-wasp', 'late-epsilon', 'late-radio', 'late-radio-return',
  'mars-local', 'jupiter-local', 'saturn-local'];
const groups = flags.groups?.split(',') ?? Object.keys(pairs).filter(group => !focused.includes(group));
const profiles = flags.profiles?.split(',') ?? ['A', 'C', 'D'];
const directions = flags.directions?.split(',') ?? ['outbound', 'inbound'];
const warmGroups = flags.warm === '1' ? groups : flags.warm?.split(',') ?? [];
assert.ok(groups.every(group => Object.hasOwn(pairs, group)) && profiles.every(p => /^[ACD]$/.test(p))
  && directions.every(d => ['outbound', 'inbound'].includes(d)) && warmGroups.every(g => groups.includes(g)));
const output = resolve(work, 'windowed-' + Date.now());
const environment = Object.fromEntries(Object.entries(process.env)
  .filter(([key]) => !/^(REACH_|VITE_REACH_|WEBVIEW2_)/i.test(key)));
const port = 9569;
const memory = async (phase, pid = 0) => {
  const { stdout } = await exec('pwsh.exe', ['-NoProfile', '-File',
    resolve(root, 'development/audit02/sample-desktop.ps1'), '-ReachRoot', String(pid)],
  { windowsHide: true, maxBuffer: 8 * 1024 * 1024, timeout: 25000 });
  return { phase, ...JSON.parse(stdout) };
};

function sequence(group, direction) {
  const [from, to] = pairs[group];
  if (group === 'reversal') return legs.slice(248, 250);
  const [start, finish] = direction === 'outbound' ? [from, to] : [to, from];
  const begin = legs.findIndex(l => l.from === start && l.direction === direction);
  const end = legs.findIndex((l, i) => i >= begin && l.to === finish && l.direction === direction);
  assert.ok(begin >= 0 && end >= begin, `${group}/${direction} is out of order`);
  return legs.slice(begin, end + 1);
}

if (flags.plan === '1') {
  const rows = groups.flatMap(group => (group === 'reversal' ? ['outbound'] : directions).map(direction => {
    const edges = sequence(group, direction);
    const passes = warmGroups.includes(group) ? 2 : 1;
    return { group, direction, passes, legs: edges.map(edge => edge.leg), seconds: Object.fromEntries(profiles.map(p => [p,
      passes * (edges.reduce((sum, edge) => sum + edge.profiles[p].elapsed[1], 0) - edges[0].profiles[p].observation[1]
      - edges[0].profiles[p].flyby[1] - checkpointFor(edges[0]).phase.elapsed + edges.at(-1).arrival.holdSeconds[p][1])])) };
  }));
  const totals = Object.fromEntries(profiles.map(p => [p, rows.reduce((sum, row) => sum + row.seconds[p], 0)]));
  console.log(JSON.stringify({ rows, totals }, null, 2));
  process.exit(0);
}
console.log(output);

function checkpointFor(edge) {
  const prefix = `${edge.direction}|${edge.from}|departure|`;
  const matches = Object.entries(checkpoints).filter(([tag, state]) => tag.startsWith(prefix) && state.phase.nextId === edge.to);
  matches.sort(([, a], [, b]) => Math.abs(a.phase.elapsed / a.phase.duration - .48) - Math.abs(b.phase.elapsed / b.phase.duration - .48));
  assert.ok(matches.length, `${prefix} has no saved departure to ${edge.to}`);
  return matches[0][1];
}

async function run(group, direction, profile) {
  const edges = sequence(group, direction);
  const planned = edges.map(e => e.leg);
  const dir = resolve(output, group, direction, profile);
  const host = resolve(dir, 'host');
  await mkdir(resolve(dir, 'frames'), { recursive: true });
  const result = { group, direction, profile, bundle, planned, samples: [], events: [], frames: [], intervals: [],
    restoration: {}, status: 'started' };
  const persist = () => writeFile(resolve(dir, 'result.json'), JSON.stringify(result) + '\n');
  const itinerary = { id: `development:v17-audit03-${profile.toLowerCase()}-timing-v1`, version: 10 };
  const key = `the-reach:journey:${itinerary.id}:v10:reach-comoving-chord-v1`;
  const state = { ...structuredClone(checkpointFor(edges[0])), itinerary };
  const historical = { 'the-reach:journey:v17': 'fixture-v17',
    'the-reach:journey:development:v17-audit02-dh:v10:reach-comoving-chord-v1': 'fixture-dh' };
  for (const other of ['a', 'c', 'd'].filter(p => p !== profile.toLowerCase())) {
    historical[`the-reach:journey:development:v17-audit03-${other}-timing-v1:v10:reach-comoving-chord-v1`] = 'fixture-' + other;
  }
  const stamp = await fetch(`http://127.0.0.1:${port}/json/version`).then(() => true, () => false);
  assert.equal(stamp, false, 'Audit CDP port is already in use');
  await cp(sourceHost, host, { recursive: true, filter: path => path !== resolve(sourceHost, 'dist') });
  await symlink(resolve(work, bundle), resolve(host, 'dist'), 'junction');
  result.samples.push(await memory('background drift reference'));
  await delay(2500);
  result.samples.push(await memory('pre-launch'));
  assert.ok(!result.samples.at(-1).processes.some(row => /thereachscreensaver/i.test(row.name)), 'Another Reach session is active');
  await persist();
  const started = performance.now();
  let stage = 'startup';
  const child = spawn(resolve(host, 'TheReachScreensaver.exe'), ['--reach-dev-astronomy', '/w'], {
    cwd: host, stdio: 'ignore', windowsHide: true,
    env: { ...environment, REACH_STAGED_JUMP_ROOT: resolve(dir, 'profile'), WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS:
      `--remote-debugging-port=${port} --remote-debugging-address=127.0.0.1 --disable-background-networking` },
  });
  let spawnError;
  let cdp;
  let finished = false;
  child.on('error', error => { spawnError = error; });
  const sampler = (async () => {
    while (!finished) {
      try { result.samples.push(await memory(stage, child.pid)); }
      catch (error) { (result.sampleErrors ??= []).push(error.message); }
      await delay(8500);
    }
  })();
  try {
    const tab = await poll(async () => {
      if (spawnError || child.exitCode !== null) throw spawnError ?? Error(`Host exited ${child.exitCode}`);
      const pages = await fetch(`http://127.0.0.1:${port}/json/list`).then(r => r.json()).catch(() => []);
      return pages.find(page => page.url.startsWith('https://reach-astronomy.example/'));
    }, 'windowed debug target');
    cdp = await connect(tab.webSocketDebuggerUrl);
    for (const domain of ['Runtime', 'Page', 'Performance']) await cdp.call(domain + '.enable');
    const js = expression => evaluate(cdp, expression);
    await poll(() => js(`location.hostname === 'reach-astronomy.example' &&
      document.readyState === 'complete' && Boolean(localStorage)`).catch(() => false), 'committed isolated origin');
    await js(`localStorage.setItem('the-reach:audit03:profile', ${JSON.stringify(profile)});
      localStorage.setItem(${JSON.stringify(key)}, ${JSON.stringify(JSON.stringify(state))});
      Object.entries(${JSON.stringify(historical)}).forEach(([k,v]) => localStorage.setItem(k,v));`);
    await cdp.call('Page.reload');
    const view = () => js('window.audit03?.read()').catch(() => null);
    const initial = await poll(view, 'restored timing profile', 60000);
    assert.deepEqual(initial.state.itinerary, itinerary);
    assert.ok(initial.canWrite && initial.visible === 'visible' && !initial.contextLost);
    assert.equal(initial.state.phase.kind, state.phase.kind);
    assert.equal(initial.state.phase.duration, state.phase.duration);
    assert.deepEqual(initial.state.odometer, state.odometer);
    result.restoration.start = { saved: state.phase, restored: initial.state.phase };
    result.startupMs = performance.now() - started;
    result.kernel = initial.kernel;
    result.viewport = initial.viewport;
    console.log(group, direction, profile, 'started', planned.join(','));
    async function play(pass, temperature) {
      stage = `${temperature}: departure`;
      let index = 0;
      let cruiseState;
      let lastScreenshot = 0;
      let completion = false;
      const seconds = edges.reduce((sum, edge) => sum + edge.profiles[profile].elapsed[1], 0)
        + edges.at(-1).arrival.holdSeconds[profile][1];
      const end = performance.now() + (seconds * 1.35 + 90) * 1000;
      while (!completion && performance.now() < end) {
        const now = await view();
        assert.ok(now && !now.contextLost && now.visible === 'visible', 'WebView stopped rendering visibly');
        const packet = await js('audit03.drain()');
        pass.intervals.push(...packet.intervals);
        for (const event of packet.events) {
          pass.events.push(event);
          if (event.type !== 'phase') continue;
          const live = event.detail;
          if (live.phase.kind === 'cruise') {
            const edge = edges[index++];
            assert.ok(edge, 'Unexpected extra cruise');
            assert.equal(live.odometer.leg.fromId, edge.from);
            assert.equal(live.destinationId, edge.to);
            assert.equal(live.direction, edge.direction);
            assert.equal(live.phase.duration, edge.profiles[profile].cruise[1]);
            if (edge.frozenChordKm === 0) assert.equal(live.odometer.leg.distanceKm, 0);
          }
          if (['observe', 'flyby', 'binary'].includes(live.phase.kind) && index) {
            assert.equal(live.destinationId, edges[index - 1].to);
            if (live.phase.kind === 'binary') assert.equal(live.destinationId, 'alpha-centauri-ab');
            else assert.equal(live.phase.duration, edges[index - 1].arrival.holdSeconds[profile][1]);
            if (live.destinationId === 'l-v14-herculesa') assert.equal(live.direction, 'inbound');
          }
          stage = `${temperature}: ${live.phase.kind} ${live.destinationId}`;
          completion = index === edges.length && live.phase.kind === 'departure';
        }
        if (!cruiseState && now.state.phase.kind === 'cruise' && now.state.phase.elapsed >= 8) cruiseState = now.state;
        const phase = now.state.phase;
        const nearReveal = phase.kind === 'cruise' && phase.elapsed / phase.duration >= .65;
        const trigger = packet.events.some(e => e.type === 'phase' || /Submitted|cardVisible/.test(e.type));
        if (trigger || performance.now() - lastScreenshot >= (nearReveal ? 5500 : 15000)) {
          const frame = `${temperature}-${String(pass.frames.length).padStart(4, '0')}.jpg`;
          await screenshot(cdp, resolve(dir, 'frames', frame));
          pass.frames.push({ frame, state: now.state, card: now.card, events: packet.events.map(e => e.type) });
          lastScreenshot = performance.now();
        }
        if (trigger || pass.frames.length % 10 === 1 && lastScreenshot > performance.now() - 1000) await persist();
        if (!completion) await delay(650);
      }
      assert.equal(completion, true, 'Actual-duration playback did not complete within its budget');
      assert.ok(cruiseState, 'No active cruise checkpoint captured');
      pass.playbackComplete = true;
      await persist();
      return cruiseState;
    }
    const cruiseState = await play(result, 'cold');
    if (warmGroups.includes(group)) {
      result.warm = { events: [], frames: [], intervals: [] };
      await js(`audit03.replayWarm(${JSON.stringify(state)})`);
      await play(result.warm, 'warm');
    }
    stage = 'restore';
    await js(`audit03.stageReload(${JSON.stringify(key)}, ${JSON.stringify(cruiseState)})`);
    await cdp.call('Page.reload');
    const restored = await poll(view, 'active cruise reload', 60000);
    assert.equal(restored.state.phase.kind, 'cruise');
    assert.equal(restored.state.phase.duration, cruiseState.phase.duration);
    assert.ok(restored.state.phase.elapsed >= cruiseState.phase.elapsed && restored.state.phase.elapsed < cruiseState.phase.elapsed + 4);
    assert.deepEqual(restored.state.odometer, cruiseState.odometer);
    assert.ok(restored.canWrite);
    await js('audit03.checkpoint()');
    for (const [historicKey, value] of Object.entries(historical)) {
      assert.equal(await js(`localStorage.getItem(${JSON.stringify(historicKey)})`), value);
    }
    result.restoration.cruise = { saved: cruiseState, restored: restored.state, historyFixtures: Object.keys(historical) };
    result.browserErrors = cdp.events;
    result.siteMetrics = (await cdp.call('Performance.getMetrics')).metrics;
    assert.deepEqual(result.browserErrors, []);
    result.status = 'complete';
    console.log(group, direction, profile, 'complete');
  } catch (error) {
    result.status = 'failed';
    result.error = String(error.stack ?? error);
    throw error;
  } finally {
    stage = 'shutdown';
    cdp?.close();
    finished = true;
    await sampler;
    if (child.pid && child.exitCode === null) {
      try { result.samples.push(await memory('shutdown boundary', child.pid)); }
      catch (error) { (result.sampleErrors ??= []).push(error.message); }
      try {
        await exec('pwsh.exe', ['-NoProfile', '-File', resolve(root, 'DeveloperTools/native/close-host.ps1'),
          '-TargetPid', String(child.pid), '-ExpectedPath', resolve(host, 'TheReachScreensaver.exe')],
        { windowsHide: true, timeout: 12000 });
        await poll(() => child.exitCode !== null || child.signalCode !== null, 'isolated host shutdown', 10000);
        result.shutdown = 'window close';
      } catch (error) {
        if (child.exitCode === null) child.kill();
        result.shutdown = 'isolated process close fallback: ' + error.message;
      }
    }
    try {
      result.samples.push(await memory('post-shutdown'));
      await delay(2500);
      result.samples.push(await memory('post-shutdown recovery'));
    } catch (error) { (result.sampleErrors ??= []).push(error.message); }
    await persist();
  }
}

let failures = 0;
for (const group of groups) for (const direction of group === 'reversal' ? ['outbound'] : directions) {
  for (const profile of profiles) {
    try { await run(group, direction, profile); }
    catch (error) { console.error(group, direction, profile, error); failures++; }
  }
}
process.exitCode = failures ? 1 : 0;
