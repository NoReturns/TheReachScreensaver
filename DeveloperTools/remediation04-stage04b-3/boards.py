"""Create the six chronological comparison boards and a compact browser evidence summary."""
import json
from io import BytesIO
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
REVIEW = ROOT / 'artifacts/v17-remediation04-stage04b-3/review'
PACKAGE = ROOT / 'development/remediation04-stage04b-3'
SUBJECTS = {
    'v838': 'V838 Monocerotis', 'sn1987a': 'SN 1987A', 'sn1993j': 'SN 1993J',
    'ngc6946': 'NGC 6946', 'refsdal': 'Supernova Refsdal', 'at2019qiz': 'AT 2019qiz',
}
WIDTH, HEIGHT = 424, 239
try:
    FONT = ImageFont.truetype('segoeui.ttf', 16)
    TITLE = ImageFont.truetype('segoeuib.ttf', 22)
except OSError:
    FONT = TITLE = ImageFont.load_default()


def read(run):
    path = REVIEW / run / 'record.json'
    record = json.loads(path.read_text(encoding='utf8'))
    assert not record['errors'], (run, record['errors'])
    return record


def draw_board(subject, runs):
    # Pair the historical and candidate rows for every chronological group.
    rows = []
    for start in range(0, len(runs[0][1]['captures']), 4):
        for title, record in runs[:2]:
            rows.append((title, record, record['captures'][start:start + 4]))
    title, record = runs[2]
    rows.append((title, record, record['captures']))
    stride = HEIGHT + 56
    img = Image.new('RGB', (4 * WIDTH, 52 + stride * len(rows)), (12, 16, 22))
    draw = ImageDraw.Draw(img)
    draw.text((12, 10), SUBJECTS[subject], font=TITLE, fill='white')
    for i, (title, record, tiles) in enumerate(rows):
        top = 52 + i * stride
        draw.text((12, top), title, font=FONT, fill=(183, 213, 240))
        for j, cap in enumerate(tiles):
            x = j * WIDTH
            with Image.open(REVIEW / record['label'] / cap['file']) as source:
                img.paste(source.convert('RGB').resize((WIDTH, HEIGHT), Image.Resampling.LANCZOS), (x, top + 22))
            label = cap['name'].replace('-', ' ') + f" | visit +{cap['visitSeconds']:.1f}s"
            draw.text((x + 7, top + HEIGHT + 27), label, font=FONT, fill=(224, 228, 238))
    file = PACKAGE / 'visual-review' / f'{subject}-board.jpg'
    encoded = BytesIO()
    img.save(encoded, format='JPEG', quality=88, optimize=True)
    if file.exists() and file.read_bytes() == encoded.getvalue():
        return
    with file.open('xb') as output:
        output.write(encoded.getvalue())


def frame_data(record):
    return [{key: cap[key] for key in ('name', 'visitSeconds') if key in cap} | {
        key: cap['state'][key] for key in ('phase', 'recipe', 'subjectSeconds', 'card', 'cardOpacity')
    } for cap in record['captures']]


summary = {}
for subject in SUBJECTS:
    retake = '-tag-shell-card-final' if subject == 'sn1993j' else ''
    runs = [
        ('Revision 1 | 360 s total visit', read(f'chronology-{subject}-outbound-r1-b360')),
        ('Revision 2 | 360 s total visit', read(f'chronology-{subject}-outbound-r2-b360{retake}')),
        ('Revision 2 | 3600 s total visit', read(f'endpoint-{subject}-outbound-r2-b3600{retake}')),
    ]
    assert [cap['name'] for cap in runs[0][1]['captures']] == [cap['name'] for cap in runs[1][1]['captures']]
    first_dwell = next(cap for cap in runs[1][1]['captures'] if cap['name'] == 'join-after')['state']
    assert first_dwell['phase']['kind'] == 'dwell' and first_dwell['cardOpacity'] == 1
    last_dwell = runs[2][1]['captures'][0]['state']
    assert last_dwell['phase']['kind'] == 'dwell'
    demo = runs[1][1]['observationSeconds'] - first_dwell['phase']['duration']
    assert last_dwell['phase']['duration'] + demo == 3600
    draw_board(subject, runs)
    summary[subject] = {record['label']: frame_data(record) for _, record in runs}

cold = read('coldrestore-refsdal-inbound-r2-b360-at-middle-tag-cruise-prepared')
first, restored = [frame['state'] for frame in cold['captures']]
assert first['recipe'] == restored['recipe'] == 'l-v14-refsdal@2'
assert first['phase']['kind'] == restored['phase']['kind'] == 'dwell'
assert abs(first['subjectSeconds'] - restored['subjectSeconds']) < 1
layer = next(row for row in cold['encounterReadiness'] if row['subject'] == 'layer:refsdal-delay')
marks = layer['milestones']
first_frame = cold['restoreStartup']['firstCompletedFrameMs']
cruise = next(row for row in cold['cruiseReadiness'] if row['subject'] == 'layer:refsdal-delay')
arrival = next(row for row in cold['initialVisitReadiness'] if row['subject'] == 'layer:refsdal-delay')
assert cruise['milestones']['program-ready'] < arrival['milestones']['first-submit']
assert arrival['notes']['material'] == layer['notes']['material'] == 'prepared'
assert marks['program-ready'] < first_frame
assert marks['program-ready'] <= marks['first-submit']
assert marks['attached'] <= marks['first-visible'] <= marks['first-submit']
summary['refsdal-cold-page-restore'] = {
    'captures': frame_data(cold),
    'heldCruise': cruise,
    'arrival': arrival,
    'layer': layer,
    'firstCompletedFrameMs': first_frame,
    'slowLinkCallsAfterFirstFrame': cold['restoreStartup']['slowLinkCallsAfterFirstFrame'],
    'initialScene': cold['restoreStartup']['initialScene'],
    'observation': cold['restoreStartup']['observation'],
}
radio_inbound = read('motion-sn1993j-inbound-r2-b360-at-join-after-tag-shell-card-final')
assert '2001 (5 GHz)' in radio_inbound['captures'][0]['state']['card']
assert radio_inbound['captures'][0]['state']['cardOpacity'] == 1
summary['sn1993j-inbound-narrow'] = frame_data(radio_inbound)
with (PACKAGE / 'numeric/browser-review.json').open('x', encoding='utf8') as output:
    json.dump(summary, output, indent=2)
    output.write('\n')
print('PASS six comparison boards, maximum-budget states and Refsdal cold-page evidence')
