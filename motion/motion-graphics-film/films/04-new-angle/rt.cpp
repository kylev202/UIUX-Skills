// kinetic sculpture path tracer. one object: "?" at 0 deg, "!" at 90 deg
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstdint>
#include <vector>
#include <thread>
#include <atomic>
#include <algorithm>
using namespace std; typedef float F;
struct V{F x,y,z;V(F a=0):x(a),y(a),z(a){}V(F a,F b,F c):x(a),y(b),z(c){}};
static inline V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};}static inline V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};}
static inline V operator*(V a,F s){return{a.x*s,a.y*s,a.z*s};}static inline V operator*(V a,V b){return{a.x*b.x,a.y*b.y,a.z*b.z};}
static inline F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static inline V norm(V a){return a*(1/sqrtf(dot(a,a)));}
static inline V cross(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}static inline V mix(V a,V b,F k){return a*(1-k)+b*k;}
static F cl(F x,F a=0,F b=1){return x<a?a:x>b?b:x;}static F ss(F a,F b,F x){x=cl((x-a)/(b-a));return x*x*(3-2*x);}
static F s5(F a,F b,F t){F x=cl((t-a)/(b-a));return x*x*x*(x*(6*x-15)+10);}static F eo(F a,F b,F t,F p=4){return 1-powf(1-cl((t-a)/(b-a)),p);}
struct R{uint32_t s;F operator()(){s^=s<<13;s^=s>>17;s^=s<<5;return (s>>8)*(1.f/16777216.f);}};
static uint32_t H(uint32_t a){a^=a>>16;a*=0x7feb352d;a^=a>>15;a*=0x846ca68b;a^=a>>16;return a?a:1;}
// ---------- the sculpture: horizontal layers, x-extent from "?" and z-extent from "!"
const int N=46;const F TOPY=2.9f,P=TOPY/N,TH=P*.74f;
struct Sl{int n;F x0[2],x1[2],z;F rad;};static Sl sl[N];static F BR=0;
static bool inQ(F x,F y){ // question mark, units: height 2.9
  if(y<.46f)return hypotf(x,y-.23f)<.235f;
  F cy=2.05f,r=.60f,w=.225f;F dx=x,dy=y-cy;F a=atan2f(dy,dx);           // bowl: from left (180deg) over the top round to lower right
  if((a>-1.02f)||(a<-2.95f)) if(fabsf(hypotf(dx,dy)-r)<w)return true;
  F ex=r*cosf(3.25f),ey=cy+r*sinf(3.25f);if(hypotf(x-ex,y-ey)<w)return true;
  // neck: curve from the bowl's end to the stem
  F p0x=r*cosf(-1.02f),p0y=cy+r*sinf(-1.02f);for(int i=0;i<=24;i++){F u=i/24.f,k=1-u;F bx=k*k*p0x+2*k*u*.0f+0,by=k*k*p0y+2*k*u*1.36f+u*u*.98f;if(hypotf(x-bx,y-by)<w)return true;}
  return y>.76f&&y<1.f&&fabsf(x)<w;}
static F exZ(F y){if(y<.46f){F d=.235f*.235f-(y-.23f)*(y-.23f);return d>0?sqrtf(d):0;}if(y<.76f)return 0;F u=(y-.76f)/(TOPY-.76f);F w=.155f+.155f*u;F top=2.9f-.1f;if(y>top-.0f)w*=sqrtf(cl(1-powf((y-top)/.12f,2)));return w;}
static void build(){for(int i=0;i<N;i++){F y=(i+.5f)*P;Sl&s=sl[i];s.n=0;bool in=false;F a=0;for(int k=0;k<=2000;k++){F x=-1.f+2.f*k/2000;bool q=k<2000&&inQ(x,y);if(q&&!in){a=x;in=true;}if(!q&&in){in=false;if(x-a>.03f&&s.n<2){s.x0[s.n]=a;s.x1[s.n]=x;s.n++;}}}s.z=exZ(y);if(s.z<=.02f)s.n=0;s.rad=0;for(int j=0;j<s.n;j++)s.rad=max(s.rad,hypotf(max(fabsf(s.x0[j]),fabsf(s.x1[j])),s.z));BR=max(BR,s.rad);}}
// ---------- choreography
static F HERO(F t,int i){ // angle of each hero layer
  F u=i/(N-1.f);F a=0;
  F st=.42f+.42f*u;                                   // opening helix unwinds from the foot up and locks at 1.0
  a+=(1-s5(st-.42f,st+.16f,t))*(2.6f*u+.9f+1.1f*sinf(u*5.f));
  a+=1.5707963f*s5(1.5f+.27f*(1-u),1.5f+.27f*(1-u)+.23f,t);  // the turn falls from the top, locks at 2.0
  return a;}
