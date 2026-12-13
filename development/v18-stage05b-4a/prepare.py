"""Stage 05B-4A scientific qualification packs and diagnostics."""
from __future__ import annotations

import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
from astropy.io import fits

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
LOCAL = HERE / "local"
MEDIA = HERE / "media"
CACHE = ROOT / "runs" / "v18-science"
DESI_SHA = "0f3988b7556f3b5b5c70c86469161c80608c70a67b329e3c47b1fe247868b1e2"
C = 299_792.458
H0, OM, OL = 70.0, 0.30, 0.70
COUNCIL_CENTRE = (0.362, 0.718, 0.0)

# Literature Table 1, Tudorache et al. 2025 (arXiv:2508.13053).
HI_FOURTEEN = [
    (1, "9:57:13", "+2:08:16", 9530, 0.032, 8.4, 25.6, 52.9),
    (2, "9:57:13", "+2:07:08", 9320, 0.031, 8.5, 241.1, 24.6),
    (3, "9:57:44", "+2:00:03", 9380, 0.031, 8.5, 320.1, 47.2),
    (4, "9:57:27", "+1:59:06", 9530, 0.032, 8.3, 58.6, 8.2),
    (5, "9:58:02", "+1:57:14", 9340, 0.031, 8.7, 131.4, 70.8),
    (6, "9:57:20", "+1:55:08", 9450, 0.032, 9.6, 55.5, 37.1),
    (7, "9:57:12", "+1:54:57", 9375, 0.031, 8.4, 110.0, 9.7),
    (8, "9:57:27", "+1:52:22", 9700, 0.032, 8.9, 246.8, 17.9),
    (9, "9:57:53", "+1:48:18", 9300, 0.031, 8.1, 320.0, 6.3),
    (10, "9:57:32", "+1:40:33", 9610, 0.032, 8.2, 216.9, 7.1),
    (11, "9:57:33", "+1:39:36", 9700, 0.032, 9.1, 7.0, 20.5),
    (12, "9:57:36", "+1:35:09", 9460, 0.032, 9.0, 135.0, 19.3),
    (13, "9:58:06", "+1:30:50", 9570, 0.032, 9.1, 70.8, 20.1),
    (14, "9:57:39", "+1:24:03", 9650, 0.032, 9.1, 43.0, 21.9),
]

PRODUCTION_BY_NAME = {
    "M81": "galaxy:g19",
    "M82": "galaxy:g20",
    "M83": "galaxy:g18",
    "M101": "galaxy:g22",
    "M51": "galaxy:g23",
    "M64": "galaxy:g33",
    "M106": "galaxy:g36",
    "M104": "galaxy:g24",
    "NGC 253": "galaxy:g14",
    "NGC 300": "galaxy:g16",
    "NGC 5128": "galaxy:g17",
    "Centaurus A": "galaxy:g17",
    "Cen A": "galaxy:g17",
    "IC 342": None,
    "Andromeda": "galaxy:g1",
    "M33": "galaxy:g2",
    "NGC 6946": "l-v12-ngc6946",
    "NGC 2403": None,
    "Milky Way": "galaxy:g0",
}


def digest(path: Path) -> str:
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


def comoving_mpc(z: float) -> float:
    nodes, weights = np.polynomial.legendre.leggauss(16)
    return C / H0 * z / 2 * sum(
        w / np.sqrt(OM * (1 + z * (1 + u) / 2) ** 3 + OL) for u, w in zip(nodes, weights)
    )


def radec_to_unit(ra_deg: np.ndarray, dec_deg: np.ndarray) -> np.ndarray:
    ra, dec = np.deg2rad(ra_deg), np.deg2rad(dec_deg)
    return np.column_stack(
        [np.cos(dec) * np.cos(ra), np.cos(dec) * np.sin(ra), np.sin(dec)]
    )


def hmsdms(h: str, dms: str) -> tuple[float, float]:
    parts = [float(x) for x in h.split(":")]
    ra = (parts[0] + parts[1] / 60 + parts[2] / 3600) * 15
    sign = 1 if dms[0] != "-" else -1
    body = dms.lstrip("+-")
    dparts = [float(x) for x in body.split(":")]
    dec = sign * (dparts[0] + dparts[1] / 60 + dparts[2] / 3600)
    return ra, dec


