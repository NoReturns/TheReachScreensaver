"""Verify and package the Stage 04C-22 browser captures and build provenance."""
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

package = root / 'development/remediation04-stage04c-22'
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
    expected = stage.parent / 'v17-remediation04-stage04c-21/recipe-host' if label.startswith('baseline') else stage / bundle
    assert Path(report['dist']) == expected / 'dist'
    assert report['captures'] and not report['errors'], label
    return folder, report, {frame['name']: frame for frame in report['captures']}


def tile(run, name, size):
    with Image.open(run[0] / run[2][name]['file']) as image:
        return image.convert('RGB').resize(size, Image.Resampling.LANCZOS)


targets = {name: 'l-v17-' + name for name in titles}
point_source = r'''
import { directorFixture, web } from './DeveloperTools/reach-timing-fixture.mjs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const { modules } = await directorFixture();
const requireWeb = createRequire(resolve(web, 'package.json'));
const { rolldown } = await import(pathToFileURL(requireWeb.resolve('rolldown')));
const points = { slug: modules.v17Stage4Layers.SLUG, j1531: modules.v17Stage4Layers.J1531 };
for (const version of ['V17Stage2Discs']) {
  const input = resolve(web, 'src/reach/Reach' + version + '.ts');
  const build = await rolldown({ input });
  const { output } = await build.generate({ format: 'cjs' });
  await build.close();
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', output[0].code)(mod, mod.exports, requireWeb);
  points.pds70 = mod.exports.PDS70;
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


def xyz(v):
    return [v[k] for k in 'xyz']


def measure(slug, frame, image, strict):
    probe = frame['landmark']
    d = probe['traces'][0]
    assert not d['clockActive'] and d['depthTest'] and not d['depthWrite']
    assert [d['src'], d['dst']] == [1, 771]
    masks = [probe['galaxyHide'], probe['landmarkHide']]
    assert masks == [0 if slug == 'pds70' else -1, -1]
    g = generated[slug]
    if slug == 'pds70':
        pole = np.array(xyz(g['pole']))
        u = np.cross([0, 1, 0], pole)
        u /= np.linalg.norm(u)
        v = np.cross(pole, u)
        def ring(radius):
            return [radius*(u*math.cos(a)+v*math.sin(a)) for a in np.arange(144)*math.pi/72]
        points = np.array([[0, 0, 0], xyz(g['b']), xyz(g['c']), *ring(.737), *ring(.600)])
    elif slug == 'slug':
        points = np.array([[0, 0, 0], xyz(g['companion']), xyz(g['source']),
                           *map(xyz, g['thread']), *map(xyz, g['spur'])])
    else:
        assert np.allclose(d['beads'], [xyz(v)+[w] for v, w in zip(g['beads'], g['size'])], atol=1e-7, rtol=0)
        points = np.array(list(map(xyz, g['beads'] + g['nuclei'])))
    rel = points @ np.reshape(d['basis'], (3, 3)) + d['center']
    depth = -rel @ np.reshape(d['view'], (4, 4))[:3, 2]
    xy = project(d, points, image.width)
    x, y = xy[depth > 0].T
    card = frame['state']['cardRect']
    gap = np.maximum.reduce([card['left']-x, x-card['right'], card['top']-y, y-card['bottom']])
    edge = np.minimum.reduce([x, image.width-x, y, image.height-y])
    row = dict(phase=frame['state']['phase']['kind'], seconds=frame['visitSeconds'], masks=masks,
               opacity=d['opacity'], clockActive=d['clockActive'], depthTest=d['depthTest'], depthWrite=d['depthWrite'],
               cardCovered=int((gap <= 0).sum()), clipped=int((edge <= 0).sum()), behind=int((depth <= 0).sum()),
               cardGap=round(float(min(gap)), 2), viewportGap=round(float(min(edge)), 2),
               extent=np.ptp(xy[depth > 0], axis=0).round(2).tolist())
    if frame['state']['cardOpacity'] == 1:
        row['cardRect'] = card
    if strict:
        assert min(gap) > 0 and min(edge) > 0 and min(depth) > 0 and d['opacity'] == 1, (slug, row)
    rgb = np.array(image.convert('RGB'))
    def peak(pos, radius=3):
        x, y = np.floor(pos).astype(int)
        if x < radius or y < radius or x >= image.width-radius or y >= image.height-radius:
            return None
        return rgb[y-radius:y+radius+1, x-radius:x+radius+1].max(axis=(0, 1)).tolist()
    if slug == 'pds70':
        row['starBC'] = xy[:3].round(2).tolist()
        row['depthStarBC'] = depth[:3].round(5).tolist()
        row['diametersPx'] = (d['px']*np.array([.008, .0025, .0023, .0244])/depth[[0, 1, 2, 2]]).round(3).tolist()
        row['peak'] = [peak(q) for q in xy[:3]]
        row['shoulder'] = np.ptp(xy[147:], axis=0).round(2).tolist()
    elif slug == 'slug':
        row['um287'] = xy[0].round(2).tolist()
        row['peak'] = peak(xy[0])
        for name, path in [('thread', xy[3:3+len(g['thread'])]), ('spur', xy[3+len(g['thread']):])]:
            row[name] = dict(lengthPx=round(float(np.linalg.norm(np.diff(path, axis=0), axis=1).sum()), 2),
                             knots=path.round(1).tolist(), peaks=[peak(q) for q in path])
    else:
        row['beadsThenNuclei'] = xy.round(2).tolist()
        row['peak'] = [peak(q) for q in xy]
        row['minSeparation'] = round(float(min(np.linalg.norm(q-r) for i,q in enumerate(xy[:19]) for r in xy[:i])), 2)
        threads = [[1,2,3,4], [5,6,7,8,11,9,15,17,18,19], [10,11,12,14], [13,12,9,16,18]]
        row['threadChordMidpoints'] = [[peak((xy[i-1]+xy[j-1])/2, 4) for i,j in zip(line,line[1:])] for line in threads]
    return row


def validate_visit(run, slug):
    folder, report, frames = run
    rows = {}
    for key, f in frames.items():
        with Image.open(folder / f['file']) as image:
            rows[key] = measure(slug, f, image, key in ('terminal', 'overview', 'dwell-view', 'dwell-final', 'card-clearance'))
    if 'landmarkAfterDeparture' in report:
        after = report['landmarkAfterDeparture']
        assert after['state']['phase']['kind'] == 'cruise' and not after['probe']['traces']
    return dict(label=report['label'], frames=rows)


def morphology(slug, run):
    frame = run[2]['dwell-view']['landmark']
    unit = dict(pds70=100/206264.806, slug=160000, j1531=14000)[slug]
    anchor = frame['catalogue']['cameraPc'] + np.array(frame['traces'][0]['center'])*unit
    distances = np.linalg.norm(stars-anchor, axis=1)
    return dict(nearestHygPc=float(min(distances)), nearestIndex=int(distances.argmin()), anchorPc=anchor.tolist())


results = {}
for slug, title in titles.items():
    old = capture(f'baseline-{slug}-outbound-r1-b360-tag-checkpoint')
    new = capture(f'chronology-{slug}-outbound-r2-b360-tag-final-narrow')
    extended = capture(f'endpoint-{slug}-inbound-r2-b3600-tag-final-narrow')
    wide = capture(f'endpoint-{slug}-outbound-r2-b3600-tag-panorama-narrow')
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
    entry['candidate']['tenMinutes'] = validate_visit(capture(f'endpoint-{slug}-outbound-r2-b600-tag-ten-narrow'), slug)
    identity = capture(f'identity-{slug}-outbound-r2-b360-tag-narrow')
    entry['identity'] = validate_visit(identity, slug)
    for key, frame in identity[2].items():
        fields = [x for x in frame['landmark']['fields'] if x['count']]
        star, = [x for x in fields if x['kind'] == 'stars' and x['count'] == len(stars)]
        assert star == dict(kind='stars', count=len(stars), hide=0, target=-1, second=-1)
        assert any(x['kind'] == 'galaxies' for x in fields)
        assert all(x['hide'] == (0 if slug == 'pds70' else -1) for x in fields if x['kind'] == 'galaxies')
        entry['identity']['frames'][key]['fields'] = fields
    if slug == 'pds70':
        coverage = capture('coverage-pds70-outbound-r2-b360-tag-hdr')
        entry['transmittance'] = {}
        for key, frame in coverage[2].items():
            trace = frame['landmark']['traces'][0]
            assert len(trace['samples']) == 3 and all(s['error'] == 0 for s in trace['samples'])
            if key == 'close':
                assert all(s['red'][4] == 0 for s in trace['samples'])
            else:
                assert trace['samples'][0]['red'][4] == 0
                assert all(0 < s['red'][4] < 1 for s in trace['samples'][1:])
            entry['transmittance'][key] = trace['samples']
    tiles_first = (new, 'settling', 'R2 settling')
    entry['geometry'] = morphology(slug, new)
    tiles = [(old, 'demo-early', 'R1 opening'), (old, 'demo-view', 'R1 close approach'),
             (old, 'demo-final', 'R1 demonstration end'),
             (old, 'dwell-view', 'R1 observation hold'),
             (new, 'demo-view', 'R2 close approach'),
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
        run = capture(f'motion-{slug}-outbound-r2-b360-seek-at-clip-start-tag-final-narrow')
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
for name, folder in {'checkpointReview': stage.parent / 'v17-remediation04-stage04c-21/recipe-host/dist',
                     'candidateReview': stage / 'recipe-host/dist', 'production': stage / 'production-narrow'}.items():
    files = {path.relative_to(folder).as_posix(): sha(path) for path in sorted(folder.rglob('*')) if path.is_file()}
    assert 'index.html' in files
    manifest = stage / f'{name}-sha256.json'
    write(manifest, files)
    bundles[name] = dict(files=len(files), manifestSha256=sha(manifest))

assert bundles['checkpointReview'] == read(root / 'development/remediation04-stage04c-21/numeric/provenance.json')['bundles']['candidateReview']
write(numeric / 'provenance.json', {
    'universeSource': source(root.parent / 'Universe', 'src/'),
    'hostTooling': source(root, 'DeveloperTools/'),
    'reusedLandmarkProbeSha256': sha(root / 'DeveloperTools/remediation04-stage04c-5/landmark-probe.js'),
    'reusedIdentitySha256': sha(root / 'DeveloperTools/remediation04-stage04c-21/identity.js'),
    'reusedMasksSha256': sha(root / 'DeveloperTools/remediation04-stage04c-15/masks.js'),
    'plannerHostAssemblySha256': sha(stage / 'recipe-host/TheReachScreensaver.dll'),
    'bundles': bundles,
    'captureBuilds': {'allCandidates': 'candidateReview', 'baseline': 'checkpointReview'},
    'archiveSha256': sha(stage / 'visual-review.zip'),
    'media': {path.name: sha(path) for path in sorted(visual.iterdir())},
})
