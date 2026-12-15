# 3I/ATLAS: validation, V18 Batch 3

All checks are headless, against the real Universe modules or the built candidates in a disposable Edge profile.
No native fullscreen session was run: that needs the owner's authorization. Nothing was installed, and no Windows
setting, owner journey or production profile was touched.

## Closeout, final build (REACH-V18-BATCH03-02, December 15, 2026)

Against the consolidated single-treatment source and its build `artifacts/v18-batch03/host`:

| Check | Result |
|---|---|
| Captures against the accepted treatment A, seven review moments, four close-ups, two panoramas (`review.sh`) | same picture: at most 0.15% of pixels differ by more than 8 of 255, mean difference ≤ 0.05 (star and sprite sampling noise); boards `review/board-accepted-vs-final.jpg`, `review/close-accepted-vs-final.jpg` |
| Dust morphology, immersion, nucleus, jets, lighting, camera | unchanged; identical stations, round, exposure, brightening and clock in the source; same frames |
| Focused checks (`validate.mjs`) | 20 of 20 pass, including a new check that nothing of treatment B remains and that the close-swarm fade (10–28 px) and 260,000 swarms are in place |
| Batch 1 (`v18-batch01/validate.mjs`) and Batch 2 (`v18-batch02/validate.mjs`) | 27 of 27 and 30 of 30 pass |
| Ordinary build (`v18-batch01/checkpoints.mjs`, committed Universe against the final tree) | 250 stops in the same order; 497 visits and 5,263 checkpoints identical; 269 departures restored |
| Restart and departure (`behave.mjs host`) | resumes 0.22 s on, camera 0.10° off; no backwards clock step at arrival, observation or departure (largest step 0.034 s); departure restart resumes in departure |
| Three displays | same clock (832 s), direction and composition shift on all three; no seam in the panoramas |
| GPU resources (`disposal.mjs host`) | 18 buffers (16.9 MB), 2 textures, 1 framebuffer during the visit; all given back 150 s into the next cruise (one cached program stays); 0 page errors |
| Bounded overdraw | GPU 12.3–12.5 ms median at 1080p in the inner coma (see [PERFORMANCE.md](PERFORMANCE.md)) |
| Roster, route, recipes | 257 stops, token 256 is 3I/ATLAS, iapetus > atlas3i > halley, recipe `atlas3i@1` candidate, 286 existing revisions unchanged |
| Planner (`-ValidateOnly`) | the accepted command resolves to `artifacts/v18-batch03/host`, recipe `atlas3i@1`, revision `v18-batch3-atlas3i-grains-600`, 600 s observation; without `-Treatment` the same build (revision without `-grains`); `-Treatment volume` is refused; fullscreen uses `--reach-dev-route 1 256 12 /s` (not launched); Batch 2 resolves as before |
| Universe typecheck | clean |
| Installed V17.1 RC3 | 111 files match `PAYLOAD-SHA256.json` (read-only); Windows screensaver selection still the installed `.scr` |

None of this is native-host certification: native fullscreen on the owner's monitors (including token 256) and the
native-host memory procedure remain owner-controlled and were not run.

The sections below are the review-gate record (REACH-V18-BATCH03-01), when both treatments were still built.

## Focused checks at the review gate

19 checks, both treatments where they differ. All passed on the review-gate source (`artifacts/v18-batch03/final-run.log`).

| Check | Result |
|---|---|
| Nucleus is one closed solid facing outward | 619,520 triangles, 309,762 vertices |
| Nucleus size | semi-axes 1.96, 1.03, 1.12 km; radius of equal volume 1.25 km (published 1.3 ± 0.2); ratio 1.90 |
| Pack against the JPL reference track | agrees to under 0.1 m over a month; no position before 2020 or after 2050 |
| Batch 2 pack kept | 51 tracks and 85,125,792 bytes byte-identical; only SPK 1004083 added |
| Epoch geometry from the pack | 2.084 au from the Sun, 1.819 au from Earth, phase 28.2° on 12 Dec 2025 |
| Straight path renewed on the day | within 387 km over a day and a half (one line kept a year would be 9.4 million km off) |
| Jets and clock | periods 2.911, 7.20, 4.299 h; 7.2 h in one minute as the card says; every jet stays on the sunlit side |
| Dust model against Hubble | 5,596 km² within 10,000 km from Earth (Jewitt & Luu: ~4,340 km², other date); 94% of grains away from the Sun |
| Exposure | rises smoothly with distance, no step over 3% per 1% of distance; the card states the treatment's base (24 A, 12 B) |
| Determinism | state and camera depend only on the clock, also before arrival and after a fresh module load |
| Camera clearance and smoothness | ≥ 26 km from the centre (13 half-lengths); turns ≤ 7.4°/s; starts from rest; closes ≤ 42% a second (at 71 s) |
| Framing | the nucleus stays in the picture and clear of the card after the opening |
| Lighting | A phase 25–110° (mean 66°, lit side); B phase 111–176° (mean 150°, toward the Sun, on purpose) |
| Departure at any moment | pulls straight back, ≥ 13 half-lengths from the nucleus |
| Roster | 250 ordinary, 256 Batch 2, 257 Batch 3; earlier tokens unchanged; token 256 is 3I/ATLAS |
| Flown order | iapetus > atlas3i > halley, nothing else moves; legs 16.85 and 23.14 au (direct 39.25) |
| Recipes | 286 existing revisions unchanged; atlas3i revision 1 is a candidate |
| Isolation | no trace of the comet in the ordinary or Batch 2 builds; `vite.config.ts` untouched |
| Card | brief; one motion entry, "Modelled; a 7.2-hour wobble in one minute" |

