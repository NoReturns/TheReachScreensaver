"""Independent pack, position, coverage, still and renderer checks."""
import json,struct
from astropy.cosmology import FlatLambdaCDM
from astropy.coordinates import SkyCoord
from astropy import units as u
from extract import root,local,np,digest

meta=json.loads((root/'manifest.json').read_text())
for name,sha in meta['hashes'].items():assert digest(local/name)==sha
t=np.load(local/'targets.npy')
s=np.load(local/'science.npy')
p=np.load(local/'position.npy')
order=t['TARGETID'].argsort()
original=t[order[np.searchsorted(t['TARGETID'][order],s['TARGETID'])]]
assert original.tobytes()==s.tobytes()
assert len(np.unique(s['TARGETID']))==len(s)==meta['rows']
support,assigned,keep=np.load(local/'support.npy')
ix=(np.floor(s['RA']).astype(int)-200,np.floor(s['DEC']).astype(int)-29)
assert np.all((keep[ix]==1)&(support[ix]>=.75)&(assigned[ix]>=.45))
pack=(local/'field.bin').read_bytes()
ids=np.ndarray(len(s),dtype='<i8',buffer=pack,strides=(56,))
pos=np.ndarray((len(s),3),dtype='<f4',buffer=pack,offset=8,strides=(56,4))
num=np.ndarray(len(s),dtype='<u4',buffer=pack,offset=28,strides=(56,))
assert len(pack)==56*len(s) and np.array_equal(ids,s['TARGETID']) and (num==1).all()
cosmo=FlatLambdaCDM(H0=70,Om0=.3)
sky=SkyCoord(s['RA']*u.deg,s['DEC']*u.deg,distance=cosmo.comoving_distance(s['Z_not4clus']))
origin=SkyCoord(222.945833*u.deg,45.795556*u.deg)
offset=sky.transform_to(origin.skyoffset_frame()).cartesian.xyz.value.T
center=cosmo.comoving_distance(15500/299792.458).value
expected=np.column_stack([offset[:,1],center-offset[:,0],offset[:,2]])
error=np.linalg.norm(expected-p,axis=1).max()
assert error<1e-8 and np.max(np.linalg.norm(expected*1e6-pos,axis=1))<12
# Generous 2-degree caps for possible SV3 contribution, not a completeness mask.
tiles=np.load(local/'tiles.npy')
dirs=SkyCoord(tiles[:,0]*u.deg,tiles[:,1]*u.deg)
grid=SkyCoord(*[x.ravel()*u.deg for x in np.meshgrid(np.arange(200.5,246),np.arange(29.5,63),indexing='ij')])
theta=origin.separation(grid).deg
ne=(origin.position_angle(grid).deg<90)&(theta>=6)&(theta<11.7)
gaps=ne&~keep.ravel().astype(bool)
near=grid.match_to_catalog_sky(dirs)[1].deg<2
# Independent science check under tighter angular cuts.
v=s['Z_not4clus']*299792.458
strict=(sky.separation(origin).deg<6)&(support[ix]>=.85)&(assigned[ix]>=.6)
counts=np.histogram(v[strict],[11000,14000,17000,20000])[0]
assert counts[1]<min(counts[0],counts[2])
checks=json.loads((root/'validation.json').read_text())
assert checks['cost']['points']==[len(s)]*3 and checks['cost']['calls']==[2]*3
stills={}
for name in ['overview','approach','interior','oblique','coverage']:
    file=root/'media'/(name+'.png')
    with file.open('rb') as f:width,height=struct.unpack('>II',f.read(24)[16:24])
    if name!='coverage':
        test=checks['compare']['metrics'][name]
        assert test['repeat'] and max(test['peak'],test['seam'])<=1 and (width,height)==(5760,1080)
    else:assert (width,height)==(1920,1080)
    stills[name]=digest(file)
assert all(not any(item.values()) for item in checks['close']+[checks['compare']['wideCleanup']])
summary=dict(rawRowsMatched=len(s),maxAstropyErrorMpc=float(error),strict=counts.tolist(),
    northeastCells=int(ne.sum()),excluded=int(gaps.sum()),withinTwoDegrees=int((gaps&near).sum()),stills=stills)
(root/'verification.json').write_text(json.dumps(summary,indent=2)+'\n')
print(summary)
