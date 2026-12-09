"""Join accepted D-H evidence to Audits 03/04 and model three analysis-only profiles."""

from collections import Counter, defaultdict
from hashlib import sha256
from html import escape
from itertools import groupby, pairwise
from math import fsum, hypot, isclose, log
from pathlib import Path
import json
import re

HOST = Path(__file__).resolve().parents[2]
DOCS = HOST / 'development'
AUDIT = HOST / 'artifacts/v17-audit03-dh'
ROUTES = HOST / 'artifacts/v17-audit02-route-analysis'
INTEGRATION = HOST / 'artifacts/v17-audit02-integration'
ACCEPTED = 'af0bac646f5b40ab050d036982896196e6f934f655837ef4dba8af176018ead0'
SCALE_ORDER = ('Solar System', 'Solar neighborhood', 'Milky Way', 'Satellite galaxies',
            'Local Group', 'Nearby galaxy groups', 'Regional galaxy fields', 'Cosmological fields')
PROFILES = ('A', 'B', 'C')
PHASES = ('cruise', 'observation', 'flyby', 'departure')
RANGE_ZERO = [0, 0, 0]


def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def write(name, value):
    (AUDIT / name).write_text(json.dumps(value, indent=2, ensure_ascii=True) + '\n', encoding='utf-8')


def markdown_rows(name, columns):
    path = DOCS / name
    for line in path.read_text(encoding='utf-8').splitlines():
        if re.match(r'^\|\s*\d+\s*\|', line):
            fields = [field.strip() for field in re.split(r'(?<!\\)\|', line)[1:-1]]
            assert len(fields) == columns, (name, fields[:4], len(fields))
            yield fields


def range_from(text):
    return [float(n) for n in text.split(' / ')] if ' / ' in text else [float(text)] * 3


def interval(low, high):
    assert 0 < low <= high <= 1000, (low, high)
    return [low, (low + high) / 2, high]


def sumranges(ranges):
    total = [0, 0, 0]
    for values in ranges:
        total = [a + b for a, b in zip(total, values, strict=True)]
    return total


def difference(candidate, base):
    return [round(100 * (n / d - 1), 4) if d else 0 for n, d in zip(candidate, base, strict=True)]


def stable_id(cell):
    return re.search(r'\x60([^\x60]+)\x60', cell).group(1)


route_path = ROUTES / 'route-D-H.json'
assert digest(route_path) == ACCEPTED
route = read(route_path)
control = read(AUDIT / 'source-control.json')
receipt = read(DOCS / 'audit02/dh-integration-receipt.json')
checkpoint_path = INTEGRATION / 'checkpoints-dh.json'
assert digest(checkpoint_path) == receipt['localEvidence']['candidateCheckpoints']['sha256']
checkpoints = read(checkpoint_path)
windowed_entry = receipt['localEvidence']['windowedCandidate']
windowed_path = INTEGRATION / windowed_entry['file']
assert digest(windowed_path) == windowed_entry['sha256']
card_samples = defaultdict(list)
for frame in read(windowed_path)['stills']:
    card_samples[frame['id']].append({
        'direction': frame['direction'], 'phase': frame['phase'], 'elapsedSeconds': frame['elapsed'],
        'cardHeightPx': frame['cardHeight'], 'viewportHeightPx': 720,
    })
assert route['outboundIdentitySha256'] == control['routeSha256'] == receipt['routeSha256']
stops = route['outbound']
ids = [stop['identity'] for stop in stops]
assert len(ids) == len(set(ids)) == 250
assert ids[0] == 'earth' and ids[-2:] == ['l-hoag', 'l-v14-herculesa']
assert route['inbound'] == stops[::-1]
tokens = sorted(stops, key=lambda stop: stop['token'])
assert [stop['token'] for stop in tokens] == list(range(250)) and tokens[176]['identity'] == ids[-1]
assert sha256(json.dumps([stop['identity'] for stop in tokens], separators=(',', ':')).encode()).hexdigest() == receipt['jumpSha256']

