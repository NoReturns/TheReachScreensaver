"""Verify and package the Stage 04C-6 browser captures and build provenance."""
import hashlib
import json
import math
import subprocess
from zipfile import ZipFile

from PIL import Image, ImageDraw, ImageFont, ImageStat

from capture import clips, root, stage, titles

package = root / 'development/remediation04-stage04c-6'
numeric, visual = package / 'numeric', package / 'visual-review'
for folder in (numeric, visual):
    folder.mkdir(parents=True, exist_ok=True)
caption = ImageFont.truetype('segoeui.ttf', 18)
heading = ImageFont.truetype('segoeuib.ttf', 30)


def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def write(path, data):
    path.write_text(json.dumps(data, indent=2) + '\n', encoding='utf-8')


def capture(label):
    folder = stage / 'review' / label
    report = read(folder / 'record.json')
    assert report['captures'] and not report['errors'], label
    return folder, report, {frame['name']: frame for frame in report['captures']}


def tile(run, name, size):
    with Image.open(run[0] / run[2][name]['file']) as image:
        return image.convert('RGB').resize(size, Image.Resampling.LANCZOS)


def catalogue_position(ra, dec, distance):
    ra, dec, tilt = map(math.radians, (ra, dec, 23.4392911))
    x, y, z = math.cos(dec) * math.cos(ra), math.cos(dec) * math.sin(ra), math.sin(dec)
    return [distance * x, distance * (z * math.cos(tilt) - y * math.sin(tilt)),
            -distance * (y * math.cos(tilt) + z * math.sin(tilt))]


def multiply(matrix, vector, size):
    return [sum(matrix[col * size + row] * vector[col] for col in range(size)) for row in range(size)]


def project(draw, ray):
    clip = multiply(draw['projection'], multiply(draw['view'], [*ray, 0], 4), 4)
    return [round(640 * (1 + clip[0] / clip[3]), 2), round(360 * (1 - clip[1] / clip[3]), 2), clip[3] > 0]


def alignment(slug, frame):
    sample = frame['landmark']
    draw = sample['draws'][0]
    catalogue = {'m49': (187.445, 8.0, 17_100_000), 'fornax5': (39.997, -34.449, 140_000)}[slug]
    ray = [a - b for a, b in zip(catalogue_position(*catalogue), sample['catalogue']['cameraPc'])]
    result = {'authoredAnchor': project(draw, draw['center']), 'catalogueDirection': project(draw, ray),
              'hiddenGalaxy': sample['catalogue']['hideIndex']}
    if slug == 'fornax5':
        host = multiply(draw['basis'], [-.78, -.70, -.21], 3)
        result['authoredHost'] = project(draw, [a + b for a, b in zip(draw['center'], host)])
        rect = frame['state']['cardRect']
        for key in ('authoredHost', 'authoredAnchor'):
            x, y, front = result[key]
            assert front and 0 < x < 1280 and 0 < y < 720
            assert not (rect['left'] < x < rect['right'] and rect['top'] < y < rect['bottom'])
        assert not result['catalogueDirection'][2]
    else:
        assert result['catalogueDirection'][2] and 0 < result['catalogueDirection'][0] < 1280
        result['catalogueDistanceRadii'] = round(math.hypot(*ray) / 23_500, 2)
        assert result['catalogueDistanceRadii'] > 12
    return result


