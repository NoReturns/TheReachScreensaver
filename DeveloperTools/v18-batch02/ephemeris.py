"""Adds Hyperion, Didymos and Chariklo to a copy of the installed ephemeris pack. Existing coefficients stay byte-identical.

  set PYTHONPATH=artifacts/v17-remediation-stage4g/tools-env
  python DeveloperTools/v18-batch02/ephemeris.py <installed reach-kernel folder>

Inputs: NAIF sat441.bsp (Stage 4G sources) and two JPL Horizons SPKs (artifacts/v18-batch02/sources/orbits).
Outputs: artifacts/v18-batch02/kernel and Universe/src/reach/ReachV18Batch2Ephemeris.json.
"""
import base64, json, sys
from hashlib import sha256
from math import floor
from pathlib import Path
import numpy as np
from jplephem.spk import SPK
import spiceypy as spice

repo = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(repo.parent / 'Universe/scripts/reach-ephemeris'))
from importlib import import_module
pack = import_module('pack-kernel-coefficients')
START, END, DAY = pack.START, pack.END, 86400
REFERENCE = (2461378.0 - 2451545.0) * DAY          # REACH_SOLAR_REFERENCE_JD_TDB
AU = 149597870.7
GM_SUN, GM_SATURN = 1.32712440041279419e11, 37931206.23  # km3/s2; Saturn's is that of sat441
art = repo / 'artifacts/v18-batch02'
orbits, sat441 = art / 'sources/orbits', repo / 'artifacts/v17-remediation-stage4g/sources/sat441.bsp'

source = Path(sys.argv[1])
index = json.loads((source / 'index.json').read_text())
binary = bytearray((source / 'positions.bin').read_bytes())
assert sha256(binary).hexdigest() == index['sha256'] and index['start'] == START and index['end'] == END
before = len(binary)

# Hyperion: original Chebyshev records, clipped, about the Saturn system barycentre like the other moons.
kernel = SPK.open(sat441)
segment = next(s for s in kernel.segments if s.target == 607 and s.start_second <= START and s.end_second >= END)
init, step, size, count = segment.daf.read_array(segment.end_i - 3, segment.end_i)
size, count = int(size), int(count)
first, last = floor((START - init) / step), min(count - 1, floor((END - init) / step))
records = segment.daf.map_array(segment.start_i + first * size, segment.start_i + (last + 1) * size - 1).reshape(-1, size)
assert np.all(records[:, 0] == init + (np.arange(first, last + 1) + .5) * step) and segment.data_type in (2, 3)
terms = (size - 2) // {2: 3, 3: 6}[segment.data_type]
index['tracks']['607'] = dict(centre=segment.center, first=float(init + first * step), step=float(step), count=len(records),
                              terms=terms, offset=len(binary), source='sat441.bsp')
binary.extend(records[:, 2:2 + 3 * terms].astype('<f8').tobytes())
kernel.close()

errors = {}
for name, target in (('didymos', 20065803), ('chariklo', 20010199)):
    step, terms, coefficients, errors[name] = pack.fit_small_body(orbits / f'{name}.bsp', target)
    index['tracks'][str(target)] = dict(centre=10, first=START, step=step, count=len(coefficients), terms=terms,
                                        offset=len(binary), source=f'{name}.bsp')
    binary.extend(coefficients.astype('<f8').tobytes())
index.update(sha256=sha256(binary).hexdigest(), bytes=len(binary))
(art / 'kernel').mkdir(parents=True, exist_ok=True)
(art / 'kernel/positions.bin').write_bytes(binary)
(art / 'kernel/index.json').write_text(json.dumps(index, indent=2) + '\n', newline='\n')

# Reference tables in the form of ReachSolarEphemerisData.json, and the orbit the scene itself draws.
for path in (sat441, orbits / 'didymos.bsp', orbits / 'chariklo.bsp', sat441.parent / 'de440s.bsp'):
    spice.furnsh(str(path))
out = dict(source='NAIF sat441; JPL Horizons API 1.2 SPK, retrieved 2026-12-14', coverage=['2020-01-01', '2050-01-01'],
           fitMaxKm=errors, targets={}, elements={})
for name, target, centre, gm, step, count in (('hyperion', '607', '699', GM_SATURN, 21600, 125),
                                              ('didymos', '20065803', '0', None, 43200, 63), ('chariklo', '20010199', '0', None, 86400, 32)):
    begin = (2461375.5 - 2451545.0) * DAY
    states = np.array([spice.spkezr(target, begin + i * step, 'J2000', 'NONE', centre)[0] for i in range(count)])
    out['targets'][name] = dict(classification='calibrated', trajectory='Geometric JPL state', track=dict(
        centre='saturn' if centre == '699' else None, startJdTdb=2461375.5, stepSeconds=step, count=count,
        states=base64.b64encode(states.astype('<f8').tobytes()).decode()))
    state = spice.spkezr(target, REFERENCE, 'ECLIPJ2000', 'NONE', centre if gm else '10')[0]
    mu = gm or GM_SUN
    rp, e, inc, node, peri, m0, _, _ = spice.oscelt(state, REFERENCE, mu)
    a = rp / (1 - e)
    out['elements'][name] = dict(a=a if gm else a / AU, e=e, i=np.degrees(inc), node=np.degrees(node), argPeri=np.degrees(peri),
                                 M0=np.degrees(m0), period=2 * np.pi * np.sqrt(a ** 3 / mu) / DAY)
target = repo.parent / 'Universe/src/reach/ReachV18Batch2Ephemeris.json'
target.write_text(json.dumps(out, indent=1) + '\n', newline='\n')
print('added', len(binary) - before, 'bytes; fit errors km', errors)
for k, v in out['elements'].items(): print(k, v)

# Geometry that matters to the scenes: sunlight on each pole over the covered years.
def pole(ra, dec): return np.array([np.cos(np.radians(dec)) * np.cos(np.radians(ra)), np.cos(np.radians(dec)) * np.sin(np.radians(ra)), np.sin(np.radians(dec))])
for name, target, p in (('chariklo', '20010199', pole(151.03, 41.81)), ('didymos', '20065803', pole(65.01, -73.11)), ('hyperion/saturn pole', '607', pole(40.59, 83.54))):
    row = []
    for year in (2020, 2024, 2026.95, 2027.5, 2028, 2030, 2035, 2040, 2045):
        sun = -spice.spkpos(target, (year - 2000) * 365.25 * DAY, 'J2000', 'NONE', '10')[0]
        row.append(f'{year}: {np.degrees(np.arcsin(np.dot(sun / np.linalg.norm(sun), p))):.1f} deg at {np.linalg.norm(sun) / AU:.2f} au')
    print(name, row)
