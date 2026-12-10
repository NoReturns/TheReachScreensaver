"""Compact Stage 03 visual evidence: contact boards from the review captures (artifacts/ stays bulk).

Usage: python boards.py
Reads artifacts/v17-remediation04-stage03/review/<pilot>-<direction>-candidate-r<rev>/ and writes
development/remediation04-stage03/boards/<pilot>-<direction>-{sequence,observation}.jpg:
  sequence:    revision 2 authored sequence (shot or segment boundaries, restores), one row
  observation: revision 1 (top, accepted static hold) against revision 2 (bottom, candidate living
               observation) at the join, early, middle, late, final dwell and departure points
Each tile is labelled with the capture name and the authoritative phase time from record.json.
"""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[2]
review = root / 'artifacts/v17-remediation04-stage03/review'
out = root / 'development/remediation04-stage03/boards'
out.mkdir(parents=True, exist_ok=True)
TILE = (384, 216)
font = ImageFont.load_default(14)
OBSERVATION = ['demo-final', 'join-after', 'early', 'middle', 'middle-restored', 'late', 'dwell-final', 'departure-2s']


def tiles(folder, names=None):
    record = json.loads((folder / 'record.json').read_text(encoding='utf-8'))
    rows = [c for c in record['captures'] if names is None or c['name'] in names]
    if names is not None:
        rows.sort(key=lambda c: names.index(c['name']))
    result = []
    for capture in rows:
        image = Image.open(folder / capture['file']).convert('RGB').resize(TILE, Image.LANCZOS)
        phase = capture['state']['phase']
        label = f"{capture['name']}  {phase['kind']} {phase.get('shot', '')} {phase.get('elapsed', 0):.1f}s"
        if capture['state'].get('observationTurn'):
            label += f"  turn {capture['state']['observationTurn']:.1f}"
        draw = ImageDraw.Draw(image)
        draw.rectangle([0, TILE[1] - 22, TILE[0], TILE[1]], fill=(0, 0, 0))
        draw.text((6, TILE[1] - 19), label, fill=(255, 220, 120), font=font)
        result.append(image)
    return result


def board(rows, title, path):
    width = max(len(r) for r in rows) * TILE[0]
    sheet = Image.new('RGB', (width, 28 + len(rows) * TILE[1]), (12, 12, 16))
    ImageDraw.Draw(sheet).text((8, 6), title, fill=(230, 230, 230), font=font)
    for y, row in enumerate(rows):
        for x, tile in enumerate(row):
            sheet.paste(tile, (x * TILE[0], 28 + y * TILE[1]))
    sheet.save(path, quality=82, optimize=True)
    print(path.relative_to(root))


for pilot in ['67p', 'alpha', 'sgra']:
    for direction in ['outbound', 'inbound']:
        r1, r2 = (review / f'{pilot}-{direction}-candidate-r{rev}' for rev in (1, 2))
        if not (r1 / 'record.json').exists() or not (r2 / 'record.json').exists():
            continue
        sequence = [c for c in tiles(r2) if c is not None]
        names = [c['name'] for c in json.loads((r2 / 'record.json').read_text(encoding='utf-8'))['captures']]
        cut = names.index('demo-final') + 1
        seq = sequence[:cut]
        board([seq[i:i + 6] for i in range(0, len(seq), 6)],
              f'{pilot} {direction}: authored sequence, revision 2 (identical to revision 1 by golden hash)',
              out / f'{pilot}-{direction}-sequence.jpg')
        board([tiles(r1, OBSERVATION), tiles(r2, OBSERVATION)],
              f'{pilot} {direction}: top revision 1 (accepted hold), bottom revision 2 (candidate observation); synthetic review approval',
              out / f'{pilot}-{direction}-observation.jpg')