previous_timing = {stable_id(row[2]): row for row in markdown_rows('REACH-V17-AUDIT-03-DESTINATION-TIMING-INVENTORY.md', 15)}
animation = {stable_id(row[3]): row for row in markdown_rows('REACH-V17-AUDIT-04-DESTINATION-INVENTORY.md', 12)}
previous_legs = {(stable_id(row[2]), stable_id(row[3])): row
                 for row in markdown_rows('REACH-V17-AUDIT-03-TRAVEL-LEG-INVENTORY.md', 16)}
review = {}
for line in (DOCS / 'audit03/destination-review.txt').read_text(encoding='utf-8').splitlines():
    if line and not line.startswith('#'):
        identity, hold, emphasis, reason = (cell.strip() for cell in line.split('|'))
        assert identity not in review
        review[identity] = (None if hold == 'keep' else interval(*map(int, hold.split('-'))), emphasis, reason)
assert set(ids) == previous_timing.keys() == animation.keys() == control['timing'].keys() == review.keys()
assert len(previous_legs) == 498

relation_data = read(ROUTES / 'comparison-dh.json')['D-H']['neighborhoods']
memberships = {identity: set() for identity in ids}
for group, record in relation_data.items():
    for identity in record['members']:
        memberships[identity].add(group)

flights = {}
for checkpoint in checkpoints.values():
    if checkpoint['phase']['kind'] == 'cruise':
        active = checkpoint['odometer']['leg']
        flights.setdefault((active['fromId'], active['toId']), checkpoint['camera']['flight'])
assert len(flights) == 498

irregular = {'halley', 'comet-67p', 'arrokoth', 'haumea'}
accretion = {'a0620', 'v404', 'cygx1', 'sgra', 'm31star', 'm87star', 'cenastar', 'lmcx1', 'lmcx3', 'm33x7'}
special = {
    'earth': 'Fresh or next-cycle Earth hold, one charge per trip. Return arrival closes the existing trip.',
    'alpha-centauri-ab': 'Binary shot IDs and exact shot durations are validated during restore.',
    'sgra': 'Eight authored segments reconstruct the camera from saved elapsed and current beat constants.',
    'l-v12-ngc6946': 'Normalized cue timing preserves four distinct pulses and their final tail.',
    'l-v17-radcliffe': 'Explicit approach and exit fade clocks, with observational scope review pending.',
    'l-v16-magellanic-stream': 'T01 preview-clock arithmetic gates production onset. Retain both approach ranges.',
    'l-hoag': 'Late cues in the 24-second hold. D-H enters from AT2022cmc outbound and Hercules A inbound.',
    'l-v14-herculesa': 'Direction flips before the single 45-second hold. The camera retains the outbound authored pose.',
}


def preparation(identity, t):
    paths = []
    if t['pointPreparationEligible']:
        paths.append('Authored point/layer shader attempt at cruise start. Rectilinear and KHR_parallel_shader_compile required. Two-second cancellation timer. Geometry and first-use readiness remain separate.')
    elif t['encounter']:
        paths.append('Body-bound authored treatment. Shared point preparation eligibility is excluded by isReachV17Body.')
    if t['image']:
        paths.append(f'Photographic resource {t["image"]}. Preserve first-frame texture readiness.')
    if identity in irregular:
        paths.append('Irregular or comet-body resource path. Cold mesh/worker visibility and fallback remain separate from elapsed phase.')
    if identity in accretion:
        paths.append('Compact/accretion rendering. Establish applicable first-use readiness on the actual shader path. Cygnus X-1 BlackHolePass spike remains open.')
    if t['profile'] in {'planet', 'moon', 'small', 'sun'}:
        paths.append('Body textures or procedural layers. Planet preparation depends on the body, visible ref and current scene.')
    if t['profile'] == 'probe':
        paths.append('Spacecraft model and texture readiness.')
    return paths or ['Standard scene and body/catalogue rendering. No named dedicated preparation path established for this row.']


