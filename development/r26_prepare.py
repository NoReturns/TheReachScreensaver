"""Stage R26 using the exact retained R24 host and sequential state plan."""
from pathlib import Path
import hashlib
import json
import shutil
import uuid

ROOT = Path(__file__).resolve().parent.parent
DEV = ROOT / 'development'
R24_BUILD = ROOT / 'artifacts/r24-build-89d1eb04cce94fe5a9fe21b4ca38327e'
R24_RUN = DEV / 'r24-runs/run-3543bce2b0964910b0e0b88fff78ff7e'


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    browser = DEV / 'r26_browser.js'
    if not browser.is_file():
        raise SystemExit('Missing completed R26 browser diagnostic')
    old = json.loads((R24_RUN / 'r24-preparation.json').read_text())
    host_run = json.loads((R24_RUN / 'r24-run.json').read_text(encoding='utf-8-sig'))
    host = R24_BUILD / 'publish/TheReachDeveloper.exe'
    assert digest(host).lower() == host_run['hostSHA256'].lower()
    retained = Path(old['sourceBundle']['bundle'])
    assert digest(retained) == old['sourceBundle']['sha256']
    planfile = R24_RUN / 'r24-plan.json'
    plan = json.loads(planfile.read_text())
    assert len(plan['ticks']) == 64
    assert [v['yaw'] for v in plan['ticks'][:2]] == [-12, -11.2]
    prep = ROOT / 'artifacts' / ('r26-build-' + uuid.uuid4().hex)
    prep.mkdir(parents=True)
    shutil.copytree(R24_BUILD / 'publish', prep / 'publish')
    shutil.copytree(DEV / 'r20-variants/control-2x', prep / 'dist')
    shutil.copy2(planfile, prep / 'r24-plan.json')
    bundle = prep / 'dist/assets' / retained.name
    bundle.write_bytes(retained.read_bytes() + b'\n' + browser.read_bytes() + b'\n')
    manifest = {'preparation': str(prep), 'ticks': 64, 'sourceBundle': old['sourceBundle'],
                'diagnosticSHA256': digest(browser), 'payloadSHA256': digest(bundle),
                'hostSHA256': digest(host), 'hostTemplate': str(R24_BUILD),
                'planSource': str(planfile), 'planSHA256': digest(planfile),
                'interfaces': 'Retained R24 host entry points and metric filenames; R26 payload only',
                'sequentialHistory': 'Same contexts from initial -12 through original 64-state plan; no fresh per-pose scene'}
    (prep / 'r26-preparation.json').write_text(json.dumps(manifest, indent=2), encoding='utf-8')
    print(json.dumps(manifest, indent=2))


if __name__ == '__main__':
    main()
