#!/bin/bash
# tests.sh [<file> ...]   the engine tests (all of test/*.test.js, or the files named), one run at a time on the computer; only what matters is printed
cd "$(cd "$(dirname "$0")/../.." && pwd)" || exit 1
f=("$@"); [ ${#f[@]} -gt 0 ] || f=(test/*.test.js)
flock -w 3000 /tmp/suryax-heavy.lock timeout "${LIMIT:-560}" node --test "${f[@]}" 2>&1 | grep -E "^(not ok|# (tests|pass|fail|duration_ms))|^\s+(not ok|error:|expected:|actual:|at .*test/)|^✖|^ℹ (tests|pass|fail|duration)|AssertionError|Error:" | cut -c1-400 | head -${LINES_MAX:-80}
