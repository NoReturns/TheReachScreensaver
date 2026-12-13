"""Turn bounded local runs into reviewable results without exporting private inventories."""
from pathlib import Path
import csv, hashlib, json
import numpy as np
import cv2

base=Path(__file__).resolve().parent
root=base.parent/'runs'
media=base/'media'
media.mkdir(exist_ok=True)
sizes=[100,1000,10000,100000]
def folder(mode): return root/(f'v18-stage03-{mode}'+('-nested' if str(mode).split('-')[0] in ('100','1000') else ''))
def read(mode,name): return json.loads((folder(mode)/(name+'.json')).read_text())
def pct(values): return np.percentile(values,[50,95,99,100]).round(5).tolist()
def clean(c): assert not any(c['after'].values())
def memory(mode,data):
    raw=folder(mode)/('memory-'+str(data['pid'])+'.jsonl')
    samples=[json.loads(line) for line in raw.read_text().splitlines()]
    samples=[s for s in samples if data['start']<=s['ms']<=data['end']]
    if not samples:return {}
    roles={p['role'] for s in samples for p in s['tree']}
    return dict(samples=len(samples),availableMinMiB=min(s['available'] for s in samples),
        pageInMax=max(s['pageIn'] for s in samples),pageOutMax=max(s['pageOut'] for s in samples),
        commitMax=max(s['commit'] for s in samples),
        privateMax=max(sum(p['private'] for p in s['tree']) for s in samples),
        byRolePrivateMax={role:max(sum(p['private'] for p in s['tree'] if p['role']==role) for s in samples)
                          for role in sorted(roles)})
def digest(frames):
    stats={k:pct([x[k] for x in frames]) for k in ['wall','interval','work']}
    for k in ['select','cpu','draws','vertices']:
        stats[k]=pct([sum(s[k] for s in x['samples']) for x in frames])
    stats['gpuContext']=pct([s['gpu'] for x in frames for s in x['samples']])
    for i,k in enumerate(['submittedMembers','submittedAggregates']):
        stats[k]=pct([sum(s['counts'][i] for s in x['samples']) for x in frames])
    return stats

results={'percentiles':['p50','p95','p99','max'],'prepared':{},'visual':{},'stress':{}}
table=[]
for size in sizes:
    vis=read(f'{size}-visual','visual')
    for c in vis['cleanup']:clean(c)
    assert vis['compact']['error']['peak']==0
    assert len(vis['checks'])==20 and max(x['error']['peak'] for x in vis['checks'])<=1
    results['visual'][size]={k:vis[k] for k in ['checks','compact','info']}
    for job in ['wide','tiles']:
        mode=str(size) if size<100000 else f'{size}-{job}'
        d=read(mode,job)
        for c in d['cleanup']:clean(c)
        assert all(v['hash']==vis['info'][0] for v in d['info'])
        if size==10000:assert vis['info'][0]==1237305066
        frames=d['frames']
        assert len(frames)==1020
        key=f'{size}-{job}'
        p=results['prepared'][key]={'contexts':d['info'],'firstIndex':d['firstIndex'],'memory':memory(mode,d),
            'diagnostics':d['diagnostics'],'heapMarks':[(m['label'],m['heap']) for m in d['marks']],
            'elapsedToReady':next(m['time'] for m in d['marks'] if m['label']=='ready')-d['marks'][0]['time'],
            'timings':{}}
        for test in ['path',*d['diagnostics']]:
            for on in [False,True]:
                group=[f for f in frames if f['name']==test and f['on']==on]
                assert len(group)==(302 if test=='path' else 26)
                s=digest(group)
                if test!='path':
                    s['sync']=pct([f['ms'] for f in d['synchronous'] if f['name']==test and f['on']==on])
                s['frames']=len(group)
                p['timings'][test+('-grid' if on else '-full')]=s
                row={'total':size,'contexts':len(d['info']),'pose':test,'selection':'grid' if on else 'full',
                     'residentPerContext':size,'cellsPerContext':d['info'][0]['cells'],'frames':len(group)}
                row.update(d['diagnostics'].get(test,{}))
                for metric,values in s.items():
                    if isinstance(values,list):
                        row.update({metric+'_'+suffix:x for x,suffix in zip(values,results['percentiles'])})
                table.append(row)
