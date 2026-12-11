"""Capture the Stage 04C-6 comparisons and clips in isolated Edge profiles."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import subprocess
import sys

root = Path(__file__).resolve().parents[2]
stage = root / 'artifacts/v17-remediation04-stage04c-6'
runner = root / 'DeveloperTools/remediation04-stage04b-2/review.mjs'
titles = {
    'snr0540': 'SNR 0540', 'hh1177': 'HH 1177', 'fornax5': 'Fornax 5', 'ngc185': 'NGC 185',
    's26': 'S26', 'ngc247': 'NGC 247', 'ngc4522': 'NGC 4522', 'm49': 'M49', 'mrk71': 'Mrk 71',
}
clips = ('fornax5', 'ngc4522', 'm49')


def run(task):
    slug, direction, mode, tag = task
    options = (['--at', 'clip-start', '--seek-frames', '--seconds', '240', '--fps', '.1']
               if mode == 'motion' else
               ['--set', 'chronology' if direction == 'outbound' else 'endpoint',
                '--observation', '360' if direction == 'outbound' else '3600'])
    label = f'{slug}-{direction}-{mode}-{tag}'
    with (stage / f'{label}.log').open('w', encoding='utf-8') as log:
        subprocess.run(['node', str(runner), mode, slug, *options, '--direction', direction,
                        '--batch', '04c-6', '--settle', '1100' if tag == 'final' else '300', '--tag', tag],
                       cwd=root, check=True, stdout=log, stderr=subprocess.STDOUT)
    print(label, flush=True)


if __name__ == '__main__':
    tag = sys.argv[1] if len(sys.argv) > 1 else 'final'
    if tag not in ('final', 'preflight'):
        raise SystemExit('Use final or preflight')
    tasks = [(slug, direction, 'capture', tag) for slug in titles for direction in ('outbound', 'inbound')]
    if tag == 'final':
        tasks += [(slug, 'outbound', 'motion', tag) for slug in clips]
    with ThreadPoolExecutor(max_workers=2) as pool:
        for _ in pool.map(run, (task for task in tasks if not sys.argv[2:] or task[0] in sys.argv[2:])):
            pass
