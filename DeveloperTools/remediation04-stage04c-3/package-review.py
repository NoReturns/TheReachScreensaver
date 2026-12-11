"""Package Stage 04C-3 headless review and check the targeted draw evidence."""
import hashlib
import json
import math
from pathlib import Path
import subprocess
from zipfile import ZipFile, ZIP_STORED

from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[2]
stage = root / 'artifacts/v17-remediation04-stage04c-3'
package = root / 'development/remediation04-stage04c-3'
visual, numeric = package / 'visual-review', package / 'numeric'
for folder in (visual, numeric):
    folder.mkdir(parents=True, exist_ok=True)

titles = {
    'ngc3314': 'NGC 3314', 'ngc4651': 'Umbrella Galaxy (NGC 4651)', 'ngc55': 'NGC 55',
    'am0644': 'AM 0644-741', 'arp194': 'Arp 194', 'jo206': 'JO206', 'ic3418': 'IC 3418',
    'ngc4490': 'Cocoon Galaxies (NGC 4485 / 4490)', 'ngc4676': 'Mice Galaxies (NGC 4676)',
}
clips = ('ngc3314', 'ngc4676')
probed = ('ngc3314', 'ngc55')
heading = ImageFont.truetype('segoeuib.ttf', 30)
caption = ImageFont.truetype('segoeui.ttf', 18)


def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def write(path, value):
    path.write_text(json.dumps(value, indent=2) + '\n', encoding='utf-8')


def capture(label):
    folder = stage / 'review' / label
    report = read(folder / 'record.json')
    assert not report['errors'] and report['captures'], label
    return folder, report, {frame['name']: frame for frame in report['captures']}


def still(folder, frame, size):
    with Image.open(folder / frame['file']) as image:
        return image.convert('RGB').resize(size, Image.Resampling.LANCZOS)


def dust_radius(observer):
    # Intersect the reconstructed background nucleus ray with the foreground
    # dust plane using the same geometry and ellipse as the effect-53 shader.
    origin = (-.24, -.09, .58)
    normal = (.172, -.538, .825)
    background = (.30, .14, -.68)
    front = sum(n * (p - o) for n, p, o in zip(normal, observer, origin))
    back = sum(n * (p - o) for n, p, o in zip(normal, background, origin))
    assert front > 0 > back, observer
    t = front / (front - back)
    x, y, _ = [(1 - t) * a + t * b - o for a, b, o in zip(observer, background, origin)]
    return math.hypot(.952 * x + .305 * y, (-.305 * x + .952 * y) / .55) / .94


