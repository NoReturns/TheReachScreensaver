"""Verify and package the Stage 04C-11 browser captures and build provenance."""
import hashlib
import json
import math
import subprocess
import sys
from zipfile import ZipFile

from PIL import Image, ImageDraw, ImageFont

sys.dont_write_bytecode = True
from capture import clips, root, stage, titles

package = root / 'development/remediation04-stage04c-11'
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


# Local feature positions from ReachV14Stage1-3Samples.voorwerp, orphan and perseus.
def feature_metrics(slug, draw, width, card):
    def mul(m, v):
        return [sum(m[i + len(v)*j] * x for j, x in enumerate(v)) for i in range(len(v))]

    def project(point):
        rel = [x+y for x, y in zip(draw['center'], mul(draw['basis'], point))]
        x, y, _, w = mul(draw['projection'], mul(draw['view'], rel + [1]))
        u, v = width/2 * (1+x/w), 360 * (1-y/w)
        assert w > 0 and 0 < u < width and 0 < v < 720
        assert not (card['left'] <= u <= card['right'] and card['top'] <= v <= card['bottom'])
        return u, v

    if slug == 'ngc1275':
        host = project([.03, .08, -.07])
        # Mid-strand positions before random scatter, including bow and depth.
        ends = []
        for k, sx, sy, ex, ey, depth, bend in [
                (0, -.46, .23, -1.65, .76, -.18, .28), (5, .45, .08, 1.72, -.11, -.31, .24),
                (3, .23, .40, .53, 1.20, -.25, .26), (8, -.10, -.29, -.44, -1.15, .31, -.35)]:
            for t in (.15, .5, .9):
                point = project([sx+(ex-sx)*t+.07*math.sin(t*5+k)*t,
                                 sy+(ey-sy)*t+bend*math.sin(math.pi*t)+.018*math.sin(t*17+k),
                                 depth+.14*math.sin(t*4.9+k)])
            ends.append(point)
        return dict(acrossPx=math.dist(*ends[:2]), verticalPairPx=math.dist(*ends[2:]),
                    nearestOuterSampleToHostPx=min(math.dist(p, host) for p in ends))
    if slug == 'hannysvoorwerp':
        host = project([-.45, .38, -.08])
        def oxygen(x, y):
            return project([x, y, .135+.09*math.sin(x*8)])
        return dict(hostToCavityPx=math.dist(host, oxygen(.60, -.39)),
                    cavityWidthPx=math.dist(oxygen(.457, -.39), oxygen(.743, -.39)),
                    hostToNorthernKnotPx=math.dist(host, project([.31, -.1625, .14])))
    blue = [project([-.83+1.82*t, .56-.87*t+.22*math.sin(t*4.9), .08*math.sin(t*5)])
            for t in (0, .5, 1)]
    red = [project([-.48+.94*t, .22-.47*t+.05*math.sin(t*4.2), .10]) for t in (0, .5, 1)]
    return dict(xrayAxisPx=math.dist(blue[0], blue[2]), branchZeroPx=math.dist(red[0], red[2]),
                midpointOffsetPx=math.dist(blue[1], red[1]))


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
        assert draw['effect'] == {'ngc1275': 42, 'hannysvoorwerp': 33, 'abell1367': 38}[slug]
        radius = math.hypot(*draw['center'])
        assert draw['count'] == {'ngc1275': 15080, 'hannysvoorwerp': 14931, 'abell1367': 14272}[slug]
        if label == 'demo-early':
            assert draw['progress'] <= .081
        if label == 'demo-reveal':
            assert .63 < draw['progress'] < .65
        assert draw['vao'] not in data['deleted'] and draw['count'] and draw['opacity'] > .95
        phase = state['phase']['kind']
        if phase in ('dwell', 'departure'):
            assert draw['progress'] == 1
        if label in ('demo-early', 'demo-reveal', 'demo-view', 'demo-final', 'join-after', 'dwell-view', 'card-clearance'):
            wide = report['label'].endswith('wide')
            width = 340 if wide or slug != 'hannysvoorwerp' else 320
            assert state['cardSide'] == ('left' if slug != 'hannysvoorwerp' else 'right')
            assert abs(state['cardRect']['width'] - width) < .1
            assert 0 <= state['cardRect']['top'] < state['cardRect']['bottom'] <= 720
        mask = data['catalogue']['hideIndex']
        samples[label] = dict(phase=phase, vao=draw['vao'], points=draw['count'], opacity=draw['opacity'],
                              effect=draw["effect"], centerDistance=radius, progress=draw['progress'], hiddenGalaxy=mask, hud=state['hud'],
                              cardSide=state['cardSide'], cardWidth=state['cardRect']['width'])
        if phase == 'dwell':
            phase_state = state['phase']
            mm, ss = divmod(math.ceil(phase_state['duration'] - phase_state['elapsed']), 60)
            assert state['hud'].endswith(f'DEPARTS IN {mm:02d}:{ss:02d}'), (slug, label)
            samples[label]['features'] = feature_metrics(slug, draw, 3840 if report['label'].endswith('wide')
                                                        else 1280, state['cardRect'])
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
    new = capture(f'chronology-{slug}-outbound-r2-b360-tag-cards')
    inbound = capture(f'endpoint-{slug}-inbound-r2-b3600-tag-cards')
    wide = capture(f'endpoint-{slug}-outbound-r2-b3600-tag-wide')
    with Image.open(wide[0] / wide[2]['card-clearance']['file']) as image:
        assert image.size == (3840, 720)
    for run, key, revision in ((old, 'dwell-view', 1), (new, 'dwell-view', 2), (inbound, 'card-clearance', 2)):
        state = run[2][key]['state']
        assert state['phase']['kind'] == 'dwell' and state['recipe'] == f'l-v14-{slug}@{revision}'
    assert old[2]['demo-final']['state']['cardOpacity'] < .03
    assert new[2]['demo-final']['state']['cardOpacity'] == new[2]['join-after']['state']['cardOpacity'] == 1
    entry = results[slug] = {'historical': old[1]['label'],
                             'candidate': {run[1]['direction']: validate_visit(run, slug) for run in (new, inbound)}}
    entry['candidate']['wide'] = validate_visit(wide, slug)
    tiles = [(old, 'demo-early', 'R1 opening'), (old, 'demo-view', 'R1 gas reveal'),
             (old, 'demo-final', 'R1 demonstration end'),
             (old, 'dwell-view', 'R1 observation hold'), (new, 'demo-early', 'R2 opening'),
             (new, 'demo-view', 'R2 gas reveal'),
             (new, 'demo-final', 'R2 demonstration end'), (new, 'join-after', 'R2 observation entry'),
             (new, 'dwell-view', 'R2 mid-observation'), (new, 'dwell-final', 'R2 late observation'),
             (inbound, 'card-clearance', 'R2 inbound, one-hour visit'), (new, 'departure-0s', 'R2 departure entry')]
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
        run = capture(f'motion-{slug}-outbound-r2-b360-seek-at-clip-start-tag-cards')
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
for name, folder in {'checkpointReview': stage.parent / 'v17-remediation04-stage04c-10/app-cards/dist',
                     'candidateReview': stage / 'app-cards/dist', 'production': stage / 'production-review',
                     'planner': stage / 'recipe-host-review/dist'}.items():
    files = {path.relative_to(folder).as_posix(): sha(path) for path in sorted(folder.rglob('*')) if path.is_file()}
    assert 'index.html' in files
    manifest = stage / f'{name}-sha256.json'
    write(manifest, files)
    bundles[name] = dict(files=len(files), manifestSha256=sha(manifest))
assert bundles['candidateReview'] == bundles['planner']
assert bundles['checkpointReview'] == read(root / 'development/remediation04-stage04c-10/numeric/provenance.json')['bundles']['candidateReview']
write(numeric / 'provenance.json', {
    'universeSource': source(root.parent / 'Universe', 'src/'),
    'hostTooling': source(root, 'DeveloperTools/'),
    'reusedLandmarkProbeSha256': sha(root / 'DeveloperTools/remediation04-stage04c-5/landmark-probe.js'),
    'plannerHostAssemblySha256': sha(stage / 'recipe-host-review/TheReachScreensaver.dll'),
    'bundles': bundles,
    'archiveSha256': sha(stage / 'visual-review.zip'),
    'media': {path.name: sha(path) for path in sorted(visual.iterdir())},
})
