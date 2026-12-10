"""Build Stage 01 evidence boards (contact sheets + diff charts) from harness captures."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt

cap, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
try: FONT = ImageFont.truetype('arial.ttf', 14)
except OSError: FONT = ImageFont.load_default()

def board(rows, name, scale=1.0, gain=1.0, crop=None):
    """rows: list of (label, [(caption, path)])"""
    ims = []
    for label, cells in rows:
        row = []
        for cap_, p in cells:
            im = Image.open(p).convert('RGB')
            if crop: im = im.crop(crop)
            if gain != 1.0: im = im.point(lambda v: min(255, int(v * gain)))
            if scale != 1.0: im = im.resize((int(im.width*scale), int(im.height*scale)), Image.LANCZOS)
            row.append((cap_, im))
        ims.append((label, row))
    w = max(sum(im.width for _, im in r) + 4*len(r) for _, r in ims) + 190
    h = sum(max(im.height for _, im in r) + 24 for _, r in ims) + 8
    sheet = Image.new('RGB', (w, h), (18, 18, 22)); d = ImageDraw.Draw(sheet); y = 4
    for label, row in ims:
        d.text((6, y + 20), label, fill=(230, 230, 230), font=FONT); x = 190
        for cap_, im in row:
            d.text((x, y), cap_, fill=(170, 170, 180), font=FONT)
            sheet.paste(im, (x, y + 20)); x += im.width + 4
        y += max(im.height for _, im in row) + 24
    sheet.save(os.path.join(out, name)); print('wrote', name, sheet.size)

def frames(plan, run, idxs): return [(f'f{i}', os.path.join(cap, plan, f'{run}-{i:04d}.png')) for i in idxs]
rep = {p: {r['id']: r for r in json.load(open(os.path.join(cap, p, 'report.json')))['runs']} for p in os.listdir(cap) if os.path.isdir(os.path.join(cap, p))}

# Crab: current vs exposure-integrated vs slowed comparison, 8 consecutive frames
idx = list(range(0, 8))
crop = (120, 35, 360, 235)
rows = []
for cad in ('30fps', '60fps', 'jitter-1ms'):
    rows.append((f'current {cad}', frames('crab', f'crab-{cad}-baseline', idx)))
    rows.append((f'integrated {cad}', frames('crab', f'crab-{cad}-candidate', idx)))
rows.append(('slowed 60x (compare)', frames('crab', 'crab-slowed60-comparison', idx)))
rows.append(('current los20', frames('crab', 'crab-30fps-los20-baseline', idx)))
rows.append(('integrated los20', frames('crab', 'crab-30fps-los20-candidate', idx)))
board(rows, 'm04-crab-sequence-board.png', scale=0.6, crop=crop)

# M11 black-hole wrap
rows = [(f'{b} 500h wrap', frames('blackhole', f'bh-500h-{b}', [14, 15, 16])) for b in ('baseline', 'candidate')]
rows += [(f'{b} 50h step', frames('blackhole', f'bh-50h-{b}', [14, 15, 16])) for b in ('baseline', 'candidate')]
rows += [(f'{b} window', frames('blackhole', f'bh-window-{b}', range(6))) for b in ('baseline', 'candidate')]
board(rows, 'm11-blackhole-wrap-board.png', scale=0.6)

# M03 sequence strips
rows = []
for s in ('sun', 'neptune', 'earth', 'vela'):
    for b in ('baseline', 'candidate'):
        rows.append((f'{s} 1x {b}', frames('m03-1x', f'{s}-1x-{b}', [0, 30, 60, 90, 120])))
board(rows, 'm03-1x-sequence-board.png', scale=0.5)

# M03 per-frame diff charts
fig, axes = plt.subplots(4, 1, figsize=(10, 9), sharex=True)
for ax, s in zip(axes, ('sun', 'neptune', 'earth', 'vela')):
    for b, c in (('baseline', '#c0504d'), ('candidate', '#4f81bd')):
        fr = rep['m03-1x'][f'{s}-1x-{b}']['frames'][1:]
        ax.plot([f['index'] for f in fr], [f['mean'] for f in fr], label=b, color=c, lw=1.2)
    ax.set_title(f'{s}: mean |Δ| per 1 s frame at 1x (8-bit units)', fontsize=10); ax.set_yscale('symlog', linthresh=1e-4)
    ax.legend(fontsize=8, loc='upper right')
axes[-1].set_xlabel('seconds since window start (2026-12-10 epoch)')
fig.tight_layout(); fig.savefig(os.path.join(out, 'm03-1x-frame-diff-chart.png'), dpi=110); print('wrote m03-1x-frame-diff-chart.png')

fig, axes = plt.subplots(2, 1, figsize=(10, 5.5))
for ax, (plan, pref, title) in zip(axes, (('blackhole', 'bh-500h', 'BlackHolePass across 500 h wrap'), ('blackhole', 'bh-50h', 'BlackHolePass across 50 h turbulence step'))):
    for b, c in (('baseline', '#c0504d'), ('candidate', '#4f81bd')):
        fr = rep[plan][f'{pref}-{b}']['frames'][1:]
        ax.plot([f['index'] for f in fr], [f['mean'] for f in fr], 'o-', label=b, color=c, ms=3)
    ax.set_title(title + ' (mean |Δ| per sample)', fontsize=10); ax.legend(fontsize=8)
fig.tight_layout(); fig.savefig(os.path.join(out, 'm11-blackhole-diff-chart.png'), dpi=110); print('wrote m11-blackhole-diff-chart.png')

# M04 presentation-gain study (captured with the plain average built in; labels are multiples of it)
gain_dir = os.path.join(os.path.dirname(cap), 'captures-crab-gain-study-gain1-builtin')
if os.path.isdir(gain_dir):
    cells = [('current (instantaneous) f0', os.path.join(gain_dir, 'crab-instantaneous-ref-0000.png'))]
    for g in (1, 4, 8, 12):
        for los in (55, 20):
            cells.append((f'integrated x{g} los{los}', os.path.join(gain_dir, f'crab-gain{g}-los{los}-0000.png')))
    board([(c, [('', p)]) for c, p in cells[:1]] + [(f'{a[0]} | {b[0]}', [('', a[1]), ('', b[1])]) for a, b in zip(cells[1::2], cells[2::2])],
          'm04-crab-gain-study.png')
