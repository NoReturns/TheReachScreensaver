# REACH-V18 Stage 05B-4C: Edge of the Sheet, final artistic qualification

13 December 2026. Still images only. **Technically accepted. Both candidates are deferred: see [CLOSEOUT.md](CLOSEOUT.md).**
Nothing is installed or connected to production.

## Recommendation

**Defer the Local Sheet encounter.** The refined A3 is an attractive picture of several nearby galaxies, but the
owner is right that it does not look like a sheet, and no view tested fixes that honestly.

If A3 is wanted for its own sake, use **3x enlargement** and a name that does not promise a sheet. It would also
need a new camera for single-monitor use.

## Why it does not look like a sheet

See [the comparison board](media/does-it-look-like-a-sheet.png).

1. **Too few galaxies.** Only 35 of the 60 lie within 1 Mpc of the plane. A surface needs far more points than that.
2. **The real layer is not very thin.** For those 35, height is about 12% of width. That is a loose band, not a fine line.
3. **A3 stands too close.** Nearby galaxies a few tenths of a Mpc off the plane appear up to 13 degrees from the horizon.
   The large discs, which make A3 attractive, are the ones that break the line.

I tested two cameras further out, and each view with only the 35 galaxies near the plane. From 8 Mpc it does become a
flattened band, but the galaxies shrink to small marks and the side displays are nearly empty. A2 already showed that
tilting above the plane gives scattered galaxies. Adding galaxies, haze or a drawn plane would be invention.

A deeper catalogue with dwarf galaxies might change this. The 869-galaxy catalogue was unavailable in 05B-4A.

## Review order

1. [Final A3 still, 3x](media/a3-final-3x.png)
2. [Does it look like a sheet?](media/does-it-look-like-a-sheet.png)
3. Scale: [panorama](media/scale-comparison.png), [centre display](media/scale-comparison-centre.png)
4. [Original against refined](media/original-vs-refined.png) and [galaxy detail](media/galaxy-detail.png)
5. [Three displays with monitor gaps](media/a3-final-three-displays.png) and [centre display alone](media/a3-final-centre-display.png)

## Enlargement

| | Galaxies at least 10 px in radius: panorama | Centre display | Assessment |
|---|---|---|---|
| True scale | 5 | 2 | Three or four galaxies and dots |
| 2x | 15 | 5 | The middle and right are still mostly marks |
| **3x** | **21** | **9** | **Smallest that works.** Andromeda, the Milky Way and M82 become clear shapes rather than marks |
| 4x | 25 | 13 | Richer, but Maffei 1 and 2 crowd the left and IC 342 dominates |

Enlargement changes only the drawn size. Positions, distances, relative sizes and catalogue dimensions are untouched.

**Centre display alone: weak.** IC 342 sits across the join with the left display, so a single monitor cuts it off. The
right half is almost empty. Three displays are clearly better, though the right display is also sparse.

## What changed in A3

The camera and all 60 positions are unchanged. Four galaxies were edited, and no pixel changed outside their surroundings.

| Galaxy | Before | Now | Basis |
|---|---|---|---|
| Maffei 1 | 25.9 kpc, estimated | **22.4 kpc, measured diameter**, axis ratio 0.73 | Diameter 23.4 +/- 1.2 arcmin, corrected for dust ([Fingerhut et al. 2003](https://arxiv.org/abs/astro-ph/0301414)) |
| Maffei 2 | 24.7 kpc, estimated | **12.7 kpc, equivalent diameter**, barred | Disc scale length 118.9 arcsec ([Fingerhut et al. 2007](https://arxiv.org/abs/astro-ph/0610044)) |
| IC 342 | 23.3 kpc, estimated | **26.1 kpc, equivalent diameter** | Disc scale length 250 arcsec ([Herrmann & Ciardullo 2009](https://arxiv.org/abs/0910.0266)) |
| Centaurus A | Plain elliptical | Dust lane added | Illustrative, in McCall's published plane |

- All three sizes trace back to Buta & McCall 1999. I did not read that paper directly.
- I checked the Maffei 1 and IC 342 figures in the papers' own text. The Maffei 2 figure was read from the web version.
- Only Maffei 1 has a measured diameter. For Maffei 2 and IC 342 the scale length is measured, and the diameter is an
  equivalent: 6.41 scale lengths, the value that draws the same three half-light radii.
- The Maffei 1 source disagrees with itself: its text calls 23.4 arcmin a diameter, its Table 3 a semi-major axis. I used
  diameter, because the text also compares it to two-thirds of the full Moon.
- **Maffei 2 was drawn about twice its measurement-based size in 05B-4B.**
- **The dust lane works close up but barely shows in A3,** where it is about 10 pixels tall at 4x. The Maffei 2 bar is hidden by its steep tilt.

## Corrections and deviations register

| Item | Status |
|---|---|
| 05B-4A packs and statements | Superseded, with originals kept: [SUPERSESSION.md](SUPERSESSION.md) |
| Pack checks for future stages | [PACK-VALIDATION.md](PACK-VALIDATION.md) |
| Galaxy positions | Measured, McCall 2014. Unchanged from 05B-4B |
| Galaxy sizes | 23 from production models, 1 measured diameter, 2 equivalent diameters, 34 still estimated from brightness |
| Size cross-check | 2MASS infrared radii are smaller for all three, as expected for a shallower survey: [sizes.json](sizes.json) |
| Enlargement | Presentation only. 3x recommended, always to be disclosed |
| Galaxy tilts | 53 measured, 7 illustrative, including Maffei 1 |
| Centaurus A | Lane width, length, texture and the body's elongation are illustrative. I have not confirmed that McCall's plane is the dust plane |
| Other surface detail | Arms, dust and knots remain illustrative. M82 is still a generic irregular |
| Galaxies off the Sheet | 25 of the 60 lie more than 1 Mpc from the plane. Four of them appear in A3 |
| The 1 Mpc limit | The 05B-4A selection rule, not a physical edge |
| Views with 35 galaxies | Diagnostic only. They hide real galaxies and are not candidates |

## Verification

| Check | Result |
|---|---|
| Earlier V18 stages | Pass. All 834 existing files unchanged. One file added, the 05B-4A `SUPERSEDED.md` marker |
| Repositories | Pass. Same commit, branch and refs in both, nothing staged |
| Positions on the GPU | Pass. 60 of 60 in every view, 53 measured tilts |
| Three displays against one wide view | Pass. At most 1 level in 255, none at the joins |
| Repeat, rebuild and fresh session | Pass. All ten captures identical in a fresh session |
| Highlights and disposal | Pass. No clipped pixels, all resources released |

Details: [stills.json](stills.json), [pack-validation.json](pack-validation.json), [baseline-check.json](baseline-check.json).

**Not verified:** appearance on the owner's monitors, native rendering, performance, memory and redistribution rights.

## Reproduce

Camera and display settings are in [compositions.js](compositions.js). Needs the 05B-4A and 05B-4B local data and the accepted Coma fixture.

```powershell
python prepare.py
python validate_pack.py
node render.mjs
node render.mjs repro
python boards.py
python baseline.py check
```
