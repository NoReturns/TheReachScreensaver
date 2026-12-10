"""Compact summary of app-perf.mjs results: python summarize.py <dir> [...]"""
import json, sys, glob, os
def one(p):
    d = json.load(open(p))
    s = d['summary']; w = s.get('windowed', {})
    def g(k, sub, f): return (w.get(k, {}).get(sub) or {}).get(f)
    out = {
        'file': os.path.basename(p), 'frames': s['frames'],
        'all.max': s['intervals']['max'],
        'cruise.p99': g('cruise', 'intervals', 'p99'), 'cruise.max': g('cruise', 'intervals', 'max'),
        'obs.p99': g('observe', 'intervals', 'p99'), 'obs.max': g('observe', 'intervals', 'max'),
        'gpu.cruise.p95': g('cruise', 'gpu', 'p95'), 'gpu.obs.p95': g('observe', 'gpu', 'p95'), 'gpu.obs.max': g('observe', 'gpu', 'max'),
        'worst': [(x['ms'], round(x['start'])) for x in s['worst'][:3]],
        'slowInCruise': [(round(x['ms']), x['detail'].strip()[:40]) for wst in s['worst'] for x in wst['slow'] if wst['start'] > 4000 and x['ms'] > 20],
    }
    t0 = (d.get('marks') or {}).get('cruise') or 0
    out['marks'] = {k: round(v) for k, v in (d.get('marks') or {}).items()}
    out['readiness'] = {x['subject']: dict({m: round(v - t0) for m, v in x['milestones'].items()}, **x.get('notes', {})) for x in (d.get('readiness') or [])}
    return out
for a in sys.argv[1:]:
    for p in sorted(glob.glob(os.path.join(a, '*.json'))):
        print(json.dumps(one(p)))
