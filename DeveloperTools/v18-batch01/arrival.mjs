// The arrival at a candidate from each neighbour in the journey, played in real time by the real application.
//   node arrival.mjs [subject] [seconds before arrival] [seconds after] [build]
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { THREE } from './load.mjs';
import { artifacts, openSession } from './session.mjs';

const [subject = 'kepler16', lead = '60', after = '45', build = 'host'] = process.argv.slice(2), report = {};
const axis = (q, v) => new THREE.Vector3(...v).applyQuaternion(new THREE.Quaternion(...q));
const deg = 180 / Math.PI;
for (const direction of ['outbound', 'inbound']) {
  const session = await openSession({ subject, size: [960, 540], observation: 300, build, direction });
  try {
    const { middle } = await session.openDisplays();
    await middle.js(`window.__poses = []; new BroadcastChannel('reach-panorama-${'cafe'.repeat(8)}').onmessage = e => __poses.push({ at: performance.now(), ...e.data }); 1`);
    await session.toCruise(middle);
    const cruise = await middle.inspect();
    await middle.seek(-Math.min(+lead, cruise.phase.duration - 1));
    await delay(1500);
    await middle.js('__poses.length = 0; __reachTiming.hold(false)');
    await delay((+lead + +after) * 1000);
    await middle.js('__reachTiming.hold(true)');
    const f = await middle.js('__poses.map(p => ({ at: p.at, t: p.encounterSeconds ?? null, phase: p.phase, q: p.orientation, p: p.position, ref: p.referenceId, target: p.targetId }))');
    const rows = [];
    for (let i = 1; i < f.length; i++) {
      const dt = (f[i].at - f[i - 1].at) / 1000;
      if (dt < .004) continue;
      const a = f[i - 1], b = f[i], look = axis(b.q, [0, 0, -1]), up = axis(b.q, [0, 1, 0]);
      const turn = axis(a.q, [0, 0, -1]).angleTo(look) * deg, whole = 2 * Math.acos(Math.min(1, Math.abs(new THREE.Quaternion(...a.q).dot(new THREE.Quaternion(...b.q))))) * deg;
      rows.push({ t: b.t === null ? null : b.t - 600, dt, phase: b.phase, turn, whole, rate: whole / dt, upFlip: axis(a.q, [0, 1, 0]).dot(up), sameRef: a.ref === b.ref,
        range: Math.hypot(...b.p), look: look.toArray(), up: up.toArray() });
    }
    const by = {};
    for (const r of rows) { const k = r.t === null ? 'before clock' : Math.floor(r.t / 5) * 5; const x = by[k] ??= { n: 0, rate: 0, step: 0, up: 1 };
      x.n++; x.rate = Math.max(x.rate, r.whole / Math.max(r.dt, 1 / 60)); x.step = Math.max(x.step, r.whole); x.up = Math.min(x.up, r.upFlip); }
    report[direction] = { cruise: cruise.phase, route: { from: cruise.phase.fromId ?? cruise.savedTiming?.fromId, stop: cruise.stopId, previous: cruise.previousStopId }, by, rows, errors: session.errors };
    console.log(direction, JSON.stringify(cruise).slice(0, 900));
    console.log(Object.entries(by).sort((a, b) => a[0] - b[0]).map(([k, x]) => `${k}s n${x.n} max ${x.rate.toFixed(2)}°/s step ${x.step.toFixed(3)}° up·up ${x.up.toFixed(5)}`).join('\n'));
    const at = t => rows.reduce((m, r) => r.t !== null && Math.abs(r.t - t) < Math.abs(m.t - t) ? r : m, rows.find(r => r.t !== null) ?? rows[0]);
    const end = at(0);
    for (const t of [-50, -40, -30, -20, -10, -5, -2, 2, 5]) { const r = at(t); console.log(t, 'look is', (new THREE.Vector3(...r.look).angleTo(new THREE.Vector3(...end.look)) * deg).toFixed(1) + '° from the arrival look, up', (new THREE.Vector3(...r.up).angleTo(new THREE.Vector3(...end.up)) * deg).toFixed(1) + '°'); }
    console.log('errors', session.errors.length);
  } finally { await session.close(); }
}
await writeFile(resolve(artifacts, `arrival-${subject}.json`), JSON.stringify(report));
