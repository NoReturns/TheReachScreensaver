"""Capture the Stage 04C-5 review with isolated headless Edge profiles."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import subprocess
import sys

root = Path(__file__).resolve().parents[2]
stage = root / 'artifacts/v17-remediation04-stage04c-5'
runner = root / 'DeveloperTools/remediation04-stage04b-2/review.mjs'
subjects = ('n44', 'm77', 'wlm', 'm60ucd1', 'n49', 'ngc6822', 'ngc5474', 'ngc4449')
clips = ('n44', 'm60ucd1', 'ngc5474')


def run(task):
    slug, direction, mode = task
    options = (['--at', 'clip-start', '--seek-frames', '--seconds', '240', '--fps', '.1']
               if mode == 'motion' else
               ['--set', 'chronology' if direction == 'outbound' else 'endpoint',
                '--observation', '360' if direction == 'outbound' else '3600'])
    label = f'{slug}-{direction}-{mode}'
    with (stage / f'{label}.log').open('w', encoding='utf-8') as log:
        subprocess.run(['node', str(runner), mode, slug, *options, '--direction', direction,
                        '--batch', '04c-5', '--settle', '300', '--tag', 'final'],
                       cwd=root, check=True, stdout=log, stderr=subprocess.STDOUT)
    print(label, flush=True)


if __name__ == '__main__':
    tasks = [(slug, direction, 'capture') for slug in subjects for direction in ('outbound', 'inbound')]
    tasks.extend((slug, 'outbound', 'motion') for slug in clips)
    with ThreadPoolExecutor(max_workers=2) as pool:
        for _ in pool.map(run, (task for task in tasks if not sys.argv[1:] or '-'.join(task) in sys.argv[1:])):
            pass
