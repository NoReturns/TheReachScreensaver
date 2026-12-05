# Reach V17 production integration plan

Date: 2026-12-04. Prepared under directive ASTER-REACH-V17-CONSOLIDATION-01.

**Status: plan only. Nothing here has been applied.** Integration needs a separate go-ahead from the owner and Aster.

Source to integrate: `artifacts/v17-consolidation/Universe`, on base revisions Universe 98af9e6 and Screensaver 897b866. See the [consolidation results](REACH-V17-CONSOLIDATION-RESULTS.md).

## Target

| Item | V16 today | V17 |
| --- | --- | --- |
| Unique destinations | 230 | 250 |
| Directed legs per round trip | 458 | 498 |
| Permanent jump tokens | 0 to 229 | 0 to 249. Tokens 0 to 229 do not change. |
| Turnaround | Hercules A, token 176 | The same |
| Last stop before the turnaround | Hoag's Object | The same |
| Journey key | `the-reach:journey:v16` | `the-reach:journey:v17` |
| Outbound order, SHA-256 | `aa48b1251629dba4859617c84934854ccf42037cf2b5ba69c92bf947728be5a5` | `e55c24836eb2e7638265959c0e03d06ddc210f9185ec3cb611cda0dc322f7e42` |
| Token list, SHA-256 | `f8dbb4b82982d7a707558a040ce08f7146a455c1fb15f90357f6a4a6866396ba` | `f53333bd8f493fcf8bd46768a006104404a51371e159613f95ea26c6be81f265` |

The V17 checksums come from `tools/route-plan.mjs`, which combines the V16 release with the approved insertion list. No V17 production route existed when they were made. They are therefore an independent reference: if the integrated route gives other values, correct the route, not the checksum. The full order and token list are in `artifacts/v17-consolidation/evidence/v17-route-plan.json`.

**What the owner will notice:** V17 starts a new journey at Earth with the distance counter at zero, as every version since V9 has. The V16 journey stays stored, unchanged, under its own key.

## New destinations and tokens

Tokens follow outbound order, as in V16. "After" and "Before" are the neighbours in the outbound direction. The V16 stops keep their relative order.

| Token | Destination | Id | Position | After | Before |
| ---: | --- | --- | ---: | --- | --- |
| 230 | Comet 67P | `comet-67p` | 20 | `callisto` | `saturn` |
| 231 | Arrokoth | `arrokoth` | 43 | `newhorizons` | `eris` |
| 232 | Luhman 16 | `l-v17-luhman16` | 52 | `star:c80155` | `star:c108500` |
| 233 | HR 8799 | `l-v17-hr8799` | 62 | `star:c19796` | `l-v16-mira` |
| 234 | GW Orionis | `l-v17-gworionis` | 66 | `l-v16-red-rectangle` | `l-pleiades` |
| 235 | Barnard 68 | `l-v17-barnard68` | 69 | `star:c25822` | `star:c73646` |
| 236 | PDS 70 | `l-v17-pds70` | 71 | `star:c73646` | `l-v16-double-pulsar` |
| 237 | WASP-121 b | `l-v17-wasp121` | 73 | `l-v16-double-pulsar` | `l-helix` |
| 238 | HH 211 | `l-v17-hh211` | 80 | `l-m42` | `star:c92866` |
| 239 | Radcliffe Wave | `l-v17-radcliffe` | 82 | `star:c92866` | `l-v16-spaghetti` |
| 240 | Epsilon Aurigae | `l-v17-epsaur` | 84 | `l-v16-spaghetti` | `l-lich` |
| 241 | WR 140 | `l-v17-wr140` | 97 | `cygx1` | `l-v16-ck-vul` |
| 242 | Pa 30 / SN 1181 | `l-v17-pa30` | 99 | `l-v16-ck-vul` | `l-v838-echo` |
| 243 | LL Pegasi | `l-v17-llpegasi` | 104 | `l-carina` | `l-casa` |
| 244 | SS 433 / W50 | `l-v17-ss433` | 106 | `l-casa` | `l-omegacen` |
| 245 | Galactic Centre Radio Arc | `l-v17-radioarc` | 109 | `sgra` | `l-v13-fermi` |
| 246 | Africa Nebula | `l-v17-africa` | 112 | `l-sgr-stream` | `galaxy:g0` |
| 247 | 3C 75 | `l-v17-threec75` | 205 | `l-v14-ngc1275` | `galaxy:g56` |
| 248 | Slug Nebula | `l-v17-slug` | 217 | `l-v16-dragon-arc` | `l-v15-rbh1` |
| 249 | SDSS J1531+3414 | `l-v17-j1531` | 229 | `galaxy:g57` | `l-v14-3c273` |

No two new stops are adjacent. Projected round trip: 133,591 s minimum, 290,084 s midpoint (80 h 34 min 44 s), 446,577 s maximum. The longest leg is unchanged at 1.134e23 km.

## Changes in Universe

1. **Route** (`src/reach/ReachVoyageDirector.ts`)
   - Freeze today's production route as `REACH_V16_ROUTE` with version 16.
   - Add a `v17Insertions` map keyed by the "After" column, and build `REACH_PRODUCTION_ROUTE` from `REACH_V16_ROUTE`.
   - Key it to the V16 order, not V15. Five new stops directly follow a V16 addition, and five share their place with one. The V15 map cannot express that order.
   - Append the 20 stops to `REACH_DESTINATION_JUMP_STOPS` after the V16 block.
