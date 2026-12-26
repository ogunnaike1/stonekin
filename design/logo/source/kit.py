import pathops, math, os
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
P=pathops.Path
H=700
K=0.5523
_c={}
def font(n,**ax):
    k=(n,tuple(sorted(ax.items())))
    if k not in _c:
        f=TTFont(f'fonts/{n}.ttf')
        if ax: f=instancer.instantiateVariableFont(f,ax)
        _c[k]=f
    return _c[k]
def glyph(f,ch):
    """outline scaled so the cap height is 700, plus its advance"""
    gs=f.getGlyphSet(); cm=f.getBestCmap()
    b=BoundsPen(gs); gs[cm[ord('H')]].draw(b); s=H/b.bounds[3]
    p=P(); gs[cm[ord(ch)]].draw(TransformPen(p.getPen(glyphSet=gs),(s,0,0,s,0,0))); p.simplify(fix_winding=True)
    return p, gs[cm[ord(ch)]].width*s
def tf(p,a=1,b=0,c=0,d=1,e=0,f=0):
    q=P(); p.draw(TransformPen(q.getPen(),(a,b,c,d,e,f))); return q
def mv(p,x=0,y=0): return tf(p,e=x,f=y)
def U(*ps):
    q=P(); pathops.union([c for p in ps for c in contours(p)],q.getPen()) if 0 else None
    r=P()
    for p in ps: r=pathops.op(r,p,pathops.PathOp.UNION)
    return r
def D(a,*bs):
    for b in bs: a=pathops.op(a,b,pathops.PathOp.DIFFERENCE)
    return a
def X(a,b): return pathops.op(a,b,pathops.PathOp.INTERSECTION)
def poly(*pts):
    p=P(); n=p.getPen(); n.moveTo(pts[0]); [n.lineTo(q) for q in pts[1:]]; n.closePath(); return p
def rect(x,y,w,h): return poly((x,y),(x+w,y),(x+w,y+h),(x,y+h))
def path(*seg):
    """('M',x,y) ('L',x,y) ('C',x1,y1,x2,y2,x,y)"""
    p=P(); n=p.getPen()
    for s in seg:
        c=s[1:]; pts=[(c[i],c[i+1]) for i in range(0,len(c),2)]
        {'M':n.moveTo,'L':n.lineTo}[s[0]](pts[0]) if s[0] in 'ML' else n.curveTo(*pts)
    n.closePath(); return p
def sup(cx,cy,rx,ry,k=K):
    """ellipse, k above .5523 squares it"""
    return path(('M',cx+rx,cy),('C',cx+rx,cy+k*ry,cx+k*rx,cy+ry,cx,cy+ry),('C',cx-k*rx,cy+ry,cx-rx,cy+k*ry,cx-rx,cy),('C',cx-rx,cy-k*ry,cx-k*rx,cy-ry,cx,cy-ry),('C',cx+k*rx,cy-ry,cx+rx,cy-k*ry,cx+rx,cy))
def bar(x0,y0,x1,y1,w):
    L=math.hypot(x1-x0,y1-y0); nx,ny=-(y1-y0)/L*w/2,(x1-x0)/L*w/2
    return poly((x0+nx,y0+ny),(x1+nx,y1+ny),(x1-nx,y1-ny),(x0-nx,y0-ny))
def B(p): return p.bounds
def d(p,nd=1):
    s=SVGPathPen(None,ntos=lambda v:('%.*f'%(nd,v)).rstrip('0').rstrip('.') or '0'); p.draw(TransformPen(s,(1,0,0,-1,0,0))); return s.getCommands()
def word(f,txt,track=0,kern={}):
    x=0;out=[]
    for i,ch in enumerate(txt):
        g,w=glyph(f,ch); x+=kern.get(txt[i-1:i+1],0) if i else 0
        out.append(mv(g,x)); x+=w+track
    return out
def svg(p,fill='#000',pad=0,bg=None,h=None):
    x0,y0,x1,y1=B(p); vb=f'{x0-pad:.1f} {-y1-pad:.1f} {x1-x0+2*pad:.1f} {y1-y0+2*pad:.1f}'
    r=f'<rect x="{x0-pad}" y="{-y1-pad}" width="100%" height="100%" fill="{bg}"/>' if bg else ''
    hh=f' height="{h}"' if h else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"{hh}>{r}<path fill="{fill}" d="{d(p)}"/></svg>'
