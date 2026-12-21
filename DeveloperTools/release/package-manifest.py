"""Write or check PAYLOAD-SHA256.json for a staged package.

python package-manifest.py <stage>           write the manifest
python package-manifest.py <stage> --check   compare the package with its manifest
"""
import argparse
import hashlib
import json
import sys
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
parser.add_argument('stage', type=Path)
parser.add_argument('--check', action='store_true')
options = parser.parse_args()
root = options.stage.resolve(strict=True)
manifest = root / 'PAYLOAD-SHA256.json'


def digest(path):
    with path.open('rb') as file:
        return hashlib.file_digest(file, 'sha256').hexdigest().upper()


executable = digest(root / 'TheReachScreensaver.exe')
if executable != digest(root / 'TheReachScreensaver.scr'):
    sys.exit('The EXE and SCR differ')
files = [{'Path': path.relative_to(root).as_posix(), 'SHA256': digest(path)} for path in sorted(root.rglob('*'))
         if path.is_file() and path != manifest]
content = json.dumps({'Schema': 1, 'Files': files}, indent=2) + '\n'
if options.check:
    recorded = json.loads(manifest.read_text(encoding='utf-8-sig'))
    expected = {entry['Path']: entry['SHA256'] for entry in recorded['Files']}
    actual = {entry['Path']: entry['SHA256'] for entry in files}
    changed = sorted(path for path in expected.keys() | actual.keys() if expected.get(path) != actual.get(path))
    if changed or recorded['Schema'] != 1 or len(expected) != len(recorded['Files']):
        sys.exit('Manifest mismatch: ' + ', '.join(changed))
else:
    manifest.write_text(content, encoding='utf-8')
print(f'PASS {len(files)} package files; EXE and SCR {executable}; manifest {digest(manifest)}')
