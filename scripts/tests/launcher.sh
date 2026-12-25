#!/bin/sh
# Fake only the live runs. The real Skill-up compares synthetic reports offline.
set -eu
root=$PWD
fixture=$(mktemp -d)
trap 'rm -rf "$fixture"' EXIT
export COMPARE_CLI=$(command -v skill-up)
cd "$fixture"
mkdir scripts skills evals
cp -R "$root/skills/discuss" skills/
cp -R "$root/evals/discuss" evals/
cat > scripts/skill-up <<'STUB'
#!/bin/sh
set -eu
if [ "$1" = compare ]; then exec "$COMPARE_CLI" "$@"; fi
[ "$1" = run ] && [ "$3" = --output-dir ] || exit 2
if [ "${SMOKE:-}" = yes ]; then
  grep -q 'cases/opening.yaml' "$2"
  grep -q 'cases/expert-independence.yaml' "$2"
  grep -q 'cases/no-implementation.yaml' "$2"
  if grep -q 'cases/review-correction.yaml' "$2"; then exit 2; fi
fi
agent=$(basename "$2" .yaml)
agent=${agent#eval-}
out=$4
shift 4
echo "$agent $*" >> calls
case " $* " in *" --dry-run "*) exit 0 ;; esac
status=PASS
if [ "$agent" = codex ] && [ "${FAIL_FIRST:-}" = yes ]; then status=FAIL; fi
for iteration in $(seq 1 "${COUNT:-1}"); do
  mkdir -p "$out/iteration-$iteration"
  cat > "$out/iteration-$iteration/result.json" <<JSON
{"skill_name":"discuss","engine_name":"$agent","schema_version":"v1",
 "start_time":"2026-01-01T00:00:00Z","end_time":"2026-01-01T00:00:01Z",
 "case_results":[{"case_id":"opening","status":"$status","configuration":"with_skill"}]}
JSON
done
[ "$status" = PASS ]
STUB
chmod +x scripts/skill-up

# The isolated launcher resolves skill-up to the stub above for every run.
launch() {
  : > calls
  CI='' node "$root/scripts/eval.mjs" discuss "$@" > output
}
launch --dry-run --include-case-name opening
[ "$(cat calls)" = "codex --dry-run --include-case-name opening
agy --dry-run --include-case-name opening" ]
[ ! -e .results ]

SMOKE=yes launch --smoke --dry-run --agent codex
[ "$(cat calls)" = "codex --dry-run" ]
[ ! -e .results ]

launch --agent agy
[ "$(wc -l < calls)" -eq 1 ]
grep -q '^agy ' calls
[ ! -e .results/compare ]

if FAIL_FIRST=yes COUNT=2 launch --iteration 2; then
  echo 'Expected a failing run to return nonzero' >&2
  exit 1
fi
[ "$(cat calls)" = "codex --iteration 2
agy --iteration 2" ]
[ "$(grep -c '^Comparison:' output)" -eq 2 ]
for file in .results/discuss/compare/worktree/*/iteration-*.html; do
  grep -q 'codex ' "$file"
  grep -q 'agy ' "$file"
done
launch --include-case-name opening
[ "$(grep -c '^Comparison:' output)" -eq 1 ]
echo 'discuss: multi-agent launcher checks passed'
