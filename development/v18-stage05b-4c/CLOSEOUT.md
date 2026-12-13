# REACH-V18 Stage 05B-4 closeout

13 December 2026. The owner and Aster accepted the Stage 05B-4C recommendation. Stage 05B-4C is technically accepted.
**The Local Sheet and the Galactic Filament are deferred as destination candidates.** No further work on either is authorized.

## Why they were deferred

| Candidate | Artistic reason |
|---|---|
| **Local Sheet** | It does not look like a sheet. Only 35 of the 60 galaxies lie within 1 Mpc of the plane, and their layer is about 12% as high as it is wide. A close view is attractive but scattered. A distant view is flat but shrinks the galaxies to marks. The centre display is weak alone |
| **Galactic Filament** | The stills read as a few spirals, not a filament. Their appeal comes mostly from illustrative detail and reconstructed depth. The closest view is in effect a single-galaxy visit |

Filling either scene with invented galaxies, haze, a ring or a spine was rejected.

| Composition | Disposition |
|---|---|
| A1, A2 | Discontinued |
| A3 | Refined in 05B-4C, then deferred. If ever revived: 3x enlargement, a name that does not promise a sheet, and a new single-monitor camera |
| B1, B2, B3 | Deferred |

**What could reopen them.** Local Sheet: a deeper catalogue including dwarf galaxies, with usable rights. Filament: a fuller
member list or an independent second study. Either needs new authorization.

## Retained for possible reuse

| Item | Where | Note |
|---|---|---|
| Galaxy dimensions | [sizes.json](sizes.json) | See below |
| Centaurus A dust lane | [run.mjs](run.mjs) | Experimental and illustrative. Works close up |
| Broken arms, dust and knots; single-body irregulars | [05B-4B fixture.js](../v18-stage05b-4b/fixture.js) | Experimental. Fixture only, never in the shared renderer |
| Pack checks | [PACK-VALIDATION.md](PACK-VALIDATION.md) | **Adopted: required for later scientific population preparation** |
| Supersession notices | [SUPERSESSION.md](SUPERSESSION.md), [05B-4A marker](../v18-stage05b-4a/SUPERSEDED.md) | Preserved |

**Dimensions: measured and derived are different things.**

| Galaxy | Diameter | Kind |
|---|---|---|
| Maffei 1 | 22.4 kpc | **Measured** isophotal diameter, 23.4 +/- 1.2 arcmin |
| Maffei 2 | 12.7 kpc | **Equivalent**, derived from a measured scale length of 118.9 arcsec |
| IC 342 | 26.1 kpc | **Equivalent**, derived from a measured scale length of 250 arcsec |

The kpc values also depend on McCall's distances. An equivalent diameter must not be quoted as an observed one.

## Membership record

- **Council annulus, 12:** NGC 253, Maffei 1, Maffei 2, IC 342, M81, M82, M94, M64, NGC 4945, Centaurus A, M83, Circinus.
- **Production matches found by 05B-4A, 15:** Andromeda, Milky Way, M33, NGC 253, NGC 300, M81, M82, M83, M64, M51, M101, M104, M106, Centaurus A, NGC 6946.
- **Missed by 05B-4A, 15:** NGC 55, NGC 247, M74, NGC 891, IC 342, NGC 1569, NGC 2403, M95, M96, M105, M66, NGC 4449, NGC 4631, M94, Circinus.

## Still unresolved

**Catalogue access**
- The 869-galaxy Karachentsev 2013 catalogue was not retrieved. VizieR, HEASARC and EDD failed on 13 December 2026.
- Buta & McCall 1999, the origin of all three new sizes, was not read directly.

**Redistribution rights.** Nothing here is cleared for product use.
- The McCall 2014 table, the updated nearby galaxy catalogue and EDD are unresolved.
- MIGHTEE products are unresolved. The Tudorache preprint and DESI are CC BY 4.0, recorded as favourable for study.
- Full register: [05B-4A RIGHTS](../v18-stage05b-4a/RIGHTS.md).

**Science**
- The Council ring may be accidental. No Local Void boundary is known from these data.
- The table holds luminous galaxies only. 34 of 60 sizes are estimated from brightness and 7 tilts are illustrative.
- The Maffei 1 source calls 23.4 arcmin a diameter in its text and a semi-major axis in its table. Diameter was used.
- McCall's plane for Centaurus A is not confirmed as its dust plane.
- Filament depth is reconstructed from one fixed seed. Its rotation and spin alignment need independent confirmation.
- The filament paper's text and table disagree on the chain's angle and width. The table was used.

**Presentation.** Owner monitors, native rendering, performance and memory were not tested.

## What is kept only on this computer

Git holds the source, documentation and verification summaries. These stay local and ignored:

- `local/` in each stage: source tables, prepared populations and the superseded packs.
- `media/` in each stage, and captures under `development/runs/`.
- `populations.json` in 05B-4B, because it holds values calculated from the McCall table. Its member lists are above.

Links to those files in the stage reports work only on this computer. The preparation scripts contain short transcribed
values from Tudorache et al. 2025, Table 1, with the source cited.
