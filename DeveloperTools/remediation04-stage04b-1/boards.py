"""Stage 04B-1 visual review package: one historical-versus-candidate board per encounter (boundary, early,
middle, late and departure captures at the 360 s budget, plus short 60 s and long 1800 s candidate rows),
short motion clips and the M12 performance summary.

Reads the headless review captures under artifacts/v17-remediation04-stage04b-1/review/ and writes a compact,
ZIP-ready directory development/remediation04-stage04b-1/visual-review/, plus
development/remediation04-stage04b-1/numeric/perf-m12.json.
    python boards.py
"""
import json, re
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
ART = ROOT / 'artifacts/v17-remediation04-stage04b-1'
REVIEW = ART / 'review'
OUT = ROOT / 'development/remediation04-stage04b-1/visual-review'
NUMERIC = ROOT / 'development/remediation04-stage04b-1/numeric'
OUT.mkdir(parents=True, exist_ok=True)
NUMERIC.mkdir(parents=True, exist_ok=True)
try:
    FONT = ImageFont.truetype('segoeui.ttf', 14)
    BIG = ImageFont.truetype('segoeuib.ttf', 18)
except OSError:
    FONT = BIG = ImageFont.load_default()
TILE = (480, 270)
NAMES = {'luhman16': 'Luhman 16', 'gworionis': 'GW Orionis', 'wasp121': 'WASP-121 b', 'hh211': 'HH 211',
         'epsaur': 'Epsilon Aurigae', 'ss433': 'SS 433 and W50'}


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

# HH 211 inbound, the reversed route direction.
if (REVIEW / 'tour-hh211-inbound-r2-b360/record.json').exists():
    board('hh211-inbound.jpg', 'HH 211 revision 2, inbound direction, budget 360 s',
          [('Inbound', [tile('tour-hh211-inbound-r2-b360', c) for c in record('tour-hh211-inbound-r2-b360')['captures']])])

# Short motion clips (animated WebP, real time at 4 fps).
for run in sorted(p.name for p in REVIEW.iterdir() if p.name.startswith('motion-') and (p / 'record.json').exists()):
    r = record(run)
    m = re.match(r'motion-(\w+)-\w+-r2-b\d+', run)
    at = (r.get('clip') or {}).get('at', 'clip')
    name = f"motion-{m.group(1) if m else run}-{'join' if at == 'join-after' else 'dwell-to-departure' if at == 'dwell-final' else at}.webp"
    frames = [Image.open(REVIEW / run / c['file']).convert('RGB').resize((800, 450), Image.LANCZOS) for c in r['captures']]
    frames[0].save(OUT / name, save_all=True, append_images=frames[1:], duration=250, loop=0, quality=78)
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
