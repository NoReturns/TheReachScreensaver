"""Population, camera, passage, renderer and media checks, then the review sheets. Run after render.mjs and encode.ps1."""
import hashlib,json,shutil,subprocess,sys
import numpy as np,motion as M
from PIL import Image,ImageDraw,ImageFont
here=M.here;runs=here.parent/'runs/v18-stage05b-3b';media=here/'media';media.mkdir(exist_ok=True)
sha=lambda f:hashlib.file_digest(open(f,'rb'),'sha256').hexdigest()
load=lambda f:json.loads((runs/f).read_text())
rnd=lambda o:json.loads(json.dumps(o,default=float),parse_float=lambda x:float(f'{float(x):.4g}'))
out={}
# Population. The accepted scene file is unchanged and the GPU holds it in every view.
scene=here.parent/'v18-stage05b-3a/local/scene.json';assert sha(scene)=='64e5443855ec1d94b9f962c58a57c73e192638e4a7a5236b1b7ae7a878976591'
for f in ('checks','hybrid'):
    g=load(f+'/attributes.json');assert len(g)==3 and all(set(v.values())=={1094} for v in g)
out['population']=dict(galaxies=1094,sceneSha256=sha(scene),depthSeed=67,gpuRowsEqualPerView=g[0])
# Camera at 30 Hz from the module the renderer loads. Distances in kpc.
hz=30;q=M.paths(hz)[0];p,r,kind=M.sources();eye,look,right,up,back=q.transpose(1,0,2)
v=np.diff(eye,axis=0)*hz*1e3;a=np.diff(v,axis=0)*hz;s=np.linalg.norm(v,axis=1)
turn=np.rad2deg(2*np.arcsin(np.clip(np.linalg.norm(np.diff(back,axis=0),axis=1)/2,0,1)))*hz;ta=np.abs(np.diff(turn))*hz
lv=np.diff(look,axis=0)*hz*1e3;la=np.diff(lv,axis=0)*hz;cos=(v[1:]*v[:-1]).sum(1)/s[1:]/s[:-1]
w0,w1=eye[90*hz],eye[-1]
cam=dict(speedKpcPerS={str(t):s[t*hz] for t in (0,30,60,90,120,180,300,470)},peakAcceleration=np.linalg.norm(a,axis=1).max(),
 largestVelocityStepShareOfPeak=np.linalg.norm(np.diff(v,axis=0),axis=1).max()/s.max(),largestAccelerationStepShareOfPeak=np.linalg.norm(np.diff(a,axis=0),axis=1).max()/np.linalg.norm(a,axis=1).max(),
 peakTurnDegPerS=turn.max(),peakTurnChangeDegPerS2=ta.max(),peakTargetSpeed=np.linalg.norm(lv,axis=1).max(),peakTargetAcceleration=np.linalg.norm(la,axis=1).max(),
 reversals=int((cos<0).sum()),slowestKpcPerS=s.min(),approachKpc=s[:90*hz].sum()/hz,observationKpc=s[90*hz:].sum()/hz,
 swingAroundCentreDeg=np.degrees(np.arccos(w0@w1/np.linalg.norm(w0)/np.linalg.norm(w1))))
assert cam['reversals']==0 and cam['largestVelocityStepShareOfPeak']<.01 and cam['largestAccelerationStepShareOfPeak']<.01
out['camera']=rnd(cam)
# Passages, sprite reach and composition. Radius means the accepted extent, three half-light radii.
k=q[::3];fps=hz//3;x,y,px,d=M.project(k,p,r);P=M.passages(k,p,r,fps)
size=2.2*px*np.sqrt(1+(x*x+y*y)/M.F**2);G=528
# Only centres inside the guard are drawn. Sprites stop at 512 px, inside the guard, so none can pop at an edge.
drawn=(abs(x)<2880+G)&(abs(y)<540+G)&(px>1.5);cut=drawn&(size>512)
late=[o for o in P if o['speedAt']>=90]
out['passages']=rnd(dict(over12px=len(P),largestExceptGiants=max((o for o in P if o['i']>1),key=lambda o:o['px']),fastest=max(P,key=lambda o:o['speed']),fastestAfter90s=max(o['speed'] for o in late),
 foreground45pxAfter60s=sum(o['px']>45 and o['at']>=60 and o['i']>1 for o in P),nearestGalaxyKpc=float(np.nanmin(d))*1e3,nearestInRadii=float(np.nanmin(d/r)),
 trimmedAtPointLimit=[dict(i=int(i),seconds=int(cut[:,i].sum())/fps,secondsCentreOnScreen=int((cut[:,i]&(abs(x[:,i])<2880)&(abs(y[:,i])<540)).sum())/fps,wantedHalfPx=float(np.where(cut[:,i],size[:,i],0).max())) for i in np.flatnonzero(cut.any(0))]))
