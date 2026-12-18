"""Independent checks over the Stage 04 traces, decoded clips, panorama slices and memory samples."""
import json, hashlib, sys, cv2
import numpy as np
from pathlib import Path

e, p = Path("evidence"), Path("private")
load = lambda f: json.loads(Path(f).read_text(encoding="utf-8-sig"))
out = {}

# Cosmology: radiation-inclusive flat teaching model, integrated independently in scale factor.
H0, Om, Or, zs = 67.4, .315, .000092, 1089.92
def comoving(a0):
    x = np.linspace(np.sqrt(a0), 1, 400001); a = x*x
    f = 2*x/np.sqrt(Or+Om*a+(1-Om-Or)*a**4)
    return 299792.458/H0*np.sum((f[1:]+f[:-1])/2*np.diff(x))/1000
out["cosmologyGpc"] = dict(lastScattering=comoving(1/(1+zs)), particleHorizon=comoving(0))
assert abs(out["cosmologyGpc"]["lastScattering"]-13.86) < .006 and abs(out["cosmologyGpc"]["particleHorizon"]-14.14) < .006

meta = load("assets/cmb.json")
for f, m in meta["files"].items():
    assert hashlib.sha256(Path("assets", f).read_bytes()).hexdigest() == m["sha256"], f

PHASES = dict(stage03=(0, 60), refinement=(60, 240), reveal=(240, 440), cmbHold=(440, 470), horizon=(470, 665), turn=(665, 690))
TURN, traces = 690, {}
for t in "ABC":
    data = load(e/f"motion-{t}.json"); rows = data["trace"]; traces[t] = rows
    assert [r["n"] for r in rows] == list(range(2*TURN+1))
    assert all(a["px"] == b["px"] and a["eye"] == b["eye"] for a, b in zip(rows, reversed(rows))), "mirror "+t
    assert load(e/f"disposed-{t}.json") == dict(geometries=0, textures=0)
    assert data["setup"]["roster"] == 259 and data["setup"]["lastAnchor"] == "l-v14-herculesa" and not data["setup"]["programErrors"]
    assert len({r["geometries"] for r in rows}) == 1 and len({r["textures"] for r in rows}) == 1
    r = dict(mirrorPairs=TURN)
    for k in ["Y", "coverage", "black", "hot", "blockContrast"]:
        x = np.array([q["px"][k] for q in rows[:TURN+1]]); d = abs(np.diff(x)); i = int(d.argmax())
        r[k] = dict(low=float(x.min()), lowAt=int(x.argmin()), high=float(x.max()), highAt=int(x.argmax()), maxStep=float(d[i]), stepAt=i)
    y = np.array([q["px"]["Y"] for q in rows[:TURN+1]]); rel = abs(np.diff(np.log(y)))
    r["maxRelativeYStep"] = dict(value=float(rel.max()), at=int(rel.argmax()))
    r["phases"] = {n: {k: float(np.mean([q["px"][k] for q in rows[a:b]])) for k in ["Y", "coverage", "blockContrast"]} for n, (a, b) in PHASES.items()}
    # Decode the encoded clip. Compare successive small frames to find cuts, swaps and dead frames.
    cap = cv2.VideoCapture(str(e/f"treatment-{t}.mp4")); fps = cap.get(cv2.CAP_PROP_FPS); n = 0; last = None; diff = []; mean = []
    while True:
        ok, im = cap.read()
        if not ok: break
        assert im.shape == (720, 1280, 3)
        s = cv2.resize(im, (160, 90), interpolation=cv2.INTER_AREA).astype(np.float32)
        if last is not None: diff.append(float(abs(s-last).mean()))
        last = s; mean.append(float(s.mean())); n += 1
    assert n == 2*TURN+1 and fps == 30
    diff = np.array(diff); med = np.array([np.median(diff[max(0, i-7):i+8]) for i in range(len(diff))])
    r["clip"] = dict(frames=n, seconds=n/fps, bytes=(e/f"treatment-{t}.mp4").stat().st_size,
        sha256=hashlib.sha256((e/f"treatment-{t}.mp4").read_bytes()).hexdigest(), minDecodedMean=min(mean),
        maxFrameDifference=float(diff.max()), maxAt=int(diff.argmax()), largestSpikeOverLocalMedian=float((diff/(med+.25)).max()))
    out[t] = r

c = load(e/"checks.json")
out["cold"] = all(r["px"] == traces[r["treatment"]][r["n"]]["px"] for r in c["cold"]); assert out["cold"]
out["skyUploadMaxErrorUk"] = max(abs(g-k) for r in c["sky"] for g, k in zip(r["gpu"], r["cpu"])); assert out["skyUploadMaxErrorUk"] < 1.5
out["precision"] = c["precision"]; assert max(r["maxPx"] for r in c["precision"]) < .05
out["pace"] = c["pace"]; out["setup"] = c["setup"]

