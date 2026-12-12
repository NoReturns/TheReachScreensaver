"""Verify and package the Stage 04C-16 browser captures and build provenance."""
import hashlib
import json
import math
import numpy as np
import subprocess
import sys
from zipfile import ZipFile

from PIL import Image, ImageDraw, ImageFont

sys.dont_write_bytecode = True
from capture import clips, root, stage, titles

package = root / 'development/remediation04-stage04c-16'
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
    if '-halley-' in label and label.endswith(('-final', '-panorama')):
        label = label.replace('-tag-', '-tag-right-')
    folder = stage / 'review' / label
    report = read(folder / 'record.json')
    assert report['captures'] and not report['errors'], label
    return folder, report, {frame['name']: frame for frame in report['captures']}


def tile(run, name, size):
    with Image.open(run[0] / run[2][name]['file']) as image:
        return image.convert('RGB').resize(size, Image.Resampling.LANCZOS)


targets = {'halley': ('halley', 4, 18680), 'eta': ('star:l3', 0, 18680), 'ngc602': ('l-ngc602', 0, 19140)}

# Recreate the exact point positions from ReachStage1View.create, before sprite expansion.
point_source = '''
import { directorFixture } from './DeveloperTools/reach-timing-fixture.mjs';
const { modules } = await directorFixture();
const points = {};
for (const [id, motion] of Object.entries(modules.camera04C16.CAMERA_OBSERVATIONS_04C16)) {
  const rows = points[id] = [];
  modules.stage3Points.reachStage3Samples[motion.encounter](
    (x, y, z) => rows.push([Math.fround(x), Math.fround(y), Math.fround(z)]),
    new modules.stage3Generator.Rng(0x82401987));
}
console.log(JSON.stringify(points));
'''
generated = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', point_source], cwd=root))


def project(draw, points, width):
    points = np.asarray(points)
    rel = points @ np.reshape(draw['basis'], (3, 3)) + draw['center']
    clip = np.c_[rel, np.ones(len(rel))] @ np.reshape(draw['view'], (4, 4)) @ np.reshape(draw['projection'], (4, 4))
    return (clip[:, :2]/clip[:, 3:] * [1, -1]+1)*[width/2, 360]


