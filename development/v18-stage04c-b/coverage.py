"""Independent of prepare.py. Project every surrounding source at 10 Hz into each guarded slice."""
import json, numpy as np, motion as M
from concurrent.futures import ProcessPoolExecutor
PAD=192;HZ=10
def job(args):
    poses,p,radius=args;hit=np.zeros((3,len(p)),bool);edge=0.
    for eye,_,right,up,back in poses:
        d=p-eye;z=-(d@back);front=np.flatnonzero(z>1e-3);z=z[front];d=d[front]
        x,y=M.F*(d@right)/z,M.F*(d@up)/z
        s=M.F*M.GROW*radius[front]/z+8          # drawn radius plus margin
        v=(abs(y)<=540+s)
        for i in range(3):hit[i,front[v&(x>=(i-1.5)*1920-PAD-s)&(x<=(i-.5)*1920+PAD+s)]]=True
        near=v&(abs(x)<=2880+s)
        if near.any():edge=max(edge,float(s[near].max()-8))
    return hit,edge
def run():
    x=np.fromfile(M.A/'complete.bin',M.record);o=np.array(json.loads((M.here.parent/'v18-stage04b/manifest.json').read_text())['targetMpc'])
    p=x['p'].astype(float)/1e6+o;r=x['radius']/1e6;q=M.path('refined',HZ)
    with ProcessPoolExecutor(8) as ex:parts=list(ex.map(job,[(c,p,r) for c in np.array_split(q,32)]))
    hit=np.any([h for h,_ in parts],axis=0);out=dict(poses=len(q),sources=len(x),largestDrawnRadiusPx=round(max(e for _,e in parts),1))
    for i,k in enumerate(['left','center','right']):
        own=np.fromfile(M.here/f'local/{k}.bin',M.record);assert len(np.unique(own['key']))==len(own)
        at=np.searchsorted(np.sort(x['key']),own['key']);order=np.argsort(x['key'])
        assert x[order[at]].tobytes()==own.tobytes()
        keep=np.isin(x['key'],own['key'])
        out[k]=dict(selected=int(keep.sum()),contributing=int(hit[i].sum()),missing=int((hit[i]&~keep).sum()))
    return out
if __name__=='__main__':print(json.dumps(run(),indent=1))
