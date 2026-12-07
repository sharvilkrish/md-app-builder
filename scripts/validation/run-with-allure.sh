#!/usr/bin/env bash
# Runs a project's tests (Playwright E2E, Vitest or Jest) with the Allure reporter, generates the HTML report,
# keeps run-to-run history (trend/flaky data), archives a copy, and opens it in the browser.
# Prints only a compact summary (token thrift). Full runner log goes to a file.
#
# Usage: run-with-allure.sh [--runner playwright|vitest|jest] [--no-open] [--install] [project-dir] [-- runner args]
#   --runner   force a runner (default: auto-detect playwright > vitest > jest)
#   --no-open  generate only, do not open a browser (default when CI=true or no display)
#   --install  npm install -D the missing Allure packages (otherwise prints the command and stops)
# Outputs (inside project-dir):
#   allure-results/           raw results of the last run
#   allure-report/            latest HTML report (served with `allure open`)
#   allure-archive/<stamp>/   timestamped copy of every report generated
# Exit code is the test runner's exit code (report is generated even when tests fail).
runner=""; open=1; install=0; dir=""
[ "${CI:-}" = "true" ] && open=0
while [ $# -gt 0 ]; do
  case "$1" in
    --runner) runner="$2"; shift 2;;
    --no-open) open=0; shift;;
    --install) install=1; shift;;
    --) shift; break;;
    *) if [ -z "$dir" ] && [ -d "$1" ]; then dir="$1"; shift; else break; fi;;
  esac
done
dir="${dir:-.}"
cd "$dir" || { echo "NOT RUN: cannot enter $dir"; exit 1; }
[ -f package.json ] || { echo "NOT RUN: no package.json in $PWD"; exit 0; }

has_dep() { node -e 'const p=require("./package.json");const d={...p.dependencies,...p.devDependencies};process.exit(d[process.argv[1]]?0:1)' "$1" 2>/dev/null; }
if [ -z "$runner" ]; then
  if ls playwright.config.* >/dev/null 2>&1 || has_dep @playwright/test; then runner=playwright
  elif has_dep vitest; then runner=vitest
  elif has_dep jest || node -e 'process.exit(require("./package.json").scripts?.test?0:1)' 2>/dev/null; then runner=jest
  else echo "NOT RUN: no Playwright, Vitest or Jest found"; exit 0; fi
fi

case "$runner" in
  playwright) adapter=allure-playwright;;
  vitest) adapter=allure-vitest;;
  jest) adapter=allure-jest;;
  *) echo "NOT RUN: unknown runner $runner"; exit 1;;
esac
need=""
has_dep "$adapter" || need="$adapter"
has_dep allure-commandline || command -v allure >/dev/null 2>&1 || need="${need:+$need }allure-commandline"
if [ -n "$need" ]; then
  if [ $install -eq 1 ]; then npm install -D --no-audit --no-fund $need >/dev/null 2>&1 || { echo "BLOCKED: npm install -D $need failed"; exit 1; }
  else echo "BLOCKED: missing dev dependencies. Run: npm install -D $need   (or re-run with --install)"; exit 1; fi
fi
if ! command -v java >/dev/null 2>&1; then echo "BLOCKED: Allure CLI needs Java (JRE 8+) on PATH"; exit 1; fi
allure_bin() { if [ -x node_modules/.bin/allure ]; then node_modules/.bin/allure "$@"; else allure "$@"; fi; }

# Keep history from the previous report so the new one shows trends and flaky tests.
[ -d allure-report/history ] && cp -r allure-report/history allure-history.tmp
rm -rf allure-results && mkdir -p allure-results
[ -d allure-history.tmp ] && mv allure-history.tmp allure-results/history

# Environment + executor metadata shown on the report's Overview page (no secrets).
{
  echo "Runner=$runner"; echo "Node=$(node -v)"; echo "OS=$(uname -sr)"
  echo "Branch=$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo n/a)"
  echo "Commit=$(git rev-parse --short HEAD 2>/dev/null || echo n/a)"
  echo "Environment=${TEST_ENV:-local}"
} > allure-results/environment.properties

log="$(mktemp -t allure-run.XXXXXX.log)"
export CI=true FORCE_COLOR=0 NO_COLOR=1
case "$runner" in
  playwright) npx playwright test --reporter=list,allure-playwright "$@" >"$log" 2>&1;;
  vitest) npx vitest run --reporter=default --reporter=allure-vitest/reporter "$@" >"$log" 2>&1;;
  jest) NODE_OPTIONS="${NODE_OPTIONS:+$NODE_OPTIONS }--experimental-vm-modules" npx jest --testEnvironment=allure-jest/node "$@" >"$log" 2>&1;;
esac
rc=$?

n=$(find allure-results -maxdepth 1 -name '*-result.json' 2>/dev/null | wc -l)
if [ "$n" -eq 0 ]; then
  echo "FAIL: runner produced no Allure results (exit $rc). Check adapter setup; see: $log"
  grep -E '^(Tests|Test Suites):|passed|failed|Error' "$log" | head -5
  exit "${rc/#0/1}"
fi

allure_bin generate allure-results --clean -o allure-report >/dev/null 2>&1 || { echo "FAIL: allure generate failed"; exit 1; }
stamp="$(date +%Y%m%d-%H%M%S)"
mkdir -p "allure-archive/$stamp" && cp -r allure-report/. "allure-archive/$stamp/"

[ $rc -eq 0 ] && echo "PASS (runner exit 0)" || echo "FAIL (runner exit $rc)"
node -e '
  try { const s=require("./allure-report/widgets/summary.json").statistic;
    console.log(`Allure: ${s.total} tests | passed ${s.passed} | failed ${s.failed} | broken ${s.broken} | skipped ${s.skipped}`); } catch(e){}'
echo "report:  $PWD/allure-report/index.html  (serve with: npx allure open allure-report)"
echo "archive: $PWD/allure-archive/$stamp"
echo "log:     $log (read only if needed)"

if [ $open -eq 1 ] && { [ -n "${DISPLAY:-}" ] || [ "$(uname)" = "Darwin" ]; }; then
  # `allure open` serves over HTTP (file:// breaks the report's data loading) and blocks, so background it.
  nohup bash -c "$(declare -f allure_bin); allure_bin open allure-report" >"${log}.open"  2>&1 &
  echo "opened in browser (server pid $!; stop with: kill $!)"
elif [ $open -eq 1 ]; then
  echo "no display detected: open it with: npx allure open $PWD/allure-report"
fi
exit $rc
