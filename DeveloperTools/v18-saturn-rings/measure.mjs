// Technical gates of the Saturn rings S1 candidate, measured on images drawn headless by the real renderer.
//   node measure.mjs [--build host] [--only determinism,continuity,seam,lifecycle,regression]
// Writes artifacts/v18-saturn-rings/reports/measure-<build>.json and prints a summary.
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { artifacts, openSession } from './session.mjs';

const args = process.argv.slice(2);
const option = (name, fallback) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : fallback; };
const build = option('build', 'host'), only = option('only', 'determinism,continuity,seam,lifecycle').split(',');
const report = { build, when: new Date().toISOString() };
const hash = buf => createHash('sha256').update(buf).digest('hex');
const py = (script, input) => JSON.parse(execFileSync('python', ['-c', script], { input: JSON.stringify(input), maxBuffer: 1 << 26 }).toString());

// Pixel statistics in Python (PIL + numpy): luminance of decoded sRGB, differences, seam offsets.
const STATS = `
import sys, json, base64, io
import numpy as np
from PIL import Image
job = json.load(sys.stdin)
def load(b): return np.asarray(Image.open(io.BytesIO(base64.b64decode(b))).convert('RGB')).astype(np.float64) / 255.0
def lin(a): return np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
def lum(a): l = lin(a); return 0.2126 * l[..., 0] + 0.7152 * l[..., 1] + 0.0722 * l[..., 2]
out = {}
if job['kind'] == 'pair':
    a, b = load(job['a']), load(job['b'])
    d = np.abs(a - b) * 255
    out = {'maxLsb': float(d.max()), 'meanLsb': float(d.mean()), 'over1': int((d > 1).sum()), 'pixels': int(d.size // 3)}
elif job['kind'] == 'region':
    imgs = [load(x) for x in job['images']]
    h, w = imgs[0].shape[:2]
    y0, y1, x0, x1 = int(h * .2), int(h * .85), int(w * .15), int(w * .85)
    out = {'lum': [float(lum(i)[y0:y1, x0:x1].mean()) for i in imgs]}
    out['step'] = [float(np.abs(lum(imgs[i])[y0:y1, x0:x1] - lum(imgs[i - 1])[y0:y1, x0:x1]).mean()) for i in range(1, len(imgs))]
elif job['kind'] == 'seam':
    single = load(job['single']); parts = [load(x) for x in job['parts']]
    stitched = np.concatenate(parts, axis=1)
    w = parts[0].shape[1]
    d = np.abs(single - stitched) * 255
    shifts, jumps = [], []
    L, S = lum(stitched), lum(single)
    for seam in (w, 2 * w):
        # Feature position: cross-correlate row-wise gradients around the seam, stitched against the single wide view.
        band = slice(seam - 48, seam + 48)
        gs, gw = np.diff(L[:, band], axis=1), np.diff(S[:, band], axis=1)
        best, bestc = 0, -1e9
        for s in np.arange(-6, 6.01, 0.25):
            shifted = np.array([np.interp(np.arange(gw.shape[1]) + s, np.arange(gw.shape[1]), row) for row in gw])
            c = float((shifted * gs).sum())
            if c > bestc: best, bestc = s, c
        shifts.append(float(best))
        jumps.append(float(abs(L[:, seam - 3:seam].mean() - L[:, seam:seam + 3].mean()) / max(1e-6, L[:, seam - 40:seam + 40].mean())))
    out = {'meanLsb': float(d.mean()), 'p99Lsb': float(np.percentile(d, 99)), 'shiftPx': shifts, 'seamLumJump': jumps}
print(json.dumps(out))
`;
const b64 = buf => buf.toString('base64');

async function shot(page, fixture, t) {
  await page.js(`__saturn.seek(${JSON.stringify(fixture)}, ${t})`);
  await page.frame(); await page.frame();
  return page.image('png');
}

