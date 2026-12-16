// Technical gates of the Barnard's Star photosphere S1 candidate, measured on images drawn headless by the real renderer.
//   node measure.mjs [--build host] [--only determinism,temporal,sphere,panorama,approach,prepare,gpu,lifecycle,pacing]
// Writes artifacts/v18-stellar-photosphere/reports/measure-<build>.json and prints a summary. Images stay in memory.
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { artifacts, openSession } from './session.mjs';

const args = process.argv.slice(2);
const option = (name, fallback) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : fallback; };
const build = option('build', 'host');
const only = option('only', 'determinism,temporal,sphere,panorama,approach,prepare,gpu,lifecycle,pacing').split(',');
const report = { build, when: new Date().toISOString() };
const hash = buf => createHash('sha256').update(buf).digest('hex');
const b64 = buf => buf.toString('base64');
const py = (script, input) => JSON.parse(execFileSync('python', ['-c', script], { input: JSON.stringify(input), maxBuffer: 1 << 28 }).toString());

// Pixel statistics in Python (PIL + numpy) on lossless PNGs: linear luminance of decoded sRGB.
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
    # Consecutive 30 fps frames: frame-to-frame change and its incoherent part. For smooth motion the temporal
    # second difference is small against the first; for flicker the ratio approaches sqrt(3) (white temporal noise).
    L = [lum(crop(load(x), job['box'])) for x in job['images']]
    d1 = [np.abs(L[i] - L[i-1]).mean() for i in range(1, len(L))]
    d2 = [np.abs(L[i+1] - 2*L[i] + L[i-1]).mean() for i in range(1, len(L)-1)]
    out = {'meanLum': float(np.mean([x.mean() for x in L])), 'step': float(np.mean(d1)), 'flicker': float(np.mean(d2) / max(np.mean(d1), 1e-12))}
elif k == 'series':
    # Disc mean and contrast through a long observation: drift or pulsing at the advection hand-over shows here.
    L = [lum(crop(load(x), job['box'])) for x in job['images']]
    m = np.array([x.mean() for x in L]); s = np.array([x.std() for x in L])
    t = np.array(job['times']); P = job['period']
    def amp(v):
        # amplitude of the component at the hand-over period (least squares sine fit)
        A = np.stack([np.sin(2*np.pi*t/P), np.cos(2*np.pi*t/P), np.ones_like(t)], 1)
        c, *_ = np.linalg.lstsq(A, v, rcond=None); return float(np.hypot(c[0], c[1]) / max(v.mean(), 1e-12))
    out = {'mean': [float(m.min()), float(m.max())], 'meanCv': float(m.std() / m.mean()), 'contrast': [float(s.min()), float(s.max())],
           'contrastCv': float(s.std() / s.mean()), 'meanAtHandover': amp(m), 'contrastAtHandover': amp(s)}
elif k == 'seamline':
    # Luminance step across a vertical image line through the mesh seam against steps elsewhere in the same image.
    L = lum(load(job['image'])); h, w = L.shape; x = job['x']
    rows = slice(int(h*0.15), int(h*0.85))
    steps = np.abs(np.diff(L[rows, :], axis=1)).mean(axis=0)
    out = {'stepAtSeam': float(steps[x-2:x+2].max()), 'stepMedian': float(np.median(steps[int(w*0.1):int(w*0.9)])),
           'stepP99': float(np.percentile(steps[int(w*0.1):int(w*0.9)], 99))}
elif k == 'seam':
    single = load(job['single']); parts = [load(x) for x in job['parts']]
    stitched = np.concatenate(parts, axis=1); w = parts[0].shape[1]
    d = np.abs(single - stitched) * 255
    L, S = lum(stitched), lum(single); shifts, jumps = [], []
    for seam in (w, 2 * w):
        band = slice(seam - 48, seam + 48)
        gs, gw = np.diff(L[:, band], axis=1), np.diff(S[:, band], axis=1)
        best, bestc = 0, -1e9
        for sft in np.arange(-6, 6.01, 0.25):
            shifted = np.array([np.interp(np.arange(gw.shape[1]) + sft, np.arange(gw.shape[1]), row) for row in gw])
            c = float((shifted * gs).sum())
            if c > bestc: best, bestc = sft, c
        shifts.append(float(best))
        jumps.append(float(abs(L[:, seam - 3:seam].mean() - L[:, seam:seam + 3].mean()) / max(1e-6, L[:, seam - 40:seam + 40].mean())))
    out = {'meanLsb': float(d.mean()), 'p99Lsb': float(np.percentile(d, 99)), 'shiftPx': shifts, 'seamLumJump': jumps}
