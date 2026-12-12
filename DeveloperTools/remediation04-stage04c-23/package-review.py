"""Verify and package the Stage 04C-23 browser captures and build provenance."""
import hashlib
from pathlib import Path
import json
import math
import numpy as np
import subprocess
import sys
from zipfile import ZipFile

from PIL import Image, ImageDraw, ImageFont

sys.dont_write_bytecode = True
from capture import clips, root, stage, titles

package = root / 'development/remediation04-stage04c-23'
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
    bundle = 'recipe-host'
    expected = stage.parent / 'v17-remediation04-stage04c-22/recipe-host' if label.startswith('baseline') else stage / bundle
    assert Path(report['dist']) == expected / 'dist'
    assert report['captures'] and not report['errors'], label
    return folder, report, {frame['name']: frame for frame in report['captures']}


def tile(run, name, size):
    with Image.open(run[0] / run[2][name]['file']) as image:
        return image.convert('RGB').resize(size, Image.Resampling.LANCZOS)


targets = dict(nova='l-v12-m31nova', sn1885a='l-v13-sn1885a', ngc404='l-v12-ngc404', milkyway='galaxy:g0')
regions = json.loads(subprocess.check_output(['node', str(Path(__file__).with_name('regions.mjs'))], cwd=root))
write(numeric / 'regions.json', regions)


def project(draw, points, width):
    rays = np.atleast_2d(points)
    clip = np.c_[rays, np.ones(len(rays))] @ np.reshape(draw['view'], (4, 4)) @ np.reshape(draw['projection'], (4, 4))
    return (clip[:, :2]/clip[:, 3:] * [1, -1]+1)*[width/2, 360]


def measure(slug, frame, image):
    state, probe = frame['state'], frame['landmark']
    if state['phase']['kind'] != 'departure':
        assert state['recipe'] == targets[slug] + '@2'
    row = dict(phase=state['phase']['kind'], seconds=frame['visitSeconds'], card=state['cardRect'],
               opacity=state['cardOpacity'], landmarkHide=probe.get('landmarkHide'), earth=probe['earth'])
    if not probe['draws']:
        assert frame['name'] == 'departure-5s' or (slug == 'milkyway' and frame['name'] in ('demo-early', 'demo-0.08'))
        return row
    d = probe['draws'][0]
    assert (d['effect'], d['count']) == dict(nova=(10,9361), sn1885a=(20,24900), ngc404=(15,15802), milkyway=(0,96823))[slug]
    basis = np.reshape(d['basis'], (3, 3))
    center = np.array(d['center'])
    width = image.width
    progress = d['progress']
    row.update(rangeRadii=float(np.linalg.norm(center)), progress=progress, layer=d['opacity'], points=d['count'])
    if row['phase'] == 'dwell':
        fade = max(0, (row['rangeRadii']-3.5)/3) if slug == 'nova' else 0
        assert progress == 1 and abs(d['opacity'] - (1-fade*fade*(3-2*fade))) < 1e-6
    if slug == 'milkyway':
        assert np.max(np.abs(np.array(d['basis']) - regions['basis'])) < 1e-6
        cam = np.array(probe['catalogue']['cameraPc'])
        assert np.linalg.norm(cam + center * regions['radius'] - regions['center']) < .03
        row['heightPc'] = float(-center @ basis[1] * regions['radius'])
        if row['phase'] == 'dwell':
            assert row['heightPc'] > 50000 and row['rangeRadii'] > 3.8
            assert row['earth'] and row['earth']['label'] == 'Earth'
        if row['earth']:
            marker = np.array([float(row['earth'][key][:-1]) for key in ('left','top')])*[width/100,7.2]
            row['locatorErrorPx'] = float(np.linalg.norm(marker - project(d, -cam, width)[0]))
            assert row['locatorErrorPx'] < .01
        xyz = np.array([r['xyz'] for r in regions['regions']])
        pixels = project(d, xyz @ basis + center, width)
        row['regionsInFrame'] = int(((pixels >= 0) & (pixels < [width,720])).all(axis=1).sum())
        if row['phase'] == 'dwell':
            assert row['regionsInFrame'] == len(xyz)
    else:
        point = dict(nova=[.04,.035,.08], sn1885a=[-.13,.055,.04], ngc404=[0,0,0])[slug]
        x,y = project(d, point @ basis + center, width)[0]
        row['featurePx'] = [x,y]
        patch = np.asarray(image.convert('RGB'), dtype=float)
        def mean(radius):
            return float(patch[int(y)-radius:int(y)+radius, int(x)-radius:int(x)+radius].mean())
        row['meanRGB12'] = mean(6)
        row['meanRGB100'] = mean(50)
        if slug == 'sn1885a' and row['phase'] != 'departure':
            # Equal-sized boxes on the two flanks, outside the modeled silhouette.
            flanks = project(d, np.array([[-.88,.055,.04],[.62,.055,.04]]) @ basis + center, width)
            row['flankRGB100'] = [float(patch[int(v)-50:int(v)+50,int(u)-50:int(u)+50].mean()) for u,v in flanks]
            if row['phase'] == 'dwell':
                assert row['meanRGB100'] < np.mean(row['flankRGB100'])
        if slug == 'sn1885a' and state['cardOpacity'] > .1:
            row['band'] = state['card'].split('Absorption band\n')[1].splitlines()[0]
    return row


