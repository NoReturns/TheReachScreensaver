"""Stage 04A visual review package: boards, key full-resolution stills and short motion clips.

Reads the headless review captures under artifacts/v17-remediation04-stage04a/review/ and writes a
compact, ZIP-ready directory development/remediation04-stage04a/visual-review/.
    python boards.py
"""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
REVIEW = ROOT / 'artifacts/v17-remediation04-stage04a/review'
OUT = ROOT / 'development/remediation04-stage04a/visual-review'
OUT.mkdir(parents=True, exist_ok=True)
try:
    FONT = ImageFont.truetype('segoeui.ttf', 15)
    BIG = ImageFont.truetype('segoeuib.ttf', 18)
except OSError:
    FONT = BIG = ImageFont.load_default()
TILE = (640, 360)


def record(run):
    return json.loads((REVIEW / run / 'record.json').read_text(encoding='utf8'))


def tile(run, capture, caption_lines):
    img = Image.open(REVIEW / run / capture['file']).convert('RGB').resize(TILE, Image.LANCZOS)
    canvas = Image.new('RGB', (TILE[0], TILE[1] + 20 * len(caption_lines) + 6), (14, 16, 20))
    canvas.paste(img, (0, 0))
    d = ImageDraw.Draw(canvas)
    for i, line in enumerate(caption_lines):
        d.text((6, TILE[1] + 3 + 20 * i), line, fill=(235, 220, 160) if i == 0 else (200, 200, 205), font=FONT)
    return canvas


def board(name, title, rows, columns=None):
    """rows: list of (row label, [tiles]). Saves a JPEG board."""
    tiles = [t for _, ts in rows for t in ts]
    width = max(len(ts) for _, ts in rows) if columns is None else columns
    tw, th = tiles[0].size
    label_h = 26
    blocks = []
    for label, ts in rows:
        for k in range(0, len(ts), width):
            blocks.append((label if k == 0 else '', ts[k:k + width]))
    img = Image.new('RGB', (tw * width, 34 + sum(th + label_h for _ in blocks)), (8, 9, 12))
    d = ImageDraw.Draw(img)
    d.text((8, 7), title, fill=(255, 255, 255), font=BIG)
    y = 34
    for label, ts in blocks:
        d.text((8, y + 4), label, fill=(150, 200, 255), font=FONT)
        y += label_h
        for i, t in enumerate(ts):
            img.paste(t, (i * tw, y))
        y += th
    img.save(OUT / name, quality=86)
    print('board', name, img.size)


def phase_line(c):
    s = c['state']
    p = s['phase']
    seg = s.get('segment') or p.get('shot') or ''
    return f"{c['name']}  [{p['kind']}{' ' + seg if seg else ''}  t={p.get('elapsed', 0):.1f}s]"


# 1. HUD before (Stage 03 bundle) and after (Stage 04A bundle).
for subject, revs in [('67p', ('r2', 'r2')), ('ordinary', ('r1', 'r1')), ('sgra', ('r2', 'r2')), ('alpha', ('r2', 'r3'))]:
    rows = []
    for build, rev in zip(('stage03', 'stage04a'), revs):
        run = f'hud-{subject}-outbound-{build}-{rev}'
        r = record(run)
        rows.append((f'{"BEFORE" if build == "stage03" else "AFTER"}: {build} bundle, revision {rev[1]}',
                     [tile(run, c, [c['state']['hud'] or '(no HUD)', phase_line(c)]) for c in r['captures']]))
    board(f'hud-{subject}-before-after.jpg', f'HUD semantics - {subject}: Stage 03 (top) vs Stage 04A (bottom); headless, 1280x720', rows)

# 2. Alpha Centauri revision 3 tour, both directions (and revision 2 for comparison).
for direction in ('outbound', 'inbound'):
    run = f'tour-alpha-{direction}-stage04a-r3'
    r = record(run)
    board(f'alpha-r3-{direction}-tour.jpg',
          f'Alpha Centauri alpha-binary@3 candidate - {direction}; budget 554 s, dwell 466 s; synthetic review approval',
          [(f'{direction}', [tile(run, c, [phase_line(c), c['state']['hud'] or '']) for c in r['captures']])], columns=4)
