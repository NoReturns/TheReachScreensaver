"""Camera search for the composition settings. Scores real projections only; positions are never moved."""
import json,sys
import numpy as np
F=540/np.tan(np.pi/8);W,H=5760,1080
S=json.load(open('local/sheet.json'));M=json.load(open('local/filament.json'))
def load(s):
    if s=='sheet':return [r['key'] for r in S],np.array([r['p'] for r in S]),np.array([r['diameterKpc']*.5*1.57e-3 for r in S]),np.array([r['normal'] or [0,0,1] for r in S])
    R=M['members'];N=[]
    for r in R:   # same published orientation and fixed near side as fixture.js
        a,q=np.deg2rad([r['pa'],r['inc']]);los=np.array([0,0,-1.]);m=np.array([-np.sin(a),np.cos(a),0]);N.append(los*np.cos(q)+np.cross(m,los)*(1 if r['seed']&1 else -1)*np.sin(q))
    return [r['key'] for r in R],np.array([r['p'] for r in R]),np.array([3e-3*r['reKpc'] for r in R]),np.array(N)
def project(P,r,eye,look,up):
    u=lambda v:v/np.linalg.norm(v)
    b=u(np.subtract(eye,look));R=u(np.cross(up,b));U=np.cross(b,R);d=P-eye;z=-d@b;s=F/np.where(z>.005,z,np.nan)
    return W/2+d@R*s,H/2-d@U*s,r*s,np.linalg.norm(d,axis=1)
def gap(x,y,px,m=12):   # smallest clearance between drawn extents
    i=np.where(np.isfinite(x)&(px>m))[0];d=np.hypot(x[i,None]-x[i],y[i,None]-y[i])-(px[i,None]+px[i])*1.15;np.fill_diagonal(d,9e9);return d.min() if len(i)>1 else 9e9
def show(s,c,n=16):
    K,P,r,N=load(s);x,y,px,d=project(P,r,np.array(c['eye'],float),np.array(c['look'],float),np.array(c['up'],float))
    for i in np.argsort(-np.nan_to_num(px)):
        if n and 0<=x[i]<W and 0<=y[i]<H:n-=1;print(f'  {K[i]:12s} x{x[i]:5.0f} y{y[i]:5.0f} r{px[i]*c.get("grow",1):6.1f} d{d[i]:6.2f}')
