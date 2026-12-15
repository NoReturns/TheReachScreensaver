"""Prepares the Batch 2 body geometry. Deterministic: fixed seeds, no clock.

  python DeveloperTools/v18-batch02/meshes.py [hyperion] [didymos] [dimorphos] [chariklo]

Every body is an icosphere pushed onto its shape, so it is closed and two triangles meet at every edge. Boulders are small closed
solids sunk into the ground. Output: artifacts/v18-batch02/meshes/<body>.bin, read by Universe src/render/smallbody/worker.ts.
Axes: y is the spin (or shortest) axis and x the longest. Lengths in km.
"""
import json, struct, sys
from pathlib import Path
import numpy as np
from scipy.spatial import cKDTree

repo = Path(__file__).resolve().parents[2]
shapes, out = repo / 'artifacts/v18-batch02/sources/shapes', repo / 'artifacts/v18-batch02/meshes'

# ---------------------------------------------------------------- icosphere, identical in order to worker.ts
def icosphere(n):
    t = (1 + 5 ** .5) / 2
    corner = np.array([[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
                       [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]], float) / (1 + t * t) ** .5
    faces = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8),
             (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]
    def blend(p, q, f):
        angle = np.arccos(np.clip(p @ q, -1, 1))
        return (np.sin((1 - f) * angle) * p + np.sin(f * angle) * q) / np.sin(angle)
    vertices, edges, triangles = list(corner), {}, []
    def edge(a, b):
        if (a, b) not in edges:
            if (b, a) in edges: return edges[b, a][::-1]
            row = [a] + list(range(len(vertices), len(vertices) + n - 1)) + [b]
            vertices.extend(blend(corner[a], corner[b], i / n) for i in range(1, n))
            edges[a, b] = row
        return edges[a, b]
    for a, b, c in faces:
        ab, ac, bc = edge(a, b), edge(a, c), edge(b, c)
        rows = [[a]]
        for i in range(1, n + 1):
            if i == n: rows.append(bc); break
            row = [ab[i]]
            p, q = vertices[ab[i]], vertices[ac[i]]
            for j in range(1, i):
                row.append(len(vertices)); vertices.append(blend(p, q, j / i))
            rows.append(row + [ac[i]])
        for i in range(n):
            up, down = rows[i], rows[i + 1]
            for j in range(i + 1):
                triangles.append((up[j], down[j], down[j + 1]))
                if j < i: triangles.append((up[j], down[j + 1], up[j + 1]))
    v = np.array(vertices)
    return v / np.linalg.norm(v, axis=1)[:, None], np.array(triangles, np.int32)

# ---------------------------------------------------------------- noise and normals
def lattice(i, j, k, seed):
    with np.errstate(over='ignore'):
        h = (i.astype(np.uint32) * np.uint32(0x27d4eb2d)) ^ (j.astype(np.uint32) * np.uint32(0x165667b1)) ^ (k.astype(np.uint32) * np.uint32(0x9e3779b1)) ^ np.uint32(seed * 0x85ebca6b & 0xffffffff)
        h = (h ^ (h >> 15)) * np.uint32(0x2c1b3c6d)
        h = (h ^ (h >> 12)) * np.uint32(0x297a2d39)
        return (h ^ (h >> 15)) / 4294967295.0
def noise(p, seed):
    i = np.floor(p).astype(np.int64); f = p - i
    f = f ** 3 * (f * (f * 6 - 15) + 10)
    total = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (f[:, 0] if dx else 1 - f[:, 0]) * (f[:, 1] if dy else 1 - f[:, 1]) * (f[:, 2] if dz else 1 - f[:, 2])
                total = total + w * lattice(i[:, 0] + dx, i[:, 1] + dy, i[:, 2] + dz, seed)
    return total - .5
TURN = np.array([[0, .8, .6], [-.8, .36, -.48], [-.6, -.48, .64]])
def layered(p, octaves, seed, gain=.5):
    total, weight = 0, 1.
    for i in range(octaves):
        total = total + weight * noise(p, seed + i)
        p = p @ TURN.T * 2.03 + 7.1; weight *= gain
    return total
