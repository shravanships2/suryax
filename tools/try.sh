#!/usr/bin/env bash
# the trials: one page of the app on the emulator, its log kept up to the last line, what the computer says when the emulator goes
set -uo pipefail
apk="$1"; out="$2"; page="$3"; secs="${4:-200}"; pkg=in.stgreenenergy.roofplanner; mkdir -p "$out"
adb install -r "$apk" < /dev/null || exit 1
adb shell settings put global hide_error_dialogs 1 < /dev/null
sleep 12; adb shell input keyevent 3 < /dev/null; sleep 2
adb logcat -G 16M < /dev/null; adb logcat -c < /dev/null
adb logcat -v time RoofPlanner:V AndroidRuntime:E DEBUG:V libc:F lowmemorykiller:V chromium:W '*:F' < /dev/null > "$out/log.txt" 2>&1 &
lp=$!
sudo mkdir -p -m 777 /mnt/cores && sudo sysctl -w kernel.core_pattern=/mnt/cores/core.%s.%p > /dev/null; echo "before: $(cat /proc/sys/kernel/core_pattern)"
for t in $(pgrep -f qemu-system); do sudo prlimit --core=unlimited:unlimited --pid "$t"; done
echo "== start $page $(date +%H:%M:%S)"
timeout 60 adb shell "am start -W -n $pkg/.MainActivity --es path '$page'" < /dev/null | tail -4
dead=no; t0=$SECONDS; n=0
while [ $((SECONDS - t0)) -lt "$secs" ]; do
  sleep 5; n=$((n + 1))
  a="$(timeout 12 adb shell echo ok < /dev/null 2>&1 | tr -d '\r' | tail -1)"
  mem="$(free -m | awk '/Mem/{print $3 "/" $2}')"; q="$(ps -eo rss=,pcpu=,comm= | grep -i qemu | sort -rn | head -1)"
  echo "$((SECONDS - t0)) s: $a | computer $mem MB | $q | $(grep -c GLT "$out/log.txt") calls | $(grep -c 'ROOFAPP drawn' "$out/log.txt") drawn"
  if [ "$a" != ok ]; then for t in $(pgrep -f qemu-system); do echo "   states of $t: $(cat /proc/$t/task/*/stat 2>/dev/null | sed -E 's/^[0-9]+ \(.*\) (.).*/\1/' | sort | uniq -c | tr '\n' ' ')"; done; ps -eo pid,pcpu,comm,args | grep -i crashpad | grep -v grep | cut -c1-160 | head -3; fi
  if [ -z "$q" ]; then dead=yes; echo "DEAD after $((SECONDS - t0)) s"; break; fi
  case $n in 6|14|24|36) timeout 40 adb exec-out screencap -p < /dev/null > "$out/shot-$n.png" 2>/dev/null; ls -la "$out/shot-$n.png" | awk '{print $5, $9}' ;; esac
done
kill $lp 2>/dev/null
echo "== RESULT dead=$dead page=$page"
echo "== the app's last lines"; grep -v "already non-indexed" "$out/log.txt" | tail -45 | cut -c1-330
echo "== errors"; grep -iE "ROOFAPP error|THREE.WebGL|Shader Error|INVALID_|TypeError|lost" "$out/log.txt" | sort | uniq -c | sort -rn | head -20 | cut -c1-400
echo "== the computer's own log"; sudo dmesg 2>/dev/null | grep -iE "segfault|traps|oom|killed|qemu" | tail -12
ls -la /tmp/android-runner/ 2>/dev/null | tail -20; find /tmp/android-runner -type f 2>/dev/null | xargs -r ls -la | head -20
sleep 20; ls -la /mnt/cores
which gdb > /dev/null || { sudo apt-get update -q > /dev/null 2>&1; sudo apt-get install -y -q gdb 2>&1 | tail -2; }; which gdb
exe="$(ls /usr/local/lib/android/sdk/emulator/qemu/linux-x86_64/qemu-system-x86_64-headless /usr/local/lib/android/sdk/emulator/qemu/linux-x86_64/qemu-system-x86_64 2>/dev/null | head -1)"
for c in $(ls /mnt/cores/core.* 2>/dev/null | head -1); do
  echo "== CORE $c"; LD_LIBRARY_PATH=/usr/local/lib/android/sdk/emulator/lib64:/usr/local/lib/android/sdk/emulator/lib64/qt/lib timeout 300 gdb -batch -ex "set pagination off" -ex "bt 60" -ex "info registers" -ex "x/40i \$pc-90" -ex "x/8f \$rsp" -ex "p \$mxcsr" -ex "p \$xmm0" -ex "p \$xmm1" -ex "p \$xmm2" -ex "p \$xmm3" -ex "info threads" "$exe" "$c" 2>&1 | grep -v "^warning\|^\[New LWP" | cut -c1-260 | head -260
done
exit 0
