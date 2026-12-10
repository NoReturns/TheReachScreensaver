"""Per-trial summary for repeated app-perf runs: python trials.py <scenario dir> [subject-prefix]"""
import json, sys, glob, os, statistics as st
d, prefix = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else 'lensing:')
rows = []
for p in sorted(glob.glob(os.path.join(d, '*-t*-r*.json'))):
    r = json.load(open(p)); f = r['frames']; f = [f[i:i + 3] for i in range(0, len(f), 3)]
    t0 = r['marks'].get('cruise', r['marks']['ready']); first = f[0][0]
    iv = sorted(f[i + 1][0] - f[i][0] for i in range(len(f) - 1) if f[i][0] > first + 1000)
    slow = sorted((s['ms'] for s in r['slow'] if s['name'] == 'getProgramInfoLog' and s['at'] > first + 1000), reverse=True)[:3]
    rd = {x['subject']: {k: round(v - t0) for k, v in x['milestones'].items()} | {k: (round(v, 1) if isinstance(v, float) else v) for k, v in x['notes'].items()}
          for x in (r.get('readiness') or []) if x['subject'].startswith(prefix)}
    rows.append(dict(file=os.path.basename(p), build=r['build'], cold=r['cold'], run=r['run'], firstFrame=round(f[0][1], 1),
        mean=round(st.mean(iv), 2), p95=round(iv[int(.95 * len(iv))], 1), p99=round(iv[int(.99 * len(iv))], 1), max=round(iv[-1], 1),
        over50=sum(1 for x in iv if x > 50), slowProgramsAfterStart=[round(x) for x in slow], links=None, readiness=rd))
json.dump(rows, open(os.path.join(d, 'trials-summary.json'), 'w'), indent=1)
for x in rows:
    print(f"{x['file']:24s} {'COLD' if x['run']==0 else 'warm'} first {x['firstFrame']:6.1f} steady mean {x['mean']} p95 {x['p95']} p99 {x['p99']} max {x['max']:6.1f} >50ms {x['over50']} slowPrograms {x['slowProgramsAfterStart']} {x['readiness']}")
