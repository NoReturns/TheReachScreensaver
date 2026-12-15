"""Captioned comparison board, panoramas and reference pairs from captures. Adds captions only; pictures are the renderer's own."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
art = Path(__file__).resolve().parents[2] / 'artifacts/v18-batch02'; cap, ref, out = art / 'captures', art / 'sources/reference', art / 'review'; out.mkdir(exist_ok=True)
font = lambda s: ImageFont.truetype('segoeui.ttf', s)
def sheet(name, title, rows, w=960):
    h = round(w * 9 / 16); n = max(len(r) for r in rows); s = Image.new('RGB', (n * w, 60 + len(rows) * (h + 40)), (14, 16, 20)); d = ImageDraw.Draw(s); d.text((16, 12), title, font=font(26), fill='white')
    for j, row in enumerate(rows):
        for i, (path, text) in enumerate(row):
            p = Image.open(path); p.seek(0); p = p.convert('RGB'); k = min(w / p.width, h / p.height); p = p.resize((round(p.width * k), round(p.height * k)), Image.LANCZOS); x, y = i * w, 60 + j * (h + 40)
            s.paste(p, (x + (w - p.width) // 2, y)); d.text((x + 12, y + h + 6), text, font=font(19), fill=(220, 220, 220))
    s.save(out / name, quality=90)
shot = lambda s, t, tag='board': next((cap / f'{s}-{tag}').glob(f'*-t{t}.png'))
crop = art / 'preview'; crop.mkdir(exist_ok=True)
def cut(path, box, name): Image.open(path).convert('RGB').crop(box).save(crop / name); return crop / name
sheet('comparison-board.jpg', 'V18 Batch 2R. Frames from the actual renderer, 1920 x 1080', [
    [(shot('chariklo', 106, 'before'), 'Chariklo BEFORE: accepted Batch 2 build, close view'), (shot('chariklo', 108), 'AFTER: close view, 108 s'), (cut(shot('chariklo', 92), (700, 520, 1340, 880), 'ring.png'), 'AFTER: ring material, 3 times enlarged, 92 s')],
    [(shot('chariklo', 50, 'before'), 'Chariklo BEFORE: normal distance'), (shot('chariklo', 50), 'AFTER: normal distance, 50 s'), (shot('chariklo', 8), 'AFTER: from above, 8 s')],
    [(shot('didymos', 114, 'before'), 'Dimorphos BEFORE: no event'), (shot('didymos', 108), 'AFTER, 108 s: a boulder comes in, upper left'), (shot('didymos', 111), '111 s: two seconds before the impact')],
    [(shot('didymos', 114.5), '114.5 s: dust begins to rise'), (shot('didymos', 118), '118 s'), (shot('didymos', 126), '126 s: spreading and thinning')]])
for s, t in (('didymos', 124), ('chariklo', 96)): Image.open(next((cap / f'{s}-pano').glob(f'*-t{t}-joined.png'))).save(out / f'panorama-{s}.jpg', quality=90)
