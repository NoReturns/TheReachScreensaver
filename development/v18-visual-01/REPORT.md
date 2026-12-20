# REACH-V18-VISUAL-01: Earth refinement

Status: visually accepted by the owner on 2026-12-20. Native fullscreen rendering and exit by mouse are checked in Basic and Enhanced modes.
Baseline is Universe `68665fc`. Images: `artifacts/v18-visual-01/`. Numbers: `measurements.json`.

## Audit

| Symptom | Cause |
| --- | --- |
| Cotton-like clouds | Simplex noise on a shell about 38 km up, faded out completely in low orbit |
| Broad glow | Atmosphere shell about 510 km deep, which also enclosed the ISS |
| Bright limb seam | Genuine. Air path computed on a 6371 km sphere, globe drawn oblate at 6378 km; the cloud shell added a second edge |
| Muddy terminator | Broad orange tint mixed over surface and shell |
| Flat oceans | One flat recolour and a weak, narrow highlight |
| Black night side | The Reach had no night layer |

## Change

Universe only, for body `earth` in the Basic and Enhanced imagery modes.

- `src/render/earth/`: air (Rayleigh, haze, ozone, 100 km, oblate), observed clouds with relief and shadows, ocean and
  sunglint, city lights dimmed and diffused by cloud.
- `BodyRenderer.ts`, `TileGlobe.ts`: use those materials for Earth. `main.ts`: uploads the two maps in the existing
  bounded startup wait (2.5 s limit).
- `scripts/build-earth-layers.py` and two derived maps (5.5 MB in total). Manifest and `NOTICE.md` entries.

- `UI.ts`: the Earth card names the map sources.

Rotation, navigation, timing and journey code are unchanged.

## Checks

- Seven matched candidate views, no page errors.
- ISS, Moon, Hubble and Earth legs, and the finale through to the next ISS leg, on three emulated displays: no errors.
- Mars, Venus, Jupiter, Saturn, Moon, Titan, Neptune: 0 to 20 changed pixels of 3.7 million.
- Pass: typecheck, visual assets, solar ephemeris, journey, V13 continuity, finale lifecycle, fallback credit, planner
  `-ValidateOnly`.
- Fail, unrelated: `test-reach-cosmic-scale-production` (expects the finale disabled in the defaults, which enable it)
  and `test-reach-cosmic-scale-lifecycle` (checkpoint parse). Both fail at the same assertions on untouched `68665fc`.
- GPU memory, three displays at Earth, three alternating pairs: +108 to 116 MB dedicated in total (about 37 MB a
  display), +52 to 60 MB shared. System-wide memory pressure was not assessed.
- Native fullscreen, one owner-authorized run on 2026-12-20, Earth to ISS, isolated profile: all three monitors covered
  at 10, 20, 32 and 44 s, no warnings or errors in the log, closed 0.39 s after a simulated mouse move, no processes
  left. Dedicated GPU memory peaked at 2,076 MB. Evidence: `artifacts/v18-visual-01/native-three-monitor-iss.jpg`.
  The planner forces default settings and an empty asset folder, so this ran in Basic mode with the 2K Earth map.
  Fixed the same day: planner tests now inherit the owner's imagery mode (see `DeveloperTools/README.md`).
- Native fullscreen in Enhanced, one owner-authorized run on 2026-12-20, same test, planner host `7354e63a`: inherited
  mode, 26 of 26 maps, the owner's `earth-day-high.jpg` loaded on all three displays, all three monitors covered at 10, 20,
  32 and 44 s, no warnings or errors. Dedicated GPU memory peaked at 2,278 MB, against 2,076 MB in Basic. The station was
  over the night side, so city lights were visible. Evidence: `artifacts/v18-visual-01/native-three-monitor-iss-enhanced.jpg`
  (the file icon on the right monitor is a drag that was in progress on the desktop).
- Exit was not tested in the Enhanced run. The test script had a faulty edit, so it never sent the mouse move, and its
  idle check did not work either. The script ended its own process by id. The host's exit code is unchanged.
- Native exit in Enhanced, one further owner-authorized run on 2026-12-20 with `DeveloperTools/native/fullscreen-check.ps1`:
  pass. 26 of 26 maps, all three monitors covered at each sample, no warnings or errors, closed 0.11 s after one simulated
  mouse movement, logged as a mouse exit, no processes left. Receipt: `native-enhanced-exit.json`.
- Not run: native frame rate, the near-Earth placement test (needs kernel and control inputs),
  ordinary-desktop memory acceptance, the explorer and the Procedural mode (unchanged by code inspection only).

## Licensing

Sources: NASA GIBS VIIRS Corrected Reflectance (NOAA-20, Suomi NPP, 20 March 2024) and VIIRS Black Marble. Redistribution
with credit is supported by primary sources read on 2026-12-20:

- GIBS WMS and WMTS capabilities: fees "none", access constraints "none".
- NASA CMR records for VNP02MOD v2 and VJ102MOD v2.1: use and access constraints "None", free and open data.
  The VNP46 night products: free and open data, under the Earthdata Data Use Policy.
- GIBS documentation: asks for an acknowledgement, included in `NOTICE.md`.
- NASA media guidelines: credit NASA, imply no endorsement, do not use insignia.

Not read: the Earthdata Data Use Policy page itself (it refuses automated reads). No separate record was found for the
Black Marble composite layer, so its terms rest on the service statement and the media guidelines.

On screen, Earth's card names both map sources.

## Limitations

- Clouds are one real day and do not evolve. The former noise did, slowly.
- Some Arctic sea ice and bright snow appear as cloud.
- Low orbit is limited by map resolution, about 7 km a pixel. Closer detail is synthetic.
- The Hubble view now faces a dark night side with city lights, where the baseline showed a brown glow.