def validate_visit(run, slug):
    frames = {}
    for key, f in run[2].items():
        with Image.open(run[0] / f['file']) as image:
            frames[key] = measure(slug, f, image)
    return dict(label=run[1]['label'], frames=frames)


def specialist(slug, identity, rows):
    hashes = set()
    for name, frame in identity[2].items():
        probe = frame['landmark']
        row = rows[name]
        fields = [x for x in probe['fields'] if x['count']]
        star, = [x for x in fields if x['count'] == 109401 and x['kind'] == 'stars']
        galaxies = [x['hide'] for x in fields if x['kind'] == 'galaxies']
        assert star['hide'] == 0 and star['target'] == -1 and galaxies
        assert row['landmarkHide'] == (24 if slug == 'sn1885a' else -1)
        row.update(fields=fields, clouds=probe['clouds'])
        if slug == 'milkyway' and name == 'demo-0.08':
            assert not probe['draws']
        else:
            assert probe['subject']['count'] == row['points']
        if probe.get('subject'):
            hashes.add(probe['subject']['positionFNV'])
        if slug in ('nova', 'sn1885a'):
            assert galaxies == [1] and star['second'] == -1
            cloud = min(probe['clouds'], key=lambda c: math.hypot(*c['center']))
            assert abs(cloud['fade'] - (1 if slug == 'nova' else .03)) < 1e-6
        elif slug == 'ngc404':
            opening = name in ('demo-0.08','demo-0.22')
            assert star['second'] == (5012 if opening else -1) and galaxies == ([0] if opening else [-1])
            fg = np.array(probe['subject']['foreground'])
            row['foregroundPc'] = float(np.linalg.norm(fg)*2400)
            if opening:
                assert 60 < row['foregroundPc'] < 61
                d = probe['draws'][0]
                axis = np.array(d['center']) / row['rangeRadii']
                ray = axis + (fg / np.linalg.norm(fg) - axis)*48
                row['mirachPx'] = project(d, ray, 1280)[0].tolist()
                row['separationPx'] = math.dist(row['mirachPx'],row['featurePx'])
                assert row['separationPx'] > 40
            else:
                assert row['foregroundPc'] > 120
        else:
            assert star['second'] == -1 and galaxies == ([-1] if name == 'terminal' else [0])
            if name in ('demo-0.25','demo-0.36','demo-0.46'):
                center = np.array(probe['draws'][0]['center'])*regions['radius']
                cloud, = [c for c in probe['clouds'] if np.linalg.norm(c['center']-center) < .1]
                assert abs(cloud['fade'] + row['layer'] - 1) < 1e-6
                t = (row['rangeRadii']-.94)/1.42
                assert abs(t*t*(3-2*t) - row['layer']) < 1e-6
    assert len(hashes) == 1
    if slug == 'milkyway':
        assert hashes == {regions['positionFNV']}
    if slug == 'nova':
        assert rows['demo-0.465']['meanRGB12'] > max(rows[k]['meanRGB12'] for k in ('demo-0.34','demo-0.66','terminal')) + 50
    if slug == 'sn1885a':
        assert rows['demo-0.45']['band'] == 'Calcium' and rows['terminal']['band'] == rows['demo-0.62']['band'] == 'Iron'
    return hashes.pop()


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
        assert state['phase']['kind'] == 'dwell' and state['recipe'] == f'{targets[slug]}@{revision}'
    assert old[2]['demo-final']['state']['cardOpacity'] < .03
    assert new[2]['demo-final']['state']['cardOpacity'] == new[2]['join-after']['state']['cardOpacity'] == 1
    entry = results[slug] = {'historical': old[1]['label'],
                             'candidate': {'outbound': validate_visit(new, slug),
                                           'inbound': validate_visit(extended, slug)}}
    entry['candidate']['wide'] = validate_visit(wide, slug)
    entry['candidate']['tenMinutes'] = validate_visit(capture(f'endpoint-{slug}-outbound-r2-b600-tag-ten'), slug)
    identity = capture(f'identity-{slug}-outbound-r2-b360-tag-fields')
    entry['identity'] = validate_visit(identity, slug)
    entry['positionFNV'] = specialist(slug, identity, entry['identity']['frames'])
    tiles_first = (new, 'settling', 'R2 settling')
    tiles = [(old, 'demo-early', 'R1 opening'), (old, 'demo-view', 'R1 demonstration'),
             (old, 'demo-final', 'R1 demonstration end'),
             (old, 'dwell-view', 'R1 observation hold'),
             (new, 'demo-view', 'R2 demonstration'),
             (new, 'demo-final', 'R2 demonstration end'), (new, 'join-after', 'R2 observation entry'), tiles_first,
             (new, 'dwell-view', 'R2 mid-observation'), (new, 'dwell-final', 'R2 observation end'),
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
                entry.setdefault('sequence', []).append(measure(slug, frame, source_image))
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
for name, folder in {'checkpointReview': stage.parent / 'v17-remediation04-stage04c-22/recipe-host/dist',
                     'candidateReview': stage / 'recipe-host/dist', 'production': stage / 'production-narrow'}.items():
    files = {path.relative_to(folder).as_posix(): sha(path) for path in sorted(folder.rglob('*')) if path.is_file()}
    assert 'index.html' in files
    manifest = stage / f'{name}-sha256.json'
    write(manifest, files)
    bundles[name] = dict(files=len(files), manifestSha256=sha(manifest))

assert bundles['checkpointReview'] == read(root / 'development/remediation04-stage04c-22/numeric/provenance.json')['bundles']['candidateReview']
write(numeric / 'provenance.json', {
    'universeSource': source(root.parent / 'Universe', 'src/'),
    'hostTooling': source(root, 'DeveloperTools/'),
    'reusedLandmarkProbeSha256': sha(root / 'DeveloperTools/remediation04-stage04c-5/landmark-probe.js'),
    'reusedIdentitySha256': sha(root / 'DeveloperTools/remediation04-stage04c-21/identity.js'),
    'reusedCloudProbeSha256': sha(root / 'DeveloperTools/remediation04-stage04c-17/catalogue.js'),
    'reusedMasksSha256': sha(root / 'DeveloperTools/remediation04-stage04c-15/masks.js'),
    'plannerHostAssemblySha256': sha(stage / 'recipe-host/TheReachScreensaver.dll'),
    'bundles': bundles,
    'captureBuilds': {'allCandidates': 'candidateReview', 'baseline': 'checkpointReview'},
    'archiveSha256': sha(stage / 'visual-review.zip'),
    'media': {path.name: sha(path) for path in sorted(visual.iterdir())},
})
