"""Independent Stage 04B checks and review boards. Reads Stage 04A, never writes there."""
from pathlib import Path
import hashlib, json, re, ast, subprocess
import numpy as np, cv2
root=Path(__file__).resolve().parent
prior=root.parent/'v18-stage04a'
final=root.parent/'runs/v18-stage04b-final'
media=root/'media'
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
meta=json.loads((root/'manifest.json').read_text())
old=json.loads((prior/'manifest.json').read_text())
out={}

# Baseline unchanged.
assert sha(prior/'local/window.npy')==old['archive'] and sha(prior/'local/region.bin')==old['pack']
for k,v in json.loads((prior/'verification.json').read_text())['media'].items():assert sha(prior/'media'/k)==v
out['stage04a']=dict(archive=old['archive'],pack=old['pack'],mediaVerified=5)

# Membership and positions recomputed from the accepted archive, independent of prepare.py.
t=np.load(prior/'local/window.npy',allow_pickle=False)
a,d,r=np.deg2rad(t['ra']-180),np.deg2rad(t['dec']),t['distance']
p=np.column_stack([r*np.cos(d)*np.sin(a),330-r*np.cos(d)*np.cos(a),r*np.sin(d)])
origin=np.array(old['targetMpc'])
cellkey=((t['cell'][:,0]+512)<<20)|((t['cell'][:,1]+512)<<10)|(t['cell'][:,2]+512)
rec=np.dtype([('key','<i8'),('p','<f4',3),('radius','<f4'),('light','<f4'),('count','<u4'),('rgb','<f4',3),('type','<f4'),('env','<f4'),('conc','<f4')])
out['packs']={}
for name,info in meta['packs'].items():
    blob=(root/f'local/{name}.bin').read_bytes();assert sha(root/f'local/{name}.bin')==info['sha256']
    _,n,c,o=np.frombuffer(blob[:16],'<u4');rows=np.frombuffer(blob[16:],rec)
    cells,outer,mem=rows[:c],rows[c:c+o],rows[c+o:];assert len(mem)==n
    at=np.searchsorted(t['obj'],mem['key'])
    assert np.array_equal(t['obj'][at],mem['key']) and len(np.unique(mem['key']))==n
    assert np.array_equal(((p[at]-origin)*1e6).astype('<f4'),mem['p'])
    inside=np.isin(cellkey,cells['key']);assert inside.sum()==n and np.array_equal(np.sort(t['obj'][inside]),np.sort(mem['key']))
    assert not set(cells['key'])&set(outer['key']) and np.isin(cellkey[~inside],outer['key']).all()
    assert cells['count'].sum()==n and n+outer['count'].sum()==len(t)==meta['unique']
    assert abs(float(mem['light'].sum(dtype=float)-cells['light'].sum(dtype=float)))<.02
    out['packs'][name]=dict(resident=int(n),aggregatedSources=int(outer['count'].sum()),total=len(t),duplicates=0,maxPositionDifferencePc=0.0,worstOuterPx1080=info['worstOuterPx1080'])
ctx=np.frombuffer((root/'local/context.bin').read_bytes()[16:],rec)
out['context']=dict(cells=len(ctx),sources=int(ctx['count'].sum()),adopted=False)

# Choreography. Finite differences at 30 Hz, against the Stage 04A diagnostic path at its 30 fps.
code="import {concepts,pose} from './concepts.js';const o={};for(const k in concepts)o[k]=Array.from({length:concepts[k].seconds*30+1},(_,i)=>{const q=pose(concepts[k],i/30);return [...q.eye,...q.back]});console.log(JSON.stringify(o))"
paths=json.loads(subprocess.run(['node','--input-type=module','-e',code],cwd=root,capture_output=True,text=True,check=True).stdout)
def motion(eye,back):
    v=np.diff(eye,axis=0)*30;s=np.linalg.norm(v,axis=1);u=v/np.maximum(s[:,None],1e-12)
    turn=np.degrees(np.arccos(np.clip((u[1:]*u[:-1]).sum(1),-1,1)))
    look=np.degrees(np.arccos(np.clip((back[1:]*back[:-1]).sum(1),-1,1)))*30
    jump=np.linalg.norm(np.diff(v,axis=0),axis=1)/np.maximum(s[1:],s[:-1])   # fractional velocity change per frame
    return dict(maxHeadingChangePerFrameDeg=round(float(turn.max()),4),maxVelocityChangePerFrame=round(float(jump.max()),4),
                maxLookRateDegPerS=round(float(look.max()),4),reversals=int((turn>90).sum()))
