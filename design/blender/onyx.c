// Backlit green onyx, one half of a bookmatched pair. gcc -O3 -march=native -ffast-math -fopenmp onyx.c -o onyx -lm
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
static unsigned char pm[512];
static void seedp(unsigned s){unsigned char p[256];for(int i=0;i<256;i++)p[i]=i;srand(s);for(int i=255;i>0;i--){int j=rand()%(i+1);unsigned char t=p[i];p[i]=p[j];p[j]=t;}for(int i=0;i<512;i++)pm[i]=p[i&255];}
static inline float fade(float t){return t*t*t*(t*(t*6-15)+10);}
static inline float gr(int h,float x,float y){switch(h&7){case 0:return x+y;case 1:return -x+y;case 2:return x-y;case 3:return -x-y;case 4:return 1.41f*x;case 5:return -1.41f*x;case 6:return 1.41f*y;default:return -1.41f*y;}}
static inline float pn(float x,float y){int X=(int)floorf(x),Y=(int)floorf(y);x-=X;y-=Y;X&=255;Y&=255;float u=fade(x),v=fade(y);int A=pm[X]+Y,B=pm[X+1]+Y;float a=gr(pm[A&511],x,y),b=gr(pm[B&511],x-1,y),c=gr(pm[(A+1)&511],x,y-1),d=gr(pm[(B+1)&511],x-1,y-1);return (a+u*(b-a))+v*((c+u*(d-c))-(a+u*(b-a)));}
static inline float fbm(float x,float y,int o){float s=0,a=.5f;for(int i=0;i<o;i++){s+=a*pn(x,y);x=x*2.03f+17.3f;y=y*2.03f+9.1f;a*=.5f;}return s;}
static inline float ss(float a,float b,float x){float t=(x-a)/(b-a);t=t<0?0:t>1?1:t;return t*t*(3-2*t);}
#define T 65536
static float tab[T][3],tbl[T][3];
int main(int c,char**v){
  int W=atoi(v[1]),H=atoi(v[2]);float px=atof(v[3]);           // metres per pixel
  float smax=atof(v[4]),slope=atof(v[5]);seedp(atoi(v[6]));
  FILE*f=fopen(v[7],"rb");if(fread(tab,4,T*3,f)!=T*3)return 1;fclose(f);
  { // blurred profile, for the cloudy zones
    int r=420;double a[3]={0,0,0};for(int i=0;i<T;i++)for(int k=0;k<3;k++){double q=0;int n=0;for(int j=-r;j<=r;j+=21){int m=i+j;if(m<0)m=0;if(m>=T)m=T-1;q+=tab[m][k];n++;}tbl[i][k]=q/n;}(void)a;}
  float*S=malloc(sizeof(float)*W*H);float*O=malloc(sizeof(float)*W*H*5);
  #pragma omp parallel for schedule(dynamic,16)
  for(int j=0;j<H;j++)for(int i=0;i<W;i++){float x=i*px,y=(H-1-j)*px;
    float a=fbm(x*.62f+3.1f,y*.62f+8.7f,3),b=fbm(x*.62f+41.f,y*.62f+77.f,3);
    float qx=x+.55f*a,qy=y+.55f*b;
    float s=y+slope*x+.62f*fbm(qx*.95f+11.f,qy*.95f+5.f,4)+.085f*fbm(qx*4.2f,qy*4.2f+30.f,4)+.016f*fbm(x*17.f,y*17.f,4);
    S[j*W+i]=s;}
  #pragma omp parallel for schedule(dynamic,16)
  for(int j=0;j<H;j++)for(int i=0;i<W;i++){float x=i*px,y=(H-1-j)*px;int k=j*W+i;
    int i0=i>1?i-2:i,i1=i<W-2?i+2:i,j0=j>1?j-2:j,j1=j<H-2?j+2:j;
    float gx=(S[j*W+i1]-S[j*W+i0])/((i1-i0)*px),gy=-(S[j1*W+i]-S[j0*W+i])/((j1-j0)*px);float gl=sqrtf(gx*gx+gy*gy)+1e-4f;gx/=gl;gy/=gl;
    float al=(-gy*x+gx*y),ac=S[k];                             // along and across the growth bands
    float s=S[k]+.0034f*fbm(x*46.f,y*46.f,3)+.0011f*fbm(x*190.f,y*190.f,2);
    float cloud=ss(-.10f,.34f,fbm(x*1.9f+60.f,y*1.9f+12.f,4));
    float t=s/smax*(T-1);int n=(int)t;if(n<0)n=0;if(n>T-2)n=T-2;float u=t-n;if(u<0)u=0;if(u>1)u=1;
    float C[3];for(int q=0;q<3;q++){float cr=tab[n][q]+(tab[n+1][q]-tab[n][q])*u,bl=tbl[n][q];C[q]=cr+(bl-cr)*cloud*.72f;}
    // crystal fibres grow across the bands; their ends sparkle along them
    float fib=pn(al*620.f+7*pn(ac*26.f,al*9.f),ac*52.f)*.5f+pn(al*1500.f,ac*150.f)*.35f+pn(x*2300.f,y*2300.f)*.28f;
    float gri=fbm(x*85.f,y*85.f,4);
    float m=1.f+.055f*fib+.085f*gri; 
    // milky drifts
    float mil=ss(.06f,.46f,fbm(x*3.1f+200.f,y*3.1f+5.f+.7f*S[k],5));
    float lu=.3f*C[0]+.6f*C[1]+.1f*C[2];float M[3]={.62f+.26f*lu,.76f+.16f*lu,.64f+.24f*lu};for(int q=0;q<3;q++)C[q]=(C[q]+(M[q]-C[q])*mil*.24f)*m;
    // darker inclusions, moss-like, strung along the bands
    float inc=ss(.22f,.50f,fbm(al*7.f+90.f,ac*34.f,5))*ss(-.05f,.25f,fbm(x*1.4f+7.f,y*1.4f+70.f,3));
    float D[3]={.050f,.170f,.125f};for(int q=0;q<3;q++)C[q]+=(D[q]-C[q])*inc*.62f;
    // healed fractures: calcite white or iron brown, thin, broken, with a stain bleeding out of the brown ones
    float trans=1.f,rough=0.f;
    for(int z=0;z<7;z++){float fx=.42f+.20f*z,sx=x+.030f*fbm(x*6.f+z*9.f,y*6.f,4)+.006f*fbm(x*40.f,y*40.f+z,2),sy=y+.030f*fbm(x*6.f,y*6.f+z*13.f,4)+.006f*fbm(x*40.f+z,y*40.f,2);
      float e=.004f;float r0=fbm(sx*fx+z*31.7f,sy*fx+z*11.3f,3)-.06f*(z%3-1);
      float rx=fbm((sx+e)*fx+z*31.7f,sy*fx+z*11.3f,3)-.06f*(z%3-1)-r0,ry=fbm(sx*fx+z*31.7f,(sy+e)*fx+z*11.3f,3)-.06f*(z%3-1)-r0;
      float d=fabsf(r0)/(sqrtf(rx*rx+ry*ry)/e+.02f);                       // about a distance in metres
      float on=ss(.02f,.20f,fbm(x*1.7f+z*50.f,y*1.7f+z*21.f,3)-.03f);
      float w=(.0003f+.0017f*ss(-.2f,.5f,fbm(x*9.f+z*3.f,y*9.f,3)))*(z<4?1.f:.6f);
      float ln=on*(1.f-ss(w*.55f,w*1.5f,d));
      if(z<4){float V[3]={.93f,.945f,.90f};float halo=on*expf(-d/.010f)*.20f;for(int q=0;q<3;q++)C[q]+=(V[q]-C[q])*(ln*.88f+halo*(1-ln));trans*=1-.35f*ln;rough+=ln*.5f;}
      else{float V[3]={.36f,.185f,.060f},St[3]={.74f,.50f,.20f};float st=on*(expf(-d/.009f)*.40f+expf(-d/.040f)*.13f)*(.8f+.4f*ss(-.3f,.4f,gri));for(int q=0;q<3;q++){C[q]+=(St[q]*(.55f+.6f*C[1])-C[q])*st*(1-ln);C[q]+=(V[q]-C[q])*ln*.92f;}trans*=1-.6f*ln;rough+=ln*.4f;}
    }
    // pits and pinholes, a few
    float pit=ss(.60f,.70f,pn(x*260.f,y*260.f)*.6f+.4f*pn(x*90.f,y*90.f)+.1f);for(int q=0;q<3;q++)C[q]*=1-.35f*pit;rough+=pit*.6f;
    for(int q=0;q<3;q++)O[k*5+q]=C[q];O[k*5+3]=trans*(1+.10f*gri)*(1-.35f*inc);O[k*5+4]=rough;
  }
  f=fopen(v[8],"wb");fwrite(O,4,(size_t)W*H*5,f);fclose(f);return 0;}
