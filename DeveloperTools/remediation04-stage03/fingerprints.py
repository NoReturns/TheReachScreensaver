"""Stage 03 closeout source and evidence fingerprints (read-only).

Records sha256 for every Universe file changed since the accepted Stage 02 checkpoint (3b946ea), the
Stage 03 candidate bundle that produced the capture archive, and the capture archive inventory. It also
checks which 67P card text the candidate bundle carries, to show that the archive predates the closeout.
Usage: python fingerprints.py <out json> [universe root]
"""
import hashlib, json, subprocess, sys
from pathlib import Path

root = Path(__file__).resolve().parents[2]
out = Path(sys.argv[1])
web = Path(sys.argv[2]) if len(sys.argv) > 2 else root.parent / 'Universe'
stage = root / 'artifacts/v17-remediation04-stage03'


def sha(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open('rb') as stream:
        while block := stream.read(1 << 20):
            digest.update(block)
    return digest.hexdigest()


def git(*args: str) -> str:
    return subprocess.run(['git', '-C', str(web), *args], check=True, capture_output=True, text=True).stdout.strip()


head = git('rev-parse', 'HEAD')
changed = sorted(set(git('diff', '--name-only', '3b946ea', 'HEAD').splitlines())
                 | set(git('diff', '--name-only', 'HEAD').splitlines())
                 | set(git('ls-files', '--others', '--exclude-standard').splitlines()))
sources = {name: sha(web / name) for name in changed if (web / name).is_file()}

dist = stage / 'app-candidate/dist'
bundle_files = sorted(p for p in dist.rglob('*') if p.is_file())
combined = hashlib.sha256()
for p in bundle_files:
    combined.update(p.relative_to(dist).as_posix().encode() + b'\0' + sha(p).encode() + b'\n')
scripts = [p for p in bundle_files if p.suffix == '.js']
text = b''.join(p.read_bytes() for p in scripts)
review = stage / 'review'
runs = sorted(p.name for p in review.iterdir() if p.is_dir())
result = {
    'universeHead': head,
    'universeBranch': git('rev-parse', '--abbrev-ref', 'HEAD'),
    'universeWorkingTreeClean': git('status', '--porcelain') == '',
    'universeChangedSince3b946ea': sources,
    'candidateBundle': {
        'path': dist.relative_to(root).as_posix(), 'files': len(bundle_files), 'treeSha256': combined.hexdigest(),
        'scripts': {p.relative_to(dist).as_posix(): sha(p) for p in scripts},
        'cardText': {
            'during this visit (Stage 03)': b'three and a half hours during this visit' in text,
            'during the demonstration (closeout)': b'three and a half hours during the demonstration' in text,
        },
    },
    'captureArchive': {
        'runs': len(runs), 'jpegs': sum(1 for _ in review.rglob('*.jpg')), 'json': sum(1 for _ in review.rglob('*.json')),
        'reviewZipSha256': sha(review / 'review.zip') if (review / 'review.zip').is_file() else None,
        'runNames': runs,
    },
}
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(result, indent=1), encoding='utf-8')
print(json.dumps({k: v for k, v in result.items() if k != 'universeChangedSince3b946ea'}, indent=1))
