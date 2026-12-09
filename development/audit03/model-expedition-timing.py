"""Compare illustrative timing profiles against the frozen, accepted D-H inventory."""

from argparse import ArgumentParser
from collections import Counter
from hashlib import sha256
from itertools import pairwise
from math import fsum, isclose, isfinite, log1p
from pathlib import Path
from statistics import quantiles
import json


HERE = Path(__file__).resolve().parent
INPUT = HERE.parents[1] / 'artifacts/v17-audit03-refinement'
INVENTORY = {
    'directed-legs.json': '6447317ec8e6c203f79fa5a981e9eb03b517390cf2c379523d517c8041548c94',
    'destinations.json': 'f3c461643b68f8633185bee61a43003cf294f29ff092e16b04e1ab88585683b0',
}
PHASES = ('cruise', 'departure', 'authored', 'dwell', 'flyby')
ZERO = (0, 0, 0)


def read_json(path):
    return json.loads(path.read_bytes())


def require(condition, message):
    if not condition:
        raise ValueError(message)


def read_inventory(folder):
    data = {}
    for name, digest in INVENTORY.items():
        content = (folder / name).read_bytes()
        require(sha256(content).hexdigest() == digest, f'Accepted input hash mismatch: {name}')
        data[name] = json.loads(content)
    receipt = read_json(HERE / 'pacing-receipt.json')
    refinement = read_json(HERE / 'pacing-refinement-receipt.json')
    legs = data['directed-legs.json']
    stops = {stop['identity']: stop for stop in data['destinations.json']}
    ids = list(stops)
    identity_hash = sha256(json.dumps(ids, separators=(',', ':')).encode()).hexdigest()
    require(len(ids) == 250 and identity_hash == receipt['outboundIdentitySha256'], 'Stop identity mismatch')
    require(len(legs) == 498 and [leg['leg'] for leg in legs] == list(range(1, 499)),
            'Directed leg numbering mismatch')
    require([(leg['from'], leg['to']) for leg in legs] == list(pairwise(ids + ids[-2::-1])),
            'Directed route order mismatch')
    require(Counter(leg['scientificBasis'] for leg in legs) == receipt['scientificBasisCounts'],
            'Scientific basis counts mismatch')
    require([leg['leg'] for leg in legs if leg['frozenChordKm'] == 0] == receipt['zeroDirectedLegs'],
            'Coincident leg mismatch')
    require(isclose(fsum(leg['frozenChordKm'] for leg in legs), 2.838910461285725e24, rel_tol=1e-15),
            'Scientific distance total mismatch')
    for profile, expected in refinement['modeledRoundTripSeconds'].items():
        totals = [fsum(leg['profiles'][profile]['elapsed'][index] for leg in legs) for index in range(3)]
        require(totals == expected, f'Legacy totals changed: {profile}')
    return legs, stops


def range_values(bounds):
    low, high = bounds
    require(isfinite(low) and isfinite(high) and 0 <= low <= high, f'Invalid range: {bounds}')
    return (low, (low + high) / 2, high)


def travel_seconds(distance, travel, unit_draw=0.5):
    low, high = travel['referenceKm']
    minimum, _, maximum = range_values(travel['boundsSeconds'])
    variation = travel['variationFraction']
    require(isfinite(distance) and distance >= 0 and 0 < low < high < float('inf')
            and minimum > 0 and 0 <= unit_draw <= 1 and 0 <= variation < 1, 'Invalid travel inputs')
    distance = min(high, max(low, distance))
    if travel['curve'] == 'linear':
        fraction = (distance - low) / (high - low)
    elif travel['curve'] == 'logarithmic':
        knee = travel['logKneeKm']
        require(isfinite(knee) and knee > 0, 'Invalid logarithmic knee')
        base = log1p(low / knee)
        fraction = (log1p(distance / knee) - base) / (log1p(high / knee) - base)
    elif travel['curve'] == 'power':
        exponent = travel['powerExponent']
        require(isfinite(exponent) and 0 < exponent <= 1, 'Invalid power exponent')
        base = (low / high) ** exponent
        fraction = ((distance / high) ** exponent - base) / (1 - base)
    else:
        raise ValueError(f"Unknown travel curve: {travel['curve']}")
    seconds = (minimum + (maximum - minimum) * fraction) * (1 + variation * (2 * unit_draw - 1))
    return min(maximum, max(minimum, seconds))


