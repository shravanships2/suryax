# prof.py <a.png> <b.png(blender)> x,y x,y ... : the two at the same points (5 by 5 median)
import sys; sys.path.insert(0,'/tmp/look')
import numpy as np
from PIL import Image
from gradefn import grade
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int); v=np.asarray(Image.open(sys.argv[2]).convert('RGBA')).copy(); b=grade(v[...,:3]).astype(int); al=v[...,3]
for q in sys.argv[3:]:
    x,y=map(int,q.split(',')); f=lambda m: np.median(m[y-2:y+3,x-2:x+3].reshape(-1,3),0).astype(int)
    print('%4d,%4d app %-15s blender %-15s d %s'%(x,y,f(a),f(b),f(a)-f(b)))