print(json.dumps(out))
`;
const DISC = [0.42, 0.38, 0.58, 0.62];   // box inside the disc at the observation pose (16:9)
const FULL = [0.05, 0.05, 0.95, 0.95];

async function shot(page, fixture, t) {
  await page.js(`__photosphere.seek(${JSON.stringify(fixture)}, ${t})`);
  await page.frame(); await page.frame();
  return page.image('png');
}

if (only.includes('determinism')) {
  // Same pose and time in two browser sessions, and the same time again after a different history.
  const poses = [['barnard-observe', 0], ['barnard-observe', 37.25], ['barnard-observe', 1800], ['barnard-inspect', 95.5], ['barnard-limb', 12],
    ['barnard-approach', 20]];
  const runs = [];
  for (let run = 0; run < 2; run++) {
    const session = await openSession({ build, size: [1280, 720] });
    try {
      const page = await session.openPage('mode=candidate&hold=1&card=0');
      const images = [];
      for (const [f, t] of poses) images.push(await shot(page, f, t));
      if (run === 1) {
        for (const t of [3, 400, 11, 2900, 0.5, 66]) await shot(page, 'barnard-inspect', t);
        for (const [i, [f, t]] of poses.entries()) {
          const again = await shot(page, f, t);
          runs.push({ pose: `${f}@${t} after history`, identical: hash(again) === hash(images[i]),
            ...py(STATS, { kind: 'pair', a: b64(again), b: b64(images[i]) }) });
        }
      }
      runs.push(images.map(hash));
    } finally { await session.close(); }
  }
  const [first, ...rest] = runs, second = rest.pop();
  report.determinism = {
    poses: poses.map(([f, t], i) => ({ pose: `${f}@${t}`, sameAcrossSessions: first[i] === second[i] })),
    afterHistory: rest,
  };
}

if (only.includes('temporal')) {
  // 30 fps frame sequences, lossless, control against candidate at the same poses.
  report.temporal = [];
  for (const mode of ['control', 'candidate']) {
    const session = await openSession({ build, size: [1280, 720] });
    try {
      const page = await session.openPage(`mode=${mode}&hold=1&card=0&stars=0`);
      for (const [fixture, box] of [['barnard-observe', DISC], ['barnard-inspect', FULL], ['barnard-limb', [0.3, 0.1, 0.7, 0.9]]]) {
        const images = [];
        for (let i = 0; i < 24; i++) images.push(b64(await shot(page, fixture, 40 + i / 30)));
        report.temporal.push({ mode, fixture, ...py(STATS, { kind: 'temporal', images, box }) });
      }
      // Hand-over check: 0.5 s samples through 132 s (six advection cycles, twelve hand-overs).
      const times = Array.from({ length: 265 }, (_, i) => 20 + i * 0.5), images = [];
      for (const t of times) images.push(b64(await shot(page, 'barnard-observe', t)));
      report.temporal.push({ mode, fixture: 'barnard-observe series', ...py(STATS, { kind: 'series', images, times, box: DISC, period: 11 }) });
    } finally { await session.close(); }
  }
}

if (only.includes('sphere')) {
  // The surface is evaluated from the interpolated body-frame position, so neither the mesh pole nor its longitude
  // seam can show. Measured: luminance step across the seam line against the image's own step distribution.
  const session = await openSession({ build, size: [1280, 720] });
  try {
    const page = await session.openPage('mode=candidate&hold=1&card=0&stars=0');
    const seam = await shot(page, 'barnard-seam', 30);
    // The seam meridian passes through the pose's target, the image centre.
    report.sphere = { seam: py(STATS, { kind: 'seamline', image: b64(seam), x: 640 }), pole: py(STATS, { kind: 'seamline', image: b64(await shot(page, 'barnard-pole', 30)), x: 640 }) };
  } finally { await session.close(); }
}

if (only.includes('panorama')) {
  // Three slices of the host's panorama contract against one wide view of the same total size.
  report.panorama = [];
  const size = [640, 720];
  const session = await openSession({ build, size });
  try {
    for (const [fixture, t] of [['barnard-inspect', 30], ['barnard-limb', 30], ['barnard-observe', 30]]) {
      const parts = [];
      for (let i = 0; i < 3; i++) {
        const page = await session.openPage('mode=candidate&hold=1&card=0', { panorama: session.panoramaView(i) });
        parts.push(b64(await shot(page, fixture, t)));
        await page.close();
      }
      const wide = await session.openPage('mode=candidate&hold=1&card=0', { viewport: [1920, 720] });
      const single = b64(await shot(wide, fixture, t));
      await wide.close();
      report.panorama.push({ fixture, ...py(STATS, { kind: 'seam', single, parts }) });
    }
  } finally { await session.close(); }
}

if (only.includes('approach')) {
  // Approach from 60 to 7.2 radii at 0.2 s steps: octaves fade in by footprint, so the central luminance and contrast must
  // change smoothly. The largest step is compared with the median step (a pop shows as an outlier).
  report.approach = [];
  for (const mode of ['control', 'candidate']) {
    const session = await openSession({ build, size: [1920, 1080] });
    try {
      const page = await session.openPage(`mode=${mode}&hold=1&card=0&stars=0`);
      const rows = await page.js(`Array.from({ length: 236 }, (_, i) => __photosphere.sample('barnard-approach', i * 0.2))`);
      const steps = (k) => rows.slice(1).map((r, i) => Math.abs(r[k] - rows[i][k]));
      const summary = (k) => { const v = steps(k).sort((a, b) => a - b); return { median: v[v.length >> 1], max: v[v.length - 1], ratio: v[v.length - 1] / Math.max(v[v.length >> 1], 1e-9) }; };
      report.approach.push({ mode, meanStep: summary('mean'), contrastStep: summary('std'), final: { mean: rows.at(-1).mean, std: rows.at(-1).std } });
    } finally { await session.close(); }
  }
}

if (only.includes('prepare')) {
  // Cold preparation: a fresh browser profile each time, so no program cache survives. prepareMs covers program
  // compilation (compileAsync) and the first frame.
  report.prepare = [];
  for (const mode of ['control', 'candidate', 'control', 'candidate']) {
    const session = await openSession({ build, size: [1920, 1080] });
    try {
      const page = await session.openPage(`mode=${mode}&hold=1&card=0`);
      const s = await page.js('__photosphere.stats()');
      report.prepare.push({ mode, prepareMs: Math.round(s.prepareMs), programs: s.programs, geometries: s.geometries, textures: s.textures });
    } finally { await session.close(); }
  }
}

if (only.includes('gpu')) {
  // GPU time of a whole frame (scene and post-processing), median of 40, control against candidate.
  report.gpu = [];
  for (const size of [[1920, 1080], [3840, 2160]]) {
    for (const mode of ['control', 'candidate']) {
      const session = await openSession({ build, size });
      try {
        const page = await session.openPage(`mode=${mode}&hold=1&card=0`);
        for (const fixture of ['barnard-arrival', 'barnard-observe', 'barnard-inspect', 'barnard-limb']) {
          await page.js(`__photosphere.seek(${JSON.stringify(fixture)}, 30)`); await page.frame();
          report.gpu.push({ size: size.join('x'), mode, fixture, ms: await page.js('__photosphere.gpuTime(40)') });
        }
      } finally { await session.close(); }
    }
  }
}

if (only.includes('lifecycle')) {
  // 24 build and dispose cycles: resource counts must return to the same values; dropping restores the control.
  let controlImage, controlPrograms;
  { const session = await openSession({ build, size: [1280, 720] });
    try { const control = await session.openPage('mode=control&hold=1&card=0');
      controlImage = await shot(control, 'barnard-observe', 10); controlPrograms = (await control.js('__photosphere.stats()')).programs;
    } finally { await session.close(); } }
  const session = await openSession({ build, size: [1280, 720] });
  try {
    const page = await session.openPage('mode=candidate&hold=1&card=0');
    const counts = async () => { await shot(page, 'barnard-observe', 10); const s = await page.js('__photosphere.stats()');
      return { programs: s.programs, geometries: s.geometries, textures: s.textures, calls: s.calls }; };
    const before = await counts(), cycles = [];
    for (let i = 0; i < 24; i++) { await page.js('__photosphere.rebuild()'); cycles.push(await counts()); }
    await page.js('__photosphere.drop()');
    const dropped = await counts();
    const droppedImage = await shot(page, 'barnard-observe', 10);
    report.lifecycle = { before, after: cycles[cycles.length - 1], stable: cycles.every(c => JSON.stringify(c) === JSON.stringify(cycles[0])),
      dropped, controlPrograms, droppedMatchesControl: py(STATS, { kind: 'pair', a: b64(controlImage), b: b64(droppedImage) }) };
  } finally { await session.close(); }
}

if (only.includes('pacing')) {
  // Free-running presentation for 60 s per mode at 1920x1080, observation pose, clock running.
  report.pacing = [];
  for (const mode of ['control', 'candidate']) {
    const session = await openSession({ build, size: [1920, 1080] });
    try {
      const page = await session.openPage(`mode=${mode}&fixture=barnard-observe&card=0`);
      await page.front();
      await delay(3000); await page.js('__photosphere.resetStats()'); await delay(60000);
      const s = await page.js('__photosphere.stats()');
      report.pacing.push({ mode, frames: s.frames, p50: +s.p50.toFixed(2), p95: +s.p95.toFixed(2), p99: +s.p99.toFixed(2), max: +s.max.toFixed(1),
        over50: s.over50, cpuMs: +s.cpuMs.toFixed(3), calls: s.calls, backend: s.backend });
    } finally { await session.close(); }
  }
}

await mkdir(resolve(artifacts, 'reports'), { recursive: true });
const file = resolve(artifacts, 'reports', `measure-${build}${only.length < 9 ? '-' + only.join('-') : ''}.json`);
await writeFile(file, JSON.stringify(report, null, 1));
console.log(JSON.stringify(report, null, 1).slice(0, 12000));
console.log('Wrote', file);
