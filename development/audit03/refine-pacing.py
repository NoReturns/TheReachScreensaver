"""Extend the pinned D-H analysis without changing its source inventories."""
from collections import Counter
from hashlib import sha256
from itertools import groupby, pairwise
from math import fsum, isclose
from pathlib import Path
from statistics import median, quantiles
import csv
import json


ROOT = Path(__file__).resolve().parents[2]
INPUT = ROOT / 'artifacts/v17-audit03-dh'
OUTPUT = ROOT / 'artifacts/v17-audit03-refinement'
RECEIPT = json.loads(Path(__file__).with_name('pacing-receipt.json').read_text())
PROFILES = 'ABCD'
PHASES = ('cruise', 'observation', 'flyby', 'departure')


def accepted(name):
    data = (INPUT / name).read_bytes()
    if sha256(data).hexdigest() != RECEIPT['evidenceSha256'][name]:
        raise ValueError(f'Accepted input does not match receipt: {name}')
    return json.loads(data)


def band(low, high):
    assert 0 < low <= high <= 1000
    return [low, (low + high) / 2, high]


LATE = {'l-v17-luhman16', 'l-v17-wasp121', 'l-v17-epsaur', 'l-v17-radioarc'}
STREAM = 'l-v16-magellanic-stream'
HOAG = 'l-hoag'
HERCULES = 'l-v14-herculesa'
COMPACT = {'sgra', 'm31star', 'cenastar', 'm87star'}
REFRAMES = {
    ('l-m1', 'l-crabpsr'): (24, 38), ('l-crabpsr', 'l-m1'): (28, 42),
    ('sgra', 'galaxy:g0'): (30, 45), ('galaxy:g0', 'sgra'): (34, 45),
    ('galaxy:g1', 'm31star'): (26, 42), ('m31star', 'galaxy:g1'): (23, 37),
    ('galaxy:g17', 'cenastar'): (30, 44), ('cenastar', 'galaxy:g17'): (24, 40),
    ('galaxy:g25', 'm87star'): (32, 44), ('m87star', 'galaxy:g25'): (25, 41),
}
LOCAL = {
    ('earth', 'iss'): (35, 65), ('iss', 'earth'): (50, 95),
    ('iss', 'moon'): (75, 120), ('moon', 'iss'): (65, 105),
    ('moon', 'hubble'): (65, 110), ('hubble', 'moon'): (70, 115),
    ('hubble', 'jwst'): (75, 115), ('jwst', 'hubble'): (60, 105),
    ('mars', 'phobos'): (45, 75), ('phobos', 'mars'): (55, 95),
    ('phobos', 'deimos'): (45, 65), ('deimos', 'phobos'): (45, 75),
    ('voyager1', 'star:c64548'): (300, 540), ('star:c64548', 'voyager1'): (270, 490),
}
PROTECTED = {'cygx1', 'l-v17-radcliffe', 'comet-67p', 'arrokoth', 'l-v12-ngc6946',
             'l-v16-zigzag', 'l-v16-dragon-arc', 'l-v14-refsdal', 'l-v15-at2022cmc'}


def cruise(leg, target):
    source_id, target_id = leg['from'], leg['to']
    key = (source_id, target_id)
    control = leg['profiles']['A']['cruise']
    conservative = leg['profiles']['C']['cruise']
    outbound = leg['direction'] == 'outbound'
    nearby = bool(leg['sharedContexts'])
    emphasis = target['reviewEmphasis']
    if key in REFRAMES:
        reason = 'Test compact-object first-use readiness before accepting the shorter range.' if target_id in COMPACT else 'Use a continuous camera reframe at one scientific anchor.'
        return band(*REFRAMES[key]), 'coincident', reason
    if STREAM in key or {HOAG, HERCULES} == set(key) or target_id in PROTECTED:
        return conservative, 'signature', 'Keep the reviewed clock for preparation, independent cues or the reversal.'
    if target_id == HOAG or target['category'] == 'compact/accretion':
        return conservative, 'signature', 'Keep the established buildup and renderer preparation margin.'
    if key in LOCAL:
        category = 'major scale' if 'voyager1' in key else 'related'
        return band(*LOCAL[key]), category, 'Match the incoming body or spacecraft context and retain clearance or the interstellar scale cue.'
    if target_id in LATE:
        limits = ((95, 145) if outbound else (85, 135)) if target_id == 'l-v17-radioarc' else ((95, 165) if outbound else (100, 180))
        return band(*limits), 'late reveal', 'Advance the existing reveal without changing its range, phase or readiness gates.'
    if leg['fromScale'] != leg['toScale'] or emphasis == 'scale' and leg['travelKind'] != 'moon':
        if control[2] < 240:
            return conservative, 'local scale', 'Keep the established local baseline for the parent or limb reveal.'
        return band(300, 580) if outbound else band(245, 490), 'major scale', 'Give the change of scale or establishing view sustained buildup.'
    if leg['travelKind'] != 'interstellar':
        if leg['travelKind'] == 'moon':
            return band(50, 95) if nearby else band(65, 120), 'related', 'Retain parent clearance and a distinct moon approach.'
        if leg['travelKind'] == 'nearEarthProbe':
            return band(60, 120), 'related', 'Allow structure and illumination to become readable before the spacecraft pass.'
        if nearby:
            return band(90, 180), 'related', 'Spend less time between encounters with shared local context.'
        return band(150, 285), 'Solar System transfer', 'Retain space for moving targets and a daylight approach between families.'
    if nearby and emphasis == 'link':
        return band(70, 115) if outbound else band(80, 120), 'related', 'Use context from the preceding encounter to establish the new composition.'
    if leg['toScale'] in ('Solar neighborhood', 'Milky Way'):
        return band(120, 220) if emphasis in ('setup', 'protect') else band(90, 180), 'stellar', 'Allow extra buildup for a distinct field or unfamiliar subject.'
    return band(175, 295) if emphasis in ('setup', 'protect') else band(125, 240), 'intergalactic', 'Keep an intergalactic establishing interval and reserve the longer draw for detailed fields.'


