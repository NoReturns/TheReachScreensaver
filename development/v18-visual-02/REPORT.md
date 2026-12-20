# REACH-V18-VISUAL-02: Solar System visual audit

Status: audit complete, stopped for review. No renderer, asset, setting or installation was changed.

Baseline: Universe `64dcbd2`, built with the planner's own recipe in a scratch folder. Enhanced imagery from the installed
asset folder, read only. Headless captures at 2560 x 1440 on 2026-12-20, 54 stops.
Numbers: `measurements.json`. Images: `artifacts/v18-visual-02/` (git-ignored).

## Main findings

1. **The Sun uses the legacy renderer.** The accepted V18 photosphere never starts. The installed production bundle
   contains the same fault.
2. **Eight Enhanced maps are 180 degrees out in longitude:** Pluto, Titan, Iapetus, Tethys, Rhea, Dione, Enceladus and
   Europa. The wrong hemisphere faces the parent planet, or the Sun.
3. **Five flagged moons have no Enhanced map in use:** Callisto, Ganymede, Mimas, Phobos and Deimos show the bundled
   1440 x 720 maps, which have large white gaps and hard cuts.
4. **Mercury, Triton, Titania, Oberon and Eris have no map at all.** One procedural shader draws them with different
   seeds and greys. That is why they look like copies of each other. No texture is assigned to the wrong body.
5. **The spacecraft are not pointed correctly.** Parker's heat shield is side-on to the Sun. The Voyager antennas face
   away from Earth.
6. **Rhea's missing card is deliberate.** All 21 moon flybys have no card. The text exists for every one.

## Destinations

Class: **D** confirmed defect, **L** scientific data limitation, **R** scientifically appropriate, retain, **A** artistic
refinement warranted. Nothing flagged is already resolved. Pass numbers refer to the next section.

### A. Textures

| Body | Current rendering | Root cause | Class | Recommended disposition | Pass |
| --- | --- | --- | --- | --- | --- |
| Callisto | Bundled 1440 x 720 Voyager map. Blurred band and white areas between sharp regions | Source coverage. Gaps are white in the map | D | Replace with the USGS Galileo/Voyager 1 km mosaic | 3 |
| Ganymede | Bundled 1440 x 720. Sharp and smeared terrain side by side | Source mixes resolutions; edge step 2.9 times normal | D | Replace with the USGS 1.4 km colour mosaic. Its polar fill and some red are synthesized, so say so | 3 |
| Mimas | Bundled 1440 x 720. Smooth white cap with a hard edge | Voyager gaps, about 22% of the map is featureless | D | Use the staged Cassini 2017 map. Blend its longitude edge | 3 |
| Phobos | Bundled 1440 x 720 on a smooth ball | Map edge step 6 times normal. Using a map also switches off the irregular shape | D | Use the staged Stooke map and restore the shape | 3 |
| Deimos | Same. Visible curved cuts and a flat grey patch | Map edge step 23 times normal, joins inside the map, shape lost | D | As Phobos | 3 |
| Enceladus | 4K enhanced-colour map | Map edge step 2.1 times normal; edge not blended; map 180 degrees out | D | Fix orientation, blend the edge. No cut showed in the hemisphere captured | 2 |
| Iapetus | 4K enhanced-colour map | The edge itself is clean. A vertical join inside the source mosaic shows near one longitude; map 180 degrees out | D, L | Fix orientation. Feather the join only if it still shows | 2 |
| Pluto | 4K New Horizons colour. Sharp half, smeared half, straight boundary | The smeared half is the real far side, seen only from a distance. 21% was never sunlit and is black. Map 180 degrees out | D, L | Fix orientation. Keep both limits and state them on the card | 2 |
| Triton | Plain pale ball | No map. Staged Voyager map is 33% unobserved | D, L | Use the Voyager colour map. Fill the unobserved part with a plain mean tone | 3 |
| Titania | Grey generic ball | No map. Voyager saw only the south; 68% of the staged map is black | L | Show the observed south, plain mean tone elsewhere, and say so | 7 |
| Oberon | Same shader as Titania | Same; 66% black | L | As Titania | 7 |

