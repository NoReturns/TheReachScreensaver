"""Package Stage 04C-4 headless review, visual evidence and bundle fingerprints."""
import hashlib
import json
from pathlib import Path
import subprocess
from zipfile import ZipFile, ZIP_STORED

from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[2]
stage = root / 'artifacts/v17-remediation04-stage04c-4'
package = root / 'development/remediation04-stage04c-4'
visual, numeric = package / 'visual-review', package / 'numeric'
for folder in (visual, numeric):
    folder.mkdir(parents=True, exist_ok=True)

titles = {
    'ngc3079': 'NGC 3079', 'pictora': 'Pictor A', 'leda074886': 'LEDA 074886',
    'rbh1': 'RBH-1', 'ngc4214': 'NGC 4214', 'ngc1569': 'NGC 1569',
    'infinity': 'Infinity Galaxy',
}
clips = ('pictora', 'rbh1')
right_cards = {'rbh1', 'ngc4214', 'infinity'}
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


browser = {}
for slug, title in titles.items():
    old = capture(f'baseline-{slug}-outbound-r1-b360')
    new = capture(f'chronology-{slug}-outbound-r2-b360')
    extended = capture(f'endpoint-{slug}-inbound-r2-b3600')
    for revision, run in ((1, old), (2, new), (2, extended)):
        state = run[2]['dwell-view' if 'dwell-view' in run[2] else 'dwell-final']['state']
        assert state['phase']['kind'] == 'dwell' and state['recipe'] == f'l-v15-{slug}@{revision}', state
    assert old[2]['demo-final']['state']['cardOpacity'] < .03
    assert new[2]['demo-final']['state']['cardOpacity'] == new[2]['join-after']['state']['cardOpacity'] == 1
    assert extended[2]['card-clearance']['state']['cardOpacity'] == 1
    if slug in right_cards:
        assert old[2]['dwell-view']['state']['cardSide'] == 'left'
        for run, point in ((new, 'demo-final'), (new, 'join-after'), (new, 'dwell-view'),
                           (extended, 'card-clearance')):
            assert run[2][point]['state']['cardSide'] == 'right', (slug, point)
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
write(numeric / 'browser-review.json', browser)

with ZipFile(stage / 'visual-review.zip', 'w', ZIP_STORED) as archive:
    for path in sorted(visual.iterdir()):
        archive.write(path, path.name)
with ZipFile(stage / 'visual-review.zip') as archive:
    assert archive.testzip() is None and len(archive.namelist()) == len(titles) + len(clips)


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
