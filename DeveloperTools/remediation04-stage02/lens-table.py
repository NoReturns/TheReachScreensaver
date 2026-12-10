"""Section 4 lens summary: python lens-table.py <perf dir> <tag> -> JSON rows (and a printed table)."""
import json, sys, os, glob
perf, tag = sys.argv[1], sys.argv[2]
rows = []
for d in sorted(glob.glob(os.path.join(perf, f'lens-*-{tag}'))):
    name = os.path.basename(d)[:-len(tag) - 1]
    for build in ('baseline', 'candidate'):
        p = os.path.join(d, f'{build}-t0-r0.json')
        if not os.path.exists(p): continue
        r = json.load(open(p)); s = r['summary']; w = s.get('windowed', {}); m = r['marks']
        t0 = m.get('cruise', m.get('ready'))
        win = {k: (v['intervals']['p99'], v['intervals']['max']) for k, v in w.items() if k != 'all'}
        res = [e['value'] for e in r['log'] if 'eval' in e]
        layers = [x for x in (r.get('readiness') or []) if x['subject'].startswith('layer:')]
        layer = next((x for x in layers if 'eligible' in x['milestones']), layers[-1] if layers else None)
        f = r['frames']; f = [f[i:i + 3] for i in range(0, len(f), 3)]
        first = f[0][0] if f else 0
        # Steady-state cadence: every interval after the first rendered frame plus one second.
        later = sorted(f[i + 1][0] - f[i][0] for i in range(len(f) - 1) if f[i][0] > first + 1000)
        steady = {'p99': round(later[int(.99 * len(later))], 1), 'max': round(later[-1], 1)} if later else None
        firstFrame = {'atMs': round(first - t0), 'ms': round(f[0][1], 1)} if f else None
        rows.append({'case': name, 'build': build, 'allMax': s['intervals']['max'], 'links': None,
            'windows': win, 'steady': steady, 'firstFrame': firstFrame, 'startupWorst': s['worst'][0]['ms'] if s['worst'] else None,
            'res': res, 'layer': layer and {'subject': layer['subject'], **{k: round(v - t0) for k, v in layer['milestones'].items()}, **layer['notes']}})
json.dump(rows, open(os.path.join(perf, f'lens-summary-{tag}.json'), 'w'), indent=1)
for x in rows:
    rs = x['res']
    print(f"{x['case']:28s} {x['build']:9s} max {x['allMax']:6.1f} first {x['firstFrame']} steady {x['steady']} res {[ (q['textures'], q['buffers'], q['programs']) for q in rs if isinstance(q, dict)]} layer {x['layer']}")