A higher-resolution Pluto map exists (300 m per pixel). It would not help here. The current map already exceeds the
on-screen detail, and no map sharpens the far side.

### B. Planets and small worlds

| Body | Current rendering | Root cause | Class | Recommended disposition | Pass |
| --- | --- | --- | --- | --- | --- |
| Mercury | Pale ball with almost no craters | Procedural. Not a Moon image, but not Mercury data either | D | Use a MESSENGER greyscale map. Do not use the staged blue and orange map: its colour is exaggerated and its download source was not recorded | 3 |
| Neptune | Saturated blue, broad bands, small ragged dark spot | Colour follows the old enhanced Voyager look. Streaks come from the shared noise fault | D | Shift to pale greenish blue and calm the bands. Keep one soft-edged dark spot, labelled as the 1989 Voyager spot | 5 |
| Uranus | Concentric brush strokes around the pole | Noise is calculated in raw longitude, so it pinches at the pole and breaks at 180 degrees | D | Fix the noise, then reduce it to a near-smooth disc with a subtle polar brightening | 5 |
| Venus | Bright rim and thick halo | Glow shell is 12.8% of the radius, about 775 km. Real haze ends near 100 km | D | Thin the shell. Keep the soft cloud variation already present | 4 |
| Titan | Deep orange halo with a second hard ring inside | Shell is 32% of the radius, about 820 km. The detached haze was near 500 km | D | Thin the shell, soften the ring, keep a faint detached layer. A featureless disc is correct | 4 |
| Eris | Very bright, almost flat, with white glints | Not clipped: the disc sits near 222 of 255. Low contrast plus a glint effect | A, L | Lower the exposure slightly and remove the glints. No surface map exists, so add no features | 7 |

### C. Spacecraft

| Craft | Current rendering | Root cause | Class | Recommended disposition | Pass |
| --- | --- | --- | --- | --- | --- |
| Juno | Good 2048 px panel texture. Goes nearly black for most of the hold | Pointing not modelled. Camera swings to the unlit side | D, A | Point the dish at Earth. Frame Jupiter from the lit side | 6 |
| JWST | Sun side of the shield fills the view; the gold mirror is never shown well | Model has no textures. ~~Attitude is correct, the camera side is not~~ Corrected in Pass 06A: the attitude was also wrong, with the mirror facing the Sun | A | Side view showing shield and mirror | 6 |
| Parker | Flat-lit. Shield side-on to the Sun | Pointing not modelled | D | Point the shield at the Sun | 6 |
| Pioneer 10, 11 | Edge-on dish, 8,200 triangles, 1024 px textures | Model aligned to its velocity, dish reversed | D | Point the dish at Earth. Model is adequate | 6 |
| Voyager 1, 2 | Flat gold and white cut-out look | No textures or UVs. Light comes from directly behind the camera. Dish faces away from Earth | D, A | Point the dish at Earth, light from the side, improve materials | 6 |

All models have metalness set to 0 and there is no reflection environment, so foil and gold look like paint.

**Background framing.** These are real sizes as seen from each craft on the capture date:

| Craft | Background | Apparent size | What happens now | Proposal |
| --- | --- | --- | --- | --- |
| Juno | Jupiter | 1.18 degrees, about 32 px | It drifts in after about 200 s, small and behind the unlit craft | Start with Jupiter in frame, from farther back with a narrower lens |
| JWST | Earth | 0.49 degrees, about 13 px | Never in frame up to 300 s | Same lens method. See the decision below |
| Parker | Sun | 0.87 degrees, about 24 px | Still 72 degrees off-centre at 300 s | Three-quarter view with the Sun off to one side and its glare limited |

A longer lens from farther away enlarges the background honestly: nothing is moved or resized.

