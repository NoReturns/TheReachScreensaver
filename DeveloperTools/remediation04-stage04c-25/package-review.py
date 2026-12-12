"""Verify and package the Stage 04C-25 browser captures and build provenance."""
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

package = root / 'development/remediation04-stage04c-25'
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
    if '-arrokoth-' in label and not label.startswith('motion'):
        label = label.split('-tag-')[0] + '-tag-prepared'
    if not label.startswith('baseline'):
        label += '-review'
    folder = stage / 'review' / label
    report = read(folder / 'record.json')
    bundle = 'review-host'
    expected = stage.parent / 'v17-remediation04-stage04c-24/review-host' if label.startswith('baseline') else stage / bundle
    assert Path(report['dist']) == expected / 'dist'
    assert report['captures'] and not report['errors'], label
    return folder, report, {frame['name']: frame for frame in report['captures']}


def tile(run, name, size):
    with Image.open(run[0] / run[2][name]['file']) as image:
        return image.convert('RGB').resize(size, Image.Resampling.LANCZOS)


targets = dict(arrokoth='arrokoth', arsco='l-v16-ar-scorpii', ulx='l-v13-ngc300ulx1')


def project(draw, points, width):
    rays = np.atleast_2d(points)
    clip = np.c_[rays, np.ones(len(rays))] @ np.reshape(draw['view'], (4, 4)) @ np.reshape(draw['projection'], (4, 4))
    return (clip[:, :2]/clip[:, 3:] * [1, -1]+1)*[width/2, 360]



def measure(slug, frame, image):
    state, probe = frame['state'], frame['landmark']
    kind = state['phase']['kind']
    if kind != 'departure':
        assert state['recipe'] == targets[slug] + '@2'
    row = dict(phase=kind, seconds=frame['visitSeconds'], card=state['cardRect'],
               opacity=state['cardOpacity'], landmarkHide=probe.get('landmarkHide'), galaxyHide=probe.get('galaxyHide'))
    if slug == 'arrokoth':
        surface = probe['surface']
        assert surface['indices'] == geometry[slug]['indices'] and surface['shadow'] == 2560
        assert surface['depth'] and surface['write'] and not surface['blend']
        axes = np.array(surface['model']).reshape(4,4)[:3,:3]
        assert np.allclose(axes @ axes.T, np.eye(3), atol=1e-6) and np.linalg.det(axes)>0
        assert abs(math.hypot(*surface['sun'])-1)<1e-5
        row['surface'] = surface
        return row
    if not probe['draws']:
        assert frame['name'] == 'departure-5s'
        return row
    d = probe['draws'][0]
    e = probe['emission']
    assert d['count'] == geometry[slug]['count'] and d['effect'] == (57 if slug=='arsco' else 23)
    assert e['blend'] and not e['write']
    sec = state['subjectSeconds']
    if kind == 'dwell':
        assert d['progress']==1 and d['opacity']==1
    if slug == 'arsco':
        surface = probe['surface']
        assert surface['write'] and surface['depth'] and not surface['blend'] and e['depth']
        assert surface['opacity']==d['opacity'] and np.allclose(surface['offset'],[.38,.08,0])
        observer = -np.array(d['basis']).reshape(3,3) @ d['center']
        distance = math.dist(surface['offset'], observer)
        depth = lambda r: (.977+.0025*np.clip(r-math.hypot(*d['center']),-1.5,1.5))/.980
        front, back = depth(distance-.245), depth(distance+.245)
        assert front < back
        row['donorFrontBackDepth'] = [front,back]
        row['surface'] = surface
        angle = 10*math.pi*e['motion']
        expected = 10*math.pi*(1+sec/44) if sec is not None else 10*math.pi*d['progress']
        keys=['beat','surface']
    else:
        assert 'surface' not in probe
        angle = 50+62*(e['motion']-1) if e['motion']>1 else 38*d['progress']+12*d['progress']**2
        expected = 50+62*sec/36 if sec is not None else 38*d['progress']+12*d['progress']**2
        keys=['north','core','south']
    err=abs(math.remainder(angle-expected,2*math.pi))
    assert err<.00001,(slug,kind,err)
    pts=np.array([geometry[slug]['groups'][k]['center'] for k in keys])
    rays=pts @ np.array(d['basis']).reshape(3,3)+d['center']
    pixels=project(d,rays,image.width)
    row.update(rangeRadii=math.hypot(*d['center']), progress=d['progress'], layer=d['opacity'],
               points=d['count'], emission=e, subjectSeconds=sec, phaseErrorRad=err,
               projectedPx=dict(zip(keys,pixels.tolist())), separationPx=math.dist(pixels[0],pixels[-1]))
    if kind=='dwell':
        assert row['separationPx']>50 and (pixels>[0,0]).all() and (pixels<[image.width,720]).all()
        assert row['galaxyHide']==(16 if slug=='ulx' else 0) and row['landmarkHide']==-1
    return row


