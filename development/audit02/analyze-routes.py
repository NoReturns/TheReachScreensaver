"""Deterministic, offline Audit 02 proposals. No production code is imported here."""
from collections import Counter, defaultdict
from argparse import ArgumentParser
from decimal import Decimal, localcontext
from fractions import Fraction
from hashlib import sha256
from itertools import groupby, pairwise
from math import acos, degrees, dist, fsum, hypot, isclose, log10
from pathlib import Path
from statistics import median
import csv
import html
import json
import re

parser = ArgumentParser(description=__doc__)
parser.add_argument('--dh-only', action='store_true',
                    help='Relocate Hoag in the accepted D JSON and write only D-H evidence')
args = parser.parse_args()
OUT = Path(__file__).resolve().parents[2] / 'artifacts/v17-audit02-route-analysis'
FROZEN = OUT.parent / 'v17-audit01-consolidation/audit02-frozen-route.json'
DIGEST = 'ef678e77e918a5365c65615a26ce450547a2273d522df859f5415ab29591fee7'
payload = FROZEN.read_bytes()
assert sha256(payload).hexdigest() == DIGEST
frozen = json.loads(payload)
epoch = json.loads((OUT / 'epoch-evidence.json').read_text(encoding='utf-8-sig'))
stops = frozen['destinations']
N = len(stops)
AU = 149597870.7
PC = 3.085677581491367e13
MPC = PC * 1e6
by_id = {d['identity']: i for i, d in enumerate(stops)}
ids = list(by_id)
tokens = [d['token'] for d in stops]
points = [d['representativePointKm'] for d in stops]
moving = set(epoch['moving'])
profiles = [epoch['profiles'][key]['profile'] for key in ids]
classes = [d['classification'] for d in stops]
base = frozen['legs']
control = list(range(N))

def id_hash(keys):
    return sha256(json.dumps(keys, separators=(',', ':')).encode()).hexdigest()

def delta(a, b):
    return tuple(fsum((y,-x,v,-u)) for x,y,u,v in zip(
        a['originKm'], b['originKm'], a['offsetKm'], b['offsetKm'], strict=True))

def chord(a,b):
    return hypot(*delta(a,b))

def scale(p, factor):
    return {key: [x * factor for x in value] for key, value in p.items()}

def save(name, data):
    (OUT / name).write_text(json.dumps(data, ensure_ascii=True, indent=2) + '\n', encoding='utf-8')

def table(name, rows):
    with (OUT / name).open('w', encoding='utf-8', newline='') as stream:
        writer = csv.DictWriter(stream, list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)

assert N == len(by_id) == len(set(tokens)) == 250 and set(tokens) == set(range(N))
assert ids[0] == 'earth' and tokens[0] == 0 and ids[-1] == 'l-v14-herculesa' and tokens[-1] == 176
assert id_hash(ids) == frozen['itinerary']['routeSha256']
assert id_hash([ids[i] for i in sorted(control, key=tokens.__getitem__)]) == frozen['itinerary']['jumpTokenSha256']
assert Counter(classes) == {'calibrated':175, 'provisional':70, 'compatibility':5}
assert Counter(x['basis'] for x in base) == {'evaluated':212, 'provisional':266, 'compatibility':20}
trip = ids + ids[-2::-1]
assert len(base) == 498 and fsum(x['distanceKm'] for x in base) == frozen['totals']['compensatedFsumKm']
for i,(a,b) in enumerate(pairwise(trip)):
    leg = base[i]
    assert (leg['index'], leg['from'], leg['to'], leg['fromToken'], leg['toToken']) == (
        i+1, a,b,tokens[by_id[a]],tokens[by_id[b]])
    assert leg['direction'] == ('outbound' if i < N-1 else 'inbound')
    rev = base[-(i+1)]
    assert (rev['from'],rev['to'],rev['basis'],rev['distanceKm']) == (b,a,leg['basis'],leg['distanceKm'])
with localcontext() as ctx:
    ctx.prec = 400
    exact = sum((Fraction.from_float(x['distanceKm']) for x in base), Fraction())
    exact_as_parsed = Decimal(exact.numerator) / Decimal(exact.denominator)
    assert exact_as_parsed == Decimal(frozen['totals']['exactDecimalOfBinary64LegsKm'])
    binary64 = sum((Fraction(float(x['distanceKm'])) for x in base), Fraction())
    binary64_delta = Decimal(binary64.numerator) / Decimal(binary64.denominator) - exact_as_parsed
assert [x['index'] for x in base if not x['distanceKm']] == frozen['coincidentLegs']
coincident = defaultdict(list)
for key,p in zip(ids, points, strict=True):
    coincident[tuple(Fraction(a)+Fraction(b) for a,b in zip(p['originKm'],p['offsetKm'],strict=True))].append(key)
assert [g for g in coincident.values() if len(g)>1] == frozen['coincidentScientificAnchors']

def epoch_edge(i,j,sample):
    a,b = ids[i], ids[j]
    view = sample['points']
    available = not ((a in view and view[a] is None) or (b in view and view[b] is None))
    source = view if available else epoch['fallback']
    return source.get(a,points[i]),source.get(b,points[j]),not available