def ramp(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def normals(v, f):
    n = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    s = np.zeros_like(v)
    for c in range(3): s += np.stack([np.bincount(f[:, c], n[:, k], len(v)) for k in range(3)], 1)
    return s / np.linalg.norm(s, axis=1)[:, None]
def relax(value, f, rounds):
    """Average with the neighbours."""
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]])
    count = np.bincount(e[:, 0], minlength=len(value)).astype(float)
    flat = value.reshape(len(value), -1)
    for _ in range(rounds):
        flat = np.stack([np.bincount(e[:, 0], flat[e[:, 1], k], len(value)) / count for k in range(flat.shape[1])], 1)
    return flat.reshape(value.shape)
def scatter(rng, v, f, count, weight=None):
    """Random vertices, even by area."""
    area = np.linalg.norm(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), axis=1)
    w = np.bincount(f.ravel(), np.repeat(area, 3), len(v)) * (1 if weight is None else weight)
    return rng.choice(len(v), count, p=w / w.sum())

# ---------------------------------------------------------------- file
def save(name, n, v, normal, paint, boulders=None):
    """boulders: a list of (template frequency, positions, normals, paint), each with whole solids one after another."""
    parts = [(n, 1)]
    for k, bv, bn, bp in boulders or []:
        parts.append((k, len(bv) // (10 * k * k + 2)))
        v, normal, paint = np.concatenate([v, bv]), np.concatenate([normal, bn]), np.concatenate([paint, bp])
    low, high = v.min(0), v.max(0)
    q = np.round((v - low) / (high - low) * 65535).astype('<u2')
    p = normal / np.abs(normal).sum(1)[:, None]                                 # octahedral map
    flip = p[:, 2] < 0
    xy = p[:, :2].copy()
    xy[flip] = (1 - np.abs(p[flip][:, [1, 0]])) * np.where(p[flip][:, :2] >= 0, 1, -1)
    o = np.round(np.clip(xy, -1, 1) * 32767).astype('<i2')
    c = np.round(np.clip(paint, 0, 1) * 255).astype('u1')
    head = json.dumps(dict(schema=1, body=name, parts=parts, vertices=len(v), low=low.tolist(), high=high.tolist())).encode()
    head += b' ' * (-(len(head) + 8) % 4)
    out.mkdir(parents=True, exist_ok=True)
    (out / f'{name}.bin').write_bytes(b'RSB1' + struct.pack('<I', len(head)) + head + np.concatenate([q, np.zeros((len(q), 1), '<u2')], 1).tobytes() + o.tobytes() + c.tobytes())
    print(name, 'vertices', len(v), 'MB', round((out / f'{name}.bin').stat().st_size / 1e6, 2), 'extent km', np.round(high - low, 4))
    np.savez(out / f'{name}.npz', v=v, n=normal, p=paint)

def openness(v, f, normal, scales):
    """How much sky the ground sees, from its height against the smoothed surroundings."""
    value, smooth, done = 1., v, 0
    for rounds, reach, depth in scales:
        smooth = relax(smooth, f, rounds - done); done = rounds
        value = value * np.clip(1 + np.einsum('ij,ij->i', v - smooth, normal) / reach, depth, 1)
    return value

# ---------------------------------------------------------------- Hyperion
def hyperion(n=224):
    rng = np.random.default_rng(702005)
    d, f = icosphere(n)
    # y is the short axis. The giant basin opens toward +y, as in Cassini's view of September 26, 2005.
    half = np.array([180.9, 102., 129.])
    r = 1 / ((np.abs(d / half) ** 2.25).sum(1)) ** (1 / 2.25)
    v = d * r[:, None]
    v *= (1 + .17 * noise(d * 1.6 + 3, 11) + .11 * noise(d * 2.9 + 9, 12) + .04 * noise(d * 6 + 2, 15))[:, None]
    u, w = (v[:, 0] + 12) / 122, (v[:, 2] - 4) / 98
    s = np.sqrt(u * u + w * w) * (1 + .30 * noise(np.stack([u, w, 0 * u], 1) * 1.5 + 5, 13) + .13 * noise(np.stack([u, w, 0 * u], 1) * 5 + 5, 14))
    s = np.where(d[:, 1] > 0, s, 9.)
    # Steep outer wall, then a floor that rises to a broad central dome.
    bowl = -35 * np.clip(1 - ramp(s, .34, 1.10), 0, 1) ** .8 + 10 * np.exp(-(s / .28) ** 2) + 4 * np.exp(-((s - 1.08) / .10) ** 2)
    v[:, 1] += bowl
    # Bright landslides cover only parts of the wall; the rest is as full of pits as the floor.
    around = np.arctan2(w, u)
    slump = ramp(noise(np.stack([np.cos(around) * 1.5, np.sin(around) * 1.5, 0 * s], 1) + 11, 71) + .25 * noise(v / 14, 72), -.07, .10)
    wall = ramp(s, .56, .74) * (1 - ramp(s, .97, 1.08)) * slump
    # Older large craters: a few tens of kilometres, worn at the rim.
    def carve(v, height, along, centres, radii, ratio, power, rim, keep=None):
        tree = cKDTree(v)
        floor = np.zeros(len(v)); inside = np.full(len(v), 9.)
        for c, radius, k in zip(centres, radii, ratio):
            near = np.array(tree.query_ball_point(v[c], radius * 1.5))
            x = np.linalg.norm(v[near] - v[c] - np.outer((v[near] - v[c]) @ along[c], along[c]), axis=1) / radius
            level = np.average(height[near], weights=np.clip(1.2 - x, 0, 1) + 1e-9)
            edge = rim * radius * np.where(x < 1, x ** 6, np.exp(-(x - 1) / .16))
            hole = level + edge - k * 2 * radius * (1 - x ** power)
            height[near] = np.where(x < 1, np.minimum(height[near] + edge, hole), height[near] + edge * .8)
            hit = x < 1
            inside[near[hit]] = x[hit]; floor[near[hit]] = k if keep is None else keep[c]
        return height, inside, floor
    base = normals(relax(v, f, 60), f)
    tree_sites = scatter(rng, v, f, 46, np.where(s < .95, .12, 1.))
    radii = np.sort(9 * (1 - rng.random(46) * (1 - (9 / 34) ** 1.6)) ** (-1 / 1.6))[::-1]
    height, _, _ = carve(v, np.zeros(len(v)), base, tree_sites, np.clip(radii, 9, 30), np.full(46, .15), 2.2, .05)
    v = v + base * height[:, None]
    # Extents measured by Cassini. The two shorter ones sit in the upper half of their uncertainty, for the mean radius.
    v -= (v.max(0) + v.min(0)) / 2
    v *= 2 * np.array([180.9, 105.5, 134.]) / (v.max(0) - v.min(0))
    plain = relax(v, f, 24); base = normals(plain, f)
    # Sponge craters. They crowd every surface except the steep bright wall.
    floor_zone = 1 - ramp(s, .50, .80)
    count = 12500
    sites = scatter(rng, v, f, count, (1 - .90 * wall) * (1 + .6 * floor_zone))
    radii = np.sort(np.clip(1.45 * (1 - rng.random(count) * (1 - (1.45 / 9.5) ** 2.3)) ** (-1 / 2.3), 1.45, 9.5))[::-1]
    ratio = .25 + .15 * rng.random(count)
    dust = np.clip(.62 + .36 * floor_zone + .9 * noise(v / 26 + 4, 31), 0, 1)
    height, inside, dark = carve(v, np.zeros(len(v)), base, sites, radii, ratio, 2.9, .07, dust)
    height += .30 * layered(v / 5., 3, 41) * (1 - .4 * wall)
    # Landslide streaks run down the wall.
    angle = np.arctan2(w, u)
    streak = noise(np.stack([np.cos(angle) * 40, np.sin(angle) * 40, s * 6], 1), 51) + .8 * noise(np.stack([np.cos(angle) * 88, np.sin(angle) * 88, s * 9], 1), 52)
    height += .65 * streak * wall
    v = plain + base * (height[:, None] + np.einsum('ij,ij->i', v - plain, base)[:, None])
    normal = normals(v, f)
    open_ = openness(v, f, base, ((6, 4.2, .35), (40, 12., .55)))
    deep = np.where(inside < .80, 1 - ramp(inside, .50, .80), 0) * dark
    tone = .56 + .30 * layered(v / 34 + 2, 4, 61) + .16 * noise(v / 4.5, 62)
    tone += .30 * wall * (1 + .9 * streak) + .13 * np.where((inside > .72) & (inside < 1), 1, 0) - .16 * floor_zone * (1 - .9 * np.exp(-(s / .26) ** 2))
    low = ramp(deep + .30 * noise(v / 2.2, 63), .20, .55)
    paint = np.stack([np.clip(tone, .18, 1) * (1 - .80 * low), low, wall, open_], 1)
    save('hyperion', n, v, normal, paint)

# ---------------------------------------------------------------- the binary
def load_obj(path):
    v, f = [], []
    for line in open(path):
        if line.startswith('v '): v.append([float(x) for x in line.split()[1:4]])
        elif line.startswith('f '): f.append([int(x.split('/')[0]) - 1 for x in line.split()[1:4]])
    v = np.array(v)
    return v[:, [0, 2, 1]] * [1, 1, -1], np.array(f)                             # z pole to y pole, still right-handed
def radial(v, f, d):
    """Distance to a star-shaped surface along each direction."""
    e = v / np.linalg.norm(v, axis=1)[:, None]
    middle = e[f].sum(1); middle /= np.linalg.norm(middle, axis=1)[:, None]
    _, near = cKDTree(middle).query(d, 14, workers=-1)
    r = np.zeros(len(d)); left = np.full(len(d), -9.)
    for k in range(14):
        a, b, c = (v[f[near[:, k], i]] for i in range(3))
        n = np.cross(b - a, c - a); t = np.einsum('ij,ij->i', a, n) / np.einsum('ij,ij->i', d, n)
        p = d * t[:, None]; nn = np.einsum('ij,ij->i', n, n)
        inner = np.minimum.reduce([np.einsum('ij,ij->i', np.cross(y - x, p - x), n) / nn for x, y in ((a, b), (b, c), (c, a))])
        better = (inner > left) & (t > 0)
        r[better], left[better] = t[better], inner[better]
    return r, left
def stones(rng, v, normal, sites, sizes, k, tone, flat=.72, sink=.30):
    """Rounded blocks with a few flat faces, sunk into the ground."""
    d, f = icosphere(k)
    bv, bn, bp = [], [], []
    for site, size, t in zip(sites, sizes, tone):
        cut = rng.normal(size=(7, 3)); cut /= np.linalg.norm(cut, axis=1)[:, None]
        r = np.minimum.reduce([np.ones(len(d))] + [h / np.maximum(d @ c, 1e-3) for c, h in zip(cut, rng.uniform(.50, .90, 7))])
        p = d * r[:, None] * np.array([1., rng.uniform(.55, .85), rng.uniform(.65, .95)])
        q, _ = np.linalg.qr(rng.normal(size=(3, 3)))
        if np.linalg.det(q) < 0: q[0] *= -1
        p = p @ q
        up = normal[site]
        p = (p + np.outer(p @ up, up) * (flat - 1)) * size
        bn.append(normals(p, f))
        bp.append(np.stack([np.full(len(d), t), np.zeros(len(d)), np.zeros(len(d)), .62 + .38 * ramp(p @ up / size, -.2, .35)], 1))
        bv.append(p + v[site] + up * size * (flat * .8 - sink))
    return k, np.concatenate(bv), np.concatenate(bn), np.concatenate(bp)
def sizes(rng, count, low, high, power):
    return low * (1 - rng.random(count) * (1 - (low / high) ** power)) ** (-1 / power)

def didymos(n=150):
    rng = np.random.default_rng(65803)
    d, f = icosphere(n)
    r, fit = radial(*load_obj(shapes / 'didymos_g_9309mm_spc_obj_0000n00000_v003.obj'), d)
    assert fit.min() > -.05
    v = d * r[:, None]
    lat = np.degrees(np.arcsin(d[:, 1]))
    # DART never resolved the ridge along the equator. Hera's pictures show it sharp and straight, with smooth slopes beside it.
    crest = np.maximum(0, 1 - np.abs(lat - 2.5 * noise(d * 2.2, 5)) / 16)
    v *= (1 + .060 * crest ** 1.7 + .055 * layered(d * 2.4 + 2, 3, 6) - .012 * np.exp(-((np.abs(lat) - 20) / 9) ** 2))[:, None]
    v *= (2.0336e-1 / (np.einsum('ij,ij->i', v[f[:, 0]], np.cross(v[f[:, 1]], v[f[:, 2]])).sum() / 6)) ** (1 / 3)   # 730 m
    base = normals(relax(v, f, 4), f)
    smooth = np.exp(-((lat + 5 * noise(d * 5, 9)) / 11) ** 2)
    angle = np.arctan2(d[:, 2], d[:, 0])
    slide = noise(np.stack([np.cos(angle) * 14, np.sin(angle) * 14, lat / 16], 1), 8)
    v = v + base * (.0150 * layered(v / .085, 6, 21, .60) * (1 - .72 * smooth) + .0035 * slide * ramp(np.abs(lat), 6, 20) * (1 - ramp(np.abs(lat), 38, 58)))[:, None]
    normal = normals(v, f)
    open_ = openness(v, f, base, ((4, .010, .5), (24, .03, .6)))
    tone = .49 + .24 * layered(v / .11, 5, 31, .6) + .06 * slide * (1 - ramp(np.abs(lat), 38, 58)) + .12 * np.exp(-(lat / 5) ** 2)
    weight = (1 - .88 * smooth) * np.clip(.6 + 1.6 * noise(v / .16 + 3, 41), .08, 1)
    s = np.concatenate([sizes(rng, 34, .016, .042, 2.0), sizes(rng, 420, .0075, .016, 2.3)])
    small = sizes(rng, 2600, .0034, .0075, 2.3)
    save('didymos', n, v, normal, np.stack([tone, 0 * tone, smooth, open_], 1), [
         stones(rng, v, base, scatter(rng, v, f, len(s), weight), s, 4, rng.uniform(.40, .66, len(s))),
         stones(rng, v, base, scatter(rng, v, f, len(small), weight), small, 2, rng.uniform(.40, .66, len(small)))])

def dimorphos(n=120):
    rng = np.random.default_rng(20220926)
    d, f = icosphere(n)
    r, fit = radial(*load_obj(shapes / 'dimorphos_g_1940mm_spc_obj_0000n00000_v004.obj'), d)
    assert fit.min() > -.05
    v = d * r[:, None]
    # DART struck at 264.3 E, 8.8 S. That whole face is now a flattened crater as wide as the body.
    lon, la = np.radians(264.30), np.radians(-8.84)
    hit = np.array([np.cos(la) * np.cos(lon), np.sin(la), -np.cos(la) * np.sin(lon)])
    side = np.cross([0, 1, 0], hit); side /= np.linalg.norm(side); top = np.cross(hit, side)
    out_, x, y = v @ hit, v @ side, v @ top
    s = np.sqrt((x / .070) ** 2 + (y / .049) ** 2) * (1 + .34 * noise(v / .045, 3) + .16 * noise(v / .018, 4))
    face = .0610 + .0060 * np.exp(-((s - 1.0) / .17) ** 2) - .0130 * (1 - ramp(s, .0, 1.0)) + .0050 * layered(v / .024, 4, 5, .6)
    # A soft minimum, so the old surface bends into the crater instead of ending at a knife edge.
    excess = np.where(out_ > 0, out_ - face, -1)
    cut = .0022 * np.logaddexp(0, excess / .0022)
    v = v - hit * cut[:, None]
    inside = ramp(cut, .002, .006)
    base = normals(relax(v, f, 3), f)
    v = v + base * (.0026 * layered(v / .017, 5, 11, .62))[:, None]
    normal = normals(v, f)
    open_ = openness(v, f, base, ((4, .003, .5), (20, .009, .6)))
    tone = .52 + .20 * layered(v / .03, 4, 31) + .10 * inside
    s1, s2 = sizes(rng, 520, .0026, .0080, 2.3), sizes(rng, 4200, .0009, .0026, 2.0)
    pick = lambda many: scatter(rng, v, f, many, 1 - .62 * inside)
    k, bv, bn, bp = stones(rng, v, base, pick(len(s1)), s1, 4, rng.uniform(.42, .68, len(s1)))
    fine = stones(rng, v, base, pick(len(s2)), s2, 2, rng.uniform(.42, .68, len(s2)))
    # The long landform in the middle of the crater. Hera's team is not sure yet that it is a boulder.
    q, bf = icosphere(4)
    q = q * (1 + .34 * noise(q * 1.7 + 3, 77) + .2 * noise(q * 4, 78))[:, None]
    long = q * np.array([.0185, .0062, .0070]); ax = side * .93 + top * .36; ax /= np.linalg.norm(ax); ay = np.cross(ax, hit)
    p = long[:, :1] * ax + long[:, 1:2] * hit + long[:, 2:] * ay
    g = np.argmin(np.linalg.norm(x[:, None] * side + y[:, None] * top, axis=1) + np.where(out_ > 0, 0, 1))
    bv = np.concatenate([bv, p + v[g] + hit * .0016]); bn = np.concatenate([bn, normals(p, bf)])
    bp = np.concatenate([bp, np.tile([.60, 0, 0, .9], (len(p), 1))])
    save('dimorphos', n, v, normal, np.stack([tone, inside, inside, open_], 1), [(k, bv, bn, bp), fine])

def boulder(n=24):
    """The boulder that falls on Dimorphos, 7 m across. Hubble saw free boulders of up to about 7 m."""
    rng = np.random.default_rng(113)
    d, f = icosphere(n)
    cut = rng.normal(size=(9, 3)); cut /= np.linalg.norm(cut, axis=1)[:, None]
    r = np.minimum.reduce([np.ones(len(d))] + [h / np.maximum(d @ c, 1e-3) for c, h in zip(cut, rng.uniform(.78, .97, 9))])
    v = d * (r * (1 + .10 * layered(d * 2.2 + 5, 4, 12, .55)))[:, None] * np.array([1., .84, .92])
    v *= .0035 / np.linalg.norm(v, axis=1).max()
    save('boulder', n, v, normals(v, f), np.stack([.56 + .22 * layered(d * 3, 3, 13), 0 * r, 0 * r, 0 * r + .95], 1))

# ---------------------------------------------------------------- Chariklo
def chariklo(n=96):
    rng = np.random.default_rng(10199)
    d, f = icosphere(n)
    half = np.array([143.8, 99.1, 135.2])
    v = d * (1 / np.sqrt(((d / half) ** 2).sum(1)))[:, None]
    base = normals(v, f)
    height = 5.0 * layered(d * 2.1 + 4, 4, 7, .5)
    tree = cKDTree(v)
    for c, radius in zip(scatter(rng, v, f, 70), np.sort(sizes(rng, 70, 5, 26, 1.8))[::-1]):
        near = np.array(tree.query_ball_point(v[c], radius * 1.5)); x = np.linalg.norm(v[near] - v[c], axis=1) / radius
        height[near] += radius * (.05 * np.exp(-((x - 1) / .22) ** 2) - .17 * np.clip(1 - x ** 2.4, 0, 1))
    v = v + base * height[:, None]
    v -= (v.max(0) + v.min(0)) / 2; v *= 2 * half / (v.max(0) - v.min(0))
    normal = normals(v, f)
    tone = .50 + .22 * layered(d * 2.6 + 8, 4, 17)
    save('chariklo', n, v, normal, np.stack([tone, .5 + .6 * noise(d * 2 + 1, 19), 0 * tone + .5, openness(v, f, base, ((10, 8., .6),))], 1))

if __name__ == '__main__':
    made = dict(hyperion=hyperion, didymos=didymos, dimorphos=dimorphos, boulder=boulder, chariklo=chariklo)
    for name in sys.argv[1:] or made: made[name]()
