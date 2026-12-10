"""Build the Stage 01 full-app evidence boards (T01 stream cruise, M13 duplicate points, M04 Crab
arrival) from app-evidence.mjs output.  Usage: python app-boards.py <app-captures dir> <boards dir>"""
import json, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageStat

cap, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
try: F = ImageFont.truetype('arial.ttf', 14)
except OSError: F = ImageFont.load_default()


def shots(scenario, build):
    report = json.load(open(os.path.join(cap, scenario, 'report.json')))
    return [e for e in report['builds'][build]['log'] if 'shot' in e]


def strip(scenario, name, scale, restored_from=None):
    rows = [(b, shots(scenario, b)) for b in ('baseline', 'candidate')]
    w, h = int(960 * scale), int(540 * scale)
    n = max(len(s) for _, s in rows)
    sheet = Image.new('RGB', (150 + n * (w + 4), 2 * (h + 40)), (18, 18, 22)); d = ImageDraw.Draw(sheet)
    for ri, (build, entries) in enumerate(rows):
        y = ri * (h + 40); d.text((6, y + 60), build, fill=(230, 230, 230), font=F)
        for i, e in enumerate(entries):
            im = Image.open(os.path.join(cap, scenario, e['shot'])).convert('RGB')
            x = 150 + i * (w + 4)
            label = f"t={e['at']}s" + (' (restored)' if restored_from is not None and i >= restored_from else '')
            d.text((x, y + 2), label, fill=(170, 170, 180), font=F)
            d.text((x, y + 18), f"luma {ImageStat.Stat(im.convert('L')).mean[0]:.2f}", fill=(140, 140, 150), font=F)
            sheet.paste(im.resize((w, h), Image.LANCZOS), (x, y + 36))
    sheet.save(os.path.join(out, name)); print('wrote', name)


strip('stream-cruise', 't01-stream-cruise-board.png', 0.3, restored_from=6)
strip('crab-arrival', 'm04-crab-app-arrival-board.png', 0.32)

rows = []
for scenario, label in (('red-rectangle-seek', 'Red Rectangle (HIP 30089)'), ('r-aquarii-seek', 'R Aquarii (HIP 117054)'),
                        ('ngc404-seek', 'NGC 404 / Mirach (HIP 5447)')):
    a = Image.open(os.path.join(cap, scenario, f'{scenario}-baseline-00.png')).convert('RGB')
    c = Image.open(os.path.join(cap, scenario, f'{scenario}-candidate-00.png')).convert('RGB')
    diff = ImageChops.difference(a, c).convert('L'); px = diff.load()
    value, cx, cy = max((px[x, y], x, y) for x in range(diff.width) for y in range(diff.height))
    box = (max(0, cx - 40), max(0, cy - 30), max(0, cx - 40) + 80, max(0, cy - 30) + 60)
    zoom = lambda im: im.crop(box).resize((320, 240), Image.NEAREST)
    rows.append((f'{label}\nmax |diff| {value} at ({cx},{cy})',
                 [('baseline', zoom(a)), ('candidate', zoom(c)), ('|diff| x4', zoom(ImageChops.difference(a, c).point(lambda v: min(255, v * 4))))]))
sheet = Image.new('RGB', (230 + 3 * 324, len(rows) * 266), (18, 18, 22)); d = ImageDraw.Draw(sheet)
for ri, (label, row) in enumerate(rows):
    y = ri * 266; d.multiline_text((6, y + 100), label, fill=(230, 230, 230), font=F)
    for i, (t, im) in enumerate(row):
        x = 230 + i * 324; d.text((x, y + 2), t, fill=(170, 170, 180), font=F); sheet.paste(im, (x, y + 22))
sheet.save(os.path.join(out, 'm13-duplicate-points-board.png')); print('wrote m13-duplicate-points-board.png')
