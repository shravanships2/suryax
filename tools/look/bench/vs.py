# vs.py <folder of the app's pictures a-*.png> <folder of Blender's b-*.png[,another]> names [out.png]: app against Blender (graded as the app) in flat patches
import sys; sys.path.insert(0,'/tmp/look')
import numpy as np, os
from PIL import Image
from gradefn import grade
A=sys.argv[1]; Bs=sys.argv[2].split(','); names=sys.argv[3].split(','); out=sys.argv[4] if len(sys.argv)>4 else None
rows=[]; sheets=[]
for n in names:
    a=np.asarray(Image.open(f'{A}/a-{n}.png').convert('RGB')).astype(float); bp=[f'{B}/b-{n}.png' for B in Bs if os.path.exists(f'{B}/b-{n}.png')][0]
    v=np.asarray(Image.open(bp).convert('RGBA')).copy(); al=v[...,3]; b=grade(v[...,:3]).astype(float)
    k=16; H,W=a.shape[:2]; cells=[]
    for y in range(0,H-k+1,k):
        for x in range(0,W-k+1,k):
            if al[y:y+k,x:x+k].min()<250: continue
            pa=a[y:y+k,x:x+k].reshape(-1,3); pb=b[y:y+k,x:x+k].reshape(-1,3)
            if pa.std(0).max()>5 or pb.std(0).max()>6: continue
            cells.append((x,y,pa.mean(0),pb.mean(0)))
    if not cells: continue
    ma=np.array([c[2] for c in cells]); mb=np.array([c[3] for c in cells]); lb=mb@[0.2126,0.7152,0.0722]
    print(f'{n}: {len(cells)} patches, mean |d| {np.abs(ma-mb).mean():.1f}')
    for lo,hi in ((0,35),(35,60),(60,90),(90,130),(130,170),(170,256)):
        m=(lb>=lo)&(lb<hi)
        if m.sum()>2: print('   blender %3d..%3d n %4d  blender %s  app %s  d %s'%(lo,hi,m.sum(),mb[m].mean(0).round().astype(int),ma[m].mean(0).round().astype(int),(ma[m]-mb[m]).mean(0).round(1)))
    if out:
        d=np.clip(128+3*(a-b),0,255); d[al<250]=128; sheets.append(np.concatenate([a,np.where(al[...,None]<250,a,b),d],1))
if out: Image.fromarray(np.concatenate(sheets,0).astype(np.uint8)).resize((1440,int(1440*sum(s.shape[0] for s in sheets)/sheets[0].shape[1])),Image.LANCZOS).save(out)