def hold(stop):
    a, c = (stop['holdSeconds'][profile] for profile in 'AC')
    if stop['authoredHoldFixed']:
        return a, 'Keep the fixed cue sequence. Measure useful time within it before proposing a compatibility change.'
    category = stop['category']
    if category == 'moon':
        return band(21, 32) if stop['identity'] in {'phobos', 'io', 'enceladus', 'titan', 'iapetus'} else band(16, 27), 'Give the moving limb or surface a readable sweep and retain the flyby exit.'
    if stop['identity'] in {'iss', 'hubble', 'jwst'}:
        return band(32, 56), 'Allow time to distinguish the spacecraft structure against the background.'
    if category in {'compact/accretion', 'galaxy field/large structure', 'lens', 'explosion/echo/remnant'}:
        return band(82, 134), 'Allow time to distinguish the separate structures and read their explanation.'
    if category in {'gas/dust/stellar nursery', 'galaxy morphology', 'stellar cluster/association', 'active nucleus/radio'}:
        return band(72, 124), 'Allow time for spatial structure and orientation as well as the card.'
    if stop['reviewEmphasis'] in {'setup', 'scale', 'protect'}:
        return band(max(a[0], c[0]), max(a[2], c[2])), 'Retain the longer range for identification, motion or the establishing view.'
    return a, 'Keep the control dwell for a single main viewing task while reassessing the preceding cruise.'


def add(values):
    return [sum(column) for column in zip(*values)] if values else [0, 0, 0]


def allocation(legs, p):
    result = {phase: add([leg['profiles'][p][phase] for leg in legs]) for phase in PHASES}
    totals = add(list(result.values()))
    return {'seconds': result, 'pct': {phase: [100 * s / t if t else 0 for s, t in zip(values, totals)]
                                       for phase, values in result.items()}}


def distribution(legs, p, phase):
    result = []
    for index in range(3):
        samples = sorted(leg['profiles'][p][phase][index] for leg in legs if leg['profiles'][p][phase][index])
        quartiles = quantiles(samples, method='inclusive')
        result.append({'n': len(samples), 'min': samples[0], 'p25': quartiles[0], 'median': median(samples),
                       'p75': quartiles[2], 'max': samples[-1]})
    return result


