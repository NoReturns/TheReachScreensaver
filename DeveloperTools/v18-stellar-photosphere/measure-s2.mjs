// Technical gates of the REACH-V18-STELLAR-PHOTOSPHERE-S2 candidate (four stars), measured on images drawn headless by the
// real renderer of the S2 build.
//   node measure-s2.mjs [--build host-s2] [--stars barnard:2,sol:1,sol:2,epsilon-eridani:1,sirius:1]
//        [--only regression,determinism,temporal,corona,sphere,panorama,approach,inbound,prepare,gpu,lifecycle,endurance,hostpath]
//        [--s1 host] [--endurance 240]
// Writes artifacts/v18-stellar-photosphere/reports/measure-s2-<build>[-<gates>].json. Images stay in memory.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { artifacts, openSession } from './session.mjs';

const args = process.argv.slice(2);
const option = (name, fallback) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : fallback; };
const build = option('build', 'host-s2'), s1 = option('s1', 'host');
const ALL = 'regression,determinism,temporal,corona,sphere,panorama,approach,inbound,prepare,gpu,lifecycle,endurance,hostpath';
const only = option('only', ALL).split(',');
const stars = option('stars', 'barnard:2,sol:1,sol:2,epsilon-eridani:1,sirius:1').split(',').map(s => { const [star, rev] = s.split(':'); return { star, rev: Number(rev) }; });
const enduranceS = Number(option('endurance', '240'));
// Hand-over period of each preset (half its advection cycle), for the series fit.
const HANDOVER = { barnard: 11, sol: 10, 'epsilon-eridani': 8.5, sirius: 24 };
const report = { build, s1Build: s1, when: new Date().toISOString(), stars };
const hash = buf => createHash('sha256').update(buf).digest('hex');
const b64 = buf => buf.toString('base64');
const py = (script, input) => JSON.parse(execFileSync('python', ['-c', script], { input: JSON.stringify(input), maxBuffer: 1 << 28 }).toString());
const q = ({ star, rev }, extra = '') => `star=${star}&rev=${rev}&hold=1&card=0${extra}`;
const tag = ({ star, rev }) => `${star}@${rev}`;

