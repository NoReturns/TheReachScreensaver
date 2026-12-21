# Saturn rings S1: scientific inventory and source qualifications

The candidate's single radial model is `opticalDepth(r)` in Universe `src/render/saturn/profile.ts`. The visible sheet
(L0), the particle swarms (L1) and the ring shadow on Saturn all read it, through the same transmission tables.

## Provenance labels

| Label | Meaning |
|---|---|
| **NSSDC** | NASA NSSDC *Saturnian Rings Fact Sheet* (D. R. Williams; last updated 19 April 2022), fetched and read on 2026-12-16. Its extracted table drops empty cells, so only the radius and optical-depth columns are unambiguous. Its thickness and albedo values are used only as ranges. |
| **recalled** | Cassini-era literature, as recalled during S1 and **not re-read in S1**: Colwell et al. 2009, *The Structure of Saturn's Rings* (in *Saturn from Cassini-Huygens*, Springer), for region character, plateaus and optical-depth ranges; French et al. 2016 (*Icarus*, Cassini Division edges); Bosh et al. 2002 (*Icarus* 157, F ring); Jacobson et al. 2006 (Saturn GM); Cuzzi et al. 2009 (ring colour). These need checking against the publications or the PDS Ring-Moon Systems Node occultation profiles before any integration. |
| **modeled** | A procedural reconstruction that follows a region's published character, not its measured profile. |
| **illustrative** | Chosen for presentation, where the real value is invisible at the rendered scale or not known. |

Wikipedia's ring tables were also fetched, but only a summary of their middle section came back, not the page text, so
they are **not used**.

## Regions

The model's statistics come from `opticalDepth` sampled every 0.5 km.

| Region | Edges used (km) | Edge source | Model optical depth: mean / range | NSSDC optical depth | Notes |
|---|---|---|---|---|---|
| D ring | 66,900-74,510 | NSSDC | ~1e-5, ringlets 3e-4 | 1e-5 | The production renderer has no D ring. Here it is present but effectively invisible. The D72 and D73 ringlets are illustrative. |
| C ring | 74,658-91,975 | NSSDC | 0.12 / 0-1.2 (ringlets) | 0.05-0.35 | Background 0.05-0.10 [modeled], plus six sharp-edged plateaus at 0.28-0.42 [radii recalled, approximate] and the C-ring ramp 90,600-91,975 [recalled]. |
| B ring | 91,975-117,507 | NSSDC | 2.64 / 0.16-11.7 | 0.4-2.5 | Base B1 ~1.4, B2 ~2.5, B3 core ~4.5, B4 ~2.3 [recalled, Cassini occultations show more than 4 in the core]. "Irregular structure" is piecewise-constant lognormal steps (mean 38 km, sigma 0.34) with a finer 6 km layer [modeled]. Narrow steps reach about 12; for display, any value above 4 is opaque. The NSSDC range predates Cassini. |
| Cassini Division | 117,507-122,050 | B outer edge NSSDC; A inner edge recalled | 0.14 / 0-0.9 | 0-0.1 | NSSDC puts the A ring inner edge at 122,340 km. The model uses the Cassini-era 122,050 km, with the 120,900-122,050 ramp [recalled]. |
| A ring | 122,050-136,780 | outer edge NSSDC | 0.65 / 0-1.13 | 0.4-1.0 | 0.6-0.9 inside the Encke gap, falling to 0.45 outside it, and 0.30 beyond the Keeler gap [modeled]. |
| Roche Division | 136,780-139,800 | — | 5e-4 | — | Illustrative faint dust. |
| F ring | core at 140,220 | recalled (Bosh et al. 2002) | core 0.35, envelope 0.01 | 0.1 (at 139,826) | NSSDC places the F ring at 139,826 km. The core is axisymmetric here, though in reality it is eccentric and clumpy. |

## Gaps and ringlets

All the gaps below are physical gaps, where tau falls to 0 across 1.5 km edges. Lower-density regions (the C ring
background, the Cassini Division background, the Roche Division) are separate and never reach zero.

| Feature | Edges or centre and width (km) | Source |
|---|---|---|
| Colombo gap, with Titan ringlet | 77,750-77,990; ringlet 77,871, 25 wide, tau 0.6 | ringlet radius NSSDC; the rest recalled |
| Maxwell gap, with ringlet | 87,345-87,615; ringlet 87,491, 64 wide, tau 1.2 | ringlet radius NSSDC; the rest recalled |
| Bond gap, with ringlet | 88,690-88,722; ringlet 88,706 | recalled |
| Dawes gap | 90,198-90,220 | recalled |
| Huygens gap, with Huygens ringlet | 117,507-117,890; ringlet 117,815, 17 wide | recalled |
| Herschel, Russell, Jeffreys gaps | 118,183-118,285; 118,597-118,630; 118,931-118,969 | recalled |
| Kuiper gap | 119,402-119,406 (4 km, finer than one 4.6 km table texel; stored as its box-averaged transmission) | recalled |
| Laplace, Bessel, Barnard gaps | 119,845-120,086; 120,231-120,244; 120,304-120,316 | recalled |
| Encke gap, with dusty ringlets | 133,410-133,735 (inner edge NSSDC); ringlets tau 0.008 | inner edge NSSDC; width recalled; ringlets illustrative |
| Keeler gap | 136,487-136,529 (inner edge NSSDC) | inner edge NSSDC; width recalled |

