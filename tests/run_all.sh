#!/usr/bin/env bash
# Every test at the same time. Usage: PYTHON=python3 bash tests/run_all.sh
cd "$(dirname "$0")/.."; PY=${PYTHON:-python3}; L=build/logs; rm -rf "$L"; mkdir -p "$L"
"$PY" scripts/build-artifact.py || exit 1
export SKIP_BUILD=1
names=(); pids=()
go() { local n=$1; shift; "$@" >"$L/$n.log" 2>&1 & pids+=($!); names+=("$n"); }
go stamp node scripts/stamp-sw.mjs --check
go route node tests/route.test.cjs
go status_match node tests/status.test.cjs
go weather_match node tests/weather.test.cjs
go home_match node tests/home.test.cjs
go prices node tests/prices.test.mjs
go tracks node tests/tracks.test.cjs
go gurgl_match node tests/gurgl.test.cjs
go areas_match node tests/areas.test.cjs
go tour_match node tests/tour.test.cjs
for t in offline_gps rotate guide gestures closed_and_panels reach status desktop weather extras hotels tour passes areas cards update resorts ways ukrainian scroll; do go $t "$PY" tests/test_$t.py; done
for w in 360 390 430; do go controls_$w "$PY" tests/test_controls.py $w; done
bad=0
for i in "${!pids[@]}"; do if wait "${pids[$i]}"; then echo "ok    ${names[$i]}"; else echo "FAIL  ${names[$i]}"; tail -15 "$L/${names[$i]}.log"; bad=1; fi; done
exit $bad
