"""Stage 05B-4C population: the 60 measured Sheet positions of 05B-4B, unchanged, with better sizes for three galaxies.
Writes local/sheet.json and sizes.json. Nothing in 05B-4B is modified."""
import json
from pathlib import Path
import numpy as np
here=Path(__file__).resolve().parent;old=json.loads((here.parent/'v18-stage05b-4b/local/sheet.json').read_text())
SUN=np.array([0,0,.129]);A=206265
# The fixture draws three half-light radii. An exponential disc of scale length h has half-light radius 1.678 h, so it needs
# no assumed isophote. `D` is stored as a catalogue diameter, because fixture.js draws D/2 x 1.57. Only Maffei 1 has a
# measured diameter. For Maffei 2 and IC 342, D is an equivalent diameter derived from a measured scale length.
REACH=3*1.678
NEW={
 'Maffei 1':dict(diameter=True,arcsec=23.4*60/2*1.57,error=1.2/23.4,axis=.73,measured='Diameter 23.4 +/- 1.2 arcmin at 25 B mag/arcsec2, corrected for Galactic extinction. Axis ratio 0.73',
  source='Fingerhut et al. 2003, Table 3 and section 8, from Buta & McCall 1999 photometry',url='https://arxiv.org/abs/astro-ph/0301414'),
 'Maffei 2':dict(arcsec=118.9*REACH,error=None,kind=3,measured='Disc scale length 118.9 arcsec in B. Barred spiral, isophotes visible to 12 arcmin',
  source='Fingerhut et al. 2007, Table 3, from Buta & McCall 1999',url='https://arxiv.org/abs/astro-ph/0610044'),
 'IC 342':dict(arcsec=250*REACH,error=None,measured='Single exponential disc, scale length 250 arcsec, from B, V and I photometry',
  source='Herrmann & Ciardullo 2009, section 4, from Buta & McCall 1999 and White & Bothun 2003',url='https://arxiv.org/abs/0910.0266'),
}
K={'Maffei 1':(235.3,64.81),'Maffei 2':(276.4,125.48),'IC 342':(372.0,241.62)}   # 2MASS LGA: K = 20 radius, half-light radius, arcsec
out=[];record={}
for r in old:
    r=dict(r)
    if n:=NEW.get(r['key']):
        d=float(np.linalg.norm(np.array(r['p'])-SUN));rad=n['arcsec']/A*d*1000;D=rad*2/1.57
        record[r['key']]=dict(distanceMpc=round(d,3),drawnRadiusKpc=round(rad,2),basis='measured diameter' if n.get('diameter') else 'equivalent diameter derived from a measured disc scale length',
          **{'measuredDiameterKpc' if n.get('diameter') else 'equivalentDiameterKpc':round(D,2)},before=r['diameterKpc'],beforeBasis='estimated from brightness',ratio=round(D/r['diameterKpc'],3),
          measured=n['measured'],source=n['source'],url=n['url'],crossCheck2MASS=dict(k20RadiusArcsec=K[r['key']][0],halfLightArcsec=K[r['key']][1],drawnRadiusArcsec=round(n['arcsec'],1)))
        r.update(diameterKpc=round(D,3),sizeSource=('measured diameter: ' if n.get('diameter') else 'equivalent diameter from measured scale length: ')+n['source'])
        if 'axis' in n:r['axis']=n['axis']
        if 'kind' in n:r['kind']=n['kind']
    # The dust disc is drawn in McCall's published plane. The body is longer along that plane's axis, as photographs show. Both are illustrative.
    if r['key']=='Centaurus A':r.update(dust=1,axis=1.2)
    out.append(r)
assert [r['p'] for r in out]==[r['p'] for r in old] and len(record)==3
# Surface brightness is normalized by the 05B-4B median, so the other 57 galaxies keep exactly their earlier look.
sb=sorted(10**(-.4*(r['mks']+23.5))/r['diameterKpc']**2 for r in old)[len(old)//2]
(here/'local/sheet.json').write_text(json.dumps([dict(r,sbMid=sb) for r in out]))
(here/'sizes.json').write_text(json.dumps(record,indent=1)+'\n');print(json.dumps(record,indent=1))
