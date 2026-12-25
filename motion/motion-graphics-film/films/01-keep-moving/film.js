const W=1920,H=1080,BLUE='#2130EA',PINK='#FFC4DD',RED='#FF4B2B';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k;
const seg=(t,a,b)=>cl((t-a)/(b-a));
function bez(x1,y1,x2,y2){const f=(a,b,u)=>3*a*u*(1-u)**2+3*b*u*u*(1-u)+u**3;
 return x=>{if(x<=0)return 0;if(x>=1)return 1;let l=0,h=1;for(let i=0;i<24;i++){const m=(l+h)/2;f(x1,x2,m)<x?l=m:h=m}return f(y1,y2,(l+h)/2)}}
const out=bez(.16,1,.3,1),io=bez(.77,0,.175,1),inn=x=>x**2.6;
// damped spring settle used only after a landing (value -> 0)
const ring=(t,t0,amp,f=5,d=11)=>t<t0?0:amp*Math.exp(-d*(t-t0))*Math.cos(2*Math.PI*f*(t-t0));
const kick=(t,t0,a,d=9)=>t<t0?0:a*Math.exp(-d*(t-t0));
// a sweep: tiny anticipation, fast travel, lands on the beat, small overshoot
const sweep=(t,land)=>{const a=land-.27;if(t<a)return -.0*0;const k=io(seg(t,a,land+.03));
 return k+(t>land?.045*Math.exp(-13*(t-land))*Math.sin(2*Math.PI*4*(t-land)):0)};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),rgb=c=>`rgb(${c.map(Math.round)})`;
const RAMP=[[0,hex('#8E0F45')],[.3,hex('#D42440')],[.56,hex(RED)],[.79,hex(PINK)],[1,hex('#FFE6F0')]];
const shade=l=>{l=cl(l);for(let i=1;i<RAMP.length;i++)if(l<=RAMP[i][0]){const[a,b]=[RAMP[i-1],RAMP[i]];return mix(a[1],b[1],(l-a[0])/(b[0]-a[0]))}};
const L=(()=>{const v=[-.3,-.62,-.9],n=Math.hypot(...v);return v.map(x=>x/n)})();
const rot=([x,y,z],[p,w,r])=>{let c=Math.cos(r),s=Math.sin(r);[x,y]=[x*c-y*s,x*s+y*c];c=Math.cos(w);s=Math.sin(w);[x,z]=[x*c+z*s,-x*s+z*c];c=Math.cos(p);s=Math.sin(p);[y,z]=[y*c-z*s,y*s+z*c];return[x,y,z]};
const F=2600,FACES=[[[0,0,-1],[0,1,2,3]],[[0,0,1],[5,4,7,6]],[[-1,0,0],[4,0,3,7]],[[1,0,0],[1,5,6,2]],[[0,-1,0],[4,5,1,0]],[[0,1,0],[3,2,6,7]]];
let c,DOT;
// box: centre (screen offset), half extents, chain of rotations, round = stroke width
function box(o,cen,hf,rots,round){const[hx,hy,hz]=hf;
 const V=[[-hx,-hy,-hz],[hx,-hy,-hz],[hx,hy,-hz],[-hx,hy,-hz],[-hx,-hy,hz],[hx,-hy,hz],[hx,hy,hz],[-hx,hy,hz]]
  .map(v=>rots.reduce(rot,v)).map(v=>v.map((x,i)=>x+cen[i]));
 const P=V.map(([x,y,z])=>{const s=F/(F+z);return[o[0]+x*s,o[1]+y*s]});
 const fs=FACES.map(([n,q])=>{const m=rots.reduce(rot,n),g=q.reduce((a,i)=>a.map((v,j)=>v+V[i][j]/4),[0,0,0]);
  return{m,q,vis:m[0]*g[0]+m[1]*g[1]+m[2]*(g[2]+F),l:m[0]*L[0]+m[1]*L[1]+m[2]*L[2],z:g[2]}}).filter(f=>f.vis<0).sort((a,b)=>b.z-a.z);
 for(const f of fs){const col=rgb(shade(f.l*1.0));c.beginPath();f.q.forEach((i,k)=>k?c.lineTo(...P[i]):c.moveTo(...P[i]));c.closePath();
  c.fillStyle=c.strokeStyle=col;c.lineJoin=c.lineCap='round';c.lineWidth=Math.max(round,1.2);c.fill();c.stroke()}}