static F hop(F t,F t0,F d,F h){F x=(t-t0)/d;return x<=0||x>=1?0:4*h*x*(1-x);}
const int CX=27,CZ=17,HC=13;const F SP=2.75f;struct In{F x,z,y,fl;bool on;};
static F crowdT(F d){return 3.f+.72f*(1-expf(-d/11.f));}
const int K=16;static vector<F> CO,SI;static vector<In> IN;static F TT[K];static bool field;static F waveR[K];
static inline int id(int k,int c,int r){return (k*CZ+r)*CX+c;}
static void pose(F t0,F sh){CO.assign(K*CX*CZ*N,1);SI.assign(K*CX*CZ*N,0);IN.assign(K*CX*CZ,In());
  for(int k=0;k<K;k++){F t=TT[k]=t0+sh*(k+.5f)/K;for(int r=0;r<CZ;r++)for(int c=0;c<CX;c++){In&q=IN[id(k,c,r)];q.x=(c-HC+((r&1)?.5f:0))*SP;q.z=r*SP*.98f;bool hero=(c==HC&&r==0);F d=hypotf(q.x,q.z);
    if(hero){q.on=true;q.y=.10f+hop(t,1.62f,.38f,.42f)+hop(t,2.86f,.2f,.16f);}
    else{F a=2.42f+.030f*d;q.on=t>a;q.y=.10f-3.4f*(1-eo(a,a+.42f,t,3.f));F w=crowdT(d);q.y+=hop(t,w,.40f,.55f);}
    if(!q.on)continue;F w=crowdT(d);for(int i=0;i<N;i++){F u=i/(N-1.f),a;if(hero)a=HERO(t,i);else{a=1.5707963f*s5(w+.17f*(1-u),w+.17f*(1-u)+.22f,t);a+=(1-eo(2.42f+.03f*d,2.42f+.03f*d+.6f,t,3.f))*(1.7f*u);}
      int o=id(k,c,r)*N+i;CO[o]=cosf(a);SI[o]=sinf(a);}}
   waveR[k]=t<3.f?-1.f:-11.f*logf(max(1e-4f,1-(t-3.f)/.72f));}}