def close(value, reference):
    return abs(value-reference) <= max(abs(reference)*3e-14,1e-9)

for e,sample in enumerate(epoch['epochs']):
    for i,snapshot in enumerate(sample['control']):
        a,b,expired = epoch_edge(i,i+1,sample)
        assert a == snapshot['from'] and b == snapshot['to'], (e,i)
        if e in (0,3,4):
            leg = base[i]
            modeled = [leg['distanceKm'],leg['example2040']['distanceKm'],
                       leg['afterNaturalExpiry2050']['distanceKm']][(0,3,4).index(e)]
            assert close(chord(a,b),modeled), (e,i)
            basis = [leg['basis'],leg['example2040']['basis'],leg['afterNaturalExpiry2050']['basis']][(0,3,4).index(e)]
            assert basis == snapshot['basis'], (e,i)
        if expired:
            assert snapshot['basis'] == 'compatibility'

sample = epoch['epochs'][0]
radius = [hypot(*(x+y for x,y in zip(p['originKm'],p['offsetKm'],strict=True))) for p in points]
matrix = [[0.0]*N for _ in control]
for i in control:
    for j in range(i+1,N):
        a,b,_ = epoch_edge(i,j,sample)
        matrix[i][j] = matrix[j][i] = chord(a,b)
for i in range(N-1):
    matrix[i][i+1] = matrix[i+1][i] = base[i]['distanceKm']

system_groups = {
    'Earth vicinity': 'earth iss moon hubble jwst',
    'Inner Solar System': 'sun parker mercury venus',
    'Mars system': 'mars phobos deimos',
    'Main belt': 'vesta ceres',
    'Jovian system': 'jupiter juno io europa ganymede callisto',
    'Saturnian system': 'saturn mimas enceladus tethys dione rhea titan iapetus',
    'Uranian system': 'uranus miranda ariel umbriel titania oberon',
    'Neptunian system': 'neptune triton',
    'Pluto and Kuiper belt': 'pluto charon haumea makemake newhorizons arrokoth eris',
    'Comets': 'halley comet-67p',
    'Outbound probes': 'pioneer11 pioneer10 voyager2 voyager1',
}
related = {
    'Alpha Centauri components': 'star:c64548 alpha-centauri-ab',
    'Crab remnant and pulsar': 'l-m1 l-crabpsr',
    'Galactic Centre and Milky Way context': 'sgra galaxy:g0 l-v17-radioarc l-v13-fermi l-sgr-stream',
    '30 Doradus and massive stars': 'l-30dor star:l15 l-v14-vfts352',
    'LMC accretors': 'lmcx1 lmcx3',
    'SMC star-forming centers': 'l-ngc346 l-ngc602',
    'Andromeda nucleus and host': 'galaxy:g1 m31star',
    'Andromeda member fields': 'l-g1 l-ngc206 l-v12-m31nova star:l23 l-v13-sn1885a',
    'Triangulum and members': 'galaxy:g2 l-ngc604 m33x7',
    'Centaurus A core and host': 'galaxy:g17 cenastar',
    'M87 cluster anchor and core': 'galaxy:g25 m87star',
    'M81 group examples': 'galaxy:g19 l-v13-sn1993j l-v13-frb20200120e galaxy:g20 l-v15-holmberg2x1',
    'NGC 6946 host and transient': 'l-v12-ngc6946 l-v15-n6946bh1',
    'New Horizons and Arrokoth': 'newhorizons arrokoth',
}
groups = {name:[by_id[k] for k in members.split()] for name,members in related.items()}
systems = {name:[by_id[k] for k in members.split()] for name,members in system_groups.items()}
host_groups = {
    'LMC': 'star:l15 l-30dor l-v14-vfts352 l-sn1987a l-v16-snr0509 l-v12-n49 star:l17 l-v13-snr0540 galaxy:g3 l-v12-n44 lmcx1 lmcx3 l-ngc1850 l-v13-hh1177',
    'SMC': 'galaxy:g4 l-v13-e0102 l-ngc346 l-v13-smcx1 l-ngc602',
    'M31': 'galaxy:g1 l-g1 l-ngc206 l-v12-m31nova star:l23 l-v13-sn1885a m31star l-v13-ngc185',
    'M33': 'galaxy:g2 l-ngc604 m33x7',
    'Virgo': 'l-v13-ngc4522 l-v12-m60ucd1 l-v13-ngc4550 galaxy:g25 m87star l-markarian-chain l-v15-ic3418 l-v13-m49 l-v16-virgo-bridge l-v12-ngc4532',
    'M81 group': 'galaxy:g19 l-v13-sn1993j l-v13-frb20200120e galaxy:g20 l-v15-holmberg2x1',
    'Sculptor Group and vicinity': 'l-v13-ngc300ulx1 galaxy:g16 l-v15-ngc55 l-v13-s26 galaxy:g14 l-v13-ngc247',
    'Galactic Centre complex': 'sgra l-v17-radioarc l-v13-fermi galaxy:g0',
    'Magellanic Stream proxy': 'l-v16-magellanic-stream',
}
host_tags = {by_id[k]:name for name,members in host_groups.items() for k in members.split()}
system_tags = {i:name for name,members in systems.items() for i in members}
assert set(system_tags) == {by_id[k] for k in moving}

