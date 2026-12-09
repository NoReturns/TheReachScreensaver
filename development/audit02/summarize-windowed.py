"""Summarize native-window memory and frame evidence without owner process names."""
import json
import statistics
import sys
from datetime import datetime, timezone
from pathlib import Path

root = Path(sys.argv[1]).resolve()
MIB = 1024**2


def median(rows, field):
    values = [row[field] for row in rows if row.get(field) is not None]
    return round(statistics.median(values), 1) if values else None


def phase(rows, label):
    subset = [row for row in rows if row['phase'] == label]
    if not subset:
        return None
    figures = []
    for row in subset:
        system = row.get('memory') or {}
        processes = [item for item in row['processes'] if item['reach']]
        adapters = row.get('gpuAdapters', [])
        gpu_engines = row.get('activeGpuEngines', [])
        compression = next((item for item in row['processes'] if item['name'] == 'Memory Compression'), {})
        figures.append({
            'availableMib': system.get('AvailableBytes', 0) / MIB if system else None,
            'systemCommitMib': system.get('CommittedBytes', 0) / MIB if system else None,
            'commitLimitMib': system.get('CommitLimit', 0) / MIB if system else None,
            'hardReadOperationsPerSec': system.get('PageReadsPersec'),
            'pageInputPerSec': system.get('PagesInputPersec'),
            'pageOutputPerSec': system.get('PagesOutputPersec'),
            'cpuPct': row.get('cpuPct'),
            'gpuDedicatedMib': sum(adapter['DedicatedUsage'] for adapter in adapters) / MIB if adapters else None,
            'gpuSharedMib': sum(adapter['SharedUsage'] for adapter in adapters) / MIB if adapters else None,
            'busiestGpuEnginePct': max((engine['UtilizationPercentage'] for engine in gpu_engines), default=0)
            if adapters else None,
            'compressionProcessWorkingSetMib': compression['workingSetBytes'] / MIB
            if compression.get('workingSetBytes') is not None else None,
            'reachPrivateCommitMib': sum(proc.get('privateCommitBytes') or 0 for proc in processes) / MIB,
            'reachPrivateWorkingSetMib': sum(proc.get('privateWorkingSetBytes') or 0 for proc in processes) / MIB,
            'reachSharedWorkingSetPerProcessSumMib': sum(
                (proc.get('workingSetBytes') or 0) - (proc.get('privateWorkingSetBytes') or 0)
                for proc in processes) / MIB,
        })
    result = {'samples': len(figures), 'medians': {field: median(figures, field) for field in figures[0]}}
    for field in ('reachPrivateCommitMib', 'reachPrivateWorkingSetMib', 'pageInputPerSec',
                  'systemCommitMib', 'availableMib'):
        values = [row[field] for row in figures if row[field] is not None]
        result[field + 'Range'] = [round(min(values), 1), round(max(values), 1)] if values else None
    return result


output = {}
for variant in ('4g', 'dh'):
    path = root / variant / 'windowed-result.json'
    if not path.exists():
        continue
    run = json.loads(path.read_text(encoding='utf-8'))
    rows = run['samples']
    phases = dict.fromkeys(row['phase'] for row in rows)
    arrival = root / variant / 'frames' / 'hercules-arrival.jpg'
    arrival_memory = None
    if arrival.exists():
        capture_time = datetime.fromtimestamp(arrival.stat().st_mtime, timezone.utc)

        def seconds_from_capture(row):
            return (datetime.fromisoformat(row['sampledAt']) - capture_time).total_seconds()

        nearest = min(rows, key=lambda row: abs(seconds_from_capture(row)))
        arrival_memory = phase([nearest], nearest['phase'])
        arrival_memory['sampleSecondsFromArrivalFrame'] = round(seconds_from_capture(nearest), 2)
    output[variant] = {
        'startupMs': run.get('startupMs'),
        'kernelResponseBytes': run.get('kernelResponseBytes'),
        'stills': len(run['stills']),
        'sequences': [{key: value for key, value in seq.items() if key != 'frames'}
                      for seq in run['sequences']],
        'compatibility': run['compatibility'],
        'reportedError': run.get('error'),
        'reachTreeRoles': sorted({proc['role'] for row in rows for proc in row['processes']
                                  if proc['reach'] and proc.get('role')}),
        'nearestArrivalMemorySample': arrival_memory,
        'unavailableCounters': sorted({name for row in rows for name in row['unavailable']}),
        'unattributedSharedWorkingSet': 'Per-process sums can overlap. Do not add to physical totals.',
        'phases': {label: phase(rows, label) for label in phases},
    }
(root / 'performance-summary.json').write_text(json.dumps(output, indent=2) + '\n', encoding='utf-8')
