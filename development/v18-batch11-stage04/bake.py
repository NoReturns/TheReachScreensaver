"""Resample the WMAP nine-year ILC temperature map into two small cube maps.
Run with python -I so nothing beside the downloaded FITS file can be imported."""
import sys, site, json, hashlib
sys.path.append(site.getusersitepackages())
import numpy as np
from pathlib import Path
from astropy.io import fits

raw = Path("raw/wmap_ilc_9yr_v5.fits")
sha = hashlib.sha256(raw.read_bytes()).hexdigest()
assert sha == "4501090f824f9140e916339f9e8e490333f6ffe4257a6ee6a02526c8640099a9"
h = fits.open(raw)[1]
assert h.header["ORDERING"].strip() == "NESTED" and h.header["TUNIT1"].startswith("mK")
T = h.data["TEMPERATURE"].astype(np.float64) * 1000   # uK, thermodynamic
NS = h.header["NSIDE"]

def spread(v):
    v = v.astype(np.int64); out = np.zeros_like(v)
    for b in range(10): out |= ((v >> b) & 1) << (2*b)
    return out
def compact(v):
    out = np.zeros_like(v)
    for b in range(10): out |= ((v >> (2*b)) & 1) << b
    return out

def vec2pix(v, ns):
    """Gorski et al. 2005 section 4, nested scheme."""
    z = v[:, 2]; za = abs(z); tt = np.mod(np.arctan2(v[:, 1], v[:, 0]), 2*np.pi) / (np.pi/2)
    # Equatorial belt
    t1 = ns*(.5+tt); t2 = ns*z*.75
    jp = np.floor(t1-t2).astype(np.int64); jm = np.floor(t1+t2).astype(np.int64)
    ifp = jp//ns; ifm = jm//ns
    face = np.where(ifp == ifm, (ifp & 3)+4, np.where(ifp < ifm, ifp & 3, (ifm & 3)+8))
    ix = jm & (ns-1); iy = ns-1-(jp & (ns-1))
    # Polar caps
    nt = np.minimum(tt.astype(np.int64), 3); tp = tt-nt
    tmp = ns*np.sqrt(3*(1-za))
    jp = np.minimum((tp*tmp).astype(np.int64), ns-1); jm = np.minimum(((1-tp)*tmp).astype(np.int64), ns-1)
    cap = za > 2/3; north = z >= 0
    face = np.where(cap, np.where(north, nt, nt+8), face)
    ix = np.where(cap, np.where(north, ns-1-jm, jp), ix)
    iy = np.where(cap, np.where(north, ns-1-jp, jm), iy)
    return face*ns*ns + spread(ix) + (spread(iy) << 1)

def pix2vec(p, ns):
    f = p//(ns*ns); q = p % (ns*ns); ix = compact(q); iy = compact(q >> 1)
    jrll = np.array([2,2,2,2,3,3,3,3,4,4,4,4])[f]; jpll = np.array([1,3,5,7,0,2,4,6,1,3,5,7])[f]
    jr = jrll*ns-ix-iy-1
    nr = np.where(jr < ns, jr, np.where(jr > 3*ns, 4*ns-jr, ns))
    z = np.where(jr < ns, 1-nr**2/(3*ns*ns), np.where(jr > 3*ns, nr**2/(3*ns*ns)-1, (2*ns-jr)*2/(3*ns)))
    ks = np.where((jr >= ns) & (jr <= 3*ns), (jr-ns) & 1, 0)
    jp = (jpll*nr+ix-iy+1+ks)//2
    jp = np.where(jp > 4*nr, jp-4*nr, np.where(jp < 1, jp+4*nr, jp))
    phi = (jp-(ks+1)*.5)*(np.pi/2/nr); s = np.sqrt(1-z*z)
    return np.stack([s*np.cos(phi), s*np.sin(phi), z], 1)

allv = pix2vec(np.arange(12*NS*NS), NS)
assert (vec2pix(allv, NS) == np.arange(12*NS*NS)).all(), "pixel round trip"

# Remove the arbitrary monopole and residual dipole. The kinematic dipole is already absent.
A = np.c_[np.ones(len(T)), allv]
fit = np.linalg.lstsq(A.T@A, A.T@T, rcond=None)[0]
T -= A@fit

def faces(n, sub):
    c = (np.arange(n*sub)+.5)/(n*sub)*2-1
    s, t = np.meshgrid(c, c); o = np.ones_like(s)
    for f in [(o,-t,-s), (-o,-t,s), (s,o,t), (s,-o,-t), (s,-t,o), (-s,-t,-o)]:
        v = np.stack(f, -1).reshape(-1, 3)
        yield v/np.linalg.norm(v, axis=1, keepdims=True)

