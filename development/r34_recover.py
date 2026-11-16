"""Recover the rejected 60 FPS desktop capture with a short matched replay."""
import json
from pathlib import Path
import shutil
import subprocess
import sys
import uuid

from r28_prepare import ROOT, digest, replace_once
from r30_analyze import read
from r34_prepare import BUNDLE, R33


def main(original):
    group = ROOT / 'artifacts' / ('r34-recovery-' + uuid.uuid4().hex)
    r33_build = Path(read(R33 / 'r33-preparation.json')['preparation'])
    host_source = Path('Application/ReachDeveloperApplication.cs')
    for label, fps in (('30', 30), ('visual-60', 60)):
        previous = original / str(fps)
        stage = group / label
        shutil.copytree(previous, stage)
        record_path = stage / 'r34-preparation.json'
        record = read(record_path)
        assert digest(stage / 'dist' / BUNDLE) == record['bundleSHA256']
        record.update(preparation=str(stage), captureAfterMs=7000)
        if label == 'visual-60':
            src = stage / 'src'
            shutil.copytree(r33_build / 'src', src, ignore=shutil.ignore_patterns('bin', 'obj'))
            host = src / host_source
            assert digest(host) == record['hostSourceSHA256']
            code = replace_once(host.read_text(encoding='utf-8'), 'epoch + 333500 -', 'epoch + 31500 -')
            host.write_text(code, encoding='utf-8')
            bundle = stage / 'dist' / BUNDLE
            code = replace_once(bundle.read_bytes().decode('utf-8'), 'observeMs = 330000', 'observeMs = 28000')
            bundle.write_bytes(code.encode('utf-8'))
            subprocess.run(['node', '--check', bundle], check=True)
            # Write the short host to a fresh directory so the original is retained.
            publish = stage / 'visual-host'
            subprocess.run(['dotnet', 'publish', str(src / 'R24Host.csproj'), '-c', 'Release', '-r', 'win-x64',
                            '-p:ReachDeveloperBuild=true', '-p:NuGetAudit=false', '-o', str(publish)], check=True)
            runner = stage / 'run.ps1'
            runner.write_text(replace_once(runner.read_text(encoding='utf-8'), "Join-Path $prep 'publish'",
                                           "Join-Path $prep 'visual-host'"), encoding='utf-8')
            record.update(observeMs=28000, bundleSHA256=digest(bundle), hostSourceSHA256=digest(host),
                          hostSHA256=digest(publish / 'TheReachDeveloper.exe'))
        record_path.write_text(json.dumps(record, indent=2), encoding='utf-8')
    print(group)


if __name__ == '__main__':
    main(Path(sys.argv[1]))
