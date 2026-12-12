"""Verify and package the Stage 04C-24 browser captures and build provenance."""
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

package = root / 'development/remediation04-stage04c-24'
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
    if not label.startswith('baseline'):
        label += '-review'
    folder = stage / 'review' / label
    report = read(folder / 'record.json')
    bundle = 'review-host'
    expected = stage.parent / 'v17-remediation04-stage04c-23/recipe-host' if label.startswith('baseline') else stage / bundle
    assert Path(report['dist']) == expected / 'dist'
    assert report['captures'] and not report['errors'], label
    return folder, report, {frame['name']: frame for frame in report['captures']}


def tile(run, name, size):
    with Image.open(run[0] / run[2][name]['file']) as image:
        return image.convert('RGB').resize(size, Image.Resampling.LANCZOS)


targets = {slug: 'l-v16-' + ('dragon-arc' if slug == 'dragon' else slug) for slug in titles}


def project(draw, points, width):
    rays = np.atleast_2d(points)
    clip = np.c_[rays, np.ones(len(rays))] @ np.reshape(draw['view'], (4, 4)) @ np.reshape(draw['projection'], (4, 4))
    return (clip[:, :2]/clip[:, 3:] * [1, -1]+1)*[width/2, 360]


def smooth(lo, hi, x):
    t = max(0, min(1, (x-lo)/(hi-lo)))
    return t*t*(3-2*t)


def measure(slug, frame, image):
    state, probe = frame['state'], frame['landmark']
    if state['phase']['kind'] != 'departure':
        assert state['recipe'] == targets[slug] + '@2'
    row = dict(phase=state['phase']['kind'], seconds=frame['visitSeconds'], card=state['cardRect'],
               opacity=state['cardOpacity'], landmarkHide=probe.get('landmarkHide'))
    if not probe['draws']:
        assert frame['name'] == 'departure-5s'
        return row
    d = probe['draws'][0]
    assert (d['effect'], d['count']) == {'dragon':(55,12932), 'zigzag':(0,2022),
                                         '3c236':(56,13735), '3c279':(59,11265)}[slug]
    r = math.hypot(*d['center'])
    row.update(rangeRadii=r, progress=d['progress'], layer=d['opacity'], points=d['count'])
    if slug == 'dragon':
        t = smooth(.18,.77,d['progress'])
        row['epochGains'] = [1-.48*t, .52+.48*t]
    if slug == '3c236':
        row['outerInnerHost'] = [smooth(.45,1.4,r),1-smooth(.006,.035,r),smooth(.008,.04,r)]
    if slug == '3c279':
        row['contextEhtHostCore'] = [smooth(.19,.85,r),1-smooth(.085,.29,r),smooth(.35,2.8,r),
                                     smooth(.085,.18,r)*(1-smooth(.32,.64,r))]
    if row['phase'] in ('dwell','departure'):
        assert d['progress'] == 1
        if row['phase'] == 'dwell':
            assert d['opacity'] == 1
        if slug == 'dragon':
            assert row['epochGains'] == [.52,1]
        if slug.startswith('3c'):
            assert row.get('outerInnerHost',row.get('contextEhtHostCore'))[:2] == [1,0]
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
        d = probe['draws'][0]
        geometry = probe['subject']
        hashes.add(geometry['positionFNV'])
        assert geometry['count'] == row['points']
        row.update(runs=geometry['runs'], fields=probe['fields'])
        pts = np.array(geometry['samples'])
        pixels = project(d, pts @ np.reshape(d['basis'],(3,3)) + d['center'],1280)
        row['sampleRadii'] = pts.tolist()
        row['pixels'] = pixels.tolist()
        with Image.open(identity[0]/frame['file']) as image:
            rgb = np.asarray(image.convert('RGB'))
        if slug == 'dragon':
            assert [x['n'] for x in geometry['runs']] == [10600,308,264,1760]
            row['leftClearancePx'] = float(min(pixels[:,0])-row['card']['right'])
            v = [float(rgb[y-4:y+5,x-4:x+5].mean()) for x,y in pixels.round().astype(int)]
            row['siteMeansRGB'] = [float(np.mean(v[:14])),float(np.mean(v[14:]))]
            if name == 'terminal':
                assert row['leftClearancePx'] > 20
        elif slug == 'zigzag':
            assert 'Six apparent images belong to one quasar' in frame['state']['card']
            coordinates = np.array([[-.4297,1.7117],[1.5023,1.6739],[-2.0028,-.0489],
                                    [.9674,-1.5101],[-2.5349,-1.292],[1.5733,-.1824]])
            assert np.allclose(pts[:,:2], coordinates*[-.43,.43], atol=1e-7, rtol=0)
            plane, = probe['planes']
            assert plane['opacity'] == 1
            alt = project(dict(d,view=plane['view']),pts/3.2,1280)
            row['planeMaxErrorPx'] = float(np.linalg.norm(alt-pixels,axis=1).max())
            assert row['planeMaxErrorPx'] < .001
            row['peakRGB'] = [int(rgb[y-4:y+5,x-4:x+5].max()) for x,y in pixels.round().astype(int)]
        elif slug == '3c236':
            assert [x['n'] for x in geometry['runs']] == [5640,1430,4070,1430,900,265]
            if name in ('demo-0.57','terminal'):
                inner = name != 'terminal'
                pair = pixels[[1,3] if inner else [0,2]]
                assert row['outerInnerHost'][:2] == ([0,1] if inner else [1,0])
                row['pairSeparationPx'] = math.dist(*pair)
                assert row['pairSeparationPx'] > 180
                row['pairCentroidSeparationPc'] = math.dist(*pts[[1,3] if inner else [0,2]])*2250000
        elif slug == '3c279':
            assert geometry['runs'][-1]['n'] == 6720
            ref = np.array([[0,0],[12.6,-22.1],[24,-17.1],[-3,-98],[-12.6,-123.8],[-10.9,-93]])
            row['centroidMaxErrorUas'] = float(np.linalg.norm(pts[:,:2]*[-25/.0064,25/.0064]-ref,axis=1).max())
            assert row['centroidMaxErrorUas'] < 1 and not pts[:,2].any()
            if name == 'demo-0.57':
                assert row['contextEhtHostCore'] == [0,1,0,0]
                assert 'April 11, 2017' in frame['state']['card']
                assert ((pixels > [372,0]) & (pixels < [1280,720])).all()
    assert len(hashes) == 1
    return hashes.pop()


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
    entry['candidate']['tenMinutes'] = validate_visit(capture(f'endpoint-{slug}-outbound-r2-b600-tag-ten'), slug)
    identity = capture(f'identity-{slug}-outbound-r2-b360-tag-fields')
    entry['identity'] = validate_visit(identity, slug)
    entry['positionFNV'] = specialist(slug, identity, entry['identity']['frames'])
    assert entry['positionFNV'] == geometry[slug]['positionFNV']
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
for name, folder in {'checkpointReview': stage.parent / 'v17-remediation04-stage04c-23/recipe-host/dist',
                     'candidateReview': stage / 'review-host/dist', 'production': stage / 'offline-final'}.items():
    files = {path.relative_to(folder).as_posix(): sha(path) for path in sorted(folder.rglob('*')) if path.is_file()}
    assert 'index.html' in files
    manifest = stage / f'{name}-sha256.json'
    write(manifest, files)
    bundles[name] = dict(files=len(files), manifestSha256=sha(manifest))

assert bundles['checkpointReview'] == read(root / 'development/remediation04-stage04c-23/numeric/provenance.json')['bundles']['candidateReview']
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
