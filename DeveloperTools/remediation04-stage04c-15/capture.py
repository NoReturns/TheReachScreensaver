"""Capture the Stage 04C-15 comparisons and clips in isolated Edge profiles."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import os
import subprocess
import sys

root = Path(__file__).resolve().parents[2]
stage = root / 'artifacts/v17-remediation04-stage04c-15'
runner = root / 'DeveloperTools/remediation04-stage04b-2/review.mjs'
titles = {'centaurus': 'Centaurus A | Warped lane and warm host',
          'm87': 'M87 | Host, nucleus and jet knots',
          'fornax': 'Fornax A | Optical host and radio lobes',
          'antennae': 'Antennae Galaxies | Paired cores and tidal streams',
          'tadpole': 'Tadpole Galaxy | Spiral and tidal trail',
          'hoag': "Hoag's Object | Detached ring and central body"}
clips = tuple(titles)


def run(task):
    slug, direction, mode, tag = task
    if slug == 'tadpole' and tag in ('final', 'panorama'):
        tag = 'settled-' + tag
    options = (['--at', 'clip-start', '--seek-frames', '--seconds', '240', '--fps', '.1']
               if mode == 'motion' else
               ['--set', 'chronology' if direction == 'outbound' else 'endpoint',
                '--observation', '360' if direction == 'outbound' else '3600'])
    env = os.environ.copy()
    if mode == 'baseline':
        env['STAGE04C15_DIST'] = str(stage.parent / 'v17-remediation04-stage04c-14/app-cards/dist')
        options = ['--set', 'baseline', '--revision', '1']
    if mode == 'wide':
        options = ['--set', 'endpoint', '--observation', '3600', '--size', '3840x720']
    if mode == 'baseline' and (stage / 'review' / f'baseline-{slug}-outbound-r1-b360-tag-checkpoint/record.json').exists():
        return
    label = f'{slug}-{direction}-{mode}-{tag}'
    with (stage / f'{label}.log').open('w', encoding='utf-8') as log:
        subprocess.run(['node', str(runner), mode if mode == "motion" else "capture", slug, *options, '--direction', direction,
                        '--batch', '04c-15', '--settle', '1100' if tag != 'preflight' else '300', '--tag', tag],
                       cwd=root, env=env, check=True, stdout=log, stderr=subprocess.STDOUT)
    print(label, flush=True)


if __name__ == '__main__':
    tag = sys.argv[1] if len(sys.argv) > 1 else 'final'
    if tag not in ('final', 'preflight'):
        raise SystemExit('Use final or preflight')
    tasks = [(slug, direction, 'capture', tag) for slug in titles for direction in ('outbound', 'inbound')]
    if tag == 'final':
        tasks += [(slug, 'outbound', mode, label) for slug in titles
                  for mode, label in [('baseline', 'checkpoint'), ('wide', 'panorama')]]
        tasks += [(slug, 'outbound', 'motion', tag) for slug in clips]
    with ThreadPoolExecutor(max_workers=2) as pool:
        for _ in pool.map(run, (task for task in tasks if not sys.argv[2:] or task[0] in sys.argv[2:])):
            pass