def resolve_production(name: str) -> str | None:
    for key, dest in PRODUCTION_BY_NAME.items():
        if key in name:
            return dest
    if name.startswith("NGC "):
        num = name.split()[1]
        if num in {"253", "300", "5128", "6946", "2403"}:
            return PRODUCTION_BY_NAME.get(f"NGC {num}")
    return None


def ensure_mccall() -> dict:
    mccall_path = LOCAL / "mccall.json"
    if not mccall_path.exists():
        subprocess.run([sys.executable, str(HERE / "parse_mccall.py")], check=True)
    return json.loads(mccall_path.read_text(encoding="utf-8"))


def read_desi_box(l: float, h: float, b: float, t: float, zlo: float, zhi: float):
    path = CACHE / "BGS_BRIGHT_full.dat.fits"
    assert digest(path) == DESI_SHA, "DESI parent hash mismatch"
    cols = (
        "RA DEC Z_not4clus ZERR LOCATION_ASSIGNED ZWARN SPECTYPE DELTACHI2 "
        "COADD_FIBERSTATUS TSNR2_BGS FLUX_R FLUX_G MW_TRANSMISSION_R MW_TRANSMISSION_G "
        "GOODHARDLOC GOODPRI TARGETID SHAPE_R"
    ).split()
    with fits.open(path) as hd:
        data = hd[1].data
        mask = (
            (data["RA"] >= l)
            & (data["RA"] < h)
            & (data["DEC"] >= b)
            & (data["DEC"] < t)
        )
        t = data[mask]
    z = t["Z_not4clus"]
    good = (
        t["LOCATION_ASSIGNED"]
        & t["GOODHARDLOC"]
        & t["GOODPRI"]
        & (t["ZWARN"] == 0)
        & (t["SPECTYPE"] == "GALAXY")
        & (t["DELTACHI2"] > 40)
        & (t["COADD_FIBERSTATUS"] == 0)
        & (t["TSNR2_BGS"] > 1000)
        & (t["ZERR"] > 0)
        & (z >= zlo)
        & (z < zhi)
    )
    return t[good]


def make_pack(rows, positions_mpc: np.ndarray) -> np.ndarray:
    """Compact 04B-style attribute rows in micro-parsecs."""
    flux = rows["FLUX_R"] / rows["MW_TRANSMISSION_R"]
    gflux = rows["FLUX_G"] / rows["MW_TRANSMISSION_G"]
    gr = -2.5 * np.log10(np.where(gflux > 0, gflux / flux, 1))
    gr[gflux <= 0] = 0.72
    dist = comoving_mpc(rows["Z_not4clus"])
    mag = 22.5 - 2.5 * np.log10(flux)
    absolute = mag - 5 * np.log10(dist * (1 + rows["Z_not4clus"])) - 25
    k = np.clip((gr - 0.4) / 0.64, 0, 1)[:, None]
    blue, mid, red = np.array([0.46, 0.70, 1.0]), np.array([1.0, 0.97, 0.93]), np.array([1.0, 0.66, 0.34])
    rgb = np.where(k < 0.5, blue + (mid - blue) * k * 2, mid + (red - mid) * (k * 2 - 1))
    pack = np.zeros(
        len(rows),
        [
            ("id", "<i8"),
            ("p", "<f4", 3),
            ("radius", "<f4"),
            ("light", "<f4"),
            ("count", "<u4"),
            ("rgb", "<f4", 3),
            ("type", "<f4"),
            ("env", "<f4"),
            ("unused", "<f4"),
        ],
    )
    pack["id"] = rows["TARGETID"]
    pack["p"] = positions_mpc * 1e6
    pack["rgb"] = rgb
    pack["radius"] = np.clip(rows["SHAPE_R"] * dist * 2.5 / 206265, 0.004, 0.035) * 1e6
    pack["light"] = np.clip(10 ** (-0.4 * (absolute + 20.6)), 0.22, 7)
    pack["count"] = 1
    pack["env"] = 1
    pack["type"] = np.where(gr > 0.78, 0, np.where(gr < 0.42, 4, 2))
    return pack


