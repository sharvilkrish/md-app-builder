#!/usr/bin/env bash
# Runs the project's `npm test` with minimal output: full log goes to a file, only a summary and failures are printed.
# Usage: run-tests.sh [project-dir] [extra jest args, e.g. a path or --findRelatedTests <files>]
# Exit code is the test command's exit code. Prints NOT RUN if there is no test script.
dir="${1:-.}"; shift 2>/dev/null
cd "$dir" || { echo "NOT RUN: cannot enter $dir"; exit 1; }
node -e 'process.exit(require("./package.json").scripts?.test?0:1)' 2>/dev/null || { echo "NOT RUN: no test script in package.json"; exit 0; }
log="$(mktemp -t test-run.XXXXXX.log)"
CI=true FORCE_COLOR=0 NO_COLOR=1 npm test --silent -- --silent --colors=false "$@" >"$log" 2>&1
rc=$?
if [ $rc -eq 0 ]; then
  echo "PASS (exit 0)"; grep -E '^(Tests|Test Suites):' "$log"
else
  echo "FAIL (exit $rc)"
  grep -E '^(Tests|Test Suites):' "$log"
  # failing test names + first lines of each failure, capped
  grep -E '^(FAIL |  ●)' "$log" | sort -u | head -20
  echo "--- first failure detail ---"
  awk '/●/{c++} c==1' "$log" | head -30
fi
echo "full log: $log (read only if needed)"
exit $rc
