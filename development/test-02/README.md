# TEST-02: legacy regression closeout

December 21, 2026. Screensaver `ce65a69` plus this commit; Universe `5573361`, unchanged. No product code was changed.

**All six tests pass and stay in service.** None failed because of a product fault that it was written to catch. One new
product finding came out of the review: [RECIPE-01](#recipe-01-v18-shows-the-older-recipe-revisions).

## Why they failed

Each test was run against archived Universe trees on either side of every suspected change (13 trees).

| Test | First bad commit | Cause | Kind |
|---|---|---|---|
| `test-reach-stage04a` | `65128e6` (V17.1 Local RC1) | Accepted endpoints may hold only on the local production route. The test used the development timing route. | Test setup |
| `test-reach-stage04b-3` | `65128e6`; two of its batches also `753cc19` (FINALE-04) | Same. In batches 04c-12 and 04c-15 it also expected the voyage to turn round at Hercules A; expeditions are now one-way and go straight to Earth. | Setup, accepted change |
| `test-reach-recipes` | `65128e6`, then `a02384d` (V17.1 camera alignment) | Same setup cause; the accepted alignment turns the camera on leaving; the timing files gained the accepted finale, Earth return and coincident-leg default (`753cc19`, `68665fc`). | Setup, accepted changes |
| `test-reach-stage04b-1` | later 04B/04C batches | It expected 161 recipe revisions; 280 are registered. Its forged-checkpoint case used the Boomerang, which gained a real motion revision in 04C-20. | Outdated expectation |
| `test-reach-stage04b-2` | later 04B/04C batches | The same count. | Outdated expectation |
| `test-reach-timing-headless` | none | It served a bundle built on December 9 against today's timing file. It passes unchanged on a current bundle. | Stale input |

## Reference data

Only one reference changed, and only where the accepted alignment changed it. For the six director walks:

- `3b946ea`, `88f6971`, `fb6fb7b`, `28fa0b4` and `970076d` give identical output. `a02384d`, the alignment commit, is the first
  to differ, and `a02384d`, `b54d14f`, `19541c2`, `68665fc` and `5573361` are identical to each other.
- The only differing field is camera orientation, in the three departure samples. Positions, body turns, clocks, every
  earlier sample, all 137 pose paths and the two executable sequences still match the December 10 reference.

So `recipe-golden-3b946ea.json` stays in force, and `recipe-golden-departure-a02384d.json` supplies the departure
orientations alone. Acceptance: [camera alignment](../REACH-V17.1-JOURNEY-CAMERA-ALIGNMENT.md) (owner and Aster, December 13).

## What changed in the tests

- **Route:** the 04a, 04b and recipe tests use `local:v17-1`, the route production uses. The recipe test now also checks
  that the development route refuses those endpoints, a rule that had no test.
- **Count replaced by an exact list:** 04b-1 and 04b-2 compare every registered revision by name. A missing, extra or
  renamed revision fails; a count could not tell.
- **Forged checkpoints:** three forgeries (Sagittarius A* @1 and @2, Boomerang @1) instead of one, each with an unforged control.
- **Timing files:** the December 10 files plus the named accepted additions. Any other difference fails.
- **Hercules A:** the direct return to Earth, its checkpoint and its odometer. The older turnaround still applies to
  journeys already heading home and is covered by `test-reach-legacy-inbound-journey.mjs`.
- **Headless timing:** builds the current bundle into a temporary folder, so it cannot test an old one.

## Results

- The six tests pass, and so do `04a-r`, timing, alignment and pinned production recipes. All 27 batches of `test-reach-stage04b-3` pass
  (it runs one by default: `node DeveloperTools/test-reach-stage04b-3.mjs <out.json> 04c-12`).
- Faults put into a scratch copy are caught: the route rule removed, the finale shortened by 100 s, the
  subject-clock check loosened, and the pre-alignment tree against the new reference.

## Relevance to V18, and retirement

All six cover code that V18 ships: recipe selection and restore, endpoint rules, checkpoint validation, the panorama contract, live
timing reload. They run the 250-stop V17 build of it, though. The V18 switches are covered by the 259-stop cycle and
`test-reach-pinned-production-recipes.mjs`. **None of the six should be retired.**

Recommended for retirement, with the owner's agreement; none was touched:

| Test | Reason |
|---|---|
| `test-reach-cosmic-scale-lifecycle.mjs` | Runs the finale flow that FINALE-04 replaced. Retire together with that flow. |
| `test-integration-stage03c-recovery.mjs`, `test-near-earth-placement.mjs`, Universe `test-reach-lens-pilot.mjs` | Need archived bundles or fixtures of finished stages. |
| `test-reach-v18-migration-native.mjs` | Has never completed; the headless migration tests cover the same ground. |

Universe `test-reach-cinematic.mjs` (TEST-07) should stay: it records a real change, less sky movement in long cruises.

## RECIPE-01: V18 shows the older recipe revisions

**Repaired on December 21, 2026 (owner decision), Universe `98678d3`; first shipped in RC4.** New visits now use the V17.1 revisions
in all 138 encounters; Boötes keeps @3. The audit passes and [recipe-selection.json](recipe-selection.json) shows the repaired state.
`test-recipe-01-journeys.mjs`: 15 synthetic RC3 saves continue on the repaired code at the revision they began with, and 15 saves from
the repaired code continue on RC3. The record of the defect follows.

**Defect against the recorded policy. Present in RC1, RC2 and RC3. Not repaired: it changes what is on screen, so it is the
owner's decision.**

- V17.1 Local RC3 showed the accepted Remediation 04 revisions: after an encounter's opening sequence, the camera or the
  subject kept moving until departure.
- V18 selects **revision 1 for 138 of those 139 encounters**. The opening sequence plays, then camera and subject hold still for
  the rest of the visit: 4.3 to 9.4 minutes in the sampled draw, median 7.3. Only the Boötes Void kept a moving revision.
- Measured with the real director through a whole observation: Alpha Centauri turned the camera 89 degrees in V17.1 and 0 in V18;
  Sagittarius A* 69 and 0; SS 433 49 and 0; Comet 67P's nucleus turned 573 degrees and 0. The Double Pulsar's subject clock ran for
  470 s and does not run in V18.
- **Cause:** the V18 build takes new visits from the `accepted` channel, which holds revision 1 plus a short list of V18
  promotions (`19541c2`, `327cbb2`). The V17.1 set lives in `candidate-04c-25` and was never carried over.
- **Policy:** [PRODUCTION-RECIPE-POLICY.md](../v18-stabilization-02/PRODUCTION-RECIPE-POLICY.md) says V17.1 encounters stay on their
  Remediation 04 revisions and new visits must not be silently downgraded. Its mapping names the higher revision
  for 132 of the 138; the other six are galaxies it lists without an identifier.
- **Why nothing caught it:** `test-local-171` checks "139 preferred recipes" on a build without the V18 switches. The V18 planner
  uses the same selection as production, so reviews there showed the still version too.
- The shipped RC3 script contains the same selection code. The recorder does not log recipe revisions, so the soak neither shows nor excludes it.
- **Repeat:** `node development/test-02/audit-v18-recipe-selection.mjs` lists every case and exits 1 while any remains.
  Result: [recipe-selection.json](recipe-selection.json).

**Repair, if approved:** give the V18 production list the 138 V17.1 revisions, keep the four photospheres, Boötes @3 and the V18
additions, and turn the audit into a passing test. The revisions are already in the build and already accepted, and
journeys saved on revision 1 still restore. It would need a new release candidate, the 259-stop cycle and another overnight soak,
because RC3's soak measured the still version.
