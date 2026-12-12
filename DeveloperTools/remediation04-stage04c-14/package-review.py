"""Verify and package the Stage 04C-14 browser captures and build provenance."""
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

package = root / 'development/remediation04-stage04c-14'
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


# StarCatalog.ts stores 24 bytes per star after the 12-byte header.
stars = np.fromfile(stage / 'app-cards/dist/data/stars.bin', dtype='<f4', offset=12).reshape(-1, 6)[:, :3]
strands = read(stage / 'strands.json')


def feature_metrics(slug, draw, width, card, image):
    def mul(m, v):
        return [sum(m[i + len(v)*j] * x for j, x in enumerate(v)) for i in range(len(v))]

    gaps = []

    def project(point):
        rel = [x+y for x, y in zip(draw['center'], mul(draw['basis'], point))]
        x, y, _, w = mul(draw['projection'], mul(draw['view'], rel + [1]))
        u, v = width/2 * (1+x/w), 360 * (1-y/w)
        assert w > 0 and 0 < u < width and 0 < v < 720
        assert not (card['left'] <= u <= card['right'] and card['top'] <= v <= card['bottom'])
        gaps.append(max(u-card["right"], card["left"]-u, v-card["bottom"], card["top"]-v))
        return u, v

    if slug == 'barnard68':
        center = project([0, 0, 0])
        companion = project([-.96, -.84, .05])
        # Reference ray to a fixed point on the authored star plane.
        reference = project([114 if np.dot(draw['basis'][:3], draw['center']) > 0 else -114, 0, -420])
        core = math.dist(project([-.35, 0, 0]), project([.35, 0, 0]))
        for point in [[.30, .04, .05], [-.20, .42, -.06], [-.36, -.24, .04], [.10, -.40, -.05],
                      [.16, .46, .05], [-.42, .14, 0], [-.64, -.64, .03]]:
            project(point)
        y, x = np.ogrid[:720, :width]
        r = np.hypot(x-center[0], y-center[1]) / core
        rgb = np.asarray(image.convert('RGB'))
        def mean(lo, hi):
            return rgb[(r >= lo) & (r < hi) & (x > card['right'])].mean(axis=0).tolist()
        return dict(coreDiameterPx=core, companionDistancePx=math.dist(center, companion),
                    centerPx=center, referencePx=reference, minCardGapPx=min(gaps),
                    coreRGB=mean(0, .5), rimRGB=mean(1.2, 1.7), fieldRGB=mean(2.6, 3.2))

    lines = [[project(point) for point in strand] for strand in strands]
    mid = [line[len(line)//2] for line in lines]
    # Sample the actual projected ridges, including the bent strand.
    rgb = np.asarray(image.convert('RGB'), dtype=float)
    def contrast(line):
        blue = []
        for u, v in line[len(line)//4:3*len(line)//4]:
            x, y = round(u), round(v)
            patch = rgb[y-1:y+2, x-1:x+2]
            blue.append(float((patch[:, :, 2] - patch[:, :, 0]).max()))
        return float(np.median(blue))
    sickle = [project([x/7.5, y/7.5, z]) for x, y, z in [
        (1.65, 3.10, 0), (1.75, 3.47, .02), (2.35, 3.72, .03), (2.73, 3.52, .01),
        (3.12, 3.74, 0), (3.37, 4.05, -.01), (3.75, 3.60, 0), (4, 2.96, .02),
        (4.25, 2.38, .03), (4.72, 1.95, .02)]]
    pistol = project([2.99/7.5, 1.75/7.5, .01])
    return dict(minCardGapPx=min(gaps), sickleSpanPx=math.dist(sickle[0], sickle[-1]),
                pistolToSicklePx=min(math.dist(pistol, p) for p in sickle),
                strandChordsPx=[math.dist(line[0], line[-1]) for line in lines],
                bundleMedianBlueMinusRed=[float(np.median([contrast(l) for l in lines[i:j]]))
                                          for i, j in [(0, 8), (8, 14), (14, 21), (21, 22)]],
                bundleMidpointsPx=mid)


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
        assert draw['effect'] == {'barnard68': 61, 'radioarc': 62}[slug]
        radius = math.hypot(*draw['center'])
        assert draw['count'] == {'barnard68': 49240, 'radioarc': 5820}[slug]
        if label == 'demo-early':
            assert draw['progress'] <= .081
        if label == 'demo-reveal':
            assert abs(draw['progress'] - (.85 if slug == 'barnard68' else .37)) < .001
        mix = {'demo-view': 1, 'demo-reveal': .5}.get(label, 0)
        assert abs(draw['bandMix'] - mix) < .001
        bands = ('Visible light', 'Near-infrared, false colour') if slug == 'barnard68' else (
            'Radio waves, false colour', 'Visible light: the Arc is hidden')
        band = state['card'].split('Now showing')[1].strip().split('Observed')[0].strip()
        assert band in bands and (mix == .5 or band == bands[mix])
        assert draw['vao'] not in data['deleted'] and draw['count'] and draw['opacity'] > .95
        phase = state['phase']['kind']
        if phase in ('dwell', 'departure'):
            assert draw['progress'] == 1
        if label in ('demo-early', 'demo-reveal', 'demo-view', 'demo-final', 'join-after', 'dwell-view', 'card-clearance'):
            width = 320 if slug == 'radioarc' and not report['label'].endswith('panorama') else 340
            assert state['cardSide'] == ('left' if slug == 'barnard68' else 'right')
            assert abs(state['cardRect']['width'] - width) < .1
            assert 0 <= state['cardRect']['top'] < state['cardRect']['bottom'] <= 720
        mask = data['catalogue']['hideIndex']
        samples[label] = dict(phase=phase, vao=draw['vao'], points=draw['count'], opacity=draw['opacity'],
                              effect=draw["effect"], centerDistance=radius, progress=draw['progress'], hiddenGalaxy=mask, hud=state['hud'],
                              cardSide=state['cardSide'], cardWidth=state['cardRect']['width'])
        samples[label].update(band=band, bandMix=draw['bandMix'])
        if slug == 'barnard68':
            nearest = float(np.linalg.norm(stars-data['catalogue']['cameraPc'], axis=1).min())
            assert nearest > (radius + 4.2) * .0606
            samples[label].update(nearestCataloguePc=nearest, cloudCenterPc=radius*.0606)
        if phase == 'dwell':
            phase_state = state['phase']
            mm, ss = divmod(math.ceil(phase_state['duration'] - phase_state['elapsed']), 60)
            assert state['hud'].endswith(f'DEPARTS IN {mm:02d}:{ss:02d}'), (slug, label)
            with Image.open(run[0] / frame['file']) as image:
                samples[label]['features'] = feature_metrics(slug, draw, image.width, state['cardRect'], image)
    assert len(vaos) == 1 and len({row['points'] for row in samples.values()}) == 1
    after = report['landmarkAfterDeparture']
    assert after['state']['phase']['kind'] == 'cruise'
    assert vaos <= set(after['probe']['deleted'])
    assert vaos.isdisjoint(row['vao'] for row in after['probe']['draws'])
    mask = after['probe']['catalogue']['hideIndex']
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
        assert state['phase']['kind'] == 'dwell' and state['recipe'] == f'l-v17-{slug}@{revision}'
    assert old[2]['demo-final']['state']['cardOpacity'] < .03
    assert new[2]['demo-final']['state']['cardOpacity'] == new[2]['join-after']['state']['cardOpacity'] == 1
    for key in ('demo-early', 'demo-view', 'demo-reveal', 'demo-final'):
        assert old[2][key]['state']['card'].split('Now showing')[1].strip().split('Observed')[0].strip() in new[2][key]['state']['card']
    entry = results[slug] = {'historical': old[1]['label'],
                             'candidate': {'outbound': validate_visit(new, slug),
                                           'inbound': validate_visit(extended, slug)}}
    entry['candidate']['wide'] = validate_visit(wide, slug)
    tiles = [(old, 'demo-early', 'R1 opening'), (old, 'demo-view', 'R1 near-infrared' if slug == 'barnard68' else 'R1 visible light'),
             (old, 'demo-final', 'R1 demonstration end'),
             (old, 'dwell-view', 'R1 observation hold'), (new, 'demo-early', 'R2 opening'),
             (new, 'demo-view', 'R2 near-infrared' if slug == 'barnard68' else 'R2 visible light'),
             (new, 'demo-final', 'R2 demonstration end'), (new, 'join-after', 'R2 observation entry'),
             (new, 'dwell-view', 'R2 mid-observation'), (new, 'dwell-final', 'R2 late observation'),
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
for name, folder in {'checkpointReview': stage.parent / 'v17-remediation04-stage04c-13/app-cards/dist',
                     'candidateReview': stage / 'app-cards/dist', 'production': stage / 'production-review',
                     'planner': stage / 'recipe-host-review/dist'}.items():
    files = {path.relative_to(folder).as_posix(): sha(path) for path in sorted(folder.rglob('*')) if path.is_file()}
    assert 'index.html' in files
    manifest = stage / f'{name}-sha256.json'
    write(manifest, files)
    bundles[name] = dict(files=len(files), manifestSha256=sha(manifest))
assert bundles['candidateReview'] == bundles['planner']
assert bundles['checkpointReview'] == read(root / 'development/remediation04-stage04c-13/numeric/provenance.json')['bundles']['candidateReview']
write(numeric / 'provenance.json', {
    'universeSource': source(root.parent / 'Universe', 'src/'),
    'hostTooling': source(root, 'DeveloperTools/'),
    'reusedLandmarkProbeSha256': sha(root / 'DeveloperTools/remediation04-stage04c-5/landmark-probe.js'),
    'plannerHostAssemblySha256': sha(stage / 'recipe-host-review/TheReachScreensaver.dll'),
    'bundles': bundles,
    'archiveSha256': sha(stage / 'visual-review.zip'),
    'media': {path.name: sha(path) for path in sorted(visual.iterdir())},
})
