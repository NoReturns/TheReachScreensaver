# REACH-V18-STELLAR-PHOTOSPHERE-S2: final stellar adoption batch

Status: **S2 closed (2026-12-16).** Owner concluded V18 stellar artistic development (Sirius contrast deferred); Aster technical acceptance for isolated development in [S2-CLOSEOUT-01](S2-CLOSEOUT-01.md) and [S2-VERIFICATION-01](S2-VERIFICATION-01.md). Not production-integrated.
Authorised targets only: Barnard's Star, the Sun, Epsilon Eridani, Sirius A. No other star uses the renderer.

Baseline (verified at start): Universe `88ba8bb` (`dev/2026-11-15-rendering-checkpoint`), Screensaver `2443e1d`
(`dev/2026-11-15-host-checkpoint`). The S1 build `artifacts\v18-stellar-photosphere\host` and its evidence are untouched.
Canonical S2 build: `artifacts\v18-stellar-photosphere\host-s2` (all four stars, all revisions, all review modes).

| Record | Contents |
|---|---|
| this file | Inventory, Sol disposition, Barnard correction, presets, corona, preparation and clock, evidence, commands, files |
| [S2-VALIDATION.md](S2-VALIDATION.md) | Gates, method and results |
| [S2-stellar-parameters.json](S2-stellar-parameters.json) | Catalogue against published values, sources, what is applied |
| [stellar-refinement-register.json](stellar-refinement-register.json) | STAR-01 to STAR-06 with S2 dispositions |
| `artifacts\v18-stellar-photosphere\reports\measure-s2-host-s2.json` | Machine-readable measurements of the canonical build |

## 1. Destination inventory and Sol disposition

Read from Universe (`ReachVoyageDirector.ts` destinations, `JourneyState.ts` stop orders) and, read-only, from the installed
`DESTINATION-JUMPS.json` (version 17, 250 stops).

| Star | Destination id | Jump token | Itinerary index | Production stop | Observation |
|---|---|---|---|---|---|
| Sun | `sun` | 6 | 6 | `{ id: 'sun', profile: 'sun' }`, body `c0/sun`, since itinerary v2 | 40 radii (Director default: no `starPresentation`); surface motion 0 |
| Barnard's Star | `star:c80155` | 49 | 49 | `nearbyStar` | 7.218 radii, 30% disc |
| Sirius A | `star:c29786` | 52 | 52 | `nearbyStar` | 7.218 radii |
| Epsilon Eridani | `star:c15247` | 54 | 54 | `nearbyStar` | 7.218 radii |

**Sol is already an independently visitable destination** (`sun`, token 6, between JWST and Parker). Per the brief, the existing
encounter is upgraded; **no new destination, identifier or jump token is created. Proposed destination count change: none (250).**
The Sun is the ordinary `BodyView` star of the hand-made Solar System (`star.frag` + corona billboard), not a special renderer.

Composition finding: the existing Sun stop observes from 40 solar radii, where the disc is **29 px in radius on a 1080p display**
(5.4% of the height), against 160 px for every nearby star. Revision 1 keeps it (primary composition, as instructed). Revision 2 is
an explicitly revisioned **proposal**: 7.218 radii, the nearby-star convention, so the Sun can be the sustained close encounter the
brief asks for. It changes camera stand-off only (sightline, anchor and itinerary unchanged; the camera would sit inside Parker
Solar Probe's 9.86-radius perihelion distance, which has no navigational consequence). Owner decision.

**Sirius B finding:** production has no Sirius B. The catalogue has no Gl 244B, and the generated system holds Sirius A and a
generated terrestrial planet `s29786-p0` ("Sirius b"). There is no white-dwarf representation or binary geometry to preserve; the
renderer attaches to Sirius A's view only and nothing is added for B.

## 2. Barnard's Star physical correction (STAR-01)

| | Catalogue (production) | Published (applied in revision 2) |
|---|---|---|
| Effective temperature | 3,691 K (from B-V) | **3,195 +/- 28 K**, González Hernández et al. 2024, A&A 690, A79, Table 2 |
| Radius | 73,009 km (0.105 R_sun) | **0.185 +/- 0.006 R_sun = 128,705 km** (same table, from Schweitzer et al. 2019; interferometric 0.187 +/- 0.001) |
| Rotation | 1,421 h = 59 d (generated) | **142 +/- 9 d** (same table; Toledo-Padrón et al. 2019: 145 +/- 15 d) |

Applied in the isolated candidate through production's own measured-parameter path (`Universe` host overrides of temperature and
radius) in a separate `Universe` instance; rotation is set on the generated star body.