N = 512
full = np.stack([T[vec2pix(v, NS)].reshape(N, 4, N, 4).mean((1, 3)) for v in faces(N, 4)])
# Coarse companion, 8 degree FWHM Gaussian, for the scale-ordered reveal.
lo = T.reshape(-1, 64).mean(1); lv = pix2vec(np.arange(12*64*64), 64).astype(np.float32)
sig = np.radians(8)/2.3548; CN = 96; coarse = []
for v in faces(CN, 1):
    w = np.concatenate([(lambda k: (k@lo)/k.sum(1))(np.exp((v[i:i+1024].astype(np.float32)@lv.T-1)/sig**2)) for i in range(0, len(v), 1024)])
    coarse.append(w.reshape(CN, CN))
coarse = np.stack(coarse)

def sample(cube, v):
    n = cube.shape[1]; a = abs(v); ax = a.argmax(1); r = np.arange(len(v)); m = a[r, ax]; pos = v[r, ax] > 0
    f = ax*2+~pos; x, y, z = v.T
    sc = np.choose(f, [-z, z, x, x, x, -x])/m; tc = np.choose(f, [-y, -y, z, -z, -y, -y])/m
    u = np.clip((sc+1)/2*n-.5, 0, n-1.001); w = np.clip((tc+1)/2*n-.5, 0, n-1.001)
    i = u.astype(int); j = w.astype(int); u -= i; w -= j
    return cube[f,j,i]*(1-u)*(1-w)+cube[f,j,i+1]*u*(1-w)+cube[f,j+1,i]*(1-u)*w+cube[f,j+1,i+1]*u*w

back = sample(full, allv); b = np.degrees(np.arcsin(allv[:, 2]))
def gal(l, b): l, b = np.radians([l, b]); return np.array([np.cos(b)*np.cos(l), np.cos(b)*np.sin(l), np.sin(b)])
spot = allv@gal(209, -57) > np.cos(np.radians(5))
# Angular correlation function, a convention-free check of angular structure.
rng = np.random.default_rng(4); corr = {}
for deg in [0, .5, 1, 2, 5, 10, 60]:
    a = allv[rng.integers(0, len(allv), 400000)]; t = np.cross(a, rng.normal(size=a.shape)); t /= np.linalg.norm(t, axis=1)[:, None]
    c = a*np.cos(np.radians(deg))+t*np.sin(np.radians(deg))
    corr[deg] = [float((T[vec2pix(a, NS)]*T[vec2pix(c, NS)]).mean()), float((sample(full, a)*sample(full, c)).mean())]
U = 100.  # stored unit, uK
Path("assets").mkdir(exist_ok=True)
for name, cube in [("cmb-512.f16", full), ("cmb-coarse-96.f16", coarse)]:
    (cube/U).astype("<f2").tofile("assets/"+name)
probe = [gal(l, bb) for l, bb in [(209,-57),(0,90),(90,0),(123,27),(300,-40),(45,60),(180,-5),(270,15)]]
meta = dict(source="https://lambda.gsfc.nasa.gov/data/map/dr5/dfp/ilc/wmap_ilc_9yr_v5.fits", sourceSha256=sha, sourceBytes=raw.stat().st_size,
  retrieved="2026-12-17", frame="Galactic, x toward l=0 b=0, z toward north Galactic pole", unitMicroKelvin=U,
  removedMonopoleUk=float(fit[0]), removedDipoleUk=fit[1:].tolist(),
  rmsUk=dict(source=float(T.std()), cube=float(back.std()), coarse=float(coarse.std()), plane=float(T[abs(b)<5].std()), highLatitude=float(T[abs(b)>30].std())),
  rangeUk=[float(full.min()), float(full.max())], resampling=dict(correlation=float(np.corrcoef(T, back)[0,1]), rmsErrorUk=float((T-back).std())),
  coldSpot5degMeanUk=float(T[spot].mean()), autocorrelationUk2=corr,
  percentilesUk=dict(zip(map(str,[.5,2.5,50,97.5,99.5]), np.percentile(T,[.5,2.5,50,97.5,99.5]).tolist())),
  probes=[dict(v=v.tolist(), uk=float(sample(full, v[None])[0]), coarseUk=float(sample(coarse, v[None])[0])) for v in probe],
  files={p.name: dict(bytes=p.stat().st_size, sha256=hashlib.sha256(p.read_bytes()).hexdigest()) for p in sorted(Path("assets").glob("*.f16"))})
Path("assets/cmb.json").write_text(json.dumps(meta, indent=1))
print(json.dumps({k: meta[k] for k in meta if k != "probes"}, indent=1))
