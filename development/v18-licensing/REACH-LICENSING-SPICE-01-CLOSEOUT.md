# REACH-LICENSING-SPICE-01: NAIF clearance of the converted ephemeris

December 22, 2026. **LIC-SPICE is closed. RIGHTS-02 is closed.** NAIF places no restrictions or additional conditions on the use
described to it.

## The answer

| Field | Value |
|---|---|
| From | Boris Semenov, PDS NAIF Node Manager, NASA Jet Propulsion Laboratory (`jpl.nasa.gov`) |
| Date | Tuesday, December 22, 2026, 13:22:40 UTC |
| Subject | Re: [EXTERNAL] Permission clarification - Redistribution of converted SPICE ephemeris data |
| Message-ID | `<E97E1DD6-F553-46A8-B9E9-67761B8F0F19@jpl.nasa.gov>` |

Exact and complete text, without greeting and signature:

> There are no restrictions or additional conditions on the described usage of SPICE and currently publicly available kernels.

## The evidence file

`development/v18-licensing/[EXTERNAL] Permission clarification - Redistribution of converted SPICE ephemeris data.eml`

- 35,072 bytes, SHA-256 `c6ba2eeefdcea8fcfe7fa8c267a9dddc969b2e77ea28c5d217141faa9988af7d`. Unmodified.
- **Kept on disk only, on purpose not in Git.** It contains the owner's private name and email address, and this branch is on a public
  remote. Do not stage it. It is the only copy known to this record, so it needs a backup outside the repository.
- Authenticity: the headers written by the receiving server (Google) report DKIM, SPF and DMARC as passed for `jpl.nasa.gov`. The
  signature was not verified again here.

## What was asked

The owner's letter of December 21, 2026 is quoted in full in the reply. It described the use as follows:

- An offline application with a bundled dataset of position coefficients for 2020 to 2050.
- Coefficients extracted from publicly available planetary and satellite SPK kernels and stored in a custom binary format.
- A separate position table for Hyperion, derived from SAT441.
- The Reach named as producer; sources, checksums and transformations documented. Not a SPICE kernel, and not presented as an official
  NASA, JPL or NAIF product.

| Question | Result |
|---|---|
| May the converted dataset be redistributed with a free, open-source application? | Yes |
| Are the described attribution and provenance measures sufficient? | Yes. No other wording was asked for |
| Are there more restrictions if third parties redistribute it or use it in a commercial application? | None |

NAIF answered the three questions together, in one sentence. The table is this project's reading of that sentence.

## Differences from the draft in the repository

The letter that was sent is shorter than the [draft](../release-v18/NAIF-REQUEST.md). It did not name the seven kernels, the file size or
the age of the Uranus kernel. The answer covers "currently publicly available kernels", so that was checked on December 22, 2026: all
seven are still offered on NAIF's public server, with the byte sizes in Universe `scripts/reach-ephemeris/source-lock.json`.

`de440s`, `mar099s`, `jup365`, `sat441`, `nep097`, `plu060`, and `ura111l` in `satellites/a_old_versions`.

Only size and availability were checked; the files were not downloaded again.

## Scope

**Cleared:** `dist/reach-kernel/` in RC5, as far as it comes from those seven kernels, and the Hyperion table in Universe
`src/reach/ReachV18Batch2Ephemeris.json`.

| File in RC5 | SHA-256 |
|---|---|
| `positions.bin` | `6ee0ad65fcf49edd5f45f0751d62983bf7c45f9f18e3c03b324c78945fe7b108` |
| `index.json` | `2f95b882529865a024268623fea123e32c3033c950f1bcd66a296c3da9d3ce06` |
| `PROVENANCE.txt` | `0edd132d48ce1f48c778b0cfa655234db7f5bab6aea07380941bfc331a355e18` |

**Not covered by this answer:**

- The small bodies in the same pack. They come from JPL Horizons and rest on the public domain statement of JPL's Solar System Dynamics
  site ([audit](../release-v18/RIGHTS-AUDIT.md#ephemeris-pack)).
- Other NASA data, images and maps. The Mercury map in particular stays limited to free, non-commercial use, so this answer does not
  clear The Reach as a whole for a paid edition.
- A materially different use, or kernels that are not publicly available.

## Obligations kept

The answer rests on the attribution and provenance that the letter described. They stay: `PROVENANCE.txt` with the pack,
`CREDITS.txt`, `packaging/ATTRIBUTION.md`, Universe `NOTICE.md`, the name of the producer and the statement that this is not an official
product. No packaged file changes, so RC5 and its hashes stay valid.

Reopen LIC-SPICE if NAIF writes something that contradicts this, or if the use changes.
