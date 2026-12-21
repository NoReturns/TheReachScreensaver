"""Assemble the public package, and optionally its installer and portable ZIP. Layout and names follow v1.2.0.

python DeveloperTools/release/package-public.py <root> --version 2.0.0 [--installer] [--zip]

<root> holds web-dist (build-public-web.mjs) and publish (dotnet publish). An existing package is never replaced:
with --installer or --zip alone it is checked against its manifest and used as it is. Publishes nothing.

A candidate that changes only installer scripts and documents can carry the program of an earlier one: copy web-dist,
web-dist-build.json and publish from that candidate and name its commit with --program-commit. Every source file that
has changed since then, outside the documents and packaging, must be named with --unbuilt.
"""
import argparse
import csv
import json
import os
import re
import subprocess
import sys
import zipfile
from hashlib import file_digest
from pathlib import Path
from shutil import copyfile, copytree

parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
parser.add_argument('root', type=Path)
parser.add_argument('--version', required=True)
parser.add_argument('--program-commit', help='the earlier commit that the program in publish was built from')
parser.add_argument('--unbuilt', action='append', default=[], help='a source file changed since --program-commit that this program leaves out')
parser.add_argument('--installer', action='store_true')
parser.add_argument('--zip', action='store_true')
options = parser.parse_args()
host = Path(__file__).resolve().parents[2]
web = host.parent / 'Universe'
root, version = options.root.resolve(strict=True), options.version
name = f'TheReachScreensaver-{version}'
stage = root / f'{name}-win-x64'


def run(*command, cwd=host):
    return subprocess.run(command, cwd=cwd, check=True, capture_output=True, text=True, encoding='utf-8').stdout.strip()


def digest(path):
    with path.open('rb') as file:
        return file_digest(file, 'sha256').hexdigest()


def check_manifest():
    print(run(sys.executable, str(host / 'DeveloperTools/release/package-manifest.py'), str(stage), '--check'))


def assemble():
    build = json.loads((root / 'web-dist-build.json').read_text(encoding='utf-8'))
    heads = {}
    for repo in (host, web):
        # Tools and records may change; anything that is compiled or packaged may not.
        inputs = [':(exclude)development', ':(exclude)DeveloperTools'] if repo == host else []
        if dirty := run('git', 'status', '--porcelain', '--', '.', *inputs, cwd=repo):
            sys.exit(f'Uncommitted release inputs in {repo}:\n{dirty}')
        heads[repo] = run('git', 'rev-parse', 'HEAD', cwd=repo)
    if build['buildId'] != f'reach-v{version}' or build['universe'] != heads[web]:
        sys.exit('web-dist was not built for this version from the current Universe commit')
    executable = root / 'publish/TheReachScreensaver.exe'
    product = run('powershell', '-NoProfile', '-Command', f"(Get-Item -LiteralPath '{executable}').VersionInfo.ProductVersion")
    program = run('git', 'rev-parse', options.program_commit + '^{commit}', cwd=host) if options.program_commit else heads[host]
    if product != f'{version}+{program}':
        sys.exit(f'The host is {product}. Publish it from commit {program}')
    changed = run('git', 'diff', '--name-only', program, heads[host], '--', '.', cwd=host).splitlines()
    changed = [path for path in changed if not re.match(r'(development|DeveloperTools|Docs|packaging)/|(README|BUILD_FROM_SOURCE|AGENTS|Astra|Cursor)\.md$|\.git', path)]
    if sorted(changed) != sorted(options.unbuilt):
        sys.exit('Sources changed since the program was built; name exactly these with --unbuilt: ' + ', '.join(changed))

    nuget = Path.home() / '.nuget/packages'
    webview = nuget / 'microsoft.web.webview2/1.0.4258.31'
    stage.mkdir()
    copytree(root / 'web-dist', stage / 'dist')
    files = {item: root / 'publish' / item for item in
             ('TheReachScreensaver.exe', 'TheReachScreensaver.scr', 'LICENSE', 'PRIVACY.md', 'CREDITS.txt')}
    files |= {item: host / item for item in ('README.md', 'BUILD_FROM_SOURCE.md')}
    files |= {item: host / 'packaging' / item for item in ('INSTALL.md', 'ATTRIBUTION.md')}
    files |= {
        'RELEASE-NOTES.md': host / f'Docs/Releases/v{version}.md',
        'licenses/Universe-LICENSE.txt': web / 'LICENSE',
        'licenses/Universe-NOTICE.md': web / 'NOTICE.md',
        'licenses/Three-LICENSE.txt': web / 'node_modules/three/LICENSE',
        'licenses/GLFW-LICENSE.md': nuget / 'opentk.redist.glfw/3.4.0.44/COPYING.md',
        'licenses/WebView2-LICENSE.txt': webview / 'LICENSE.txt',
        'licenses/WebView2-NOTICE.txt': webview / 'NOTICE.txt',
        'licenses/DotNet-ThirdPartyNotices.txt': nuget / 'microsoft.netcore.app.runtime.win-x64/10.0.2/THIRD-PARTY-NOTICES.TXT',
        'docs/NativeMapSources.md': host / 'Assets/Planets/SOURCES.md',
        'docs/REACH_IMAGERY_V1.md': host / 'VisualAssets/REACH_IMAGERY_V1.md',
        'docs/reach-assets.manifest.json': host / 'VisualAssets/reach-assets.manifest.json',
        'docs/route.json': web / 'src/reach/ReachAudit02Order.json',
        'docs/timing-v17.1.example.json': web / 'src/reach/ReachTimingDefaults.json',
    }
    files |= {f'licenses/{item}-LICENSE.txt': host / f'packaging/{item}-LICENSE.txt' for item in ('OpenTK', 'Basis', 'Draco')}
    files |= {f'windows/{path.name}': path for path in (host / 'packaging/windows').glob('*.ps1')}
    for target, source in files.items():
        (stage / target).parent.mkdir(parents=True, exist_ok=True)
        copyfile(source, stage / target)

    jumps = json.loads(run('node', 'DeveloperTools/list-destination-jumps.mjs', str(web), '--production-successor', '--validate'))
    if len(jumps['stops']) != 259:
        sys.exit(f"Expected 259 stops, got {len(jumps['stops'])}")
    (stage / 'DESTINATION-JUMPS.json').write_text(json.dumps(
        {'version': 17, 'mode': 'v18-production-successor', 'stops': jumps['stops']}, indent=2), encoding='utf-8')
    npm = run('npm.cmd' if os.name == 'nt' else 'npm', '--version')
    (stage / 'RELEASE-METADATA.txt').write_text(f"""The Reach Screensaver v{version} release build
Native Screensaver: {program}
Packaging: {heads[host]}
Universe: {heads[web]}
BUILD_ID: {build['buildId']}
Node: {build['node']}
npm: {npm}
.NET SDK: {run('dotnet', '--version')}
REACH_PACKAGE: 1
""", encoding='utf-8')
    print(run(sys.executable, str(host / 'DeveloperTools/release/package-manifest.py'), str(stage)))


