"""Assemble V18 Local RC2 after host publish and web-dist build."""
from pathlib import Path
from shutil import copyfile, copytree, rmtree
from hashlib import sha256
import csv
import json
import subprocess
import sys

screensaver = Path(__file__).resolve().parents[2]
root = Path(sys.argv[1]).resolve()
publish = (root / 'publish') if len(sys.argv) < 3 else Path(sys.argv[2]).resolve()
web_dist = root / 'web-dist'
dest = root / 'package'
saturn = root.name == 'reach-soak-02-repair'
repair = saturn or root.name == 'reach-soak-01b'
soak = repair or root.name == 'reach-soak-01'
if soak and dest.exists():
    sys.exit('Preserve existing soak package')
web = screensaver / '../Universe'
nuget = Path.home() / '.nuget/packages'
wv = nuget / 'microsoft.web.webview2/1.0.4258.31'

if not publish.is_dir() or not web_dist.is_dir():
    sys.exit('Expected publish/ and web-dist/ under ' + str(root))

if dest.exists():
    rmtree(dest)
dest.mkdir(parents=True)
dist = dest / 'dist'
copytree(web_dist, dist)

def digest(path):
    return sha256(path.read_bytes()).hexdigest().upper()

def put(source, rel):
    path = dest / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    copyfile(source, path)
    got = digest(path)
    expected = digest(Path(source))
    if got != expected:
        sys.exit(f'Copy mismatch for {rel}')

for name in ['TheReachScreensaver.exe', 'TheReachScreensaver.scr', 'LICENSE', 'PRIVACY.md', 'CREDITS.txt']:
    put(publish / name, name)
for name in ['README.md', 'BUILD_FROM_SOURCE.md']:
    put(screensaver / name, name)
for name in ['INSTALL.md', 'ATTRIBUTION.md']:
    put(screensaver / 'packaging' / name, name)
for name in ['OpenTK', 'Basis', 'Draco']:
    put(screensaver / f'packaging/{name}-LICENSE.txt', f'licenses/{name}-LICENSE.txt')
for name in ['LICENSE', 'NOTICE']:
    put(wv / (name + '.txt'), f'licenses/WebView2-{name}.txt')
put(web / 'LICENSE', 'licenses/Universe-LICENSE.txt')
put(web / 'NOTICE.md', 'licenses/Universe-NOTICE.md')
put(web / 'node_modules/three/LICENSE', 'licenses/Three-LICENSE.txt')
put(nuget / 'microsoft.netcore.app.runtime.win-x64/10.0.2/THIRD-PARTY-NOTICES.TXT', 'licenses/DotNet-ThirdPartyNotices.txt')
for path in (screensaver / 'packaging/windows').glob('*.ps1'):
    put(path, 'windows/' + path.name)
put(screensaver / 'Assets/Planets/SOURCES.md', 'docs/NativeMapSources.md')
for name in ['REACH_IMAGERY_V1.md', 'reach-assets.manifest.json']:
    put(screensaver / 'VisualAssets' / name, 'docs/' + name)
put(web / 'src/reach/ReachTimingDefaults.json', 'docs/timing-v17.1.example.json')
put(web / 'src/reach/ReachAudit02Order.json', 'docs/route.json')
put(screensaver / 'development/REACH-V17-AUDIT-01-REDISTRIBUTION.md', 'docs/LocalDataRights.md')

with (screensaver / 'development/remediation04-stage04d/recipes.csv').open(encoding='utf8') as source:
    preferred = list(csv.DictReader(source))
if len(preferred) != 139:
    sys.exit('Expected 139 preferred recipes')
for row in preferred:
    row['productionEndpoint'] = 'local provisional owner testing only'
    row['historicalDefaultRevision'] = row.pop('defaultRevision')
    row['localRevision'] = row['preferredRevision']
(root / 'preferred.json').write_text(json.dumps(preferred), encoding='utf8')
put(root / 'preferred.json', 'docs/owner-testing-endpoints.json')

jumps = json.loads(subprocess.check_output(
    ['node', 'DeveloperTools/list-destination-jumps.mjs', str(web), '--production-successor', '--validate'],
    cwd=screensaver,
))
if len(jumps['stops']) != 259:
    sys.exit('Expected 259 successor stops, got ' + str(len(jumps['stops'])))
(dest / 'DESTINATION-JUMPS.json').write_text(json.dumps({'version': 17, 'mode': 'v18-production-successor', 'stops': jumps['stops']}, indent=2), encoding='utf8')

kernel = dist / 'reach-kernel'
if digest(kernel / 'positions.bin').lower() != json.loads((kernel / 'index.json').read_text())['sha256'].lower():
    sys.exit('Kernel positions digest mismatch')
if list(dist.rglob('*.bsp')):
    sys.exit('Unexpected BSP ephemeris in package')
wmap_leaks = [p for p in dist.rglob('*') if p.is_file() and 'wmap' in p.name.lower()]
if wmap_leaks:
    sys.exit('WMAP-named files are not permitted in RC2 dist: ' + ', '.join(str(p.relative_to(dist)) for p in wmap_leaks[:5]))
