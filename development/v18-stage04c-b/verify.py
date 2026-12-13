"""Stage 04C-B checks and review boards. Reads earlier stages, writes only here."""
import hashlib, json
from pathlib import Path
import numpy as np, cv2
import motion as M, coverage
here=M.here;dev=here.parent;run=dev/'runs/v18-stage04c-b';media=here/'media'
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
J=lambda p:json.loads(Path(p).read_text())
def prior_media():
    n=0
    for stage,f in [('v18-stage04a','verification.json'),('v18-stage04b','verification.json'),('v18-stage04c-a','results.json')]:
        for k,v in J(dev/stage/f)['media'].items():assert sha(dev/stage/'media'/k)==v,k;n+=1
    for k,v in J(dev/'v18-stage04b/manifest.json')['packs'].items():assert sha(dev/f'v18-stage04b/local/{k}.bin')==v['sha256'];n+=1
    return n
def science():
    meta=J(dev/'v18-stage04b/manifest.json');t=np.load(dev/'v18-stage04a/local/window.npy',allow_pickle=False)
    a,d,r=np.deg2rad(t['ra']-180),np.deg2rad(t['dec']),t['distance']
    p=np.column_stack([r*np.cos(d)*np.sin(a),330-r*np.cos(d)*np.cos(a),r*np.sin(d)])
    j=np.fromfile(M.A/'joint.bin',M.record);assert len(j)==21104 and np.array_equal(j['key'],t['obj'])
    assert np.array_equal(j['p'],((p-np.array(meta['targetMpc']))*1e6).astype('<f4')) and hashlib.sha256(j['p'].tobytes()).hexdigest()==meta['positionHash']
    c=np.fromfile(M.A/'complete.bin',M.record);i=J(M.A/'index.json')
    assert sha(M.A/'complete.bin')==i['complete']['sha256'] and sha(M.A/'joint.bin')==i['joint']['sha256']
    assert len(np.unique(np.r_[j['key'],c['key']]))==len(j)+len(c)==153806
    return dict(regional=21104,surrounding=len(c),duplicateIds=0,regionalPositions='recomputed from the 04A archive, bitwise equal',surroundingRecords='accepted 04C-A records, byte equal')
def smoothness(which):
    hz=30;q=M.path(which,hz);e,l,b=q[:,0],q[:,1],q[:,4]
    n=lambda x:np.linalg.norm(x,axis=1)
    v=np.diff(e,axis=0)*hz;a=np.diff(v,axis=0)*hz;jerk=np.diff(a,axis=0)*hz;s=n(v);lv=np.diff(l,axis=0)*hz
    ang=lambda x:np.degrees(2*np.arcsin(np.clip(n(np.diff(x,axis=0))/2,0,1)))*hz
    turn=ang(b);u=v/s[:,None];head=np.degrees(np.arccos(np.clip((u[1:]*u[:-1]).sum(1),-1,1)))
    yaw=np.degrees(np.unwrap(np.arctan2(b[:,1],b[:,0])));rate=np.diff(yaw)*hz
    sign=np.sign(rate[np.abs(rate)>.02])
    return dict(peakSpeedMpcPerS=round(float(s.max()),3),speedAt={str(t):round(float(s[t*hz]),3) for t in [0,10,20,30,40,50,60,75,100,200,400]},
        peakAccelerationMpcPerS2=round(float(n(a).max()),4),peakJerkMpcPerS3=round(float(n(jerk).max()),4),
        largestVelocityChangePerFrame=round(float((n(np.diff(v,axis=0))/np.maximum(s[1:],s[:-1])).max()),5),
        peakTurnDegPerS=round(float(turn.max()),3),peakTurnAt=round(float(turn.argmax()/hz),1),peakTurnAccelerationDegPerS2=round(float(np.abs(np.diff(turn)).max()*hz),4),
        totalTurnDeg=round(float(turn.sum()/hz),1),headingReversals=int((head>90).sum()),yawDirectionChanges=int((np.diff(sign)!=0).sum()),
        peakTargetSpeedMpcPerS=round(float(n(lv).max()),3),largestRangeMpc=round(float(n(e-l).max()),1))