def b_hold(identity, stop, base):
    old_min, _, cap = base
    if old_min == cap:
        return base, 'Keep the fixed authored timing and restore contract.'
    if stop['profile'] == 'moon' and identity not in {'moon', 'io', 'europa', 'enceladus', 'titan', 'triton', 'charon'}:
        return interval(old_min, min(cap, 25)), 'Trim only the longest draw in the repeated moon blocks. Keep the existing minimum and check the limb sweep.'
    if identity in {'pioneer11', 'pioneer10', 'voyager2'}:
        return interval(old_min, 125), 'Limit the long tracked-probe draw through the repeated outbound craft block.'
    return base, 'Keep the existing hold in the engagement option. Changes here concentrate on the incoming leg.'


destinations = {}
for index, stop in enumerate(stops):
    identity = stop['identity']
    t, a, m = control['timing'][identity], previous_timing[identity], animation[identity]
    alternate, emphasis, reason = review[identity]
    moon = t['profile'] == 'moon'
    assert stop['token'] == int(a[1]) == int(m[1]) and t['profile'] == stop['profile']
    assert t['hold'] == range_from(a[6] if moon else a[5]) and t['departure'] == int(a[7]), identity
    fixed = t['hold'][0] == t['hold'][2]
    if fixed:
        alternate = None
    b, b_reason = b_hold(identity, stop, t['hold'])
    c = alternate or t['hold']
    hold_type = 'flyby' if moon else 'observation'
    hold = {'A': t['hold'], 'B': b, 'C': c}
    distances = {'outbound': (index if index else None, index + 1 if index < 249 else None),
                 'inbound': (498 - index if index < 249 else None, 499 - index if index else None)}
    visits = {
        'outbound': {'position': index + 1, 'predecessor': ids[index - 1] if index else None,
                     'successor': ids[index + 1] if index < 249 else None, 'legIds': distances['outbound']},
        'inbound': {'position': 250 - index, 'predecessor': ids[index + 1] if index < 249 else None,
                    'successor': ids[index - 1] if index else None, 'legIds': distances['inbound']},
    }
    destinations[identity] = {
        'identity': identity, 'name': stop['name'], 'jumpToken': stop['token'], 'visits': visits,
        'region': stop['region'], 'scale': stop['scale'], 'physicalClass': stop['physicalClass'],
        'classification': stop['classification'], 'renderProfile': t['profile'], 'category': stop['category'],
        'priorOutboundPosition': int(a[0]), 'approachKind': t['travelKind'], 'holdKind': hold_type,
        'holdChargesPerTrip': 1 if index in (0, 249) else 2,
        'authoredTreatment': t['encounter'], 'authoredHoldFixed': fixed, 'arrivalDurationAdditionalSeconds': 0,
        'sourceApproach': {'flightArrival': t['flightArrival'], 'binaryOverview': t['binaryOverview']},
        'departureSeconds': t['departure'], 'holdSeconds': hold,
        'holdDeltaPct': {p: difference(hold[p], hold['A']) for p in PROFILES},
        'rationale': {'B': b_reason, 'C': reason},
        'reviewEmphasis': emphasis, 'confidence': 'Source-backed control. Candidate timing is a review hypothesis.',
        'camera': a[8], 'motionTiming': a[9], 'authoredCues': a[10], 'directionalBehavior': a[11],
        'restoreAndClocks': a[12], 'timingSource': a[13],
        'animation': {'tags': m[6], 'visibleSubject': m[7], 'camera': m[8], 'clock': m[9],
                      'assetsAndSource': m[10], 'audit04Findings': m[11]},
        'specialConstraint': special.get(identity),
        'resourcePreparation': preparation(identity, t),
        'readingAndVisibility': {
            'sampledCardGeometry': card_samples[identity],
            'competingVisualCues': a[10],
            'reviewQuestion': f'{reason} Check whether the existing card can be read while the subject or cue is visible.',
            'readingTimeMeasured': False,
        },
    }


