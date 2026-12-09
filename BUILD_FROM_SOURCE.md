# Build The Reach Screensaver from source

This describes a Windows x64 build from the two public repositories:

- https://github.com/NoReturns/TheReachScreensaver (native host)
- https://github.com/NoReturns/youreyesinspace (Reach-integrated Universe fork)

The original Universe project is https://github.com/berkcomba/youreyesinspace.

Use the exact revisions selected for a release. The commands below
assume sibling checkouts named `Screensaver` and `Universe`.
Record both commit IDs and any working-tree changes with the release evidence.
The v1.2.0 release uses host version 1.2.0. Build from the exact approved
commits in both repositories; the Universe fork's upstream npm package version
is independent of the Windows product version.

## Tools

Use Windows 10 or 11 x64, PowerShell, the .NET 10 SDK selected by
`Screensaver/global.json` (currently 10.0.102), Node.js 24.14.0, and npm
11.9.0. NuGet and npm packages must be available
for the first restore. The final self-contained host does not need an installed
.NET SDK or Node.js. Playback and preview require the separately installed
Microsoft Edge WebView2 Evergreen Runtime and WebGL-capable graphics hardware.

## Build both repositories

Start in the root of the Screensaver checkout.

```powershell
Set-Location ..\Universe
npm ci
$env:BUILD_ID = 'reach-v1.2.0'
$env:REACH_PACKAGE = '1'
npm run build
Remove-Item Env:REACH_PACKAGE
Remove-Item Env:BUILD_ID

Set-Location ..\Screensaver
dotnet restore .\TheReachScreensaver.csproj
dotnet publish .\TheReachScreensaver.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true -o .\publish\win-x64
```

Stage 4G is an isolated development build. For a standard package, leave
`REACH_KERNEL_INPUT` and all `VITE_REACH_*` pilot flags unset. The build
rejects release packaging with local ephemeris inputs and requires a
separate output directory for a long-ephemeris build. The generation
procedure is in `Universe/scripts/reach-ephemeris/README.md`. See the
[redistribution register](development/REACH-V17-AUDIT-01-REDISTRIBUTION.md)
for the local-only data boundary.

Set a fixed `BUILD_ID` for a repeatable bundle reference. `npm ci` uses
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

## Assemble an offline folder

Create a new folder with this layout before testing or distribution:

```text
TheReachScreensaver.scr
TheReachScreensaver.exe
LICENSE
PRIVACY.md
CREDITS.txt
ATTRIBUTION.md
INSTALL.md
README.md
BUILD_FROM_SOURCE.md
dist\...                 (entire Reach package build output)
licenses\Universe-LICENSE.txt
licenses\Universe-NOTICE.md
licenses\Three-LICENSE.txt
licenses\OpenTK-LICENSE.txt
licenses\WebView2-LICENSE.txt
licenses\WebView2-NOTICE.txt
licenses\DotNet-ThirdPartyNotices.txt
windows\...              (production scripts from packaging/windows)
docs\...                 (native map, imagery, and asset-manifest documentation)
RELEASE-NOTES.md         (copy of Docs/Releases/v1.2.0.md)
RELEASE-METADATA.txt    (release source and build identity)
PAYLOAD-SHA256.json      (SHA-256 manifest for staged installer validation)
```

For example, from PowerShell in the Screensaver checkout after both builds (choose a fresh destination):

