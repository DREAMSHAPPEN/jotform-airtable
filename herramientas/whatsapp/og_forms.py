import sys; sys.path.insert(0,'/home/claude/scripts')
from wa_data import D, COL
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R='/home/claude/jotform-airtable/'; FI='/usr/share/fonts/opentype/inter/'
f=lambda n,s: ImageFont.truetype(FI+n,s)
EF=ImageFont.truetype('/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf',109)
logo=Image.open(R+'img/logo-dh.png').convert('RGB')
def emoji(e,size):
    im=Image.new('RGBA',(160,160),(0,0,0,0)); ImageDraw.Draw(im).text((80,80),e,font=EF,embedded_color=True,anchor='mm')
    return im.crop(im.getbbox()).resize((size,size),Image.LANCZOS) if im.getbbox() else None
def fit(d,t,mx,start):
    s=start
    while d.textlength(t,font=f('Inter-Bold.otf',s))>mx and s>40: s-=2
    return f('Inter-Bold.otf',s)
def make(key):
    who,em,title,sub,_=D[key]; acc,eyebrow=COL[who]
    W,H=1200,630; im=Image.new('RGB',(W,H)); d=ImageDraw.Draw(im)
    for x in range(W):
        t=x/W; d.line([(x,0),(x,H)],fill=(int(16+12*t),int(38+16*t),int(64+22*t)))
    d.rectangle([0,H-14,W,H],fill=acc)
    # logo pequeño arriba
    lg=logo.resize((86,86),Image.LANCZOS); m=Image.new('L',(86,86),0); ImageDraw.Draw(m).ellipse([0,0,86,86],fill=255)
    d.ellipse([76,56,170,150],fill='white'); im.paste(lg,(80,60),m)
    d.text((190,78),"Dreams",font=f('Inter-Bold.otf',32),fill='white'); w=d.textlength("Dreams",font=f('Inter-Bold.otf',32))
    d.text((190+w,78),"Happen",font=f('Inter-Bold.otf',32),fill=(245,160,110))
    # etiqueta de público
    ef=f('Inter-Bold.otf',22); tw=d.textlength(eyebrow,font=ef)
    d.rounded_rectangle([80,215,80+tw+36,259],radius=22,fill=acc); d.text((98,223),eyebrow,font=ef,fill='white')
    tf=fit(d,title,700,74); d.text((80,285),title,font=tf,fill='white')
    yb=d.textbbox((80,285),title,font=tf)[3]
    d.text((80,yb+28),sub,font=f('Inter-Regular.otf',32),fill=(222,230,245))
    d.text((80,540),"alquiler.dreamshappen.es",font=f('Inter-SemiBold.otf',24),fill=(245,175,130))
    # círculo con emoji
    cx,cy,r=1000,330,135
    sh=Image.new('L',(W,H),0); ImageDraw.Draw(sh).ellipse([cx-r,cy-r+12,cx+r,cy+r+12],fill=120)
    im.paste((5,12,28),mask=sh.filter(ImageFilter.GaussianBlur(20)))
    d=ImageDraw.Draw(im); d.ellipse([cx-r,cy-r,cx+r,cy+r],fill='white'); d.ellipse([cx-r+8,cy-r+8,cx+r-8,cy+r-8],outline=acc,width=6)
    e=emoji(em,140)
    if e: im.paste(e,(cx-70,cy-70),e)
    out=R+'og/'+key+'.jpg'; im.save(out,quality=84); return out
for k in (sys.argv[1:] or D): make(k)
print('ok')
