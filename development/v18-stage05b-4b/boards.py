"""Copies final stills to media/ and builds review boards. Labels and guides appear on key boards only, never on a still."""
import json,shutil
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from search import project,S,M
here=Path(__file__).resolve().parent;run=here.parent/'runs/v18-stage05b-4b';media=here/'media';media.mkdir(exist_ok=True)
T={'a1':'A1  Our Galactic Neighbourhood','a2':'A2  Council of Giants','a3':'A3  Edge of the Sheet','b1':'B1  Along the Thread','b2':'B2  Across the Thread','b3':'B3  Within the Filament'}
N={'a1':'true scale','a2':'galaxies enlarged 4x','a3':'galaxies enlarged 4x','b1':'galaxies enlarged 2x','b2':'galaxies enlarged 3x','b3':'true scale'}
G={k:int(v.split()[-1][0]) if 'x' in v.split()[-1] and 'scale' not in v else 1 for k,v in N.items()}
SLUG={k:k+'-'+T[k][4:].lower().replace(' ','-') for k in T}
path=lambda k,t='':run/('final-sheet' if k[0]=='a' else 'final-filament')/(k+t+'.png')
font=lambda s:ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf',s)
BG=(24,26,32);INK=(214,218,226)
def im(p):return Image.open(p).convert('RGB')
for k in T:shutil.copyfile(path(k),media/(SLUG[k]+'.png'))
def stack(items,w,out,bezel=0,head=0,columns=1):
    h=w*1080//5760;b=bezel;W=(w+2*b)*columns+40*(columns-1);rows=-(-len(items)//columns);f=font(head*6//10)
    o=Image.new('RGB',(W,rows*(h+head)+16),BG);d=ImageDraw.Draw(o)
    for i,(label,p) in enumerate(items):
        x0=(i%columns)*(w+2*b+40);y=(i//columns)*(h+head);a=im(p) if isinstance(p,Path) else p
        d.text((x0+14,y+head*.12),label,fill=INK,font=f)
        a=a.resize((w,h),Image.LANCZOS) if a.size!=(w,h) else a
        for j in range(3):o.paste(a.crop((j*w//3,0,(j+1)*w//3,h)),(x0+j*(w//3+b),y+head))
    o.save(media/out)
for c,n in(('a','local-sheet'),('b','filament')):
    ks=[k for k in T if k[0]==c]
    stack([(f'{T[k]}  |  {N[k]}',path(k)) for k in ks],5760,f'panoramas-{n}.png',40,90)
    e=[k for k in ks if G[k]>1];stack([x for k in e for x in((f'{T[k]}  |  {N[k]}',path(k)),(f'{T[k]}  |  control, true scale, same camera',path(k,'-true-scale')))],2880,f'scale-control-{n}.png',0,56)
stack([(f'{T[k]}  |  {N[k]}',path(k)) for k in ('a1','b1','a2','b2','a3','b3')],1920,'board-all-six.png',0,44,2)
# The centre display alone, as on a single-monitor system.
o=Image.new('RGB',(3*1280+40,2*(720+52)),BG);d=ImageDraw.Draw(o)
for i,k in enumerate(T):
    x,y=i%3*1300,i//3*772;d.text((x+12,y+8),T[k]+'  |  centre display',fill=INK,font=font(28));o.paste(im(path(k)).crop((1920,0,3840,1080)).resize((1280,720),Image.LANCZOS),(x,y+52))
o.save(media/'single-display.png')
D=here.parent
stack([('Accepted: Through the Wall, 240 s',D/'v18-stage04c-b/media/panorama-240s.png'),('Accepted: Bootes Void, 150 s',D/'v18-stage05b-2b/media/panorama-150s.png'),('Accepted: Coma Cluster, 164 s',D/'v18-stage05b-3b/media/panorama-164s.png'),
 *[(f'New: {T[k]}',path(k)) for k in('a3','b3','a2','b1')]],2880,'distinctiveness.png',0,56)
# Keys
src=(here/'compositions.js').read_text()
import re
def pose(k):
    l=re.search(rf"^ {k}:.*$",src,re.M)[0];g=lambda n:np.array([float(x) for x in re.search(rf"{n}:\[([^\]]*)\]",l)[1].split(',')]);return g('eye'),g('look'),g('up')
annulus={r['key'] for r in S if 'annulus12' in r['sets']};counts={}
def key(k):
    rows=json.loads(path(k).with_suffix('.json').read_text());a=im(path(k)).resize((3840,720),Image.LANCZOS);d=ImageDraw.Draw(a);f=font(19);used=[]
    if k=='a2':
        t=np.linspace(0,2*np.pi,361);c=np.stack([.362+3.746*np.cos(t),.718+3.746*np.sin(t),0*t],1);x,y,px,_=project(c,np.ones(361),*pose(k))
        for i in range(0,360,3):
            if np.isfinite(x[[i,i+1]]).all() and -9e3<x[i]<9e3:d.line([(x[i]*2/3,y[i]*2/3),(x[i+1]*2/3,y[i+1]*2/3)],fill=(150,110,70),width=2)
    named=[r for r in rows if not r['context']]
    show=[r for r in named if k[0]=='b' or r['key'] in annulus or r['px']>(6 if k=='a1' else 13)]
    for r in show:
        x,y,p=r['x']*2/3,r['y']*2/3,r['px']*2/3*1.2+5;t=r['key']+(f"  {r['mpc']:.2f} Mpc" if r['mpc']<10 else f"  {r['mpc']:.0f} Mpc");w=d.textlength(t,font=f)
        for dy in sum(([p+2+22*j,-p-24-22*j] for j in range(14)),[]):
            box=(x-w/2,y+dy,x+w/2,y+dy+22);sx=min(max(0,-box[0]+4),400)-max(0,box[2]-3836);box=(box[0]+sx,box[1],box[2]+sx,box[3])
            if box[1]>=0 and box[3]<=720 and all(box[2]<u[0] or box[0]>u[2] or box[3]<u[1] or box[1]>u[3] for u in used):break
        used.append(box);col=(255,190,110) if r['key'] in annulus else (150,190,235)
        if abs(dy)>p+20:d.line([(x,y),((box[0]+box[2])/2,box[1] if dy>0 else box[3])],fill=(80,90,105))
        d.text(box[:2],t,fill=col,font=f)
    counts[k]=dict(onScreen=len(rows),named=len(named),context=len(rows)-len(named),annulus12=sum(r['key'] in annulus for r in named),resolved5px=sum(r['px']>=5 for r in rows),
      resolvedPerDisplay=[sum(r['px']>=5 and r['x']//1920==j for r in rows) for j in range(3)],largest=[dict(key=r['key'],radiusPx=r['px'],mpc=r['mpc']) for r in rows[:4]],offScreenNamed=sorted({r['key'] for r in (S if k[0]=='a' else M['members'])}-{r['key'] for r in named}) if k[0]=='b' else sorted(annulus-{r['key'] for r in named}))
    return a
for c,n in(('a','local-sheet'),('b','filament')):stack([(T[k]+'  |  key: distance from camera'+('; amber = the 12 annulus members'+('; dashes = fitted 3.746 Mpc radius, statistical, not an object' if k=='a2' else '') if c=='a' else '; unlabelled points are DESI context'),key(k)) for k in T if k[0]==c],3840,f'key-{n}.png',0,60)
ver={k:json.loads((run/f'final-{k}/verify.json').read_text()) for k in('sheet','filament')}
(here/'stills.json').write_text(json.dumps(dict(stills={k:dict(file='media/'+SLUG[k]+'.png',scale=N[k],**counts[k]) for k in T},renderer=ver),indent=1)+'\n')
print(json.dumps(counts,indent=0))
