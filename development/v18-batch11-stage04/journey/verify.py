"""Independent checks over the R1 journey: trace, decoded clip, cold restore, panorama slices, memory."""
import site, sys; sys.path.append(site.getusersitepackages())
import json, subprocess, os, cv2
import numpy as np
from pathlib import Path

os.chdir(Path(__file__).parent)
e, p = Path("evidence"), Path("../private/journey")
load = lambda f: json.loads(Path(f).read_text(encoding="utf-8-sig"))
out = {}
TURN = 1800; LAST = 2*TURN

data = load(e/"motion.json"); rows = data["trace"]
assert [r["n"] for r in rows] == list(range(LAST+1))
assert data["setup"]["roster"] == 259 and data["setup"]["lastAnchor"] == "l-v14-herculesa" and not data["setup"]["programErrors"]
assert load(e/"disposed.json") == dict(geometries=0, textures=0)
mirror = sum(a["px"] == b["px"] and a["eye"] == b["eye"] for a, b in zip(rows[:TURN], reversed(rows[TURN+1:])))
assert mirror == TURN, mirror
out["mirrorPairs"] = mirror

# Per-frame luminance continuity. Steps are relative to the larger of the two frames, with a small floor
# so near-black frames do not turn invisible changes into large ratios.
Y = np.array([r["px"]["Y"] for r in rows])
step = np.abs(np.diff(Y))/np.maximum(np.maximum(Y[1:], Y[:-1]), .002)
D = np.array([r["state"]["D"] for r in rows])
phases = dict(stars=(0, 330), milkyWay=(330, 640), localGroup=(640, 800), clustersAndWeb=(800, 1100),
              lookback=(1100, 1530), microwaveSky=(1530, 1700), hold=(1700, 1800))
out["phases"] = {k: dict(frames=[a, b], dPc=[float(D[a]), float(D[b])], meanY=float(Y[a:b+1].mean()),
                         maxStep=float(step[a:b].max())) for k, (a, b) in phases.items()}
out["maxRelativeStep"] = float(step.max()); out["maxStepFrame"] = int(step.argmax())

# Decoded clip: frame count, and no frame-to-frame luminance spike relative to its local median.
clip = e/"journey.mp4"
cap = cv2.VideoCapture(str(clip)); m = []
while True:
    ok, f = cap.read()
    if not ok: break
    m.append(float(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY).mean()))
cap.release()
m = np.array(m); d = np.abs(np.diff(m))
med = np.array([np.median(d[max(0, i-15):i+16]) for i in range(len(d))])
out["clip"] = dict(frames=len(m), seconds=len(m)/30, bytes=clip.stat().st_size,
                   spikeOverLocalMedian=float((d/np.maximum(med, .05)).max()))
assert len(m) == LAST+1
r = subprocess.run([os.environ.get("FFMPEG", str(Path.home()/"Downloads/ffmpeg/ffmpeg.exe")), "-v", "error", "-i", str(clip), "-f", "null", "-"], capture_output=True, text=True)
assert r.returncode == 0 and not r.stderr.strip(), r.stderr

checks = load(e/"checks.json")
byN = {r["n"]: r for r in rows}
cold = [(c["n"], c["px"]["hash"] == byN[c["n"]]["px"]["hash"]) for c in checks["cold"]]
assert all(ok for _, ok in cold), cold
out["coldRestore"] = [n for n, _ in cold]
out["pace"] = checks["pace"]

# Panorama: three 1280 slices against one 3840 render of the same view.
pano = []
for row in checks["panorama"]:
    n = row["n"]; whole = cv2.imread(str(p/f"pano-{n}.png")).astype(int)
    parts = np.concatenate([cv2.imread(str(p/f"pano-{n}-{k}.png")) for k in range(3)], axis=1).astype(int)
    diff = np.abs(whole-parts)
    pano.append(dict(n=n, maxDiff=int(diff.max()), pixelsOver2=int((diff.max(axis=2) > 2).sum()), sliceY=row["Y"]))
out["panorama"] = pano

# Memory: the fixture's own process tree and system-wide counters (summarised; no host names kept).
def memory(label):
    data = load(Path("../private")/f"{label}.json"); tree = data["tree"] or []
    tree = tree if isinstance(tree, list) else [tree]
    ids = {q["ProcessId"] for q in tree if q["role"] == "fixture"}
    while True:
        more = {q["ProcessId"] for q in tree if q["ParentProcessId"] in ids}
        if not more-ids: break
        ids |= more
    procs = [q for q in (data["working"] or []) if q["IDProcess"] in ids]
    total = lambda s: sum(q["CookedValue"] for q in data["counters"] if q["Path"].endswith(s))
    return dict(processes=len(procs), privateMiB=sum(q["PrivateBytes"] for q in procs)/2**20, privateWorkingSetMiB=sum(q["WorkingSetPrivate"] for q in procs)/2**20,
        availableMiB=total("available mbytes"), committedGiB=total("committed bytes")/2**30, commitLimitGiB=total("commit limit")/2**30,
        pagesOutPerSecond=total("pages output/sec"), compressionMiB=(data["compressionWorkingSet"] or 0)/2**20,
        dedicatedGpuMiB=total("dedicated usage")/2**20, sharedGpuMiB=total("shared usage")/2**20)
out["memory"] = {k: memory("J-"+k) for k in ["before", "0", "560", "1100", str(TURN), str(LAST), "after"]}
(e/"verification.json").write_text(json.dumps(out, indent=1))
print(json.dumps({k: v for k, v in out.items() if k != "memory"}, indent=1)[:4000])
