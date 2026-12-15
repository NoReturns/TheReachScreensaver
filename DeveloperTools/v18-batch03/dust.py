"""The large-scale dust of 3I/ATLAS on 12 December 2025, from a Finson-Probstein model. Deterministic: fixed seed, no clock.

  set PYTHONPATH=artifacts/v17-remediation-stage4g/tools-env
  python DeveloperTools/v18-batch03/dust.py

Each grain leaves the nucleus at a time drawn from the dust production history, with a size drawn from the scattering
cross-section distribution, so every grain carries the same share of the light. It then moves under the Sun's gravity
reduced by radiation pressure, (1 - beta) GM, until the epoch. Integrated relative to the nucleus, whose path is the JPL
Horizons SPK, with fourth-order Runge-Kutta. All values and their sources are in development/v18-batch03/SCIENCE.md.

Output: artifacts/v18-batch03/meshes/atlas3i-dust.bin, read by Universe src/render/comet/field.ts, and a sky-plane check
of the model as seen from Earth (artifacts/v18-batch03/review/model-sky.png). Scene axes: y is the orbit pole, z points
to the Sun at the epoch, x completes a right-handed set. Kilometres.
"""
import json, struct
from pathlib import Path
import numpy as np
import spiceypy as spice

repo = Path(__file__).resolve().parents[2]
art = repo / 'artifacts/v18-batch03'
spice.furnsh(str(art / 'sources/orbits/atlas3i.bsp')); spice.furnsh(str(repo / 'artifacts/v17-remediation-stage4g/sources/de440s.bsp'))
DAY, AU, GM = 86400., 149597870.7, 1.32712440041279419e11
EPOCH, PERIHELION, Q = 2461021.5, 2460977.9418, 1.351998619
et = lambda jd: (jd - 2451545.0) * DAY
def comet(jd):
    s = np.array(spice.spkezr('1004083', et(jd), 'ECLIPJ2000', 'NONE', '10')[0]); return s[:3], s[3:]
def distance_au(jd): return np.linalg.norm(comet(jd)[0]) / AU

# Activity began near 6.3 au (TESS, May 2025; Jewitt & Luu 2025 give 5.7 to 9.8 au, depending on nucleus size).
ONSET = next(jd for jd in np.arange(2460700.5, EPOCH, .5) if distance_au(jd) < 6.3)
# Dust production: r^-1.8 inbound (Jewitt & Luu 2025), r^-2.5 outbound (activity index 4.5, Hui et al. 2026), 405 kg/s at perihelion.
def production(jd):
    r = distance_au(jd); return 405 * (r / Q) ** (-1.8 if jd < PERIHELION else -2.5)
rng = np.random.default_rng(31025)
N = 360_000
grid = np.arange(ONSET, EPOCH, .25)
weight = np.array([production(t) for t in grid]); cdf = np.cumsum(weight); cdf /= cdf[-1]
release = np.interp(rng.random(N), cdf, grid)
release = np.minimum(release + rng.random(N) * .25, EPOCH - 1e-3)
# Grain radii in micrometres. Cross-section per logarithmic interval rises as s^0.5 below 100 um and falls as s^-0.7 above,
# so grains near 100 um carry most of the light, as Jewitt & Luu found. The limits are 1 um and 1 cm.
lo, mid, hi = np.log(1.), np.log(100.), np.log(1e4)
def draw(count):
    out = np.empty(0)
    while len(out) < count:
        x = rng.uniform(lo, hi, count); s = np.exp(x)
        p = np.where(s < 100, (s / 100) ** .5, (s / 100) ** -.7)
        out = np.concatenate([out, x[rng.random(count) < p]])
    return np.exp(out[:count])
radius = draw(N)
beta = .57 / radius                                   # Q_pr = 1, density 1000 kg/m3, as Jewitt & Luu assume
# Ejection: about 5 m/s at 100 um and 2 au (Jewitt & Luu 2025), faster for small grains and nearer the Sun. Sunward hemisphere,
# weighted by the cosine of the angle from the Sun, as a sublimating dayside releases it.
r0 = np.array([np.linalg.norm(comet(t)[0]) for t in release]) / AU
speed = 5e-3 * (radius / 100) ** -.5 * (r0 / 2) ** -.5 * rng.uniform(.6, 1.4, N)       # km/s
state0 = np.array([np.concatenate(comet(t)) for t in release])
sun = -state0[:, :3] / np.linalg.norm(state0[:, :3], axis=1)[:, None]
a = rng.normal(size=(N, 3)); a -= sun * (a * sun).sum(1)[:, None]; a /= np.linalg.norm(a, axis=1)[:, None]
cos = np.sqrt(rng.random(N)); direction = sun * cos[:, None] + a * np.sqrt(1 - cos ** 2)[:, None]

# Integrate relative to the nucleus: x'' = -GM(1-beta)(rc+x)/|rc+x|^3 + GM rc/|rc|^3. The nucleus path is the SPK.
x, v = np.zeros((N, 3)), direction * speed[:, None]
mu = GM * (1 - beta)[:, None]
step = .1
times = np.arange(ONSET, EPOCH + step / 2, step)
centre = {round(t, 4): comet(t)[0] for t in np.arange(ONSET, EPOCH + step, step / 2)}
def accel(x, t, live):
    rc = centre[round(t, 4)]; p = rc + x; d = np.linalg.norm(p, axis=1)[:, None]
    out = -mu * p / d ** 3 + GM * rc / np.linalg.norm(rc) ** 3
    return np.where(live[:, None], out, 0)
