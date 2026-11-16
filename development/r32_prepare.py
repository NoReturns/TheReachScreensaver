"""Stage two copies of the measured R31 S3 candidate and its verified host."""
import json
import shutil
import subprocess
import uuid

from r28_prepare import DEV, ROOT, digest, replace_once
from r30_analyze import read


R31_RUN = DEV / 'r31-runs/run-c09f85857d6b4ca799890c06aa823fa0'
BUNDLE = 'assets/index-CNOk6mb0.js'
ORIGINAL_CHECK = "if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) throw Error('Incomplete S3');"


def main():
    previous = read(R31_RUN / 'r31-preparation.json')
    source, = (R31_RUN / 'candidate').glob('run-*')
    payload = source / 'dist' / BUNDLE
    host = source / 'host/TheReachDeveloper.exe'
    host_hash = read(source / 'r31-run.json')['hostSHA256'].lower()
    if digest(payload) != previous['payloads']['candidate'] or digest(host) != host_hash:
        raise ValueError('Measured R31 candidate or host hash mismatch')
    original = payload.read_bytes().decode('utf-8')
    helper = (DEV / 'r32_s3.js').read_text(encoding='utf-8')
    optimized = replace_once(original, 'function r31Draw(yaw) {', helper + '\nfunction r31Draw(yaw) {')
    optimized = replace_once(optimized, ORIGINAL_CHECK, 'r32ValidateS3(sourceTarget,r.domElement,gl);')
    optimized = replace_once(optimized, 'callbacks:live.callbacks,frames:live.frames,gpu:live.gpu,',
                             's3Checks,callbacks:live.callbacks,frames:live.frames,gpu:live.gpu,')

    # The unchanged R31 analyzer calls its directory labels control/candidate.
    # Only translate A's telemetry label. Both arms keep the S3 render enabled.
    baseline = original
    for marker in ('{display:Z,arm,epoch', '{display:Z,arm,phase', '{display:Z,arm,yaw,stateKey'):
        baseline = replace_once(baseline, marker, marker.replace('arm,', "arm:'control',"))

    prep = ROOT / 'artifacts' / ('r32-build-' + uuid.uuid4().hex)
    payloads = {}
    for label, code in (('control', baseline), ('candidate', optimized)):
        shutil.copytree(source / 'dist', prep / label)
        bundle = prep / label / BUNDLE
        bundle.write_bytes(code.encode('utf-8'))
        subprocess.run(['node', '--check', bundle], check=True)
        payloads[label] = digest(bundle)
    shutil.copytree(source / 'host', prep / 'publish')

    runner = (DEV / 'r31_run.ps1').read_text(encoding='utf-8')
    runner = replace_once(runner, '$PSScriptRoot', '$EvidenceRoot')
    runner = replace_once(runner, '[string]$Preparation)', '[string]$Preparation, [string]$EvidenceRoot)')
    runner = replace_once(runner, "'r31-runs\\run-'", "'r32-runs\\run-'")
    runner = replace_once(runner, 'R31=$group', 'R32=$group')
    runner = replace_once(runner, 'R31_$arm=$run', 'R32_$arm=$run')
    (prep / 'run.ps1').write_text(runner, encoding='utf-8')
    record = {'preparation': str(prep), 'R31CandidateSHA256': digest(payload), 'hostSHA256': host_hash,
              'payloads': payloads, 'arms': {'control': 'A: per draw', 'candidate': 'B: allocation only'}}
    (prep / 'r31-preparation.json').write_text(json.dumps(record, indent=2), encoding='utf-8')
    print(str(prep))


if __name__ == '__main__':
    main()
