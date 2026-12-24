/* On-device name spotting: 16 kHz audio -> log-mel -> Google speech_embedding (Apache-2.0) run as a stream -> small head. No libraries, no network. */
#include <wasm_simd128.h>
typedef float f; typedef v128_t v;
void*memset(void*d,int c,unsigned long n){char*p=d;while(n--){*p++=c;__asm__("");}return d;}
void*memmove(void*d,const void*s,unsigned long n){char*a=d;const char*b=s;if(a<b)while(n--){*a++=*b++;__asm__("");}else while(n--){a[n]=b[n];__asm__("");}return d;}
void*memcpy(void*d,const void*s,unsigned long n){return memmove(d,s,n);}
#define NL 26
extern unsigned char __heap_base;
#define EX(n) __attribute__((export_name(#n)))
typedef struct{int t,ci,co,fi;f*w,*b,*r[3];int n;f*o;}L; /* t:0 conv3x3 1:freq conv 2:time conv 3:pool2x2 4:pool1x2 5:last time conv */
static L N[NL];static int nl;static f*hp;static f*al(int n){f*p=hp;hp+=(n+3)&~3;return p;}
static f aud[512+1280];static int na;static f win[512],*melW;static f re[512],im[512];static f cs[256],sn[256];
static f E[16*96];static int ne;static f*hW1,*hB1,*hW2,*hB2,*hW3,*hB3,*mu,*sd;static int h1,h2;static f score;
EX(mem) void*mem(){hp=(f*)(((unsigned long)&__heap_base+15)&~15ul);return hp;}
/* natural log and exp without libm */
static f lnf(f x){union{f a;int i;}u={x};int e=((u.i>>23)&255)-127;u.i=(u.i&0x7fffff)|0x3f800000;f m=u.a;f y=(m-1)/(m+1),z=y*y;return e*0.69314718f+2*y*(1+z*(1/3.f+z*(1/5.f+z*(1/7.f+z/9))));}
static f expf_(f x){if(x<-30)return 0;if(x>30)x=30;int k=(int)(x*1.44269504f+(x<0?-.5f:.5f));f r=x-k*0.69314718f;f y=1+r*(1+r*(.5f+r*(1/6.f+r*(1/24.f+r/120))));union{f a;int i;}u;u.i=(k+127)<<23;return y*u.a;}
static void emit(int l,f*row);
static void act(f*o,int n){v a=wasm_f32x4_splat(.2f),m=wasm_f32x4_splat(-.4f),z=wasm_f32x4_splat(0);for(int i=0;i<n;i+=4){v x=wasm_v128_load(o+i);x=wasm_v128_bitselect(wasm_f32x4_mul(x,a),x,wasm_f32x4_lt(x,z));wasm_v128_store(o+i,wasm_f32x4_max(x,m));}}
static inline void mac(f*o,const f*w,const f*in,int ci,int co){/* o[co] += sum_i in[i]*w[i][co] */
 for(int i=0;i+3<ci;i+=4){v a=wasm_f32x4_splat(in[i]),b=wasm_f32x4_splat(in[i+1]),c=wasm_f32x4_splat(in[i+2]),d=wasm_f32x4_splat(in[i+3]);const f*w0=w+i*co,*w1=w0+co,*w2=w1+co,*w3=w2+co;
  for(int k=0;k<co;k+=4){v s=wasm_v128_load(o+k);s=wasm_f32x4_add(s,wasm_f32x4_add(wasm_f32x4_add(wasm_f32x4_mul(a,wasm_v128_load(w0+k)),wasm_f32x4_mul(b,wasm_v128_load(w1+k))),wasm_f32x4_add(wasm_f32x4_mul(c,wasm_v128_load(w2+k)),wasm_f32x4_mul(d,wasm_v128_load(w3+k)))));wasm_v128_store(o+k,s);}}
 for(int i=ci&~3;i<ci;i++){v a=wasm_f32x4_splat(in[i]);const f*w0=w+i*co;for(int k=0;k<co;k+=4)wasm_v128_store(o+k,wasm_f32x4_add(wasm_v128_load(o+k),wasm_f32x4_mul(a,wasm_v128_load(w0+k))));}}