def feature_metrics(slug, draw, card, image, settled):
    width = image.width
    points = np.asarray(generated[targets[slug][0]])
    assert len(points) == draw['count']
    basis = np.reshape(draw['basis'], (3, 3))
    depth = -(points @ basis + draw['center']) @ np.reshape(draw['view'], (4, 4))[:3, 2]
    projected = project(draw, points, width)
    center = project(draw, [[0, 0, 0]], width)[0]
    x, y = projected.T
    gap = np.maximum.reduce([card['left']-x, x-card['right'], card['top']-y, y-card['bottom']])
    edge = np.minimum.reduce([x, width-x, y, 720-y])
    result = dict(viewportMarginPx=float(min(edge)), cardMarginPx=float(min(gap)),
                  centerPx=center.tolist(), extentPx=np.ptp(projected, axis=0).tolist(),
                  offscreenPoints=int((edge <= 0).sum()), cardCoveredPoints=int((gap <= 0).sum()),
                  nearestDepth=float(min(depth)), farthestDepth=float(max(depth)))
    if not settled:
        return result
    assert min(edge) > 1 and min(gap) > 0 and min(depth) > 0, (slug, result)
    rgb = np.asarray(image.convert('RGB'))
    def group(part):
        pixels = projected[part]
        u, v = np.round(pixels).astype(int).T
        return dict(points=len(pixels), extentPx=np.ptp(pixels, axis=0).tolist(),
                    meanRGB=rgb[v, u].mean(axis=0).tolist())

    if slug == 'halley':
        assert min(points[4100:, 0]) > 0
        result.update(coma=group(slice(4100)), ion=group(slice(4100, 11120)), dust=group(slice(11120, None)))
        for name, part in [('ion', slice(4100, 11120)), ('dust', slice(11120, None))]:
            tip = projected[part][np.argmax(points[part, 0])]
            result[name]['spanPx'] = math.dist(center, tip)
    elif slug == 'eta':
        lo, hi = projected[:7600].mean(axis=0), projected[7600:15200].mean(axis=0)
        assert hi[1] < center[1] < lo[1]
        result.update(lower=group(slice(7600)), upper=group(slice(7600, 15200)),
                      source=group(slice(-380, None)), separationPx=math.dist(lo, hi))
    else:
        gas, stars = group(slice(15600)), group(slice(-240, None))
        assert gas['meanRGB'][0] > gas['meanRGB'][2] and stars['meanRGB'][2] > stars['meanRGB'][0]
        result.update(gas=gas, stars=stars, blueField=group(slice(15600, 18900)))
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
        target, effect, count = targets[slug]
        assert draw['effect'] == effect and draw['count'] == count
        radius = math.hypot(*draw['center'])
        phase = state['phase']['kind']
        assert draw['vao'] not in data['deleted'] and draw['opacity'] > (.85 if slug == 'halley' else .95)
        if phase in ('dwell', 'departure'):
            assert draw['progress'] == 1
        assert data['landmarkHide'] == {'halley': -1, 'eta': 3, 'ngc602': 20}[slug]
        assert data['galaxyHide'] == (4 if slug == 'ngc602' else 0)
        if state['cardOpacity'] > .5:
            assert 0 <= state['cardRect']['top'] < state['cardRect']['bottom'] <= 720
            if phase == 'dwell' and slug != 'eta':
                assert state['cardSide'] == ('right' if slug == 'halley' else 'left')
                assert state['cardRect']['width'] == (340 if report['label'].endswith('panorama') else 256)
        samples[label] = dict(phase=phase, vao=draw['vao'], points=draw['count'], opacity=draw['opacity'],
                              effect=effect, centerDistance=radius, progress=draw['progress'],
                              galaxyHide=data['galaxyHide'], landmarkHide=data['landmarkHide'], hud=state['hud'],
                              cardSide=state['cardSide'], cardWidth=state['cardRect']['width'])
        if slug == 'halley':
            # Reconstruct the Sun-relative position from a separate catalogue uniform.
            camera = np.asarray(data['catalogue']['cameraPc']) * (30856775814913.67 / 600000)
            nucleus = camera + draw['center']
            residual = np.linalg.norm(nucleus / np.linalg.norm(nucleus) - draw['basis'][:3])
            assert residual < 2e-7, residual
            samples[label].update(antiSolarResidual=float(residual), nucleusRadii=nucleus.tolist())
        if phase == 'demonstration' and state['cardOpacity'] > .5:
            with Image.open(run[0] / frame['file']) as image:
                samples[label]['closePass'] = feature_metrics(slug, draw, state['cardRect'], image, False)
        if phase == 'dwell':
            phase_state = state['phase']
            mm, ss = divmod(math.ceil(phase_state['duration'] - phase_state['elapsed']), 60)
            assert state['hud'].endswith(f'DEPARTS IN {mm:02d}:{ss:02d}'), (slug, label)
            with Image.open(run[0] / frame['file']) as image:
                samples[label]['features'] = feature_metrics(slug, draw, state['cardRect'], image,
                    label != 'join-after' or slug == 'eta')
    assert len(vaos) == 1 and len({row['points'] for row in samples.values()}) == 1
    after = report['landmarkAfterDeparture']
    assert after['state']['phase']['kind'] == 'cruise'
    assert vaos <= set(after['probe']['deleted'])
    assert vaos.isdisjoint(row['vao'] for row in after['probe']['draws'])
    assert after['probe']['landmarkHide'] == -1
    mask = after['probe']['galaxyHide']
    return dict(label=report['label'], frames=samples, releasedAtNextCruise=True, nextCruiseHiddenGalaxy=mask)


