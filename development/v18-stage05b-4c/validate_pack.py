"""Reusable checks for a scientific display pack, run before any rendering. Requirements: PACK-VALIDATION.md.
`python validate_pack.py` runs them on the three superseded 05B-4A packs, the 05B-4B rebuild and the 05B-4C pack.
A pack is a dict: p (N,3) Mpc, light (N,), and optionally key. Expectations come from the source table, never from the pack."""
import json,re
from pathlib import Path
import numpy as np
def rank(v):return np.unique(np.asarray(v),return_inverse=True)[1].astype(float)
def separations(p):return np.linalg.norm(np.asarray(p)[:,None]-np.asarray(p)[None],axis=-1)[np.triu_indices(len(p),1)]
def validate(pack,*,extent=None,reference=None,project=None,magnitude=None,flat=None,tolerance=.02):
    """extent: {axis: source span, Mpc}. reference: (N,3) or (N,2) source positions, compared by pair separation, which no
    choice of axes can hide. project: columns of the pack to compare when the source fixes only the sky plane.
    magnitude: source magnitudes, smaller is brighter."""
    p=np.asarray(pack['p'],float);out={}
    out['units and finite values']=(bool(np.isfinite(p).all() and np.abs(p).max()<2e4 and np.ptp(p,0).max()>1e-3),f'largest coordinate {np.abs(p).max():.4g} Mpc')
    if extent:
        got={k:float(np.ptp(p[:,k])) for k in extent};out['physical extent']=(all(abs(got[k]/extent[k]-1)<=.05 for k in extent),', '.join(f'axis {k}: {got[k]:.4g} Mpc, source {extent[k]:.4g}' for k in extent))
    # Rows forced onto a circle or sphere share one distance from some centre. Check the origin and the mean.
    q=p[:,project] if project else p;ring=min(float(np.std(r)/np.mean(r)) for r in (np.linalg.norm(q-c,axis=1) for c in(0*q[0],q.mean(0))) if np.mean(r)>0)
    out['spatial distribution']=(ring>.02,f'scatter of distance from centre {100*ring:.3g}%, at least 2% expected')
    if reference is not None:
        a,b=separations(q),separations(reference);worst=float(np.max(np.abs(a-b)/np.maximum(b,.05*b.max())));out['source reference separations']=(worst<=tolerance,f'worst pair error {100*worst:.3g}%')
    if magnitude is not None:
        L=np.asarray(pack['light'],float);m=-np.asarray(magnitude,float);rho=float(np.corrcoef(rank(L),rank(m))[0,1]) if np.ptp(L)>0 else 0.
        edge=max(np.mean(L==L.min()),np.mean(L==L.max()));out['brightness order']=(rho>.95 and edge<=.1,f'rank agreement {rho:.2f}, rows at one limit {100*edge:.0f}%')
    return out
def members(claimed,rule):return (set(claimed)<=set(rule),'not members: '+(', '.join(sorted(set(claimed)-set(rule))) or 'none'))
def complete(matched,expected):return (set(expected)<=set(matched),f'missing {len(set(expected)-set(matched))} of {len(set(expected))}')
if __name__=='__main__':
    here=Path(__file__).resolve().parent;dev=here.parent;a=dev/'v18-stage05b-4a/local';b=dev/'v18-stage05b-4b'
    T=np.dtype([('id','<i8'),('p','<f4',3),('radius','<f4'),('light','<f4'),('count','<u4'),('rgb','<f4',3),('type','<f4'),('env','<f4'),('unused','<f4')])
    def old(n):r=np.fromfile(a/n,T);return dict(p=r['p']/1e6,light=r['light'])
    G=json.loads((a/'mccall.json').read_text('utf8'))['galaxies'];thin=[g for g in G if g['mks']<=-22.5 and abs(g['z_mpc'])<=1];xyz=lambda R:np.array([[g[k] for k in('x_mpc','y_mpc','z_mpc')] for g in R])
    span=lambda p:{k:float(np.ptp(p[:,k])) for k in range(p.shape[1])}
    S=json.loads((here/'local/sheet.json').read_text());S4=json.loads((b/'local/sheet.json').read_text());F=json.loads((b/'local/filament.json').read_text());pops=json.loads((b/'populations.json').read_text())['sheet']
    lum=lambda R:[10**(-.4*(r['mks']+23.5)) for r in R]
    hi=json.loads((a/'filament_inventory.json').read_text('cp1252'))['hiChain'];D=134.65
    ra,dec=np.deg2rad([h['raDeg'] for h in hi]),np.deg2rad([h['decDeg'] for h in hi]);sky=np.stack([(ra.mean()-ra)*np.cos(dec)*D,(dec-dec.mean())*D],1)
    C=299792.458;u,w=np.polynomial.legendre.leggauss(24);dist=lambda z:C/70*z/2*np.sum(w/np.sqrt(.3*(1+z*(1+u)/2)**3+.7))
    context=dist(.036)-dist(.028);names={g['name']:g['mks'] for g in G}
    result={
     '05B-4A local_sheet.pack.bin':validate(old('local_sheet.pack.bin'),extent=span(xyz(thin)),reference=xyz(thin),magnitude=[g['mks'] for g in thin]),
     '05B-4A filament_hi.pack.bin':validate(old('filament_hi.pack.bin'),extent={0:float(np.ptp(sky[:,0])),1:float(np.ptp(sky[:,1]))},reference=sky,project=[0,1]),
     '05B-4A filament_context.pack.bin':validate(old('filament_context.pack.bin'),extent={2:float(context)}),
     '05B-4A membership and matching':{'handoff 12 are Council members':members(pops['sets']['handoff12'],pops['sets']['annulus12']),'production models and stops matched':complete(pops['sets']['production15'],set(pops['productionModels'])|set(pops['featureStops']))},
     '05B-4B filament members':validate(dict(p=[m['p'] for m in F['members']]),extent={0:float(np.ptp(sky[:,0])),1:float(np.ptp(sky[:,1]))},reference=sky,project=[0,1]),
     '05B-4B filament context':validate(dict(p=[m['p'] for m in F['context']]),extent={2:float(context)}),
     **{n:validate(dict(p=[r['p'] for r in R],light=lum(R)),extent=span(xyz(G)),reference=xyz([next(g for g in G if g['name']==r['key']) for r in R]),magnitude=[names[r['key']] for r in R]) for n,R in(('05B-4B Local Sheet',S4),('05B-4C Local Sheet',S))}}
    for n,r in result.items():
        print(n)
        for k,(ok,t) in r.items():print('  ','pass' if ok else 'FAIL',k+':',t)
    (here/'pack-validation.json').write_text(json.dumps({n:{k:dict(ok=bool(v[0]),detail=v[1]) for k,v in r.items()} for n,r in result.items()},indent=1)+'\n')
    assert all(any(not v[0] for v in r.values()) for n,r in result.items() if '05B-4A' in n),'a superseded pack passed'
    assert all(v[0] for n,r in result.items() if '05B-4A' not in n for v in r.values()),'a current pack failed'
