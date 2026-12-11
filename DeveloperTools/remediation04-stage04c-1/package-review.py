"""Build the 04C-1 comparison boards and evidence from isolated headless records."""
import hashlib
import json
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


root = Path(__file__).resolve().parents[2]
stage = root / 'artifacts/v17-remediation04-stage04c-1'
review = stage / 'review'
package = root / 'development/remediation04-stage04c-1'
visual, numeric = package / 'visual-review', package / 'numeric'
for folder in (visual, numeric):
    folder.mkdir(parents=True, exist_ok=True)


def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def write(path, data):
    path.write_text(json.dumps(data, indent=2) + '\n', encoding='utf-8')


def run(label):
    folder = review / label
    record = read(folder / 'record.json')
    assert not record['errors'], (label, record['errors'])
    return folder, record, {frame['name']: frame for frame in record['captures']}


def still(folder, frame, size):
    with Image.open(folder / frame['file']) as image:
        return image.convert('RGB').resize(size, Image.Resampling.LANCZOS)


titles = {'guitar': 'Guitar Nebula', 'red-rectangle': 'Red Rectangle', 'mira': 'Mira and its ultraviolet wake',
          'taffy': 'Taffy Galaxies', '3c321': '3C 321'}
hips = {'mira': 10826, 'red-rectangle': 30089}
refined = {'mira', 'taffy'}
heading = ImageFont.truetype('arialbd.ttf', 29)
caption = ImageFont.truetype('arial.ttf', 17)
browser, duplicate = {}, {}
for slug, title in titles.items():
    tag = 'card-clear' if slug in refined else 'final'
    if slug in hips:
        hip = hips[slug]
        control = 'final-control' if slug == 'mira' else 'preflight'
        historical = run(f'catalogue-{slug}-outbound-r1-b360-hip-{hip}-tag-{control}')
        candidate = run(f'catalogue-{slug}-outbound-r2-b360-hip-{hip}-tag-{tag}')
        checks = [run(f'catalogue-{slug}-{direction}-r1-b360-hip-{hip}-tag-preflight')
                  for direction in ('outbound', 'inbound')]
        checks += [candidate, run(f'catalogue-{slug}-inbound-r2-b360-hip-{hip}-tag-final')]
        if slug == 'mira':
            checks.append(historical)
        duplicate[slug] = []
        for _, data, _ in checks:
            samples = [frame['catalogue'] for frame in data['captures']]
            masked = data['revision'] == 2 or slug == 'red-rectangle'
            assert len(samples) == 13
            for sample in samples:
                if masked:
                    assert sample['second'] and sample['opacity'] == 0 and not sample['projectedVisible']
                else:
                    assert not sample['second'] and sample['opacity'] == 1
                    assert sample['projectedVisible'] == (data['direction'] == 'outbound')
            duplicate[slug].append({key: data[key] for key in ('label', 'dist', 'catalogueSource', 'captures')})
    else:
        historical = run(f'baseline-{slug}-outbound-r1-b360-tag-final')
        candidate = run(f'chronology-{slug}-outbound-r2-b360-tag-{tag}')
    maximum = run(f'endpoint-{slug}-inbound-r2-b3600-tag-{tag}')
    frames = candidate[2]
    assert frames['demo-final']['state']['cardOpacity'] == frames['join-after']['state']['cardOpacity'] == 1
    assert 'View\nReconstructed' in frames['join-after']['state']['card']
    assert 'View\nReconstructed' not in historical[2]['demo-view']['state']['card']
    assert frames['departure-0s']['state']['cardHidden']
    assert frames['dwell-final']['state']['cardOpacity'] < .04
    endpoint = maximum[2]['dwell-final']['state']
    assert endpoint['phase']['kind'] == 'dwell' and endpoint['recipe'].endswith('@2')
    assert abs(endpoint['phase']['elapsed'] - endpoint['phase']['duration'] + .1) < .005

    tiles = [(historical, 'demo-view', 'R1 demonstration'), (historical, 'demo-final', 'R1 demonstration end'),
             (historical, 'dwell-view', 'R1 held view'), (candidate, 'demo-view', 'R2 demonstration'),
             (candidate, 'demo-final', 'R2 demonstration end'), (candidate, 'join-after', 'R2 dwell entry'),
             (candidate, 'dwell-view', 'R2 observation camera'), (candidate, 'departure-0s', 'R2 departure entry'),
             (maximum, 'dwell-final', 'R2 inbound one-hour endpoint')]
    w, h, gap, top, label_h = 426, 240, 12, 78, 28
    board = Image.new('RGB', (3 * w + 4 * gap, top + 3 * (h + label_h + gap)), (13, 18, 26))
    draw = ImageDraw.Draw(board)
    draw.text((gap, 12), title, font=heading, fill='white')
    draw.text((gap, 50), 'Historical and candidate views | Times measured from visit start',
              font=caption, fill=(169, 186, 206))
    for i, ((folder, _, captures), name, label) in enumerate(tiles):
        frame = captures[name]
        x, y = gap + i % 3 * (w + gap), top + i // 3 * (h + label_h + gap)
        board.paste(still(folder, frame, (w, h)), (x, y))
        draw.text((x, y + h + 5), f'{label} ({frame["visitSeconds"]:.1f} s)', font=caption, fill='white')
    board.save(visual / f'{slug}-board.jpg', quality=92, optimize=True)
    browser[slug] = {'runs': [{key: data[key] for key in ('label', 'dist', 'captures', 'encounterReadiness')}
                             for _, data, _ in (historical, candidate, maximum)]}
    if slug in refined:
        folder, data, captures = run(f'motion-{slug}-outbound-r2-b360-seek-at-clip-start-tag-card-clear')
        assert data['clip']['deterministic'] and len(captures) == 26
        pictures = [still(folder, frame, (800, 450)) for frame in captures.values()]
        pictures[0].save(visual / f'{slug}-motion.webp', save_all=True, append_images=pictures[1:],
                         duration=180, loop=1, quality=85, method=4)
        browser[slug]['clip'] = {**data['clip'], 'dist': data['dist'], 'frameDurationMs': 180,
                                 'frames': len(pictures), 'visitStepSeconds': 10}