results = {}
for slug, title in titles.items():
    old = capture(f'baseline-{slug}-outbound-r1-b360-tag-checkpoint')
    new = capture(f'chronology-{slug}-outbound-r2-b360-tag-final')
    extended = capture(f'endpoint-{slug}-inbound-r2-b3600-tag-final')
    wide = capture(f'endpoint-{slug}-outbound-r2-b3600-tag-panorama')
    with Image.open(wide[0] / wide[2]['card-clearance']['file']) as image:
        assert image.size == (3840, 720)
    for run, key, revision in ((old, 'dwell-view', 1), (new, 'dwell-view', 2), (extended, 'card-clearance', 2)):
        state = run[2][key]['state']
        assert state['phase']['kind'] == 'dwell' and state['recipe'] == f'{targets[slug][0]}@{revision}'
    assert old[2]['demo-final']['state']['cardOpacity'] < .03
    assert new[2]['demo-final']['state']['cardOpacity'] == new[2]['join-after']['state']['cardOpacity'] == 1
    entry = results[slug] = {'historical': old[1]['label'],
                             'candidate': {'outbound': validate_visit(new, slug),
                                           'inbound': validate_visit(extended, slug)}}
    entry['candidate']['wide'] = validate_visit(wide, slug)
    entry['preflight'] = {}
    for direction, label, key in [('outbound', f'chronology-{slug}-outbound-r2-b360-tag-preflight', 'join-after'),
                                  ('inbound', f'endpoint-{slug}-inbound-r2-b3600-tag-preflight', 'card-clearance')]:
        source = capture(label)
        frame = source[2][key]
        card = frame['state']['cardRect']
        with Image.open(source[0] / frame['file']) as image:
            metrics = feature_metrics(slug, frame['landmark']['draws'][0], card, image, False)
        entry['preflight'][direction] = dict(label=label, sample=key, card=card, features=metrics)
    tiles = [(old, 'demo-early', 'R1 opening'), (old, 'demo-view', 'R1 demonstration midpoint'),
             (old, 'demo-final', 'R1 demonstration end'),
             (old, 'dwell-view', 'R1 observation hold'), (new, 'demo-early', 'R2 opening'),
             (new, 'demo-view', 'R2 demonstration midpoint'),
             (new, 'demo-final', 'R2 demonstration end'), (new, 'join-after', 'R2 observation entry'),
             (new, 'overview', 'R2 settled observation'), (new, 'dwell-view', 'R2 mid-observation'),
             (extended, 'card-clearance', 'R2 inbound, one-hour visit'), (new, 'departure-0s', 'R2 departure entry')]
    w, h, gap, top, band = 426, 240, 12, 78, 28
    board = Image.new('RGB', (3 * w + 4 * gap, top + 4 * (h + band + gap) + 280), (13, 18, 26))
    draw = ImageDraw.Draw(board)
    draw.text((gap, 12), title, font=heading, fill='white')
    draw.text((gap, 50), 'Historical and candidate views | Time from visit start', font=caption, fill=(169, 186, 206))
    for i, (run, name, label) in enumerate(tiles):
        x, y = gap + i % 3 * (w + gap), top + i // 3 * (h + band + gap)
        board.paste(tile(run, name, (w, h)), (x, y))
        draw.text((x, y + h + 5), f'{label} ({run[2][name]["visitSeconds"]:.1f} s)', font=caption, fill='white')
    y = top + 4 * (h + band + gap)
    board.paste(tile(wide, 'card-clearance', (1312, 246)), (gap, y))
    draw.text((gap, y + 250), 'R2 wide | Outbound at 3592 s | 3840 x 720', font=caption, fill='white')
    board.save(visual / f'{slug}-board.jpg', quality=92, optimize=True)

    if slug in clips:
        run = capture(f'motion-{slug}-outbound-r2-b360-seek-at-clip-start-tag-final')
        assert run[1]['clip']['deterministic'] and len(run[2]) == 24
        images, countdown, source_centers = [], [], set()
        for name, frame in run[2].items():
            phase = frame['state']['phase']
            seconds = math.ceil(phase['duration'] - phase['elapsed'])
            minutes, seconds = divmod(seconds, 60)
            assert phase['kind'] == 'dwell'
            assert frame['state']['hud'].endswith(f'DEPARTS IN {minutes:02d}:{seconds:02d}'), frame
            countdown.append(dict(visit=frame['visitSeconds'], hud=frame['state']['hud'].split('DEPARTS IN ')[1]))
            with Image.open(run[0] / frame['file']) as source_image:
                source_centers.add(source_image.crop((384, 128, 896, 592)).tobytes())
            image = Image.new('RGB', (800, 476), (13, 18, 26))
            image.paste(tile(run, name, (800, 450)), (0, 0))
            ImageDraw.Draw(image).text((10, 452), f'Visit time {frame["visitSeconds"]:.1f} s',
                                       font=caption, fill='white')
            images.append(image)
        path = visual / f'{slug}-motion.webp'
        images[0].save(path, save_all=True, append_images=images[1:], duration=180, loop=1, quality=85)
        with Image.open(path) as clip:
            assert clip.n_frames == 24
            decoded, centers = set(), set()
            for index in range(24):
                clip.seek(index)
                clip.load()
                decoded.add(clip.tobytes())
                centers.add(clip.crop((240, 80, 560, 370)).tobytes())
            assert len(decoded) == len(centers) == len(source_centers) == 24

        entry['clip'] = dict(label=run[1]['label'], frames=len(images), distinct=len(decoded), distinctCenter=len(centers), distinctSourceCenter=len(source_centers), hudMatched=len(images),
                             visitStepSeconds=10, frameDurationMs=180, countdown=countdown)