def travel_cases(edge, src, dst):
    """Select bounded comparison ranges by directed context, then retain hard gates."""
    t = control['timing'][dst['identity']]
    baseline = t['cruise']
    low, _, high = baseline
    zero = edge['distanceKm'] == 0
    common = memberships[src['identity']] & memberships[dst['identity']]
    related = bool(common)
    same_category = src['category'] == dst['category']
    a_scale = SCALE_ORDER.index(src['scale'])
    b_scale = SCALE_ORDER.index(dst['scale'])
    scale_step = b_scale - a_scale
    emphasis = dst['reviewEmphasis']
    interstellar = t['travelKind'] == 'interstellar'
    high_risk = emphasis == 'protect' or dst['identity'] in accretion | irregular
    b, c = baseline, baseline
    reason_b = 'Keep configured range outside the targeted repetition and reframe comparisons.'
    reason_c = 'Preserve existing approach while its directional timing benefit remains unmeasured.'
    if (src['identity'], dst['identity']) in {('l-hoag', 'l-v14-herculesa'), ('l-v14-herculesa', 'l-hoag')}:
        return baseline, baseline, 'Retain the reviewed final approach and mirrored departure.', 'Keep both measured Hercules A handoffs for this comparison.', sorted(common)
    if zero:
        if not high_risk:
            b, c = interval(low, 610), interval(low, 510 if edge['direction'] == 'outbound' else 560)
            reason_b = 'Test a shorter upper draw for the related reframe while retaining the existing minimum.'
            reason_c = 'Treat the transition as a camera move between two views of one anchor. Give the reverse composition extra headroom.'
        else:
            reason_b = 'Safeguard authored or accretion readiness on this co-anchored leg.'
            reason_c = 'Zero chord still changes scene scale and camera frame. Keep existing cruise headroom through cold and warm checks.'
        return b, c, reason_b, reason_c, sorted(common)
    if high_risk:
        return b, c, 'Keep existing preparation, fade or camera margin.', 'Keep the original bounds until the particular preparation and restore constraints have a measured floor.', sorted(common)
    if interstellar:
        if not scale_step and (related or (same_category and emphasis in {'link', 'normal'})):
            b = interval(low, 680 if related else 720)
            reason_b = 'Trim the longest repeat draw within this neighborhood or presentation family.'
        if emphasis == 'scale' or scale_step > 0:
            c = interval(low, 900 if scale_step > 0 else 840)
            reason_c = 'Preserve a longer optional buildup at an establishing view or outward scale boundary.'
        elif scale_step < 0:
            c = interval(low, 780)
            reason_c = 'Preserve the large-scale return transition, with a shorter optional upper draw than outbound.'
        else:
            cap = {'link': 460, 'normal': 620, 'setup': 730}[emphasis]
            if related:
                cap -= 30 if edge['direction'] == 'outbound' else 0
            elif not same_category:
                cap += 45
            c = interval(low, cap)
            reason_c = ('Use the shared context to bring the next composition forward.' if related
                        else 'Use the destination-specific buildup while retaining time to reframe from the incoming subject.')
    elif related and t['travelKind'] in {'moon', 'nearEarthProbe', 'probe', 'planet', 'distant'}:
        caps = {'moon': (150, 140), 'nearEarthProbe': (125, 120), 'probe': (740, 680),
                'planet': (530, 485), 'distant': (780, 700)}
        b_cap, c_cap = caps[t['travelKind']]
        if t['travelKind'] in {'moon', 'probe'} and emphasis == 'link':
            b = interval(low, b_cap)
            reason_b = 'Reduce the long draw within a repeated same-system flyby or spacecraft transfer.'
        if emphasis != 'scale':
            c = interval(low, min(high, c_cap + (15 if edge['direction'] == 'inbound' and t['travelKind'] != 'nearEarthProbe' else 0)))
            reason_c = 'Use the shared parent or craft context. Keep enough time for the original clearance and arrival plan.'
        else:
            reason_c = 'Keep timing for the emphasized parent, limb or scale-establishing view.'
    return b, c, reason_b, reason_c, sorted(common)


