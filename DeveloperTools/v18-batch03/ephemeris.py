"""Adds 3I/ATLAS to a copy of the Batch 2 ephemeris pack. Every existing coefficient stays byte-identical.

  set PYTHONPATH=artifacts/v17-remediation-stage4g/tools-env
  python DeveloperTools/v18-batch03/ephemeris.py

Inputs: artifacts/v18-batch02/kernel (the accepted Batch 2 pack) and one JPL Horizons SPK of 3I/ATLAS
(artifacts/v18-batch03/sources/orbits, Horizons solution JPL#55 of 2026-10-21, SPK-ID 1004083, 2020-2050).
Outputs: artifacts/v18-batch03/kernel and Universe/src/reach/ReachV18Batch3Ephemeris.json, which also holds the
geometry of the observation epoch the scene shows (12 December 2025, Hubble visit 2 of Hui et al. 2026).
"""
import base64, json, sys
from hashlib import sha256
from pathlib import Path
import numpy as np
import spiceypy as spice

repo = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(repo.parent / 'Universe/scripts/reach-ephemeris'))
from importlib import import_module
pack = import_module('pack-kernel-coefficients')
START, END, DAY = pack.START, pack.END, 86400
AU, TARGET = 149597870.7, 1004083
art = repo / 'artifacts/v18-batch03'
source, orbit = repo / 'artifacts/v18-batch02/kernel', art / 'sources/orbits/atlas3i.bsp'
de440s = repo / 'artifacts/v17-remediation-stage4g/sources/de440s.bsp'

index = json.loads((source / 'index.json').read_text())
binary = bytearray((source / 'positions.bin').read_bytes())
assert sha256(binary).hexdigest() == index['sha256'] and index['start'] == START and index['end'] == END
accepted = bytes(binary)

step, terms, coefficients, error = pack.fit_small_body(orbit, TARGET)
index['tracks'][str(TARGET)] = dict(centre=10, first=START, step=step, count=len(coefficients), terms=terms,
                                    offset=len(binary), source='atlas3i.bsp')
binary.extend(coefficients.astype('<f8').tobytes())
assert bytes(binary[:len(accepted)]) == accepted
index.update(sha256=sha256(binary).hexdigest(), bytes=len(binary))
(art / 'kernel').mkdir(parents=True, exist_ok=True)
(art / 'kernel/positions.bin').write_bytes(binary)
(art / 'kernel/index.json').write_text(json.dumps(index, indent=2) + '\n', newline='\n')

spice.furnsh(str(orbit)); spice.furnsh(str(de440s))
et = lambda jd: (jd - 2451545.0) * DAY
def state(jd, centre='10', frame='J2000'): return np.array(spice.spkezr(str(TARGET), et(jd), frame, 'NONE', centre)[0])

# Reference track in the form of ReachSolarEphemerisData.json: one state a day for a month from the voyage reference.
begin = 2461375.5
# Barycentric, as `centre: None` means in that file (Batch 2 tracks likewise).
states = np.array([state(begin + i, centre='0') for i in range(32)])
out = dict(source='JPL Horizons API 1.2 SPK, solution JPL#55 (2026-10-21), retrieved 2026-12-15', coverage=['2020-01-01', '2050-01-01'],
           fitMaxKm={'atlas3i': error}, targets={'atlas3i': dict(classification='calibrated', trajectory='Geometric JPL state', track=dict(
               centre=None, startJdTdb=begin, stepSeconds=DAY, count=32, states=base64.b64encode(states.astype('<f8').tobytes()).decode()))})

# The observation epoch. Hubble saw the jets on 30 Nov, 4, 12 and 27 Dec 2025; 12 Dec has the full published geometry.
EPOCH = 2461021.5  # 2025-12-12 00:00 TDB
helio = state(EPOCH, '10', 'ECLIPJ2000')
geo = state(EPOCH, '399', 'J2000')                 # equatorial, for position angles on the sky
r, v = helio[:3], helio[3:]
toEarthEcl = -np.array(spice.spkezr(str(TARGET), et(EPOCH), 'ECLIPJ2000', 'NONE', '399')[0][:3])
los = geo[:3] / np.linalg.norm(geo[:3])           # Earth to comet, equatorial
north = np.array([0, 0, 1.]) - los * los[2]; north /= np.linalg.norm(north)
east = np.cross(north, los)                        # east of north on the sky, as seen from Earth
eq2ecl = np.array(spice.pxform('J2000', 'ECLIPJ2000', et(EPOCH)))
def pa_direction(pa):
    """A direction in the sky plane at position angle `pa`, east of north, in ecliptic axes. Its depth is not observed."""
    d = np.cos(np.radians(pa)) * north + np.sin(np.radians(pa)) * east
    return (eq2ecl @ d).tolist()
def pa_of(direction_ecl):
    d = eq2ecl.T @ np.asarray(direction_ecl); d = d - los * (d @ los)
    return float(np.degrees(np.arctan2(d @ east, d @ north)) % 360)
out['epoch'] = dict(jdTdb=EPOCH, date='2025-12-12', sunKm=float(np.linalg.norm(r)), sunAu=float(np.linalg.norm(r) / AU),
                    earthAu=float(np.linalg.norm(geo[:3]) / AU), speedKmS=float(np.linalg.norm(v)),
                    toSun=(-r / np.linalg.norm(r)).tolist(), velocity=(v / np.linalg.norm(v)).tolist(),
                    toEarth=(toEarthEcl / np.linalg.norm(toEarthEcl)).tolist(),
                    phaseDeg=float(np.degrees(np.arccos(np.dot(-r, toEarthEcl) / np.linalg.norm(r) / np.linalg.norm(toEarthEcl)))),
                    paAntisolar=pa_of(r), paMinusVelocity=pa_of(-v),
                    jets={name: pa_direction(pa) for name, pa in (('jet1', 55), ('jet2', 290), ('jet3', 170))},
                    orbitPole=(np.cross(r, v) / np.linalg.norm(np.cross(r, v))).tolist())
target = repo.parent / 'Universe/src/reach/ReachV18Batch3Ephemeris.json'
target.write_text(json.dumps(out, indent=1) + '\n', newline='\n')
print('added', len(binary) - len(accepted), 'bytes; fit error km', error)
print(json.dumps({k: v for k, v in out['epoch'].items() if k != 'jets'}, indent=1))

# Independent check against Horizons vectors retrieved with the API (heliocentric ecliptic, km).
for jd, x in ((2461021.5, (-2.408899548452999E+08, 1.978248736823331E+08, -7.200384036236107E+05)),
              (2461378.0, (-4.132771775015208E+08, 2.047063580989819E+09, -1.154726321273065E+08)),
              (2462485.5, (-8.941128332756236E+08, 7.613898454593114E+09, -4.616891778298950E+08))):
    print('Horizons vector at', jd, 'differs by', round(float(np.linalg.norm(state(jd, '10', 'ECLIPJ2000')[:3] - np.array(x))), 3), 'km')