def model(legs, stops, travel, rules):
    require(travel['variationFraction'] == 0, 'This comparison requires travel variation disabled')
    require(rules['authoredPolicy'] == 'accepted-fixed-duration'
            and rules['flybyPolicy'] == 'accepted-control-range', 'Unsupported analysis policy')
    require(not any(finale['enabled'] for finale in rules['finaleOverrides'].values()),
            'This comparison excludes future finale recipes')
    overrides = rules['directedLegOverrides']
    valid_pairs = {f"{leg['from']}|{leg['to']}" for leg in legs}
    require(overrides.keys() <= valid_pairs, 'Override for a non-adjacent directed pair')
    require(rules['destinationOverrides'].keys() <= stops.keys(), 'Unknown destination override')
    rows = []
    for leg in legs:
        stop = stops[leg['from']]
        pair = f"{leg['from']}|{leg['to']}"
        distance = leg['frozenChordKm']
        override = overrides.get(pair)
        kind = override['kind'] if override else 'ordinary'
        require(kind in {'ordinary', 'local', 'coincident'}
                and (kind == 'coincident') == (distance == 0)
                and (not override or (kind != 'ordinary' and override['reason'].strip())),
                f'Invalid or missing exception: {pair}')
        cruise = override['travelSeconds'] if override else travel_seconds(distance, travel)
        require(isfinite(cruise) and cruise > 0, f'Invalid travel seconds: {pair}')
        moon = stop['holdKind'] == 'flyby'
        departure = rules['departureSeconds']['moon' if moon else 'default']
        require(isfinite(departure) and departure > 0, 'Invalid departure')
        authored = dwell = flyby = ZERO
        if moon:
            flyby = range_values(stop['holdSeconds']['A'][::2])
        else:
            if stop['authoredHoldFixed']:
                fixed = stop['holdSeconds']['A']
                require(fixed[0] == fixed[2] and fixed[0] > 0, f'Authored duration changed: {pair}')
                authored = (fixed[0],) * 3
            category = rules['categoryObservationSeconds'].get(stop['category'], rules['observationSeconds'])
            window = rules['destinationOverrides'].get(stop['identity'], {}).get('observationSeconds', category)
            window_values = range_values(window)
            require(window_values[0] > 0, f'Invalid observation window: {pair}')
            dwell = tuple(max(0, value - authored[0]) for value in window_values)
        require(stop['arrivalDurationAdditionalSeconds'] == 0, f'Unaccounted arrival cost: {pair}')
        rows.append(dict(leg=leg['leg'], direction=leg['direction'], pair=pair, scientificKm=distance,
                         scientificBasis=leg['scientificBasis'], travelKind=kind,
                         seconds=dict(cruise=(cruise,) * 3, departure=(departure,) * 3,
                                      authored=authored, dwell=dwell, flyby=flyby)))
    return rows


def summarize(rows, bounds):
    allocation = {key: [fsum(row['seconds'][key][index] for row in rows) for index in range(3)]
                  for key in PHASES}
    totals = [fsum(values) for values in zip(*allocation.values())]
    ordinary = [row['seconds']['cruise'][1] for row in rows if row['travelKind'] == 'ordinary']
    minimum, maximum = bounds
    require(len(rows) == 498 and ordinary and all(minimum <= value <= maximum for value in ordinary),
            'Coverage or cruise bounds mismatch')
    require(sum(row['seconds']['flyby'][1] > 0 for row in rows) == 42, 'Flyby coverage mismatch')
    return dict(totalSeconds=totals, phaseSeconds=allocation,
                phaseMidpointPct={key: 100 * values[1] / totals[1] for key, values in allocation.items()},
                counts=dict(Counter(row['travelKind'] for row in rows)),
                ordinaryCruiseSeconds=dict(min=min(ordinary), max=max(ordinary),
                                           quartiles=quantiles(ordinary, n=4, method='inclusive'),
                                           atMin=ordinary.count(minimum), atMax=ordinary.count(maximum)))


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--inventory', type=Path, default=INPUT)
    parser.add_argument('--config', type=Path, default=HERE / 'timing-profiles.example.json')
    parser.add_argument('--legs', action='store_true', help='Include per-leg allocation in JSON output')
    args = parser.parse_args()
    config = read_json(args.config)
    require(config['configSchemaVersion'] == 1, 'Unknown config schema')
    legs, stops = read_inventory(args.inventory)
    report = {}
    for name, profile in config['profiles'].items():
        if profile['mode'] != 'screensaver':
            continue
        travel = profile['travel']
        rows = model(legs, stops, travel, config['ruleSets'][profile['rules']])
        report[name] = summarize(rows, travel['boundsSeconds'])
        if args.legs:
            report[name]['directedLegs'] = rows
    print(json.dumps(report, indent=2, allow_nan=False))


if __name__ == '__main__':
    main()
