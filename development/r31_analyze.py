"""Analyze the bounded R31 callback, pose, GPU, memory and native still evidence."""
from bisect import bisect_right
from datetime import datetime
import json
import math
from pathlib import Path
import re
import sys

import numpy as np
from PIL import Image, ImageDraw
from r28_analyze import join
from r30_analyze import lines, read, stats


DISPLAYS = {'left':1, 'primary':3, 'right':2}
ARMS = ['control', 'candidate']
STEP = 1000 / 120


def intervals(times, period):
    gaps = [b-a for a,b in zip(times,times[1:])]
    assert gaps and all(t > 0 for t in gaps)
    result = stats(gaps)
    result['p99'] = float(np.percentile(gaps,99))
    if period:
        result['nearOneRefresh'] = sum(.5*period <= gap < 1.5*period for gap in gaps)
        result['multiRefreshGaps'] = sum(gap >= 1.5*period for gap in gaps)
        result['estimatedSkippedRefreshOpportunities'] = sum(max(0,int(gap/period+.5)-1) for gap in gaps)
    return result


def pose(seq):
    i = min(seq, 960 - seq)
    if i < 381:
        return 6 + .815*i/381
    if i <= 393:
        return 6.815
    return 6.815 + .185*(i-393)/87


def dedicated(run, env, end):
    assert env['hostPid'] == end['hostPid']
    pids = {env['hostPid'], *(p['pid'] for data in (env,end) for p in data['processes'])}
    lo = env['epoch'] + 3000
    hi = lo + 8000
    used, errors = [], []
    for item in lines(run/'memory.jsonl'):
        ts = datetime.fromisoformat(item['utc']).timestamp()*1000
        if item.get('counterError'):
            errors.append({'utc':item['utc'],'error':item['counterError']})
        if not lo <= ts < hi:
            continue
        values = {}
        for counter in item.get('counters',[]):
            match = re.search(r'pid_(\d+)_',counter['path'],re.I)
            if match and int(match[1]) in pids:
                values[match[1]] = values.get(match[1],0) + counter['value']/1048576
        if values:
            used.append({'utc':item['utc'],'mib':sum(values.values()),'byPidMiB':values})
    return {'processIds':sorted(pids),'statsMiB':stats(s['mib'] for s in used),'samples':used,'errors':errors}


def sync(frames, epoch):
    returned = {name:[r['returned'] for r in rows] for name,rows in frames.items()}
    pairs = [('left','primary'),('primary','right'),('left','right')]
    result = {f'{a}-{b}':{'sourceSeq':[],'virtualMs':[],'yaw':[]} for a,b in pairs}
    lo = max(rows[0] for rows in returned.values())
    hi = min(rows[-1] for rows in returned.values())
    ages = {name:[] for name in frames}
    for slot in range(960):
        t = epoch+3000+slot*STEP
        if not lo <= t <= hi:
            continue
        sampled = {name:frames[name][bisect_right(rows,t)-1] for name,rows in returned.items()}
        for name,row in sampled.items():
            ages[name].append(t-(epoch+3000+row['seq']*STEP))
        for a,b in pairs:
            pair = result[f'{a}-{b}']
            pair['sourceSeq'].append(abs(sampled[a]['sequence']-sampled[b]['sequence']))
            pair['virtualMs'].append(abs(sampled[a]['seq']-sampled[b]['seq'])*STEP)
            pair['yaw'].append(abs(sampled[a]['yaw']-sampled[b]['yaw']))
    return {'comparisons':{key:{metric:stats(values) for metric,values in row.items()} for key,row in result.items()},
            'poseAgeMs':{key:stats(values) for key,values in ages.items()}}


