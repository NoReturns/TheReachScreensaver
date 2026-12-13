"""Read only the two pinned main survey tables. No production or private DR8 dependencies."""
from pathlib import Path
import hashlib, numpy as np
from astropy.io import fits

root=Path(__file__).resolve().parent
cache=root.parent/'runs/v18-science'
local=root/'local'
local.mkdir(exist_ok=True)
def digest(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()

if __name__=='__main__':
    for line in (root.parent/'v18-stage05b-1/inputs.sha256').read_text().splitlines():
        sha,name=line.split()
        path=cache/name
        assert digest(path)==sha
        if not name.endswith('.fits'):continue
        random='ran.fits' in name
        keys='RA DEC NTILE FRAC_TLOBS_TILES'
        if not random:
            keys+=' TILEID TARGETID LOCATION_ASSIGNED Z_not4clus ZERR ZWARN SPECTYPE DELTACHI2 COADD_FIBERSTATUS TSNR2_BGS FLUX_R MW_TRANSMISSION_R FLUX_G MW_TRANSMISSION_G SHAPE_R GOODHARDLOC GOODPRI'
        fields=keys.split()
        parts=[]
        with fits.open(path) as hd:
            t=hd[1].data
            for start in range(0,len(t),150000):
                a=t[start:start+150000]
                m=(a['RA']>=200)&(a['RA']<246)&(a['DEC']>=29)&(a['DEC']<63)
                parts.append(np.rec.fromarrays([a[k][m] for k in fields],names=fields))
        out=local/('random.npy' if random else 'targets.npy')
        np.save(out,np.concatenate(parts),allow_pickle=False)
        print(out,digest(out))
