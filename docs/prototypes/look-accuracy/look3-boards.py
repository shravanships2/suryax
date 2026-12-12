# SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
# Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
# not for copying or redistribution without his written permission.
#
# Puts the pictures of the third look paper (docs/look-real-proposal.md) on labelled boards, now over proposed, and
# draws the Presentation mock-up (four phone screens).
#   python3 look3-boards.py <now dir> <proposed dir> <out dir>
# <now dir> holds the pictures of look3-now.json, <proposed dir> those of look3-proposed.json (run-look3.cjs).
import os, sys
from PIL import Image, ImageDraw, ImageFont
HERE=os.path.dirname(os.path.abspath(__file__))
F=os.path.join(HERE,'..','..','..','www','fonts','')
N=os.path.join(sys.argv[1],''); P=os.path.join(sys.argv[2],''); OUT=os.path.join(sys.argv[3],'')
os.makedirs(OUT,exist_ok=True)
bold=ImageFont.truetype(F+'Inter-Bold.ttf',30); reg=ImageFont.truetype(F+'Inter-Medium.ttf',22)
def tag(im, title, sub, green, corner='bl'):
    d=ImageDraw.Draw(im)
    tw=max(d.textlength(title,font=bold), d.textlength(sub,font=reg) if sub else 0)+36
    h=56 if not sub else 92
    y=im.height-16-h if corner in ('bl','br') else 16
    x=16 if corner in ('bl','tl') else im.width-16-tw
    d.rounded_rectangle((x,y,x+tw,y+h),radius=14,fill=(46,125,50) if green else (40,44,52))
    d.text((x+18,y+8),title,font=bold,fill='white')
    if sub: d.text((x+18,y+46),sub,font=reg,fill=(230,236,230))
    return im
def pair(a,b,out,ta,tb,sb='',ca='bl',cb='bl'):
    A=tag(Image.open(a).convert('RGB'),ta,'',False,ca); B=tag(Image.open(b).convert('RGB'),tb,sb,True,cb)
    s=Image.new('RGB',(A.width,A.height+B.height+12),'white'); s.paste(A,(0,0)); s.paste(B,(0,A.height+12)); s.save(OUT+out,quality=88)
def one(a,out,t,sub,corner='bl'):
    A=tag(Image.open(a).convert('RGB'),t,sub,True,corner); A.save(OUT+out,quality=88)
pair(N+'under.jpg',P+'under.jpg','11-structure.jpg','6.14 now: plain shapes, flat panel backs','Proposed: the table as it is built','True steel sections, real modules, light from the sun and the whole sky','tl','tl')
pair(N+'hat.jpg',P+'hat.jpg','12-hat-purlin.jpg','6.14 now','Proposed: a hat purlin that is a hat purlin','','bl','tl')
pair(N+'front.jpg',P+'front.jpg','13-modules.jpg','6.14 now: cell gaps 2 to 3 times too wide, windows drawn on neighbours','Proposed: the module as it is made','Frame, glass and cells at true size; the buildings round ours plain','bl','bl')
pair(N+'hero.jpg',P+'model.jpg','14-site-model.jpg','6.14 now','Proposed: the site as an architect\'s model','Our house in colour, the rest plain white; soft shade from the whole sky','bl','tl')
one(P+'measured.jpg','15-measured-drawing.jpg','Proposed: the measured drawing','A parallel view, true to scale; mm with feet; neighbours as outlines','bl')
one(P+'section.jpg','16-section.jpg','Proposed: the section through the table','Every height on one drawing','br')
one(P+'explode.jpg','17-parts.jpg','Proposed: what holds your panels','The parts lifted apart, named in plain words','tl')
# the presentation mock-up: four phone screens
W,H=2200,1230
bg=Image.new('RGB',(W,H),(240,242,243)); d=ImageDraw.Draw(bg)
f_t=ImageFont.truetype(F+'Inter-Bold.ttf',40); f_s=ImageFont.truetype(F+'Inter-Medium.ttf',24)
d.text((60,36),'Proposed: Presentation',font=f_t,fill=(31,41,55))
d.text((60,90),'The plan shown as a short story on the phone at the site visit. Mock-up: four of its steps; the pictures are the trial\'s renders of the sample site.',font=f_s,fill=(91,100,114))
f_h=ImageFont.truetype(F+'Inter-Bold.ttf',30); f_b=ImageFont.truetype(F+'Inter-Medium.ttf',20); f_k=ImageFont.truetype(F+'Inter-Bold.ttf',17); f_n=ImageFont.truetype(F+'Inter-Bold.ttf',20)
steps=[('p-bare','Your roof today','7,700 × 11,700 mm inside the parapet.','Measured at the visit.'),
       ('p-model','Your solar plant','6 panels of 580 W · 3.48 kWp','About 4,160 units a year*'),
       ('p-sun','Sun and shade','The sun\'s path through the year.','Sun score 92%'),
       ('p-under','What we install','Hot dip galvanised structure.','Panels 1.7 to 2.7 m above the roof.')]
pw,ph=470,1010; gap=(W-4*pw)//5
for i,(img,hd,l1,l2) in enumerate(steps):
    x=gap+i*(pw+gap); y=160
    d.rounded_rectangle((x,y,x+pw,y+ph),radius=52,fill=(28,31,36))
    sx,sy,sw,sh=x+12,y+12,pw-24,ph-24
    scr=Image.new('RGB',(sw,sh),'white')
    pic=Image.open(P+'%s.jpg'%img).convert('RGB').resize((sw,int(sw*900/720)))
    scr.paste(pic,(0,0))
    sd=ImageDraw.Draw(scr)
    sd.rounded_rectangle((14,14,14+178,14+34),radius=17,fill=(255,255,255))
    sd.text((28,21),'ST Green Energy',font=f_k,fill=(46,125,50))
    ty=pic.height+26
    sd.text((26,ty),'Step %d of 4'%(i+1),font=f_k,fill=(46,125,50))
    sd.text((26,ty+30),hd,font=f_h,fill=(31,41,55))
    sd.text((26,ty+78),l1,font=f_b,fill=(75,85,99))
    sd.text((26,ty+106),l2,font=f_b,fill=(75,85,99))
    if i==1: sd.text((26,ty+136),'*Estimate, not a guarantee',font=ImageFont.truetype(F+'Inter-Medium.ttf',15),fill=(120,128,140))
    by=sh-78
    for k in range(4):
        cx=30+k*22; sd.ellipse((cx,by+22,cx+12,by+34),fill=(46,125,50) if k==i else (209,213,219))
    lab='Share' if i==3 else 'Next'
    bw=140
    sd.rounded_rectangle((sw-26-bw,by+4,sw-26,by+52),radius=24,fill=(46,125,50))
    tl=sd.textlength(lab,font=f_n); sd.text((sw-26-bw+(bw-tl)/2,by+16),lab,font=f_n,fill='white')
    mask=Image.new('L',(sw,sh),0); ImageDraw.Draw(mask).rounded_rectangle((0,0,sw,sh),radius=42,fill=255)
    bg.paste(scr,(sx,sy),mask)
bg.save(OUT+'18-presentation.jpg',quality=88)
for f in sorted(os.listdir(OUT)): print(f, os.path.getsize(OUT+f)//1024,'KB', Image.open(OUT+f).size)
pair(N+'foot-now.jpg',N+'foot-gather.jpg','19-shadows.jpg','6.14 now: the shadow starts away from the foot, the block throws none','Proposed: shadows that touch what throws them','The shadow box fitted to the picture; the sun as a disc; the sky as a light','tl','tl')
print('19 ok')
