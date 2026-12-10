"""Stage 04A-R visual review package: boards, key full-resolution stills, short motion clips and the
cold-start readiness comparison.

Reads the headless review captures under artifacts/v17-remediation04-stage04a-r/review/ and writes a
compact, ZIP-ready directory development/remediation04-stage04a-r/visual-review/, plus
development/remediation04-stage04a-r/numeric/readiness-measurements.json.
    python boards.py
"""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
REVIEW = ROOT / 'artifacts/v17-remediation04-stage04a-r/review'
OUT = ROOT / 'development/remediation04-stage04a-r/visual-review'
NUMERIC = ROOT / 'development/remediation04-stage04a-r/numeric'
OUT.mkdir(parents=True, exist_ok=True)
NUMERIC.mkdir(parents=True, exist_ok=True)
try:
    FONT = ImageFont.truetype('segoeui.ttf', 15)
    BIG = ImageFont.truetype('segoeuib.ttf', 18)
except OSError:
    FONT = BIG = ImageFont.load_default()
TILE = (640, 360)


def record(run):
    return json.loads((REVIEW / run / 'record.json').read_text(encoding='utf8'))


def hud(c):
    # The capture layer stores the HUD text double-encoded (UTF-8 read as Latin-1); repair it for display.
    text = (c.get('state') or {}).get('hud') or ''
    try:
        return text.encode('latin-1').decode('utf8')
    except (UnicodeEncodeError, UnicodeDecodeError):
        return text


def tile(run, capture, lines):
    img = Image.open(REVIEW / run / capture['file']).convert('RGB').resize(TILE, Image.LANCZOS)
    canvas = Image.new('RGB', (TILE[0], TILE[1] + 20 * len(lines) + 6), (14, 16, 20))
    canvas.paste(img, (0, 0))
    d = ImageDraw.Draw(canvas)
    for i, line in enumerate(lines):
        d.text((8, TILE[1] + 3 + 20 * i), line, fill=(230, 230, 230), font=FONT)
    return canvas


def board(name, title, rows, width=3):
    tiles = [t for _, ts in rows for t in ts]
    tw, th = tiles[0].size
    blocks = []
    for label, ts in rows:
        for k in range(0, len(ts), width):
            blocks.append((label if k == 0 else '', ts[k:k + width]))
    img = Image.new('RGB', (tw * width, 34 + sum(th + 26 for _ in blocks)), (8, 9, 12))
    d = ImageDraw.Draw(img)
    d.text((8, 7), title, fill=(255, 255, 255), font=BIG)
    y = 34
    for label, ts in blocks:
        d.text((8, y + 4), label, fill=(150, 200, 255), font=FONT)
        y += 26
        for i, t in enumerate(ts):
            img.paste(t, (i * tw, y))
        y += th
    img.save(OUT / name, quality=86)
    print('board', name, img.size)


def phase_line(c):
    s = c.get('state') or {}
    p = s.get('phase') or {}
    # observationTurn is sampled only while observing; departure carries the held angle as bodyTurn (not sampled here).
    turn = f"turn {s.get('observationTurn', 0):.1f} deg" if p.get('kind') in ('dwell', 'demonstration') else 'turn held as bodyTurn'
    return f"{c['name']}: {p.get('kind', '')} {p.get('elapsed', 0):.1f}/{p.get('duration', 0):.0f}s {turn}"


def tour_board(name, title, runs):
    rows = []
    for label, run in runs:
        r = record(run)
        rows.append((label, [tile(run, c, [phase_line(c), hud(c)]) for c in r['captures']]))
    board(name, title, rows, width=5)


tour_board('67p-r3-tour.jpg', '67P revision 3 (candidate): demonstration end, dwell, held angle through departure', [
    ('Outbound, budget 360 s (dwell 308 s)', 'tour-67p-outbound-stage04a-r-r3-control'),
    ('Inbound, budget 360 s', 'tour-67p-inbound-stage04a-r-r3-control'),
    ('Outbound, short budget 60 s (dwell 8 s)', 'tour-67p-outbound-stage04a-r-r3-control-short'),
])
tour_board('alpha-r3-budgets.jpg', 'Alpha Centauri revision 3 (candidate) at short, five-minute and ten-minute budgets', [
    ('Budget 178 s (dwell 90 s)', 'tour-alpha-outbound-stage04a-r-r3-control-b178'),
    ('Budget 300 s (dwell 212 s)', 'tour-alpha-outbound-stage04a-r-r3-control-b300'),
    ('Budget 600 s (dwell 512 s)', 'tour-alpha-outbound-stage04a-r-r3-control-b600'),
])
hud_rows = []
for label, run in [('67P revision 3', 'hud-67p-outbound-stage04a-r-r3-control'), ('Alpha revision 3', 'hud-alpha-outbound-stage04a-r-r3-control')]:
    r = record(run)
    hud_rows.append((label, [tile(run, c, [c['name'], hud(c)]) for c in r['captures']]))
