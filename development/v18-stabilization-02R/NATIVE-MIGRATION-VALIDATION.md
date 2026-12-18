# Isolated native migration validation (next authorized stage)

**Task:** REACH-V18-STABILIZATION-02R/02R2 — automated harness updated in 02R2; WinForms batch not executed in 02R2 closeout.

## Preconditions

- Canonical integration planner current: `node DeveloperTools/ensure-integration-planner.mjs --check`
- Host tests green: `node DeveloperTools/v18-integration/test-reach-v18-stellar-departure-restore.mjs`, `node DeveloperTools/test-reach-v18-migration-prep.mjs`
- Isolated WebView2 profile with `REACH_DEVELOPMENT_PROFILE` marker (see `development/v18-integration/` fixtures); **no** installed production profile or journey keys.

## Procedure (owner-authorized batch only)

1. Capture ordinary-workload baseline (process inventory, RAM, GPU) per `AGENTS.md`.
2. Stage host from `artifacts/v18-integration/planner-host` with integration flags (`VITE_REACH_V18_INTEGRATION`, coma/saturn as authorized).
3. Seed or restore **isolated** 250-stop checkpoint fixtures under `development/v18-integration/fixtures/`; never owner production `LocalStorage`.
4. Launch WinForms host in **preview** or documented headless CDP harness (`DeveloperTools/native/cdp.mjs`); assert 259-stop route after expansion without rewriting stored bytes until migration hook runs.
5. Validate: stellar departure fixtures restore; transitional `transitionFromRouteLength: 250` on expanded route; unknown recipe revision reject; Halley/Iapetus/coma boundary fixtures unchanged.
6. Record stdout receipts to `development/v18-stabilization-02R2/native-migration-receipt.json` (run `node DeveloperTools/test-reach-v18-migration-native.mjs`).
7. Shutdown, confirm no write to installed `Programs/TheReachScreensaver` or production journey keys.

## Explicitly out of scope here

- Fullscreen takeover without per-session owner authorization.
- Production route promotion or Windows screensaver selection changes.
- Timing-default edits.