# Reach V17 Audit 04 - Solar System motion

[Primary report](REACH-V17-AUDIT-04-ANIMATION-INTEGRITY.md) / [Full inventory and camera key](REACH-V17-AUDIT-04-DESTINATION-INVENTORY.md) / [Opportunity register](REACH-V17-AUDIT-04-IMPROVEMENT-REGISTER.md)

## Coverage and interpretation

All 49 canonical Solar stops are assessed below in outbound order. This subset contains the Sun, eight planets, five dwarf planets, 21 natural satellites, four other small bodies, and ten spacecraft. The starting Earth hold is included. The audit evaluated StarSystem.update for each body across its maximum production hold at a fixed illustrative 2026-12-07 12:00 UTC epoch. Angles compare body quaternions, not screen pixels. Travel distances compare parent-relative positions and must not be read as visible displacement. Earth-relative spacecraft, moons and moving planets are tracked. Signed axial periods apply around the stored pole; orbital retrograde and physical spin sense are separate. A zero shown to three decimals only denotes the precision of the table.

## Planets, dwarfs and moons

- CelestialBody.update applies JPL mean element polynomials to major planets and Pluto, simple elements to the other dwarf planets and moons, and a Kepler solve in an ecliptic or parent-relative frame. Numerical orbital period is the model estimate at the audit epoch; independent physical references are NASA/JPL tables and the JavaScript catalogue is the implementation record. A "sync" moon derives longitude from the instantaneous parent direction. It does not integrate libration, measured lunar pole variation, an ephemeris kernel, or mutual N-body motion. Moon camera standoff is typically five body radii and increases by 45%. Mars, Jupiter, Saturn, Uranus, Neptune and Pluto can appear behind their moons depending on geometry and panorama sector. Parent placement on approach is deliberately favored; continuous parent visibility is unverified.
- At 1x, 120 s implies about 0.50 degrees for Earth, 0.49 for Mars, 1.21 for Jupiter, 1.13 for Saturn and 3.07 for Haumea. It implies about 0.009 for Mercury and 0.002 for Venus. Moons span ~0.002 to ~0.396 degrees in 30 s at the chosen epoch. For comparison a moon camera turns 17-43 degrees and a planet camera turns 21-83 degrees. At 1080 pixels high, a 50-degree FOV and 5 radii, 0.25 degrees is about one central equatorial pixel. This audit uses that approximate scale, texture and the long hold as a screening threshold; low-contrast and short holds remain uncertain. [JPL planetary physical parameters](https://ssd.jpl.nasa.gov/planets/phys_par.html) / [NASA planetary facts](https://nssdc.gsfc.nasa.gov/planetary/factsheet/) / [JPL satellite mean elements](https://ssd.jpl.nasa.gov/sats/elem/).
- BodyRenderer uses a shared sphere and per-body scales and vertex displacement, with separate ring planes, cloud meshes and scattering materials. The planet day/night terminator and configured shadows respond to the solar direction and occluder positions. There is no global weather simulation. Cloud noise drifts at 0.01 noise-time units per simulation hour and has separate ~2.5 s local opacity settling. Gas drift is 0.02 radians per simulation hour times a latitude factor in the shader's longitudinal basis, with storm longitude changing 0.004 radians per hour. These small shifts share the coarse uniform precision discussed under M03. Stable ring discs follow pole and lighting, with no orbiting visible ring particles. The Reach imagery path supplies bundled or verified cache full maps; explorer-only WMTS and Earth VIIRS code do not supply the default Reach texture. The selected owner imagery mode was outside this audit.
- Moon images are textures on a moving mesh, with no separate map animation. Io's fallback shader can contribute weak lava glow when its lava mask is active. The default packaged atlas path can hide that terrain shader. Titan retains a cloud volume approximation and haze. Triton has haze. Neither the Enceladus nor Triton renderer has a resolved plume emitter. Absolute pole comparisons need frame and sign validation before changing any values. [NASA asteroids and Dawn physical values](https://nssdc.gsfc.nasa.gov/planetary/factsheet/asteroidfact.html) / [Makemake reference](https://science.nasa.gov/dwarf-planets/makemake/).

## Sun

The Sun uses a 609.12 h rigid rotation and its explicit pole. The modeled 0.016-degree motion over 100 s is below the camera-dominant regime. The generic star fragment shader advances granulation and spot noise at 0.05 per simulation hour, and corona radial noise runs at 0.02-0.03 per simulation hour. These are evolving noise inputs with very small 1x changes, not identified solar features following differential rotation. The Reach wall-clock stellar portrait drift is only enabled for the designated single-star or Alpha paths. The Sun has no separately authored prominence, coronal mass ejection, sustained emitter or solar-cycle phase, and the corona's billboard follows camera orientation. Ballistic motions of planets observed from this encounter are background context. [NASA Sun facts](https://science.nasa.gov/sun/facts/) / [NASA solar rotation](https://solarscience.msfc.nasa.gov/sunturn.shtml).

## Irregular bodies and historical activity

- **Arrokoth.** The catalogue uses 15.4453 h and a RA 319.37, Dec -25.588 pole from the 2026 fit, contrasted with the earlier 15.92 h solution. ReachV17Stage3.turnReachV17Body chooses a -52 degree initial offset and turns 186.46 degrees in 48 s via an eased curve. The mean is 3.88 degrees/s, equivalent to 600x the adopted rate. The easing reduces endpoint speed and raises the middle rate. Flight imagery anchors the lobes and neck; fine relief, unseen side and absolute rotational phase are reconstructed or illustrative. The camera frame is solar/pole relative rather than body-fixed. [Porter et al. 2026 table](https://arxiv.org/html/2605.30069v1) / [Earlier Spencer et al. solution](https://arxiv.org/abs/2004.00727).
- **67P.** The 12.4041 h catalogue value is consistent with the 12.4043 +/- 0.0007 h Rosetta approach result. Epoch matters: the clock is not a constant across apparitions. An authored +14 degree entry offset and 101.58-degree eased turn represent 3.5 h in 52 s (242.31x mean, 1.95 deg/s). The camera shares the turning body basis, so rotation can appear reduced while its own fly-around, self-shadow and six insolation-dependent ribbons remain active. Shader wisps use local solar azimuth; they are not transported dust particles. There is no sustained long comet tail at the nucleus scale. Jets evoke 2014-15 activity independent of the simulated Sun-relative distance. [Mottola et al., 2014 Rosetta measurements](https://www.aanda.org/articles/aa/pdf/2014/09/aa24590-14.pdf) / [Keller et al., rotation and activity](https://doi.org/10.1051/0004-6361/201526421).
- **Halley.** 1986-inspired viewing layer on the live simulated Solar position, rather than a rewind of the entire Solar System. Camera and tail frame are built from the instantaneous Sun direction. The 24 s programme sweeps a brightness wave across seeded coma/tail samples (30 radians per full hold, about 5 s per shader brightness cycle for fixed channel). Ion and curved dust forms are generated, not particle trajectory integrations. The legacy 52.8 h single-axis clock at 1x turns 0.045 degrees, while a 5.5 km radius at roughly 600,000 km is only ~0.01 apparent pixel radius at 1080p and 50-degree FOV. The orientation change cannot read as resolved nucleus tumbling. Observed near-nucleus signals include roughly 2.2 and 7.4 days and support non-principal-axis interpretations; there is no reason to treat the rendered brightness wave as one of those spin frequencies. [NASA Halley reference](https://science.nasa.gov/solar-system/comets/1p-halley/) / [Belton et al., rotation model](https://www.nature.com/articles/325326a0).
- **Capability comparison.** Phobos, Deimos, Vesta and Halley's nucleus use generic procedural small-body geometry outside the two opt-ins, with packaged maps where listed below. Arrokoth and 67P define a closed signed-distance field, worker mesher, depth material, static relief and solar shadow render; 67P additionally binds dust jets to the same local transform. Those tools can be reused for resolved bodies after shape provenance, visibility and resource acceptance. They cannot by themselves supply physical rolling, erosion or accurate activity forecasts. Camera, rendering spin and navigation orbit are separate; overdue mesh build is synchronous at 20 s, with cold asset emergence driven by local real time. [Accepted Stage 3](REACH-V17-STAGE3-RESULTS.md) / [V17 integration](REACH-V17-INTEGRATION-RESULTS.md).

## Spacecraft

Spacecraft meshes use BodyRenderer.requestModel and are fitted to body radius. Materials and subassemblies depict configured shapes; no AnimationMixer or articulated/telemetry attitude update is bound to these production encounters. Simple Earth/Jupiter/solar orbits advance position; linear escape probes point their model +Y along constant velocity. JWST is a straight L2 offset and rotates very slowly with the line of centres. For ISS and Hubble, the short observation sweep advances approximately 2.58 and 2.52 degrees around Earth at the upper bound, visible as potential relative background motion while the hero remains centred. For escape probes, thousands of kilometres of model travel during a hold do not imply visible translation. Solar arrays, antennae, scan mechanisms, and views to parent/illuminant are available geometry and framing, without live articulation or mission pointing. Source GLBs do not establish exact as-flown attitude. [JPL Horizons reference for trajectory verification](https://ssd.jpl.nasa.gov/horizons/manual.html).

## Destination assessments

Each entry reports the implemented numbers; model values with no cited measurement are audit of implementation only. J, P, W, E and L have the meanings in the [inventory](REACH-V17-AUDIT-04-DESTINATION-INVENTORY.md). Per-row named source references are in that inventory. M02-M07 and M18 cover shared Solar limitations and uncertainty. I02-I04 are future capability review items.

<a id="earth"></a>

### 1. Earth (token 0, A2)

- Planet, V1. +23.9345 h signed relative to catalogue pole, RA 0 deg, Dec 90 deg. Sun-relative jpl model, computed nominal 365.26 d. 0.501 deg model quaternion angle and 3627.491 km parent-relative displacement at 120 s.
- Renderable layers include textures/reach-earth-bmng-2k.jpg and atmosphere, clouds. Resolved surface spin and changing terminator view. Cloud shell rides the globe with small additional drift. Bundled day map supports glint and does not specify city lights. Fresh run starts at Earth.
- Camera O, 30-120 s hold. Clocks J. M01 M02 M03 / Medium confidence.

<a id="iss"></a>

### 2. International Space Station (token 1, A1)

- Spacecraft, V2. no independent axial clock, attitude rule follows trajectory type. Earth-relative simple model, computed nominal 0.0645 d. 0.000 deg model quaternion angle and 306.142 km parent-relative displacement at 40 s.
- Renderable layers include /models/iss-vtad-uastc-joined.glb and none of the three shared overlay types. 92.88-minute catalogue orbit. Earth can drift visibly. Static model attitude and panel geometry. Reach prefers a joined local ISS GLB, with fallback.
- Camera V, 20-40 s hold. Clocks J. M01 M02 M06 / High confidence.

<a id="moon"></a>

### 3. Moon (token 2, A1)

- Natural satellite, V1. synchronous, 655.7199 h mean, orbit-relative tilt 0 deg. Earth-relative simple model, computed nominal 27.322 d. 0.004 deg model quaternion angle and 29.377 km parent-relative displacement at 30 s.
- Renderable layers include textures/reach-moon-lroc-2k.jpg and none of the three shared overlay types. Parent-facing +X. No authored libration. Earth-directed alignment on approach; surface change is dominated by flyby.
- Camera M, 12-30 s hold. Clocks J. M01 M02 / Medium confidence.

<a id="hubble"></a>

### 4. Hubble Space Telescope (token 3, A1)

- Spacecraft, V2. no independent axial clock, attitude rule follows trajectory type. Earth-relative simple model, computed nominal 0.0661 d. 0.000 deg model quaternion angle and 303.140 km parent-relative displacement at 40 s.
- Renderable layers include /models/hubble.glb and none of the three shared overlay types. 95.18-minute catalogue orbit. Fixed attitude and deployed panels; no pointing programme. Earth can move behind the craft.
- Camera V, 20-40 s hold. Clocks J. M01 M02 M06 / High confidence.

<a id="jwst"></a>

### 5. James Webb Space Telescope (token 4, A1)

- Spacecraft, V2. no independent axial clock, attitude rule follows trajectory type. Earth-relative lagrange model. 0.001 deg model quaternion angle and 12.306 km parent-relative displacement at 40 s.
- Renderable layers include /models/jwst.glb and none of the three shared overlay types. L2 offset is 1.5 million km. +Y toward the Earth/Sun line, no halo orbit, attitude history or gimbals.
- Camera V, 20-40 s hold. Clocks J. M01 M02 M06 / High confidence.

<a id="mars"></a>

### 6. Mars (token 5, A2)

- Planet, V1. +24.6229 h signed relative to catalogue pole, RA 317.68 deg, Dec 52.89 deg. Sun-relative jpl model, computed nominal 687 d. 0.487 deg model quaternion angle and 2701.729 km parent-relative displacement at 120 s.
- Renderable layers include textures/reach-mars-viking.jpg and atmosphere. Atmospheric limb, terrain map and rigid rotation; no dust transport or animated storm. Perseverance surface preview is outside this roster.
- Camera O, 30-120 s hold. Clocks J. M01 M02 / Medium confidence.

<a id="sun"></a>

### 7. Sun (token 6, A1)

- G2V star, V1. +609.12 h signed relative to catalogue pole, RA 286.13 deg, Dec 63.87 deg. Solar frame origin. 0.016 deg model quaternion angle at 100 s.
- Renderable layers include procedural granulation and corona and none of the three shared overlay types. Granulation/spot and radial corona noise are simulated-hour fields. No separate prominence, CME or solar-wind emitters. No latitude-dependent rotation.
- Camera O, 40-100 s hold. Clocks J. M01 M02 M03 / Medium confidence.

<a id="parker"></a>

### 8. Parker Solar Probe (token 7, A1)

- Spacecraft, V2. no independent axial clock, attitude rule follows trajectory type. Sun-relative simple model, computed nominal 88 d. 0.000 deg model quaternion angle and 8714.136 km parent-relative displacement at 180 s.
- Renderable layers include /models/parker.glb and none of the three shared overlay types. 88-day proxy. Static spin and panel angles. No heat-shield tracking or mission maneuvers; Sun is illuminant and framing context.
- Camera V, 60-180 s hold. Clocks J. M01 M02 M06 / High confidence.

<a id="mercury"></a>

### 9. Mercury (token 8, A1)

- Planet, V1. +1407.6 h signed relative to catalogue pole, RA 281.01 deg, Dec 61.45 deg. Sun-relative jpl model, computed nominal 87.969 d. 0.009 deg model quaternion angle and 5162.548 km parent-relative displacement at 120 s.
- Renderable layers include procedural terrain and none of the three shared overlay types. Procedural rock, crater relief and solar terminator. Negligible spin over hold and no atmospheric animation.
- Camera O, 30-120 s hold. Clocks J. M01 M02 / Medium confidence.

<a id="venus"></a>

### 10. Venus (token 9, A1)

- Planet, V1. -5832.5 h signed relative to catalogue pole, RA 272.76 deg, Dec 67.16 deg. Sun-relative jpl model, computed nominal 224.7 d. 0.002 deg model quaternion angle and 4227.290 km parent-relative displacement at 120 s.
- Renderable layers include procedural terrain and atmosphere, clouds. Negative signed spin, thick atmospheric limb and cloud deck. Independent weather drift is weak; no cloud superrotation controller.
- Camera O, 30-120 s hold. Clocks J. M01 M02 M03 M18 / Medium confidence.

<a id="phobos"></a>

### 11. Phobos (token 10, A2)

- Natural satellite, V1. synchronous, 7.6538 h mean, orbit-relative tilt 0 deg. Mars-relative simple model, computed nominal 0.31891 d. 0.396 deg model quaternion angle and 64.456 km parent-relative displacement at 30 s.
- Renderable layers include textures/reach-phobos-jpl.jpg and none of the three shared overlay types. Fastest parent-relative moon in this inventory. Mars may shift behind the moon. Photo and generic small-body silhouette, no authored irregular mesh.
- Camera M, 12-30 s hold. Clocks J. M01 M02 M05 / Medium confidence.

<a id="deimos"></a>

### 12. Deimos (token 11, A1)

- Natural satellite, V1. synchronous, 30.2986 h mean, orbit-relative tilt 0 deg. Mars-relative simple model, computed nominal 1.2624 d. 0.099 deg model quaternion angle and 40.541 km parent-relative displacement at 30 s.
- Renderable layers include textures/reach-deimos-jpl.jpg and none of the three shared overlay types. Mars-relative synchronous. Generic displacement and image surface. Projected moon turn is smaller than the camera arc.
- Camera M, 12-30 s hold. Clocks J. M01 M02 M05 / Medium confidence.

<a id="vesta"></a>

### 13. Vesta (token 12, A2)

- Asteroid, V1. +5.342 h signed relative to catalogue pole, orbit-relative tilt 29 deg. Sun-relative simple model, computed nominal 1325.8 d. 1.404 deg model quaternion angle and 1330.673 km parent-relative displacement at 75 s.
- Renderable layers include procedural terrain and none of the three shared overlay types. Single-axis rotation and procedural small-body silhouette; Dawn map exists in the explorer imagery catalogue. No separate tumbling or Dawn shape model.
- Camera O, 20-75 s hold. Clocks J. M01 M02 M05 / High confidence.

<a id="ceres"></a>

### 14. Ceres (token 13, A2)

- Dwarf planet, V1. +9.074 h signed relative to catalogue pole, orbit-relative tilt 4 deg. Sun-relative simple model, computed nominal 1681.6 d. 1.322 deg model quaternion angle and 2303.109 km parent-relative displacement at 120 s.
- Renderable layers include procedural terrain and none of the three shared overlay types. Single-axis visible rotation; generic dwarf geometry. Explorer Dawn map does not prove Reach cache residency.
- Camera O, 30-120 s hold. Clocks J. M01 M02 / High confidence.

<a id="jupiter"></a>

### 15. Jupiter (token 14, A2)

- Planet, V1. +9.925 h signed relative to catalogue pole, RA 268.06 deg, Dec 64.5 deg. Sun-relative jpl model, computed nominal 4334.7 d. 1.209 deg model quaternion angle and 1530.909 km parent-relative displacement at 120 s.
- Renderable layers include procedural gas globe and atmosphere. Gas band and storm noise move slowly at 1x; axial spin and perspective dominate. Jupiter has no ring mesh in this record.
- Camera O, 30-120 s hold. Clocks J. M01 M02 M03 / High confidence.

<a id="juno"></a>

### 16. Juno (token 15, A1)

- Spacecraft, V2. no independent axial clock, attitude rule follows trajectory type. Jupiter-relative simple model, computed nominal 33 d. 0.000 deg model quaternion angle and 1267.506 km parent-relative displacement at 180 s.
- Renderable layers include /models/juno.glb and none of the three shared overlay types. 33-day catalogue proxy, static spacecraft attitude. Jupiter may move in the background. No spin-stabilized body animation.
- Camera V, 60-180 s hold. Clocks J. M01 M02 M06 / High confidence.

<a id="io"></a>

### 17. Io (token 16, A1)

- Natural satellite, V1. synchronous, 42.4593 h mean, orbit-relative tilt 0 deg. Jupiter-relative simple model, computed nominal 1.7691 d. 0.070 deg model quaternion angle and 518.762 km parent-relative displacement at 30 s.
- Renderable layers include textures/reach-io-jpl.jpg and none of the three shared overlay types. Photo or volcanic terrain fallback. No plume emitter. Fixed terrain map hides the procedural lava shader when loaded.
- Camera M, 12-30 s hold. Clocks J. M01 M02 M03 / Medium confidence.

<a id="europa"></a>

### 18. Europa (token 17, A1)

- Natural satellite, V1. synchronous, 85.2283 h mean, orbit-relative tilt 0 deg. Jupiter-relative simple model, computed nominal 3.5512 d. 0.035 deg model quaternion angle and 409.185 km parent-relative displacement at 30 s.
- Renderable layers include textures/reach-europa-jpl.jpg and none of the three shared overlay types. Icy image or procedural relief. No fracture evolution or jet emitter.
- Camera M, 12-30 s hold. Clocks J. M01 M02 / Medium confidence.

<a id="ganymede"></a>

### 19. Ganymede (token 18, A1)

- Natural satellite, V1. synchronous, 171.7093 h mean, orbit-relative tilt 0 deg. Jupiter-relative simple model, computed nominal 7.1546 d. 0.017 deg model quaternion angle and 326.097 km parent-relative displacement at 30 s.
- Renderable layers include textures/reach-ganymede-jpl.jpg and none of the three shared overlay types. Terrain map/fallback and synchronous facing. No independent surface or atmospheric time.
- Camera M, 12-30 s hold. Clocks J. M01 M02 / Medium confidence.

<a id="callisto"></a>

### 20. Callisto (token 19, A1)

- Natural satellite, V1. synchronous, 400.5364 h mean, orbit-relative tilt 0 deg. Jupiter-relative simple model, computed nominal 16.689 d. 0.007 deg model quaternion angle and 245.954 km parent-relative displacement at 30 s.
- Renderable layers include textures/reach-callisto-jpl.jpg and none of the three shared overlay types. Mapped or cratered procedural terrain. Camera dominates the body turn.
- Camera M, 12-30 s hold. Clocks J. M01 M02 / Medium confidence.

<a id="comet-67p"></a>

### 21. Comet 67P (token 230, A5)

- Jupiter-family comet, V17 S3. +12.4041 h signed relative to catalogue pole, RA 69.54 deg, Dec 64.11 deg. Sun-relative simple model, computed nominal 2349.7 d. 0.419 deg model quaternion angle and 665.013 km parent-relative displacement at 52 s. This is the underlying celestial solver, before the encounter turn replaces the render quaternion.
- Renderable layers include opaque authored skin and nucleus mesh + six instanced dust jet ribbons and none of the three shared overlay types. Six dust ribbons. Lighting and shadow evolve with rotation. Camera rotates with nucleus basis; the turn is partly cancelled on screen. No integrated particle advection.
- Camera D / same local pose / 2.5x standoff, 52 s hold. Clocks J+P+L. M01 M02 M07 M12 M10 / High confidence.

<a id="saturn"></a>

### 22. Saturn (token 20, A2)

- Planet, V1. +10.656 h signed relative to catalogue pole, RA 40.59 deg, Dec 83.54 deg. Sun-relative jpl model, computed nominal 10756 d. 1.126 deg model quaternion angle and 1172.378 km parent-relative displacement at 120 s.
- Renderable layers include procedural gas globe and atmosphere, rings. Fixed ring gaps, pole-relative plane and shadows. No individual ring particles. Shader gas drift is slow compared with spin.
- Camera O, 30-120 s hold. Clocks J. M01 M02 M03 / High confidence.

<a id="mimas"></a>

### 23. Mimas (token 21, A1)

- Natural satellite, V1. synchronous, 22.6181 h mean, orbit-relative tilt 0 deg. Saturn-relative simple model, computed nominal 0.94242 d. 0.138 deg model quaternion angle and 437.725 km parent-relative displacement at 30 s.
- Renderable layers include textures/reach-mimas-jpl.jpg and none of the three shared overlay types. Map or terrain with no separate plume or moving texture. Saturn and rings are potential background context.
- Camera M, 12-30 s hold. Clocks J. M01 M02 / Medium confidence.

<a id="enceladus"></a>

### 24. Enceladus (token 22, A1)

- Natural satellite, V1. synchronous, 32.8852 h mean, orbit-relative tilt 0 deg. Saturn-relative simple model, computed nominal 1.3702 d. 0.091 deg model quaternion angle and 377.885 km parent-relative displacement at 30 s.
- Renderable layers include textures/reach-enceladus-jpl.jpg and none of the three shared overlay types. Fixed map/terrain. No geyser emitter or evolving E-ring interaction.
- Camera M, 12-30 s hold. Clocks J. M01 M02 / Medium confidence.

<a id="tethys"></a>

### 25. Tethys (token 23, A1)

- Natural satellite, V1. synchronous, 45.3072 h mean, orbit-relative tilt 0 deg. Saturn-relative simple model, computed nominal 1.8878 d. 0.066 deg model quaternion angle and 340.547 km parent-relative displacement at 30 s.
- Renderable layers include textures/reach-tethys-jpl.jpg and none of the three shared overlay types. Map or fallback, no independently changing terrain or gas.
- Camera M, 12-30 s hold. Clocks J. M01 M02 / Medium confidence.

<a id="dione"></a>

### 26. Dione (token 24, A1)

- Natural satellite, V1. synchronous, 65.6860 h mean, orbit-relative tilt 0 deg. Saturn-relative simple model, computed nominal 2.7369 d. 0.046 deg model quaternion angle and 300.957 km parent-relative displacement at 30 s.
- Renderable layers include textures/reach-dione-jpl.jpg and none of the three shared overlay types. Map or fallback, no independently changing terrain or gas.
- Camera M, 12-30 s hold. Clocks J. M01 M02 / Medium confidence.

<a id="rhea"></a>

### 27. Rhea (token 25, A1)

- Natural satellite, V1. synchronous, 108.4200 h mean, orbit-relative tilt 0 deg. Saturn-relative simple model, computed nominal 4.5175 d. 0.028 deg model quaternion angle and 254.408 km parent-relative displacement at 30 s.
- Renderable layers include textures/reach-rhea-jpl.jpg and none of the three shared overlay types. Map or fallback, no independently changing terrain or gas.
- Camera M, 12-30 s hold. Clocks J. M01 M02 / Medium confidence.

<a id="titan"></a>

### 28. Titan (token 26, A1)

- Natural satellite, V1. synchronous, 382.6901 h mean, orbit-relative tilt 0 deg. Saturn-relative simple model, computed nominal 15.945 d. 0.008 deg model quaternion angle and 169.501 km parent-relative displacement at 30 s.
- Renderable layers include procedural terrain and atmosphere, clouds. Synchronous, cloud noise and atmospheric limb. Slow cloud noise and view-dependent scattering; no resolved circulation model.
- Camera M, 12-30 s hold. Clocks J. M01 M02 M03 / Medium confidence.

<a id="iapetus"></a>

### 29. Iapetus (token 27, A1)

- Natural satellite, V1. synchronous, 1903.7160 h mean, orbit-relative tilt 0 deg. Saturn-relative simple model, computed nominal 79.322 d. 0.002 deg model quaternion angle and 99.043 km parent-relative displacement at 30 s.
- Renderable layers include procedural terrain and none of the three shared overlay types. Very slow synchronous turn. Terrain contrast carried by the body; no independent surface motion.
- Camera M, 12-30 s hold. Clocks J. M01 M02 / Medium confidence.

<a id="halley"></a>

### 30. Halley's Comet (token 28, A3)

- Comet, V1 -> V11 treatment. +52.8 h signed relative to catalogue pole, orbit-relative tilt 60 deg. Sun-relative simple model, computed nominal 27509 d. 0.045 deg model quaternion angle and 24.684 km parent-relative displacement at 24 s.
- Renderable layers include seeded coma and two tails; subpixel nucleus and none of the three shared overlay types. 1986-style activity on a live heliocentric orbit; brightness travels through seeded tails. Nucleus is unresolved at coma-scale camera range.
- Camera D / direction-specific / 2.4x standoff, 24 s hold. Clocks J+P. M01 M02 M05 M10 / High confidence.

<a id="uranus"></a>

### 31. Uranus (token 29, A2)

- Planet, V1. -17.24 h signed relative to catalogue pole, RA 257.31 deg, Dec -15.18 deg. Sun-relative jpl model, computed nominal 30702 d. 0.696 deg model quaternion angle and 806.393 km parent-relative displacement at 120 s.
- Renderable layers include procedural gas globe and atmosphere, rings. Signed negative rotation on tilted pole basis, thin fixed rings and subtle gas shader.
- Camera O, 30-120 s hold. Clocks J. M01 M02 M03 M18 / High confidence.

<a id="miranda"></a>

### 32. Miranda (token 30, A1)

- Natural satellite, V1. synchronous, 33.9235 h mean, orbit-relative tilt 0 deg. Uranus-relative simple model, computed nominal 1.4135 d. 0.088 deg model quaternion angle and 200.236 km parent-relative displacement at 30 s.
- Renderable layers include procedural terrain and none of the three shared overlay types. Synchronous procedural terrain; no independent terrain animation.
- Camera M, 12-30 s hold. Clocks J. M01 M02 / Medium confidence.

<a id="ariel"></a>

### 33. Ariel (token 31, A1)

- Natural satellite, V1. synchronous, 60.4891 h mean, orbit-relative tilt 0 deg. Uranus-relative simple model, computed nominal 2.5204 d. 0.050 deg model quaternion angle and 165.229 km parent-relative displacement at 30 s.
- Renderable layers include procedural terrain and none of the three shared overlay types. Synchronous procedural terrain; no independent terrain animation.
- Camera M, 12-30 s hold. Clocks J. M01 M02 / Medium confidence.

<a id="umbriel"></a>

### 34. Umbriel (token 32, A1)

- Natural satellite, V1. synchronous, 99.4602 h mean, orbit-relative tilt 0 deg. Uranus-relative simple model, computed nominal 4.1442 d. 0.030 deg model quaternion angle and 140.312 km parent-relative displacement at 30 s.
- Renderable layers include procedural terrain and none of the three shared overlay types. Synchronous procedural terrain; no independent terrain animation.
- Camera M, 12-30 s hold. Clocks J. M01 M02 / Medium confidence.

<a id="titania"></a>

### 35. Titania (token 33, A1)

- Natural satellite, V1. synchronous, 208.9409 h mean, orbit-relative tilt 0 deg. Uranus-relative simple model, computed nominal 8.7059 d. 0.014 deg model quaternion angle and 109.235 km parent-relative displacement at 30 s.
- Renderable layers include procedural terrain and none of the three shared overlay types. Synchronous procedural terrain; no independent terrain animation.
- Camera M, 12-30 s hold. Clocks J. M01 M02 / Medium confidence.

<a id="oberon"></a>

### 36. Oberon (token 34, A1)

- Natural satellite, V1. synchronous, 323.1177 h mean, orbit-relative tilt 0 deg. Uranus-relative simple model, computed nominal 13.463 d. 0.009 deg model quaternion angle and 94.422 km parent-relative displacement at 30 s.
- Renderable layers include procedural terrain and none of the three shared overlay types. Synchronous procedural terrain; no independent terrain animation.
- Camera M, 12-30 s hold. Clocks J. M01 M02 / Medium confidence.

<a id="neptune"></a>

### 37. Neptune (token 35, A2)

- Planet, V1. +16.11 h signed relative to catalogue pole, RA 299.36 deg, Dec 43.46 deg. Sun-relative jpl model, computed nominal 60228 d. 0.745 deg model quaternion angle and 656.423 km parent-relative displacement at 120 s.
- Renderable layers include procedural gas globe and atmosphere, rings. Gas bands and storm mechanism, slow independent noise. Ring geometry has fixed radial features, no moving arc particles.
- Camera O, 30-120 s hold. Clocks J. M01 M02 M03 / High confidence.

<a id="triton"></a>

### 38. Triton (token 36, A1)

- Natural satellite, V1. synchronous, 141.0445 h mean, orbit-relative tilt 0 deg. Neptune-relative simple model, computed nominal 5.8769 d. 0.021 deg model quaternion angle and 131.699 km parent-relative displacement at 30 s.
- Renderable layers include procedural terrain and atmosphere. Retrograde orbital plane in catalogue with synchronous facing. Thin haze; no animated nitrogen plumes.
- Camera M, 12-30 s hold. Clocks J. M01 M02 M18 / Medium confidence.

<a id="pluto"></a>

### 39. Pluto (token 37, A1)

- Dwarf planet, V1. -153.293 h signed relative to catalogue pole, RA 132.99 deg, Dec -6.16 deg. Sun-relative jpl model, computed nominal 90614 d. 0.078 deg model quaternion angle and 627.293 km parent-relative displacement at 120 s.
- Renderable layers include procedural terrain and atmosphere. Signed independent rotation, thin atmosphere. Charon is parent-facing; no explicit mutual barycentric attitude solver.
- Camera O, 30-120 s hold. Clocks J. M01 M02 M18 / Medium confidence.

<a id="charon"></a>

### 40. Charon (token 38, A1)

- Natural satellite, V1. synchronous, 153.2935 h mean, orbit-relative tilt 0 deg. Pluto-relative simple model, computed nominal 6.3872 d. 0.020 deg model quaternion angle and 6.691 km parent-relative displacement at 30 s.
- Renderable layers include procedural terrain and none of the three shared overlay types. Synchronous Pluto-relative; potential Pluto backdrop. No separate cloud, gas or surface motion.
- Camera M, 12-30 s hold. Clocks J. M01 M02 / Medium confidence.

<a id="haumea"></a>

### 41. Haumea (token 39, A2)

- Dwarf planet, V1. +3.9155 h signed relative to catalogue pole, RA 285.1 deg, Dec -10.6 deg. Sun-relative simple model, computed nominal 1.0347e+05 d. 3.065 deg model quaternion angle and 496.644 km parent-relative displacement at 120 s.
- Renderable layers include procedural terrain and rings. Fast axial rotation, flattening and fixed narrow equatorial ring. Ring-aware camera opening. Oblate mesh cannot reproduce a full triaxial shape.
- Camera O, 30-120 s hold. Clocks J. M01 M02 M05 / High confidence.

<a id="makemake"></a>

### 42. Makemake (token 40, A2)

- Dwarf planet, V1. +22.83 h signed relative to catalogue pole, orbit-relative tilt 20 deg. Sun-relative simple model, computed nominal 1.1184e+05 d. 0.526 deg model quaternion angle and 453.144 km parent-relative displacement at 120 s.
- Renderable layers include procedural terrain and none of the three shared overlay types. Simple orbit and approximate tilt. Procedural terrain, no volatile transport clock.
- Camera O, 30-120 s hold. Clocks J. M01 M02 / Medium confidence.

<a id="newhorizons"></a>

### 43. New Horizons (token 41, A1)

- Spacecraft, V2. no independent axial clock, attitude rule follows trajectory type. Sun-relative linear model. 0.000 deg model quaternion angle and 2484.000 km parent-relative displacement at 180 s.
- Renderable layers include /models/pioneer.glb and none of the three shared overlay types. Linear extrapolation and fixed velocity-aligned attitude. Representative Pioneer GLB, no operating pose or dish articulation.
- Camera V, 60-180 s hold. Clocks J. M01 M02 M06 / High confidence.

<a id="arrokoth"></a>

### 44. Arrokoth (token 231, A2)

- Contact-binary Kuiper Belt object, V17 S3. +15.4453 h signed relative to catalogue pole, RA 319.37 deg, Dec -25.588 deg. Sun-relative simple model, computed nominal 1.0681e+05 d. 0.311 deg model quaternion angle and 220.393 km parent-relative displacement at 48 s. This is the underlying celestial solver, before the encounter turn replaces the render quaternion.
- Renderable layers include opaque authored skin and nucleus mesh and none of the three shared overlay types. No active jets or independent surface deformation. The authored mesh turns near 186 degrees under a camera frame independent of spin.
- Camera D / same local pose / 1.7x standoff, 48 s hold. Clocks J+P+L. M01 M02 M07 M12 M10 / High confidence.

<a id="eris"></a>

### 45. Eris (token 42, A2)

- Dwarf planet, V1. +25.9 h signed relative to catalogue pole, orbit-relative tilt 78 deg. Sun-relative simple model, computed nominal 2.042e+05 d. 0.463 deg model quaternion angle and 292.411 km parent-relative displacement at 120 s.
- Renderable layers include procedural terrain and none of the three shared overlay types. Single-axis spin, approximate tilt field. No atmosphere animation or cited measured pole in this record.
- Camera O, 30-120 s hold. Clocks J. M01 M02 / Medium confidence.

<a id="pioneer11"></a>

### 46. Pioneer 11 (token 43, A1)

- Spacecraft, V1. no independent axial clock, attitude rule follows trajectory type. Sun-relative linear model. 0.000 deg model quaternion angle and 1998.000 km parent-relative displacement at 180 s.
- Renderable layers include /models/pioneer.glb and none of the three shared overlay types. Linear extrapolation and fixed velocity-aligned dish/model. No operating spin or antenna tracking.
- Camera V, 60-180 s hold. Clocks J. M01 M02 M06 / High confidence.

<a id="pioneer10"></a>

### 47. Pioneer 10 (token 44, A1)

- Spacecraft, V1. no independent axial clock, attitude rule follows trajectory type. Sun-relative linear model. 0.000 deg model quaternion angle and 2142.000 km parent-relative displacement at 180 s.
- Renderable layers include /models/pioneer.glb and none of the three shared overlay types. Linear extrapolation and fixed velocity-aligned dish/model. No operating spin or antenna tracking.
- Camera V, 60-180 s hold. Clocks J. M01 M02 M06 / High confidence.

<a id="voyager2"></a>

### 48. Voyager 2 (token 45, A1)

- Spacecraft, V1. no independent axial clock, attitude rule follows trajectory type. Sun-relative linear model. 0.000 deg model quaternion angle and 2763.000 km parent-relative displacement at 180 s.
- Renderable layers include /models/voyager.glb and none of the three shared overlay types. Linear position and constant velocity-aligned mesh. No gimbal or scan-platform motion.
- Camera V, 60-180 s hold. Clocks J. M01 M02 M06 / High confidence.

<a id="voyager1"></a>

### 49. Voyager 1 (token 46, A1)

- Spacecraft, V1. no independent axial clock, attitude rule follows trajectory type. Sun-relative linear model. 0.000 deg model quaternion angle and 3052.800 km parent-relative displacement at 180 s.
- Renderable layers include /models/voyager.glb and none of the three shared overlay types. Linear position and constant velocity-aligned mesh. No gimbal or scan-platform motion.
- Camera V, 60-180 s hold. Clocks J. M01 M02 M06 / High confidence.
