"""Private Coma membership model. Units Mpc and rest-frame km/s."""
import csv, json, hashlib
from collections import Counter
from pathlib import Path
import numpy as np
import matplotlib.pyplot as plt

C,D=299792.458,96.
origin=(194.9663,27.9682)
def direction(a,d):
    a,d=np.radians([a,d])
    return np.array([np.cos(d)*np.cos(a),np.cos(d)*np.sin(a),np.sin(d)])
pole=direction(*origin)
west=direction(origin[0]-90,0)
north=np.cross(west,pole)
def project(a,d):
    ray=direction(a,d)
    return np.array([west@ray,north@ray,-pole@ray])
def random(key,seed):
    return int(hashlib.sha256(f'{key}/{seed}'.encode()).hexdigest()[:13],16)/2**52

# Veale et al. Table 1 (degrees, K absolute, Re arcsec, ellipticity, PA).
# Harris et al. Table 1 (heliocentric cz and absolute V).
anchors=[(4889,195.0338,27.9770,-26.64,33,.36,80.3,6495,-23.67),
         (4874,194.8988,27.9594,-26.18,32,.09,40.6,7224,-23.43),
         (4839,194.3515,27.4977,-25.85,29.2,.35,65,None,None)]
t=list(csv.DictReader(open('local/aperture.csv')))
a,d,z,g,r,re,e1,e2,n=np.array([[float(row[k]) for row in t] for k in
 'TARGET_RA TARGET_DEC z FLUX_G FLUX_R SHAPE_R SHAPE_E1 SHAPE_E2 SERSIC'.split()])
rays=np.array(list(map(project,a,d)))
R=D*np.linalg.norm(rays[:,:2],axis=1)
limit=D*np.sin(np.radians(1.5))
inside=R<limit
good=inside & np.array([row['quality']=='True' for row in t])
assert len(set(t[i]['TARGETID'] for i in np.where(good)[0]))==good.sum()
sep=np.array([206265*np.linalg.norm(rays-project(x,y),axis=1) for _,x,y,*_ in anchors])
ids=np.where(good&(sep[2]<2))[0]
assert len(ids)==1 and .024<z[ids[0]]<.025
j=ids[0]
print('4839',t[j],sep[2,j])
for k in range(3):
    print('centre',anchors[k][0],np.round(sorted(sep[k,good])[:4],3))
# Conservative exclusion around all three giant envelopes and close ambiguous pairs.
pair=np.zeros(len(t),bool)
candidates=np.where(good&(z>.01)&(z<.036))[0]
for i in candidates:
    delta=206265*np.linalg.norm(rays[candidates]-rays[i],axis=1)
    nearby=candidates[(delta>0)&(delta<np.maximum(2,np.maximum(re[i],re[candidates])*1.5))]
    if len(nearby): pair[i]=True
halo=(sep<np.array([99,96,88])[:,None]).any(axis=0)
usable=good&~pair&~halo&(r>0)&(g>0)&(re>0)&(re<60)
pool=usable&(z>=.015)&(z<.032)
centre=np.median(z[pool])
for _ in range(5):
    v=C*(z-centre)/(1+centre)
    sig=1.4826*np.median(abs(v[pool]))
    centre=np.median(z[pool&(abs(v)<3*sig)])
v=C*(z-centre)/(1+centre)
# Declining conservative inner envelope, not an escape-speed measurement.
cap=2.35*sig/np.sqrt(1+R/2)
member=usable&(abs(v)<cap)
member[j]=True
reason=np.select([member,~good,halo,pair,~usable,v<-3*sig,v>3*sig],
 ['selected','quality','halo','pair','photometry','low','high'],'uncertain')
print('counts',Counter(reason[inside]),'good',good.sum(),'window',sum(good&(z>=.015)&(z<.032)))
print('centre sigma retained',centre,sig,v[member].std(),'sensitivity',[(abs(v[usable])<m*cap[usable]).sum() for m in [.9,1,1.1]])
print('bright',[(round(a[i],5),round(d[i],5),round(v[i]),reason[i]) for i in np.argsort(-r*pool)[:8]])
with open('local/audit.csv','w',newline='') as out:
    writer=csv.writer(out)
    writer.writerow(['id','R','dv','cap','decision'])
    writer.writerows((t[i]['TARGETID'],R[i],v[i],cap[i],reason[i]) for i in np.where(inside)[0])