**JWST needs a decision.** The model places JWST exactly on the Sun-Earth line, so Earth would appear as a black disc in
front of the Sun. The real telescope orbits 250,000 to 832,000 km from L2, and Earth is up to 33 degrees from the Sun.
A lit crescent Earth therefore needs that real orbit modelled. This corrects the position; it does not stage it.

### D. Sun

| Item | Finding |
| --- | --- |
| Now | 40 radii away, 39 px disc radius, legacy star shader, no photosphere attached |
| Cause 1 | Registration checks a build flag before that flag's module has loaded, so the recipe is silently skipped |
| Cause 2 | The lookup ignores any stop with a zero demonstration time. The Sun and the three other stellar stops have zero |
| Proof | With both corrected in a scratch build, recipe revision 2 runs at 7.22 radii with a 214 px disc radius, about 5.5 times larger |
| Also affected | Barnard's Star needs revision 2 and fails the same way. Epsilon Eridani and Sirius use revision 1, the default |
| Extent | The load-order fault is in the installed bundle, the planner and the production candidate |
| Class | D, pass 1 |

The accepted integration planner did not have the load-order fault, so acceptance was genuine and later builds lost it.

**Watch for this in the repair:** with the recipe active, the Sun's hold fell from about 360 s to 70 s in the scratch
build. The repair must keep the long hold. I suggest judging the restored view before moving the camera closer.

### E. Information cards

| Group | Result |
| --- | --- |
| 33 non-moon stops | Card shown on every one |
| 21 moon stops | No card: Moon, Phobos, Deimos, Io, Europa, Ganymede, Callisto, Mimas, Enceladus, Tethys, Dione, Rhea, Titan, Iapetus, Miranda, Ariel, Umbriel, Titania, Oberon, Triton, Charon |

Moons use a 17 to 28 second flyby and never enter the observation stage that opens a card. Earlier records call this "by
design". It is not missing data, an asset fault or a HUD defect. Class R, with an owner choice in pass 8.

## Proposed repair passes, by visual impact

| Pass | Scope | Shared cause | Size |
| --- | --- | --- | --- |
| 1. Sun | Both recipe faults, keep the hold length, add a test that fails if a pinned recipe is missing. Restores Barnard's Star too | Recipe selection | Small |
| 2. Map orientation | Per-map centre longitude for the eight maps; blend the longitude edge | No centre-longitude field; clamped edge | Small |
| 3. Replacement maps | Callisto, Ganymede, Mimas, Phobos and Deimos with shape, Mercury, Triton | Missing or poor maps | Medium |
| 4. Atmosphere shells | Venus and Titan; check Pluto's blue rim, which is too strong when lit from the front | Shell is 3.2 times the stated height | Small |
| 5. Ice giants | Uranus and Neptune; confirm Saturn is unchanged or better | Non-repeating noise | Small |
| 6. Spacecraft | Pointing, lighting, materials, then the three background views | No pointing model | Large |
| 7. Unmapped worlds | Titania, Oberon, Eris. Optionally Ariel, Umbriel, Miranda and Charon, which share the shader | Generic shader | Medium |
| 8. Moon cards | Only if wanted: a compact card during flybys | Flyby design | Small |

Passes 1 and 2 restore intended behaviour and need no new assets. Earth, ISS, Hubble and the Saturn ring-plane encounter
are outside every pass, but pass 5 touches the shader that draws Saturn, so it needs a before-and-after check.

## Sources and licensing

