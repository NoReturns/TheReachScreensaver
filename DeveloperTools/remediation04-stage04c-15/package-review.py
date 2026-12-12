"""Verify and package the Stage 04C-15 browser captures and build provenance."""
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

package = root / 'development/remediation04-stage04c-15'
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
    if '-tadpole-' in label and label.endswith(('-final', '-panorama')):
        label = label.replace('-tag-', '-tag-settled-')
    folder = stage / 'review' / label
    report = read(folder / 'record.json')
    assert report['captures'] and not report['errors'], label
    return folder, report, {frame['name']: frame for frame in report['captures']}


def tile(run, name, size):
    with Image.open(run[0] / run[2][name]['file']) as image:
        return image.convert('RGB').resize(size, Image.Resampling.LANCZOS)


# Local reference curves follow ReachStage3Samples.ts. They measure
# nominal geometry, excluding random width and the outer scatter of particles.
targets = {
  "centaurus": [
    "galaxy:g17",
    8,
    24600
  ],
  "m87": [
    "galaxy:g25",
    5,
    20300
  ],
  "fornax": [
    "galaxy:g51",
    6,
    22900
  ],
  "antennae": [
    "galaxy:g54",
    0,
    21800
  ],
  "tadpole": [
    "l-tadpole",
    0,
    20500
  ],
  "hoag": [
    "l-hoag",
    0,
    20200
  ]
}


# Recreate the exact point positions from ReachStage1View.create, before sprite expansion.
point_source = '''
import { directorFixture } from './DeveloperTools/reach-timing-fixture.mjs';
const { modules } = await directorFixture();
const points = {};
for (const [id, motion] of Object.entries(modules.camera04C15.CAMERA_OBSERVATIONS_04C15)) {
  const rows = points[id] = [];
  modules.stage3Points.reachStage3Samples[motion.encounter](
    (x, y, z) => rows.push([Math.fround(x), Math.fround(y), Math.fround(z)]),
    new modules.stage3Generator.Rng(0x82401987));
}
console.log(JSON.stringify(points));
'''
generated = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', point_source], cwd=root))


def curves(slug):
    t = np.linspace(0, 1, 101)
    if slug == 'centaurus':
        x = .88*(2*t-1)
        return [np.stack([x, .15*x+.077*np.sin(x*6.4), 0*x], axis=1)]
    if slug == 'm87':
        x = 1.24*t
        return [np.stack([x, .39*x+.038*np.sin(13*x), .27*x+.038*np.cos(13*x)], axis=1)]
    if slug == 'antennae':
        return [np.stack([side*(.51+(.44+1.21*t)*np.sin(-.62+t*turn)),
                          side*(.31-(.44+1.21*t)*np.cos(-.62+t*turn)+.26*t),
                          side*(.20-.73*t)], axis=1) for side, turn in [(-1, 2.90), (1, 2.47)]]
    if slug == 'tadpole':
        return [np.stack([.24+t*3.04, -.25+.63*t-.39*np.sin(3.2*t),
                          .15+.71*t-.51*np.sin(np.pi*t)], axis=1)]
    if slug == 'hoag':
        a = 2*np.pi*t
        return [np.stack([.95*np.cos(a), .95*.83*np.sin(a), .95*.55*np.sin(a)], axis=1)]
    a = t*2*np.pi
    return [np.stack([side*1.69+1.12*np.cos(a), side*.27+.79*np.sin(a)+.13*(side*1.69+1.12*np.cos(a)),
                      t*0-side*.44], axis=1) for side in [-1, 1]]


def project(draw, points, width):
    points = np.asarray(points)
    rel = points @ np.reshape(draw['basis'], (3, 3)) + draw['center']
    clip = np.c_[rel, np.ones(len(rel))] @ np.reshape(draw['view'], (4, 4)) @ np.reshape(draw['projection'], (4, 4))
    return (clip[:, :2]/clip[:, 3:] * [1, -1]+1)*[width/2, 360]


