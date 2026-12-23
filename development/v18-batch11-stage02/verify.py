"""Independent checks for BATCH11 Stage 02 evidence."""
from pathlib import Path
import json
import sys

import cv2
import numpy as np

root = Path(__file__).resolve().parent
ev = root / 'evidence'
read = lambda p: json.loads(p.read_text())
summary = {}

frames = read(ev / 'frames.json')
assert len(frames) == 721
for i in range(360):
    assert frames[i]['hash'] == frames[720 - i]['hash'], i
    assert abs(frames[i]['sNav'] - frames[720 - i]['sNav']) < 1e-9
    assert abs(frames[i]['sPres'] - frames[720 - i]['sPres']) < 1e-9

greens = np.array([f['green'] for f in frames], dtype=float)
steps = np.abs(np.diff(greens)) / np.maximum(greens[:-1], 1)
summary['maxGreenStepFraction'] = float(steps.max())
summary['minGreen'] = float(greens.min())
summary['framesBright'] = int((greens > 40).sum())

assert frames[0]['direction'] == 'outbound'
assert frames[360]['direction'] == 'outbound'
assert frames[361]['direction'] == 'inbound'
assert frames[360]['sNav'] >= 0.99
assert frames[720]['sNav'] <= 0.02
assert frames[300]['cosmology'] > 0.1
assert frames[300]['cosmology'] > 0.1
assert frames[360]['cosmology'] >= frames[300]['cosmology']

probes = read(ev / 'probes.json')
for row in probes['complement']:
    assert row['sum'] < 3.5

disposed = read(ev / 'disposed.json')
assert disposed['geometries'] <= 8 and disposed['textures'] <= 8

setup = read(ev / 'setup.json')
assert setup['nodeResult']['nodeChecks'] == 'pass'
assert setup['setup']['selfTest'] is True

for j in [0, 120, 360, 480, 720]:
    img = cv2.imread(str(ev / f'path-{j}.png'))
    assert img is not None and img.shape[0] == 648

pair_errors = []
for j in range(0, 361, 60):
    a = cv2.imread(str(ev / f'path-{j}.png'))
    b = cv2.imread(str(ev / f'path-{720 - j}.png'))
    if a is not None and b is not None:
        pair_errors.append(float(cv2.absdiff(a, b).mean()))
summary['maxPathMirrorMAE'] = max(pair_errors) if pair_errors else None

p0, pm, p360 = ev / 'path-0.png', ev / 'path-180.png', ev / 'path-360.png'
if p0.exists() and pm.exists() and p360.exists():
    tiles = [cv2.imread(str(p)) for p in (p0, pm, p360)]
    if all(t is not None for t in tiles):
        stack = np.hstack([cv2.resize(t, (384, 216)) for t in tiles])
        cv2.imwrite(str(ev / 'review-departure-turnaround-return.png'), stack)

summary['verification'] = 'PASS'
print(json.dumps(summary, indent=2))
(ev / 'verification.json').write_text(json.dumps(summary, indent= 2) + '\n')
sys.exit(0)