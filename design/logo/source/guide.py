import a
from kit import *
from deliver import F,S,box,E_,PE,INK,BR,FAV,app
OUT='/Users/user/Desktop/workspace/liveprojects/stoneskin/design/logo'
def L(p,fill,h): w,hh=box(p); return f'<svg style="height:{h}px;width:auto" viewBox="0 0 {w} {hh}" aria-hidden="true"><path fill="{fill}" d="{d(p)}"/></svg>'
def clear(p):
    w,h=box(p); q=h/4
    sq=''.join(f'<rect x="{x}" y="{y}" width="{q}" height="{q}" fill="#A9C7B7"/>' for x,y in((-q,-q),(w,-q),(-q,h),(w,h)))
    return f'<svg viewBox="{-q-4} {-q-4} {w+2*q+8} {h+2*q+8}" style="width:100%;height:auto" aria-hidden="true">{sq}<rect x="{-q}" y="{-q}" width="{w+2*q}" height="{h+2*q}" fill="none" stroke="#A9C7B7" stroke-width="5" stroke-dasharray="18 14"/><path fill="{E_}" d="{d(p)}"/></svg>'
def lum(c): 
    v=[int(c[i:i+2],16)/255 for i in(1,3,5)]; v=[x/12.92 if x<=.03928 else((x+.055)/1.055)**2.4 for x in v]; return .2126*v[0]+.7152*v[1]+.0722*v[2]
def con(x,y): p,q=sorted((lum(x),lum(y)),reverse=True); return (p+.05)/(q+.05)
g=[('Emerald on pearl','First choice on light',E_,PE),('Ink on pearl','Beside a lot of text',INK,PE),('Pearl on emerald','First choice on dark',PE,E_),('Brass on emerald','Signs and bottle caps',BR,E_),('Brass on ink','The spa, after dark',BR,INK),('Black, or white','One-colour jobs: stamps, receipts, engraving','#000000','#FFFFFF')]
print([(n,round(con(f,b),1)) for n,_,f,b in g],'brass on pearl',round(con(BR,PE),1))
cards=''.join(f'<figure><div class="card" style="background:{b}">{L(F,f,74)}</div><figcaption><b>{n}</b><br>{t}</figcaption></figure>' for n,t,f,b in g)
h=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>STONELABSKIN: using the logo</title><style>
@font-face{{font-family:C;src:url(../../public/fonts/commissioner-var.woff2);font-weight:300 700}}*{{box-sizing:border-box;margin:0}}body{{font:17px/1.55 C,"Gill Sans",sans-serif;color:{INK};background:#fff}}main{{max-width:1160px;margin:auto;padding:64px clamp(20px,4vw,56px) 96px}}
h1{{font-size:34px;font-weight:500;line-height:1.15}}h2{{font-size:24px;font-weight:500;margin:80px 0 8px}}p,li{{max-width:40em}}figure{{min-width:0}}figcaption{{font-size:14px;color:#4A6157;margin-top:10px}}figcaption b{{color:{INK};font-weight:600}}
.two{{display:grid;grid-template-columns:2.4fr 1fr;gap:56px;align-items:end;margin-top:28px}}.sizes{{display:flex;flex-wrap:wrap;gap:56px;align-items:end;margin-top:32px}}.cols{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px 24px;margin-top:28px}}.card{{height:190px;display:grid;place-items:center;border:1px solid #DCE7DF}}ul{{padding-left:20px;margin-top:8px}}li+li{{margin-top:4px}}code{{font-size:15px}}
@media(max-width:760px){{.two,.cols{{grid-template-columns:minmax(0,1fr)}}.two{{gap:28px}}}}</style></head><body><main>
<h1>Using the logo</h1><p style="margin-top:12px">There are three drawings. Use the full logo wherever it fits, the short one where it does not, and the small icon only on screens at 48 px and under.</p>
<h2>Clear space</h2><p>Keep a quarter of the logo’s height empty on every side. The squares show that distance.</p><div class="two"><figure>{clear(F)}<figcaption><b>Full</b></figcaption></figure><figure>{clear(S)}<figcaption><b>Short</b></figcaption></figure></div>
<h2>Smallest size</h2><p>These are shown at their smallest on screen. Stitching needs more room: make the full logo at least 25 mm high, and ask for a sample first.</p><div class="sizes"><figure>{L(F,E_,28)}<figcaption><b>Full</b><br>28 px on screen, 9 mm printed</figcaption></figure><figure>{L(S,E_,18)}<figcaption><b>Short</b><br>18 px on screen, 6 mm printed</figcaption></figure><figure><div style="width:16px;height:16px">{FAV}</div><figcaption><b>Icon</b><br>16 px, screens only</figcaption></figure><figure><div style="width:60px;height:60px">{app}</div><figcaption><b>Phone icon</b><br>The phone rounds its corners</figcaption></figure></div>
<h2>Colours</h2><p>Emerald <code>{E_}</code>, pearl <code>{PE}</code>, ink <code>{INK}</code>, brass <code>{BR}</code>.</p><div class="cols">{cards}</div>
<h2>Please do not</h2><ul><li>Put brass on pearl or white. It is too faint to read.</li><li>Type the name in a font and call it the logo, or change the spaces between the letters.</li><li>Separate the top row from the bottom row. They share two letters.</li><li>Add an outline, a shadow, a gradient or a line of small text locked to it.</li><li>Place it on a busy part of a photograph.</li></ul></main></body></html>'''
open(OUT+'/guide.html','w').write(h)
