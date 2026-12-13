"""Summarize local Stage 02 evidence. Never read an installed journey."""
import hashlib
import json
from pathlib import Path
import cv2
import numpy as np

base = Path(__file__).resolve().parent
media = base / 'media'
runs = base.parent / 'runs'
motion = runs / 'v18-stage02-motion'
tests = runs / 'v18-stage02-tests'
bench = runs / 'v18-stage02-bench'
read = lambda p: json.loads(p.read_text())
quant = lambda x: np.percentile(x,[50,95,99,100]).round(5).tolist()
results = {}
series = {}
def cleaned(v):
    assert not any(v['after'].values())

for mode in ['normal','delayed']:
    run = read(motion/(mode+'.json'))
    frames = series[mode] = run['trace']
    assert len(frames)==601 and run['info']==[1237305066]*3
    for v in run['cleanup']['views']:
        cleaned(v['cleanup'])
    mismatched = 0
    for j,f in enumerate(frames):
        assert f['j']==j and f['error']['peak']<=1
        d=f['d']
        assert 0<=d['cloud']<=d['members']<=1
        for v in f['results']:
            assert v['pose']==d['eye'] and abs(v['projected']-d['x'])<1e-6
            assert v['detail']==d['cloud'] and v['member']==d['members']
        if mode=='delayed':
            if j<=61: assert d['members']==0
            if j<=199: assert d['cloud']==0
        r=frames[600-j]
        assert d['eye']==r['d']['eye'] and d['shift']==r['d']['shift']
        if d==r['d']: assert f['error']['hash']==r['error']['hash']
        elif j<300: mismatched+=1
    results[mode]={k:max(f['error'][k] for f in frames) for k in ['mean','seam','peak','seamPeak','bad']}
    results[mode]['differentReadinessPairs']=mismatched
    results[mode]['maxProjectionError']=max(abs(s['projected']-f['d']['x']) for f in frames for s in f['results'])
    results[mode]['events']=run['cleanup'].get('events',[])
    results[mode]['differingImages']=sum(f['error']['hash']!=frames[600-j]['error']['hash'] for j,f in enumerate(frames[:300]))
    results[mode]['maxDelta']=max(abs(a['error']['bright']/b['error']['bright']-1) for a,b in zip(frames,frames[1:]))
same=0
for a,b in zip(series['normal'],series['delayed']):
    if a['d']==b['d']:
        assert a['error']['hash']==b['error']['hash']
        same+=1
results['equalNormalDelayedFrames']=same
t=read(tests/'tests.json')
for group in t['cleanup']:
    for v in group: cleaned(v)
for cancellation in t['cancellations']:
    assert cancellation['events'][-1]['ignored']
    assert all(v==cancellation['after'][0] for v in cancellation['after'])
assert t['suppression']['seamPeak']>80
assert all(x['error']['peak']<=1 for x in t['log'])
results['focused']={k:t[k] for k in ['clipping','suppression','cancellations','summary']}
results['focused']['speed']={str(step):{key:quant([m[key] for m in t['motion'] if m['stride']==step and m['j']])
                             for key in ['delta','changed']} for step in (1,8)}
results['bench']=[]
for i in range(6):
    run=read(bench/f'run{i}.json')
    a=run['frames']
    assert len(a)==601
    for c in run['cleanup']: cleaned(c)
    row={key:quant([f[key] for f in a]) for key in ['interval','wall','cost']}
    row.update(n=run['n'],delayed=run['delayed'],renderer=run['renderer'],contexts=run['views'],
               worst=max(a,key=lambda f:f['wall'])['j'],
               submit=quant([sum(v['timing']['cpu'] for v in f['samples']) for f in a]),
               gpuPerContext=quant([v['timing']['gpu'] for f in a for v in f['samples']]),
               submitSpread=quant([f['samples'][-1]['timing']['offset']-f['samples'][0]['timing']['offset'] for f in a]))
    for f in a:
        for v in f['samples']:
            assert all(f['samples'][0][k]==v[k] for k in ['pose','member','detail'])
    results['bench'].append(row)
    print(i,row['interval'],row['wall'],row['submit'],row['gpuPerContext'],row['submitSpread'])

def load(folder,name):
    im=cv2.imread(str(folder/(name+'.png')))
    assert im.shape==(768,1536,3)
    return im
def strip(rows,labels,name):
    panels=[]
    for caption,imgs in rows:
        w=imgs[0].shape[1]
        layer=np.full((426,(w+8)*len(imgs)+8,3),(31,21,11),np.uint8)
        for i,img in enumerate(imgs):
            x=8+(w+8)*i
            layer[34:418,x:x+w]=img
            cv2.putText(layer,labels[i]+'   /   '+caption,(x+4,23),cv2.FONT_HERSHEY_SIMPLEX,.50,(221,218,169),1,cv2.LINE_AA)
        panels.append(layer)
    assert cv2.imwrite(str(media/(name+'.png')),np.vstack(panels))
def crop(img,x):
    return img[384:,x-220:x+220]
for j in [72,210]:
    assert np.array_equal(load(tests,'original'+str(j)),load(tests,'restored'+str(j)))
    assert np.array_equal(load(tests,'restored'+str(j)),load(motion,'delayed'+str(j)))
for j in [52,201,273]:
    assert np.array_equal(load(motion,'normal'+str(j)),load(motion,'normal'+str(600-j)))
strip([(str(j),[crop(load(motion,mode+str(j)),x) for mode in ['normal','delayed']])
       for j,x in [(52,512),(72,512),(198,1024),(210,1024)]],['READY','DELAYED'],'handoffs')
strip([(str(j),[crop(load(motion,'normal'+str(k)),x) for k in [j,600-j]])
       for j,x in [(52,512),(201,1024),(273,512)]],['FORWARD','REVERSE'],'reversal')
strip([(str(j),[crop(load(tests,label+str(j)),x) for label in ['original','restored']])
       for j,x in [(72,512),(210,1024)]],['ACTIVE','RESTORED'],'restoration')
strip([(str(x),[crop(load(tests,'lateral'+str(k)),x) for k in points])
       for x,points in [(512,[490,512,538]),(1024,[1000,1024,1048])]],['BEFORE','ON SEAM','AFTER'],'crossings')
strip([('Right follower',[crop(load(tests,file),1024) for file in ['pendingcloud33','suppression']])],
       ['SPRITE HELD','FORCED SUPPRESSION'],'negative')
for j in [52,201,273]:
    pair=load(motion,'normal'+str(j))
    strip([('Frame '+str(j)+'  /  '+label,[im]) for label,im in [('Single',pair[:384]),('Stitched',pair[384:])]],['SYNTHETIC REGION'],'matched'+str(j))
movie=cv2.VideoCapture(str(media/'panorama.mp4'))
assert movie.isOpened() and movie.get(cv2.CAP_PROP_FPS)==30
count=0
errors=[]
while True:
    ok,frame=movie.read()
    if not ok: break
    assert frame.shape==(832,1536,3)
    for y,name in [(16,'normal'),(432,'delayed')]:
        jpg=cv2.imread(str(motion/f'{name}{count}.jpg'))
        errors.append(cv2.absdiff(jpg,frame[y:y+384]).mean())
    count+=1
movie.release()
assert count==601 and max(errors)<8
results['video']={'frames':count,'maxMAE':max(errors)}
results['media']={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(media.iterdir())}
(base/'verification.json').write_text(json.dumps(results,indent=2)+'\n')
print(results['normal'],results['delayed'],same,results['video'])
