# Reach voyage timing configuration and developer usage

Development only. This applies to the isolated D-H astronomical development
host and bundle. Installed V17 never reads this configuration and keeps its
existing timing, checkpoint key and reset contract. No profile is approved for
production. [Implementation report](REACH-V17-TIMING-IMPLEMENTATION-01.md) /
[Architecture](REACH-V17-AUDIT-03-TIMING-ARCHITECTURE.md).

## Where timing data lives

| Source | Location | Role |
| --- | --- | --- |
| Packaged defaults | `Universe/src/reach/ReachTimingDefaults.json`, compiled into the bundle | Offline default. Revision `audit03-defaults-1`. Selects `screensaver-power` and `game-example`. |
| External file | `<AstronomicalPilotRoot>\timing-profiles.json` | Optional, data-only replacement. Editing it needs no rebuild, recompile or repackage. |
| Last accepted copy | The isolated `WebView2TimingPilot` profile (`localStorage` key `the-reach:timing:development:config:v1`) | Last-known-valid configuration, used at startup before the external file is read. |
| Route catalogue | `Universe/src/reach/ReachTimingCatalogue.json` | Code-owned. Categories, leg classifications, A-D tables and authored recipes. Not configuration. |

The isolated host serves the external file to the primary display only at
`https://reach-astronomy.example/__reach_timing/config.json` (HTTP 204 when
the file is absent, 413 above 512 KiB). Follower displays never read
configuration or resolve durations; they follow the primary's published pose.

Start from a copy of the packaged defaults:

```powershell
New-Item -ItemType Directory -Force C:\ReachDev\TimingPilot
Copy-Item C:\Storage\Universe\src\reach\ReachTimingDefaults.json C:\ReachDev\TimingPilot\timing-profiles.json
```

## Bundle structure

Units are seconds and kilometres. Unknown fields are rejected.

- `configSchemaVersion` must be `1`. `revision` is an identifier
  (`[A-Za-z0-9._:-]`, at most 96 characters). Change it with every edit; it is
  recorded as provenance in each new checkpoint and diagnostic.
- `selection.screensaver` and `selection.game` choose a profile per mode.
  The screensaver may also select an audit profile.
- `profiles`: `A`-`D` are `{ "mode": "audit", "legacyTable": "A" }` and
  reproduce the historical accepted ranges exactly. Other profiles have
  `mode` (`screensaver` or `game`), `rules` (a rule-set ID) and `travel`.
- `travel`: `curve` (`linear`, `logarithmic` or `power`), `referenceKm`
  `[lo, hi]`, `boundsSeconds` `[min, max]`, `variationFraction` in `[0, 1)`,
  plus `logKneeKm` (logarithmic) or `powerExponent` in `(0, 1]` (power).
- `ruleSets`: `observationSeconds`, `categoryObservationSeconds`,
  optional `categoryOverrides`, `destinationOverrides`, `departureSeconds`
  `{default, moon}`, optional `coincidentDefaultSeconds`,
  `directedLegOverrides`, `sequenceOverrides`, `finaleOverrides`, and the
  fixed policies `flybyPolicy: accepted-control-range` and
  `authoredPolicy: accepted-fixed-duration`.

Overridable fields are `observationSeconds`, `travelSeconds`, `travel` and
`departureSeconds`. Each is resolved independently, from the most specific
match: enabled finale event, authored sequence, directed leg, destination,
category, then profile default. A directed leg is `"from|to"`; the reverse is a
separate entry. Directed entries need `kind` (`local`, `coincident` or
`ordinary`) matching the code-owned route classification, and a non-empty
`reason`. Coincident (exact zero-distance) legs need a fixed `travelSeconds`
or a rule-set `coincidentDefaultSeconds`. Presentation duration never changes
the zero scientific mileage.

### Duration curves

For a frozen scientific chord `d` clamped to `[lo, hi]`, the cruise is
`min + (max - min) * fraction`, then optional variation, then clamped again:

| Curve | Fraction |
| --- | --- |
| Linear | `(d - lo) / (hi - lo)` |
| Logarithmic | `(log1p(d / knee) - log1p(lo / knee)) / (log1p(hi / knee) - log1p(lo / knee))` |
| Bounded power law | `((d / hi)^p - (lo / hi)^p) / (1 - (lo / hi)^p)` |

Duration is scaled directly. There is no speed parameter.

### Variation

Variation multiplies ordinary travel by `1 + amplitude * (2u - 1)`. Windows
use `min + (max - min) * u`. `u` is the first 32 bits (big-endian) of
SHA-256 over the UTF-8 JSON tuple `[1, seed, cycle, identity, direction,
phase] / 2^32`. The leading `1` versions the contract. The journey seed is
saved in the checkpoint; the round-trip count is the cycle. Travel and dwell
use distinct phase names. `screensaver-power` sets travel variation to 0.

### Fixed limits

| Limit | Value |
| --- | --- |
| Cruise (contract 2) | 86,400 s |
| Observation window and dwell (contract 2) | 3,600 s |
| Departure and other phases | 1,000 s |
| Legacy schema 1 checkpoints | 1,000 s, unchanged |
| Reference distances | positive, at most 1e30 km |

