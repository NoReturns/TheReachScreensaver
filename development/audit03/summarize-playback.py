"""Reduce windowed packets to elapsed milestones and private-resource measurements."""
from hashlib import sha256
from pathlib import Path
from statistics import median
import argparse
import json
import math


ROOT = Path(__file__).resolve().parents[2]
ARTIFACT = ROOT / 'artifacts/v17-audit03-refinement'


def percentile(values, fraction):
    return sorted(values)[math.ceil(len(values) * fraction) - 1] if values else None


def memory_range(samples, field):
    values = [r.get('memory', {}).get(field) for r in samples]
    values = [value for value in values if value is not None]
    return {'min': min(values), 'max': max(values)} if values else None


def tree_sum(sample, field):
    values = [p.get(field) for p in sample['processes'] if p['reach']]
    return sum(values) if values and all(value is not None for value in values) else None


def system_load(sample):
    adapters = sample.get('gpuAdapters', [])
    compression = next((p.get('workingSetBytes') for p in sample['processes']
                        if p['name'].lower() == 'memory compression'), None)
    return {
        'phase': sample['phase'], 'cpuPct': sample.get('cpuPct'),
        'memoryCompressionProcessWorkingSetBytes': compression,
        'gpuDedicatedBytes': sum(a['DedicatedUsage'] for a in adapters) if adapters else None,
        'gpuSharedBytes': sum(a['SharedUsage'] for a in adapters) if adapters else None,
        'busiestGpuEnginePct': max((e['UtilizationPercentage'] for e in sample.get('activeGpuEngines', [])), default=0),
    }


def shareable_bounds(sample):
    reach = [p for p in sample['processes'] if p['reach']]
    if not reach or any(p.get('workingSetBytes') is None or p.get('privateWorkingSetBytes') is None for p in reach):
        return None
    shareable = [max(0, p['workingSetBytes'] - p['privateWorkingSetBytes']) for p in reach]
    return {'lowerBytes': max(shareable), 'upperBytes': sum(shareable)}


def sampled_phase(sample):
    phase = sample['phase']
    if phase.startswith('playback:'):
        phase = 'cold:' + phase.removeprefix('playback:')
    if phase.startswith(('cold:', 'warm:')):
        return ' '.join(phase.split()[:2])
    return phase


def timing_rows(data):
    events = data['events']
    rows = []
    for index, event in enumerate(events):
        state = event.get('detail')
        if event['type'] != 'phase' or state['phase']['kind'] != 'cruise':
            continue
        target = state['destinationId']
        arrival = next((e for e in events[index + 1:] if e['type'] == 'phase'
                        and e['detail']['destinationId'] == target
                        and e['detail']['phase']['kind'] in ('observe', 'binary', 'flyby')), None)
        departure = next((e for e in events[index + 1:] if e['type'] == 'phase'
                          and e['detail']['destinationId'] == target
                          and e['detail']['phase']['kind'] == 'departure'), None)

        def offset(e):
            return round((e['at'] - event['at']) / 1000, 3) if e else None

        def first(kind):
            return next((e for e in events if e['type'] == kind and e['target'] == event['target']
                         and event['at'] - 250 <= e['at'] <= (departure['at'] if departure else math.inf)), None)

        ready = first('pointProgramReady')
        draw = next((e for e in events if e['type'] in ('pointLayerSubmitted', 'compactPassSubmitted', 'bodySurfaceSubmitted', 'spacecraftMeshSubmitted')
                     and e['target'] == event['target'] and event['at'] <= e['at']
                     and (departure is None or e['at'] < departure['at'])), None)
        rows.append({'from': state['odometer']['leg']['fromId'], 'to': target, 'direction': state['direction'],
                     'cruiseStartedAtPageMs': event['at'], 'drawnCruiseSeconds': state['phase']['duration'],
                     'distanceKm': state['odometer']['leg']['distanceKm'], 'basis': state['odometer']['leg']['snapshot']['basis'],
                     'geometricEligibilitySeconds': offset(first('geometryEligible') or first('compactEligible') or first('bodyGeometryEligible')),
                     'programPreparationStartSeconds': offset(first('pointProgramStart')),
                     'programReadySeconds': offset(ready), 'firstInstrumentedDrawSeconds': offset(draw),
                     'spacecraftModelStartSeconds': offset(first('spacecraftModelStart')),
                     'spacecraftModelReadySeconds': offset(first('spacecraftModelReady')),
                     'firstInstrumentedDrawType': draw['type'] if draw else None,
                     'firstInstrumentedDrawDetail': draw.get('detail') if draw else None,
                     'readinessHeadroomBeforeDrawSeconds': offset(draw) - offset(ready) if ready and draw else None,
                     'observationStartSeconds': offset(arrival), 'cardVisibleSeconds': offset(first('cardVisible')),
                     'departureSeconds': offset(departure)})
    return rows