assert out['passages']['fastest']['speed']<350 and out['passages']['nearestInRadii']>2
on=(abs(x)<2880)&(abs(y)<540);comp={}
for t in (2,24,60,100,164,280,374,470):
    i=t*fps;e=[-2880,-960,960,2880];b=on[i]&(px[i]>=5)
    comp[str(t)]=dict(visible=int(on[i].sum()),resolved5px=int(b.sum()),resolvedPerDisplay=np.histogram(x[i][b],e)[0].tolist(),foreground35px=int((on[i]&(px[i]>=35)).sum()),
      giantsPx=px[i,:2].round().tolist(),giantsKpc=(d[i,:2]*1e3).round().tolist(),giantsX=(x[i,:2]+2880).round().tolist(),classes=[int((b&(kind==c)).sum()) for c in (0,1,2)])
out['composition']=comp;assert on[90*fps:,:2].all()
# Renderer.
c=load('checks/compare.json')
assert len(c['metrics'])==8 and all(m['peak']<=1 for m in c['metrics']) and all(c['reversed']+c['restored']) and not any(any(o.values()) for o in c['cleanup'])
for f in ('stills','hybrid','checks','video'):assert not any(any(o.values()) for o in load(f+'/cleanup.json'))
out['renderer']=dict(poses=8,peakDifference=max(m['peak'] for m in c['metrics']),seamDifference=max(m['seam'] for m in c['metrics']),pixelsDiffering=max(m['differ'] for m in c['metrics']),reversed=8,restored=8,contextsDisposed=len(c['cleanup']),
 cost={n:load(n+'/cost.json') for n in ('checks','cost1','cost2','cost3','hybrid')})
out['renderer']=rnd(out['renderer'])
H=load('hybrid/handoff.json');real=[h for h in H if not h['yaw']];side=[h for h in H if h['yaw']]
f=lambda L:rnd(dict(poses=len(L),offAxisDeg=max(h['offAxisDeg'] for h in L),worstLightAt22=max(abs(h['light'][1]-1) for h in L),worstLightAtFull=max(abs(h['light'][3]-1) for h in L),
 worstAxisRatio=max(abs(h['axis'][3]-h['axis'][0]) for h in L),worstTurnDeg=max(abs(h['turn']) for h in L),worstCentroidPx=max(h['shift'] for h in L)))
out['handoffComparison']=dict(atCandidatePoses=f(real),yawed50Deg=f(side));assert out['handoffComparison']['atCandidatePoses']['worstLightAt22']<.02
# Pixel difference between the two giant treatments.
S=lambda n:np.asarray(Image.open(runs/n).convert('RGB')).astype(int)
out['hybridVersusAnalytic']={str(t):dict(pixelsOver5=int((abs(S(f'stills/p{t}.png')-S(f'hybrid/p{t}.png')).max(2)>5).sum()),largest=int(abs(S(f'stills/p{t}.png')-S(f'hybrid/p{t}.png')).max())) for t in (280,374)}
# Movies. Decode every frame at low resolution and look for jumps.
if len(sys.argv)>1:
    for name,count in (('coma-approach-realtime',3601),('coma-complete-8x',1801)):
        b=subprocess.run([sys.argv[1],'-v','error','-i',str(media/(name+'.mp4')),'-vf','scale=480:90,format=gray','-f','rawvideo','-'],capture_output=True);assert not b.returncode,b.stderr
        g=np.frombuffer(b.stdout,np.uint8).reshape(-1,90,480).astype(np.int16);j=np.abs(np.diff(g,axis=0)).mean((1,2));assert len(g)==count
        n=np.array([np.median(j[max(0,i-15):i+16]) for i in range(len(j))])
        out.setdefault('movies',{})[name]=rnd(dict(frames=len(g),largestFrameChange=float(j.max()),largestOverLocalMedian=float((j/(n+.02)).max()),meanLevel=float(g.mean())))|dict(sha256=sha(media/(name+'.mp4')))