# Stage 03 pixels at its own size and addresses.
s3 = {r["i"]: r for r in load("../v18-batch11-stage03/evidence/candidate.json")["trace"]}
out["stage03"] = []
for r in c["stage03"]:
    a = s3[min(200+r["n"], 360)]["full"]
    out["stage03"].append(dict(n=r["n"], stage03Frame=min(200+r["n"], 360), offIdentical=r["off"]["hash"] == a["hash"], onIdentical=r["on"]["hash"] == a["hash"],
        Y=[a["Y"], r["on"]["Y"]], coverage=[a["coverage"], r["on"]["coverage"]], blockContrast=[r["off"]["blockContrast"], r["on"]["blockContrast"]]))
assert all(r["offIdentical"] for r in out["stage03"]), "stage 03 parity"
assert all(r["onIdentical"] for r in out["stage03"] if r["n"] <= 60)

out["panorama"] = {}
for t, n in c["panorama"]:
    whole = cv2.imread(str(p/f"pano-{t}-{n}.png")).astype(int)
    parts = np.hstack([cv2.imread(str(p/f"pano-{t}-{n}-{k}.png")) for k in range(3)]).astype(int)
    d = abs(whole-parts).max(2); seam = np.zeros(3840, bool)
    for x in (1280, 2560): seam[x-8:x+8] = True
    out["panorama"][f"{t}{n}"] = dict(maxCode=int(d.max()), differingPixels=int((d > 2).sum()), seamMean=float(d[:, seam].mean()), elsewhereMean=float(d[:, ~seam].mean()))

def memory(label):
    data = load(p/f"{label}.json"); tree = data["tree"] or []
    tree = tree if isinstance(tree, list) else [tree]
    ids = {q["ProcessId"] for q in tree if q["role"] == "fixture"}
    while True:
        more = {q["ProcessId"] for q in tree if q["ParentProcessId"] in ids}
        if not more-ids: break
        ids |= more
    procs = [q for q in (data["working"] or []) if q["IDProcess"] in ids]
    total = lambda s: sum(q["CookedValue"] for q in data["counters"] if q["Path"].endswith(s))
    return dict(processes=len(procs), privateMiB=sum(q["PrivateBytes"] for q in procs)/2**20, privateWorkingSetMiB=sum(q["WorkingSetPrivate"] for q in procs)/2**20,
        workingSetWithSharedDuplicatesMiB=sum(q["WorkingSet"] for q in procs)/2**20, availableMiB=total("available mbytes"), committedGiB=total("committed bytes")/2**30,
        commitLimitGiB=total("commit limit")/2**30, pagesOutPerSecond=total("pages output/sec"), pageReadsPerSecond=total("page reads/sec"),
        compressionMiB=(data["compressionWorkingSet"] or 0)/2**20, cpuPercent=total("% processor time"),
        dedicatedGpuMiB=total("dedicated usage")/2**20, sharedGpuMiB=total("shared usage")/2**20)
out["memory"] = {k: memory("B-"+k) for k in ["before", "0", "330", str(TURN), str(2*TURN), "after"]}

out["outerDisplays"] = c["outer"]
strip = lambda t, n: cv2.resize(cv2.imread(str(p/f"pano-{t}-{n}.png")), (1920, 360), interpolation=cv2.INTER_AREA)
cv2.imwrite(str(e/"panorama.jpg"), np.vstack([strip(t, n) for t, n in [("A", 160), ("A", 400), ("A", 690), ("B", 560), ("B", 690), ("C", 400), ("C", 690)]]), [cv2.IMWRITE_JPEG_QUALITY, 90])

# Comparison sheet for review.
rows = []
for n, label in [(170, "deep field"), (300, "reveal"), (450, "CMB"), (530, "opening"), (590, "horizon"), (690, "turn")]:
    tiles = []
    for t, name in zip("ABC", ["A  Afterglow", "B  Light-cone section", "C  Whole sky"]):
        cap = cv2.VideoCapture(str(e/f"treatment-{t}.mp4")); cap.set(cv2.CAP_PROP_POS_FRAMES, n); ok, im = cap.read(); assert ok
        im = cv2.resize(im, (800, 450), interpolation=cv2.INTER_AREA)
        cv2.rectangle(im, (0, 0), (430, 40), (0, 0, 0), -1); cv2.putText(im, f"{name}   {label}   {n/30:.1f} s", (14, 28), 0, .6, (235, 235, 235), 1, cv2.LINE_AA)
        tiles.append(im)
    rows.append(np.hstack(tiles))
cv2.imwrite(str(e/"comparison.jpg"), np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 90])
(e/"verification.json").write_text(json.dumps(out, indent=1))
print(json.dumps(out, indent=1))
