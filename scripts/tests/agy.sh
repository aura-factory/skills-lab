#!/bin/sh
set -eu
export TEST_ROOT=$PWD
fixture=$(mktemp -d)
trap 'rm -rf "$fixture"' EXIT

cat > "$fixture/agy" <<'SH'
#!/bin/sh
# Use regular pipes for Node stdio in restricted environments.
cat | node "$TEST_ROOT/scripts/tests/agy.cjs" "$@" | cat
SH
chmod +x "$fixture/agy"
export PATH="$fixture:$PATH"
mkdir -p "$fixture/workspace/evals"
ln -s "$fixture/workspace" "$fixture/workspace/link"
cd "$fixture/workspace"
for model in test-model google/test-model; do
  printf '{"timeout_seconds":10,"model":"%s","messages":[{"role":"user","content":"first"}]}\n' "$model" > "$fixture/input.json"
  first=$("$TEST_ROOT/scripts/skills-lab-agy" "$fixture/input.json" 2>"$fixture/denials")
  grep -q "Denied ACP permission for run_command" "$fixture/denials"
  echo "$first" | grep -q '"final_message":"opened","session_id":"abc"'
done
echo '{"timeout_seconds":10,"session_id":"abc","messages":[{"role":"user","content":"second"}]}' > "$fixture/input.json"
"$TEST_ROOT/scripts/skills-lab-agy" "$fixture/input.json" 2>"$fixture/denials" | grep -q '"final_message":"continued"'
echo '{"timeout_seconds":10,"messages":[{"role":"user","content":"fail"}]}' > "$fixture/input.json"
if "$TEST_ROOT/scripts/skills-lab-agy" "$fixture/input.json" 2>"$fixture/error"; then exit 1; fi
grep -q 'session/prompt: prompt failed' "$fixture/error"
