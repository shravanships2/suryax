#!/usr/bin/env bash
# the trials: some pages of the app on the emulator one after the other, their log kept, a picture of each; when the emulator goes: where it stopped
set -uo pipefail
apk="$1"; out="$2"; pages="$3"; secs="${4:-90}"; name="${5:-}"; pkg=in.stgreenenergy.roofplanner; mkdir -p "$out"
adb install -r "$apk" < /dev/null || exit 1
adb shell settings put global hide_error_dialogs 1 < /dev/null
sleep 12; adb shell input keyevent 3 < /dev/null; sleep 2
adb logcat -G 16M < /dev/null; adb logcat -c < /dev/null
adb logcat -v time RoofPlanner:V AndroidRuntime:E DEBUG:V libc:F lowmemorykiller:V '*:F' < /dev/null > "$out/log.txt" 2>&1 &
lp=$!
sudo mkdir -p -m 777 /mnt/cores && sudo sysctl -w kernel.core_pattern=/mnt/cores/core.%s.%p > /dev/null
for t in $(pgrep -f qemu-system); do sudo prlimit --core=unlimited:unlimited --pid "$t"; done
case "$name" in one*|plain*|prim*|only*|sync*|hold-*|nohold*|alone*) LOOK_FOR=26 ;; esac
case "$name" in half*) adb shell wm size 540x1200 < /dev/null; adb shell wm density 210 < /dev/null; sleep 5 ;; quart*) adb shell wm size 412x914 < /dev/null; adb shell wm density 160 < /dev/null; sleep 5 ;; esac
dead=no; n=0; IFS='|' read -ra P <<< "$pages"
for page in "${P[@]}"; do
  n=$((n + 1)); echo "== PAGE $n $page $(date +%H:%M:%S)"; was=$(grep -c 'ROOFAPP drawn' "$out/log.txt"); ready=$(grep -c 'ROOFAPP page ready' "$out/log.txt")
  case "$name" in rest*) if [ $n -gt 1 ]; then timeout 20 adb shell input keyevent 3 < /dev/null; sleep 15; fi ;; esac
  timeout 20 adb shell am force-stop "$pkg" < /dev/null
  timeout 60 adb shell "am start -W -n $pkg/.MainActivity --es path '$page'" < /dev/null | grep -E "Total|Error"
  t0=$SECONDS; seen=no
  while [ $((SECONDS - t0)) -lt "$secs" ]; do
    sleep 4; a="$(timeout 15 adb shell echo ok < /dev/null 2>&1 | tr -d '\r' | tail -1)"
    [ "$a" = ok ] || { sleep 25; a="$(timeout 15 adb shell echo ok < /dev/null 2>&1 | tr -d '\r' | tail -1)"; [ "$a" = ok ] || { dead=yes; break; }; }
    if [ $seen = no ] && case "$page" in *sheet=design*|design.html*) [ "$(grep -c 'ROOFAPP page ready' "$out/log.txt")" -gt "$ready" ] ;; *sheet=doc*) grep -q 'ROOFAPP document ready' "$out/log.txt" ;; *) [ "$(grep -c 'ROOFAPP drawn' "$out/log.txt")" -gt "$was" ] ;; esac; then
      seen="$((SECONDS - t0)) s"; case "$page" in *sheet=design*|design.html*) for x in $(seq 1 ${LOOK_FOR:-10}); do sleep 5; [ "$(timeout 15 adb shell echo ok < /dev/null 2>&1 | tr -d '\r' | tail -1)" = ok ] || { sleep 25; [ "$(timeout 15 adb shell echo ok < /dev/null 2>&1 | tr -d '\r' | tail -1)" = ok ] || { dead=yes; break; }; }; done ;; *load.html*|*load2.html*|*watch=1*) for x in $(seq 1 ${LOOK_FOR:-10}); do sleep 5; [ "$(timeout 15 adb shell echo ok < /dev/null 2>&1 | tr -d '\r' | tail -1)" = ok ] || { sleep 25; [ "$(timeout 15 adb shell echo ok < /dev/null 2>&1 | tr -d '\r' | tail -1)" = ok ] || { dead=yes; break; }; }; done ;; *) sleep 12 ;; esac; break; fi
  done
  # the page closed with the phone's Back: the app's own view goes on
  case "$name" in *back*) if [ $dead = no ]; then
    timeout 60 adb exec-out screencap -p < /dev/null > "$out/open-$n.png"
    f0="$(grep -o '"frames":[0-9]*' "$out/log.txt" | tail -1)"; timeout 20 adb shell input keyevent 4 < /dev/null
    for x in $(seq 1 16); do sleep 5; [ "$(timeout 15 adb shell echo ok < /dev/null 2>&1 | tr -d '\r' | tail -1)" = ok ] || { sleep 25; [ "$(timeout 15 adb shell echo ok < /dev/null 2>&1 | tr -d '\r' | tail -1)" = ok ] || { dead=yes; break; }; }; done
    echo "== BACK $n frames before: $f0 after: $(grep -o '"frames":[0-9]*' "$out/log.txt" | tail -1)"
  fi ;; esac
  echo "== RESULT $n dead=$dead drawn=$seen page=$page"
  case "$page" in *sheet=doc*) if [ $dead = no ]; then grep 'ROOFAPP document' "$out/log.txt" | tail -1 | cut -c1-200
    for x in $(seq 1 14); do timeout 60 adb exec-out screencap -p < /dev/null > "$out/doc-$(printf %02d $x).png"; timeout 20 adb shell input swipe 540 1750 540 350 700 < /dev/null; sleep 3; done; fi ;; esac
  [ $dead = yes ] && break
  timeout 60 adb exec-out screencap -p < /dev/null > "$out/page-$n.png"; ls -la "$out/page-$n.png" | awk '{print $5, $9}'
