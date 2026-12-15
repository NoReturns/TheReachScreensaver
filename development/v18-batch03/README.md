# V18 Expansion Batch 3: 3I/ATLAS

**Status: closed (REACH-V18-BATCH03-02, December 15, 2026).** An isolated V18 expansion candidate, checkpointed
locally in both repositories. Not in the production catalogue or itinerary, not installed. Integration needs separate
authorization.

**Acceptance.** The owner, Quinn, reviewed both treatments and visually accepted **treatment A, "grains"**, for the
immersion of travelling inside the comet's dust trail. The reviewed command was:

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -V18Batch3 atlas3i -Treatment grains -RecipeRevision 1 -ObservationSeconds 600
```

Treatment B, "volume", was rejected and its code removed. The technical evidence is this project's headless
validation (see [VALIDATION.md](VALIDATION.md)). No separate technical review of Batch 3 by Aster is recorded. Native
fullscreen (token 256) and the native-host memory procedure were not run; they remain owner-controlled acceptance
activities, and nothing here certifies the native host.

| File | Contents |
|---|---|
| [SCIENCE.md](SCIENCE.md) | Values, sources with links, how each was verified, and what is measured, derived, estimated, reconstructed or illustrative |
| [IMPLEMENTATION.md](IMPLEMENTATION.md) | Files, reuse, how the coma is drawn, clocks, the closeout consolidation |
| [VALIDATION.md](VALIDATION.md) | Closeout checks on the final build, then the review-gate record |
| [PERFORMANCE.md](PERFORMANCE.md) | GPU time and memory of the final build against Comet 67P, then the review-gate record |

## What the visit shows

Two times are kept apart. **Position:** 3I/ATLAS stands where it is today, beyond 13 au, leaving the Solar System on
its hyperbolic path between Iapetus and Halley's Comet. **Appearance:** a reconstruction of how Hubble saw it on
12 December 2025. It has:
- a dark nucleus with an effective radius of 1.3 km (measured for an assumed albedo of 0.04; its shape is reconstructed);
- three jets wobbling with their measured periods (7.2 hours shown in one minute; the card says "Modelled");
- a dust tail, and the sunward "anti-tail", which this project's dust model explains as trailing dust seen from near
  the orbit plane;
- an illustrative green C2 glow and blue CO+ ion tail.

The sequence goes from large to small, as accepted:
- 0–16 s: the telescope view from 1.5 million km, with the tail and anti-tail.
- 34–58 s: the camera rises above the orbit plane, where the trailing dust opens into a sheet.
- 84–112 s: the inner coma and jets, from 1,600 to 1,100 km out.
- 138–172 s: the nucleus, from 34 to 26 km.
- Then a slow round of every scale until departure. The camera keeps the Sun behind it throughout, so the nucleus
  surface is in full light.

## See it

Run from `C:\Storage\Screensaver`. Each command opens a window with its own new journey and browser profile. The
installed screensaver and its voyage are not used.

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -V18Batch3 atlas3i -RecipeRevision 1 -ObservationSeconds 600
```

- The reviewed command above, with `-Treatment grains`, still works and gives the same build. `grains` is the only value.
- `-ObservationSeconds` takes 240 to 3600 (default 480). The guided sequence takes 172 s; the rest is the slow round.
- `-Inbound` arrives as on the return voyage. `-ValidateOnly` prints the plan and starts nothing.
- `-Fullscreen` uses every monitor with jump token 256 (without `-Inbound` or `-ObservationSeconds`). Only the owner
  should start it; it has not been run.

To rebuild the candidate (about a minute; it refuses if `artifacts/v18-batch03/host` exists):

```powershell
node DeveloperTools/v18-batch03/build.mjs
```

## Evidence, local under `artifacts/v18-batch03/`

- Final build: `host`. Captures `captures/atlas3i-{review,close,pano}-final`, `atlas3i-review-final2` (after the last
  rebuild) and `atlas3i-clip-{wide,inner,nucleus}-final`. Boards `review/board-accepted-vs-final.jpg` and
  `review/close-accepted-vs-final.jpg`.
- Historical comparison, kept apart from the runtime:
  - the accepted review build `host-grains` and captures `atlas3i-*-A`;
  - treatment B's build `old/host-volume` and captures `atlas3i-*-B`;
  - the A-versus-B boards `review/board-A-vs-B.jpg`, `review/close-A-vs-B.jpg` and `review/panoramas.jpg`;
  - tuning history `review/iterations/`.
- Reports: `behaviour-host.json`, `performance-host-*.json`, `final-checks.log`, `review-final.log`.

## Known limitations

- The jets' depth, dust shares and widths, and the nucleus's shape, surface and spin are reconstructions. Only the jets'
  directions on the sky and their wobble periods are measured, by one team, without independent confirmation. The
  authors call the jet 1 and 3 periods likely aliases or harmonics.
- Faint outer dust is enhanced as in processed telescope images; the card says so.
- The camera closes on the inner coma at up to 42% a second, faster than Batch 2's limit. The owner accepted the
  visit with it.
- One long frame (about 45–80 ms headless) when the comet is first drawn. In a voyage this falls during the cruise,
  about 300 s before arrival.
- Each display holds its own copy of the comet: about +80 MB private memory and +50 MB GPU on one display, and +160 MB
  and +110 MB on three, above Comet 67P.
- After 2050 the ephemeris pack ends and the comet keeps its last straight path.
- Two cited values were read only through a summary of the page: Jewitt & Luu's 4,340 km² and SPHEREx's "no jets".
  Neither changes the scene. See [SCIENCE.md](SCIENCE.md).
- The `Coma` module and the small 3I ephemeris JSON are bundled inertly in ordinary builds.
- Not verified: native fullscreen on the owner's monitors (token 256), the native-host memory procedure, and sessions
  longer than about twenty minutes.
