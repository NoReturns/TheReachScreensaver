"""Foreground passages and smoothness. Positions are read only. Used for tuning and by verify.py."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
here=Path(__file__).resolve().parent
A=here.parent/'v18-stage04c-a/local'
record=np.dtype([('key','<i8'),('p','<f4',3),('radius','<f4'),('light','<f4'),('count','<u4'),('rgb','<f4',3),('type','<f4'),('env','<f4'),('conc','<f4')])
F=540/np.tan(np.pi/8);GROW=10
JS="""import {readFileSync as r} from 'node:fs'
const U=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64')
const prior=U(r('../v18-stage04b/concepts.js','utf8'))
const P=await import(U(r('path.js','utf8').replace('./prior.js',prior)))
const [which,hz,seconds,extra]=JSON.parse(process.argv[1])
const f=which==='original'?P.originalPose:t=>P.pose(t,{...P.reveal,...extra})
console.log(JSON.stringify(Array.from({length:Math.round(hz*seconds)+1},(_,i)=>{const p=f(i/hz);return [...p.eye,...p.look,...p.right,...p.up,...p.back]})))"""
def path(which='refined',hz=10,seconds=480,extra={}):
    out=subprocess.run(['node','--no-warnings','--input-type=module','-e',JS,json.dumps([which,hz,seconds,extra])],cwd=here,capture_output=True,text=True)
    assert not out.returncode,out.stderr
    return np.array(json.loads(out.stdout)).reshape(-1,5,3)
def sources():
    x=np.concatenate([np.fromfile(A/f'{k}.bin',record) for k in ['joint','complete']])
    o=np.array(json.loads((here.parent/'v18-stage04b/manifest.json').read_text())['targetMpc'])
    return x,x['p'].astype(float)/1e6+o
def passages(poses,x,p,hz,floor=20):
    """Largest drawn radius in px of 1080 and screen speed for every galaxy that resolves strongly."""
    rows={}
    last={}
    for i,(eye,_,right,up,back) in enumerate(poses):
        d=p-eye;near=np.flatnonzero((np.abs(d)<60).all(1))
        d=d[near];z=-(d@back);ok=z>.05;near,d,z=near[ok],d[ok],z[ok]
        sx,sy=F*(d@right)/z,F*(d@up)/z;px=F*GROW*x['radius'][near]/1e6/z
        on=(abs(sx)<2880+px)&(abs(sy)<540+px)&(px>floor)
        now={}
        for j in np.flatnonzero(on):
            k=int(near[j]);now[k]=(sx[j],sy[j],px[j])
            v=np.hypot(sx[j]-last[k][0],sy[j]-last[k][1])*hz if k in last else 0
            g=abs(np.log(px[j]/last[k][2]))*hz if k in last else 0
            r=rows.setdefault(k,dict(first=i/hz,px=0,speed=0,growth=0,range=1e9))
            if px[j]>r['px']:r.update(px=float(px[j]),at=i/hz,x=float(sx[j]),y=float(sy[j]))
            r['speed']=max(r['speed'],float(v));r['growth']=max(r['growth'],float(g));r['last']=i/hz
            r['range']=min(r['range'],float(np.linalg.norm(d[j])))
        last=now
    return sorted(rows.values(),key=lambda r:-r['px'])
if __name__=='__main__':
    x,p=sources()
    for which,extra in json.loads(sys.argv[1]):
        rows=passages(path(which,10,480,extra),x,p,10)
        print(which,extra,len(rows),'over 20 px')
        for r in rows[:9]:print('  ',{k:round(v,1) for k,v in r.items()})