SCALES = ['Solar System', 'Solar neighborhood', 'Milky Way', 'Satellite galaxies',
          'Local Group', 'Nearby galaxy groups', 'Regional galaxy fields',
          'Cosmological fields']
def band(i):
    if ids[i] in moving: return 0
    r = radius[i]/PC
    if r < 100: return 1
    if host_tags.get(i) in ('LMC','SMC','Magellanic Stream proxy'): return 3
    if r < 45000: return 2
    if r < 300000: return 3
    if r < 1.5e6: return 4
    if r < 10e6: return 5
    if r < 100e6: return 6
    return 7

bands = [band(i) for i in control]
def category(i):
    p = profiles[i]
    if p in ('planet','moon','probe','small','sun'): return p
    name = stops[i]['physicalClass'].lower()
    key = ids[i]
    if key in ('sgra','m31star','m87star','cenastar','lmcx1','lmcx3','m33x7','a0620','cygx1','v404'):
        return 'compact/accretion'
    for cat,pattern in (
        ('lens',r'\blens|lensed'), ('explosion/echo/remnant',r'supernova|remnant|kilonova|transient|absorption|eruption|tidal disruption|light echo|optical flares'),
        ('compact/accretion',r'pulsar|neutron star|black hole|x-ray binary|microquasar|radio burst'),
        ('active nucleus/radio',r'quasar|blazar|radio galaxy|seyfert|active galaxy|active elliptical|radio lobes'),
        ('gas/dust/stellar nursery',r'nebula|outflow|shell|disc|cloud|shock|jet|young star|filament|superbubble|stellar nursery|extensive gas'),
        ('galaxy field/large structure',r'galaxy field|galaxies|galaxy cluster|overdensity|underdensity|intracluster|compact group|interacting pair'),
        ('stellar cluster/association',r'globular cluster|open cluster|stellar association|young massive cluster'),
    ):
        if re.search(pattern,name): return cat
    if p == 'galaxy' or re.search(r'galaxy|spiral|collisional rings|dwarf elliptical|starburst|tidal spla',name):
        return 'galaxy morphology'
    return 'star/system' if p == 'star' else 'other authored field'

cats = [category(i) for i in control]
regions = [system_tags.get(i,host_tags.get(i,SCALES[bands[i]])) for i in control]

def nearest(vertices):
    remaining = set(vertices[1:-1])
    order = vertices[:1]
    while remaining:
        i = min(remaining,key=lambda j:(matrix[order[-1]][j],tokens[j]))
        order.append(i)
        remaining.remove(i)
    return order + vertices[-1:]

def two_opt(vertices):
    order = vertices[:]
    while True:
        best = (0.0,0,0)
        for i in range(1,len(order)-2):
            a,b = order[i-1:i+1]
            for j in range(i+1,len(order)-1):
                c,d = order[j:j+2]
                gain = fsum((matrix[a][b],matrix[c][d],-matrix[a][c],-matrix[b][d]))
                if gain > max(best[0],1e-12*max(matrix[a][b],matrix[c][d])):
                    best = (gain,i,j)
        gain,i,j = best
        if not gain:
            return order
        order[i:j+1] = reversed(order[i:j+1])

def total(order):
    return fsum(matrix[i][j] for i,j in pairwise(order))

def spanning_tree_bound():
    linked = {0}
    frontier = matrix[0][:]
    weights = []
    while len(linked) < N:
        nxt = min((i for i in control if i not in linked),key=lambda i:(frontier[i],tokens[i]))
        weights.append(frontier[nxt])
        linked.add(nxt)
        for i in control:
            frontier[i] = min(frontier[i],matrix[nxt][i])
    return fsum(weights)

# Groups are contiguous in C/D. C uses broad radial sections, fine local
# neighborhoods and favors chord length. D uses wider blocks, contrast and
# explicitly selected story beats. No block adds or removes a destination.
def pack(values):
    return [[by_id[k] for k in row.split()] for row in values]
solar_c = pack(['earth iss hubble moon jwst','venus mercury sun parker','mars phobos deimos',
  'vesta ceres comet-67p','jupiter io europa ganymede callisto juno',
  'saturn mimas enceladus tethys dione rhea titan iapetus','halley',
  'uranus miranda ariel umbriel titania oberon','neptune triton',
  'pluto charon newhorizons arrokoth haumea makemake eris','pioneer11 pioneer10 voyager2 voyager1'])
solar_d = pack(['earth iss moon hubble jwst','sun parker mercury venus','mars phobos deimos',
  'vesta ceres','jupiter juno io europa ganymede callisto','comet-67p',
  'saturn mimas enceladus tethys dione rhea titan iapetus','halley',
  'uranus miranda ariel umbriel titania oberon','neptune triton',
  'pluto charon haumea makemake newhorizons arrokoth eris','pioneer11 pioneer10 voyager2 voyager1'])
