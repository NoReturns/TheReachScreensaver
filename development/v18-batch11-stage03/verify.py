"""Check pre-encode pixels, decoded motion and private Windows snapshots."""
import json, hashlib, cv2
import numpy as np
from pathlib import Path

e = Path("evidence")
def load(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))

def stats(rows, field="full"):
    result = {}
    for metric in ["Y","mean","coverage","peaks","hot"]:
        x = np.array([r[field][metric] for r in rows])
        i = int(np.argmax(abs(np.diff(x))))
        result[metric] = dict(low=float(min(x)), high=float(max(x)), maxStep=float(abs(x[i+1]-x[i])),
                              stepFrom=rows[i]["i"], mean=float(x.mean()))
    return result

def memory(label):
    data = load(Path("private",label+".json"))
    tree = data["tree"] or []
    ids = {p["ProcessId"] for p in tree if p["role"]=="fixture"}
    while True:
        more = {p["ProcessId"] for p in tree if p["ParentProcessId"] in ids}
        if not more-ids: break
        ids |= more
    procs = [p for p in (data["working"] or []) if p["IDProcess"] in ids]
    counters = data["counters"]
    def count(key):
        return sum(p["CookedValue"] for p in counters if p["Path"].endswith(key))
    out = dict(time=data["date"], installed=data["installedBytes"], physical=data["physicalBytes"],
               compressionWS=data["compressionWorkingSet"], missing=sorted(ids-{p["IDProcess"] for p in procs}),
               tree=[p for p in tree if p["ProcessId"] in ids], processes=procs)
    for k in ["available mbytes","committed bytes","commit limit","pages input/sec","pages output/sec",
              "page reads/sec","% processor time","dedicated usage","shared usage"]:
        out[k]=count(k)
    out["busiestEngine"]=max((p["CookedValue"] for p in counters if "gpu engine" in p["Path"]),default=0)
    for k in ["PrivateBytes","WorkingSetPrivate","WorkingSet"]:
        out[k]=sum(p[k] for p in procs)
    out["sharedWSwithDuplicates"]=out["WorkingSet"]-out["WorkingSetPrivate"]
    return out

motion=load(e/"motion.json")
rows=motion["trace"]
assert [r["i"] for r in rows]==list(range(-90,811))
assert all(a["full"]==b["full"] and a["bg"]==b["bg"] and a["eye"]==b["eye"] for a,b in zip(rows,reversed(rows)))
assert all(r["full"]==rows[r["i"]+90]["full"] for r in load(e/"cold.json")["trace"])
assert all(abs(np.linalg.norm(r["eye"])/1e6-r["d"])<1e-8 for r in rows)
assert motion["disposed"]==dict(geometries=0,textures=0)
assert max(x["maxPx"] for x in motion["precision"])<.01
repeat=load(e/"candidate.json")
assert [r["full"] for r in repeat["trace"]]==[r["full"] for r in rows]
assert {r["geometries"] for r in rows}=={7}
anchors=dict(motion["setup"]["anchors"])
assert list(anchors)[-3:]==["l-v15-at2022cmc","l-hoag","l-v14-herculesa"]
assert abs(rows[450]["d"]-anchors["l-v15-at2022cmc"])<1e-8
a,b=map(np.array,[motion["setup"]["start"],motion["setup"]["end"]])
assert abs(np.linalg.norm(a)/1e6-anchors["l-hoag"])<1e-8
def fade(lo,hi,d):
    t=min(1,max(0,(d-lo)/(hi-lo)))
    return t*t*(3-2*t)

for r in rows:
    d=r["d"]
    local,web,deep,member,cell=r["weights"]
    assert abs(local-.43*(1-fade(300,700,d))**.5)<1e-10
    assert abs(r["fill"][2]-.72*fade(1500,3500,d))<1e-10
    assert abs(r["fill"][1]-fade(120,350,d)*(1-fade(3200,6500,d))*(1-.88*fade(1500,3500,d))*
               (.29+.71*fade(330,610,d))*(1-.28*fade(740,1460,d)))<1e-10
    distance=75+np.linalg.norm(np.array(r["eye"])-a)/1e6
    gain=fade(40,120,d)*(1-fade(400,900,d))*.26*(75/distance)**1.65
    assert abs(member+cell-gain)<1e-10 and abs(cell-gain*fade(100,240,distance))<1e-10
    assert np.linalg.norm(np.cross((b-a)/np.linalg.norm(b-a),np.array(r["eye"])-a))<1e-5
assert rows[0]["full"]["hash"]!=rows[0]["bg"]["hash"]
out={"mirrorPairs":450,"restoreFrames":5,"all":stats(rows),"cruise":stats(rows[90:811]),
     "encounter":stats(rows[:91]),"bands":{}}
for lo,hi in [(0,65),(65,115),(115,200),(200,231),(231,330),(330,360)]:
    out["bands"][f"{lo}-{hi}"]=stats(rows[90+lo:91+hi])
out["mapping"]={"catalogueStops":len(anchors),"beyondHercules":sum(d>anchors["l-v14-herculesa"] for d in anchors.values()),
                "chordMpc":np.linalg.norm(b-a)/1e6}
print(out["cruise"])
video=e/"voyage.mp4"
cap=cv2.VideoCapture(str(video))
assert cap.get(cv2.CAP_PROP_FPS)==30
means=[]
while True:
    ok,im=cap.read()
    if not ok: break
    assert im.shape==(540,960,3)
    means.append(float(cv2.mean(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY))[0]))
assert len(means)==901 and min(means)>1
out["clip"]=dict(sha256=hashlib.sha256(video.read_bytes()).hexdigest(),frames=len(means),
                 decodedMeanRange=[min(means),max(means)])
control=load(e/"control.json")["trace"]
assert [r["eye"] for r in control]==[r["eye"] for r in rows]
out["controlCruise"]=stats(control[90:811])
out["memory"]={m+"-"+n:memory(m+"-"+n) for m in ["candidate","control"] for n in ["before","-90","108","360","780","after"]}
for label,m in out["memory"].items():
    assert not m["missing"]
    assert bool(m["tree"]) == (not label.endswith(("before","after")))
# Regression limits for this shot, not artistic acceptance criteria.
assert out["cruise"]["Y"]["maxStep"]<.0004
assert out["cruise"]["coverage"]["maxStep"]<.004
assert out["cruise"]["peaks"]["high"]<1.6*out["cruise"]["peaks"]["low"]
(e/"verification.json").write_text(json.dumps(out,indent=2))




