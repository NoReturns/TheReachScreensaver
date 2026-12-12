"""Verify and package the Stage 04C-20 browser captures and build provenance."""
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

package = root / 'development/remediation04-stage04c-20'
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
        label = label.replace('-tag-', '-tag-right-')
    folder = stage / 'review' / label
    report = read(folder / 'record.json')
    bundle = 'app-right'
    expected = stage.parent / 'v17-remediation04-stage04c-19/app-centered' if label.startswith('baseline') else stage / bundle
    assert Path(report['dist']) == expected / 'dist'
    assert report['captures'] and not report['errors'], label
    return folder, report, {frame['name']: frame for frame in report['captures']}


def tile(run, name, size):
    with Image.open(run[0] / run[2][name]['file']) as image:
        return image.convert('RGB').resize(size, Image.Resampling.LANCZOS)


targets = {name: ('l-v13-' + name,) for name in titles}

point_source = r'''
import { directorFixture, web } from './DeveloperTools/reach-timing-fixture.mjs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const { modules } = await directorFixture();
const requireWeb = createRequire(resolve(web, 'package.json'));
const { rolldown } = await import(pathToFileURL(requireWeb.resolve('rolldown')));
const input = resolve(web, 'src/reach/ReachV13Stage4Samples.ts');
const build = await rolldown({ input });
const { output } = await build.generate({ format: 'cjs' });
await build.close();
const mod = { exports: {} };
new Function('module', 'exports', 'require', output[0].code)(mod, mod.exports, requireWeb);
const points = {};
for (const id of ['boomerang-outflow', 'circinus-masers', 'frb-cluster']) {
  const samples = [];
  mod.exports.reachV13Stage4Samples[id]((x,y,z,size,w,r,g,b,ch) => samples.push([x,y,z,ch].map(Math.fround)),
    new modules.stage3Generator.Rng(0x82401987));
  points[{'boomerang-outflow':'boomerang','circinus-masers':'circinusmasers','frb-cluster':'frb20200120e'}[id]] = samples;
}
console.log(JSON.stringify(points));
'''
generated = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', point_source], cwd=root))


def project(draw, points, width):
    points = np.asarray(points)
    rel = points @ np.reshape(draw['basis'], (3, 3)) + draw['center']
    clip = np.c_[rel, np.ones(len(rel))] @ np.reshape(draw['view'], (4, 4)) @ np.reshape(draw['projection'], (4, 4))
    return (clip[:, :2]/clip[:, 3:] * [1, -1]+1)*[width/2, 360]


stars = np.fromfile(root.parent / 'Universe/public/data/stars.bin', dtype='<f4', offset=12).reshape(-1, 6)[:, :3]


