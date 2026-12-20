# Destination Planner repair and package validation

Date: 2026-12-20

## Owner acceptance

On 2026-12-20 the owner accepted the Destination Planner repair and the separation of archived-package
validation from current-source validation, and asked for a local checkpoint. This acceptance does not
record a native fullscreen jump or a visual review of any destination.

## Accepted changes

- `Launch-DestinationJump.ps1` opens the V18 planner by default, including from Run with PowerShell. It
  recognizes the installed V18 Local RC2 SOAK-02 package by its pinned manifest hash.
- Each launch compares the planner host in `artifacts/v18-planner/host` with the current Universe files and
  rebuilds it when they differ. A failed build is reported. An older host is never used instead.
- `test-production-planner.mjs` validates packages built from the current source.
- `test-archived-packages.mjs` validates the kept packages against `archive-pins.json`.

## Validation

- Planner `-ValidateOnly`, `-UiSelfTest` and `-ReviewPlanSelfTest` passed in Windows PowerShell 5.1.
- Headless Edge ran Moon to Earth, a jump to the Saturn rings, and the Comet 67P and Saturn rings recipe
  previews without page errors.
- Current source: 11 of 11 passed ([current-source.json](current-source.json)).
- Archive: 16 of 16 passed ([archived-packages.json](archived-packages.json)). An edited file, altered
  provenance and a missing file in a copy of the archive each failed the expected checks.

The file digests in `archive-pins.json` were first recorded on 2026-12-20. They detect later changes and do
not prove the content at build time. The package digests come from earlier tracked records.

## Remaining validation

1. **Native certification script: not run.** `DeveloperTools/test-reach-v18-stabilization-05-cert.mjs` now
   reads the reports in this folder. Only its syntax was checked after that change. It opens native windows,
   so a run needs the owner's agreement, and `--fullscreen` needs explicit authorization for the session.
   Its package comparisons still refer to the kept December 18 packages and may need the same separation.
2. **Native fullscreen planner jump: not run.** The launch plans and the web bundle were checked separately.