def reduce_run(data):
    samples = data['samples']
    baseline = next((s for s in samples if s['phase'] == 'pre-launch'), None)
    active = [s for s in samples if s['reachRoot'] and any(p['reach'] for p in s['processes'])]
    phases = [(label, part) for label, part in [('cold', data), ('warm', data.get('warm'))] if part]
    resources = {}
    for label in dict.fromkeys(sampled_phase(sample) for sample in samples):
        matching = [sample for sample in samples if sampled_phase(sample) == label]
        resources[label] = {'n': len(matching), 'availableBytes': memory_range(matching, 'AvailableBytes'),
                            'commitBytes': memory_range(matching, 'CommittedBytes'),
                            'pagesInputPerSecond': memory_range(matching, 'PagesInputPersec'),
                            'privateCommitBytes': summarize_private(matching, 'privateCommitBytes'),
                            'privateWorkingSetBytes': summarize_private(matching, 'privateWorkingSetBytes')}
    return {
        'profile': data['profile'], 'group': data['group'], 'direction': data['direction'],
        'bundle': data.get('bundle'), 'status': data['status'], 'error': data.get('error'),
        'startupMs': data.get('startupMs'), 'viewport': data.get('viewport'), 'kernelBytes': data.get('kernel'),
        'completedCruiseRestore': 'cruise' in data.get('restoration', {}),
        'passes': {label: {'playbackComplete': part.get('playbackComplete', data['status'] == 'complete'),
                           'legs': timing_rows(part), 'frames': len(part['frames']),
                           'p50GapMs': percentile(part['intervals'], .50), 'p95GapMs': percentile(part['intervals'], .95),
                           'p99GapMs': percentile(part['intervals'], .99), 'maxGapMs': max(part['intervals'], default=None)}
                   for label, part in phases},
        'resourceSamples': len(samples), 'activeSamples': len(active),
        'resourcesBySampledPhase': resources,
        'systemBaseline': {field: baseline['memory'].get(field) for field in ('AvailableBytes', 'CommittedBytes', 'CommitLimit')}
        if baseline else None,
        'detectedPhysicalBytes': baseline.get('installedPhysicalBytes') if baseline else None,
        'systemLoadSamples': [system_load(sample) for sample in samples],
        'activeSystemAvailableBytes': memory_range(active, 'AvailableBytes'),
        'activeSystemCommitBytes': memory_range(active, 'CommittedBytes'),
        'activeSystemPagesInputPerSecond': memory_range(active, 'PagesInputPersec'),
        'activeSystemPageReadsPerSecond': memory_range(active, 'PageReadsPersec'),
        'reachPrivateCommitBytes': summarize_private(active, 'privateCommitBytes'),
        'reachPrivateWorkingSetBytes': summarize_private(active, 'privateWorkingSetBytes'),
        'reachShareableWorkingSetBoundsBySample': [shareable_bounds(sample) for sample in active],
        'reachRoles': sorted({p['role'] for s in active for p in s['processes'] if p['reach'] and p['role']}),
        'counterFailures': sorted({failure for s in samples for failure in s.get('unavailable', [])}),
    }


def summarize_private(samples, field):
    values = [value for s in samples if (value := tree_sum(s, field)) is not None]
    return {'median': median(values), 'max': max(values)} if values else None


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('runs', nargs='+', help='Local windowed-* evidence directory names')
    args = parser.parse_args()
    report = []
    for run in args.runs:
        assert Path(run).name == run and run.startswith('windowed-')
        for result in sorted((ARTIFACT / run).rglob('result.json')):
            raw = result.read_bytes()
            report.append({'file': result.relative_to(ARTIFACT).as_posix(), 'sha256': sha256(raw).hexdigest(),
                           **reduce_run(json.loads(raw))})
    assert report, 'No windowed result files were found'
    (ARTIFACT / 'playback-summary.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
    for row in report:
        print(row['profile'], row['group'], row['direction'], row['status'],
              'cruise restore:', row['completedCruiseRestore'], 'leg windows:', len(row['passes']['cold']['legs']))


if __name__ == '__main__':
    main()
