"""Contact sheet of captures: python sheet.py out.png columns width file..."""
import sys
from PIL import Image
out, cols, width, *files = sys.argv[1:]; cols, width = int(cols), int(width)
pics = [Image.open(f).convert('RGB') for f in files]
pics = [p.resize((width, round(p.height * width / p.width)), Image.LANCZOS) for p in pics]
h = max(p.height for p in pics); sheet = Image.new('RGB', (cols * width, -(-len(pics) // cols) * h))
for i, p in enumerate(pics): sheet.paste(p, (i % cols * width, i // cols * h))
sheet.save(out)
