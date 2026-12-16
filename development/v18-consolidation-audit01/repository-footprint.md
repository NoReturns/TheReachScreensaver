# 9. Repository and artifact footprint inventory

Snapshot: [repository-footprint.json](repository-footprint.json).

## Totals (logical disk consumption)

| Location | Files | GiB | Git |
|---|---:|---:|---|
| Screensaver `development/` | ~210k | **114.6** | Partially tracked; `runs/` ignored |
| Screensaver `artifacts/` | ~736k | **200.7** | **Ignored** (entire tree) |
| Universe `development/` | ~948 | **0.27** | Tracked reports only |
| Universe `artifacts/` | — | — | **Not present** (builds live under Screensaver artifacts) |

**Combined development+artifacts under Screensaver ≈ 315 GiB** — dominated by historical `development/runs` (**83 GiB**) and long-tail integration folders under `artifacts/`.

## V18-relevant footprint (estimated from top folders)

| Area | ~GiB | Retention |
|---|---:|---|
| `artifacts/v18-batch01` | 9.6 | **Keep** — accepted host + captures |
| `artifacts/v18-batch02` | 3.0 | **Keep** |
| `artifacts/v18-batch03` | 8.7 | **Keep** |
| `artifacts/v18-saturn-rings` | 6.0 | **Keep** — S1/S2 rollback |
| `development/v18-*` docs/fixtures | &lt;2 tracked | **Keep** — provenance |
| Sloan/Boötes/Coma stage media | ~1–2 in dev trees | **Keep** acceptance stills/video |

## Tracked vs ignored

- **Tracked:** Universe V18 TypeScript modules, Screensaver development markdown/tooling, roadmap.
- **Ignored by policy:** `artifacts/`, `development/runs/`, most fixture build outputs — **required** for reproducibility but not in Git.
- **Untracked:** `development/v17.1-planner-sort/` (preserve; unrelated to V18 integration).

## Large binary / temporary patterns

- Headless **Edge/WebView2 profiles** under AlignmentReview and `development/runs` — reproducible sandboxes.
- **Review webm/png** boards — acceptance evidence.
- **DESI/pack .bin** under stage `local/` — scientific caches (some gitignored per stage `.gitignore`).

No deletion, relocation, or compression performed in this audit.