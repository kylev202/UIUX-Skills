// One set of 3D models, two ways to make a picture of them: lit like a photo, or drawn flat with real lines.
const Obj=(()=>{
const HEAD=`#version 300 es
precision highp float;precision highp int;uniform vec2 R;uniform float A,Z;uniform int K,M,Q;uniform vec3 C1,C2,C3;
`;
const GEO=`
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float slab(vec3 p,vec2 b,float r,float h,float e){vec2 q=abs(p.xy)-b+r;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-r;vec2 w=vec2(d,abs(p.z)-h)+e;return min(max(w.x,w.y),0.)+length(max(w,0.))-e;}
float cyl(vec3 p,float r,float h,float e){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-r;}
float tor(vec3 p,float r,float t){return length(vec2(length(p.xy)-r,p.z))-t;}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
vec2 U(vec2 a,float d,float m){return d<a.x?vec2(d,m):a;}
float prism(vec3 p,float w,float h,float z){p.x=abs(p.x);vec2 n=normalize(vec2(h,w));return max(max(dot(p.xy-vec2(0.,h),n),-p.y),abs(p.z)-z);}
vec2 pencil(vec3 p,vec3 a,vec3 d,float m){float t=dot(p-a,d);float r=length(p-a-d*t);float w=.105*(1.-clamp((t-1.02)/.3,0.,1.));float s=max((r-w)*.85,max(-t,t-1.32));return vec2(s,t>1.22?m:t>1.02?6.:m);}
// 1-3 palette, 4 lit window, 5 mirror, 6 wood, 7 phone screen, 8 lamp, 9 coffee, 10 steel, 11 flower centre, 12 black glass, 13 leaf
bool noflag=false;
vec2 map(vec3 p){p.xz=rot(A)*p.xz;vec2 r=vec2(1e3,0.);
 if(K==0){ // cup of coffee, saucer, spoon
  float sr=length(p.xz);float s=max(abs(p.y-.06-.1*smoothstep(.5,1.15,sr))-.03,sr-1.12);r=U(r,s*.8-.012,2.);
  float y=p.y-.12;float w=.36+.36*sqrt(clamp(y/.92,0.,1.));float o=max((sr-w)*.72,max(-y,y-.92));float i=max((sr-w+.06)*.72,-(y-.08));float c=max(o,-i)-.014;
  vec3 h=p-vec3(.74,.64,0.);h.y*=.92;r=U(r,smin(c,max(tor(h,.25,.062),-(sr-w+.02)),.06)*.95,1.);
  r=U(r,max(sr-w+.04,abs(y-.80)-.012)*.8,9.);
  vec3 q=p-vec3(-.18,.17,.88);q.xz=rot(-.22)*q.xz;float sp=cap(q,vec3(-.38,.0,0.),vec3(.42,.06,0.),.024);q.x+=.5;r=U(r,min(sp,(length(q*vec3(.62,2.6,1.))-.11)*.45),10.);}
 else if(K==1){ // vase of flowers
  float sr=length(p.xz);float y=p.y;float w=.27+.4*sin(clamp(y,0.,1.45)*2.1+.2);w=max(w,.215)+.13*smoothstep(1.18,1.5,y);
  float o=max((sr-w)*.62,max(-y,y-1.45));float i=max((sr-w+.055)*.62,-(y-.2));r=U(r,max(o,-i)-.014,1.);
  for(int k=0;k<5;k++){float f=float(k),a=f*2.51+.5;float l=k==0?.05:.5;vec3 e=vec3(sin(a)*l,2.02+.42*fract(f*.618+.72),cos(a)*l);r=U(r,cap(p,vec3(0.,.8,0.),e,.022),13.);
   vec3 n=normalize(vec3(sin(a)*l*.9,.55,cos(a)*l*.9+.75));vec3 q=p-e;float t=dot(q,n);vec3 s=q-n*t;vec3 u=normalize(cross(n,vec3(0.,1.,.01)));float pa=atan(dot(s,cross(n,u)),dot(s,u));float rr=length(s);
   r=U(r,max(rr-(.25+.055*cos(pa*6.)),abs(t-rr*.22)-.03)*.6-.01,2.);r=U(r,length(q-n*.05)-.095,11.);}
  vec3 q=p-vec3(.38,1.62,.2);q.xy=rot(-.75)*q.xy;r=U(r,(length(q*vec3(1.,2.3,4.5))-.3)*.24,13.);q=p-vec3(-.4,1.66,.12);q.xy=rot(.8)*q.xy;r=U(r,(length(q*vec3(1.,2.3,4.5))-.28)*.24,13.);}
 else if(K==2){ // mirror, bottle, lipstick
  vec3 q=p-vec3(-.12,1.38,0.);q.yz=rot(-.1)*q.yz;r=U(r,tor(q,.8,.075),1.);r=U(r,max(length(q.xy)-.78,abs(q.z)-.02)-.004,5.);
  r=U(r,cap(p,vec3(-.12,.1,-.02),vec3(-.12,.56,-.04),.06),1.);r=U(r,cyl(p-vec3(-.12,.06,0.),.5,.06,.05),1.);
  r=U(r,box(p-vec3(.78,.27,.3),vec3(.23,.27,.13),.06),2.);r=U(r,cyl(p-vec3(.78,.58,.3),.07,.06,.01),10.);r=U(r,cyl(p-vec3(.78,.72,.3),.12,.1,.03),3.);
  r=U(r,cyl(p-vec3(.3,.14,.72),.09,.14,.015),3.);r=U(r,cyl(p-vec3(.3,.31,.72),.072,.05,.01),10.);r=U(r,max(cyl(p-vec3(.3,.42,.72),.058,.12,.02),dot(p-vec3(.3,.5,.72),normalize(vec3(.6,1.,0.))))*.9,1.);}
 else if(K==3){ // kettlebell
  float b=length((p-vec3(0.,.64,0.))*vec3(1.,1.03,1.))-.68;b=smin(b,cyl(p-vec3(0.,.1,0.),.44,.1,.03),.05);b=max(b,-p.y);
  vec3 q=p-vec3(0.,1.36,0.);float wd=.36-.07*clamp(q.y*2.,-1.,1.);vec2 g=abs(q.xy)-vec2(wd,.27)+.2;float h=length(vec2(length(max(g,0.))+min(max(g.x,g.y),0.)-.2,q.z))-.088;
  r=U(r,smin(b,h,.13)*.9,1.);r=U(r,max(length(p.xy-vec2(0.,.62))-.36,abs(p.z)-.61)*.9-.012,2.);}
 else if(K==4){ // house
  r=U(r,box(p-vec3(0.,.56,0.),vec3(.86,.52,.62),.0),2.);r=U(r,prism(p-vec3(0.,1.06,0.),.88,.66,.62),2.);
  vec3 q=p-vec3(0.,1.02,0.);float rf=prism(q,1.12,.8,.76);r=U(r,max(rf,-prism(q-vec3(0.,-.1,0.),1.12,.8,2.))*.95-.008,1.);
  r=U(r,box(p-vec3(.46,1.6,-.24),vec3(.13,.34,.13),.01),2.);r=U(r,box(p-vec3(.46,1.93,-.24),vec3(.17,.045,.17),.01),3.);
  r=U(r,box(p-vec3(-.34,.4,.62),vec3(.2,.38,.035),.01),1.);r=U(r,length(p-vec3(-.22,.4,.675))-.03,11.);r=U(r,box(p-vec3(-.34,.04,.82),vec3(.3,.04,.2),.01),3.);
  r=U(r,box(p-vec3(.38,.64,.62),vec3(.27,.24,.03),.01),1.);r=U(r,box(p-vec3(.38,.64,.63),vec3(.21,.18,.03),.005),4.);
  r=U(r,box(p-vec3(.86,.64,0.),vec3(.03,.24,.27),.01),1.);r=U(r,box(p-vec3(.87,.64,0.),vec3(.03,.18,.21),.005),4.);
  r=U(r,max(length(p.xy-vec2(0.,1.34))-.13,abs(p.z-.6)-.035),4.);
  float g=min(length(p-vec3(.36,.13,.86))-.17,min(length(p-vec3(.62,.17,.84))-.2,length(p-vec3(.86,.12,.72))-.16));r=U(r,g,13.);r=U(r,box(p-vec3(0.,.02,.1),vec3(1.16,.02,1.),.015),14.);}
 else if(K==5){ // pot with pencils, brush, ruler
  float o=cyl(p-vec3(0.,.5,0.),.52,.5,.05);r=U(r,max(o,-cyl(p-vec3(0.,.66,0.),.45,.55,.02)),1.);
  vec2 d=pencil(p,vec3(.05,.4,.12),normalize(vec3(.27,1.,.12)),2.);r=U(r,d.x,d.y);d=pencil(p,vec3(-.1,.52,.12),normalize(vec3(-.27,1.,.1)),1.);r=U(r,d.x,d.y);d=pencil(p,vec3(.02,.72,-.06),normalize(vec3(-.02,1.,-.06)),3.);r=U(r,d.x,d.y);
  vec3 q=p-vec3(.2,1.2,-.24);q.xy=rot(.2)*q.xy;r=U(r,box(q,vec3(.13,.82,.025),.01),11.);
  q=p-vec3(-.3,1.2,-.2);q.xy=rot(-.22)*q.xy;r=U(r,cyl(q,.035,.62,.01),6.);r=U(r,cyl(q-vec3(0.,.64,0.),.055,.09,.01),10.);r=U(r,(length((q-vec3(0.,.84,0.))*vec3(2.2,1.,2.2))-.17)*.45,3.);
  r=U(r,box(p-vec3(.72,.1,.42),vec3(.2,.1,.13),.04),2.);}
 else if(K==6){ // phone on a little stand
  vec3 q=p-vec3(0.,1.24,0.);q.yz=rot(.14)*q.yz;r=U(r,slab(q,vec2(.62,1.2),.17,.075,.035),1.);r=U(r,slab(q-vec3(0.,0.,.075),vec2(.575,1.155),.13,.008,.004),7.);
  r=U(r,slab(q-vec3(.33,.86,-.09),vec2(.17,.25),.12,.03,.015),2.);r=U(r,min(length(q-vec3(.33,.97,-.1))-.085,length(q-vec3(.33,.75,-.1))-.085),12.);r=U(r,box(q-vec3(.63,.35,0.),vec3(.02,.17,.025),.01),10.);r=U(r,cyl(p-vec3(0.,.05,-.08),.62,.05,.04),2.);r=U(r,box(p-vec3(0.,.13,.12),vec3(.3,.07,.05),.03),2.);r=U(r,cap(p,vec3(0.,.1,-.42),vec3(0.,1.,-.1),.05),2.);}
 else if(K==7){ // tent, lantern, flag
  vec3 q=p-vec3(0.,.04,0.);float t=prism(q,1.12,1.5,.92)-.012;float in_=prism(q-vec3(0.,-.05,.14),1.05,1.41,.92);float slit=max(abs(q.x)-.5*(1.-q.y/1.28),-(q.z-.2));r=U(r,max(t,-max(in_,slit))*.9,1.);
  for(int k=-1;k<2;k+=2){float s=float(k);r=U(r,cap(p,vec3(s*.52,.06,.95),vec3(s*.06,1.2,.95),.05),2.);}
  r=U(r,box(p-vec3(0.,.025,.16),vec3(1.05,.025,1.02),.015),2.);if(!noflag){r=U(r,cap(p,vec3(0.,1.4,.93),vec3(0.,2.02,.93),.02),6.);
  vec3 f=p-vec3(.2,1.87,.93+.03*sin(p.x*12.));r=U(r,max(abs(f.z)-.012,max(abs(f.x)-.19,abs(f.y)-.13*(.5-f.x*2.6)))*.6,3.);}
  vec3 l=p-vec3(.72,.05,1.02);r=U(r,cyl(l-vec3(0.,.05,0.),.13,.05,.02),3.);r=U(r,cyl(l-vec3(0.,.2,0.),.09,.11,.03),8.);r=U(r,cyl(l-vec3(0.,.33,0.),.12,.035,.02),3.);r=U(r,tor(l-vec3(0.,.42,0.),.08,.014),3.);}
 else{ // blocks: cube, ball, cone, ring
  r=U(r,box(p-vec3(-.12,.5,-.1),vec3(.52,.5,.52),.05),1.);r=U(r,length(p-vec3(-.12,1.4,-.1))-.4,2.);
  vec3 q=p-vec3(.78,0.,.42);r=U(r,max(dot(vec2(length(q.xz),q.y-.86),normalize(vec2(.86,.36))),-q.y)-.012,3.);
  q=p-vec3(-.52,.3,.72);q.xz=rot(-.35)*q.xz;q.yz=rot(.12)*q.yz;r=U(r,tor(q,.215,.085),11.);}
 return r;}
// patterns printed on a surface
float reg(float m,vec3 p){p.xz=rot(A)*p.xz;
 if(K==0&&m==9.){float l=length(p.xz)+.018*sin(atan(p.z,p.x)*5.);return l>.545?15.:9.;}
 if(m==5.){vec3 q=p-vec3(-.12,1.38,0.);float d=q.x*.75+q.y*.66;return abs(d+.02)<.13||abs(d-.24)<.045?17.:5.;}
 if(K==1&&m==1.&&p.y<.44)return 2.;
 if(K==3&&m==2.){float l=length(p.xy-vec2(0.,.62));return l>.27?2.:1.;}
 if(K==4&&m==4.){if(p.z>.6&&p.y<1.1&&(abs(p.x-.38)<.022||abs(p.y-.64)<.022)||p.x>.86&&(abs(p.z)<.022||abs(p.y-.64)<.022))return 1.;}
 if(K==5&&m==1.&&p.y>.3&&p.y<.52)return 2.;
 if(K==5&&m==11.){vec3 q=p-vec3(.2,1.2,-.24);q.xy=rot(.2)*q.xy;if(q.x<-.03&&fract(q.y*9.)<.22)return 3.;}
 if(K==6&&m==7.){vec3 q=p-vec3(0.,1.24,0.);q.yz=rot(.14)*q.yz;vec2 z=q.xy;vec2 e=abs(z)-vec2(.53,1.11)+.1;if(length(max(e,0.))+min(max(e.x,e.y),0.)>.1)return 12.;
  if(abs(z.y-1.)<.035&&abs(z.x)<.13)return 12.;
  vec2 c=abs(z-vec2(0.,.42))-vec2(.44,.42)+.09;if(length(max(c,0.))<.09){if(length(z-vec2(.16,.56))<.12)return 11.;if(z.y<.2+.17*cos((z.x+.12)*6.5))return 3.;return 1.;}
  if(abs(z.y+.14)<.045&&z.x>-.43&&z.x<.2)return 3.;if(abs(z.y+.3)<.028&&z.x>-.43&&z.x<.4||abs(z.y+.41)<.028&&z.x>-.43&&z.x<.26)return 16.;
  vec2 b=abs(z-vec2(0.,-.76))-vec2(.44,.13)+.12;if(length(max(b,0.))<.12)return 1.;return 2.;}
 if(K==7&&m==1.&&p.y<.26&&p.y>.12)return 2.;
 return m;}
vec3 ink(float m){return m<1.5?C1:m<2.5?C2:m<3.5?C3:m<4.5?vec3(1.,.78,.36):m<5.5?mix(C2,vec3(.42,.62,.78),.72):m<6.5?vec3(.78,.55,.3):m<7.5?C2:m<8.5?vec3(1.,.7,.22):m<9.5?vec3(.13,.045,.018):m<10.5?vec3(.6,.62,.66):m<11.5?vec3(.98,.62,.1):m<12.5?vec3(.015,.016,.022):m<13.5?mix(vec3(.07,.27,.1),C1,.12):m<14.5?mix(vec3(.3,.5,.2),C2,.45):m<15.5?vec3(.5,.24,.09):m<16.5?mix(C2,C3,.28):vec3(1.);}
vec3 N(vec3 p){vec2 e=vec2(.0015,-.0015);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
float shd(vec3 o,vec3 d,float k){float r=1.,t=.03;noflag=true;for(int i=0;i<40;i++){float h=map(o+d*t).x;r=min(r,k*h/t);t+=clamp(h,.025,.2);if(r<.01||t>4.5)break;}noflag=false;r=clamp(r,0.,1.);return r*r*(3.-2.*r);}
const vec3 L=normalize(vec3(-.6,1.05,.62));
void cam(vec2 u,out vec3 ro,out vec3 rd){vec3 ta=vec3(0.,1.02*Z,0.),f=normalize(vec3(0.,-.27,-1.));ro=ta-f*7.*Z;vec3 s=vec3(1.,0.,0.),v=cross(s,f);rd=normalize(u.x*s+u.y*v+3.75*f);}
bool hitp(vec3 ro,vec3 rd,out float t,out float m){t=5.2*Z;vec2 h;for(int i=0;i<120;i++){vec3 p=ro+rd*t;h=map(p);if(h.x<.0012){m=h.y;return true;}if(p.y<-.02||t>10.*Z)break;t+=h.x;}return false;}
`;
// ---- lit
const LIT=HEAD+GEO+`out vec4 O;
float soft(vec3 d,vec2 c,vec2 s){vec2 q=abs(vec2(d.x,d.y)-c)-s;return smoothstep(.09,-.03,max(q.x,q.y))*step(-.35,d.z);}
vec3 env(vec3 d){vec3 c=mix(vec3(.2,.19,.2),vec3(.62,.66,.72),smoothstep(-.35,.9,d.y));c+=vec3(2.4,2.3,2.15)*soft(d,vec2(-.52,.5),vec2(.2,.3));c+=vec3(.9,1.,1.15)*soft(d,vec2(.74,.34),vec2(.06,.42));return c;}
vec3 studio(vec3 d){float y=d.y+.05*sin(d.x*4.);vec3 c=y>0.?mix(vec3(.1,.13,.22),vec3(.95,.98,1.05),smoothstep(.0,.62,y)):mix(vec3(.012,.014,.03),vec3(.55,.56,.64),smoothstep(0.,-.7,y));c+=2.2*soft(d,vec2(-.55,.3),vec2(.1,.5))+1.5*soft(d,vec2(.5,.2),vec2(.05,.6));c*=.72+.5*smoothstep(-.5,.6,sin(d.x*5.+1.));return c+C1*.12*smoothstep(.2,-.4,d.y);}
vec4 shot(vec2 u){vec3 ro,rd;cam(u,ro,rd);float t,m;if(hitp(ro,rd,t,m)){vec3 p=ro+rd*t,n=N(p);float g=reg(m,p);vec3 c=ink(g),rf=reflect(rd,n);
  float sh=shd(p+n*.012,L,7.),dif=max(dot(n,L),0.)*sh;float ao=0.;for(int i=1;i<4;i++){float h=.07*float(i*i)*.6;ao+=clamp(map(p+n*h).x/h,0.,1.);}ao=.25+.25*ao;
  float fr=.04+.96*pow(1.-max(dot(-rd,n),0.),5.);float occ=mix(1.,smoothstep(0.,.25,map(p+rf*.25).x),.75);
  vec3 col;
  if(M==1&&g!=4.&&g!=8.&&g!=7.&&m!=7.){ // polished metal, tinted a little so parts still read
   vec3 tint=g==9.?vec3(.32,.2,.14):g==12.?vec3(.15):mix(vec3(1.),c/max(max(c.r,max(c.g,c.b)),.12),(g==2.||g==5.||g==17.)?0.:(g==1.?.9:.5));
   col=1.35*studio(normalize(rf+vec3(0.,(p.y-.7)*.42,0.)))*tint*(.35+.65*occ);col+=tint*dif*.16+tint*.05;col=mix(col,vec3(1.1),fr*.35*occ);col*=.5+.5*ao;}
  else{
   vec3 amb=mix(mix(vec3(.36,.33,.32),C2*.5+.1,.35),vec3(.66,.7,.78),.5+.5*n.y);vec3 key=vec3(1.18,1.1,.98);
   col=c*(key*dif+amb*.8*ao+vec3(.22,.24,.28)*max(dot(n,normalize(vec3(.9,.25,.2))),0.)*ao);
   col+=c*c*.10*(1.-ao); // light bouncing inside corners
   float gl=g==5.||g==17.?.12:g==10.?.75:g==12.||m==7.?.16:g==9.||g==15.?.0:g==13.||g==14.||g==6.?.015:K==7||K==4?.02:.06;
   if(M==0){float gg=min(gl+fr*(gl<.01?.05:gl<.03?.15:.85),1.);col=mix(col,env(rf)*mix(vec3(1.),c,g==10.?0.:.12),gg*occ);}
   if(g==4.||g==8.)col=c*1.15;if(g==5.||g==17.)col=c*(.72+.3*clamp(p.y*.45,0.,1.));}
  col=col/(1.+.16*col);col=pow(clamp(col,0.,1.),vec3(.4545));return vec4(col,1.);}
 float tg=-ro.y/rd.y;if(rd.y<0.){vec3 p=ro+rd*tg;float s=1.-shd(p+vec3(0.,.006,0.),L,4.);float a1=1.-clamp(map(p+vec3(0.,.05,0.)).x/.16,0.,1.),a2=1.-clamp(map(p+vec3(0.,.2,0.)).x/.5,0.,1.);
  float a=clamp(s*.34+a1*.32+a2*.12,0.,.7)*smoothstep(1.,.74,length(u*vec2(1.,.9)));if(M==1)a*=.75;return vec4(pow(C3*.35,vec3(.4545))*(M==1?.2:1.),a);}
 return vec4(0.);}
void main(){vec4 a=vec4(0.);int n=Q==1?1:3;for(int i=0;i<n;i++)for(int j=0;j<n;j++){vec2 o=(vec2(float(i),float(j))+.5)/float(n)-.5;vec4 c=shot((gl_FragCoord.xy+o)/R*2.-1.);a+=vec4(c.rgb*c.a,c.a);}O=a/float(n*n);}`;
// ---- drawn, step 1: what is where (part, light, shine, distance / facing)
const MAP=HEAD+GEO+`layout(location=0) out vec4 O;layout(location=1) out vec4 P;
void main(){vec2 u=gl_FragCoord.xy/R*2.-1.;vec3 ro,rd;cam(u,ro,rd);float t,m;O=vec4(0.,0.,0.,1.);P=vec4(.5,.5,.5,0.);
 if(hitp(ro,rd,t,m)){vec3 p=ro+rd*t,n=N(p);float g=reg(m,p);float sh=smoothstep(.25,.6,shd(p+n*.02,L,14.));float d=dot(n,L);
  vec3 h=normalize(L-rd);O=vec4(g/32.,clamp(.5+.5*min(d,mix(-.12,1.,sh)),0.,1.),pow(max(dot(n,h),0.),60.)*sh,clamp((t/Z-4.6)/4.6,0.,.99));P=vec4(n*.5+.5,m/32.);}
 else if(rd.y<0.){vec3 p=ro+rd*(-ro.y/rd.y);float s=1.-shd(p+vec3(0.,.006,0.),L,18.);O.g=s*smoothstep(1.,.9,length(u));}}`;
// ---- drawn, step 2: colour and line
const DRAW=HEAD+GEO.slice(GEO.indexOf('vec3 ink'),GEO.indexOf('vec3 N('))+`uniform sampler2D T0,T1;out vec4 O;
float hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+1.),f.x),f.y);}
float line(vec2 q,float w){vec4 a=texture(T0,q),b=texture(T1,q);float e=0.;for(int i=0;i<12;i++){float t=float(i)*.5236;vec2 o=vec2(cos(t),sin(t))*w;vec4 c=texture(T0,q+o),d=texture(T1,q+o);
  float k=0.;if(abs(a.r-c.r)>.015)k=1.;else if(a.r>.01){if(abs(a.a-c.a)>.03)k=1.;if(dot(b.rgb-.5,d.rgb-.5)*4.<.62)k=1.;}e+=k;}return smoothstep(1.,5.,e);}
vec3 up(vec3 c){float l=dot(c,vec3(.3,.6,.1));return min(c*mix(2.1,1.06,smoothstep(0.,.5,l))+.012,1.);}
vec3 dn(vec3 c){float l=dot(c,vec3(.3,.6,.1));return mix(c*mix(.42,.62,l),C3,.16)*mix(vec3(1.),vec3(.96,.92,1.06),.8);}
vec4 pic(vec2 q){float px=1./R.x;vec2 p=q*R;
 if(M==3){q+=(vec2(ns(q*9.),ns(q*9.+7.))-.5)*.011;}
 vec4 a=texture(T0,q);float g=floor(a.r*32.+.5),l=a.g*2.-1.;vec4 c=vec4(0.);
 if(M==4){ // screen print: three flat inks
  if(g>0.){vec3 b=ink(g);c=vec4(l>.7?up(b):l>.12?b:dn(b),1.);if(g==4.||g==8.||g==9.||g==15.||g==5.||g==17.)c.rgb=b;if(a.b>.5&&g!=13.&&K!=6)c.rgb=mix(b,vec3(1.,.97,.88),.85);}else if(a.g>.5)c=vec4(C3*.6,.22);return c;}
 if(M==6){ // pixels: whole colours only, dark rim
  if(g>0.){vec3 b=g==12.?dn(C1):ink(g);c=vec4(l>.62?up(b):l>.1?b:dn(b),1.);if(g==4.||g==8.||g==9.||g==15.||g==5.||g==17.)c.rgb=b;if(a.b>.6&&K!=6)c.rgb=vec3(1.);}
  else{float n=0.;for(int i=0;i<4;i++){float t=float(i)*1.5708;n=max(n,step(.02,texture(T0,q+vec2(cos(t),sin(t))*px).r));}if(n>0.)c=vec4(vec3(.012,.01,.03),1.);}return c;}
 if(M==3){ // paint and brush pen: paint slips a little off the line
  vec4 s=texture(T0,q+vec2(-.007,.006));float h=floor(s.r*32.+.5),k=s.g*2.-1.;if(h>0.){vec3 b=ink(h);c=vec4(k>.12?b:dn(b),1.);if(h==4.||h==8.||h==5.||h==17.)c.rgb=b;c.rgb*=.95+.1*ns(q*vec2(120.,14.));if(s.b>.55)c.rgb=vec3(1.,.98,.92);}else if(s.g>.5)c=vec4(C3*.6,.16);
  float w=.0055*(.55+.9*ns(q*6.+3.));float e=line(q,w);return mix(c,vec4(C3*.55,1.),e);}
 if(M==5){ // drafting: white shapes, one even line, ruled shade
  float r=abs(fract((p.x+p.y)*74./R.x)-.5);float hat=smoothstep(.12,.05,r);if(g>0.){c=vec4(vec3(1.),1.);float dk=g==12.||g==9.||g==3.?1.:0.;if(g==2.||g==5.||g==16.)c.rgb=mix(vec3(1.),C1,.16);if(l<.12)c.rgb=mix(c.rgb,C3,hat*.75);if(dk>0.)c.rgb=mix(C1,C3,.35);if(g==4.||g==11.||g==8.)c.rgb=mix(vec3(1.),C1,.45);}else if(a.g>.5)c=vec4(C3,hat*.55);
  return mix(c,vec4(C3,1.),line(q,.0036));}
 // comic: heavy ink, dots in the half light
 if(g>0.){vec3 b=ink(g);if(g==2.)b=mix(b,vec3(1.),.6);vec2 f=fract(mat2(.707,-.707,.707,.707)*p*62./R.x)-.5;float s=clamp((.62-l)*.62,0.,.75);float dt=smoothstep(.05,-.05,length(f)-s*.8);vec3 k=dn(b);c=vec4(mix(b,k,dt),1.);if(l<-.05)c.rgb=mix(k,C3*.3,.55);if(g==4.||g==8.||g==11.)c.rgb=b;if(a.b>.45&&g!=13.)c.rgb=vec3(1.);if(g==17.)c.rgb=vec3(1.);}else if(a.g>.5)c=vec4(C3*.25,1.);
 return mix(c,vec4(C3*.2,1.),line(q,.0068));}
void main(){vec4 a=vec4(0.);int n=Q==1||M==6?1:2;for(int i=0;i<n;i++)for(int j=0;j<n;j++){vec2 o=(vec2(float(i),float(j))+.5)/float(n)-.5;vec4 c=pic((gl_FragCoord.xy+o)/R);a+=vec4(pow(clamp(c.rgb,0.,1.),vec3(.4545))*c.a,c.a);}O=a/float(n*n);}`;
let gl,cv,pr={},fb,tx=[],fs=0,cache={},dead=false;
function init(){if(dead)return false;cv=document.createElement('canvas');gl=cv.getContext('webgl2',{premultipliedAlpha:true,alpha:true,antialias:false,preserveDrawingBuffer:true});if(!gl){dead=true;return false}
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);return true}
const SRC={lit:LIT,map:MAP,draw:DRAW};
function prog(n){if(pr[n])return pr[n];const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(n,gl.getShaderInfoLog(o));return o};
 const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,'#version 300 es\nlayout(location=0) in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,SRC[n]));gl.linkProgram(p);const l={};for(const k of['R','A','Z','K','M','Q','C1','C2','C3','T0','T1'])l[k]=gl.getUniformLocation(p,k);return pr[n]={p,l}}
function target(s){if(!fb){fb=gl.createFramebuffer();tx=[gl.createTexture(),gl.createTexture()]}gl.bindFramebuffer(gl.FRAMEBUFFER,fb);if(fs!==s){fs=s;tx.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,s,s,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,t,0)})}gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1])}
const lin=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2));
const ZOOM=[.84,1.08,.95,.8,.93,.92,.98,.92,.86]; // so every object fills the same share of its picture
function run(n,k,cols,angle,size,mat,fast){const{p,l}=prog(n);gl.useProgram(p);gl.viewport(0,0,size,size);gl.uniform2f(l.R,size,size);gl.uniform1f(l.A,angle);gl.uniform1f(l.Z,ZOOM[k]);gl.uniform1i(l.K,k);gl.uniform1i(l.M,mat);gl.uniform1i(l.Q,fast?1:0);cols.forEach((c,i)=>gl.uniform3fv(l['C'+(i+1)],lin(c)));gl.uniform1i(l.T0,0);gl.uniform1i(l.T1,1);gl.drawArrays(gl.TRIANGLES,0,3)}
function draw(k,cols,angle,size,mat=0,fast=0){if(!gl&&!init())return null;if(cv.width!==size)cv.width=cv.height=size;
 if(mat>1){target(fast||mat==6?size:size*2);run('map',k,cols,angle,fs,mat,fast)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,size,size);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);run(mat>1?'draw':'lit',k,cols,angle,size,mat,fast);return cv}
// each look makes its picture its own way
const MAT={shiny:1,comic:2,handmade:3,retro:4,techy:5,pixel:6};
function paint(cv2,look,k,cols,angle,size,fast){const g=cv2.getContext('2d'),n=look=='pixel'?80:size;const s=draw(k,cols,angle,n,MAT[look]||0,fast);if(!s)return;if(cv2.width!==n)cv2.width=cv2.height=n;g.clearRect(0,0,n,n);g.drawImage(s,0,0)}
function still(k,cols,angle=.45,size=640,look=''){const L=MAT[look]?look:'';const id=[k,cols,angle,size,L].join();if(!cache[id]){const c=document.createElement('canvas');paint(c,L,k,cols,angle,size);cache[id]=c.toDataURL()}return cache[id]}
return{draw,paint,still}})();
