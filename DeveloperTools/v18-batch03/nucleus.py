"""The nucleus of 3I/ATLAS, reconstructed. Deterministic: fixed seed, no clock.

  python DeveloperTools/v18-batch03/nucleus.py

Measured: effective radius 1.3 +- 0.2 km for an assumed geometric albedo of 0.04 (Hui et al. 2026), and a lightcurve range of
at least 0.8 magnitudes, which needs an axis ratio of about 2:1 if rotation causes it. Everything else is reconstruction: the
outline, the smooth dust-filled plains, the rimmed pits and the scarps follow what spacecraft found on 1P, 9P, 67P, 81P and 103P,
not anything seen on 3I. The geometric mean of the semi-axes is 1.3 km.

Uses the accepted Batch 2 mesh library (icosphere, noise, file format) without changing it. Output:
artifacts/v18-batch03/meshes/atlas3i.bin, read by Universe src/render/smallbody/worker.ts. Axes: x is the long axis, y the
short one. Kilometres.
"""
import sys
from pathlib import Path
import numpy as np
from scipy.spatial import cKDTree

repo = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(repo / 'DeveloperTools/v18-batch02'))
import meshes as kit
kit.out = repo / 'artifacts/v18-batch03/meshes'

def atlas3i(n=176):
    rng = np.random.default_rng(31)
    d, f = kit.icosphere(n)
    half = np.array([1.94, 1.00, 1.13])          # 1.94 : 1.13 : 1.00, geometric mean 1.30 km
    # A slightly lopsided body: one end fuller than the other, and a broad waist, as elongated nuclei usually are.
    taper = 1 + .10 * d[:, 0] - .06 * d[:, 0] ** 2 + .05 * kit.layered(d * 1.1 + 3, 2, 5, .5)
    v = d * (1 / np.sqrt(((d / half) ** 2).sum(1)))[:, None] * taper[:, None]
    base = kit.normals(v, f)
    height = .060 * kit.layered(d * 2.3 + 11, 5, 41, .55) + .018 * kit.layered(d * 9 + 2, 3, 43, .5)
    tree = cKDTree(v)
    # Rimmed pits, steep-walled, as on 67P and 81P. Large ones are few.
    for c, r in zip(kit.scatter(rng, v, f, 46), np.sort(kit.sizes(rng, 46, .05, .34, 2.0))[::-1]):
        near = np.array(tree.query_ball_point(v[c], r * 1.6)); x = np.linalg.norm(v[near] - v[c], axis=1) / r
        depth = r * rng.uniform(.25, .55)
        height[near] += depth * (.16 * np.exp(-((x - 1.05) / .16) ** 2) - kit.ramp(1.0 - x, -.05, .25))
    # Terraces: gentle steps that end in scarps, cut along a few directions.
    for k in range(7):
        axis = rng.normal(size=3); axis /= np.linalg.norm(axis); level = rng.uniform(-.6, .6)
        s = d @ axis - level
        height += .035 * (np.tanh(s / .025) - 1) * np.exp(-(s / .5) ** 2) * (.5 + .5 * np.sign(kit.noise(d * 3 + k, 50 + k)))
    v = v + base * height[:, None]
    # Smooth plains: dust settled in the low ground around the waist smooths the finest relief.
    low = kit.relax(height, f, 6)
    plain = kit.ramp(-(height - low) - .004, -.01, .02) * kit.ramp(1 - np.abs(d[:, 0]), .25, .7)
    v = v - base * (plain * (height - low))[:, None] * .7
    v -= (v.max(0) + v.min(0)) / 2
    # Final extent 1.96 : 1.12 : 1.03 km, ratio 1.9 and geometric mean 1.30 km.
    v *= np.array([1.96, 1.03, 1.12]) / ((v.max(0) - v.min(0)) / 2)
    normal = kit.normals(v, f)
    tone = .48 + .20 * kit.layered(d * 3.1 + 8, 4, 47) + .10 * plain
    # y: dark, fine deposits on the plains and pit floors. z: fresher, slightly brighter scarp faces.
    steep = 1 - np.abs((normal * base).sum(1))
    kit.save('atlas3i', n, v, normal, np.stack([np.clip(tone, 0, 1), np.clip(.35 + .55 * plain, 0, 1),
             np.clip(steep * 2.2, 0, 1), kit.openness(v, f, base, ((6, .12, .55), (20, .4, .7)))], 1))
    print('semi-axes km', np.round((v.max(0) - v.min(0)) / 2, 3), 'geometric mean', round(float(np.prod((v.max(0) - v.min(0)) / 2) ** (1 / 3)), 3))

if __name__ == '__main__':
    atlas3i()