| Asset | Source | Rights | State |
| --- | --- | --- | --- |
| Callisto 1 km | [USGS](https://astrogeology.usgs.gov/search/map/callisto_galileo_voyager_global_mosaic_1km) | Listed as public domain, no use constraints | Not in staging; needs a download |
| Ganymede 1.4 km colour | [USGS](https://astrogeology.usgs.gov/search/map/ganymede_voyager_galileo_ssi_color_global_mosaic_1_4km) | Terms not confirmed | Not in staging; needs a download |
| Mercury greyscale 166 m | [USGS MESSENGER](https://astrogeology.usgs.gov/search/map/mercury_messenger_mdis_global_basemap_bdr_166m) | Terms not confirmed | Needs a download |
| Mimas 2017 | [NASA PIA17214](https://science.nasa.gov/photojournal/mimas-global-map-june-2017/) | NASA media guidelines, credit | Staged |
| Phobos, Deimos | Stooke maps V3.0, NASA PDS | Public domain, citation required | Staged |
| Triton | [NASA PIA18668](https://science.nasa.gov/photojournal/map-of-triton) | NASA media guidelines, credit | Staged |
| Titania, Oberon | NASA/JPL/USGS Voyager maps | NASA media guidelines, credit | Staged |
| Pluto | [NASA New Horizons](https://science.nasa.gov/photojournal/global-mosaics-of-pluto-and-charon/) | NASA media guidelines, credit | In use |
| Spacecraft models | [NASA 3D Resources](https://science.nasa.gov/3d-resources/) | Free to use, credit, no endorsement | In use. No better JWST model with confirmed access |

The USGS site refused automated reading, so its Ganymede and Mercury terms must be checked by hand before any use.

Scientific references:

- Neptune and Uranus colour: [Irwin et al. 2024](https://ora.ox.ac.uk/objects/uuid:bd2a8681-ef1a-4e90-a13f-8d4a69f6b8a6)
- Neptune dark spots come and go; the last well-tracked one lasted from 2018 to 2022: [STScI](https://archive.stsci.edu/hlsp/nds-2018)
- Venus is almost featureless in visible light: [ESA](https://www.esa.int/Science_Exploration/Space_Science/Venus_Express/The_light_and_dark_of_Venus)
- Titan haze height: [JPL PIA08137](https://www.jpl.nasa.gov/images/pia08137-haze-layers-on-titan) and [West et al. 2018](https://arxiv.org/pdf/1804.10842)
- Eris brightness, albedo 0.96 and no detected variation: [Sicardy et al. 2011](https://hal.sorbonne-universite.fr/hal-00637720/document)
- JWST orbit: [STScI](https://jwst-docs.stsci.edu/jwst-observatory-characteristics/jwst-orbit)
- Parker shield pointing: [NASA](https://science.nasa.gov/blogs/parker-solar-probe/2026/06/11/parker-solar-probe-makes-28th-close-pass-of-sun/). Voyager antenna pointing: [NASA](https://science.nasa.gov/mission/voyager/spacecraft)
- Juno antenna pointing: [NAIF](https://naif.jpl.nasa.gov/pub/naif/JUNO/misc/refck/refck260609/juno_sc_nom_251119_281001_ref_260609_v01.cmt)

## Images

| File | Shows |
| --- | --- |
| `1-moons-pluto-mercury.jpg` | Flagged textures as rendered |
| `2-planets-sun-spacecraft.jpg` | Flagged planets and spacecraft. The Sun here is the scratch-fixed one |
| `3-sun-now-and-with-fix.jpg` | Sun now (left) and with both faults fixed (right) |
| `4-spacecraft-close.jpg`, `5-spacecraft-late-hold.jpg` | Spacecraft at 14 s, and at 200 and 300 s |
| `6-map-orientation-landmarks.jpg` | Landmarks only line up if the map is centred on 180 degrees |
| `7-source-maps.jpg` | Source maps in use and staged |
| `8-rest-of-group.jpg` | Sixteen other stops |

## Limits

- Which hemisphere of a moon or planet is visible depends on the date. Some cuts you saw may not be in these captures.
- Orientation was confirmed from named landmarks for Pluto, Titan, Iapetus, Tethys and Europa. Rhea, Dione and Enceladus
  rest on matching against the bundled maps: strong for Rhea, weak for Dione and Enceladus.
- The installed program's Sun was checked by reading its bundle, not by running it.
- The Venus haze figure and the Pioneer antenna pointing are general knowledge, not confirmed from a source here.
- Only one display size was captured. No native fullscreen run was made.
