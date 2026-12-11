"""Build compact boards and deterministic motion clips from final headless captures."""
import hashlib
import json
import subprocess
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont


root = Path(__file__).resolve().parents[2]
artifacts = root / "artifacts/v17-remediation04-stage04b-4"
raw = artifacts / "review"
package = root / "development/remediation04-stage04b-4"
visual = package / "visual-review"
numeric = package / "numeric"
visual.mkdir(parents=True, exist_ok=True)
numeric.mkdir(parents=True, exist_ok=True)
titles = {
    "double-pulsar": ("Double Pulsar", "Radio eclipse"),
    "vfts352": ("VFTS 352", "Grazing view"),
    "smcx1": ("SMC X-1", "Donor eclipse"),
    "m33x7": ("M33 X-7", "Donor eclipse"),
    "ngc4550": ("NGC 4550", "Opposing stellar populations"),
}


def load(folder):
    record = json.loads((folder / "record.json").read_text(encoding="utf-8"))
    assert not record["errors"], record["errors"]
    return record


def still(folder, capture):
    with Image.open(folder / capture["file"]) as image:
        return image.convert("RGB")


def write_json(path, value):
    path.write_text(json.dumps(value, indent=2) + "\n", encoding="utf-8")


def sha(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def manifest(bundle):
    rows = {path.relative_to(bundle).as_posix(): sha(path)
            for path in sorted(bundle.rglob("*")) if path.is_file()}
    assert "index.html" in rows
    return rows


def probe_pixels(control, image):
    # Measure the green-only increase introduced by the synthetic sprite.
    excess = ImageChops.subtract(image.getchannel("G"), control.getchannel("G"))
    area = (320, 120, 1220, 640)
    excess = excess.crop(area)
    mask = excess.point(lambda value: 255 if value >= 32 else 0)
    bounds = mask.getbbox()
    if bounds is not None:
        bounds = tuple(value + area[index % 2] for index, value in enumerate(bounds))
    return dict(greenIncreasePixels=mask.histogram()[255], bounds=bounds, maxGreenIncrease=excess.getextrema()[1])


font = ImageFont.truetype("arial.ttf", 17)
title_font = ImageFont.truetype("arialbd.ttf", 29)
width, height = 416, 234
gap, head, cap = 14, 82, 30
results = {}
depth_results = {}
for slug, (title, beat) in titles.items():
    tag = {"vfts352": "composition", "ngc4550": "recovered"}.get(slug, "final")
    runs = [
        raw / f"baseline-{slug}-outbound-r1-b360-tag-final",
        raw / f"chronology-{slug}-outbound-r2-b360-tag-{tag}",
        raw / f"endpoint-{slug}-inbound-r2-b3600-tag-{tag}",
    ]
    reports = [load(folder) for folder in runs]
    historical, candidate, endpoint = [dict((c["name"], c) for c in report["captures"]) for report in reports]
    tiles = [
        (0, "demo-beat", f"R1 demonstration / {beat}"),
        (0, "demo-final", "R1 demonstration / final"),
        (0, "dwell-late", "R1 dwell / held phase"),
        (1, "demo-beat", f"R2 demonstration / {beat}"),
        (1, "demo-final", "R2 demonstration / final"),
        (1, "join-after", "R2 dwell / entry"),
        (1, "before-beat", "R2 sustained motion / before"),
        (1, "observation-beat", f"R2 sustained motion / {beat}"),
        (1, "after-beat", "R2 sustained motion / after"),
        (1, "dwell-final", "R2 dwell / final"),
        (1, "departure-0s", "R2 departure / entry"),
        (2, "dwell-final", "R2 inbound / hour endpoint"),
    ]
    board = Image.new("RGB", (3 * width + 4 * gap, head + 4 * (height + cap + gap)), (13, 18, 26))
    draw = ImageDraw.Draw(board)
    draw.text((gap, 13), title, font=title_font, fill="white")
    draw.text((gap, 52), "Historical revision 1 and candidate revision 2 | Deterministic seeks | Visit time in seconds",
              font=font, fill=(169, 186, 206))
    for index, (run, name, caption) in enumerate(tiles):
        capture = [historical, candidate, endpoint][run][name]
        x = gap + index % 3 * (width + gap)
        y = head + index // 3 * (height + cap + gap)
        board.paste(still(runs[run], capture).resize((width, height), Image.Resampling.LANCZOS), (x, y))
        draw.text((x + 2, y + height + 7), f"{caption} ({capture['visitSeconds']:.1f} s)", font=font, fill="white")
    board.save(visual / f"{slug}-board.jpg", quality=90, optimize=True)

    clip = raw / f"motion-{slug}-outbound-r2-b360-seek-at-clip-start-tag-{tag}"
    clip_record = load(clip)
    assert clip_record["clip"]["deterministic"]
    assert len(clip_record["captures"]) == 36
    frames = [still(clip, capture).resize((800, 450), Image.Resampling.LANCZOS) for capture in clip_record["captures"]]
    # About 3x faster than live demonstration playback, with exact 1/3 s phase steps.
    frames[0].save(visual / f"{slug}-motion.webp", save_all=True, append_images=frames[1:],
                   duration=110, loop=0, quality=82, method=4)

    assert candidate["demo-final"]["state"]["cardOpacity"] == candidate["join-after"]["state"]["cardOpacity"] == 1
    assert candidate["dwell-final"]["state"]["cardOpacity"] < .04
    # The UI hides the card on departure and retains its last inline opacity.
    assert candidate["departure-0s"]["state"]["phase"]["kind"] == "departure"
    assert "Motion\n" in candidate["join-after"]["state"]["card"]
    results[slug] = {
        "runs": [dict(run=folder.name, bundle=Path(report["dist"]).parent.name,
                      startup=report["startup"], readiness=report["encounterReadiness"],
                      captures=report["captures"]) for folder, report in zip(runs, reports)],
        "clip": dict(bundle=Path(clip_record["dist"]).parent.name, first=clip_record["captures"][0]["visitSeconds"],
                     last=clip_record["captures"][-1]["visitSeconds"],
                     frames=len(frames), visitStepSeconds=1 / 3, frameDurationMs=110),
    }

    if slug in {"vfts352", "smcx1", "m33x7"}:
        folder = raw / f"tour-{slug}-outbound-r2-b360-depth-at-observation-beat-tag-limb"
        report = load(folder)
        control, *probes = report["captures"]
        control_image = still(folder, control)
        measurements = {capture["name"]: probe_pixels(control_image, still(folder, capture)) for capture in probes}
        assert measurements["background"]["greenIncreasePixels"] == 0, (slug, measurements)
        assert measurements["foreground"]["greenIncreasePixels"] > 10, (slug, measurements)
        assert measurements["off-limb"]["greenIncreasePixels"] > 10, (slug, measurements)
        depth_results[slug] = dict(frame=control["state"]["phase"], probeDraws=report["depthProbeDraws"],
                                   measurements=measurements)

restore = load(raw / "coldrestore-vfts352-inbound-r2-b360-at-observation-beat-tag-composition")
before_reload, after_reload = [capture["state"] for capture in restore["captures"]]
assert before_reload["recipe"] == after_reload["recipe"] == "l-v14-vfts352@2"
assert before_reload["phase"]["kind"] == after_reload["phase"]["kind"] == "dwell"
assert 0 <= after_reload["subjectSeconds"] - before_reload["subjectSeconds"] < 2
write_json(numeric / "browser-review.json", dict(encounters=results, coldRestore={
    key: restore[key] for key in ("dist", "captures", "restoreStartup", "encounterReadiness")
}))
write_json(numeric / "depth-probes.json", depth_results)
write_json(numeric / "timing.json", json.loads((artifacts / "timing-final.json").read_text(encoding="utf-8")))

base = json.loads((root / "artifacts/v17-remediation04-stage04b-3/director-golden-current.json").read_text(encoding="utf-8"))
current = json.loads((artifacts / "director-golden-current.json").read_text(encoding="utf-8"))
before, after = base["recipes"], current["recipes"]
assert len(before) == len(after) == 278
assert before == after
write_json(numeric / "director-golden.json", dict(records=len(after), identical=len(after),
                                                  retainedErrors=sum("error" in row for row in after.values())))

web = root.parent / "Universe"
revision = subprocess.check_output(["git", "-C", web, "rev-parse", "HEAD"], text=True).strip()
status = subprocess.check_output(["git", "-C", web, "status", "--porcelain=v1", "--untracked-files=all"], text=True)
files = {row[3:]: sha(web / row[3:]) for row in status.splitlines()}
bundles = {}
for name, bundle in {
    "app-candidate": artifacts / "app-candidate/dist",
    "app-final": artifacts / "app-final/dist",
    "production-mode": artifacts / "production-final",
    "planner": root / "artifacts/destination-jump/recipe-host/dist",
}.items():
    rows = manifest(bundle)
    checksum_file = artifacts / f"{name}-sha256.json"
    write_json(checksum_file, rows)
    bundles[name] = dict(fileCount=len(rows), manifestSha256=sha(checksum_file),
                         entry={key: value for key, value in rows.items() if key.startswith("assets/index-") and key.endswith(".js")})
initial = json.loads((artifacts / "initial-source-sha256.json").read_text(encoding="utf-8"))
write_json(numeric / "provenance.json",
           dict(universeBase=revision, initialUniverseFiles=initial, finalUniverseFiles=files, bundles=bundles))