def measure(slug, frame, image, strict):
    probe = frame['landmark']
    d, = probe['draws']
    g = generated[slug]
    assert d['count'] == len(g)
    # Both catalogue and galaxyHide read the local galaxy pass, not HYG.
    masks = [probe['catalogue']['hideIndex'], probe['galaxyHide'], probe['landmarkHide']]
    expected = {'boomerang': 0, 'circinusmasers': -1, 'frb20200120e': 19}[slug]
    assert masks == [expected, expected, -1], masks
    samples = np.asarray(g)
    points, channel = samples[:, :3], samples[:, 3]
    def smooth(a, b):
        t = min(1, max(0, (d['progress']-a)/(b-a)))
        return t*t*(3-2*t)
    pulse = smooth(.29,.40)*(1-smooth(.42,.56)) + smooth(.64,.74)*(1-smooth(.76,.93))
    if slug == 'frb20200120e':
        points[channel >= 0, :2] *= 1 + .11*pulse
    features = {
        'boomerang': (27, [[-.084,-.6,0],[0,0,0],[.084,.6,0]]),
        'circinusmasers': (26, [[-.30,.00972,0],[.30,-.00972,0]]),
        'frb20200120e': (25, [[0,0,.04],[.286,0,0]])
    }
    effect, anchors = features[slug]
    assert d['effect'] == effect
    xyz = points @ np.reshape(d['basis'], (3, 3)) + d['center']
    depth = -xyz @ np.reshape(d['view'], (4, 4))[:3, 2]
    xy = project(d, points, image.width)
    x, y = xy[depth > 0].T
    card = frame['state']['cardRect']
    gap = np.maximum.reduce([card['left']-x, x-card['right'], card['top']-y, y-card['bottom']])
    edge = np.minimum.reduce([x, image.width-x, y, image.height-y])
    row = dict(masks=masks, progress=d['progress'], opacity=d['opacity'], pointCount=d['count'], cardCovered=int((gap <= 0).sum()),
               frontOffscreen=int((edge <= 0).sum()), behind=int((depth <= 0).sum()),
               depthRange=[min(depth), max(depth)], cardGap=min(gap), viewportGap=min(edge))
    uv = project(d, anchors, image.width)
    def span(group):
        return np.ptp(group,axis=0).tolist()
    if slug == 'boomerang':
        row.update(optical=span(xy[:9100]), waist=span(xy[-490:]), envelope=span(xy[channel==0]),
                   envelopeGain=.12+.88*smooth(.14,.56))
    elif slug == 'circinusmasers':
        spots = xy[channel>=0].reshape(52,52,2).mean(axis=1)
        blue, red = spots[:28:2], spots[1:28:2]
        uv = np.array([blue.mean(axis=0),red.mean(axis=0)])
        dist = np.linalg.norm(spots[:,None]-spots,axis=2)
        row.update(disc=span(spots[:28]), outflow=span(spots[28:]), spotCenters=spots.tolist(),
                   minSpotGap=dist[np.triu_indices(52,1)].min(), groupGap=red[:,0].min()-blue[:,0].max(),
                   contextGain=1-.64*smooth(.12,.44), discGain=.13+.87*smooth(.12,.44),
                   outflowGain=.13+.87*smooth(.35,.63))
    else:
        row.update(cluster=span(xy[channel==-1]), locator=span(xy[channel==-2]), rings=span(xy[channel>=0]),
                   pulse=pulse, ringGains=[.04+(.65-.14*i)*pulse for i in range(3)], locatorGain=smooth(.13,.30))
    rgb = np.asarray(image.convert('RGB'), dtype=float)
    peaks = []
    for u, v in np.rint(uv).astype(int):
        patch = rgb[v-3:v+4, u-3:u+4]
        peaks.append(patch.max(axis=(0, 1)).tolist() if patch.size else None)
    delta = np.diff(uv[:3], axis=0)
    row.update(featuresPx=uv.tolist(), peakRGB=peaks, extent=np.ptp(xy, axis=0).tolist(),
               separationsPx=np.linalg.norm(delta, axis=1).tolist(),
               angleDeg=math.degrees(math.atan2(-delta[0, 1], delta[0, 0])))
    if strict:
        demo = {'boomerang':37,'circinusmasers':39,'frb20200120e':38}[slug]
        assert abs(d['progress'] - min(1, frame['visitSeconds'] / demo)) < 1e-6 and d['opacity'] == 1
        if slug == 'frb20200120e':
            assert pulse == 0 and row['locatorGain'] == 1
        if slug == 'circinusmasers':
            assert row['groupGap'] > 0 and row['discGain'] == row['outflowGain'] == 1
        if slug == 'boomerang':
            assert row['envelopeGain'] == 1 and row['envelope'][1] > row['optical'][1] > row['waist'][1]
        assert min(depth) > 0 and min(gap) > 0 and min(edge) > 0, (slug, row)
    return row


def validate_visit(run, slug):
    folder, report, frames = run
    rows, vaos = {}, set()
    for key, f in frames.items():
        vaos.add(f['landmark']['draws'][0]['vao'])
        with Image.open(folder / f['file']) as image:
            rows[key] = measure(slug, f, image, key in ('overview', 'demo-final', 'join-after', 'dwell-view', 'dwell-final', 'card-clearance'))
    after = report['landmarkAfterDeparture']
    assert len(vaos) == 1 and vaos <= set(after['probe']['deleted'])
    assert after['state']['phase']['kind'] == 'cruise' and not after['probe']['layers']
    return dict(label=report['label'], released=True, frames=rows)


