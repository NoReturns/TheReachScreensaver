# REACH-LICENSING-WMAP-02
## Independent licensing audit

**Verdict: A. Redistribution permitted under documented terms.**

**Confidence: High.**

The Reach may publicly distribute `cmb-512.f16` within its free, informational screensaver without obtaining individual written permission from NASA.

This conclusion rests on three independently verified findings.

- The exact WMAP source file is included in NASA's LAMBDA AWS Open Data dataset.
- The published license for that dataset expressly states that its use is unrestricted.
- NASA's own media guidelines separately authorize factual, informational use of its material, including texture maps and computer simulations, without explicit permission.

The strongest evidence is that I downloaded both the NASA and AWS copies into memory and verified that their SHA-256 checksums match the project's retained scientific input exactly.

**Audit date for all external sources: 19 December 2026 UTC.**

## 1. Asset provenance

### Original scientific dataset

| Property | Verified finding |
|---|---|
| Runtime asset | `cmb-512.f16` |
| Original filename | `wmap_ilc_9yr_v5.fits` |
| Mission | Wilkinson Microwave Anisotropy Probe |
| Product | Internal Linear Combination (ILC) Map |
| Release | Nine-Year Data Release, DR5 |
| Product delivery date | 11 November 2012 |
| Origin | NASA WMAP Science Team |
| Archive | NASA Goddard Space Flight Center, HEASARC/LAMBDA |
| Original format | FITS, HEALPix NESTED |
| Resolution | NSIDE 512, 3,145,728 pixels |
| Scientific quantity | Thermodynamic temperature |
| Source size | 25,174,080 bytes |
| Recorded project retrieval | 17 December 2026 |

