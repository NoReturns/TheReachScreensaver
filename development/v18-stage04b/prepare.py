"""Derive Stage 04B scenic packs. Reads Stage 04A local data, never writes there.

Positions, identities, cells and membership are the accepted ones. Only the choice
of individually resident cells and the display attributes are new.
"""
from pathlib import Path
import gzip, hashlib, json, subprocess
import numpy as np

root=Path(__file__).resolve().parent
source=root.parent/'v18-stage04a'
local=root/'local'
digest=lambda b:hashlib.sha256(b).hexdigest()
accepted=json.loads((source/'manifest.json').read_text())
raw=(source/'local/window.npy').read_bytes()
assert digest(raw)==accepted['archive']
t=np.load(source/'local/window.npy',allow_pickle=False)
pack=(source/'local/region.bin').read_bytes()
assert digest(pack)==accepted['pack']
budget=10000

# Additional measured columns from the same pinned tables, joined on objID.
names=['ra','dec','z','err','ext','mag','g','r','r50','r90','obj','spec']
fits=np.dtype(dict(names=names,formats=['>f8']*2+['>f4']*8+['>i8']*2,
                   offsets=[0,8,24,28,44,48,68,76,100,104,166,174],itemsize=182))
def table(i):
    b=(source/f'local/{i+1}.gz').read_bytes()
    assert digest(b)==accepted['inputs'][i]
    return np.frombuffer(gzip.decompress(b),fits,[300000,361598][i],11520)
full=np.concatenate([table(0),table(1)])
full=full[np.lexsort((full['spec'],full['err'],full['obj']))]
full=full[np.r_[True,np.diff(full['obj'])!=0]]
m=full[np.searchsorted(full['obj'],t['obj'])]
for k in ['obj','spec','ra','dec','z','mag']:assert np.array_equal(m[k],t[k])

def positions(ra,dec,r):
    a,d=np.deg2rad(ra-180),np.deg2rad(dec)
    return np.column_stack([r*np.cos(d)*np.sin(a),330-r*np.cos(d)*np.cos(a),r*np.sin(d)])
def look(m,r,z):
    """Photometry to display attributes. The mappings are illustrative."""
    gr=m['g']-m['r']-.379*m['ext']                  # foreground-corrected colour, no K correction
    Mr=m['mag']-m['ext']-5*np.log10(r*(1+z))-25     # no K or evolution correction
    c=m['r90']/m['r50']
    light=np.clip(10**(-.4*(Mr+20.6)),.22,7)   # compressed intrinsic luminosity
    k=np.clip((gr-.40)/(1.04-.40),0,1)[:,None]
    blue,mid,red=np.array([.46,.70,1.]),np.array([1.,.97,.93]),np.array([1.,.66,.34])
    rgb=np.where(k<.5,blue+(mid-blue)*k*2,mid+(red-mid)*(k*2-1))
    return gr,Mr,c,light,rgb
r,z=t['distance'],t['z'].astype(float)
p=positions(t['ra'],t['dec'],r)
gr,Mr,conc,light,rgb=look(m,r,z)
seed=(t['obj'].astype(np.uint64)*np.uint64(11400714819323198485)>>np.uint64(40)).astype(float)/2**24
# Photometric proxy class: concentrated red systems early type, the rest discs.
kind=np.where((conc>2.75)&(gr>.74),0,np.where((conc>2.6)&(gr>.68),1,np.where(seed<.3,3,2)))
kind[(Mr>-20.0)&(gr<.42)]=4
radius=np.clip(t['r90']*r/206265,.004,.035)

# Neighbour contrast within 5 Mpc against the mean for that survey distance.
near=np.zeros(len(t))
for i in range(0,len(t),1500):
    d=((p[i:i+1500,None]-p[None])**2).sum(2)
    near[i:i+1500]=(d<25).sum(1)-1
order=np.argsort(r)
trend=np.convolve(np.pad(near[order],1000,'edge'),np.ones(2001)/2001,'valid')
mean=np.empty(len(t));mean[order]=trend
contrast=near/mean
env=.10+.90*np.clip((contrast-.5)/1.6,0,1)**1.3+.5*np.clip((contrast-2.1)/2.5,0,1)

keys,group,counts=np.unique(t['cell'],axis=0,return_inverse=True,return_counts=True)
group=group.ravel()
assert len(keys)==accepted['cells']
def total(x):return np.bincount(group,weights=x)
weight=total(light)
centre=np.array([total(q*light)/weight for q in p.T]).T
rms=np.sqrt(total(light*((p-centre[group])**2).sum(1))/weight)
cellrgb=np.array([total(q*light)/weight for q in rgb.T]).T
cellenv=total(env*light)/weight
record=np.dtype([('key','<i8'),('p','<f4',3),('radius','<f4'),('light','<f4'),('count','<u4'),
                 ('rgb','<f4',3),('type','<f4'),('env','<f4'),('conc','<f4')])