def foreground(which):
    hz=30;q=M.path(which,hz);x,p=M.sources();near=np.zeros(len(p),bool)
    for c in q[::30,0]:near|=(abs(p-c)<48).all(1)
    rows=M.passages(q,x[near],p[near],hz,20);keep=['px','speed','at','x','y','range']
    return dict(galaxiesOver20px=len(rows),over60px=sum(r['px']>60 for r in rows),over30pxFasterThan1500pxPerS=sum(r['px']>30 and r['speed']>1500 for r in rows),
        closestDrawnMpc=round(min(r['range'] for r in rows),2),afterApproach=dict(count=sum(r['at']>100 for r in rows),fastestPxPerS=round(max((r['speed'] for r in rows if r['at']>100),default=0),1)),
        largest=[{k:round(r[k],1) for k in keep} for r in rows[:6]])
def label(im,text,sub='',w=1920):
    if im.shape[1]!=w:im=cv2.resize(im,(w,round(im.shape[0]*w/im.shape[1])),interpolation=cv2.INTER_AREA)
    o=cv2.copyMakeBorder(im,40,6,0,0,cv2.BORDER_CONSTANT,value=(26,20,16))
    cv2.putText(o,text,(14,27),cv2.FONT_HERSHEY_SIMPLEX,.6,(236,228,214),1,cv2.LINE_AA)
    if sub:cv2.putText(o,sub,(w-14-cv2.getTextSize(sub,cv2.FONT_HERSHEY_SIMPLEX,.5,1)[0][0],27),cv2.FONT_HERSHEY_SIMPLEX,.5,(170,158,140),1,cv2.LINE_AA)
    return o
S=lambda k:cv2.imread(str(run/f'stills/{k}.png'))
credit='SDSS-III DR8 via astroML, redshift space. Illustrative light and size. Local review only.'
def put(name,parts):assert cv2.imwrite(str(media/name),np.vstack(parts))
def boards():
    for k in [8,24,36,48,60,110,240,420]:(media/f'panorama-{k:03d}s.png').write_bytes((run/f'stills/refined-{k}.png').read_bytes())
    O,R='Original Concept B','Refined candidate'
    put('1-original-vs-refined.png',[label(S(f'{"original" if i==0 else "refined"}-{t}'),f'{O if i==0 else R}   /   {n}, t = {t} s',credit if (i,j)==(0,0) else '')
        for j,(n,a,b) in enumerate([('opening',4,8),('approach',24,24),('arrival',48,48),('observation, same camera',110,110),('late, same camera',420,420)]) for i,t in enumerate((a,b))])
    put('2-structural-reveal.png',[label(S('refined-8'),'Structural reveal   /   t = 8 s   /   three displays',credit),label(S('refined-8')[180:900,1920:3840],'Centre display at native pixels','1920 x 720 of 5760 x 1080'),
        label(S('refined-24'),'Still readable as the approach begins   /   t = 24 s')])
    put('3-transition.png',[label(S(f'refined-{t}'),f'Transition   /   t = {t} s',credit if t==24 else '') for t in [24,36,48,60]]+[label(S('refined-48')[180:900,1920:3840],'Centre display at native pixels   /   t = 48 s')])
    put('4-observation.png',[label(S(f'refined-{t}'),f'Observation, {n}   /   t = {t} s',credit if t==110 else '') for n,t in [('early',110),('middle',240),('late',420)]])
    names=dict(refined='Recommended: accepted density emphasis (.95)',modest='Modest reduction (.85)',off='Density emphasis off, reference only')
    stats={}
    for t in [8,60,240]:
        parts=[]
        for k,n in names.items():
            im=S(f'{k}-{t}');g=im[:,:,1].astype(float)-2
            block=cv2.resize(g,(96,18),interpolation=cv2.INTER_AREA)
            stats[f'{k}-{t}']=dict(meanGreenAboveBackground=[round(float(x.mean()),2) for x in np.hsplit(g,3)],brightPixels=int((g>98).sum()),denseBlockOverMean=round(float(np.percentile(block,98)/g.mean()),2))
            parts+=[label(im,f'{n}   /   t = {t} s',credit if k=='refined' else ''),label(np.hstack([im[380:700,a:a+636] if a<4200 else im[380:700,a:a+648] for a in (900,2560,4300)]),'Native pixels from the left, centre and right displays')]
        put(f'5-treatment-{t:03d}s.png',parts)
    crop=[label(S(f'refined-{t}')[y:y+540,x:x+1920],f'{n}   /   t = {t} s   /   native pixels') for t,x,y,n in [(8,1920,200,'Principal ridge'),(24,600,200,'Left periphery'),(48,1920,540,'Foreground galaxies on arrival'),(240,1920,300,'Concentrations ahead'),(240,3840,300,'Right display')]]
    put('6-native-crops.png',crop);put('seam.png',[label(cv2.imread(str(run/'checks/seam.png')),'Above: one render of all 153,806 galaxies. Below: the selected slices, across the left join, t = 44 s.','',1280)])
    return stats
