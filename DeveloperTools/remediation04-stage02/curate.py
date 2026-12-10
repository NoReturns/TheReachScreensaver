"""Stage 02 evidence curation: compact summaries from artifacts/v17-remediation04-stage02 into
development/remediation04-stage02, plus a SHA-256 receipt. Read-only on artifacts; rerunnable.
Usage (from the Screensaver root): python DeveloperTools/remediation04-stage02/curate.py
"""
import glob
import hashlib
import json
import os
import shutil
import statistics
import subprocess
from datetime import datetime, timezone

from PIL import Image, ImageChops, ImageDraw

ROOT = os.getcwd()
ART = os.path.join(ROOT, 'artifacts', 'v17-remediation04-stage02')
OUT = os.path.join(ROOT, 'development', 'remediation04-stage02')
UNIVERSE = os.path.normpath(os.path.join(ROOT, '..', 'Universe'))


def write(rel, data):
    path = os.path.join(OUT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(data, f, indent=1)
        f.write('\n')


def triples(flat):
    return [flat[i:i + 3] for i in range(0, len(flat), 3)]


def pct(values, q):
    if not values:
        return None
    ordered = sorted(values)
    return round(ordered[min(len(ordered) - 1, int(q * len(ordered)))], 1)


def run_summary(path):
    r = json.load(open(path, encoding='utf-8'))
    if not isinstance(r, dict) or 'frames' not in r:
        return None  # trials-summary.json and other derived files
    frames = triples(r.get('frames') or [])
    first = frames[0][0] if frames else 0
    first_ms = round(frames[1][0] - frames[0][0], 1) if len(frames) > 1 else None
    steady = [frames[i + 1][0] - frames[i][0] for i in range(len(frames) - 1) if frames[i][0] > first + 1000]
    windows = {}
    for name, w in ((r.get('summary') or {}).get('windowed') or {}).items():
        iv = w.get('intervals') or {}
        windows[name] = {'intervals': {k: iv.get(k) for k in ('n', 'mean', 'p95', 'p99', 'max')},
                         'gpu': w.get('gpu'), 'draws': w.get('draws')}
    readiness = {x['subject']: {'milestones': {k: round(v) for k, v in x['milestones'].items()}, 'notes': x.get('notes')}
                 for x in (r.get('readiness') or [])}
    return {
        'file': os.path.relpath(path, ART).replace('\\', '/'), 'build': r.get('build'), 'trial': r.get('trial'),
        'cold': r.get('cold'), 'size': r.get('size'), 'firstFrameMs': first_ms,
        'steady': {'n': len(steady), 'mean': round(statistics.fmean(steady), 2) if steady else None,
                   'p95': pct(steady, .95), 'p99': pct(steady, .99), 'max': pct(steady, 1),
                   'over50': sum(1 for x in steady if x > 50)},
        'slowCalls': [{'atMs': round(s['at'] - first), 'ms': s['ms'], 'call': s.get('name'), 'detail': (s.get('detail') or '').strip()[:40]}
                      for s in r.get('slow') or [] if s['ms'] > 20],
        'windows': windows, 'readiness': readiness, 'errors': len(r.get('errors') or []),
    }


def perf():
    groups = {}
    for d in sorted(glob.glob(os.path.join(ART, 'perf', '*'))):
        if not os.path.isdir(d):
            continue
        runs = [x for x in (run_summary(f) for f in sorted(glob.glob(os.path.join(d, '*.json')))) if x]
        if runs:
            groups[os.path.basename(d)] = runs
    write('performance/app-runs-summary.json', groups)
    lens = os.path.join(ART, 'perf', 'lens-summary-dev7.json')
    if os.path.exists(lens):
        shutil.copyfile(lens, os.path.join(OUT, 'performance', 'lens-summary-dev7.json'))
    return groups


def panorama():
    out = {}
    for f in sorted(glob.glob(os.path.join(ART, 'panorama', '*', '*.json'))):
        r = json.load(open(f, encoding='utf-8'))
        pages = []
        for p in r.get('pages') or []:
            # Stored by panorama-perf.mjs; runs before the dev9 fix stored a flat-array length and no valid intervals.
            fixed = 'over50' in p
            pages.append({'index': p['index'], 'primary': p['primary'], 'frames': p.get('frames') if fixed else p.get('frames', 0) // 3,
                          'intervals': {k: p.get(k) for k in ('mean', 'p95', 'p99', 'max', 'over50')} if fixed else None,
                          'timeOrigin': p.get('timeOrigin'), 'status': p.get('status'),
                          'slowOver50': [(round(s['at']), s['ms']) for s in p.get('slow') or [] if s['ms'] > 50],
                          'readiness': {x['subject']: {k: round(v) for k, v in x['milestones'].items()}
                                        for x in p.get('readiness') or []}})
        out[os.path.relpath(f, ART).replace('\\', '/')] = {'pages': pages, 'memory': r.get('memory')}
    for f in glob.glob(os.path.join(ART, 'panorama', 'buffer-census-*.json')):
        out[os.path.relpath(f, ART).replace('\\', '/')] = json.load(open(f, encoding='utf-8'))
    write('panorama/panorama-summary.json', out)


def transitions(trace):
    """Keep only uploads that change a uniform's value (the raw trace repeats every upload)."""
    last, kept = {}, []
    for at, name, value in trace:
        if name == 'uHideIndex':
            continue  # alternates per star pass; its value set is reported separately
        if last.get(name, object()) != value:
            kept.append([round(at), name, value])
            last[name] = value
    return kept


def red_rectangle():
    out = {}
    for f in sorted(glob.glob(os.path.join(ART, 'perf', 'redrect-*', '*.json'))):
        r = json.load(open(f, encoding='utf-8'))
        trace = next((e['value'] for e in r['log'] if e.get('eval') == 'window.__s2uniforms'), None)
        marks = r.get('marks') or {}
        out[os.path.relpath(f, ART).replace('\\', '/')] = {
            'build': r['build'], 'marks': {k: round(v) for k, v in marks.items()},
            'secondIndexValues': sorted({v for _, n, v in trace or [] if n == 'uReachSecondIndex'}),
            'targetIndexValues': sorted({v for _, n, v in trace or [] if n == 'uReachTargetIndex'}),
            'hideIndexValues': sorted({v for _, n, v in trace or [] if n == 'uHideIndex'}),
            'transitions': transitions(trace or [])}
    write('numeric/red-rectangle-uniform-traces.json', out)
    for name in ('redrect-outbound-40s-dev7.png', 'redrect-inbound-40s-dev7.png', 'redrect-outbound-waist-zoom.png', 'redrect-hold-spot.png'):
        src = os.path.join(ART, 'boards', name)
        if os.path.exists(src):
            shutil.copyfile(src, os.path.join(OUT, 'boards', name))


def pulsar_and_ambient():
    for sub in ('pulsar-perf-d3d11-1280x720', 'pulsar-perf-d3d11-2560x1440', 'pulsar-images-d3d11',
                'ambient-multi-d3d11-1280x720', 'ambient-multi-d3d11-2560x1440', 'ambient-images-d3d11'):
        for name in ('report.json', 'pixel-compare.json'):
            src = os.path.join(ART, 'captures', sub, name)
            if os.path.exists(src):
                shutil.copyfile(src, os.path.join(OUT, 'numeric', f'{sub}-{name}'))
    # Matched pulsar board: baseline | candidate | amplified difference (x16), first frame per case.
    cases = sorted({os.path.basename(p).rsplit('-baseline-', 1)[0]
                    for p in glob.glob(os.path.join(ART, 'captures', 'pulsar-images-d3d11', '*-baseline-0000.png'))})
    rows = []
    for case in cases:
        a = Image.open(os.path.join(ART, 'captures', 'pulsar-images-d3d11', f'{case}-baseline-0000.png')).convert('RGB')
        b = Image.open(os.path.join(ART, 'captures', 'pulsar-images-d3d11', f'{case}-candidate-0000.png')).convert('RGB')
        diff = ImageChops.difference(a, b).point(lambda v: min(255, v * 16))
        w, h = 320, round(a.height * 320 / a.width)
        row = Image.new('RGB', (w * 3, h + 18), 'black')
        for i, im in enumerate((a, b, diff)):
            row.paste(im.resize((w, h)), (w * i, 18))
        ImageDraw.Draw(row).text((4, 3), f'{case}: baseline | candidate | |diff| x16', fill='white')
        rows.append(row)
    if rows:
        board = Image.new('RGB', (rows[0].width, sum(r.height for r in rows)), 'black')
        y = 0
        for r in rows:
            board.paste(r, (0, y))
            y += r.height
        board.save(os.path.join(OUT, 'boards', 'pulsar-matched-board.png'), optimize=True)


def git(repo, *args, strip=True):
    out = subprocess.run(['git', '-C', repo, *args], capture_output=True, text=True, encoding='utf-8').stdout
    return out.strip() if strip else out


def receipt():
    files = {}
    for dirpath, _, names in os.walk(OUT):
        for n in sorted(names):
            if n == 'stage02-receipt.json':
                continue
            p = os.path.join(dirpath, n)
            files[os.path.relpath(p, OUT).replace('\\', '/')] = hashlib.sha256(open(p, 'rb').read()).hexdigest()
    universe_files = {}
    # Porcelain lines start with a status column that may be a space: never strip them.
    for rel in git(UNIVERSE, 'status', '--porcelain', strip=False).splitlines():
        path = rel[3:]
        full = os.path.join(UNIVERSE, path)
        if os.path.isfile(full):
            universe_files[path] = {'status': rel[:2].strip(), 'sha256': hashlib.sha256(open(full, 'rb').read()).hexdigest()}
    # Stage 02 changes relative to the Stage 01 close (9819c91), committed or not: working-tree bytes
    # and the Git blob id, so the fingerprints survive the local commit.
    changed = {}
    for path in git(UNIVERSE, 'diff', '--name-only', '9819c91').splitlines() + \
            git(UNIVERSE, 'ls-files', '--others', '--exclude-standard').splitlines():
        full = os.path.join(UNIVERSE, path)
        if os.path.isfile(full):
            changed[path] = {'sha256': hashlib.sha256(open(full, 'rb').read()).hexdigest(),
                             'blob': git(UNIVERSE, 'hash-object', path)}
    builds = {}
    for b in ('baseline', 'candidate', 'prem13', 'nosupp'):
        idx = os.path.join(ART, f'app-{b}', 'dist', 'index.html')
        if os.path.exists(idx):
            builds[b] = hashlib.sha256(open(idx, 'rb').read()).hexdigest()
    write('stage02-receipt.json', {
        'createdUtc': datetime.now(timezone.utc).isoformat(timespec='seconds'),
        'universe': {'head': git(UNIVERSE, 'rev-parse', 'HEAD'), 'branch': git(UNIVERSE, 'branch', '--show-current'),
                     'uncommitted': universe_files, 'stage01Base': '9819c91e2d6d90ec42dfb97932d8fc9f163dc8ae',
                     'changedSinceStage01': changed, 'diffStat': git(UNIVERSE, 'diff', '--stat', '9819c91').splitlines()[-1:]},
        'screensaver': {'head': git(ROOT, 'rev-parse', 'HEAD'), 'branch': git(ROOT, 'branch', '--show-current')},
        'buildIndexSha256': builds, 'evidence': files})


if __name__ == '__main__':
    for sub in ('performance', 'panorama', 'numeric', 'boards'):
        os.makedirs(os.path.join(OUT, sub), exist_ok=True)
    perf()
    panorama()
    red_rectangle()
    pulsar_and_ambient()
    receipt()
    print('curated', OUT)
