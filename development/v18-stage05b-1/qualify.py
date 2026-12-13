"""Offline aggregate diagnostics only. Pass the directory of DR1 FITS files."""
from pathlib import Path
import sys, json, hashlib, gzip
import numpy as np
from astropy.io import fits
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter, maximum_filter

root = Path(__file__).resolve().parent.parent
cache = Path(sys.argv[1])
def digest(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f, 'sha256').hexdigest()

def read(name, sha, columns):
    path = cache / name
    assert digest(path) == sha
    with fits.open(path) as hd:
        t = hd[1].data
        print(name, len(t))
        # Keep only the northern study fields, in memory.
        parts = []
        for start in range(0,len(t),200000):
            a = t[start:start+200000]
            mask = box(a['RA'],a['DEC'],128,250,-8,63)
            parts.append(np.rec.fromarrays([a[k][mask] for k in columns.split()],names=columns.split()))
        return np.concatenate(parts)

def box(x,y,l,r,b,t):
    return (x>=l)&(x<r)&(y>=b)&(y<t)

def dist(z):
    z = np.asarray(z,dtype=float)
    nodes,weights = np.polynomial.legendre.leggauss(16)
    return 299792.458/70*z/2*sum(w/np.sqrt(.3*(1+z*(1+u)/2)**3+.7) for u,w in zip(nodes,weights))

def xyz(a,d):
    a,d = np.deg2rad(a),np.deg2rad(d)
    return np.column_stack([np.cos(d)*np.cos(a),np.cos(d)*np.sin(a),np.sin(d)])

def angle(a,d,x,y):
    return np.rad2deg(2*np.arcsin(np.linalg.norm(xyz(a,d)-xyz(x,y),axis=1)/2))

def accepted():
    src = root/'v18-stage04a'
    info = json.loads((src/'manifest.json').read_text())
    assert digest(src/'local/window.npy') == info['archive']
    window = np.load(src/'local/window.npy')
    # Read the two private DR8 tables using the verified 04A schema.
    dt = np.dtype(dict(names=['ra','dec','z','err','obj','spec'],
        formats=['>f8','>f8','>f4','>f4','>i8','>i8'],offsets=[0,8,24,28,166,174],itemsize=182))
    parts = []
    for i,n in enumerate([300000,361598]):
        path = src/f'local/{i+1}.gz'
        assert digest(path)==info['inputs'][i]
        parts.append(np.frombuffer(gzip.decompress(path.read_bytes()),dt,n,11520))
    t = np.concatenate(parts)
    t = t[np.lexsort((t['spec'],t['err'],t['obj']))]
    t = t[np.r_[True,np.diff(t['obj'])!=0]]
    local = root/'v18-stage04c-b/local'
    meta = json.loads((local/'index.json').read_text())
    ids = []
    for side in ('left','center','right'):
        path = local/(side+'.bin')
        assert digest(path)==meta[side]['sha256']
        ids.append(np.fromfile(path,dtype=[('id','<i8'),('rest','V48')])['id'])
    ids = np.unique(np.concatenate(ids))
    context = t[np.isin(t['obj'],ids)]
    assert len(context)==len(ids)==81419 and len(window)==21104
    assert not np.intersect1d(window['obj'],ids).size
    return window,context,t

