// Headless stills and frame sequences of the Batch 3 candidate, drawn by the real renderer.
//   node capture.mjs <atlas3i|didymos|hyperion|chariklo> --times -6,0,30,200 [--size 1920x1080] [--tag name] [--build host]
//   node capture.mjs <subject> --from 60 --seconds 12 --fps 30 [...]      writes frames and an MP4 (Blender's encoder)
// Times are seconds since arrival; negative times are the last seconds of the cruise.
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { artifacts, openSession } from './session.mjs';

const args = process.argv.slice(2), subject = args[0];
const option = (name, fallback) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : fallback; };
const size = option('size', '1280x720').split('x').map(Number), observation = Number(option('observation', '360'));
const tag = option('tag', 'stills'), clip = option('from', null), step = Number(option('speed', '1'));
const times = clip === null ? option('times', '0').split(',').map(Number)
  : Array.from({ length: Math.round(Number(option('seconds', '10')) * Number(option('fps', '30'))) },
    (_, i) => Number(clip) + i * step / Number(option('fps', '30')));
const out = resolve(artifacts, 'captures', `${subject}-${tag}`);
await mkdir(out, { recursive: true });
const session = await openSession({ subject, size, observation, build: option('build', 'host'), direction: option('direction', 'outbound') });
const record = { subject, size, observation, captures: [] };
try {
  const displays = args.includes('--panorama') ? await session.openDisplays() : null;
  const page = displays?.middle ?? await session.openPage();
  await session.toCruise(page);
  await page.seek(Math.max(times[0] - .2, page.now()));
  await delay(Number(option('settle', '4000')));
  if (args.includes('--no-card')) await page.js(`document.head.appendChild(Object.assign(document.createElement('style'), { textContent: '#info{visibility:hidden!important}' })); 1`);
  for (const [i, t] of times.entries()) {
    await page.seek(t);
    if (clip === null) await delay(900);
    await page.frame();
    const file = clip === null ? `${String(i).padStart(2, '0')}-t${t}.png` : `f${String(i).padStart(5, '0')}.jpg`;
    if (displays) for (const [name, display] of Object.entries(displays)) {
      await display.frame();
      await writeFile(resolve(out, file.replace('.', `-${name}.`)), await display.image('png'));
    } else await writeFile(resolve(out, file), await page.image(clip === null ? 'png' : 'jpeg'));
    if (clip === null) {
      const s = await page.inspect();
      record.captures.push({ t, file, phase: s.phase.kind, elapsed: s.phase.elapsed, subject: s.encounterSubject });
      console.log(subject, t, s.phase.kind, s.phase.elapsed?.toFixed(2), s.encounterSubject?.seconds?.toFixed(2));
    }
  }
  record.readiness = await page.js(`window.__reachReadiness.snapshot().filter(x => x.subject.startsWith('irregular:') || x.subject.startsWith('layer:'))`);
  record.errors = session.errors;
  if (session.errors.length) console.log('ERRORS', session.errors.slice(0, 4).join('\n').slice(0, 3000));
} finally {
  await writeFile(resolve(out, 'record.json'), JSON.stringify(record, null, 1));
  await session.close();
}
if (clip !== null) execFileSync(process.env.REACH_BLENDER ?? 'C:/Program Files/Blender Foundation/Blender 5.2/blender.exe', ['--background', '--factory-startup',
  '--python', resolve(import.meta.dirname, 'encode.py'), '--', out, option('fps', '30'), resolve(out, `${subject}-${tag}.mp4`)], { stdio: 'ignore' });
