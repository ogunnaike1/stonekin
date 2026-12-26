import a
from kit import *
ROOT='/Users/user/Desktop/workspace/liveprojects/stoneskin'; OUT=ROOT+'/design/logo/files'
os.makedirs(OUT,exist_ok=True)
E_,PE,INK,BR='#0F3D33','#F6F7F2','#0E2A23','#C39A4E'
def zero(p): x0,y0,x1,y1=B(p); return mv(p,-x0,-y1)   # top left corner at 0,0
F,S=zero(a.build()),zero(a.short())
def box(p): b=B(p); return round(b[2]-b[0],1),round(b[3]-b[1],1)
def file(p,fill): w,h=box(p); return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:g} {h:g}" role="img" aria-label="STONELABSKIN"><path fill="{fill}" d="{d(p)}"/></svg>\n'
cols=dict(emerald=E_,ink=INK,pearl=PE,brass=BR,black='#000000',white='#FFFFFF')
for n,p in (('full',F),('short',S)):
    for c,v in cols.items(): open(f'{OUT}/{n}-{c}.svg','w').write(file(p,v))
t=a.tiny(); x0,y0,x1,y1=B(t); k=23/(x1-x0)
fav=tf(t,k,0,0,k,16-k*(x0+x1)/2,-16-k*(y0+y1)/2)
FAV=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path fill="{E_}" d="M0 0h32v32H0z"/><path fill="{PE}" d="{d(fav,2)}"/></svg>\n'
open(OUT+'/favicon.svg','w').write(FAV); open(ROOT+'/app/icon.svg','w').write(FAV)
# the phone icon has room for the real short form
w,h=box(S); q=104/h; app=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180"><path fill="{E_}" d="M0 0h180v180H0z"/><path fill="{PE}" d="{d(tf(S,q,0,0,q,90-w*q/2,-90+h*q/2),2)}"/></svg>\n'
open(OUT+'/phone-icon.svg','w').write(app)
def ts(n,p): w,h=box(p); return f'  {n}: {{\n    width: {w:g},\n    height: {h:g},\n    d: "{d(p)}",\n  }},\n'
open(ROOT+'/components/brand/logo-paths.ts','w').write('/** Written by design/logo/source/deliver.py. Change the drawing there, not here. */\nexport const LOGO = {\n'+ts('full',F)+ts('short',S)+'} as const;\n')
print(box(F),box(S),len(d(F)),len(d(S)))
