"""Compose replay-panorama.mjs samples into owner-geometry panoramas and one contact board.

    python -I replay-board.py <replay-dir> [--width 1600] [--every 1]

Each display image is placed at its virtual-desktop position (8320x2160 owner layout), so the
150% left display, the offset right display and the seams appear as on the owner's desk.
Writes board.jpg (all samples stacked, labelled) next to record.json. Pixels are not altered.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw

root = Path(sys.argv[1])
width = int(sys.argv[sys.argv.index('--width') + 1]) if '--width' in sys.argv else 1600
step = int(sys.argv[sys.argv.index('--every') + 1]) if '--every' in sys.argv else 1
only = sys.argv[sys.argv.index('--only') + 1].split(',') if '--only' in sys.argv else None
record = json.loads((root / 'record.json').read_text(encoding='utf-8'))
layout = record['layout']
x0 = min(d['bounds']['x'] for d in layout)
y0 = min(d['bounds']['y'] for d in layout)
W = max(d['bounds']['x'] + d['bounds']['width'] for d in layout) - x0
H = max(d['bounds']['y'] + d['bounds']['height'] for d in layout) - y0
k = width / W
rows = []
for sample in record['samples'][::step]:
    if only and str(sample['k']) not in only:
        continue
    pano = Image.new('RGB', (width, round(H * k) + 22), (40, 0, 40))
    for d in layout:
        info = sample['displays'].get(d['id'], {})
        if not info.get('file'):
            continue
        img = Image.open(root / info['file']).convert('RGB')
        b = d['bounds']
        size = (max(1, round(b['width'] * k)), max(1, round(b['height'] * k)))
        pano.paste(img.resize(size, Image.LANCZOS), (round((b['x'] - x0) * k), round((b['y'] - y0) * k) + 22))
    primary = next(d['id'] for d in layout if d['primary'])
    hud = (sample['displays'].get(primary, {}).get('hud') or '').replace('\n', ' ')[:110]
    ImageDraw.Draw(pano).text((6, 4), f"t={sample['elapsed']:.0f}s  {hud}", fill=(255, 255, 160))
    rows.append(pano)
board = Image.new('RGB', (width, sum(r.height for r in rows)))
y = 0
for r in rows:
    board.paste(r, (0, y))
    y += r.height
name = 'board.jpg' if not only else 'board-' + '-'.join(only) + '.jpg'
board.save(root / name, quality=88)
print(root / name, board.size)
