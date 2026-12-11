"""Assemble the Phase 04C-2 review package from isolated headless captures."""
import hashlib
import json
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


root = Path(__file__).resolve().parents[2]
stage = root / 'artifacts/v17-remediation04-stage04c-2'
package = root / 'development/remediation04-stage04c-2'
visual, numeric = package / 'visual-review', package / 'numeric'
for folder in (visual, numeric):
    folder.mkdir(parents=True, exist_ok=True)

titles = {
    'penguin-egg': 'Penguin and Egg', 'snr0509': 'SNR 0509-67.5', 'r-aquarii': 'R Aquarii',
    'magellanic-stream': 'Magellanic Stream', 'spaghetti': 'Spaghetti Nebula', 'fleming1': 'Fleming 1',
    'sn1006': 'SN 1006', 'ngc4622': 'NGC 4622', 'virgo-bridge': 'Virgo H-alpha Bridge', 'ck-vul': 'CK Vulpeculae',
}
heading, caption = ImageFont.truetype('arialbd.ttf', 29), ImageFont.truetype('arial.ttf', 17)


def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def write(path, data):
    path.write_text(json.dumps(data, indent=2) + '\n', encoding='utf-8')


def run(label, tag='first'):
    folder = stage / 'review' / f'{label}-tag-{tag}'
    data = read(folder / 'record.json')
    assert not data['errors'], (label, data['errors'])
    return folder, data, {frame['name']: frame for frame in data['captures']}


def still(folder, frame, size):
    with Image.open(folder / frame['file']) as image:
        return image.convert('RGB').resize(size, Image.Resampling.LANCZOS)


browser = {}
for slug, title in titles.items():
    mode = 'catalogue' if slug == 'r-aquarii' else 'chronology'
    suffix = '-hip-117054' if slug == 'r-aquarii' else ''
    label = f'{mode}-{slug}-outbound-r2-b360{suffix}'
    candidate_tag = 'card-clear' if (stage / 'review' / f'{label}-tag-card-clear/record.json').is_file() else 'first'
    historical = run(f'catalogue-{slug}-outbound-r1-b360{suffix}') if suffix else run(f'baseline-{slug}-outbound-r1-b360')
    candidate = run(label, candidate_tag)
    maximum = run(f'endpoint-{slug}-inbound-r2-b3600', candidate_tag)
    frames = candidate[2]
    assert frames['demo-final']['state']['cardOpacity'] == frames['join-after']['state']['cardOpacity'] == 1, slug
    assert 'View\nReconstructed' in frames['join-after']['state']['card'], slug
    assert 'View\nReconstructed' not in historical[2]['dwell-view']['state']['card'], slug
    assert frames['dwell-final']['state']['cardOpacity'] < .04 and frames['departure-0s']['state']['cardHidden'], slug
    endpoint = maximum[2]['dwell-final']['state']
    assert endpoint['phase']['kind'] == 'dwell' and endpoint['recipe'].endswith('@2'), slug
    assert abs(endpoint['phase']['duration'] - endpoint['phase']['elapsed'] - .1) < .005, slug

    tiles = [(historical, 'demo-view', 'R1 demonstration'), (historical, 'dwell-view', 'R1 held view'),
             (candidate, 'demo-view', 'R2 demonstration'), (candidate, 'demo-final', 'R2 demonstration end'),
             (candidate, 'join-after', 'R2 dwell entry'), (candidate, 'dwell-view', 'R2 observation camera'),
             (candidate, 'dwell-final', 'R2 dwell end'), (candidate, 'departure-0s', 'R2 departure entry'),
             (maximum, 'dwell-final', 'R2 inbound one-hour endpoint')]
    w, h, gap, top, label_h = 426, 240, 12, 78, 28
    board = Image.new('RGB', (3 * w + 4 * gap, top + 3 * (h + label_h + gap)), (13, 18, 26))
    draw = ImageDraw.Draw(board)
    draw.text((gap, 12), title, font=heading, fill='white')
    draw.text((gap, 50), 'Historical and candidate views | Times measured from visit start', font=caption, fill=(169, 186, 206))
    for i, ((folder, _, captures), name, label) in enumerate(tiles):
        frame = captures[name]
        x, y = gap + i % 3 * (w + gap), top + i // 3 * (h + label_h + gap)
        board.paste(still(folder, frame, (w, h)), (x, y))
        draw.text((x, y + h + 5), f'{label} ({frame["visitSeconds"]:.1f} s)', font=caption, fill='white')
    board.save(visual / f'{slug}-board.jpg', quality=92, optimize=True)
    browser[slug] = {'runs': [{key: data[key] for key in ('label', 'dist', 'captures', 'encounterReadiness')}
                              for _, data, _ in (historical, candidate, maximum)]}
    if slug in ('penguin-egg', 'spaghetti'):
        folder, data, captures = run(f'motion-{slug}-outbound-r2-b360-seek-at-clip-start', 'motion')
        assert data['clip']['deterministic'] and len(captures) == 26
        pictures = [still(folder, frame, (800, 450)) for frame in captures.values()]
        pictures[0].save(visual / f'{slug}-motion.webp', save_all=True, append_images=pictures[1:],
                         duration=180, loop=1, quality=85, method=4)
        browser[slug]['clip'] = {'dist': data['dist'], 'firstVisitSeconds': data['captures'][0]['visitSeconds'],
                                 'frames': len(pictures), 'visitStepSeconds': 10, 'frameDurationMs': 180}