def first_possible_visibility(flight, limit):
    if limit is None:
        return None
    start, end = max(hypot(*flight['startOffset']), 1e-3), flight['endDistance']
    if start < limit:
        return 0
    if end >= limit:
        return None
    threshold = (log(start) - log(limit)) / (log(start) - log(end))
    lower, upper = 0.0, 1.0
    for _ in range(50):
        raw = (lower + upper) / 2
        progress = raw
        if flight['gentleStart'] and raw < .25:
            u = raw / .25
            progress *= u * u * (3 - 2*u)
        progress = progress * progress * (3 - 2*progress)
        if progress < threshold:
            lower = raw
        else:
            upper = raw
    return upper


legs = []
trip = ids + ids[-2::-1]
expected_edges = list(pairwise(trip))
assert len(route['directedLegs']) == len(control['legs']) == len(expected_edges) == 498
for i, (edge, provider, (src_id, dst_id)) in enumerate(zip(route['directedLegs'], control['legs'], expected_edges, strict=True), 1):
    assert (i, src_id, dst_id) == (edge['leg'], edge['from'], edge['to']) == (i, provider['from'], provider['to'])
    assert isclose(edge['distanceKm'], provider['distanceKm'], rel_tol=3e-14, abs_tol=1e-9)
    src, dst = destinations[src_id], destinations[dst_id]
    assert (src['jumpToken'], dst['jumpToken']) == (edge['fromToken'], edge['toToken'])
    b, c, reason_b, reason_c, related = travel_cases(edge, src, dst)
    a = control['timing'][dst_id]['cruise']
    key = (src_id, dst_id)
    old = previous_legs.get(key)
    if old:
        assert range_from(old[8]) == a and old[7] == dst['approachKind']
    caps = dict(zip(PROFILES, (a, b, c), strict=True))
    flight = flights[key]
    assert all(bounds[0] == a[0] for bounds in caps.values()), key
    if flight['cinematicCruise']:
        assert all((value[0] < 120, value[2] >= 120) == (a[0] < 120, a[2] >= 120) for value in caps.values())
    row_profiles = {}
    for p in PROFILES:
        rows = {'cruise': caps[p], 'departure': [src['departureSeconds']] * 3,
                'observation': src['holdSeconds'][p] if src['holdKind'] == 'observation' else RANGE_ZERO,
                'flyby': src['holdSeconds'][p] if src['holdKind'] == 'flyby' else RANGE_ZERO}
        row_profiles[p] = {**rows, 'elapsed': sumranges(rows.values())}
    visibility_limit = control['timing'][dst_id]['visibilityGateKm']
    onset = first_possible_visibility(flight, visibility_limit)
    legs.append({
        'leg': i, 'reverseLeg': 499 - i, 'direction': edge['direction'],
        'from': src_id, 'to': dst_id, 'fromName': src['name'], 'toName': dst['name'],
        'fromJumpToken': src['jumpToken'], 'toJumpToken': dst['jumpToken'],
        'fromPosition': src['visits'][edge['direction']]['position'],
        'toPosition': dst['visits'][edge['direction']]['position'],
        'precedingVisit': trip[i - 2] if i > 1 else trip[-2],
        'followingVisit': trip[i + 1] if i < 498 else ids[1],
        'fromScale': src['scale'], 'toScale': dst['scale'], 'fromRegion': src['region'], 'toRegion': dst['region'],
        'frozenChordKm': edge['distanceKm'], 'scientificBasis': provider['basis'], 'sharedContexts': related,
        'previousV17Leg': int(old[0]) if old else None, 'travelKind': dst['approachKind'],
        'replayApproachSample': {field: flight.get(field) for field in ('endDirection', 'endDistance', 'gentleStart', 'cinematicCruise', 'rollDelta')},
        'rangeOpacityModel': {'gateKm': visibility_limit, 'firstPossibleCruiseFraction': onset,
                              'firstPossibleSecondsAtMidpoint': None if onset is None else
                              {profile: round(onset * bounds[1], 2) for profile, bounds in caps.items()}},
        'arrival': {'extraSeconds': 0, 'holdKind': dst['holdKind'], 'holdSeconds': dst['holdSeconds'],
                    'authoredCamera': dst['camera'], 'directionalBehavior': dst['directionalBehavior'],
                    'startFrom': src_id, 'exitToward': trip[i + 1] if i < 498 else ids[1],
                    'turnaround': i == 249, 'earthReturn': i == 498},
        'outgoingDepartureSeconds': src['departureSeconds'], 'profiles': row_profiles,
        'cruiseDeltaPct': {p: difference(caps[p], a) for p in PROFILES},
        'rationale': {'B': f'{reason_b} {src["name"]} to {dst["name"]}.',
                      'C': f'{reason_c} {dst["rationale"]["C"]}'},
        'targetPreparation': dst['resourcePreparation'], 'targetHoldRestoration': dst['restoreAndClocks'],
        'restoreContract': 'Retain original departure basis and elapsed. Preserve active flight duration, progress, odometer snapshot and route adjacency across reload.',
        'specialConstraints': [item for item in (src['specialConstraint'], dst['specialConstraint']) if item],
    })

