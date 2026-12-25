# SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
"""the recordings the piece is played by, from two free libraries (CC0, "whatever you want ... no royalties, no credit"):
VS Chamber Orchestra 2 Community Edition and the Versilian Community Sample Library, both by Versilian Studios. About
1.1 GB, 702 files, into WORK/s. python3 fetch.py"""
import os, re, subprocess, sys, urllib.parse
WORK = os.environ.get('WORK', '/tmp/suryax-music'); os.makedirs(WORK + '/s', exist_ok=True)
A = 'VCSL', 'VSCO-2-CE'
WANT = [  # library, which of its files
    (0, r'Steinway B/Sus/.*_(A#|C|D|E|F#|G#)[1-6]_vl[23]_'), (1, r'^Strings/(Violin Section/susVib|Viola Section/susvib|Cello Section/susvib)/'), (1, r'^Strings/Solo Contrabass/SusVib/.*_v1_'),
    (1, r'^Strings/(Violin Section/Pizz|Viola Section/pizz|Cello Section/pizzT)/'), (1, r'^Strings/Solo Contrabass/Pizz/.*_v1_'), (1, r'^Strings/(Viola Section/spic|Cello Section/spic|Violin Section/Spic)/'),
    (0, r'Concert Harp/'), (0, r'/Glockenspiel/.*(medium|soft)'), (0, r'/Bass Drum 1/'), (0, r'/Cajon/'), (0, r'/Shaker, Small/'), (0, r'/Claps/'), (0, r'/Suspended Cymbal 1/.*(cresc|hit_)'), (0, r'/Mark Trees/'),
    (0, r'/Triangles/.*triangle[12]_hit'), (0, r'/Frame Drum/'), (0, r'/Tambourine 1/'), (0, r'/Marimba/.*(soft|med)'), (1, r'^Woodwinds/Flute/susvib/'), (1, r'^Brass/F Horn/sus/'),
]
names = []
for lib in A:      # the list of files alone: git without the files themselves
    d = WORK + '/' + lib
    if not os.path.isdir(d): subprocess.check_call(['git', 'clone', '-q', '--depth', '1', '--filter=blob:none', '--no-checkout', 'https://github.com/sgossner/' + lib, d])
    names.append(subprocess.check_output(['git', '-c', 'core.quotepath=off', '-C', d, 'ls-tree', '-r', '--name-only', '--full-tree', 'HEAD']).decode().splitlines())
with open(WORK + '/get.txt', 'w') as f:
    for i, p in WANT:
        for x in names[i]:
            if re.search(p, x) and x.lower().endswith(('.wav', '.flac')): f.write('url = "https://raw.githubusercontent.com/sgossner/%s/master/%s"\noutput = "%s/s/%s"\n' % (A[i], urllib.parse.quote(x), WORK, re.sub(r'[^A-Za-z0-9#._-]+', '_', x.split('/', 1)[1])))
subprocess.check_call(['curl', '-sS', '--parallel', '--parallel-max', '6', '--fail', '--retry', '2', '-K', WORK + '/get.txt'])
print(len(os.listdir(WORK + '/s')), 'recordings')
