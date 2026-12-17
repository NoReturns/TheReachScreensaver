# Analyse a SAT-07 native session: pacing, panorama synchronization, memory, seams and errors.
#   python analyse-sat07.py <work dir>      writes <work>/analysis.json and prints a summary
# Seam method: the owner's displays tile the virtual desktop in physical pixels (DISPLAY2 3840x2160 at (-3840,-720),
# DISPLAY1 2560x1440 at (0,0), DISPLAY3 1920x1080 at (2560,360)). Across each shared edge, the luminance profile of the
# 3 columns either side is compared over the overlapping rows; the best vertical shift within +-48 px should be 0 and the
# step across the edge should match the step between neighbouring columns inside each display.
import json, sys, os, glob
import numpy as np
from PIL import Image

work = sys.argv[1]
res = json.load(open(os.path.join(work, 'results.json'), encoding='utf-8'))
out = {}

# Pacing and synchronization per stage.
stages = {}
for p in res['polls']:
    s = p['stage'] or 'other'
    st = stages.setdefault(s, {'polls': 0, 'capturing': 0, 'seqSpread': [], 'pacing': [[] for _ in p['pacing']]})
    st['polls'] += 1
    seqs = [x for x in p['sequences'] if x is not None]
    if len(seqs) == len(p['sequences']): st['seqSpread'].append(max(seqs) - min(seqs))
    for i, pc in enumerate(p['pacing']):
        if pc.get('n'): st['pacing'][i].append(pc)
display = [l['canvas'][0] if isinstance(l['canvas'][0], str) else 'x'.join(map(str, l['canvas'])) for l in res.get('layout', [])]
def merge(rows):
    n = sum(r['n'] for r in rows)
    if not n: return None
    return {'frames': n, 'fps': None, 'p50': float(np.median([r['p50'] for r in rows])), 'p95max': max(r['p95'] for r in rows),
            'p99max': max(r['p99'] for r in rows), 'max': max(r['max'] for r in rows), 'over50': sum(r['over50'] for r in rows),
            'over100': sum(r['over100'] for r in rows)}
out['stages'] = {}
for s, st in stages.items():
    seconds = st['polls'] * 2
    rows = []
    for i, pc in enumerate(st['pacing']):
        m = merge(pc)
        if m: m['fps'] = round(m['frames'] / max(seconds, 1), 1)
        rows.append({'display': display[i] if i < len(display) else i, **(m or {})})
    sp = st['seqSpread']
    out['stages'][s] = {'seconds': seconds, 'seqSpreadMax': max(sp) if sp else None,
                        'seqSpreadP95': float(np.percentile(sp, 95)) if sp else None, 'pacing': rows}

# Field/near-plane state seen during the traversal (primary only is enough: all displays report the same corridor).
near = [p for p in res['polls'] if p['stage'] and 'saturn-rings' in p['stage']]
out['traversal'] = {'polls': len(near), 'nearLoweredPolls': sum(1 for p in near if any((s or {}).get('nearLowered') for s in p['saturn'])),
                    'corridorErrors': sorted({(s or {}).get('error') for p in near for s in p['saturn'] if (s or {}).get('error')}),
                    'contextLost': max((max(p['lost']) for p in res['polls']), default=0)}

# Memory.
rows = []
for line in open(os.path.join(work, 'memory.jsonl'), encoding='utf-8-sig'):
    line = line.strip().lstrip('﻿')
    if line: rows.append(json.loads(line))
marks = {m['label']: m['t'] for m in res['marks']}
def phase(t):
    if t < marks.get('launch', '~'): return 'baseline'
    if 'post-shutdown-start' in marks and t >= marks['post-shutdown-start']: return 'post-shutdown'
    return 'playback'
mem = {}
for r in rows:
    ph = phase(r['t'])
    m = mem.setdefault(ph, {'samples': 0, 'committedGB': [], 'availableGB': [], 'pagesPerSec': [], 'pageReadsPerSec': [], 'cpu': [],
                            'gpuUsedMiB': [], 'gpuUtil': [], 'reachPrivateMB': [], 'reachWsMB': [], 'reachWsPrivateMB': [],
                            'reachDedicatedMB': [], 'reachSharedMB': [], 'processes': [], 'compressionMB': []})
    s = r['system']; m['samples'] += 1
    m['committedGB'].append(s.get('committed bytes', 0) / 2**30); m['availableGB'].append(s.get('available mbytes', 0) / 1024)
    m['pagesPerSec'].append(s.get('pages/sec', 0)); m['pageReadsPerSec'].append(s.get('page reads/sec', 0)); m['cpu'].append(s.get('% processor time', 0))
    m['compressionMB'].append(s.get('memory compression ws mb', 0))
    g = r.get('gpu', {}); m['gpuUsedMiB'].append(g.get('usedMiB', 0)); m['gpuUtil'].append(g.get('utilization', 0))
    m['reachDedicatedMB'].append(g.get('reachDedicatedMB', 0)); m['reachSharedMB'].append(g.get('reachSharedMB', 0))
    reach = r.get('reach') or []
    m['reachPrivateMB'].append(sum(p['privateMB'] for p in reach)); m['reachWsMB'].append(sum(p['wsMB'] for p in reach))
    m['reachWsPrivateMB'].append(sum(p['wsPrivateMB'] for p in reach)); m['processes'].append(len(reach))
    if reach: m.setdefault('byType', {}).update({})