if (only.includes('determinism')) {
  // Same seed, pose and time in two separate browser sessions, and the same time after a different history.
  const poses = [['saturn-default', 30], ['saturn-division', 12], ['saturn-graze', 30], ['saturn-transition', 30], ['saturn-transition', 44]];
  const runs = [];
  for (let run = 0; run < 2; run++) {
    const session = await openSession({ build, size: [1280, 720] });
    try {
      const page = await session.openPage('mode=candidate&hold=1&card=0');
      const images = [];
      for (const [f, t] of poses) images.push(await shot(page, f, t));
      // History: sweep the transition down and up twice, then return to each pose.
      if (run === 1) {
        for (const t of [5, 20, 40, 60, 85, 95, 130, 175, 3, 44.5]) await shot(page, 'saturn-transition', t);
        for (const [i, [f, t]] of poses.entries()) runs.push({ pose: `${f}@${t} after history`, hash: hash(await shot(page, f, t)), ref: images[i] });
      }
      runs.push(...images.map((img, i) => ({ pose: `${poses[i][0]}@${poses[i][1]} session ${run + 1}`, hash: hash(img), img })));
    } finally { await session.close(); }
  }
  const results = poses.map(([f, t]) => {
    const key = `${f}@${t}`;
    const a = runs.find(r => r.pose === key + ' session 1'), b = runs.find(r => r.pose === key + ' session 2'), h = runs.find(r => r.pose === key + ' after history');
    const pair = a.hash === b.hash ? { maxLsb: 0 } : py(STATS, { kind: 'pair', a: b64(a.img), b: b64(b.img) });
    const hist = h.hash === b.hash ? { maxLsb: 0 } : py(STATS, { kind: 'pair', a: b64(h.ref), b: b64(b.img) });
    return { pose: key, sessionsIdentical: a.hash === b.hash, sessionsDiff: pair, historyIdentical: h.hash === b.hash, historyDiff: hist };
  });
  report.determinism = results;
  console.log('determinism', JSON.stringify(results.map(r => [r.pose, r.sessionsIdentical, r.sessionsDiff.maxLsb, r.historyIdentical, r.historyDiff.maxLsb])));
}

if (only.includes('continuity')) {
  // The approach (t 5-40 s) and retreat (50-85 s) of the transition fixture, drawn with L0 and L1 (selected budget) and with L0
  // alone, on black and on a grey background. Luminance and background transmission are compared at each step.
  const times = [], step = Number(option('step', '0.5'));
  for (let t = 4; t <= 86.01; t += step) times.push(Number(t.toFixed(2)));
  const series = {};
  for (const [name, swarms] of [['l0l1', option('swarms', '60000')], ['l0', '0']]) {
    const session = await openSession({ build, size: [960, 540] });
    try {
      const page = await session.openPage(`mode=candidate&hold=1&card=0&stars=0&swarms=${swarms}`);
      for (const bg of [0, 0.5]) {
        await page.js(`__saturn.setBackground(${bg})`);
        const images = [];
        for (const t of times) images.push(b64(await shot(page, 'saturn-transition', t)));
        series[`${name}-${bg}`] = py(STATS, { kind: 'region', images });
      }
      if (session.errors.length) report.continuityErrors = session.errors.slice(0, 5);
    } finally { await session.close(); }
  }
  const rows = times.map((t, i) => {
    const la = series['l0l1-0'].lum[i], lb = series['l0-0'].lum[i];
    const ta = series['l0l1-0.5'].lum[i] - la, tb = series['l0-0.5'].lum[i] - lb;
    return { t, altitudeKm: null, lumL0L1: la, lumL0: lb, lumRatio: la / lb, bgL0L1: ta, bgL0: tb };
  });
  const ratios = rows.map(r => r.lumRatio), steps = series['l0l1-0'].step, base = series['l0-0'].step;
  report.continuity = {
    times, rows,
    maxLumDeviation: Math.max(...ratios.map(r => Math.abs(r - 1))),
    meanLumDeviation: ratios.reduce((s, r) => s + Math.abs(r - 1), 0) / ratios.length,
    maxBackgroundL0L1: Math.max(...rows.map(r => r.bgL0L1)), maxBackgroundL0: Math.max(...rows.map(r => r.bgL0)),
    frameStepMax: Math.max(...steps), frameStepMaxL0: Math.max(...base),
    frameStepRatioP95: (() => { const r = steps.map((s, i) => s / Math.max(base[i], 1e-6)).sort((a, b) => a - b); return r[Math.floor(r.length * .95)]; })(),
  };
  const c = report.continuity;
  console.log('continuity', JSON.stringify({ maxLumDeviation: c.maxLumDeviation, meanLumDeviation: c.meanLumDeviation, maxBg: [c.maxBackgroundL0L1, c.maxBackgroundL0],
    frameStepMax: [c.frameStepMax, c.frameStepMaxL0], frameStepRatioP95: c.frameStepRatioP95 }));
}

