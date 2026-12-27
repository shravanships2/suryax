#!/bin/bash
# fingers.sh <flow> [<flow> ...]   the finger tests of these flows on a copy of this working tree, so that files can be edited meanwhile.
# One such run at a time on the computer (two cores): it waits for its turn. LIMIT=900 in front: seconds for the run. SHOTS=<folder>: pictures.
set -u
root="$(cd "$(dirname "$0")/../.." && pwd)"; d="$(mktemp -d /tmp/fingers.XXXXXX)"; mkdir -p "$d/android/app/src/main"
cp -r "$root/www" "$root/test" "$root/tools" "$root/design" "$d/"; cp -r "$root/android/app/src/main/res" "$d/android/app/src/main/"
cd "$d" && NODE_PATH="${NODE_PATH:-/opt/node-tools/node_modules}" FINGERS_RETRY="${FINGERS_RETRY:-0}" FINGERS_SHOTS="${SHOTS:-}" \
  flock -w 3000 /tmp/suryax-heavy.lock timeout "${LIMIT:-570}" node test/ui/fingers.cjs "$@" 2>&1 | cut -c1-6000 | grep -v "agent-proxy\|arka.test:443\|^If a host\|^Allowed domains\|^Use the Read"
rm -rf "$d"