with (base/'comparisons.csv').open('w',newline='') as f:
    w=csv.DictWriter(f,fieldnames=list(dict.fromkeys(k for r in table for k in r)),lineterminator='\n')
    w.writeheader();w.writerows(table)
for mode in ['10000-stress','10000-repeat-stress']:
    for name in ['delay1','delay3']:
        d=read(mode,name)
        for c in d['cleanup']:clean(c)
        a=d['frames']
        assert len(a)==601
        for f in a:
            for s in f['samples']:
                assert all(s[k]==f['samples'][0][k] for k in ['pose','member','detail'])
                assert f['j']>61 or s['member']==0
                assert f['j']>199 or s['detail']==0
        results['stress'][mode+name]={**{k:pct([x[k] for x in a]) for k in ['interval','wall','cost']},
            'cpu':pct([sum(s['timing']['cpu'] for s in x['samples']) for x in a]),
            'gpuContext':pct([s['timing']['gpu'] for x in a for s in x['samples']]),
            'memory':memory(mode,d),'views':d['views'],'events':d['events']}
d=read('10000-chunks','chunks')
clean(d['cleanup'])
assert sum(u['bytes'] for u in d['uploads'])==6480000
results['blocks']={k:pct([r[k] for r in d['times']]) for k in d['times'][0] if k!='j'}
results['blocks'].update(wall=pct([x['wall'] for x in d['frames']]),uploadCalls=len(d['uploads']),
    uploadCpuMs=sum(u['ms'] for u in d['uploads']),memory=memory('10000-chunks',d),times=d['times'])
def capture(n,pose,reference=False):
    image=cv2.imread(str(folder(f'{n}-visual')/(pose+'.png')))
    assert image.shape==(768,1536,3)
    assert np.abs(image[:384].astype('int16')-image[384:]).max()<=1
    return image[:384] if reference else image[384:]
def sheet(name,rows):
    bands=[]
    for row in rows:
        items=[]
        for title,im in row:
            h,w=im.shape[:2]
            panel=np.full((h+46,w+12,3),(30,21,13),np.uint8)
            cv2.putText(panel,title,(10,25),cv2.FONT_HERSHEY_SIMPLEX,.55,(222,221,158),1,cv2.LINE_AA)
            panel[36:h+36,6:6+w]=im
            items.append(panel)
        bands.append(np.hstack(items))
    assert cv2.imwrite(str(media/(name+'.png')),np.vstack(bands))
sheet('scales',[[ (f'{n:,}   /   '+label,cv2.resize(capture(n,p),(768,192),interpolation=cv2.INTER_AREA))
                 for p,label in [('aggregate','Aggregate overview'),('moderate','Same approach')]] for n in sizes])
sheet('coverage',[[ (f'{n:,}   /   '+label,capture(n,p)[:,483:1123]) for n in [10000,100000]]
                  for p,label in [('point','Points'),('sparse','Small footprints'),('moderate','Original size'),('dense','Large footprints')]])
sheet('continuity',[[ (label+'   /   '+caption,capture(10000,p,ref)[:,x-272:x+272])
                   for ref,label in [(True,'Full wide'),(False,'Grid slices')]]
                   for p,x,caption in [('blend',512,'Aggregate handoff'),('handoff',1024,'Cloud handoff'),('detail',512,'Detailed spiral')]])
results['media']={f.name:hashlib.sha256(f.read_bytes()).hexdigest() for f in sorted(media.glob('*.png'))}
(base/'verification.json').write_text(json.dumps(results,indent=2)+'\n')
print(len(table),'matched result rows')
for k,p in results['prepared'].items():
    m=p['memory']
    print(k,p['elapsedToReady'],max(x[1] for x in p['heapMarks'])//1000000,m['privateMax']//1000000,
          m['availableMinMiB'],m['pageInMax'],m['pageOutMax'])
    for name in ['path-full','path-grid']:
        s=p['timings'][name]
        print(name, s['wall'],s['work'][1],s['select'][1],s['gpuContext'][1],s['submittedMembers'][0])
print(results['blocks']['total'],results['blocks']['uploadCpuMs'])