def movie(path,count):
    c=cv2.VideoCapture(str(path));light=[];diff=[];last=None
    while True:
        ok,im=c.read()
        if not ok:break
        g=cv2.resize(im[:,:,1],(960,180),interpolation=cv2.INTER_AREA).astype(np.float32);light.append(float(g.mean()))
        if last is not None:diff.append(float(np.abs(g-last).mean()))
        last=g
    assert len(light)==count,(path,len(light));d=np.array(diff);m=np.array([np.median(d[max(0,i-7):i+8]) for i in range(len(d))])
    return dict(frames=count,fps=c.get(cv2.CAP_PROP_FPS),meanGreen=[round(min(light),2),round(max(light),2)],maxAdjacentLightChange=round(float(np.abs(np.diff(light)).max()),4),worstFrameDifferenceOverLocalMedian=round(float((d/np.maximum(m,1e-3)).max()),3))
if __name__=='__main__':
    out=dict(priorFilesVerified=prior_media(),science=science(),selection=coverage.run(),packs=J(here/'local/index.json'))
    c=J(run/'checks/compare.json');assert max(m['peak'] for m in c['metrics'])<=1 and all(c['reversed']) and all(c['restored']) and not any(any(x.values()) for x in c['cleanup'])
    out['panorama']=dict(reference='one 5760 x 1080 render of all 153,806 galaxies',poses=len(c['metrics']),peak=max(m['peak'] for m in c['metrics']),seamPeak=max(m['seam'] for m in c['metrics']),
        mostDifferingPixels=max(m['differ'] for m in c['metrics']),pixels=5760*1080,reverseOrderMatches=len(c['reversed']),rebuiltMatches=len(c['restored']),leakedResources=0)
    out['choreography']={k:smoothness(k) for k in ['refined','original']}
    out['foreground']={k:foreground(k) for k in ['refined','original']}
    out['cost']={f.parent.name[5:]:J(f) for f in sorted(run.glob('cost-*/cost.json'))}
    out['treatment']=boards()
    out['movies']={f:movie(media/f,n) for f,n in [('refined-approach.mp4',2701),('refined-complete-8x.mp4',1801),('original-above-refined-below.mp4',2101)]}
    out['media']={p.name:sha(p) for p in sorted(media.glob('*'))}
    (here/'verification.json').write_text(json.dumps(out,indent=2)+'\n')
    print(json.dumps({k:v for k,v in out.items() if k not in ('media','packs')},indent=1))