rng=np.random.default_rng(7)
def run(kind,N=200000,keep=3):
    s='sheet' if kind[0]=='a' else 'filament';K,P,r,No=load(s);I={k:i for i,k in enumerate(K)};best=[]
    annulus=[i for i,q in enumerate(S) if 'annulus12' in q['sets']];thin=[i for i,q in enumerate(S) if abs(q['p'][2])<=1 and q['giant']]
    for _ in range(N):
        g=1;up=np.array([0,0,1.])
        if kind=='a1':
            a,b,m=I['Andromeda'],I['M33'],I['Milky Way'];dirn=rng.normal(size=3);dirn/=np.linalg.norm(dirn)
            eye=P[[a,b][rng.integers(2)]]+dirn*rng.uniform(.1,.35);look=P[a]*(w:=rng.uniform(.2,1))+P[m]*(1-w)+rng.normal(0,.08,3)
        if kind=='a2':
            g=4;az=rng.uniform(0,2*np.pi);q=rng.uniform(3.5,7);eye=np.array([.362+q*np.cos(az),.718+q*np.sin(az),rng.choice([-1,1])*rng.uniform(1.2,4.5)]);look=np.array([.362-rng.uniform(-1,2)*np.cos(az),.718-rng.uniform(-1,2)*np.sin(az),0])
        if kind=='a3':
            g=4;az=rng.uniform(0,2*np.pi);q=rng.uniform(3,7);eye=np.array([.362+q*np.cos(az),.718+q*np.sin(az),rng.uniform(-.12,.12)]);look=np.array([.362+rng.normal(0,1.2),.718+rng.normal(0,1.2),eye[2]])
        if kind=='b1':
            g=2.;A=np.array(M['geometry']['axis']);e=rng.choice([-1,1]);end=P[np.argmax(P@A*e)];eye=end+A*e*rng.uniform(.04,.25)+rng.normal(0,.07,3);look=-A*e*rng.uniform(.2,1)+rng.normal(0,.06,3);up=rng.normal(size=3)
        if kind=='b2':
            g=3;t=rng.uniform(0,2*np.pi);A=np.array(M['geometry']['axis']);B=np.array([-A[1],A[0],0]);v=np.cos(t)*B+np.sin(t)*np.array([0,0,1]);eye=v*rng.uniform(.3,.75)+A*rng.uniform(-.75,.75);look=A*rng.uniform(-.4,.4);up=np.cross(A,eye-look)*-1;up=np.cross(eye-look,A);up=up/np.linalg.norm(up)+rng.normal(0,.12)*A
        if kind=='b3':
            c=I['HI-06'];d=rng.normal(size=3);d/=np.linalg.norm(d);eye=P[c]+d*rng.uniform(.09,.16);look=P[c]+(P.mean(0)-P[c])*rng.uniform(.2,1)+rng.normal(0,.08,3);up=rng.normal(size=3)
        x,y,px,d=project(P,r,eye,look,up);px=px*g;vis=(x>=0)&(x<W)&(y>=0)&(y<H)
        if np.nanmax(np.where(np.abs(x-W/2)<W/2+px,px,0))>(250 if kind!='a2' else 200) or gap(x,y,px,dict(a2=70,b1=45).get(kind,12))<0:continue
        third=lambda i:int(x[i]//1920);edge=lambda i:min(x[i],W-x[i],abs(x[i]-1920),abs(x[i]-3840));full=lambda i:px[i]*1.3<y[i]<H-px[i]*1.3
        if kind=='a1':
            if abs(x[a]-x[b])<900 or not(vis[[a,b,m]].all() and full(a) and full(b) and px[a]>110 and px[b]>45):continue
            ang=abs(np.dot(No[a],(P[a]-eye)/d[a]));am=abs(np.dot(No[m],(P[m]-eye)/d[m]))
            v=1.6*min(px[a],210)/200+min(px[b],130)/120+min(px[m],60)/50-abs(y[a]-480)/500-abs(y[b]-560)/700-abs(y[m]-540)/900+.08*vis[annulus].sum()+.5*(len({third(a),third(b),third(m)})-1)+1.2*(.3<ang<.8)+.5*(am>.35)+min(0,(min(edge(a)-px[a],edge(b)-px[b]))/100)
        if kind=='a2':
            n=vis[annulus]&(y[annulus]>60)&(y[annulus]<H-60);X=x[annulus][n]
            if n.sum()<12:continue
            hist=np.histogram(X,6,(0,W))[0];v=n.sum()+np.ptp(X)/1500+(hist>0).sum()*.5+.02*np.sort(px[annulus][n])[-3:].sum()+np.std(y[annulus][n])/120
        if kind=='a3':
            n=vis[thin]&(d[thin]<14)
            if n.sum()<13:continue
            hist=np.histogram(x[thin][n],9,(0,W))[0];hi=vis&(np.abs(y-540)>330);v=n.sum()*.4+(hist>0).sum()+.02*np.sort(px[thin][n])[-4:].sum()-.35*hi.sum()-np.std(y[thin][n])/60
        if kind=='b1':
            k=np.argsort(d);n=vis.sum()
            if n<12 or not all(full(i) for i in k[:2]):continue
            
            if px[I['HI-01']]>110 and vis[I['HI-01']] or px[k[0]]<90:continue
            face=np.abs(((P-eye)/d[:,None]*No).sum(1));R=np.hypot(x-W/2,(y-540));far=R[k[-5:]];v=n+.012*np.sort(px)[-4:].sum()+1.5*(I[K[k[0]]]+1 in(2,6,8,11,12,13,14))-np.abs(y[k[:4]]-540).mean()/400+2*face[k[:3]].mean()+1.5*len({int(q//1920) for q in x[k[:6]]})+.6*(px[k[1]]>60)+.6*(px[k[2]]>40)+np.std(x[k[:5]])/400-far.mean()/300
        if kind=='b2':
            if vis.sum()<14 or not all(full(i) and 120<x[i]<W-120 for i in np.where(px>30)[0]):continue
            hist=np.histogram(x,9,(0,W))[0];v=(hist>0).sum()+.015*np.sort(px)[-5:].sum()+np.ptp(x)/1200-np.std(y-np.polyval(np.polyfit(x,y,1),x))/110
        if kind=='b3':
            if not(vis[c] and px[c]>130 and full(c)) or edge(c)<px[c]:continue
            hist=np.histogram(x[vis],6,(0,W))[0];v=vis.sum()*.5+(hist>0).sum()*.6+.02*np.sort(px[vis])[-6:-1].sum()-abs(y[c]-540)/400+.8*((x[vis]<x[c]-300).sum()>2)+.8*((x[vis]>x[c]+300).sum()>2);face=np.abs(((P-eye)/d[:,None]*No).sum(1));v+=3*min(face[c],.7)+1.5*min(face[I['HI-07']],.7)*(px[I['HI-07']]>60)*vis[I['HI-07']]+1.5*min(face[I['HI-08']],.7)*(px[I['HI-08']]>40)*vis[I['HI-08']]-abs(x[c]-W/2)/4000
        best.append((float(v),dict(eye=eye.round(4).tolist(),look=look.round(4).tolist(),up=(up/np.linalg.norm(up)).round(4).tolist(),grow=g)))
    best.sort(key=lambda b:-b[0]);out=[]
    for v,c in best:   # distinct viewpoints only
        if all(np.linalg.norm(np.subtract(c['eye'],o['eye']))>(.08 if kind in('a1','b1','b3') else .3 if kind=='b2' else 1.5) for _,o in out):out.append((v,c))
        if len(out)==keep:break
    for v,c in out:print(kind,round(v,2),json.dumps(c));show(s,c)
if __name__=='__main__':
    for k in sys.argv[1:]:run(k)