const disc=(x,y,r,col,sx=1,sy=1)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,Math.max(0,r*sx),Math.max(0,r*sy),0,0,7);c.fill()};
const font=s=>{c.font=`700 ${s}px Bri`;c.letterSpacing=`${-.035*s}px`};
// ---------- layout
const S=250,X0=1110,Y0=800,TX=120,TS=236,BL=Y0+34; // cube half, dot home, text
const WORDS=[['point',.0],['line',1],['plane',1.5],['solid',2]];
function words(t,col='#fff'){ if(t>2.65)return; font(TS);c.fillStyle=col;
 const exit=io(seg(t,2.3,2.58)),lh=TS*.95;
 const line=(s,base,k,ex)=>{ // k: 1 below mask, 0 rest, -1 above
  c.save();c.beginPath();c.rect(0,base-TS*.86,W,TS*1.13);c.clip();c.fillText(s,TX,base+(k-ex)*TS*1.15);c.restore()};
 line('Move a',BL-lh,1-out(seg(t,-.4,.1)),io(seg(t,2.3,2.55)));
 WORDS.forEach(([w,at],i)=>{const en=i?out(seg(t,at-.2,at+.2)):out(seg(t,-.3,.24));
  const nx=WORDS[i+1];const ex=nx?out(seg(t,nx[1]-.2,nx[1]+.2)):io(seg(t,2.35,2.6));
  if(en>0&&ex<1)line(w,BL,1-en,ex)})}
function solid(t){
 // point falls out of the lens and lands on beat 1
 const k=io(seg(t,-.28,.5)),r=t<.5?Math.exp(lerp(Math.log(1150),Math.log(46),k)):46;
 const gx=sweep(t,1),gy=sweep(t,1.5),gz=sweep(t,2);
 if(t<.73){DOT=[lerp(1230,X0,k),lerp(470,Y0,k),r];const sq=ring(t,.5,.3,4.5,10);const ant=io(seg(t,.62,.73))*14;
  disc(lerp(1230,X0,k)-ant,lerp(470,Y0,k),r,PINK,1+sq,1-sq);return}
 const th=lerp(lerp(92,64,cl(gx)),lerp(26,5,cl(gz)),cl(gy));
 const hx=S*gx,hy=S*gy,hz=S*gz;
 const turn=io(seg(t,1.68,2.06)),drift=Math.max(0,t-2)*.35;
 const go=io(seg(t,2.18,2.6)),sc=lerp(1,.26,go);
 const cx=X0-14*(1-cl(gx*2))+hx,cy=Y0-hy;
 const o=[lerp(lerp(cx,X0+S,turn),960,go),lerp(lerp(cy,Y0-S-10,turn),540,go)];
 const b=1+kick(t,1.5,.0)+ring(t,2,.05,4,10);
 const rots=[[-.0,0,0],[lerp(0,.5,turn)+go*.9,lerp(0,-.66,turn)-drift*(1-go)-go*1.8,0]];
 const a=go*R1; // slides out to the ring's first station
 box([o[0],o[1]],[a*Math.cos(-Math.PI/2)*1,-go*R1*Math.cos(.8),-go*R1*Math.sin(.8)],[hx*sc*b,hy*sc*b,Math.max(.01,hz*sc*b)],rots,th);
 // leading edge glows red while it is travelling: this is the thing being moved
 const live=(land)=>seg(t,land-.24,land-.14)*(1-seg(t,land-.02,land+.12));
 c.save();c.lineCap='round';c.strokeStyle=RED;c.lineWidth=th;
 if(live(1)>0){c.globalAlpha=live(1);disc(cx+hx,cy,th/2+.5,RED)}
 if(live(1.5)>0){c.globalAlpha=live(1.5);c.beginPath();c.moveTo(cx-hx,cy-hy);c.lineTo(cx+hx,cy-hy);c.stroke()}
 c.restore()}
const R1=360,RY=250,N=26;
function rings(t){
 const sw=io(seg(t,2.5,3.0)),burst=out(seg(t,2.95,3.5)),im=inn(seg(t,3.2,3.5));
 const spin=(t-2.5)*.9+burst*.5+im*2.2,list=[];
 const RS=[[R1,N,65,0],[620,38,72,1],[905,50,84,-1],[175,12,40,-1]];
 RS.forEach(([R,n,h,d],ri)=>{const g=ri?burst:1;if(g<=0)return;
  const rr=lerp(ri?R1:R1,R,g)*(1-im),tilt=[lerp(.8,[.62,.5,.4,.9][ri],burst),lerp(0,[.0,.22,-.2,-.5][ri],burst),0];
  for(let i=0;i<n;i++){const u=i/n;let vis=ri?g:out(cl((sw-u)*9+(i==0?1:0)));if(vis<=.01)continue;
   const a=-Math.PI/2+u*2*Math.PI+spin*(d||1)*(ri?.8:1)*seg(t,2.6,3.1);
   const cen=rot([Math.cos(a)*rr,Math.sin(a)*rr,0],tilt);
   const tw=u*Math.PI*2+(t-2.6)*2.2;
   list.push({cen,h:h*vis*lerp(1,.35,im),rots:[[1.4,-2.46,0],[0,0,a+Math.PI/2],[tw,tw*.5,0]],z:cen[2]})}});
 list.sort((a,b)=>b.z-a.z);const p=1+kick(t,3,.07,7);
 for(const q of list)box([960,540],q.cen.map(v=>v*p),[q.h,q.h,q.h],q.rots,3);
 if(im>.5)disc(960,540,70*seg(im,.5,1),PINK)}
