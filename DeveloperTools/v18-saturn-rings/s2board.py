"""Comparison boards from S2 captures (real renderer stills; the board only arranges and labels them).

    python s2board.py <out-name> <tag-a> <tag-b> <tag-c> [--cols A,B,C]
Each tag is a captures/<tag> folder written by traverse.mjs with the same --times. Rows are times, columns treatments.
Writes artifacts/v18-saturn-rings/review/<out-name>.jpg.
"""
import json, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[2] / 'artifacts' / 'v18-saturn-rings'
argv = sys.argv[1:]
cols = None
if '--cols' in argv:
    i = argv.index('--cols'); cols = argv[i + 1].split(','); del argv[i:i + 2]
args = [a for a in argv if not a.startswith('--')]
name, tags = args[0], args[1:]
cols = cols or list(tags)
records = [json.loads((root / 'captures' / t / 'record.json').read_text()) for t in tags]
times = [c['t'] for c in records[0]['captures']]
W, H, pad, head = 640, 360, 6, 34
try:
    font = ImageFont.truetype('segoeui.ttf', 18); small = ImageFont.truetype('segoeui.ttf', 14)
except OSError:
    font = small = ImageFont.load_default()
board = Image.new('RGB', (len(tags) * (W + pad) + pad, head + len(times) * (H + pad) + pad), (12, 12, 14))
d = ImageDraw.Draw(board)
for j, label in enumerate(cols):
    d.text((pad + j * (W + pad) + 8, 7), label, fill=(230, 232, 236), font=font)
for i, t in enumerate(times):
    for j, (tag, rec) in enumerate(zip(tags, records)):
        cap = next(c for c in rec['captures'] if c['t'] == t)
        im = Image.open(root / 'captures' / tag / cap['file']).convert('RGB').resize((W, H), Image.LANCZOS)
        x, y = pad + j * (W + pad), head + i * (H + pad)
        board.paste(im, (x, y))
        pose = cap.get('pose') or {}
        z = (pose.get('camera') or [0, 0, 0])[2]
        where = f"{abs(z) * 1000:,.0f} m" if abs(z) < 2 else f"{abs(z):,.0f} km"
        where += ' above' if z >= 0 else ' below'
        d.text((x + 8, y + H - 22), f"t {t:g} s · {pose.get('phase', '')} · {where}", fill=(235, 235, 235), font=small,
               stroke_width=2, stroke_fill=(0, 0, 0))
out = root / 'review' / f'{name}.jpg'
out.parent.mkdir(parents=True, exist_ok=True)
board.save(out, quality=90)
print('Wrote', out)