**Density waves [modeled]:** damped wavetrains propagate outward from five resonances: Janus 2:1 (96,234 km), Janus 4:3
(125,270), Janus 5:4 (130,700), Mimas 5:3 (132,300) and Janus 6:5 (134,265). The locations are recalled. The
amplitudes, and the wavelengths running from 14 km down to 3 km, are illustrative of their character. They are not
reproductions of particular waves.

**Colour and albedo [modeled]:** the absolute particle albedos follow the NSSDC ranges (C 0.12-0.30, B 0.4-0.6, Cassini
Division 0.2-0.4, A 0.4-0.6, F 0.6). The B and A rings are brighter and redder than the C ring and the Cassini Division,
after Cuzzi et al. 2009 [recalled]. The dust share (forward scattering) is high in the D ring, the F ring, the Roche
Division and the Encke ringlets [illustrative].

## The audit's assumptions, checked against the code

All references are Universe `9336fc95`, unchanged at S1.

| Audit statement | Finding |
|---|---|
| `RingGeometry(inner, outer, 384, 24)` has 384 radial and 24 azimuthal segments, 15° each | **Incorrect order.** In Three.js the arguments are `thetaSegments` (around the ring), then `phiSegments` (radial). The production ring has **384 angular segments (0.94° each) and 24 radial rings.** The triangle count (18,432) is unchanged. The audit's predicted 15° faceting edge-on does not occur at that scale. |
| Gaps are listed as "(centre, half-width)" | **The second value is the full width.** `ringGapUniforms` stores `width/span × 0.5` as `hw`. The shader zeroes density within ±width/4 of the centre and fades it back in by ±width/2. |
| The Cassini Division gap at (117,500, 4,700) is "close" | **It is offset.** It spans 115,150-119,850 km: about 2,400 km inside the real division (117,507-122,050), cutting into the outer B ring while leaving the outer half of the division filled. The third gap, (90,000, 1,200), matches no real 1,200 km gap. The Encke gap (133,590, 325) is close. |
| Ring inner = D/C | Production starts at 74,500 km, the C ring inner edge. **There is no D ring.** Production continues to 140,220 km with **no A ring outer edge, no Roche Division and no F ring**: the dense sheet runs through 136,780-140,220. |
| Rendering radius | `radius` 58,232 km is Saturn's **volumetric mean** radius. The renderer derives the equatorial radius as 3R/(3−f) = **60,198 km**, against the 1-bar value of 60,268 km (NSSDC): 70 km (0.12%) small. Ring radii are absolute kilometres, so the ring-to-globe proportion is off by the same 0.12%. Unchanged in S1. |
| Pole and ring plane | Confirmed: the ring plane is the catalogue pole (RA 40.59°, Dec 83.54°), and the production mesh co-rotates with Saturn's 10.656 h spin. The candidate's rings do not co-rotate: L0 is axisymmetric, and L1 turns at the Keplerian rate (9.64 h period at 105,000 km). |
| Ring shadow on the globe | Production uses `1 − 0.92 × density` (a linear opacity). The candidate uses `exp(−tau/mu0)` from the same tables as the visible rings, blurred by the Sun's disc. |
| Physical thickness | NSSDC lists 5-30 m (column alignment ambiguous). The candidate's L0 sheet has zero thickness. The L1 swarms' vertical scatter (0.12 × swarm size, about 0.9 km at the selected budget) is **illustrative**, roughly a hundred times the real thickness. |

## Constants

- GM of Saturn 37,931,207 km³/s² [recalled, Jacobson et al. 2006]. It sets the Keplerian rate Ω(r) = sqrt(GM/r³).
- Sun-Saturn distance in the fixtures: 9.54 au. The fixtures set the solar elevation in the ring frame (16° for sunlit
  compositions). It is fixture geometry, not an ephemeris date.

## What the candidate claims, and what it does not

- **Reconstructed:** the radial layout of regions, gaps and ringlets, and broad optical-depth levels. It is
  recognisably Saturn's ring system.
- **Modeled:** the B ring's irregular step structure, the C ring plateaus' optical depths, the density wavetrains,
  colour banding, the scattering laws, and the orientation of the self-gravity wakes (trailing by 21°).
- **Illustrative:** the L1 aggregate swarms. They are clumps of about 7 km, which is roughly 100× larger than real
  self-gravity wakes. Their vertical scatter, their sub-grain detail, the sheet's unresolved-clumping texture, the 40×
  acceleration of the shear between swarms, and the faint D, Roche and Encke dust are illustrative too.
- **Not claimed:** an exact observational reproduction of any occultation profile or image.