const STATS = `
import sys, json, base64, io
import numpy as np
from PIL import Image
job = json.load(sys.stdin)
def load(b): return np.asarray(Image.open(io.BytesIO(base64.b64decode(b))).convert('RGB')).astype(np.float64) / 255.0
def lin(a): return np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
def lum(a): l = lin(a); return 0.2126 * l[..., 0] + 0.7152 * l[..., 1] + 0.0722 * l[..., 2]
def crop(a, f): h, w = a.shape[:2]; return a[int(h*f[1]):int(h*f[3]), int(w*f[0]):int(w*f[2])]
out = {}
k = job['kind']
if k == 'pair':
    a, b = load(job['a']), load(job['b']); d = np.abs(a - b) * 255
    out = {'maxLsb': float(d.max()), 'meanLsb': float(d.mean())}
elif k == 'temporal':
    L = [lum(crop(load(x), job['box'])) for x in job['images']]
    d1 = [np.abs(L[i] - L[i-1]).mean() for i in range(1, len(L))]
    d2 = [np.abs(L[i+1] - 2*L[i] + L[i-1]).mean() for i in range(1, len(L)-1)]
    out = {'meanLum': float(np.mean([x.mean() for x in L])), 'step': float(np.mean(d1)), 'flicker': float(np.mean(d2) / max(np.mean(d1), 1e-12))}
elif k == 'series':
    L = [lum(crop(load(x), job['box'])) for x in job['images']]
    m = np.array([x.mean() for x in L]); s = np.array([x.std() for x in L])
    t = np.array(job['times']); P = job['period']
    def amp(v):
        A = np.stack([np.sin(2*np.pi*t/P), np.cos(2*np.pi*t/P), np.ones_like(t)], 1)
        c, *_ = np.linalg.lstsq(A, v, rcond=None); return float(np.hypot(c[0], c[1]) / max(v.mean(), 1e-12))
    out = {'mean': [float(m.min()), float(m.max())], 'meanCv': float(m.std() / m.mean()), 'contrast': [float(s.min()), float(s.max())],
           'contrastCv': float(s.std() / s.mean()), 'meanAtHandover': amp(m), 'contrastAtHandover': amp(s)}
elif k == 'seamline':
    L = lum(load(job['image'])); h, w = L.shape; x = job['x']
    rows = slice(int(h*0.15), int(h*0.85))
    steps = np.abs(np.diff(L[rows, :], axis=1)).mean(axis=0)
    out = {'stepAtSeam': float(steps[x-2:x+2].max()), 'stepMedian': float(np.median(steps[int(w*0.1):int(w*0.9)])),
           'stepP99': float(np.percentile(steps[int(w*0.1):int(w*0.9)], 99))}
elif k == 'coronarow':
    # The production corona's atan branch cut lies on the billboard's -x axis: the row through the star's centre, left of
    # the disc. Vertical luminance step across each row, over the corona left of the disc (x0..x1) and, as a reference, the
    # mirror segment right of it. Steps are relative to the local brightness so the faint outer corona counts.
    L = lum(load(job['image'])); h, w = L.shape; cy = job['cy']; x0, x1 = job['left']; r0, r1 = job['right']
    def profile(a, b):
        seg = L[cy-40:cy+41, a:b]
        d = np.abs(np.diff(seg, axis=0)).mean(axis=1) / max(seg.mean(), 1e-9)
        return d
    left, right = profile(x0, x1), profile(r0, r1)
    # rows cy-1->cy and cy->cy+1 are indices 39 and 40
    out = {'leftAtSeam': float(left[39:41].max()), 'leftMedian': float(np.median(left)), 'leftP99': float(np.percentile(left, 99)),
           'rightAtCentre': float(right[39:41].max()), 'rightMedian': float(np.median(right)),
           'ratioLeft': float(left[39:41].max() / max(np.median(left), 1e-12)), 'ratioRight': float(right[39:41].max() / max(np.median(right), 1e-12))}
elif k == 'seam':
    single = load(job['single']); parts = [load(x) for x in job['parts']]
    stitched = np.concatenate(parts, axis=1); w = parts[0].shape[1]
    d = np.abs(single - stitched) * 255
    L, S = lum(stitched), lum(single); shifts = []
    for seam in (w, 2 * w):
        band = slice(seam - 48, seam + 48)
        gs, gw = np.diff(L[:, band], axis=1), np.diff(S[:, band], axis=1)
        best, bestc = 0, -1e9
        for sft in np.arange(-6, 6.01, 0.25):
            shifted = np.array([np.interp(np.arange(gw.shape[1]) + sft, np.arange(gw.shape[1]), row) for row in gw])
            c = float((shifted * gs).sum())
            if c > bestc: best, bestc = sft, c
        shifts.append(float(best))
    out = {'meanLsb': float(d.mean()), 'p99Lsb': float(np.percentile(d, 99)), 'shiftPx': shifts}
elif k == 'frames':
    # Disc mean and contrast of free-running screenshots (JPEG) over a long observation.
    L = [lum(crop(load(x), job['box'])) for x in job['images']]
    m = np.array([x.mean() for x in L]); s = np.array([x.std() for x in L])
    out = {'n': len(L), 'mean': [float(m.min()), float(m.max())], 'meanCv': float(m.std() / m.mean()),
           'contrast': [float(s.min()), float(s.max())], 'contrastCv': float(s.std() / s.mean()),
           'firstHalfMean': float(m[:len(m)//2].mean()), 'secondHalfMean': float(m[len(m)//2:].mean())}
print(json.dumps(out))
`;

async function shot(page, fixture, t) {
  await page.js(`__photosphere.seek(${JSON.stringify(fixture)}, ${t})`);
  await page.frame(); await page.frame();
  return page.image('png');
}
/** Box inside the disc at the current pose, as fractions of the image (16:9). */
async function discBox(page, fixture, t) {
  const s = await page.js(`__photosphere.sample(${JSON.stringify(fixture)}, ${t})`);
  const [w, h] = (await page.js('__photosphere.stats()')).size;
  const half = Math.max(4, Math.min(h * 0.09, s.radiusPx * 0.6));
  return [0.5 - half / w, 0.5 - half / h, 0.5 + half / w, 0.5 + half / h];
}

if (only.includes('regression')) {
  // S1 regression: Barnard's Star revision 1 in the S2 build against the accepted S1 build, same poses and times.
  const poses = [['observe', 'barnard-observe', 60], ['inspect', 'barnard-inspect', 60], ['limb', 'barnard-limb', 60], ['approach', 'barnard-approach', 20]];
  const out = [];
  for (const mode of ['candidate', 'control']) {
    const a = await openSession({ build: s1, size: [1280, 720] }), b = await openSession({ build, size: [1280, 720] });
    try {
      const p1 = await a.openPage(`mode=${mode}&hold=1&card=0`), p2 = await b.openPage(`star=barnard&rev=1&mode=${mode}&hold=1&card=0`);
      for (const [s2f, s1f, t] of poses) {
        const x = await shot(p1, s1f, t), y = await shot(p2, s2f, t);
        out.push({ mode, pose: `${s2f}@${t}`, identical: hash(x) === hash(y), ...py(STATS, { kind: 'pair', a: b64(x), b: b64(y) }) });
      }
    } finally { await a.close(); await b.close(); }
  }
  report.regression = out;
}

