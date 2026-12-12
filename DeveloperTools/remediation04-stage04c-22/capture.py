"""Capture the Stage 04C-22 comparisons and clips in isolated Edge profiles."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import os
import subprocess
import sys

root = Path(__file__).resolve().parents[2]
stage = root / 'artifacts/v17-remediation04-stage04c-22'
runner = root / 'DeveloperTools/remediation04-stage04b-2/review.mjs'
titles = {'pds70': 'PDS 70 | Millimetre dust and enlarged planets',
          'slug': 'Slug Nebula | Hydrogen lit by UM 287',
          'j1531': 'SDSS J1531+3414 | Nineteen clusters and four threads'}
clips = tuple(titles)


def run(task):
    slug, direction, mode, tag = task
    options = (['--at', 'clip-start', '--seek-frames', '--seconds', '240', '--fps', '.1']
               if mode == 'motion' else
               ['--set', 'chronology' if direction == 'outbound' else 'endpoint',
                '--observation', '360' if direction == 'outbound' else '3600'])
    env = os.environ.copy()
    if mode == 'baseline':
        env['STAGE04C22_DIST'] = str(stage.parent / 'v17-remediation04-stage04c-21/recipe-host/dist')
        options = ['--set', 'baseline', '--revision', '1']
    if mode == 'coverage':
        options = ['--set', 'coverage']
    if mode == 'identity':
        options = ['--set', 'identity']
    if mode == 'ten':
        options = ['--set', 'endpoint', '--observation', '600']
    if mode == 'wide':
        options = ['--set', 'endpoint', '--observation', '3600', '--size', '3840x720']
    if mode == 'baseline' and (stage / 'review' / f'baseline-{slug}-outbound-r1-b360-tag-checkpoint/record.json').exists():
        return
    if tag in ('final', 'panorama', 'ten'):
        tag += '-narrow'
    label = f'{slug}-{direction}-{mode}-{tag}'
    with (stage / f'{label}.log').open('w', encoding='utf-8') as log:
        subprocess.run(['node', str(runner), mode if mode == "motion" else "capture", slug, *options, '--direction', direction,
                        '--batch', '04c-22', '--settle', '1100' if tag != 'preflight' else '300', '--tag', tag],
                       cwd=root, env=env, check=True, stdout=log, stderr=subprocess.STDOUT)
    print(label, flush=True)


if __name__ == '__main__':
    tag = sys.argv[1] if len(sys.argv) > 1 else 'final'
    if tag not in ('final', 'preflight', 'baseline', 'identity'):
        raise SystemExit('Use final, baseline, identity or preflight')
    tasks = [(slug, direction, 'capture', tag) for slug in titles for direction in ('outbound', 'inbound')]
    if tag == 'identity':
        tasks = [(slug, 'outbound', 'identity', 'narrow') for slug in titles]
    if tag == 'baseline':
        tasks = [(slug, 'outbound', 'baseline', 'checkpoint') for slug in titles]
    if tag == 'final':
        tasks.append(('pds70', 'outbound', 'coverage', 'hdr'))
        tasks += [(slug, 'outbound', mode, label) for slug in titles
                  for mode, label in [('baseline', 'checkpoint'), ('wide', 'panorama')]]
        tasks += [(slug, "outbound", "ten", "ten") for slug in titles]
        tasks += [(slug, 'outbound', 'motion', tag) for slug in clips]
    with ThreadPoolExecutor(max_workers=2) as pool:
        for _ in pool.map(run, (task for task in tasks if not sys.argv[2:] or task[0] in sys.argv[2:])):
            pass
