# V15 Distance from Earth audit

December 2, 2026. This table covers the staged V15 registry in numeric jump
order and includes all 185 inherited stops. Each row records the prior
Earth-distance field or its nearest related catalogue number, the final
value, the distance convention, and the source for changes. A retained
estimate keeps the accepted card's published scale.

## Distance conventions

- Solar System values are geocentric center-to-center separations at the
  simulated epoch, explicitly labeled as simulated positions. The table
  samples 2026-12-02 at 12:00 UTC. The live value changes as the simulation
  advances. Earth is the 0 km reference. For spacecraft the values come
  from the existing in-bundle orbit or trajectory approximations, including
  historical missions. The source is `src/data/solarSystem.ts` and the
  bundled spacecraft definitions. [JPL Horizons geocentric convention](https://ssd.jpl.nasa.gov/horizons/manual.html).
- Catalogue and host estimates preserve the existing nearby scale. At these
  distances the Earth-Sun offset is negligible at the displayed precision.
  For a local structure inside a galaxy, a host distance is appropriate
  where it is the observationally supported estimate. Cloud-9 adopts the
  M94 distance conditionally. The Fermi Bubbles use the Galactic center as
  a reference point. NGC 3314 has two separate line-of-sight distances.
- Redshift conversions explicitly marked *light-travel distance* use
  `c times lookback time`. For the rounded display values the flat
  matter-plus-Lambda calculation uses H0 = 67.4 km/s/Mpc and Omega-m =
  0.315 (Omega-Lambda = 0.685, neglecting radiation). The lookback
  integrand is `1 / ((1 + z) E(z))`, with
  `E(z) = sqrt(Omega-m * (1 + z)^3 + Omega-Lambda)`.
  The line-of-sight comoving distance uses `1 / E(z)` instead and is
  a present-epoch separation in this cosmology. For example, the
  Infinity Galaxy at z = 1.14 gives about 8.5 billion light-years of light
  travel and about 12.2 billion light-years comoving. The card shows the
  former. For lensed encounters the distance is to the named source.
  The foreground lens remains identified in the card's other information.
  [Hogg, Distance measures in cosmology](https://arxiv.org/abs/astro-ph/9905116).
  [Planck 2018 VI, cosmological parameters](https://arxiv.org/abs/1807.06209).
- The route's separate schematic anchors, path lengths and odometer use
  their existing model convention. The display estimates originate in
  observation, catalogue facts, or the explicitly labeled Solar System
  simulation as indicated below.

| Token | Destination | Existing distance or related field | Final Distance from Earth | Convention | Source or disposition |
| ---: | --- | --- | --- | --- | --- |
| 0 | Earth | No Earth-distance row | 0 km | Earth reference origin | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 1 | Iss | Geocentric spacecraft row: approx. 6,788 km | About 6,790 km (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 2 | Moon | No Earth-distance row | About 384,000 km (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 3 | Hubble | Geocentric spacecraft row: approx. 6,889 km | About 6,890 km (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 4 | Jwst | Geocentric spacecraft row: approx. 1,500,000 km | About 0.01 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 5 | Mars | No Earth-distance row | About 1.16 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 6 | Sun | No Earth-distance row | About 0.986 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 7 | Parker | Geocentric spacecraft row: 1.22 AU | About 1.22 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 8 | Mercury | No Earth-distance row | About 1.24 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 9 | Venus | No Earth-distance row | About 0.437 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 10 | Phobos | No Earth-distance row | About 1.16 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 11 | Deimos | No Earth-distance row | About 1.16 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 12 | Vesta | No Earth-distance row | About 1.59 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 13 | Ceres | No Earth-distance row | About 3.05 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 14 | Jupiter | No Earth-distance row | About 5.01 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 15 | Juno | Geocentric spacecraft row: 5.01 AU | About 5.01 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 16 | Io | No Earth-distance row | About 5.01 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 17 | Europa | No Earth-distance row | About 5.01 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 18 | Ganymede | No Earth-distance row | About 5.01 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 19 | Callisto | No Earth-distance row | About 5.01 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 20 | Saturn | No Earth-distance row | About 8.92 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 21 | Mimas | No Earth-distance row | About 8.92 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 22 | Enceladus | No Earth-distance row | About 8.92 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 23 | Tethys | No Earth-distance row | About 8.92 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 24 | Dione | No Earth-distance row | About 8.92 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 25 | Rhea | No Earth-distance row | About 8.92 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 26 | Titan | No Earth-distance row | About 8.91 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 27 | Iapetus | No Earth-distance row | About 8.92 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 28 | Halley | Varies along its orbit | About 0.42 AU | Geocentric, April 1986 | [NASA 1986 Earth close approach](https://solarsystem.nasa.gov/asteroids-comets-and-meteors/comets/1p-halley/in-depth.amp) |
| 29 | Uranus | No Earth-distance row | About 18.4 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 30 | Miranda | No Earth-distance row | About 18.4 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 31 | Ariel | No Earth-distance row | About 18.4 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 32 | Umbriel | No Earth-distance row | About 18.4 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 33 | Titania | No Earth-distance row | About 18.4 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 34 | Oberon | No Earth-distance row | About 18.4 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 35 | Neptune | No Earth-distance row | About 29.5 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 36 | Triton | No Earth-distance row | About 29.5 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 37 | Pluto | No Earth-distance row | About 36.2 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 38 | Charon | No Earth-distance row | About 36.2 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 39 | Haumea | No Earth-distance row | About 47.9 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 40 | Makemake | No Earth-distance row | About 53.2 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 41 | Newhorizons | Geocentric spacecraft row: 67.62 AU | About 67.6 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 42 | Eris | No Earth-distance row | About 92.6 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 43 | Pioneer11 | Geocentric spacecraft row: 119.90 AU | About 120 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 44 | Pioneer10 | Geocentric spacecraft row: 140.34 AU | About 140 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 45 | Voyager2 | Geocentric spacecraft row: 145.32 AU | About 145 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 46 | Voyager1 | Geocentric spacecraft row: 173.66 AU | About 174 AU (simulated position) | Geocentric simulation epoch | Existing Universe Solar System ephemeris and spacecraft models (methodology below) |
| 47 | Proxima Centauri | Sun-relative catalogue: 4.23 ly | About 4.23 light-years | Local or published catalogue estimate | [HYG stellar catalogue](https://www.astronexus.com/hyg) |
| 48 | Alpha Centauri A/B | No uniform Earth-distance row | About 4.32 light-years | Local or published catalogue estimate | Inherited object or host distance catalogue |
| 49 | Barnard's Star | Sun-relative catalogue: 5.95 ly | About 5.95 light-years | Local or published catalogue estimate | [HYG stellar catalogue](https://www.astronexus.com/hyg) |
| 50 | Wolf 359 | Sun-relative catalogue: 7.80 ly | About 7.8 light-years | Local or published catalogue estimate | [HYG stellar catalogue](https://www.astronexus.com/hyg) |
| 51 | Lalande 21185 | Sun-relative catalogue: 8.30 ly | About 8.3 light-years | Local or published catalogue estimate | [HYG stellar catalogue](https://www.astronexus.com/hyg) |
| 52 | Sirius A | Sun-relative catalogue: 8.60 ly | About 8.6 light-years | Local or published catalogue estimate | [HYG stellar catalogue](https://www.astronexus.com/hyg) |
| 53 | Ross 248 | Sun-relative catalogue: 10.32 ly | About 10.3 light-years | Local or published catalogue estimate | [HYG stellar catalogue](https://www.astronexus.com/hyg) |
| 54 | Epsilon Eridani | Sun-relative catalogue: 10.49 ly | About 10.5 light-years | Local or published catalogue estimate | [HYG stellar catalogue](https://www.astronexus.com/hyg) |
| 55 | Tau Ceti | Sun-relative catalogue: 11.90 ly | About 11.9 light-years | Local or published catalogue estimate | [HYG stellar catalogue](https://www.astronexus.com/hyg) |
| 56 | Vega | Sun-relative catalogue: 25.04 ly | About 25 light-years | Local or published catalogue estimate | [HYG stellar catalogue](https://www.astronexus.com/hyg) |
| 57 | Aldebaran | Sun-relative catalogue: 66.65 ly | About 66.6 light-years | Local or published catalogue estimate | [HYG stellar catalogue](https://www.astronexus.com/hyg) |
| 58 | Polaris | Sun-relative catalogue: 432.57 ly | About 430 light-years | Local or published catalogue estimate | [HYG stellar catalogue](https://www.astronexus.com/hyg) |
| 59 | Pleiades (M45) | Landmark catalogue: 136 pc (444 ışık yılı) | About 444 light-years | Local or published catalogue estimate | Inherited observational landmark catalogue facts |
| 60 | Betelgeuse | Sun-relative catalogue: 497.95 ly | About 500 light-years | Local or published catalogue estimate | [HYG stellar catalogue](https://www.astronexus.com/hyg) |
| 61 | Antares | Sun-relative catalogue: 553.75 ly | About 550 light-years | Local or published catalogue estimate | [HYG stellar catalogue](https://www.astronexus.com/hyg) |
| 62 | Helix Nebula (NGC 7293) | Landmark catalogue: 200 pc (650 ışık yılı) | About 650 light-years | Local or published catalogue estimate | Inherited observational landmark catalogue facts |
| 63 | Vela Pulsar | No uniform Earth-distance row | About 940 light-years | Local or published catalogue estimate | Inherited object or host distance catalogue |
| 64 | Dumbbell Nebula (M27) | Landmark catalogue: 380 pc (1 240 ışık yılı) | About 1,240 light-years | Local or published catalogue estimate | Inherited observational landmark catalogue facts |
| 65 | Rigel | Sun-relative catalogue: 862.85 ly | About 860 light-years | Local or published catalogue estimate | [HYG stellar catalogue](https://www.astronexus.com/hyg) |
| 66 | Orion Nebula (M42) | Landmark catalogue: 412 pc (1 340 ışık yılı) | About 1,340 light-years | Local or published catalogue estimate | Inherited observational landmark catalogue facts |
| 67 | Deneb | Sun-relative catalogue: 1,411.93 ly | About 1,400 light-years | Local or published catalogue estimate | [HYG stellar catalogue](https://www.astronexus.com/hyg) |
| 68 | Lich (PSR B1257+12) | No uniform Earth-distance row | About 2,000 light-years | Local or published catalogue estimate | Inherited object or host distance catalogue |
| 69 | Ring Nebula (M57) | Landmark catalogue: 787 pc (2 570 ışık yılı) | About 2,570 light-years | Local or published catalogue estimate | Inherited observational landmark catalogue facts |
| 70 | A0620-00 | No uniform Earth-distance row | About 3,500 light-years | Local or published catalogue estimate | Inherited object or host distance catalogue |
| 71 | Lagoon Nebula (M8) | Landmark catalogue: 1 250 pc (4 100 ışık yılı) | About 4,100 light-years | Local or published catalogue estimate | Inherited observational landmark catalogue facts |
| 72 | Eagle Nebula (M16) | Landmark catalogue: 1 740 pc (5 700 ışık yılı) | About 5,700 light-years | Local or published catalogue estimate | Inherited observational landmark catalogue facts |
| 73 | Crab Nebula (M1) | Landmark catalogue: 2 000 pc (6 500 ışık yılı) | About 6,500 light-years | Local or published catalogue estimate | Inherited observational landmark catalogue facts |
| 74 | Crab Pulsar | No uniform Earth-distance row | About 6,500 light-years | Local or published catalogue estimate | Inherited object or host distance catalogue |
| 75 | Cygnus X-1 | Catalogue fact: 2,220 pc (7,240 light-years) | About 7,200 light-years | Local or published catalogue estimate | [Miller-Jones et al. radio parallax, 2.22 kpc](https://arxiv.org/abs/2102.09091) |
| 76 | Eta Carinae | About 7,500 light-years | About 7,500 light-years | Local or published catalogue estimate | Retained |
| 77 | V404 Cygni | No uniform Earth-distance row | About 7,800 light-years | Local or published catalogue estimate | Inherited object or host distance catalogue |
| 78 | Carina Nebula (NGC 3372) | Landmark catalogue: 2 600 pc (8 500 ışık yılı) | About 8,500 light-years | Local or published catalogue estimate | Inherited observational landmark catalogue facts |
| 79 | Cassiopeia A | Landmark catalogue: 3 400 pc (11 000 ışık yılı) | About 11,000 light-years | Local or published catalogue estimate | Inherited observational landmark catalogue facts |
| 80 | Omega Centauri | Landmark catalogue: 5 240 pc (17 000 ışık yılı) | About 17,000 light-years | Local or published catalogue estimate | Inherited observational landmark catalogue facts |
| 81 | Sagittarius A* | No uniform Earth-distance row | About 27,000 light-years | Local or published catalogue estimate | Inherited object or host distance catalogue |
| 82 | R136a1 | Sun-relative catalogue: 165,605.29 ly | About 163,000 light-years | Host or parent-system estimate | [Pietrzynski et al., LMC eclipsing binaries](https://arxiv.org/abs/1903.08096) |
| 83 | Tarantula Nebula (30 Doradus) | Landmark catalogue: 49,6 kpc (LMC) | About 162,000 light-years | Host or parent-system estimate | Inherited observational landmark catalogue facts |
| 84 | SN 1987A | About 168,000 light-years | About 168,000 light-years | Host or parent-system estimate | Retained |
| 85 | WOH G64 | Sun-relative catalogue: 157,584.00 ly | About 163,000 light-years | Host or parent-system estimate | [Pietrzynski et al., LMC eclipsing binaries](https://arxiv.org/abs/1903.08096) |
| 86 | Large Magellanic Cloud | Sun-relative galaxy catalogue: about 0.05 Mpc | About 160,000 light-years | Local or published catalogue estimate | Inherited nearby galaxy catalogue |
| 87 | LMC X-1 | No uniform Earth-distance row | About 163,000 light-years | Host or parent-system estimate | [Pietrzynski et al., LMC eclipsing binaries](https://arxiv.org/abs/1903.08096) |
| 88 | LMC X-3 | No uniform Earth-distance row | About 163,000 light-years | Host or parent-system estimate | [Pietrzynski et al., LMC eclipsing binaries](https://arxiv.org/abs/1903.08096) |
| 89 | NGC 1850 | Landmark catalogue: 49,6 kpc (LMC) | About 162,000 light-years | Host or parent-system estimate | Inherited observational landmark catalogue facts |
| 90 | Small Magellanic Cloud | Sun-relative galaxy catalogue: about 0.061 Mpc | About 200,000 light-years | Local or published catalogue estimate | Inherited nearby galaxy catalogue |
| 91 | NGC 346 | Landmark catalogue: 62 kpc (SMC) | About 200,000 light-years | Host or parent-system estimate | Inherited observational landmark catalogue facts |
| 92 | M32 | Sun-relative galaxy catalogue: about 0.76 Mpc | About 2.5 million light-years | Local or published catalogue estimate | Inherited nearby galaxy catalogue |
| 93 | Andromeda (M31) | Sun-relative galaxy catalogue: about 0.78 Mpc | About 2.5 million light-years | Local or published catalogue estimate | Inherited nearby galaxy catalogue |
| 94 | Mayall II / G1 | Landmark catalogue: 765 kpc (M31 halesi) | About 2.5 million light-years | Host or parent-system estimate | Inherited observational landmark catalogue facts |
| 95 | NGC 206 | Landmark catalogue: 765 kpc (M31) | About 2.5 million light-years | Host or parent-system estimate | Inherited observational landmark catalogue facts |
| 96 | Hubble's V1 Cepheid | Sun-relative catalogue: 2,594,014.57 ly | About 2.5 million light-years | Host or parent-system estimate | Inherited object or host distance catalogue |
| 97 | M31* | No uniform Earth-distance row | About 2.5 million light-years | Host or parent-system estimate | Inherited object or host distance catalogue |
| 98 | M110 | Sun-relative galaxy catalogue: about 0.82 Mpc | About 2.7 million light-years | Local or published catalogue estimate | Inherited nearby galaxy catalogue |
| 99 | Triangulum (M33) | Sun-relative galaxy catalogue: about 0.84 Mpc | About 2.7 million light-years | Local or published catalogue estimate | Inherited nearby galaxy catalogue |
| 100 | NGC 604 | Landmark catalogue: 840 kpc (M33) | About 2.7 million light-years | Host or parent-system estimate | Inherited observational landmark catalogue facts |
| 101 | NGC 300 | Sun-relative galaxy catalogue: about 1.9 Mpc | About 6.2 million light-years | Local or published catalogue estimate | Inherited nearby galaxy catalogue |
| 102 | Sculptor Galaxy (NGC 253) | Sun-relative galaxy catalogue: about 3.5 Mpc | About 11 million light-years | Local or published catalogue estimate | Inherited nearby galaxy catalogue |
| 103 | Cigar Galaxy (M82) | About 12 million light-years | About 12 million light-years | Local or published catalogue estimate | Retained |
| 104 | Bode's Galaxy (M81) | Sun-relative galaxy catalogue: about 3.6 Mpc | About 12 million light-years | Local or published catalogue estimate | Inherited nearby galaxy catalogue |
| 105 | Centaurus A | About 12 million light-years | About 12 million light-years | Local or published catalogue estimate | Retained |
| 106 | Centaurus A* | No uniform Earth-distance row | About 12 million light-years | Host or parent-system estimate | Inherited object or host distance catalogue |
| 107 | Black Eye Galaxy (M64) | Sun-relative galaxy catalogue: about 5.3 Mpc | About 17 million light-years | Local or published catalogue estimate | Inherited nearby galaxy catalogue |
| 108 | Pinwheel Galaxy (M101) | Sun-relative galaxy catalogue: about 6.4 Mpc | About 21 million light-years | Local or published catalogue estimate | Inherited nearby galaxy catalogue |
| 109 | M106 | Sun-relative galaxy catalogue: about 7.2 Mpc | About 23 million light-years | Local or published catalogue estimate | Inherited nearby galaxy catalogue |
| 110 | Whirlpool Galaxy (M51) | Sun-relative galaxy catalogue: about 8.6 Mpc | About 28 million light-years | Local or published catalogue estimate | Inherited nearby galaxy catalogue |
| 111 | Sombrero Galaxy (M104) | Sun-relative galaxy catalogue: about 9.6 Mpc | About 31 million light-years | Local or published catalogue estimate | Inherited nearby galaxy catalogue |
| 112 | NGC 1300 | Sun-relative galaxy catalogue: about 18.7 Mpc | About 61 million light-years | Local or published catalogue estimate | Inherited nearby galaxy catalogue |
| 113 | Needle Galaxy (NGC 4565) | Sun-relative galaxy catalogue: about 11.9 Mpc | About 39 million light-years | Local or published catalogue estimate | Inherited nearby galaxy catalogue |
| 114 | Stephan's Quintet | Interacting group: About 290 million light-years away; Foreground NGC 7320: About 40 million light-years away | About 290 million light-years | Interacting group estimate | [NASA/STScI Webb, 290 million ly for the interacting group](https://science.nasa.gov/asset/webb/stephans-quintet-miri-ifu/) |
| 115 | Cartwheel Galaxy | Sun-relative galaxy catalogue: about 150 Mpc | About 500 million light-years | Local or published catalogue estimate | [NASA/STScI Hubble, 500 million ly](https://science.nasa.gov/asset/hubble/cartwheel-galaxy-2/) |
| 116 | Cosmic Horseshoe | Lens light-travel distance: About 4.63 billion ly | About 11 billion light-years (light-travel distance) | Light travel to lensed source | [Belokurov et al., source z=2.379, lens z=0.444](https://arxiv.org/abs/0706.2326) |
| 117 | Virgo A (M87) | About 53 million light-years | About 53 million light-years | Local or published catalogue estimate | Retained |
| 118 | M87* | No uniform Earth-distance row | About 53 million light-years | Host or parent-system estimate | Inherited object or host distance catalogue |
| 119 | V838 Monocerotis Light Echo | About 20,000 light-years | About 20,000 light-years | Local or published catalogue estimate | Retained |
| 120 | Sagittarius Dwarf and Tidal Stream | Core about 86,000 light-years | About 86,000 light-years | Dwarf galaxy core | Inherited Sagittarius dwarf core distance, retained |
| 121 | NGC 602 | About 200,000 light-years | About 200,000 light-years | Local or published catalogue estimate | Retained |
| 122 | M33 X-7 | About 2.7 million light-years | About 2.7 million light-years | Host or parent-system estimate | Retained |
| 123 | Antennae Galaxies | About 70 million light-years | About 70 million light-years | Local or published catalogue estimate | Retained |
| 124 | Fornax A (NGC 1316) | About 62 million light-years | About 62 million light-years | Local or published catalogue estimate | Retained |
| 125 | NGC 4650A Polar-ring Galaxy | About 130 million light-years | About 130 million light-years | Local or published catalogue estimate | Retained |
| 126 | Tadpole Galaxy | About 420 million light-years | About 420 million light-years | Local or published catalogue estimate | Retained |
| 127 | Hoag's Object | About 600 million light-years | About 600 million light-years | Local or published catalogue estimate | Retained |
| 128 | Markarian's Chain | About 53 million light-years | About 53 million light-years | Local or published catalogue estimate | Retained |
| 129 | N49 Shock Front | About 160,000 light-years | About 160,000 light-years | Host or parent-system estimate | Retained |
| 130 | N44 Superbubble | About 160,000 light-years | About 160,000 light-years | Host or parent-system estimate | Retained |
| 131 | Barnard's Galaxy (NGC 6822) | About 1.6 million light-years | About 1.6 million light-years | Local or published catalogue estimate | Retained |
| 132 | M31N 2008-12a | About 2.5 million light-years | About 2.5 million light-years | Host or parent-system estimate | Retained |
| 133 | WLM | About 3 million light-years | About 3 million light-years | Local or published catalogue estimate | Retained |
| 134 | IC 342 Hidden Galaxy | About 10 million light-years | About 10 million light-years | Local or published catalogue estimate | Retained |
| 135 | NGC 404 (Mirach's Ghost) | About 11 million light-years | About 11 million light-years | Local or published catalogue estimate | Retained |
| 136 | NGC 4449 | About 12.5 million light-years | About 12.5 million light-years | Local or published catalogue estimate | Retained |
| 137 | NGC 5253 Radio Supernebula | About 11 million light-years | About 11 million light-years | Host or parent-system estimate | Retained |
| 138 | NGC 5474 | About 23 million light-years | About 23 million light-years | Local or published catalogue estimate | Retained |
| 139 | NGC 6946 (Fireworks Galaxy) | About 25.2 million light-years | About 25.2 million light-years | Local or published catalogue estimate | Retained |
| 140 | NGC 4625 Ultraviolet Disc | About 31 million light-years | About 31 million light-years | Local or published catalogue estimate | Retained |
| 141 | M77 Ionization Cone | About 42 million light-years | About 42 million light-years | Local or published catalogue estimate | Retained |
| 142 | NGC 4532 / DDO 137 | About 45 million light-years | About 45 million light-years | Local or published catalogue estimate | Retained |
| 143 | M60-UCD1 | About 54 million light-years | About 54 million light-years | Local or published catalogue estimate | Retained |
| 144 | Boomerang Nebula | About 5,000 light-years | About 5,000 light-years | Local or published catalogue estimate | Retained |
| 145 | Fermi Bubbles | About 27,000 light-years to the Galactic centre | About 27,000 light-years | Galactic center proxy | Inherited distance to the Galactic center, retained |
| 146 | SNR 0540 | About 160,000 light-years | About 160,000 light-years | Host or parent-system estimate | Retained |
| 147 | HH 1177 | About 160,000 light-years | About 160,000 light-years | Host or parent-system estimate | Retained |
| 148 | E0102 | About 200,000 light-years | About 200,000 light-years | Host or parent-system estimate | Retained |
| 149 | SMC X-1 | About 200,000 light-years | About 200,000 light-years | Host or parent-system estimate | Retained |
| 150 | Fornax 5 | About 480,000 light-years | About 480,000 light-years | Host or parent-system estimate | Retained |
| 151 | NGC 185 | About 2 million light-years | About 2 million light-years | Local or published catalogue estimate | Retained |
| 152 | SN 1885A | About 2.5 million light-years | About 2.5 million light-years | Host or parent-system estimate | Retained |
| 153 | NGC 300 ULX-1 | About 6.1 million light-years | About 6.1 million light-years | Host or parent-system estimate | Retained |
| 154 | NGC 247 | About 11 million light-years | About 11 million light-years | Local or published catalogue estimate | Retained |
| 155 | S26 | About 12 million light-years | About 12 million light-years | Host or parent-system estimate | Retained |
| 156 | FRB 20200120E | About 11.7 million light-years | About 11.7 million light-years | Host or parent-system estimate | Retained |
| 157 | SN 1993J | About 12 million light-years | About 12 million light-years | Host or parent-system estimate | Retained |
| 158 | Mrk 71 | About 11 million light-years | About 11 million light-years | Host or parent-system estimate | Retained |
| 159 | Circinus Water Masers | About 14 million light-years | About 14 million light-years | Host or parent-system estimate | Retained |
| 160 | NGC 4631 | About 25 million light-years | About 25 million light-years | Local or published catalogue estimate | Retained |
| 161 | NGC 4522 | About 60 million light-years | About 60 million light-years | Local or published catalogue estimate | Retained |
| 162 | M49 | About 54 million light-years | About 54 million light-years | Local or published catalogue estimate | Retained |
| 163 | NGC 4550 | About 54 million light-years | About 54 million light-years | Local or published catalogue estimate | Retained |
| 164 | VFTS 352 | About 160,000 light-years | About 160,000 light-years | Host or parent-system estimate | Retained |
| 165 | Hanny's Voorwerp | About 650 million light-years | About 650 million light-years | Host or parent-system estimate | Retained |
| 166 | Quipu | Survey band about 420-820 million light-years | About 380-900 million light-years (light-travel distance) | Light travel across surveyed members | [Boehringer et al., Quipu member range z=0.027-0.065, Table 1](https://doi.org/10.1051/0004-6361/202453582) |
| 167 | Bullet Cluster | Light traveled about 3.5 billion years | About 3.5 billion light-years (light-travel distance) | Light travel | [Paraficz et al., z=0.296](https://doi.org/10.1051/0004-6361/201527959) |
| 168 | Abell 1367 orphan cloud | About 300 million light-years | About 300 million light-years | Host or parent-system estimate | Retained |
| 169 | Einstein Cross | Foreground galaxy about 550 million light-years | About 10 billion light-years (light-travel distance) | Light travel to lensed source | [Q2237+0305 source z=1.695 and lens z=0.0395](https://www.mdpi.com/2073-8994/18/1/162) |
| 170 | Abell 3376 | About 650 million light-years | About 650 million light-years | Local or published catalogue estimate | Retained |
| 171 | Supernova Refsdal | Lens about 5.5 billion light-years, light travel | About 9.5 billion light-years (light-travel distance) | Light travel to lensed source | [Grillo et al., source z=1.489](https://doi.org/10.3847/0004-637x/822/2/78) |
| 172 | Sunburst Arc | Lens about 4.8 billion light-years, light travel | About 11 billion light-years (light-travel distance) | Light travel to lensed source | [Dai, source z=2.37](https://arxiv.org/abs/2007.01301) |
| 173 | NGC 1275 | About 230 million light-years | About 230 million light-years | Local or published catalogue estimate | Retained |
| 174 | Boötes Void | Survey center about 700 million light-years | About 700 million light-years (light-travel distance) | Light travel to void center | [Kirshner et al., survey centered near 15,000 km/s](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/6F39377E63896D57AC817C29885A21D1/S0074180900038961a.pdf/survey-of-the-bootes-void.pdf) |
| 175 | Sloan Great Wall | Survey median about 1 billion light-years | About 1 billion light-years (light-travel distance) | Light travel representative of wall | [Sheth and Diaferio, Sloan Great Wall near z=0.08](https://academic.oup.com/mnras/article/417/4/2938/1099587) |
| 176 | Hercules A | Light traveled about 2 billion years | About 2 billion light-years (light-travel distance) | Light travel | [NASA/STScI Hubble, Hercules A z=0.156](https://science.nasa.gov/asset/hubble/a-multi-wavelength-view-of-radio-galaxy-hercules-a/) |
| 177 | 3C 273 | Light traveled about 2 billion years | About 2 billion light-years (light-travel distance) | Light travel | [Schmidt, 3C 273 z=0.158](https://doi.org/10.1038/1971040a0) |
| 178 | J0313-1806 | Redshift 7.642. Light traveled about 13.1 billion years | About 13.1 billion light-years (light-travel distance) | Light travel | [Wang et al., z=7.642](https://arxiv.org/abs/2101.03179) |
| 179 | NGC 1052-DF2 | About 72 million light-years | About 72 million light-years | Local or published catalogue estimate | Retained |
| 180 | AT2017gfo / GW170817 | About 130 million light-years | About 130 million light-years | Host or parent-system estimate | Retained |
| 181 | Integral Sign Galaxy (UGC 3697) | About 150 million light-years by redshift | About 150 million light-years (light-travel distance) | Light travel | [Matthews and Uson, inherited redshift-based estimate](https://www.nrao.edu/news/newsletters/nraonews93.pdf#page=17) |
| 182 | NGC 5291 | About 200 million light-years | About 200 million light-years | Local or published catalogue estimate | Retained |
| 183 | NGC 6240 | About 400 million light-years | About 400 million light-years | Local or published catalogue estimate | Retained |
| 184 | AT2022tsd (Tasmanian Devil) | Redshift 0.2564. Light traveled about 3.1 billion years | About 3.1 billion light-years (light-travel distance) | Light travel | [Ho et al., host z=0.2564](https://www.nature.com/articles/s41586-023-06673-6) |
| 185 | ORC-1 (ORC J2103-6200) | Redshift z = 0.55 | About 5.6 billion light-years (light-travel distance) | Light travel | [Norris et al., host photometric z=0.551](https://doi.org/10.1093/mnras/stac701) |
| 186 | NGC 3314 | About 117 and 140 million light-years | About 117 and 140 million light-years | Two foreground/background galaxy estimates | Retained |
| 187 | Cloud-9 | About 14 million light-years, assuming proximity to M94 | About 14 million light-years | Conditional M94 distance | [Anand et al., approximate M94 association at 4.4 Mpc](https://arxiv.org/abs/2508.20157) |
| 188 | Umbrella Galaxy (NGC 4651) | About 62 million light-years | About 62 million light-years | Local or published catalogue estimate | Retained |
| 189 | NGC 55 | About 6.2 million light-years | About 6.2 million light-years | Local or published catalogue estimate | Retained |
| 190 | AM 0644-741 | About 300 million light-years | About 300 million light-years | Local or published catalogue estimate | Retained |
| 191 | Arp 194 | About 600 million light-years | About 600 million light-years | Local or published catalogue estimate | Retained |
| 192 | JO206 | Redshift 0.0513 | About 720 million light-years (light-travel distance) | Light travel | [Ramatsoku et al., z=0.0513](https://academic.oup.com/mnras/article/487/4/4580/5513454) |
| 193 | IC 3418 | About 54 million light-years | About 54 million light-years | Local or published catalogue estimate | Retained |
| 194 | NGC 4485 / 4490 (Cocoon) | About 24 million light-years | About 24 million light-years | Local or published catalogue estimate | Retained |
| 195 | Mice Galaxies (NGC 4676) | About 300 million light-years | About 300 million light-years | Local or published catalogue estimate | Retained |
| 196 | AT2022cmc | Redshift 1.193 | About 8.7 billion light-years (light-travel distance) | Light travel | [Andreoni et al., z=1.19325](https://arxiv.org/abs/2211.16530) |
| 197 | NGC 3079 | About 67 million light-years | About 67 million light-years | Local or published catalogue estimate | Retained |
| 198 | Pictor A | Redshift 0.035 | About 500 million light-years (light-travel distance) | Light travel | [Hardcastle et al., z=0.035](https://arxiv.org/abs/1510.08392) |
| 199 | Holmberg II X-1 | About 11 million light-years | About 11 million light-years | Host or parent-system estimate | Retained |
| 200 | AT2018cow | About 205 million light-years | About 205 million light-years | Host or parent-system estimate | Retained |
| 201 | Infinity Galaxy (Cosmic Owl) | Redshift 1.14 | About 8.5 billion light-years (light-travel distance) | Light travel | [van Dokkum et al., z=1.14](https://curis.ku.dk/ws/portalfiles/portal/458763927/van_Dokkum_2025_ApJL_988_L6.pdf) |
| 202 | LEDA 074886 | About 68 million light-years | About 68 million light-years | Local or published catalogue estimate | Retained |
| 203 | RBH-1 | Redshift 0.964 | About 7.8 billion light-years (light-travel distance) | Light travel | [van Dokkum et al., host z=0.964](https://arxiv.org/abs/2512.04166) |
| 204 | N6946-BH1 | In the Fireworks Galaxy | About 25 million light-years | Host or parent-system estimate | [Anand et al., NGC 6946 tip of the red giant branch at 7.72 Mpc](https://arxiv.org/abs/1807.05229) |
| 205 | NGC 4214 | About 10 million light-years | About 10 million light-years | Local or published catalogue estimate | Retained |
| 206 | NGC 1569 | About 11 million light-years | About 11 million light-years | Local or published catalogue estimate | Retained |
