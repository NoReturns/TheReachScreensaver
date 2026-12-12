"""Capture the Stage 04C-8 comparisons and clips in isolated Edge profiles."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import os
import subprocess
import sys

root = Path(__file__).resolve().parents[2]
stage = root / 'artifacts/v17-remediation04-stage04c-8'
runner = root / 'DeveloperTools/remediation04-stage04b-2/review.mjs'
titles = {'ngc4625': 'NGC 4625 | Ultraviolet disc', 'ic342': 'IC 342 | Infrared reveal',
          'ngc5253': 'NGC 5253 | Radio supernebula', 'ngc4532': 'NGC 4532 / DDO 137 | Neutral hydrogen'}
clips = tuple(titles)


def run(task):
    slug, direction, mode, tag = task
    options = (['--at', 'clip-start', '--seek-frames', '--seconds', '240', '--fps', '.1']
               if mode == 'motion' else
               ['--set', 'chronology' if direction == 'outbound' else 'endpoint',
                '--observation', '360' if direction == 'outbound' else '3600'])
    env = os.environ.copy()
    if mode == 'baseline':
        env['STAGE04C8_DIST'] = str(stage.parent / 'v17-remediation04-stage04c-7/app-final/dist')
        options = ['--set', 'baseline', '--revision', '1']
    if mode == 'wide':
        options = ['--set', 'endpoint', '--observation', '3600', '--size', '3840x720']
    if mode == 'baseline' and (stage / 'review' / f'baseline-{slug}-outbound-r1-b360-tag-checkpoint/record.json').exists():
        return
    label = f'{slug}-{direction}-{mode}-{tag}'
    with (stage / f'{label}.log').open('w', encoding='utf-8') as log:
        subprocess.run(['node', str(runner), mode if mode == "motion" else "capture", slug, *options, '--direction', direction,
                        '--batch', '04c-8', '--settle', '1100' if tag != 'preflight' else '300', '--tag', tag],
                       cwd=root, env=env, check=True, stdout=log, stderr=subprocess.STDOUT)
    print(label, flush=True)


if __name__ == '__main__':
    tag = sys.argv[1] if len(sys.argv) > 1 else 'review'
    if tag not in ('review', 'preflight'):
        raise SystemExit('Use review or preflight')
    tasks = [(slug, direction, 'capture', tag) for slug in titles for direction in ('outbound', 'inbound')]
    if tag == 'review':
        tasks += [(slug, 'outbound', mode, label) for slug in titles
                  for mode, label in [('baseline', 'checkpoint'), ('wide', 'panoramic')]]
        tasks += [(slug, 'outbound', 'motion', tag) for slug in clips]
    with ThreadPoolExecutor(max_workers=2) as pool:
        for _ in pool.map(run, (task for task in tasks if not sys.argv[2:] or task[0] in sys.argv[2:])):
            pass
