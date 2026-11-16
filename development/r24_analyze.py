"""Analyze one retained R24 run; never launches or changes renderer inputs."""
from pathlib import Path
import argparse
import base64
import hashlib
import json
import numpy as np
from PIL import Image, ImageDraw


def pixels(entry, box, kind):
    item = entry[kind]
    if not item or not item.get('base64'):
        return None
    region = item.get('box', box)
    dtype = np.uint8 if kind == 'native' else np.dtype('<f2')
    data = np.frombuffer(base64.b64decode(item['base64']), dtype=dtype)
    assert data.size == region['height'] * region['width'] * 4
    return data.reshape(region['height'], region['width'], 4)[::-1, :, :3].astype(np.float32)


def delta(a, b, encoded=False):
    d = np.abs(a - b)
    limit = 1 if encoded else np.maximum(.002, .01 * np.maximum(np.abs(a), np.abs(b)))
    mask = np.any(d > limit, axis=2)
    index = np.unravel_index(int(np.argmax(np.max(d, axis=2))), mask.shape)
    return {'peakChannel': float(d.max()), 'pixelsOverTolerance': int(mask.sum()),
            'peakOffsetXY': [int(index[1]), int(index[0])]}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('run', type=Path)
    args = parser.parse_args()
    run = args.run.resolve()
    out = run / 'analysis'
    out.mkdir(exist_ok=False)
    frames = {}
    hashes = []
    for path in sorted((run / 'metrics').glob('r24-[0-9][0-9][0-9]-*.json')):
        data = path.read_bytes()
        record = json.loads(data)
        hashes.append({'path': str(path), 'sha256': hashlib.sha256(data).hexdigest()})
        frames.setdefault(record.get('tick', int(path.name[4:7])), {})[record.get('display', path.stem)] = record
    rows, interior, failures, trace_rows = [], [], [], []
    for tick, displays in frames.items():
        for display, record in displays.items():
            if not record.get('controlled'):
                failures.append({'tick': tick, 'display': display, 'error': record.get('error'),
                                 'failures': record.get('failures'), 'controls': record.get('controls')})
            for trace in record.get('traces', []):
                trace_rows.append({'tick': tick, 'yaw': record['yaw'], 'display': display, **trace})
        for name, left, right, join_x in [('left-primary', 'left', 'primary', 3840),
                                         ('primary-right', 'primary', 'right', 6400)]:
            if left not in displays or right not in displays:
                continue
            a, b = displays[left], displays[right]
            if name not in a.get('captures', {}) or name not in b.get('captures', {}):
                continue
            ca, cb = a['captures'][name], b['captures'][name]
            box = ca['box']
            assert box == cb['box'] and a['yaw'] == b['yaw']
            row = {'tick': tick, 'yaw': a['yaw'], 'virtualMs': a['virtualMs'], 'join': name}
            for mode in ('on', 'off'):
                for kind in ('raw', 'post'):
                    pa = pixels(ca[mode], box, kind)
                    pb = pixels(cb[mode], box, kind)
                    row[mode + '_' + kind] = delta(pa, pb) if kind == 'raw' else delta(pa * 255, pb * 255, encoded=True)
                    if kind == 'post':
                        row[mode + '_post']['peakEncodedUnits'] = float(np.abs(pa - pb).max() * 255)
                pa = pixels(ca[mode], box, 'native')
                pb = pixels(cb[mode], box, 'native')
                la = pa[:, -1] @ np.array([.2126, .7152, .0722])
                lb = pb[:, 0] @ np.array([.2126, .7152, .0722])
                difference = np.abs(la - lb)
                row[mode + '_adjacent'] = {'rowsOver20': int((difference > 20).sum()),
                    'peakLuma': float(difference.max()), 'meanLuma': float(difference.mean()),
                    'peakVirtualY': int(box['y'] + np.argmax(difference))}
            rows.append(row)
        record = displays.get('left', {})
        crop = record.get('captures', {}).get('interior')
        if crop:
            interior.append({'tick': tick, 'yaw': record['yaw'], 'virtualMs': record['virtualMs'],
                             'on': {k: v['summary'] for k, v in crop['on'].items() if v},
                             'off': {k: v['summary'] for k, v in crop['off'].items() if v}})
            if record.get('traces'):
                panels = [pixels(crop[mode], crop['box'], 'native') for mode in ('on', 'off')]
                if all(panel is not None for panel in panels):
                    canvas = Image.new('RGB', (1600, 310))
                    draw = ImageDraw.Draw(canvas)
                    draw.text((5, 5), f"R24 tick {tick} yaw {record['yaw']:+.3f} | ON left, bypass OFF right | native pixels", fill='white')
                    for index, panel in enumerate(panels):
                        canvas.paste(Image.fromarray(panel.astype(np.uint8)), (800 * index, 30))
                    canvas.save(out / f'interior-{tick:03}.png')
    for path in sorted((run / 'metrics').glob('r24-trace-*.json')):
        data = json.loads(path.read_text(encoding='utf-8-sig'))
        trace_rows.append({'file': str(path), 'frozenFollowup': data})
        if not data.get('controlled', False):
            failures.append({'file': str(path), 'traceControlFailed': data})
    summary = {'run': str(run), 'recordedTicks': len(frames), 'records': sum(map(len, frames.values())),
               'failures': failures, 'joins': rows, 'interior': interior, 'traces': trace_rows, 'files': hashes}
    (out / 'summary.json').write_text(json.dumps(summary, indent=2), encoding='utf-8')
    print(json.dumps({'run': str(run), 'ticks': len(frames), 'records': summary['records'],
                      'controlFailures': len(failures), 'joinRows': len(rows), 'summary': str(out / 'summary.json')}))
    for row in rows:
        if any(abs(row['yaw'] - y) < 1e-7 for y in (-12, -6, 0, 5.75, 6.815)):
            print(json.dumps(row))


if __name__ == '__main__':
    main()
