# REACH-V18 Stage 05A | Cosmic destination discovery and selection audit

13 December 2026. Aster granted technical acceptance. The owner accepted the recommended batch in principle. Only Stage 05B-1 scientific data qualification is authorized. No implementation or final destination count is approved.

## Short answer

Cosmic-scale scenes can easily look alike: a field of galaxies, slightly denser somewhere. Of the structures assessed, few offer a different experience. This audit recommends four new encounters at most as high priority, and improving two or three that exist.

**Recommended first batch, three items:**

1. **Data source gate.** Test whether DESI Data Release 1 can replace the restricted SDSS DR8 sample behind the Sloan Great Wall. DESI states a CC BY 4.0 licence that allows commercial use. This would settle most of the open redistribution requirement and it feeds both items below.
2. **Boötes Void upgrade.** Replace the schematic rim with observed galaxies. The scene is about absence, the opposite of the wall.
3. **Coma Cluster, new.** Arrive inside a crowd of galaxies at close to true scale. The production catalogue has no encounter with a rich cluster as a place.

**Next, as still concepts only:** the Local Sheet ("Council of Giants") and the rotating galaxy filament at z = 0.032.

**Decision recorded.** Return for owner and Aster review before checkpointing 05B-1. Both still concepts remain deferred.

## How to read this

- *Observed* means measured by the cited survey. *Inferred* means produced by a model or algorithm from measurements. *Illustrative* means invented for presentation. *Estimate* marks my engineering judgement.
- Distances computed here are present-day comoving, with H0 = 70, matter 0.30 and lambda 0.70, matching `ReachCosmology.ts`. Papers use several conventions, so quoted extents are not always directly comparable.
- Rights entries record what each provider states. They are not legal advice. Publicly downloadable does not mean cleared.
- I read abstracts, selected passages and the linked terms pages. I did not download catalogues or read every paper in full.
- DESI counts are aggregate queries against the public archive made for this audit. They use rectangular sky and redshift boxes, so they show availability, not membership.

## 1. Baseline

The authoritative order in Universe `src/reach/ReachAudit02Order.json` holds 250 destinations. The timing catalogue, classification file and generated production itinerary hold the same 250 identifiers.

| Class | Count |
|---|---:|
| Sol System | 49 |
| Milky Way | 64 |
| Local Group | 37 |
| Extragalactic: galaxies, groups, clusters, black holes and active nuclei | 96 |
| Large scale: Quipu, Boötes Void, Sloan Great Wall, Slug Nebula | 4 |

The nine entries classed as clusters are local events seen in clusters: lensed arcs, radio relics, a gas bridge, an orphan cloud, stellar knots, a merger and Markarian's Chain. Virgo has many stops, all of single galaxies or small scenes. **No destination shows a rich cluster as a whole, and none shows a supercluster apart from the walls and Quipu.** Coma, the Perseus Cluster as a whole, and Virgo as a node are absent.

## 2. Existing destinations

| Destination | Present scene | Classification | Recommendation |
|---|---|---|---|
| **Sloan Great Wall** | Synthetic corrugated sheet | **Potential V18 upgrade, in progress** | Keep the accepted Concept B path and .95 density. Settle the data source before production work. A DESI population would be a different set of galaxies, so it needs the surroundings reselected and a new still review. |
| **Boötes Void** | Synthetic rim, 16 tracers inside, opening composed for the camera | **Potential V18 upgrade** | Strongest upgrade. Observed galaxies would make the rim, the far side and the few interior galaxies real. See the radius question below. |
| **Quipu** | Nine-node authored spine with four branches, 19 sites | **Requires additional scientific data** | Keep for now. The authored sites are not the survey's clusters. The published table lists 68 member clusters, which could replace the invented nodes cheaply. A galaxy-field treatment is not supported: DESI covers only part of the structure, and Quipu's identity is its knotted cord. |
| **Slug Nebula** | Ray-marched glowing gas thread | **Retain** | Already distinct. It shows gas at z = 2.28, not galaxies. V18 sprites add nothing. |
| **Markarian's Chain** | Seven enlarged members in compressed depth | **Retain** | Works as a group scene. Revisit only if a Virgo node is selected. |
| **Virgo H-alpha Bridge, Abell 1367 cloud, NGC 1275** | Local gas | **Retain** | The subject is the gas. A galaxy population would distract. |
| **Bullet Cluster** | Galaxies, displaced gas, inferred mass contours | **Retain** | A sparse background of members could be reused later. Optional. |
| **Abell 3376** | Radio relics around 43 sites | **Retain** | As above. |
| **Stephan's Quintet, Cartwheel, Cosmic Horseshoe** | Fixed observed image on a plane | **Retain** | Real parallax **requires distinct rendering technology**, and the image view angle must be kept. |
| **Refsdal, Sunburst Arc, Dragon Arc, Einstein Cross, Zigzag** | Alignment-dependent lenses | **Retain** | Free camera movement **requires distinct rendering technology** (live lensing). |
| **Antennae, Mice, Taffy, Arp 194 and other pairs** | Local interacting galaxies | **Retain** | Not a cosmic-scale population problem. |