browser, targeted = {}, {slug: [] for slug in probed}
for slug, title in titles.items():
    if slug in probed:
        old, new = [capture(f'catalogue-{slug}-outbound-r{revision}-b360-projection') for revision in (1, 2)]
    else:
        old = capture(f'baseline-{slug}-outbound-r1-b360')
        new = capture(f'chronology-{slug}-outbound-r2-b360')
    suffix = '-projection' if slug in probed else ''
    extended = capture(f'endpoint-{slug}-inbound-r2-b3600' + suffix)
    for revision, run in ((1, old), (2, new), (2, extended)):
        state = run[2]['dwell-view' if 'dwell-view' in run[2] else 'dwell-final']['state']
        assert state['phase']['kind'] == 'dwell' and state['recipe'] == f'l-v15-{slug}@{revision}', state
    tiles = [(old, 'demo-view', 'R1 demonstration'), (old, 'demo-final', 'R1 demonstration end'),
             (old, 'dwell-view', 'R1 observation hold'), (new, 'demo-view', 'R2 demonstration'),
             (new, 'demo-final', 'R2 demonstration end'), (new, 'join-after', 'R2 observation entry'),
             (new, 'dwell-view', 'R2 observation camera'), (new, 'departure-0s', 'R2 departure entry'),
             (extended, 'card-clearance', 'R2 inbound, near one-hour endpoint')]
    w, h, gap, top, label_h = 426, 240, 12, 78, 28
    board = Image.new('RGB', (3 * w + 4 * gap, top + 3 * (h + label_h + gap)), (13, 18, 26))
    draw = ImageDraw.Draw(board)
    draw.text((gap, 12), title, font=heading, fill='white')
    draw.text((gap, 50), 'Historical and candidate views | Times measured from visit start',
              font=caption, fill=(169, 186, 206))
    for i, ((folder, _, frames), name, label) in enumerate(tiles):
        frame = frames[name]
        x, y = gap + i % 3 * (w + gap), top + i // 3 * (h + label_h + gap)
        board.paste(still(folder, frame, (w, h)), (x, y))
        draw.text((x, y + h + 5), f'{label} ({frame["visitSeconds"]:.1f} s)', font=caption, fill='white')
    board.save(visual / f'{slug}-board.jpg', quality=92, optimize=True)
    browser[slug] = {'runs': [{key: data[key] for key in ('label', 'dist', 'captures', 'encounterReadiness')}
                              for _, data, _ in (old, new, extended)]}
    if slug in clips:
        folder, report, frames = capture(f'motion-{slug}-outbound-r2-b360-seek-at-clip-start')
        assert report['clip']['deterministic'] and len(frames) == 24
        images = []
        for frame in frames.values():
            image = Image.new('RGB', (800, 476), (13, 18, 26))
            image.paste(still(folder, frame, (800, 450)), (0, 0))
            ImageDraw.Draw(image).text((10, 452), f'Visit time {frame["visitSeconds"]:.1f} s',
                                       font=caption, fill='white')
            images.append(image)
        images[0].save(visual / f'{slug}-motion.webp', save_all=True, append_images=images[1:],
                       duration=180, loop=1, quality=85, method=4)
        browser[slug]['clip'] = {'dist': report['dist'], 'frames': len(images),
                                 'visitStepSeconds': 10, 'frameDurationMs': 180}
    if slug in probed:
        runs = [capture(f'catalogue-{slug}-{direction}-r{revision}-b360-projection')
                for direction in ('outbound', 'inbound') for revision in (1, 2)]
        for _, report, frames in [*runs, extended]:
            if slug == 'ngc55':
                if 'departure-5s' in frames:
                    assert frames['departure-5s']['projection']['galaxyDraws']['110058'] == -1, report['label']
                samples = [frame for name, frame in frames.items() if name != 'departure-5s']
                assert all(frame['projection']['galaxyDraws']['110058'] == 15 for frame in samples), report['label']
            else:
                samples = [frame for frame in frames.values() if frame['state']['phase']['kind'] == 'dwell']
                assert samples, report['label']
                for frame in samples:
                    radius = dust_radius(frame['projection']['overlapObserver'])
                    assert .36 <= radius <= .76, (report['label'], frame['name'], radius)
                    frame['foregroundDustRadius'] = radius
            targeted[slug].append({'label': report['label'], 'samples': list(frames.values())})

write(numeric / 'browser-review.json', browser)
write(numeric / 'projection-probe.json', targeted)

with ZipFile(stage / 'visual-review.zip', 'w', ZIP_STORED) as archive:
    for path in sorted(visual.iterdir()):
        archive.write(path, path.name)
with ZipFile(stage / 'visual-review.zip') as archive:
    assert archive.testzip() is None and len(archive.namelist()) == 11


def sha(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def source(repo, prefix=''):
    output = subprocess.check_output(['git', '-C', repo, 'status', '--porcelain=v1', '-uall'], text=True)
    return {row[3:]: sha(repo / row[3:]) for row in output.splitlines() if row[3:].startswith(prefix)}


bundles = {}
for name, relative in {'review': 'app/dist', 'production': 'production', 'planner': 'recipe-host/dist'}.items():
    bundle = stage / relative
    files = {path.relative_to(bundle).as_posix(): sha(path) for path in sorted(bundle.rglob('*')) if path.is_file()}
    assert 'index.html' in files
    manifest = stage / f'{name}-sha256.json'
    write(manifest, files)
    bundles[name] = {'files': len(files), 'manifestSha256': sha(manifest)}
assert bundles['review'] == bundles['planner']
write(numeric / 'provenance.json', {'universeSource': source(root.parent / 'Universe'),
                                  'hostTooling': source(root, 'DeveloperTools/'), 'bundles': bundles})
