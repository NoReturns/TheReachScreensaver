# V9 Stage 1 photograph attribution inventory

Prepared November 16, 2026 for eventual V9 packaging. This inventory does not authorize deployment. Existing photographs were not altered or downloaded again. File identity was checked against the isolated Stage 1 package build, not installed V8.

## Exact offline assets

| Destination | Universe source filename | Packaged filename | Size / dimensions | SHA-256 |
| --- | --- | --- | --- | --- |
| NGC 346 | `public/nebulae/ngc346.jpg` | `dist/nebulae/ngc346.jpg` | 146,027 bytes; 512 x 512 | `1385aff660c53a5ccb3b30775d123022ab34e85ab1fddbba19010419c5f84f61` |
| NGC 604 | `public/nebulae/ngc604.jpg` | `dist/nebulae/ngc604.jpg` | 80,091 bytes; 512 x 512 | `0487bc8bbfece099ef701315c07a589e5925a4f57c25a557dd3ea5d6e3434259` |

The isolated build uses `development/v9-stage1-evidence/build/nebulae/` as its output root. Both output JPEGs match the corresponding source byte-for-byte. `dist/` above is the eventual release folder convention.

## NGC 346

Original release: [Stellar sculptors in NGC 346, heic2502a](https://esahubble.org/images/heic2502a/), April 4, 2025. The original release page was read successfully during this stage.

Full original credit to retain: ESA/Hubble & NASA, A. Nota, P. Massey, E. Sabbi, C. Murray, M. Zamani (ESA/Hubble).

License: [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/), supported by the [ESA/Hubble usage terms](https://esahubble.org/copyright/) and Commons metadata. Preserve the full supplied credit, source and license links, and indicate alterations. ESA/Hubble asks for clear, readable credit with its wording retained.

Acquisition record in `scripts/fetch-nebulae.mjs`: [Commons file](https://commons.wikimedia.org/wiki/File:Stellar_sculptors_in_NGC_346_(heic2502a).jpg), title `Stellar sculptors in NGC 346 (heic2502a).jpg`. Commons identifies the same original release and authors.

Known pipeline: request a Commons thumbnail at width 1400, center-crop square, resize to 512 pixels, encode JPEG at quality 82 using macOS sips. The script describes the intended pipeline; no retained per-run log establishes every historic step for this exact byte sequence. Current 512-square dimensions and source association are consistent with that process. No byte comparison to a newly downloaded original was performed.

Suggested modification notice: "Cropped, resized and JPEG-encoded for The Reach. The image-derived three-dimensional point cloud is a visualization approximation, not measured nebula geometry."

Local `src/data/landmarkImages.ts` already records the principal authors and CC BY 4.0, but omits the final institutional qualifier `(ESA/Hubble)` after M. Zamani. Use the complete original credit above in the eventual package inventory; do not treat the shorter runtime text as the entire attribution record. No source-credit change was made in Stage 1.

## NGC 604

Existing source association: [Commons File:NGC 604.jpg](https://commons.wikimedia.org/wiki/File:NGC_604.jpg), as recorded by `scripts/fetch-nebulae.mjs`. Local credit in `landmarkImages.ts`: NASA, Hubble Space Telescope.

The retrieved Commons record declares public domain and identifies NASA, with Olorin31k at German Wikipedia also listed in its artist/uploader field. The uploader is not established as the image's scientific creator. No CC license is asserted for this asset.

**Unresolved discrepancy:** the same metadata's Credit field says `NGC 3132 credited to STScI(Hubblesite.org)`, which is a different object. It does not supply a reliable original NGC 604 release URL or full scientific-team credit. This may be a metadata error, but that explanation is not proven. Do not describe the exact asset's original provenance, object identification or redistribution status as fully verified on this evidence.

Keep the existing photograph unchanged for this authorized development fixture. Before eventual release packaging, resolve the exact original source/credit chain and confirm the image identity and applicable terms. No replacement, new download or broad asset clearance is authorized by this inventory.

Known processing: the same intended square-crop/resize/JPEG pipeline as NGC 346. Actual file is 512 x 512. Exact historic derivation lacks a retained per-run log or original-byte hash.

## Packaging obligations and limits

- Carry this inventory, or an equivalent complete record, offline with the future package. Retain the individual authors, source links, applicable license and modification notices.
- Do not relabel either photograph MIT. Image-derived cloud code is MIT; using the photo as its input does not erase asset obligations.
- Preserve Berk Comba / BigBrains attribution and the complete original MIT copyright, permission and disclaimer text for source code; retain the current relevant third-party notices and Three.js license.
- Hubble's V1 uses the existing procedural stellar representation; no photograph or model is added. This stage does not implement physical Cepheid pulsation.
- No installed V8 file, license, photograph or journey was modified. This is not a new clearance claim for other bundled assets.

Concise retrieved metadata is preserved in [image-source-metadata.json](v9-stage1-evidence/image-source-metadata.json). Source-specific claims above distinguish original ESA evidence from the unresolved NGC 604 Commons record.
