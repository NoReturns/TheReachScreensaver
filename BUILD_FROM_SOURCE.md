# Build The Reach Screensaver from source

This describes a Windows x64 build from the two public repositories:

- https://github.com/NoReturns/TheReachScreensaver (native host)
- https://github.com/NoReturns/youreyesinspace (Reach-integrated Universe fork)

The original Universe project is https://github.com/berkcomba/youreyesinspace.

Use the exact revisions selected for a release. The commands below
assume sibling checkouts named `Screensaver` and `Universe`.
Record both commit IDs and any working-tree changes with the release evidence.
The v2.0.0 release uses host version 2.0.0. Build from the exact approved
commits in both repositories, listed in the package's `RELEASE-METADATA.txt`;
the Universe fork's upstream npm package version is independent of the Windows
product version.

## Tools

Use Windows 10 or 11 x64, PowerShell, the .NET 10 SDK selected by
`Screensaver/global.json` (currently 10.0.102), Node.js 24.14.0, and npm
11.9.0. NuGet and npm packages must be available
for the first restore. Packaging also needs Python 3.12 or later. The final self-contained host does not need an installed
.NET SDK or Node.js. Playback and preview require the separately installed
Microsoft Edge WebView2 Evergreen Runtime and WebGL-capable graphics hardware.

## Build both repositories

Git does not hold four generated data packs: the Solar System positions
(`reach-kernel`), the finale (`cmb-journey`), and the survey and small-body
packs (`reach-survey`, `reach-smallbodies`). Take them from the published portable ZIP of the same
version: extract it and use its `dist` folder. The build checks each file
against `DeveloperTools/release/public-release-data.json`.

Start in the root of the Screensaver checkout. Replace the `--data` path with
your extracted package's `dist` folder.

```powershell
npm ci --prefix ..\Universe
node DeveloperTools\release\build-public-web.mjs --version 2.0.0 --data C:\ReachPackage\dist --out artifacts\v2.0.0\web-dist
dotnet publish .\TheReachScreensaver.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true -o artifacts\v2.0.0\publish
```

The web command runs Universe's own type check and Vite build with
`REACH_PACKAGE=1`, the V18 route switches and the data packs. It refuses
uncommitted Universe changes, an existing output folder and any other ephemeris
pack. How the positions were made is described in
`Universe/scripts/reach-ephemeris/README.md`. Publish the host from a clean checkout too.

The build ID is `reach-v` followed by the version. `npm ci` uses
Universe's lockfile. The Reach package build removes upstream logo, favicon,
social preview, `robots.txt`, and `sitemap.xml` files from `dist`, removes
their HTML references, and replaces the upstream help product claim with
accurate MIT attribution. With
`REACH_PACKAGE=1`, it also omits `tours`, `tour-media`, `models/dawn.glb`, and
`models/galileo.glb`. It does not delete source assets or affect an ordinary
Universe build.
Keep the full upstream license and notice with the offline package.
The host publish produces both `.exe` and `.scr`; the `.scr` is a copy of the
published executable.
Byte-for-byte reproducibility across machines has not been established;
record the SDK, Node.js, npm, and source revisions used for each release.

## Assemble the package, portable ZIP and installer

```powershell
python DeveloperTools\release\package-public.py artifacts\v2.0.0 --version 2.0.0
```

This stages `artifacts\v2.0.0\TheReachScreensaver-2.0.0-win-x64` from `web-dist`
and `publish`, checks it, and writes `PAYLOAD-SHA256.json`. It refuses to
replace an existing folder. The layout is:

```text
TheReachScreensaver.scr
TheReachScreensaver.exe
LICENSE, PRIVACY.md, CREDITS.txt, ATTRIBUTION.md
README.md, INSTALL.md, BUILD_FROM_SOURCE.md
RELEASE-NOTES.md         (copy of Docs/Releases/v2.0.0.md)
RELEASE-METADATA.txt     (release source and build identity)
DESTINATION-JUMPS.json   (list of the 259 stops)
PAYLOAD-SHA256.json      (SHA-256 manifest for staged installer validation)
dist\...                 (entire Reach package build output)
licenses\...             (Universe, three.js, Basis, Draco, OpenTK, GLFW, WebView2, .NET)
windows\...              (production scripts from packaging/windows)
docs\...                 (map, imagery, route and timing documentation)
```

Add `--installer` to compile `packaging/windows/TheReachScreensaver.iss` with
Inno Setup 7, and `--zip` to write the portable ZIP. Both take their files from the staged
folder. `SHA256SUMS.txt` then lists both.

The notice source is the .NET 10 runtime used for publish.
StbImageSharp is public domain; its source and status are linked in
`CREDITS.txt`. Do not use an old packaged Universe notice in place of the
current checkout's notice.

Run `windows/Install-ReachScreensaver.ps1 -PackagePath <folder>` without
`-Apply` for its completeness check. This is a rehearsal only.

## Run without changing Windows settings

From the assembled folder, launch the `.exe` directly. For development
testing, run `/s` only with explicit owner authorization for that fullscreen
session. See the [development testing policy](#development-testing-policy).

```powershell
.\TheReachScreensaver.exe /c
.\TheReachScreensaver.exe /s
```

`/c` opens Settings; `/s` starts playback and exits on input. Use the `.exe`
for direct launching because Windows may substitute the `.scr` file
association. To test the exact `.scr` without selecting it, use a direct
process launch:

```powershell
$p = [Diagnostics.ProcessStartInfo]::new((Resolve-Path .\TheReachScreensaver.scr).Path)
$p.UseShellExecute = $false
$p.Arguments = '/s'
[Diagnostics.Process]::Start($p)
```

Windows Screen Saver Settings provides `/p` preview after selection. The
manual per-user install and separate selection path remains documented in
`packaging/INSTALL.md`.

## Development testing policy

Use isolated development profiles and windowed native or automated panorama
tests by default. Keep these performance scenarios distinct in test reports.

- Immediate destination jumps and direct checkpoint restores exercise cold
  entry, restoration and continuity.
- Accelerated development playback exercises correctness, route coverage and
  phase transitions. Shortened elapsed cruise can leave asynchronous encounter
  preparation incomplete at arrival.
- Ordinary continuous playback uses the full production cruise duration and
  the existing asynchronous preparation mechanism. Use representative
  full-duration approaches for cold-arrival performance acceptance. Reproduce
  suspect accelerated hitches in this scenario before attributing them to
  ordinary playback.

For each measured approach, record whether the encounter participates in
asynchronous preparation and whether that work finished before first render
use. Preserve production travel and observation durations.

### Temporary suppression of automatic activation

Windows screensaver settings are owner data. Leave them alone unless the
owner explicitly authorizes temporary suppression of automatic activation for
the specific test session. Before suppression, verify that production
screensaver playback is inactive. If production playback is active, wait or
defer the test. Never terminate production playback to obtain desktop access.

Record the original activation state, selected screensaver, idle timeout and
secure-resume setting. Limit the change to automatic activation. Restore its
original state in a `finally` block or equivalent cleanup path, including on
failure or interruption. At closeout, verify and record that all four settings
match preflight. This exception grants no fullscreen testing authorization.
Physical fullscreen or three-monitor development testing requires its own
explicit owner authorization for the session.