def installer():
    target = root / f'{name}-Setup.exe'
    if target.exists():
        sys.exit(f'{target} exists')
    compiler = Path(os.environ.get('ProgramFiles', 'C:/Program Files')) / 'Inno Setup 7/ISCC.exe'
    script = host / 'packaging/windows/TheReachScreensaver.iss'
    if f'#define AppVersion "{version}"' not in script.read_text(encoding='utf-8'):
        sys.exit('The installer script has another version')
    run(str(compiler), '/Q', f'/DPackageRoot={stage}', f'/DCandidateOutput={root}', f'/DCandidateName={name}-Setup', str(script))
    # Inno lists the SHA-256 of every file it packed; compare that with the payload manifest.
    with (root / f'{name}-Setup-Manifest.txt').open(encoding='utf-8-sig', newline='') as file:
        packed = {row['SourceFilename'].split(stage.name + '\\', 1)[1].replace('\\', '/'): row['SHA256Sum'].upper()
                  for row in csv.DictReader(file, delimiter='\t')}
    expected = {entry['Path']: entry['SHA256'] for entry in json.loads((stage / 'PAYLOAD-SHA256.json').read_text())['Files']}
    expected['PAYLOAD-SHA256.json'] = digest(stage / 'PAYLOAD-SHA256.json').upper()
    if packed != expected:
        sys.exit('The installer does not hold the package: ' + ', '.join(sorted(k for k in packed.keys() | expected.keys() if packed.get(k) != expected.get(k))[:5]))
    print(f'Installer holds all {len(packed)} files: {target.name}')


def portable():
    target = root / f'{stage.name}.zip'
    with zipfile.ZipFile(target, 'x', zipfile.ZIP_DEFLATED, compresslevel=6) as archive:
        for path in sorted(p for p in stage.rglob('*') if p.is_file()):
            archive.write(path, path.relative_to(stage).as_posix())
    expected = {entry['Path']: entry['SHA256'] for entry in json.loads((stage / 'PAYLOAD-SHA256.json').read_text())['Files']}
    with zipfile.ZipFile(target) as archive:
        held = {}
        for item in archive.namelist():
            with archive.open(item) as file:
                held[item] = file_digest(file, 'sha256').hexdigest().upper()
    held.pop('PAYLOAD-SHA256.json')
    if held != expected:
        sys.exit('The ZIP does not hold the package')
    print(f'ZIP holds all {len(held) + 1} files: {target.name}')


if not re.fullmatch(r'\d+\.\d+\.\d+', version):
    sys.exit('Use --version x.y.z')
if stage.exists():
    if not (options.installer or options.zip):
        sys.exit(f'{stage} exists; a package is never replaced')
    check_manifest()
else:
    assemble()
if options.installer:
    installer()
if options.zip:
    portable()
outputs = [path for path in (root / f'{name}-Setup.exe', root / f'{stage.name}.zip') if path.exists()]
if outputs:
    (root / 'SHA256SUMS.txt').write_text(''.join(f'{digest(path)}  {path.name}\n' for path in outputs), newline='\n')
    print((root / 'SHA256SUMS.txt').read_text(), end='')