# Review media.
for t in (2,24,60,100,164,280,374,470):shutil.copyfile(runs/f'stills/p{t}.png',media/f'panorama-{t:03d}s.png')
font=lambda n,b=False:ImageFont.truetype('C:/Windows/Fonts/'+('segoeuib.ttf' if b else 'segoeui.ttf'),n)
ink,dim,paper='#eef3f8','#a9b6c3',(13,17,23)
def sheet(name,title,sub,rows,W):
    """rows: list of (label, [images]). Images keep their pixels unless they are wider than the sheet."""
    ims=[(l,[i if i.width<=W else i.resize((W,round(i.height*W/i.width)),Image.LANCZOS) for i in I]) for l,I in rows]
    h=140+sum(54+max(i.height for i in I)+10 for _,I in ims);b=Image.new('RGB',(W,h),paper);g=ImageDraw.Draw(b)
    g.text((24,18),title,font=font(42,True),fill=ink);g.text((24,78),sub,font=font(24),fill=dim);y=130
    for l,I in ims:
        g.text((24,y+10),l,font=font(26,True),fill=ink);y+=54;X=0
        for i in I:b.paste(i,(X,y));X+=i.width+10
        y+=max(i.height for i in I)+10
    b.save(media/name)
P_=lambda n:Image.open(runs/n).convert('RGB')
sheet('baseline-vs-candidate.png','Technical baseline and artistic candidate','Same camera, same galaxies, same sizes. The baseline is the accepted 05B-3A renderer with its 22% hybrid giants.',
 [(f'{n}, {t} s',[P_(f'{f}{t}.png')]) for t in (2,100,280) for n,f in (('05B-3A baseline','stills/baseline'),('05B-3B candidate','stills/p'))],2880)
names={2:'Approach',24:'Approach',60:'Arrival',100:'Interior',164:'Early observation',280:'Middle observation',374:'Late observation',470:'Closing'}
sheet('board.png','Coma Cluster, inside the crowd','1,094 probable members at observed sky positions. Depth is a statistical reconstruction. One exposure throughout.',
 [(f'{n}, {t} s. {comp[str(t)]["visible"]} in view, {comp[str(t)]["resolved5px"]} show shape',[P_(f'stills/p{t}.png')]) for t,n in names.items()],2880)
def crop(n,t,i,w,h):
    X=int(np.clip(x[t*fps,i]+2880-w/2,0,5760-w));Y=int(np.clip(540-y[t*fps,i]-h/2,0,1080-h));return P_(n).crop((X,Y,X+w,Y+h))
sheet('giants-native.png','Central giants at native pixels','NGC 4889 is flattened and has the higher surface brightness. NGC 4874 is rounder with a broader envelope.',
 [('NGC 4889, 374 s      NGC 4874, 280 s',[crop('stills/p374.png',374,0,950,800),crop('stills/p280.png',280,1,950,800)])],1910)
sheet('hybrid-vs-analytic.png','Final hybrid and improved analytic control, native pixels','Left: 22% cloud, its texture smoothed. Right: sprite only, recommended.',
 [(f'NGC {n}, {t} s',[crop(f'hybrid/p{t}.png',t,i,950,640),crop(f'stills/p{t}.png',t,i,950,640)]) for t,i,n in ((280,1,4874),(374,0,4889))],1910)
# Best resolved example of each class, chosen by drawn size among unclipped galaxies.
used=set();rowsC=[]
for c,label in ((0,'Smooth, elliptical-like'),(1,'Lenticular-like'),(2,'Spiral-like')):
    cand=sorted(((px[t*fps,i],t,i) for t in names for i in np.flatnonzero((kind==c)&(abs(x[t*fps])<2700)&(abs(y[t*fps])<400)) if i>1),reverse=True);I=[]
    for s_,t,i in cand:
        if i in used:continue
        used.add(i);I.append(crop(f'stills/p{t}.png',t,i,380,280))
        if len(I)==5:break
    rowsC.append((label+', classes are illustrative',I))
sheet('surrounding-native.png','Representative surrounding galaxies at native pixels','Each crop is centred on one galaxy of that class.',rowsC,1940)
sheet('native-displays.png','Single displays at native pixels','1920 x 1080 each.',[(f'{l}, {t} s',[P_(f'stills/p{t}.png').crop((k*1920,0,k*1920+1920,1080))]) for t,k,l in ((60,1,'Centre'),(164,2,'Right'),(280,1,'Centre'),(374,0,'Left'))],1920)
out['media']={f.name:sha(f) for f in sorted(media.glob('*.png'))}
(here/'verification.json').write_text(json.dumps(out,indent=1)+'\n');print(json.dumps({k:v for k,v in out.items() if k!='media'},indent=1))
