// Integrated candidate stills for survey encounters. Serial; bounded times only.
//   node capture-survey.mjs bootes|coma [--times 60,164,280] [--build web]
import { mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { artifacts, openSession } from './session.mjs';

const args = process.argv.slice(2);
const subject = args[0];
const option = (name, fallback) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : fallback; };
const times = option('times', subject === 'coma' ? '60,164,280' : '60,164,300').split(',').map(Number);
const out = resolve(artifacts, 'captures', `stage-03b-${subject}`);
await mkdir(out, { recursive: true });
const session = await openSession({ subject, observation: 480 });
const record = { taskId: 'REACH-V18-INTEGRATION-STAGE-03B', subject, times, captures: [], referenceStage: subject === 'bootes' ? '05B-2B' : '05B-3B',
  referenceNote: subject === 'coma' ? 'DESI-only analytic sprites; not byte-identical to blended 05B-3B acceptance' : 'DESI pack from 05B-2A' };
try {
  const page = await session.openPage();
  await session.toCruise(page);
  await page.seek(Math.max(times[0] - 1, -5));
  await delay(6000);
  await page.js(`document.head.appendChild(Object.assign(document.createElement('style'), { textContent: '#info{visibility:hidden!important}' })); 1`);
  for (const [i, t] of times.entries()) {
    await page.seek(t);
    await delay(1200);
    await page.frame();
    const file = `${String(i).padStart(2, '0')}-t${t}s.png`;
    const bytes = await page.image('png');
    await writeFile(resolve(out, file), bytes);
    const s = await page.inspect();
    record.captures.push({ t, file, sha256: createHash('sha256').update(bytes).digest('hex'),
      phase: s.phase.kind, destinationId: s.destinationId,
      encounterMotion: s.encounterSubject?.seconds ?? s.phase.encounterMotion?.seconds ?? null });
    console.log(subject, t, s.phase.kind, record.captures.at(-1).sha256.slice(0, 12));
  }
  record.readiness = await page.js(`window.__reachReadiness.snapshot().filter(x => x.subject.includes('survey') || x.subject.includes('coma') || x.subject.includes('bootes'))`);
  record.errors = session.errors;
} finally {
  await writeFile(resolve(out, 'record.json'), JSON.stringify(record, null, 2));
  await session.close();
}
if (session.errors.length) { console.error('errors', session.errors.slice(0, 3)); process.exit(1); }