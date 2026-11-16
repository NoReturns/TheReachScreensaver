"""Independent lossless pixel and signed-difference analysis of one R25 run."""
from pathlib import Path
import argparse
import base64
import csv
import hashlib
import json
import numpy as np
from PIL import Image, ImageDraw


def components(mask, box):
    remaining = set(map(tuple, np.argwhere(mask)))
    result = []
    while remaining:
        first = remaining.pop()
        queue, found = [first], [first]
        while queue:
            y, x = queue.pop()
            for yy in range(y - 1, y + 2):
                for xx in range(x - 1, x + 2):
                    if (yy, xx) in remaining:
                        remaining.remove((yy, xx)); queue.append((yy, xx)); found.append((yy, xx))
        ys, xs = zip(*found)
        result.append({'pixels': len(found), 'bounds': [box['x'] + min(xs), box['y'] + min(ys),
                        box['x'] + max(xs), box['y'] + max(ys)]})
    return sorted(result, key=lambda item: -item['pixels'])


def bounds(mask, box):
    yy, xx = np.where(mask)
    return None if len(xx) == 0 else [int(box['x'] + xx.min()), int(box['y'] + yy.min()),
                                    int(box['x'] + xx.max()), int(box['y'] + yy.max())]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('run', type=Path)
    args = parser.parse_args()
    run = args.run.resolve()
    source = run / 'metrics/r25-left.json'
    data = json.loads(source.read_text(encoding='utf-8-sig'))
    out = run / 'analysis'
    out.mkdir(exist_ok=False)
    (out / 'buffers').mkdir()
    box = data['box']
    by = {entry['name']: entry for entry in data['evaluations']}
    arrays, inventory = {}, []
    for name, entry in by.items():
        arrays[name] = {}
        for kind in ['raw', 'post', 'native', 'postReread', 'rereadRaw']:
            value = entry.get(kind)
            if not value or 'base64' not in value:
                continue
            blob = base64.b64decode(value['base64'])
            dtype = np.uint8 if kind == 'native' else np.dtype('<f2')
            pixels = np.frombuffer(blob, dtype=dtype).reshape(box['height'], box['width'], 4)
            assert np.isfinite(pixels).all()
            arrays[name][kind] = pixels[::-1, :, :3].astype(np.float64)
            path = out / 'buffers' / f'{name}.{kind}.bin'
            path.write_bytes(blob)
            inventory.append({'path': str(path), 'format': value['format'], 'bytes': len(blob),
                              'sha256': hashlib.sha256(blob).hexdigest()})
    pairs = [(item['a'], item['b']) for item in data.get('comparisons', [])]
    results = []
    with (out / 'failed-channels.csv').open('x', newline='', encoding='ascii') as stream:
        writer = csv.writer(stream)
        writer.writerow(['a', 'b', 'stage', 'virtual_x', 'virtual_y', 'channel', 'a_value', 'b_value', 'signed_b_minus_a', 'tolerance'])
        for a_name, b_name in pairs:
            for kind in ['raw', 'post', 'native']:
                if kind not in arrays[a_name] or kind not in arrays[b_name]:
                    continue
                a, b = arrays[a_name][kind], arrays[b_name][kind]
                if kind == 'post':
                    a, b = a * 255, b * 255
                delta = b - a
                limit = np.maximum(.002, .01 * np.maximum(np.abs(a), np.abs(b))) if kind == 'raw' else np.ones_like(a)
                failed = np.abs(delta) > limit
                mask = np.any(failed, axis=2)
                changed = np.any(delta != 0, axis=2)
                for y, x, c in np.argwhere(failed):
                    writer.writerow([a_name, b_name, kind, box['x'] + int(x), box['y'] + int(y), 'RGB'[c],
                                     float(a[y, x, c]), float(b[y, x, c]), float(delta[y, x, c]), float(limit[y, x, c])])
                result = {'a': a_name, 'b': b_name, 'stage': kind, 'peak': float(np.abs(delta).max()),
                          'signedMin': float(delta.min()), 'signedMax': float(delta.max()),
                          'failedChannels': int(failed.sum()), 'failedPixels': int(mask.sum()),
                          'changedChannels': int((delta != 0).sum()), 'changedPixels': int(changed.sum()),
                          'failedBounds': bounds(mask, box), 'changedBounds': bounds(changed, box),
                          'failedComponents8Connected': components(mask, box),
                          'fractionPixelsFailed': float(mask.mean()), 'pass': not mask.any()}
                peak_index = np.unravel_index(int(np.argmax(np.abs(delta))), delta.shape)
                y, x, c = peak_index
                result['peakSample'] = {'x': box['x'] + int(x), 'y': box['y'] + int(y), 'channel': 'RGB'[c],
                                        'a': float(a[y, x, c]), 'b': float(b[y, x, c]), 'delta': float(delta[y, x, c])}
                results.append(result)
    # A native-scale pair plus a labeled difference image; differences alone are amplified.
    a_name, b_name = 'diagnostic-on', 'on-repeat'
    if a_name in arrays and b_name in arrays and 'native' in arrays[a_name] and 'native' in arrays[b_name]:
        a, b = arrays[a_name]['native'], arrays[b_name]['native']
        canvas = Image.new('RGB', (1600, 310))
        ImageDraw.Draw(canvas).text((5, 5), 'R25 yaw -11.2 | diagnostic ON left, ON-repeat right | native 1:1', fill='white')
        canvas.paste(Image.fromarray(a.astype(np.uint8)), (0, 30))
        canvas.paste(Image.fromarray(b.astype(np.uint8)), (800, 30))
        canvas.save(out / 'on-vs-repeat-native.png')
        difference = np.max(np.abs(b - a), axis=2)
        image = np.zeros_like(a, dtype=np.uint8)
        image[:, :, 0] = np.clip(difference * 64, 0, 255).astype(np.uint8)
        image[:, :, 1] = np.where(difference > 1, 255, 0)
        canvas = Image.new('RGB', (800, 310))
        ImageDraw.Draw(canvas).text((5, 5), 'Native max RGB delta x64 red; failed pixels green. Diagnostic scale only.', fill='white')
        canvas.paste(Image.fromarray(image), (0, 30)); canvas.save(out / 'difference-map.png')
    summary = {'run': str(run), 'validState': data['validState'], 'error': data.get('error'),
               'evaluations': len(by), 'sourceFullStable': data.get('sourceFullStable'),
               'sourceRenders': data.get('sourceRenders'), 'comparisons': results, 'buffers': inventory,
               'jsonSHA256': hashlib.sha256(source.read_bytes()).hexdigest()}
    (out / 'summary.json').write_text(json.dumps(summary, indent=2), encoding='utf-8')
    print(json.dumps({k: v for k, v in summary.items() if k not in ('comparisons', 'buffers')}))
    for row in results:
        print(json.dumps({k: row[k] for k in ['a', 'b', 'stage', 'peak', 'failedChannels', 'failedPixels', 'changedPixels', 'failedBounds']}))


if __name__ == '__main__':
    main()
