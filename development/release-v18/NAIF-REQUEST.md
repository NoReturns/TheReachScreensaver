# Clarification request to NAIF (answered: cleared)

**Answered on December 22, 2026. No restrictions or additional conditions.** [Answer, evidence and scope](../v18-licensing/REACH-LICENSING-SPICE-01-CLOSEOUT.md).

The owner sent a shorter letter on December 21, 2026. The text below is the earlier draft, kept for its technical detail. It is not what
NAIF received; the closeout lists what was asked and the differences.

---

**Subject:** Redistributing coefficients from generic SPK kernels in a converted file format

Hello,

I develop The Reach, a free, open-source astronomy screensaver for Windows
(https://github.com/NoReturns/TheReachScreensaver). It shows the Solar System at its true distances for the current date and works
offline, so it has to carry position data with it.

I read your rules at https://naif.jpl.nasa.gov/naif/rules.html and would like to confirm that they cover what I do.

What I would distribute:

- One data file of 85 MB (85,339,512 bytes) with position coefficients for 2020 to 2050, and an index that describes it. 83 MB of
  it comes from your generic kernels, for 41 targets: the Sun, the eight planets, Pluto, 22 moons and the nine system barycentres.
- The kernels are de440s.bsp, mar099s.bsp, jup365.bsp, sat441.bsp, nep097.bsp, plu060.bsp and, from
  satellites/a_old_versions, ura111l.bsp.
- I kept the whole Chebyshev records that cover those years, dropped the midpoint and radius of each record (my index gives the
  start, length and count instead), and copied the position coefficients unchanged to my own binary format. The segments I used
  are Type 2, so they held no velocity coefficients. The result is not an SPK file and SPICE cannot read it.
- One small table made from sat441.bsp: 125 position and velocity states of Hyperion relative to Saturn, six hours apart, and the
  orbital elements for one date. The program uses it to check and draw that orbit.
- The files with the data name The Reach as the producer, list every source kernel with its checksum, describe the changes, and state that this
  is not an official NASA, JPL or NAIF product. Questions are directed to me.

My questions:

1. May I redistribute this converted extract, and the small table, with the program, free of charge?
2. Are the naming and the description above enough, or would you like other wording or a specific credit line?
3. Is it a problem that the Uranus kernel is one of the older versions you keep in a_old_versions?
4. Would the answer change if the source code were used by others, or for a paid edition?

If you would rather I did not distribute it, I will rebuild the file from another source.

Thank you for making these data available.

---

## Checked against the implementation, 2026-12-21

[verify-ephemeris-pack.py](verify-ephemeris-pack.py) compared the pack in RC4 with the JPL files it was made from
([result](rc4/ephemeris-verification.json)):

- All seven kernels and eleven Horizons files have the hashes that `PROVENANCE.txt` lists.
- 41 tracks come from the kernels. Every coefficient in them is bit-identical to its source record.
- 11 tracks are small bodies, refitted from Horizons files (SPK Type 21) as 13-term Chebyshev records of about 16 days. The
  largest difference from the source, at 4,001 times each, is 2.3 m (3I/ATLAS). The other ten stay under 0.1 m.
- Those tracks account for every byte of `positions.bin`.

Corrected in the letter: the file size (it said 84 MB), the name and folder of the Uranus kernel (it said `ura111L.bsp` and did
not mention `a_old_versions`), the wording about velocity (no velocity coefficients existed to leave out), whole records instead
of an exact cut, and the Hyperion table in Universe `src/reach/ReachV18Batch2Ephemeris.json`, which it left out.

`PROVENANCE.txt` inside RC4 is right about sources, hashes and refitting, and does not need a new package. Three phrases could be
more exact in a later build: "52 bodies" are 43 bodies and 9 system barycentres, "Velocity coefficients were left out" describes a
case that did not occur, and the Hyperion table is not mentioned.

## Notes for the owner

- The pack also holds small-body positions refitted from JPL Horizons. JPL's Solar System Dynamics site declares its data public
  domain, so the letter does not ask about them.
- The exact wording that ships is in `dist/reach-kernel/PROVENANCE.txt`.
- Done December 22, 2026 on the development branches; `release/2.0.0` still needs it. After a yes: record the reply here, set `clearance` in Universe `scripts/reach-ephemeris/public-pack.json` and the `ephemeris`
  status in `rights-register.json`, and run `audit-package-rights.py --public` again. The package itself need not change, so a
  soak of it stays valid.
- After a no: rebuild from the JPL Solar System Dynamics copies ([option B](PUBLIC-PACKAGE.md#ephemeris-options)). Saved journeys survive that.
