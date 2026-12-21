"""Check a staged package against the rights register. Reads only.

python DeveloperTools/release/audit-package-rights.py [package] [--public]

Every packaged file must belong to exactly one register group, and every credit the register requires must appear in the
package's own notices. With --public, unresolved groups and files marked "exclude" also fail. Exits 1 on any problem.
"""
import argparse
import json
import sys
from collections import Counter
from fnmatch import fnmatchcase
from pathlib import Path

repo = Path(__file__).resolve().parents[2]
parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
parser.add_argument('package', type=Path, nargs='?', default=repo / 'artifacts/v18-local-rc3/package')
parser.add_argument('--public', action='store_true')
options = parser.parse_args()
root = options.package.resolve(strict=True)
groups = json.loads((repo / 'development/release-v18/rights-register.json').read_text(encoding='utf-8'))['groups']
problems, counts, sizes, present = [], Counter(), Counter(), set()
for path in sorted(p for p in root.rglob('*') if p.is_file()):
    name = path.relative_to(root).as_posix()
    owners = [g for g in groups if any(fnmatchcase(name, pattern) for pattern in g['files'])]
    if len(owners) != 1:
        problems.append(f"{name}: {len(owners)} register groups {[g['id'] for g in owners]}")
        continue
    group = owners[0]
    counts[group['status']] += 1
    sizes[group['status']] += path.stat().st_size
    present.add(group['id'])
    if options.public and group['status'] in ('unresolved', 'exclude'):
        problems.append(f"{name}: {group['status']} ({group['id']})")
notices = ' '.join(' '.join(p.read_text(encoding='utf-8-sig', errors='replace').split())
                   for p in (root / 'CREDITS.txt', root / 'ATTRIBUTION.md', root / 'licenses/Universe-NOTICE.md') if p.exists())
for group in groups:
    missing = [text for text in group['noticeText'] if text not in notices]
    if group['id'] in present and missing:
        problems.append(f"{group['id']}: not credited in the package: {', '.join(missing)}")
for status in counts:
    print(f'{status}: {counts[status]} files, {sizes[status] / 1e6:.1f} MB')
print('\n'.join(problems) or 'PASS')
sys.exit(bool(problems))
