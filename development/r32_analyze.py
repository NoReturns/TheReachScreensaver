"""Analyze the single R32 comparison and apply the existing native pixel gate."""
import json
from pathlib import Path
import sys

import numpy as np
from PIL import Image

from r28_prepare import digest
from r30_analyze import read
from r31_analyze import ARMS, analyze, visuals
from r32_prepare import R31_RUN


def pixels(record):
    with Image.open(record['path']) as image:
        return np.asarray(image.convert('RGBA'), dtype=np.int16)


def compare(a, b):
    assert a.shape == b.shape
    delta = abs(a - b).max(axis=2)
    return {'peakEncodedDelta': int(delta.max()), 'differentPixels': int(np.count_nonzero(delta)),
            'pixelsOverOneUnit': int(np.count_nonzero(delta > 1))}


def main(path):
    report, keys, stills = {}, {}, {}
    manifest = read(path / 'r31-preparation.json')
    reference_run, = (R31_RUN / 'candidate').glob('run-*')
    prior_env = read(reference_run / 'metrics/r31-environment.json')
    display_fields = ('Name', 'Bounds', 'IsPrimary', 'DpiX', 'DpiY', 'mode')
    prior_displays = [{k: d[k] for k in display_fields} for d in prior_env['displays']]
    for arm in ARMS:
        report[arm], keys[arm], stills[arm] = analyze(path, arm)
        run = Path(report[arm]['run'])
        assert digest(run / 'host/TheReachDeveloper.exe') == manifest['hostSHA256']
        env = report[arm]['environment']
        assert all(env[k] == prior_env[k] for k in ('layout', 'fixtureId', 'runtime'))
        assert [{k: d[k] for k in display_fields} for d in env['displays']] == prior_displays
    assert len(set(keys.values())) == 1

    reports = read(Path(report['candidate']['run']) / 'metrics/r31-live.json')
    checks = {r['display']: r['s3Checks'] for r in reports}
    assert checks == {'left': 1, 'primary': 0, 'right': 0}
    report['BCompletenessChecksThroughCadence'] = checks

    reference = {(r['pose'], r['display']): r for r in read(reference_run / 'metrics/r31-stills.json')}
    parity = {}
    for key, record in stills['control'].items():
        b, prior = stills['candidate'][key], reference[key]
        assert record['stateKey'] == b['stateKey'] == prior['stateKey']
        a_pixels, b_pixels, prior_pixels = pixels(record), pixels(b), pixels(prior)
        parity['/'.join(key)] = {'A_vs_B': compare(a_pixels, b_pixels),
                                'A_vs_R31': compare(a_pixels, prior_pixels),
                                'B_vs_R31': compare(b_pixels, prior_pixels)}
    report['nativeParity'] = parity
    report['nativeGatePassed'] = all(not row['pixelsOverOneUnit'] for pose in parity.values()
                                     for row in pose.values())
    report['stills'] = visuals(path, stills)
    (path / 'r31-native-join-review.png').rename(path / 'r32-native-join-review.png')
    with (path / 'r32-analysis.json').open('x', encoding='utf-8') as output:
        json.dump(report, output, indent=2)


if __name__ == '__main__':
    main(Path(sys.argv[1]))