// ---------- end card
const ES=244,EB=620;let E=null;
function measure(){font(ES);const full=c.measureText('Keep moving').width,kw=c.measureText('Keep').width,sp=c.measureText('Keep ').width,mw=c.measureText('moving').width,r=29;
 const x=(W-(full+14+2*r))/2;E={x,r,mx:x+sp,k:x+kw*.62,m:x+sp+mw*.40,dot:x+full+14+r}}
function end(t){if(!E)measure();
 const g=out(seg(t,3.47,3.86));
 disc(960,540,lerp(70,1500,g),PINK);
 const push=1+.025*seg(t,3.6,5);c.save();c.translate(960,540);c.scale(push,push);c.translate(-960,-540);
 const top=EB-ES*.53,HIT=[3.75,4,4.25],r=E.r;
 const dip=t0=>t<t0?0:26*Math.exp(-11*(t-t0))*Math.sin(cl((t-t0)*26,0,Math.PI/2))*Math.cos(2*Math.PI*2.6*(t-t0));
 font(ES);c.fillStyle=BLUE;
 const w=(s,x,at,h)=>{const k=out(seg(t,at,at+.32));if(k<=0)return;c.save();c.beginPath();c.rect(0,EB-ES*.95,W,ES*1.3);c.clip();c.fillText(s,x,EB+(1-k)*ES*1.2+dip(h));c.restore()};
 w('Keep',E.x,3.5,3.75);w('moving',E.mx,3.6,4);
 // the ball: centre -> Keep -> moving -> full stop
 const P=[[3.5,960,540],[3.75,E.k,top-r],[4,E.m,top-r],[4.25,E.dot,EB-r]],hop=[235,170,150];let x,y,sx=0;
 if(t<4.25){const i=t<3.75?0:t<4?1:2,a=P[i],b=P[i+1],u=seg(t,a[0],b[0]);x=lerp(a[1],b[1],u);y=lerp(a[2],b[2],i==0?u:u)-4*hop[i]*u*(1-u);
  const v=Math.abs(2*u-1);sx=-.13*v*(i||u>.5?1:0);HIT.forEach(h=>sx+=.34*Math.exp(-(((t-h)/.022)**2)))}
 else{const q=t-4.25,T1=.25,T2=.13;x=E.dot;y=EB-r;
  if(q<T1)y-=4*46*(q/T1)*(1-q/T1);else if(q<T1+T2){const u=(q-T1)/T2;y-=4*11*u*(1-u)}
  sx=.34*Math.exp(-((q/.022)**2))+.16*Math.exp(-(((q-T1)/.02)**2))}
 const rr=lerp(60,r,out(seg(t,3.5,3.7)));
 disc(x,y+rr*Math.max(0,sx),rr,RED,1+sx,1-sx);c.restore()}
function draw(t){c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.fillStyle=BLUE;c.fillRect(0,0,W,H);
 const z=1+kick(t,.5,.012)+kick(t,1,.018)+kick(t,1.5,.022)+kick(t,2,.035)+kick(t,3,.03);
 c.save();c.translate(960,540);c.scale(z,z);c.translate(-960,-540);
 if(t<3.5){if(t<2.6)solid(t);else rings(t);
  words(t);if(t<.5){c.save();c.beginPath();c.arc(...DOT,0,7);c.clip();words(t,BLUE);c.restore()}}
 else end(t);c.restore()}
window.init=async()=>{const f=new FontFace('Bri','url(font.ttf)');await f.load();document.fonts.add(f);
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;c=cv.getContext('2d',{willReadFrequently:true});window.cv=cv};
// 180 degree shutter, averaged in linear 16-bit sums
window.frame=(i,n)=>{const acc=new Uint16Array(W*H*4);for(let s=0;s<n;s++){draw((i+(n>1?.5*s/n:0))/60+1e-6);const d=c.getImageData(0,0,W,H).data;for(let k=0;k<d.length;k++)acc[k]+=d[k]}
 const im=c.createImageData(W,H);for(let k=0;k<acc.length;k++)im.data[k]=acc[k]/n+.5;c.setTransform(1,0,0,1,0,0);c.putImageData(im,0,0);return cv.toDataURL('image/png').slice(22)};
