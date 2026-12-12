"""Reuse the accepted isolated runner, adding read-only uniform probes at fixed visit times."""
from pathlib import Path
import hashlib
import json
import os
import subprocess

root = Path(__file__).resolve().parents[2]
work = root / 'artifacts/v17-remediation04-stage05a'
prior = work.parent / 'v17-remediation04-stage04c-25'
dist = prior / 'review-host/dist'
files = json.loads((prior / 'candidateReview-sha256.json').read_text())
assert len(files) == 542 and all(hashlib.sha256((dist / k).read_bytes()).hexdigest() == h for k, h in files.items())
work.mkdir(exist_ok=True)
source = (root / 'DeveloperTools/remediation04-stage04b-2/review.mjs').read_text(encoding='utf8')
probe = (root / 'DeveloperTools/remediation04-stage04c-25/probe.js').read_text()
probe = probe.replace("opacity: get('opacity')", """alpha: get('uAlpha'), at: performance.now(), view: get('viewMatrix'),
          projection: get('projectionMatrix'), exposure: get('exposure'), sunColor: get('uSunColor'),
          lightStep: get('lightStep'), cull: this.isEnabled(this.CULL_FACE)""")
source = source.replace("'../native/cdp.mjs'", "'../../DeveloperTools/native/cdp.mjs'")
source = source.replace("'artifacts/v17-remediation04-stage' + batch", "'artifacts/v17-remediation04-stage05a'")
source = source.replace("readFileSync(resolve(root, 'DeveloperTools/remediation04-stage04c-25/probe.js'), 'utf8')", json.dumps(probe))
source = source.replace("const record = { label,", "const record = { pid:browser.pid, profile, label,")
start = source.index("    if (mode === 'preview') {", source.index('  let clock = 0;'))
end = source.index('  if (dated || periodic || specialized || cameraLed) record.encounterReadiness', start)
source = source[:start] + """
    if (tag.startsWith('prepared')) {
      for (const t of [3.84,24,48.1]) { await seekTo(t); await shot('prepared-'+t,{visitSeconds:t},350); }
    } else {
      await seekTo(48.1);
      const readiness = () => js("window.__reachReadiness.snapshot().find(x=>x.subject==='irregular:arrokoth')");
      await poll(async () => (await readiness())?.milestones.attached !== undefined,'attachment',20000);
      for (const wait of [0,330,1250]) await shot('after-'+wait,{visitSeconds:48.1},wait);
    }
    record.irregular = await js("window.__reachReadiness.snapshot().find(x=>x.subject==='irregular:arrokoth')");
  }
""" + source[end:]
runner = work / 'study.mjs'
runner.write_text(source, encoding='utf8')
for tag in ['early','prepared']:
    subprocess.run(['node',str(runner),'capture','arrokoth','--batch','04c-25','--set','chronology',
                    '--observation','360','--tag',tag],check=True,cwd=root,
                   env=dict(os.environ, STAGE04C25_DIST=str(dist)))
