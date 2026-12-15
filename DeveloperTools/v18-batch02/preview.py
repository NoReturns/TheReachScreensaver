"""Quick offline look at a prepared mesh (not evidence): python preview.py body out.png  toward(x,y,z) sun(x,y,z) [up]"""
import sys, numpy as np
from pathlib import Path
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent))
from meshes import out, icosphere
def faces(name, count):
    import json, struct
    raw = (out / f'{name}.bin').read_bytes(); size = struct.unpack('<I', raw[4:8])[0]
    head = json.loads(raw[8:8 + size]); f, base = [], 0
    for n, copies in head['parts']:
        _, t = icosphere(n); m = 10 * n * n + 2
        f.append((t[None] + base + m * np.arange(copies)[:, None, None]).reshape(-1, 3)); base += m * copies
    return np.concatenate(f)
def look(name, toward, sun, up=(0, 1, 0), size=760):
    z = np.load(out / f'{name}.npz'); v, n, p = z['v'], z['n'], z['p']; f = faces(name, len(v))
    w = np.array([[1, 0, 0], [0, 1, 0], [0, 0, 1], [1/3, 1/3, 1/3], [.5, .5, 0], [.5, 0, .5], [0, .5, .5]] + [[2/3,1/6,1/6],[1/6,2/3,1/6],[1/6,1/6,2/3]])
    mix = lambda a: np.concatenate([np.einsum('k,nkj->nj', q, a[f]) for q in w])
    P, N, C = mix(v), mix(n), mix(p); N /= np.linalg.norm(N, axis=1)[:, None]
    def frame(t):
        t = np.array(t, float); t /= np.linalg.norm(t); a = np.cross(up, t); a /= np.linalg.norm(a); return np.array([a, np.cross(t, a), t])
    R, S = frame(toward), frame(sun); reach = np.abs(v).max() * 1.12
    def depth(M, k):
        q = P @ M.T; i = ((q[:, 0] / reach + 1) * k / 2).astype(int); j = ((1 - q[:, 1] / reach) * k / 2).astype(int)
        d = np.full(k * k, -9e9); np.maximum.at(d, j * k + i, q[:, 2]); return j * k + i, q[:, 2], d
    c, z1, d1 = depth(S, 900); lit = z1 > d1[c] - reach * .008
    c, z2, d2 = depth(R, size); first = z2 >= d2[c] - reach * .0004
    mu = np.clip(N @ S[2], 0, 1); e = np.clip(N @ R[2], .02, 1)
    shade = C[:, 0] * C[:, 3] * (mu * lit * (.5 + 1. / (mu + e)) + .02) * 1.1
    total = np.bincount(c[first], shade[first], size * size); many = np.bincount(c[first], minlength=size * size)
    return (np.clip(total / np.maximum(many, 1), 0, 1) ** (1 / 2.2) * 255).astype('u1').reshape(size, size)
if __name__ == '__main__':
    name, file, *views = sys.argv[1:]
    rows = [[float(x) for x in a.split(',')] for a in views]
    Image.fromarray(np.concatenate([look(name, r[:3], r[3:6], r[6:] or (0, 1, 0)) for r in rows], 1)).save(file)
