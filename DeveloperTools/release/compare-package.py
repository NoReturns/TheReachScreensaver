"""Compare a package rebuilt from this source with the published one.

python DeveloperTools/release/compare-package.py <rebuilt package> <published package> [--program]

A rebuild carries its own commit IDs, so three files differ even when the source is the same: the EXE, its SCR copy and
RELEASE-METADATA.txt. Every other file must be identical. With --program the host is compiled once more with the commit ID
and source folder of the published build; that EXE must then be identical too, and so must the whole payload manifest.
--program replaces this checkout's bin and obj build folders. Neither package is changed. Exits 1 on any other difference.
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
from hashlib import file_digest, sha256
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
parser.add_argument('rebuilt', type=Path)
parser.add_argument('published', type=Path)
parser.add_argument('--program', action='store_true')
parser.add_argument('--source-folder', default=r'C:\Storage\Screensaver', help='where the published host was compiled')
options = parser.parse_args()
host = Path(__file__).resolve().parents[2]
STAMPED = {'TheReachScreensaver.exe', 'TheReachScreensaver.scr', 'RELEASE-METADATA.txt'}
MANIFEST = 'PAYLOAD-SHA256.json'


def digest(path):
    with path.open('rb') as file:
        return file_digest(file, 'sha256').hexdigest().upper()


def hashes(root):
    return {p.relative_to(root).as_posix(): digest(p) for p in root.rglob('*') if p.is_file()}


def metadata(root):
    text = (root / 'RELEASE-METADATA.txt').read_bytes()
    return text, re.sub(rb'(?m)^((?:Native Screensaver|Packaging|Universe): )[0-9a-f]{40}', rb'\1', text)


rebuilt, published = options.rebuilt.resolve(strict=True), options.published.resolve(strict=True)
new, old = hashes(rebuilt), hashes(published)
differing = {name for name in new.keys() | old.keys() if new.get(name) != old.get(name)}
problems = sorted(differing - STAMPED - {MANIFEST})
if metadata(rebuilt)[1] != metadata(published)[1]:
    problems.append('RELEASE-METADATA.txt: more than the commit IDs')
print(f'{len(old.keys() - differing)} of {len(old)} files identical; stamped files that differ: {", ".join(sorted(differing - set(problems))) or "none"}')

if options.program and not problems:
    commit = re.search(rb'Native Screensaver: ([0-9a-f]{40})', metadata(published)[0])[1].decode()
    for name in ('bin', 'obj'):
        shutil.rmtree(host / name, ignore_errors=True)
    out = host / 'artifacts/compare-package'
    out.mkdir(parents=True, exist_ok=True)
    link = out / 'sourcelink.json'
    link.write_text(json.dumps({'documents': {options.source_folder + r'\*':
        f'https://raw.githubusercontent.com/NoReturns/TheReachScreensaver/{commit}/*'}}, separators=(',', ':')), encoding='utf-8')
    subprocess.run(['dotnet', 'publish', 'TheReachScreensaver.csproj', '-c', 'Release', '-r', 'win-x64', '--self-contained', 'true',
        '-p:PublishSingleFile=true', '-p:IncludeNativeLibrariesForSelfExtract=true', f'-p:PathMap={host}={options.source_folder}',
        '-p:EnableSourceLink=false', f'-p:SourceLink={link}', f'-p:SourceRevisionId={commit}', '-v', 'quiet', '-o', str(out / 'publish')],
        cwd=host, check=True, stdout=subprocess.DEVNULL)
    program = digest(out / 'publish/TheReachScreensaver.exe')
    print(f'Program with the published commit ID: {program}')
    if program != old['TheReachScreensaver.exe']:
        problems.append('TheReachScreensaver.exe: differs beyond its commit ID and source folder')
    # The manifest as this source gives it: rebuilt files, with the three stamped ones carrying the published IDs.
    files = {**new, 'TheReachScreensaver.exe': program, 'TheReachScreensaver.scr': program,
             'RELEASE-METADATA.txt': old['RELEASE-METADATA.txt']}
    entries = [{'Path': p.relative_to(rebuilt).as_posix(), 'SHA256': files[p.relative_to(rebuilt).as_posix()]}
               for p in sorted(rebuilt.rglob('*')) if p.is_file() and p.name != MANIFEST]
    content = (json.dumps({'Schema': 1, 'Files': entries}, indent=2) + '\n').replace('\n', '\r\n').encode()
    manifest = sha256(content).hexdigest().upper()
    print(f'Payload manifest: {manifest}')
    if manifest != old[MANIFEST]:
        problems.append('PAYLOAD-SHA256.json: differs')
print('\n'.join(problems) or 'PASS')
sys.exit(bool(problems))