NASA identifies the exact filename and delivery date on its [WMAP DR5 ILC download page](https://lambda.gsfc.nasa.gov/product/wmap/dr5/ilc_map_get.html).

The [official FITS header](https://lambda.gsfc.nasa.gov/cgi-bin/fitsheader.cgi?fitsfile=%2Fdata%2Fmap%2Fdr5%2Fdfp%2Filc%2Fwmap_ilc_9yr_v5.fits) independently identifies the mission, observation period and product.

WMAP was developed by NASA Goddard in collaboration with Princeton University. The scientific product is attributable to the WMAP Science Team. [NASA mission background](https://science.nasa.gov/science-research/astrophysics/electromagnetic-spectrum/january-29-2015-astronomers-travel-in-time-and-space-with-light/).

### Exact source URLs

**Original NASA download**

https://lambda.gsfc.nasa.gov/data/map/dr5/dfp/ilc/wmap_ilc_9yr_v5.fits

**Equivalent AWS Open Data object**

https://nasa-lambda.s3.amazonaws.com/wmap/dr5/dfp/ilc/wmap_ilc_9yr_v5.fits

### Independent checksum verification

| Source | Bytes | SHA-256 comparison |
|---|---:|---|
| Retained project FITS | 25,174,080 | Match |
| Fresh NASA HTTPS retrieval | 25,174,080 | Match |
| Fresh AWS HTTPS retrieval | 25,174,080 | Match |
| Project provenance manifest | 25,174,080 | Match |
| Generator's required checksum | 25,174,080 | Match |

Source SHA-256:

```text
4501090f824f9140e916339f9e8e490333f6ffe4257a6ee6a02526c8640099a9
```

Runtime texture SHA-256:

```text
100d659a4f1336fa2aa143e99aa def96f4180b2967eec03c5774082e7696da31
```

The runtime hash, without grouping whitespace, is `100D659A4F1336FA2AA143E99AADEF96F4180B2967EEC03C5774082E7696DA31`.

These are independently calculated SHA-256 values. I did not locate a separately published NASA SHA-256 reference.

### Local evidence

- [Original FITS file](C:/Storage/Screensaver/development/v18-batch11-stage04/raw/wmap_ilc_9yr_v5.fits)
- [Provenance manifest](C:/Storage/Screensaver/development/v18-batch11-stage04/assets/cmb.json)
- [Texture generator](C:/Storage/Screensaver/development/v18-batch11-stage04/bake.py)
- [Derived texture](C:/Storage/Screensaver/development/v18-batch11-stage04/assets/cmb-512.f16)
- [Universe runtime consumer](C:/Storage/Universe/src/reach/cosmicScale/finale.js)

**Evidence classification: Proven by code, local file inspection and independent remote checksum verification.**

## 2. Transformations and third-party material

### Original NASA processing

NASA's ILC product combines the five WMAP frequency-band temperature maps to reduce Galactic foreground contamination. It uses regional weighting, smoothing and a Monte Carlo bias correction.

NASA documents this processing in its [ILC product description](https://lambda.gsfc.nasa.gov/product/wmap/dr5/ilc_map_info.html) and [Nine-Year Explanatory Supplement, section 2.3.1](https://lambda.gsfc.nasa.gov/product/wmap/current/pub_papers/nineyear/supplement/WMAP_supplement.pdf#page=88).

### The Reach processing

Inspection of `bake.py` establishes the following pipeline.

1. Verify the original FITS checksum.
2. Read the `TEMPERATURE` column.
3. Convert thermodynamic millikelvin to microkelvin.
4. Decode the NESTED HEALPix geometry using `pix2vec()` and `vec2pix()`.
5. Fit and subtract the arbitrary monopole and residual dipole.
6. Reproject the Galactic sky onto six cube faces.
7. Average 16 subsamples per output texel.
8. Normalize using 100 microkelvin per stored unit.
9. Encode as little-endian, half-precision floating-point values.

The result contains six 512 by 512 scalar temperature faces.

I independently executed the relevant generator calculations in memory, without executing its file-writing operations.

**Result: The regenerated texture matched the retained `cmb-512.f16` byte for byte.**

The Universe runtime's `createFinale()` and nested `load()` function fetch that filename and pass its contents to `composite()` for rendering.

### Third-party rights assessment

| Potential third-party contribution | Finding |
|---|---|
| Additional astronomical datasets | None incorporated by the texture generator |
| NASA published illustrations | None incorporated |
| Scientific paper figures | None incorporated |
| External photographs | None incorporated |
| Third-party colour maps | None embedded in this binary texture |
| NumPy and Astropy | Processing dependencies |
| HEALPix | Mathematical pixelization method implemented in the generator |
| Other cosmic journey assets | Separate runtime inputs, outside this texture |

The resulting texture contains transformed scientific measurements. The generator does not embed the processing libraries or reproduce a published NASA illustration.

The WMAP mission involved academic collaborators. Consequently, I would avoid relying solely on a blanket assertion that everything associated with WMAP is automatically a US government public-domain work. The published dataset permission supplies a stronger basis for this assessment.

**Finding: No separately restricted third-party material was identified in `cmb-512.f16`.**

## 3. Primary licensing evidence

### 3.1 AWS Open Data Registry

[ NASA Legacy Archive for Microwave Background Data Analysis - Registry of Open Data on AWS](https://registry.opendata.aws/nasa-lambda/)

Accessed 19 December 2026 UTC.

Under the explicit **License** heading:

> There are no restrictions on the use of this data.

The registry identifies LAMBDA as the dataset manager and includes WMAP among its hosted resources.

This statement is materially stronger than an announcement of free access. It appears in the licensing field and addresses use of the data.

The registry also provides a recommended citation format.

**Evidentiary weight: Very high.**

### 3.2 NASA's confirmation of AWS dataset coverage

[NASA LAMBDA - Accessing LAMBDA data in the Cloud](https://lambda.gsfc.nasa.gov/product/aws/)

Accessed 19 December 2026 UTC.

NASA explicitly confirms:

> Currently AWS hosts only COBE and WMAP datasets.

NASA also explains how its conventional download paths correspond to AWS object paths, including the WMAP-specific directory change from `map` to `wmap`.

Applying NASA's documented conversion produces the exact AWS object I retrieved and verified.

There is a discrepancy in the AWS registry's displayed WMAP resource path, which references `cobe/map/dr5`. NASA's own mapping instructions and the functioning AWS object resolve this discrepancy.

The matching file contents eliminate the concern that the registry might cover a different WMAP release, a different map or a reduced subset excluding our source.

**Evidentiary weight: Very high.**

### 3.3 Dataset-specific product documentation

- [WMAP DR5 ILC download page](https://lambda.gsfc.nasa.gov/product/wmap/dr5/ilc_map_get.html)
- [WMAP DR5 ILC product description](https://lambda.gsfc.nasa.gov/product/wmap/dr5/ilc_map_info.html)
- [Official FITS header](https://lambda.gsfc.nasa.gov/cgi-bin/fitsheader.cgi?fitsfile=%2Fdata%2Fmap%2Fdr5%2Fdfp%2Filc%2Fwmap_ilc_9yr_v5.fits)
- [WMAP mission and release overview](https://lambda.gsfc.nasa.gov/product/wmap/)

Accessed 19 December 2026 UTC.

These sources establish the identity and scientific construction of the exact product.

I found no product-specific condition requiring:

- Individual redistribution approval.
- Permission before modifying the measurements.
- Research-only use.
- Exclusion of downloadable software.
- Payment or royalties.
- Separate permission from a university collaborator.

The absence of such restrictions is supporting evidence. The affirmative AWS license remains the primary permission evidence.

### 3.4 NASA LAMBDA acknowledgement policy

[NASA LAMBDA - Mission and Use Acknowledgement Statement](https://lambda.gsfc.nasa.gov/contact/)

Accessed 19 December 2026 UTC.

NASA describes its acknowledgement policy using the wording:

> we request that you include the following acknowledgement in your publications

This is framed as a request associated with research publications.

I found no language making a particular acknowledgement a prerequisite for redistributing this dataset within software.

Nevertheless, The Reach should provide clear source attribution.

### 3.5 NASA Images and Media Guidelines

[NASA Brand Center - Images and Media](https://www.nasa.gov/nasa-brand-center/images-and-media/)

Accessed 19 December 2026 UTC.

NASA expressly discusses texture maps and computer graphical simulations within its educational and informational usage guidance.

The most directly applicable statement is:

> NASA content used in a factual manner that does not imply endorsement may be used without needing explicit permission.

NASA also expects acknowledgement and preserves restrictions concerning protected identifiers and third-party material.

This provides an independent permission basis applicable to The Reach's intended presentation.

**Evidentiary weight: High.**

## 4. Central question

### Does the AWS unrestricted-use statement apply to our exact source?

**Yes.**

The evidence chain is complete.

| Evidence | Result |
|---|---|
| NASA identifies the nine-year ILC product | Confirmed |
| NASA identifies its exact filename | Confirmed |
| AWS registry identifies WMAP data | Confirmed |
| NASA confirms WMAP cloud coverage | Confirmed |
| NASA documents the object-path conversion | Confirmed |
| Exact AWS object exists | Confirmed |
| AWS object matches the original NASA download | Confirmed |
| Both match The Reach's retained source | Confirmed |
| Retained source reproduces the runtime texture | Confirmed |
| AWS license states unrestricted use | Confirmed |

Downloading the original from NASA's conventional server does not create a material licensing distinction here. The published statement concerns the data, and the two copies are byte-identical. I found no condition limiting permission to files physically retrieved through AWS.

### Rights assessment

| Activity | Assessment |
|---|---|
| Free access and downloading | Permitted |
| Scientific processing | Permitted |
| Reprojection and resampling | Permitted |
| Conversion to a GPU texture | Permitted |
| Modification of numerical representation | Permitted |
| Public redistribution of derived data | Permitted under the documented terms |
| Inclusion in downloadable software | Permitted for the stated informational use |
| Offline installation and rendering | Permitted |
| Non-commercial distribution | Permitted |
| Commercial data use | No commercial exclusion in the dataset license. Separate NASA branding and commercial-media rules remain applicable |
| Attribution | Provide acknowledgement. No mandatory dataset-specific wording identified |
| NASA endorsement | Must not be implied |
| NASA logos and protected identifiers | Separate restrictions apply |
| Individual written NASA permission | Unnecessary for the stated use |

The registry does not enumerate every possible software distribution mechanism. Permission for derived software assets is an interpretation of its unrestricted-use language, reinforced by NASA's explicit informational-use guidance covering computer graphics.

## 5. Contradictory evidence and residual ambiguity

### NASA's public-domain wording

NASA's Brand Center contains broad cautionary language concerning imagery and public-domain status alongside its affirmative informational-use permissions.

These statements can coexist. A work can have restrictions on particular uses while remaining available under published permission for other uses.

The Reach should document its reliance on the published permissions without making an unnecessarily broad public-domain declaration.

**Effect on verdict: None.**

### AWS registry wording is not a formal standardized license

The registry does not identify CC0, CC BY or another standardized instrument. Its short license statement does not separately enumerate modification and redistribution rights.

That creates some interpretive uncertainty, particularly for hypothetical commercial exploitation.

However, the unrestricted-use statement, exact dataset verification and NASA's informational-use guidance collectively provide sufficient evidence for the proposed screensaver.

**Effect on verdict: Minor residual uncertainty, insufficient to require confirmation.**

### Scientific publication figures have different guidance

NASA's [WMAP publication images page](https://lambda.gsfc.nasa.gov/product/wmap/dr5/pub_papers/nineyear/basic_results/wmap_9yr_basic_results_images.html) offers scientific figures for presentations.

Those figures are separate from the numerical FITS product used by The Reach. Their publication-specific guidance does not establish a restriction on the independently generated texture.

**Effect on verdict: None.**

### Third-party and international rights

The NASA guidelines preserve third-party copyright protections. No separately identified third-party rights notice was found for this particular FITS product.

The assessment relies on affirmative published usage terms and does not assume that US federal copyright principles automatically settle every international jurisdiction.

**Effect on verdict: No identified material blocker.**

## 6. Recommended exact attribution

I recommend the following wording for the distributed third-party attribution document.

> **Cosmic Microwave Background - WMAP**
>
> Derived from the Wilkinson Microwave Anisotropy Probe (WMAP) Nine-Year Internal Linear Combination (ILC) Map, Data Release 5, NASA / WMAP Science Team.
>
> Source data provided by the Legacy Archive for Microwave Background Data Analysis (LAMBDA), part of HEASARC at NASA Goddard Space Flight Center.
>
> The Reach independently processed the original temperature measurements, removed the monopole and residual dipole, and resampled the data into a cube-map texture for visualization.
>
> Source: https://lambda.gsfc.nasa.gov/product/wmap/dr5/ilc_map_get.html
>
> Data usage terms: https://registry.opendata.aws/nasa-lambda/
>
> The Reach is an independent project. NASA has not endorsed or sponsored this software.

For an optional concise in-application credit:

> CMB data: NASA / WMAP Science Team, via HEASARC/LAMBDA. Visualization by The Reach.

The longer attribution is recommended for transparency and provenance. I found no requirement to reproduce that exact wording or display a permanent on-screen credit.

## 7. Final determination

**A. Redistribution permitted under documented terms.**

| Decision | Finding |
|---|---|
| Confidence | High |
| Individual written permission required | No |
| Dataset-specific redistribution restriction identified | No |
| Material unresolved licensing ambiguity | No |
| Suitable for public distribution in the stated screensaver | Yes |
| Recommended precaution | Include attribution and avoid implied endorsement |

The decisive evidence is the independently verified identity between The Reach's original scientific input and the exact object covered by the unrestricted AWS dataset statement.

I would consider this sufficient to resolve a licensing blocker specific to the WMAP texture. This assessment does not extend to unrelated Reach assets or constitute whole-package distribution clearance.

## 8. Audit closeout

- Repository inspection completed.
- NASA and AWS source identity independently verified.
- Runtime texture reproduced byte for byte in memory.
- Published licensing and acknowledgement guidance reviewed.
- No licensing registers changed.
- No source code or packaging gates changed.
- No installed files or release configuration changed.
- No commits, pushes or external correspondence.

**Stopped after research and assessment, as requested.**