struct Hit{F t;V n;int m;V p;};
static bool inst(int k,int c,int r,const V&o,const V&d,F&best,Hit*h){const In&q=IN[id(k,c,r)];if(!q.on)return false;
  V p={o.x-q.x,o.y-q.y,o.z-q.z};F A=d.x*d.x+d.z*d.z,B=p.x*d.x+p.z*d.z,C=p.x*p.x+p.z*p.z-BR*BR;F t0=1e-4f,t1=best;if(A>1e-9f){F D=B*B-A*C;if(D<=0)return false;D=sqrtf(D);t0=max(t0,(-B-D)/A);t1=min(t1,(-B+D)/A);}else if(C>0)return false;
  F iy=1/(fabsf(d.y)<1e-7f?1e-7f:d.y);F a=(0-p.y)*iy,b=(TOPY-p.y)*iy;if(a>b)swap(a,b);t0=max(t0,a);t1=min(t1,b);if(t0>=t1)return false;
  F ya=p.y+d.y*t0,yb=p.y+d.y*t1;int i0=(int)cl(floorf(ya/P),0,N-1),i1=(int)cl(floorf(yb/P),0,N-1),st=d.y>=0?1:-1;if((i1-i0)*st<0)i1=i0;
  int o0=id(k,c,r)*N;
  for(int i=i0;;i+=st){const Sl&s=sl[i];if(s.n){F co=CO[o0+i],si=SI[o0+i];F px=co*p.x+si*p.z,pz=-si*p.x+co*p.z,dx=co*d.x+si*d.z,dz=-si*d.x+co*d.z;F ix=1/(fabsf(dx)<1e-8f?1e-8f:dx),iz=1/(fabsf(dz)<1e-8f?1e-8f:dz);F y0=i*P,y1=y0+TH;
      F ty0=(y0-p.y)*iy,ty1=(y1-p.y)*iy;if(ty0>ty1)swap(ty0,ty1);F tz0=(-s.z-pz)*iz,tz1=(s.z-pz)*iz;if(tz0>tz1)swap(tz0,tz1);F lo=max(max(ty0,tz0),1e-4f),hi=min(min(ty1,tz1),t1);
      if(lo<hi){F bt=1e9;int bj=-1;F bx=0;for(int j=0;j<s.n;j++){F tx0=(s.x0[j]-px)*ix,tx1=(s.x1[j]-px)*ix;if(tx0>tx1)swap(tx0,tx1);F l=max(lo,tx0);if(l<min(hi,tx1)&&l<bt){bt=l;bj=j;bx=tx0;}}
        if(bj>=0){if(!h){best=bt;return true;}best=bt;h->t=bt;if(bt==ty0){h->n={0,d.y>0?-1.f:1.f,0};h->m=3;}else if(bt==bx){F s_=dx>0?-1:1;h->n={s_*co,0,s_*si};h->m=2;}else{F s_=dz>0?-1:1;h->n={-s_*si,0,s_*co};h->m=1;}
          // soft bevel: bend the normal near the layer's top and bottom edge
          if(h->m<3){F v=(p.y+d.y*bt-y0)/TH;F e=v<.14f?-(1-v/.14f):v>.86f?(v-.86f)/.14f:0;h->n=norm(h->n+V(0,e*.8f,0));}return true;}}}
    if(i==i1)break;}
  return false;}
static bool trace(int k,const V&o,const V&d,F tmax,Hit*h){F best=tmax;bool hit=false;
  if(!field){if(inst(k,HC,0,o,d,best,h)){hit=true;if(!h)return true;}}
  else{ // rows are z-slabs; inside each, cells along x
    F y0=.0f,y1=TOPY+.75f;F ta=1e-4f,tb=best;if(fabsf(d.y)>1e-7f){F a=(y0-o.y)/d.y,b=(y1-o.y)/d.y;if(a>b)swap(a,b);ta=max(ta,a);tb=min(tb,b);}else if(o.y<y0||o.y>y1)tb=-1;
    if(ta<tb){F rs=SP*.98f;F za=(o.z+d.z*ta)/rs+.5f,zb=(o.z+d.z*tb)/rs+.5f;int r0=(int)floorf(cl(za,-1,CZ)),r1=(int)floorf(cl(zb,-1,CZ));int st=r1>=r0?1:-1;
      for(int r=r0;;r+=st){if(r>=0&&r<CZ){F s0=ta,s1=min(tb,best);if(fabsf(d.z)>1e-7f){F a=((r-.5f)*rs-o.z)/d.z,b=((r+.5f)*rs-o.z)/d.z;if(a>b)swap(a,b);s0=max(s0,a);s1=min(s1,b);}
          if(s0<s1){F of=((r&1)?.5f:0)-HC-.5f;F xa=(o.x+d.x*s0)/SP-of,xb=(o.x+d.x*s1)/SP-of;int c0=(int)floorf(cl(xa,-1,CX)),c1=(int)floorf(cl(xb,-1,CX)),sx=c1>=c0?1:-1;
            for(int c=c0;;c+=sx){if(c>=0&&c<CX&&inst(k,c,r,o,d,best,h)){hit=true;if(!h)return true;break;}if(c==c1)break;}}
          if(hit)break;}
        if(r==r1)break;}}}
  if(d.y<-1e-6f){F t=-o.y/d.y;if(t>1e-4f&&t<best){if(!h)return true;h->t=t;h->n={0,1,0};h->m=0;hit=true;}}
  if(hit&&h)h->p=o+d*h->t;return hit;}
