"""Summarize R33 software cadence, GPU load, and desktop join captures."""
import csv
from datetime import datetime
import json
from pathlib import Path
import re
import sys

import cv2
import matplotlib.pyplot as plt
import numpy as np
from PIL import Image, ImageDraw

from r30_analyze import lines, read, stats
from r31_analyze import DISPLAYS, STEP, pose
from r32_analyze import compare, pixels
from r33_prepare import R32, BUNDLE
from r28_prepare import digest


def distribution(values):
    values = np.asarray(values, dtype=float)
    return stats(values) | ({'p99': float(np.percentile(values, 99))} if values.size else {})


def interval_summary(times):
    gaps = np.diff(times)
    assert np.all(gaps > 0)
    return distribution(gaps) | {'gapsAtLeast25Ms': int(np.count_nonzero(gaps >= 25)),
                                 'gapsAtLeast33Ms': int(np.count_nonzero(gaps >= 33))}


def software(raw, phases):
    reports = {r['display']: r for r in raw}
    motion_start = reports['primary']['epoch'] + reports['primary']['warmMs']
    main_frames = {r['sequence']: r for r in reports['primary']['frames']}
    assert len({r['initialKey'] for r in raw}) == 1
    for name, r in reports.items():
        assert r['phase'] == 'done' and r['arm'] == 'candidate'
        assert not r['contextLost'] and r['glError'] == 0
        assert r['s3Checks'] == (1 if name == 'left' else 0)
        assert r['warmFrames'] and all(b['sequence'] > a['sequence'] for a, b in zip(r['frames'], r['frames'][1:]))
        assert all(abs(f['yaw'] - pose(f['seq'] % 960)) < 1e-9 and f['returned'] >= f['start'] for f in r['frames'])
        assert all(all(f[k] == main_frames[f['sequence']][k] for k in ('seq', 'yaw', 'published', 'poseCallback'))
                   for f in r['frames'])

    results = {}
    for label, (lo, hi) in phases.items():
        selected = {n: [f for f in r['frames'] if lo <= f['callbackUtc'] < hi] for n, r in reports.items()}
        phase = {}
        for n, frames in selected.items():
            r = reports[n]
            callbacks = [t for t in r['callbacks'] if lo <= t < hi]
            indexes = {i for i, f in enumerate(r['frames']) if lo <= f['callbackUtc'] < hi}
            gpu = [g['gpuMs'] for g in r['gpu'] if g['frame'] in indexes and g['gpuMs'] and not r['disjoint']]
            skipped = frames[-1]['sequence'] - frames[0]['sequence'] + 1 - len(frames)
            phase[n] = {'callbacks': len(callbacks), 'frames': len(frames), 'fps': len(frames)*1000/(hi-lo),
                        'returnMs': interval_summary([f['returned'] for f in frames]),
                        'drawWallMs': distribution([f['returned']-f['start'] for f in frames]),
                        'skippedSequences': skipped, 'exactAnchorFrames': sum(f['yaw'] == 6.815 for f in frames),
                        'gpuMs': distribution(gpu), 'disjoint': r['disjoint'], 'gpuUnresolved': len(r['unresolved']),
                        'gpuSkipped': r['skipped']}
        times = {n: [f['returned'] for f in frames] for n, frames in selected.items()}
        first_tick = np.ceil((max(t[0] for t in times.values()) - motion_start) / STEP)
        last_tick = np.floor((min(t[-1] for t in times.values()) - motion_start) / STEP)
        grid = motion_start + STEP * np.arange(first_tick, last_tick+1)
        poses = {n: np.array([f['seq'] for f in frames])[np.searchsorted(times[n], grid, side='right')-1]
                 for n, frames in selected.items()}
        phase['poseGapMs'] = {f'{a}-{b}': distribution(abs(poses[a]-poses[b])*STEP)
                              for a, b in (('left', 'primary'), ('primary', 'right'))}
        results[label] = phase
    if 'steady' in phases:
        results['steadyLeftByMinute'] = []
        for i in range(5):
            lo = phases['steady'][0] + i*60_000
            samples = [f['returned'] for f in reports['left']['frames'] if lo <= f['callbackUtc'] < lo+60_000]
            results['steadyLeftByMinute'].append(interval_summary(samples))
    return results


