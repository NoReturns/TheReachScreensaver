"""Read-only analysis of existing 04C-25 captures and the two fixed-time 05A probes."""
from pathlib import Path
import json
import numpy as np
from PIL import Image

base = Path('artifacts/v17-remediation04-stage05a')
old = base.parent / 'v17-remediation04-stage04c-25/review'
read = lambda p: json.loads(p.read_text())
def record(root, pattern):
    paths = list(root.glob(pattern + '/record.json'))
    assert len(paths) == 1
    path = paths[0]
    doc = read(path)
    assert not doc['errors']
    for frame in doc['captures']:
        with Image.open(path.parent/frame['file']) as img:
            frame['patch'] = float(np.asarray(img)[410:448,650:760,:3].mean())
    return doc

early = record(base/'review', '*early')
ready = record(base/'review', '*prepared')
motion = record(old, 'motion-arrokoth*')
board = record(old, 'chronology-arrokoth*prepared*')
def surface(frame):
    return frame['landmark']['surface']

def summarize(doc):
    return dict(pid=doc['pid'], isolatedProfile=Path(doc['profile']).name,
                profileRemoved=not Path(doc['profile']).exists(), milestones=doc['irregular'],
                samples=[dict(t=x['visitSeconds'], phase=x['state']['phase'], patchMean=x['patch'],
                              uniforms=surface(x)) for x in doc['captures']])

e = early['captures']
r = ready['captures']
assert all(x['visitSeconds'] == 48.1 for x in e+[r[-1]])
for key in ['model','view','projection','sun','light','exposure','sunColor']:
    assert all(surface(x)[key] == surface(e[0])[key] for x in e)
assert all(surface(x)['indices']==964452 and surface(x)['depth'] and surface(x)['write']
           and not surface(x)['blend'] for x in e+r)
original = motion['captures'][0]
tile = next(x for x in board['captures'] if x['name']=='join-after')
evidence = dict(early=summarize(early), prepared=summarize(ready),
                oldPatchMeans=[original['patch'],motion['captures'][1]['patch'],tile['patch']],
                originalMaxAbsDelta={key:float(np.max(np.abs(np.subtract(surface(original)[key],surface(tile)[key]))))
                                     for key in ['model','light','sun']},
                originalObservation=motion['encounterReadiness'][0]['milestones'])
pos=np.fromfile(base/'position.bin',np.float32).reshape(-1,3).astype(float)
tri=np.fromfile(base/'index.bin',np.uint32).reshape(-1,3)
cases=read(base/'topology.json')[0]['cases']
bad=[t['f'] for z in cases for t in z['tris']]
assert len(set(bad))==32
def matrix(v):
    return np.array(v).reshape(4,4).T

# Conservative local centers before full-mesh depth rejection. Front face is CCW in GL.
def coverage(m, size, light=False):
    p=pos@m[:3,:3].T+m[:3,3]
    w=pos@m[3,:3]+m[3,3]
    assert np.min(w)>0
    p/=w[:,None]
    if not light:
        p=p*.5+.5
    p[:,:2]*=size
    a,b,c=p[tri].transpose(1,0,2)
    u,v=b-a,c-a
    det=u[:,0]*v[:,1]-u[:,1]*v[:,0]
    ids=np.array(bad)
    edgeLength=[float(np.linalg.norm(np.diff(p[z['ids'],:2],axis=0))) for z in cases]
    hits=[]
    for f in ids[det[ids]>0]:
        q=p[tri[f],:2]
        for x in np.arange(np.floor(q[:,0].min()),np.ceil(q[:,0].max()))+.5:
            for y in np.arange(np.floor(q[:,1].min()),np.ceil(q[:,1].max()))+.5:
                if not (0<=x<size[0] and 0<=y<size[1]): continue
                def depths(idx):
                    dx,dy=x-a[idx,0],y-a[idx,1]
                    s=(dx*v[idx,1]-dy*v[idx,0])/det[idx]
                    t=(dy*u[idx,0]-dx*u[idx,1])/det[idx]
                    return np.where((s>=0)&(t>=0)&(s+t<=1),a[idx,2]+s*u[idx,2]+t*v[idx,2],np.inf)
                depth=depths(f)
                if not np.isfinite(depth): continue
                front=np.flatnonzero(det>0)
                dz=float(depth-depths(front).min())
                hits.append([int(f),float(x),float(y),dz])
    return dict(maxEdgePx=max(edgeLength),frontAreaPx2=float(np.maximum(det[ids],0).sum()/2),
                centers=hits,nearest=sum(h[-1]<1e-10 for h in hits))

# The 24 historical motion samples log model and light, but no view.
# Use the measured entry view for a fixed-camera sensitivity sweep.
results=[]
for frame in r+motion['captures']:
    s=surface(frame)
    view=s if 'view' in s else surface(r[-1])
    camera=matrix(view['projection'])@matrix(view['view'])@matrix(s['model'])
    results.append(dict(seconds=frame['visitSeconds'],fixedViewEstimate='view' not in s,
                        screen=coverage(camera,[1280,720]),shadow=coverage(matrix(s['light']),[2560,2560],True)))
evidence['coverage']=results
# Joint boundary when neighboring sites share triangles. No replacement faces generated.
groups=[]
for site in cases:
    touched=set(site['ids']+site['local']['loop'])
    group=[site]
    for other in groups[:]:
        if any(touched.intersection(x['ids']+x['local']['loop']) for x in other):
            group+=other
            groups.remove(other)
    groups.append(group)
for group in groups:
    ids=[v for site in group for v in site['ids']]
    incident=tri[np.isin(tri,ids).any(axis=1)]
    links=[(int(t[(i+1)%3]),int(t[(i+2)%3])) for t in incident for i in range(3)
           if t[i] in ids and t[(i+1)%3] not in ids and t[(i+2)%3] not in ids]
    links=[(i,j) for i,j in links if (j,i) not in links]  # Cancel internal opposite pairs.
    successor=dict(links)
    path=[]
    point=links[0][0]
    while point not in path:
        path.append(point)
        point=successor[point]
    assert point==path[0] and len(path)==len(links)
    evidence.setdefault('patchBoundaries',[]).append(dict(ids=ids,faces=len(incident),orderedLoop=path,
        interior=sorted(set(map(int,incident.flat))-set(path))))
# Probe the neighborhood of the predicted nearest skinny triangle in the prepared image.
entry=next((base/'review').glob('*prepared'))/r[-1]['file']
with Image.open(entry) as img:
    rgb=np.asarray(img)[:,:,:3]
for f,x,y,dz in results[2]['screen']['centers']:
    i,j=int(x),719-int(y)
    tile=rgb[j-2:j+3,i-2:i+3]
    evidence.setdefault('pixels',[]).append(dict(face=f,xy=[i,j],rgb=rgb[j,i].tolist(),
        minRGB=tile.min(axis=(0,1)).tolist(),maxRGB=tile.max(axis=(0,1)).tolist()))
print(evidence.get('pixels'))
for k in ['screen','shadow']:
    print(k,max(x[k]['maxEdgePx'] for x in results),max(x[k]['frontAreaPx2'] for x in results),
          sum(len(x[k]['centers']) for x in results),sum(x[k]['nearest'] for x in results))
(base/'lighting.json').write_text(json.dumps(evidence,indent=2)+'\n',newline='\n')