def main():
    destinations = accepted('destinations.json')
    legs = accepted('directed-legs.json')
    baseline = accepted('profiles.json')
    stops = {stop['identity']: stop for stop in destinations}
    assert len(stops) == len({stop['jumpToken'] for stop in destinations}) == 250
    ids = list(stops)
    tokens = sorted(ids, key=lambda identity: stops[identity]['jumpToken'])
    assert tokens[176] == HERCULES
    for sequence, field in ((ids, 'outboundIdentitySha256'), (tokens, 'jumpIdentitySha256')):
        assert sha256(json.dumps(sequence, separators=(',', ':')).encode()).hexdigest() == RECEIPT[field]
    assert len(legs) == 498 and legs[248]['to'] == HERCULES and legs[249]['from'] == HERCULES
    assert [(leg['from'], leg['to']) for leg in legs] == list(pairwise(ids + ids[-2::-1]))
    assert Counter(leg['scientificBasis'] for leg in legs) == RECEIPT['scientificBasisCounts']
    assert isclose(fsum(leg['frozenChordKm'] for leg in legs), baseline['frozenRoundTripKm'], rel_tol=1e-15)
    assert {(leg['from'], leg['to']) for leg in legs if leg['frozenChordKm'] == 0} == REFRAMES.keys()
    for stop in destinations:
        stop['holdSeconds']['D'], stop['rationale']['D'] = hold(stop)
        stop['holdDeltaPct']['D'] = [100 * (new / old - 1) for new, old in zip(stop['holdSeconds']['D'], stop['holdSeconds']['A'])]
    by_leg = {}
    for leg in legs:
        target, source = stops[leg['to']], stops[leg['from']]
        cruise_d, leg['timingClassD'], leg['rationale']['D'] = cruise(leg, target)
        ranges = {**leg['profiles']['A'], 'cruise': cruise_d, source['holdKind']: source['holdSeconds']['D']}
        ranges['elapsed'] = add([ranges[phase] for phase in PHASES])
        leg['profiles']['D'] = ranges
        leg['cruiseDeltaPct']['D'] = [100 * (new / old - 1) for new, old in zip(cruise_d, leg['profiles']['A']['cruise'])]
        leg['arrival']['holdSeconds']['D'] = target['holdSeconds']['D']
        if leg['rangeOpacityModel']['firstPossibleSecondsAtMidpoint'] is not None:
            leg['rangeOpacityModel']['firstPossibleSecondsAtMidpoint']['D'] = round(leg['rangeOpacityModel']['firstPossibleCruiseFraction'] * cruise_d[1], 2)
        by_leg[leg['leg']] = cruise_d
    for stop in destinations:
        for incident in stop['incidentLegs']:
            incident['cruiseSeconds']['D'] = by_leg[incident['leg']]
    summary = {}
    for p in PROFILES:
        phases = allocation(legs, p)
        trip = add(list(phases['seconds'].values()))
        if p != 'D':
            assert trip == baseline['profiles'][p]['roundTrip']
            assert phases['seconds'] == baseline['profiles'][p]['phaseSeconds']
        regional = {}
        for kind in ('Scale', 'Region'):
            regional[kind] = {region: {phase: add([leg['profiles'][p][phase] for leg in legs
                if leg[('to' if phase == 'cruise' else 'from') + kind] == region]) for phase in PHASES}
                for region in dict.fromkeys(leg['from' + kind] for leg in legs)}
            assert add([add(list(value.values())) for value in regional[kind].values()]) == trip
        runs = [[leg['leg'] for leg in rows] for long, rows in groupby(legs, lambda leg: leg['profiles'][p]['cruise'][1] >= 570) if long]
        summary[p] = {'roundTrip': trip, 'phases': phases, 'regionalSeconds': regional,
                      'distributions': {phase: distribution(legs, p, phase) for phase in ('observation', 'flyby')},
                      'longCruiseRunsAtLeast570Midpoint': sorted(runs, key=len, reverse=True),
                      'changedCruises': sum(leg['profiles'][p]['cruise'] != leg['profiles']['A']['cruise'] for leg in legs),
                      'changedHolds': sum(stop['holdSeconds'][p] != stop['holdSeconds']['A'] for stop in destinations)}
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for name, value in [('destinations', destinations), ('directed-legs', legs), ('summary', summary)]:
        (OUTPUT / f'{name}.json').write_text(json.dumps(value, indent=2) + '\n', encoding='utf-8')
    compact = {p: {'cruise': {f"{leg['from']}|{leg['to']}": leg['profiles'][p]['cruise'][1] for leg in legs},
                   'hold': {stop['identity']: stop['holdSeconds'][p][1] for stop in destinations}}
               for p in 'ACD'}
    (OUTPUT / 'playback-timing-v1.json').write_text(json.dumps(compact, separators=(',', ':')) + '\n', encoding='utf-8')
    with (OUTPUT / 'profile-d-destinations.csv').open('w', newline='', encoding='utf-8') as file:
        writer = csv.writer(file)
        writer.writerow(['destination', 'name', 'token', 'region', 'hold_phase', 'authored_fixed', 'a_mid_s', 'c_mid_s',
                         'd_min_s', 'd_mid_s', 'd_max_s', 'rationale'])
        writer.writerows([s['identity'], s['name'], s['jumpToken'], s['region'], s['holdKind'], s['authoredHoldFixed'],
                          s['holdSeconds']['A'][1], s['holdSeconds']['C'][1], *s['holdSeconds']['D'], s['rationale']['D']]
                         for s in destinations)
    with (OUTPUT / 'profile-d-directed-legs.csv').open('w', newline='', encoding='utf-8') as file:
        writer = csv.writer(file)
        writer.writerow(['leg', 'direction', 'from', 'from_name', 'to', 'to_name', 'frozen_km', 'basis', 'timing_class',
                         'a_mid_s', 'c_mid_s', 'd_min_s', 'd_mid_s', 'd_max_s', 'rationale'])
        writer.writerows([l['leg'], l['direction'], l['from'], l['fromName'], l['to'], l['toName'], l['frozenChordKm'],
                          l['scientificBasis'], l['timingClassD'], l['profiles']['A']['cruise'][1], l['profiles']['C']['cruise'][1],
                          *l['profiles']['D']['cruise'], l['rationale']['D']] for l in legs)
    print({p: summary[p]['roundTrip'] for p in PROFILES})
    print(dict(Counter(leg['timingClassD'] for leg in legs)))


if __name__ == '__main__':
    main()
