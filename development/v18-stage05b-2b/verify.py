"""Identity, camera, coverage, renderer and media checks, then the review board. Run after render.mjs and encode.ps1."""
import hashlib,json,shutil,subprocess,sys
import numpy as np,motion as M,coverage as V
from PIL import Image,ImageDraw,ImageFont
here=M.here;runs=here.parent/'runs/v18-stage05b-2b';media=here/'media';media.mkdir(exist_ok=True)
sha=lambda f:hashlib.file_digest(open(f,'rb'),'sha256').hexdigest()
out={}
# Population. Same pack, same IDs, same positions, and the GPU buffers hold the pack values.
meta=json.loads((here.parent/'v18-stage05b-2a/manifest.json').read_text())
assert all(sha(M.A/k)==v for k,v in meta['hashes'].items())
raw=(M.A/'field.bin').read_bytes();ids=np.ndarray(meta['rows'],'<i8',raw,0,(56,));pos=np.ndarray((meta['rows'],3),'<f4',raw,8,(56,4))
science,p=np.load(M.A/'science.npy'),np.load(M.A/'position.npy')
assert np.array_equal(ids,science['TARGETID']) and len(np.unique(ids))==16860
gpu=json.loads((runs/'checks/attributes.json').read_text());assert all(v['count']==v['same']==16860 for v in gpu)
out['population']=dict(galaxies=len(ids),packSha256=meta['hashes']['field.bin'],maxRoundingPc=round(float(np.linalg.norm(pos-p*1e6,axis=1).max()),2),gpuPositionsEqual=[v['same'] for v in gpu])
# Camera at 30 Hz from the same module the renderer loads.
hz=30;q=M.paths(hz)[0];eye,look,right,up,back=q.transpose(1,0,2)
v=np.diff(eye,axis=0)*hz;a=np.diff(v,axis=0)*hz;j=np.diff(a,axis=0)*hz;s=np.linalg.norm(v,axis=1)
turn=np.rad2deg(2*np.arcsin(np.clip(np.linalg.norm(np.diff(back,axis=0),axis=1)/2,0,1)))*hz
roll=np.rad2deg(np.abs((np.diff(right,axis=0)*up[:-1]).sum(1)))*hz
lv=np.diff(look,axis=0)*hz;la=np.diff(lv,axis=0)*hz
cos=(v[1:]*v[:-1]).sum(1)/s[1:]/s[:-1]
smooth=dict(peakSpeed=s.max(),peakSpeedAt=s.argmax()/hz,speedAt={str(t):s[t*hz] for t in (0,30,60,90,120,180,300,470)},peakAcceleration=np.linalg.norm(a,axis=1).max(),
 peakJerk=np.linalg.norm(j,axis=1).max(),largestVelocityStepShareOfPeak=np.linalg.norm(np.diff(v,axis=0),axis=1).max()/s.max(),
 peakTurnDegPerS=turn.max(),totalTurnDeg=turn.sum()/hz,totalTurnAfter150=turn[150*hz:].sum()/hz,peakRollDegPerS=roll.max(),
 peakTargetSpeed=np.linalg.norm(lv,axis=1).max(),peakTargetAcceleration=np.linalg.norm(la,axis=1).max(),
 reversals=int((cos<0).sum()),pathLengthMpc=s.sum()/hz,observationLengthMpc=s[150*hz:].sum()/hz)
assert smooth['reversals']==0 and smooth['largestVelocityStepShareOfPeak']<.01
_,r=M.sources();pas=M.passages(q[::3],p,r,10,20)
out['camera']=json.loads(json.dumps(smooth,default=lambda x:round(float(x),4)),parse_float=lambda x:round(float(x),4))
out['passages']=dict(over20px=len(pas),largest=pas[0],fastest=max(pas,key=lambda o:o['speed']),over20pxAfter150s=sum(o['t']>150 for o in pas))
assert pas[0]['px']<110 and max(o['speed'] for o in pas)<350
# Coverage, from the unchanged 05B-2A mask.
rows=json.loads((here/'local/coverage.json').read_text());assert V.observed(M.paths(10)[0][:,0]).all()
w=min(rows,key=lambda x:x['first40']);late=[x for x in rows if x['t']>=150]
out['coverage']=dict(worst={k:w[k] for k in ('t','first40','first40Display','over40')},first40From150s=min(x['first40'] for x in late),minOver40=min(x['over40'] for x in rows),ratio40At0s=rows[0]['ratio40'],
 ratio40From150s=[min(x['ratio40'] for x in late),max(x['ratio40'] for x in late)],within40=[rows[0]['within40'],min(x['within40'] for x in late),max(x['within40'] for x in late)],
 resolved=[rows[0]['resolved'],min(x['resolved'] for x in late),max(x['resolved'] for x in late)])
# Ratio at 300 s under tighter angular cuts, so thin cells do not carry the result.
sup,asg,_=np.load(M.A/'support.npy');strict={}
rng=np.random.default_rng(9);box=rng.random((2_000_000,3))*(np.ptp(p,0)+10)+p.min(0)-5
def cell(x):
    v=x@V.basis+V.CENTRE*V.axis;n=np.linalg.norm(v,axis=1);return np.floor(np.rad2deg(np.arctan2(v[:,1],v[:,0]))%360-200).astype(int),np.floor(np.rad2deg(np.arcsin(v[:,2]/n))-29).astype(int)