if (only.includes('seam')) {
  // Three 1280x720 slices with the host's panorama contract against one 3840x720 view of the same camera.
  const results = [];
  for (const [fixture, t] of [['saturn-wide', 10], ['saturn-graze', 30], ['saturn-transition', 40]]) {
    const session = await openSession({ build, size: [1280, 720] });
    try {
      const parts = [];
      for (let i = 0; i < 3; i++) {
        const page = await session.openPage('mode=candidate&hold=1&card=0', { panorama: session.panoramaView(i) });
        parts.push(b64(await shot(page, fixture, t)));
        await page.close();
      }
      const page = await session.openPage('mode=candidate&hold=1&card=0', { viewport: [3840, 720] });
      const single = b64(await shot(page, fixture, t));
      results.push({ fixture, t, ...py(STATS, { kind: 'seam', single, parts }) });
    } finally { await session.close(); }
  }
  report.seam = results;
  console.log('seam', JSON.stringify(results.map(r => [r.fixture, r.shiftPx, r.seamLumJump.map(x => x.toFixed(4)), r.meanLsb.toFixed(2)])));
}

if (only.includes('lifecycle')) {
  const session = await openSession({ build, size: [1280, 720] });
  try {
    const metrics = async page => {
      await session.cdp.call('HeapProfiler.collectGarbage', {}, page.sessionId).catch(() => {});
      const m = (await session.cdp.call('Performance.getMetrics', {}, page.sessionId)).metrics;
      const s = await page.js('__saturn.stats()');
      return { heapMB: m.find(x => x.name === 'JSHeapUsedSize').value / 1048576, geometries: s.geometries, textures: s.textures, programs: s.programs };
    };
    const control = await session.openPage('mode=control&hold=1&card=0');
    await session.cdp.call('Performance.enable', {}, control.sessionId);
    await shot(control, 'saturn-graze', 30);
    const controlCounts = await metrics(control);
    await control.close();
    const page = await session.openPage('mode=candidate&hold=1&card=0');
    await session.cdp.call('Performance.enable', {}, page.sessionId);
    await shot(page, 'saturn-graze', 30);
    const first = await metrics(page);
    const cycles = [];
    for (let i = 0; i < 24; i++) {
      await page.js(`__saturn.rebuild(${[15000, 30000, 60000, 120000][i % 4]})`);
      await shot(page, i % 2 ? 'saturn-transition' : 'saturn-graze', 30 + i);
      if (i % 6 === 5) cycles.push({ cycle: i + 1, ...(await metrics(page)) });
    }
    await page.js('__saturn.rebuild(60000)');
    await shot(page, 'saturn-graze', 30);
    const after = await metrics(page);
    await page.js('__saturn.dropCandidate()');
    await shot(page, 'saturn-graze', 30);
    const dropped = await metrics(page);
    report.lifecycle = { controlCounts, first, cycles, after, dropped };
    console.log('lifecycle', JSON.stringify(report.lifecycle));
  } finally { await session.close(); }
}

await mkdir(resolve(artifacts, 'reports'), { recursive: true });
const file = resolve(artifacts, 'reports', `measure-${build}${option('tag', '') ? '-' + option('tag', '') : ''}.json`);
await writeFile(file, JSON.stringify(report, (k, v) => (k === 'img' || k === 'ref') ? undefined : v, 1));
console.log('Wrote', file);