// ---------- light and colour
static V BG0(1.f,.36f,.23f),BG1(.085f,.13f,.80f);static V bgc;static F warm;
static V LD=norm(V(-.62f,1.05f,-.72f));static V LC(1.55f,1.50f,1.44f);
static V env(V d,bool spec){F u=cl(d.y*.5f+.5f);V c=mix(bgc,V(.62f),.45f)*(.42f+.30f*u);c=c+V(.42f)*ss(.2f,1.f,d.y);
  if(spec){F s=ss(.62f,.72f,d.x)*ss(-.25f,.0f,d.y)*(1-ss(.72f,.85f,d.y))*ss(-.75f,-.55f,-fabsf(d.z));c=c+V(3.f)*s;F q=dot(d,LD);c=c+V(5.f)*ss(.955f,.975f,q);F st=ss(-.95f,-.85f,d.x)*(1-ss(-.62f,-.55f,d.x))*ss(-.1f,.1f,d.y);c=c+V(1.6f)*st;}return c;}
static V alb(const Hit&h,int k){switch(h.m){case 1:return V(.045f,.075f,.86f);case 2:return V(.98f,.16f,.045f);case 3:return V(.92f,.90f,.88f);}
  F d=hypotf(h.p.x,h.p.z);F w=ss(waveR[k]+1.5f,waveR[k]-2.5f,d);return mix(BG0,BG1,w)*.93f;}
static V hemi(V n,R&r){F a=6.2831853f*r(),z=2*r()-1,q=sqrtf(max(0.f,1-z*z));return norm(n+V(q*cosf(a),q*sinf(a),z)*.999f);}
static F HEROW(int k,const V&p,F t);
static V direct(const Hit&h,V p,int k,R&r){F a=6.2831853f*r(),q=.17f*sqrtf(r());V t=norm(cross(LD,V(0,1,.1f))),b=cross(LD,t);V l=norm(LD+t*(q*cosf(a))+b*(q*sinf(a)));F c=dot(h.n,l);if(c<=0||trace(k,p,l,1e9,nullptr))return V(0);return LC*c;}
static V shade(Hit h,V d,int k,R&r,int dep){V tp(1),L(0);
  for(int b=0;b<dep;b++){V a=alb(h,k);V p=h.p+h.n*2e-3f;L=L+tp*a*direct(h,p,k,r);tp=tp*a;V nd=hemi(h.n,r);Hit g;if(!trace(k,p,nd,60.f,&g)){L=L+tp*env(nd,false);return L;}h=g;d=nd;}
  return L+tp*bgc*.35f;}
