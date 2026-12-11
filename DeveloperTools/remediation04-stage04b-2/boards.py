"""Stage 04B-2 visual review package: one historical-versus-candidate board per encounter (boundary, early,
middle, late and departure captures at the 360 s budget, plus short 60 s and long 1800 s candidate rows),
a 3600 s maximum-budget board and an inbound board, derived from the unchanged remediation04-stage04b-1/boards.py, plus
short motion clips and the M12 performance summary.

Reads the headless review captures under artifacts/v17-remediation04-stage04b-2/review/ and writes a compact,
ZIP-ready directory development/remediation04-stage04b-2/visual-review/, plus
development/remediation04-stage04b-2/numeric/perf-m12.json.
    python boards.py
"""
import json, re
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
ART = ROOT / 'artifacts/v17-remediation04-stage04b-2'
REVIEW = ART / 'review'
OUT = ROOT / 'development/remediation04-stage04b-2/visual-review'
NUMERIC = ROOT / 'development/remediation04-stage04b-2/numeric'
OUT.mkdir(parents=True, exist_ok=True)
NUMERIC.mkdir(parents=True, exist_ok=True)
try:
    FONT = ImageFont.truetype('segoeui.ttf', 14)
    BIG = ImageFont.truetype('segoeuib.ttf', 18)
except OSError:
    FONT = BIG = ImageFont.load_default()
TILE = (480, 270)
NAMES = {'hr8799': 'HR 8799', 'wr140': 'WR 140', 'radcliffe': 'Radcliffe Wave', 'threec75': '3C 75',
         'africa': 'Africa Nebula / Circinus X-1'}


def record(run):
    return json.loads((REVIEW / run / 'record.json').read_text(encoding='utf8'))


def fix(text):
    # The capture layer stores HUD text double-encoded (UTF-8 read as Latin-1); repair it for display.
    try:
        return text.encode('latin-1').decode('utf8')
    except (UnicodeEncodeError, UnicodeDecodeError):
        return text


def line(c):
    s = c.get('state') or {}
    p = s.get('phase') or {}
    sub = s.get('subjectSeconds')
    sub = f" subject +{sub:.0f}s" if isinstance(sub, (int, float)) else ''
    return f"{c['name']}: {p.get('kind', '')} {p.get('elapsed', 0):.0f}/{p.get('duration', 0):.0f}s{sub}"


def tile(run, c):
    img = Image.open(REVIEW / run / c['file']).convert('RGB').resize(TILE, Image.LANCZOS)
    canvas = Image.new('RGB', (TILE[0], TILE[1] + 24), (14, 16, 20))
    canvas.paste(img, (0, 0))
    ImageDraw.Draw(canvas).text((6, TILE[1] + 3), line(c), fill=(230, 230, 230), font=FONT)
    return canvas


def board(name, title, rows, width=5):
    tiles = [t for _, ts in rows for t in ts]
    tw, th = tiles[0].size
    blocks = []
    for label, ts in rows:
        for k in range(0, len(ts), width):
            blocks.append((label if k == 0 else '', ts[k:k + width]))
    img = Image.new('RGB', (tw * width, 34 + sum(th + 24 for _ in blocks)), (8, 9, 12))
    d = ImageDraw.Draw(img)
    d.text((8, 7), title, fill=(255, 255, 255), font=BIG)
    y = 34
    for label, ts in blocks:
        d.text((8, y + 3), label, fill=(150, 200, 255), font=FONT)
        y += 24
        for i, t in enumerate(ts):
            img.paste(t, (i * tw, y))
        y += th
    img.save(OUT / name, quality=84)
    print('board', name, img.size)


def dwell(run):
    r = record(run)
    p = next(((c.get('state') or {}).get('phase') or {} for c in r['captures'] if ((c.get('state') or {}).get('phase') or {}).get('kind') == 'dwell'), {})
    return p.get('duration')


for e, name in NAMES.items():
    rows = []
    for label, run in [('Revision 1 (accepted), budget 360 s', f'tour-{e}-outbound-r1-b360'),
                       ('Revision 2 (candidate), budget 360 s', f'tour-{e}-outbound-r2-b360'),
                       ('Revision 2, short budget 60 s', f'tour-{e}-outbound-r2-b60'),
                       ('Revision 2, long budget 1800 s', f'tour-{e}-outbound-r2-b1800')]:
        if not (REVIEW / run / 'record.json').exists():
            print('missing', run)
            continue
        d = dwell(run)
        rows.append((f'{label} - actual dwell {d:.0f} s' if d else label, [tile(run, c) for c in record(run)['captures']]))
    board(f'{e}-board.jpg', f'{name}: revision 1 against candidate revision 2 (demonstration, join, early/middle/late dwell, departure)', rows)

# Inbound direction, captured for HR 8799 and WR 140 (the encounters whose final camera pose depends on direction).
inbound = [(NAMES[e], f'tour-{e}-inbound-r2-b360') for e in NAMES if (REVIEW / f'tour-{e}-inbound-r2-b360/record.json').exists()]
if inbound:
    board('inbound.jpg', 'Revision 2, inbound direction, budget 360 s',
          [(label, [tile(run, c) for c in record(run)['captures']]) for label, run in inbound])
# Maximum budget (3600 s): the longest observation the timing contract allows.
longest = [(NAMES[e], f'tour-{e}-outbound-r2-b3600') for e in NAMES if (REVIEW / f'tour-{e}-outbound-r2-b3600/record.json').exists()]
if longest:
    board('maximum-budget.jpg', 'Revision 2 at the maximum 3600 s budget (long-observation accumulation check)',
          [(label, [tile(run, c) for c in record(run)['captures']]) for label, run in longest])

# Short motion clips (animated WebP, real time at 4 fps).
for run in sorted(p.name for p in REVIEW.iterdir() if p.name.startswith('motion-') and (p / 'record.json').exists()):
    r = record(run)
    clip = r.get('clip')
    if not clip or len(r['captures']) < 2 or f"-at-{clip['at']}" not in run:
        continue  # The already-published, legacy-named clips are retained as evidence.
    name = f'{run}.webp'
    frames = [Image.open(REVIEW / run / c['file']).convert('RGB').resize((800, 450), Image.LANCZOS) for c in r['captures']]
    with (OUT / name).open('xb') as output:
        frames[0].save(output, format='WEBP', save_all=True, append_images=frames[1:],
                       duration=round(1000 / clip['fps']), loop=0, quality=78)
    print('clip', name, len(frames))

# M12 performance: matched historical and candidate runs, per window.
perf = {}
for f in sorted(ART.glob('perf-*.txt')):
    for row in f.read_text(encoding='utf8', errors='replace').splitlines():
        m = re.match(r'(perf-\S+) (\S+) (\{.*\})$', row)
        if m:
            perf.setdefault(m.group(1), {})[m.group(2)] = json.loads(m.group(3))
for run in list(perf):
    rec = REVIEW / run / 'record.json'
    if rec.exists():
        r = json.loads(rec.read_text(encoding='utf8'))
        perf[run]['layerReadiness'] = r.get('layerReadiness')
        perf[run]['errors'] = r.get('errors')
(NUMERIC / 'perf-m12.json').write_text(json.dumps(perf, indent=1), encoding='utf8')
print('perf runs', len(perf))
