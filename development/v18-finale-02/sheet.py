"""Labelled contact sheet: python sheet.py out.jpg columns width file=label ..."""
import sys
from PIL import Image, ImageDraw, ImageFont
out, cols, width, *items = sys.argv[1:]
cols, width = int(cols), int(width)
font = ImageFont.truetype('segoeui.ttf', max(13, width // 32))
tiles = []
for item in items:
    path, label = item.split('=', 1)
    im = Image.open(path).convert('RGB'); im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    d = ImageDraw.Draw(im); d.text((8, 5), label, font=font, fill=(255, 235, 160), stroke_width=2, stroke_fill=(0, 0, 0)); tiles.append(im)
h = max(t.height for t in tiles); sheet = Image.new('RGB', (cols * width, -(-len(tiles) // cols) * h))
for i, t in enumerate(tiles): sheet.paste(t, (i % cols * width, i // cols * h))
sheet.save(out, quality=90)
