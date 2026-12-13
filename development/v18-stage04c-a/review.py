"""Summarize private samples and make unscaled matched crops with local-only originals."""
import json, hashlib, shutil
from pathlib import Path
import numpy as np
import cv2
here=Path(__file__).resolve().parent
local=here/'local'
media=here/'media'
read=lambda p:json.loads(p.read_text(encoding='utf-8-sig'))
cases=['control','region','proposal','dim','equal','grid','hybrid','all','neutral']
results=[]
latest={}
def desktop(path):
    data=read(path)
    def counter(key):
        return round(sum(item['CookedValue'] for item in data['counters'] if item['Path'].endswith(key)),2)
    return dict(processes=len(data['processes']),physical=data['physicalBytes'],installed=data['installedBytes'],
        compression=data['compressionWorkingSet'],availableMiB=counter('available mbytes'),commit=counter('committed bytes'),
        limit=counter('commit limit'),cpu=counter('% processor time'),dedicated=counter('dedicated usage'),
        shared=counter('shared usage'),pageIn=counter('pages input/sec'),pageOut=counter('pages output/sec'))
for folder in sorted(local.glob('*-*')):
    if not (folder/'marks.json').exists():continue
    mode=folder.name.split('-')[0]
    if mode=='handoff':
        tests=read(folder/'probe.json')
        for x in tests:
            for k in ['mixed','coarse','narrow','zero','late']:
                x[k]['pct']=round((x[k]['mean']/x['full']['mean']-1)*100,4)
        (here/'handoff.json').write_text(json.dumps(tests,indent=2))
        for name in ['expanse','through','landscape']:
            rows=[x for x in tests if x['name']==name]
            print(name,[(x['i'],*[x[k]['pct'] for k in ['mixed','narrow','zero','late']]) for x in rows])
        continue
    latest[mode]=folder
    m=read(folder/'marks.json')
    prefix=max((p for p in (here.parent/'runs/v18-stage03-private').glob(f'04ca-{mode}-*-before.json')
                if int(p.name.split('-')[2])<=m['start']),key=lambda p:p.name)
    prep=read(folder/'prepare.json')
    play=read(folder/'play.json')
    check=read(folder/'compare.json')
    assert all(not any(x.values()) for x in check['cleanup']+read(folder/'close.json'))
    tree=[json.loads(line) for line in (folder/'tree.jsonl').read_text().splitlines()]
    def sample(a,b):
        rows=[x for x in tree if m[a]<=x['ms']<m[b] and x['tree']]
        if not rows:return {}
        return dict(n=len(rows),availableMinMiB=min(x['available'] for x in rows),commitMaxMB=max(x['commit'] for x in rows)/1e6,
            pageIn=max(x['pageIn'] for x in rows),pageOut=max(x['pageOut'] for x in rows),
            **{k:round(max(sum(y[k] for y in x['tree']) for x in rows)/1e6,1) for k in ['private','ws']})
    out=dict(run=folder.name,points=play['counts'],calls=play['calls'],attributes=sum(x['bytes'] for x in prep['stats']),
             ready=round(prep['total'],2),warm=[round(x['warm'],2) for x in prep['stats']],
             heapMB=[round(v/1e6,2) for v in [prep['before'],max(x['heap'] for x in prep['stats']),play['heap']]],
             metrics=check['metrics'],startup=sample('start','prepare'),preparation=sample('prepare','play'),
             playback=sample('play','compare'),disposed=sample('close','shutdown'))
    for k in ['raf','cpu','blocked']:out[k]=np.percentile(play[k],[50,95,99,100]).round(3).tolist()
    out['before']=desktop(prefix)
    out['after']=desktop(prefix.with_name(prefix.name.replace('-before','-after')))
    print(mode,out['ready'],out['attributes'],out['blocked'],out['raf'],out['playback'],max(x['peak'] for x in check['metrics']))
    results.append(out)
if not set(cases)<=latest.keys():quit()
photometry={}
for t in [10,200,470]:
    pictures={}
    for k in cases:
        src=latest[k]/f'{t}.png'
        shutil.copyfile(src,media/f'{k}-{t}.png')
        pictures[k]=cv2.imread(str(src))
    delta=cv2.absdiff(pictures['grid'],pictures['equal'])
    assert delta.max()<=1
    def metric(pic):
        signal=pic[:,:,1].astype(float)-2
        return dict(signal=[round(x.mean(),4) for x in np.hsplit(signal,3)],
                    over100=int((signal>98).sum()),maeVsAll=round(cv2.absdiff(pic,pictures['all']).mean(),5))
    photometry[t]={k:metric(pic) for k,pic in pictures.items()}
    photometry[t]['gridVsEqualComponents']=int(np.count_nonzero(delta))
    board=np.full((9*205+85,1790,3),15,np.uint8)
    def label(x,y,text):cv2.putText(board,text,(x,y),cv2.FONT_HERSHEY_SIMPLEX,.55,(210,220,230),1,cv2.LINE_AA)
    label(18,28,f'THROUGH THE WALL     /     {t} s     /     Matched 1:1 crops from the left, centre and right displays     /     5760 x 1080')
    for i,(k,pic) in enumerate(pictures.items()):
        y=45+i*205
        label(16,y+94,['04B control','Region only','04B proposal','Subdued','Equal cells','Grid selection','Near members','All selected','No density gain'][i])
        for j,x in enumerate([1480,2880,4270]):
            board[y:y+200,180+535*j:710+535*j]=pic[440:640,x-265:x+265]
    label(18,len(board)-13,'SDSS-III DR8 via astroML   /   Local research and review only   /   Illustrative light, colour and sizes')
    cv2.imwrite(str(media/f'board-{t}.png'),board)
(here/'results.json').write_text(json.dumps(dict(runs=results,photometry=photometry,
    media={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(media.glob('*.png'))}),indent=2)+'\n')
