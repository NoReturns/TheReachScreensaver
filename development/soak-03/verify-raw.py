"""Independent endurance check of a raw soak session. Shares no code with report.mjs. Read-only.

python -I verify-raw.py <session directory>
"""
import collections, datetime, glob, hashlib, json, os, statistics as st, sys

root = sys.argv[1]
files = sorted(glob.glob(os.path.join(root, 'soak-*.jsonl')))
rows, digests = [], {}
for f in files:
    raw = open(f, 'rb').read()
    digests[os.path.basename(f)] = hashlib.sha256(raw).hexdigest()
    rows += [json.loads(x) for x in raw.splitlines()]
utc = lambda t: datetime.datetime.fromtimestamp(t / 1000, datetime.timezone.utc).isoformat(timespec='milliseconds')
gaps = lambda ts: max((b - a for a, b in zip(ts, ts[1:])), default=None)
kinds = collections.Counter(r['kind'] for r in rows)
active = [r for r in rows if r['kind'] == 'active']
assert len(active) == 1, 'expects one activation'
pid, start = active[0]['data']['pid'], active[0]['data']['start']
stop = rows[-1] if rows[-1]['kind'] == 'stop' else None

live = [r['t'] for r in rows if r['kind'] == 'sample' and r['t'] >= active[0]['t']
        and any(p[0] == pid for p in r['data']['sample']['tree'])]
dead = [r['t'] for r in rows if r['kind'] == 'sample' and r['t'] >= active[0]['t']
        and not any(p[0] == pid for p in r['data']['sample']['tree'])]
beats, saves, mapped, host = collections.defaultdict(list), [], collections.defaultdict(set), collections.Counter()
for r in rows:
    if r['kind'] != 'host':
        continue
    m = r['data']['msg']
    event = m['data']['event'] if m['kind'] == 'web' else m['kind']
    host[event] += 1
    assert r['data']['pid'] == pid
    if event == 'beat':
        beats[m['display']].append((r['t'], m['data']))
    if event == 'checkpoint':
        saves.append((r['t'], m['data']))
    if event == 'mapping' and m['data'].get('renderer'):
        mapped[m['display']].add(m['data']['renderer'])

out = {
    'files': digests, 'rows': len(rows),
    'sequenceContiguous': all(r['seq'] == i + 1 for i, r in enumerate(rows)),
    'clockMonotonic': all(a['t'] <= b['t'] for a, b in zip(rows, rows[1:])),
    'kinds': dict(kinds), 'hostEvents': dict(host), 'pid': pid, 'processStart': utc(start),
    'recorderStop': stop and {'utc': utc(stop['t']), **stop['data']},
    'exitRecords': kinds['exit'], 'goneRecords': kinds['gone'],
    'liveSamples': len(live), 'samplesWithoutHost': len(dead), 'lastLiveSample': utc(live[-1]),
    'maxSampleGapMs': gaps(live), 'displays': {},
}
for d, b in beats.items():
    ts = [t for t, _ in b]
    out['displays'][d] = {
        'renderers': sorted(mapped[d]), 'beats': len(b), 'first': utc(ts[0]), 'last': utc(ts[-1]),
        'maxGapMs': gaps(ts), 'spanSeconds': (ts[-1] - ts[0]) / 1000,
        'framesAlwaysAdvance': all(x['frames'] < y['frames'] for (_, x), (_, y) in zip(b, b[1:])),
        'frames': b[-1][1]['frames'], 'meanFpsFromCounter':
            round((b[-1][1]['frames'] - b[0][1]['frames']) / ((b[-1][1]['at'] - b[0][1]['at']) / 1000), 3),
        'lowestWindowFps': min(x['fps'] for _, x in b if x.get('fps') is not None),
        'contextLost': sum(bool(x.get('lost')) for _, x in b),
        'hidden': sum(x.get('visibility') != 'visible' for _, x in b)}
# Every display must still be reporting, so the earliest last heartbeat bounds the run with the last live sample.
end = min([live[-1]] + [b[-1][0] for b in beats.values()])
out['verifiedEnd'] = utc(end)
out['verifiedActiveSeconds'] = (end - start) / 1000
out['verifiedActiveHours'] = round((end - start) / 3600000, 4)
out['meetsNineAndAHalfHours'] = end - start >= 34200000
s = [x for _, x in saves]
out['checkpoints'] = {'count': len(s), 'failed': sum(not x['ok'] for x in s),
    'serialContiguous': all(x['serial'] == i + 1 for i, x in enumerate(s)),
    'maxGapMs': gaps([t for t, _ in saves]), 'last': utc(saves[-1][0])}
i = [x['state']['i'] for x in s]
out['journey'] = {'firstIndex': i[0], 'lastIndex': i[-1], 'indexNeverFalls': all(a <= b for a, b in zip(i, i[1:])),
    'distinctStops': len({x['state']['id'] for x in s}),
    'arrivals': sum(a['state']['phase'] == 'cruise' != b['state']['phase'] for a, b in zip(s, s[1:])),
    'first': s[0]['state']['id'], 'last': s[-1]['state']['id'], 'lastPhase': s[-1]['state']['phase']}
MiB = 1048576
byhour = collections.defaultdict(lambda: collections.defaultdict(list))
for r in rows:
    if r['kind'] == 'sample' and r['t'] >= live[0]:
        x = r['data']['sample']
        for k in ('resident', 'commit', 'dedicated', 'available'):
            if x.get(k) is not None:
                byhour[k][(r['t'] - live[0]) // 3600000].append(x[k] / MiB)
out['hourlyMedianMiB'] = {k: [round(st.median(v[h])) for h in sorted(v)] for k, v in byhour.items()}
print(json.dumps(out, indent=1, ensure_ascii=False))