box=box[V.observed(box)]
for lo in (.45,.6,.7):
    A=lambda x:asg[cell(x)]>=lo
    P,B=p[A(p)],box[A(box)];strict[str(lo)]=[round(V.inview(q[t*hz],P,40)/V.inview(q[t*hz],B,40)*len(B)/len(P),3) for t in (2,300)]
out['coverage']['strictAssignmentRatiosAt2And300s']=strict;assert all(x[1]<.2<1<x[0] for x in strict.values())
# Renderer.
c=json.loads((runs/'checks/compare.json').read_text());k=json.loads((runs/'checks/cost.json').read_text())
assert all(m['peak']<=1 for m in c['metrics']) and all(c['reversed']+c['restored']) and not any(any(x.values()) for x in c['cleanup'])
out['renderer']=dict(poses=len(c['metrics']),peakDifference=max(m['peak'] for m in c['metrics']),seamDifference=max(m['seam'] for m in c['metrics']),reversed=len(c['reversed']),restored=len(c['restored']),
 disposed=len(c['cleanup']),meanGreenPerDisplay={str(m['t']):[round(x,2) for x in m['light']] for m in c['metrics']},cost=k)
# Movies. Decode every frame at low resolution and look for jumps.
if len(sys.argv)>1:
    for name,count in (('bootes-approach-realtime',3601),('bootes-complete-8x',1801)):
        b=subprocess.run([sys.argv[1],'-v','error','-i',str(media/(name+'.mp4')),'-vf','scale=480:90,format=gray','-f','rawvideo','-'],capture_output=True);assert not b.returncode,b.stderr
        f=np.frombuffer(b.stdout,np.uint8).reshape(-1,90,480).astype(np.int16);d=np.abs(np.diff(f,axis=0)).mean((1,2));assert len(f)==count
        near=np.array([np.median(d[max(0,i-15):i+16]) for i in range(len(d))])
        out.setdefault('movies',{})[name]=dict(frames=len(f),largestFrameChange=round(float(d.max()),3),largestOverLocalMedian=round(float((d/(near+.02)).max()),2),sha256=sha(media/(name+'.mp4')))
# Review stills and the board.
stills=runs/'stills';names={2:'Departure from abundance',65:'Entering the void',300:'Observation'}
for t in (2,35,65,90,150,300,460):shutil.copyfile(stills/f'p{t}.png',media/f'panorama-{t:03d}s.png')
font=lambda n,b=False:ImageFont.truetype('C:/Windows/Fonts/'+('segoeuib.ttf' if b else 'segoeui.ttf'),n)
W=2880;ph=540;ch=810;board=Image.new('RGB',(W,150+3*(ph+74)+ch+150),(13,17,23));g=ImageDraw.Draw(board)
g.text((40,28),'Boötes Void  /  leaving the crowd',font=font(52,True),fill='#eef3f8');g.text((40,98),'16,860 measured galaxies at their observed positions. Same exposure and size treatment in every frame.',font=font(27),fill='#a9b6c3')
y=150
for t,name in names.items():
    sx,sy,_,sz=M.project(q[t*hz],p);shape=int(((abs(sx)<2880)&(abs(sy)<540)&(M.F*M.GROW*r/sz>14)).sum());n=int(V.inview(q[t*hz],p,40));out.setdefault('board',{})[str(t)]=[n,shape];L=f"{name}, {t} s";g.text((40,y+16),L,font=font(32,True),fill='#eef3f8');x=60+g.textlength(L,font=font(32,True))
    g.text((x+10,y+21),f"{n} galaxies in view within 40 Mpc, {shape} drawn large enough to show shape",font=font(27),fill='#a9b6c3')
    y+=66;board.paste(Image.open(stills/f'p{t}.png').convert('RGB').resize((W,ph),Image.LANCZOS),(0,y));y+=ph+8
g.text((40,y+16),'Native pixels, the same part of the centre and right displays at 2, 65 and 300 s',font=font(32,True),fill='#eef3f8');y+=66
for i,(t,x0) in enumerate(((2,3300),(65,3300),(300,3300))):
    board.paste(Image.open(stills/f'p{t}.png').convert('RGB').crop((x0,60,x0+952,60+ch)),(i*964,y))
g.text((40,y+ch+16),'DESI DR1 Iron v1.5 BGS Bright, redshift space. Galaxy appearance and size are illustrative. Local review only.',font=font(25),fill='#a9b6c3')
board.save(media/'board.png')
crops=Image.new('RGB',(1920,3*1080+2*12),(60,70,82))
for i,(t,d) in enumerate(((2,2),(65,1),(300,1))):crops.paste(Image.open(stills/f'p{t}.png').convert('RGB').crop((d*1920,0,d*1920+1920,1080)),(0,i*1092))
crops.save(media/'native-displays.png')
out['media']={f.name:sha(f) for f in sorted(media.glob('*.png'))}
(here/'verification.json').write_text(json.dumps(out,indent=1)+'\n');print(json.dumps({k:v for k,v in out.items() if k!='media'},indent=1))
