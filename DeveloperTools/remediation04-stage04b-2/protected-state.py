"""Read-only protected-state check for the Remediation 04 Stage 04B-2 review gate (the Stage 04B-1 tool, unchanged,
with the Stage 04B-2 markers added to the owner-data content scan: the 04B-2 channel, motion ids and review revision).

Fingerprints the installed package, rollback archives, owner data folders and Windows screensaver
selection with the same method as the Audit 03 closeout and compares against a prior fingerprint:
by default the Audit 03 closeout (owner-after.json); optionally the Stage 01 closeout full output.
Nothing is written except the two output files named on the command line.
Usage: python protected-state.py <full output json> <summary json> [baseline json] [extra markers ...]
"""
import hashlib, json, os, sys, winreg
from datetime import datetime, timezone
from pathlib import Path

full_out, summary_out = Path(sys.argv[1]), Path(sys.argv[2])
root = Path(__file__).resolve().parents[2]
baseline_file = Path(sys.argv[3]) if len(sys.argv) > 3 else root / 'artifacts/v17-audit03-refinement/owner-after.json'
baseline = json.loads(baseline_file.read_text(encoding='utf-8'))
local = Path(os.environ['LOCALAPPDATA'])

files, mtimes, unreadable = {}, {}, []
for base in sorted(p for p in [*local.glob('TheReach*'), *(local / 'Programs').glob('TheReach*')] if p.is_dir()):
    for path in sorted(p for p in base.rglob('*') if p.is_file()):
        key = path.relative_to(local).as_posix()
        try:
            digest = hashlib.sha256()
            with path.open('rb') as stream:
                while block := stream.read(1 << 20):
                    digest.update(block)
            files[key] = digest.hexdigest()
            mtimes[key] = datetime.fromtimestamp(path.stat().st_mtime, timezone.utc).isoformat(timespec='seconds')
        except OSError as error:
            unreadable.append([key, str(error)])
desktop = {}
with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r'Control Panel\Desktop') as key:
    for name in ('SCRNSAVE.EXE', 'ScreenSaveActive', 'ScreenSaveTimeOut', 'ScreenSaverIsSecure'):
        try: desktop[name] = winreg.QueryValueEx(key, name)[0]
        except FileNotFoundError: desktop[name] = None
install = local / 'Programs' / 'TheReachScreensaver'
rows = json.loads((install / 'PAYLOAD-SHA256.json').read_text(encoding='utf-8-sig'))['Files']
matched = sum(hashlib.sha256((install / row['Path']).read_bytes()).hexdigest().upper() == row['SHA256'].upper() for row in rows)

changes = {k: ('changed' if k in files and k in baseline['files'] else 'added' if k in files else 'removed')
           for k in files.keys() | baseline['files'].keys() if files.get(k) != baseline['files'].get(k)}


def area(key):
    lower = key.lower()
    if lower.startswith('programs/'): return 'installed'
    if 'backup' in lower or 'rollback' in lower: return 'rollback'
    if 'webview2timingpilot' in lower or 'v17-timing' in lower or 'remediation04' in lower: return 'development-marker'
    if '/ebwebview/' in lower or lower.endswith('.log') or '/logs/' in lower: return 'production-profile-or-logs'
    return 'other-owner-data'


# Stage 03 markers would only reach owner data inside file contents (e.g. a WebView2 Local Storage key),
# so scan every owner file's bytes, read-only, for the review route, channel and approval parameters.
MARKERS = [b'v17-timing-review', b'reachEndpointReview', b'reachRecipeChannel', b'remediation04-stage03', b'remediation04-stage04a', b'candidate-04a', b'reachReadiness',
           b'remediation04-stage04a-r', b'candidate-04a-r', b'reachInitialReadiness', b'r04s04a-r',
           b'remediation04-stage04b-1', b'candidate-04b-1', b'v17-motion-r2', b'r04s04b-1',
           b'remediation04-stage04b-2', b'candidate-04b-2', b'v17-motion-04b2', b'r04s04b-2']
MARKERS.extend(marker.encode('ascii') for marker in sys.argv[4:])
marker_hits = []
for base in sorted(p for p in [*local.glob('TheReach*'), *(local / 'Programs').glob('TheReach*')] if p.is_dir()):
    for path in sorted(p for p in base.rglob('*') if p.is_file()):
        try:
            data = path.read_bytes()
        except OSError:
            continue
        for marker in MARKERS:
            if marker in data or marker.decode().encode('utf-16-le') in data:
                marker_hits.append([path.relative_to(local).as_posix(), marker.decode()])

by_area = {}
for key, kind in changes.items():
    by_area.setdefault(area(key), []).append([key, kind, mtimes.get(key)])
full_out.parent.mkdir(parents=True, exist_ok=True)
full_out.write_text(json.dumps(dict(files=files, mtimes=mtimes, unreadable=unreadable, desktop=desktop,
                                    manifestFiles=len(rows), manifestMatched=matched, changes=by_area), indent=1), encoding='utf-8')
latest = max((m for _, _, m in sum(by_area.values(), []) if m), default=None)
summary = {
    'checkedUtc': datetime.now(timezone.utc).isoformat(timespec='seconds'),
    'baseline': baseline_file.relative_to(root).as_posix() if baseline_file.is_relative_to(root) else str(baseline_file),
    'baselineFiles': len(baseline['files']), 'currentFiles': len(files), 'unreadable': len(unreadable),
    'installedManifest': f'{matched} / {len(rows)}',
    'windowsSelectionMatchesBaseline': desktop == baseline['desktop'],
    'changedPathsByArea': {k: len(v) for k, v in sorted(by_area.items())},
    'installedOrRollbackChanged': len(by_area.get('installed', [])) + len(by_area.get('rollback', [])),
    'developmentMarkersInOwnerData': len(by_area.get('development-marker', [])),
    'latestChangedFileWriteUtc': latest,
    'developmentMarkerHits': marker_hits,
}
summary_out.write_text(json.dumps(summary, indent=1), encoding='utf-8')
print(json.dumps(summary, indent=1))