run = 'tour-alpha-outbound-stage04a-r2'
r = record(run)
board('alpha-r2-outbound-reference.jpg', 'Alpha Centauri alpha-binary@2 (Stage 03 candidate, retained) - outbound, same budget',
      [('revision 2', [tile(run, c, [phase_line(c), c['state']['hud'] or '']) for c in r['captures']])], columns=4)

# 3. Sagittarius A* retained candidate (HUD and readiness corrections only).
for direction in ('outbound', 'inbound'):
    run = f'confirm-sgra-{direction}-stage04a-r2'
    r = record(run)
    board(f'sgra-r2-{direction}-confirmation.jpg', f'Sagittarius A* sagittarius-a@2 retained - {direction}; Stage 04A bundle',
          [(direction, [tile(run, c, [phase_line(c), c['state']['hud'] or '']) for c in r['captures']])], columns=4)

# 4. 67P cold restore inside the dwell: frames and readiness milestones.
rows = []
for build in ('stage03', 'stage04a'):
    run = f'coldrestore-67p-outbound-{build}-r2'
    r = record(run)
    first = {}
    for e in r['timeline']:
        for s in e['subjects']:
            if s['subject'].startswith('observation:'):
                for m in s['milestones']:
                    first.setdefault(m, e['wallMs'])
            if s['subject'] == 'irregular:comet67p':
                for m in s['milestones']:
                    first.setdefault('nucleus ' + m, e['wallMs'])
    def marks(ms):
        got = [k for k, v in first.items() if v <= ms and not k.startswith('nucleus ')]
        nucleus = [k[8:] for k, v in first.items() if v <= ms and k.startswith('nucleus ')]
        return 'observation: ' + (', '.join(got) or '-'), 'nucleus: ' + (', '.join(nucleus) or '-')
    tiles = []
    for c in r['captures']:
        ms = c.get('wallMs', 0)
        tiles.append(tile(run, c, [f"{c['name']} (wall {ms / 1000:.1f}s after reload)", *marks(ms if c['name'] != 'before-reload' else -1)]))
    rows.append((f'{build}: page reload in the 67P dwell, real time (no hold)', tiles))
board('readiness-67p-cold-restore.jpg', 'Observation readiness after a cold restore in the 67P dwell - Stage 03 milestones (top) vs Stage 04A (bottom)', rows, columns=5)

# 5. Key full-resolution stills.
KEY = [('tour-alpha-outbound-stage04a-r3', '04-alpha-a.png', 'alpha-r3-alpha-a.jpg'),
       ('tour-alpha-outbound-stage04a-r3', '08-cross-50.png', 'alpha-r3-cross.jpg'),
       ('tour-alpha-outbound-stage04a-r3', '11-alpha-b.png', 'alpha-r3-alpha-b.jpg'),
       ('tour-alpha-outbound-stage04a-r3', '13-overview.png', 'alpha-r3-overview.jpg'),
       ('tour-alpha-outbound-stage04a-r2', None, 'alpha-r2-middle-reference.jpg'),
       ('hud-67p-outbound-stage04a-r2', '02-observation.png', '67p-r2-observation-hud.jpg'),
       ('confirm-sgra-outbound-stage04a-r2', None, 'sgra-r2-middle.jpg')]
for run, file, name in KEY:
    if file is None:
        file = next(c['file'] for c in record(run)['captures'] if c['name'] == 'middle')
    Image.open(REVIEW / run / file).convert('RGB').save(OUT / name, quality=92)
    print('still', name)

# 6. Short motion clips (animated WebP, real-time frames at 4 fps, played at 4x).
for run, name in [('motion-alpha-outbound-stage04a-r3-cross', 'motion-alpha-r3-cross.webp'),
                  ('motion-alpha-outbound-stage04a-r3-a', 'motion-alpha-r3-alpha-a.webp'),
                  ('motion-alpha-outbound-stage04a-r3-join', 'motion-alpha-r3-join.webp'),
                  ('motion-sgra-outbound-stage04a-r2', 'motion-sgra-r2-middle.webp'),
                  ('motion-67p-outbound-stage04a-r2', 'motion-67p-r2-middle.webp')]:
    if not (REVIEW / run).exists():
        print('missing', run)
        continue
    r = record(run)
    frames = [Image.open(REVIEW / run / c['file']).convert('RGB').resize(TILE, Image.LANCZOS) for c in r['captures']]
    frames[0].save(OUT / name, save_all=True, append_images=frames[1:], duration=250, loop=0, quality=80)
    print('clip', name, len(frames))
