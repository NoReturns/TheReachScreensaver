# The Reach Screensaver

![Earth with Africa in daylight and night falling over the Indian Ocean](Docs/media/earth.jpg)

**A free, open-source space voyage for idle Windows desktops.**

The Reach leaves Earth, crosses the Solar System, and travels past stars, nebulae and black holes to galaxies billions of
light-years away. It visits 259 destinations and flies home. Then the next expedition begins.

There is nothing to steer. It plays while you are away, stops when you move the mouse, and continues from where it was next time.

**[Download the latest release](https://github.com/NoReturns/TheReachScreensaver/releases/latest)** ·
[Installation](#download-and-install) · [User guide](Docs/USER-GUIDE.md) · [Credits](CREDITS.txt)

## Along the way

![Blocks of ice inside Saturn's A ring, with Saturn filling the sky behind](Docs/media/saturn-rings.jpg)

**Through Saturn's rings.** Down through the A ring, between its drifting fragments, and out below.

| | |
|---|---|
| ![The surface of the Sun](Docs/media/sun.jpg)<br>**The Sun.** Our star, close up. | ![A half-lit rocky planet of TRAPPIST-1](Docs/media/trappist-1.jpg)<br>**TRAPPIST-1.** Seven rocky worlds around a small red star. |
| ![The Orion Nebula](Docs/media/orion.jpg)<br>**Orion Nebula.** A star-forming cloud, built in depth from a Hubble photograph. | ![The black hole Sagittarius A* bending the light around it](Docs/media/sagittarius-a.jpg)<br>**Sagittarius A\*.** The black hole at the centre of our galaxy. |
| ![The spiral arms of the Fireworks Galaxy](Docs/media/ngc-6946.jpg)<br>**NGC 6946, the Fireworks Galaxy.** A spiral known for its supernovae. | ![The two colliding Antennae Galaxies](Docs/media/antennae.jpg)<br>**Antennae Galaxies.** Two galaxies in the middle of a collision. |

*All pictures come from version 2.0.0, without the on-screen text; some are cropped. Earth uses the optional Enhanced imagery download; the other
places here look the same without it.*

### Across your monitors

![One view of Saturn's rings continuing across three monitors](Docs/media/panorama.jpg)

With more than one monitor, each shows its own part of a single wide view. The destination stays on your primary display.

## Watch the voyage

[![Play the silent video of the voyage](Docs/media/saturn-rings.jpg)](https://youtu.be/GNPyw1xTkrw)

**▶ [Watch the 75-second video on YouTube](https://youtu.be/GNPyw1xTkrw)**

*75 seconds, no sound. Recorded from version 2.0.0 and sped up between 4 and 20 times. Earth uses the optional Enhanced imagery.*

## Features

- **259 destinations.** Planets, moons, asteroids, comets and spacecraft, then stars, exoplanets, nebulae, black holes,
  galaxies and galaxy clusters, as far as Hercules A.
- **One continuous voyage.** The Reach flies between its stops. An expedition takes about five days of playback, spread over as many
  sessions as you like.
- **It remembers.** Progress is saved while it plays, and the next session resumes the journey.
- **Encounters that move.** Planets orbit, jets stream and black holes bend light while you watch. A card on the primary display
  names each place and says what is observed, modelled or illustrative.
- **Real maps of real worlds.** Earth has clouds and city lights, and many planets and moons use maps made from spacecraft images.
  Optional downloads add more detail.
- **A surprise at the end.** Every completed expedition concludes with a special finale. Discover it at the end of your voyage.
- **One monitor or several.** Several monitors share one wide view.
- **Offline.** Playback needs no internet connection. The Reach has no advertising, analytics or tracking.
  [Privacy](PRIVACY.md)

## Download and install

1. Download `TheReachScreensaver-2.0.0-Setup.exe` from
   [the latest release](https://github.com/NoReturns/TheReachScreensaver/releases/latest).
2. Close The Reach if an older version is running, then double-click the installer. It needs no administrator rights.
3. On the last page, tick **Set The Reach as my Windows screensaver**. If you leave it unticked, your current screensaver stays.
4. Choose the waiting time in the Windows **Change screen saver** settings.

**The installer is not digitally signed**, so Windows may warn about an unknown publisher. Compare its SHA-256 with the one on the
release page first, and continue only if they match.

**Upgrading from v1.2.0 or earlier starts a new expedition at Earth.** Your old journey is kept but cannot continue on the new
route. Settings and downloaded images carry over.

A portable ZIP is also available. See the [installation guide](packaging/INSTALL.md) for that, and for upgrades, going back and
uninstalling.

## What you need

| | |
|---|---|
| Windows | 64-bit Windows 11 or Windows 10 |
| Runtime | [Microsoft Edge WebView2](https://developer.microsoft.com/microsoft-edge/webview2/), normally already present |
| Graphics | WebGL-capable GPU. 4 GB of dedicated graphics memory recommended. In testing across three monitors at the same time (4K, 1440p and 1080p), The Reach used approximately 1.8 GiB of VRAM. Actual usage varies by destination, resolution and display configuration. Lower-memory GPUs have not been formally qualified. |
| Disk space | About 530 MB. Allow about 1.5 GB for an upgrade, which keeps a backup |

Installing, upgrading and uninstalling were tested on Windows 11 in a virtual machine. Playback on three monitors was tested on
Windows 10 22H2. A clean installation on Windows 10 was not tested.

## How real is it?

The Reach shows the universe as it is known from Earth. Solar System positions come from NASA/JPL data for the current date, from 2020
to 2050. Distant places keep the positions and appearance that astronomers have observed.

Not everything can be known or shown at true scale, so some of it is interpretation:

- **Motion is often sped up**, and some of it is modelled or illustrative.
- **Some sizes are changed to be visible.** In Saturn's rings, the fragments are enlarged and the layer is thicker than in reality.
- **Nobody has photographed the surface of an exoplanet.** Those landscapes are invented. Their sizes and orbits are measured.
- **Nebulae are given depth** from flat photographs. The view of the Milky Way from outside is a reconstruction.
- **Some scenes are simulations**, not maps. The card or caption on the screen says so.
- **Maps vary in quality.** Some worlds were only partly photographed.

Other limits: New Horizons is drawn with the Pioneer model, 28 card labels appear in English in every language, and monitors are not
locked together by hardware. The [release notes](Docs/Releases/v2.0.0.md) have the full list.

## Credits and licences

The Reach Screensaver is made by **NoReturns**. It is based on [**Your Eyes In Space**](https://youreyesinspace.com) by
**Berk Comba / BigBrains**, used under the MIT licence. Neither they nor any agency or institution named here endorses this project.

Imagery, maps and data come from **NASA, JPL, ESA, ESO, USGS** and many mission and research teams, from the
**Dark Energy Spectroscopic Instrument** survey, **OpenNGC** by Mattia Verga, and the **HYG Database** by David Nash.
[CREDITS.txt](CREDITS.txt) names each source and its terms. Pictures on this page are credited in
[Docs/media/CREDITS.md](Docs/media/CREDITS.md).

- The Windows program is [MIT licensed](LICENSE). Images, data and libraries keep their own terms.
- The star catalogue stays under **CC BY-SA 4.0**.
- The Mercury map is for **non-commercial educational and public information use only**, so please do not sell this package.

## Source

| Repository | Contains |
|---|---|
| [TheReachScreensaver](https://github.com/NoReturns/TheReachScreensaver) | The Windows program and installer |
| [youreyesinspace](https://github.com/NoReturns/youreyesinspace) | The voyage and its graphics |

[Build it yourself](BUILD_FROM_SOURCE.md) · [Image sources](VisualAssets/REACH_IMAGERY_V1.md)

## Why does this exist?

First, an important note: **The Reach is a NON-INTERACTIVE screensaver.** It's designed to play automatically while you're away from your computer. You don't fly the ship, click planets, or control the journey. You just watch it travel through space, and it picks up where it left off next time.

And yes, I realize screensavers are passé.

Unfortunately, my monitor and Windows seem incapable of performing a proper display handshake when waking from sleep. Every time I'd walk away for more than 20 minutes, I'd come back to find my carefully arranged desktop icons all grouped together in a corner.

After spending far too much time trying to solve a problem that shouldn't exist in the first place, I gave up fighting it. My monitors no longer go to sleep.

So... screensaver it is. Windows Ribbons? Meh.

So I built a basic space-travel screensaver myself. It worked, but frankly, it sucked. I wanted something better: a cinematic journey through space that could run across my monitors, remember its progress, and continue exploring whenever I walked away.

I put up with my homemade version until I came across [**Your Eyes In Space**](https://youreyesinspace.com) by **Berk Comba / BigBrains**.

With his permission and under the project's MIT license, I forked it and started building the screensaver I'd wanted all along. His interactive universe explorer provided a fantastic foundation for turning that idea into something much more substantial.

And that's it.

Just a stubborn monitor, a Windows sleep/wake handshake problem I couldn't solve, and a desire to watch something more interesting than Ribbons.

**Screw the sleep-mode handshake nonsense. I'll take a journey through space instead.**

Hopefully others enjoy it as much as I do.

If you appreciate it, id appreciate you appreciating it:
[Buy Me a Coffee!](https://buymeacoffee.com/noreturns)

**41 destinations shipped in v1.0. Version 1.2.0 had 71. Version 2.0.0 has 259.**

Enjoy the journey.
