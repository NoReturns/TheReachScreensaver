// Opens the addresses the Windows host would open for each Planner command, without starting the Windows program.
import { setTimeout as delay } from 'node:timers/promises';
import { openSession, SUBJECTS } from './session.mjs';
const token = { wd1856: 250, trappist1: 251, kepler16: 252 }, version = process.argv[2];
for (const subject of Object.keys(SUBJECTS)) for (const direction of (process.argv[3] ?? 'outbound,inbound,jump').split(',')) {
  const query = direction === 'jump'
    ? `reachPreview=destination-jump&reachTestStart=departure&reachStagedJump=${version}&reachTestFrom=1&reachTestTo=${token[subject]}&reachTestCruise=12`
    : `reachAstronomicalPilot=1&reachAstronomicalToken=1${direction === 'inbound' ? '&reachAstronomicalDirection=inbound' : ''}&reachTimingProfile=default&reachTimingMode=screensaver`
      + `&reachTimingArrival=1&reachRecipeChannel=accepted&reachEndpointReview=${SUBJECTS[subject]}@1&reachInitialReadiness=1`;
  const session = await openSession({ subject, size: [960, 540], observation: 480, query, ...(direction === 'jump' ? { site: 'reach.example' } : {}) });
  try {
    const page = await session.openPage(direction === 'jump' ? { needTiming: false } : {});
    await delay(direction === 'jump' ? 30000 : 3000);
    const text = await page.js(`[document.body.innerText.replace(/\\s+/g, ' ').slice(0, 170), window.__reachTiming ? JSON.stringify([__reachTiming.inspect().phase.kind, __reachTiming.inspect().recipe, __reachTiming.inspect().phase.elapsed, __reachTiming.inspect().encounterSubject]) : '']`);
    console.log(subject, direction, JSON.stringify(text), 'errors', session.errors.length, session.errors[0]?.slice(0, 200) ?? '');
  } catch (e) { console.log(subject, direction, 'FAILED', e.message.slice(0, 300), session.errors[0]); } finally { await session.close(); }
}
