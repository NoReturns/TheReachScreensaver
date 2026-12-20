# REACH-V18-VISUAL-02: Triton framing and Pass 04, atmospheres

Status: implemented, awaiting owner review. Nothing installed or pushed.

## Triton framing (Universe `4201bd3`)

- The flyby now arrives as near as the light allows to the middle of the side Voyager 2 photographed: 35 degrees south,
  facing Neptune. At least 80% of the disc is sunlit. If Neptune blocks that path, the earlier rule applies.
- Modelled over one Triton orbit before implementation, for nearly the same aim points: the unseen area averages at most 3% of
  the visible lit disc, and 6% at worst. Before, it averaged 22%, and 38% at worst.
- Captured from three different origins: no unseen surface in view. Cost: Neptune no longer appears behind Triton in
  these views. The sharpest Voyager area faces away from the Sun for part of each orbit, so some visits show coarser images.
- A journey already flying to Triton keeps the direction stored in its save.

## Pass 04 (Universe `01fc231`)

| Body | Before | After |
|---|---|---|
| Venus | Haze drawn to 775 km, bright rim | Haze ends near 108 km; even cloud tops |
| Titan | Deep halo to 820 km, hard second ring | Soft main haze, faint detached layer near 500 km, no ring |
| Pluto | Strong blue rim when lit from the front | Rim a fifth as bright from the front; it brightens when the Sun is behind |

- Titan's inner ring was the solid surface showing through the haze. The haze deck is now opaque and the air starts at its top.
- The settings are per body. Other bodies keep the earlier values; Mars was compared before and after. Earth uses its own shaders.
- The glow is a drawing choice fitted by eye, not a radiative model. The Venus height is general knowledge, as noted in
  the audit. Titan: [JPL PIA08137](https://www.jpl.nasa.gov/images/pia08137-haze-layers-on-titan). The layer's height
  has changed since; the first observed height is shown.
- Pluto's backlit brightening was not captured, because the encounter is lit from the front. Accepted as a minor evidence limitation.

Evidence: `artifacts/v18-visual-02/passes/pass04-triton-venus-titan-pluto.jpg` (local, not in Git).
Tokens: Venus 9, Titan 26, Triton 36, Pluto 37.