assert {i for row in solar_c for i in row} == {i for row in solar_d for i in row} == set(system_tags)

def block_key(block, curated):
    band_id = bands[block[0]]
    r = median(radius[i]/PC for i in block)
    bounds = ([],[12,35] if not curated else [20],[1000,3500,12000] if not curated else [1800,7000],
              [],[],[],[22e6,50e6] if not curated else [35e6],[400e6,1600e6,3800e6] if not curated else [600e6,2400e6])
    return band_id,sum(r >= bound for bound in bounds[band_id])

def proposal(curated):
    solar = solar_d if curated else solar_c
    assigned = {i for group in solar for i in group} | {249}
    large = [
        ('30 Doradus and massive stars','l-sn1987a l-v16-snr0509 l-v12-n49 star:l17 l-v13-snr0540 l-v12-n44 lmcx1 lmcx3 l-ngc1850 l-v13-hh1177'),
        ('Andromeda nucleus and host','l-g1 l-ngc206 l-v12-m31nova star:l23 l-v13-sn1885a'),
        ('M87 cluster anchor and core','l-v13-ngc4522 l-v12-m60ucd1 l-v13-ngc4550 l-markarian-chain l-v15-ic3418 l-v13-m49 l-v16-virgo-bridge l-v12-ngc4532'),
    ]
    blocks = []
    for name,tail in large:
        head = groups[name]
        extra = [by_id[k] for k in tail.split()]
        if curated and name == 'M87 cluster anchor and core':
            # Alternate structure, gas and morphology before the nucleus.
            block = extra[:3] + head + extra[3:]
        else:
            block = head + extra
        if name == '30 Doradus and massive stars':
            block = [by_id['galaxy:g3']] + block
            if curated:
                block[-7:] = pack(['star:l17 l-v13-snr0540 l-v12-n44 lmcx1 l-ngc1850 lmcx3 l-v13-hh1177'])[0]
        blocks.append(block)
        assigned.update(block)
    for name in ('Alpha Centauri components','Crab remnant and pulsar','Galactic Centre and Milky Way context',
                 'Triangulum and members','Centaurus A core and host','M81 group examples','NGC 6946 host and transient'):
        block = groups[name][:]
        if name == 'Galactic Centre and Milky Way context' and curated:
            block = pack(['l-sgr-stream l-v13-fermi l-v17-radioarc sgra galaxy:g0'])[0]
        if name == 'M81 group examples' and curated:
            block = pack(['galaxy:g19 l-v13-sn1993j galaxy:g20 l-v13-frb20200120e l-v15-holmberg2x1'])[0]
        blocks.append(block)
        assigned.update(block)
    smc = [by_id[k] for k in host_groups['SMC'].split()]
    sculptor = [by_id[k] for k in host_groups['Sculptor Group and vicinity'].split()]
    blocks += [smc,sculptor]
    assigned.update(smc + sculptor)
    if curated:
        excursion = pack(['l-v16-dragon-arc l-v15-rbh1 l-v14-j0313 l-v17-slug l-v15-orc1'])[0]
        blocks.append(excursion)
        assigned.update(excursion)
    blocks += [[i] for i in control if i not in assigned]
    order = [i for group in solar for i in group]
    by_section = defaultdict(list)
    for block in blocks:
        by_section[block_key(block,curated)].append(block)
    for section, waiting in sorted(by_section.items()):
        unit = median(radius[block[0]] for block in waiting)
        while waiting:
            previous = order[-1]
            def cost(block):
                nxt = block[0]
                chord_cost = matrix[previous][nxt] / unit
                inward = max(0.0,(radius[previous]-radius[nxt])/unit)
                if curated:
                    repeat = .46 if cats[previous] == cats[nxt] else 0
                    repeat += .12 if profiles[previous] == profiles[nxt] and profiles[nxt] != 'landmark' else 0
                    return chord_cost + .8*inward + repeat,tokens[nxt]
                return chord_cost + 2.0*inward,tokens[nxt]
            block = min(waiting,key=cost)
            order.extend(block)
            waiting.remove(block)
    return order + [249]

labels = {'A':'V17 control','B':'Distance reference','C':'Geographical progression','D':'Curated exploration'}
if args.dh_only:
    accepted_d = (OUT / 'route-D.json').read_bytes()
    assert sha256(accepted_d).hexdigest() == 'b267f5a65b6fd494b516af6d1c5683ca852b4a9e6119efa11030e75e68e2e977'
    accepted_d = json.loads(accepted_d)
    d = [by_id[stop['identity']] for stop in accepted_d['outbound']]
    assert accepted_d['outboundIdentitySha256'] == id_hash([ids[i] for i in d])
    assert accepted_d['inbound'] == accepted_d['outbound'][::-1]
    assert all((stop['token'], stop['classification']) == (tokens[i], classes[i])
               for stop, i in zip(accepted_d['outbound'], d, strict=True))
    hoag = by_id['l-hoag']
    dh = [i for i in d if i != hoag]
    dh.insert(len(dh) - 1, hoag)
    routes = {'D': d, 'D-H': dh}
    labels['D-H'] = 'Curated exploration with Hoag before Hercules A'
