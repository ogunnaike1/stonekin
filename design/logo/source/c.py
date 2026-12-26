from brush import *
Q=1000
def mark(W=820,st=150,mouth=96):
    r=W-st
    cut=path(('M',r,Q+2),('L',r,206),('L',r-15,206),('C',r-19,408,598,490,474,574),('C',362,650,300,700,300,800),('C',300,902,384,962,r-mouth,Q+2))
    return D(rect(0,0,W,Q),cut,tf(cut,-1,0,0,-1,W,Q))
def mark2(st=150,top=150):
    # quieter: even walls, a spine of one swelling stroke
    r=Q-st
    cut=path(('M',r,Q+2),('L',r,300),('C',r,452,700,500,560,560),('C',430,616,340,660,340,772),('C',340,868,404,Q-60,470,Q+2))
    return D(rect(0,0,Q,Q),cut,tf(cut,-1,0,0,-1,Q,Q))
def mark3(st=150):
    r=Q-st
    cut=path(('M',r,Q+2),('L',r,210),('C',r,400,690,470,540,545),('C',400,615,330,700,330,830),('C',330,900,345,950,370,Q+2))
    return D(rect(0,0,Q,Q),cut,tf(cut,-1,0,0,-1,Q,Q))
H=700;V=98;Z=80
def N(w=540):
    r=w-V
    c=path(('M',r,H+2),('L',r,150),('L',r-9,150),('C',r-13,268,396,322,322,376),('C',244,434,206,494,206,592),('L',206,H+2))
    return D(rect(0,0,w,H),c,tf(c,-1,0,0,-1,w,H))
def S():
    w=462
    t=((w-26,H-176),[('L',w-116,H-200)],(w-116,H-200),(w-138,H-112))
    return Sform(w,H,12,Z,V,196,H/2-46,math.radians(24),236,H-196,H-196,t,k=.57,sp=(.26,.26),nar=.06,ea=(.16,.58))
def O(): return D(sup(290,350,290,362,.6),sup(290,350,290-V,362-Z,.6))
def E(): return U(rect(0,0,V,H),rect(0,0,400,Z),rect(0,H/2-Z/2+10,360,Z-6),rect(0,H-Z,400,Z))
def L(): return U(rect(0,0,V,H),rect(0,0,338,Z))
def TT(): return U(rect(0,H-Z,500,Z),rect(250-V/2,0,V,H))
def A(): return D(poly((0,0),(222,H),(368,H),(590,0),(590-V-8,0),(590-V-54,148),(V+54,148),(V+8,0)),poly((V+80,226),(295,596),(590-V-80,226)))
def BB():
    a=U(sup(240,H-181,190,181,.6),rect(0,H-362,240,362)); b=U(sup(250,195,215,195,.6),rect(0,0,250,390))
    i=U(sup(236,H-181,190-V+4,181-Z,.6),rect(V,H-362+Z,236-V,362-2*Z)); j=U(sup(246,195,215-V,195-Z,.6),rect(V,Z,246-V,390-2*Z))
    return D(U(a,b),i,j)
def KK(): return U(rect(0,0,V,H),poly((V-4,222),(V-4,346),(366,H),(486,H)),poly((196,368),(262,452),(520,0),(404,0)))
def I(): return rect(0,0,V,H)
def word_():
    return U(*lay([(S(),0),(TT(),48),(O(),36),(N(),88),(E(),100),(L(),90),(A(),16),(BB(),70),(S(),62),(KK(),86),(I(),66),(N(),104)]))
def build(gap=250,k=.5):
    m=mark(); w=word_(); w=tf(w,k,0,0,k); w=mv(w,B(m)[2]+gap*.62-B(w)[0],Q/2-H*k/2)
    return U(m,w)
if __name__=='__main__':
    page({'m1':mark(),'m2':mark2()},'cm.html',3); page({'w':word_(),'lock':build()},'c.html')
