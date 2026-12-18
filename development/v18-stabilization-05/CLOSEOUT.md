# REACH-V18-STABILIZATION-05 — Native runtime certification

**Status:** Partial certification complete — owner-authorized fullscreen panorama and risk-destination passes; windowed suite and endurance block outstanding  
**Date:** 2026-12-18

## Baseline

| Repo | HEAD |
|------|------|
| Screensaver | `aa467f8d05f0301120d925666ca44bea38de45ff` |
| Universe | `327cbb2d86ef35cc24d381eb2f3174624fc468f4` |
| Candidate | `artifacts/v18-production-candidate/` |
| Build id | `reach-v18-production-candidate-stabilization-04` |

STABILIZATION-04 owner-accepted digests are preserved in [preserved-stabilization-04-packages.json](preserved-stabilization-04-packages.json). Staged trees were refreshed at reconcile for current HEADs; new digests are in [provenance-reconciliation.json](provenance-reconciliation.json).

## Native results (owner-authorized fullscreen)

| Check | Verdict | Evidence |
|-------|---------|----------|
| Production `/s` panorama init (3 displays) | **pass** | [native-certification-receipt.json](native-certification-receipt.json) |
| Cross-display cadence (15 s sample) | **pass** | ~30 fps all displays; sequence delta ≤ 3 |
| Production journey key on fresh profile | **pass** | `the-reach:journey:v17` only |
| Staged risk destination jumps (9/10 first pass) | **pass** after Sirius retry | tokens 6, 251–258, 28, 174, 256; profile isolation (no journey keys) |
| Sirius A (token 52) | **pass** (retry) | [retry-sirius-jump.mjs](retry-sirius-jump.mjs); harness path fix for `:` in id |
| Process / WebView2 disposal | **pass** | `panorama-session/native-exit.jsonl` |
| Synthetic production-route migration | **pass** | [production-route-migration.json](../v18-stabilization-03/production-route-migration.json) |
| Planner / payload integrity | **pass** | [planner-validation.json](planner-validation.json) |

### Not run this session

| Check | Status |
|-------|--------|
| Windowed startup / persistence / native Halley migration | skipped (`--skip-windowed` for authorized fullscreen batch) |
| Mouse / keyboard native exit | not instrumented |
| 30–60 minute endurance | not scheduled |
| Cruise→arrival→observation→departure timing on production defaults | short 8 s cruise jumps only; cards often still blank at 12 s poll |

## Performance ([performance-summary.json](performance-summary.json))

Mixed-DPI panorama: 3840×2160 | 2560×1440 (primary) | 1920×1080. ~5 minutes instrumented including 10 staged jumps. System available RAM ~41–44 GB; GPU used ~1.5–3.5 GB; no paging pressure observed. Reach private memory p50 ~86 MB (spikes during transitions).

## Confirmed defects / harness fixes (local, for review)

1. **Cert harness:** destination work roots must not use `:` from star ids (fixed in `DeveloperTools/test-reach-v18-stabilization-05-cert.mjs`).
2. **Cert harness:** migration case must read JSON artifact, not script stdout (fixed).
3. **Observation:** staged jumps with 8 s cruise + 12 s poll do not reliably surface destination card titles — functional routing OK; not a render defect by this evidence alone.

No production-route or timing-default code changes in this closeout.

## Remaining certification before visual refinement

1. Complete windowed native suite (startup, persistence, WebView2 Halley migration) without `--skip-windowed`.
2. Owner-present **mouse and keyboard** fullscreen exit on production host.
3. **Bounded 30–60 min** endurance on production `/s` with memory sampler and transition loop.
4. Production-timing **phase transitions** on priority destinations (planner with default cruise/observation, not dev-route overrides).

## Readiness assessment

**Technical:** Staged V18 production candidate is **qualified for owner visual refinement** on native WebView2 fullscreen panorama, planner integrity, and risk-destination staging, subject to completing windowed migration replay, input exit, and endurance items above.

**Artistic:** Out of scope for STABILIZATION-05.

## Commands

```powershell
# Full cert (windowed + fullscreen; fullscreen needs authorization)
$env:REACH_FULLSCREEN_AUTHORIZED = '1'
node C:\Storage\Screensaver\DeveloperTools\test-reach-v18-stabilization-05-cert.mjs --fullscreen

# Fullscreen-only continuation
$env:REACH_FULLSCREEN_AUTHORIZED = '1'
node C:\Storage\Screensaver\DeveloperTools\test-reach-v18-stabilization-05-cert.mjs --fullscreen --skip-windowed
```

No installation, no production journey mutation, no remote push, no artifact deletion.