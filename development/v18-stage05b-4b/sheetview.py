"""Stack captures at reduced size for quick working review: sheetview.py <run> <width> keys..."""
import sys
from PIL import Image
run,w,*k=sys.argv[1:];w=int(w);h=w*1080//5760
o=Image.new('RGB',(w,(h+4)*len(k)),(60,60,60))
for i,x in enumerate(k):
    from pathlib import Path
    p=next(Path(f'../runs/v18-stage05b-4b/{run}').glob(x+'.[jp][pn]g'));o.paste(Image.open(p).convert('RGB').resize((w,h),Image.LANCZOS),(0,i*(h+4)))
o.save(f'../runs/v18-stage05b-4b/{run}/view.png')
