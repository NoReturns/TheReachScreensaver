"""Comparison boards of the Saturn rings S1 review captures.  python board.py <tag>
   review/board-<tag>.jpg         control (left) and candidate (right) for every fixture
   review/transition-<tag>.jpg    the candidate's approach into L1, and the control at the same altitudes
   review/budgets-<tag>.jpg       the four swarm budgets at the graze and transition poses"""
import os, sys
from PIL import Image, ImageDraw
tag = sys.argv[1] if len(sys.argv) > 1 else 'final'
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'artifacts', 'v18-saturn-rings')
cap, out = os.path.join(root, 'captures'), os.path.join(root, 'review')
os.makedirs(out, exist_ok=True)
W, H = 768, 432

def tile(path, crop=None):
    im = Image.open(path).convert('RGB')
    return (im.crop(crop) if crop else im).resize((W, H), Image.LANCZOS)

def sheet(rows, cols, cells, name):
    s = Image.new('RGB', (W * cols, H * rows)); d = ImageDraw.Draw(s)
    for i, (path, label, crop) in enumerate(cells):
        x, y = W * (i % cols), H * (i // cols)
        if os.path.exists(path): s.paste(tile(path, crop), (x, y))
        d.text((x + 8, y + 6), label, fill=(255, 200, 0))
    s.save(os.path.join(out, name), quality=90)

fixtures = ['saturn-default', 'saturn-wide', 'saturn-division', 'saturn-shadow', 'saturn-backlit', 'saturn-edge', 'saturn-edge0', 'saturn-graze', 'saturn-transition']
cells = []
for f in fixtures:
    for mode in ('control', 'candidate'):
        cells.append((os.path.join(cap, f'{mode}-{tag}', f'{f}-t30.png'), f'{f}  {mode}', None))
sheet(len(fixtures), 2, cells, f'board-{tag}.jpg')
cells = [(os.path.join(cap, f'candidate-close-{tag}', f'saturn-transition-t{t}.png'), f'candidate t={t}', None) for t in (8, 14, 20, 26, 45)]
cells += [(os.path.join(cap, f'control-close-{tag}', f'saturn-transition-t{t}.png'), f'control t={t}', None) for t in (20, 45)]
cells += [(os.path.join(cap, f'candidate-close-{tag}', 'saturn-transition-t45.png'), 'candidate t=45, centre crop 1:1', (480, 270, 1440, 810))]
sheet(2, 4, cells, f'transition-{tag}.jpg')
cells = []
for pose in ('saturn-graze-t30', 'saturn-transition-t45'):
    for n in (15000, 30000, 60000, 120000):
        cells.append((os.path.join(cap, f'budget-{n}-{tag}', pose + '.png'), f'{n} swarms  {pose}', (480, 270, 1440, 810) if 'transition' in pose else (240, 500, 1680, 1080)))
sheet(2, 4, cells, f'budgets-{tag}.jpg')
print('boards in', out)