for t in times[:-1]:
    live = release < t + step                         # grains leave within this step; their start is moved to its beginning
    h = step * DAY
    k1v = accel(x, t, live); k1x = np.where(live[:, None], v, 0)
    k2v = accel(x + k1x * h / 2, t + step / 2, live); k2x = np.where(live[:, None], v + k1v * h / 2, 0)
    k3v = accel(x + k2x * h / 2, t + step / 2, live); k3x = np.where(live[:, None], v + k2v * h / 2, 0)
    k4v = accel(x + k3x * h, t + step, live); k4x = np.where(live[:, None], v + k3v * h, 0)
    x += (k1x + 2 * k2x + 2 * k3x + k4x) * h / 6; v += (k1v + 2 * k2v + 2 * k3v + k4v) * h / 6
age = EPOCH - release

# Scene axes at the epoch.
rc, vc = comet(EPOCH)
pole = np.cross(rc, vc); pole /= np.linalg.norm(pole)
toSun = -rc / np.linalg.norm(rc); toSun -= pole * (toSun @ pole); toSun /= np.linalg.norm(toSun)
axes = np.stack([np.cross(pole, toSun), pole, toSun])
P, V = x @ axes.T, v @ axes.T
distance = np.linalg.norm(P, axis=1)
print('onset', ONSET, 'au', round(distance_au(ONSET), 2), 'grains', N)
for q in (50, 90, 99, 99.9): print(f'{q}% of grains within {np.percentile(distance, q):,.0f} km')
for name, mask in (('anti-sunward (z < 0)', P[:, 2] < 0), ('sunward (z > 0)', P[:, 2] > 0)):
    print(name, f'{mask.mean():.2f} of grains, farthest {distance[mask].max():,.0f} km')

# Grain file: position (3 float32, km), velocity relative to the nucleus (3 float16, m/s), log10 radius um, age in days.
order = np.argsort(rng.random(N))                    # any prefix is a fair sample, for coarser detail far away
P, V, radius, age = P[order], V[order], radius[order], age[order]
# Cross-section of all dust released, as Jewitt & Luu convert it: 100 um grains of 1000 kg/m3 give 7.5 m2 per kg. Each grain carries 1/N.
AREA = float(weight.sum() * .25 * DAY * 7.5e-6)                                   # km2
print(f'released {weight.sum() * .25 * DAY:.3g} kg, cross-section {AREA:,.0f} km2')
head = json.dumps(dict(schema=1, body='atlas3i-dust', grains=N, epoch=EPOCH, axes='y orbit pole, z toward the Sun',
                       onset=ONSET, area=AREA)).encode()
head += b' ' * (-(len(head) + 8) % 4)
record = np.zeros(N, dtype=[('p', '<f4', 3), ('v', '<f2', 3), ('s', '<f2'), ('age', '<f2'), ('pad', '<f2')])
record['p'], record['v'], record['s'], record['age'] = P, V * 1000, np.log10(radius), age
(art / 'meshes').mkdir(parents=True, exist_ok=True)
(art / 'meshes/atlas3i-dust.bin').write_bytes(b'RSD1' + struct.pack('<I', len(head)) + head + record.tobytes())
print('wrote', (art / 'meshes/atlas3i-dust.bin').stat().st_size / 1e6, 'MB')

# The model seen from Earth on the epoch, for comparison with the published position angles (not a rendered image).
geo = np.array(spice.spkezr('1004083', et(EPOCH), 'J2000', 'NONE', '399')[0][:3]); los = geo / np.linalg.norm(geo)
north = np.array([0, 0, 1.]) - los * los[2]; north /= np.linalg.norm(north); east = np.cross(north, los)
eq = (P @ axes) @ np.array(spice.pxform('ECLIPJ2000', 'J2000', et(EPOCH))).T
sky_e, sky_n = eq @ east, eq @ north
pa = np.degrees(np.arctan2(sky_e, sky_n)) % 360
far = np.hypot(sky_e, sky_n) > 2e4
hist, edges = np.histogram(pa[far], 72, (0, 360))
peaks = sorted(zip(hist, edges[:-1] + 2.5), reverse=True)[:6]
print(f'cross-section within 10,000 km of the nucleus on the sky: {AREA * np.mean(np.hypot(sky_e, sky_n) < 1e4):,.0f} km2')
print('sky-plane position angles beyond 20,000 km (count, PA):', [(int(c), float(p)) for c, p in peaks])
np.savez(art / 'meshes/atlas3i-dust-model.npz', P=P, radius=radius, age=age, sky=np.stack([sky_e, sky_n], 1))
try:
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    (art / 'review').mkdir(parents=True, exist_ok=True)
    fig, ax = plt.subplots(1, 2, figsize=(14, 7), facecolor='black')
    for k, (span, title) in enumerate(((4e5, '400,000 km'), (6e4, '60,000 km'))):
        h, _, _ = np.histogram2d(-sky_e, sky_n, 400, [[-span, span], [-span, span]])
        ax[k].imshow(np.log1p(h.T), origin='lower', extent=[-span, span, -span, span], cmap='gray')
        ax[k].set_title(f'Model from Earth, 12 Dec 2025, half-width {title}. North up, east left', color='w', fontsize=9)
        for ang, c, label in ((293.0, 'orange', 'anti-solar 293'), (109.4, 'cyan', '-V 109')):
            d = np.radians(ang); ax[k].plot([0, -np.sin(d) * span * .9], [0, np.cos(d) * span * .9], c=c, lw=.6); ax[k].text(-np.sin(d) * span * .9, np.cos(d) * span * .9, label, color=c, fontsize=8)
        ax[k].axis('off')
    fig.savefig(art / 'review/model-sky.png', dpi=110, facecolor='black')
except ImportError:
    print('matplotlib missing; no sky plot')
