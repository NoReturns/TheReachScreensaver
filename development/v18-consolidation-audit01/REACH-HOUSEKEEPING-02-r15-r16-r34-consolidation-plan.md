# R15 / R16 / R34 selective evidence consolidation (plan only)

**Task:** REACH-HOUSEKEEPING-02  
**Authorization:** No deletion, relocation, or script edits in this task.  
**Combined footprint:** ~10.039 GiB (`r15-runs` 3.494, `r16-runs` 3.494, `r34-runs` 3.051 GiB as of 2026-12-16).

Machine-readable keep lists: [REACH-HOUSEKEEPING-02-r15-r16-r34-keep-manifest.json](REACH-HOUSEKEEPING-02-r15-r16-r34-keep-manifest.json).

## Goals

| Evidence obligation | Minimum survive |
|---|---|
| R15 sector-memory attribution | `summary.json`, montages, motion-review index, 18 `run-*` roots referenced in `summary.json`, cited memory-run metrics |
| R16 bounded sector resolution | Same pattern plus detail/motion montages; paths in `summary.json` |
| R18 visual-review reproducibility | `r16-runs/summary.json` and control `unbounded` run roots for `hole-yaw0`, `peripheral`, `deep-space` per `r18_visual_review.py` |
| R34 frame-rate comparison | Valid run `run-5ac3bcff775a42259b2211a8b0df5421` evidence chain; invalidated attempt `run-f28e870b68c840f7833c7786c30e44a1` JSON cited in report |
| Report and script dependencies | Git-tracked reports and `r18_visual_review.py` continue to resolve without broken links |

## R15 (`development/r15-runs`)

**Keep at existing paths (do not delete in consolidation pass):**

- `summary.json`
- `motion-review-frames.json`
- `R15_CROP_MONTAGE.png`, `R15_MOTION_CROP_MONTAGE.png`
- All **18** run roots enumerated in `summary.json` (15 static MSAA captures + 3 memory runs + 3 motion runs per keep manifest)

**Likely disposable after verification (siblings under each run root, not report-cited):**

- Duplicated staged `dist/` and bundled `host/` trees inside each run (regenerable from DeveloperTools / stage scripts)
- `profile/` WebView2 sandboxes when manifests and captures already record hashes
- Redundant temp/logs with no report citation

**Relocation:** Not required for R15. Reports already use relative `r15-runs/...` links. Prefer **in-place trim** inside cited run roots.

**Reference updates:** None if paths are preserved. If a run root is later collapsed to a receipt-only folder, update `R15_SECTOR_MEMORY_ATTRIBUTION.md` links and `r15_analyze.py` constants in a dedicated authorized edit.

## R16 (`development/r16-runs`)

**Keep at existing paths:**

- `summary.json` (**required by `development/r18_visual_review.py`**)
- `motion-review-frames.json`
- `R16_CROP_MONTAGE.png`, `R16_DETAIL_ZOOM.png`, `R16_MOTION_CROP_MONTAGE.png`
- All **21** run roots from `summary.json` (keep manifest)

**R18 script dependency (must not break):**

- `r18_visual_review.py` loads `r16-runs/summary.json` and reads `captures[case].runs.unbounded` paths plus fixture metrics PNGs under those run roots.
- Consolidation must **retain** at minimum the three control `unbounded` runs for cases `hole-yaw0`, `peripheral`, `deep-space` with `captures/*DISPLAY*.png` and `metrics/fixture-*.json` intact.

**Disposable candidates:** Same as R15 (`dist/`, `host/`, `profile/`, `temp/` under non-cited runs only after grep). Do not remove montages or summary indices.

**Optional cleaner structure (future authorized relocation):**

- Move montages + JSON indices to `development/evidence-archive/r16/` **only if** every report and `r18_visual_review.py` is updated in the same change set. **Not recommended** in the first consolidation pass; in-place trim is lower risk.

## R34 (`development/r34-runs`)

**Keep at existing paths:**

- Entire `run-5ac3bcff775a42259b2211a8b0df5421/` tree unless/until a file-level inventory proves specific subtrees are pure WebView cache with no citation in `STAGE_B1_R34_FRAME_RATE_COMPARISON.md`
- `run-f28e870b68c840f7833c7786c30e44a1/` minimum: `r34-initial-60-analysis.json`, `concurrent-installed-screensaver.json` (invalidated-attempt evidence)

**Report-cited artifacts (must survive):** see `reportCitedArtifacts` in keep manifest JSON (analysis JSON, matched WEBM, timing PNG, GPU load PNGs).

**Disposable candidates (after file-level pass):**

- WebView profile subtrees under measured arms if captures and `r34-analysis.json` remain valid
- Duplicate host/dist payloads if byte-identical to staged fixtures elsewhere

**Script dependency:** `development/r34_run.ps1` continues to create **new** GUID folders under `r34-runs`; old runs remain historical evidence until owner approves trimming.

## Suggested consolidation sequence (owner approval each step)

1. File-level size audit inside each cited run root (no moves).
2. Delete only explicitly listed disposable subtrees (`dist`, `host`, `profile`, `temp`) where manifests exist and reports do not link into them.
3. Record SHA-256 of kept montages, summary JSON, and analysis JSON in a housekeeping receipt.
4. Re-run `r18_visual_review.py` in dry/import-check mode in a future authorized task (not required for this housekeeping task).
5. Second storage pass: consider other `rNN-runs` packs (not R15/R16/R34) using the same trim pattern.

## Estimated recoverable storage (R15/R16/R34 only)

| Confidence | Scope | Estimated GiB |
|---|---|---:|
| Low | Trim `dist/host/profile` inside cited run roots | 2 to 4 (requires per-run file audit) |
| Very low | Remove entire run roots not in `summary.json` | TBD (enumerate orphans first) |

Do not delete report-cited montages, summary JSON, analysis JSON, WEBM, or control PNGs.