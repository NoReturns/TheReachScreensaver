"""Build one fixed SDSS DR8 redshift-space window. See REPORT.md for conventions."""
from pathlib import Path
import gzip, hashlib, json, time
import numpy as np

root=Path(__file__).resolve().parent
local=root/'local'
digest=lambda b:hashlib.sha256(b).hexdigest()
hashes=['32bdd24ceaf24bc1090af8eb46f37bd2419d0e2e3a694f4759c177969c5e0bc8',
        'b7b9cee8c159fb54bcf70871895c0f653dc2293f5f70b29726224d2ce2b482bc']
# Fixed offsets valid only for these exact FITS files.
fields=['ra','dec','z','err','ext','mag','r50','r90','obj','spec']
fits=np.dtype(dict(names=fields,formats=['>f8']*2+['>f4']*6+['>i8']*2,
                   offsets=[0,8,24,28,44,48,100,104,166,174],itemsize=182))
def window(i):
    raw=(local/f'{i+1}.gz').read_bytes()
    assert digest(raw)==hashes[i]
    t=np.frombuffer(gzip.decompress(raw),fits,[300000,361598][i],11520)
    def inside(k,a,b):return (t[k]>=a)&(t[k]<=b)
    return t[inside('ra',150,210)&inside('dec',-5,8)&inside('z',.055,.100)]
start=time.perf_counter()
t=np.concatenate([window(0),window(1)])
rows=len(t)
t=t[np.lexsort((t['spec'],t['err'],t['obj']))]
t=t[np.r_[True,np.diff(t['obj'])!=0]]
assert len(np.unique(t['spec']))==len(t) and np.all(t['err']>0)
z=t['z'].astype(float)
ra,dec=np.deg2rad(t['ra']-180),np.deg2rad(t['dec'])
def gradient(z):return (299792.458/70)/np.sqrt(.3*(1+z)**3+.7)
nodes,weights=np.polynomial.legendre.leggauss(16)
r=z/2*sum(w*gradient(z*(u+1)/2) for u,w in zip(nodes,weights))
p=np.column_stack([r*np.cos(dec)*np.sin(ra),330-r*np.cos(dec)*np.cos(ra),r*np.sin(dec)])
core=(t['dec']>=-3)&(t['dec']<=6)&(z>=.065)&(z<=.09)
cell=np.floor(p/3).astype(int)
keys,group,counts=np.unique(cell,axis=0,return_inverse=True,return_counts=True)
group=group.ravel()
print(rows,len(t),core.sum(),len(keys),p.min(0),p.max(0))
for k in counts.argsort()[-5:]:
    print(keys[k],counts[k],np.median(t['ra'][group==k]),np.median(z[group==k]))
print(t[0],np.percentile(t['r90'],[1,50,99]))
target=int(np.flatnonzero(t['obj']==1237651737906315484)[0])
# Exact observed fields stay separate from rendering attributes.
archive=np.empty(len(t),[(k,t[k].dtype.newbyteorder('<')) for k in fields]+
                 [('core','u1'),('distance','<f8'),('sigma','<f8'),('cell','<i4',3)])
for k in fields:archive[k]=t[k]
archive['core'],archive['distance'],archive['sigma'],archive['cell']=core,r,gradient(z)*t['err'],cell
np.save(local/'window.npy',archive,allow_pickle=False)
# Comoving radius proxy and a compressed display weight from corrected apparent r.
radius=np.clip(t['r90']*r/206265,.004,.035)
light=np.clip(.48*10**(-.24*(t['mag']-t['ext']-17)),.16,2.0).astype(float)
radius[target],light[target]=.018,1.8
assert np.all(np.isfinite(radius+light)) and np.all(t['r90']>0)
near=np.abs((keys[:,0]+.5)*3-p[target,0])<=70
keep=near[group]
def sumcell(x):return np.bincount(group,weights=x)
total=sumcell(light)
centre=np.array([sumcell(col*light)/total for col in p.T]).T
assert np.array_equal(np.floor(centre/3).astype(int),keys)
rms=np.sqrt(sumcell(light*((p-centre[group])**2).sum(1))/total)
assert abs(total.sum()-light.sum())<1e-8 and abs(total[near].sum()-light[keep].sum())<1e-8
assert np.min(np.abs(p[~keep,0]-p[target,0]))>68
# Record layout: identity (two words), relative parsecs, radius, display light, count.
record=np.dtype([('key','<i8'),('p','<f4',3),('radius','<f4'),('light','<f4'),('count','<u4')])
cells=np.empty(len(keys),record)
cells['key']=((keys[:,0]+512)<<20)|((keys[:,1]+512)<<10)|(keys[:,2]+512)
assert np.all(abs(keys)<512) and len(np.unique(cells['key']))==len(keys)
cells['p'],cells['radius'],cells['light'],cells['count']=(centre-p[target])*1e6,rms*1e6,total,counts
ids=np.r_[target,np.flatnonzero(keep&(np.arange(len(t))!=target))]
assert len(np.unique(ids))==keep.sum()==counts[near].sum()
members=np.empty(len(ids),record)
members['key'],members['p']=t['obj'][ids],(p[ids]-p[target])*1e6
members['radius'],members['light'],members['count']=radius[ids]*1e6,light[ids],1
assert len(np.unique(members['key']))==len(ids)
pack=np.array([0x53475731,len(ids),near.sum(),(~near).sum()],'<u4').tobytes()+cells[near].tobytes()+cells[~near].tobytes()+members.tobytes()
(local/'region.bin').write_bytes(pack)
result=dict(inputs=hashes,window=rows,unique=len(t),inner=int(core.sum()),cells=len(keys),resident=len(ids),
            nearCells=int(near.sum()),light=float(light.sum()),residual=float(members['light'].sum(dtype=float)-cells['light'][near].sum(dtype=float)),
            packBytes=len(pack),pack=digest(pack),archive=digest((local/'window.npy').read_bytes()),
            target=str(t['obj'][target]),targetMpc=p[target].tolist())
print(result, time.perf_counter()-start)
(root/'manifest.json').write_text(json.dumps(result,indent=2)+'\n')