def feature_metrics(slug, draw, card, image, settled):
    width = image.width
    rgb = np.asarray(image.convert('RGB'), dtype=float)
    def px(points):
        return project(draw, points, width)

    def signal(p):
        x, y = np.round(p).astype(int).T
        return float(np.mean(rgb[y, x]))

    paths = [px(path) for path in curves(slug)]
    center = px([[0, 0, 0]])[0]
    points = np.vstack([*paths, center])
    x, y = points.T
    gap = np.maximum.reduce([card['left']-x, x-card['right'], card['top']-y, y-card['bottom']])
    edge = np.minimum.reduce([x, width-x, y, 720-y])
    if settled:
        assert min(edge) > 0 and min(gap) > 0, (slug, min(edge), min(gap))
    result = dict(viewportMarginPx=float(min(edge)), cardMarginPx=float(min(gap)),
                  centerPx=center.tolist(), extentPx=np.ptp(points, axis=0).tolist())
    cloud = px(generated[targets[slug][0]])
    assert len(cloud) == draw['count']
    u, v = cloud.T
    hidden = (u >= card['left']) & (u <= card['right']) & (v >= card['top']) & (v <= card['bottom'])
    outside = (u < 0) | (v < 0) | (u >= width) | (v >= 720)
    result.update(offscreenPoints=int(outside.sum()), cardCoveredPoints=int(hidden.sum()))
    if settled:
        assert not hidden.any()
        if slug == 'centaurus':
            assert np.all(np.where(outside)[0] >= 18800) and outside.sum() <= 3
        else:
            assert not outside.any()
    if slug == 'centaurus':
        def profile(offset):
            line = curves(slug)[0][26:75]
            line[:, 1] += offset
            return signal(px(line))
        lane, lower, upper = profile(0), profile(-.12), profile(.12)
        assert lane < (lower+upper)/2
        result.update(laneMean=lane, flankMeans=[lower, upper],
                      attenuationFraction=1-2*lane/(lower+upper))
    elif slug == 'm87':
        knots = px([[x, .39*x+.038*math.sin(13*x), .27*x+.038*math.cos(13*x)]
                    for x in [.17, .29, .49, .70, .78, .97, 1.08]])
        result.update(jetLengthPx=math.dist(center, paths[0][-1]),
                      minKnotSpacingPx=min(map(math.dist, knots, knots[1:])))
    elif slug == 'fornax':
        lobes = px([[s*1.69, s*(.27+.13*1.69), -s*.44] for s in [-1, 1]])
        result.update(centerSeparationPx=math.dist(*lobes),
                      innerSpacePx=float(paths[1][:, 0].min()-paths[0][:, 0].max()))
        assert paths[0][:, 0].max() < center[0] < paths[1][:, 0].min()
    elif slug == 'antennae':
        cores = px([[-.35, -.20, -.13], [.36, .25, .12]])
        result.update(nucleiPx=math.dist(*cores), tailTipsPx=math.dist(paths[0][-1], paths[1][-1]))
    elif slug == 'tadpole':
        result.update(hostToTipPx=math.dist(center, paths[0][-1]))
    else:
        radial = np.linalg.norm(paths[0]-center, axis=1)
        gap = signal(center + .57*(paths[0]-center))
        ring = signal(paths[0])
        nucleus = signal(center + .04*(paths[0]-center))
        assert min(nucleus, ring) > gap, (nucleus, gap, ring)
        result.update(minRadiusPx=float(min(radial)), maxRadiusPx=float(max(radial)),
                      nucleusMean=nucleus, gapMean=gap, ringMean=ring)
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
        assert draw['vao'] not in data['deleted'] and draw['opacity'] > .95
        if phase in ('dwell', 'departure'):
            assert draw['progress'] == 1
        assert data['landmarkHide'] == -1
        if target.startswith('galaxy:'):
            host = int(target.split('g')[-1])
            assert radius < 6 and data['galaxyHide'] in (-1, host)
            assert draw['opacity'] == 1
        else:
            assert data['galaxyHide'] == -1
        if state['cardOpacity'] > .5:
            assert 0 <= state['cardRect']['top'] < state['cardRect']['bottom'] <= 720
            if slug in ('m87', 'fornax', 'antennae') or (slug == 'tadpole' and phase == 'dwell'):
                assert state['cardSide'] == ('left' if slug == 'tadpole' else 'right')
                assert state['cardRect']['width'] == (340 if report['label'].endswith('panorama') else 256)
        samples[label] = dict(phase=phase, vao=draw['vao'], points=draw['count'], opacity=draw['opacity'],
                              effect=effect, centerDistance=radius, progress=draw['progress'],
                              galaxyHide=data['galaxyHide'], landmarkHide=data['landmarkHide'], hud=state['hud'],
                              cardSide=state['cardSide'], cardWidth=state['cardRect']['width'])
        if phase == 'dwell':
            phase_state = state['phase']
            mm, ss = divmod(math.ceil(phase_state['duration'] - phase_state['elapsed']), 60)
            assert state['hud'].endswith(f'DEPARTS IN {mm:02d}:{ss:02d}'), (slug, label)
            with Image.open(run[0] / frame['file']) as image:
                samples[label]['features'] = feature_metrics(slug, draw, state['cardRect'], image,
                    label != 'join-after' or slug not in ('antennae', 'tadpole'))
    assert len(vaos) == 1 and len({row['points'] for row in samples.values()}) == 1
    after = report['landmarkAfterDeparture']
    assert after['state']['phase']['kind'] == 'cruise'
    assert vaos <= set(after['probe']['deleted'])
    assert vaos.isdisjoint(row['vao'] for row in after['probe']['draws'])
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
                if slug == 'hoag':
                    # Fixed apertures defined at entry. A moving or disappearing ring
                    # cannot pass merely because we followed its predicted path.
                    matrix = new[2]['join-after']['landmark']['draws'][0]
                    center = project(matrix, [[0, 0, 0]], 1280)[0]
                    curve = project(matrix, curves(slug)[0], 1280)
                    rgb = np.asarray(source_image.convert('RGB'))
                    def sample(scale):
                        x, y = np.round(center + scale*(curve-center)).astype(int).T
                        return float(rgb[y, x].mean())
                    core, gap, ring = sample(.04), sample(.57), sample(1)
                    assert min(core, ring) > gap
                    entry.setdefault('fixedApertures', []).append(dict(nucleus=core, gap=gap, ring=ring))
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
for name, folder in {'checkpointReview': stage.parent / 'v17-remediation04-stage04c-14/app-cards/dist',
                     'candidateReview': stage / 'app-cards/dist', 'production': stage / 'production-review',
                     'planner': stage / 'recipe-host-review/dist'}.items():
    files = {path.relative_to(folder).as_posix(): sha(path) for path in sorted(folder.rglob('*')) if path.is_file()}
    assert 'index.html' in files
    manifest = stage / f'{name}-sha256.json'
    write(manifest, files)
    bundles[name] = dict(files=len(files), manifestSha256=sha(manifest))
assert bundles['candidateReview'] == bundles['planner']
assert bundles['checkpointReview'] == read(root / 'development/remediation04-stage04c-14/numeric/provenance.json')['bundles']['candidateReview']
write(numeric / 'provenance.json', {
    'universeSource': source(root.parent / 'Universe', 'src/'),
    'hostTooling': source(root, 'DeveloperTools/'),
    'reusedLandmarkProbeSha256': sha(root / 'DeveloperTools/remediation04-stage04c-5/landmark-probe.js'),
    'plannerHostAssemblySha256': sha(stage / 'recipe-host-review/TheReachScreensaver.dll'),
    'bundles': bundles,
    'captureBuilds': {
        'tadpole': bundles['candidateReview'],
        'otherFiveBeforeTadpoleCardGuard': read(stage / 'initial-provenance.json')['bundles']['candidateReview'],
    },
    'archiveSha256': sha(stage / 'visual-review.zip'),
    'media': {path.name: sha(path) for path in sorted(visual.iterdir())},
})
