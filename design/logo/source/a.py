from brush import *
def serif(xc,sw,l,r,y,up=1,t=20,br=46):
    a,b=xc-sw/2,xc+sw/2
    p=path(('M',a-l,0),('L',b+r,0),('L',b+r,t),('C',b+r*.46,t+3,b,t+br*.36,b,t+br),('L',a,t+br),('C',a,t+br*.36,a-l*.46,t+3,a-l,t))
    return tf(p,1,0,0,up,0,y)
def beak(x,y,ln,t,sx=1,sy=1,reach=120,w=13,lean=8,over=0):
    """the cut end of a thin arm. sx=1 faces right, sy=1 hangs down"""
    p=path(('M',0,over),('L',-lean,-ln),('L',-lean-w,-ln),('C',-lean-w-14,-ln*.52,-reach*.55,-t-3,-reach,-t),('L',-reach,0),('L',-w,0),('L',-w,over)) if over else path(('M',0,0),('L',-lean,-ln),('L',-lean-w,-ln),('C',-lean-w-14,-ln*.52,-reach*.55,-t-3,-reach,-t),('L',-reach,0))
    return tf(p,sx,0,0,sy,x,y)
def bigS(H=1000,ov=16,w=462,th=27,bk=17):
    t=((w-52,H-46),[('C',w-39,H-35,w-29,H-16,w-24,H+8),('L',w-3,H+8),('L',w-7,H-276),('L',w-7-bk,H-276)],(w-7-bk,H-276),(w-52,H-112))
    return Sform(w,H,ov,th,96,212,436,math.radians(33),228,762,772,t,k=.55,sp=(.30,.30),nar=.09,ea=(.24,.66),sh=.50)
def bigN(H=1000,W=560,thin=38,dg=152,sf=18):
    l,r=74+thin/2,74+W-thin/2
    return U(rect(l-thin/2,0,thin,H-20),rect(r-thin/2,30,thin,H-30),
        poly((l-thin/2-4,H),(l-thin/2+dg,H),(r+thin/2,64),(r+thin/2,-18),(r+thin/2-24,-18)),
        serif(l,thin,74,74,0,1,sf,50),serif(r,thin,74,74,H,-1,sf,50),
        path(('M',l-thin/2-74,H),('L',l+50,H),('L',l+50,H-60),('L',l-thin/2,H-70),('C',l-thin/2,H-sf-18,l-thin/2-34,H-sf-3,l-thin/2-74,H-sf)))
def dserif(xa,xb,sa,sb,l,r,t=14,bl=30,br=30):
    """serif under a slanting stroke: its edges are x=xa+sa*y and x=xb+sb*y"""
    p,q=t+bl,t+br
    return path(('M',xa-l,0),('L',xb+r,0),('L',xb+r,t),('C',xb+r*.44+sb*t*.5,t+2,xb+sb*(t+br*.36),t+br*.36,xb+sb*q,q),('L',xa+sa*p,p),('C',xa+sa*(t+bl*.36),t+bl*.36,xa-l*.44+sa*t*.5,t+2,xa-l,t))
ST,TH,SF,BR=66,24,14,38
def lserif(x,y,up=1):
    """only the outer half, so an inside corner stays a clean corner"""
    return tf(path(('M',x-38,0),('L',x+ST,0),('L',x+ST,SF+BR),('L',x,SF+BR),('C',x,SF+BR*.36,x-38*.46,SF+3,x-38,SF)),1,0,0,up,0,y)
def stem(x,h,top=2,foot=2):
    f=lambda n,y,up: serif(x+ST/2,ST,38,38,y,up,SF,BR) if n==2 else lserif(x,y,up)
    return U(rect(x,0,ST,h),f(foot,0,1),f(top,h,-1))
def lT(h,w=352):
    x=w/2-ST/2
    return U(rect(x,0,ST,h),serif(w/2,ST,44,44,0,1,SF,BR),rect(20,h-TH,w-40,TH),beak(w,h,104,TH,1,1,110),beak(0,h,104,TH,-1,1,110))
def lO(h,w=424,s=70):
    i=sup(w/2,h/2,w/2-s,h/2+9-TH+1,.575); i=tf(i,1,0,-.075,1,h/2*.075,0)
    return D(sup(w/2,h/2,w/2,h/2+9,.565),i)
def lI(h): return stem(38,h)
def lE(h,w=300):
    x=38; r=x+w
    m=h*.525
    return U(stem(x,h,1,1),rect(x,0,w-30,TH),rect(x,h-TH,w-60,TH),rect(x,m-TH/2,w-110,TH),beak(r-20,h,98,TH,1,1,110),beak(r,0,122,TH,1,-1,130),
        path(('M',r-88,m-62),('L',r-88,m+62),('L',r-101,m+62),('C',r-104,m+30,r-124,m+TH/2,r-160,m+TH/2),('L',r-160,m-TH/2),('C',r-124,m-TH/2,r-104,m-30,r-101,m-62)))
