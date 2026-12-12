"""Capture the Stage 04C-20 comparisons and clips in isolated Edge profiles."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import os
import subprocess
import sys

root = Path(__file__).resolve().parents[2]
stage = root / 'artifacts/v17-remediation04-stage04c-20'
runner = root / 'DeveloperTools/remediation04-stage04b-2/review.mjs'
titles = {'boomerang': 'Boomerang Nebula | Optical waist and false-colour CO',
          'circinusmasers': 'Circinus Water Masers | Schematic velocity map',
          'frb20200120e': 'FRB 20200120E | Finite localization cues in the M81 cluster'}
clips = tuple(titles)


def run(task):
    slug, direction, mode, tag = task
    options = (['--at', 'clip-start', '--seek-frames', '--seconds', '240', '--fps', '.1']
               if mode == 'motion' else
               ['--set', 'chronology' if direction == 'outbound' else 'endpoint',
                '--observation', '360' if direction == 'outbound' else '3600'])
    env = os.environ.copy()
    if mode == 'baseline':
        env['STAGE04C20_DIST'] = str(stage.parent / 'v17-remediation04-stage04c-19/app-centered/dist')
        options = ['--set', 'baseline', '--revision', '1']
    if mode == 'ten':
        options = ['--set', 'endpoint', '--observation', '600']
    if mode == 'wide':
        options = ['--set', 'endpoint', '--observation', '3600', '--size', '3840x720']
    if mode == 'baseline' and (stage / 'review' / f'baseline-{slug}-outbound-r1-b360-tag-checkpoint/record.json').exists():
        return
    if mode != 'baseline':
        tag = 'right-' + tag
    label = f'{slug}-{direction}-{mode}-{tag}'
    with (stage / f'{label}.log').open('w', encoding='utf-8') as log:
        subprocess.run(['node', str(runner), mode if mode == "motion" else "capture", slug, *options, '--direction', direction,
                        '--batch', '04c-20', '--settle', '1100' if tag != 'preflight' else '300', '--tag', tag],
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
        tasks += [(slug, "outbound", "ten", "ten") for slug in titles]
        tasks += [(slug, 'outbound', 'motion', tag) for slug in clips]
    with ThreadPoolExecutor(max_workers=2) as pool:
        for _ in pool.map(run, (task for task in tasks if not sys.argv[2:] or task[0] in sys.argv[2:])):
            pass
