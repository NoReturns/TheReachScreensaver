"""Compare this run's owner fingerprints with the accepted rollback manifests."""
import hashlib
import json
import os
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

host = Path(__file__).resolve().parents[2]
web = host.parent / 'Universe'
candidate = Path(sys.argv[1])
artifacts = host / 'artifacts'
run = artifacts / 'v17-audit02-integration'
local = Path(os.environ['LOCALAPPDATA'])


def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def digest(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


before, after = (read(run / f'owner-{phase}.json') for phase in ('before', 'after'))
changes = {key for key in before['files'].keys() | after['files'].keys()
           if before['files'].get(key) != after['files'].get(key)}
removed = changes - after['files'].keys()
latest_change = max((datetime.fromtimestamp((local / key).stat().st_mtime, timezone.utc)
                     for key in changes - removed), default=None)
first_window_baseline = min(datetime.fromisoformat(row['sampledAt'])
                            for path in run.glob('windowed-*/*/windowed-result.json')
                            for row in read(path)['samples'] if row['phase'] == 'pre-launch')
old = read(artifacts / 'v17-remediation-stage4f/protected-state-verification.json')
manifests = []
for prior in old['manifests']:
    directory = local / prior['copy']
    manifest = directory / 'PAYLOAD-SHA256.json'
    rows = read(manifest)['Files']
    manifests.append(dict(version=prior['version'], entries=len(rows),
                          unchanged=digest(manifest) == prior['manifestSha256'] and len(rows) == prior['entries'],
                          matched=sum(digest(directory / row['Path']) == row['SHA256'].lower() for row in rows)))

stores = [path for path in (local / 'TheReachScreensaver/WebView2Prototype').rglob('leveldb')
          if path.parent.name == 'Local Storage']
journey_matches = None
if len(stores) == 1:
    archive = artifacts / 'v17-remediation-stage4g/owner-journey-after.jsonl'
    reader = artifacts / 'v17-install/read-journey.py'
    try:
        decoded = subprocess.check_output([sys.executable, str(reader), str(stores[0])],
                                          encoding='utf-8', stderr=subprocess.PIPE)
        actual = {row['keyVersion']: row['sha256'] for row in map(json.loads, decoded.splitlines())}
        archived = {row['keyVersion']: row['sha256'] for row in
                    map(json.loads, archive.read_text(encoding='utf-8').splitlines())}
        different = sorted(key for key, value in archived.items() if actual.get(key) != value)
        journey_matches = dict(compared=len(archived), matched=len(archived) - len(different),
                               differingVersions=different)
    except (OSError, subprocess.SubprocessError, ValueError):
        pass

frozen = artifacts / 'v17-audit01-consolidation/audit02-frozen-route.json'
timing = read(frozen)['timing']
normalized = lambda path: hashlib.sha256(path.read_bytes().replace(b'\r\n', b'\n')).hexdigest()
canonical_head = subprocess.check_output(['git', '-C', str(web), 'rev-parse', 'HEAD'], text=True).strip()
profile_only = all(key.startswith(('TheReachScreensaver/WebView2Prototype/', 'TheReachScreensaver/logs/'))
                   for key in changes)
production_advance = bool(journey_matches and journey_matches['differingVersions'] == [17]
                          and profile_only and latest_change and latest_change < first_window_baseline)
outcome = dict(ownerFilesBefore=len(before['files']), ownerFilesAfter=len(after['files']),
               ownerFileChanges=len(changes), removedEntries=len(removed),
               allChangesWithinProductionProfileAndLogs=profile_only,
               latestSurvivingChangedFileWriteUtc=latest_change.isoformat() if latest_change else None,
               firstIsolatedWindowBaselineUtc=first_window_baseline.isoformat(),
               productionAdvancePredatesIsolatedWindows=production_advance, unreadableBefore=len(before['unreadable']),
               unreadableAfter=len(after['unreadable']), windowsSettingsMatch=before['desktop'] == after['desktop'],
               manifests=manifests, archivedJourneyRecords=journey_matches, frozenSha256=digest(frozen),
               canonicalUniverseHead=canonical_head, timingSha256=timing['sha256'],
               candidateTimingUnchanged=normalized(candidate / timing['source']) == timing['sha256'],
               agentFullscreenExecuted=False, installationExecuted=False)
(run / 'protected-state-verification.json').write_text(json.dumps(outcome, indent=2) + '\n', encoding='utf-8')
print(json.dumps(outcome, indent=2))
assert canonical_head == '41475b994bc3d69913306fbcdb0af22f9b92823a'
assert (not changes or production_advance) and not before['unreadable'] and not after['unreadable']
assert outcome['windowsSettingsMatch'] and outcome['candidateTimingUnchanged']
assert outcome['frozenSha256'] == 'ef678e77e918a5365c65615a26ce450547a2273d522df859f5415ab29591fee7'
assert all(row['unchanged'] and row['entries'] == row['matched'] for row in manifests)
assert journey_matches and (not journey_matches['differingVersions'] or production_advance)
