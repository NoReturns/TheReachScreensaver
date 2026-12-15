"""Compares the ring light of treatments a, b and c from the pairs written by ringlight.mjs."""
import glob, json, re, sys
KEYS = sys.argv[1] if len(sys.argv) > 1 else 'abc'   # letters as in ringlight.mjs
import numpy as np
from PIL import Image
P = 'artifacts/v18-batch02/captures/ringlight-'
lin = lambda f: (lambda v: np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4).mean(2))(np.asarray(Image.open(f).convert('RGB')).astype(np.float32) / 255)
out = {}
def pairs(k, mode, name='middle'):
    for f in sorted(glob.glob(f'{P}{k}-{mode}/*-{name}-on.png')): yield float(re.search(r't([\d.]+)-', f)[1]), lin(f), lin(f.replace('-on.png', '-off.png'))
print('time: light added by the rings (a = 100), then starlight hidden behind them')
rows = {k: {t: (float((on - off).sum()), float(np.clip(off - on, 0, None).sum())) for t, on, off in pairs(k, 'still')} for k in KEYS}
for t in rows['a']: print(f'{t:6.0f}', *(f"{k}: {100 * rows[k][t][0] / rows['a'][t][0]:4.0f}" for k in KEYS), '  hidden', *(f"{rows[k][t][1]:6.1f}" for k in KEYS))
out['light'] = rows
for f in (8, 50, 97, 150):
    for k in KEYS:
        s = [on - off for _, on, off in pairs(k, f'flicker{f}')]; s = np.stack(s); total = s.sum((1, 2)); lit = s.mean(0) > .004
        # What a steadily gliding picture cannot explain: the second difference in time, over the mean light of the ring.
        jump = np.abs(s[2:] - 2 * s[1:-1] + s[:-2]).mean(0)[lit].mean() / s.mean(0)[lit].mean(); grain = np.abs(s[0][lit] - s.mean(0)[lit]).mean() / s.mean(0)[lit].mean()
        out[f'flicker{f}{k}'] = dict(whole=float(np.abs(np.diff(total)).max() / total.mean()), pixel=float(jump))
        print(f'at {f} s {k}: whole ring changes at most {100 * np.abs(np.diff(total)).max() / total.mean():.2f}% a frame, pixel flicker {100 * jump:.1f}%')
for k in KEYS:
    names = {n: {t: on - off for t, on, off in pairs(k, 'displays', n)} for n in ('left', 'middle', 'right')}
    for t in names['middle']:
        for a, b in (('left', 'middle'), ('middle', 'right')):
            x, y = names[a][t][:, -3:].mean(1), names[b][t][:, :3].mean(1); s = np.arange(len(x)); ok = x.sum() > .3 and y.sum() > .3
            if not ok: continue
            e = lambda v: (np.clip(v, 0, None) * s).sum() / np.clip(v, 0, None).sum()
            print(f'seam {k} {t:.0f} s {a}/{b}: light {x.sum():.2f} and {y.sum():.2f}, centre {e(x):.1f} and {e(y):.1f}')
json.dump(out, open(f'artifacts/v18-batch02/ringlight-{KEYS}.json', 'w'))
# Shimmer: follow patches of the moving ring from frame to frame. What remains after the best shift is change that motion does not explain.
def follow(s, patch=48):
    mean = s.mean(0); left = []; speed = []
    ys, xs = np.where(mean > .05)
    if not len(ys): return None
    for x0 in range(int(xs.min()), int(xs.max()) - patch, max(patch, (int(xs.max()) - int(xs.min())) // 14)):
        col = ys[(xs >= x0) & (xs < x0 + patch)]
        if not len(col): continue
        y0 = int(np.clip(np.median(col) - patch // 2, 0, s.shape[1] - patch)); w = np.hanning(patch)[:, None] * np.hanning(patch)
        fx = np.fft.fftfreq(patch)[None]; fy = np.fft.fftfreq(patch)[:, None]
        for i in range(len(s) - 1):
            a, b = s[i, y0:y0 + patch, x0:x0 + patch], s[i + 1, y0:y0 + patch, x0:x0 + patch]; F = np.fft.fft2(a); best = (9e9, 0, 0)
            for step, n in ((.5, 4), (.125, 3)):
                cx, cy = best[1:]
                for dx in np.arange(-n, n + 1) * step + cx:
                    for dy in np.arange(-n, n + 1) * step + cy:
                        m = np.fft.ifft2(F * np.exp(-2j * np.pi * (fx * dx + fy * dy))).real; e = (np.abs(m - b) * w).sum()
                        if e < best[0]: best = (e, dx, dy)
            left.append(best[0] / (a * w).sum()); speed.append(np.hypot(*best[1:]))
    return 100 * np.mean(left), np.mean(speed)
for f in (50, 97, 150):
    for k in KEYS:
        s = np.stack([on - off for _, on, off in pairs(k, f'flicker{f}')][:8]); r = follow(s)
        if r: print(f'shimmer at {f} s {k}: {r[0]:.1f}% of the light not explained by motion, moving {r[1]:.2f} pixels a frame'); out[f'shimmer{f}{k}'] = r
json.dump(out, open(f'artifacts/v18-batch02/ringlight-{KEYS}.json', 'w'))
