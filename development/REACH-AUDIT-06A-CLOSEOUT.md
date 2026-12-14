# REACH-AUDIT-06A — Production integration closeout

**December 13, 2026.** Owner visual acceptance passed for the isolated sampler correction (Milky Way → Africa Nebula, 60 s cruise). Production integration, installed refresh, and local checkpoints are complete. No git push.

## Confirmed root cause

Hard `Math.min(r, R × 1.3)` on exponential-disc draws in `GalaxyModel.sample()` piled stellar mass onto a single-radius shell. `GalaxyCloud` projected that shell as a thin artificial galactic rim during Milky Way outbound departure cruise. Layer attribution: `development/reach-audit-06a-r1/layer-attribution.json`.

## Accepted correction

Universe `e198b63`:

- Truncated Gamma(2, h) disc radii via inverse CDF to `1.32R` (`sampleDiscRadius`).
- Truncated Hernquist-style bulge radii (`sampleBulgeRadius`) for elliptical and bulge branches.
- Irregular diffuse disc uses truncated sampling at `1.2R`.
- Removed Sombrero-only rim-spreading workaround in `GalaxyCloud.ts`.

No route, timing, camera, shader, or catalogue changes.

## Statistical validation

`development/reach-audit-06a-r1/stats.mjs` reproduced at closeout. Milky Way legacy shell share ~4.73% → **0.43%**; density L2 0.93 → **0.55**. M31, M83, and Sombrero show similar shell collapse. M87 and Cartwheel unchanged (controls). Full table in `validation.json`.

Determinism: same `Rng` stream and `sample()` call order; only the radius mapping changed.

## Owner visual acceptance

Owner confirmed the artificial rim is fixed on Milky Way → Africa Nebula (tokens 217 → 246), 60 s cruise, native renderer. Supersedes failed automated WebGL capture (`maxRgbSum: 0` on host). Valid boards: `board.mjs` / `media/*-face-board.jpg` (gitignored media).

## Failed automated capture limitations

Stage 04C capture tooling is not wired for this numeric departure path. `run.mjs` WebGL JPEGs on this host are invalid. No new capture tooling was added for closeout.

## Production and installation identities

| Item | Value |
|------|--------|
| Release | **V17.1 Local RC3** |
| Web build ID | `reach-v17.1-local-rc3` |
| Universe | `e198b63141b892ecdc964a0bd5de1ece05cd0ced` |
| Screensaver host | `833dbac` (unchanged native host; RC3 publish) |
| Host product version | `17.1.0-local.3+833dbac.833dbac3e44bb0f4a20f0ba118db2792478fe3b7` |
| Payload manifest SHA-256 | `57FBB42BF83FD7DC85145DFE59FB57081C39D7C2F00BF91E9FEF7ACB5549B9AA` |
| EXE/SCR SHA-256 | `D724EFE7293E12ABA977B86A0178136068C9A6DC6E1BD638277364814489EEAF` |
| Primary bundle | `dist/assets/index-BwqadekG.js` (contains corrected sampler) |

Evidence: `artifacts/v17.1-local-rc3/installation.json` (not in git). Owner settings and journey hashes unchanged across swap (`reach.ini`, `settings.json`, `state.json`). `ResetRequested: false`. RC2 rollback retained (112 files).

Focused checks: Universe `npm run typecheck`, `stats.mjs`, `DeveloperTools/test-local-171.mjs` on staged RC3 package, Destination Planner `-ValidateOnly` (62,500 pairs, 139 preferred revisions).

## Remaining nonblocking items

- Sombrero optical encounter spot check after workaround removal (statistical + owner cruise acceptance suffice for primary defect).
- Elliptical outer tail vs full `density()` for M87 (~1% shell share).
- Sprite ↔ cloud handoff not re-shot in panorama.
- Broad galaxy catalogue exterior review deferred per audit scope.

## Preserved unrelated work

Screensaver Stage 05B checkpoints on `833dbac` unchanged. Untracked `development/v17.1-planner-sort/` not staged.