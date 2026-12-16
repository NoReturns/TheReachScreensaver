# Control and candidate side by side for each fixture, matched pose and time, from capture.mjs stills.
#   python board.py <control capture folder> <candidate capture folder> <output.jpg> [label]
import sys, os, json
from PIL import Image, ImageDraw, ImageFont
control, candidate, out = sys.argv[1:4]
label = sys.argv[4] if len(sys.argv) > 4 else ''
rec = json.load(open(os.path.join(candidate, 'record.json')))
font = ImageFont.load_default(18) if hasattr(ImageFont, 'load_default') else None
rows = []
for c in rec['captures']:
    a, b = Image.open(os.path.join(control, c['file'])), Image.open(os.path.join(candidate, c['file']))
    w, h = 960, round(960 * a.height / a.width)
    row = Image.new('RGB', (2 * w, h + 30))
    row.paste(a.resize((w, h)), (0, 30)); row.paste(b.resize((w, h)), (w, 30))
    d = ImageDraw.Draw(row)
    d.text((10, 6), f"CONTROL  {c['fixture']}  t={c['t']} s", fill=(220, 220, 220), font=font)
    d.text((w + 10, 6), f"S1 CANDIDATE  {c['fixture']}  t={c['t']} s  {label}", fill=(255, 200, 140), font=font)
    rows.append(row)
board = Image.new('RGB', (rows[0].width, sum(r.height for r in rows)))
y = 0
for r in rows: board.paste(r, (0, y)); y += r.height
board.save(out, quality=90)
print('Wrote', out, board.size)
