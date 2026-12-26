#!/bin/bash
# round5.sh <n>: the pictures of a round as the view shows them at rest, and the boards; Blender only with BL=1
N=$1; O=/tmp/look/w2/round$N; A=/home/claude/suryax; mkdir -p $O; export G=${G:-24} DAY=${DAY:-12-21}; S=/tmp/look/shot.sh; L=/tmp/look/lab
D=0; [ -n "$BL" ] && D=1
DUMP=$D ONLY=hero,front,under,low LIMIT=900 $S $A $O/ref $L/both.js | tail -1
ONLY=r-000,r-009,r-020,c-glass,c-front,c-under LIMIT=900 $S $A $O/spin $L/hero.js | tail -1
for p in b3 a1 i1 a3; do E=0; [ $p = b3 ] && E=$D; PLAN=$p DUMP=$E ONLY=site,roof,street LIMIT=900 $S $A $O/$p $L/both.js | tail -1; done
PLAN=b3 HRS=7.3,9,16.4,17.1,17.7 LIMIT=900 $S $A $O/hr $L/hours.js | tail -1
LIMIT=900 $S $A $O/doors $L/gatelab.js | tail -1; LIMIT=900 $S $A $O/doors $L/front.js | tail -1
LIMIT=900 $S $A $O/still $L/still.js | tail -1
if [ -n "$BL" ]; then
EV=0 GROUND=0 python3 /tmp/look/blender/scene2.py $O/ref/dump.json $O/ref/cams.json $O/ref/b- 960 720 ${SPP:-24} hero,front,under,low 2>&1 | grep "^done"
EV=0 GROUND=0 python3 /tmp/look/blender/scene2.py $O/b3/dump.json $O/b3/cams.json $O/b3/b- 960 720 ${SPP:-24} site 2>&1 | grep "^done"
fi
rm -f $O/*/dump.json
