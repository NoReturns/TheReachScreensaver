// Behaviour of the built candidate in the real application: clock and camera continuity, restart, displays, disposal.
//   node behave.mjs [build] [subject...]
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { THREE, load } from './load.mjs';
import { artifacts, openSession, SUBJECTS } from './session.mjs';

const [build = 'host', ...chosen] = process.argv.slice(2);
const m = await load([['reach/ReachV18Batch1.ts', '*']]);
const size = [960, 540], observation = 240, report = {};
const listen = `window.__poses = []; new BroadcastChannel('reach-panorama-' + '${'cafe'.repeat(8)}').onmessage = e => __poses.push({ at: performance.now(), ...e.data }); 1`;
const deg = (a, b) => 2 * Math.acos(Math.min(1, Math.abs(new THREE.Quaternion(...a).dot(new THREE.Quaternion(...b))))) * 180 / Math.PI;
for (const subject of chosen.length ? chosen : Object.keys(SUBJECTS)) {
  const { hold } = m.REACH_V18_BATCH1_INFO[subject], { anchor: [ra, dec, pc] } = m.REACH_V18_BATCH1_INFO[subject];
  const out = report[subject] = {};
  const session = await openSession({ subject, size, observation, build });
  try {
    const { left, middle, right } = await session.openDisplays();
    const all = { left, middle, right };
    for (const p of Object.values(all)) await p.js(listen);
    await session.toCruise(middle);
    // Expected camera attitude: local pose turned into the catalogue frame about the fixed anchor.
    const a = ra * Math.PI / 180, d = dec * Math.PI / 180;
    const eq = new THREE.Vector3(Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a), Math.sin(d));
    out.anchor = eq.toArray();
    const play = async (from, seconds, label) => {
      await middle.seek(from);
      await delay(1500);
      for (const p of Object.values(all)) await p.js('__poses.length = 0; 1');
      await middle.js('__reachTiming.hold(false)');
      await delay(seconds * 1000);
      await middle.js('__reachTiming.hold(true)');
      const f = await middle.js('__poses.map(p => [p.at, p.encounterSeconds ?? null, p.phase, p.encounterMotion ?? null, ...p.orientation, ...p.position])');
      let clock = 0, turn = 0, backwards = 0, jump = 0, speeds = [];
      for (let i = 1; i < f.length; i++) {
        const dt = (f[i][0] - f[i - 1][0]) / 1000, rate = deg(f[i].slice(4, 8), f[i - 1].slice(4, 8)) / Math.max(dt, 1 / 120);
        speeds.push(rate);
        if (f[i][1] !== null && f[i - 1][1] !== null) {
          const step = f[i][1] - f[i - 1][1];
          if (step < -1e-6) backwards++;
          clock = Math.max(clock, Math.abs(step));
          if (step > 0) turn = Math.max(turn, deg(f[i].slice(4, 8), f[i - 1].slice(4, 8)) / step);
        }
      }
      const lost = f.filter(x => x[1] === null).length;
      out[label] = { frames: f.length, clockFrom: f[0]?.[1], clockTo: f.at(-1)?.[1], largestClockStep: clock, backwards,
        fastestTurnDegPerSecond: turn, framesWithoutClock: lost, phases: [...new Set(f.map(x => x[2]))] };
      const now = await middle.inspect(); // the page moved on by itself, so reread the visit time
      middle.sync?.(now);
      return f;
    };
    const visit = async () => {
      const s = await middle.inspect();
      return s.phase.kind === 'cruise' ? s.phase.elapsed - s.phase.duration : s.phase.kind === 'demonstration' ? s.phase.elapsed
        : s.phase.kind === 'dwell' ? hold + s.phase.elapsed : observation + s.phase.elapsed;
    };
    await play(-4, 8, 'arrival'); middle.setNow(await visit());
    await play(hold - 4, 8, 'observationStart'); middle.setNow(await visit());

    // Restart during the demonstration-to-observation hand-over region and compare the state.
    await middle.seek(hold + 30);
    await delay(800);
    const before = await middle.inspect(), pose = (await middle.js('__poses.at(-1)'));
    await middle.reload();
    await middle.js(listen);
    await middle.js('__reachTiming.hold(true)');
    await delay(800);
    const after = await middle.inspect(), pose2 = await middle.js('__poses.at(-1)');
    const ran = after.encounterSubject.seconds - before.encounterSubject.seconds;
    const turnSoFar = deg(pose.orientation, pose2.orientation);
    const expected = new THREE.Vector3().copy(m.v18Pose(subject, hold + 30).look).angleTo(m.v18Pose(subject, hold + 30 + ran).look) * 180 / Math.PI;
    out.restart = { phase: after.phase.kind, recipe: after.recipe, clockBefore: before.encounterSubject.seconds,
      clockAfter: after.encounterSubject.seconds, secondsPlayedAfterRestart: ran, cameraTurn: turnSoFar, expectedLookTurn: expected };
    assert.equal(after.phase.kind, 'dwell');
    assert.ok(ran > -2 && ran < 12, `restart clock ${ran}`);
    middle.setNow(await visit());

    // Three displays at one held moment must hold the same state.
    for (const p of [left, right]) await p.js('__poses.length = 0; 1');
    await middle.seek(hold + 60);
    await delay(1200);
    const states = {};
    for (const [name, p] of Object.entries(all)) states[name] = await p.js(`(() => { const p = __poses.at(-1), s = __reachPanoramaStatus();
      return { subject: p?.encounterMotion, seconds: p?.encounterSeconds, orientation: p?.orientation, position: p?.position, shift: s.compositionShiftX, received: s.sequence, offset: s.viewOffset.offsetX }; })()`);
    out.displays = states;
    for (const name of ['left', 'right']) {
      assert.equal(states[name].seconds, states.middle.seconds);
      assert.deepEqual(states[name].orientation, states.middle.orientation);
      assert.equal(states[name].shift, states.middle.shift);
    }
    await play(observation - 4, 10, 'departure'); middle.setNow(await visit());
    // Restart during the departure.
    const leaving = await middle.inspect();
    await middle.reload();
    await middle.js('__reachTiming.hold(true)');
    const left2 = await middle.inspect();
    out.departureRestart = { before: [leaving.phase.kind, leaving.encounterSubject?.seconds], after: [left2.phase.kind, left2.encounterSubject?.seconds] };
    middle.setNow(await visit());
    await middle.seek(observation + 40);
    await delay(1500);
    const gone = await middle.inspect();
    out.afterwards = { phase: gone.phase.kind, subject: gone.encounterSubject };
    out.readiness = await middle.js(`window.__reachReadiness.snapshot().filter(x => x.subject.startsWith('layer:'))`);
    out.errors = session.errors;
  } catch (error) { out.failure = String(error.stack); out.errors = session.errors; } finally { await session.close(); }
  console.log(subject, JSON.stringify(out, (k, v) => typeof v === 'number' ? +v.toFixed(4) : v, 1));
}
await writeFile(resolve(artifacts, 'behaviour.json'), JSON.stringify(report, null, 1));
