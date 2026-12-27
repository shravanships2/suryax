#!/usr/bin/env bash
# 6.21.0: does the app's 3D view open on an Android phone at all? Build 170 took the emulator down with the first house it drew (two shaders that some
# graphics drivers do not survive), every finger test in a browser had passed, and nothing held its release. The release waits for this now: three
# screens on an emulator, once with each of its two graphics back ends (the second, ANGLE, is what Chrome and newer phones use).
#   bash tools/opens.sh <apk> <file for the verdict>     writes "ok ..." or what went wrong; nothing when the emulator never came up
set -uo pipefail
apk="$1"; verdict="$2"; pkg="${PKG:-in.stgreenenergy.roofplanner}"; act="$pkg/in.stgreenenergy.roofplanner.MainActivity"; log="$(mktemp)"
ADB="$(command -v adb)"
adb() { timeout -k 5 "${ADB_TIME:-45}" "$ADB" "$@" < /dev/null; }
answers() { [ "$(ADB_TIME=20 adb shell echo ok 2>/dev/null | tr -d '\r')" = ok ]; }
messages() { adb logcat -d -v brief RoofPlanner:V AndroidRuntime:E '*:S' 2>/dev/null; }
bad() { echo "$1" | tee "$verdict"; echo "== the app's last lines"; grep -v "already non-indexed" "$log" | tail -25 | cut -c1-300; exit 0; }

answers || { echo "the emulator gives no answer before anything is opened: not checked"; exit 0; }
ADB_TIME=300 adb install -r "$apk" || bad "the app could not be installed"
adb shell settings put global hide_error_dialogs 1 || true
sleep "${SETTLE:-15}"; adb shell input keyevent 3 || true; sleep 2

n=0; took=""
# page, and a word of the app to wait for
while read -r page word; do
  [ -z "${page:-}" ] && continue
  adb shell am force-stop "$pkg"; adb logcat -c || true; : > "$log"
  ADB_TIME=90 adb shell "am start -W -n $act --es path '$page'" > /dev/null
  since=$SECONDS; seen=no; silent=0; front=$SECONDS
  while [ $((SECONDS - since)) -lt "${WAIT:-540}" ]; do   # (the slowest build machine took 106 s for a screen that took 39 on another, and the customer's page takes five times as long)
    messages > "$log.now"; [ -s "$log.now" ] && cp "$log.now" "$log"
    if grep -qE "$word" "$log"; then seen=yes; break; fi
    # a phone that settles after its start can push its home screen over the app; a page that nobody sees draws nothing
    if [ $((SECONDS - front)) -ge 40 ]; then front=$SECONDS; f="$(adb shell dumpsys window 2>/dev/null | grep mCurrentFocus)"; case "$f" in ''|*"$pkg"*) ;; *) echo "not in front, brought back"; adb shell "am start -n $act" > /dev/null ;; esac; fi
    if answers; then silent=0; else silent=$((silent + 1)); [ $silent -ge 3 ] && bad "the phone went down with $page"; sleep 5; fi
    sleep 2
  done
  [ $seen = yes ] || bad "$page was not drawn in ${WAIT:-540} seconds"
  t=$((SECONDS - since)); sleep "${REST:-8}"   # the light is counted on, the view at rest is drawn
  answers || { sleep 20; answers || bad "the phone went down after $page was drawn"; }
  messages > "$log"
  if grep -qE "Shader Error|THREE.WebGLProgram|ROOFAPP (error|failed|rejection)|FATAL EXCEPTION" "$log"; then bad "$page: $(grep -E "Shader Error|THREE.WebGLProgram|ROOFAPP (error|failed|rejection)|FATAL EXCEPTION" "$log" | head -2 | cut -c1-300)"; fi
  if grep -q "ROOFAPP light" "$log"; then bad "$page: the count of the sky's light did not come through at the start before"; fi
  [ -n "$(adb shell pidof "$pkg" | tr -d '\r')" ] || bad "the app is gone after $page"
  n=$((n + 1)); took="$took, $t s"; echo "drawn after $t s: $page"
done <<'LIST'
index.html?demo=1 ROOFAPP.drawn
index.html?demo=1&example=colony&tab=solar&view=under ROOFAPP.drawn
index.html?demo=1&sheet=design ROOFAPP.page.ready
LIST
echo "ok: $n screens drawn${took}" | tee "$verdict"