out['choreography']={}
for name,q in paths.items():
    q=np.array(q);m=motion(q[:,:3],q[:,3:]);s=np.linalg.norm(np.diff(q[:,:3],axis=0),axis=1)*30
    m['speedMpcPerS']={str(x):round(float(s[x*30]),3) for x in [0,10,30,60,120,300,470]};out['choreography'][name]=m
ks=ast.literal_eval((prior/'pilot.js').read_text().split('const path=')[1].split('function pose')[0].strip())
eye=[]
F=192/np.tan(np.pi/8)
screen=[]
for j in range(601):
    x=min(j,600-j);i=max(1,next(i for i,k in enumerate(ks) if k[0]>=x));l,g=np.array(ks[i-1],float),np.array(ks[i],float)
    k=(x-l[0])/(g[0]-l[0]);z=l[1]*(g[1]/l[1])**k;ex=z*(l[3]/l[1]*(1-k)+g[3]/g[1]*k);m=l+(g-l)*k
    eye.append([ex,m[4],z]);screen.append(m[2])
eye=np.array(eye);base=motion(eye,np.tile([0,0,1.],(601,1)))
pan=np.diff(screen)*30;base['subjectPanPxPerS']=[round(float(pan.min()),1),round(float(pan.max()),1)]
base['panReversals']=int((np.diff(np.sign(pan[np.abs(pan)>1e-9]))!=0).sum());base['largestPanStepPxPerS']=round(float(np.abs(np.diff(pan)).max()),1)
out['choreography']['stage04a-diagnostic']=base

# Fixture evidence.
c=json.loads((final/'checks/checks.json').read_text())
assert c['summary']['peak']<=1 and all(c['reversed']) and all(c['restored']) and not any(v for x in c['cleanup'] for v in x.values())
h=c['handoff'];dev=[abs(x['mean']-x['full'])/max(x['full'],1e-6) for x in h if x.get('full') is not None]
out['fixture']=dict(c['summary'],cleanupContexts=len(c['cleanup']),handoffMeanDeviationFromMembers=round(max(dev),4))

def tag(im,text,sub='',w=None):
    if w:im=cv2.resize(im,(w,round(im.shape[0]*w/im.shape[1])),interpolation=cv2.INTER_AREA)
    o=cv2.copyMakeBorder(im,44,8,8,8,cv2.BORDER_CONSTANT,value=(26,20,16))
    cv2.putText(o,text,(18,29),cv2.FONT_HERSHEY_SIMPLEX,.62,(236,228,214),1,cv2.LINE_AA)
    if sub:
        x=cv2.getTextSize(sub,cv2.FONT_HERSHEY_SIMPLEX,.5,1)[0][0]
        cv2.putText(o,sub,(o.shape[1]-x-18,29),cv2.FONT_HERSHEY_SIMPLEX,.5,(170,158,140),1,cv2.LINE_AA)
    return o
def read(x):
    im=cv2.imread(str(x));assert im is not None,x;return im
def put(name,parts):assert cv2.imwrite(str(media/name),np.vstack(parts))
S=final/'stills'
names=dict(expanse=('A  The Great Expanse','a-expanse',[6,70,330],['Reveal','Observation, early','Observation, late'],2900),
           through=('B  Through the Wall','b-through',[4,110,400],['Reveal','Observation, early','Observation, late'],2050),
           landscape=('C  The Cosmic Landscape','c-landscape',[12,90,300],['Reveal','Observation, early','Observation, late'],1650))
