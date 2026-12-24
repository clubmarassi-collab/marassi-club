#!/usr/bin/env bash
# CHECK=moneygate.mjs runs the accounts check instead of the cold open, in the same image.
# Cold open with browsers that are already installed: Playwright's own image (same version as package.json) carries Chrome, Safari's engine
# and every library they need. 23/12: the runner's library download (Azure apt mirror) hung past 7 minutes three times, so the check had no
# browser — in the gate that stopped good updates, and in the live check it could undo one. The old install on the runner stays as the fallback.
set -u
cd "$(dirname "$0")"
npm install --no-audit --no-fund >/dev/null
V=$(node -p "require('./package.json').dependencies.playwright")
IMG="mcr.microsoft.com/playwright:v$V-noble"
W="${RUNNER_WORKSPACE:+$(dirname "$RUNNER_WORKSPACE")}"; W="${W:-$(dirname "$(dirname "$PWD")")}"
for i in 1 2 3; do
  if timeout 300 docker pull -q "$IMG" >/dev/null 2>&1; then
    exec docker run --rm --ipc=host --init -v "$W:$W" -w "$PWD" \
      -e HOME=/tmp -e GITHUB_STEP_SUMMARY -e GITHUB_ACTIONS -e CI "$IMG" node "${CHECK:-coldopen.mjs}" "$@"
  fi
  echo "Playwright image pull try $i failed"; sleep 10
done
echo "::warning::Playwright image not available, installing the browsers on the runner"
timeout 420 npx playwright install-deps chromium webkit > deps.log 2>&1 || { echo "::warning::browser system libraries step failed"; tail -25 deps.log; }
for i in 1 2 3 4; do timeout 300 npx playwright install chromium webkit > pw.log 2>&1 && break; echo "browser download try $i failed:"; tail -12 pw.log; sleep 15; done
exec node "${CHECK:-coldopen.mjs}" "$@"
