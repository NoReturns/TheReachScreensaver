"""Local-only pack experiments. Reuse read-only calculations from checkpoint 3fa75e3."""
from pathlib import Path
from time import perf_counter
start=perf_counter()
base=Path(__file__).resolve().parent
b=base.parent/'v18-stage04b'
script=(b/'prepare.py').read_text()
def section(a,z):
    return script[script.index(a):script.index(z,script.index(a))]
# Do not run the fixture writers or the quadratic neighbour calculation.
exec(section('from pathlib','near=np.zeros').replace('Path(__file__).resolve().parent','b'))
meta=json.loads((b/'manifest.json').read_text())
for k,v in {**meta['packs'],'context':meta['context']}.items():
    assert digest((b/f'local/{k}.bin').read_bytes())==v['sha256']
exec(section('# Review-only','blob=np.array').split('ctx=np.zeros')[0])
assert len(q)==132702 and len(ck)==52056 and not np.intersect1d(q['obj'],t['obj']).size
def neighbours(x):
    # Exact 5 Mpc sphere using adjacent occupied bins, in batches of source indices.
    keys=np.floor(x/5).astype(int)@[1000000,1000,1]
    order=keys.argsort()
    sk=keys[order]
    out=np.zeros(len(x),int)
    for shift in (np.indices((3,3,3)).reshape(3,-1).T-1)@[1000000,1000,1]:
        lo=np.searchsorted(sk,keys+shift)
        num=np.searchsorted(sk,keys+shift,'right')-lo
        i=np.repeat(np.arange(len(x)),num)
        j=order[np.arange(len(i))+np.repeat(lo-num.cumsum()+num,num)]
        out+=np.bincount(i,weights=(((x[i]-x[j])**2).sum(1)<25),minlength=len(x)).astype(int)
    return out-1
near=neighbours(p)
exec(section('order=np.argsort(r)','paths=json.loads'))
assert digest(members['p'].tobytes())==meta['positionHash']
b=base.parent/'v18-stage04b'
ref=(b/'local/through.bin').read_bytes()[16+len(keys)*56:]
assert members[np.isin(members['key'],np.frombuffer(ref,record)['key'])].tobytes()==ref
local=base/'local'
summary={}
def save(k,x):
    assert np.isfinite(x['p']).all() and np.isfinite(x['light']).all() and np.isfinite(x['rgb']).all()
    data=x.tobytes()
    (local/(k+'.bin')).write_bytes(data)
    summary[k]=dict(rows=len(x),sources=int(x['count'].sum()),bytes=len(data),sha256=digest(data))
save('region',members)
# Retain original environment for controls. Refit the identical estimator on the union.
region=members.copy()
nr=len(region)
near=neighbours(np.vstack((p,pp)))
r=np.r_[r,rr]
t=np.concatenate([t['obj'],q['obj']])
exec(section('order=np.argsort(r)','keys,group'))
region['env']=env[:nr]
save('joint',region)
ctx=np.frombuffer((b/'local/context.bin').read_bytes()[16:],record).copy()
assert np.array_equal(ctx['count'],cn) and np.array_equal(ctx['p'],((cc-p[target])*1e6).astype('f4'))
ctx['env']=s(l2*env[nr:])/lw
save('equal',ctx)
# True members for cells where replacing sources by a centroid loses detail.
detail=np.zeros(len(q),record)
detail['key'],detail['p'],detail['light'],detail['rgb'],detail['env'],detail['count']=q['obj'],(pp-p[target])*1e6,l2,c2,env[nr:],1
gr,Mr,conc,_,_=look(q,rr,zz)
seed=(q['obj'].astype(np.uint64)*np.uint64(11400714819323198485)>>np.uint64(40)).astype(float)/2**24
exec(section('kind=np.where','radius=np.clip'))
detail['type'],detail['radius']=kind,np.clip(q['r90']*rr/206265,.004,.035)*1e6
assert np.isfinite(detail['radius']).all()
save('complete',detail)
built=perf_counter()
poses=json.loads(subprocess.check_output(['node','--input-type=module','-e',
 "import {pose,concepts} from './concepts.js';console.log(JSON.stringify(Array.from({length:240},(_,i)=>pose(concepts.through,2*i+1))))"],cwd=b))
# Enclose every 2 s interval. Cubic spline speed <= max control segment * 5/480.
# Maximum change of a normalized direction is bounded by the chord on its tangent cone.
mid=ck*6+3
reach=np.full(len(ck),np.inf)
keep=np.zeros((3,len(ck)),bool)
f=540/np.tan(np.pi/8)
for frame in poses:
    eye=np.array(frame['eye'])
    delta=.3+140*np.exp(-(frame['t']-1)/11)*(1-np.exp(-1/11))
    ray=eye-frame['look']
    def chord(length):
        return 2*np.sin(.5*np.arcsin((delta+.3)/length))
    rot=chord(np.linalg.norm(ray))+chord(np.linalg.norm(ray[:2]))
    diff=mid-eye
    dist=np.linalg.norm(diff,axis=1)
    error=5.197+delta+rot*dist
    x,y,z=(diff@np.array([frame['right'],frame['up'],-np.array(frame['back'])]).T).T
    h=540/f
    ok=(z>=-error)&(abs(y)<=h*z+error*np.hypot(1,h))
    reach=np.minimum(reach,dist-delta-5.197)
    for i in range(3):
        left,right=((i-1)*1920+np.array([-1152,1152]))/f
        keep[i]|=ok&(x>=left*z-error*np.hypot(1,left))&(x<=right*z+error*np.hypot(1,right))
# Resolve nearby cells wholesale. Test all selected members as the reference.
for label,mask in zip(['left','center','right','wide'],[*keep,keep.any(0)]):
    save(label,ctx[mask])
    save(label+'all',detail[mask[cg]])
    close=reach<100
    save(label+'far',ctx[mask&~close])
    save(label+'near',detail[(mask&close)[cg]])
    assert (mask&close)[cg].sum()+cn[mask&~close].sum()==cn[mask].sum()
summary.update(buildSeconds=built-start,selectSeconds=perf_counter()-built,
               poses=len(poses),minRange=float(reach.min()),multi=int((cn>1).sum()))
(local/'index.json').write_text(json.dumps(summary,indent=2))
print({k:v['rows'] if isinstance(v,dict) else v for k,v in summary.items()})