Navigation implications (revision 2 against revision 1):
- Observation 7.218 radii is unchanged, so the **apparent observation size is preserved** (30% disc, 160 px at 1080p).
- Stand-off in kilometres rises 76%: observation 526,990 -> 928,996 km; arrival (60 R) 4.38 -> 7.72 million km.
- Clearance: unchanged in radii (camera 7.2 R, corona billboard 4.5 R, limb fringe 1.08 R).
- Camera framing, field and approach/departure choreography: unchanged in radii; the departure leg is the approach reversed.
- Sightline and destination anchor: unchanged (ICRS sightline and catalogue position do not depend on radius or temperature).
- Rotation 142 d: active regions move 0.0018 degree per minute. Physical rotation is not the convective motion; the illustrative
  advection clock (22 s cycles) is separate and unchanged.
- Historical behaviour: revision 1 is the S1 candidate, bit-identical (section 8); revision 2 is new. Production adoption of the
  radius would move a restored mid-observation journey from 7.2 to 4.1 new radii (inside the 4.5-radius corona billboard), so it
  needs a checkpoint migration or a revisioned recipe at integration (section 10).

Temperature and appearance: at 3,195 K the blackbody hue is a deeper red-orange than S1's 3,691 K; the S1 structure, motion,
restraint and fringe are kept unchanged (same presentation table). The board shows r1 and r2 together.

## 3. Stellar presentation presets

One renderer and one clock for all four (`src/render/stellar`). Presets are data in `PhotosphereProfile.ts`; S2 added only
optional, define-guarded shader features, so an S1 profile compiles the S1 program:
`ACTIVE_COUNT` (up to 6 fixed regions), `STARSPOTS` (umbra and penumbra in active regions, cooler as well as darker),
`RADIATIVE` (soft broad mottling, no ridges or pools), `HUE_COOL`/`HUE_HOT` (illustrative colour-response range; S1 0.72-1.14).

| | Barnard r2 | Sun | Epsilon Eridani | Sirius A |
|---|---|---|---|---|
| Teff used | 3,195 K measured | 5,772 K catalogue = nominal | 5,048 K catalogue (published 5,039) | 10,014 K catalogue (published 9,845) |
| Limb darkening u1, u2 / cooling [modeled] | 0.42, 0.33 / 0.11 | 0.47, 0.23 / 0.12 | 0.55, 0.19 / 0.11 | 0.30, 0.24 / 0.06 |
| Plasma | bright filaments (S1) | **darker, cooler filament lanes** in bright plasma | bright filaments, choppier | **radiative**: soft broad mottling |
| Activity / regions / spots | 0.82, 3, none | 1.15, 6, 4 modest spot groups | 1.25, 6, all spotted (darker, larger) | 0.55, none, none |
| Advection cycle | 22 s | 20 s | 17 s | 48 s |
| Colour response | 0.72-1.14 (S1) | 0.55-0.90 (yellow-white highlights, orange-red lanes) | 0.62-0.94 (warmer than the Sun) | S1 range, response 1.4 |
| Limb fringe | 1.6, 0.013 R | 2.3, 0.018 R | 1.9, 0.016 R | **off** (no chromosphere expected) |
| Card (motion entry) | illustrative convective flow, accelerated | illustrative, after observed granulation, sunspots and plage; accelerated | spots and plage illustrative of measured activity | nearly uniform (radiative envelope); faint mottling illustrative; slow |

