"""Extend the accepted R32 B fixture duration while preserving its draw path."""
import json
import shutil
import subprocess
import uuid

from r28_prepare import DEV, ROOT, digest, replace_once
from r30_analyze import read


R32 = DEV / 'r32-runs/run-8c47b685045a4258b3f9840b613b185a'
OBSERVE_MS = 330_000
CAPTURE_AFTER_MS = 311_000
BUNDLE = 'assets/index-CNOk6mb0.js'


def main():
    r31 = ROOT / 'artifacts/r31-build-cc7ec0e4a2d5459abe768290d4bcccdf'
    host_path = 'Application/ReachDeveloperApplication.cs'
    r31_manifest = read(r31 / 'r31-preparation.json')
    b_manifest = read(R32 / 'r31-preparation.json')
    previous, = (R32 / 'candidate').glob('run-*')
    assert digest(previous / 'dist' / BUNDLE) == b_manifest['payloads']['candidate']
    assert digest(previous / 'host/TheReachDeveloper.exe') == b_manifest['hostSHA256']
    assert digest(r31 / 'src' / host_path) == r31_manifest['hostSourceSHA256']

    prep = ROOT / 'artifacts' / ('r33-build-' + uuid.uuid4().hex)
    src = prep / 'src'
    shutil.copytree(r31 / 'src', src, ignore=shutil.ignore_patterns('bin', 'obj'))
    shutil.copytree(previous / 'dist', prep / 'dist')
    bundle = prep / 'dist' / BUNDLE
    js = bundle.read_bytes().decode('utf-8')
    js = replace_once(js, 'observeMs = 8000', f'observeMs = {OBSERVE_MS}')
    js = replace_once(js, 'if(seq < 0) return 6;', 'if(seq < 0) return 6;\n  seq %= 2*halfTicks;')
    bundle.write_bytes(js.encode('utf-8'))
    host = src / host_path
    code = host.read_text(encoding='utf-8')
    code = replace_once(code, 'epoch + 11500 -', f'epoch + {OBSERVE_MS + 3500} -')
    host.write_text(code, encoding='utf-8')
    subprocess.run(['node', '--check', bundle], check=True)

    record = {'preparation': str(prep), 'observeMs': OBSERVE_MS, 'captureAfterMs': CAPTURE_AFTER_MS,
              'warmMs': 3000, 'bundleSHA256': digest(bundle), 'hostSourceSHA256': digest(host),
              'r32B': b_manifest['payloads']['candidate'], 'r32Host': b_manifest['hostSHA256']}
    (prep / 'r33-preparation.json').write_text(json.dumps(record, indent=2), encoding='utf-8')
    print(prep, flush=True)
    subprocess.run(['dotnet', 'publish', str(src / 'R24Host.csproj'), '-c', 'Release', '-r', 'win-x64',
                    '-p:ReachDeveloperBuild=true', '-p:NuGetAudit=false', '-o', str(prep / 'publish')], check=True)


if __name__ == '__main__':
    main()
