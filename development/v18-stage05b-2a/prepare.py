"""Deterministic Boötes science and all-individual display pack. Run after extract.py."""
import json, csv
from scipy.ndimage import label
from scipy.spatial import cKDTree
from extract import root,local,cache,digest,np

assert digest(local/'targets.npy')=='dabab3d5a44b9d34859d5199ba75deb8c828cbbef0d4792c8f2ba4e0ac9dae50'
assert digest(local/'random.npy')=='a30fc0c13eedea3c9b582c5cfa87903f318bb39ed975a9b576e957c9b9f71e29'
t=np.load(local/'targets.npy')
rand=np.load(local/'random.npy')
assert len(np.unique(t['TARGETID']))==len(t)
C=299792.458
a0,d0,z0=222.945833,45.795556,15500/C
def distance(z):
    nodes,w=np.polynomial.legendre.leggauss(16)
    return C/70*z/2*sum(b/np.sqrt(.3*(1+z*(1+u)/2)**3+.7) for u,b in zip(nodes,w))
def unit(a,d):
    a,d=np.deg2rad(a),np.deg2rad(d)
    return np.stack([np.cos(d)*np.cos(a),np.cos(d)*np.sin(a),np.sin(d)],axis=-1)
axis=unit(a0,d0)
east=unit(a0+90,0)
basis=np.array([east,-axis,np.cross(axis,east)])
assert np.allclose(basis@basis.T,np.eye(3)) and np.linalg.det(basis)>0
def angles(a,d):
    return np.rad2deg(np.arccos(np.clip(unit(a,d)@axis,-1,1)))
def index(a,d):
    return a.astype(int)-200,d.astype(int)-29
def grid(table):
    return np.histogram2d(table['RA'],table['DEC'],[np.arange(200,247),np.arange(29,64)])[0]
area=np.diff(np.sin(np.deg2rad(np.arange(29,64))))*180/np.pi
support=grid(rand)/2500/area
total=grid(t)
assigned=grid(t[t['LOCATION_ASSIGNED']])/np.maximum(1,total)
a,d,z=t['RA'],t['DEC'],t['Z_not4clus']
ix=index(a,d)
# Define angular support before looking at redshift counts. Retain one connected region.
groups,n=label((support>=.75)&(assigned>=.45)&(total>=100))
center=groups[int(a0)-200,int(d0)-29]
assert center
mask=groups==center
quality=(t['LOCATION_ASSIGNED']&t['GOODHARDLOC']&t['GOODPRI']&(t['ZWARN']==0)&
    (t['SPECTYPE']=='GALAXY')&(t['DELTACHI2']>40)&(t['COADD_FIBERSTATUS']==0)&
    (t['TSNR2_BGS']>1000)&(t['ZERR']>0)&np.isfinite(t['ZERR'])&(z>=.03)&(z<.08))
q=np.sort(t[quality&mask[ix]],order='TARGETID')
def absolute(q):
    z=q['Z_not4clus']
    return 22.5-2.5*np.log10(q['FLUX_R']/q['MW_TRANSMISSION_R'])-25-5*np.log10(distance(z)*(1+z))
M=absolute(q)
rows=q[M<=-18.5]
# Suppress ambiguous close pairs, never silently pick a physical identity.
def pairs(rows):
    ids=cKDTree(unit(rows['RA'],rows['DEC'])).query_pairs(np.deg2rad(2/3600),output_type='ndarray')
    return ids[np.abs(np.diff(rows['Z_not4clus'][ids],axis=1).ravel())<.001]
ambiguous=pairs(rows)
rows=np.delete(rows,np.unique(ambiguous),axis=0)
assert not len(pairs(rows))
v=rows['Z_not4clus']
r=distance(v)
p=(unit(rows['RA'],rows['DEC'])*r[:,None]-distance(z0)*axis)@basis.T
s=np.linalg.norm(p,axis=1)
np.save(local/'science.npy',rows,allow_pickle=False)
np.save(local/'position.npy',p,allow_pickle=False)
np.save(local/'support.npy',np.stack([support,assigned,mask]),allow_pickle=False)
# Independent radial check, using fixed angular support and exact conical volumes.
edges=np.array([11000,14000,17000,20000])
def radial(q):
    return np.histogram(q['Z_not4clus'][angles(q['RA'],q['DEC'])<6]*C,edges)[0].tolist()
