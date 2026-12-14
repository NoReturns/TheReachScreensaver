"""Read-only insertion arithmetic for the V18 consolidation. Imports no production code.

Anchors: the accepted Audit 01 frozen route (km, heliocentric, Y-up J2000 ecliptic,
JD 2461378 TDB), in the live V17.1 order. Nothing here is a route proposal of record.
"""
from hashlib import sha256
from math import cos, radians, sin, sqrt
from pathlib import Path
import json

HERE = Path(__file__).resolve().parent
HOST = HERE.parents[1]
FROZEN = HOST / 'artifacts/v17-audit01-consolidation/audit02-frozen-route.json'
ORDER = HOST.parent / 'Universe/src/reach/ReachAudit02Order.json'
PC = 3.0856775814913673e13
AU = 149597870.7
LY = 9460730472580.8
EPS = radians(84381.448 / 3600)
# Horizons barycentric ICRF position of the Sun at JD 2461378.0 TDB
SUN = (-1.298831642282601e5, -6.864670794606174e5, -2.835180979332568e5)

def scene(x, y, z):
    """ICRF equatorial to the project's Y-up ecliptic scene frame."""
    return (x, -y * sin(EPS) + z * cos(EPS), -(y * cos(EPS) + z * sin(EPS)))

def sky(ra, dec, pc):
    a, d = radians(ra), radians(dec)
    return tuple(v * pc * PC for v in scene(cos(d) * cos(a), cos(d) * sin(a), sin(d)))

def solar(vector):
    return scene(*(p - s for p, s in zip(vector, SUN)))

def comoving_pc(z, n=20000):
    """Flat LCDM, H0 70, Om 0.30, no radiation: the project's reference cosmology."""
    f = lambda x: 1 / sqrt(.3 * (1 + x) ** 3 + .7)
    h = z / n
    total = f(0) + f(z) + sum((4 if i % 2 else 2) * f(i * h) for i in range(1, n))
    return total * h / 3 * 299792.458 / 70 * 1e6

def lookback_gyr(z, n=20000):
    f = lambda x: 1 / ((1 + x) * sqrt(.3 * (1 + x) ** 3 + .7))
    h = z / n
    total = f(0) + f(z) + sum((4 if i % 2 else 2) * f(i * h) for i in range(1, n))
    return total * h / 3 * 977.7922216807891 / 70

def dist(a, b):
    return sqrt(sum((p - q) ** 2 for p, q in zip(a, b)))

def load():
    payload = FROZEN.read_bytes()
    assert sha256(payload).hexdigest() == 'ef678e77e918a5365c65615a26ce450547a2273d522df859f5415ab29591fee7'
    stops = {d['identity']: d for d in json.loads(payload)['destinations']}
    ids = json.loads(ORDER.read_text())
    assert len(ids) == len(set(ids)) == 250 and set(ids) == set(stops)
    points = {k: tuple(o + p for o, p in zip(v['representativePointKm']['originKm'], v['representativePointKm']['offsetKm']))
              for k, v in stops.items()}
    total = sum(dist(points[a], points[b]) for a, b in zip(ids, ids[1:]))
    # Accepted D-H fixed-clock round trip
    assert abs(2 * total / 2.838910461285725e24 - 1) < 1e-12
    return ids, {k: v['name'] for k, v in stops.items()}, points, total

def slots(ids, points, p):
    """Every outbound slot, cheapest first: (detour km, index of the preceding stop)."""
    return sorted((dist(points[a], p) + dist(p, points[b]) - dist(points[a], points[b]), i)
                  for i, (a, b) in enumerate(zip(ids, ids[1:])))


REGIONS = [('solar', '1. Solar System'), ('near', '2. Nearby stellar neighbourhood (to 100 pc)'), ('mw', '3. Wider Milky Way'),
           ('local', '4. Local Group'), ('nearby-ex', '5. Nearby extragalactic universe (redshift below 0.03)'),
           ('distant-ex', '6. Distant extragalactic universe')]
