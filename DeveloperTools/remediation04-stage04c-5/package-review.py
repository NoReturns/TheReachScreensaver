"""Verify and package the final Stage 04C-5 browser and build evidence."""
import hashlib
import json
import math
from pathlib import Path
import re
import subprocess
from zipfile import ZipFile

from PIL import Image, ImageDraw, ImageFont

from capture import clips, root, stage

web = root.parent / 'Universe'
package = root / 'development/remediation04-stage04c-5'
numeric = package / 'numeric'
visual = package / 'visual-review'
for folder in (numeric, visual):
    folder.mkdir(parents=True, exist_ok=True)

titles = dict(n44='N44 Superbubble', m77='M77 Ionization Cone', wlm='WLM', m60ucd1='M60-UCD1',
              n49='N49 Shock Front', ngc6822="Barnard's Galaxy", ngc5474='NGC 5474', ngc4449='NGC 4449')


def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def save(path, value):
    path.write_text(json.dumps(value, indent=2) + '\n', encoding='utf-8')


def capture(label):
    folder = stage / 'review' / label
    report = read(folder / 'record.json')
    assert report['captures'] and not report['errors'], label
    return folder, report, {frame['name']: frame for frame in report['captures']}


def render_tile(run, name, size):
    with Image.open(run[0] / run[2][name]['file']) as image:
        return image.convert('RGB').resize(size, Image.Resampling.LANCZOS)


def lifecycle(report):
    samples = {}
    for frame in report['captures']:
        draws = frame['landmark']['draws']
        assert draws and len({row['vao'] for row in draws}) == 1, frame['name']
        draw = draws[0]
        phase = frame['state']['phase']['kind']
        assert draw['opacity'] > .95 and draw['count'] > 0, (report['label'], frame['name'], draw)
        if phase in ('dwell', 'departure'):
            assert draw['progress'] == 1
        assert draw['vao'] not in frame['landmark']['deleted']
        samples[frame['name']] = dict(phase=phase, vao=draw['vao'], points=draw['count'],
                                     opacity=draw['opacity'], progress=draw['progress'],
                                     hiddenGalaxy=frame['landmark']['catalogue']['hideIndex'])
    assert len({item['vao'] for item in samples.values()}) == 1
    last = report['landmarkAfterDeparture']
    assert last['state']['phase']['kind'] == 'cruise'
    assert draw['vao'] in last['probe']['deleted']
    assert all(row['vao'] != draw['vao'] for row in last['probe']['draws'])
    return dict(samples=samples, releasedAtNextCruise=True,
                nextCruiseHiddenGalaxy=last['probe']['catalogue']['hideIndex'])


def multiply(matrix, vector, size):
    return [sum(matrix[col * size + row] * vector[col] for col in range(size)) for row in range(size)]


def screen(ray, draw):
    view = multiply(draw['view'], [*ray, 0], 4)
    clip = multiply(draw['projection'], view, 4)
    x, y = 640 * (1 + clip[0] / clip[3]), 360 * (1 - clip[1] / clip[3])
    return [round(x, 2), round(y, 2), clip[3] > 0]


def renderer_point(point, frame):
    draw = frame['landmark']['draws'][0]
    return screen([a + b for a, b in zip(draw['center'], multiply(draw['basis'], point, 3))], draw)


def scene_position(ra, dec, distance):
    ra, dec, tilt = map(math.radians, (ra, dec, 23.4392911))
    x, y, z = math.cos(dec) * math.cos(ra), math.cos(dec) * math.sin(ra), math.sin(dec)
    return [distance * x, distance * (z * math.cos(tilt) - y * math.sin(tilt)),
            -distance * (y * math.cos(tilt) + z * math.sin(tilt))]


