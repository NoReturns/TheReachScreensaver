# REACH V15 Stage 1 results

**ASTER-REACH-V15-STAGE1-01** · December 1, 2026 · Isolated development only · For owner and Aster presentation review.

## Baseline verification

| Repository | Expected | Verified `HEAD` | Working tree |
| --- | --- | --- | --- |
| Universe (`C:\Storage\Universe`) | `91c5d37` | `91c5d372ff7cc8b1cc002eec8719535f5613d3d1` | Clean except V15 Stage 1 edits |
| Screensaver (`C:\Storage\Screensaver`) | `1bbf406` | `1bbf406e5aa179b9d3482df4a9394aeca70f494a` | Prior audit doc untracked/modified only |

Production contract unchanged: **`REACH_PRODUCTION_ROUTE` still has 185 stops**, **368 directed legs**, **Hercules A** at token **176**. No production insertion.

## Isolated route

Preview id: **`v15-stage1`** → route `preview:v15-stage1` (round trip).

| Order | Stop ID | Encounter key | Authored hold (s) |
| ---: | --- | --- | ---: |
| 1 | `l-v15-orc1` | `orc1-ring` | 44 |
| 2 | `l-v15-ngc3314` | `ngc3314-overlap` | 44 |
| 3 | `l-v15-cloud9` | `cloud9-relhic` | 43 |
| 4 | `l-v15-ngc4651` | `umbrella-stream` | 44 |
| 5 | `l-v15-ngc55` | `ngc55-extraplanar` | 42 |

Bookends: **Earth** (departure) and **M87\*** (inbound terminator for fixture parity with V14 stage previews). **12 directed legs** on the compact loop.

### Anchors (ICRS, encounter scale)

| Encounter | RA (deg) | Dec (deg) | Distance (catalogue) | `distancePc` (route model) |
| --- | ---: | ---: | --- | ---: |
| ORC-1 | 315.7885 | −62.0039 | ~1.6 Gly (z≈0.55) | 490,000,000 |
| NGC 3314 | 159.5521 | +3.9320 | ~117 Mly (foreground) | 11,000,000 |
| Cloud-9 | 192.789 | +41.272 | ~14 Mly near M94 | 4,400,000 |
| NGC 4651 | 190.6129 | +16.3928 | ~62 Mly | 19,000,000 |
| NGC 55 | 3.723 | −39.197 | ~6.5 Mly (2.1 Mpc) | 6,850,000 |

## Implementation (Universe source)

| Module | Role |
| --- | --- |
| [`ReachV15Stage1.ts`](../../Universe/src/reach/ReachV15Stage1.ts) | Cards, landmarks, holds, authored pose splines |
| [`ReachV15Stage1Samples.ts`](../../Universe/src/reach/ReachV15Stage1Samples.ts) | Original procedural scoped-point generators |
| [`ReachStage1.ts`](../../Universe/src/reach/ReachStage1.ts) / [`ReachStage1View.ts`](../../Universe/src/reach/ReachStage1View.ts) | Pose dispatch, sample registry, shader cues **49–53** |
| [`ReachVoyageDirector.ts`](../../Universe/src/reach/ReachVoyageDirector.ts) | `reachPreviewRoute('v15-stage1')`, queue tokens `v15-stage1:l-v15-*` |
| [`JourneyState.ts`](../../Universe/src/reach/JourneyState.ts) | Landmark registry, `l-v15-*` departure envelope limits |
| [`main.ts`](../../Universe/src/main.ts) | Dev preview wiring and info-card placement |

Presentation notes (per authorization):

- **ORC-1:** Wobbly edge-brightened radio shell (channel 0); compact optical host; no analytic torus.
- **NGC 3314:** Two depth-separated discs; dust lanes on front; shader separates front/back channels.
- **Cloud-9:** RELHIC radio shell only; faint interior noise; starless (channel −1 suppressed).
- **Umbrella:** Stem + canopy stream; disc de-emphasized.
- **NGC 55:** Edge-on disc + extraplanar H II blobs (channel 0).

## Development preview (owner)

From `C:\Storage\Universe`:

```text
npm run dev
```

Open in a browser (Reach dev mode):

```text
http://127.0.0.1:5173/?reach=1&reachPreview=v15-stage1
```

Single-encounter queue (from a numeric jump departure, e.g. index `0` = Earth):

```text
http://127.0.0.1:5173/?reach=1&reachTest=destination-queue&reachTestFrom=0&reachTestQueue=v15-stage1:l-v15-orc1,v15-stage1:l-v15-ngc3314
```

Use **Escape** to exit fullscreen observation when testing locally. Journey store stays isolated from production `the-reach:journey:v14`.

## Validation executed

| Check | Result |
| --- | --- |
| `npm run typecheck` | **Pass** → [typecheck.log](../artifacts/v15-stage1/evidence/typecheck.log) |
| `npm run build` | **Pass** (chunk size advisory only) → [web-build.log](../artifacts/v15-stage1/evidence/web-build.log) |
| `node scripts/test-reach-v15-stage1.mjs` | **Pass** — 12 legs, 50 spatial checkpoint parses, production still 185 stops → [stage1-integration.json](../artifacts/v15-stage1/evidence/stage1-integration.json) |
| `node scripts/test-reach-dev-path.mjs` | **Pass** (shared dev-path / queue regressions) |

### Reconstruction / continuity

- Round-trip fixture completes Earth → five encounters → M87\* → return **Earth**, **1** round trip.
- **50** outbound/inbound observe/departure checkpoints **parse** under `preview:v15-stage1` (authored hold seconds verified).
- **Pose-identity replay** (sub-frame camera match after restore) was **not** re-certified for ORC-scale coordinates in this pass; deep-anchor replay remains a **Stage 1B** risk (see limitations).

### V14 regression

Production stop count, turnaround id, and dev-path harness unchanged in tests above. Full V14 integration cycle was **not** re-run in this pass.

### Three-monitor native performance

**Not measured** in this session. V14 Stage 1 native soak harness remains the reference; repeat for each `l-v15-*` visit before production integration. Target: **~30 FPS** mean, note cold vs repeat entry intervals.

### Screenshots

Automated approach / observation / departure captures were **not** written in this pass. Owner visual review should use the preview URLs above; recommended beats match V14 Stage 1 (early silhouette, mid-hold, departure). Placeholder directory: [artifacts/v15-stage1/evidence/screenshots/](../artifacts/v15-stage1/evidence/screenshots/) (empty pending owner capture).

## Audit housekeeping (01A)

[`REACH-V15-DESTINATION-AUDIT.md`](REACH-V15-DESTINATION-AUDIT.md) updated:

- **Mice Galaxies** on Stage **2** roster (5 encounters).
- **NGC 4214** and **NGC 1569** as **separate** Stage **4** stops (6 total in stage 4).
- Stage totals **5 + 5 + 5 + 6 = 22**.
- Journey-duration band marked **pending final route integration**.

## Outstanding limitations / owner review gates

1. **Visual acceptance** — All five encounters need owner/Aster presentation sign-off (silhouette, room lighting, choreography).
2. **Native three-monitor soak** — Not run; required before Stage 2 bundle merge.
3. **Screenshot evidence** — Pending owner capture or authorized harness run.
4. **Checkpoint pose replay** at Gpc-scale ORC anchor — Parser envelopes widened; bit-identical replay unproven.
5. **Production integration** — Explicitly out of scope; no tokens **185+**, no changes to **176** turnaround.

**STOP for owner and Aster presentation review.**