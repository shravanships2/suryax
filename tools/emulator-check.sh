#!/usr/bin/env bash
# Installs the built app on the emulator, opens its screens one by one and takes a picture of each.
# The pictures and the app's own messages go to the folder given, which the build pushes to the
# branch shots.   Usage: bash tools/emulator-check.sh <apk> <folder> [<part>/<parts>]
# In parts since build 175: with the look of 6.21.0 a screen takes the emulator 75 seconds (26 before), and its memory grows with every one (after 36 of
# them the build machine was out of it and ended the job). The first part has the films and the app's own check, the last one what follows the screens
set -uo pipefail
apk="$1"; out="$2"; part="${3:-1/1}"; mine="${part%/*}"; of="${part#*/}"
pkg="${PKG:-in.stgreenenergy.roofplanner}"; act="$pkg/in.stgreenenergy.roofplanner.MainActivity"; folder="${FOLDER:-SuryaX}"   # 7.0.0: SuryaX, or SuryaX Test
here="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$out"
said="$out/app-messages$([ "$of" = 1 ] || echo "-$mine").txt"; log="$out/phone-log$([ "$of" = 1 ] || echo "-$mine").txt"
: > "$said"
: > "$log"

# build 165: nothing asked of the emulator may hold the whole run up (a film that did not end): each question has a time
ADB="$(command -v adb)"
adb() { timeout -k 5 "${ADB_TIME:-45}" "$ADB" "$@"; }
# adb reads from the keyboard unless told not to; inside a loop that would swallow the list of screens
sh() { adb shell "$@" < /dev/null; }
messages() { adb logcat -d -v brief RoofPlanner:V AndroidRuntime:E '*:S' < /dev/null 2>/dev/null; }
# build 167: the run of 166 stood still again after 17 pictures (each question had its time, but the loop that waits for a screen
# asked 90 times). alive: does the emulator answer? If not, the bridge to it is started anew once; if that does not help,
# the run ends here, and the pictures it has are pushed
answers() { [ "$(ADB_TIME=20 adb shell echo ok < /dev/null 2>/dev/null | tr -d '\r')" = ok ]; }
alive() {
  answers && return 0
  echo "$1: no answer from the emulator; the bridge is started anew" | tee -a "$log"
  timeout 20 "$ADB" kill-server || true; timeout 20 "$ADB" start-server || true; timeout 90 "$ADB" wait-for-device || true
  answers && return 0
  again "$1" && return 0
  echo "$1: the emulator gives no answer any more: ended here" | tee -a "$log"
  exit 1
}
# build 175: an emulator that ended is started again, on the same phone (the app is still on it), three times at the most; the screen before is named. Its old software
# drawing (swiftshader_indirect) ends now and then, as it seems in a shader of the web view itself: a gradient of six colours or more, as in the key of the irradiance map
# (a list read by the counter of a loop: docs/archive/handover/traps-2.md)
starts=0; before=none
again() {
  starts=$((starts + 1)); [ $starts -le 3 ] || return 1
  echo "$1: the emulator ended after the screen $before; started again ($starts)" | tee -a "$log"
  pkill -9 -f qemu-system || true; sleep 4
  "${ANDROID_HOME:-/usr/local/lib/android/sdk}/emulator/emulator" -port 5554 -avd test ${EMULATOR_OPTIONS:--no-snapshot-save -no-window -gpu swiftshader_indirect -noaudio -no-boot-anim -camera-back emulated -camera-front emulated} > /dev/null 2>&1 < /dev/null &
  timeout 120 "$ADB" wait-for-device || return 1
  local since=$SECONDS
  while [ "$(ADB_TIME=20 adb shell getprop sys.boot_completed < /dev/null 2>/dev/null | tr -d '\r')" != 1 ]; do [ $((SECONDS - since)) -lt 240 ] || return 1; sleep 3; done
  for x in window_animation_scale transition_animation_scale animator_duration_scale; do sh settings put global $x 0; done
  sh settings put global hide_error_dialogs 1 || true
  # 7.0.0: Android's own note at the first Full view ("Viewing full screen", once on a phone) would stand over the picture
  sh settings put secure immersive_mode_confirmations confirmed || true
  sleep 15; sh input keyevent 82; sh input keyevent 3; sleep 2
  sh pm path "$pkg" | grep -q package: || { ADB_TIME=300 adb install -r "$apk" < /dev/null; sh pm grant "$pkg" android.permission.CAMERA || true; }
  answers
}
# what the phone itself says went wrong with the app, if anything (a crash, a process closed)
trouble() {
  adb logcat -d -v brief '*:W' < /dev/null 2>/dev/null | grep -iE "roofplanner|Fatal signal|DEBUG   |lowmemorykiller|chromium.*(crash|gone|fatal)|RenderProcess" | grep -viE "RoofPlanner\(|avc: |Choreographer|hiddenapi|InputManager-JNI|inset control|dispatchAppVisibility" | tail -20
  # why the phone closed an app, when it did (short of memory, not answering, a fault)
  adb logcat -d -v brief ActivityManager:I lmkd:I lowmemorykiller:I libc:F DEBUG:F '*:S' < /dev/null 2>/dev/null | grep -iE "Killing|kill .*roofplanner|lmkd|Fatal signal|ANR in|backtrace|#0[0-9] pc" | grep -v "stop in.stgreenenergy" | tail -14
  echo "alive: $(sh pidof "$pkg" | tr -d '\r') | $(sh cat /proc/meminfo | grep -E 'MemAvailable' | tr -s ' ')"
}