def validate_visit(run, slug):
    report = run[1]
    samples = {}
    vaos = set()
    for frame in run[2].values():
        label, data, state = frame['name'], frame['landmark'], frame['state']
        draws = data['draws']
        assert draws and len({draw['vao'] for draw in draws}) == 1, (slug, report['direction'], label)
        draw = draws[0]
        vaos.add(draw['vao'])
        assert draw['vao'] not in data['deleted'] and draw['count'] and draw['opacity'] > .95
        phase = state['phase']['kind']
        if phase in ('dwell', 'departure'):
            assert draw['progress'] == 1
        if label in ('demo-view', 'demo-final', 'join-after', 'dwell-view', 'card-clearance'):
            if slug in ('snr0540', 'hh1177', 'ngc4522'):
                assert state['cardSide'] == 'right' and state['cardRect']['width'] <= 320.1
            if slug == 'ngc247':
                assert state['cardSide'] == 'left' and state['cardRect']['width'] <= 256.1
        mask = data['catalogue']['hideIndex']
        if slug == 'm49':
            assert mask == 26
        samples[label] = dict(phase=phase, vao=draw['vao'], points=draw['count'], opacity=draw['opacity'],
                              progress=draw['progress'], hiddenGalaxy=mask, hud=state['hud'],
                              cardSide=state['cardSide'], cardWidth=state['cardRect']['width'])
    assert len(vaos) == 1 and len({row['points'] for row in samples.values()}) == 1
    after = report['landmarkAfterDeparture']
    assert after['state']['phase']['kind'] == 'cruise'
    assert vaos <= set(after['probe']['deleted'])
    assert vaos.isdisjoint(row['vao'] for row in after['probe']['draws'])
    mask = after['probe']['catalogue']['hideIndex']
    assert slug != 'm49' or mask != 26
    return dict(label=report['label'], frames=samples, releasedAtNextCruise=True, nextCruiseHiddenGalaxy=mask)


results = {}
for slug, title in titles.items():
    old = capture(f'baseline-{slug}-outbound-r1-b360-tag-checkpoint')
    new = capture(f'chronology-{slug}-outbound-r2-b360-tag-final')
    inbound = capture(f'endpoint-{slug}-inbound-r2-b3600-tag-final')
    for run, key, revision in ((old, 'dwell-view', 1), (new, 'dwell-view', 2), (inbound, 'card-clearance', 2)):
        state = run[2][key]['state']
        assert state['phase']['kind'] == 'dwell' and state['recipe'] == f'l-v13-{slug}@{revision}'
    assert old[2]['demo-final']['state']['cardOpacity'] < .03
    assert new[2]['demo-final']['state']['cardOpacity'] == new[2]['join-after']['state']['cardOpacity'] == 1
    entry = results[slug] = {'historical': old[1]['label'],
                             'candidate': {run[1]['direction']: validate_visit(run, slug) for run in (new, inbound)}}
    if slug in ('m49', 'fornax5'):
        entry['projection'] = {run[1]['direction']: alignment(slug, run[2][key])
                               for run, key in ((new, 'dwell-view'), (inbound, 'card-clearance'))}
    if slug == 'm49':
        pre = capture(f'chronology-{slug}-outbound-r2-b360-tag-preflight')
        entry['projectionBeforeMask'] = alignment(slug, pre[2]['join-after'])
        assert entry['projectionBeforeMask']['hiddenGalaxy'] != 26
        mean = {}
        for key, run in (('before', pre), ('after', new)):
            with Image.open(run[0] / run[2]['join-after']['file']) as frame:
                image = frame.convert('RGB')
                mean[key] = {
                    'cataloguePatchRgb': ImageStat.Stat(image.crop((828, 332, 884, 388))).mean,
                    'authoredCorePatchRgb': ImageStat.Stat(image.crop((730, 388, 768, 426))).mean,
                }
        assert mean['after']['cataloguePatchRgb'][0] < mean['before']['cataloguePatchRgb'][0]
        assert math.dist(mean['after']['authoredCorePatchRgb'], mean['before']['authoredCorePatchRgb']) < .5
        entry['matchedEntryImagePatchMeans'] = mean

    tiles = [(old, 'demo-view', 'R1 demonstration'), (old, 'demo-final', 'R1 demonstration end'),
             (old, 'dwell-view', 'R1 observation hold'), (new, 'demo-view', 'R2 demonstration'),
             (new, 'demo-final', 'R2 demonstration end'), (new, 'join-after', 'R2 observation entry'),
             (new, 'dwell-view', 'R2 observation camera'), (new, 'departure-0s', 'R2 departure entry'),
             (inbound, 'card-clearance', 'R2 inbound near one-hour endpoint')]
    w, h, gap, top, band = 426, 240, 12, 78, 28
    board = Image.new('RGB', (3 * w + 4 * gap, top + 3 * (h + band + gap)), (13, 18, 26))
    draw = ImageDraw.Draw(board)
    draw.text((gap, 12), title, font=heading, fill='white')
    draw.text((gap, 50), 'Historical and candidate views | Time from visit start', font=caption, fill=(169, 186, 206))
    for i, (run, name, label) in enumerate(tiles):
        x, y = gap + i % 3 * (w + gap), top + i // 3 * (h + band + gap)
        board.paste(tile(run, name, (w, h)), (x, y))
        draw.text((x, y + h + 5), f'{label} ({run[2][name]["visitSeconds"]:.1f} s)', font=caption, fill='white')
    board.save(visual / f'{slug}-board.jpg', quality=92, optimize=True)

    if slug in clips:
        run = capture(f'motion-{slug}-outbound-r2-b360-seek-at-clip-start-tag-final')
        assert run[1]['clip']['deterministic'] and len(run[2]) == 24
        images = []
        for name, frame in run[2].items():
            phase = frame['state']['phase']
            seconds = math.ceil(phase['duration'] - phase['elapsed'])
            minutes, seconds = divmod(seconds, 60)
            assert phase['kind'] == 'dwell'
            assert frame['state']['hud'].endswith(f'DEPARTS IN {minutes:02d}:{seconds:02d}'), frame
            image = Image.new('RGB', (800, 476), (13, 18, 26))
            image.paste(tile(run, name, (800, 450)), (0, 0))
            ImageDraw.Draw(image).text((10, 452), f'Visit time {frame["visitSeconds"]:.1f} s',
                                       font=caption, fill='white')
            images.append(image)
        path = visual / f'{slug}-motion.webp'
        images[0].save(path, save_all=True, append_images=images[1:], duration=180, loop=1, quality=85)
        with Image.open(path) as clip:
            assert clip.n_frames == 24
        entry['clip'] = dict(label=run[1]['label'], frames=len(images), hudMatched=len(images),
                             visitStepSeconds=10, frameDurationMs=180)

