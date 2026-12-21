# Clarification request to NAIF (draft, not sent)

For the owner to send, from an address of the owner's choice, through the contact given on https://naif.jpl.nasa.gov/ .
Until it is answered, or the pack is rebuilt from other sources, version 2.0.0 must not be published.

---

**Subject:** Redistributing coefficients from generic SPK kernels in a converted file format

Hello,

I develop The Reach, a free, open-source astronomy screensaver for Windows
(https://github.com/NoReturns/TheReachScreensaver). It shows the Solar System at its true distances for the current date and works
offline, so it has to carry position data with it.

I read your rules at https://naif.jpl.nasa.gov/naif/rules.html and would like to confirm that they cover what I do.

What I would distribute:

- One data file of about 84 MB with position coefficients for 2020 to 2050, and an index that describes it.
- The coefficients for the Sun, planets and moons come from these generic kernels: de440s.bsp, mar099s.bsp, jup365.bsp, sat441.bsp,
  ura111L.bsp, nep097.bsp and plu060.bsp.
- I clipped them to those years, left out the velocity coefficients, and wrote the rest, unchanged, to my own binary format. The
  result is not an SPK file and SPICE cannot read it.
- The files name The Reach as the producer, list every source kernel with its checksum, describe the changes, and state that this
  is not an official NASA, JPL or NAIF product. Questions are directed to me.

My questions:

1. May I redistribute this converted extract with the program, free of charge?
2. Are the naming and the description above enough, or would you like other wording or a specific credit line?
3. Would the answer change if the source code were used by others, or for a paid edition?

If you would rather I did not distribute it, I will rebuild the file from another source.

Thank you for making these data available.

---

## Notes for the owner

- The pack also holds small-body positions refitted from JPL Horizons. JPL's Solar System Dynamics site declares its data public
  domain, so the letter does not ask about them.
- The exact wording that ships is in `dist/reach-kernel/PROVENANCE.txt`.
- After a yes: record the reply here, set `clearance` in Universe `scripts/reach-ephemeris/public-pack.json` and the `ephemeris`
  status in `rights-register.json`, and run `audit-package-rights.py --public` again. The package itself need not change, so a
  soak of it stays valid.
- After a no: rebuild from the JPL Solar System Dynamics copies ([option B](PUBLIC-PACKAGE.md#ephemeris-options)). Saved journeys survive that.