_, restore, _ = run('coldrestore-mira-outbound-r2-b360-at-dwell-view-tag-card-clear')
before, after = (frame['state'] for frame in restore['captures'])
assert before['recipe'] == after['recipe'] == 'l-v16-mira@2'
assert before['phase']['kind'] == after['phase']['kind'] == 'dwell'
assert 0 <= after['subjectSeconds'] - before['subjectSeconds'] < 2
assert before['cardOpacity'] == after['cardOpacity'] == 1
write(numeric / 'browser-review.json', {'encounters': browser, 'coldRestore': restore})
write(numeric / 'duplicate-source.json', duplicate)


def sha(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def fingerprint_paths(repo, prefix=''):
    status = subprocess.check_output(['git', '-C', repo, 'status', '--porcelain=v1', '--untracked-files=all'], text=True)
    return {row[3:]: sha(repo / row[3:]) for row in status.splitlines() if row[3:].startswith(prefix)}


bundles = {}
for name in ('app/dist', 'app-final/dist', 'production-final', 'recipe-host-final/dist'):
    bundle = stage / name
    files = {path.relative_to(bundle).as_posix(): sha(path) for path in sorted(bundle.rglob('*')) if path.is_file()}
    assert 'index.html' in files
    manifest = stage / f'{name.replace("/", "-")}-sha256.json'
    write(manifest, files)
    bundles[name] = {'files': len(files), 'manifestSha256': sha(manifest),
                     'entry': {path: digest for path, digest in files.items() if path.startswith('assets/index-') and path.endswith('.js')}}
assert bundles['app-final/dist']['manifestSha256'] == bundles['recipe-host-final/dist']['manifestSha256']
write(numeric / 'provenance.json', {'universeSource': fingerprint_paths(root.parent / 'Universe'),
                                   'hostTooling': fingerprint_paths(root, 'DeveloperTools/'), 'bundles': bundles})