def morphology(slug, run):
    g = generated[slug]
    channels, counts = np.unique(np.array(g)[:, 3], return_counts=True)
    frame = run[2]['dwell-view']['landmark']
    unit = {'boomerang': .36, 'circinusmasers': .90, 'frb20200120e': 7}[slug]
    anchor = frame['catalogue']['cameraPc'] + np.array(frame['draws'][0]['center'])*unit
    distances = np.linalg.norm(stars-anchor, axis=1)
    row = dict(nearestHygPc=min(distances), nearestIndex=int(distances.argmin()), anchorPc=anchor.tolist())
    assert min(distances) > unit
    row['channels'] = dict(zip(map(str, channels.astype(int)), counts.tolist()))
    return row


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
    entry['candidate']['tenMinutes'] = validate_visit(capture(f'endpoint-{slug}-outbound-r2-b600-tag-ten'), slug)
    if slug == 'frb20200120e':
        for name in ('demo-reveal','demo-view'):
            assert entry['candidate']['outbound']['frames'][name]['pulse'] > .99
        tiles_first = (new, 'demo-reveal', 'R2 first radio cue')
    else:
        tiles_first = (new, 'demo-early', 'R2 opening')
    entry['geometry'] = morphology(slug, new)
    if slug == 'boomerang':
        left = stage / 'review/chronology-boomerang-outbound-r2-b360-tag-centered-final'
        if (left / 'record.json').exists():
            f = next(f for f in read(left / 'record.json')['captures'] if f['name'] == 'dwell-view')
            with Image.open(left / f['file']) as image:
                entry['initialLeftCard'] = measure(slug, f, image, False)
                assert entry['initialLeftCard']['cardCovered'] > 0
    tiles = [(old, 'demo-early', 'R1 opening'), (old, 'demo-view', 'R1 close approach'),
             (old, 'demo-final', 'R1 demonstration end'),
             (old, 'dwell-view', 'R1 observation hold'), tiles_first,
             (new, 'demo-view', 'R2 close approach'),
             (new, 'demo-final', 'R2 demonstration end'), (new, 'join-after', 'R2 observation entry'),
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
                entry.setdefault('sequence', []).append(measure(slug, frame, source_image, True))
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
for name, folder in {'checkpointReview': stage.parent / 'v17-remediation04-stage04c-19/app-centered/dist',
                     'candidateReview': stage / 'app-right/dist', 'production': stage / 'production-right',
                     'planner': stage / 'recipe-host-right/dist'}.items():
    files = {path.relative_to(folder).as_posix(): sha(path) for path in sorted(folder.rglob('*')) if path.is_file()}
    assert 'index.html' in files
    manifest = stage / f'{name}-sha256.json'
    write(manifest, files)
    bundles[name] = dict(files=len(files), manifestSha256=sha(manifest))
assert bundles['candidateReview'] == bundles['planner']
assert bundles['checkpointReview'] == read(root / 'development/remediation04-stage04c-19/numeric/provenance.json')['bundles']['candidateReview']
write(numeric / 'provenance.json', {
    'universeSource': source(root.parent / 'Universe', 'src/'),
    'hostTooling': source(root, 'DeveloperTools/'),
    'reusedLandmarkProbeSha256': sha(root / 'DeveloperTools/remediation04-stage04c-5/landmark-probe.js'),
    'plannerHostAssemblySha256': sha(stage / 'recipe-host-right/TheReachScreensaver.dll'),
    'bundles': bundles,
    'captureBuilds': {'allCandidates': 'candidateReview', 'baseline': 'checkpointReview'},
    'archiveSha256': sha(stage / 'visual-review.zip'),
    'media': {path.name: sha(path) for path in sorted(visual.iterdir())},
})