src='SDSS DR8 via astroML, redshift space. Galaxy appearance and size illustrative.'
for k,(title,file,ts,words,x) in names.items():
    ims=[read(S/f'{k}-{q}.jpg') for q in ts]
    parts=[tag(im,f'{title}   /   {w}   t = {q} s',src if i==0 else '',1920) for i,(im,w,q) in enumerate(zip(ims,words,ts))]
    crop=ims[1][180:900,x:x+1920];parts.append(tag(crop,'Detail at native three-display pixels','1920 x 720 of 5760 x 1080'))
    put(f'board-{file}.png',parts)
    for q,w in [(ts[1],'early'),(ts[2],'late')]:(media/f'panorama-{file}-{w}.jpg').write_bytes((S/f'{k}-{q}.jpg').read_bytes())
over=read(prior/'media/overview.png')
row=lambda i:over[40+430*i:424+430*i,6:1542]
put('baseline-comparison.png',[tag(row(0),'Stage 04A accepted baseline   /   overview','4:1 diagnostic panorama',1920),tag(row(2),'Stage 04A accepted baseline   /   approach','',1920)]+
    [tag(read(S/f'{k}-{q}.jpg'),names[k][0],'same 21,104 sources at the same positions' if k=='expanse' else '',1920) for k,q in [('expanse',70),('through',110),('landscape',90)]])
words=['1  Starting point: neutral colour, no distance response, true galaxy size','2  plus measured g-r colour','3  plus compressed distance response','4  plus environment emphasis','5  plus ten-times galaxy scale (adopted look for B)']
put('treatment-ladder.png',[tag(read(final/'ladder'/f'ladder-{n}.jpg'),w,'',1920) for n,w in zip(['neutral','colour','distance','environment','scale'],words)])
put('proposal-observed-context.png',[tag(read(final/'context'/f'{k}-{c}.jpg'),f'{names[k][0]}   /   '+w,'REVIEW ONLY, not adopted' if c=='true' else '',1920)
    for k in ['expanse','through'] for c,w in [('false','accepted window only'),('true','with observed SDSS galaxies outside the window, dimmed')]])
seam=read(final/'checks/seam.png')
put('seam.png',[tag(seam[:540],'Single wide render across the left display join'),tag(seam[540:],'Three stitched display slices, same pose')])

# Movies. Decode every frame and look for jumps in both light and structure.
for f,n,folder in [('through-the-wall.mp4',2101,None),('through-the-wall-8x.mp4',1801,None),('source frames, real time',2101,'motion')]:
    cap=cv2.VideoCapture(str(media/f)) if not folder else None;light=[];diff=[];last=None
    for i in range(n+1):
        ok,im=cap.read() if cap else (i<n,cv2.imread(str(final/folder/f'{i}.jpg')) if i<n else None)
        if not ok:break
        g=cv2.resize(im[:,:,1],(960,180),interpolation=cv2.INTER_AREA).astype(np.float32)
        light.append(float(g.mean()))
        if last is not None:diff.append(float(np.abs(g-last).mean()))
        last=g
    assert len(light)==n,(f,len(light))
    diff=np.array(diff);local=np.array([np.median(diff[max(0,i-7):i+8]) for i in range(len(diff))])
    out.setdefault('motion',{})[f]=dict(frames=n,fps=cap.get(cv2.CAP_PROP_FPS) if cap else 30,meanGreen=[round(min(light),3),round(max(light),3)],
        maxAdjacentLightChange=round(float(np.abs(np.diff(light)).max()),4),worstFrameDifferenceOverLocalMedian=round(float((diff/np.maximum(local,1e-3)).max()),3))
out['media']={q.name:sha(q) for q in sorted(media.glob('*'))}
(root/'verification.json').write_text(json.dumps(out,indent=2)+'\n')
print(json.dumps({k:v for k,v in out.items() if k!='media'},indent=1))
