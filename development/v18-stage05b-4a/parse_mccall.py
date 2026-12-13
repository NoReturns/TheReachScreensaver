"""One-off parser for McCall 2014 Table 1 from the arXiv HTML capture."""
import json, re, statistics
from pathlib import Path

HERE = Path(__file__).resolve().parent
SRC = Path(
    r"C:\Users\chaos\.grok\agent-host-daemon\projects\C-Storage-Screensaver"
    r"\agent-tools\3e60f41b-61a2-4ffc-84e8-b2f50ec85ffd.txt"
)

def nums(block: str) -> list[float]:
    out = []
    for line in block.split("\\\\"):
        m = re.search(r"([-+]?\d+\.\d+)&", line)
        if m:
            out.append(float(m.group(1)))
    return out

text = SRC.read_text(encoding="utf-8", errors="replace")
rows = []
for chunk in text.split("mbox{\\bf ")[1:]:
    pre, _, post = chunk.partition("\\end{aligned}$ | ")
    name = pre.split("&")[0].split("\\\\")[0]
    name = re.sub(r"\\phantom\{[^}]*\}", "", name).strip().rstrip("}")
    lonlat = re.findall(r"([-+]?\d+\.\d+)&", pre)
    parts = ("| " + post).split("|")
    if len(parts) < 6 or len(lonlat) < 2:
        continue
    xyz = nums(parts[3])
    mags = nums(parts[4])
    if len(xyz) < 3 or not mags:
        continue
    rows.append(
        {
            "name": name,
            "sheet_lon": float(lonlat[0]),
            "sheet_lat": float(lonlat[1]),
            "x_mpc": xyz[0],
            "y_mpc": xyz[1],
            "z_mpc": xyz[2],
            "mks": mags[0],
            "mv": mags[1] if len(mags) > 1 else None,
        }
    )

COUNCIL = (0.362, 0.718, 0.0)
cx, cy, cz = COUNCIL
for row in rows:
    row["r_council_mpc"] = (
        (row["x_mpc"] - cx) ** 2 + (row["y_mpc"] - cy) ** 2 + (row["z_mpc"] - cz) ** 2
    ) ** 0.5
    row["r_sun_mpc"] = (row["x_mpc"] ** 2 + row["y_mpc"] ** 2 + row["z_mpc"] ** 2) ** 0.5

giants = [r for r in rows if r["mks"] <= -22.5]
sheet_giants = [r for r in giants if abs(r["z_mpc"]) <= 1.0]
z_rms = statistics.pstdev(r["z_mpc"] for r in sheet_giants) if sheet_giants else 0.0
council = [r for r in giants if 2.5 <= r["r_council_mpc"] <= 4.5]
summary = {
    "source": "McCall 2014, arXiv:1403.3667 Table 1 (parsed from abstract HTML)",
    "rows": len(rows),
    "giants": len(giants),
    "council_annulus_giants": len(council),
    "z_rms_sheet_giants_kpc": round(z_rms * 1000, 1),
    "sheet_giants_within_1mpc_of_midplane": len(sheet_giants),
    "council_centre_mpc": COUNCIL,
    "council_radius_nominal_mpc": 3.75,
}
out = HERE / "local" / "mccall.json"
out.parent.mkdir(exist_ok=True)
out.write_text(json.dumps({"summary": summary, "galaxies": rows}, indent=2) + "\n", encoding="utf-8")
print(json.dumps(summary, indent=2))