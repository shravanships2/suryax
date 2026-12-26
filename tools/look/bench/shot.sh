#!/bin/bash
# shot.sh <app folder> <out folder> <script>   one picture run at a time on this computer (two cores): waits for its turn
exec flock -w 1500 /tmp/look/gl.lock timeout ${LIMIT:-280} node /tmp/look/lab/lab.cjs "$1" "$2" "$3"
