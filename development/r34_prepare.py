"""Stage matched cadence caps around the hash-verified R33 candidate B."""
import json
import shutil
import subprocess
import uuid

from r28_prepare import DEV, ROOT, digest, replace_once
from r30_analyze import read
from r33_prepare import BUNDLE


R33 = DEV / 'r33-runs/run-aafef88826134465aa2a125f78f6e68a'

SCREEN_SAVER_HANDLER = '''        private bool _loggedScreenSaverRequest;

        protected override void WndProc(ref System.Windows.Forms.Message message)
        {
            const int systemCommand = 0x0112;
            const int startScreenSaver = 0xF140;
            const int secureScreenSaver = 0x0001;
            long command = message.WParam.ToInt64();
            if (message.Msg == systemCommand && (command & 0xFFF0) == startScreenSaver
                && (command & secureScreenSaver) == 0)
            {
                if (!_loggedScreenSaverRequest)
                {
                    Log.Info("R34 foreground developer window handled a non-secure screensaver request.");
                    _loggedScreenSaverRequest = true;
                }
                return;
            }
            base.WndProc(ref message);
        }

'''


def main():
    prior = read(R33 / 'r33-preparation.json')
    previous_build = ROOT / 'artifacts/r33-build-0ab51237951548ae99df7d8b6227ee12'
    host_hash = read(R33 / 'r33-run.json')['hostSHA256'].lower()
    host = R33 / 'host/TheReachDeveloper.exe'
    assert digest(host) == host_hash
    assert digest(R33 / 'dist' / BUNDLE) == prior['bundleSHA256']
    original = (R33 / 'dist' / BUNDLE).read_bytes().decode('utf-8')
    helper = (DEV / 'r34_cadence.js').read_text(encoding='utf-8')
    code = replace_once(original, 'const stepMs = 1000 / 120;',
                        helper + '\nconst targetFps = R34_TARGET_FPS;')
    code = replace_once(code, 'let latest=null, lastSequence=-1, nextSequence=0;',
                        'let latest=null, lastSequence=-1;')
    code = replace_once(code, 'const seq=measured ? Math.floor((elapsed-warmMs)/stepMs) : -1;\n'
                        '        latest={sequence:nextSequence++,seq,yaw:r31Yaw(seq),published:wallNow(),poseCallback:callbackUtc};',
                        'const sequence=r34PoseSlot(elapsed,targetFps);\n'
                        '        if (sequence===lastSequence) {requestAnimationFrame(tick); return;}\n'
                        '        const seq=measured ? r34PoseTick(sequence,targetFps,warmMs) : -1;\n'
                        '        latest={sequence,seq,yaw:r31Yaw(seq),published:wallNow(),poseCallback:callbackUtc};')
    code = replace_once(code, 'observeMs,stepMs,initialKey:live.initialKey',
                        'observeMs,stepMs:1000/120,targetFps,initialKey:live.initialKey')
    code = replace_once(code, 'error:live.error,warmMs,observeMs,', 'error:live.error,warmMs,observeMs,targetFps,')

    # Reuse the validated R33 isolation, phase timing, capture, and counter logic.
    runner = (DEV / 'r33_run.ps1').read_text(encoding='utf-8')
    runner = replace_once(runner, '[string]$Preparation)', '[string]$Preparation, [string]$EvidenceArm)')
    runner = replace_once(runner, "$PSScriptRoot ('r33-runs\\run-'", "$EvidenceArm ('run-'")
    runner = replace_once(runner, '$exe = Join-Path $run \'host\\TheReachDeveloper.exe\'',
                          '$exe = Join-Path $run \'host\\TheReachDeveloper.exe\'\n'
                          'if ((Get-FileHash -LiteralPath $exe).Hash -ne $manifest.hostSHA256) { throw \'R34 host mismatch.\' }')
    runner = runner.replace('R33', 'R34').replace('r33-preparation.json', 'r34-preparation.json').replace('r33-run.json', 'r34-run.json')
    group = ROOT / 'artifacts' / ('r34-build-' + uuid.uuid4().hex)
    src = group / 'src'
    shutil.copytree(previous_build / 'src', src, ignore=shutil.ignore_patterns('bin', 'obj'))
    source = src / 'Application/ReachDeveloperApplication.cs'
    assert digest(source) == prior['hostSourceSHA256']
    constructor = '        public Window(DisplayRegion display, PixelRect desktop, string session, string mode,'
    source.write_text(replace_once(source.read_text(encoding='utf-8'), constructor,
                                   SCREEN_SAVER_HANDLER + constructor), encoding='utf-8')
    publish = group / 'publish'
    subprocess.run(['dotnet', 'publish', str(src / 'R24Host.csproj'), '-c', 'Release', '-r', 'win-x64',
                    '-p:ReachDeveloperBuild=true', '-p:NuGetAudit=false', '-o', str(publish)], check=True)
    updated_host_hash = digest(publish / 'TheReachDeveloper.exe')
    interference_check = '''            if (Get-Process -Name 'TheReachScreensaver.scr' -ErrorAction SilentlyContinue) {
                throw 'The installed screensaver started during the measurement.'
            }
'''
    runner = replace_once(runner, '        if ($now -ge $nextMemory) {\n',
                          '        if ($now -ge $nextMemory) {\n' + interference_check)
    for fps in (60, 30):
        prep = group / str(fps)
        shutil.copytree(R33 / 'dist', prep / 'dist')
        shutil.copytree(publish, prep / 'publish')
        shutil.copy2(previous_build / 'r33_desktop.exe', prep)
        bundle = prep / 'dist' / BUNDLE
        bundle.write_bytes(replace_once(code, 'R34_TARGET_FPS', str(fps)).encode('utf-8'))
        subprocess.run(['node', '--check', bundle], check=True)
        record = {**prior, 'preparation': str(prep), 'targetFps': fps, 'r33Bundle': prior['bundleSHA256'],
                  'bundleSHA256': digest(bundle), 'hostSHA256': updated_host_hash, 'captureAfterMs': 7000,
                  'hostSourceSHA256': digest(source), 'r33HostSHA256': host_hash,
                  'desktopSHA256': digest(prep / 'r33_desktop.exe')}
        (prep / 'r34-preparation.json').write_text(json.dumps(record, indent=2), encoding='utf-8')
        (prep / 'run.ps1').write_text(runner, encoding='utf-8')
    print(group)


if __name__ == '__main__':
    main()
