#!/bin/bash
# ci.sh <branch> [seconds to wait]   what GitHub says of the newest run of that branch: one line a job; of a job that failed, the lines that say why
repo=shravanships2/suryax; b="$1"; until=$((SECONDS + ${2:-0}))
sha="$(gh api "repos/$repo/branches/${b//\//%2F}" --jq .commit.sha)" || exit 1
while :; do
  run="$(gh api "repos/$repo/actions/runs?branch=$b&per_page=10" --jq "[.workflow_runs[]|select(.name==\"SuryaX\")][0]|[.id,.run_number,.status,(.conclusion//\"-\"),.head_sha[0:7]]|@tsv")"
  [ -n "$run" ] || { echo "no run of $b yet (head ${sha:0:7})"; [ $SECONDS -lt $until ] && { sleep 20; continue; }; exit 2; }
  id="$(echo "$run" | cut -f1)"; jobs="$(gh api "repos/$repo/actions/runs/$id/jobs?per_page=60" --jq '.jobs[]|[.id,.name,.status,(.conclusion//"-")]|@tsv')"
  echo "$run" | grep -q completed && break; echo "$jobs" | grep -q "failure" && [ -n "${EARLY:-}" ] && break
  [ $SECONDS -lt $until ] || break; sleep 30
done
echo "run $(echo "$run" | cut -f2) (build $(( $(echo "$run" | cut -f2) + 100 ))) of ${b}: $(echo "$run" | cut -f3-)"; echo "$jobs" | cut -f2- | sed 's/^/  /'
echo "$jobs" | grep "failure" | while IFS=$'\t' read -r j name _; do
  echo "== $name"; gh api "repos/$repo/actions/jobs/$j/logs" 2>/dev/null | sed 's/^[0-9TZ:.-]* //' | grep -E "^(FAIL|not ok|##\[error\])|^\s+(error:|expected:|actual:)|AssertionError|failed, [0-9]+ passed" | cut -c1-600 | head -40
done
