// Loads the candidate with the exact query the windowed host builds for each Planner mode, with the Planner's timing profile
// served at /__reach_timing/config.json, and checks the mode, the review tour and the observation time the page adopted.
//   node hostpath.mjs [--build host] [--observation 240]
//   node hostpath.mjs --build host-s2 --modes traverse-a,traverse-b,traverse-c        (S2 traversal candidate)
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { artifacts, openSession } from './session.mjs';
const args = process.argv.slice(2), option = (n, f) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : f; };
const build = option('build', 'host'), observation = Number(option('observation', '240'));
const config = JSON.parse(readFileSync(resolve(artifacts, build, 'timing-defaults.json'), 'utf8'));
for (const set of Object.values(config.ruleSets)) (set.destinationOverrides ??= {}).saturn = { observationSeconds: [observation, observation] };
const out = [];
for (const mode of option('modes', 'control,candidate,transition').split(',')) {
  const session = await openSession({ build, timing: JSON.stringify(config) });
  try {
    const page = await session.openPage(`reach=1&reachAstronomicalPilot=1&reachAstronomicalDirection=outbound&reachTimingProfile=default`
      + `&reachTimingMode=screensaver&reachTimingArrival=1&reachRecipeChannel=accepted&reachEndpointReview=saturn-rings-${mode}@1&reachInitialReadiness=1`);
    await delay(2500);
    const s = await page.js('__saturn.stats()');
    const s2 = await page.js('__saturn.treatment ?? null');
    out.push(s2 ? { mode, treatment: s2, observation: s.observation, t: +s.current.t.toFixed(2), frames: s.frames, errors: session.errors.filter(e => !/X4000/.test(e)).length }
      : { mode, pageMode: await page.js('__saturn.mode'), observation: s.observation, tour: s.tour, fixture: s.current.fixture, t: +s.current.t.toFixed(2), frames: s.frames, errors: session.errors.length });
  } finally { await session.close(); }
}
console.log(JSON.stringify(out));