else:
    radial_seed = [0] + sorted(control[1:-1],key=lambda i:(radius[i],tokens[i])) + [249]
    b = min((two_opt(order) for order in (control, radial_seed,nearest(control))),key=total)
    routes = {'A':control,'B':b,'C':proposal(False),'D':proposal(True)}
for order in routes.values():
    assert len(order) == len(set(order)) == N and set(order) == set(control)
    assert order[0] == 0 and order[-1] == 249

def percentile(values,p):
    values=sorted(values)
    return values[round((len(values)-1)*p)]

def runs(values):
    return sum(a!=b for a,b in pairwise(values))+1

def angle(a,b):
    a_len,b_len = hypot(*a),hypot(*b)
    if not a_len or not b_len: return None
    dot = fsum((x/a_len)*(y/b_len) for x,y in zip(a,b,strict=True))
    return degrees(acos(max(-1,min(1,dot))))

def stress(i,j,sign):
    a,b,_ = epoch_edge(i,j,sample)
    def perturb(p,k):
        group = next((g for g in frozen['coincidentScientificAnchors'] if ids[k] in g),None)
        if ids[k] in moving or group or classes[k]=='calibrated':
            return p
        return scale(p,1 + sign*(.1 if tokens[k] % 2 else -.1))
    return chord(perturb(a,i),perturb(b,j))

def direction_rows(order):
    trip = order + order[-2::-1]
    rows = []
    for index,(i,j) in enumerate(pairwise(trip),1):
        a,b,_ = epoch_edge(i,j,sample)
        value = matrix[i][j]
        rows.append({'leg':index,'direction':'outbound' if index<N else 'inbound',
            'from':ids[i],'to':ids[j],'fromToken':tokens[i],'toToken':tokens[j],
            'distanceKm':value,'signedRadialChangeKm':radius[j]-radius[i],
            'fromRegion':regions[i],'toRegion':regions[j],'fromScale':SCALES[bands[i]],
            'toScale':SCALES[bands[j]],'fromCategory':cats[i],'toCategory':cats[j],
            'sameCategory':cats[i]==cats[j],'fromProfile':profiles[i],'toProfile':profiles[j],
            'fromClass':classes[i],'toClass':classes[j],
            'touchesMovingEndpoint':ids[i] in moving or ids[j] in moving,
            'turnAtArrivalDeg':None,'bypassExcessKm':None,'bypassFraction':None})
    vectors = [delta(*epoch_edge(i,j,sample)[:2]) for i,j in pairwise(trip)]
    for k,(a,b) in enumerate(pairwise(vectors)):
        rows[k]['turnAtArrivalDeg'] = angle(a,b)
        via = fsum([rows[k]['distanceKm'],rows[k+1]['distanceKm']])
        direct=matrix[trip[k]][trip[k+2]]
        if via and k+1 != N-1:
            rows[k]['bypassExcessKm'] = max(0,via-direct)
            rows[k]['bypassFraction'] = max(0,1-direct/via)
    assert len(rows)==498
    return rows

def format_neighborhoods(order):
    position = {i:k for k,i in enumerate(order,1)}
    return {name:{'members': [ids[i] for i in sorted(group,key=position.__getitem__)],
                  'outboundStops':sorted(position[i] for i in group),
                  'spanStops':max(position[i] for i in group)-min(position[i] for i in group)+1,
                  'adjacentPairs':sum(abs(position[a]-position[b])==1 for a in group for b in group if a<b)}
            for name,group in {**systems,**groups,**{n+' region':[by_id[k] for k in m.split()] for n,m in host_groups.items()}}.items()}

