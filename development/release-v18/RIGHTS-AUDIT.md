# RIGHTS-01: Mercury, and every other packaged asset

December 21, 2026. Sources were read directly unless marked otherwise. This is a careful reading of published terms, not legal
advice.

**Update, December 22, 2026:** NAIF has cleared the ephemeris in writing ([record](../v18-licensing/REACH-LICENSING-SPICE-01-CLOSEOUT.md)). The findings below are those of December 21.

## Result

All 138 files in the RC3 package (137 plus the manifest) are assigned to one entry of the
[register](rights-register.json). `audit-package-rights.py` fails if a file has none.

| Status | Files | Size | What |
|---|---|---|---|
| Cleared | 132 | 443 MB | Everything else, with the credits below |
| Cleared on a condition | 1 | 2.9 MB | Mercury map: free, non-commercial use only |
| Unresolved, owner decision | 2 | 85 MB | Ephemeris pack: the published rules appear to allow it, but do not name our format |
| Leave out | 3 | 0.1 MB | Private records in `docs/` |

**No packaged asset was found to be forbidden.**

## Mercury

- The bundled map is PIA15063. NASA's page sends the reader to the MESSENGER image use policy. The old policy address no longer
  exists; the mission's current text is its [usage statement](https://messenger.jhuapl.edu/Explore/Usage-Statement.html).
- It says the images are generally available for non-commercial educational and public information purposes, with no fee and no
  written permission, if they are credited and imply no endorsement by NASA, the Johns Hopkins laboratory or Carnegie. It adds
  that the mission follows [NASA's own guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/).
- **Finding:** permitted for a free astronomy screensaver that credits it, as `CREDITS.txt` does. That the screensaver counts as
  "educational and public information" is a judgement the owner should confirm. **Not permitted by this text** for a paid or
  commercial edition.
- **Replacement, if wanted:** USGS [Mercury MESSENGER MDIS Global Mosaic 250m](https://astrogeology.usgs.gov/search/map/mercury_messenger_mdis_global_mosaic_250m)
  (May 2013). USGS lists its access constraint as "Public domain" and asks only that the authors be cited. It comes from the
  same camera, is also greyscale, and covers the whole surface. The source is a 2 GB GeoTIFF; the map we ship would stay at
  4096 x 2048. It was not downloaded, so its appearance on the globe is untested and would need the owner's eye. The
  [2017 mosaic at 166 m](https://astrogeology.usgs.gov/search/map/mercury_messenger_mdis_global_basemap_bdr_166m) (4 GB)
  lists no access constraints but does not say "public domain".

## Problem found: missing credits

RC3 ships 13 deep-sky photographs that none of its notices credit. Seven are ESO or ESA/Hubble images whose CC BY 4.0
licence *requires* the credit; ESA/Hubble publishes five more under the same licence. The names exist only inside the program
code, where a user never sees them. The DESI survey credit was missing from `CREDITS.txt`, and the DART shape models, OpenNGC
and GLFW were not named at all.

- **Corrected in the sources:** `CREDITS.txt` and `packaging/ATTRIBUTION.md`. The checker confirms every required credit is
  present in the notices the next package would take.
- **Not corrected in RC3:** the installed package keeps its old files. It is private, so this matters only for the next one.
- Images were matched to their named subjects by eye, and to their sources through the fetch script's file names. Their pixels
  were not compared with the originals.

## Evidence by group

| Group | Terms | Credit |
|---|---|---|
| Carina, Eagle, Lagoon, Dumbbell, Omega Centauri, Tarantula | [ESO, CC BY 4.0](https://www.eso.org/public/outreach/copyright/) | ESO; Tarantula: TRAPPIST/E. Jehin/ESO |
| Orion, Crab, Ring, Helix, Pleiades, SN 1987A, NGC 346, NGC 604, NGC 1850, M64, Horseshoe | [ESA/Hubble, CC BY 4.0](https://esahubble.org/copyright/) | Per image |
| Cartwheel, Stephan's Quintet | [ESA/Webb, CC BY 4.0](https://esawebb.org/copyright/) | NASA, ESA, CSA, STScI |
| Cassiopeia A; Mars, Jupiter, Io, Europa, Saturn and Uranus moon maps | [JPL image use policy](https://www.jpl.nasa.gov/jpl-image-use-policy/): any purpose, no prior permission, no endorsement (text seen through a search result; the site blocks automated reading) | NASA/JPL-Caltech and named partners |
| Earth, clouds, city lights, Moon, Triton, Charon, spacecraft models | [NASA media guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/); [3D Resources](https://science.nasa.gov/3d-resources/) are "free to download and use" | NASA and the teams named |
| Ganymede, Callisto | [USGS public domain](https://www.usgs.gov/information-policies-and-instructions/copyrights-and-credits) | USGS, NASA/JPL |
| Phobos, Deimos | Public domain with credit, from the PDS map guide read for an earlier release. The archive refused automated reading today | P. Stooke, NASA PDS |
| Star catalogue | [HYG, CC BY-SA 4.0](https://codeberg.org/astronexus/hyg); our derived files stay under it | David Nash |
| Boötes and Coma galaxies | [DESI DR1, CC BY 4.0](https://data.desi.lbl.gov/doc/acknowledgments/) | DESI |
| Didymos, Dimorphos | [NASA mission data, CC0 unless marked](https://science.data.nasa.gov/about/license); the DART labels carry no restriction | DART, NASA PDS |
| Hyperion, Chariklo, boulders, 3I/ATLAS, V16 images | Our own work, generated from published numbers | None |
| Finale sky, `cmb-512.f16` | [NASA LAMBDA](https://registry.opendata.aws/nasa-lambda/): no restrictions on use. Closed as LIC-WMAP on December 18; the package bytes match the audited file | WMAP, LAMBDA |
| Finale cosmic web, `web.bin` | Our own simulation | None |
| 26 galaxy positions | [OpenNGC, CC BY-SA 4.0](https://github.com/mattiaverga/OpenNGC) | Mattia Verga |
| Program libraries | MIT, Apache-2.0, zlib/libpng, Microsoft, public domain; texts in `licenses/` | As listed |

**A contradiction settled.** RC2's release script says WMAP clearance is "outstanding", and the RC3 record lists the finale
assets as "not for distribution". That wording is project policy that the December 18 licensing closeout overtook. The
licence itself does not hold the finale back.

## Ephemeris pack

`dist/reach-kernel` holds coefficients taken from seven NASA/NAIF files (planets and moons) and eleven JPL Horizons files (small
bodies).

- **Small bodies: clear.** JPL's [Solar System Dynamics site](https://ssd.jpl.nasa.gov/faq.html) says its data are public domain
  and that changes should be disclosed.
- **Planets and moons: probably clear, not certain.** The [NAIF rules](https://naif.jpl.nasa.gov/naif/rules.html) let anyone use
  the files, let users modify them and pass on the result if it is renamed, described and carries the modifier's name, and allow
  commercial use without a fee or licence. What they do not mention is coefficients moved into a different container, which is what
  ours is. An earlier audit recorded that as the open point, and rereading the rules does not remove it.
- **One thing to fix whichever way it goes:** our pack still labels its tracks with NAIF's file names (`de440s.bsp`). The rules ask
  that a modified file carry the name of whoever changed it. The labels also appear on information cards as the source, so a
  wording such as "The Reach, from JPL DE440s" would satisfy both.
