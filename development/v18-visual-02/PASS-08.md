# REACH-V18-VISUAL-02: Pass 08, moon cards

Status: accepted by the owner on December 20, 2026. Native checks remain (NATIVE-01). Nothing installed or pushed. Universe commit: `9d11ab4`, on top of Pass 07.

All 21 moon flybys now show a compact card: Moon, Phobos, Deimos, Io, Europa, Ganymede, Callisto, Mimas, Enceladus, Tethys,
Dione, Rhea, Titan, Iapetus, Miranda, Ariel, Umbriel, Titania, Oberon, Triton and Charon.

- **Content:** type, name and system, distance from Earth, mean radius, one "Surface" line on what has been observed, and
  the short description the full card already used. Same styling as the other cards, but about a fifth as tall.
- **Surface lines:** fully mapped by orbiters (Moon); Viking and Mars orbiters (Phobos, Deimos); Voyager and Galileo (the
  Galilean moons); Voyager and Cassini (Saturn's moons); hidden by haze, mapped in infrared by Cassini (Titan); Voyager 2,
  1986, southern half only, plain area unseen (Uranian moons); Voyager 2, 1989, two thirds (Triton); New Horizons, 2015,
  far south unseen (Charon). In all four languages. The non-Reach browser card shows the same line among the other facts.
- **Timing:** flyby durations are unchanged. The card reads the flyby's own clock and does not turn the flyby into an
  observation. It fades in over the first 5 seconds (less for short flybys, by the existing card rule) and out over the
  last, so it is gone when departure starts.
- **Placement:** the existing rule keeps the card beside the moon, clear of its disc. In all 21 captures it covered neither
  the moon nor its planet. As with other cards, it is drawn only on the primary display of a panorama.

## Validation

- Type check clean. Journey, framing, navigation persistence, visual asset and solar ephemeris tests pass. The info card
  test (TEST-03) fails at its first check, as before this pass. Its later checks contain no moon-specific assertion, and the new
  card parameter is optional.
- Headless captures at 2560 x 1440, Enhanced, 8 seconds into each flyby: every card visible, opacity 1. On the Moon, 0.41 at
  2 seconds, as the fade rule gives. Evidence: `artifacts/v18-visual-02/passes/pass08-moon-cards.jpg` (local, not in Git).
- Flyby lengths in these runs ranged from 12 to 27 seconds. They depend on the run's timing seed. This pass does not set
  them.
- Not checked: native fullscreen, panoramic displays, the owner's ordinary workload. Added to NATIVE-01.

## Owner preview

    & .\DeveloperTools\Launch-DestinationJump.ps1 -StagedToken 38 -ImageryMode enhanced

Moon tokens are listed by the planner; Pass 07 lists the outer ones (Miranda 30 to Charon 38).
