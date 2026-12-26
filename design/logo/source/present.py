import a,b,c
from kit import *
OUT='/Users/user/Desktop/workspace/liveprojects/stoneskin/design/logo'
os.makedirs(OUT+'/source',exist_ok=True)
E_,PE,INK,BR,MIST='#0F3D33','#F6F7F2','#0E2A23','#C39A4E','#DCE7DF'
A=a.build(); Bw=b.build(); C=c.build(); M=c.mark()
# short forms
S=a.bigS(); N=a.bigN(); As=U(S,mv(N,B(S)[2]+6-B(N)[0]))
b.T=182; s1=b.s_(); n1=b.n_(); b.T=46; n2=b.n_(); s2=b.s_(); b.T=136
Bs=U(s1,mv(n2,B(s1)[2]+66))
# the STON/SKIN block, for places with room for two lines
def left_of(p,x):
    q=P(); pen=q.getPen()
    for k in p.contours:
        if k.bounds[2]<x: k.draw(pen)
    return q
Ablock=left_of(A,max(k.bounds[2] for k in A.contours if k.bounds[3]-k.bounds[1]>700)+1)
def s(p,fill,w=None,h=None,cls=''):
    x0,y0,x1,y1=B(p); r=(x1-x0)/(y1-y0)
    if w: h=w/r
    else: w=h*r
    return f'<svg class="{cls}" width="{w:.1f}" height="{h:.1f}" viewBox="{x0:.1f} {-y1:.1f} {x1-x0:.1f} {y1-y0:.1f}" aria-hidden="true"><path fill="{fill}" d="{d(p)}"/></svg>'
def inner(p,fill,cx,cy,w=None,h=None,extra=''):
    x0,y0,x1,y1=B(p); k=w/(x1-x0) if w else h/(y1-y0)
    return f'<path {extra} fill="{fill}" transform="translate({cx-k*(x0+x1)/2:.2f} {cy+k*(y0+y1)/2:.2f}) scale({k:.5f})" d="{d(p)}"/>'