assert [leg['leg'] for leg in legs if leg['frozenChordKm'] == 0] == receipt['zeroDirectedLegs']
assert isclose(fsum(leg['frozenChordKm'] for leg in legs), receipt['fixedClockCompletedKm'], rel_tol=1e-15)
for identity, dst in destinations.items():
    incident = [leg for leg in legs if identity in (leg['from'], leg['to'])]
    dst['incidentLegs'] = [{'leg': leg['leg'], 'direction': leg['direction'],
                            'from': leg['from'], 'to': leg['to'],
                            'frozenChordKm': leg['frozenChordKm'], 'basis': leg['scientificBasis'],
                            'cruiseSeconds': {p: leg['profiles'][p]['cruise'] for p in PROFILES}}
                           for leg in incident]


def allocation(rows, profile, region=None, granularity='Scale'):
    return {phase: sumranges(leg['profiles'][profile][phase] for leg in rows
                             if region is None or leg[('to' if phase == 'cruise' else 'from') + granularity] == region)
            for phase in PHASES}


def extrema(profile, phase):
    ranges = [(leg['leg'], tuple(leg['profiles'][profile][phase])) for leg in legs if leg['profiles'][profile][phase][0]]
    result = {}
    for i, statistic in enumerate(('min', 'mid', 'max')):
        column = [value[i] for _, value in ranges]
        result[statistic] = {
            label: {'seconds': bound, 'legs': [idx for idx, value in ranges if value[i] == bound]}
            for label, bound in [('shortest', min(column)), ('longest', max(column))]
        }
    return result


profiles = {}
for p in PROFILES:
    phases = allocation(legs, p)
    total = sumranges(phases.values())
    regions = {name: allocation(legs, p, name) for name in SCALE_ORDER}
    specific_regions = {name: allocation(legs, p, name, 'Region') for name in dict.fromkeys(
        stop['region'] for stop in stops)}
    assert sumranges(sumranges(values.values()) for values in regions.values()) == total
    assert sumranges(sumranges(values.values()) for values in specific_regions.values()) == total
    run_lengths = [len(list(run)) for key, run in groupby(legs, lambda leg: leg['profiles'][p]['cruise'][1] >= 570) if key]
    profiles[p] = {
        'roundTrip': total, 'phaseSeconds': phases,
        'outboundSeconds': sumranges(leg['profiles'][p]['elapsed'] for leg in legs[:249]),
        'regionalPhaseSeconds': regions, 'namedRegionPhaseSeconds': specific_regions,
        'roundTripDeltaPct': difference(total, profiles['A']['roundTrip'] if p != 'A' else total),
        'cruiseExtrema': extrema(p, 'cruise'), 'observationExtrema': extrema(p, 'observation'),
        'flybyExtrema': extrema(p, 'flyby'),
        'changedCruises': sum(leg['profiles'][p]['cruise'] != leg['profiles']['A']['cruise'] for leg in legs),
        'changedHolds': sum(stop['holdSeconds'][p] != stop['holdSeconds']['A'] for stop in destinations.values()),
        'longestConsecutiveCruisesAtLeast570Midpoint': max(run_lengths, default=0),
    }