def local_sheet_work(mccall: dict) -> dict:
    galaxies = mccall["galaxies"]
    giants = [g for g in galaxies if g["mks"] <= -22.5]
    sheet_giants = [g for g in giants if abs(g["z_mpc"]) <= 1.0]
    council = [g for g in giants if 2.5 <= g["r_council_mpc"] <= 4.5]
    z_vals = np.array([g["z_mpc"] for g in sheet_giants])
    # View-transition diagnostic: oblique (30 deg above plane) vs edge-on.
    elev = np.deg2rad(30)
    oblique_y = np.array([g["y_mpc"] * np.cos(elev) - g["z_mpc"] * np.sin(elev) for g in council])
    edge_y = np.array([g["z_mpc"] for g in council])
    ring_extent = np.ptp(oblique_y)
    line_extent = np.ptp(edge_y)

    enriched = []
    for g in galaxies:
        prod = resolve_production(g["name"])
        enriched.append({**g, "productionId": prod, "giant": g["mks"] <= -22.5})

    LOCAL.mkdir(exist_ok=True)
    (LOCAL / "local_sheet_inventory.json").write_text(
        json.dumps(
            {
                "principalSample": "McCall 2014 homogeneous giants (60 luminous Local Volume galaxies)",
                "councilAnnulus": {
                    "centreMpc": COUNCIL_CENTRE,
                    "nominalRadiusMpc": 3.75,
                    "radiusFitMpc": "3.746 ± 0.098 (McCall; random distance errors only)",
                    "accidentalRingCaveat": True,
                },
                "sheet": {
                    "sigmaZ_kpc": round(float(z_vals.std(ddof=1) * 1000), 1)
                    if len(z_vals) > 1
                    else None,
                    "sigmaZ_referenceMcCall_kpc": 233,
                    "sheetGiantFilter": "|z| <= 1 Mpc from mid-plane",
                    "inclinationToSupergalacticDeg": 8,
                },
                "galaxies": enriched,
                "councilGiants": [
                    {**g, "productionId": resolve_production(g["name"])} for g in council
                ],
                "composition": {
                    "obliqueYSpanMpc": round(float(ring_extent), 2),
                    "edgeOnZSpanMpc": round(float(line_extent), 2),
                    "transitionWithoutPerfectRing": "Uses measured (x,y,z); annulus is statistical, not a physical ring.",
                },
            },
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )

    fig, axes = plt.subplots(1, 3, figsize=(14, 4))
    ax = axes[0]
    council_names = {g["name"] for g in council}
    for g in giants:
        ax.scatter(
            g["x_mpc"],
            g["y_mpc"],
            s=30,
            c="tab:pink" if g["name"] in council_names else "0.7",
        )
    ax.scatter(*COUNCIL_CENTRE[:2], marker="+", c="k")
    circle = plt.Circle(COUNCIL_CENTRE[:2], 3.75, fill=False, ls="--", ec="tab:pink")
    ax.add_patch(circle)
    ax.set_aspect("equal")
    ax.set_xlabel("Sheet x (Mpc)")
    ax.set_ylabel("Sheet y (Mpc)")
    ax.set_title("Council annulus (top view)")

    axes[1].hist(z_vals, bins=12, color="tab:blue", alpha=0.8)
    axes[1].set_xlabel("z offset from Sheet mid-plane (Mpc)")
    axes[1].set_ylabel("Giant count")
    axes[1].set_title(f"Giants σ_z ≈ {z_vals.std(ddof=1)*1000:.0f} kpc")

    axes[2].scatter(oblique_y, edge_y, c="tab:green")
    axes[2].set_xlabel("Oblique projected span axis (Mpc)")
    axes[2].set_ylabel("Edge-on z (Mpc)")
    axes[2].set_title("Ring-like vs line-like views")
    fig.tight_layout()
    MEDIA.mkdir(exist_ok=True)
    fig.savefig(MEDIA / "local_sheet_diagnostics.png", dpi=160)
    plt.close(fig)

    pack_rows = np.zeros(
        len(sheet_giants),
        [
            ("id", "<i8"),
            ("p", "<f4", 3),
            ("radius", "<f4"),
            ("light", "<f4"),
            ("count", "<u4"),
            ("rgb", "<f4", 3),
            ("type", "<f4"),
            ("env", "<f4"),
            ("unused", "<f4"),
        ],
    )
    for i, g in enumerate(sheet_giants):
        pack_rows[i]["id"] = hash(g["name"]) & ((1 << 63) - 1)
        pack_rows[i]["p"] = (g["x_mpc"], g["y_mpc"], g["z_mpc"])
        pack_rows[i]["p"] *= 1e6
        pack_rows[i]["radius"] = 25_000 + 4000 * (-g["mks"] - 22.5)
        pack_rows[i]["light"] = np.clip(10 ** (0.4 * (g["mks"] + 22)), 0.3, 5)
        pack_rows[i]["count"] = 1
        pack_rows[i]["rgb"] = (0.95, 0.85, 0.75)
        pack_rows[i]["type"] = 0
        pack_rows[i]["env"] = 1
    pack_rows.tofile(LOCAL / "local_sheet.pack.bin")

    prod_hits = [g for g in enriched if g["productionId"]]
    return {
        "rows": len(galaxies),
        "giants": len(giants),
        "councilGiants": len(council),
        "productionMatches": len(prod_hits),
        "packBytes": int(pack_rows.nbytes),
        "diagnostic": "media/local_sheet_diagnostics.png",
    }


def filament_work() -> dict:
    hi_rows = []
    ra_dec = []
    for row in HI_FOURTEEN:
        rid, h, dms, v, z, logmhi, pa, inc = row
        ra, dec = hmsdms(h, dms)
        ra_dec.append((ra, dec))
        hi_rows.append(
            {
                "literatureId": rid,
                "raDeg": ra,
                "decDeg": dec,
                "czKmPerS": v,
                "z": z,
                "logMhi": logmhi,
                "paDeg": pa,
                "inclDeg": inc,
                "propertyClass": "observed",
            }
        )
    ra = np.array([r["raDeg"] for r in hi_rows])
    dec = np.array([r["decDeg"] for r in hi_rows])
    z_arr = np.array([r["z"] for r in hi_rows])
    origin = radec_to_unit(ra.mean(), dec.mean())[0]
    east = radec_to_unit(ra.mean() + 90, 0)[0]
    north = np.cross(east, origin)
    dist = comoving_mpc(z_arr.mean())
    rays = radec_to_unit(ra, dec)
    tang = rays - origin * (rays @ origin)[:, None]
    tang /= np.linalg.norm(tang, axis=1, keepdims=True)
    dz = (z_arr - z_arr.mean()) * C / (1 + z_arr.mean())
    pos = tang * dist + origin * dz[:, None] * (C / H0) / 1e3
    planar = np.column_stack([tang @ east, tang @ north, dz * (C / H0) / 1e3])

    desi = read_desi_box(145, 155, -2, 7, 0.028, 0.036)
    # Observer-centric Mpc offsets: fixed comoving distance slice (depth is redshift-limited).
    mean_z = float(np.median(desi["Z_not4clus"]))
    d_mean = comoving_mpc(mean_z)
    dirs = radec_to_unit(desi["RA"], desi["DEC"])
    delta = (desi["Z_not4clus"] - mean_z) * C / (1 + mean_z)
    pos_desi = dirs * d_mean + origin * delta[:, None] * (C / H0) / 1e3
    pack = make_pack(desi, pos_desi @ np.column_stack([east, north, origin]))

    hi_pack = np.zeros(
        len(hi_rows),
        [
            ("id", "<i8"),
            ("p", "<f4", 3),
            ("radius", "<f4"),
            ("light", "<f4"),
            ("count", "<u4"),
            ("rgb", "<f4", 3),
            ("type", "<f4"),
            ("env", "<f4"),
            ("unused", "<f4"),
        ],
    )
    for i, row in enumerate(hi_rows):
        hi_pack[i]["id"] = 10_000 + int(row["literatureId"])
        hi_pack[i]["p"] = planar[i] * 1e6
        hi_pack[i]["radius"] = 35_000
        hi_pack[i]["light"] = 1.2 + 0.15 * (float(row["logMhi"]) - 8)
        hi_pack[i]["rgb"] = (0.5, 0.75, 1.0)
        hi_pack[i]["count"] = 1
        hi_pack[i]["type"] = 2
        hi_pack[i]["env"] = 1

    LOCAL.mkdir(exist_ok=True)
    pack.tofile(LOCAL / "filament_context.pack.bin")
    hi_pack.tofile(LOCAL / "filament_hi.pack.bin")
    (LOCAL / "filament_inventory.json").write_text(
        json.dumps(
            {
                "hiChain": hi_rows,
                "hiChainExtentMpc": {
                    "tangential": round(float(np.ptp(planar[:, 0])), 2),
                    "secondary": round(float(np.ptp(planar[:, 1])), 2),
                },
                "literature": {
                    "thinChainMpc": 1.7,
                    "filamentSpineMpc": 15,
                    "spinAlignmentMeanAbsCos": "0.64 ± 0.05 (HI sample)",
                    "opticalAlignmentMeanAbsCos": "0.55 ± 0.05",
                    "orbitalMotion": "inferred; not implemented for Reach",
                },
                "desiContext": {
                    "count": int(len(desi)),
                    "skyBoxDeg": [145, 155, -2, 7],
                    "zRange": [0.028, 0.036],
                    "depthTreatment": "thin comoving slice; line-of-sight via spectroscopic z only",
                },
            },
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )

    fig, axes = plt.subplots(1, 2, figsize=(12, 4.5))
    axes[0].scatter(planar[:, 0], planar[:, 1], c="tab:blue", label="HI 14 chain")
    axes[0].plot(planar[:, 0], planar[:, 1], "b-", alpha=0.5)
    axes[0].set_aspect("equal")
    axes[0].set_xlabel("Tangent east (Mpc)")
    axes[0].set_ylabel("Tangent north (Mpc)")
    axes[0].set_title("HI-selected filament chain (projected)")
    axes[0].legend()

    axes[1].hist(desi["Z_not4clus"], bins=20, color="0.5", label="DESI context")
    axes[1].axvline(z_arr.mean(), color="tab:blue", ls="--", label="HI mean z")
    axes[1].set_xlabel("Redshift")
    axes[1].set_ylabel("Count")
    axes[1].set_title(f"DESI field sample (n={len(desi)})")
    axes[1].legend()
    fig.tight_layout()
    fig.savefig(MEDIA / "filament_diagnostics.png", dpi=160)
    plt.close(fig)

    return {
        "hiMembers": len(hi_rows),
        "desiContext": len(desi),
        "contextPackBytes": int(pack.nbytes),
        "hiPackBytes": int(hi_pack.nbytes),
        "diagnostic": "media/filament_diagnostics.png",
    }


def verify_coma_baseline() -> dict:
    val = json.loads((ROOT / "v18-stage05b-3b" / "verification.json").read_text(encoding="utf-8"))
    scene = ROOT / "v18-stage05b-3a" / "local" / "scene.json"
    return {
        "stage": "05B-3B",
        "artisticAcceptance": "2026-12-13 per REPORT.md and REACH-DEVELOPMENT-ROADMAP.md",
        "populationGalaxies": val["population"]["galaxies"],
        "sceneSha256": digest(scene),
        "expectedSceneSha256": val["population"]["sceneSha256"],
        "matchesAcceptedScene": digest(scene) == val["population"]["sceneSha256"],
    }


def main() -> None:
    mccall = ensure_mccall()
    coma = verify_coma_baseline()
    assert coma["matchesAcceptedScene"], "Coma accepted scene hash changed"
    local_stats = local_sheet_work(mccall)
    fil_stats = filament_work()
    manifest = {
        "stage": "05B-4A",
        "comaBaseline": coma,
        "localSheet": local_stats,
        "filament": fil_stats,
        "archiveOutages": [
            "VizieR/HEASARC/EDD Karachentsev 2013 (869 galaxies) unreachable 2026-12-13",
        ],
        "cosmology": {"H0": H0, "Om": OM, "Ol": OL},
        "rightsPointer": str(ROOT / "v18-stage05b-1" / "RIGHTS.md"),
    }
    (HERE / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(manifest, indent=2))


if __name__ == "__main__":
    main()