```powershell
$hostRepo = (Resolve-Path .).Path
$webRepo = (Resolve-Path ..\Universe).Path
$packageRoot = Join-Path $hostRepo 'artifacts\v1.2.0\TheReachScreensaver-1.2.0-win-x64'
$localEphemeris = Get-ChildItem -LiteralPath "$webRepo\dist" -Recurse -Force |
  Where-Object { $_.Name -match '^(reach-kernel|positions\.bin)$|\.bsp(\.lbl)?$|-horizons\.json$' }
if ($localEphemeris) {
  throw 'This build contains local ephemeris data. Assemble a fresh standard package.'
}
New-Item -ItemType Directory -Path $packageRoot, "$packageRoot\licenses", "$packageRoot\docs" | Out-Null
Copy-Item "$hostRepo\publish\win-x64\TheReachScreensaver.scr", "$hostRepo\publish\win-x64\TheReachScreensaver.exe", "$hostRepo\publish\win-x64\LICENSE", "$hostRepo\publish\win-x64\PRIVACY.md", "$hostRepo\publish\win-x64\CREDITS.txt" -Destination $packageRoot
Copy-Item "$hostRepo\README.md", "$hostRepo\BUILD_FROM_SOURCE.md" -Destination $packageRoot
Copy-Item "$webRepo\dist" -Destination $packageRoot -Recurse
Copy-Item "$hostRepo\packaging\ATTRIBUTION.md", "$hostRepo\packaging\INSTALL.md" -Destination $packageRoot
Copy-Item "$hostRepo\packaging\windows" -Destination $packageRoot -Recurse
Remove-Item "$packageRoot\windows\tests" -Recurse -Force
Copy-Item "$hostRepo\Docs\Releases\v1.2.0.md" "$packageRoot\RELEASE-NOTES.md"
Copy-Item "$hostRepo\Assets\Planets\SOURCES.md" "$packageRoot\docs\NativeMapSources.md"
Copy-Item "$hostRepo\VisualAssets\reach-assets.manifest.json" "$packageRoot\docs\reach-assets.manifest.json"
Copy-Item "$hostRepo\VisualAssets\REACH_IMAGERY_V1.md" "$packageRoot\docs\REACH_IMAGERY_V1.md"
Copy-Item "$webRepo\LICENSE" "$packageRoot\licenses\Universe-LICENSE.txt"
Copy-Item "$webRepo\NOTICE.md" "$packageRoot\licenses\Universe-NOTICE.md"
Copy-Item "$webRepo\node_modules\three\LICENSE" "$packageRoot\licenses\Three-LICENSE.txt"
Copy-Item "$hostRepo\packaging\OpenTK-LICENSE.txt" "$packageRoot\licenses\OpenTK-LICENSE.txt"
$webView2 = Join-Path $env:USERPROFILE '.nuget\packages\microsoft.web.webview2\1.0.4258.31'
Copy-Item "$webView2\LICENSE.txt" "$packageRoot\licenses\WebView2-LICENSE.txt"
Copy-Item "$webView2\NOTICE.txt" "$packageRoot\licenses\WebView2-NOTICE.txt"
$dotnetRoot = Split-Path (Get-Command dotnet).Source
Copy-Item "$dotnetRoot\ThirdPartyNotices.txt" "$packageRoot\licenses\DotNet-ThirdPartyNotices.txt"
$licenseSources = @{
  'Universe-LICENSE.txt' = "$webRepo\LICENSE"
  'Universe-NOTICE.md' = "$webRepo\NOTICE.md"
  'Three-LICENSE.txt' = "$webRepo\node_modules\three\LICENSE"
  'OpenTK-LICENSE.txt' = "$hostRepo\packaging\OpenTK-LICENSE.txt"
  'WebView2-LICENSE.txt' = "$webView2\LICENSE.txt"
  'WebView2-NOTICE.txt' = "$webView2\NOTICE.txt"
  'DotNet-ThirdPartyNotices.txt' = "$dotnetRoot\ThirdPartyNotices.txt"
}
foreach ($name in $licenseSources.Keys) {
  if ((Get-FileHash -LiteralPath $licenseSources[$name] -Algorithm SHA256).Hash -cne
      (Get-FileHash -LiteralPath "$packageRoot\licenses\$name" -Algorithm SHA256).Hash) {
    throw "License copy mismatch: $name"
  }
}
if ((Get-Content "$packageRoot\CREDITS.txt" -Raw) -notmatch 'CC BY-SA 4\.0' -or
    (Get-Content "$packageRoot\licenses\Universe-NOTICE.md" -Raw) -notmatch 'CC BY-SA 4\.0') {
  throw 'HYG attribution is missing.'
}
$hostRevision = git -C $hostRepo rev-parse HEAD
$webRevision = git -C $webRepo rev-parse HEAD
@(
  'The Reach Screensaver v1.2.0 source build'
  "Native Screensaver: $hostRevision"
  "Universe: $webRevision"
  'Record any local changes, tool versions, and build ID alongside this package.'
) | Set-Content "$packageRoot\RELEASE-METADATA.txt" -Encoding UTF8
$prefix = [IO.Path]::GetFullPath($packageRoot).TrimEnd('\') + '\'
$entries = @(Get-ChildItem -LiteralPath $packageRoot -File -Recurse | Sort-Object FullName | ForEach-Object {
  [pscustomobject]@{
    Path = $_.FullName.Substring($prefix.Length)
    SHA256 = (Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash
  }
})
@{ Schema = 1; Files = $entries } | ConvertTo-Json -Depth 4 |
  Set-Content "$packageRoot\PAYLOAD-SHA256.json" -Encoding UTF8
```

The notice source is the .NET 10 runtime used for publish.
StbImageSharp is public domain; its source and status are linked in
`CREDITS.txt`. Do not use an old packaged Universe notice in place of the
current checkout's notice.

Check that `dist/index.html` exists, the `dist` folder has no upstream logo,
favicon, or social preview image files, and every license file above is
present. Run `windows/Install-ReachScreensaver.ps1 -PackagePath <folder>`
without `-Apply` for its completeness check. This is a rehearsal only.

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
