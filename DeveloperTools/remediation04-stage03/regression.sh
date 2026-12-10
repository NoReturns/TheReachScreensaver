#!/usr/bin/env bash
# Stage 03 focused regression (Git Bash). Logs go to development/remediation04-stage03/regression/.
#   bash regression.sh [node|browser|all]   (browser = the headless timing run; run it after captures)
set -u
part=${1:-all}
S=/c/Storage/Screensaver; U=/c/Storage/Universe; A=$S/artifacts/v17-remediation04-stage03
L=$S/development/remediation04-stage03/regression
mkdir -p "$L"
run() { local name=$1; shift; echo "== $name"; ( "$@" ) > "$L/$name.txt" 2>&1; local code=$?; echo "exit $code" >> "$L/$name.txt"; tail -2 "$L/$name.txt"; }
if [ "$part" != browser ]; then
  cd $U
  run universe-tsc npx tsc --noEmit -p .
  run universe-production-build npx vite build --outDir "$A/production-build-check" --emptyOutDir
  for t in test-reach-journey test-reach-navigation-persistence test-reach-production-cycle test-blackhole-panorama-projection \
    test-stellar-seeds test-woh-g64 test-reach-sgra test-reach-interstellar test-reach-landmark test-reach-cinematic \
    test-reach-lens-pilot test-reach-solar-ephemeris test-reach-info-card test-reach-framing-orbits; do
    run r04s03-$t node scripts/$t.mjs
  done
  cd $S
  run r04s03-test-reach-timing node DeveloperTools/test-reach-timing.mjs
  run r04s03-test-reach-timing-boundaries node DeveloperTools/test-reach-timing-boundaries.mjs
  run r04s03-test-reach-recipes node DeveloperTools/test-reach-recipes.mjs \
    development/remediation04-stage03/numeric/recipe-golden-3b946ea.json development/remediation04-stage03/numeric/recipes-report.json
  # game-example is a game-mode profile and is refused for the screensaver route (covered by test-reach-timing).
  for p in screensaver-power screensaver-log; do
    node DeveloperTools/inspect-reach-timing.mjs --route --profile $p > "$A/route-budget-$p.json" 2>&1
    echo "== route budget $p"; node -e 'let d=JSON.parse(require("fs").readFileSync(process.argv[1]));d=Array.isArray(d)?d[0]:d;console.log(JSON.stringify(d.route.totalSeconds))' "$A/route-budget-$p.json"
  done
fi
if [ "$part" != node ]; then
  cd $S
  rm -rf "$A/timing-headless"; mkdir -p "$A/timing-headless/host"; cp -r "$A/app-candidate/dist" "$A/timing-headless/host/dist"
  run r04s03-test-reach-timing-headless node DeveloperTools/test-reach-timing-headless.mjs "$A/timing-headless"
fi
echo REGRESSION-DONE
