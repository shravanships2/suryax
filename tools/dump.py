# reads a crash dump of the emulator (minidump): where it stopped, and which libraries stand on the stack of that thread
import struct, sys, subprocess, os
d = open(sys.argv[1], 'rb').read(); u32 = lambda o: struct.unpack_from('<I', d, o)[0]; u64 = lambda o: struct.unpack_from('<Q', d, o)[0]
assert d[:4] == b'MDMP', d[:4]
S = {}; n, at = u32(8), u32(12)
for i in range(n): S.setdefault(u32(at + 12 * i), (u32(at + 12 * i + 8), u32(at + 12 * i + 4)))
mods = []; o = S[4][0]
for i in range(u32(o)):
    q = o + 4 + 108 * i; nr = u32(q + 20); mods.append((u64(q), u32(q + 8), d[nr + 4: nr + 4 + u32(nr)].decode('utf-16-le')))
def of(a):
    for b, s, name in mods:
        if b <= a < b + s: return name, a - b
syms = {}
def sym(name, off):
    if name not in syms:
        L = []
        try:
            r = subprocess.run(['nm', '-D', '-C', '--defined-only', name], capture_output=True, text=True).stdout + subprocess.run(['nm', '-C', '--defined-only', name], capture_output=True, text=True).stdout
            for x in r.splitlines():
                p = x.split(' ', 2)
                if len(p) == 3 and p[1] in 'TtWwVvi': L.append((int(p[0], 16), p[2]))
        except Exception as e: print('nm', e)
        syms[name] = sorted(L)
    L = syms[name]; lo, hi = 0, len(L)
    while lo < hi:
        m = (lo + hi) // 2
        if L[m][0] <= off: lo = m + 1
        else: hi = m
    return f'{L[lo-1][1][:150]}+0x{off - L[lo-1][0]:x}' if lo else '?'
tid = None
if 6 in S:
    o = S[6][0]; tid = u32(o); code, addr = u32(o + 8), u64(o + 24); print(f'exception {code:#x} at {addr:#x}', of(addr)); cs, cr = u32(o + 160), u32(o + 164)
    regs = {n: u64(cr + p) for n, p in dict(rax=0x78, rcx=0x80, rdx=0x88, rbx=0x90, rsp=0x98, rbp=0xa0, rsi=0xa8, rdi=0xb0, r8=0xb8, r9=0xc0, r10=0xc8, r11=0xd0, r12=0xd8, r13=0xe0, r14=0xe8, r15=0xf0, rip=0xf8).items()}
    print(' '.join(f'{k}={v:x}' for k, v in regs.items())); m = of(regs['rip']); print('RIP', m, sym(*m) if m else 'in memory of no library: code made while running (a shader)')
    print('code at rip not kept' if not m else '')
o = S[3][0]
for i in range(u32(o)):
    q = o + 4 + 48 * i
    if u32(q) != tid: continue
    base, size, rva = u64(q + 24), u32(q + 32), u32(q + 36); sp = regs['rsp']; k = 0; print(f'thread {tid} stack {base:#x} {size} bytes, rsp {sp:#x}')
    for a in range(max(base, sp & ~7), base + size, 8):
        v = u64(rva + a - base); m = of(v)
        if m and ('.so' in m[0] or 'qemu' in m[0]):
            s = sym(*m); print(f'  +{a - sp:#06x} {os.path.basename(m[0])}+{m[1]:#x} {s}'); k += 1
            if k > 70: break
