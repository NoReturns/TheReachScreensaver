"""Summarize Stage 01 harness capture reports into a metrics JSON + console table."""
import json, glob, os, sys
root = sys.argv[1]; out = sys.argv[2]
summary = {}
for f in sorted(glob.glob(os.path.join(root, '*', 'report.json'))):
    rep = json.load(open(f)); plan = rep['plan']; summary[plan] = {}
    for run in rep['runs']:
        fr = run['frames']; diffs = [x['mean'] for x in fr[1:]]
        if not diffs: continue
        holds, cur = [], 0
        for d in diffs:
            if d == 0: cur += 1
            else: holds.append(cur); cur = 0
        holds.append(cur)
        changes = sum(1 for d in diffs if d > 0)
        ms = sorted(x['ms'] for x in fr[1:])
        s = dict(frames=len(fr), changedFrames=changes, staticFrames=len(diffs)-changes,
                 longestHoldFrames=max(holds), maxMeanDiff=round(max(diffs),4),
                 avgMeanDiff=round(sum(diffs)/len(diffs),5),
                 p95MeanDiff=round(sorted(diffs)[int(0.95*(len(diffs)-1))],4),
                 lumaRange=[round(min(x['luma'] for x in fr),3), round(max(x['luma'] for x in fr),3)],
                 harnessMsMedian=round(ms[len(ms)//2],1))
        summary[plan][run['id']] = s
        print(f"{plan:10s} {run['id']:34s} n={s['frames']:4d} chg={changes:4d} hold={s['longestHoldFrames']:4d} max={s['maxMeanDiff']:.4f} avg={s['avgMeanDiff']:.5f} p95={s['p95MeanDiff']:.4f} luma={s['lumaRange']}")
json.dump(summary, open(out,'w'), indent=1)
