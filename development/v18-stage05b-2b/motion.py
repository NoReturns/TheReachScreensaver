"""Camera smoothness, foreground passages and angular support along the path. Positions are read only."""
import json,subprocess,sys
from pathlib import Path
import numpy as np
here=Path(__file__).resolve().parent
A=here.parent/'v18-stage05b-2a/local'
F=540/np.tan(np.pi/8);GROW=16;SECONDS=480
JS="""import {readFileSync as r} from 'node:fs'
const U=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64')
const prior=U(r('../v18-stage04b/concepts.js','utf8').replace('export {dot,cross,unit}','export {dot,cross,unit,spline}'))
const P=await import(U(r('path.js','utf8').replace('./prior.js',prior)))
const [hz,list]=JSON.parse(r(0,'utf8'))
console.log(JSON.stringify(list.map(x=>Array.from({length:Math.round(hz*P.seconds)+1},(_,i)=>{const p=P.pose(i/hz,{...P.route,...x});return [...p.eye,...p.look,...p.right,...p.up,...p.back]}))))"""
def paths(hz,extra=({},)):
    out=subprocess.run(['node','--no-warnings','--input-type=module','-e',JS],cwd=here,input=json.dumps([hz,list(extra)]),capture_output=True,text=True)
    assert not out.returncode,out.stderr
    return np.array(json.loads(out.stdout)).reshape(len(extra),-1,5,3)
def sources():
    f=np.fromfile(A/'field.bin','<f4').reshape(-1,14)
    return np.load(A/'position.npy'),f[:,5]/1e6
def project(pose,p):
    eye,_,right,up,back=pose;d=p-eye;z=-(d@back);z=np.where(z>.05,z,np.nan)
    return F*(d@right)/z,F*(d@up)/z,np.linalg.norm(d,axis=1),z
def passages(q,p,r,hz,floor=25):
    """Every galaxy whose drawn radius passes the floor on screen: largest radius and fastest speed, px of a 1080 display."""
    last=None;size=np.zeros(len(p));speed=np.zeros(len(p));when=np.zeros(len(p))
    for i,pose in enumerate(q):
        x,y,_,z=project(pose,p);s=F*GROW*r/z
        on=(abs(x)<2880+s)&(abs(y)<540+s)&(s>floor)
        if last is not None:
            v=np.hypot(x-last[0],y-last[1])*hz;k=on&np.isfinite(v);speed[k]=np.maximum(speed[k],v[k])
        k=on&(s>size);size[k]=s[k];when[k]=i/hz;last=(x,y)
    k=np.flatnonzero(size>0);return [dict(i=int(j),px=float(size[j]),speed=float(speed[j]),t=float(when[j])) for j in k[np.argsort(-size[k])]]
def population(q,p,r,step):
    """Per display: galaxies drawn over 8 px radius, and all in view. Also distances from the camera."""
    out=[]
    for i in range(0,len(q),step):
        x,y,d,z=project(q[i],p);on=(abs(x)<2880)&(abs(y)<540);s=F*GROW*r/z
        e=[-2880,-960,960,2880]
        out.append(dict(i=i,big=np.histogram(x[on&(s>8)],e)[0].tolist(),all=np.histogram(x[on],e)[0].tolist(),
            nearest=float(d[on].min()),within20=int((d<20).sum()),within30=int((d<30).sum())))
    return out
if __name__=='__main__':
    p,r=sources();hz=10;q=paths(hz,[json.loads(a) for a in sys.argv[1:]] or [{}])
    for c in q:
        for o in population(c,p,r,hz*30):print(o)
        for o in passages(c,p,r,hz)[:12]:print({k:round(v,1) for k,v in o.items()})
