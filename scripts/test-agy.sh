#!/bin/sh
# Exercise the stateful protocol with a fake executable and no credentials.
set -eu
fixture=$(mktemp -d)
trap 'rm -rf "$fixture"' EXIT
cat > "$fixture/agy" <<'STUB'
#!/bin/sh
case "$*" in
  *"--conversation abc"*"second") response=continued ;;
  *"--conversation"*) exit 2 ;;
  *"first") response=opened ;;
  *) exit 3 ;;
esac
echo '{"event":"init"}'
echo "{\"event\":\"result\",\"result\":{\"conversation_id\":\"abc\",\"status\":\"SUCCESS\",\"response\":\"$response\"}}"
STUB
chmod +x "$fixture/agy"
export PATH="$fixture:$PATH"
echo '{"messages":[{"role":"user","content":"first"}]}' > "$fixture/input.json"
scripts/skills-lab-agy "$fixture/input.json" | grep -q '"session_id":"abc"'
echo '{"session_id":"abc","messages":[{"role":"user","content":"second"}]}' > "$fixture/input.json"
scripts/skills-lab-agy "$fixture/input.json" | grep -q '"final_message":"continued"'
