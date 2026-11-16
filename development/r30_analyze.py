"""Summarize the paced R30 replay from saved frame, query and Windows counter evidence."""
from collections import Counter, defaultdict
from datetime import datetime
import json
import math
from pathlib import Path
import re
from statistics import median, quantiles
import sys


CONTEXTS = {'left': 1, 'primary': 3, 'right': 2}
ARMS = ['control', 'candidate']


def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def lines(path):
    return [json.loads(line) for line in path.read_text(encoding='utf-8-sig').splitlines() if line]


def stats(values):
    data = list(values)
    if not data:
        return {'n': 0}
    return {'n': len(data), 'min': min(data), 'median': median(data),
            'p95': quantiles(data, n=100, method='inclusive')[94] if len(data) > 1 else data[0], 'max': max(data)}


def memory_samples(run, progress):
    first, last = (datetime.fromisoformat(progress[i]['utc']) for i in (0, -1))
    seen = set()
    episodes = []
    for point in progress:
        processes = {p['pid']: p['kind'] for p in point['processes']}
        processes[point['hostPid']] = 'Host'
        episodes.append((datetime.fromisoformat(point['utc']), processes))
    errors = []
    samples = []
    for sample in lines(run / 'memory.jsonl'):
        utc = datetime.fromisoformat(sample['utc'])
        if 'counterError' in sample:
            errors.append(sample['counterError'])
        if not first <= utc <= last or utc in seen:
            continue
        seen.add(utc)
        pids = next(p for t, p in reversed(episodes) if t <= utc)
        per_pid = defaultdict(float)
        for entry in sample.get('counters', []):
            match = re.search(r'pid_(\d+)_', entry['path'], re.I)
            if match and int(match[1]) in pids:
                per_pid[int(match[1])] += entry['value'] / (1024 * 1024)
        if per_pid:
            samples.append({'utc':sample['utc'], 'mib':sum(per_pid.values()),
                            'processes':{pid: {'kind':pids[pid], 'mib':value} for pid, value in per_pid.items()}})
    return {'samples':samples, 'statsMiB':stats(s['mib'] for s in samples), 'errors':sorted(set(errors))}


def analyze_arm(path, arm):
    run, = (path / arm).glob('run-*')
    assert read(run / 'r30-run.json')['exitCode'] == 0
    metrics = run / 'metrics'
    environment = read(metrics / 'r30-environment.json')
    warm = environment['warm']
    measured = environment['measured']
    raw_frames = lines(metrics / 'r30-frames.jsonl')
    assert len(raw_frames) == (warm + measured) * 3
    frames = {(r['tick'], r['result']['display']):r for r in raw_frames}
    progress = lines(metrics / 'r30-progress.jsonl')
    assert [p['tick'] for p in progress] == list(range(warm + measured))
    progress = progress[warm:]
    times = {}
    invalid = []
    resources = {}
    for display, number in CONTEXTS.items():
        observed = read(metrics / f'r30-timers-____DISPLAY{number}.json')
        values = {(t['tick'], t['stage']):t['gpuMs'] for t in observed['results']}
        if len(values) != len(observed['results']):
            raise ValueError('Duplicate timer result')
        distinct = set()
        for tick in range(warm + measured):
            result = frames[tick, display]['result']
            assert result['controlled'] and result['arm'] == arm
            distinct.add(json.dumps(result['resources'], sort_keys=True))
            if result['warm']:
                continue
            stages = ['full']
            if result['component']:
                stages = ['beforeS3', 'afterS3'] + (['s3'] if arm == 'candidate' else [])
            for stage in stages:
                value = values.pop((tick, stage), None)
                if observed['available'] and not observed['disjoint'] and value and math.isfinite(value) and value > 0:
                    times[display, tick, stage] = value
                else:
                    invalid.append([display, tick, stage])
        assert not values
        resources[display] = [json.loads(r) for r in sorted(distinct)]
    assert len(frames) == (warm + measured) * 3
    schedules = {}
    for display in CONTEXTS:
        steady = [frames[p['tick'], display] for p in progress]
        schedules[display] = {
            'submitIntervalMs':stats(b['submitMs'] - a['submitMs'] for a,b in zip(steady, steady[1:])),
            'deferredFrames':sum(r['retries'] > 0 for r in steady),
            'maxRetries':max(r['retries'] for r in steady),
            'cpuSubmissionMs':stats(r['result']['cpuSubmissionMs'] for r in steady),
        }
    output = {'run':str(run), 'environment':environment, 'resources':resources,
              'invalidQueries':invalid, 'memory':memory_samples(run, progress), 'schedule':schedules,
              'batchIntervalMs':stats(b['batchStartMs'] - a['batchStartMs'] for a,b in zip(progress, progress[1:])),
              'batchLatenessMs':stats(p['batchStartMs'] - p['dueMs'] for p in progress),
              'batchDispatchMs':stats(p['endMs'] - p['batchStartMs'] for p in progress),
              'overruns':sum(p['endMs'] - p['batchStartMs'] > environment['periodMs'] for p in progress),
              'yawCounts':dict(Counter(frames[p['tick'], 'left']['result']['yaw'] for p in progress))}
    return output, frames, times


def series(times):
    values = defaultdict(dict)
    for (display, tick, stage), gpu_ms in times.items():
        values[f'{display}.{stage}'][tick] = gpu_ms
    before, after = values['left.beforeS3'], values['left.afterS3']
    remainder = {tick:before[tick] + after[tick] for tick in before.keys() & after.keys()}
    values['left.remainder'] = remainder
    return values


def main(path):
    report, frames, times = {}, {}, {}
    for arm in ARMS:
        report[arm], frames[arm], times[arm] = analyze_arm(path, arm)
    assert frames['control'].keys() == frames['candidate'].keys()
    for key in frames['control']:
        a, b = (frames[arm][key]['result'] for arm in ARMS)
        assert (a['stateKey'], a['warm'], a['component'], a['yaw']) == (b['stateKey'], b['warm'], b['component'], b['yaw'])
    assert report['control']['environment']['layout'] == report['candidate']['environment']['layout']
    control, candidate = (series(times[arm]) for arm in ARMS)
    for arm, data in zip(ARMS, [control, candidate]):
        report[arm]['gpuMs'] = {kind:stats(by_tick.values()) for kind,by_tick in data.items()}
    paired = {key:stats(candidate[key][t] - control[key][t] for t in candidate[key].keys() & control[key].keys())
              for key in sorted(candidate.keys() & control.keys())}
    report['matchedDeltaMs'] = paired
    # A component frame follows its full-frame partner at the same yaw.
    s3 = candidate['left.s3']
    left_full = candidate['left.full']
    control_full = control['left.full']
    report['fullDeltaLessPairedS3Ms'] = stats(left_full[t] - control_full[t] - s3[t+1]
        for t in (left_full.keys() & control_full.keys()) if t+1 in s3)
    report['anchorGpuMs'] = {arm:{key:stats(v for t,v in by_tick.items()
                                          if frames[arm][t, 'left']['result']['yaw'] == 6.815)
                                for key,by_tick in data.items()}
                             for arm,data in zip(ARMS, [control,candidate])}
    output = path / 'r30-analysis.json'
    with output.open('x', encoding='utf-8') as stream:
        json.dump(report, stream, indent=2)
    print(output)


if __name__ == '__main__':
    main(Path(sys.argv[1]))