LABEL = {'owner-supported': 'Owner-supported', 'recommended': 'Recommended', 'conditional': 'Conditional', 'commitment': 'Commitment'}

def length(km):
    if km < 1e11: return f'{km / AU:,.2f} au'
    ly = km / LY
    if ly < 1e6: return f'{ly:,.1f} ly' if ly < 1000 else f'{ly:,.0f} ly'
    return f'{ly / 1e6:,.0f} Mly' if ly < 1e9 else f'{ly / 1e9:,.2f} Gly'

def sci(km):
    m, e = f'{km:.2e}'.split('e')
    return f'{m} × 10^{int(e)}'

def best_chain(points, a, b, members):
    """Shortest order for the candidates sharing one slot, with its added distance."""
    from itertools import permutations
    def added(order):
        path = [a, *(m['point'] for m in order), b]
        return sum(dist(p, q) for p, q in zip(path, path[1:])) - dist(a, b)
    order = min(permutations(members), key=added)
    return order, added(order)

def build():
    ids, names, points, total = load()
    rows = json.loads((HERE / 'candidates.json').read_text(encoding='utf8'))
    for r in rows:
        if 'proxy' in r: r['point'] = points[r['proxy']]
        elif 'barycentricIcrfKm' in r: r['point'] = solar(r['barycentricIcrfKm'])
        else: r['point'] = sky(r['raDeg'], r['decDeg'], r.get('distancePc') or comoving_pc(r['redshift']))
        r['earthKm'] = dist(points['earth'], r['point'])
        i = ids.index(r['afterStop'])
        r['slot'], r['before'], r['after'] = i, names[ids[i]], names[ids[i + 1]]
        a, b = points[ids[i]], points[ids[i + 1]]
        r['detour'] = dist(a, r['point']) + dist(r['point'], b) - dist(a, b)
        cheapest, j = slots(ids, points, r['point'])[0]
        r['cheapest'], r['cheapestSlot'] = cheapest, f'{names[ids[j]]} to {names[ids[j + 1]]}'
    order = {k: n for n, (k, _) in enumerate(REGIONS)}
    rows.sort(key=lambda r: (order[r['region']], r['earthKm']))
    scenarios = {}
    for name, kinds in (('committed', ('owner-supported', 'commitment')),
                        ('recommended', ('owner-supported', 'commitment', 'recommended')),
                        ('everything', tuple(LABEL))):
        chosen, extra, sequence = [r for r in rows if r['disposition'] in kinds], 0, {}
        for i in sorted({r['slot'] for r in chosen}):
            members, added = best_chain(points, points[ids[i]], points[ids[i + 1]], [r for r in chosen if r['slot'] == i])
            extra += added
            sequence[f'{names[ids[i]]} to {names[ids[i + 1]]}'] = [m['name'] for m in members]
        scenarios[name] = dict(count=len(chosen), outbound=extra, percent=100 * extra / total, sequence=sequence)
    return rows, scenarios, total

def fill(name, tag, lines):
    path = HERE / name
    text = path.read_text(encoding='utf8')
    start, end = f'<!-- {tag}:start -->', f'<!-- {tag}:end -->'
    head, rest = text.split(start)
    path.write_text(head + start + '\n' + '\n'.join(lines) + end + rest.split(end)[1], encoding='utf8', newline='\n')