**Boötes radius question.** The production record stores a historical survey-fit radius of 62 Mpc in its original convention and correctly keeps it separate from navigation. [Kirshner et al. 1987](https://ui.adsabs.harvard.edu/abs/1987ApJ...314..493K/abstract) give that radius with a centre at 15,500 km/s. Their [earlier report](https://ui.adsabs.harvard.edu/abs/1983IAUS..104..197K/abstract) describes a sphere 6,000 km/s across, which is about 43 Mpc in radius at H0 = 70. The two agree only if the 62 Mpc figure used H0 near 50. That is my inference. Confirm it from the full paper before overlaying observed galaxies, or the rim will sit in the wrong place.

## 3. The finding that matters most: data

### DESI Data Release 1

The [DESI licence page](https://data.desi.lbl.gov/doc/acknowledgments/) applies CC BY 4.0 and explicitly permits copying, adaptation and commercial use with attribution. This is the clearest grant found for a large galaxy redshift sample. [Release 1](https://data.desi.lbl.gov/doc/releases/) is the latest spectroscopic release listed. Its [value-added catalogues](https://data.desi.lbl.gov/doc/releases/dr1/) include galaxy groups and the [DESIVAST voids](https://arxiv.org/abs/2411.00148).

Galaxies with good redshifts in DESI DR1, queried 13 December 2026 from `desi_dr1.zpix` at [NOIRLab Astro Data Lab](https://datalab.noirlab.edu/desi/):

| Region | Sky box, RA / Dec in degrees | Redshift | Galaxies |
|---|---|---|---:|
| Sloan Great Wall | 150 to 220 / -4 to 8 | .060 to .100 | 87,270 |
| Sloan core, SCl 027 | 195 to 212 / -3 to 8 | .070 to .090 | 16,052 |
| Boötes Void and rim | 205 to 245 / 28 to 62 | .035 to .070 | 25,680 |
| Coma, wide | 180 to 210 / 16 to 40 | .015 to .035 | 5,340 |
| Coma, inner 3 degrees | 193.5 to 196.5 / 26.5 to 29.5 | .015 to .032 | 1,919 |
| Corona Borealis | 225 to 240 / 24 to 36 | .060 to .085 | 9,411 |
| Hercules cluster trio | 234 to 250 / 10 to 28 | .028 to .048 | 6,112 |
| Filament at z = 0.032 | 145 to 155 / -2 to 7 | .028 to .036 | 882 |
| Saraswati | 345 to 15 / -3 to 3 | .250 to .310 | 17,396 |
| Perseus-Pisces | 0 to 55 / 20 to 46 | .012 to .025 | 1,216, stops near Dec 33 and RA 41 |
| Quipu, northern part | 28 to 60 / -5 to 35 | .030 to .060 | 9,288 |
| Shapley | 193 to 213 / -44 to -27 | .038 to .056 | 0 |

For scale, the accepted 04A fixture holds 21,104 galaxies and the surrounding context 132,702.

**Limits.** These boxes say nothing about holes inside them. DESI DR1 is an unfinished survey with tile gaps. A gap could pass for a void, which would be a serious error in the Boötes scene. DESI also excludes [very bright objects by design](https://arxiv.org/abs/2208.08512). One [Coma study](https://arxiv.org/abs/2602.19050) added SDSS spectra to recover the bright galaxies. Both must be checked before adoption. I tried to map the gaps during this audit, but the archive stopped accepting connections, so that check did not run.

### SDSS: the terms now conflict

Stage 04A relied on the [DR8 page](https://www.sdss3.org/dr8/), which requires explicit approval from the Astrophysical Research Consortium (ARC) for commercial use. The current [SDSS policy page](https://www.sdss.org/collaboration/image-use-policy/) says data in its public releases are considered public domain. I cannot tell whether the later statement overrides the DR8 terms for data packaged by astroML. Keep every existing restriction. If DESI proves unsuitable, the owner could ask ARC for written confirmation.

### Rights matrix

| Source | Useful for | Provider's statement | Status for Reach |
|---|---|---|---|
| [DESI DR1](https://data.desi.lbl.gov/doc/acknowledgments/) | Sloan, Boötes, Coma, Corona Borealis, filament | CC BY 4.0, commercial use allowed, specific citation and acknowledgement | **Favourable.** Carry the full acknowledgement and state changes. |
| SDSS DR8 via astroML | Present Sloan fixture | Approval needed for commercial use | **Not cleared.** Local only. |
| [SDSS, current policy](https://www.sdss.org/collaboration/image-use-policy/) | Bright galaxies missing from DESI | Public domain data, CC BY images | **Promising, conflicts with DR8 page.** Get confirmation. |
| [2MASS Redshift Survey](https://data.nasa.gov/dataset/2mass-redshift-survey-2mrs-catalog) | Perseus-Pisces, Local Sheet surroundings, all-sky context | NASA portal points to US government works | **Probably favourable.** Authors include non-government staff, so confirm. |
| [Updated Nearby Galaxy Catalog](https://heasarc.gsfc.nasa.gov/w3browse/all/neargalcat.html) | Local Sheet | Public at HEASARC, no explicit licence found | **Unresolved.** |
| [Quipu paper and table](https://doi.org/10.1051/0004-6361/202453582) | Quipu nodes | Journal article CC BY 4.0. The arXiv copy is CC BY-NC-SA. | **Favourable from the journal version.** Confirm the [CDS table](https://doi.org/10.26093/cds/vizier.36950059) separately. |
| [VizieR and CDS tables](https://cds.unistra.fr/legals/) | Shapley velocities and others | Licence set per dataset. Records point to a page that returned 404 today. | **Check each table.** |
| [Extragalactic Distance Database](https://edd.ifa.hawaii.edu/terms.php) | Local distances, Cosmicflows | Research and education, rights stay with authors | **Not cleared for a product.** |
| [Cosmicflows-4](https://doi.org/10.3847/1538-4357/ac94d8) | Flow fields, distances | Article CC BY 4.0, database terms narrower | **Unresolved.** Use only the article's own tables if needed. |
| [Virgo Filaments II](https://doi.org/10.3847/1538-4365/ac45f7) | Virgo node | Article CC BY 4.0, compiled from HyperLeda, NED and others | **Promising.** Confirm upstream sources. |
| [Local void catalogue](https://voids.cosmictwin.org/) | Void centres and shapes | Article CC BY 4.0, repository shows no licence | **Article usable, files unresolved.** |
| [ESO archive](https://www.hq.eso.org/cms/eso-data-access-policy.html) | SSA22 and other MUSE data | CC BY 4.0 | **Favourable.** Reduced maps in papers have separate terms. |
| [MAST, Hubble and JWST](https://archive.stsci.edu/publishing/data-use) | High-redshift groups | Mostly public domain, with listed exceptions | **Favourable, check each product.** |
| [Euclid at IRSA](https://irsa.ipac.caltech.edu/data_use_terms.html) | Deep fields | CC BY-NC 3.0 IGO | **Unsuitable for commercial use.** |
| eROSITA DR1 | Abell 3391/95 gas | Acknowledgement text found, licence not found | **Unresolved.** |

## 4. High-priority new candidates

Ordered by confidence. Preparation and rendering figures are estimates based on the 04C-B fixture, which drew 188,829 points with 17.37 MB of attributes at 1.2 ms median CPU submission time.

### A. Coma Cluster

| | |
|---|---|
| Identities | Abell 1656 |
| Class and significance | Rich nearby cluster and a node where filaments meet. [Malavasi et al.](https://arxiv.org/abs/1910.11879) find three secure filaments within a 75 Mpc study region, one leading towards Abell 1367. |
| Distance and extent | z = .023, about 98 Mpc or 320 million light-years. Core scene a few Mpc across, surroundings tens of Mpc. |
| Data | DESI DR1, table above. DESI and SDSS together are over 92% complete for galaxies brighter than magnitude 19.5 in a field around the core ([Coma study](https://arxiv.org/abs/2602.19050)). Positions, redshifts and brightness are observed. |
| Uncertainty | Member velocities stretch the cluster into a false spike towards Earth. Depth inside the core is therefore **not observed** and must be reconstructed statistically. Say so on the card. |
| Scene | Cross a thinning outer field, then galaxies on every side. Two giant ellipticals, NGC 4889 and NGC 4874, hold the centre. Mostly smooth, warm, elliptical galaxies, unlike the blue spirals elsewhere. |
| Feel | Crowded, close, enclosed. |
| Three displays | The giants near centre, members passing close on the side displays at different depths. |
| Observation motion | A slow move between near members. Large parallax from little travel. |
| Distinct because | Galaxies sit a few hundred kpc apart (estimate), so they can be shown near **true size**. The Sloan scene needs them enlarged tenfold. |
| Architecture | V18 resident population. About 5,000 local members plus a few thousand context galaxies. Lighter than 04C-B. |
| New capability | Several resolved elliptical galaxies at once, beyond the single detailed galaxy accepted so far. Statistical depth reconstruction. Overlap control in the core. |

### B. Local Sheet, the Council of Giants

| | |
|---|---|
| Identities | Local Sheet. The name Council of Giants is from [McCall 2014](https://arxiv.org/abs/1403.3667). |
| Class and significance | The thin layer of galaxies that contains our own Local Group. Giants lie about a ring of radius 3.75 Mpc, scattered only about 0.23 Mpc from its plane. Centaurus A and Maffei 1 stand on opposite sides. |
| Distance and extent | Centre 0.8 Mpc from the Sun. The sheet is about 10 Mpc across. The [Local Void](https://arxiv.org/abs/1905.08329) begins about 1 Mpc away on one side. |
| Data | [869 nearby galaxies](https://arxiv.org/abs/1303.5328) with individual distances, many measured directly. **The best three-dimensional data of any candidate**, free of redshift distortion. |
| Uncertainty | Dust hides galaxies near the Milky Way's plane, and some distances remain weak. McCall notes the ring may be an accidental arrangement. |
| Scene | Begin above a loose ring of individually recognizable galaxies. Descend until the ring closes into a thin line, with emptiness on one side. |
| Feel | Sparse, orderly, familiar. |
| Three displays | Edge-on, the sheet crosses all three displays as one line with darkness above. This suits the panorama better than any other candidate. |
| Observation motion | A slow tilt through the plane. The change of shape carries the scene. |
| Distinct because | A dozen or so known galaxies instead of thousands. Several, such as M81, M82, Centaurus A, M64 and NGC 253, are already destinations. |
| Architecture | V18 sprites with authored galaxy models. Hundreds of objects, so trivial population cost. |
| New capability | Consistent appearance with existing galaxy encounters. At true scale a typical disc a megaparsec away spans under 2 degrees, so some enlargement or a path close to members is needed. |
| Risk | Very few objects may look empty. Judge still concepts first. Keep it separate from The Journey Home, which may pass through the same region. |

### C. Rotating filament at z = 0.032

| | |
|---|---|
| Identities | No common name. Reported by [Tudorache et al. 2025](https://arxiv.org/abs/2508.13053) from the MeerKAT MIGHTEE survey, in the COSMOS field. |
| Class and significance | Fourteen gas-rich galaxies form a thin line 1.7 Mpc long inside a filament of at least 15 Mpc. The authors report strong evidence that galaxies orbit the filament's spine and that their spins tend to align with it. |
| Distance and extent | About 136 Mpc or 440 million light-years. |
| Data | DESI and SDSS optical galaxies plus HI maps and orientations for the 14. |
| Uncertainty | Based on one small sample and one algorithmic spine. The alignment is statistical (mean 0.64 ± 0.05), not a neat row of matching discs. Line-of-sight velocity is also used as distance, so depth and rotation are entangled. |
| Scene | Travel beside a string of spiral galaxies receding into the distance, each tilted, the faint wider filament around them. |
| Feel | Linear, quiet, rhythmic. |
| Three displays | One near spiral at the side, the line running across to a far vanishing point. |
| Observation motion | Disc rotation and a slow orbital drift about the spine can be shown as **modeled motion**, if labelled. Positions on the navigation record stay fixed. |
| Distinct because | A filament at the scale of individual galaxies. Quipu, the Sloan wall and Perseus-Pisces are all seen from far outside. |
| Architecture | Few hundred sprites, with the 14 resolved. |
| New capability | Resolved spirals for a whole group. This is shared with Coma. |
| Risk | The finding is recent. Wait for independent confirmation before promising rotation on the card. |

**Perseus-Pisces is the fourth.** Scientifically it is the classic nearby filament, but the data are not ready. It is listed below as the first reserve and should replace C if the owner prefers a famous large ridge.

## 5. Secondary candidates worth retaining

| Candidate | Science and data | What it would look like | Why it waits |
|---|---|---|---|
| **Perseus-Pisces Supercluster** (Abell 426, Abell 347, Abell 262, NGC 383 group) | z about .017, about 73 Mpc. A main spine of [nearly 50 Mpc in each of two studied regions](https://arxiv.org/abs/2511.05925), with a multi-branched network. [X-ray clusters](https://arxiv.org/abs/2105.14051) trace it behind the Milky Way. The 2025 study compiled 903 and 1,849 galaxies from several databases. | A ridge followed lengthwise with a clear void in front. | DESI covers only the southern part. Needs 2MRS and others, each with its own rights check. Must avoid repeating Quipu's cord. |
| **Virgo as a node** | The nearest cluster, with [13 catalogued filaments and about 7,000 galaxies](https://arxiv.org/abs/2110.13797). | A hub with spokes, entered along one spoke. | Overlaps Coma and the many Virgo stops. Choose one cluster first. |
| **Corona Borealis Supercluster** (Abell 2065, 2061, 2067, 2089) | z about .072, about 300 Mpc. [Main clusters may merge into one bound system](https://arxiv.org/abs/2103.02326). Good DESI coverage. | Several dense knots close together in one view. | Choose at most one supercluster core. This one has the clearest data rights. |
| **Shapley Supercluster** (SCl 124) | z about .048, about 200 Mpc. [23 X-ray clusters across 90 Mpc, the highest overdensity of five superstructures](https://doi.org/10.1051/0004-6361/202453582). [10,719 galaxies with velocities](https://arxiv.org/abs/2002.05977). | As Corona Borealis, richer and more famous. | No DESI coverage. Table licence unresolved. Prefer it over Corona Borealis only if rights clear. |
| **Abell 3391/95** | z = .0555. [X-ray gas filament 15 Mpc long with a bridge between clusters](https://arxiv.org/abs/2012.08491), confirmed with [about 1 keV gas](https://arxiv.org/abs/2311.07488). | Clusters joined by dim hot gas, with infalling clumps. Very different from galaxy points. | Needs extended gas rendering and eROSITA terms. The glow is invisible to the eye and must be labelled false colour. |
| **SSA22 filaments** | z = 3.1. [Hydrogen filaments over 1 Mpc linking young galaxies](https://arxiv.org/abs/1910.01324). | A branching network of glowing gas with embedded galaxies. | Must differ from Slug. Network against single thread is a real but modest difference. Depth is mostly illustrative. |
| **SPT2349-56** | z = 4.3. [23 galaxies in a core 300 kpc across](https://arxiv.org/abs/2002.11600). | A tight swarm of dusty star-forming galaxies, shown as they were 12 billion years ago. | Optical appearance is barely known, so most detail is illustrative. |
| **Cosmic Vine** | z = 3.44. [20 galaxies along about 4 by 0.2 Mpc](https://arxiv.org/abs/2311.04867), later [136 confirmed members](https://arxiv.org/abs/2510.23549). | A narrow ribbon of early galaxies. | Similar to candidate C, with far weaker depth. |
| **Leo Ring** | [Intergalactic hydrogen ring about 200 kpc across](https://arxiv.org/abs/2101.10348) near M105 and M96. | A broken ring of gas around an ordinary galaxy pair. | Radio emission, false colour. Small-scale gas scene rather than a V18 subject. |

## 6. Rejected or deferred

| Candidate | Decision | Reason |
|---|---|---|
| Saraswati Supercluster | Reject | Excellent data, but another wall, [at least 200 Mpc across](https://arxiv.org/abs/1707.03082) and much farther than Sloan. Visually the same galaxies rearranged. |
| South Pole Wall | Reject | [Derived mainly from galaxy motions](https://arxiv.org/abs/2007.04414), close to the Milky Way's dust and the survey limit. A third wall. |
| Serpens-Corona Borealis, Hercules and Sculptor-Pegasus superstructures | Reject | Same method and look as Quipu. |
| Hercules cluster, Abell 2151 | Reserve only | [Five subclusters](https://arxiv.org/abs/2111.03053) and many spirals. A fair alternative to Coma, not an addition. |
| Eridanus Supervoid | Reject | A second void, [mapped through lensing and photometric galaxies](https://arxiv.org/abs/2112.07699). Its interest is the CMB Cold Spot, which belongs to the later CMB stage. |
| Other DESI or local voids | Reject | One void encounter is enough. |
| Ho'oleilana | Defer to the CMB-stage discussion | A [proposed baryon acoustic shell of 155 Mpc radius](https://arxiv.org/abs/2309.00677). Elegant, but such shells are expected to be only a few percent denser than average. Drawing a visible bubble would mislead. |
| Laniakea and basins of attraction | Defer | Defined by flow, not by light. Needs streamline rendering and field data with unclear terms. Its boundary is [disputed by newer analysis](https://arxiv.org/abs/2409.17261). Animated flow would also press against the rule on cosmological drift. |
| Vela Supercluster | Defer | [Hidden behind the Milky Way](https://arxiv.org/abs/2411.07084), still being mapped. |
| Giant Arc, Big Ring and similar | Reject | Sparse absorption detections, not visible structures. [Independent work](https://arxiv.org/abs/2505.11072) finds patterns like the Giant Arc common in random data. The [discoverers disagree](https://arxiv.org/abs/2402.07591) for the Big Ring. |
| Hyperion and COSMOS-z3.1-A | Defer | Proto-superclusters at z = [2.45](https://arxiv.org/abs/1806.06073) and [3.1](https://www.physics.purdue.edu/news/2026/purdue-astronomers-uncover-massive-structures-in-the-young-universe.html). Huge, but depth relies heavily on statistical density mapping. No crisp shape. |
| MUSE Ultra Deep Field filament | Reject | [Beautiful data](https://arxiv.org/abs/2406.17035), but a gas thread between quasars is Slug again. |
| Abell 2744 | Reject for now | [Real hot-gas filaments](https://www.esa.int/Science_Exploration/Space_Science/Cosmic_filaments_exposed_near_huge_cluster), but Abell 3391/95 shows the idea better and the catalogue already has several lensing clusters. |
| Hickson 44, Copeland Septet, Seyfert's Sextet | Reject | Stephan's Quintet and the interacting pairs cover this. |
| VGS_31 | Reject as a destination | [Three galaxies in a line inside a void](https://arxiv.org/abs/1303.0538). Charming, small, and a different void from Boötes. |

## 7. Visual variety check

The question for each scene is what a viewer would remember.

| Scene | Dominant shape | Density | Galaxy size on screen | Memory |
|---|---|---|---|---|
| Sloan, existing | Sheet, passed through | High, layered | Small, enlarged | Coming out the far side |
| Boötes, upgrade | Hollow | Very low centre | Small | Darkness, and how far the other side is |
| Quipu, existing | Knotted cord | Medium | Points | Length and branching |
| Slug, existing | Glowing gas thread | Continuous | None | Light in the gas |
| Coma, proposed | Surrounding crowd | Very high | Large | Being among them |
| Local Sheet, proposed | Ring that becomes a line | Very sparse | Medium, known | Recognizing neighbours |
| Filament, proposed | String of discs | Low, linear | Large spirals | Discs in procession |
| Perseus-Pisces, reserve | Long ridge | Medium | Small | Closest to Quipu and Sloan |
| Corona Borealis or Shapley, reserve | Cluster of knots | High | Small | Closest to Coma and Sloan |

The reserve scenes are weaker mainly because they sit between two others.

## 8. Shared rendering requirements

**Ready to reuse from accepted isolated work:** camera-relative galaxy sprites, the offline surrounding selection, density exposure, guarded three-slice panorama, and the 10,000-member starting budget per context.

**Needed by more than one candidate:**

| Capability | Needed by | Size, estimated |
|---|---|---|
| Survey footprint mask, so gaps are never shown as voids | Sloan, Boötes, Coma | Small, offline |
| Bright-galaxy supplement with duplicate removal | Sloan, Boötes, Coma | Small, offline |
| Finger-of-God treatment, labelled as reconstruction | Coma, any cluster core | Medium, offline |
| About 5 to 15 resolved galaxies at once, with stable sprite-to-detail change | Coma, filament, Local Sheet | Medium to large. The main new runtime work, and a limited case of the open aggregate-to-individual handoff. |
| Extended dim gas | Abell 3391/95, SSA22, Leo Ring | Large. Not needed for the first batch. |

**Still open for every production use:** live resource preparation, the unexplained Stage 03 compilation wait, the general aggregate-to-individual handoff, end-to-end HDD preparation, native three-monitor performance and data redistribution clearance. Nothing in this audit closes them.

## 9. Recommended order

1. **05B-1, DESI data gate.** Footprint, bright-end and duplicate checks for Sloan, Boötes and Coma. Compare with the accepted 04A population. Output is a yes or no on DESI plus an attribution record. No imagery.
2. **05B-2, Boötes Void.** Still concepts, then a path. Resolve the radius question first. Depends on step 1.
3. **05B-3, Coma Cluster.** Still concepts with the multi-galaxy detail test. Depends on step 1.
4. **Concept stills only** for the Local Sheet and rotating filament. Decide from pictures whether either deserves a build.
5. **Quipu nodes** from the published cluster table, if the owner wants a cheap accuracy gain.
6. Reconsider one supercluster core and one gas scene after the above. Not before.

The Sloan Great Wall owner motion review can proceed independently. The CMB, last-scattering surface, particle horizon and The Journey Home remain separate stages.

## 10. Suggested agent allocation

| Work | Agent | Reason |
|---|---|---|
| Data gate and scientific preparation | One agent, alone, first | Everything downstream depends on one agreed population. |
| Boötes and Coma | One agent in sequence, or two after the gate closes | Shared preparation code. Two agents must own separate fixture folders and treat the shared data as read only. |
| Multi-galaxy detail | Whoever does Coma | The test scene and the capability belong together. |
| Scientific review of card wording and depth claims | A separate read-only reviewer | Independent check of observed against reconstructed. |
| Artistic direction and selection | Aster and the owner | Stills first, motion later. |

Parallel scene agents before the data gate would produce scenes that need rebuilding.

## 11. Not verified

- DESI sky uniformity, duplicates and bright-galaxy losses in any region. The planned footprint and Boötes density check failed because the archive was unavailable, so the void has not been shown to appear in this sample.
- Membership for any candidate. Counts are boxes.
- Which rights statement governs SDSS DR8 data, plus every entry marked unresolved.
- The Hubble constant behind the 62 Mpc Boötes radius.
- Any appearance. No images were made, and scene descriptions are proposals.
- All cost figures for new scenes, which are estimates.

## 12. Files and scope

This report is the only file added by the audit. The authorized Stage 04C-B checkpoint is local commit `400df47`. No production catalogue, route, timing, renderer, Universe or installed files changed. No catalogue was downloaded. No fullscreen run, installation or push.
