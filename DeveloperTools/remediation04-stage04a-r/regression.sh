#!/usr/bin/env bash
# Stage 04A-R focused regression (Git Bash). Logs go to development/remediation04-stage04a-r/regression/.
set -u
S=/c/Storage/Screensaver; U=/c/Storage/Universe; A=$S/artifacts/v17-remediation04-stage04a-r
L=$S/development/remediation04-stage04a-r/regression
B=$(cygpath -w $S/artifacts/v17-remediation04-stage03/universe-3b946ea)
mkdir -p "$L"
# REGRESSION_SKIP="name ...": keep those logs from an earlier, completed run (used to resume an interrupted run).
run() { local name=$1; shift
  case " ${REGRESSION_SKIP:-} " in *" $name "*) echo "== $name (kept: $(tail -n1 "$L/$name.txt"))"; return;; esac
  echo "== $name"; ( "$@" ) > "$L/$name.txt" 2>&1; local code=$?; echo "exit $code" >> "$L/$name.txt"; tail -n1 "$L/$name.txt"; }
cd $U
run universe-tsc npx tsc --noEmit -p .
run universe-production-build npx vite build --outDir "$A/production-build-check" --emptyOutDir
for t in test-reach-journey test-reach-navigation-persistence test-reach-production-cycle test-reach-sgra \
  test-reach-interstellar test-reach-landmark test-reach-cinematic test-reach-info-card test-reach-framing-orbits \
  test-reach-lens-pilot; do
  run $t node scripts/$t.mjs
done
cd $S
run test-reach-timing node DeveloperTools/test-reach-timing.mjs
run test-reach-timing-boundaries node DeveloperTools/test-reach-timing-boundaries.mjs
run test-reach-recipes node DeveloperTools/test-reach-recipes.mjs \
  development/remediation04-stage03/numeric/recipe-golden-3b946ea.json "$A/recipes-report.json"
run test-reach-stage04a node DeveloperTools/test-reach-stage04a.mjs "$A/stage04a-report.json"
run test-reach-stage04a-r node DeveloperTools/test-reach-stage04a-r.mjs development/remediation04-stage04a-r/numeric/stage04a-r-report.json
run director-golden-r-current node DeveloperTools/remediation04-stage04a-r/director-golden-r.mjs "$A/director-golden-r-current.json"
run director-golden-r-3b946ea env REACH_WEB_ROOT=$B node DeveloperTools/remediation04-stage04a-r/director-golden-r.mjs "$A/director-golden-r-3b946ea.json"
for p in screensaver-power screensaver-log; do
  node DeveloperTools/inspect-reach-timing.mjs --route --profile $p > "$A/route-budget-$p.json" 2>&1
  echo "== route budget $p"; node -e 'let d=JSON.parse(require("fs").readFileSync(process.argv[1]));d=Array.isArray(d)?d[0]:d;console.log(JSON.stringify(d.route.totalSeconds))' "$A/route-budget-$p.json" | tee "$L/route-budget-$p.txt"
done
echo REGRESSION-DONE