def sv3():
    for line in Path(__file__).with_name('redrock.sha256').read_text().splitlines():
        sha,name = line.split()
        assert digest(cache/name)==sha
    parts = []
    paths = sorted(cache.glob('redrock-sv3-bright-*.fits'))
    assert len(paths)==27
    print('SV3 bright files', [int(q.stem.split('-')[-1]) for q in paths])
    for path in paths+[cache/'redrock-sv3-dark-10379.fits']:
        with fits.open(path) as h:
            r,f = h['REDSHIFTS'].data,h['FIBERMAP'].data
            assert np.array_equal(r['TARGETID'],f['TARGETID'])
            quality = ((r['ZWARN']==0)&(r['DELTACHI2']>40)&(f['OBJTYPE']=='TGT')&
                       (f['COADD_FIBERSTATUS']==0)&(r['SPECTYPE']=='GALAXY')&(r['ZERR']>0))
            parts.append(np.rec.fromarrays([f['TARGET_RA'],f['TARGET_DEC'],r['Z'],r['TARGETID'],quality,
                f['FLUX_R']],names='ra,dec,z,id,good,flux'))
    t = np.concatenate(parts[:-1])
    for name,a,d in [('4889',195.0338,27.9770),('4874',194.8988,27.9594),('4839',194.3515,27.4977)]:
        for label,u in [('bright',t),('dark central pixel',parts[-1])][:1 if name=='4839' else 2]:
            sep = angle(u['ra'],u['dec'],a,d)*3600
            print(name,label,'nearest arcsec all/good',round(sep.min(),2),round(sep[u['good']].min(),2))
    t = t[box(t['ra'],t['dec'],192.9,196.9,25.96,29.96)&t['good']]
    assert len(np.unique(t['id']))==len(t)
    r = angle(t['ra'],t['dec'],194.9,27.96)
    print('SV3 bright program 4deg good',len(t))
    for low,high in [(0,.5),(.5,1),(1,1.5),(1.5,2)]:
        m = (r>=low)&(r<high)
        c = m&(t['z']>=.015)&(t['z']<.032)
        print('annulus',low,high,'all, slice, raw r<19.5, raw r<14',m.sum(),c.sum(),(t['flux'][c]>10**1.2).sum(),(t['flux'][c]>10**3.4).sum())
    for other in ['sv1-dark','sv3-backup']:
        with fits.open(cache/f'redrock-{other}-10379.fits') as h:
            u = h['FIBERMAP'].data
            print(other,'4889,4874 arcsec', [float(round(3600*angle(u['TARGET_RA'],u['TARGET_DEC'],a,d).min(),2))
                for a,d in [(195.0338,27.9770),(194.8988,27.9594)]])
    return t

w,context,sd = accepted()
sv = sv3()
data = read('BGS_BRIGHT_full.dat.fits','0f3988b7556f3b5b5c70c86469161c80608c70a67b329e3c47b1fe247868b1e2',
    'RA DEC NTILE TARGETID LOCATION_ASSIGNED Z_not4clus ZERR ZWARN SPECTYPE DELTACHI2 COADD_FIBERSTATUS TSNR2_BGS FLUX_R MW_TRANSMISSION_R GOODHARDLOC GOODPRI')
a,d,z = data['RA'],data['DEC'],data['Z_not4clus']
assigned = data['LOCATION_ASSIGNED']
good = (assigned & data['GOODHARDLOC'] & data['GOODPRI'] & (data['ZWARN']==0) &
        (data['SPECTYPE']=='GALAXY') & (data['DELTACHI2']>40) & (data['COADD_FIBERSTATUS']==0) &
        (data['TSNR2_BGS']>1000) & (data['ZERR']>0) & (z>0)&(z<1))
assert len(np.unique(data['TARGETID']))==len(data)
print('unique targets in parent',len(a),'SV3 good ID overlap',np.isin(sv['id'],data['TARGETID'][good]).sum())
mag = 22.5-2.5*np.log10(data['FLUX_R']/data['MW_TRANSMISSION_R'])
fields = dict(sloan=(150,210,-5,8,.055,.1),inner=(150,210,-3,6,.065,.09),
    core=(195,212,-3,8,.07,.09),wide=(128,232,-8,26,.035,.13),
    bootes=(205,245,28,62,.035,.07),coma=(180,210,16,40,.015,.035),
    central=(193.5,196.5,26.5,29.5,.015,.032))
for name,(l,h,b,t,lo,hi) in fields.items():
    m = box(a,d,l,h,b,t)
    c = m&good&(z>=lo)&(z<hi)
    print(name,'target assigned good slice singleTile bright<15 thirds',m.sum(),assigned[m].sum(),good[m].sum(),c.sum(),
          (data['NTILE'][m]==1).sum(),(mag[c]<15).sum(),np.histogram(z[c],np.linspace(lo,hi,4))[0])

# Same-ray redshift controls and radial shells.
a0,d0,z0 = 222.945833,45.795556,15500/299792.458
def void(x,y,v,bright,label):
    theta = np.deg2rad(angle(x,y,a0,d0))
    r = dist(v)
    for radius in (62*50/70,63*50/70):
        s = np.hypot(r*np.sin(theta),r*np.cos(theta)-dist(z0))/radius
        print(label,round(radius,2),'shells',np.histogram(s,[0,.5,1,1.25,1.5])[0])
    for deg in (6,11):
        for m in [theta<np.deg2rad(deg),(theta<np.deg2rad(deg))&bright][:1 if label=='DR8' else 2]:
            print(label,deg,'velocity slices',np.histogram(v[m]*299792.458,[8000,11000,14000,17000,20000,23000])[0])