ADB_TIME=300 adb install -r "$apk" < /dev/null || { echo "install failed"; exit 1; }
sh pm grant "$pkg" android.permission.CAMERA || true
# the phone's own "not responding" boxes would cover the pictures (an emulator with no graphics
# chip is slow enough to raise them for its own screens); keep them off
sh settings put global hide_error_dialogs 1 || true
# Android's own note at the first Full view ("Viewing full screen, Got it", once on a phone) stood over its pictures (build 200)
sh settings put secure immersive_mode_confirmations confirmed || true
# a phone that has just started still shuffles its home screen; let it settle
sleep 15
sh input keyevent 3
sleep 2

# shot <name> <page> [seconds to wait after the page says it is drawn] [a word of the app to wait for besides, up to 3 minutes]
shot() {
  alive "$1"
  messages >> "$said"
  adb logcat -c < /dev/null || true
  sh am force-stop "$pkg"
  ADB_TIME=90 sh "am start -W -n $act --es path '$2'" > /dev/null
  local rc=$?
  # a start that gives no answer: what the phone says of it (the runs of builds 160 and 163 stood still between two
  # pictures until their 80 minutes were over; which question stayed without an answer, their logs do not say)
  if [ $rc -ge 124 ]; then
    { echo "== $1: the start gave no answer"; sh dumpsys activity activities | grep -E "ResumedActivity|mCurrentFocus|reportedDrawn|startingData" | head -12; } >> "$log"
    echo "$1: the start gave no answer"
    alive "$1"
  fi
  local pid; pid="$(sh pidof "$pkg" | tr -d '\r' | awk '{print $1}')"
  # the page says when it is on the screen and done (3D is slow on an emulator, which has no graphics
  # chip); only this start of the app counts, not a line left from the one before
  local drawn=no since=$SECONDS
  while [ $((SECONDS - since)) -lt 170 ]; do
    # (the design document is over the view before the view is drawn: its own word is enough)
    if messages | grep -E "\( *${pid:-x}\): (ROOFAPP drawn|SELFTEST${4:+|$4})" > /dev/null; then drawn=yes; break; fi
    sleep 1
  done
  # 6.20.0: the customer's page in the app takes the emulator more than half a minute: waited for, not timed
  if [ -n "${4:-}" ]; then
    since=$SECONDS
    while [ $((SECONDS - since)) -lt 300 ]; do   # (the design document: 7 minutes from the start)
      if messages | grep -E "\( *${pid:-x}\): $4" > /dev/null; then drawn="$drawn, and $4 after $((SECONDS - since)) s"; break; fi
      sleep 2
    done
  fi
  sleep "${3:-3}"
  { echo "== $1 (app $pid, drawn: $drawn)"; trouble; } >> "$log"
  # in front? A phone settling after its start can push the home screen over the app once
  local focus; focus="$(sh dumpsys window 2>/dev/null | grep -E 'mCurrentFocus' | tr -d '\r')"
  if ! echo "$focus" | grep -q "$pkg"; then
    echo "not in front ($focus), brought back" | tee -a "$log"
    sh "am start -n $act" > /dev/null
    sleep 5
  fi
  adb exec-out screencap -p < /dev/null > "$out/$1.png"
  [ -s "$out/$1.png" ] || rm -f "$out/$1.png"
  before="$1"
  echo "$(date +%H:%M:%S) picture $1 (drawn: $drawn)"
}