catalogue = []
for direction in ('outbound', 'inbound'):
    for revision in (1, 2):
        _, data, frames = run(f'catalogue-r-aquarii-{direction}-r{revision}-b360-hip-117054')
        for frame in frames.values():
            if frame['state']['phase']['kind'] in ('demonstration', 'dwell') or frame['name'] == 'departure-0s':
                assert frame['catalogue']['second'] and frame['catalogue']['opacity'] == 0, (direction, revision, frame['name'])
        catalogue.append({'direction': direction, 'revision': revision, 'dist': data['dist'], 'source': data['catalogueSource'],
                          'samples': [{'name': frame['name'], 'phase': frame['state']['phase']['kind'], **frame['catalogue']}
                                      for frame in frames.values()]})

cold_label = 'coldrestore-magellanic-stream-inbound-r2-b360-at-dwell-view'
cold_tag = 'card-clear' if (stage / 'review' / f'{cold_label}-tag-card-clear/record.json').is_file() else 'first'
_, restore, _ = run(cold_label, cold_tag)
before, after = (frame['state'] for frame in restore['captures'])
assert before['recipe'] == after['recipe'] == 'l-v16-magellanic-stream@2'
assert before['phase']['kind'] == after['phase']['kind'] == 'dwell'
assert 0 <= after['subjectSeconds'] - before['subjectSeconds'] < 2
assert before['cardOpacity'] == after['cardOpacity'] == 1
write(numeric / 'browser-review.json', {'encounters': browser, 'coldRestore': restore})
write(numeric / 'catalogue-probe.json', catalogue)


def sha(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def source(repo, prefix=''):
    status = subprocess.check_output(['git', '-C', repo, 'status', '--porcelain=v1', '--untracked-files=all'], text=True)
    return {row[3:]: sha(repo / row[3:]) for row in status.splitlines() if row[3:].startswith(prefix)}


bundles = {}
for name in ('app/dist', 'app-final/dist', 'production', 'production-final', 'recipe-host/dist'):
    bundle = stage / name
    if not bundle.is_dir():
        continue
    files = {path.relative_to(bundle).as_posix(): sha(path) for path in sorted(bundle.rglob('*')) if path.is_file()}
    assert 'index.html' in files
    manifest = stage / f'{name.replace("/", "-")}-sha256.json'
    write(manifest, files)
    bundles[name] = {'files': len(files), 'manifestSha256': sha(manifest),
                     'entry': {path: digest for path, digest in files.items() if path.startswith('assets/index-') and path.endswith('.js')}}
review_bundle = 'app-final/dist' if 'app-final/dist' in bundles else 'app/dist'
assert bundles[review_bundle]['manifestSha256'] == bundles['recipe-host/dist']['manifestSha256']
write(numeric / 'provenance.json', {'initialUniverseSource': read(stage / 'initial-source-sha256.json'),
                                   'universeSource': source(root.parent / 'Universe'),
                                   'hostTooling': source(root, 'DeveloperTools/'), 'bundles': bundles})
