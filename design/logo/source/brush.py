from kit import *
import numpy as np
def _bez(c,t):
    t=np.asarray(t)[:,None]; return (1-t)**3*c[0]+3*(1-t)**2*t*c[1]+3*(1-t)*t*t*c[2]+t**3*c[3]
def _dbez(c,t):
    t=np.asarray(t)[:,None]; return 3*(1-t)**2*(c[1]-c[0])+6*(1-t)*t*(c[2]-c[1])+3*t*t*(c[3]-c[2])
def _fit(pts,t0,t1):
    """one cubic through the samples, end tangents given (least squares with reparameterising)"""
    p0,p3=pts[0],pts[-1]; u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]; L=u[-1]; u=u/L
    for _ in range(12):
        b0,b1,b2,b3=(1-u)**3,3*(1-u)**2*u,3*(1-u)*u*u,u**3
        A1=b1[:,None]*t0; A2=-b2[:,None]*t1; r=pts-((b0+b1)[:,None]*p0+(b2+b3)[:,None]*p3)
        M=np.array([[np.sum(A1*A1),np.sum(A1*A2)],[np.sum(A1*A2),np.sum(A2*A2)]]); v=np.array([np.sum(A1*r),np.sum(A2*r)])
        try: a,b=np.linalg.solve(M,v)
        except np.linalg.LinAlgError: a=b=L/3
        if a<L*.02 or b<L*.02: a=b=L/3
        c=np.array([p0,p0+a*t0,p3-b*t1,p3]); q=_bez(c,u); dq=_dbez(c,u)
        u=np.clip(u-np.sum((q-pts)*dq,1)/np.maximum(np.sum(dq*dq,1),1e-6),0,1)
    return c
def brush(start,segs,widths,ease=True,split=2):
    """start (x,y); segs [(x1,y1,x2,y2,x,y)..] or [(x,y)] lines; a width at every node"""
    p=np.array(start,float); L=[];R=[]
    W=np.array(widths,float); n=len(W); m=np.zeros(n)
    if n>2: m[1:-1]=[(W[i+1]-W[i-1])/2 if (W[i+1]-W[i])*(W[i]-W[i-1])>0 else 0 for i in range(1,n-1)]
    if n>1: m[0]=W[1]-W[0]; m[-1]=W[-1]-W[-2]
    for i,s in enumerate(segs):
        s=np.array(s,float).reshape(-1,2)
        c=np.array([p,p+(s[-1]-p)/3,p+(s[-1]-p)*2/3,s[-1]]) if len(s)==1 else np.array([p,*s]); p=s[-1]
        t=np.linspace(0,1,split*24+1); q=_bez(c,t); dq=_dbez(c,t)
        ln=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]; f=ln/ln[-1]
        w=(2*f**3-3*f**2+1)*W[i]+(f**3-2*f**2+f)*m[i]+(-2*f**3+3*f**2)*W[i+1]+(f**3-f**2)*m[i+1]
        T=dq/np.linalg.norm(dq,axis=1)[:,None]; N=np.c_[-T[:,1],T[:,0]]
        for S,sg in ((L,1),(R,-1)):
            o=q+N*(sg*w/2)[:,None]; g=np.gradient(o,axis=0,edge_order=2); g/=np.linalg.norm(g,axis=1)[:,None]
            for k in range(split):
                a,b=k*24,(k+1)*24; S.append(_fit(o[a:b+1],g[a],g[b]))
    out=P(); pen=out.getPen(); pen.moveTo(tuple(L[0][0]))
    for c in L: pen.curveTo(*map(tuple,c[1:]))
    pen.lineTo(tuple(R[-1][3]))
    for c in R[::-1]: pen.curveTo(tuple(c[2]),tuple(c[1]),tuple(c[0]))
    pen.closePath(); return out
def lay(items,start=0):
    """[(path, gap before)]: gap is measured from the last letter's right edge to this one's left edge"""
    x=start;out=[]
    for p,g in items:
        b=B(p); q=mv(p,x+g-b[0]); out.append(q); x=B(q)[2]
    return out