finale_names = ['cmb-512.f16', 'web.bin', 'web.json']
accepted_sha256 = {
    'cmb-512.f16': '100D659A4F1336FA2AA143E99AADEF96F4180B2967EEC03C5774082E7696DA31',
    'web.bin': 'E438D98298F58E4DD5DF1025626660D60B7DD4DEA4DA58476F19819A530E5454',
    'web.json': 'A9657AB7E0D8DDDF6F78A29B89434A54D15C7906588E9DBF0CDDC938BD975BC8',
}
cmb_dir = dist / 'cmb-journey'
if not cmb_dir.is_dir():
    sys.exit('Private RC2 requires dist/cmb-journey with accepted R3 finale assets')
present = {p.name: p for p in cmb_dir.iterdir() if p.is_file()}
extra = sorted(set(present) - set(finale_names))
missing = [name for name in finale_names if name not in present]
if missing or extra:
    sys.exit('dist/cmb-journey must contain exactly ' + ', '.join(finale_names)
             + (('; missing: ' + ', '.join(missing)) if missing else '')
             + (('; extra: ' + ', '.join(extra)) if extra else ''))
for name in finale_names:
    if digest(present[name]) != accepted_sha256[name]:
        sys.exit(f'Finale asset hash mismatch for cmb-journey/{name}')
(provenance := dest / 'docs' / 'PRIVATE-FINALE-ASSET-SHA256.json').parent.mkdir(parents=True, exist_ok=True)
provenance.write_text(json.dumps({
    'schema': 'reach.v18-local-rc2-private-finale-assets.v1',
    'nonDistributable': True,
    'wmapRedistributionClearance': 'outstanding',
    'reference': 'artifacts/v18-finale-03-private-local/dist/cmb-journey',
    'files': {name: accepted_sha256[name] for name in finale_names},
}, indent=2) + '\n', encoding='utf8')

screensaver_head = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=screensaver, text=True).strip()
universe_head = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=web, text=True).strip()
manifest = json.loads((screensaver / 'artifacts/v18-production-candidate/web/PRODUCTION-CANDIDATE-MANIFEST.json').read_text())
(dest / 'RELEASE-METADATA.txt').write_text(f"""V18 Local RC2 for private owner testing only. No public distribution.
Build ID reach-v18-local-rc2{'-soak02' if saturn else '-soak01b' if repair else '-soak01' if soak else ''}. Production successor digest {manifest['packageDigest']}.
Screensaver {screensaver_head}. Universe {universe_head}.
win-x64 self-contained ReachLocal171 host. 259-stop REACH_PRODUCTION_ROUTE with V18 batches, Boötes, DESI Coma, Saturn rings, legacy Sloan Great Wall.
FINALE-04 expedition lifecycle enabled: terminal stop → direct Earth return → integrated R3 cosmic-scale finale (2700/20/2700 s) → next expedition.
Checkpoint migration from V17.1 metric journey on first launch.
Private-local dist/cmb-journey (cmb-512.f16, web.bin, web.json) matches accepted FINALE-03 candidate SHA-256. WMAP redistribution clearance outstanding; not for publication.
""", encoding='utf8')
(dest / 'RELEASE-NOTES.md').write_text("""# The Reach V18 Local RC2

For this owner's Windows installation only. Includes local ephemeris coefficients. Do not publish.

Promotes accepted FINALE-04 over V18 Local RC1 while preserving owner settings, journey bytes, and the screensaver idle timeout.
Uses WebView2Local171 and the metric expedition key. V18 production successor route (259 destinations).
Integrated cosmic-scale finale uses owner-local timing 2700 s outward, 20 s horizon, 2700 s return.

Includes git-ignored WMAP-derived finale bytes under dist/cmb-journey for this owner only. Public-release and production-candidate packaging still exclude these assets. WMAP redistribution clearance outstanding.
""", encoding='utf8')

if soak:
    with (dest / 'RELEASE-METADATA.txt').open('a', encoding='utf8') as metadata:
        metadata.write('REACH-SOAK-01 opt-in diagnostics. Commits above are bases with local changes.\n')
        for source in [screensaver/'Application/ReachWebApplication.cs', screensaver/'Diagnostics/Log.cs',
                       screensaver/'Diagnostics/Soak.cs', screensaver/'Diagnostics/soak.js',
                       web/'src/main.ts', web/'src/reach/ReachPanorama.ts'] + ([web/'src/reach'/name for name in (
                           'JourneyState.ts', 'ReachVoyageDirector.ts', 'ReachExpeditionTiming.ts',
                           'cosmicScale/path.js', 'cosmicScale/finale.js', 'cosmicScale/ReachCosmicScaleRuntime.ts'
                       )] if repair else []) + ([web/'src/reach/ReachTimingRoster.ts', web/'src/reach/ReachTimingDefaults.json'] if saturn else []):
            metadata.write(f'{source.name} SHA256 {digest(source)}\n')

for option in [[], ['--check']]:
    subprocess.run([sys.executable, 'DeveloperTools/release/package-manifest.py', str(dest), *option], cwd=screensaver, check=True)
print('Manifest', digest(dest / 'PAYLOAD-SHA256.json'))