Scientific basis, by star:
- **Barnard's Star**: old, quiet M4 dwarf (log R'HK -5.8; 142 d rotation). Restrained regions, no spots. Physical granulation is far
  below a pixel; the structure is illustrative and the card says so.
- **Sun**: the owner's `Sun-SolarActivity.mp4` was studied for character only (no frames, colours or shapes copied): yellow-white
  luminous plasma with darker orange and red turbulent lanes and a ragged bright limb. Modest sunspot groups in active latitudes
  (within +/-30 degrees) follow the observed Sun. The colour response is shifted cooler than a pure 5,772 K blackbody (which is
  essentially white) so highlights read yellow-white; labelled illustrative. Brighter and more energetic than Barnard without clipping.
- **Epsilon Eridani**: young (~0.4-1 Gyr), active K2 dwarf; MOST photometry resolves spots at two latitudes with differential rotation
  (Croll et al. 2006). More, larger and darker spots and stronger plage than the Sun, including high latitudes; quicker motion.
- **Sirius A**: A1 V Am star with a radiative envelope, no starspots and a sub-gauss field (Petit et al. 2011). Its X-rays come from
  Sirius B. The disc is nearly uniform blue-white with weak limb darkening; the faint, slow mottling is illustrative. It is not the
  Sun's pattern recoloured: no ridges, no pools, no spots, no fringe, a faint smooth corona.

The illustrative convection speed is separate from physical rotation for every star: rotation drives the body frame (spin on the
presentation clock, days to months), advection drives the plasma (seconds).

## 4. Corona (STAR-02, STAR-03)

Production `corona.frag` samples streamer noise on `atan(c.y, c.x)`, whose branch cut is a visible line on the billboard's -x axis,
and tints every corona grey-white. The S2 candidate corona (`CORONA_FRAG`) is drawn on the production billboard's geometry,
placement, size and distance-dependent intensity (copied from `BodyView` each frame) and replaces the production corona **only for
the S2 stars while attached**; `corona.frag` and every other star are unchanged.

