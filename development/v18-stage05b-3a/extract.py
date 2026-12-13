"""Private, hash-locked Coma aperture only. Run from this directory."""
import csv
import hashlib

from pathlib import Path
from astropy.io import fits
import numpy as np

cache = Path('../runs/v18-science')
Path('local').mkdir(exist_ok=True)
columns = 'TARGETID TARGET_RA TARGET_DEC MORPHTYPE FLUX_G FLUX_R SERSIC SHAPE_R SHAPE_E1 SHAPE_E2 MASKBITS REF_CAT REF_ID'.split()
with open('local/aperture.csv','w',newline='') as output:
    writer = csv.writer(output)
    writer.writerow(['source',*columns,'z','err','contrast','quality'])
    for entry in Path('../v18-stage05b-1/redrock.sha256').read_text().splitlines():
        sha,name = entry.split()
        assert hashlib.sha256((cache/name).read_bytes()).hexdigest()==sha
        if 'sv3-bright' not in name:
            continue
        with fits.open(cache/name) as h:
            r,f = h['REDSHIFTS'].data,h['FIBERMAP'].data
            assert np.array_equal(r['TARGETID'],f['TARGETID'])
            good = ((r['ZWARN']==0)&(r['DELTACHI2']>40)&(f['OBJTYPE']=='TGT')&
                    (f['COADD_FIBERSTATUS']==0)&(r['SPECTYPE']=='GALAXY')&(r['ZERR']>0))
            mask = (np.abs(f['TARGET_RA']-194.9663)<1.8)&(np.abs(f['TARGET_DEC']-27.9682)<1.6)
            data = [f[k] for k in columns]+[r['Z'],r['ZERR'],r['DELTACHI2'],good]
            for i in np.flatnonzero(mask):
                writer.writerow([name,*[np.asarray(x[i]).item() for x in data]])