if __name__ == '__main__':
    import csv
    rows, scenarios, total = build()
    out = []
    for key, title in REGIONS:
        out += [f'## {title}', '']
        group = [r for r in rows if r['region'] == key]
        if not group:
            out += ['No new destination is recommended here. The catalogue already holds 37 Local Group stops.', '']
            continue
        out += ['| Destination | What it is | Distance from Earth | km | Uncertainty | Status | Batch |', '|---|---|---:|---:|---|---|---:|']
        for r in group:
            shown = length(r['earthKm'])
            if 'redshift' in r: shown += f" comoving; {lookback_gyr(r['redshift']):.2f} Gly light-travel (z {r['redshift']:g})"
            if r['key'] == 'local-bubble': shown = '0 to its Sun-centred viewpoint; wall near 540 ly'
            km = '-' if r['key'] == 'local-bubble' else sci(r['earthKm'])
            out.append(f"| **{r['name']}** ({r['identifier']}) | {r['classification']} | {shown} | {km} | {r['distanceUncertainty']} | {LABEL[r['disposition']]} | {r['batch']} |")
        out += ['', '| Destination | Proposed slot | Added distance, outbound | Anchor | Coordinates | Confidence | Needs |', '|---|---|---:|---|---|---|---|']
        for r in group:
            extra = length(r['detour'])
            if r['key'] == 'daphnis': extra = 'About 270,000 km'
            if r['key'] == 'local-bubble': extra = 'Under 400 au'
            if r['cheapest'] < .8 * r['detour'] and 'proxy' not in r: extra += f" (least: {length(r['cheapest'])}, {r['cheapestSlot']})"
            out.append(f"| **{r['name']}** | {r['before']} → **here** → {r['after']} | {extra} | {r['anchor']} | {r['coordinateSource']} | {r['coordinateConfidence']} | {'; '.join(r['dependencies'])} |")
        out.append('')
    fill('DISTANCE-PLAN.md', 'tables', out)
    reg = []
    for kind, title in (('owner-supported', 'Owner-supported planned additions'), ('recommended', 'Recommended new destinations'),
                        ('conditional', 'Conditional candidates'), ('commitment', 'Accepted commitment awaiting integration')):
        group = [r for r in rows if r['disposition'] == kind]
        reg += [f'## {title} ({len(group)})', '', '| Destination | Scores | Encounter idea | Nearest existing | Reason or test | References |', '|---|---|---|---|---|---|']
        for r in group:
            scores = '; '.join(filter(None, (r['claudeScore'] and f"Claude {r['claudeScore']}", r['codexScore'] and f"Codex {r['codexScore']}"))) or 'Not scored in either audit'
            links = ', '.join(f'[{i}]({u})' for i, u in enumerate(r['references'], 1))
            reg.append(f"| **{r['name']}** | {scores} | {r['concept']} | {r['nearestExisting']} | {r['reason']}. {r.get('note', '')} | {links} |".replace('.  |', '. |'))
        reg.append('')
    fill('REGISTER.md', 'register', reg)
    with (HERE / 'insertions.csv').open('w', encoding='utf8', newline='') as f:
        w = csv.writer(f, lineterminator='\n')
        w.writerow('region,name,identifier,classification,status,batch,ra_deg,dec_deg,redshift,earth_km,uncertainty,coordinate_source,confidence,anchor,after_stop,before_stop,added_outbound_km,added_round_trip_km,least_added_km,least_slot,dependencies,claude_score,codex_score,references'.split(','))
        for r in rows:
            w.writerow([r['region'], r['name'], r['identifier'], r['classification'], r['disposition'], r['batch'], r.get('raDeg', ''), r.get('decDeg', ''), r.get('redshift', ''),
                        f"{r['earthKm']:.6g}", r['distanceUncertainty'], r['coordinateSource'], r['coordinateConfidence'], r['anchor'], r['before'], r['after'],
                        f"{r['detour']:.6g}", f"{2 * r['detour']:.6g}", f"{r['cheapest']:.6g}", r['cheapestSlot'], '; '.join(r['dependencies']), r['claudeScore'] or '', r['codexScore'] or '', ' '.join(r['references'])])
    print(f'baseline outbound {total:.6g} km')
    for name, s in scenarios.items():
        print(name, s['count'], f"+{s['outbound']:.4g} km outbound, {s['percent']:.2f}%")
    for slot, members in scenarios['everything']['sequence'].items():
        if len(members) > 1: print(' ', slot, '=', ' > '.join(members))
