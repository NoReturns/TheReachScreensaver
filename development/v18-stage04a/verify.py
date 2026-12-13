"""Regenerate compact review evidence. Keep process logs and measured rows local."""
import json, hashlib
from pathlib import Path
import cv2
import numpy as np
base=Path(__file__).resolve().parent
media=base/'media'
root=base.parent/'runs'
def folder(mode):return sorted(root.glob('v18-stage04a-'+mode+'-*'))[-1]
def data(mode):return json.loads((folder(mode)/'result.json').read_text())
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def pct(xs):return np.round(np.percentile(xs,[50,95,99,100]),5).tolist()
def clean(items):
    for c in items:assert not any(c['after'].values())
def caption(im,text):
    out=cv2.copyMakeBorder(im,40,6,6,6,cv2.BORDER_CONSTANT,value=(32,21,12))
    cv2.putText(out,text,(16,26),cv2.FONT_HERSHEY_SIMPLEX,.57,(232,222,161),1,cv2.LINE_AA)
    return out
def image(name):
    pair=cv2.imread(str(folder('visual')/(str(name)+'.png')))
    assert pair.shape==(768,1536,3)
    assert np.abs(pair[:384].astype(int)-pair[384:]).max()<=1
    return pair[384:]
def write(name,im):assert cv2.imwrite(str(media/(name+'.png')),im)
meta=json.loads((base/'manifest.json').read_text())
assert sha(base/'local/window.npy')==meta['archive'] and sha(base/'local/region.bin')==meta['pack']
t=np.load(base/'local/window.npy',allow_pickle=False)
assert len(t)==len(np.unique(t['obj']))==meta['unique']
def plot(y,lo,hi,label):
    x=np.rint((t['ra']-150)*22).astype(int)
    yy=np.rint((hi-y)/(hi-lo)*300).astype(int)
    bands=np.zeros((301,1321,3),np.float32)
    for inner,color in [(0,[95,63,42]),(1,[114,143,149])]:
        mask=t['core']==inner
        np.add.at(bands,(yy[mask],x[mask]),color)
    bands=cv2.dilate(np.minimum(bands,247).astype('uint8'),np.ones((2,2),np.uint8))
    bands+=np.array([8,5,3],np.uint8)
    idx=np.flatnonzero(t['obj']==int(meta['target']))[0]
    cv2.circle(bands,(int(x[idx]),int(yy[idx])),10,(67,149,255),1,cv2.LINE_AA)
    return caption(bands,label)
write('source',np.vstack([
 plot(t['dec'],-5,8,'SDSS DR8 via astroML   /   RA 150 to 210 deg   /   Dec +8 to -5 deg   /   21,104 unique objects'),
 plot(t['z'],.055,.1,'RA 150 to 210 deg   /   z 0.100 to 0.055   /   gold: inner window   blue: context   ring: selected source   /   no mask correction')]))
write('overview',np.vstack([caption(image(j),name) for j,name in [
 (0,'Sloan Great Wall region   /   SDSS DR8 via astroML   /   redshift space   /   survey edges visible'),
 (48,'Oblique sightline   /   same projection scale per radian and exposure'),
 (90,'Approach   /   member-weighted cells   /   light and galaxy appearance reconstructed')]]))
write('resolved',np.vstack([caption(image(j),name) for j,name in [
 ('patch','Nearby concentration   /   supplemental offset pose   /   illustrative discs at measured redshift-space positions'),
 (214,'Selected source   /   procedural spiral   /   no measured morphology'),
 (300,'One detailed cloud   /   illustrative star samples   /   same exposure')]]))
pairs=[]
for j,x,name in [(112,512,'Aggregate to member'),(256,1024,'Sprite to cloud')]:
    a=cv2.imread(str(folder('visual')/f'{j}.png'))[:,x-310:x+310]
    pairs.append(np.hstack([caption(a[:384],name+'   /   wide'),caption(a[384:],name+'   /   stitched')]))
write('handoffs',np.vstack(pairs))
vis=data('visual')
clean(vis['cleanup'])
checks=vis['checks']
assert len(checks)==28 and max(r['error']['peak'] for r in checks)<=1
for r in checks[-3:]:
    assert r['error']['hash']==next(x for x in checks if x['j']==r['j'])['error']['hash']