# 6.19.1: a cold start filmed: the phone's own start screen, the opening, the first screen. The one place where the
# hand-over from the phone's screen to the page can be seen. The phone's animations are on for it (off, the app has no
# opening); the film is taken before the other screens, while nothing of the app is kept
film() {
  for k in window_animation_scale transition_animation_scale animator_duration_scale; do sh settings put global $k 1; done
  sh am force-stop "$pkg"; sh input keyevent 3; sleep 6
  adb logcat -c < /dev/null || true
  ADB_TIME=40 adb shell "screenrecord --time-limit 16 --bit-rate 6000000 /sdcard/$1.mp4" < /dev/null &
  local rec=$!
  sleep 2
  sh "am start -n $act --es path '$2'" > /dev/null
  wait $rec || true
  sleep 2
  adb pull "/sdcard/$1.mp4" "$out/$1.mp4" < /dev/null > /dev/null 2>&1 && echo "film $1" || echo "no film $1"
  sh rm -f "/sdcard/$1.mp4"
  messages >> "$said"
  for k in window_animation_scale transition_animation_scale animator_duration_scale; do sh settings put global $k 0; done
}
if [ "$mine" = 1 ]; then
  film 00-start-cold 'index.html'
  film 00-start-again 'index.html'
  shot 01-check 'selftest.html?auto=1' 3
fi
# one screen per line: name, page, seconds
last=(); n="$(grep -cvE '^(#|last:|$)' "$here/screens.txt")"; i=0
while read -r name page wait word; do
  [ -z "${name:-}" ] && continue
  case "$name" in \#*) continue ;; last:*) last+=("${name#last:} $page ${wait:-3}"); continue ;; esac
  i=$((i + 1)); [ $(((i - 1) * of / n + 1)) = "$mine" ] || continue
  shot "$name" "$page" "${wait:-3}" "${word:-}"
done < "$here/screens.txt"

if [ "$mine" = "$of" ]; then

# the phone's Back button, on the last screen (tracing): first it ends the tracing, then (6.3: pressed
# twice, the first one says so) it leaves the plan for the list of plans
sh input keyevent 4; sleep 4; adb exec-out screencap -p < /dev/null > "$out/17-back-ends-tracing.png"
sh input keyevent 4; sleep 1; sh input keyevent 4; sleep 6; adb exec-out screencap -p < /dev/null > "$out/18-back-leaves-the-plan.png"
# a finger sliding the 3D view, then two fingers would turn it (the emulator has one finger)
shot 19-before-slide 'index.html?demo=1' 3
sh input swipe 300 1100 700 1250 400; sleep 6; adb exec-out screencap -p < /dev/null > "$out/20-after-slide.png"

# 6.2: the video of the sample site through the phone's own encoder (a few frames of each shot), and
# the SuryaX folder. The app is allowed the folder (on a phone the person switches it on once), makes
# the video, and what it wrote to Documents/SuryaX is brought here: the MP4 itself can be looked at.
sh appops set --uid "$pkg" MANAGE_EXTERNAL_STORAGE allow || true
messages >> "$said"
adb logcat -c < /dev/null || true
sh am force-stop "$pkg"
sh "am start -W -n $act --es path 'index.html?demo=1&video=quick'" > /dev/null
made=no
since=$SECONDS
while [ $((SECONDS - since)) -lt 900 ]; do
  if messages | grep -E "ROOFAPP videocheck" > /dev/null; then made=yes; break; fi
  sleep 2
done
adb exec-out screencap -p < /dev/null > "$out/31-video.png"
{ echo "== 31-video (said: $made)"; trouble; } >> "$log"
echo "== the video and the folder (said: $made)"
messages | grep -oE "ROOFAPP (video|videocheck|backup|music).*|video sound.*" | cut -c1-900 || true
adb logcat -d -v brief RoofPlanner:E MediaCodec:E '*:S' < /dev/null 2>/dev/null | grep -iE "video|codec|egl" | tail -12 || true
mkdir -p "$out/folder"
adb pull "/sdcard/Documents/$folder" "$out/folder" < /dev/null > /dev/null 2>&1 || echo "no SuryaX folder on the phone"
find "$out/folder" -type f -exec ls -la {} \; || true

messages >> "$said"
# the screens that may end the emulator: after all the others (in a shell of their own, so that the summary below is made)
( for l in "${last[@]}"; do read -r name page wait <<< "$l"; shot "$name" "$page" "$wait"; done )
fi
echo "== the app's own check"
grep -o 'SELFTEST.*' "$said" | head -3 | cut -c1-1200 || true
echo "== errors"
grep -iE 'AndroidRuntime|Uncaught|TypeError|ReferenceError|SyntaxError|ROOFAPP (error|failed|rejection)|evaluate failed' "$said" | head -40 || true
echo "== starts and screens drawn"
grep -c 'ROOFAPP ready' "$said" || true
grep -c 'ROOFAPP drawn' "$said" || true
ls -la "$out"
