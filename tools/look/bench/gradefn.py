# the app's colour grade (www/js/look/light.js, LT.GRADE), for Blender's pictures: they come out of its AgX without it. The numbers are read from the app
import numpy as np, re
def _read(p='/home/claude/suryax/www/js/look/light.js'):
    t=re.search(r'LT\.GRADE = \{(.*?)\};',open(p).read()).group(1); g={}
    for k,v in re.findall(r'(\w+): (\[[^\]]*\]|[-0-9.]+)',t): g[k]=tuple(float(x) for x in v.strip('[]').split(',')) if v[0]=='[' else float(v)
    return g
G=_read()
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def grade(u8):
    s=u8.astype(np.float32)/255; eye=np.array([0.2126,0.7152,0.0722],np.float32); L=lambda c:(c@eye)[...,None]
    s=s*(1+G['LIFT']*ss(0.35,0.85,L(s))); l=L(s); sh=ss(0.08,0.17,l)*(1-ss(0.28,0.58,l)); s=s*(1+G['SOFT']*sh); l=L(s); s=l+(s-l)*(1+G['RICH'])
    s=s+np.array(G['WARM'],np.float32)*ss(0.45,0.90,l)+np.array(G['SHADE'],np.float32)*sh
    return (np.clip(s,0,1)*255+0.5).astype(np.uint8)
