# steelcrop.py <folder> <set> <out>: crops of the steel, app beside Blender
import sys, os; sys.path.insert(0,'/tmp/look')
import numpy as np
from PIL import Image
from gradefn import grade
F,N,OUT=sys.argv[1:4]
def B(v):
    p=[f'/tmp/look/{d}/b-{v}.png' for d in ('w3/r7base','w2/round6/ref') if os.path.exists(f'/tmp/look/{d}/b-{v}.png')][0]
    q=np.asarray(Image.open(p).convert('RGBA')).copy(); q[...,:3]=grade(q[...,:3]); c=Image.new('RGBA',(960,720),(15,53,20,255)); c.alpha_composite(Image.fromarray(q)); return c.convert('RGB')
boxes={'foot':[(170,0,350,600),(420,0,620,130),(860,0,960,340)],'floor':[(0,0,190,690),(260,0,350,390),(740,0,840,390)],'under':[(420,200,700,720),(0,100,420,440)]}
o=Image.new('RGB',(1900,1230),'white'); x=0; y=0; row=0
for v,bs in boxes.items():
    p=f'{F}/s-{v}-{N}.png' if os.path.exists(f'{F}/s-{v}-{N}.png') else f'{F}/a-{v}.png'
    if not os.path.exists(p): continue
    a=Image.open(p).convert('RGB'); b=B(v)
    for bx in bs:
        w,h=bx[2]-bx[0],bx[3]-bx[1]
        if x+2*w+20>1900: x=0; y+=row+10; row=0
        o.paste(a.crop(bx),(x,y)); o.paste(b.crop(bx),(x+w+4,y)); x+=2*w+24; row=max(row,h)
o.save(OUT)
