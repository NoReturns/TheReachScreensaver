"""Compare two isolated R34 arms using the R33 validation and motion review."""
import csv
import json
from pathlib import Path
import sys

import cv2
import matplotlib.pyplot as plt
import numpy as np
from PIL import Image

from r28_prepare import digest
from r30_analyze import read
from r32_analyze import compare, pixels
from r33_analyze import desktop_review, distribution, gpu_load, read_table, software
from r34_prepare import BUNDLE, R33


RATES = (60, 30)


def idle_stats(path):
    with path.open(newline='') as source:
        data = list(csv.reader(source, skipinitialspace=True))[1:]
    assert len(data) >= 19
    # Use the final approximately 20 seconds, after the preceding arm can cool.
    tail = data[-10:]
    return {key: distribution([float(row[i]) for row in tail])
            for i, key in enumerate(('utilPct', 'powerW', 'tempC', 'adapterVramMiB'), 3)}


def capture_phase(env, manifest, clock):
    filetime_ms = (clock['fileTimeUtc'] - 116444736000000000)/10_000
    capture_lo, capture_hi = (filetime_ms+(clock[k]-clock['clockQpc'])*1000/clock['frequency']
                              for k in ('startQpc', 'endQpc'))
    motion_lo = env['epoch'] + manifest['warmMs']
    assert motion_lo + manifest['captureAfterMs'] <= capture_lo < capture_hi <= motion_lo + manifest['observeMs']
    return capture_lo, capture_hi


def crop(run, name, stem, dims, clock, phases):
    folder = run / 'desktop'
    times = np.array([r['presentQpc'] for r in read_table(folder / f'{name}.csv')], dtype=np.int64)
    times = (times-clock['startQpc'])*1000/clock['frequency'] + phases['capture'][0]-phases['motionStart']
    h, w = dims
    raw = folder / f'{stem}-{name}.bgra'
    assert raw.stat().st_size == len(times)*h*w*4
    image = np.memmap(raw, mode='r', dtype=np.uint8, shape=(len(times), h, w, 4))
    return times, image[..., :3]


def refresh_bands(gaps):
    # Fixed-mode 75 Hz gives 13.333 ms per nominal refresh. A 2 ms band
    # distinguishes the expected 2- and 3-refresh periods without rounding
    # distant observations into either band.
    period = 1000/75
    nearest = np.rint(gaps/period).astype(int)
    nearest[abs(gaps-nearest*period)>2] = 0
    pairs = zip(nearest, nearest[1:])
    return {'countsWithin2Ms': {str(i): int(np.count_nonzero(nearest == i)) for i in range(6)},
            'otherMultiplesAbove5': int(np.count_nonzero(nearest > 5)),
            'adjacentTwoThreeOrThreeTwo': sum({a, b} == {2, 3} for a, b in pairs)}