if (only.includes('determinism')) {
  report.determinism = [];
  for (const s of stars) {
    const poses = [['observe', 0], ['observe', 37.25], ['observe', 1800], ['inspect', 95.5], ['limb', 12]];
    const sets = [];
    for (let run = 0; run < 2; run++) {
      const session = await openSession({ build, size: [1280, 720] });
      try {
        const page = await session.openPage(q(s, '&mode=candidate'));
        if (run === 1) for (const t of [3, 400, 11, 2900, 0.5]) await shot(page, 'inspect', t);
        const images = [];
        for (const [f, t] of poses) images.push(hash(await shot(page, f, t)));
        sets.push(images);
      } finally { await session.close(); }
    }
    report.determinism.push({ star: tag(s), poses: poses.map(([f, t], i) => ({ pose: `${f}@${t}`, identical: sets[0][i] === sets[1][i] })) });
  }
}

if (only.includes('temporal')) {
  report.temporal = [];
  for (const s of stars) for (const mode of ['control', 'candidate']) {
    const session = await openSession({ build, size: [1280, 720] });
    try {
      const page = await session.openPage(q(s, `&mode=${mode}&stars=0`));
      const box = await discBox(page, 'observe', 40);
      const poses = mode === 'control' ? [['observe', box]] : [['observe', box], ['inspect', [0.05, 0.05, 0.95, 0.95]], ['limb', [0.3, 0.1, 0.7, 0.9]]];
      for (const [fixture, b] of poses) {
        const images = [];
        for (let i = 0; i < 24; i++) images.push(b64(await shot(page, fixture, 40 + i / 30)));
        report.temporal.push({ star: tag(s), mode, fixture, ...py(STATS, { kind: 'temporal', images, box: b }) });
      }
      if (mode === 'candidate') {
        const times = Array.from({ length: 265 }, (_, i) => 20 + i * 0.5), images = [];
        for (const t of times) images.push(b64(await shot(page, 'observe', t)));
        report.temporal.push({ star: tag(s), mode, fixture: 'observe series 132 s', ...py(STATS, { kind: 'series', images, times, box, period: HANDOVER[s.star] }) });
      }
    } finally { await session.close(); }
  }
}

if (only.includes('corona')) {
  // STAR-02: the production corona's branch-cut row against the candidate corona, at the observation pose (1920x1080).
  report.corona = [];
  for (const s of stars) for (const mode of ['control', 'candidate']) {
    const session = await openSession({ build, size: [1920, 1080] });
    try {
      const page = await session.openPage(q(s, `&mode=${mode}&stars=0`));
      const r = (await page.js(`__photosphere.sample('observe', 30)`)).radiusPx;
      const image = await shot(page, 'observe', 30);
      const cx = 960, cy = 540, a = Math.round(r * 1.15), b = Math.min(Math.round(r * 3.6), 940);
      report.corona.push({ star: tag(s), mode, radiusPx: +r.toFixed(1),
        ...py(STATS, { kind: 'coronarow', image: b64(image), cy, left: [cx - b, cx - a], right: [cx + a, cx + b] }) });
    } finally { await session.close(); }
  }
}

if (only.includes('sphere')) {
  report.sphere = [];
  for (const s of stars) {
    const session = await openSession({ build, size: [1280, 720] });
    try {
      const page = await session.openPage(q(s, '&mode=candidate&stars=0'));
      report.sphere.push({ star: tag(s), seam: py(STATS, { kind: 'seamline', image: b64(await shot(page, 'seam', 30)), x: 640 }),
        pole: py(STATS, { kind: 'seamline', image: b64(await shot(page, 'pole', 30)), x: 640 }) });
    } finally { await session.close(); }
  }
}

if (only.includes('panorama')) {
  report.panorama = [];
  const size = [640, 720];
  for (const s of stars) {
    const session = await openSession({ build, size });
    try {
      for (const [fixture, t] of [['observe', 30], ['limb', 30]]) {
        const parts = [];
        for (let i = 0; i < 3; i++) {
          const page = await session.openPage(q(s, '&mode=candidate'), { panorama: session.panoramaView(i) });
          parts.push(b64(await shot(page, fixture, t)));
          await page.close();
        }
        const wide = await session.openPage(q(s, '&mode=candidate'), { viewport: [1920, 720] });
        const single = b64(await shot(wide, fixture, t));
        await wide.close();
        report.panorama.push({ star: tag(s), fixture, ...py(STATS, { kind: 'seam', single, parts }) });
      }
    } finally { await session.close(); }
  }
}