def comparison(code,order,rows):
    edges=list(pairwise(order))
    outbound=rows[:N-1]
    values=[r['distanceKm'] for r in outbound]
    inward=[max(0,-r['signedRadialChangeKm']) for r in outbound]
    turns=[x['turnAtArrivalDeg'] for x in outbound[:-1] if x['turnAtArrivalDeg'] is not None]
    neighborhood=format_neighborhoods(order)
    theaters=[r['distanceKm'] for r in outbound if 'calibrated' != r['fromClass'] or 'calibrated' != r['toClass']]
    epoch_rows=[]
    for e in epoch['epochs']:
        evaluated=[(*epoch_edge(i,j,e),i,j) for i,j in edges if ids[i] in moving or ids[j] in moving]
        local=[chord(a,b) for a,b,_,i,j in evaluated if ids[i] in moving and ids[j] in moving]
        all_dist=[chord(a,b) for a,b,_,_,_ in evaluated]
        epoch_rows.append(dict(epoch=e['label'],jdTdb=e['jd'],activeMovingTargets=sum(p is not None for p in e['points'].values()),
            solarInternalOutboundKm=fsum(local),solarTouchingOutboundKm=fsum(all_dist),solarInternalLegs=len(local),
            solarAndNonSolarHandoffs=len(evaluated)-len(local),
            movingFallbackLegs=sum(expired for _,_,expired,_,_ in evaluated),
            maxSolarInternalLegKm=max(local)))
    return dict(candidate=code,name=labels[code],outboundKm=fsum(values),roundTripKm=2*fsum(values),
        deltaVsControlPct=100*(fsum(values)/total(control)-1),
        medianLegKm=median(values),p90LegKm=percentile(values,.9),p95LegKm=percentile(values,.95),
        maxLegKm=max(values),top10SharePct=100*fsum(sorted(values)[-10:])/fsum(values),
        zeroOutbound=values.count(0),inwardLegs=sum(d>0 for d in inward),inwardTotalKm=fsum(inward),
        inwardAbove100Mpc=sum(d>=100*MPC for d in inward),largestInwardKm=max(inward),
        medianTurnDeg=median(turns),turnsAbove120=sum(t>120 for t in turns),undefinedNonTurnaroundAngles=248-len(turns),
        regionRuns=runs([regions[i] for i in order]),scaleRuns=runs([bands[i] for i in order]),
        scaleStepDowns=sum(bands[i]>bands[j] for i,j in edges),relatedAdjacencies=sum(neighborhood[n]['adjacentPairs'] for n in groups),
        coincidentPairsAdjacent=sum(abs(order.index(by_id[a])-order.index(by_id[b]))==1 for a,b in frozen['coincidentScientificAnchors']),
        categoryChanges=sum(cats[i]!=cats[j] for i,j in edges),categoryCount=len(set(cats)),
        sameCategory=sum(cats[i]==cats[j] for i,j in edges),sameProfile=sum(profiles[i]==profiles[j] for i,j in edges),
        maxSameCategory=max(len(list(g)) for _,g in groupby(cats[i] for i in order)),
        uncertainEndpointLegs=len(theaters),uncertainEndpointMileageSharePct=100*fsum(theaters)/fsum(values),
        compatibilityEndpointLegs=sum('compatibility' in (classes[i],classes[j]) for i,j in edges),
        stressedDeltaPct=[100*(fsum(stress(i,j,sgn) for i,j in edges)/fsum(values)-1) for sgn in (-1,1)],
        epochSensitivity=epoch_rows, neighborhoods=neighborhood,
        scales={name:{'destinations':sum(bands[i]==k for i in order),
            'runs':sum(bands[i]==k and (s==0 or bands[order[s-1]]!=k) for s,i in enumerate(order)),
            'outboundArrivalMileageKm':fsum(matrix[i][j] for i,j in edges if bands[j]==k)} for k,name in enumerate(SCALES)},
        classes=dict(Counter(cats[i] for i in order)), profiles=dict(Counter(profiles[i] for i in order)))

sequence_rows=[]
all_rows={}
summary={}
for code,order in routes.items():
    rows=direction_rows(order)
    all_rows[code]=rows
    summary[code]=comparison(code,order,rows)
    seq=[dict(stop=k+1,identity=ids[i],token=tokens[i],name=stops[i]['name'],classification=classes[i],
              physicalClass=stops[i]['physicalClass'],category=cats[i],profile=profiles[i],region=regions[i],
              scale=SCALES[bands[i]],radialKm=radius[i]) for k,i in enumerate(order)]
    sequence_rows.extend(dict(candidate=code,**row) for row in seq)
    if args.dh_only and code == 'D':
        continue
    save(f'route-{code}.json',dict(candidate=code,name=labels[code],frozenSha256=DIGEST,
        outboundIdentitySha256=id_hash([ids[i] for i in order]),outbound=seq,
        inbound=list(reversed(seq)),directedLegs=rows))
if args.dh_only:
    assert all_rows['D'] == accepted_d['directedLegs']
    # Independently compute each norm directly from the frozen split coordinates.
    with localcontext() as ctx:
        ctx.prec = 70
        coordinates = [tuple(Decimal(x) + Decimal(y) for x,y in zip(
            p['originKm'], p['offsetKm'], strict=True)) for p in points]
        independent = {}
        for code, order in routes.items():
            trip = order + order[-2::-1]
            rows = all_rows[code]
            distances = []
            for index, (i,j) in enumerate(pairwise(trip), 1):
                row = rows[index - 1]
                reverse = rows[-index]
                assert (row['leg'], row['from'], row['to'], row['fromToken'], row['toToken']) == (
                    index, ids[i], ids[j], tokens[i], tokens[j])
                assert row['direction'] == ('outbound' if index < N else 'inbound')
                assert (reverse['from'], reverse['to'], reverse['distanceKm']) == (
                    row['to'], row['from'], row['distanceKm'])
                value = sum((x-y)**2 for x,y in zip(
                    coordinates[i], coordinates[j], strict=True)).sqrt()
                assert isclose(float(value), row['distanceKm'], rel_tol=3e-14, abs_tol=1e-9)
                distances.append(value)
            assert sum(value == 0 for value in distances) == 10
            independent[code] = float(sum(distances))
            assert independent[code] == summary[code]['roundTripKm']
    assert summary['D']['epochSensitivity'] == summary['D-H']['epochSensitivity']
    removed = set(pairwise(d)) - set(pairwise(dh))
    added = set(pairwise(dh)) - set(pairwise(d))
    assert len(removed) == len(added) == 3
    def transition_changes(order, changed):
        return [dict(outboundLeg=index, inboundLeg=2*N-1-index,
                     fromId=ids[i], fromToken=tokens[i], toId=ids[j], toToken=tokens[j],
                     distanceKm=matrix[i][j])
                for index, (i,j) in enumerate(pairwise(order), 1) if (i,j) in changed]
    save('dh-verification.json', dict(
        frozenSha256=DIGEST, jumpTokenSha256=frozen['itinerary']['jumpTokenSha256'],
        routeSha256={code:id_hash([ids[i] for i in order]) for code,order in routes.items()},
        independentRoundTripKm=independent,
        deltaVsControlPct=100*(independent['D-H']/frozen['totals']['compensatedFsumKm']-1),
        deltaVsDPct=100*(independent['D-H']/independent['D']-1),
        zeroLegs={code:[row['leg'] for row in rows if row['distanceKm'] == 0]
                  for code,rows in all_rows.items()},
        removed=transition_changes(d, removed), added=transition_changes(dh, added)))
    save('comparison-dh.json', summary)
    table('directed-legs-dh.csv', [dict(candidate=code,**row)
                                 for code,rows in all_rows.items() for row in rows])
    raise SystemExit(0)
