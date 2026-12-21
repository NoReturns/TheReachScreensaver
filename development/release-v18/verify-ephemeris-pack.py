"""Compares the packaged ephemeris with the JPL files it was made from. Read only; nothing here runs in the program.

  set PYTHONPATH=artifacts/v17-remediation-stage4g/tools-env     (Python 3.12, NumPy, jplephem, spiceypy)
  python development/release-v18/verify-ephemeris-pack.py <package>/dist/reach-kernel [out.json]
"""
import json, sys
from hashlib import file_digest, sha256
from math import floor
from pathlib import Path
import numpy as np
from jplephem.spk import SPK
import spiceypy as spice

repo = Path(__file__).resolve().parents[2]
stage4g, art = repo / 'artifacts/v17-remediation-stage4g/sources', repo / 'artifacts'
folder = Path(sys.argv[1])
index, raw = json.loads((folder / 'index.json').read_text()), (folder / 'positions.bin').read_bytes()
provenance = (folder / 'PROVENANCE.txt').read_text()
assert sha256(raw).hexdigest() == index['sha256'] and len(raw) == index['bytes']
data = np.frombuffer(raw, '<f8')
START, END = index['start'], index['end']
KERNELS = {'DE440s': 'de440s', 'MAR099s': 'mar099s', 'JUP365': 'jup365', 'SAT441': 'sat441', 'URA111L': 'ura111l', 'NEP097': 'nep097', 'PLU060': 'plu060'}
SMALL = {'20000004': 'vesta', '20000001': 'ceres', '1000036': 'halley', '1000012': 'comet-67p', '20136108': 'haumea', '20136472': 'makemake',
         '20486958': 'arrokoth', '20136199': 'eris', '20065803': 'didymos', '20010199': 'chariklo', '1004083': 'atlas3i'}
def small_path(name):
    folder = {'didymos': art / 'v18-batch02/sources/orbits', 'chariklo': art / 'v18-batch02/sources/orbits', 'atlas3i': art / 'v18-batch03/sources/orbits'}
    return folder.get(name, stage4g) / f'{name}.bsp'
def values(track):
    return data[track['offset'] // 8:track['offset'] // 8 + track['count'] * 3 * track['terms']].reshape(track['count'], 3, track['terms'])

result = dict(package=index['sha256'], bodies=len(index['tracks']), kernels={}, small={})
used = 0
for label, name in KERNELS.items():
    path = stage4g / f'{name}.bsp'
    with path.open('rb') as f: digest = file_digest(f, 'sha256').hexdigest()
    assert digest in provenance, f'{name}: not the source that PROVENANCE.txt names'
    kernel, rows = SPK.open(path), {}
    for body, track in index['tracks'].items():
        if track['source'] != 'The Reach, from JPL ' + label: continue
        segment, = [s for s in kernel.segments if s.target == int(body) and s.frame == 1 and s.start_second <= START and s.end_second >= END]
        init, step, size, count = segment.daf.read_array(segment.end_i - 3, segment.end_i)
        size, count = int(size), int(count)
        first, last = floor((START - init) / step), min(count - 1, floor((END - init) / step))
        records = segment.daf.map_array(segment.start_i + first * size, segment.start_i + (last + 1) * size - 1).reshape(-1, size)
        terms = (size - 2) // {2: 3, 3: 6}[segment.data_type]
        assert (track['centre'], track['step'], track['count'], track['terms']) == (segment.center, step, len(records), terms), body
        assert track['first'] == init + first * step and np.array_equal(records[:, 2:2 + 3 * terms].reshape(-1, 3, terms), values(track)), body
        rows[body] = dict(type=segment.data_type, records=f'{len(records)} of {count}', beyondStartDays=(START - track['first']) / 86400,
                          beyondEndDays=(track['first'] + len(records) * step - END) / 86400)
        used += track['count'] * track['terms'] * 24
    kernel.close()
    result['kernels'][name] = dict(sha256=digest, bytes=path.stat().st_size, bodies=rows)
for body, name in SMALL.items():
    track, path = index['tracks'][body], small_path(name)
    assert track['source'] == 'The Reach, from JPL Horizons' and track['centre'] == 10
    with path.open('rb') as f: digest = file_digest(f, 'sha256').hexdigest()
    assert digest in provenance, name
    spice.furnsh(str(path))
    t = np.linspace(START + 1, END - 1, 4001)
    record = np.minimum(((t - track['first']) / track['step']).astype(int), track['count'] - 1)
    x = 2 * (t - track['first'] - record * track['step']) / track['step'] - 1
    fitted = np.einsum('ti,tai->ta', np.polynomial.chebyshev.chebvander(x, track['terms'] - 1), values(track)[record])
    source = np.array(spice.spkpos(body, t, 'J2000', 'NONE', 'SUN')[0])
    spice.unload(str(path))
    result['small'][name] = dict(sha256=digest, worstKm=float(np.linalg.norm(fitted - source, axis=1).max()))
    used += track['count'] * track['terms'] * 24
assert used == len(raw), 'every byte is accounted for'
assert sum(len(k['bodies']) for k in result['kernels'].values()) + len(SMALL) == len(index['tracks'])
result.update(bytes=len(raw), bytesFromKernels=len(raw) - sum(index['tracks'][b]['count'] * index['tracks'][b]['terms'] * 24 for b in SMALL),
              coefficients='every kernel coefficient is bit-identical to its source')
if len(sys.argv) > 2: Path(sys.argv[2]).write_text(json.dumps(result, indent=1) + '\n', newline='\n')
print(json.dumps({**result, 'kernels': {k: {'types': sorted({b['type'] for b in v['bodies'].values()}), 'bodies': len(v['bodies']),
      'beyond days': [max(b['beyondStartDays'] for b in v['bodies'].values()), max(b['beyondEndDays'] for b in v['bodies'].values())]} for k, v in result['kernels'].items()}}, indent=1))
