"""Verify and package the Stage 04C-17 browser captures and build provenance."""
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

package = root / 'development/remediation04-stage04c-17'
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
    if '-chain-' in label and label.endswith(('-final', '-panorama')):
        label = label.replace('-tag-', '-tag-narrow-')
    if label.startswith('motion-polar-'):
        label = label.replace('-tag-', '-tag-projection-')
    folder = stage / 'review' / label
    report = read(folder / 'record.json')
    assert report['captures'] and not report['errors'], label
    return folder, report, {frame['name']: frame for frame in report['captures']}


def tile(run, name, size):
    with Image.open(run[0] / run[2][name]['file']) as image:
        return image.convert('RGB').resize(size, Image.Resampling.LANCZOS)


targets = {'stream': ('l-sgr-stream', 3, 23000), 'chain': ('l-markarian-chain', 0, 19250),
           'm82': ('galaxy:g20', 0, 20820), 'polar': ('l-ngc4650a', 0, 21000)}

# Load only the original sample functions in memory, excluding shader imports.
point_source = r'''
import { directorFixture, web } from './DeveloperTools/reach-timing-fixture.mjs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const { modules } = await directorFixture();
const requireWeb = createRequire(resolve(web, 'package.json'));
const { rolldown } = await import(pathToFileURL(requireWeb.resolve('rolldown')));
const input = resolve(web, 'src/reach/ReachStage1View.ts');
const build = await rolldown({ input, plugins: [{ name: 'measure-legacy',
  load(id) {
    if (id.endsWith('ReachStage1View.ts')) return "import { Vector3 } from 'three'; import { reachEncounterEase } from './ReachStage1';" +
      readFileSync(input, 'utf8').split('const buildSamples:')[0].split('import { reachStreamTrack }').map((s,i) => i ? 'import { reachStreamTrack }'+s : '').join('') + '\nexport { tidalStream, chain, wind, polarRing };';
  } }] });
const { output } = await build.generate({ format: 'cjs' });
await build.close();
const mod = { exports: {} };
new Function('module', 'exports', 'require', output[0].code)(mod, mod.exports, requireWeb);
const points = {};
for (const [id, name] of Object.entries({ 'l-sgr-stream': 'tidalStream', 'l-markarian-chain': 'chain',
    'galaxy:g20': 'wind', 'l-ngc4650a': 'polarRing' })) {
  const rows = points[id] = [];
  mod.exports[name]((x, y, z, size, weight) => rows.push([x,y,z,weight].map(Math.fround)),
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
    # Zero-weight outer M82 disc samples emit no light.
    points = points[points[:, 3] > 0, :3]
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

    if slug == 'stream':
        stream, remnant = group(slice(19500)), group(slice(19500, None))
        assert stream['meanRGB'][2] > stream['meanRGB'][0]
        result.update(stream=stream, remnant=remnant,
                      remnantPx=projected[19500:].mean(axis=0).tolist())
    elif slug == 'chain':
        members = projected.reshape(7, 2750, 2).mean(axis=1)
        assert min(np.diff(members[:, 0])) > 0
        result.update(membersPx=members.tolist(), adjacentPx=np.linalg.norm(np.diff(members, axis=0), axis=1).tolist(),
                      galaxies=[group(slice(i*2750, (i+1)*2750)) for i in range(7)])
    elif slug == 'm82':
        lower, upper = projected[:6510], projected[6510:13020]
        assert lower[:, 1].mean() > center[1] > upper[:, 1].mean()
        result.update(lower=group(slice(6510)), upper=group(slice(6510, 13020)),
                      disc=group(slice(13020, -1800)), launch=group(slice(-1800, None)),
                      separationPx=math.dist(lower.mean(axis=0), upper.mean(axis=0)),
                      windHeightPx=float(lower[:, 1].max() - upper[:, 1].min()))
        for side in ('lower', 'upper'):
            r, g, b = result[side]['meanRGB']
            assert r > b and r > g
    else:
        def direction(part):
            vec = np.linalg.eigh(np.cov(part.T))[1][:, -1]
            return math.degrees(math.atan2(vec[1], vec[0])) % 180
        host, ring = projected[2800:9300], projected[9300:]
        delta = abs(direction(host) - direction(ring))
        separation = min(delta, 180 - delta)
        inner = float(np.linalg.norm(ring - center, axis=1).min())
        assert separation > 40 and inner > 0
        result.update(host=group(slice(9300)), ring=group(slice(9300, None)),
                      hostDegrees=direction(host), ringDegrees=direction(ring),
                      projectedAxisDifference=separation, nearestRingCenterPx=inner,
                      armReachBeyondHostPx=[float(host[:, 1].min()-ring[:, 1].min()),
                                            float(ring[:, 1].max()-host[:, 1].max())])
    return result


def environment(slug, data, draw, width):
    cat = data['local']
    rel = np.asarray(cat['positions']).reshape(-1, 3) - cat['camera']
    ratios = np.linalg.norm(rel, axis=1) / cat['radii']
    clouds = data['clouds']
    fades = [row['fade'] for row in clouds]
    result = dict(localHide=cat['hide'], sampleCount=len(rel), cloudFades=fades)
    if slug in ('stream', 'm82'):
        index = 0 if slug == 'stream' else 20
        assert ratios[index] < 6  # galaxy.vert close-range sprite LOD
        matches = [c['fade'] for c in clouds if np.linalg.norm(c['center']-rel[index]) < 5]
        if slug == 'stream':
            assert matches and all(abs(f-.45) < .001 for f in matches)
        else:
            assert not matches
        result.update(hostIndex=index, distanceInRadii=float(ratios[index]), matchingCloudFades=matches)
    elif slug == 'chain':
        assert all(f <= .03001 for f in fades)
        members = project(draw, np.asarray(generated[targets[slug][0]])[:, :3], width).reshape(7, 2750, 2).mean(axis=1)
        camera = rel @ np.reshape(draw['view'], (4, 4))[:3, :3]
        front = (camera[:, 2] < 0) & (ratios > 6) & (np.arange(len(rel)) != cat['hide'])
        pixels = project(dict(draw, center=[0, 0, 0], basis=np.eye(3)), rel[front], width)
        distances = np.linalg.norm(pixels[:, None, :] - members[None, :, :], axis=2)
        result.update(nearestCataloguePx=distances.min(axis=0).tolist(),
                      nearestCatalogueIndex=np.flatnonzero(front)[distances.argmin(axis=0)].tolist())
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
        assert data['local']['hide'] == data['galaxyHide'] or phase == 'demonstration'
        if state['cardOpacity'] > .5:
            assert 0 <= state['cardRect']['top'] < state['cardRect']['bottom'] <= 720
            if phase == 'dwell' and slug == 'chain':
                assert state['cardSide'] == 'left'
                assert state['cardRect']['width'] == (340 if report['label'].endswith('panorama') else 256)
        samples[label] = dict(phase=phase, vao=draw['vao'], points=draw['count'], opacity=draw['opacity'],
                              effect=effect, centerDistance=radius, progress=draw['progress'],
                              galaxyHide=data['galaxyHide'], landmarkHide=data['landmarkHide'], hud=state['hud'],
                              cardSide=state['cardSide'], cardWidth=state['cardRect']['width'])
        if phase == 'dwell':
            samples[label]['environment'] = environment(slug, data, draw, 3840 if report['label'].endswith('panorama') else 1280)
        if phase == 'demonstration' and state['cardOpacity'] > .5:
            with Image.open(run[0] / frame['file']) as image:
                samples[label]['closePass'] = feature_metrics(slug, draw, state['cardRect'], image, False)
        if phase == 'dwell':
            phase_state = state['phase']
            mm, ss = divmod(math.ceil(phase_state['duration'] - phase_state['elapsed']), 60)
            assert state['hud'].endswith(f'DEPARTS IN {mm:02d}:{ss:02d}'), (slug, label)
            with Image.open(run[0] / frame['file']) as image:
                samples[label]['features'] = feature_metrics(slug, draw, state['cardRect'], image,
                    label != 'join-after' or slug in ('stream', 'polar'))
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
                if slug == 'polar':
                    draw = frame['landmark']['draws'][0]
                    metrics = feature_metrics(slug, draw, frame['state']['cardRect'], source_image, True)
                    entry.setdefault('ringSequence', []).append(metrics)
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
for name, folder in {'checkpointReview': stage.parent / 'v17-remediation04-stage04c-16/app-cards/dist',
                     'candidateReview': stage / 'app-cards/dist', 'production': stage / 'production-review',
                     'planner': stage / 'recipe-host-review/dist'}.items():
    files = {path.relative_to(folder).as_posix(): sha(path) for path in sorted(folder.rglob('*')) if path.is_file()}
    assert 'index.html' in files
    manifest = stage / f'{name}-sha256.json'
    write(manifest, files)
    bundles[name] = dict(files=len(files), manifestSha256=sha(manifest))
assert bundles['candidateReview'] == bundles['planner']
assert bundles['checkpointReview'] == read(root / 'development/remediation04-stage04c-16/numeric/provenance.json')['bundles']['candidateReview']
write(numeric / 'provenance.json', {
    'universeSource': source(root.parent / 'Universe', 'src/'),
    'hostTooling': source(root, 'DeveloperTools/'),
    'reusedLandmarkProbeSha256': sha(root / 'DeveloperTools/remediation04-stage04c-5/landmark-probe.js'),
    'plannerHostAssemblySha256': sha(stage / 'recipe-host-review/TheReachScreensaver.dll'),
    'bundles': bundles,
    'captureBuilds': {
        'chainAndPolarMotion': bundles['candidateReview'],
        'otherCapturesBeforeChainCard': dict(files=len(read(stage / 'initial.json')),
                                                  manifestSha256=sha(stage / 'initial.json')),
    },
    'archiveSha256': sha(stage / 'visual-review.zip'),
    'media': {path.name: sha(path) for path in sorted(visual.iterdir())},
})