# Fit projected counts with annular sampling proxy from unrelated spectra.
# Use a larger 3D truncation than the projected aperture if preferred by the fit.
bins=np.linspace(0,limit,11)
hist=lambda mask:np.histogram(R[mask],bins)[0]
count=hist(member)
proxy=hist(good&(z>.05))/np.diff(bins**2)
proxy/=np.average(proxy,weights=np.diff(bins**2))
print('annuli',count,proxy.round(2))
def fit(weight):
    best=(np.inf,)
    x=np.sqrt(np.linspace(bins[:-1]**2,bins[1:]**2,41)[1:]-np.diff(bins**2)/80)
    for edge in limit*np.array([1.,1.15,1.35]):
        h=np.sqrt(edge**2-x**2)
        rad2=x[:,:,None]**2+(h[:,:,None]*(np.arange(80)+.5)/80)**2
        for core in np.geomspace(.015,.8,38):
            for slope in np.arange(.8,2.21,.05):
                expected=((core**2+rad2)**-slope).mean(2)*h
                p=expected.mean(0)*np.diff(bins**2)*weight
                p/=p.sum()
                score=-count@np.log(p)
                if score<best[0]:best=(score,core,slope,edge,p*sum(count))
    return best
_,core,slope,edge,pred=fit(proxy)
print('fit',core,slope,edge,pred.round(1),'uniform',fit(1)[1:4])
rows=[]
for i in np.where(member)[0]:
    key=t[i]['TARGETID']
    e=min(.85,np.hypot(e1[i],e2[i]))
    q=(1-e)/(1+e)
    gr=-2.5*np.log10(g[i]/r[i])
    typ=0 if n[i]>=2.5 or (gr>.65 and q>.5) else (2 if gr<.6 else 1)
    rows.append(dict(key=key,ray=rays[i],flux=r[i],size=re[i],q=q,pa=180-np.degrees(.5*np.arctan2(e2[i],e1[i])),
                     kind=typ,color=gr,name='4839' if i==j else ''))
for name,x,y,K,rad,ell,pa,cz,V in anchors[:2]:
    # Common K-r colour approximation relative to the measured 4839 r flux.
    rows.append(dict(key='NGC'+str(name),name=str(name),ray=project(x,y),flux=r[j]*10**(-.4*(K+25.85)),
                     size=rad,q=1-ell,pa=pa,kind=0,color=.85))
rows.sort(key=lambda row:-row['flux'])
print('types',Counter(row['kind'] for row in rows))
fig,ax=plt.subplots(2,3,figsize=(15,8),layout='constrained')
field=good&(abs(v)<4000)
ax[0,0].scatter(R[field],v[field],s=2,color='silver')
ax[0,0].scatter(R[member],v[member],s=3)
for sign in [-1,1]:ax[0,0].plot(bins,sign*2.35*sig/np.sqrt(1+bins/2),color='tomato')
ax[0,0].set(title='Spectra | grey excluded',xlabel='Projected Mpc',ylabel='Rest velocity km/s')
ax[0,1].stairs(count,bins,label='Selected')
ax[0,1].stairs(pred,bins,label='Projected fit')
ax[0,1].legend()
ax[0,1].set(title='Counts per ring',xlabel='Projected Mpc')
for panel,seed in zip(ax.flat[2:],[0,31,67,103]):
    for row in rows:
        ray=row['ray']
        radius=D*np.linalg.norm(ray[:2])
        s=np.linspace(-1,1,2001)*np.sqrt(edge**2-radius**2)
        pdf=(core**2+radius**2+s*s)**-slope
        cdf=np.cumsum(pdf)-pdf/2
        offset=np.interp(random(row['key'],seed),cdf/pdf.sum(),s) if seed and row['name'] not in ('4874','4889') else 0
        position=ray*(D+offset)+[0,0,D]
        assert np.linalg.norm(np.cross(position-[0,0,D],ray))<1e-12
        row[str(seed)]=position.tolist()
    xyz=np.array([row[str(seed)] for row in rows])
    print(seed,'depth percentiles',np.percentile(xyz[:,2],[5,50,95]),'layers',np.histogram(xyz[:,2],[-5,-.3,.3,5])[0])
    panel.scatter(xyz[:,0],xyz[:,2],s=3,alpha=.6)
    panel.scatter(*xyz[:2,[0,2]].T,s=65,marker='*',color='tomato')
    panel.set(title=f'Model seed {seed}' if seed else 'Control | common distance',xlabel='West Mpc',ylabel='Toward Earth Mpc',ylim=(-3,3))
fig.savefig('media/diagnostics.png',dpi=130)
for row in rows:del row['ray']
Path('local/scene.json').write_text(json.dumps(rows,allow_nan=False))