assert profiles['A']['roundTrip'] == [133591, 290084, 446577]
for i, key in enumerate(('min', 'expected', 'max')):
    timing = receipt['timingSeconds'][key]
    assert profiles['A']['outboundSeconds'][i] == timing['outbound']
    phases = profiles['A']['phaseSeconds']
    assert (phases['cruise'][i], phases['observation'][i] + phases['flyby'][i], phases['departure'][i]) == (
        timing['travel'], timing['observation'], timing['departure'])
assert all(leg['profiles'][p]['departure'] == leg['profiles']['A']['departure'] for leg in legs for p in PROFILES)

summary = {
    'profiles': profiles, 'destinations': len(destinations), 'directedLegs': len(legs),
    'newDirectedEdgesComparedWithV17': sum(leg['previousV17Leg'] is None for leg in legs),
    'scientificBasisCounts': dict(Counter(leg['scientificBasis'] for leg in legs)),
    'zeroDirectedLegs': receipt['zeroDirectedLegs'], 'frozenEpochJdTdb': control['epochJdTdb'],
    'frozenRoundTripKm': fsum(leg['frozenChordKm'] for leg in legs),
    'routeFileSha256': ACCEPTED, 'outboundIdentitySha256': receipt['routeSha256'], 'jumpIdentitySha256': receipt['jumpSha256'],
    'phaseAccounting': 'Charge origin hold and departure plus destination cruise; Earth and Hercules each billed once.',
    'regionalAccounting': 'Cruise is attributed to target scale. Observation, flyby and departure are attributed to origin scale.',
}
write('destinations.json', list(destinations.values()))
write('directed-legs.json', legs)
write('profiles.json', summary)


def chart(name, title, groups, labels, colors, width=940):
    """Draw comparable stacked bars with a shared horizontal hours scale."""
    scale_max = max(sum(values) for _, values in groups)
    left, top, bar, stride = 205, 72, 16, 26
    height = top + stride * len(groups) + 55
    parts = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" role="img">',
             f'<title>{escape(title)}</title><rect width="100%" height="100%" fill="#fff"/>',
             f'<text x="26" y="29" font-size="20">{escape(title)}</text>',
             '<g font-family="system-ui, sans-serif" font-size="12" fill="#26364d">']
    for i, label in enumerate(labels):
        x = 27 + i * 151
        parts.append(f'<rect x="{x}" y="43" width="12" height="12" fill="{colors[i]}"/>')
        parts.append(f'<text x="{x+17}" y="53">{escape(label)}</text>')
    for i, (label, values) in enumerate(groups):
        y = top + stride * i
        x = left
        parts.append(f'<text x="26" y="{y+12}">{escape(label)}</text>')
        for j, value in enumerate(values):
            span = (width - left - 92) * value / scale_max
            parts.append(f'<rect x="{x:.2f}" y="{y}" width="{span:.2f}" height="{bar}" fill="{colors[j]}"><title>{escape(labels[j])}: {value/3600:.2f} h</title></rect>')
            x += span
        parts.append(f'<text x="{x+8:.2f}" y="{y+12}">{sum(values)/3600:.2f} h</text>')
    parts.append('</g></svg>\n')
    (AUDIT / name).write_text('\n'.join(parts), encoding='utf-8')


colors = ['#244c70', '#c06b4f', '#459d89', '#bda36e']
chart('phase-allocation.svg', 'Round-trip phase allocation at midpoint',
      [(code, [data['phaseSeconds'][phase][1] for phase in PHASES]) for code, data in profiles.items()],
      list(PHASES), colors)
chart('regional-allocation.svg', 'Midpoint hours by astronomical scale and profile',
      [(f'{name} / {code}', [profiles[code]['regionalPhaseSeconds'][name][phase][1] for phase in PHASES])
       for name in SCALE_ORDER for code in PROFILES], list(PHASES), colors)
print(json.dumps({p: {key: value for key, value in row.items() if key in (
    'roundTrip', 'phaseSeconds', 'changedCruises', 'changedHolds', 'longestConsecutiveCruisesAtLeast570Midpoint')}
                  for p, row in profiles.items()}, indent=2))