if (only.includes('approach')) {
  // Approach (arrival -> observation, 45 s) and departure (observation -> arrival, 30 s) at 0.2 s steps.
  report.approach = [];
  for (const s of stars) for (const mode of ['control', 'candidate']) {
    const session = await openSession({ build, size: [1920, 1080] });
    try {
      const page = await session.openPage(q(s, `&mode=${mode}&stars=0`));
      for (const [fixture, n] of [['approach', 226], ['departure', 151]]) {
        const rows = await page.js(`Array.from({ length: ${n} }, (_, i) => __photosphere.sample('${fixture}', i * 0.2))`);
        const summary = (k) => { const v = rows.slice(1).map((r, i) => Math.abs(r[k] - rows[i][k])).sort((a, b) => a - b);
          return { median: v[v.length >> 1], max: v[v.length - 1], ratio: +(v[v.length - 1] / Math.max(v[v.length >> 1], 1e-9)).toFixed(2) }; };
        report.approach.push({ star: tag(s), mode, fixture, meanStep: summary('mean'), contrastStep: summary('std'),
          radiusPx: [+rows[0].radiusPx.toFixed(1), +rows.at(-1).radiusPx.toFixed(1)] });
      }
    } finally { await session.close(); }
  }
}

if (only.includes('inbound')) {
  // Inbound voyages observe the other hemisphere: same presentation, body-anchored, deterministic.
  report.inbound = [];
  for (const s of stars) {
    const session = await openSession({ build, size: [1280, 720] });
    try {
      const out = await session.openPage(q(s, '&mode=candidate&direction=outbound')), inn = await session.openPage(q(s, '&mode=candidate&direction=inbound'));
      const a = await out.js(`__photosphere.sample('observe', 30)`), b = await inn.js(`__photosphere.sample('observe', 30)`);
      const again = await inn.js(`__photosphere.sample('observe', 30)`);
      report.inbound.push({ star: tag(s), inbound: await inn.js('__photosphere.inbound'), outboundMean: +a.mean.toFixed(4), inboundMean: +b.mean.toFixed(4),
        outboundStd: +a.std.toFixed(4), inboundStd: +b.std.toFixed(4), differentHemisphere: a.hash !== b.hash, repeatable: b.hash === again.hash, errors: session.errors.length });
    } finally { await session.close(); }
  }
}

if (only.includes('prepare')) {
  // Cold preparation in a fresh profile each time (no program cache). The candidate is compiled during cruise through
  // Engine.prepareEncounterProgram before it is attached; its reveal frame must add no program.
  report.prepare = [];
  for (const s of stars) for (const mode of ['control', 'candidate', 'candidate']) {
    const session = await openSession({ build, size: [1920, 1080] });
    try {
      const page = await session.openPage(q(s, `&mode=${mode}`));
      const st = await page.js('__photosphere.stats()');
      await page.js(`__photosphere.sample('observe', 5)`); await page.js(`__photosphere.sample('limb', 5)`);
      const after = await page.js('__photosphere.stats()');
      report.prepare.push({ star: tag(s), mode, ...st.prepare, programsAtObservation: after.programs });
    } finally { await session.close(); }
  }
}

if (only.includes('gpu')) {
  report.gpu = [];
  for (const size of [[1920, 1080], [3840, 2160]]) for (const s of stars) for (const mode of ['control', 'candidate']) {
    const session = await openSession({ build, size });
    try {
      const page = await session.openPage(q(s, `&mode=${mode}`));
      for (const fixture of ['arrival', 'observe', 'inspect', 'limb']) {
        await page.js(`__photosphere.seek(${JSON.stringify(fixture)}, 30)`); await page.frame();
        report.gpu.push({ size: size.join('x'), star: tag(s), mode, fixture, ms: await page.js('__photosphere.gpuTime(40)') });
      }
    } finally { await session.close(); }
  }
}

