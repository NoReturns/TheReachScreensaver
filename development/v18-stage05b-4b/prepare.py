"""Stage 05B-4B populations. Reads the 05B-4A inputs and pinned DESI parent, writes local/sheet.json, local/filament.json
and populations.json. 05B-4A display packs are not used: see REPORT.md, "Input corrections"."""
import hashlib,json,re
from pathlib import Path
import numpy as np
from astropy.io import fits
here=Path(__file__).resolve().parent;dev=here.parent;q4=dev/'v18-stage05b-4a/local'
src=Path.home()/'.grok/agent-host-daemon/projects/C-Storage-Screensaver/agent-tools/3e60f41b-61a2-4ffc-84e8-b2f50ec85ffd.txt'
def sha(p):
    with open(p,'rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def unit(v):v=np.asarray(v,float);return v/np.linalg.norm(v)
def lonlat(l,b):l,b=np.deg2rad([l,b]);return np.array([np.cos(b)*np.cos(l),np.cos(b)*np.sin(l),np.sin(b)])
def seed(s):return int(hashlib.sha256(s.encode()).hexdigest()[:8],16)

# ---------- Local Sheet: McCall 2014 Table 1, all columns needed for display ----------
def number(line):
    m=re.search(r'(?<![\d.])([-+]?\d+\.?\d*)&',re.sub(r'\\phantom\{[^}]*\}','',line));return float(m[1]) if m else None
def sign(line):
    m=re.search(r'\(([-+0])\)',line);return m[1] if m else None
rows=[]
for chunk in src.read_text('utf8',errors='replace').split('mbox{\\bf ')[1:]:
    cells=chunk.split('\n| $')[0].split('$ | $')
    name=re.sub(r'\\phantom\{[^}]*\}','',chunk.split('&')[0]).strip().rstrip('}').strip()
    if len(cells)<7:continue
    col=[c.replace('\\begin{aligned}','').split('\\\\\n') for c in cells]
    col=[[x for x in c if x.strip()] for c in col]
    xyz=[number(x) for x in col[3]];mag=[number(x) for x in col[4]];geo=col[5];spin=[number(x) for x in col[6]]
    rows.append(dict(name=name,stage=number(col[1][0]),p=xyz,mks=mag[0],mv=mag[1],bv=mag[2] if len(mag)>2 else None,
      inc=number(geo[1]) if len(geo)>1 else None,pa=number(geo[2]) if len(geo)>2 else None,
      incSign=sign(geo[1]) if len(geo)>1 else None,
      spin=spin[1:] if len(spin)>2 and None not in spin[1:] else None))
old={g['name']:g for g in json.loads((q4/'mccall.json').read_text('utf8'))['galaxies']}
assert len(rows)==60 and {r['name'] for r in rows}==set(old)
for r in rows:assert np.allclose(r['p'],[old[r['name']][k] for k in('x_mpc','y_mpc','z_mpc')]) and r['mks']==old[r['name']]['mks']
SUN=np.array([0,0,.129])          # Table 1 note 4: the origin is the Sun's projection on the mid-plane.
CENTRE=np.array([.362,.718,0])
# Production models (galaxies.ts). Diameter in kpc, class, and route use. Read only.
ts=(dev.parents[1]/'Universe/src/galaxy/galaxies.ts').read_text('utf8')
cat=re.findall(r"\{ name: '((?:[^'\\]|\\.)*)', ra: ([\d.]+), dec: (-?[\d.]+), distMpc: ([\d.]+), type: '(\w+)',\s*diameterKpc: ([\d.]+)",ts)
alias={'Andromeda':'M31','NGC 5195':None,'Centaurus A':'NGC 5128'}
prod={}
for i,(n,ra,dec,d,t,D) in enumerate(cat,1):
    for r in rows:
        key=alias.get(r['name'],r['name'])
        if key and re.search(re.escape(key)+r'(?!\d)',n):prod[r['name']]=dict(id=f'g{i}',type=t,D=float(D),dist=float(d),ra=float(ra),dec=float(dec))
prod['Milky Way']=dict(id='g0',type='SB',D=30.,dist=.0082)
# The stops in ReachVoyageDirector / ReachDeepCatalogue that show the galaxy itself or a feature in it.
routes={'NGC 55':'l-v15-ngc55','NGC 247':'l-v13-ngc247','NGC 1569':'l-v15-ngc1569','IC 342':'l-v12-ic342','NGC 4449':'l-v12-ngc4449',
 'NGC 4631':'l-v13-ngc4631','NGC 6946':'l-v12-ngc6946','Circinus':'l-v13-circinusmasers (nuclear masers only)'}
# Sizes: production diameter where one exists, otherwise a log-linear fit of those diameters on M_Ks.
fit=[r for r in rows if r['name'] in prod and r['name']!='Milky Way']
a,b=np.polyfit([r['mks'] for r in fit],[np.log10(prod[r['name']]['D']) for r in fit],1)
resid=np.std([np.log10(prod[r['name']]['D'])-(a*r['mks']+b) for r in fit])
check=[];handoff=['M81','M82','NGC 253','NGC 300','M33','Andromeda','M106','Centaurus A','M51','M101','M64','NGC 6946']
sheet=[]
for r in rows:
    p=np.array(r['p']);P=prod.get(r['name']);T=r['stage']
    kind=0 if T is not None and T<-3.5 else 1 if T is not None and T<.5 else 4 if T is not None and T>8.5 else 3 if P and P['type']=='SB' else 2
    if r['name']=='M82':kind=4
    if r['name']=='Centaurus A':kind=0
    n=lonlat(*r['spin']) if r['spin'] else None
    if n is not None and r['inc'] is not None:check.append((r['name'],abs(np.rad2deg(np.arccos(min(1,abs(n@unit(p-SUN)))))-r['inc'])))
    rc=float(np.linalg.norm(p-CENTRE));giant=r['mks']<=-22.5
    old4a=old[r['name']];sets=[]
    if r['name'] in {g['name'] for g in json.loads((q4/'local_sheet_inventory.json').read_text('cp1252'))['galaxies'] if g['productionId']}:sets.append('production15')
    if r['name'] in handoff:sets.append('handoff12')
    if giant and 2.5<=rc<=4.5:sets.append('annulus12')
    if giant and abs(p[2])<=1:sets.append('pack18')
    D=P['D'] if P else 10**(a*r['mks']+b)
    sheet.append(dict(r,key=r['name'],kind=kind,normal=None if n is None else n.round(5).tolist(),normalSource='spin vector, McCall 2014' if n is not None else 'illustrative',
      diameterKpc=round(D,2),sizeSource='production '+P['id'] if P else 'M_Ks relation',production=(P or {}).get('id'),route=routes.get(r['name']),
      rCouncil=round(rc,3),giant=giant,sets=sets,seed=seed(r['name'])))
(here/'local').mkdir(exist_ok=True)
(here/'local/sheet.json').write_text(json.dumps(sheet))
S={k:[r['name'] for r in sheet if k in r['sets']] for k in('production15','handoff12','annulus12','pack18')}
spinbad=sorted(check,key=lambda x:-x[1])
print({k:len(v) for k,v in S.items()},'no spin:',[r['name'] for r in sheet if not r['normal']])
print('inclination vs spin vector, worst',spinbad[:6],'fit',a,b,resid)

# ---------- Filament: positions rebuilt from sky coordinates ----------
H0,OM=70.,.3;C=299792.458
def comoving(z):
    x,w=np.polynomial.legendre.leggauss(24);z=np.asarray(z,float);return C/H0*z/2*sum(W/np.sqrt(OM*(1+z*(1+u)/2)**3+1-OM) for u,W in zip(x,w))
def sky(ra,dec):ra,dec=np.deg2rad(ra),np.deg2rad(dec);return np.stack([np.cos(dec)*np.cos(ra),np.cos(dec)*np.sin(ra),np.sin(dec)],-1)
hi=json.loads((q4/'filament_inventory.json').read_text('cp1252'))['hiChain']
MSTAR=[None,9.1,7.4,8.1,8.5,10.2,8.6,9.1,7.8,9.5,9.3,9.1,8.7,9.1]   # Tudorache et al. 2025 Table 1, read 2026-12-13
ra=np.array([h['raDeg'] for h in hi]);dec=np.array([h['decDeg'] for h in hi]);zh=np.array([h['czKmPerS'] for h in hi])/C
D0=float(comoving(zh.mean()));los=unit(sky(ra,dec).mean(0));west=unit(np.cross(los,[0,0,1]));north=np.cross(west,los)
assert west@unit(sky(ra.mean()-1,dec.mean())-los)>.9 and north@unit(sky(ra.mean(),dec.mean()+1)-los)>.9
# Frame as at Coma: x west, y north, z toward Earth, Mpc, origin at the chain centre on a sphere of radius D0.
frame=np.stack([west,north,-los],-1)
flat=(sky(ra,dec)*D0-los*D0)@frame
u,s,vt=np.linalg.svd(flat[:,:2]-flat[:,:2].mean(0));axis=vt[0]*np.sign(vt[0][1]);perp=np.array([-axis[1],axis[0]])
along=(flat[:,:2]-flat[:,:2].mean(0))@axis;across=(flat[:,:2]-flat[:,:2].mean(0))@perp
SEED=1
depth=np.random.default_rng(SEED).normal(0,across.std(ddof=1),14);depth-=depth.mean()
parent=dev/'runs/v18-science/BGS_BRIGHT_full.dat.fits'
assert sha(parent)=='0f3988b7556f3b5b5c70c86469161c80608c70a67b329e3c47b1fe247868b1e2'
with fits.open(parent) as hd:
    t=hd[1].data;m=(t['RA']>=145)&(t['RA']<155)&(t['DEC']>=-2)&(t['DEC']<7);t=t[m]
z=t['Z_not4clus']
good=t['LOCATION_ASSIGNED']&t['GOODHARDLOC']&t['GOODPRI']&(t['ZWARN']==0)&(t['SPECTYPE']=='GALAXY')&(t['DELTACHI2']>40)&(t['COADD_FIBERSTATUS']==0)&(t['TSNR2_BGS']>1000)&(t['ZERR']>0)
box=good&(z>=.028)&(z<.036)
assert box.sum()==315
kpc=lambda arcsec,d:arcsec*d*1000/206265
members=[];used=set()
near=sky(t['RA'],t['DEC'])@sky(ra,dec).T
for i,h in enumerate(hi):
    sep=np.rad2deg(np.arccos(np.clip(near[:,i],-1,1)))*3600;c=np.where((sep<25)&(np.abs(z-zh[i])<.002)&(t['ZWARN']==0))[0]
    j=c[np.argmin(sep[c])] if len(c) else None
    row=dict(key=f'HI-{h["literatureId"]:02d}',p=[*flat[i,:2].round(5).tolist(),round(float(depth[i]),5)],cz=h['czKmPerS'],logMhi=h['logMhi'],logMstar=MSTAR[i],pa=h['paDeg'],inc=h['inclDeg'])
    rhi=10**(.506*h['logMhi']-3.293)/2          # Wang et al. 2016 HI size-mass relation, kpc
    if j is not None:
        used.add(int(t['TARGETID'][j]));fr=t['FLUX_R'][j]/t['MW_TRANSMISSION_R'][j];fg=t['FLUX_G'][j]/t['MW_TRANSMISSION_G'][j]
        # A catalogue entry far too faint for the published stellar mass is a fragment of the galaxy (Bell et al. 2003 colour relation).
        mr=22.5-2.5*np.log10(fr)-5*np.log10(D0*(1+zh[i]))-25;implied=-.4*(mr-4.65)-.306+1.097*(-2.5*np.log10(fg/fr))
        if abs(implied-MSTAR[i])>.8:row['rejectedPhotometry']=dict(desi=str(t['TARGETID'][j]),impliedLogMstar=round(float(implied),2));j=None
    if j is not None:
        row.update(desi=str(t['TARGETID'][j]),sepArcsec=round(float(sep[j]),1),reKpc=round(float(kpc(t['SHAPE_R'][j],D0)),3),gr=round(float(-2.5*np.log10(fg/fr)),3),flux=round(float(fr),2),morph=t['MORPHTYPE'][j].strip())
    # Half-light radius without photometry: a display size from stellar mass, or HI mass where no stellar mass is published.
    row['sizeSource']='DESI SHAPE_R' if 'reKpc' in row else 'mass relation'
    row.setdefault('reKpc',round(4.6*10**(.22*((MSTAR[i] or h['logMhi'])-10)),3))
    row['rHiKpc']=round(rhi,2);row['seed']=seed(row['key']);members.append(row)
t=t[box];keep=np.array([int(i) not in used for i in t['TARGETID']])
p=(sky(t['RA'],t['DEC'])*comoving(t['Z_not4clus'])[:,None]-los*D0)@frame
fr=t['FLUX_R']/t['MW_TRANSMISSION_R'];fg=t['FLUX_G']/t['MW_TRANSMISSION_G']
ctx=[dict(key=str(i),p=q.round(4).tolist(),z=round(float(zz),5),reKpc=round(float(kpc(s,comoving(zz))),3),gr=round(float(-2.5*np.log10(max(g,1e-3)/f)),3),flux=round(float(f),3),morph=mt.strip(),seed=seed(str(i)))
  for i,q,zz,s,g,f,mt,k in zip(t['TARGETID'],p,t['Z_not4clus'],t['SHAPE_R'],fg,fr,t['MORPHTYPE'],keep) if k]
geo=dict(distanceMpc=round(D0,2),lengthMpc=round(float(np.ptp(along)),3),acrossRmsMpc=round(float(across.std(ddof=1)),3),axisWestOfNorthDeg=round(float(np.rad2deg(np.arctan2(axis[0],axis[1]))),1),
  axis=[*axis.round(5).tolist(),0.],depthSeed=SEED,depthRule='normal, sigma equal to the observed transverse scatter',czSpanAsHubbleDepthMpc=round(float(np.ptp([h['czKmPerS'] for h in hi])/H0),2),order=[members[i]['key'] for i in np.argsort(-along)])
(here/'local/filament.json').write_text(json.dumps(dict(members=members,context=ctx,geometry=geo)))
for m in members:print(m)
print(geo,'context',len(ctx),'within 2 Mpc',sum(np.linalg.norm(c['p'])<2 for c in ctx),'gr',np.percentile([c['gr'] for c in ctx],[5,50,95]),'re',np.percentile([c['reKpc'] for c in ctx],[5,50,95]))
council=[r for r in sheet if 'annulus12' in r['sets']]
out=dict(source=dict(mccallCaptureSha256=sha(src),mccallJsonSha256=sha(q4/'mccall.json'),filamentInventorySha256=sha(q4/'filament_inventory.json'),galaxiesTsSha256=sha(dev.parents[1]/'Universe/src/galaxy/galaxies.ts')),
 sheet=dict(rendered=len(sheet),sets=S,councilNotProductionModel=[r['name'] for r in council if not r['production']],councilWithRouteStop=[r['name'] for r in council if r['route'] or r['name'] in S['production15']],
   productionModels={r['name']:r['production'] for r in sheet if r['production']},featureStops={r['name']:r['route'] for r in sheet if r['route']},
   missedBy4A=[r['name'] for r in sheet if (r['production'] or r['route']) and r['name'] not in S['production15']],
   orientationMeasured=sum(bool(r['normal']) for r in sheet),orientationIllustrative=[r['name'] for r in sheet if not r['normal']],
   inclinationSpinWorstDeg=[[n,round(float(d),2)] for n,d in spinbad[:5]],sizeFit=dict(slope=round(float(a),4),intercept=round(float(b),3),scatterDex=round(float(resid),3),n=len(fit)),
   sizeFromRelation=[r['name'] for r in sheet if r['sizeSource']=='M_Ks relation'],councilZSpreadMpc=round(float(np.std([r['p'][2] for r in council],ddof=1)),3),councilRadii={r['name']:r['rCouncil'] for r in council},
   councilAzimuthDeg={r['name']:round(float(np.rad2deg(np.arctan2(r['p'][1]-CENTRE[1],r['p'][0]-CENTRE[0])))%360,1) for r in council}),
 filament=dict(members=14,context=len(ctx),contextBox=315,duplicatesRemoved=315-len(ctx),withDesiPhotometry=[m['key'] for m in members if 'desi' in m],rejectedPhotometry={m['key']:m['rejectedPhotometry'] for m in members if 'rejectedPhotometry' in m},geometry=geo))
(here/'populations.json').write_text(json.dumps(out,indent=1)+'\n')