def right_timing(run, clock, phases):
    times, images = crop(run, 'right', 'pr', (1080, 128), clock, phases)
    changed = np.array([not np.array_equal(a, b) for a, b in zip(images, images[1:])])
    image_times = times[1:][changed]
    # Ignore gaps that touch a deliberately held anchor on the repeated path.
    # Pad the hold by 50 ms to allow the browser/compositor pipeline delay.
    allowed = np.ones(len(image_times)-1, dtype=bool)
    for cycle in range(int(times[0]//8000), int(times[-1]//8000)+1):
        for first, last in ((381, 393), (960-393, 960-381)):
            lo, hi = cycle*8000+first*1000/120-50, cycle*8000+last*1000/120+50
            allowed &= (image_times[1:] < lo) | (image_times[:-1] > hi)
    gaps = np.diff(image_times)[allowed]
    return {'allDesktopUpdates': refresh_bands(np.diff(times)), 'changedCrops': int(changed.sum()),
            'nonHoldChanges': distribution(gaps), 'nonHoldChangeBands': refresh_bands(gaps),
            'nonHoldIntervalsMs': gaps.tolist()}


def render_input(run, rate):
    result = read(run / 'r34-run.json')
    manifest = read(run / 'r34-preparation.json')
    assert result['exitCode'] == 0 and manifest['targetFps'] == rate
    assert digest(run / 'dist' / BUNDLE) == manifest['bundleSHA256']
    assert digest(run / 'host/TheReachDeveloper.exe') == result['hostSHA256'].lower() == manifest['hostSHA256']
    metrics = run / 'metrics'
    env = read(metrics / 'r31-environment.json')
    end = read(metrics / 'r31-end.json')
    prior = read(R33 / 'metrics/r31-environment.json')
    fields = ('Name', 'Bounds', 'IsPrimary', 'DpiX', 'DpiY', 'mode')
    assert all(env[k] == prior[k] for k in ('layout', 'fixtureId', 'runtime'))
    assert [{k: d[k] for k in fields} for d in env['displays']] == [{k: d[k] for k in fields} for d in prior['displays']]
    assert {d['Name']: d['mode'] for d in end['displays']} == {d['Name']: d['mode'] for d in env['displays']}
    raw = read(metrics / 'r31-live.json')
    assert len(raw) == 3 and all(row['targetFps'] == rate and row['observeMs'] == manifest['observeMs'] for row in raw)
    for row in raw:
        assert all(f['seq'] == (f['sequence'] - 3*rate)*(120//rate) for f in row['frames'])
        if row['display'] == 'primary':
            assert all(f['sequence'] == int((f['callbackUtc']-env['epoch'])*rate/1000) for f in row['frames'])
    return manifest, env, end, raw, result


def arm(group, rate):
    parent = group / str(rate)
    run, = parent.glob('run-*')
    manifest, env, end, raw, result = render_input(run, rate)
    motion_lo = env['epoch'] + manifest['warmMs']
    early = manifest['captureAfterMs'] < 30_000
    phases = {'steady': (motion_lo+30_000, motion_lo+330_000) if early else (motion_lo, motion_lo+300_000),
              'common270': (motion_lo+30_000, motion_lo+300_000)}
    capture_run = run
    capture_manifest, capture_env, capture_raw = manifest, env, raw
    if result['desktopExitCode'] != 0:
        assert rate == 60
        capture_run, = (group / 'visual-60').glob('run-*')
        capture_manifest, capture_env, _, capture_raw, replay = render_input(capture_run, rate)
        assert replay['desktopExitCode'] == 0 and capture_manifest['observeMs'] == 28_000
    clock, = read_table(capture_run / 'desktop/dxgi-clock.csv')
    capture = capture_phase(capture_env, capture_manifest, clock)
    capture_timeline = {'capture': capture, 'motionStart': capture_env['epoch']+capture_manifest['warmMs']}
    if capture_run == run:
        phases['capture'] = capture
    prior_stills = {(r['pose'], r['display']): r for r in read(R33 / 'metrics/r31-stills.json')}
    parity = {}
    for row in read(run / 'metrics/r31-stills.json'):
        key = (row['pose'], row['display'])
        assert row['stateKey'] == prior_stills[key]['stateKey']
        parity['/'.join(key)] = compare(pixels(row), pixels(prior_stills[key]))
    assert len(parity) == 9
    cadence = software(raw, phases)
    for label, (lo, hi) in phases.items():
        for row in raw:
            times = [f['returned'] for f in row['frames'] if lo <= f['callbackUtc'] < hi]
            cadence[label][row['display']]['gapsAtLeast1p5TargetPeriods'] = int(np.count_nonzero(np.diff(times) >= 1500/rate))
    if capture_run != run:
        cadence['capture'] = software(capture_raw, {'capture': capture})['capture']
    report = {'run': str(run), 'captureRun': str(capture_run), 'targetFps': rate, 'phasesUnixMs': phases,
              'captureTimelineUnixMs': capture_timeline,
              'idleTail': idle_stats(parent / 'idle.csv'), 'software': cadence,
              'gpuLoad': gpu_load(run, env, end, phases, plot=(f'R34 candidate B at {rate} FPS', 'r34-gpu-load.png')),
              'rightTiming': right_timing(capture_run, clock, capture_timeline), 'nativeParity': parity,
              'nativeGatePassed': all(not r['pixelsOverOneUnit'] for r in parity.values()),
              'desktop': desktop_review(capture_run, clock)}
    return report, (capture_run, clock, capture_timeline)


def paired_review(group, sources):
    results = {}
    for stem, a, b, dims in (('lp', 'left', 'primary', (360, 256)), ('pr', 'primary', 'right', (1080, 128))):
        h, w = dims
        # Find the same seven seconds of a full eight-second trajectory.
        available = [(p['capture'][0]-p['motionStart'], p['capture'][1]-p['motionStart']) for _, _, p in sources]
        ranges = ((cycle*8000+750, cycle*8000+7750) for cycle in range(42))
        lo, hi = next((lo, hi) for lo, hi in ranges if all(a+50 <= lo and hi+50 <= b for a, b in available))
        grid = np.arange(lo, hi, 1000/60)
        streams = [[crop(run, n, stem, dims, clock, phases) for n in (a, b)] for run, clock, phases in sources]
        cursors = [[np.searchsorted(times, grid, side='right')-1 for times, _ in arm] for arm in streams]
        for arm, cursors_for_arm in zip(streams, cursors):
            assert all(i.min() >= 0 and times[-1] >= grid[-1] for (times, _), i in zip(arm, cursors_for_arm))
        video = cv2.VideoWriter(str(group / f'{stem}-matched-motion.webm'), cv2.VideoWriter_fourcc(*'VP90'), 60,
                                (w*4, h+28))
        if not video.isOpened():
            raise ValueError('Cannot create matched join video')
        overview = Image.new('RGB', (w*4, (h+28)*3))
        cycle_start = lo-750
        selected = {int(np.argmin(abs(grid-(cycle_start+t)))): i for i, t in enumerate((2000, 3200, 4000))}
        changes = [[], []]
        lasts = [None, None]
        try:
            for tick, t in enumerate(grid):
                tiles = [np.concatenate([image[i[tick]] for (_, image), i in zip(streams[j], cursors[j])], axis=1)
                         for j in range(2)]
                for j, image in enumerate(tiles):
                    if lasts[j] is not None:
                        changes[j].append(float(np.mean(cv2.absdiff(image, lasts[j]))))
                    lasts[j] = image
                card = np.zeros((h+28,w*4,3), dtype=np.uint8)
                card[28:] = np.concatenate(tiles, axis=1)
                for j, rate in enumerate(RATES):
                    cv2.putText(card, f'{rate} FPS  |  {(t-cycle_start)/1000:.3f}s', (7+j*w*2, 18),
                                cv2.FONT_HERSHEY_SIMPLEX, .45, (240,240,240), 1, cv2.LINE_AA)
                video.write(card)
                if tick in selected:
                    overview.paste(Image.fromarray(card[..., ::-1]), (0, selected[tick]*(h+28)))
        finally:
            video.release()
        overview.save(group / f'{stem}-matched-review.png')
        results[stem] = {str(rate): {'adjacentCropDelta': distribution(change),
                                     'nonzeroCropDelta': distribution([d for d in change if d > 0]),
                                     'identicalAdjacent': change.count(0)} for rate, change in zip(RATES, changes)}
    return results


def main(group):
    results, sources = {}, []
    for rate in RATES:
        results[str(rate)], source = arm(group, rate)
        sources.append(source)
    results['matchedReview'] = paired_review(group, sources)
    fig, ax = plt.subplots(figsize=(8, 3.4), layout='constrained')
    for rate, color in ((60, '#17637b'), (30, '#b85721')):
        gaps = results[str(rate)]['rightTiming']['nonHoldIntervalsMs']
        ax.hist(gaps, bins=np.arange(0, 81, 1.25), weights=np.full(len(gaps), 100/len(gaps)),
                histtype='step', lw=1.8, color=color, label=f'{rate} FPS target')
    for refreshes in (2, 3):
        ax.axvline(refreshes*1000/75, lw=1, linestyle=':', color='#555555')
    ax.set(xlabel='Interval between right desktop crop changes (ms)', ylabel='Share of intervals (%)',
           title='Right output, 75 Hz mode\nDotted lines mark two and three nominal refresh periods')
    ax.legend(frameon=False)
    fig.savefig(group / 'right-crop-timing.png', dpi=150)
    plt.close(fig)
    with (group / 'r34-analysis.json').open('x', encoding='utf-8') as f:
        json.dump(results, f, indent=2)


if __name__ == '__main__':
    main(Path(sys.argv[1]))
