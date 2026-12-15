"""Matched comparison sheet: rows are capture tags, columns are capture files, card area cropped.
   python sheet.py out.jpg tagA tagB ... [--crop x0,y0,x1,y1] [--scale 0.5]"""
import sys, glob, os
from PIL import Image, ImageDraw
args = sys.argv[1:]; out = args.pop(0)
crop = None; scale = .5
if '--crop' in args: i = args.index('--crop'); crop = tuple(int(v) for v in args[i + 1].split(',')); del args[i:i + 2]
if '--scale' in args: i = args.index('--scale'); scale = float(args[i + 1]); del args[i:i + 2]
root = os.path.join(os.path.dirname(__file__), '..', '..', 'artifacts', 'v18-batch03', 'captures')
rows = [sorted(glob.glob(os.path.join(root, 'atlas3i-' + t, '[0-9]*.png'))) for t in args]
tiles = [[(Image.open(p).crop(crop) if crop else Image.open(p)) for p in r] for r in rows]
w, h = (int(v * scale) for v in tiles[0][0].size)
sheet = Image.new('RGB', (w * max(map(len, tiles)), h * len(tiles)))
d = ImageDraw.Draw(sheet)
for y, (tag, r, files) in enumerate(zip(args, tiles, rows)):
    for x, (im, p) in enumerate(zip(r, files)):
        sheet.paste(im.convert('RGB').resize((w, h), Image.LANCZOS), (x * w, y * h))
        d.text((x * w + 6, y * h + 4), f'{tag} {os.path.basename(p)[:-4]}', fill=(255, 200, 0))
sheet.save(out, quality=90)