write(numeric / 'browser-review.json', results)
with ZipFile(stage / 'visual-review.zip', 'w') as archive:
    for path in sorted(visual.iterdir()):
        archive.write(path, path.name)
with ZipFile(stage / 'visual-review.zip') as archive:
    assert archive.testzip() is None and len(archive.namelist()) == len(titles) + len(clips)


def sha(path):
    with path.open('rb') as file:
        return hashlib.file_digest(file, 'sha256').hexdigest()


def source(repo, prefix):
    rows = subprocess.check_output(['git', '-C', repo, 'status', '--porcelain=v1', '-uall'], text=True).splitlines()
    return {row[3:]: sha(repo / row[3:]) for row in rows if row[3:].startswith(prefix)}


bundles = {}
for name, folder in {'checkpointReview': stage.parent / 'v17-remediation04-stage04c-5/app-final/dist',
                     'candidateReview': stage / 'app-final/dist', 'production': stage / 'production-final',
                     'projectionPreflight': stage / 'app-preflight/dist',
                     'planner': stage / 'recipe-host-final/dist'}.items():
    files = {path.relative_to(folder).as_posix(): sha(path) for path in sorted(folder.rglob('*')) if path.is_file()}
    assert 'index.html' in files
    manifest = stage / f'{name}-sha256.json'
    write(manifest, files)
    bundles[name] = dict(files=len(files), manifestSha256=sha(manifest))
assert bundles['candidateReview'] == bundles['planner']
assert bundles['checkpointReview'] == read(root / 'development/remediation04-stage04c-5/numeric/provenance.json')['bundles']['candidateReview']
write(numeric / 'provenance.json', {
    'universeSource': source(root.parent / 'Universe', 'src/'),
    'hostTooling': source(root, 'DeveloperTools/'),
    'reusedLandmarkProbeSha256': sha(root / 'DeveloperTools/remediation04-stage04c-5/landmark-probe.js'),
    'plannerHostAssemblySha256': sha(stage / 'recipe-host-final/TheReachScreensaver.dll'),
    'bundles': bundles,
    'media': {path.name: sha(path) for path in sorted(visual.iterdir())},
})