def uses(full,short,capw,key,iconh):
    hdr=f'<div class="hdr">{s(full,INK,h=dict(a=40,b=30,c=38)[key])}<span class="nav"><i>Treatments</i><i>Spa</i><i>Results</i><i>Shop</i></span><b>Book appointment</b></div>'
    icon=f'<svg viewBox="0 0 240 240"><rect width="240" height="240" fill="{MIST}"/><rect x="60" y="60" width="120" height="120" rx="27" fill="{E_}"/>{inner(short,PE,120,120,h=iconh)}</svg>'
    cap=f'<svg viewBox="0 0 240 240"><rect width="240" height="240" fill="{E_}"/><circle cx="120" cy="120" r="82" fill="{BR}"/><circle cx="120" cy="120" r="75" fill="none" stroke="#7E5A1C" stroke-width="1"/>{inner(short,"#E3C88F",120.9,121.1,w=capw)}{inner(short,"#5F4313",120,120,w=capw)}</svg>'
    screws=''.join(f'<g transform="translate({x} {y})"><circle r="4.5" fill="#7E5A1C"/><path d="M-3 -1.5 L3 1.5" stroke="{BR}" stroke-width="1.3"/></g>' for x in(54,426) for y in(54,186))
    door=f'<svg viewBox="0 0 480 240"><rect width="480" height="240" fill="{PE}"/><rect x="36" y="36" width="408" height="168" fill="{BR}"/>{screws}{inner(full,INK,240,120,w=dict(a=228,b=300,c=290)[key])}</svg>'
    weave=f'<pattern id="w{key}" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 1.2H2.5M2.5 3.7H5" stroke="#E9ECE6" stroke-width="1.2"/></pattern>'
    x0,y0,x1,y1=B(full); ww=dict(a=250,b=330,c=320)[key]; k=ww/(x1-x0)
    st=1/k
    thread=f'<pattern id="t{key}" width="{2.2*st:.1f}" height="{2.2*st:.1f}" patternUnits="userSpaceOnUse" patternTransform="rotate(-62)"><rect width="{2.2*st:.1f}" height="{2.2*st:.1f}" fill="{E_}"/><rect width="{2.2*st:.1f}" height="{.55*st:.1f}" fill="#4F7F6E"/></pattern>'
    towel=f'<svg viewBox="0 0 480 240"><defs>{weave}{thread}</defs><rect width="480" height="240" fill="{MIST}"/><rect x="30" y="22" width="420" height="218" fill="#fff"/><rect x="30" y="22" width="420" height="218" fill="url(#w{key})"/><path d="M30 196H450M30 202H450M30 216H450M30 222H450" stroke="#D3DAD2" stroke-width="1.4"/>{inner(full,f"url(#t{key})",240,112,w=ww,extra=f"stroke=\'{E_}\' stroke-width=\'{.5*st:.1f}\'")}</svg>'
    small=f'<div class="mini"><span>{s(full,"#000",h=24)}</span><span class="k">{s(full,"#fff",h=24)}</span><span>{s(short,"#000",h=16)}</span></div>'
    return f'''<div class="uses">
<figure class="w4">{hdr}<figcaption>Website header</figcaption></figure>
<figure>{icon}<figcaption>Phone icon</figcaption></figure>
<figure>{cap}<figcaption>Engraved bottle cap</figcaption></figure>
<figure class="w2">{door}<figcaption>Brass door sign</figcaption></figure>
<figure class="w2">{towel}<figcaption>Stitched on a white towel</figcaption></figure>
<figure class="w2">{small}<figcaption>24 px high in black and in white, and the short form at 16 px</figcaption></figure>
</div>'''
def crop(p,x,y,w,h,fill='#000'): return f'<svg viewBox="{x} {-(y+h)} {w} {h}" class="crop" aria-hidden="true"><path fill="{fill}" d="{d(p)}"/></svg>'
# details
ab=B(Ablock); da=crop(Ablock,ab[0]-60,-60,ab[2]-ab[0]+120,1130)
pair=U(s1,mv(s2,B(s1)[2]+70),mv(n1,B(s1)[2]+640),mv(n2,B(s1)[2]+640+B(n1)[2]+90)); pb=B(pair)
db=crop(pair,pb[0]-40,-60,pb[2]-pb[0]+80,640)
walls=U(rect(0,0,150,1000),rect(670,0,150,1000))
body=D(M,walls); wl=X(M,walls)
dc=f'<svg viewBox="-60 -1040 2820 1080" class="crop" aria-hidden="true"><path d="{d(M)}"/><g transform="translate(940 0)"><path fill="#A9C7B7" d="{d(body)}"/><path fill="{E_}" d="{d(wl)}"/></g><g transform="translate(1880 0)"><path fill="#A9C7B7" d="{d(wl)}"/><path fill="{E_}" d="{d(body)}"/></g></svg>'
secs=[
('a','A','The shared letters',A,'The S and N inside STONE are the same two letters that open and close SKIN, so they are drawn once, tall, and serve both words.',
 da,'Read along the top and it says STONELAB. Read along the foot and it says SKIN. The K throws out a long leg, so KI fills the same width as TO above it.',
 'Nearest relative: Herb Lubalin’s <em>Mother &amp; Child</em> (1965), which also fits one word into another. I found no clinic or skincare brand doing this, in a short search.',As,92,74),
('b','B','Stone wears down to skin',Bw,'The word starts as solid stone and wears away, letter by letter, until the last n is almost only a line.',
 db,'The s and the n both come twice in the name. These are the first and last of each: the same letter, before and after.',
 'Nearest relative: Peignot, the 1937 typeface by A. M. Cassandre, for its solid and thin strokes. It stays at one weight, and this one does not.',Bs,104,44),
('c','C','The standing stone',C,'One upright stone with two curved cuts is an N whose slope is an S: the last letter of the name and the first, in one piece.',
 dc,'The symbol, then its two readings. The dark walls belong to the N, and the dark curve is the S. It looks the same upside down.',
 'Nearest existing logo: <strong>SkinCeuticals</strong>, whose icon is a dark square with a sweeping S. Mine is tall, with straight walls and an N in it, but it is the same trade, and that is a real drawback.',M,62,76)]
