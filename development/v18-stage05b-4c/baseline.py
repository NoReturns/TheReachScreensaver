"""Hash accepted fixtures and both repositories. `python baseline.py record` before work, `check` after."""
import hashlib,json,subprocess,sys
from pathlib import Path
here=Path(__file__).resolve().parent;dev=here.parent;root=dev.parent;uni=root.parent/'Universe'
def sha(p):
    with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def git(r,*a):return subprocess.run(['git','-C',str(r),*a],capture_output=True,text=True,check=True).stdout.strip()
def state():
    files={}
    for d in sorted(dev.glob('v18-stage*')):
        if d!=here:
            for p in sorted(d.rglob('*')):
                if p.is_file() and '__pycache__' not in p.parts:files[p.relative_to(dev).as_posix()]=sha(p)
    repos={}
    for r in (root,uni):
        refs=git(r,'for-each-ref','--format=%(refname) %(objectname)')
        repos[r.name]=dict(head=git(r,'rev-parse','HEAD'),branch=git(r,'branch','--show-current'),
          status=[x for x in git(r,'status','--porcelain').splitlines() if 'v18-stage05b-4c' not in x],
          staged=git(r,'diff','--cached','--name-only'),refs=hashlib.sha256(refs.encode()).hexdigest())
    return dict(files=files,repos=repos)
MARK='v18-stage05b-4a/SUPERSEDED.md'   # the notice Aster requested beside the superseded packs
now=state();f=here/'local/baseline.json'
if sys.argv[1]=='record':
    assert not f.exists();f.write_text(json.dumps(now,indent=1));print(len(now['files']),now['repos'])
else:
    old=json.loads(f.read_text());a,b=old['files'],now['files'];stages={}
    for k in a:stages[k.split('/')[0]]=stages.get(k.split('/')[0],0)+1
    out=dict(filesBefore=len(a),changed=[k for k in a if b.get(k)!=a[k]],added=[k for k in b if k not in a and k!=MARK],authorizedAddition=[MARK] if MARK in b else [],perStage=stages,
      repositoriesIdentical=old['repos']==now['repos'],repositories=now['repos'],
      comaScene=b['v18-stage05b-3a/local/scene.json'])
    (here/'baseline-check.json').write_text(json.dumps(out,indent=1)+'\n');print(json.dumps(out,indent=1))
    assert not out['changed'] and not out['added'] and out['repositoriesIdentical'],'baseline changed'