static void cp(f*d,const f*s,int n){for(int i=0;i<n;i++)d[i]=s[i];}
static void embd(f*e);
static void emit(int l,f*row){if(l>=nl){embd(row);return;}L*q=&N[l];int ci=q->ci,co=q->co,F=q->fi;f*o=q->o;
 if(q->t==1){for(int x=0;x<F;x++){f*p=o+x*co;cp(p,q->b,co);for(int k=-1;k<2;k++){int y=x+k;if(y>=0&&y<F)mac(p,q->w+(k+1)*ci*co,row+y*ci,ci,co);}}act(o,F*co);emit(l+1,o);return;}
 if(q->t==4){for(int x=0;x<F/2;x++)for(int c=0;c<ci;c+=4)wasm_v128_store(o+x*ci+c,wasm_f32x4_max(wasm_v128_load(row+2*x*ci+c),wasm_v128_load(row+(2*x+1)*ci+c)));emit(l+1,o);return;}
 if(q->t==3){if(!(q->n++&1)){cp(q->r[0],row,F*ci);return;}for(int x=0;x<F/2;x++)for(int c=0;c<ci;c+=4){v a=wasm_f32x4_max(wasm_v128_load(row+2*x*ci+c),wasm_v128_load(row+(2*x+1)*ci+c)),b=wasm_f32x4_max(wasm_v128_load(q->r[0]+2*x*ci+c),wasm_v128_load(q->r[0]+(2*x+1)*ci+c));wasm_v128_store(o+x*ci+c,wasm_f32x4_max(a,b));}emit(l+1,o);return;}
 /* conv over 3 time steps */
 f*t=q->r[0];if(q->n<3)t=q->r[q->n];else{q->r[0]=q->r[1];q->r[1]=q->r[2];q->r[2]=t;}cp(t,row,F*ci);if(q->n<3)q->n++;if(q->n<3)return;
 for(int x=0;x<F;x++){f*p=o+x*co;if(q->b)cp(p,q->b,co);else for(int c=0;c<co;c++)p[c]=0;
  for(int s=0;s<3;s++){if(q->t==0)for(int k=-1;k<2;k++){int y=x+k;if(y>=0&&y<F)mac(p,q->w+(s*3+k+1)*ci*co,q->r[s]+y*ci,ci,co);}else mac(p,q->w+s*ci*co,q->r[s]+x*ci,ci,co);}}
 if(q->t!=5)act(o,F*co);emit(l+1,o);}
static void lin(f*o,const f*W,const f*B,const f*x,int a,int b){cp(o,B,b);int k=b&~3;if(k==b)mac(o,W,x,a,b);else for(int i=0;i<a;i++)for(int j=0;j<b;j++)o[j]+=x[i]*W[i*b+j];}
static int seq;
static void embd(f*e){for(int i=0;i<15*96;i++)E[i]=E[i+96];for(int i=0;i<96;i++)E[15*96+i]=(e[i]-mu[i])*sd[i];if(ne<16)ne++;seq++;if(ne<16){score=0;return;}
 static f a[128],b[128],c[1];lin(a,hW1,hB1,E,16*96,h1);for(int i=0;i<h1;i++)if(a[i]<0)a[i]=0;lin(b,hW2,hB2,a,h1,h2);for(int i=0;i<h2;i++)if(b[i]<0)b[i]=0;lin(c,hW3,hB3,b,h2,1);score=1/(1+expf_(-c[0]));}
static void fft(){for(int i=1,j=0;i<512;i++){int b=256;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){f t=re[i];re[i]=re[j];re[j]=t;}}
 for(int n=2;n<=512;n<<=1){int h=n/2,st=512/n;for(int i=0;i<512;i+=n)for(int k=0;k<h;k++){f c=cs[k*st],s=sn[k*st];int a=i+k,b=a+h;f x=re[b]*c-im[b]*s,y=re[b]*s+im[b]*c;re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y;}}}
static void frame(const f*a){static f p[260],m[32];for(int i=0;i<512;i++){re[i]=a[i]*win[i];im[i]=0;}fft();for(int i=0;i<257;i++)p[i]=re[i]*re[i]+im[i]*im[i];
 for(int k=0;k<32;k++)m[k]=0;mac(m,melW,p,256,32);for(int k=0;k<32;k++){m[k]+=p[256]*melW[256*32+k];f x=m[k]<1e-10f?1e-10f:m[k];x=lnf(x)*4.3429448f;if(x<0)x=0;m[k]=x/10+2;}emit(0,m);}
/* weights: ints header then floats, laid out by export.py */
EX(init) int init(int*h,f*w){nl=h[0];h1=h[1];h2=h[2];int*q=h+3;hp=w;f*p=w;
 for(int l=0;l<nl;l++){L*n=&N[l];n->t=q[0];n->ci=q[1];n->co=q[2];n->fi=q[3];q+=4;int k=n->t==0?9:3;n->w=0;n->b=0;if(n->t<3||n->t==5){n->w=p;p+=k*n->ci*n->co;if(n->t!=5){n->b=p;p+=n->co;}}}
 cs[0]=0;cp(win,p,512);p+=512;cp(cs,p,256);p+=256;cp(sn,p,256);p+=256;melW=p;p+=257*32;mu=p;p+=96;sd=p;p+=96;hW1=p;p+=16*96*h1;hB1=p;p+=h1;hW2=p;p+=h1*h2;hB2=p;p+=h2;hW3=p;p+=h2;hB3=p;p+=1;
 hp=(f*)(((unsigned long)p+15)&~15ul);for(int l=0;l<nl;l++){L*n=&N[l];int s=n->ci*n->fi;for(int i=0;i<3;i++)n->r[i]=al(s);n->o=al((n->co>n->ci?n->co:n->ci)*n->fi);n->n=0;}na=0;ne=0;return (int)(p-w);}
EX(reset) void reset(){for(int l=0;l<nl;l++)N[l].n=0;na=0;ne=0;score=0;}
EX(end) int end(){return (int)hp;}
static f inb[1280];EX(input) f*input(){return inb;}
EX(embs) f*embs(){return E+15*96;}
EX(count) int count(){return seq;}
/* feed up to 1280 samples (int16 scale); returns the newest score */
EX(feed) f feed(int n){for(int i=0;i<n;i++){aud[na++]=inb[i];if(na==512){frame(aud);for(int k=0;k<352;k++)aud[k]=aud[k+160];na=352;}}return score;}