board('hud-examples.jpg', 'Updated HUD examples (Stage 04A wording, Stage 04A-R build)', hud_rows, width=4)

# Cold-start readiness: control against the candidate gate, same wall-clock offsets after reload.
measure = {}
rows = []
for label, run in [('67P control (no gate)', 'coldrestore-67p-outbound-stage04a-r-r3-control-run1'),
                   ('67P candidate gate', 'coldrestore-67p-outbound-stage04a-r-r3-gate-run1'),
                   ('67P gate, worker delayed 12 s (timeout at the 8 s bound)', 'coldrestore-67p-outbound-stage04a-r-r3-gate-delay-12000'),
                   ('Sgr A* lensing, candidate gate', 'coldrestore-sgra-outbound-stage04a-r-r2-gate'),
                   ('Ordinary star, candidate gate (no essential resource: no wait)', 'coldrestore-ordinary-outbound-stage04a-r-r1-gate')]:
    r = record(run)
    caps = [c for c in r['captures'] if c['name'] != 'before-reload'][:6]
    rows.append((label, [tile(run, c, [c['name'] + '  ' + (hud(c))]) for c in caps]))
board('readiness-cold-start.jpg', 'Initial-scene readiness: frames at fixed wall-clock times after a cold reload', rows, width=6)
for run in sorted(p.name for p in REVIEW.iterdir() if p.name.startswith(('coldrestore-', 'embedded-'))):
    r = record(run)
    m = r.get('metrics')
    measure[run] = {k: r.get(k) for k in ('readinessGate', 'worker', 'panorama', 'refused', 'restoredFrom', 'errors')}
    if m:
        measure[run]['metrics'] = {k: v for k, v in m.items() if k not in ('irregular', 'observation', 'lensing')}
        measure[run]['metrics']['irregular'] = m.get('irregular')
    measure[run]['restoredRecipe'] = (r.get('restoredState') or {}).get('recipe')
    measure[run]['inSessionArrivalInitialScene'] = r.get('inSessionArrivalInitialScene')
(NUMERIC / 'readiness-measurements.json').write_text(json.dumps(measure, indent=1), encoding='utf8')

# Key full-resolution stills.
for run, file, name in [
        ('tour-67p-outbound-stage04a-r-r3-control', '05-dwell-final.png', '67p-r3-dwell-final.png'),
        ('tour-67p-outbound-stage04a-r-r3-control', '07-departure-2s.png', '67p-r3-departure-2s.png'),
        ('tour-67p-outbound-stage04a-r-r3-control', '03-middle.png', '67p-r3-middle.png'),
        ('tour-alpha-outbound-stage04a-r-r3-control-b300', '03-middle.png', 'alpha-r3-b300-middle.png'),
        ('tour-alpha-outbound-stage04a-r-r3-control-b600', '03-middle.png', 'alpha-r3-b600-middle.png')]:
    Image.open(REVIEW / run / file).convert('RGB').save(OUT / name.replace('.png', '.jpg'), quality=92)

# Short motion clips (animated WebP, 4 fps real time).
for run, name in [('motion-67p-outbound-stage04a-r-r3-control-join', 'motion-67p-r3-join.webp'),
                  ('motion-67p-outbound-stage04a-r-r3-control-departure', 'motion-67p-r3-dwell-to-departure.webp'),
                  ('motion-alpha-outbound-stage04a-r-r3-control-join', 'motion-alpha-r3-join-b300.webp'),
                  ('motion-alpha-outbound-stage04a-r-r3-control-middle', 'motion-alpha-r3-middle-b600.webp')]:
    r = record(run)
    frames = [Image.open(REVIEW / run / c['file']).convert('RGB').resize((960, 540), Image.LANCZOS) for c in r['captures']]
    frames[0].save(OUT / name, save_all=True, append_images=frames[1:], duration=250, loop=0, quality=80)
    print('clip', name, len(frames))
