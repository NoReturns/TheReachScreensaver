"""Verify and package the Stage 04C-18 browser captures and build provenance."""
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

package = root / 'development/remediation04-stage04c-18'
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
    if '-pa30-' in label and label.endswith(('-final', '-panorama')):
        label = label.replace('-tag-', '-tag-right-')
    folder = stage / 'review' / label
    report = read(folder / 'record.json')
    bundle = ('app-cards' if 'llpegasi' in label else 'app-right')
    expected = stage.parent / 'v17-remediation04-stage04c-17/app-cards' if label.startswith('baseline') else stage / bundle
    assert Path(report['dist']) == expected / 'dist'
    assert report['captures'] and not report['errors'], label
    return folder, report, {frame['name']: frame for frame in report['captures']}


def tile(run, name, size):
    with Image.open(run[0] / run[2][name]['file']) as image:
        return image.convert('RGB').resize(size, Image.Resampling.LANCZOS)


targets = {name: ('l-v17-' + name,) for name in titles}

point_source = r'''
import { directorFixture, web } from './DeveloperTools/reach-timing-fixture.mjs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const { modules } = await directorFixture();
const requireWeb = createRequire(resolve(web, 'package.json'));
const { rolldown } = await import(pathToFileURL(requireWeb.resolve('rolldown')));
const input = resolve(web, 'src/reach/ReachV17Stage1Layers.ts');
const build = await rolldown({ input, plugins: [{ name: 'measure-strands',
  load(id) {
    if (id.endsWith('ReachV17Stage1Layers.ts')) return readFileSync(input, 'utf8')
      .replace(/import .*SystemGenerator';/, 'const Rng = globalThis.measureRng;') +
      '\nexport { llPegasiStrands, llPegasiShell }; export { reachV17Stage1Samples } from "./ReachV17Stage1Samples";';
  } }] });
const { output } = await build.generate({ format: 'cjs' });
await build.close();
globalThis.measureRng = modules.stage3Generator.Rng;
const mod = { exports: {} };
new Function('module', 'exports', 'require', output[0].code)(mod, mod.exports, requireWeb);
const m = mod.exports;
const points = {};
for (const id of ['llpegasi', 'pa30']) {
  const samples = [];
  m.reachV17Stage1Samples[id]((x,y,z) => samples.push([x,y,z].map(Math.fround)), new modules.stage3Generator.Rng(0x82401987));
  const strands = (id === 'llpegasi' ? m.llPegasiStrands() : m.pa30Strands())
    .map(s => s.points.map(v => v.toArray().map(Math.fround)));
  const shell = id === 'llpegasi' ? Array.from(m.llPegasiShell().attributes.position.array) : [];
  points[id] = { samples, strands, shell };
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
    assert d['count'] == len(g['samples'])
    masks = [probe['catalogue']['hideIndex'], probe['galaxyHide'], probe['landmarkHide']]
    assert masks == [0, 0, -1]
    spiral = slug == 'llpegasi'
    layers = {row['indices']: row for row in probe['layers']}
    assert set(layers) == ({3600, 224640} if spiral else {39024})
    gain = layers[3600 if spiral else 39024]['gain']
    points = np.vstack([*g['strands'], np.reshape(g['shell'], (-1, 3)), g['samples']])
    xyz = points @ np.reshape(d['basis'], (3, 3)) + d['center']
    depth = -xyz @ np.reshape(d['view'], (4, 4))[:3, 2]
    xy = project(d, points, image.width)
    x, y = xy[depth > 0].T
    card = frame['state']['cardRect']
    gap = np.maximum.reduce([card['left']-x, x-card['right'], card['top']-y, y-card['bottom']])
    edge = np.minimum.reduce([x, image.width-x, y, image.height-y])
    row = dict(masks=masks, layers=probe['layers'], pointCount=d['count'], cardCovered=int((gap <= 0).sum()),
               frontOffscreen=int((edge <= 0).sum()), behind=int((depth <= 0).sum()),
               depthRange=[min(depth), max(depth)], cardGap=min(gap), viewportGap=min(edge))
    if not strict:
        return row
    assert min(depth) > 0 and min(gap) > 0 and min(edge) > 0 and gain > .65, row
    rgb = np.asarray(image.convert('RGB'), dtype=float)
    center = project(d, [[0, 0, 0]], image.width)[0]
    def peaks(pixels):
        x, y = np.rint(pixels).astype(int).T
        return np.max([rgb[y+i, x+j] for i in range(-1, 2) for j in range(-1, 2)], axis=0)
    row.update(center=center.tolist(), centerPeak=peaks([center])[0].tolist(), extent=np.ptp(xy, axis=0).tolist())
    if spiral:
        arm = xy[:521]
        radial = np.linalg.norm(arm-center, axis=1)
        forks = xy[521:603].reshape(2, 41, 2)
        a = np.unwrap(np.arctan2(*(arm-center).T[::-1]))
        spacing = np.abs(np.interp(-a+2*np.pi, -a, radial)-radial)
        row.update(gain=gain, spacingPx=np.percentile(spacing[-a+2*np.pi <= -a[-1]], [0, 50, 100]).tolist(),
                   forkGapsPx=[float(np.min(np.linalg.norm(arm-f[12], axis=1))) for f in forks],
                   forkMedianGreen=[float(np.median(peaks(f[8:26])[:, 1])) for f in forks],
                   lastTurnMedianGreen=float(np.median(peaks(arm[-126:])[:, 1])))
    else:
        strands = xy[:813*9].reshape(-1, 9, 2)
        radii = np.linalg.norm(strands-center, axis=2)
        lengths = np.linalg.norm(strands[:, -1]-strands[:, 0], axis=1)
        ray = strands[:, 4]-center
        delta = strands[:, -1]-strands[:, 0]
        cos = (ray*delta).sum(axis=1)/(lengths*radii[:, 4])
        red = peaks(strands[:, 4])
        excess = red[:, 0]-red[:, 2]
        outer = radii[:, 4] > .85*radii.max()
        row.update(nearestFilamentSamplePx=float(radii.min()), longestPx=max(lengths),
                   medianRadialCos=float(np.median(cos)), outerCount=int(outer.sum()),
                   outerMedianRedExcess=float(np.median(excess[outer])),
                   redMidpointSamples=int(((lengths >= 10) & (excess >= 25)).sum()))
    return row


def validate_visit(run, slug):
    folder, report, frames = run
    rows, vaos = {}, set()
    for key, f in frames.items():
        vaos.add(f['landmark']['draws'][0]['vao'])
        with Image.open(folder / f['file']) as image:
            rows[key] = measure(slug, f, image, key in ('demo-final', 'join-after', 'dwell-view', 'dwell-final', 'card-clearance'))
    after = report['landmarkAfterDeparture']
    assert len(vaos) == 1 and vaos <= set(after['probe']['deleted'])
    assert after['state']['phase']['kind'] == 'cruise' and not after['probe']['layers']
    return dict(label=report['label'], released=True, frames=rows)


def morphology(slug, run):
    g = generated[slug]
    points = np.array(g['samples'])
    assert (np.linalg.norm(points, axis=1) == 0).sum() == 3
    frame = run[2]['dwell-view']['landmark']
    unit = .0504 if slug == 'llpegasi' else .9478
    anchor = frame['catalogue']['cameraPc'] + np.array(frame['draws'][0]['center'])*unit
    distances = np.linalg.norm(stars-anchor, axis=1)
    row = dict(nearestHygPc=min(distances), nearestIndex=int(distances.argmin()), anchorPc=anchor.tolist())
    assert min(distances) > unit
    if slug == 'llpegasi':
        arm, *forks = map(np.array, g['strands'])
        angle = np.unwrap(np.arctan2(arm[:, 1], arm[:, 0]))
        r = np.linalg.norm(arm, axis=1)*10
        assert (np.diff(r) > 0).all() and (np.diff(angle) > 0).all()
        pitch = np.interp(angle+2*np.pi, angle, r)-r
        joins = [np.linalg.norm(f[-1])*10-np.interp((.84+2*i)*np.pi, angle, r) for i, f in enumerate(forks)]
        assert max(map(abs, joins)) < .001
        row.update(turns=float(np.ptp(angle)/(2*np.pi)), radiusArcsec=[min(r), max(r)],
                   pitchArcsec=np.percentile(pitch[angle+2*np.pi <= angle[-1]], [0, 50, 100]).tolist(), joinErrorArcsec=joins)
    else:
        strands = np.array(g['strands'])
        radius = np.linalg.norm(strands, axis=2)
        assert strands.shape == (813, 9, 3) and (np.diff(radius) > 0).all()
        row.update(pieces=len(strands), radiusArcsec=[radius.min()*85, radius.max()*85])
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
    entry['geometry'] = morphology(slug, new)
    if slug == 'pa30':
        for direction, run, key in [('outbound', new, 'join-after'), ('inbound', extended, 'card-clearance')]:
            folder = stage / 'review' / run[0].name.replace('-right-', '-')
            frame = next(f for f in read(folder / 'record.json')['captures'] if f['name'] == key)
            with Image.open(folder / frame['file']) as image:
                entry[direction+'BeforeCard'] = measure(slug, frame, image, False)
    tiles = [(old, 'demo-early', 'R1 opening'), (old, 'demo-view', 'R1 close approach'),
             (old, 'demo-final', 'R1 demonstration end'),
             (old, 'dwell-view', 'R1 observation hold'), (new, 'demo-early', 'R2 opening'),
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
for name, folder in {'checkpointReview': stage.parent / 'v17-remediation04-stage04c-17/app-cards/dist',
                     'initial': stage / 'app-cards/dist', 'candidateReview': stage / 'app-right/dist', 'production': stage / 'production-final',
                     'planner': stage / 'recipe-host-final/dist'}.items():
    files = {path.relative_to(folder).as_posix(): sha(path) for path in sorted(folder.rglob('*')) if path.is_file()}
    assert 'index.html' in files
    manifest = stage / f'{name}-sha256.json'
    write(manifest, files)
    bundles[name] = dict(files=len(files), manifestSha256=sha(manifest))
assert bundles['candidateReview'] == bundles['planner']
assert bundles['checkpointReview'] == read(root / 'development/remediation04-stage04c-17/numeric/provenance.json')['bundles']['candidateReview']
write(numeric / 'provenance.json', {
    'universeSource': source(root.parent / 'Universe', 'src/'),
    'hostTooling': source(root, 'DeveloperTools/'),
    'reusedLandmarkProbeSha256': sha(root / 'DeveloperTools/remediation04-stage04c-5/landmark-probe.js'),
    'plannerHostAssemblySha256': sha(stage / 'recipe-host-final/TheReachScreensaver.dll'),
    'bundles': bundles,
    'captureBuilds': {'llpegasiAndInitialPa30': 'initial', 'pa30': 'candidateReview', 'baseline': 'checkpointReview'},
    'archiveSha256': sha(stage / 'visual-review.zip'),
    'media': {path.name: sha(path) for path in sorted(visual.iterdir())},
})