if (only.includes('lifecycle')) {
  report.lifecycle = [];
  for (const s of stars) {
    let controlImage, controlPrograms;
    { const session = await openSession({ build, size: [1280, 720] });
      try { const control = await session.openPage(q(s, '&mode=control'));
        controlImage = await shot(control, 'observe', 10); controlPrograms = (await control.js('__photosphere.stats()')).programs;
      } finally { await session.close(); } }
    const session = await openSession({ build, size: [1280, 720] });
    try {
      const page = await session.openPage(q(s, '&mode=candidate'));
      const counts = async () => { await shot(page, 'observe', 10); const st = await page.js('__photosphere.stats()');
        return { programs: st.programs, geometries: st.geometries, textures: st.textures, calls: st.calls }; };
      const before = await counts(), cycles = [];
      for (let i = 0; i < 24; i++) { await page.js('__photosphere.rebuild()'); cycles.push(await counts()); }
      await page.js('__photosphere.drop()');
      const dropped = await counts();
      const droppedImage = await shot(page, 'observe', 10);
      report.lifecycle.push({ star: tag(s), before, after: cycles.at(-1), stable: cycles.every(c => JSON.stringify(c) === JSON.stringify(cycles[0])),
        dropped, controlPrograms, droppedMatchesControl: py(STATS, { kind: 'pair', a: b64(controlImage), b: b64(droppedImage) }) });
    } finally { await session.close(); }
  }
}

if (only.includes('endurance')) {
  // Sustained free-running observation (continuous playback, not timestamp reconstruction): the review tour runs from its own
  // clock for enduranceS seconds per star at 1920x1080; frame pacing over the whole run, and the disc sampled every 5 s.
  report.endurance = [];
  for (const s of stars) {
    const session = await openSession({ build, size: [1920, 1080] });
    try {
      const page = await session.openPage(`star=${s.star}&rev=${s.rev}&mode=candidate&fixture=observe&card=0&stars=0`);
      await page.front();
      const box = await discBox(page, 'observe', 0);
      await page.js(`__photosphere.seek('observe', 0)`);
      await delay(2000); await page.js('__photosphere.resetStats()');
      const images = [], clocks = [];
      for (let k = 0; k < enduranceS / 5; k++) {
        await delay(5000);
        images.push(b64(await page.image('jpeg')));
        clocks.push(+((await page.js('__photosphere.stats()')).current.clock ?? 0).toFixed(1));
      }
      const st = await page.js('__photosphere.stats()');
      report.endurance.push({ star: tag(s), seconds: enduranceS, clockSpan: [clocks[0], clocks.at(-1)], frames: st.frames,
        p50: +st.p50.toFixed(2), p95: +st.p95.toFixed(2), p99: +st.p99.toFixed(2), max: +st.max.toFixed(1), over50: st.over50,
        cpuMs: +st.cpuMs.toFixed(3), programs: st.programs, backend: st.backend, disc: py(STATS, { kind: 'frames', images, box }), errors: session.errors.length });
    } finally { await session.close(); }
  }
}

if (only.includes('hostpath')) {
  // The exact query the windowed host builds for each Planner review, with the Planner's timing profile: star, revision,
  // mode, tour, direction and observation time adopted.
  report.hostpath = [];
  const config = JSON.parse(await readFile(resolve(artifacts, build, 'timing-defaults.json'), 'utf8'));
  const key = s => s.star === 'sol' ? 'sun' : { barnard: 'star:c80155', 'epsilon-eridani': 'star:c15247', sirius: 'star:c29786' }[s.star];
  for (const s of stars) for (const [mode, direction] of [['control', 'outbound'], ['candidate', 'outbound'], ['inspect', 'outbound'], ['candidate', 'inbound']]) {
    const cfg = structuredClone(config);
    for (const set of Object.values(cfg.ruleSets)) (set.destinationOverrides ??= {})[key(s)] = { observationSeconds: [300, 300] };
    const session = await openSession({ build, timing: JSON.stringify(cfg) });
    try {
      const page = await session.openPage(`reach=1&reachAstronomicalPilot=1&reachAstronomicalDirection=${direction}&reachTimingProfile=default`
        + `&reachTimingMode=screensaver&reachTimingArrival=1&reachRecipeChannel=accepted&reachEndpointReview=stellar-photosphere-s2-${s.star}-${mode}@${s.rev}&reachInitialReadiness=1`);
      await delay(2000);
      const st = await page.js('__photosphere.stats()');
      report.hostpath.push({ review: `${s.star}-${mode}@${s.rev}`, direction, star: await page.js('__photosphere.star'), revision: await page.js('__photosphere.revision'),
        mode: await page.js('__photosphere.mode'), inbound: await page.js('__photosphere.inbound'), tour: st.tour, observation: st.observation,
        fixture: st.current.fixture, errors: session.errors.length });
    } finally { await session.close(); }
  }
}

await mkdir(resolve(artifacts, 'reports'), { recursive: true });
const file = resolve(artifacts, 'reports', `measure-s2-${build}${only.length < ALL.split(',').length ? '-' + only.join('-') : ''}.json`);
await writeFile(file, JSON.stringify(report, null, 1));
console.log('Wrote', file);