def analyze(path, arm):
    run, = (path/arm).glob('run-*')
    assert read(run/'r31-run.json')['exitCode'] == 0
    metrics = run/'metrics'
    env = read(metrics/'r31-environment.json')
    end = read(metrics/'r31-end.json')
    modes = {d['Name']:d['mode'] for d in env['displays']}
    assert modes == {d['Name']:d['mode'] for d in end['displays']}
    raw = {r['display']:r for r in read(metrics/'r31-live.json')}
    frames = {name:raw[name]['frames'] for name in DISPLAYS}
    primary = {r['sequence']:r for r in frames['primary']}
    contexts = {}
    for name, number in DISPLAYS.items():
        row = raw[name]
        data = frames[name]
        callback = row['callbacks']
        rate = modes[fr'\\.\DISPLAY{number}']['refreshHz']
        period = 1000/rate if rate else None
        assert row['phase']=='done' and row['arm']==arm and row['epoch']==env['epoch']
        assert row['warmFrames'] > 0 and len(callback) > 1 and len(data) > 1
        assert not row['contextLost'] and row['glError']==0
        assert len({f['sequence'] for f in data}) == len(data)
        assert all(b['sequence']>a['sequence'] for a,b in zip(data,data[1:]))
        assert all(f['callbackUtc'] in callback and f['returned']>=f['start'] for f in data)
        # Cross-document clocks are rounded independently at roughly 0.1 ms.
        assert all(f['start']>=f['published']-.2 for f in data)
        assert all(0<=f['seq']<960 and abs(f['yaw']-pose(f['seq']))<1e-9 for f in data)
        assert all(all(f[k]==primary[f['sequence']][k] for k in ('seq','yaw','published','poseCallback')) for f in data)
        assert any(f['yaw']==6.815 for f in data), f'{name} missed the exact live anchor'
        valid_gpu = [g for g in row['gpu'] if row['gpuAvailable'] and not row['disjoint']
                     and g['gpuMs'] and math.isfinite(g['gpuMs']) and g['gpuMs'] > 0]
        missed = data[-1]['sequence']-data[0]['sequence']+1-len(data)
        contexts[name] = {
            'refreshHz':rate,'warmFrames':row['warmFrames'],'frames':len(data),'callbacks':len(callback),
            'callbacksWithoutNewPose':len(callback)-len(data),'skippedPrimarySequencesWithinSpan':missed,
            'firstTick':data[0]['seq'],'lastTick':data[-1]['seq'],
            'yawMin':min(f['yaw'] for f in data),'yawMax':max(f['yaw'] for f in data),
            'anchorFrames':sum(f['yaw']==6.815 for f in data),
            'callbackIntervalsMs':intervals(callback,period),
            'submissionIntervalsMs':intervals([f['start'] for f in data],period),
            'returnIntervalsMs':intervals([f['returned'] for f in data],period),
            'cpuDrawMs':stats(f['returned']-f['start'] for f in data),
            'poseAgeAtSubmissionMs':stats(f['start']-f['poseCallback'] for f in data),
            'channelDeliveryMs':stats(f['received']-f['published'] for f in data if 'received' in f),
            'gpuMs':stats(g['gpuMs'] for g in valid_gpu),
            'gpuAvailabilityDelayMs':stats(g['availableUtc']-data[g['frame']]['returned'] for g in valid_gpu),
            'gpuRejected':len(row['gpu'])-len(valid_gpu)+len(row['unresolved']),
            'gpuDisjoint':row['disjoint'],'gpuAvailable':row['gpuAvailable'],'gpuSkipped':row['skipped'],
        }
    assert len({r['initialKey'] for r in raw.values()}) == 1
    stills = {(f['pose'],f['display']):f for f in read(metrics/'r31-stills.json')}
    assert len(stills)==9
    return {'run':str(run),'environment':env,'contexts':contexts,
            'sync':sync(frames,env['epoch']),'memory':dedicated(run,env,end)}, raw['primary']['initialKey'], stills


def visuals(path, stills):
    sheet = Image.new('RGB',(1536, 3*305))
    draw = ImageDraw.Draw(sheet)
    result = {}
    for row, pose_key in enumerate(('6.78','6.815','6.86')):
        result[pose_key] = {}
        keys = set()
        for col, arm in enumerate(ARMS):
            images = {}
            for display in DISPLAYS:
                saved = stills[arm][pose_key,display]
                keys.add(saved['stateKey'])
                im = Image.open(saved['path']).convert('RGB')
                assert im.size == (saved['width'],saved['height'])
                images[display] = np.asarray(im)
            result[pose_key][arm] = {
                'leftPrimary':join(images['left'],images['primary'],3840,720),
                'primaryRight':join(images['primary'],images['right'],2560,360,720)}
            crop = np.concatenate((images['left'][900:1180,3328:3840],images['primary'][180:460,:256]), axis=1)
            x, y = col*768, row*305
            draw.text((x+8,y+6),f'{arm} +{pose_key} deg - physical x3328..4095, y900..1179',fill='white')
            sheet.paste(Image.fromarray(crop),(x,y+25))
        assert len(keys)==1
    sheet.save(path/'r31-native-join-review.png')
    return result


def main(path):
    report, keys, stills = {}, {}, {}
    for arm in ARMS:
        report[arm], keys[arm], stills[arm] = analyze(path,arm)
    assert len(set(keys.values())) == 1
    report['stills'] = visuals(path,stills)
    with (path/'r31-analysis.json').open('x',encoding='utf-8') as output:
        json.dump(report,output,indent=2)


if __name__ == '__main__':
    main(Path(sys.argv[1]))
