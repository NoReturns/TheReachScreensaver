# Still-only artistic handoff (Claude)

**Stage:** REACH-V18 05B-4A  
**Gate:** Owner / Aster review. **No motion, no production destinations, no route or renderer changes.**

## What to review

Produce **still concepts only** for:

1. **Local Sheet / Council of Giants** — sparse, recognizable neighbours; panorama-friendly edge-on line.
2. **Rotating filament at z ≈ 0.032** — linear HI chain + faint DESI context; **no disc rotation or orbital animation** in stills.

Scientific inputs live in [REPORT.md](REPORT.md), [manifest.json](manifest.json), and gitignored `local/` packs. Diagnostic plots:

- [media/local_sheet_diagnostics.png](media/local_sheet_diagnostics.png)
- [media/filament_diagnostics.png](media/filament_diagnostics.png)

## Local Sheet — composition hints

- **Observed anchors:** McCall 2014 Table 1 giants with measured Sheet-frame \((x,y,z)\) in Mpc (Sun at origin of Sheet plane). Council centre \((0.362, 0.718, 0)\) Mpc; nominal Council radius **3.75 Mpc** (fit **3.746 ± 0.098 Mpc**, random distance errors only).
- **Do not draw a perfect ring.** McCall states the Council may be an **accidental annulus**; use measured positions. Twelve giants fall in the 2.5–4.5 Mpc annulus in our parse; twelve production-aligned IDs including M81, M82, NGC 253, NGC 300, M33, Andromeda, M106, Centaurus A, M51, M101, M64, NGC 6946 (see inventory).
- **Ring → line transition:** Scientifically defensible as **camera tilt** from oblique view (annulus visible in the Sheet plane) to **edge-on** view (thin \(z\) distribution; σ\_z ≈ **300 kpc** for giants with \(|z| \le 1\) Mpc here, literature **230 kpc** for all giants). Do not exaggerate sheet thickness or invent void geometry beyond cited Local Void literature (qualification only).
- **Rendering:** Reuse **accepted analytic galaxy sprites** / existing encounter models for named production IDs; points or sprites for non-production dwarfs. Pack: `local/local_sheet.pack.bin` (18 sheet giants). No new clouds unless stills fail without them.
- **Card labels (draft):** “Measured distances and Sheet coordinates (McCall 2014). Council geometry is statistical; ring not a physical hoop.”

## Filament — composition hints

- **Observed chain:** Fourteen HI-selected galaxies from Tudorache et al. 2025 Table 1 along **~1.7 Mpc** thin chain; literature mean spin–filament alignment \(\langle|\cos\psi|\rangle = 0.64 \pm 0.05\) (HI), **0.55 ± 0.05** (optical). Stills may show **tilted discs** using published PA and inclination; label tilts as **observed projected geometry**, not animating spin.
- **Context:** 315 DESI DR1 galaxies in box RA 145°–155°, Dec −2°–7°, \(0.028 < z < 0.036\) with Iron quality cuts (fewer than 05A aggregate count; stricter spectroscopic flags). Depth is **redshift-thin**; do not imply precise line-of-sight orbital phases.
- **Do not depict:** Orbital motion about the spine, rotating filament, or Disperse spine as solid geometry unless labeled **modeled / inferred**.
- **Rendering:** HI fourteen as resolved spirals (analytic); context as sprites from `local/filament_context.pack.bin`. No HI cubes or SDSS cutouts in fixture.
- **Card labels (draft):** “HI-selected members observed (MIGHTEE). Wider filament and rotation evidence from literature; navigation positions fixed.”

## Acceptance questions for stills

| Question | Local Sheet | Filament |
|---|---|---|
| Distinct from Sloan / Boötes / Coma / Quipu? | Familiar neighbours, sheet edge-on | Galaxy-scale chain, not cluster core |
| Sparse enough to feel empty? | Risk: yes — judge in stills | Moderate; 14 + context |
| Panorama payoff? | Strong (line across three displays) | Good (chain to vanishing point) |
| Scientific overclaim risk? | Ring literalism, fake void | Showing rotation or rigid spine |

## Recommendation to artist (from qualification)

- **Local Sheet:** **Proceed to still concepts** if sparse field is acceptable; otherwise **defer** without rejecting science.
- **Filament:** **Proceed to still concepts** with **rotation claims deferred** on any production card until independent confirmation; stills must not animate spin.