for i in range(0,20,2):assert checks[i]['error']['hash']==checks[i+1]['error']['hash']
out=dict(percentiles=[50,95,99,100],io=json.loads((base/'local/io.json').read_text()),visual=checks)
assert out['io']['sha256']==meta['pack']
for mode in ['wide','tiles','control','stress']:
    d=data(mode)
    samples=[json.loads(line) for line in (folder(mode)/('memory-'+str(d['pid'])+'.jsonl')).read_text().splitlines()]
    s=[x for x in samples if d['start']<=x['ms']<=d['end']]
    log=out[mode]=dict(load=d.get('io'),marks=d['marks'],runs=[],samples=len(s))
    if s:log.update(privateMax=max(sum(p['private'] for p in x['tree']) for x in s),
       availableMin=min(x['available'] for x in s),outMax=max(x['pageOut'] for x in s))
    for run in d['runs']:
        clean(run['cleanup'])
        f=run.pop('frames')
        assert len(f)==(601 if mode=='stress' else 201)
        assert all(v['hash']==(1237305066 if mode=='control' else 2216761575) for v in run['views'])
        for k in ['interval','wall','work']:run[k]=pct([x[k] for x in f])
        for k in ['calls','points','cpu']:run[k]=pct([sum(s[k] for s in x['samples']) for x in f])
        run['gpu']=pct([s['gpu'] for x in f for s in x['samples']])
        run['overBudget']=[[x['j'],x['wall']] for x in f if x['wall']>100/3]
        log['runs'].append(run)
        print(mode,log.get('privateMax'),log.get('availableMin'),log.get('outMax'),log['load'],max(m['heap'] for m in d['marks']))
        print(run['wall'],run['cpu'],run['gpu'],run['overBudget'])
clean(data('motion')['cleanup'])
motion=folder('motion')
for j in range(300):assert sha(motion/f'{j}.jpg')==sha(motion/f'{600-j}.jpg')
cap=cv2.VideoCapture(str(media/'window.mp4'))
assert cap.get(cv2.CAP_PROP_FPS)==30
levels=[]
active=[]
while True:
    ok,a=cap.read()
    if not ok:break
    assert a.shape==(384,1536,3)
    active.append(int((a[:,:,1]>40).sum()))
    levels.append(float(a[:,:,1].mean()))
cap.release()
assert len(levels)==601 and min(active)>100
out['motion']=dict(frames=len(levels),minPixelsAbove40=min(active),greenRange=[min(levels),max(levels)],maxChange=float(abs(np.diff(levels)).max()))
# Independent conservative test of the nonresident population against every
# sampled camera. Include guard pixels and a soft footprint margin.
a,d=np.deg2rad(t['ra']-180),np.deg2rad(t['dec'])
r=t['distance']
p=np.column_stack([r*np.cos(d)*np.sin(a),330-r*np.cos(d)*np.cos(a),r*np.sin(d)])
assert np.array_equal(np.floor(p/3).astype(int),t['cell'])
target=np.array(meta['targetMpc'])
outside=abs((t['cell'][:,0]+.5)*3-target[0])>70
assert outside.sum()==meta['unique']-meta['resident']
x,y,z=(p[outside]-target).T
rad=np.clip(t['r90'][outside]*r[outside]/206265,.004,.035)
import ast
path=ast.literal_eval((base/'pilot.js').read_text().split('const path=')[1].split('function pose')[0].strip())
f=192/np.tan(np.pi/8)
peaks=[]
for j in range(301):
    b=next(i for i in range(1,len(path)) if path[i][0]>=j)
    left,right=np.array(path[b-1]),np.array(path[b])
    frac=(j-left[0])/(right[0]-left[0])
    ez=left[1]*(right[1]/left[1])**frac
    ex=ez*((1-frac)*left[3]/left[1]+frac*right[3]/right[1])
    _,_,u,_,ey=left+(right-left)*frac
    dz=ez-z
    pad=1.07*f*rad+4*dz
    mask=(dz>0)&(abs((x-ex)*f+(u-768+ex*f/ez)*dz)<960*dz+pad)&(abs((y-ey)*f)<192*dz+pad)
    peaks.append(float((f*rad[mask]/dz[mask]).max(initial=0)))
out['maxOuterRadiusPx']=max(peaks)
print('outer',max(peaks))
assert max(peaks)<1.5
out['media']={p.name:sha(p) for p in sorted(media.glob('*'))}
print(out['motion'])
(base/'verification.json').write_text(json.dumps(out,indent=2)+'\n')
