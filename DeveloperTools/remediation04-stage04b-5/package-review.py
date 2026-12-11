"""Assemble Stage 04B-5 boards, clips and reproducibility evidence from the headless runs."""
import hashlib
import json
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


root = Path(__file__).resolve().parents[2]
artifacts = root / 'artifacts/v17-remediation04-stage04b-5'
raw = artifacts / 'review'
package = root / 'development/remediation04-stage04b-5'
visual, numeric = package / 'visual-review', package / 'numeric'
visual.mkdir(parents=True, exist_ok=True)
numeric.mkdir(parents=True, exist_ok=True)

subjects = {
    'at2022tsd': ('AT2022tsd / Tasmanian Devil', ('discovery', 'day-27', 'quiet', 'day-100', 'day-104'), 'Quiet interval', 36),
    'gw170817': ('AT2017gfo / GW170817', ('blue', 'red', 'fading'), 'About a week, reconstructed', 29),
    'n6946bh1': ('N6946-BH1', ('optical', 'crossfade', 'infrared'), 'later infrared source', 25),
    'orc1': ('ORC 1', ('ring',), 'fixed radio emission', 0),
}


def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def write(path, data):
    path.write_text(json.dumps(data, indent=2) + '\n', encoding='utf-8')


def capture_run(label):
    folder = raw / f'{label}-tag-final'
    record = read(folder / 'record.json')
    assert not record['errors'], (label, record['errors'])
    assert Path(record['dist']) == artifacts / 'app/dist', label
    return folder, record, {capture['name']: capture for capture in record['captures']}


def still(folder, capture, size):
    with Image.open(folder / capture['file']) as image:
        return image.convert('RGB').resize(size, Image.Resampling.LANCZOS)


heading = ImageFont.truetype('arialbd.ttf', 29)
caption = ImageFont.truetype('arial.ttf', 17)
browser = {}
for slug, (title, beats, terminal_card, clip_count) in subjects.items():
    historical = capture_run(f'baseline-{slug}-outbound-r1-b360')
    candidate = capture_run(f'chronology-{slug}-outbound-r2-b360')
    maximum = capture_run(f'endpoint-{slug}-inbound-r2-b3600')
    history, current, endpoint = historical[2], candidate[2], maximum[2]
    before, after = (current[name]['state'] for name in ('demo-final', 'join-after'))
    assert before['phase']['kind'] == 'demonstration' and after['phase']['kind'] == 'dwell'
    assert before['cardOpacity'] == after['cardOpacity'] == 1
    assert terminal_card in after['card']
    assert terminal_card not in history['demo-final']['state']['card']
    assert current['dwell-final']['state']['cardOpacity'] < .04
    assert current['departure-0s']['state']['cardHidden']
    end = endpoint['dwell-final']['state']
    assert end['phase']['kind'] == 'dwell' and end['recipe'].endswith('@2')
    assert abs(end['phase']['duration'] - end['phase']['elapsed'] - .1) < 1e-6

    tiles = [(historical, name, 'R1 / ' + name) for name in beats]
    tiles += [(candidate, name, 'R2 / ' + name) for name in beats]
    tiles += [(candidate, name, 'R2 / ' + name) for name in ('demo-final', 'join-after', 'dwell-final', 'departure-0s')]
    tiles += [(maximum, 'dwell-final', 'R2 / inbound 1 h endpoint')]
    w, h, gap, top, label_h = 426, 240, 12, 78, 28
    rows = (len(tiles) + 2) // 3
    board = Image.new('RGB', (3 * w + 4 * gap, top + rows * (h + label_h + gap)), (13, 18, 26))
    draw = ImageDraw.Draw(board)
    draw.text((gap, 12), title, font=heading, fill='white')
    draw.text((gap, 50), 'Historical reconstruction and candidate observation | Times measured from visit start',
              font=caption, fill=(169, 186, 206))
    for index, ((folder, _, captures), name, label) in enumerate(tiles):
        capture = captures[name]
        x, y = gap + index % 3 * (w + gap), top + index // 3 * (h + label_h + gap)
        board.paste(still(folder, capture, (w, h)), (x, y))
        draw.text((x, y + h + 5), f'{label} ({capture["visitSeconds"]:.1f} s)', font=caption, fill='white')
    board.save(visual / f'{slug}-board.jpg', quality=92, optimize=True)

    browser[slug] = {'runs': [{key: record[key] for key in ('label', 'captures', 'startup', 'encounterReadiness')}
                             for _, record, _ in (historical, candidate, maximum)]}
    if clip_count:
        folder, record, captures = capture_run(f'motion-{slug}-outbound-r2-b360-seek-at-clip-start')
        assert record['clip']['deterministic'] and len(captures) == clip_count
        frames = [still(folder, capture, (800, 450)) for capture in captures.values()]
        frames[0].save(visual / f'{slug}-motion.webp', save_all=True, append_images=frames[1:],
                       duration=180, loop=1, quality=85, method=4)
        browser[slug]['clip'] = {**record['clip'], 'first': record['captures'][0]['visitSeconds'],
                                'last': record['captures'][-1]['visitSeconds'], 'frameDurationMs': 180}

_, restore, _ = capture_run('coldrestore-orc1-inbound-r2-b360-at-middle')
before, after = (capture['state'] for capture in restore['captures'])
assert before['recipe'] == after['recipe'] == 'l-v15-orc1@2'
assert before['phase']['kind'] == after['phase']['kind'] == 'dwell'
assert 0 <= after['subjectSeconds'] - before['subjectSeconds'] < 2
assert before['cardOpacity'] == after['cardOpacity'] == 1
write(numeric / 'browser-review.json', {'encounters': browser, 'coldRestore': restore})


def sha(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def source_paths(repo):
    return subprocess.check_output(['git', '-C', repo, 'status', '--porcelain=v1', '--untracked-files=all'], text=True).splitlines()


web = root.parent / 'Universe'
bundles = {}
for name, bundle in {'review': 'app/dist', 'production': 'production', 'planner': 'recipe-host/dist'}.items():
    base = artifacts / bundle
    files = {path.relative_to(base).as_posix(): sha(path) for path in sorted(base.rglob('*')) if path.is_file()}
    assert 'index.html' in files
    manifest = artifacts / f'{name}-sha256.json'
    write(manifest, files)
    bundles[name] = {'files': len(files), 'manifestSha256': sha(manifest),
                     'entry': {path: digest for path, digest in files.items() if path.startswith('assets/index-') and path.endswith('.js')}}
assert bundles['review']['manifestSha256'] == bundles['planner']['manifestSha256']
write(numeric / 'provenance.json', {
    'universeBase': subprocess.check_output(['git', '-C', web, 'rev-parse', 'HEAD'], text=True).strip(),
    'universeSource': {row[3:]: sha(web / row[3:]) for row in source_paths(web)},
    'hostTooling': {row[3:]: sha(root / row[3:]) for row in source_paths(root) if row[3:].startswith('DeveloperTools/')},
    'bundles': bundles,
    'plannerHostBinary': {name: sha(artifacts / 'recipe-host' / name)
                          for name in ('TheReachScreensaver.exe', 'TheReachScreensaver.dll')},
})