theta=angles(rand['RA'],rand['DEC'])
used=mask[index(rand['RA'],rand['DEC'])]
omega=(used&(theta<6)).sum()/2500*(np.pi/180)**2
volume=omega*np.diff(distance(edges/C)**3)/3
density=np.array(radial(rows))/volume
assert density[1]<min(density[0],density[2])
sectors={}
az=np.rad2deg(np.arctan2(unit(rand['RA'],rand['DEC'])@east,unit(rand['RA'],rand['DEC'])@basis[2]))%360
for k,name in enumerate(['NE','SE','SW','NW']):
    sectors[name]=[]
    for lo,hi in [(0,6),(6,11.7),(11.7,15)]:
        select=(theta>=lo)&(theta<hi)&(az>=k*90)&(az<(k+1)*90)
        expected=2500*np.pi/2*(np.cos(np.deg2rad(lo))-np.cos(np.deg2rad(hi)))*(180/np.pi)**2
        sectors[name].append([round(select.sum()/expected,3),round((used&select).sum()/expected,3)])
# Project SV3 bright tile centres onto the main mask. These are not additional randoms.
tiles=[]
with (cache/'tiles.csv').open() as f:
    for line in csv.DictReader(f):
        x,y=float(line['TILERA']),float(line['TILEDEC'])
        if line['SURVEY']=='sv3' and line['PROGRAM']=='bright' and 200<=x<246 and 29<=y<63:
            tiles.append((x,y))
np.save(local/'tiles.npy',np.array(tiles))
# Reuse 04B colour and luminosity transfer, without local-density gain.
flux=rows['FLUX_R']/rows['MW_TRANSMISSION_R']
g=rows['FLUX_G']/rows['MW_TRANSMISSION_G']
gr=-2.5*np.log10(np.where(g>0,g/flux,1))
gr[g<=0]=.72
k=np.clip((gr-.4)/.64,0,1)[:,None]
blue,mid,red=np.array([.46,.70,1.]),np.array([1.,.97,.93]),np.array([1.,.66,.34])
rgb=np.where(k<.5,blue+(mid-blue)*k*2,mid+(red-mid)*(k*2-1))
pack=np.zeros(len(rows),[('id','<i8'),('p','<f4',3),('radius','<f4'),('light','<f4'),('count','<u4'),
                        ('rgb','<f4',3),('type','<f4'),('env','<f4'),('unused','<f4')])
pack['id'],pack['p'],pack['rgb']=rows['TARGETID'],p*1e6,rgb
pack['radius']=np.clip(rows['SHAPE_R']*r*2.5/206265,.004,.035)*1e6
pack['light']=np.clip(10**(-.4*(absolute(rows)+20.6)),.22,7)
pack['count']=pack['env']=1
pack['type']=np.where(gr>.78,0,np.where(gr<.42,4,2))
assert pack.itemsize==56 and np.array_equal(pack['id'],rows['TARGETID'])
assert np.all(np.diff(pack['id'])>0) and np.isfinite(pack.view('<f4').reshape(-1,14)[:,2:]).all()
err=np.linalg.norm(pack['p'].astype(float)-p*1e6,axis=1)
assert err.max()<12
pack.tofile(local/'field.bin')
meta=dict(targetMpc=[0,0,0],target=None,rows=len(rows),bytes=pack.nbytes,
    centreMpc=distance(z0),axisDistances=distance(np.array([12400,15500,18600])/C).tolist(),
    cells=int(mask.sum()),supportedDeg2=float((mask*area*support).sum()),sectors=sectors,
    uniqueParent=len(t),quality=int(quality.sum()),corridor=len(q),ambiguousPairs=len(ambiguous),
    inner=int((s<22.14).sum()),inside=int((s<62*50/70).sum()),far=int((p[:,1]<-45).sum()),
    minMax=[p.min(0).tolist(),p.max(0).tolist()],raw=radial(q),selected=radial(rows),
    brighter=radial(rows[absolute(rows)<-19.5]),volume=volume.tolist(),perMpc3=density.tolist(),
    missingG=int((g<=0).sum()),maxPc=float(err.max()),sv3Tiles=len(tiles),
    hashes={file:digest(local/file) for file in ['science.npy','position.npy','field.bin','support.npy','tiles.npy']})
(root/'manifest.json').write_text(json.dumps(meta,indent=2)+'\n')
print(meta)
