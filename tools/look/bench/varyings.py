#!/usr/bin/env python3
"""varyings.py <folder of shaders.cjs>: for each program the rows of varyings by the packing rule of GLSL ES 3.00 (section 11), the samplers and the uniform rows of the fragment shader"""
import re, subprocess, sys, glob, os
d = sys.argv[1]
def pre(p):
    s = open(p).read(); s = re.sub(r'^\s*#\s*(version|extension|pragma|line).*$', '', s, flags=re.M)
    r = subprocess.run(['cpp', '-P', '-undef', '-nostdinc', '-w', '-'], input='#define GL_ES 1\n#define __VERSION__ 300\n' + s, capture_output=True, text=True); return r.stdout
SZ = {'float': (1,1), 'int': (1,1), 'uint': (1,1), 'bool': (1,1), 'vec2': (2,1), 'ivec2': (2,1), 'vec3': (3,1), 'ivec3': (3,1), 'vec4': (4,1), 'ivec4': (4,1), 'mat3': (3,3), 'mat4': (4,4), 'mat2': (2,2)}
def decl(src, kind):
    out = []
    for m in re.finditer(r'(?:^|[;{}])\s*((?:flat|smooth|centroid|highp|mediump|lowp|layout\s*\([^)]*\))\s+)*' + kind + r'\s+(?:(?:flat|highp|mediump|lowp)\s+)*(\w+)\s+([^;(){}]+);', '\n' + src.replace(';', ';;'), flags=re.S):
        t = m.group(2)
        for n in m.group(3).split(','):
            q = re.match(r'\s*(\w+)\s*(?:\[\s*([^\]]+)\s*\])?', n); k = q.group(2); 
            try: k = int(eval(k)) if k else 1
            except Exception: k = 1
            out.append((t, q.group(1), k))
    return out
def used(src, name): return len(re.findall(r'\b' + name + r'\b', src)) > 1
def pack(vs):
    # rows of 4 columns; the widest first; a single number fills the gap beside a three, two twos share a row
    n4 = n3 = n2 = n1 = 0
    for t, n, k in vs:
        w, r = SZ.get(t, (4,1)); r *= k
        if w == 4: n4 += r
        elif w == 3: n3 += r
        elif w == 2: n2 += r
        else: n1 += r
    rows = n4 + n3 + (n2 + 1) // 2; free = n3 + (2 if n2 % 2 else 0); rows += max(0, (n1 - free + 3) // 4) if n1 > free else 0
    return rows, n4 + n3 + n2 + n1
res = []
for f in sorted(glob.glob(os.path.join(d, '*.frag'))):
    b = f[:-5]; F, V = pre(f), pre(b + '.vert')
    head = open(b + '.vert').read()
    name = re.search(r'#define SHADER_NAME (\S+)', head); name = name.group(1) if name else 'raw'
    vin = [v for v in decl(F, 'in')]; use = [v for v in vin if used(F, v[1])]
    smp = [(t, n, k) for t, n, k in decl(F, 'uniform') if 'sampler' in t and used(F, n)]
    ns = sum(k for _, _, k in smp); at = [a for a in decl(V, 'in') if used(V, a[1])]; nat = sum(SZ.get(t, (4,1))[1] * k for t, _, k in at)
    r, s = pack(use); res.append((r, s, ns, nat, os.path.basename(b), name, len(F), ' '.join(f'{n}:{t}' + (f'[{k}]' if k > 1 else '') for t, n, k in use), ' '.join(n for _, n, _ in smp)))
res.sort(reverse=True)
print('rows  one-a-row  samplers  attributes  program')
for r in res[:int(sys.argv[2]) if len(sys.argv) > 2 else 14]: print(r[0], r[1], r[2], r[3], r[4], r[5], r[6], '|', r[7], '|', r[8])
print(len(res), 'programs; most samplers', max(x[2] for x in res), 'most attributes', max(x[3] for x in res), 'longest fragment shader', max(x[6] for x in res))
