#!/usr/bin/env bash
# Stage 02 focused regression (Git Bash). Logs go to development/remediation04-stage02/regression/.
set -u
S=/c/Storage/Screensaver; U=/c/Storage/Universe; A=$S/artifacts/v17-remediation04-stage02
L=$S/development/remediation04-stage02/regression
run() { local name=$1; shift; echo "== $name"; ( "$@" ) > "$L/$name.txt" 2>&1; local code=$?; echo "exit $code" >> "$L/$name.txt"; tail -2 "$L/$name.txt"; }
cd $U
run universe-tsc npx tsc --noEmit -p .
run universe-production-build npx vite build --outDir "$A/production-build-check" --emptyOutDir
for t in test-reach-journey test-reach-navigation-persistence test-blackhole-panorama-projection test-stellar-seeds test-woh-g64 \
  test-reach-sgra test-reach-interstellar test-reach-landmark test-reach-cinematic test-reach-lens-pilot test-reach-solar-ephemeris; do
  run r04s02-$t node scripts/$t.mjs
done
cd $S
run r04s02-test-reach-timing node DeveloperTools/test-reach-timing.mjs
run r04s02-test-reach-timing-boundaries node DeveloperTools/test-reach-timing-boundaries.mjs
rm -rf "$A/timing-headless"; mkdir -p "$A/timing-headless/host"; cp -r "$A/app-candidate/dist" "$A/timing-headless/host/dist"
run r04s02-test-reach-timing-headless node DeveloperTools/test-reach-timing-headless.mjs "$A/timing-headless"
node DeveloperTools/inspect-reach-timing.mjs --route --profile screensaver-power > "$L/route-budget.json" 2>&1; echo "== route budget"; python -c "
import json;d=json.load(open('$L/route-budget.json'));d=d[0] if isinstance(d,list) else d;print(d['route']['totalSeconds'])"
echo REGRESSION-DONE
