# 6. Scientific redistribution assessment

Primary registers: [v18-stage05b-1/RIGHTS.md](../v18-stage05b-1/RIGHTS.md), [v18-stage04a/REPORT.md](../v18-stage04a/REPORT.md), [v18-stage05b-3a/REPORT.md](../v18-stage05b-3a/REPORT.md).

## Summary table

| Population / use | Source | Commercial redistribution | Release posture |
|---|---|---|---|
| Boötes 05B-2A/2B preparation | DESI DR1 BGS_BRIGHT | **Favourable** (CC BY 4.0) | May ship derived packs with **full DESI acknowledgement** offline; manifest SHA-256 required |
| Coma 05B-3A/3B preparation | DESI Iron + literature tables | **Partial** | DESI favourable; **Veale/Harris** table republication not demonstrated; **hold mixed products** |
| Sloan 04A/04C-B fixture population | SDSS DR8 via astroML | **Not cleared** | ARC approval required per DR8 page; draft inquiry unsent; **reject** for public offline packs until resolved |
| Sloan DESI replacement test | DESI | Favourable | **05B-1 rejected** as complete replacement — loses surrounding selection; not automatic path |
| Local Sheet / Filament 05B-4 | McCall, DESI strip, MIGHTEE | **Not cleared** | Deferred destinations; superseded 05B-4A packs must not reuse |
| Batch 1–3 Solar/exoplanet | Literature, Horizons-style ephemeris | Generally OK for **code** | Attribute on cards; no bulk survey redistribution |
| Saturn rings | Procedural / reconstructed | N/A | No external survey packs |
| Planck CMB (finale) | Planck archive / LAMBDA | **Conditional** | Requires separate packaging study; HEALPix tiles, masks, attribution; **not started** |
| Cosmicflows production cache | CC BY article, narrower DB terms | **Production only** | Not joined into 05B qualification packs per 05B-4a RIGHTS |

## Packaging obligations (when DESI layers ship)

From RIGHTS register — non-exhaustive checklist for release engineering:

1. Input manifest with SHA-256, retrieval date, transformation log.  
2. **Complete** DESI acknowledgement block verbatim in offline notices (not link-only).  
3. Separate measured vs inferred vs illustrative fields in derived packs.  
4. Legacy Surveys / imaging crossmatch verification if any imaging fields included.  
5. No concatenation of SDSS rows with DESI without independent clearance.

## SDSS ARC inquiry

Draft letter exists in RIGHTS.md; **not sent** per stage record. Until response, treat **SDSS-derived Sloan fixture data as local research-only**.

## Recommended audit disposition

| Destination work | Redistributable offline pack today? |
|---|---|
| Boötes upgrade | Yes, with DESI compliance workflow |
| Coma new destination | **No** — release hold until table rights resolved |
| Sloan upgrade | **No** — blocker unless new DESI artistic pipeline accepted |
| Batches 1–3 | N/A (authored scenes) |
| Saturn | N/A |

Owner decision: whether Scope A **defers Coma and/or Sloan upgrade** to unblock earlier RC with batches only (**257 stops + upgrades without survey packs** impossible for Sloan — legacy production Sloan would remain if upgrade deferred).