def project_landmarks(slug, frame):
    if slug == 'm60ucd1':
        points = {'ucd1': (0, 0, 0), 'authoredM60': (-6.24, 2, -5.3)}
        catalogue = (190.917, 11.553, 16_800_000)
    else:
        points = {'disc': (0, 0, 0), 'offsetComponent': (.37, .43, .24), 'authoredM101': (-3.73, 1.59, -4.7)}
        catalogue = (210.802, 54.349, 6_400_000)
    projected = {name: renderer_point(point, frame) for name, point in points.items()}
    assert all(front and 0 < x < 1280 and 0 < y < 720 for x, y, front in projected.values())
    rect = frame['state']['cardRect']
    assert all(not (rect['left'] < x < rect['right'] and rect['top'] < y < rect['bottom'])
               for x, y, _ in projected.values())
    camera = frame['landmark']['catalogue']['cameraPc']
    ray = [a - b for a, b in zip(scene_position(*catalogue), camera)]
    projected['catalogueDirection'] = screen(ray, frame['landmark']['draws'][0])
    return projected


heading = ImageFont.truetype('segoeuib.ttf', 30)
caption = ImageFont.truetype('segoeui.ttf', 18)
browser = {}
for slug, title in titles.items():
    old = capture(f'baseline-{slug}-outbound-r1-b360-tag-checkpoint')
    new = capture(f'chronology-{slug}-outbound-r2-b360-tag-final')
    extended = capture(f'endpoint-{slug}-inbound-r2-b3600-tag-final')
    for revision, run, point in ((1, old, 'dwell-view'), (2, new, 'dwell-view'), (2, extended, 'card-clearance')):
        assert run[2][point]['state']['recipe'] == f'l-v12-{slug}@{revision}'
        assert run[2][point]['state']['phase']['kind'] == 'dwell'
    assert old[2]['demo-final']['state']['cardOpacity'] < .03
    assert new[2]['demo-final']['state']['cardOpacity'] == new[2]['join-after']['state']['cardOpacity'] == 1
    assert extended[2]['card-clearance']['state']['cardOpacity'] == 1
    entry = browser[slug] = {'checkpointRun': old[1]['label'], 'reviewRuns': {}}
    for run, point in ((new, 'dwell-view'), (extended, 'card-clearance')):
        frame = run[2][point]
        verify = entry['reviewRuns'][run[1]['direction']] = {
            'label': run[1]['label'], 'bundle': run[1]['dist'], 'lifecycle': lifecycle(run[1]),
            'cardSide': frame['state']['cardSide'], 'cardWidth': frame['state']['cardRect']['width'],
        }
        if slug in ('n44', 'ngc5474'):
            expected = 'right' if slug == 'n44' else 'left'
            for name in (point, 'demo-final', 'join-after'):
                if name in run[2]:
                    state = run[2][name]['state']
                    assert state['cardSide'] == expected and state['cardRect']['width'] <= 320.1
        if slug in ('m60ucd1', 'ngc5474'):
            verify['projectedCentres'] = project_landmarks(slug, frame)
            if slug == 'm60ucd1':
                hidden = verify['lifecycle']
                assert all(row['hiddenGalaxy'] == 27 for row in hidden['samples'].values())
                assert hidden['nextCruiseHiddenGalaxy'] != 27
                assert verify['projectedCentres']['catalogueDirection'][2]
            else:
                assert not verify['projectedCentres']['catalogueDirection'][2]
        if slug in ('m77', 'wlm', 'ngc6822'):
            ra, dec, distance, radius, index = {
                'm77': (40.670, -.013, 12_900_000, 13_500, 38),
                'wlm': (.492, -15.461, 930_000, 1550, 9),
                'ngc6822': (296.235, -14.789, 500_000, 1100, 7),
            }[slug]
            pos = scene_position(ra, dec, distance)
            ratios = []
            for sample in run[2].values():
                catalogue = sample['landmark']['catalogue']
                ratio = math.dist(pos, catalogue['cameraPc']) / radius
                assert catalogue['hideIndex'] == index or ratio < 6, (slug, sample['name'], ratio)
                ratios.append(ratio)
            verify['maxSameAnchorSpriteDistanceRadii'] = round(max(ratios), 4)

    tiles = [(old, 'demo-view', 'R1 demonstration'), (old, 'demo-final', 'R1 demonstration end'),
             (old, 'dwell-view', 'R1 observation hold'), (new, 'demo-view', 'R2 demonstration'),
             (new, 'demo-final', 'R2 demonstration end'), (new, 'join-after', 'R2 observation entry'),
             (new, 'dwell-view', 'R2 observation camera'), (new, 'departure-0s', 'R2 departure entry'),
             (extended, 'card-clearance', 'R2 inbound near one-hour endpoint')]
    w, h, gap, top, band = 426, 240, 12, 78, 28
    board = Image.new('RGB', (3 * w + 4 * gap, top + 3 * (h + band + gap)), (13, 18, 26))
    draw = ImageDraw.Draw(board)
    draw.text((gap, 12), title, font=heading, fill='white')
    draw.text((gap, 50), 'Historical and candidate views | Time from visit start', font=caption, fill=(169, 186, 206))
    for i, (run, name, label) in enumerate(tiles):
        x, y = gap + i % 3 * (w + gap), top + i // 3 * (h + band + gap)
        board.paste(render_tile(run, name, (w, h)), (x, y))
        draw.text((x, y + h + 5), f'{label} ({run[2][name]["visitSeconds"]:.1f} s)', font=caption, fill='white')
    board.save(visual / f'{slug}-board.jpg', quality=92, optimize=True)

    if slug in clips:
        run = capture(f'motion-{slug}-outbound-r2-b360-seek-at-clip-start-tag-final')
        assert run[1]['clip']['deterministic'] and len(run[2]) == 24
        images = []
        for name, frame in run[2].items():
            image = Image.new('RGB', (800, 476), (13, 18, 26))
            image.paste(render_tile(run, name, (800, 450)), (0, 0))
            ImageDraw.Draw(image).text((10, 452), f'Visit time {frame["visitSeconds"]:.1f} s',
                                       font=caption, fill='white')
            images.append(image)
        path = visual / f'{slug}-motion.webp'
        images[0].save(path, save_all=True, append_images=images[1:], duration=180, loop=1, quality=85)
        with Image.open(path) as clip:
            assert clip.n_frames == len(images)
        entry['clip'] = dict(label=run[1]['label'], frames=len(images), visitStepSeconds=10, frameDurationMs=180)