h=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>STONELABSKIN: three logos</title><style>
@font-face{{font-family:C;src:url(../../public/fonts/commissioner-var.woff2);font-weight:300 700}}
*{{box-sizing:border-box;margin:0}}body{{background:#fff;color:{INK};font:17px/1.55 C,"Gill Sans",sans-serif}}
main{{max-width:1240px;margin:auto;padding:0 clamp(20px,4vw,56px) 96px}}
.solo{{min-height:88vh;display:grid;place-items:center;padding:8vh 0}}.solo svg{{width:min(100%,980px);height:auto}}.c .solo svg{{width:min(100%,1060px)}}
section+section{{border-top:1px solid #cfd8d2}}
.idea{{font-size:clamp(22px,2.5vw,32px);line-height:1.3;max-width:24em;text-wrap:balance}}h2{{font-size:17px;font-weight:600;margin-bottom:10px}}
.detail{{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:48px;align-items:end;margin:72px 0}}.crop{{width:100%;height:auto;display:block}}.detail p+p{{margin-top:14px;color:#4A6157}}
.uses{{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px;padding-bottom:96px}}figure{{min-width:0}}.w2{{grid-column:span 2}}.w4{{grid-column:1/-1}}figure>svg{{display:block;width:100%;height:auto}}figcaption{{font-size:14px;color:#4A6157;margin-top:8px}}
.hdr{{background:{PE};height:88px;display:flex;align-items:center;gap:32px;padding:0 28px;font-size:15px;border:1px solid #e3e8e0}}.nav{{display:flex;gap:26px;margin-left:auto}}.hdr i{{font-style:normal}}.hdr b{{font-weight:500;background:{E_};color:{PE};border-radius:99px;padding:11px 20px;white-space:nowrap}}
.mini{{display:flex;border:1px solid #e3e8e0;aspect-ratio:2/1}}.mini span{{flex:1;display:grid;place-items:center;padding:12px;min-width:0}}.mini svg{{max-width:100%}}.mini .k{{background:#000}}.mini span:last-child{{flex:.4}}
.pick{{padding:88px 0 0;max-width:44em}}.pick h2{{font-size:32px;font-weight:500;line-height:1.2;margin-bottom:18px}}.pick p+p{{margin-top:14px}}
@media(max-width:760px){{.solo{{min-height:52vh}}.detail{{grid-template-columns:minmax(0,1fr);gap:24px;margin:48px 0}}.uses{{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}}.nav{{display:none}}.hdr{{height:64px;padding:0 16px;gap:12px;justify-content:space-between;font-size:14px}}.hdr svg{{max-width:46%;height:auto}}.hdr b{{padding:9px 14px}}}}
</style></head><body><main>'''
for key,L,name,full,idea,det,txt,near,short,capw,iconh in secs:
    h+=f'''<section class="{key}" aria-label="Logo {L}"><div class="solo" role="img" aria-label="STONELABSKIN, logo {L}">{s(full,"#000",w=1000)}</div>
<h2>{L}. {name}</h2><p class="idea">{idea}</p><div class="detail">{det}<div><p>{txt}</p><p>{near}</p></div></div>{uses(full,short,capw,key,iconh)}</section>'''
h+='''<section class="pick"><h2>I would choose A.</h2>
<p>It is the only one built from a fact about this name. The S and N of STONE happen to spell the two ends of SKIN, with exactly two letters between them each time. Change the name and the logo falls apart. You see a handsome old-fashioned masthead first, and find the second word a moment later. That moment is what people remember.</p>
<p>Its cost: the small letters are half the height of the logo, so below about 28 px it needs its short form, the tall S and N. B is the most modern and the easiest to read, but its thin ending is the hardest to stitch and engrave. C makes the best icon, but it stands too close to SkinCeuticals.</p></section></main></body></html>'''
open(OUT+'/index.html','w').write(h)
import shutil
for f in ('kit.py','brush.py','a.py','b.py','c.py','present.py'): shutil.copy(f,OUT+'/source/'+f)