2. **Version and key** (`src/reach/JourneyState.ts`)
   - Set `REACH_ITINERARY_VERSION` to 17. Add `REACH_V16_JOURNEY_KEY` and point `REACH_JOURNEY_KEY` at `the-reach:journey:v17`.
   - The existing rule for V9 and later then rejects V16 saves as V17 journeys and leaves them in place.
3. **Distance counter.** Keep the foundation correction already in 98af9e6. The saved total is limited by `(round trips + 1) x 2 x stops x 1e25` km, so it scales to 250 stops by itself. Do not restore the old 1e25 km limit.
4. **Slug Nebula save limits**
   - Keep `l-v17-slug` in the list that allows coordinates to 2e23 km. The production route already has that limit because of J0313.
   - The limit on departure offsets can stay at 1e21 km. At production departure timing the Slug reaches 1.43e20 km, or 14% of it. The next largest is 3C 75 at 3.6%. No new exception like 3C 236's is needed.
5. **Arrokoth and 67P**
   - Move both records from `ReachV17Stage3.ts` into `SOLAR_SYSTEM` in `src/data/solarSystem.ts`, beside Halley and before the spacecraft.
   - Remove the code in `main.ts` that adds them at start-up for previews. Without the move, the replay script and the jump registry, which do not load `main.ts`, would not find them.
   - Check that the catalogue holds each of them only once, and that Halley, New Horizons and Eris are unchanged.
6. **Card text** (`src/ui/UI.ts`). V17 cards say "Developer preview". Change that line to "Illustrative encounter", as on V16 cards. The distance, time, scale, observed, reconstructed and artistic rows stay.
7. **Consolidation fixes.** Carry over the sky-angle correction (`ReachStage1.ts`) and the restoration fix (`BodyRenderer.ts`, `IrregularBody.ts`).
8. **Notices.** Add a V17 section to `NOTICE.md` and update the counts in `README.md`.

## Changes in Screensaver

1. **Reset** (`Persistence/JourneyReset.cs`). Set `ItineraryVersion` to 17, `CheckpointKey` to `the-reach:journey:v17` and `MarkerName` to `pending-journey-reset-v17.txt`.
2. **Reset self-test** (`Persistence/JourneyResetSelfTest.cs`)
   - Change the fixture version, the two text replacements that search for 16, the marker name and the "fresh V16 itinerary" message.
   - Add V16 as a retained checkpoint and a retained marker, next to V9 to V15. It must stay byte-identical through a reset.
3. **Developer tools**
   - `Launch-DestinationJump.ps1` already looks for a V17 package with 250 stops in `artifacts/v17-integration/stage`. Only its README text changes.
   - `test-destination-jumps.mjs`: expect 250. Replace the checks that V17 stages are empty, and add tokens 230 to 249.
   - `native/test-native.mjs`: the default key becomes v17.
4. **Package.** Build the package in `artifacts/v17-integration/stage`, generate `DESTINATION-JUMPS.json` with `list-destination-jumps.mjs`, then write and check `PAYLOAD-SHA256.json` with `release/package-manifest.py`. The EXE and SCR must be identical.
5. **Documents.** Update `README.md`, `DeveloperTools/README.md` and `packaging/ATTRIBUTION.md`.

## Tests to update and run

| Step | Expected |
| --- | --- |
| `scripts/reach-production-release.json` | Version 17, the v17 key, 250, 498, turnaround token 176, and the two checksums above |
| `test-reach-production-cycle.mjs` | Add the four V17 modules to `landmarkModules`, and V16 to the list of older journeys that must be rejected |
| Full replay, once, on the final source | 498 legs. I predict 2,573 restorations and 1,876 scene restorations: the V16 counts plus 12 per new stop (6 moments in each direction). Investigate any other number before recording it. |
| `test-reach-info-card.mjs` | 250 distances. Add the V17 phrases that qualify a distance, such as "(adopted)". |
| Host | Build, display fixtures, checkpoint validation, and the reset rehearsal in a disposable profile |
| Jump registry | All 250 tokens resolve. Tokens 0 to 229 match the V16 registry. |
| Native, staged package | Jumps to several V17 tokens including 230, 231, 246 and 248. Restart inside Arrokoth and 67P. Check the key written in a disposable profile. |
| Bundle | No capture or test hooks in the production build |

Run the desktop check immediately before every native session.

## Order of work

1. Copy both base revisions to a new `artifacts/v17-integration/` folder. Keep the five existing V17 folders as they are.
2. Apply the Universe changes. Check the order, tokens and checksums first, then typecheck and run the focused tests.
3. Apply the host changes. Build, and run the self-tests with disposable profiles.
4. Run the full 250-destination replay once.
5. Assemble the package and run the native checks.
6. Produce the complete visual review of the 250 destinations.
7. Stop for owner and Aster review.

Writing to the two repositories, installing V17, and backing up the V16 installation and its journey are later steps. Each needs its own approval. Only the owner pushes.

## Open points

1. **Africa Nebula GPU load.** It uses about 90% of the owner's graphics card at its closest. Decide whether that is acceptable before release. The figures are in the consolidation results.
2. **Long cruises.** Previews use 2 to 120 second cruises and production uses 4 to 15 minutes. The deterministic check covers the real neighbours at production timing. It has not been watched on screen.
3. **Radcliffe Wave.** It fades in over the last 8 seconds of cruise whatever the cruise length. Watch this once on the production route from both neighbours.