- **Seam (STAR-02):** no angular coordinate. Streamers are sampled on the body-frame unit direction of each billboard point
  (billboard axes rotated into the star's frame), so there is no branch cut and the pattern is attached to the star. Measured on the
  branch-cut row: production step 10-12x the row median; candidate 0.2-0.9x (no seam).
- **Colour (STAR-03):** tint = the photosphere's own blackbody colour at the limb temperature, slightly whitened. The white-light
  corona is photospheric light scattered by electrons, so it has the photosphere's colour [modeled].
- **Brightness and falloff:** a smooth sum of power laws in stellar radii (r^-9 inner glow, r^-2.8..-3.6 outer), continuous at the
  limb: no ring, no detached band, no fog shell. Streamers only in the outer corona, morphing on the presentation clock (no
  scrolling); none on Sirius A. No loops, prominences or flares.
- **Future integration:** replacing `atan` in the shared `corona.frag` changes every star. The candidate shows the fix (direction-
  based sampling plus a `uToBody` matrix from `BodyView`); adopting it for all stars needs its own regression across the catalogue.

## 5. Preparation and timing (STAR-04, STAR-05)

- **Preparation:** the fixture now follows the production pattern end to end: production programs first
  (`Engine.prepareScenePrograms`), then, with the star still a point at the cruise pose, the candidate is built and its programs
  compiled through `Engine.prepareEncounterProgram(candidate.probe())` before it is attached. Measured on fresh profiles: the reveal
  frame adds **no program** for any star (section 7 of S2-VALIDATION).
- **Clock:** every uniform is a pure function of the encounter presentation seconds (`photosphereClock`, corona morph reduced in
  double precision). No wall clock, no frame history.
- **Open for integration:** production must create the `StellarPhotosphere` at system entry for these four stops, call
  `prepareEncounterProgram(probe())` during departure/cruise (as `stellarProgramProbe` does today), and drive `update()` from the
  Director's `encounterSeconds` (already carried in the panorama frame for Batch 2), replacing `reachStarVisualDrift(Date.now())`
  for these stars only.

## 6. Visual evidence

Under `artifacts\v18-stellar-photosphere\` (outside Git), canonical build, headless, real renderer:
- `review\s2-board.jpg`: one board, six rows (Barnard r1 and r2, Sun r1 and r2, Epsilon Eridani, Sirius A) by control observation,
  S2 observation, close inspection, grazing limb; t = 60 s. Sources and body records in `captures\s2-board\`.
- `captures\s2-motion\s2-motion.mp4`: the four stars in a 2x2 grid at their observation pose (Sun r2), 1920x1080, 24 fps, 24 s of
  presentation time (t = 60-84 s, two to three hand-overs per star).
- Integrity: `reports\host-s2-manifest.json` (SHA-256 of the build, board, clip, records and `measure-s2-host-s2.json`).

Retention: kept `host-s2` (canonical, review and regression contract; one host for all stars and revisions),
`captures\s2-board\` (board sources, 22 PNG, 28 MB), `captures\s2-motion\` (clip and record), `review\s2-board.jpg`,
`reports\measure-s2-host-s2.json`, `reports\host-s2-manifest.json`. Removed intermediates created in this task: the `dev-s2`
tuning build, its quick-gate report, the `scratch-prod-build-s2` exclusion build and the motion frame folders. Tuning sheets stayed
in the session scratchpad. The S1 `host`, its reports, captures and review images, and the pre-existing `scratch-prod-build` (S1
verification) are untouched.

## 7. Windowed Destination Planner review

Run from `C:\Storage\Screensaver` in PowerShell. Each opens `host-s2` windowed with a new disposable profile under
`artifacts\v18-stellar-photosphere\sessions\`. No journey, setting, installed payload or Windows selection is used. Close the
window to end. `-StellarPhotosphere control|candidate|inspect`, `-RecipeRevision`, `-ObservationSeconds 240..3600`, `-Inbound`,
`-ValidateOnly` (prints the launch without starting it).

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -StellarPhotosphere candidate -Star barnard -RecipeRevision 2 -ObservationSeconds 300
```
```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -StellarPhotosphere candidate -Star sol -RecipeRevision 1 -ObservationSeconds 300
```
```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -StellarPhotosphere candidate -Star sol -RecipeRevision 2 -ObservationSeconds 600
```
```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -StellarPhotosphere candidate -Star epsilon-eridani -ObservationSeconds 300
```
```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -StellarPhotosphere candidate -Star sirius -ObservationSeconds 300
```

Diagnostics and comparisons (any star/revision): `-StellarPhotosphere inspect` (observation 30 s, close inspection 45 s, grazing
limb 45 s, looping), `-StellarPhotosphere control` (production), `-Inbound` (other hemisphere), and Barnard revision 1 (S1):

```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -StellarPhotosphere inspect -Star sol -RecipeRevision 2 -ObservationSeconds 300
```
```powershell
.\DeveloperTools\Launch-DestinationJump.ps1 -StellarPhotosphere candidate -Star barnard -RecipeRevision 1 -ObservationSeconds 300
```

The review loop is approach (45 s), observation (`-ObservationSeconds`), departure (30 s), repeating; the presentation clock never
restarts. Without `-Star` the launcher runs the S1 build exactly as before (revision 1 only).

To rebuild after a source change, rename `host-s2` first (the build refuses to overwrite):

```powershell
node DeveloperTools/v18-stellar-photosphere/build.mjs host-s2 stellar-photosphere-s2
```

## 8. Files

Universe (no commit):
- modified (S1 modules, dev-only): `src/render/stellar/PhotosphereProfile.ts` (S2 types and four presets; S1 preset unchanged),
  `src/render/stellar/glsl.ts` (define-guarded S2 features, `CORONA_FRAG`), `src/render/stellar/StellarPhotosphere.ts` (defines,
  spots, candidate corona, `materials()`, `probe()`, `blackbodyLinear`)
- new: `stellar-photosphere-s2.html`, `src/dev/stellar-photosphere-s2.ts`
- unchanged: S1 fixture (`src/dev/stellar-photosphere.ts`, `stellar-photosphere.html`), `PhotosphereClock.ts`, every production
  file (`star.frag`, `corona.frag`, `BodyRenderer.ts`, `main.ts`, Director, catalogue, itinerary, timing), Saturn and Batch 1-3.

Screensaver (no commit):
- modified: `DeveloperTools/Launch-DestinationJump.ps1` (`-Star`, `-Inbound` and revision 2 in the stellar block; batch reviews
  guarded to revision 1), `DeveloperTools/v18-stellar-photosphere/build.mjs` (entry argument; S1 default unchanged),
  `development/v18-stellar-photosphere/stellar-refinement-register.json` (S2 dispositions)
- new: `DeveloperTools/v18-stellar-photosphere/measure-s2.mjs`, `evidence-s2.mjs`, `look-s2.mjs`;
  `development/v18-stellar-photosphere/S2-README.md`, `S2-VALIDATION.md`, `S2-stellar-parameters.json`

Pre-existing work left alone: both repositories' `AGENTS.md` edits, the integration-preparation and housekeeping files under
`development/v18-consolidation-audit01/`, `development/v17.1-planner-sort/`, `development/v18-stage05b-2b/`,
`DeveloperTools/test-reach-v18-migration-prep.mjs`.

## 9. Known limitations

- Owner visual acceptance is outstanding; headless evidence is the regression contract only.
- Native WebView2 host, three-monitor (14,054,400 px) and ordinary-workload memory acceptance were not run (STAR-06; no fullscreen
  launches by policy). The 30 FPS target is assessed from headless GPU timings only.
- Epsilon Eridani and Sirius A keep catalogue radii (10% and 8% larger than published) and generated rotation; recorded in
  S2-stellar-parameters.json for a future catalogue stage, not changed here.
- Colour-response ranges for the Sun and Epsilon Eridani are presentation choices (labelled illustrative), not physical colours.
- The Sun revision 1 disc is 29 px at 1080p: the photosphere is barely legible at the existing composition.
- **Sun at the observation pose:** the darker filament lanes break into a fine dark speckle on a pale disc (board, row 4; clip,
  top right). Close inspection and limb read as intended. This is the main open artistic question; a likely remedy is to fade the
  finest dark-lane octave earlier with distance (`resolved()` threshold or detail bias), a presets-only or one-line change.
- Epsilon Eridani's disc brightness varies by 6.4% (CV) over its 240 s region morph: a slow breathing, not drift. Lower
  `regionContrast` if the owner finds it visible.

## 10. Remaining integration requirements

1. Route the four stops to `StellarPhotosphere` with these profiles; keep every other star on `star.frag` (S2 profiles only).
2. Prepare with `prepareEncounterProgram(probe())` during departure/cruise; drive with the Director's encounter seconds; dispose at
   system exit (STAR-04, STAR-05).
3. Barnard's measured parameters through the host-override table (temperature, radius) and a rotation override; a revisioned
   recipe or checkpoint migration for restored mid-encounter journeys; regression of the km-based odometer and card ranges.
4. Decide the Sun's composition (revision 1 or 2); revision 2 adds `starPresentation` to the `sun` stop.
5. Corona: either keep the candidate corona per adopted star, or port direction-based sampling into `corona.frag` for all stars with
   its own regression (STAR-02).
6. Native-host certification batch (STAR-06), owner-authorised.
