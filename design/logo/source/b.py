from brush import *
X,ASC,T,h=500,770,136,31
def slab(y1,x=0,y0=0): return poly((x,y0),(x+T,y0),(x+T,y1),(x,y1-T*.22))
def tail(x): return brush((x+T-34,40),[(x+T+6,-2,x+T+66,-2,x+T+110,74)],[60,28],split=1)
def foot(y1):
    return path(('M',0,y1-T*.22),('L',T,y1),('L',T,112),('C',T,56,T+14,h-6,T+42,h-6),('C',T+66,h-6,T+82,44,T+96,82),('L',T+122,72),('C',T+104,16,T+66,-10,T+22,-10),('C',T*.18,-10,0,30,0,124))
def o_(w=500,r=h+3):
    l=T+6; w=w-136+T*.72+38
    return D(sup(w/2,X/2,w/2,X/2+12,.57),path(('M',l,X/2),('C',l,X/2+140,l+52,X+12-h,l+(w-l-r)*.5,X+12-h),('C',w-r-62,X+12-h,w-r,X/2+148,w-r,X/2),('C',w-r,X/2-148,w-r-62,h-12,l+(w-l-r)*.5,h-12),('C',l+52,h-12,l,X/2-140,l,X/2)))
def e_():
    w=466-98+T*.72; o=o_(w+98-38-T*.72+0) if 0 else o_(470)
    w=B(o)[2]; bar=rect(T-6,262,w-T-4,h-2)
    return U(D(o,poly((T+100,262),(w+10,262),(w+10,96),(w-40,120),(T+100,150))),bar)
def s_():
    w=326+T*.36; v=T*.62+14
    t=((w-24,388),[('L',w-50,378)],(w-50,378),(w-72,446))
    th=T*.80+12; ang=math.radians(27)     # th: how thick the spine is across
    mx=w/2-34; my=X/2-(th/2-34*math.sin(ang))/math.cos(ang)
    return Sform(w,X,12,h,v,mx,my,ang,w*.51,372,384,t,k=.56,sp=(.24,.24),nar=.06,sh=.40)
def n_():
    a=brush((T-12,330),[(T+30,440,T+92,497,T+176,497),(T+262,497,T+286,440,T+286,340),(T+286,0)],[20,38,34,33])
    return U(slab(X+8),a)
def a_():
    r=300+T*.55; t=T
    top=brush((40,392),[(66,466,122,497,196,497),(300,497,r-17,444,r-17,340),(r-17,0)],[24,h+4,34,33])
    q=t+4; wd=r-q
    bowl=D(path(('M',r-6,306),('C',r-90,292,0,300,0,132),('C',0,42,62,-10,150,-10),('C',250,-10,r-50,36,r-10,120)),path(('M',r-20,276),('C',r-100,268,q,262,q,136),('C',q,62,q+wd*.15,22,q+wd*.36,22),('C',q+wd*.65,22,r-54,72,r-20,140)))
    return U(top,bowl)
def b_():
    bowl=brush((T-14,352),[(T+30,452,T+80,497,T+156,497),(T+270,497,T+322,390,T+322,250),(T+322,104,T+256,3,T+140,3),(T+80,3,T+30,20,T-14,58)],[20,36,36,34,24])
    return U(slab(ASC),bowl)
def k_():
    return U(slab(ASC),poly((T-8,196),(T-8,240),(T+232,X),(T+276,X)),poly((T+48,268),(T+80,300),(T+290,0),(T+248,0)))
def l_(): return foot(ASC)
def i_(): return U(foot(X+8),sup(T/2+2,X+8+96+T*.36,T*.42+18,T*.42+15,.58))
def t_(): return U(foot(664),rect(-66,X-h+2,T+66+116,h-2))
GL=dict(s=s_,t=t_,o=o_,n=n_,e=e_,l=l_,a=a_,b=b_,k=k_,i=i_)
GAP=[0,34,34,72,68,72,42,84,60,70,64,64]
def build(t0=182,t1=46,p=1.0):
    global T
    out=[]
    for i,ch in enumerate('stonelabskin'):
        T=t0+(t1-t0)*(i/11)**p; out.append((GL[ch](),GAP[i]))
    T=136
    return U(*lay(out))
if __name__=='__main__': page({'wear':build()},'b.html')
