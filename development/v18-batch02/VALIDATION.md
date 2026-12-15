# Validation, V18 Batch 2

All checks ran headless against the real code, December 14, 2026. No fullscreen session was started.

**The final Chariklo rings (02R2, treatment B) were checked again on December 15: see [CLOSEOUT-02R2.md](CLOSEOUT-02R2.md).**

**Revision 02R repeated the checks it affects. Its results are in [REVISION-02R.md](REVISION-02R.md) and replace older values below.**

## Results

| Check | Result |
|---|---|
| Solid geometry | All four bodies and 7,775 boulders are closed. No edge has more or fewer than two triangles |
| Sizes | Within the published uncertainty |
| Orbit of the pair | 1,120 to 1,184 m between centres; at least 552 m between surfaces; both turn the same way |
| Hyperion's tumble | Starts at Cassini's rate. Free rotation conserves energy and angular momentum |
| Ephemeris | Matches JPL tables to 0.2 km or better. The 48 accepted tracks are byte for byte the same |
| Drawn place in the Solar System | Within 0.002° for the day, checked on dates across 2021 to 2048 |
| Camera distance | Never nearer than 2.2 body radii, at any date tested from 2026 to 2049 |
| Camera turn | At most 6.9° a second (Hyperion), 6.8 (Didymos), 3.0 (Chariklo) |
| Subject clear of the card | Yes, after the opening move, for a 20-minute visit |
| Lit share facing the camera | On average 82% (Hyperion), 84% (Didymos), 85% (Chariklo) |
| Chariklo's two rings | Dark gap at least 6 pixels wide throughout a ten-minute visit at 1920 × 1080 |
| Departure from any moment | Straight back, nothing passed |
| Arrival, observation, departure | Clock runs without gaps or steps back |
| Restart during observation and departure | Resumes within 0.2 s of the same moment |
| Three displays | Identical clock, direction and position |
| Release after departure | All solids, shadow maps and programs of the scene are given back |
| Planner addresses | Outbound, inbound and fullscreen jump open the right destination, no errors |

The exact text of the checks, now 29, is in `artifacts/v18-batch02/validate.log`.

## Existing work

- **Batch 1:** camera paths, positions, shaders, cards, recipes, timing and stop lists are identical to the committed version.
- **Ordinary build:** 250 stops in the accepted order. 5,263 saved checkpoints from 497 visits are identical to the committed version.
  As with Batch 1, the bundle contains the new code, but it is switched off.
- **Passing:** `test-destination-jumps`, `test-reach-timing`, `test-reach-timing-boundaries`, `test-reach-fallback-credit`, type check.
- **Installed V17.1 RC3:** every file matches its own manifest. The Windows screensaver selection still points to it.

## Problems found and fixed

- A fixed orbit would have put Saturn 55° out of place after a year. The orbit is now renewed from the ephemeris.
- Hyperion's approach turned at 21° a second. It now follows an arc at under 7.
- Hyperion was about 4% too small. Its pits were black where Cassini shows lit floors.

## Not tested

- The Windows program itself, in a window or fullscreen, and a real three-monitor desktop.
- A full voyage through all 256 stops, or an existing saved journey opened in this build.
- Five to ten minutes of continuous viewing. Long visits were checked by calculation and sample frames.
- After the last change (scattered light in Hyperion's pits), frame times and the 27 checks were repeated, but not the restart,
  display and release checks. That change touches only the surface shader.
- Whether the owner likes how it looks.
