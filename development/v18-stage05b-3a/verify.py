"""Focused checks and privacy-preserving measurement summary."""
from pathlib import Path
import json
import numpy as np
from PIL import Image

read=lambda path:json.loads(Path(path).read_text(encoding='utf-8-sig'))
d=read('validation.json')
c=d['compare']
assert c['restored']==c['metrics']['interior']['hash']
assert c['metrics']['analytic']['hash']==c['metrics']['fallback']['hash']
assert all(m['peak']<=2 for m in c['metrics'].values())
assert all(not any(x.values()) for x in d['close']+c['old']+c['wide'])
m=read('local/marks.json')
samples=[json.loads(line) for line in Path(f"local/tree-{m['start']}.jsonl").read_text().splitlines()]
for phase,end in zip('start prepare one two five compare close'.split(),'prepare one two five compare close shutdown'.split()):
    s=[a for a in samples if m[phase]<=a['ms']<m[end] and a['tree']]
    if not s:continue
    print(phase,len(s),'peak MiB private commit, private WS, shared WS sum',
          [round(max(sum(o[k] for o in a['tree']) for a in s)/2**20,1) for k in ['private','ws','shared']],
          'available min, commit max MiB, pages/s in,out max',min(a['available'] for a in s),
          round(max(a['commit'] for a in s)/2**20),max(a['pageIn'] for a in s),max(a['pageOut'] for a in s))
key=Path('local/key.txt').read_text().strip()
for phase in ['before','after']:
    b=read(f'../runs/v18-stage03-private/{key}-{phase}.json')
    counters=b['counters']
    print(phase,len(b['processes']),b['installedBytes'],b['physicalBytes'],b['compressionWorkingSet'],
          [round(x['CookedValue'],2) for x in counters[:7]])
    for name in ['dedicated usage','shared usage','utilization percentage']:
        values=[x['CookedValue'] for x in counters if name in x['Path'] and x['Status'] in [0,1]]
        print(name,max(values) if 'percentage' in name else sum(values))
for n,stage in enumerate(['one','two','five']):
    a=d[stage]
    for x in a['stats']:
        count=[1,2,5][n]
        assert x['calls']==count+2 and x['points']==1094+150000*count
    print(stage,'ms build compile fallback calibration first total',*[round(a[k],2) for k in ['build','compile','fallback','calibrationMs','first','total']])
    for k in ['interval','work']:print(k,np.percentile(a[k],[50,95,100]).round(2),np.argmax(a[k]))
    for x in a['calibration']:
        print(x['id'],np.round(x['atCore'],4))
        assert max(abs(np.array(x['fractions'])-1))<.01
def image(name):
    im=Image.open('media/'+name+'.png')
    assert im.size==(5760,1080)
    return np.asarray(im.convert('RGB'),dtype=np.int16)
for a,b in [('analytic','cloud1'),('cloud1','cloud2'),('cloud2','cloud5'),('analytic','hybrid')]:
    delta=np.abs(image(a)-image(b)).max(axis=2)
    print(a,b,'pixels delta>5',int((delta>5).sum()))
    assert (delta>5).any()
for stage in ['one','two','five']:
    for probe in d[stage]['calibration']:
        assert max(abs(np.array(probe['atCore'])-1))<.01
        first,mid,last=np.array(probe['shapes'])
        assert abs(first[0]-last[0])<.01
        assert abs((first[1]-last[1]+90)%180-90)<3
        assert np.linalg.norm(first[2:]-last[2:])<3
rows=read('local/scene.json')
assert len({row['key'] for row in rows})==len(rows)==d['prepare']['count']
for seed in ['0','31','67','103']:
    p=np.array([row[seed] for row in rows])-[0,0,96]
    rays=p/np.linalg.norm(p,axis=1)[:,None]
    if seed=='0':
        control=rays
        assert np.allclose(np.linalg.norm(p,axis=1),96)
    assert np.max(np.abs(rays-control))<1e-12
    assert rows[0][seed]==rows[0]['0'] and rows[1][seed]==rows[1]['0']
print('identities, rays, photometry and projected moments pass')