done
kill $lp 2>/dev/null
echo "== errors"; grep -iE "ROOFAPP error|THREE.WebGL|Shader Error|INVALID_|TypeError|context lost|Fatal|FATAL" "$out/log.txt" | sed -E 's/^[0-9: .-]+//' | sort | uniq -c | sort -rn | head -20 | cut -c1-500
echo "== the app's last lines"; grep -v "already non-indexed" "$out/log.txt" | tail -$(case "$name" in trace*) echo 60 ;; *) echo 12 ;; esac) | cut -c1-300
if [ $dead = yes ]; then
  sleep 45; ls -la /mnt/cores
  which gdb > /dev/null || { sudo apt-get update -q > /dev/null 2>&1; sudo apt-get install -y -q gdb 2>&1 | tail -1; }
  exe="$(ls /usr/local/lib/android/sdk/emulator/qemu/linux-x86_64/qemu-system-x86_64-headless | head -1)"
  for c in $(ls /mnt/cores/core.* 2>/dev/null | head -1); do
    echo "== CORE $c"; LD_LIBRARY_PATH=/usr/local/lib/android/sdk/emulator/lib64:/usr/local/lib/android/sdk/emulator/lib64/qt/lib timeout 300 gdb -batch -ex "set pagination off" -ex "bt 30" -ex "info registers" -ex "x/40i \$pc-90" -ex "info proc mappings" "$exe" "$c" 2>&1 | grep -v "^warning\|^\[New LWP" | cut -c1-220 | head -160
    python3 - "$c" <<'PY'
import subprocess,sys,re
# the library the fault lies in: from the notes of the core
r=subprocess.run(['eu-readelf','-n',sys.argv[1]],capture_output=True,text=True).stdout if subprocess.run(['which','eu-readelf'],capture_output=True).returncode==0 else subprocess.run(['readelf','-n',sys.argv[1]],capture_output=True,text=True).stdout
L=[x for x in r.splitlines() if '.so' in x or 'qemu' in x]; print('files in the core:', len(L)); print('\n'.join(x.strip()[:200] for x in L if re.search('GLES|EGL|swift|angle|vulkan',x,re.I))[:3000])
PY
  done
fi
exit 0
