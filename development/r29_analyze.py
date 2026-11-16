"""Reduce the retained R29 sweep and create an optional native-scale crop video."""
import argparse
from datetime import datetime
import json
from pathlib import Path
import re

import numpy as np
from PIL import Image, ImageDraw

from r28_analyze import compare, join, unpack


def load(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def stats(values):
    if not values:
        return None
    return dict(n=len(values), median=float(np.median(values)), p95=float(np.percentile(values, 95)),
                low=float(np.min(values)), high=float(np.max(values)))


def memory(run):
    progress = [json.loads(line) for line in (run/'metrics/r29-progress.jsonl').read_text().splitlines()]
    samplefile = run/'memory.jsonl'
    if len(progress) < 21 or not samplefile.exists():
        return None
    start, end = [datetime.fromisoformat(progress[i]['utc']) for i in (5, 20)]
    pids = {p['pid'] for s in progress[5:21] for p in s['processes']}
    pids.add(progress[5]['hostPid'])
    values, errors = [], []
    for line in samplefile.read_text(encoding='utf-8-sig').splitlines():
        row = json.loads(line)
        if not start <= datetime.fromisoformat(row['utc']) <= end:
            continue
        if 'counterError' in row:
            errors.append(row['counterError']); continue
        parts = [c['value'] for c in row.get('counters', []) if
                 (pid := re.search(r'pid_(\d+)_', c['path'], re.I)) and int(pid[1]) in pids]
        if parts:
            values.append(sum(parts)/1048576)
    return {'dedicatedMiB':stats(values),'counterErrors':list(set(errors)),'pids':sorted(pids),
            'sampleWindow':'from completion of tick 5 through completion of tick 20'}


def trace_pair(a, b, name):
    left,right=a['traces'][name],b['traces'][name]
    box=left['probe']
    def field(entry, key):
        return unpack(entry[key],box['width'],box['height'])
    a_sel,b_sel=field(left,'selection'),field(right,'selection')
    ray=field(left,'deflected')
    active=ray[...,3]==1
    a_s3=(a_sel[...,3]==0)&(abs(a_sel[...,2]-.733150292618528)<.001)&active
    b_s3=(b_sel[...,3]==0)&(abs(b_sel[...,2]-.733150292618528)<.001)&active
    common=a_s3 & b_s3
    src_a,src_b=field(left,'source'),field(right,'source')
    az=np.degrees(np.arctan2(ray[...,0],-ray[...,2]))
    delta=(az-42.006417515823+180)%360-180
    # Boundary proximity comes from the half-float deflected ray, not from a
    # test-specific shader selection override.
    near_lower=active & (abs(delta + 25)<=1)
    near_upper=active & (abs(delta - 35)<=1)
    return {'active':int(active.sum()),'s3Left':int(a_s3.sum()),'s3Primary':int(b_s3.sum()),
            's3ContextMismatches':int((a_s3!=b_s3).sum()),
            'sameRayAllSource':compare(src_a,src_b),'sameRayAllLens':compare(field(left,'raw'),field(right,'raw')),
            'incoming':compare(field(left,'incoming'),field(right,'incoming')),
            'deflected':compare(ray,field(right,'deflected')),
            's3SourceParity':compare(src_a[common],src_b[common]) if common.any() else None,
            's3MaxUVDelta':float(abs(a_sel[common,:2]-b_sel[common,:2]).max()) if common.any() else None,
            'nearLower':int(near_lower.sum()),'nearUpper':int(near_upper.sum()),
            's3UVMin': a_sel[a_s3,:2].min(axis=0).tolist() if a_s3.any() else None,
            's3UVMax': a_sel[a_s3,:2].max(axis=0).tolist() if a_s3.any() else None}, a_s3


def main():
    p=argparse.ArgumentParser(); p.add_argument('group',type=Path); args=p.parse_args()
    group=args.group.resolve(); out=group/'analysis'; out.mkdir(exist_ok=False)
    runs={arm:next((group/arm).glob('run-*')) for arm in ['control','candidate']}
    data={}; perf={}; invalid=[]
    for arm,run in runs.items():
        data[arm]={}; perf[arm]={'dedicatedMemory':memory(run),'contexts':{}}
        for path in sorted((run/'metrics').glob('r29-??-*.json')):
            d=load(path); d['stem']=path.stem
            if not d['controlled']:
                invalid.append({'arm':arm,'tick':d['tick'],'display':d['display'],'error':d.get('error'),
                                'path':str(path),'checks':d['checks']})
            data[arm].setdefault(d['tick'],{})[d['display']]=d
        for display,num in [('left',1),('primary',3),('right',2)]:
            sequence=[frames[display] for frames in data[arm].values() if display in frames and frames[display]['controlled']]
            timerfile=next((run/'metrics').glob(f'r29-timers-*DISPLAY{num}.json'),None)
            t=load(timerfile) if timerfile else {'available':False,'disjoint':None,'results':[]}
            valid={d['tick'] for d in sequence}
            perf[arm]['contexts'][display]={'cpuSubmissionMs':stats([d['cpuSubmissionMs'] for d in sequence]),
                'renderAndFinishMs':stats([d['renderAndFinishMs'] for d in sequence]),
                'gpuQueryMs':stats([i['gpuMs'] for i in t['results'] if i['gpuMs'] is not None and i['tick'] in valid]),
                'gpuTimerAvailable':t['available'],'gpuTimerDisjoint':t['disjoint'],
                'sourceDrawCounts':sorted({d['resources']['extraDrawCalls'] for d in sequence})}
    rows=[]; prev={}; movie=None; video_error=None
    try:
        import cv2
        movie=cv2.VideoWriter(str(out/'yaw-sweep.avi'),cv2.VideoWriter_fourcc(*'MJPG'),8,(1088,288))
        if not movie.isOpened():
            movie=None; video_error='VideoWriter could not open MJPG'
    except ImportError:
        video_error='OpenCV unavailable'
    for tick in sorted(data['control'].keys() & data['candidate'].keys()):
        groups={a:data[a][tick] for a in data}
        row={'tick':tick,'yaw':next(iter(groups['control'].values()))['yaw']}
        rows.append(row)
        comparable=all(len(g)==3 for g in groups.values()) and len({d['stateKey'] for g in groups.values() for d in g.values()})==1
        row['valid']=comparable and all(d['controlled'] for g in groups.values() for d in g.values())
        if not comparable:
            continue
        canvas=Image.new('RGB',(1088,288)); draw=ImageDraw.Draw(canvas)
        for col,(arm,g) in enumerate(groups.items()):
            images={z:np.asarray(Image.open(runs[arm]/'captures'/f"{d['stem']}-native.png").convert('RGB')) for z,d in g.items()}
            x=col*544
            draw.text((x+4,4),f"{arm} yaw {row['yaw']:+.3f} (native pixel crops)",fill='white')
            draw.text((x+4,20),'Left/primary join at panel x384',fill='white')
            canvas.paste(Image.fromarray(np.concatenate([images['left'][900:1160,3456:3840],
                        images['primary'][180:440,:160]],axis=1)),(x,28))
            if not row['valid']:
                draw.text((x+320,4),'INVALID CONTROL',fill='yellow')
                continue
            metric={'nativeLeftPrimary':join(images['left'],images['primary'],3840,720),
                    'nativePrimaryRight':join(images['primary'],images['right'],2560,360,720)}
            for name,a,b in [('left-primary','left','primary'),('primary-right','primary','right')]:
                box=next(k for k in g[a]['boxes'] if k['name']==name)
                metric[name]={k:compare(*[unpack(g[z]['captures'][k][name],box['width'],box['height']) for z in [a,b]],
                        encoded=k=='post') for k in ['raw','post']}
            for name in ['r7','feature-and-boundary']:
                result, selection=trace_pair(g['left'],g['primary'],name)
                prior=prev.get((arm,name))
                result['leftS3SwitchesFromPrior']=(int((prior[1]!=selection).sum()) if prior and prior[0]==tick-1 else None)
                prev[(arm,name)]=(tick,selection); metric[name]=result
            row[arm]=metric
        if movie:
            movie.write(cv2.cvtColor(np.asarray(canvas),cv2.COLOR_RGB2BGR))
        if tick in (0,15,26):
            canvas.save(out/f'pose-{tick:02}.png')
    if movie:
        movie.release()
    summary={'runs':{a:str(v) for a,v in runs.items()},'performance':perf,'trajectory':rows,
             'invalid':invalid,'videoError':video_error}
    (out/'summary.json').write_text(json.dumps(summary,indent=2),encoding='utf-8')
    print(json.dumps({'validPairs':sum(r['valid'] for r in rows),'totalPairs':len(rows),'invalid':invalid,
                      'performance':perf,'exactAnchor':next((r for r in rows if r['yaw']==6.815),None)},indent=2))


if __name__=='__main__':
    main()