def validate_visit(run, slug):
    frames = {}
    for key, f in run[2].items():
        with Image.open(run[0] / f['file']) as image:
            frames[key] = measure(slug, f, image)
    return dict(label=run[1]['label'], frames=frames)


geometry = json.loads(subprocess.check_output(['node', str(Path(__file__).with_name('geometry.mjs'))], cwd=root))
write(numeric / 'geometry.json', geometry)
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
    ten = capture(f'endpoint-{slug}-outbound-r2-b600-tag-ten')
    entry['candidate']['tenMinutes'] = validate_visit(ten, slug)
    identity = capture(f'identity-{slug}-outbound-r2-b360-tag-fields')
    entry['identity'] = validate_visit(identity, slug)
    if slug == 'arrokoth':
        entry['preparedCruise'] = {run[1]['label']:run[1]['cruiseReadiness'] for run in (old,new,identity,extended,wide,ten)}
        entry['coldSeekMissingSurface'] = {p.parent.name:[f['name'] for f in read(p)['captures'] if 'surface' not in f['landmark']]
            for p in (stage/'review').glob('*arrokoth*r2*/record.json') if 'prepared' not in p.parent.name}
        clip = [f['surface'] for f in entry['identity']['frames'].values()]
        assert all(np.allclose(f['model'][4:7],clip[0]['model'][4:7],atol=1e-6) for f in clip)
        assert len({tuple(f['light']) for f in clip}) >= 6
        for label, sample in entry['preparedCruise'].items():
            times = sample['milestones']
            assert times['requested'] <= times['cpu-ready'] <= times['program-ready']
            if 'first-submit' in times:
                assert times['program-ready'] <= times['first-submit']
            else:
                assert label.startswith('identity-') and entry['identity']['frames']['early']['surface']['indices']
    tiles_first = (new, 'settling', 'R2 observation')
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
                             visitStepSeconds=1/run[1]['clip']['fps'], frameDurationMs=180, countdown=countdown)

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
for name, folder in {'checkpointReview': stage.parent / 'v17-remediation04-stage04c-24/review-host/dist',
                     'candidateReview': stage / 'review-host/dist', 'production': stage / 'offline-final'}.items():
    files = {path.relative_to(folder).as_posix(): sha(path) for path in sorted(folder.rglob('*')) if path.is_file()}
    assert 'index.html' in files
    manifest = stage / f'{name}-sha256.json'
    write(manifest, files)
    bundles[name] = dict(files=len(files), manifestSha256=sha(manifest))

assert bundles['checkpointReview'] == read(root / 'development/remediation04-stage04c-24/numeric/provenance.json')['bundles']['candidateReview']
write(numeric / 'provenance.json', {
    'universeSource': source(root.parent / 'Universe', 'src/'),
    'hostTooling': source(root, 'DeveloperTools/'),
    'reusedLandmarkProbeSha256': sha(root / 'DeveloperTools/remediation04-stage04c-5/landmark-probe.js'),
    'reusedIdentitySha256': sha(root / 'DeveloperTools/remediation04-stage04c-21/identity.js'),
    'reusedMasksSha256': sha(root / 'DeveloperTools/remediation04-stage04c-15/masks.js'),
    'plannerHostAssemblySha256': sha(stage / 'review-host/TheReachScreensaver.dll'),
    'bundles': bundles,
    'captureBuilds': {'allCandidates': 'candidateReview', 'baseline': 'checkpointReview'},
    'archiveSha256': sha(stage / 'visual-review.zip'),
    'media': {path.name: sha(path) for path in sorted(visual.iterdir())},
})