def lL(h,w=236): 
    x=38; return U(stem(x,h,2,1),rect(x,0,w-30,TH),beak(x+w,0,112,TH,1,-1,122))
def lA(h,w=404):
    ap=w*.47; k=20
    ext=h+12
    thin=poly((58,0),(58+TH+3,0),(ap+18,ext),(ap-12,ext)); hw=ST+9
    thick=poly((ap-12,ext),(ap+18,ext),(w-26,0),(w-26-hw,0))
    y=h*.31; bx=58+(ap-70)*y/ext+16; bar=rect(bx,y,(w-26-hw*.6-(w-26-ap)*y/ext)-bx,TH-3)
    return U(thin,thick,bar,dserif(58,58+TH+3,(ap-70)/ext,(ap-43-TH)/ext,46,42,SF,34,26),dserif(w-26-hw,w-26,(ap-12-w+26+hw)/ext,(ap+44-w)/ext,38,38,SF,26,36))
def lB(h):
    x=38; r=x+ST; m=h*.535
    s=stem(x,h,1,1)
    def bowl(y0,y1,flat,out,side):
        cy,ry=(y0+y1)/2,(y1-y0)/2; cx=r+flat
        o=U(rect(r-20,y0,flat+20,y1-y0),X(sup(cx,cy,out-cx,ry,.57),rect(cx,y0-5,600,y1-y0+10)))
        i=U(rect(r,y0+TH,flat-6,y1-y0-2*TH),X(sup(cx-6,cy,out-side-cx+6,ry-TH,.585),rect(cx-6,y0,600,y1-y0)))
        return o,i
    a,ai=bowl(m-TH/2,h,66,r+206,ST+3); b,bi=bowl(0,m+TH/2,76,r+243,ST+8)
    return U(D(U(s,a),ai),D(b,bi))
def lK(h,reach):
    x=38; r=x+ST; a0=(r-6,h*.36); a1=(r+176,h-6)
    arm=poly(a0,(a0[0],a0[1]+33),(a1[0]-26,h-6),a1)
    fx=reach-34 # right edge of the leg on the line
    q=1.08; lw=94
    big=poly((fx,0),(fx-lw,0),(fx-lw-420*q,420),(fx-420*q,420))
    leg=X(big,poly((r-6,h*.36+16),(a1[0]-13,h-6),(900,h),(900,-5),(r-6,-5)))
    foot=path(('M',fx-lw,0),('L',fx+34,0),('L',fx+34,SF),('C',fx+8,SF+3,fx-28*q,28,fx-46*q,46),('L',fx-lw-10*q,10))
    m=(a1[0]-a0[0])/(a1[1]-a0[1]); top=tf(dserif(a1[0]-26+6*m,a1[0]+6*m,-m,-m,48,34,SF,14,26),1,0,0,-1,0,h)
    return U(stem(x,h),arm,top,leg,foot)
def build(gap=74):
    hh=(1000-gap)/2; y=1000-hh
    S=bigS(); x=B(S)[2]
    T=mv(lT(hh),x+8,y); O=mv(lO(hh),B(T)[2]+13,y); ob=B(O)
    n=bigN(); N=mv(n,ob[2]+22-B(n)[0])
    left,right=B(S)[2]+12,B(N)[0]-26            # the room under T and O
    I=lI(hh); I=mv(I,right-B(I)[2],0)
    K=lK(hh,B(I)[0]-left-16); K=mv(K,left-B(K)[0],0)
    row=lay([(lE(hh),19),(lL(hh),17),(lA(hh),13),(lB(hh),15)],B(N)[2])
    return U(S,T,O,K,I,N,*[mv(q,0,y) for q in row])
def short():
    """the two shared letters alone, with stronger thin strokes for small spaces"""
    S=bigS(th=36,bk=20); N=bigN(thin=50,dg=164,sf=24)
    return U(S,mv(N,B(S)[2]+10-B(N)[0]))
def tiny(H=100):
    """favicon: its own drawing. No serifs, few points, nothing thinner than a tenth of the height"""
    w=50
    S=Sform(w,H,1.5,14.5,17,21.5,41.5,math.radians(33),25.5,75.5,75.5,((w-4,H-25),[('L',w-18,H-29)],(w-18,H-29),(w-20.5,H-16)),k=.57,sp=(.24,.24),nar=.04,ea=(.12,.6),sh=.45)
    n=U(rect(0,0,13,H),rect(49,0,13,H),poly((0,H),(21,H),(62,0),(41,0)))
    return U(S,mv(n,B(S)[2]+8))
if __name__=='__main__': page({'A':build(),'short':short(),'tiny':tiny()},'a.html')