summary = {}
for ph, m in mem.items():
    f = lambda k, fn=np.mean: round(float(fn(m[k])), 2) if m[k] else None
    summary[ph] = {'samples': m['samples'], 'committedGB': [f('committedGB', min), f('committedGB', max)],
                   'availableGBmin': f('availableGB', min), 'pagesPerSecMean': f('pagesPerSec'), 'pagesPerSecMax': f('pagesPerSec', max),
                   'pageReadsPerSecMax': f('pageReadsPerSec', max), 'cpuMean': f('cpu'), 'compressionMBmax': f('compressionMB', max),
                   'gpuUsedMiB': [f('gpuUsedMiB', min), f('gpuUsedMiB', max)], 'gpuUtilMean': f('gpuUtil'),
                   'reachPrivateMB': [f('reachPrivateMB', min), f('reachPrivateMB', max)], 'reachWsPrivateMBmax': f('reachWsPrivateMB', max),
                   'reachWsMBmax': f('reachWsMB', max), 'reachDedicatedMBmax': f('reachDedicatedMB', max),
                   'reachSharedMBmax': f('reachSharedMB', max), 'reachProcessesMax': f('processes', max)}
out['memory'] = summary
# Peak per-process breakdown during playback.
peak = max((r for r in rows if phase(r['t']) == 'playback'), key=lambda r: sum(p['privateMB'] for p in r.get('reach') or []), default=None)
if peak: out['memoryPeakProcesses'] = sorted(peak['reach'], key=lambda p: -p['privateMB'])

# Seams.
layout = {'3840x2160': (-3840, -720), '2560x1440': (0, 0), '1920x1080': (2560, 360)}
def lum(path):
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.float64) / 255
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
def edge(left, right, lx, ly, rx, ry):
    top, bottom = max(ly, ry), min(ly + left.shape[0], ry + right.shape[0])
    a = left[top - ly:bottom - ly, -3:].mean(axis=1); b = right[top - ry:bottom - ry, :3].mean(axis=1)
    inner = np.abs(left[top - ly:bottom - ly, -6:-3].mean(axis=1) - a).mean() + np.abs(right[top - ry:bottom - ry, 3:6].mean(axis=1) - b).mean()
    best, score = 0, -2
    for shift in range(-48, 49):
        x, y = (a[48 + shift:len(a) - 48 + shift], b[48:len(b) - 48]) if True else None
        if x.std() < 1e-4 or y.std() < 1e-4: continue
        c = float(np.corrcoef(x, y)[0, 1])
        if c > score: best, score = shift, c
    return {'rows': int(bottom - top), 'bestShiftPx': best, 'corr': round(score, 3), 'meanStep': round(float(np.abs(a - b).mean()), 4),
            'innerStep': round(float(inner / 2), 4)}
caps = {}
for f in glob.glob(os.path.join(work, 'captures', '*.jpg')):
    name = os.path.basename(f)[:-4]; cid, size = name.rsplit('-', 1)
    caps.setdefault(cid, {})[size] = f
out['seams'] = {}
for cid, files in sorted(caps.items()):
    if len(files) != 3: continue
    img = {k: lum(v) for k, v in files.items()}
    out['seams'][cid] = {'left|primary': edge(img['3840x2160'], img['2560x1440'], *layout['3840x2160'], *layout['2560x1440']),
                         'primary|right': edge(img['2560x1440'], img['1920x1080'], *layout['2560x1440'], *layout['1920x1080'])}
out['errors'] = res.get('errors', []); out['warnings'] = res.get('warnings', [])[:20]
out['harnessEvents'] = res.get('harnessEvents'); out['failure'] = res.get('failure'); out['marks'] = res['marks']
json.dump(out, open(os.path.join(work, 'analysis.json'), 'w'), indent=1)
print(json.dumps({k: out[k] for k in ('stages', 'traversal', 'memory', 'seams', 'failure')}, indent=1)[:12000])
print('errors', len(out['errors']), 'warnings', len(out['warnings']))
