"""Copies the final A3 still to media/ and builds the review boards. Labels are on boards only. Writes stills.json."""
import json,shutil
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFont
here=Path(__file__).resolve().parent;dev=here.parent;run=dev/'runs/v18-stage05b-4c/final';media=here/'media';media.mkdir(exist_ok=True)
original=dev/'v18-stage05b-4b/media/a3-edge-of-the-sheet.png'
font=lambda s:ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf',s);BG=(24,26,32);INK=(214,218,226)
im=lambda n:Image.open(n if isinstance(n,Path) else run/(n+'.png')).convert('RGB')
def stack(items,w,out,bezel=0,head=52):
    h=w*1080//5760;o=Image.new('RGB',(w+2*bezel,len(items)*(h+head)+12),BG);d=ImageDraw.Draw(o)
    for i,(label,n) in enumerate(items):
        y=i*(h+head);a=im(n);a=a if a.size==(w,h) else a.resize((w,h),Image.LANCZOS);d.text((14,y+head*.12),label,fill=INK,font=font(head*6//10))
        for j in range(3):o.paste(a.crop((j*w//3,0,(j+1)*w//3,h)),(j*(w//3+bezel),y+head))
    o.save(media/out)
def grid(items,size,columns,out,head=46):
    w,h=size;rows=-(-len(items)//columns);o=Image.new('RGB',(columns*(w+16)-16,rows*(h+head)+12),BG);d=ImageDraw.Draw(o)
    for i,(label,n,box,f) in enumerate(items):
        x,y=i%columns*(w+16),i//columns*(h+head);d.text((x+10,y+7),label,fill=INK,font=font(26));o.paste(im(n).crop(box).resize(size,f),(x,y+head))
    o.save(media/out)
shutil.copyfile(run/'a3-3x.png',media/'a3-final-3x.png')
im('a3-3x').crop((1920,0,3840,1080)).save(media/'a3-final-centre-display.png')
stack([('A3 final, galaxies enlarged 3x',"a3-3x")],5760,'a3-final-three-displays.png',40,90)
stack([(f'A3 refined  |  '+('true scale' if g==1 else f'galaxies enlarged {g}x')+('  |  recommended' if g==3 else ''),f'a3-{g}x') for g in(1,2,3,4)],2880,'scale-comparison.png')
L=Image.LANCZOS;mid=(1920,0,3840,1080)
grid([('Centre display  |  '+('true scale' if g==1 else f'{g}x'),f'a3-{g}x',mid,L) for g in(1,2,3,4)],(1440,810),2,'scale-comparison-centre.png')
stack([('Original A3, 05B-4B, 4x',original),('Refined A3, same camera, 4x','a3-4x'),('Refined A3, recommended 3x','a3-3x')],2880,'original-vs-refined.png')
N=Image.NEAREST
crops=[('Maffei 2 and Maffei 1',(0,180,1200,855)),('IC 342',(1560,460,2440,955)),('Centaurus A',(2867,528,2963,582))]
grid([(f'{t}  |  {v}, 4x',n,b,N if t[0]=='C' else L) for t,b in crops for v,n in(('original',original),('refined','a3-4x'))]+
 [('Centaurus A close up, refined. Not an A3 view',"centaurus-a",(2640,405,3120,675),L)],(1200,675),2,'galaxy-detail.png')
stack([('A3 final  |  all 60 galaxies, 3x','a3-3x'),('A3 camera  |  only the 35 within 1 Mpc of the plane, 3x','a3-sheet-only'),
 ('Probe, 5 Mpc from centre  |  all 60, 4x','p1'),('Probe, 5 Mpc  |  only the 35, 4x','p1-sheet-only'),
 ('Probe, 8 Mpc from centre  |  all 60, 4x','p2'),('Probe, 8 Mpc  |  only the 35, 4x','p2-sheet-only')],2880,'does-it-look-like-a-sheet.png')
S={s['key']:s for s in json.loads((here/'local/sheet.json').read_text())};rec={}
for k,g in(('a3',3),('p1',4),('p2',4)):
    R=json.loads((run/(k+'.json')).read_text());on=[r for r in R if abs(S[r['key']]['p'][2])<=1]
    f=lambda R:dict(galaxies=len(R),heightToWidth=round(float(np.std([r['y'] for r in R])/np.std([r['x'] for r in R])),3),heightRmsPx=round(float(np.std([r['y'] for r in R]))))
    rec[k]=dict(enlargement=g,allOnScreen=f(R),sheetOnly=f(on),largest=[dict(key=r['key'],radiusPx=r['px']) for r in R[:5]])
R=json.loads((run/'a3.json').read_text());c=lambda r:1920<=r['x']<3840
scale={f'{g}x':{n:dict(px10=sum(r['px']*g/3>=10 for r in q),px20=sum(r['px']*g/3>=20 for r in q)) for n,q in(('panorama',R),('centre',[r for r in R if c(r)]))} for g in(1,2,3,4)}
P=np.array([s['p'] for s in S.values()]);thin=P[np.abs(P[:,2])<=1]
same={p.name:p.read_bytes()==(run.parent/'repro'/p.name).read_bytes() for p in sorted(run.glob('*.png'))}
a,b=(np.asarray(im(x),int) for x in(original,'a3-4x'));d=np.abs(a-b).max(2);rows=json.loads((run/'a3.json').read_text());near=np.zeros(d.shape,bool);Y,X=np.ogrid[:1080,:5760]
for r in rows:
    if r['key'] in('Maffei 1','Maffei 2','IC 342','Centaurus A'):
        q=max(540,0) if r['key']!='Centaurus A' else 60;near|=(X-r['x'])**2+(Y-r['y'])**2<q*q
out=dict(a3=rec['a3'],probes={k:rec[k] for k in('p1','p2')},galaxiesAtLeastRadiusPx=scale,within1Mpc=len(thin),offSheet=len(P)-len(thin),
 trueThicknessToWidth=round(float(thin[:,2].std()/np.sqrt((thin[:,0].var()+thin[:,1].var())/2)),3),
 originalVsRefined4x=dict(largestChangeAwayFromTheFourEditedGalaxies=int(d[~near].max())),freshSessionIdentical=same,renderer=json.loads((run/'verify.json').read_text()),cleanup=json.loads((run/'cleanup.json').read_text()))
(here/'stills.json').write_text(json.dumps(out,indent=1)+'\n');print(json.dumps(out,indent=0))
