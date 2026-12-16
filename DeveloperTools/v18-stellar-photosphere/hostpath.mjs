// Loads the candidate with the exact query the windowed host builds for each Planner mode, with the Planner's timing profile
// served at /__reach_timing/config.json, and checks the mode, the review tour and the observation time the page adopted.
//   node hostpath.mjs [--build host] [--observation 240] [--revision 1]
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { artifacts, openSession } from './session.mjs';
const args = process.argv.slice(2), option = (n, f) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : f; };
const build = option('build', 'host'), observation = Number(option('observation', '240')), revision = option('revision', '1');
const config = JSON.parse(readFileSync(resolve(artifacts, build, 'timing-defaults.json'), 'utf8'));
for (const set of Object.values(config.ruleSets)) (set.destinationOverrides ??= {})['star:c80155'] = { observationSeconds: [observation, observation] };
const out = [];
for (const mode of ['control', 'candidate', 'inspect']) {
  const session = await openSession({ build, timing: JSON.stringify(config) });
  try {
    const page = await session.openPage(`reach=1&reachAstronomicalPilot=1&reachAstronomicalDirection=outbound&reachTimingProfile=default`
      + `&reachTimingMode=screensaver&reachTimingArrival=1&reachRecipeChannel=accepted&reachEndpointReview=stellar-photosphere-${mode}@${revision}&reachInitialReadiness=1`);
    await delay(2500);
    const s = await page.js('__photosphere.stats()');
    out.push({ mode, pageMode: await page.js('__photosphere.mode'), observation: s.observation, tour: s.tour, fixture: s.current.fixture,
      clock: +(s.current.clock ?? 0).toFixed(2), frames: s.frames, errors: session.errors.length });
  } finally { await session.close(); }
}
console.log(JSON.stringify(out));