def gpu_load(run, env, end, phases, *, plot=None):
    pids = {env['hostPid'], *(p['pid'] for item in (env, end) for p in item['processes'])}
    mem = []
    counter_errors = []
    for row in lines(run / 'memory.jsonl'):
        t = datetime.fromisoformat(row['utc']).timestamp()*1000
        if 'counterError' in row:
            counter_errors.append(t)
        found = []
        for counter in row.get('counters', []):
            match = re.search(r'pid_(\d+)_', counter['path'], re.I)
            if match and int(match[1]) in pids:
                found.append(counter['value']/2**20)
        if found:
            mem.append((t, sum(found)))

    adapter = []
    with (run / 'nvidia.csv').open(newline='') as f:
        data = csv.reader(f, skipinitialspace=True)
        header = next(data)
        assert len(header) == 7 and header[0] == 'timestamp'
        for stamp, card, driver, util, power, temp, vram in data:
            ts = datetime.strptime(stamp, '%Y/%m/%d %H:%M:%S.%f').timestamp()*1000
            adapter.append((ts, float(util), float(power), float(temp), float(vram)))
    summary = {'gpu': card, 'driver': driver, 'processIds': sorted(pids), 'counterErrorTimestamps': counter_errors}
    for label, (lo, hi) in phases.items():
        subset = [r[1:] for r in adapter if lo <= r[0] < hi]
        metrics = ('utilPct', 'powerW', 'tempC', 'adapterVramMiB')
        summary[label] = {k: distribution([row[i] for row in subset]) for i, k in enumerate(metrics)}
        summary[label]['hostAndWebViewDedicatedMiB'] = distribution([v for t, v in mem if lo <= t < hi])
    steady = phases['steady']
    summary['steadyMinuteMedians'] = []
    for i in range(5):
        lo, hi = steady[0]+i*60_000, steady[0]+(i+1)*60_000
        sample = [r[1:] for r in adapter if lo <= r[0] < hi]
        summary['steadyMinuteMedians'].append(dict(zip(metrics, np.median(sample, axis=0).tolist())))
    if plot is None:
        plot = ('R33 candidate B under sustained motion', 'r33-gpu-load.png')
    plot_load(run, adapter, mem, phases, *plot)
    return summary


def plot_load(run, adapter, mem, phases, title, filename):
    start = phases['steady'][0]
    capture = [(t-start)/1000 for t in phases['capture']] if 'capture' in phases else None
    lo = min(window[0] for window in phases.values())
    hi = max(window[1] for window in phases.values())
    data = np.array([row for row in adapter if lo <= row[0] < hi])
    time = (data[:, 0]-start)/1000
    fig, axes = plt.subplots(4, 1, figsize=(10, 6.2), sharex=True, layout='constrained')
    for i, (ax, label) in enumerate(zip(axes, ('GPU busy (%)', 'Board power (W)', 'GPU temperature (°C)', 'VRAM (MiB)')), 1):
        ax.plot(time, data[:, i], color='#165882', label='Adapter total' if i == 4 else None)
        if capture:
            ax.axvspan(*capture, color='#e9c58b', alpha=.38, lw=0)
        ax.set_ylabel(label)
        ax.grid(alpha=.2)
    process = [(t, v) for t, v in mem if lo <= t < hi]
    if process:
        t, memory = np.asarray(process).T
        axes[-1].plot((t-start)/1000, memory, color='#48653b', label='Host and WebView2')
        axes[-1].legend(loc='lower right', frameon=False, fontsize=8)
    axes[-1].set_xlabel('Seconds since sustained window start')
    fig.suptitle(f'{title}\nShaded interval shows desktop capture' if capture else title)
    fig.savefig(run / filename, dpi=150)
    plt.close(fig)


def read_table(path):
    with path.open(newline='') as f:
        return [{k: int(v) for k, v in row.items()} for row in csv.DictReader(f)]