int main(int ac,char**av){build();int W=atoi(av[1]),Hh=atoi(av[2]),SPP=atoi(av[3]);for(int fi=5;fi<ac;fi++){int fr=atoi(av[fi]);F t=fr/60.f;pose(t,.5f/60);field=t>2.40f;
  warm=.0f;F w=s5(1.6f,2.0f,t);F w2=s5(2.42f,2.9f,t),w3=s5(3.05f,3.75f,t);F bk=w*(1-w2)+w3;bgc=mix(BG0,BG1,cl(bk));
  if(t<2.45f)for(int k=0;k<K;k++)waveR[k]=w>0?-3.f+34.f*w+110.f*powf(w,8.f):-9.f;else if(t<3.f)for(int k=0;k<K;k++)waveR[k]=-3.f+34.f*(1-w2);
  // camera
  F a=s5(-.25f,1.02f,t),b=s5(2.38f,3.08f,t),dr=t;
  F fov=27.f-13.f*b,kf=tanf(13.5f*.0174533f)/tanf(fov*.5f*.0174533f);F yaw=(1-a)*(-1.05f)+.035f*sinf(1.3f*(t-1.f))*a*(1-b),pit=(1-a)*.60f+a*(.075f+.0f)+b*.20f,dist=(1-a)*3.6f+a*(8.9f-.25f*(t-1.f)*(t>1&&t<2.4f?1:0))+b*8.4f-(t>3.f?.35f*eo(3.f,5.f,t,2.f):0);
  dist*=kf;F shk=(t>2.f?expf(-(t-2.f)*16)*sinf((t-2.f)*90)*.028f:0)+(t>1.f?expf(-(t-1.f)*18)*sinf((t-1.f)*90)*.012f:0);
  V tg={0,(1-a)*2.05f+a*1.52f-b*.22f+shk,0};V fw=norm(V(sinf(yaw)*cosf(pit),-sinf(pit),cosf(yaw)*cosf(pit)));V eye=tg-fw*dist;V rt=norm(cross(V(0,1,0),fw)),up=cross(fw,rt);F fv=tanf(.5f*fov*.0174533f);
  F foc=dist,ap=.028f*(1-a)+.03f*b;
  vector<F> out((size_t)W*Hh*9);atomic<int> row{0};auto work=[&]{int y;while((y=row++)<Hh)for(int x=0;x<W;x++){V C(0),A(0),Nn(0);R r{H(x*1973u+y*9277u+fr*26699u+7u)};F jx=r(),jy=r();int kk=r.s>>7;
      for(int s=0;s<SPP;s++){F ux=fmodf(jx+s*.7548777f,1),uy=fmodf(jy+s*.5698403f,1);int k=(s*K/SPP+kk)%K;V d=norm(fw+rt*((2*(x+ux)/W-1)*fv*W/Hh)+up*((1-2*(y+uy)/Hh)*fv));V o=eye;
        if(ap>.001f){F q=ap*sqrtf(r()),an=6.2831853f*r();V fp=eye+d*(foc/dot(d,fw));o=eye+rt*(q*cosf(an))+up*(q*sinf(an));d=norm(fp-o);}
        Hit h;if(!trace(k,o,d,200.f,&h)){V c=bgc*1.35f;C=C+c;A=A+V(1);continue;}
        V al=alb(h,k);V c=shade(h,d,k,r,2);F cs=cl(-dot(h.n,d)),fz=(h.m==0?.02f:.045f)+(h.m==0?.35f:.95f)*powf(1-cs,5.f);
        if(h.m||cs<.6f){V m=d-h.n*(2*dot(h.n,d));F ro=h.m?.015f:.05f;m=norm(m+V(r()-.5f,r()-.5f,r()-.5f)*ro);if(m.y<0&&h.m==0)m.y=-m.y;Hit g;V rc;if(trace(k,h.p+h.n*2e-3f,m,40.f,&g)){V a2=alb(g,k);rc=a2*(direct(g,g.p+g.n*2e-3f,k,r)+env(g.n,false)*.55f);}else rc=env(m,h.m!=0);c=c*(1-fz)+rc*fz;}
        F fg=h.m==0||field?1-expf(-powf(max(0.f,h.t-(dist+(h.m==0?0.f:4.f)))*(h.m==0?.050f:.015f),1.6f)):0;c=mix(c,bgc*1.35f,fg);al=mix(al,V(1),fg);
        F lm=max(c.x,max(c.y,c.z));if(lm>6)c=c*(6/lm);C=C+c;A=A+al;Nn=Nn+h.n;}
      F q=1.f/SPP;F*p=&out[((size_t)y*W+x)*9];p[0]=C.x*q;p[1]=C.y*q;p[2]=C.z*q;p[3]=A.x*q;p[4]=A.y*q;p[5]=A.z*q;p[6]=Nn.x*q;p[7]=Nn.y*q;p[8]=Nn.z*q;}};
  vector<thread> th;for(int i=0;i<4;i++)th.emplace_back(work);for(auto&q:th)q.join();
  char fn[300];snprintf(fn,300,"%s/%04d.tmp",av[4],fr);FILE*f=fopen(fn,"wb");fwrite(out.data(),4,out.size(),f);fclose(f);char f2[300];snprintf(f2,300,"%s/%04d.raw",av[4],fr);rename(fn,f2);}
}
