"""Assemble the private package after publishing host and web into a new RC directory."""
from pathlib import Path
from shutil import copyfile
from hashlib import sha256
import csv
import json
import subprocess
import sys

root = Path(sys.argv[1]).resolve()
dest = root / 'package'
dist = dest / 'dist'
web = Path('../Universe')
nuget = Path.home() / '.nuget/packages'
wv = nuget / 'microsoft.web.webview2/1.0.4258.31'

def digest(path):
    return sha256(path.read_bytes()).hexdigest()

def put(source, rel):
    path = dest / rel
    path.parent.mkdir(exist_ok=True)
    copyfile(source, path)
    assert digest(Path(source)) == digest(path)

for name in ['README.md', 'BUILD_FROM_SOURCE.md']:
    put(name, name)
for name in ['INSTALL.md', 'ATTRIBUTION.md']:
    put(Path('packaging') / name, name)
for name in ['OpenTK', 'Basis', 'Draco']:
    put(f'packaging/{name}-LICENSE.txt', f'licenses/{name}-LICENSE.txt')
for name in ['LICENSE', 'NOTICE']:
    put(wv / (name + '.txt'), f'licenses/WebView2-{name}.txt')
put(web / 'LICENSE', 'licenses/Universe-LICENSE.txt')
put(web / 'NOTICE.md', 'licenses/Universe-NOTICE.md')
put(web / 'node_modules/three/LICENSE', 'licenses/Three-LICENSE.txt')
put(nuget / 'microsoft.netcore.app.runtime.win-x64/10.0.2/THIRD-PARTY-NOTICES.TXT', 'licenses/DotNet-ThirdPartyNotices.txt')
for path in Path('packaging/windows').glob('*.ps1'):
    put(path, 'windows/' + path.name)
put('Assets/Planets/SOURCES.md', 'docs/NativeMapSources.md')
for name in ['REACH_IMAGERY_V1.md','reach-assets.manifest.json']:
    put('VisualAssets/' + name, 'docs/' + name)
put(web / 'src/reach/ReachTimingDefaults.json','docs/timing-v17.1.example.json')
put(web / 'src/reach/ReachAudit02Order.json','docs/route.json')
put('development/REACH-V17-AUDIT-01-REDISTRIBUTION.md','docs/LocalDataRights.md')
with Path('development/remediation04-stage04d/recipes.csv').open(encoding='utf8') as source:
    preferred = list(csv.DictReader(source))
assert len(preferred) == len({r['recipe'] for r in preferred}) == 139
for row in preferred:
    row['productionEndpoint'] = 'local provisional owner testing only'
    row['historicalDefaultRevision'] = row.pop('defaultRevision')
    row['localRevision'] = row['preferredRevision']
(root/'preferred.json').write_text(json.dumps(preferred), encoding='utf8')
put(root / 'preferred.json','docs/owner-testing-endpoints.json')
jumps=json.loads(subprocess.check_output(['node','DeveloperTools/list-destination-jumps.mjs']))
assert len(jumps['stops'])==250
(dest/'DESTINATION-JUMPS.json').write_text(json.dumps({'version':17,'stops':jumps['stops']},indent=2),encoding='utf8')
kernel = dist/'reach-kernel'
assert digest(kernel/'positions.bin') == json.loads((kernel/'index.json').read_text())['sha256']
assert not list(dist.rglob('*.bsp'))
assert len(list((dist/'assets').glob('draco_decoder*.wasm'))) >= 1
assert len(list((dist/'assets').glob('draco_wasm_wrapper*.js'))) >= 1
for name in ['basis_transcoder.js','basis_transcoder.wasm']:
    assert digest(dist/'basis'/name)==digest(web/'node_modules/three/examples/jsm/libs/basis'/name)
for sub in ['models','textures','reach-encounters']:
    for asset in (web/'public'/sub).rglob('*'):
        if asset.is_file() and asset.name not in ['galileo.glb','dawn.glb']:
            assert digest(asset)==digest(dist/asset.relative_to(web/'public'))
(dest/'RELEASE-METADATA.txt').write_text("""V17.1 local RC1 for private owner testing only. No public distribution.
Build ID reach-v17.1-local-rc1. Host 3513349 plus local production changes. Universe 057e1c2 plus local production changes.
win-x64 self-contained. Local D-H, 250 stops, 139 preferred observations. No migration.
""",encoding='utf8')
(dest/'RELEASE-NOTES.md').write_text("""# The Reach V17.1 local RC1

For this owner's Windows installation only. Includes local ephemeris coefficients. Do not publish. Retain all credits, notices and backups.
The bundled generic build and install instructions describe public packages. Use the private upgrade plan for this build.

Starts at Earth using WebView2Local171. Existing journeys remain in their own profiles.
Default screensaver-power timing uses 600 to 2700 second ordinary cruises. Moons and local handoffs retain special timings.
To override timing on a later launch, copy docs/timing-v17.1.example.json to %LOCALAPPDATA%/TheReachScreensaver/timing-v17.1.json.
Edit the expedition rules and revision. Keep the file under 1 MiB. Invalid input falls back to packaged defaults. Saved phase lengths persist.
The endpoint list records provisional testing permission only. Review framing, motion, cards and loading during use.
Known limitations include Pluto spin, Uranian moon direction, Eris period and the unrepaired topology of 67P and Arrokoth.
""",encoding='utf8')
for option in [[],['--check']]:
    subprocess.run([sys.executable,'DeveloperTools/release/package-manifest.py',str(dest),*option],check=True)
print('Manifest',digest(dest/'PAYLOAD-SHA256.json'))