def fit(p,x,y,w,h):
    a=B(p); w=w or (a[2]-a[0])*h/(a[3]-a[1]); return tf(p,w/(a[2]-a[0]),0,0,h/(a[3]-a[1]),x-a[0]*w/(a[2]-a[0]),y-a[1]*h/(a[3]-a[1]))
def page(I,out,cols=1):
    h=f'<body style="margin:0;background:#fff;font:13px Helvetica;display:grid;grid-template-columns:repeat({cols},1fr);gap:30px 40px;padding:36px">'
    for k,p in I.items(): h+=f'<div>{svg(p)}<br>{k}</div>'
    open(out,'w').write(h)
def sskel(xl,xr,y0,y1,tt,tb,inset=.06,slope=.42,mid=.515,hk=.55,sp=.36):
    """skeleton of an S, smooth through the middle. tt, tb: end points with their handle"""
    w=xr-xl; h=y1-y0; cx=(xl+xr)/2; cy=y0+h*mid
    ul=xl+w*inset*.5; ur=xr-w*inset; tx=(ul+ur)/2+w*.02; bx=cx-w*.02
    yu=(y1+cy)/2+h*.02; yl=(y0+cy)/2-h*.01; dx=w*sp; dy=dx*slope
    return tt[0],[(tt[1][0],tt[1][1],tx+w*.24,y1,tx,y1),(tx-(tx-ul)*hk,y1,ul,yu+(y1-yu)*hk,ul,yu),(ul,yu-(yu-cy)*.62,cx-dx,cy+dy,cx,cy),(cx+dx,cy-dy,xr,yl+(cy-yl)*.66,xr,yl),(xr,yl-(yl-y0)*hk,bx+(xr-bx)*hk,y0,bx,y0),(bx-w*.24,y0,tb[1][0],tb[1][1],tb[0][0],tb[0][1])]
def Sform(w,H,ov,th,side,mx,my,ang,tx,yo,yi,term,k=.56,sp=(.42,.42),nar=.05,ea=(.30,.86),sh=.52):
    """An S as an outline. Half is drawn, half is the same turned round; then the top is narrowed a little.
    term(top): list of segments from the outer top arc's end to the inner arc's start"""
    R=lambda x,y:(w-x,H-y)
    dx,dy=math.cos(ang),-math.sin(ang)
    it=(tx,H+ov-th); il=(side,yi); su=(w-mx,H-my); orr=(w,H-yo); bo=(w-tx,-ov)
    n0,segs,inn,innH=term
    half=[*segs,('C',innH[0],innH[1],it[0]+(inn[0]-it[0])*.42,it[1],*it),
      ('C',it[0]-(it[0]-il[0])*k,it[1],il[0],il[1]+(it[1]-il[1])*k,*il),
      ('C',il[0],il[1]-(il[1]-su[1])*sh,su[0]-dx*w*sp[0],su[1]-dy*w*sp[0],*su),
      ('C',su[0]+dx*w*sp[1],su[1]+dy*w*sp[1],orr[0],orr[1]+(su[1]-orr[1])*(sh+.04),*orr),
      ('C',orr[0],orr[1]-(orr[1]-bo[1])*k,bo[0]+(orr[0]-bo[0])*k,bo[1],*bo)]
    # from the bottom to the lower end: the turned copy of (top outer arc end -> top)
    ex=n0; eh=(ex[0]-(ex[0]-tx)*ea[0],ex[1]+(H+ov-ex[1])*ea[1])
    lo=[('C',bo[0]-(bo[0]-R(*ex)[0])*.42,bo[1],*R(*eh),*R(*ex))]
    flat=[('M',*n0),*half,*lo]
    def rot(s): return (s[0],*[v for i in range(1,len(s),2) for v in R(s[i],s[i+1])])
    full=flat+[rot(s) for s in half+lo]
    def adj(s):
        o=[s[0]]
        for i in range(1,len(s),2):
            x,y=s[i],s[i+1]; o+=[w/2+(x-w/2)*(1+nar*.5-nar*y/H),y+H*.012*math.sin(math.pi*min(max(y/H,0),1))]
        return tuple(o)
    return path(*[adj(s) for s in full])