table('destination-sequences.csv',sequence_rows)
table('all-directed-legs.csv',[dict(candidate=code,**r) for code,rows in all_rows.items() for r in rows])
table('comparison.csv',[{k:v for k,v in row.items() if not isinstance(v,(list,dict))} for row in summary.values()])
table('scale-breakdown.csv',[dict(candidate=code,scale=key,**v) for code,row in summary.items() for key,v in row['scales'].items()])
table('neighborhood-breakdown.csv',[dict(candidate=code,neighborhood=key,**v) for code,row in summary.items() for key,v in row['neighborhoods'].items()])
table('epoch-comparison.csv',[dict(candidate=code,**v) for code,row in summary.items() for v in row['epochSensitivity']])
save('comparison.json',summary)
save('verification.json',dict(sha256=DIGEST,destinations=N,directedLegs=len(base),frozenRouteSha256=id_hash(ids),
    jumpTokenSha256=frozen['itinerary']['jumpTokenSha256'],zeroLegs=frozen['coincidentLegs'],
    coincidentGroups=frozen['coincidentScientificAnchors'],compensatedKm=fsum(r['distanceKm'] for r in base),
    exactDecimalAfterPythonJsonParseKm=str(exact_as_parsed),
    binary64ReparseDifferenceKm=str(binary64_delta),
    minimumSpanningTreeLowerBoundKm=spanning_tree_bound(),
    checkedEpochControlChords=249*len(epoch['epochs']),checkedAcceptedDistancesAndBases=249*3,
    candidates={k:dict(uniqueDestinations=N,directedLegs=498,earthReturn=True,turnaroundToken=176,
                       reverseInbound=True,unchangedTokenMapping=True) for k in routes}))

old=all_rows['A'][:249]
for label,key in [('Largest chord','distanceKm'),('Largest radial reversal','signedRadialChangeKm'),
                  ('Largest two-leg excess','bypassExcessKm'),('Sharpest turn','turnAtArrivalDeg')]:
    assert any(r[key] is not None for r in old)
register=[]
for label,key in [('Largest chord','distanceKm'),('Largest radial reversal','signedRadialChangeKm'),
                  ('Largest two-leg excess','bypassExcessKm'),('Sharpest turn','turnAtArrivalDeg')]:
    ranked=sorted((r for r in old if r[key] is not None),key=lambda r:(
      r[key] if key == 'signedRadialChangeKm' else -r[key],r['leg']))[:20]
    for rank,r in enumerate(ranked,1):
        register.append(dict(finding=label,rank=rank,mirrorLeg=499-r['leg'],
                 followingEncounter=(old[r['leg']]['to'] if r['leg']<249 else ''),**r))
table('control-inefficiency-register.csv',register)