save(numeric / 'browser-review.json', browser)
with ZipFile(stage / 'visual-review.zip', 'w') as archive:
    for path in sorted(visual.iterdir()):
        archive.write(path, path.name)
with ZipFile(stage / 'visual-review.zip') as archive:
    assert archive.testzip() is None and len(archive.namelist()) == len(titles) + len(clips)


def sha(path):
    with path.open('rb') as file:
        return hashlib.file_digest(file, 'sha256').hexdigest()


def git(repo, *args):
    return subprocess.check_output(['git', '-C', repo, *args], text=True).splitlines()


def source(repo, prefix):
    return {row[3:]: sha(repo / row[3:]) for row in git(repo, 'status', '--porcelain=v1', '-uall')
            if row[3:].startswith(prefix)}


bundles = {}
for name, folder in {'checkpointReview': stage.parent / 'v17-remediation04-stage04c-4/app/dist',
                     'candidateReview': stage / 'app-final/dist', 'production': stage / 'production-final',
                     'planner': stage / 'recipe-host-final/dist'}.items():
    files = {path.relative_to(folder).as_posix(): sha(path) for path in sorted(folder.rglob('*')) if path.is_file()}
    assert 'index.html' in files
    path = stage / f'{name}-sha256.json'
    save(path, files)
    bundles[name] = dict(files=len(files), manifestSha256=sha(path))
assert bundles['candidateReview'] == bundles['planner']
assert bundles['checkpointReview'] == read(root / 'development/remediation04-stage04c-4/numeric/provenance.json')['bundles']['review']
save(numeric / 'provenance.json', {
    'universeSource': source(web, 'src/'),
    'hostTooling': source(root, 'DeveloperTools/'),
    'bundles': bundles,
    'candidateBuildIds': {'review': 'v17-remediation04-stage04c-5-review',
                          'production': 'v17-remediation04-stage04c-5-production'},
    'reviewKernel': 'artifacts/v17-audit01-consolidation/final-rebuilt-kernel',
    'plannerHostAssemblySha256': sha(stage / 'recipe-host-final/TheReachScreensaver.dll'),
    'media': {path.name: sha(path) for path in sorted(visual.iterdir())},
})
