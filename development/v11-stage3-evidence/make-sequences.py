from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps


root = Path(__file__).parent
groups = {
    '3A': [('halley', "Halley's Comet"), ('eta', 'Eta Carinae'),
           ('virgo', 'Virgo A'), ('centaurus', 'Centaurus A')],
    '3B': [('fornax', 'Fornax A'), ('antennae', 'Antennae Galaxies'),
           ('tadpole', 'Tadpole Galaxy')],
    '3C': [('m33x7', 'M33 X-7'), ('ngc602', 'NGC 602'), ('hoag', "Hoag's Object")],
}
heading = ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf', 25)
label = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 20)
cell_w, cell_h = 480, 270
margin, gap = 14, 10


def board(group, targets, kind, columns, paths):
    width = 2 * margin + cell_w * len(columns) + gap * (len(columns) - 1)
    row_h = cell_h + 41
    height = 2 * margin + 74 + len(targets) * row_h
    canvas = Image.new('RGB', (width, height), '#10151e')
    draw = ImageDraw.Draw(canvas)
    draw.text((margin, margin), f'Reach V11  /  Stage {group}  /  {kind}', '#f5f7fb', font=heading)
    for col, name in enumerate(columns):
        draw.text((margin + col * (cell_w + gap), 53), name, '#a6b8cd', font=label)
    for row, (prefix, name) in enumerate(targets):
        y = 82 + row * row_h
        draw.text((margin, y), name, '#f5f7fb', font=label)
        for col, path in enumerate(paths(prefix)):
            x = margin + col * (cell_w + gap)
            with Image.open(path) as source:
                image = ImageOps.contain(source, (cell_w, cell_h), method=Image.Resampling.LANCZOS)
            draw.rectangle((x, y + 30, x + cell_w - 1, y + 30 + cell_h - 1), fill='black')
            canvas.paste(image, (x + (cell_w - image.width) // 2, y + 30 + (cell_h - image.height) // 2))
    canvas.save(root / f'stage-{group.lower()}-{kind.lower().replace(" ", "-")}.jpg', quality=91)


for group, targets in groups.items():
    board(group, targets, 'Observation sequence', ['12% outbound', '48% outbound', '83% outbound', '48% return'],
          lambda name: [root / f'single-{name}-{t}-0.jpg' for t in ('0.12', '0.48', '0.83')]
          + [root / f'{name}-return.jpg'])
    board(group, targets, 'Native displays', ['Left 3840 x 2160', 'Primary 2560 x 1440', 'Right 1920 x 1080'],
          lambda name: [root / f'native-{name}-{display}.jpg' for display in ('x0', 'primary', 'x6400')])