def desktop_review(run, clock):
    folder = run / 'desktop'
    frequency = clock['frequency']
    origin, end = clock['startQpc'], clock['endQpc']
    updates = {}
    streams = {}
    for name in DISPLAYS:
        rows = read_table(folder / f'{name}.csv')
        t = np.array([r['presentQpc'] for r in rows], dtype=np.int64)
        assert np.all((t >= origin) & (t < end)) and np.all(np.diff(t) > 0)
        streams[name] = t
        counts = [r['accumulated'] for r in rows]
        updates[name] = {'updates': len(t), 'updatesPerSec': len(t)*frequency/(end-origin),
                         'updateMs': interval_summary((t-origin)*1000/frequency),
                         'coalescedAcquisitions': sum(n > 1 for n in counts),
                         'intermediateUpdatesNotCaptured': sum(max(0, n-1) for n in counts),
                         'captureLagMs': distribution([(r['acquiredQpc']-r['presentQpc'])*1000/frequency for r in rows])}

    for pair, a, b, h, w in (('lp', 'left', 'primary', 360, 256), ('pr', 'primary', 'right', 1080, 128)):
        sides = []
        for n in (a, b):
            s = folder / f'{pair}-{n}.bgra'
            assert s.stat().st_size == len(streams[n])*h*w*4
            sides.append(np.memmap(s, mode='r', dtype=np.uint8, shape=(len(streams[n]), h, w, 4)))
        first = max(streams[a][0], streams[b][0])
        last = min(streams[a][-1], streams[b][-1])
        clock_grid = np.arange(first, last, frequency/60)
        ia, ib = (np.searchsorted(streams[n], clock_grid, side='right') - 1 for n in (a, b))
        video = cv2.VideoWriter(str(run / f'{pair}-desktop-motion.webm'), cv2.VideoWriter_fourcc(*'VP90'), 60, (w*2, h))
        if not video.isOpened():
            raise ValueError('Cannot create motion review video')
        ma = np.array([.0722, .7152, .2126], dtype=np.float32)
        seam_rows = []
        change = []
        exact_repeats = 0
        previous = None
        try:
            for i, j in zip(ia, ib):
                frame = np.ascontiguousarray(np.concatenate((sides[0][i], sides[1][j]), axis=1)[..., :3])
                seam_rows.append(int(np.count_nonzero(abs((frame[:, w-1].astype(float)-frame[:, w]) @ ma) > 20)))
                if previous is not None:
                    diff = cv2.absdiff(previous, frame)
                    change.append(float(np.mean(diff)))
                    exact_repeats += int(not diff.any())
                previous = frame
                video.write(frame)
        finally:
            video.release()

        # Review immediately before and after the largest desktop-update gap and
        # at the largest frame-to-frame crop change. Keep the source crops intact.
        gap = max((float(np.max(np.diff(streams[n]))), n, int(np.argmax(np.diff(streams[n])))) for n in (a, b))
        pivot = streams[gap[1]][gap[2]+1]
        gap_frame = int(np.clip(np.searchsorted(clock_grid, pivot), 2, len(clock_grid)-2))
        peak_frame = int(np.clip(np.argmax(change)+1, 2, len(clock_grid)-2))
        sheet = Image.new('RGB', (w*8, (h+25)*2))
        marker = ImageDraw.Draw(sheet)
        for row, (center, label) in enumerate(((gap_frame, 'Longest acquired update gap'), (peak_frame, 'Largest successive image delta'))):
            for col, k in enumerate(range(center-2, center+2)):
                x, y = col*w*2, row*(h+25)
                marker.text((x+4,y+4), f'{label} {float(clock_grid[k]-origin)/frequency:.3f}s', fill='white')
                frame = np.concatenate((sides[0][ia[k]], sides[1][ib[k]]), axis=1)[..., [2, 1, 0]]
                sheet.paste(Image.fromarray(frame), (x,y+25))
        sheet.save(run / f'{pair}-desktop-review.png')
        updates[pair] = {'reviewFrames': len(clock_grid), 'exactAdjacentRepeats': exact_repeats,
                         'rowsAbove20Luma': distribution(seam_rows), 'frameMeanAbsDelta': distribution(change),
                         'maxGapWindowSec': float(pivot-origin)/frequency,
                         'maxChangeWindowSec': float(clock_grid[peak_frame]-origin)/frequency}
    return updates


def main(run):
    session = read(run / 'r33-run.json')
    assert session['exitCode'] == session['desktopExitCode'] == 0
    manifest = read(run / 'r33-preparation.json')
    assert digest(run / 'dist' / BUNDLE) == manifest['bundleSHA256']
    assert digest(run / 'host/TheReachDeveloper.exe') == session['hostSHA256'].lower()
    metrics = run / 'metrics'
    env = read(metrics / 'r31-environment.json')
    end = read(metrics / 'r31-end.json')
    reference, = (R32 / 'candidate').glob('run-*')
    r32_env = read(reference / 'metrics/r31-environment.json')
    assert all(env[k] == r32_env[k] for k in ('layout', 'fixtureId', 'runtime'))
    fields = ('Name', 'Bounds', 'IsPrimary', 'DpiX', 'DpiY', 'mode')
    assert [{k: d[k] for k in fields} for d in env['displays']] == [{k: d[k] for k in fields} for d in r32_env['displays']]
    assert {d['Name']: d['mode'] for d in end['displays']} == {d['Name']: d['mode'] for d in env['displays']}
    clock, = read_table(run / 'desktop/dxgi-clock.csv')
    filetime_ms = (clock['fileTimeUtc'] - 116444736000000000)/10_000
    capture_lo, capture_hi = (filetime_ms+(clock[k]-clock['clockQpc'])*1000/clock['frequency']
                              for k in ('startQpc', 'endQpc'))
    motion_lo = env['epoch'] + manifest['warmMs']
    assert motion_lo + 310_000 <= capture_lo < capture_hi <= motion_lo + manifest['observeMs']
    # The steady metrics use the first 300 motion seconds. Capture telemetry is
    # kept separate because duplicating surfaces can influence scheduling.
    phases = {'steady': (motion_lo, motion_lo+300_000), 'capture': (capture_lo, capture_hi)}
    raw = read(metrics / 'r31-live.json')
    assert all(r['observeMs'] == manifest['observeMs'] for r in raw)
    report = {'phasesUnixMs': phases, 'software': software(raw, phases),
              'gpuLoad': gpu_load(run, env, end, phases), 'desktop': desktop_review(run, clock)}
    prior = {(r['pose'], r['display']): r for r in read(reference / 'metrics/r31-stills.json')}
    parity = {}
    for r in read(metrics / 'r31-stills.json'):
        key = (r['pose'], r['display'])
        assert r['stateKey'] == prior[key]['stateKey']
        parity['/'.join(key)] = compare(pixels(r), pixels(prior[key]))
    assert len(parity) == 9
    report['nativeParity'] = parity
    report['nativeGatePassed'] = all(not row['pixelsOverOneUnit'] for row in parity.values())
    with (run / 'r33-analysis.json').open('x', encoding='utf-8') as f:
        json.dump(report, f, indent=2)


if __name__ == '__main__':
    main(Path(sys.argv[1]))