target=int(np.flatnonzero(t['obj']==int(accepted['target']))[0])
cells=np.zeros(len(keys),record)
cells['key']=((keys[:,0]+512)<<20)|((keys[:,1]+512)<<10)|(keys[:,2]+512)
cells['p'],cells['radius'],cells['light'],cells['count']=(centre-p[target])*1e6,rms*1e6,weight,counts
cells['rgb'],cells['env']=cellrgb,cellenv
members=np.zeros(len(t),record)
members['key'],members['p'],members['radius'],members['light'],members['count']=t['obj'],(p-p[target])*1e6,radius*1e6,light,1
members['rgb'],members['type'],members['env'],members['conc']=rgb,kind,env,conc
# Shared rows must be bitwise the accepted rows.
old=np.dtype([('key','<i8'),('p','<f4',3),('radius','<f4'),('light','<f4'),('count','<u4')])
_,n,a,b=np.frombuffer(pack[:16],'<u4')
was=np.frombuffer(pack[16+32*(a+b):],old)
at=np.searchsorted(t['obj'],was['key'])
assert np.array_equal(members['key'][at],was['key']) and np.array_equal(members['p'][at],was['p'])

paths=json.loads(subprocess.run(['node','--input-type=module','-e',
 "import {concepts,pose} from './concepts.js';const o={};for(const k in concepts){const c=concepts[k];"
 "o[k]={grow:c.style.grow,eye:Array.from({length:c.seconds/4+1},(_,i)=>pose(c,i*4).eye)}};console.log(JSON.stringify(o))"],
 cwd=root,capture_output=True,text=True,check=True).stdout)
result=dict(archive=accepted['archive'],target=accepted['target'],targetMpc=p[target].tolist(),unique=len(t),cells=len(keys),
            light=float(light.sum()),idHash=digest(np.sort(t['obj']).astype('<i8').tobytes()),
            positionHash=digest(members['p'].tobytes()),
            classes={k:int((kind==i).sum()) for i,k in enumerate(['elliptical','lenticular','spiral','barred','irregular'])},
            packs={})
reach=np.maximum(rms,0)
for name,path in paths.items():
    eye=np.array(path['eye'])
    closest=np.full(len(keys),1e9)
    for e in eye:closest=np.minimum(closest,np.sqrt(((centre-e)**2).sum(1)))
    # Largest projected mistake of keeping the cell aggregated along this path.
    disc=np.zeros(len(keys));np.maximum.at(disc,group,radius*path['grow'])
    error=np.maximum(rms,disc)/np.maximum(closest-2.6,.2)
    pick=np.argsort(-error,kind='stable')
    use=pick[np.cumsum(counts[pick])<=budget]
    inside=np.zeros(len(keys),bool);inside[use]=True
    keep=inside[group]
    ids=np.flatnonzero(keep)
    assert counts[inside].sum()==len(ids) and len(ids)+counts[~inside].sum()==len(t)
    assert abs(light[ids].sum()-weight[inside].sum())<1e-7
    head=np.array([0x53475732,len(ids),inside.sum(),(~inside).sum()],'<u4').tobytes()
    blob=head+cells[inside].tobytes()+cells[~inside].tobytes()+members[ids].tobytes()
    (local/f'{name}.bin').write_bytes(blob)
    worst=lambda q:float(np.where(q,np.maximum(rms,disc)/np.maximum(closest,.2),0).max()*1303.7)
    result['packs'][name]=dict(resident=len(ids),residentCells=int(inside.sum()),outerCells=int((~inside).sum()),
        outerSources=int(counts[~inside].sum()),outerMultiple=int((counts[~inside]>1).sum()),
        worstOuterPx1080=worst(~inside),closestMpc=float(closest.min()),bytes=len(blob),sha256=digest(blob))

# Review-only proposal. Observed galaxies outside the accepted window, same tables and
# conventions, aggregated in 6 Mpc cells. Never mixed into the packs above.
q=full[(full['z']>.035)&(full['z']<.13)&(full['ra']>128)&(full['ra']<232)&(full['dec']>-8)&(full['dec']<26)]
q=q[~np.isin(q['obj'],t['obj'])]
nodes,w=np.polynomial.legendre.leggauss(16)
zz=q['z'].astype(float)
rr=zz/2*sum(b*(299792.458/70)/np.sqrt(.3*(1+zz*(a+1)/2)**3+.7) for a,b in zip(nodes,w))
pp=positions(q['ra'],q['dec'],rr)
_,_,_,l2,c2=look(q,rr,zz)
ck,cg,cn=np.unique(np.floor(pp/6).astype(int),axis=0,return_inverse=True,return_counts=True)
cg=cg.ravel();s=lambda x:np.bincount(cg,weights=x)
lw=s(l2);cc=np.array([s(x*l2)/lw for x in pp.T]).T
ctx=np.zeros(len(ck),record)
ctx['key']=((ck[:,0]+512)<<20)|((ck[:,1]+512)<<10)|(ck[:,2]+512)
ctx['p'],ctx['light'],ctx['count']=(cc-p[target])*1e6,lw,cn
ctx['radius']=np.sqrt(s(l2*((pp-cc[cg])**2).sum(1))/lw)*1e6
ctx['rgb'],ctx['env']=np.array([s(x*l2)/lw for x in c2.T]).T,.55
blob=np.array([0x53475743,len(ctx),cn.sum(),0],'<u4').tobytes()+ctx.tobytes()
(local/'context.bin').write_bytes(blob)
result['context']=dict(status='review proposal, off by default',sources=int(cn.sum()),cells=len(ctx),sharedWithWindow=0,bytes=len(blob),sha256=digest(blob))
(root/'manifest.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result,indent=1))
