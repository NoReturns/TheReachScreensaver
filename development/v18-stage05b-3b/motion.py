"""Camera paths from the module the renderer loads, plus projection and passage measurements. Read only."""
import json,subprocess
from pathlib import Path
import numpy as np
here=Path(__file__).resolve().parent
F=540/np.tan(np.pi/8)
JS="""import {readFileSync as r} from 'node:fs'
const U=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64')
const prior=U(r('../v18-stage04b/concepts.js','utf8').replace('export {dot,cross,unit}','export {dot,cross,unit,spline}'))
const P=await import(U(r('path.js','utf8').replace('./prior.js',prior)))
const [hz,list]=JSON.parse(r(0,'utf8'))
console.log(JSON.stringify(list.map(x=>Array.from({length:Math.round(hz*P.seconds)+1},(_,i)=>{const p=P.pose(i/hz,{...P.route,...x});return [...p.eye,...p.look,...p.right,...p.up,...p.back].map(v=>+v.toPrecision(12))}))))"""
def paths(hz,extra=({},)):
    out=subprocess.run(['node','--no-warnings','--input-type=module','-e',JS],cwd=here,input=json.dumps([hz,list(extra)]),capture_output=True,text=True)
    assert not out.returncode,out.stderr
    return np.array(json.loads(out.stdout)).reshape(len(extra),-1,5,3)
def sources():
    rows=json.loads((here.parent/'v18-stage05b-3a/local/scene.json').read_text())
    return np.array([r['67'] for r in rows]),np.array([3*r['size']*96/206265 for r in rows]),np.array([r['kind'] for r in rows])
def project(q,p,r):
    """Screen x, y from the panorama centre (px, y up), accepted radius in px, for every time and galaxy."""
    d=p[None]-q[:,0][:,None]
    x,y,z=((d*q[:,k][:,None]).sum(2) for k in (2,3,4));z=np.where(-z>.004,-z,np.nan)
    return F*x/z,F*y/z,F*r/z,np.linalg.norm(d,axis=2)
def passages(q,p,r,hz,floor=12):
    """Galaxies whose accepted radius passes the floor while any of the disc is on screen."""
    x,y,s,_=project(q,p,r)
    on=(abs(x)<2880+s)&(abs(y)<540+s)&(s>floor)
    v=np.hypot(np.diff(x,axis=0),np.diff(y,axis=0))*hz;v=np.where(on[1:]&on[:-1],v,0)
    size=np.where(on,s,0);out=[]
    for j in np.flatnonzero(size.max(0)>0):
        a,b=size[:,j].argmax(),v[:,j].argmax()
        out.append(dict(i=int(j),px=float(size[a,j]),at=a/hz,speed=float(v[b,j]),speedAt=b/hz,pxThen=float(s[b,j])))
    return sorted(out,key=lambda o:-o['px'])
