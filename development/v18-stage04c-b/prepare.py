"""Select surrounding galaxies for the Stage 04C-B path. Reads 04A, 04B and 04C-A local data, writes only here.

The source union, 6 Mpc cells and cone test are executed from the accepted 04C-A prepare.py.
Only the poses and the two motion bounds change, because those belong to the camera path.
"""
from pathlib import Path
from time import perf_counter
start=perf_counter()
here=Path(__file__).resolve().parent
prior=here.parent/'v18-stage04c-a'
text=(prior/'prepare.py').read_text()
def take(a,z,s=text):
    i=s.index(a);return s[i:s.index(z,i)]
def swap(s,a,z):
    assert s.count(a)==1,a;return s.replace(a,z)
base=prior
exec(take("b=base.parent/'v18-stage04b'",'def neighbours'))
index=json.loads((prior/'local/index.json').read_text())
def rows(k):
    data=(prior/f'local/{k}.bin').read_bytes();assert digest(data)==index[k]['sha256']
    return np.frombuffer(data,np.dtype([('key','<i8'),('p','<f4',3),('radius','<f4'),('light','<f4'),('count','<u4'),
                         ('rgb','<f4',3),('type','<f4'),('env','<f4'),('conc','<f4')]))
region,detail=rows('joint'),rows('complete')
assert np.array_equal(detail['key'],q['obj']) and len(np.unique(np.r_[region['key'],detail['key']]))==153806

import motion
samples=motion.path('refined',1,480)[1::2]
poses=[dict(t=2*i+1,eye=s[0],look=s[1],right=s[2],up=s[3],back=s[4]) for i,s in enumerate(samples)]
r=json.loads(subprocess.run(['node','--no-warnings','--input-type=module','-e',
 "import {readFileSync as r} from 'node:fs';const U=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');"
 "const P=await import(U(r('path.js','utf8').replace('./prior.js',U(r('../v18-stage04b/concepts.js','utf8')))));"
 "console.log(JSON.stringify({...P.reveal,e:P.original.eye,l:P.original.look,s:P.seconds}))"],cwd=here,capture_output=True,text=True,check=True).stdout)
# Largest displacement within 1 s of each midpoint: spline speed bound plus the exact monotone hold change.
seg=lambda c:np.linalg.norm(np.diff(np.array(c),axis=0),axis=1).max()*(len(c)-3)/r['s']
h=lambda t:1/(1+np.exp((t-r['t0'])/r['tau']))
size=lambda v:float(np.linalg.norm(v))
def bound(t):
    change=max(h(t-1)-h(t),h(t)-h(t+1))
    # |d(4h(1-h))| <= 4|dh|.
    return seg(r['e'])+(size(r['eye'])+4*size(r['bow']))*change,seg(r['l'])+size(r['look'])*change
loop=take('# Enclose every 2 s','# Resolve nearby cells')
loop=swap(loop,"delta=.3+140*np.exp(-(frame['t']-1)/11)*(1-np.exp(-1/11))","delta,turn=bound(frame['t'])")
loop=swap(loop,'(delta+.3)/length','(delta+turn)/length')
loop=swap(loop,'    h=540/f\n','    slope=540/f\n').replace('abs(y)<=h*z+error*np.hypot(1,h)','abs(y)<=slope*z+error*np.hypot(1,slope)')
assert 'h*z' not in loop.replace('slope*z','')
picked=perf_counter()
exec(loop)
local=here/'local';local.mkdir(exist_ok=True)
out={}
for k,mask in zip(['left','center','right'],keep):
    x=detail[mask[cg]];data=x.tobytes();(local/f'{k}.bin').write_bytes(data)
    out[k]=dict(rows=len(x),cells=int(mask.sum()),bytes=len(data),sha256=digest(data))
wide=keep.any(0)
out.update(union=dict(rows=int(wide[cg].sum()),cells=int(wide.sum())),reveal={k:r[k] for k in ['t0','tau','eye','look','bow']},
    sourceHashes={k:index[k]['sha256'] for k in ['joint','complete']},
    priorRows={k:index[k+'all']['rows'] for k in ['left','center','right']},loadSeconds=round(picked-start,3),selectSeconds=round(perf_counter()-picked,3))
(local/'index.json').write_text(json.dumps(out,indent=2)+'\n')
print(json.dumps(out,indent=1))
