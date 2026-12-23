# REACH-V18-FINALE-03 — Production integration (candidate)

**Date:** 18 December 2026. Local engineering integration only. Not installed, not pushed.

## Summary

Accepted FINALE-02 R3 is promoted into the ordinary 259-stop production voyage as a **presentation phase** after each completed Earth homecoming (outbound + inbound, Earth arrival observed). It does not add a destination, does not re-trigger on incomplete legs, and resumes the next outbound expedition when the zoom completes.

The preserved R3 candidate tree `artifacts/v18-integration/planner-host-cmb-r3-candidate-261218` is unchanged.

## Voyage lifecycle

1. Outbound and inbound itineraries complete normally.
2. Earth inbound cruise completes → `roundTrips` increments → direction becomes `outbound`.
3. Earth observation/demonstration/dwell completes.
4. If `cosmicScaleFinale.enabled` and `latchRoundTrip < roundTrips`, enter `cosmicScale` phase (director clock).
5. Primary runs accepted R3 camera and composite; panorama carries `finale` seconds.
6. On completion, dispose GPU resources, set `cosmicFinale.latchRoundTrip = roundTrips`, begin ordinary departure.

## Checkpoint semantics

| Field | Meaning |
| --- | --- |
| `phase.kind === 'cosmicScale'` | Mid-finale restore |
| `phase.simulationEpoch` | JD epoch for deterministic sky during finale |
| `cosmicFinale.latchRoundTrip` | Prevents duplicate finales for the same counted round trip |
| Absent `cosmicFinale` on load | Latch defaults to current `roundTrips` (no retroactive finale on RC1 saves) |

## Private-local package

Staged at `artifacts/v18-finale-03-private-local/` after:

```powershell
node DeveloperTools/v18-integration/build-finale-03-private.mjs
```

Includes `NON-DISTRIBUTABLE.txt`, restricted `cmb-journey` assets, and timing bundle with 120 / 20 / 120 s verification defaults.

## Owner testing (isolated)

From `C:\Storage\Screensaver` with a **new** WebView profile (do not point at production journey storage):

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -HostRoot (Resolve-Path artifacts/v18-finale-03-private-local/host) -ValidateOnly
```

For a shortened timing bundle, inject `window.__reachLocalTiming` with `cosmicScaleFinale` durations before launch (planner pattern documented in FINALE-02).

Focused validation:

```powershell
cd C:\Storage\Universe
node scripts/test-reach-cosmic-scale-production.mjs
node scripts/test-reach-production-cycle.mjs
```

## Outstanding

- WMAP written redistribution clearance
- Native fullscreen / endurance certification
- Production pacing approval (120/20/120 is verification timing only)
- Visual regression against preserved R3 host (byte match requires same build pipeline)