The camera closes faster than Batch 2's 20% a second limit, because this visit crosses six powers of ten in distance
(1.5 million km to 26 km). The fastest closing, 42% a second, is at 71 s on the way from the wide views to the inner
coma. It is the one threshold set differently from Batch 2; the owner should judge it on screen.

## Found and fixed by these checks

- **Reference track centre.** The 3I track was written heliocentric but marked barycentric, as Batch 2's tracks are.
  The fallback position (used only without the pack) would have been ~755,000 km off. `ephemeris.py` now writes
  barycentric states; the pack and the epoch geometry are unchanged.
- **Jet 2 dipped into the night side.** With the 35° depth tilt its ±20° wobble went 13° past the terminator. The
  tilt, a reconstruction, is now 55° for jet 2, the least that keeps the whole wobble 5° into sunlight. The measured
  position angle is unchanged.
- **Path curvature in a code comment** was understated (30 km a day); it is about 110 km a day at 14 au.

## In the running application: `behave.mjs`, `disposal.mjs`

Both final builds, one held subject, three displays. A was re-run after its performance fix.

| Check | grains (A) | volume (B) |
|---|---|---|
| Arrival, observation start, departure: clock never steps back | yes | yes |
| Largest clock step between frames | 0.03 s | 0.04 s |
| Frames without a clock | 0 | 0 |
| Restart during observation | resumes 0.21 s on, camera 0.09° off | resumes 0.19 s on, camera 0.04° off |
| Restart during departure | resumes in departure, 0.19 s on | same |
| Three displays at one held moment | same clock, direction and composition shift | same |
| After departure | cruise, no subject | same |
| Preparation | requested about 300 s before arrival, during the cruise; worker 304 ms, program 10 ms | 284 ms, 42 ms |
| GPU objects during the visit | 18 buffers (16.9 MB), 2 textures, 1 framebuffer | 8 buffers (12.4 MB), 5 textures (three 96³ grids), 1 framebuffer |
| 150 s into the next cruise | all given back (one cached program stays) | same |
| Page errors | 0 | 0 |

The comet's lifecycle reach was first 2 million km (the faint tails), which kept it prepared for most of the next
leg. It is now the bright coma, 200,000 km (`skins.ts`): prepared while that radius would span more than 1.2 pixels,
released below 0.6. Release was confirmed: held 6 s into the next cruise, gone by 66 s. Earlier records that gave
2 million km are superseded.

## Existing work

- **Ordinary build** (`v18-batch01/checkpoints.mjs`, committed Universe tree against the final working tree, flag off): 250
  stops in the same order; 497 visits and 5,263 saved checkpoints identical; 269 departures restored with a continued
  clock in both.
- **Batch 1 and Batch 2** (`v18-batch02/validate.mjs` on the working tree): 30 of 30 pass, including the Batch 1
  roster, Chariklo's rings, Didymos's impact, Hyperion's tumble and the Batch 2 route.
- **Comet 67P and Halley** are not touched; their renderers are not used by the new coma.
- **Universe typecheck** (`tsc --noEmit`) is clean.
- **Planner** (`Launch-DestinationJump.ps1 -ValidateOnly`): both treatments resolve to their own builds with recipe
  `atlas3i@1`, revision `v18-batch3-atlas3i-<treatment>-<seconds>`; fullscreen uses token 256; a missing
  `-Treatment`, or `-Treatment` with Batch 2, is refused; Batch 2 launches as before.

## Protected state

**Installed V17.1 RC3:** all 111 files match `PAYLOAD-SHA256.json` (read-only hash check after the work). The Windows
screensaver selection still points to the installed `.scr`. The installed screensaver, its rollback archives and the
owner's journey were not opened for writing. The installed executable was only copied (read) into the candidate folders, as in Batch 2. Every capture
and check used a new profile under `artifacts/v18-batch03`. No Windows setting was changed and no `git` remote
operation was run. At the closeout the authorized changes were committed locally in both repositories; nothing was
pushed.

## Not verified

- Native fullscreen, and therefore the host's acceptance of jump token 256 on the real monitors (Batch 2's 253–255
  worked the same way). Needs owner authorization.
- Visual acceptance was given by the owner for treatment A on December 15, 2026, from the windowed Planner; it does not
  cover native fullscreen.
- Sessions longer than about twenty minutes, and the comet after 2050, where the pack ends and the last path stays.
