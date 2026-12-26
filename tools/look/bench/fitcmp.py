import sys, json; sys.path.insert(0,'/tmp/look')
import numpy as np, os
from PIL import Image
from gradefn import grade
D=sys.argv[1]; S=json.load(open(sys.argv[2])); V=sys.argv[3].split(','); res={}
def lum(a): return a@np.array([0.2126,0.7152,0.0722])
for v in V:
    p=[f'/tmp/look/{d}/b-{v}.png' for d in ('w3/r7base','w2/round6/ref') if os.path.exists(f'/tmp/look/{d}/b-{v}.png')][0]
    q=np.asarray(Image.open(p).convert('RGBA')).copy(); al=q[...,3]; b=grade(q[...,:3]).astype(float)
    P={n:np.asarray(Image.open(f'{D}/s-{v}-{n}.png').convert('RGB')).astype(float) for n,_ in S}
    m=(np.abs(P['a']-P['b']).max(-1)>8)&(al>250)
    # away from edges: Blender's own local spread small
    k=np.zeros_like(m); k[2:-2,2:-2]=True
    for dy,dx in ((2,0),(-2,0),(0,2),(0,-2)): k&=np.abs(lum(b)-np.roll(lum(b),(dy,dx),(0,1)))<10; k&=np.roll(m,(dy,dx),(0,1))
    m&=k; res[v]=m
    for n,s in S: res[(v,n)]=(np.abs(P[n][m]-b[m]).mean(), (lum(P[n][m])-lum(b[m])).mean(), np.corrcoef(lum(P[n][m]),lum(b[m]))[0,1])
    print(v,'steel points',m.sum(),'blender mean',b[m].mean(0).round(),'spread',lum(b[m]).std().round(1))
rows=[]
for n,s in S: rows.append((np.mean([res[(v,n)][0] for v in V]),n,s,[tuple(round(float(x),2) for x in res[(v,n)]) for v in V]))
for r in sorted(rows,key=lambda r:r[0])[:int(sys.argv[4]) if len(sys.argv)>4 else 10]: print('%.1f'%r[0],r[1],r[2],r[3])
