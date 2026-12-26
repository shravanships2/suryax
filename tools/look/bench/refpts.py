# refpts.py <folder with r-*, c-*>: the app at the reference's points
import sys, numpy as np
from PIL import Image
def pic(p,w=640,h=480):
    a=Image.open(p).convert('RGBA')
    if a.getextrema()[3][0]<255:
        c=Image.new('RGBA',a.size,(15,53,20,255)); c.alpha_composite(a); a=c
    a=a.convert('RGB'); k=max(w/a.width,h/a.height); a=a.resize((round(a.width*k),round(a.height*k)),Image.LANCZOS); x,y=(a.width-w)//2,(a.height-h)//2
    return np.asarray(a.crop((x,y,x+w,y+h))).astype(float)
R='/tmp/look/ref/spin/%s.png'; C='/tmp/look/ref/close/%s.png'; P=sys.argv[1]+'/%s.png'
pairs={'000':(R%'000',P%'r-000'),'009':(R%'009',P%'r-009'),'020':(R%'020',P%'r-020'),'glass':(C%'glass',P%'c-glass'),'front':(C%'front',P%'c-front'),'under':(C%'under',P%'c-under')}
# points in the reference / in the app (the app's pictures sit a little differently)
pts={'000':[('front wall lit',(85,250),(85,250)),('side wall shade',(560,350),(560,350)),('roof floor lit',(240,215),(240,215)),('shade by stair room',(245,160),(245,160)),('stair room door side',(120,175),(120,190))],
'009':[('floor lit',(195,250),(195,250)),('shade by left wall',(130,275),(130,275)),('front wall shade',(180,420),(130,410)),('stair room front',(185,120),(185,140))],
'020':[('front wall shade',(160,400),(100,420)),('front wall shade right',(400,390),(400,420)),('parapet out',(300,310),(300,330)),('shade mumty',(480,215),(480,215)),('glass',(130,190),(130,190))],
'glass':[('floor lit',(60,330),(60,330)),('glass mid',(300,220),(300,220)),('foot top',(98,380),(105,390)),('foot lit',(100,392),(103,402))],
'front':[('wall lit',(180,300),(180,340)),('side shade',(545,400),(545,400)),('side shade up',(560,230),(560,260)),('parapet lit',(260,95),(260,95))],
'under':[('floor lit',(350,420),(350,420)),('shade floor',(170,290),(150,310)),('parapet shade',(60,270),(60,270)),('parapet r',(460,255),(560,275)),('foot',(250,378),(262,372))]}
def med(a,p,r=4):
    x,y=p; return np.median(a[y-r:y+r+1,x-r:x+r+1].reshape(-1,3),0).round().astype(int)
for k,(r,p) in pairs.items():
    a,b=pic(r),pic(p); print(k)
    for n,q,q2 in pts[k]: print('  %-24s ref %-16s app %-16s d %s'%(n,med(a,q),med(b,q2),med(b,q2)-med(a,q)))
