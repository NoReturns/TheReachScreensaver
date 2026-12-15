// The impact at Dimorphos in the real application: restart in the middle of it, the same moment on three displays, and how much dust shows when.
//   node event.mjs [build]
import assert from 'node:assert/strict';
import { writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { artifacts, openSession } from './session.mjs';
const out = resolve(artifacts, 'captures/didymos-event'); await mkdir(out, { recursive: true });
const session = await openSession({ subject: 'didymos', size: [960, 540], observation: 240, build: process.argv[2] ?? 'host' });
try {
  const all = await session.openDisplays(), { middle } = all, listen = `window.__poses = []; new BroadcastChannel('reach-panorama-' + '${'cafe'.repeat(8)}').onmessage = e => __poses.push(e.data); 1`;
  for (const p of Object.values(all)) await p.js(listen);
  await session.toCruise(middle); await middle.seek(60); await delay(4000);
  // Play through the approach and the impact at real speed: the clock must run evenly, with no frame lost.
  await middle.seek(108); await delay(800); await middle.js('__poses.length = 0; __reachTiming.hold(false)'); await delay(12000); await middle.js('__reachTiming.hold(true)');
  const clock = (await middle.js('__poses.map(p => p.encounterSeconds)')).filter(x => x !== null && x !== undefined).map(x => x - 600); let step = 0;
  for (let i = 1; i < clock.length; i++) { assert.ok(clock[i] >= clock[i - 1]); step = Math.max(step, clock[i] - clock[i - 1]); }
  console.log(`played ${clock[0].toFixed(1)} to ${clock.at(-1).toFixed(1)} s, largest clock step ${step.toFixed(3)} s`); assert.ok(clock[0] < 113 && clock.at(-1) > 118 && step < .2);
  middle.setNow((await middle.inspect()).phase.elapsed);
  await middle.seek(124); await delay(1000);
  const states = []; for (const p of Object.values(all)) states.push(await p.js('(() => { const p = __poses.at(-1); return [p.encounterSeconds, p.orientation, p.position]; })()'));
  assert.deepEqual(states[0], states[1]); assert.deepEqual(states[2], states[1]);
  for (const [name, p] of Object.entries(all)) { await p.frame(); await writeFile(resolve(out, `displays-${name}.png`), await p.image('png')); }
  const before = await middle.inspect(); await middle.reload(); await middle.js('__reachTiming.hold(true)'); await delay(5000); const after = await middle.inspect();
  const ran = after.encounterSubject.seconds - before.encounterSubject.seconds; console.log(`restart during the dust: ${(before.encounterSubject.seconds - 600).toFixed(2)} s, then ${(after.encounterSubject.seconds - 600).toFixed(2)} s, ${after.phase.kind}`);
  assert.ok(after.phase.kind === 'demonstration' && ran > -2 && ran < 6); await middle.frame(); await writeFile(resolve(out, 'after-restart.png'), await middle.image('png'));
  assert.deepEqual(session.errors, []); console.log('three displays hold the same moment; no errors');
} finally { await session.close(); }
