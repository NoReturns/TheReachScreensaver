# User guide

For The Reach Screensaver 2.0.0. The [README](../README.md) has the overview.

## On the screen

- **Astronomical distance odometer.** A cumulative distance display tracks progress across destination-to-destination legs, with units adapted to the scale of travel. It measures geometric separation sampled at departure, rather than the camera's exact flight path. Cruise speed is sampled from the active leg.
- **Destination information and countdown.** A passive information card appears during observation and shows light travel time from the camera. The countdown, odometer, speed, and information card appear only on the primary monitor.
- **Imagery with a fallback.** Bundled planetary textures work offline. Procedural surfaces cover bodies without maps, while optional verified high-resolution imagery adds detail where available.
- **Verified downloads.** Optional images must match their expected file size and SHA-256 fingerprint before they can be used.
- **Exit on input.** A key press, mouse click, or deliberate mouse movement closes playback across all displays.

## Installation in detail

Get the latest available package and its `SHA256SUMS.txt` from [GitHub Releases](https://github.com/NoReturns/TheReachScreensaver/releases). Check the downloaded file's SHA-256 against the checksum listed for that release.

| Option | What to expect |
| --- | --- |
| Windows installer | Installs for the current user without administrator rights. |
| Portable ZIP | Contains the screensaver, local visual assets, installation scripts, and license notices. |
| Build from source | Build the native host and Universe fork yourself using the public repositories. Follow the source-build guide. |

**Installing the files and selecting the screensaver are separate actions.** The installer does not automatically select or enable Reach, and it leaves the existing idle timeout and resume security setting unchanged. For the normal installer:

1. Install Microsoft Edge WebView2 Evergreen Runtime if it is not already available.
2. Run the installer matching the version you downloaded and complete Setup. Close any running Reach windows before upgrading an older copy.
3. On Setup's final page, optionally check **Set The Reach as my Windows screensaver**. It is unchecked by default. You can select Reach later through **Start > The Reach Screensaver > Select The Reach Screensaver**.
4. Open Windows **Change screen saver** settings to review the preview, idle timeout, and resume security options. Use Reach's Settings action to open its native configuration window.

For the manual ZIP:

1. Extract the entire package and keep its files and folders together, including the complete `dist` folder and license notices.
2. Ensure Microsoft Edge WebView2 Evergreen Runtime is installed.
3. Follow the [Windows installation guide](../packaging/INSTALL.md) to review and run the per-user installation script, then the separate selection script if you choose to select Reach.
4. Open Windows **Change screen saver** settings to check the selection, preview it, and review your idle timeout and resume security options. Use **Settings** to open Reach's native configuration window.

The manual selection script preserves your existing timeout, active flag, and resume security settings. If screensavers are currently disabled, selecting Reach does not enable them automatically. Organization policy may restrict selection.

Reach's per-user installation does not add a permanent entry to the native Windows screensaver dropdown. After switching to another saver, use the Start Menu shortcut to select Reach again. The shortcut preserves the current Windows settings and retains earlier selection backups in local history. Uninstall refuses while Reach is selected; choose another saver or no saver in Windows settings first. Installation and ordinary selection do not require administrator rights.

Keep the `.scr` with its companion files. **Do not copy only the `.scr` into System32 or another Windows directory.** The [installation guide](../packaging/INSTALL.md) also covers upgrades, recovery, and uninstalling. Uninstall leaves local journey data and downloaded imagery in place. Its optional, unchecked cleanup removes retained upgrade backups only after the application is removed; deleting them prevents restoration of earlier installations. The installer is currently unsigned, so Windows may show an unknown publisher or SmartScreen warning.

To build your own package, follow [Build from source](../BUILD_FROM_SOURCE.md).

## Settings and imagery

Open Reach's **Settings** from Windows Screen Saver Settings. The native window shows the current visual mode, verified and missing images, required download size, and download progress. It also provides **Reset Trip**, credits, privacy, licenses, and source links.

### Visual modes

| Mode | Appearance |
| --- | --- |
| **Basic** | The default. Uses bundled planetary maps where available and procedural surfaces elsewhere. |
| **Procedural** | Uses generated surfaces instead of imagery maps. |
| **Enhanced** | Uses verified local high-resolution maps, falling back to bundled maps and then procedural surfaces when needed. |

The public enhanced imagery offer contains **26 files across 14 destinations**. Available maps include 2K and 4K versions where supplied; the renderer chooses an available verified resolution for the display. The Moon's enhanced map is 4K only.

**Ceres and Mercury enhanced downloads are excluded** while Ceres redistribution terms and the exact Mercury JPEG provenance remain unresolved. Mercury uses its bundled map, and Ceres a generated surface.

### Optional downloads

Choose **Download High-Quality Images** to review the files, size, and sources before approving a download. Verified files are skipped. Downloads show progress, support cancellation, and can be retried after failure. A complete verified acquisition enables Enhanced mode for the next launch.

Downloads are user-initiated. Opening Settings or starting playback does not download images. Cached images are checked against pinned sizes and SHA-256 fingerprints; missing or invalid images fall back to the available local rendering. Once acquired, enhanced imagery also works offline.

### Countdown preferences and Reset Trip

The countdown is enabled by default. It can use a fixed position or automatically move among six positions as destinations change. These preferences and the visual mode are stored locally: `reach.ini` supplies defaults, and saved preferences in `settings.json` take precedence. The current native Settings window reports the mode and manages downloads; it does not include visual-mode or countdown selectors.

**Reset Trip** asks for confirmation and schedules a return to the starting point, with the distance odometer reset, on the next fullscreen launch. Close any running fullscreen voyage before requesting a reset. Downloaded images and application settings are preserved.

For individual image sources, processing details, and coverage limitations, see the [imagery provenance documentation](../VisualAssets/REACH_IMAGERY_V1.md).

## Privacy and transparency

The Reach Screensaver contains **no advertising, application analytics, or user tracking**. Its source contains no NoReturns collection endpoint, and it does not send your preferences or voyage progress to NoReturns.

Journey saves, preferences, WebView2 profiles, cached images, and diagnostic logs stay locally under `%LOCALAPPDATA%\TheReachScreensaver`. Logs may contain local paths, runtime errors, and blocked request host names.

Normal playback uses local resources, makes no external resource requests, and does not fetch imagery. The application blocks external web resources. Optional, user-approved imagery downloads use pinned GitHub sources by default; those services receive ordinary connection information such as your IP address. Image size and SHA-256 verification protect file integrity.

Playback depends on Microsoft's separately installed **WebView2 Evergreen Runtime**, which may make its own update or diagnostic connections under Microsoft's terms and settings.

Both the native host and the Universe fork have public source repositories, so you can inspect the code and build the application yourself. Read the [privacy policy](../PRIVACY.md) for details.