# Standard SVG is portable and keeps vector labels and data paths inspectable.
COLORS={'A':'#788494','B':'#136fa2','C':'#007e73','D':'#b05014'}
def chart(filename,title,ylabel,plot_rows,y_min,y_max,y_ticks):
    w,h=1000,440
    left,right,top,bottom=95,970,70,367
    xy=lambda x,y:(left+x*(right-left)/249,bottom-(y-y_min)*(bottom-top)/(y_max-y_min))
    parts=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="{html.escape(title)}">',
        f'<rect width="{w}" height="{h}" fill="#fff"/>','<g font-family="Segoe UI, sans-serif" fill="#182737">',
        f'<text x="{left}" y="32" font-size="22" font-weight="600">{html.escape(title)}</text>',
        f'<text x="{left}" y="55" font-size="13">{html.escape(ylabel)}</text>']
    for tick,label in y_ticks:
        _,y=xy(0,tick)
        parts.extend([f'<path d="M{left} {y:.2f}H{right}" stroke="#dde4eb"/>',
                      f'<text x="{left-9}" y="{y+4:.2f}" text-anchor="end" font-size="12">{label}</text>'])
    for tick in (0,49,99,149,199,249):
        x,_=xy(tick,y_min)
        parts.append(f'<text x="{x:.2f}" y="386" text-anchor="middle" font-size="12">{tick+1}</text>')
    parts.append('<text x="535" y="410" text-anchor="middle" font-size="13">Outbound stop (250 = Hercules A)</text>')
    for k,(code,series) in enumerate(plot_rows.items()):
        color=COLORS[code]
        coords=' '.join(f'{x:.2f},{y:.2f}' for x,y in (xy(i,v) for i,v in enumerate(series)))
        parts.append(f'<polyline points="{coords}" fill="none" stroke="{color}" stroke-width="1.9" opacity=".86"/>')
        parts.append(f'<text x="{110+220*k}" y="432" fill="{color}" font-size="13">{code} · {labels[code]}</text>')
    (OUT/filename).write_text('\n'.join(parts+['</g></svg>\n']),encoding='utf-8')

radial={k:[log10(max(radius[i]/PC,1e-8)) for i in order] for k,order in routes.items()}
chart('radial-progression.svg','Distance from the Sun along the proposed outbound routes',
      'Heliocentric radius in parsecs (log scale, values below 10^-8 pc clipped)',radial,-8,10,
      [(-8,'10^-8'),(-5,'10^-5'),(-2,'0.01'),(1,'10'),(4,'10,000'),(7,'10 million'),(10,'10 billion')])
cumulative={}
for code,order in routes.items():
    values=[0.0]+[r['distanceKm'] for r in all_rows[code][:249]]
    cumulative[code]=[fsum(values[:n+1])/1e24 for n in range(len(values))]
chart('cumulative-distance.svg','Accumulated frozen scientific distance',
      'Outbound distance in 10^24 km (linear scale)',cumulative,0,1.75,[(j/4,str(j/4)) for j in range(8)])
# Project fixed J2000 ecliptic coordinates onto two planes; retain direction
# and compress radius arithmetically. Crossing lines are only projected chords.
def map_svg():
    w,h=1120,1130
    panel_size=500
    xy_scale=220
    center_offset=255
    def transform(i,axis):
        v=[a+b for a,b in zip(points[i]['originKm'],points[i]['offsetKm'],strict=True)]
        r=radius[i]
        factor=log10(1+r/PC)/10 if r else 0
        return 0 if not r else v[axis]/r*factor
    parts=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="Four outbound route maps">',
        f'<rect width="{w}" height="{h}" fill="white"/>','<g font-family="Segoe UI, sans-serif" fill="#182737">',
        '<text x="38" y="34" font-size="24" font-weight="600">Scientific route maps</text>',
        '<text x="38" y="58" font-size="14">J2000 ecliptic X–Z projection, log-compressed radius. Solar and nearby stars converge near the origin.</text>']
    for k,(code,order) in enumerate(routes.items()):
        left=36+545*(k%2)
        top=82+520*(k//2)
        color=COLORS[code]
        cx,cy=left+center_offset,top+center_offset
        parts.append(f'<rect x="{left}" y="{top}" width="{panel_size}" height="{panel_size}" rx="5" fill="#f6f8fb" stroke="#d6dfe8"/>')
        parts.append(f'<text x="{left+14}" y="{top+27}" font-size="16" font-weight="600">{code} · {labels[code]}</text>')
        for distance,label in ((1e3,'1 kpc'),(1e6,'1 Mpc'),(1e9,'1 Gpc')):
            r=log10(1+distance)/10*xy_scale
            parts.append(f'<circle cx="{cx}" cy="{cy}" r="{r:.2f}" fill="none" stroke="#d6dfe8"/>')
            parts.append(f'<text x="{cx+3}" y="{cy-r+11:.2f}" font-size="10" fill="#526574">{label}</text>')
        def xy(i): return cx+xy_scale*transform(i,0),cy-xy_scale*transform(i,2)
        coords=' '.join(f'{x:.2f},{y:.2f}' for x,y in map(xy,order))
        parts.append(f'<polyline points="{coords}" fill="none" stroke="{color}" stroke-width="1.45" opacity=".77"/>')
        for i in order:
            x,y=xy(i)
            name=html.escape(stops[i]['name'])
            parts.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="1.6" fill="{color}"><title>{name} ({tokens[i]})</title></circle>')
        for i,name in ((0,'Earth'),(249,'Hercules A'),(by_id['l-v14-j0313'],'J0313')):
            x,y=xy(i)
            parts.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="4" fill="white" stroke="{color}" stroke-width="2"/>')
            parts.append(f'<text x="{x+6:.2f}" y="{y-5:.2f}" font-size="11">{name}</text>')
    (OUT/'route-map.svg').write_text('\n'.join(parts+['</g></svg>\n']),encoding='utf-8')

map_svg()
print(json.dumps({k:{m:v for m,v in row.items() if not isinstance(v,(list,dict))} for k,row in summary.items()},indent=2))
