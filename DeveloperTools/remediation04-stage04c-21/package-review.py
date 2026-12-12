"""Verify and package the Stage 04C-21 browser captures and build provenance."""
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

package = root / 'development/remediation04-stage04c-21'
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
    expected = stage.parent / 'v17-remediation04-stage04c-20/app-right' if label.startswith('baseline') else stage / bundle
    assert Path(report['dist']) == expected / 'dist'
    assert report['captures'] and not report['errors'], label
    return folder, report, {frame['name']: frame for frame in report['captures']}


def tile(run, name, size):
    with Image.open(run[0] / run[2][name]['file']) as image:
        return image.convert('RGB').resize(size, Image.Resampling.LANCZOS)


targets = {name: ('l-v15-' if name == 'cloud9' else 'l-v14-') + name for name in titles}

point_source = r'''
import { directorFixture, web } from './DeveloperTools/reach-timing-fixture.mjs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const { modules } = await directorFixture();
const requireWeb = createRequire(resolve(web, 'package.json'));
const { rolldown } = await import(pathToFileURL(requireWeb.resolve('rolldown')));
const points = {};
for (const [slug, id, version] of [
  ['quipu','quipu-survey','V14Stage1'], ['bullet','bullet-cluster','V14Stage1'],
  ['df2','ngc1052df2-clusters','V14Stage4'], ['j0313','j0313-shell','V14Stage3'],
  ['cloud9','cloud9-hi','V15Stage1Batch']
]) {
  const input = resolve(web, 'src/reach/Reach' + version + 'Samples.ts');
  const build = await rolldown({ input });
  const { output } = await build.generate({ format: 'cjs' });
  await build.close();
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', output[0].code)(mod, mod.exports, requireWeb);
  const samples = points[slug] = [];
  Object.values(mod.exports)[0][id]((x,y,z,size,w,r,g,b,ch) => samples.push([x,y,z,ch].map(Math.fround)),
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


stars = np.fromfile(root.parent / 'Universe/public/data/stars.bin', dtype='<f4', offset=12).reshape(-1, 6)[:, :3]


def measure(slug, frame, image, strict):
    probe = frame['landmark']
    d, = probe['draws']
    g = generated[slug]
    assert d['count'] == len(g)
    # The original probes sample galaxy passes. Check HYG separately below.
    masks = [probe['catalogue']['hideIndex'], probe['galaxyHide'], probe['landmarkHide']]
    assert masks == [-1, -1, -1], (slug, masks)
    samples = np.asarray(g)
    points, channel = samples[:, :3], samples[:, 3]
    def smooth(a, b):
        t = min(1, max(0, (d['progress']-a)/(b-a)))
        return t*t*(3-2*t)
    effect = dict(quipu=31, bullet=30, df2=48, j0313=41, cloud9=54)[slug]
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
    def span(group):
        return np.ptp(group, axis=0).tolist()
    if slug == 'quipu':
        # Each node ends with its center. Non-root nodes then append 184 links.
        spine = np.vstack([xy[41], xy[83:1850:226]])
        branches = xy[1891::226]
        assert len(spine) == 9 and len(branches) == 10
        uv = np.vstack([spine, branches])
        row.update(spine=span(spine), branchLengths=[np.linalg.norm(branches[j]-spine[i])
                   for i, j in [(2, 2), (4, 5), (6, 7), (7, 9)]], branchGain=.27+.73*smooth(.22,.58))
    elif slug == 'bullet':
        uv = project(d, [[-.87,.08,.02],[-.74,.045,.09],[.79,.15,-.03]], image.width)
        gas, mass = smooth(.23,.39), smooth(.51,.68)
        rings = xy[channel == 1].reshape(2, 1060, 2).mean(axis=1)
        row.update(contourOffsetsFromOptical=np.linalg.norm(rings-uv[[0,2]], axis=1).tolist(),
                   optical=span(xy[channel < 0]), shock=span(xy[-1670:]),
                   wake=span(xy[-8270:-1670]), contours=span(xy[channel == 1]),
                   opticalGain=1-.44*gas, gasGain=gas*(1-.2*mass), massGain=mass)
    elif slug == 'df2':
        uv = xy[12605::206]
        assert len(uv) == 10
        row.update(host=span(xy[:12400]), clusters=span(uv),
                   minClusterGap=np.linalg.norm(uv[:,None]-uv,axis=2)[np.triu_indices(10,1)].min(),
                   hostGain=.9+.1*smooth(.65,.92), clusterGain=.62+.38*smooth(.14,.37))
    elif slug == 'j0313':
        uv = project(d, [[-.49,.22,.02],[.38,-.01,0]], image.width)
        row.update(shell=span(xy[channel == 0]), shellGain=.05+.95*smooth(.22,.51))
    else:
        uv = np.vstack([xy[points[:,0].argmin()], project(d, [[0,0,0]], image.width), xy[points[:,0].argmax()]])
        row.update(gas=span(xy), gasGain=.20+.80*smooth(.04,.43))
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
        demo = dict(quipu=47, bullet=45, df2=45, j0313=49, cloud9=35)[slug]
        assert abs(d['progress'] - min(1, frame['visitSeconds'] / demo)) < 1e-6 and d['opacity'] == 1
        for key, value in row.items():
            if key.endswith('Gain'):
                assert abs(value - {'opticalGain': .56, 'gasGain': .8 if slug == 'bullet' else 1}.get(key, 1)) < 1e-6
        assert min(depth) > 0 and min(gap) > 0 and min(edge) > 0, (slug, row)
    return row


def validate_visit(run, slug):
    folder, report, frames = run
    rows, vaos = {}, set()
    for key, f in frames.items():
        vaos.add(f['landmark']['draws'][0]['vao'])
        with Image.open(folder / f['file']) as image:
            rows[key] = measure(slug, f, image, key in ('terminal', 'overview', 'demo-final', 'join-after', 'dwell-view', 'dwell-final', 'card-clearance'))
    if report['label'].startswith('identity-'):
        return dict(label=report['label'], frames=rows)
    after = report['landmarkAfterDeparture']
    assert len(vaos) == 1 and vaos <= set(after['probe']['deleted'])
    assert after['state']['phase']['kind'] == 'cruise' and not after['probe']['layers']
    return dict(label=report['label'], released=True, frames=rows)


def morphology(slug, run):
    g = generated[slug]
    channels, counts = np.unique(np.array(g)[:, 3], return_counts=True)
    frame = run[2]['dwell-view']['landmark']
    unit = dict(quipu=24000000, bullet=680000, df2=2800, j0313=1170, cloud9=1250)[slug]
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
        assert state['phase']['kind'] == 'dwell' and state['recipe'] == f'{targets[slug]}@{revision}'
    assert old[2]['demo-final']['state']['cardOpacity'] < .03
    assert new[2]['demo-final']['state']['cardOpacity'] == new[2]['join-after']['state']['cardOpacity'] == 1
    entry = results[slug] = {'historical': old[1]['label'],
                             'candidate': {'outbound': validate_visit(new, slug),
                                           'inbound': validate_visit(extended, slug)}}
    entry['candidate']['wide'] = validate_visit(wide, slug)
    entry['candidate']['tenMinutes'] = validate_visit(capture(f'endpoint-{slug}-outbound-r2-b600-tag-ten'), slug)
    identity = capture(f'identity-{slug}-outbound-r2-b360-tag-identity')
    entry['identity'] = validate_visit(identity, slug)
    for key, frame in identity[2].items():
        fields = [x for x in frame['landmark']['fields'] if x['count']]
        star, = [x for x in fields if x['kind'] == 'stars']
        assert star == dict(kind='stars', count=len(stars), hide=0, target=-1, second=-1)
        assert all(x['hide'] == -1 for x in fields if x['kind'] == 'galaxies')
        entry['identity']['frames'][key]['fields'] = fields
    tiles_first = (identity, 'transition', 'R2 demonstration')
    entry['geometry'] = morphology(slug, new)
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
for name, folder in {'checkpointReview': stage.parent / 'v17-remediation04-stage04c-20/app-right/dist',
                     'candidateReview': stage / 'recipe-host/dist', 'production': stage / 'production-final'}.items():
    files = {path.relative_to(folder).as_posix(): sha(path) for path in sorted(folder.rglob('*')) if path.is_file()}
    assert 'index.html' in files
    manifest = stage / f'{name}-sha256.json'
    write(manifest, files)
    bundles[name] = dict(files=len(files), manifestSha256=sha(manifest))

assert bundles['checkpointReview'] == read(root / 'development/remediation04-stage04c-20/numeric/provenance.json')['bundles']['candidateReview']
write(numeric / 'provenance.json', {
    'universeSource': source(root.parent / 'Universe', 'src/'),
    'hostTooling': source(root, 'DeveloperTools/'),
    'reusedLandmarkProbeSha256': sha(root / 'DeveloperTools/remediation04-stage04c-5/landmark-probe.js'),
    'plannerHostAssemblySha256': sha(stage / 'recipe-host/TheReachScreensaver.dll'),
    'bundles': bundles,
    'captureBuilds': {'allCandidates': 'candidateReview', 'baseline': 'checkpointReview'},
    'archiveSha256': sha(stage / 'visual-review.zip'),
    'media': {path.name: sha(path) for path in sorted(visual.iterdir())},
})