write(numeric / 'browser-review.json', results)
with ZipFile(stage / 'visual-review.zip', 'w') as archive:
    for path in sorted(visual.iterdir()):
        archive.write(path, path.name)
with ZipFile(stage / 'visual-review.zip') as archive:
    assert archive.testzip() is None and len(archive.namelist()) == len(titles) + len(clips)


    for path in visual.iterdir():
        assert archive.read(path.name) == path.read_bytes()


def sha(path):
    with path.open('rb') as file:
        return hashlib.file_digest(file, 'sha256').hexdigest()


def source(repo, prefix):
    rows = subprocess.check_output(['git', '-C', repo, 'status', '--porcelain=v1', '-uall'], text=True).splitlines()
    return {row[3:]: sha(repo / row[3:]) for row in rows if row[3:].startswith(prefix)}


bundles = {}
for name, folder in {'checkpointReview': stage.parent / 'v17-remediation04-stage04c-15/app-cards/dist',
                     'candidateReview': stage / 'app-cards/dist', 'production': stage / 'production-review',
                     'planner': stage / 'recipe-host-review/dist'}.items():
    files = {path.relative_to(folder).as_posix(): sha(path) for path in sorted(folder.rglob('*')) if path.is_file()}
    assert 'index.html' in files
    manifest = stage / f'{name}-sha256.json'
    write(manifest, files)
    bundles[name] = dict(files=len(files), manifestSha256=sha(manifest))
assert bundles['candidateReview'] == bundles['planner']
assert bundles['checkpointReview'] == read(root / 'development/remediation04-stage04c-15/numeric/provenance.json')['bundles']['candidateReview']
write(numeric / 'provenance.json', {
    'universeSource': source(root.parent / 'Universe', 'src/'),
    'hostTooling': source(root, 'DeveloperTools/'),
    'reusedLandmarkProbeSha256': sha(root / 'DeveloperTools/remediation04-stage04c-5/landmark-probe.js'),
    'plannerHostAssemblySha256': sha(stage / 'recipe-host-review/TheReachScreensaver.dll'),
    'bundles': bundles,
    'captureBuilds': {
        'halley': bundles['candidateReview'],
        'etaAndNgc602BeforeHalleyClearance': dict(files=len(read(stage / 'initial.json')),
                                                  manifestSha256=sha(stage / 'initial.json')),
    },
    'archiveSha256': sha(stage / 'visual-review.zip'),
    'media': {path.name: sha(path) for path in sorted(visual.iterdir())},
})