void(a[good],d[good],z[good],mag[good]<17.5,'Iron')
void(sd['ra'],sd['dec'],sd['z'],np.ones(len(sd),bool),'DR8')

rand = read('BGS_BRIGHT_0_full.ran.fits','bb5b43d8982b91a89fb790f57dbd4e06cc9cf0fa1212884185eb0fc256d865f2',
    'RA DEC NTILE FRAC_TLOBS_TILES')
x,y = rand['RA'],rand['DEC']
def area(l,h,b,t):
    return (h-l)*np.rad2deg(np.sin(np.deg2rad(t))-np.sin(np.deg2rad(b)))

def footprint(l,h,b,t):
    edges = [np.arange(l,h+1),np.arange(b,t+1)]
    count = np.histogram2d(x,y,bins=edges)[0]
    frac = count/(2500*area(0,1,edges[1][:-1],edges[1][1:]))
    print('mask: area fraction, empty/<50%, bins, worst RA strip',round(count.sum()/2500/area(l,h,b,t),3),
          (count==0).sum(),(frac<.5).sum(),count.size,l+frac.mean(1).argmin())
    return frac

for name,(l,h,b,t,lo,hi) in fields.items():
    print(name,end=' ')
    coverage = footprint(l,h,b,t)
    if name=='wide':
        grid = coverage
        print('tile mask mean by RA bands',np.round(grid.reshape(13,8,-1).mean((1,2)),2))

def at(x,y):
    return grid[np.floor(x-128).astype(int),np.floor(y+8).astype(int)]

# Match the same observed objects, then test concentrations independently of identity.
ref = good&(a>=128)&(a<232)&(d>=-8)&(d<26)&(z>.035)&(z<.13)
tree = cKDTree(xyz(a[ref],d[ref]))
for label,t in [('04A',w),('04C-B context',context)]:
    sep,idx = tree.query(xyz(t['ra'],t['dec']))
    matched = (sep<np.deg2rad(2/3600))&(abs(z[ref][idx]-t['z'])<.001)
    cov = at(t['ra'],t['dec'])
    print(label,'empty, below half, matched, distinct', (cov==0).sum(),(cov<.5).sum(),matched.sum(),len(np.unique(idx[matched])))
    if label=='04A':
        print('04A DR8 corrected r<15 matched/total', matched[t['mag']-t['ext']<15].sum(),(t['mag']-t['ext']<15).sum())
        print('04A target matched',matched[t['obj']==1237651737906315484])
    for lo,hi in [(128,150),(150,165),(165,180),(180,195),(195,210),(210,232)]:
        m = (t['ra']>=lo)&(t['ra']<hi)
        if m.any():print(lo,hi,m.sum(),(cov[m]<.5).sum(),matched[m].sum())

def points(a,d,z):
    return xyz(a,d)*dist(z.astype(float))[:,None]
def compare(t,mask):
    base = points(t['ra'],t['dec'],t['z'])
    test = points(a[mask],d[mask],z[mask])
    search = cKDTree(test)
    nearest = search.query(base)[0]
    for rad in (3,6,10):
        print('within',rad,(nearest<=rad).sum(),len(base))
    if t is not w:return
    # Smooth on a common Cartesian grid. Locate independent peaks of the SDSS field.
    bins = [np.arange(-432,-168,4),np.arange(-224,228,4),np.arange(-44,72,4)]
    smooth = lambda pts: gaussian_filter(np.histogramdd(pts,bins=bins)[0],1.5)
    s,e = smooth(base),smooth(test)
    print('smoothed correlation including edges',np.corrcoef(s.ravel(),e.ravel())[0,1])
    occupied = s>.1
    print('smoothed correlation SDSS >0.1',np.corrcoef(s[occupied],e[occupied])[0,1])
    maxima = np.argwhere((s==maximum_filter(s,7))&(s>0))
    for i in sorted(maxima,key=lambda i:-s[tuple(i)])[:10]:
        v = np.array([b[k]+2 for b,k in zip(bins,i)])
        p = np.linalg.norm(base-v,axis=1)<10
        print('peak RA Dec z N04A Niron',round(np.median(t['ra'][p]),2),round(np.median(t['dec'][p]),2),
              round(float(np.median(t['z'][p])),4),p.sum(),len(search.query_ball_point(v,10)))
