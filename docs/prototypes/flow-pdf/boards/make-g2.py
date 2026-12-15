# SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
# Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
# not for copying or redistribution without his written permission.
# Writes g2.html, the board of the design PDF now and proposed (the sixth paper, 16 Dec 2026): python3 make-g2.py
import io
now=[('01','Design summary','keep','Stays'),('02','Project details','cut','Filled rows only'),('03','Top view','cut','Joined'),('04','3D views','cut','Joined'),('05','Roof dimensions','team','Site sheet'),('06','Shadow objects','team','Site sheet'),('07','Structure layout plan','team','Site sheet'),('08','Side view','keep','Stays'),('09','Structure colour coding','team','Site sheet'),('10','Sun and shade','cut','Simpler'),('11','Annual shade analysis','team','Site sheet'),('12','Notes and approval','keep','Stays')]
th=''.join('<div class="th"><i style="background-image:url(img/pdf-%s.jpg)"></i><b>%d %s</b><span class="%s">%s</span></div>'%(n,int(n),t,c,l) for n,t,c,l in now)
months=[237,299,409,442,452,403,338,342,354,353,278,252]
bars=''.join('<i style="height:%d%%"></i>'%round(v*100/452) for v in months)
ml=''.join('<span>%s</span>'%m for m in 'JFMAMJJASOND')
hd=lambda t:'<div class="phd"><i>ST<br>GREEN</i><b>%s</b></div>'%t
ft=lambda n:'<div class="pft"><span>Divesh Gupta</span><span>Page %d of 6</span></div>'%n
sig='<svg width="230" height="70" viewBox="0 0 230 70" style="position:absolute;left:30px;top:8px"><path d="M10 52 C 28 6, 44 78, 60 38 S 84 14, 100 46 S 128 70, 150 32 S 186 24, 212 50" fill="none" stroke="#1B2B5A" stroke-width="2.6" stroke-linecap="round"/></svg>'
n4=lambda rows,cols=2:'<div class="pn4"%s>%s</div>'%('' if cols==2 else ' style="grid-template-columns:1fr"',''.join('<div><small>%s</small><b>%s</b></div>'%r for r in rows))
pages=[
 ('Your solar design','<div class="pim" style="height:150px;background-image:url(img/a-above.jpg)"></div><p><b>Divesh Gupta</b> · Kamla Nagar, Agra · 16 Dec 2026 · Prepared by Shravan Chaudhary</p>'+n4([('System','3.48 kWp · 6 panels'),('Generation* a year','4,160 units'),('Solar access','92%'),('Free of shade, 21 Dec','10:00 to 2:40')])+'<p>No shade on the panels from 10:00 am to 2:40 pm on the shortest day.</p><p>*Estimate: the note in one line.</p>',
  '1 Your solar design','The picture and four numbers. Six tiles today.'),
 ('Your roof','<div class="prow"><div class="pim" style="width:140px;height:204px;background-image:url(img/pdf-03.jpg);background-size:252px auto;background-position:-56px -71px"></div><div style="flex:1"><div class="pim" style="height:98px;background-image:url(img/a-eye-sky.jpg)"></div>'+n4([('Roof used','16.5 of 90 m²'),('Panels above the roof','1.69 to 2.73 m')],1)+'</div></div><p>The plan to scale with the few distances that matter: the table from two walls, the free strips round it.</p><p>The picture: standing on the roof.</p>',
  '2 Your roof','Top view and 3D views in one page.'),
 ('Sun and shade','<div class="prow"><div class="pim" style="width:178px;height:168px;background-image:url(img/a-sunmap.jpg)"></div><div class="pim" style="flex:1;height:168px;background-image:url(img/sunpath-dec.jpg)"></div></div>'+n4([('Solar access','92%'),('Shading loss','8.2%'),('Free of shade, 21 Dec','10:00 to 2:40'),('Heights','All measured')])+'<p><b>What shades, and when.</b> Neighbour 2: 9:00 to 10:20 am, all year, 3 panels. Neighbour 1: 2:00 to 3:00 pm, 4 panels.</p>',
  '3 Sun and shade',"The roof's sun map and the sun's path. Three plans, a table and the checks today."),
 ('Generation*','<div class="pbars">'+bars+'</div><div class="pml">'+ml+'</div>'+n4([('A year*','4,160 units'),('A day*','7.6 to 14.7'),('Specific yield*','1,195 per kW'),('A roof with no shade','1,310 per kW')])+'<p>*What the estimate rests on, in full. Later: the bill, the saving and the payback.</p>',
  '4 Generation*','Month by month and four numbers.'),
 ('Structure and equipment','<div class="pim" style="height:163px;background-image:url(img/pdf-08.jpg);background-size:330px auto;background-position:-17px -230px"></div><p><b>Structure.</b> ASK 150, hot dip galvanised. Column height 1,800 mm (front) and 2,400 mm (back). Civil blocks 250 × 250 × 140, chemical anchors, SS 304 fasteners.</p><p><b>Panels.</b> 6 × Waaree 580 W. <b>Inverter.</b> Make and model.</p><p><b>Warranty.</b> The company\'s lines.</p>',
  '5 Structure and equipment','The side view as today, the worker in colour. The steel in five lines.'),
 ('Next steps and approval','<p><b>What happens next</b><br>1. Token and material<br>2. Installation<br>3. Net meter and switch-on: about day 45 to 60<br>4. Subsidy: about day 80 to 90</p><p><b>You will arrange:</b> the plan\'s own lines.</p><p>Sizes can differ on site by ±300 mm.</p><div class="psig">'+sig+'<small><b>Divesh Gupta</b> · 16 Dec 2026, 4:12 pm<br>Design version 3 · 7F3A91C2<br>Signed on the phone of Shravan Chaudhary</small></div>',
  '6 Next steps and approval','What happens next, his text. Signed on the phone, or two boxes on paper.'),
]
pg=''.join('<div class="pgu"><div class="pg">%s%s%s</div><div class="pgc">%s<small>%s</small></div></div>'%(hd(t),b,ft(i+1),c,s) for i,(t,b,c,s) in enumerate(pages))
site=[('05','1 Roof dimensions','Every wall and distance, as today'),('07','2 Marking','The columns from two walls, the four column distances, each diagonal'),('09','3 Structure and parts',"With the plan's parts list: counts, lengths, weight, blocks, concrete"),('06','4 Shade objects and heights','Each height measured or counted; the annual chart'),('02','5 Checks and details','Every check, what is still to measure, the full Project details')]
st=''.join('<div class="th big"><i style="background-image:url(img/pdf-%s.jpg)"></i><b>%s</b><small>%s</small></div>'%(n,t,s) for n,t,s in site)
html='''<!doctype html>
<html><head><meta charset="utf-8">
<link rel="stylesheet" href="../../../../www/css/base.css"><link rel="stylesheet" href="../../../../www/css/app.css"><link rel="stylesheet" href="boards.css">
</head><body>
<div class="board">
<h1>The design PDF: one document for the family, one sheet for the team</h1>
<p class="sub">Twelve pages speak to two readers at once. Proposed: a customer design of six pages with the numbers that matter, and a site sheet with everything the fitting team needs. Nothing is lost; Share also offers both as one document.</p>
<div class="h2">Now: one document, 12 pages<small>Green stays. Gold gets simpler. Grey moves to the site sheet.</small></div>
<div class="thumbs">'''+th+'''</div>
<div class="h2">Proposed: Customer design, 6 pages<small>Drawn with the sample plan's own numbers and pictures. The wording is his to approve.</small></div>
<div class="pgs">'''+pg+'''</div>
<div class="h2">Proposed: Site sheet, 5 pages<small>Today's pages, for the fitting team and the office. Not sent to the customer unless asked.</small></div>
<div class="thumbs" style="gap:22px">'''+st+'''</div>
<p class="note2">The days on page 6 are from the backend app's plan and are his to set. The signature, its code and the names are an example.</p>
</div>
</body></html>'''
io.open('g2.html','w',encoding='utf-8').write(html)
