# Stellar visual direction

**Owner direction, December 14, 2026.** This recording is the visual benchmark for the future shared
stellar rendering overhaul. The overhaul is not started and needs its own authorization.

## Reference recording

| | |
|---|---|
| Project copy | `C:\Storage\Screensaver\artifacts\Sun-SolarActivity.mp4` |
| Original | `Sun-SolarActivity.mp4` in the owner's Downloads folder, byte-identical |
| SHA-256 | `daa9478d53576599854b5669915feb8877d9e27fe0081ae52095852ce6d31b5d` |
| Format | 1920 × 1080, 24 frames per second, 9.17 seconds, H.264, 22,771,273 bytes |
| Source | Owner recording of the Unity game *Put Out the Sun* |

The file is local and ignored by Git. **It is a visual reference only.** Do not extract, copy or
redistribute textures, shaders, frames or other game assets. Reach's result must be original work.

## What the recording shows

Inspected directly on December 14, 2026: all 220 frames were decoded, 12 evenly spaced
frames and several close crops were viewed, and frame-to-frame change was measured. The sound was not reviewed.

- **Surface:** thin, bright, interconnected threads over orange and deep red areas. Detail exists at
  several sizes at once, from large dark patches to fine filaments.
- **Contrast:** strong. White-hot regions sit beside dark red ones without hard edges.
- **Motion:** fine detail visibly rearranges within about a second, while the large bright and dark regions
  stay recognizable through the clip. This is the key quality: change without flicker or a scrolling texture.
- **Edge:** short, ragged flame-like tongues all around the limb, with occasional wisps that
  detach. A bright rim and a wide orange glow surround the disc.
- **Not shown:** clear magnetic loops, large arching prominences or a distinct flare. Those owner goals need solar observations as a reference.

Limits: the game interface covers the bottom, and the top edge is cropped. Large areas clip to pure
white. There is one abrupt jump near 7.5 seconds of unknown cause, so do not treat it as plasma motion.

## Goals for the overhaul

1. Continuously evolving, turbulent photospheres.
2. Fine, interconnected luminous detail at several scales.
3. Strong but natural contrast, keeping detail in the brightest areas. Improve on the clipped whites here.
4. Active limbs, with coherent plasma motion.
5. Prominences, flares and coronal activity where evidence supports them.
6. Colour and activity suited to each star. The solar look must not be copied to every star.

Real solar granules change over minutes. Faster motion is allowed, but must be labelled as accelerated or illustrative.

## Present renderer

The current star has a spherical surface, animated granulation, spots and a corona. Betelgeuse and
WOH G64 have special large-scale convection. It has no flattened stars, pulsation, erupting filaments,
true magnetic loops or stretched close-binary stars.

## Candidates to judge against this capability

| Star | What it needs | Evidence boundary |
|---|---|---|
| **Tabby's Star** | Quiet F-type surface seen through backlit dust | Dimming and its colour change are observed. Dust geometry is inferred. No surface image exists |
| **EK Draconis** | Superflares and erupting filaments | Flares and eruptions observed in spectra. Their shape is modeled |
| **Altair** | Flattened shape, bright poles, darker equator | Shape and brightness directly imaged. Do not add solar-style spots without evidence |
| **Algol** | Stretched companion, eclipses, magnetic loop | Orbits and radio loop resolved. Plasma detail is modeled |
| **RS Puppis** | Pulsation in size, brightness and colour | Period and echoes observed. Surface texture is illustrative |
| **Zeta Andromedae** | Observed polar spot and shifting patches | Surface imaged at low resolution |
| **AU Microscopii** | Frequent flares on a red dwarf | Disc ripples observed. Their link to stellar activity is unproven |
| **TRAPPIST-1** | Small, dim red star | Works with the present star. Improves later without changing the planets |
| **Sun, Betelgeuse and other live stars** | Shared surface improvements | Preserve accepted looks unless the owner chooses otherwise |

## Boundaries

- Build the surface once, then derive these stars from it. Do not create one-off star surfaces for
  the batches that come earlier.
- Keep navigation anchors, timing and journey state separate from surface animation.
- Agree on a matched Reach-versus-reference review and a GPU budget before development. Nothing was measured here.