compare(w,good&box(a,d,150,210,-5,8)&(z>=.055)&(z<.1))
compare(context,ref)

# Randoms measure angular support. Compare adjacent redshift bins on identical rays
# and different directions at fixed redshift, allowing for local fiber assignment.
def radial(x,y):
    return angle(x,y,a0,d0)
tr,td = radial(x,y),radial(a,d)
for lo,hi in [(0,6),(6,11.7),(11.7,15),(15,17)]:
    j = (tr>=lo)&(tr<hi)
    k = (td>=lo)&(td<hi)
    solid = 2*np.pi*(np.cos(np.deg2rad(lo))-np.cos(np.deg2rad(hi)))*(180/np.pi)**2
    print('Bootes annulus',lo,hi,'support, assigned fraction, slice, per effective deg2')
    count = np.histogram(z[k&good]*299792.458,[11000,14000,17000,20000])[0]
    print(round(j.sum()/2500/solid,3),round(assigned[k].mean(),3),count,
          np.round(count/(j.sum()/2500*assigned[k].mean()),2))
r = angle(x,y,194.9,27.96)
q = angle(a,d,194.9,27.96)
for r0 in (0,1,2,3,5,8):
    r1 = {0:1,1:2,2:3,3:5,5:8,8:12}[r0]
    m = (q>=r0)&(q<r1)
    print('Coma deg',r0,r1,'main area, slice',round(((r>=r0)&(r<r1)).sum()/2500,2),
          (m&good&(z>=.015)&(z<.035)).sum())

for label,u,v,rad in [('ridge',184.55,4.46,1.5),('subsidiary',178.18,5.04,1.5),
                     ('weak',188.38,6.49,1.5),('A1367',176.15,19.73,2)]:
    m = angle(a,d,u,v)<rad
    area0 = (angle(x,y,u,v)<rad).sum()/2500
    print(label,'area, assigned, Coma-z',round(area0,2),round(assigned[m].mean(),2),
          (m&good&(z>.015)&(z<.035)).sum())
# Cross-check angular holes on the same 1-degree grid within the central cone.
gx,gy = np.meshgrid(np.arange(205.5,245),np.arange(28.5,62),indexing='ij')
g = angle(gx.ravel(),gy.ravel(),a0,d0).reshape(gx.shape)
f = footprint(205,245,28,62)
for limit in [6,11.7]:
    print('cone',limit,(g<limit).sum(),(f[g<limit]<.5).sum(),(f[g<limit]==0).sum())
# Check the southwestern connection in a simple corridor around the great-circle approximation.
def corridor(a,d):
    t = (194.9-a)/18.75
    return (t>.15)&(t<.85)&(abs(d-(27.96-8.23*t))<1.5)
m = corridor(a,d)&good
print('SW corridor area/deg2, slices',corridor(x,y).sum()/2500,np.histogram(z[m],[.005,.015,.025,.035,.045])[0])

print('SW corridor private DR8',np.histogram(sd['z'][corridor(sd['ra'],sd['dec'])],[.005,.015,.025,.035,.045])[0])
# Redshift-dependent selection sensitivity, common well-covered angular pixels.
j = (td<6)&good&(z>.03)&(z<.07)
idx = (a[j].astype(int)-205,d[j].astype(int)-28)
strong = f[idx]>=.8
abs_proxy = mag[j]-25-5*np.log10(dist(z[j])*(1+z[j]))
for sample in [strong,strong&(abs_proxy< -18.5)]:
    print('80% mask, then luminosity cut',np.histogram(z[j][sample]*299792.458,[11000,14000,17000,20000])[0])
for low,high in [(0,1),(1,1.5),(1.5,2)]:
    edges = [np.linspace(c-2,c+2,17) for c in [194.9,27.96]]
    mx,my = np.meshgrid(edges[0][:-1]+.125,edges[1][:-1]+.125,indexing='ij')
    radius = angle(mx.ravel(),my.ravel(),194.9,27.96).reshape(mx.shape)
    bins = np.histogram2d(sv['ra'],sv['dec'],bins=edges)[0][(radius>=low)&(radius<high)]
    print('SV3 angular cells',low,high,len(bins),(bins==0).sum(),np.median(bins))