Validation rejects unknown selectors, duplicate JSON keys, invalid ranges,
non-finite numbers, unsupported curves, an incorrect or missing exception
classification, a missing coincident rule, ambiguous enabled finale events,
unknown recipes or revisions, and unresolved legacy tables. The error names
the first offending path, for example
`Invalid timing configuration at ruleSets.expedition.directedLegOverrides.earth|iss (unknown leg or incorrect classification)`.

### Authored demonstrations and dwell

Authored demonstrations (137 spatial encounters, the Alpha Centauri binary
cinematic and the Sagittarius A* sequence) always play once at their recipe
duration, cue positions and speed. The observation window is a budget that
includes the demonstration. Post-demonstration dwell is
`max(0, budget - demonstration)` and only runs for a recipe in the
code-owned approved-endpoint registry. That registry is empty: every authored
visit is sequence-only until Audit 04 approves an endpoint. Configuration
cannot approve an endpoint. `dwellPolicy: sequence-only` can still force
sequence-only behavior for an approved recipe.

## Reload behavior

1. At startup the primary applies the last accepted copy, then reads the
   external file before the voyage starts.
2. While running it re-reads the file every 2 seconds. An unchanged file is
   ignored. `__reachTiming.reload()` forces an immediate read.
3. A candidate is validated completely before replacing the active bundle.
   An invalid file leaves the last valid bundle active and reports the error.
4. An accepted bundle applies only to phases entered afterwards. The active
   phase keeps its resolved duration, elapsed time and provenance. A change
   during a departure applies at the next cruise; during a demonstration, at
   its dwell.
5. Removing the file keeps the last accepted bundle. To return to the
   packaged defaults, copy them back as above (with a new revision) or use a
   fresh profile root.

## Validate and inspect without playback

From `C:\Storage\Screensaver`. These commands load only the resolver; they
launch neither a host nor a renderer.

Validate an external file exactly as the primary would:

```powershell
node DeveloperTools/inspect-reach-timing.mjs --config C:\ReachDev\TimingPilot\timing-profiles.json
```

Inspect one directed leg: cruise with its matched rule, rationale and
variation range, the origin departure, and the arrival observation budget,
authored demonstration and remaining dwell:

```powershell
node DeveloperTools/inspect-reach-timing.mjs --leg 'galaxy:g0|sgra' --profile default --profile screensaver-log --profile D
```

Compare full D-H round-trip budgets (low / midpoint / high) without
traversal:

```powershell
node DeveloperTools/inspect-reach-timing.mjs --route --profile screensaver-power --profile screensaver-log --profile A --profile D
node DeveloperTools/inspect-reach-timing.mjs --mode game --route
```

Add `--config <file>` to any command to evaluate an edited file. Verify that
the shipped route catalogue still regenerates from the accepted inventory:

```powershell
node DeveloperTools/build-reach-timing-catalogue.mjs --check
```

## Build and launch the isolated timing pilot

```powershell
dotnet build .\TheReachScreensaver.csproj -o .\artifacts\v17-timing-implementation\host
node DeveloperTools/build-reach-timing-bundle.mjs artifacts/v17-timing-implementation/host
```

Windowed launch with the bundle's selected screensaver profile:

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -AstronomicalPilotHost .\artifacts\v17-timing-implementation\host\TheReachScreensaver.exe -AstronomicalPilotRoot C:\ReachDev\TimingPilot -TimingProfile default
```

- `-TimingProfile <id>` selects a profile explicitly, for example
  `screensaver-log` or `D`. `default` uses the bundle's `selection`.
- `-TimingMode game` selects the game mode; the game profile is an
  architectural example only.
- `-StagedToken <0-249> [-Inbound]` starts at a destination and needs a fresh
  profile root. Add `-TimingArrival` to seek through departure and cruise and
  open directly on the arrival observation.
- `-ResetTimingJourney` schedules a reset of the timing journey for that
  mode only; the next launch acknowledges it after a fresh checkpoint.
  It cannot be combined with a jump.
- `-Fullscreen` is a native fullscreen session and requires the owner's
  explicit authorization under the development testing policy.

The timing pilot writes only `<root>\WebView2TimingPilot`, `<root>\TimingPilot`
logs and mode-specific `pending-timing-reset-*.txt` markers. Its checkpoints
use `the-reach:journey:development:v17-timing:v10:reach-comoving-chord-v1`
(game: `...v17-timing-game...`). Writing schema 2 to the installed V17 key is
refused in code.

## In-page diagnostics (primary display)

| Call | Result |
| --- | --- |
| `__reachTiming.inspect()` | Profile, revision, last validation error, current phase clock, saved timing provenance and the full resolution (matched rule, reason, recipe). |
| `__reachTiming.reload()` | Read and validate the external file now. Returns the status. |
| `__reachTiming.seekNext()` | Advance simulated time to the next phase boundary and return the checkpoint. Use it to reach arrivals, demonstrations and dwell boundaries without waiting in real time. |

Accepted and rejected revisions are also logged to the console as
`Reach timing accepted` and `Reach timing configuration rejected`.
