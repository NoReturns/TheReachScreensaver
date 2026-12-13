# Stage 05B-4A | Rights register (qualification only)

13 December 2026. Research record. No redistribution, packaging or correspondence.

## Local Sheet / Council of Giants

| Source | Use in this stage | Provider statement (per Stage 05A) | Reach status |
|---|---|---|---|
| [McCall 2014](https://arxiv.org/abs/1403.3667) Table 1 | Parsed Sheet coordinates, giants, Council geometry | arXiv preprint; journal MNRAS | **Literature tables parsed locally.** Not repackaged. Cite McCall 2014 for any derived still or card wording. |
| [Karachentsev et al. 2013](https://arxiv.org/abs/1303.5328) (869 galaxies) | Intended full Local Sheet context | Referenced in 05A | **Not imported.** VizieR, HEASARC and EDD endpoints failed or timed out on 2026-12-13. |
| [Updated Nearby Galaxy Catalog](https://heasarc.gsfc.nasa.gov/w3browse/all/neargalcat.html) | Alternate nearby distances | No explicit licence on browse page | **Unresolved** (unchanged from 05A). |
| [Extragalactic Distance Database](https://edd.ifa.hawaii.edu/terms.php) | Production distances elsewhere | Research and education; rights stay with authors | **Not cleared for product** (unchanged from 05A). McCall distances are independent homogeneous literature values, not EDD extracts. |
| [Cosmicflows-4](https://doi.org/10.3847/1538-4357/ac94d8) | Production `ReachCosmicflowsGalaxies.ts` | Article CC BY 4.0; database terms narrower | **Production cache only.** Not joined into qualification packs. |

## Rotating filament (z ≈ 0.032)

| Source | Use in this stage | Provider statement | Reach status |
|---|---|---|---|
| [Tudorache et al. 2025](https://arxiv.org/abs/2508.13053) Table 1 | fourteen HI member positions, PAs, inclinations | arXiv CC BY 4.0 on preprint | **Favourable for study.** Table values transcribed; no MIGHTEE cubes imported. |
| [MIGHTEE-H i DR1](https://arxiv.org/abs/2508.13053) | Underlying HI maps (not downloaded) | Survey acknowledgement required | **Unresolved for product** until MeerKAT / MIGHTEE terms are traced for commercial redistribution. |
| [DESI DR1](https://data.desi.lbl.gov/doc/acknowledgments/) Iron BGS_BRIGHT | Regional optical context in COSMOS strip | CC BY 4.0 | **Favourable** under [05B-1 register](../v18-stage05b-1/RIGHTS.md). Local hash-pinned parent file only; packs hold converted offsets, not FITS rows. |
| SDSS / Legacy imaging cited in paper | Morphology for spin alignment | See 05A / 05B-1 SDSS notes | **Not cleared** for commercial repackaging if stills need survey images. Sprites remain Reach analytic models. |
| Disperse filament spine (paper method) | Wider 15 Mpc filament geometry | Algorithmic reconstruction on galaxy positions | **Inferred.** Not reproduced in packs; card must separate observed galaxies from reconstructed spine. |

## Shared

- **Coma artistic checkpoint:** read-only verification against accepted `v18-stage05b-3a` scene hash; no new Coma data.
- **Packs (`*.pack.bin`):** offline display attributes only, same byte layout as accepted 04B-style fixtures. **Local and gitignored.**