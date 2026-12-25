// Trowelled lime plaster and terrazzo. gcc -O3 -march=native -ffast-math surf.c -o surf -lm
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
static unsigned long long st=88172645463325252ULL;static inline float rnd(){st^=st<<13;st^=st>>7;st^=st<<17;return (st&0xFFFFFF)/16777216.f;}
static inline float ss(float a,float b,float x){float t=(x-a)/(b-a);t=t<0?0:t>1?1:t;return t*t*(3-2*t);}
static float hs(int x,int y,int s){unsigned h=x*374761393u+y*668265263u+s*2147483647u;h=(h^(h>>13))*1274126177u;return ((h^(h>>16))&0xFFFFFF)/16777216.f;}
static float vn(float x,float y,int per,int s){int X=(int)floorf(x),Y=(int)floorf(y);float u=x-X,v=y-Y;u=u*u*(3-2*u);v=v*v*(3-2*v);
 #define M(a) ((((a)%per)+per)%per)
 float a=hs(M(X),M(Y),s),b=hs(M(X+1),M(Y),s),c=hs(M(X),M(Y+1),s),d=hs(M(X+1),M(Y+1),s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
static void plaster(int N,float m,const char*out){float px=m/N;float*H=calloc(N*N,4),*G=calloc(N*N,4),*C=calloc(N*N,4);int K=(int)(m*m*95);
 for(int k=0;k<K;k++){float cx=rnd()*m,cy=rnd()*m,th=rnd()*6.283f,L=.16f+.26f*rnd(),w=.060f+.045f*rnd(),bend=(rnd()-.5f)*2.2f,lev=(rnd()-.5f),gl=rnd(),co=rnd()-.5f,al=.35f+.5f*rnd();int sd=(int)(rnd()*1e6);float ct=cosf(th),sn=sinf(th);int R=(int)((L+w)/px)+2;
  for(int j=-R;j<=R;j++)for(int i=-R;i<=R;i++){float dx=i*px,dy=j*px;float u=dx*ct+dy*sn,v=-dx*sn+dy*ct;v-=bend*u*u;float U=u/L,V=v/w;if(U<-1||U>1||V<-1||V>1)continue;
   float e=ss(1,.93f,fabsf(V))*ss(1,.80f,fabsf(U));float sk=ss(.15f,.45f,vn(u*46+sd%97,v*30+sd%53,1<<20,sd)+.38f*(1-fabsf(V)));e*=.35f+.65f*sk;           // the blade skips over low spots
   float stre=vn(v*900+sd%31,u*5+sd%17,1<<20,sd+1)-.5f+.6f*(vn(v*260,u*3,1<<20,sd+2)-.5f);float ridge=expf(-powf((V-.95f)/.05f,2))*.9f+expf(-powf((V+.95f)/.04f,2))*.5f;
   float h=lev*.9f+stre*.22f+ridge*.8f;int X=((int)(cx/px)+i+4*N)%N,Y=((int)(cy/px)+j+4*N)%N,q=Y*N+X;float a=e*al;H[q]+=(h-H[q])*a;G[q]+=(gl+.3f*stre-G[q])*a;C[q]+=(co+.15f*stre-C[q])*a;}}
 FILE*f=fopen(out,"wb");fwrite(H,4,N*N,f);fwrite(G,4,N*N,f);fwrite(C,4,N*N,f);fclose(f);}
static void terrazzo(int N,float m,const char*out){float px=m/N;float*I=calloc(N*N,4),*E=calloc(N*N,4),*B=calloc(N*N,4);
 float gs[4]={.0260f,.0140f,.0072f,.0036f},pb[4]={.62f,.80f,.86f,.80f};
 for(int z=0;z<4;z++){int c=(int)(m/gs[z]);float g=m/c;for(int cy=0;cy<c;cy++)for(int cx=0;cx<c;cx++){if(rnd()>pb[z])continue;float ox=(cx+.5f+(rnd()-.5f)*.7f)*g,oy=(cy+.5f+(rnd()-.5f)*.7f)*g;int n=5+(int)(rnd()*4);float vx[9],vy[9];float a=rnd()*6.28f,el=.55f+.45f*rnd(),ea=rnd()*3.14f;
   for(int k=0;k<n;k++){float t=a+6.283f*(k+.7f*(rnd()-.5f))/n,r=g*(.34f+.20f*rnd());float x=cosf(t)*r,y=sinf(t)*r*el;vx[k]=x*cosf(ea)-y*sinf(ea);vy[k]=x*sinf(ea)+y*cosf(ea);}
   float id=.02f+.98f*rnd(),br=rnd();int R=(int)(g*.62f/px)+2,hit=0;
   for(int pass=0;pass<2;pass++){if(pass&&hit)break;for(int j=-R;j<=R;j++)for(int i=-R;i<=R;i++){float x=i*px,y=j*px,d=1e9;for(int k=0;k<n;k++){int l=(k+1)%n;float ex=vx[l]-vx[k],ey=vy[l]-vy[k],q=(ex*(y-vy[k])-ey*(x-vx[k]))/(sqrtf(ex*ex+ey*ey)+1e-9f);if(q<d)d=q;}if(d<-px)continue;int X=((int)(ox/px)+i+4*N)%N,Y=((int)(oy/px)+j+4*N)%N,q=Y*N+X;
     if(!pass){if(I[q]>0&&d>0)hit++;}else{float a=ss(-px,px*.4f,d);if(a>E[q]){E[q]=a;I[q]=id;B[q]=br;}}}}}}
 FILE*f=fopen(out,"wb");fwrite(I,4,N*N,f);fwrite(E,4,N*N,f);fwrite(B,4,N*N,f);fclose(f);}
int main(int c,char**v){if(v[1][0]=='p')plaster(atoi(v[2]),atof(v[3]),v[4]);else terrazzo(atoi(v[2]),atof(v[3]),v[4]);return 0;}
