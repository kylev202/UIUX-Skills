const W=1920,H=1080,BT=60/144,TAU=Math.PI*2,R0=400;
const INK='#1A1326',CREAM='#FFF2DE',TOM='#FF4726',PINK='#FF9CC8',COB='#2A38FF',MINT='#12C9A4',YEL='#FFC61A',VIO='#6B2FE8',ORG='#FF8412';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k,seg=(t,a,b)=>cl((t-a)/(b-a));
function bez(x1,y1,x2,y2){const f=(a,b,u)=>3*a*u*(1-u)**2+3*b*u*u*(1-u)+u**3;return x=>{if(x<=0)return 0;if(x>=1)return 1;let l=0,h=1;for(let i=0;i<22;i++){const m=(l+h)/2;f(x1,x2,m)<x?l=m:h=m}return f(y1,y2,(l+h)/2)}}
const out=bez(.16,1,.3,1),io=bez(.7,0,.2,1),rew=bez(.6,0,.12,1);
const env=(e,d)=>e<0?0:Math.exp(-d*e),wob=(e,f,d)=>e<0?0:Math.exp(-d*e)*Math.sin(TAU*f*e),pop=(e,d=.35,o=.25)=>e<=0?0:1-Math.exp(-e/d*4.5)*Math.cos(e/d*4.2)*1;
const rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
let c;
// ---- stippled airbrush sprites
const SP={};
function sprite(kind,col){const id=kind+col;if(SP[id])return SP[id];const n=800,v=document.createElement('canvas');v.width=v.height=n;const g=v.getContext('2d'),im=g.createImageData(n,n);
 const q=[1,3,5].map(i=>parseInt(col.slice(i,i+2),16));let s=1234567;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x/n*2-1,Y=y/n*2-1,r=Math.hypot(X,Y);s=(s*1103515245+12345)&0x7fffffff;const u=s/0x7fffffff;let p=0;
  if(r<1){if(kind=='shade')p=cl((Math.hypot(X+.32,Y+.36)-.72)*1.5)**1.4*.95;if(kind=='rim')p=cl((r-.55)/.45)**2.2*.9;if(kind=='light')p=cl(1-Math.hypot(X+.38,Y+.42)/.62)**1.5*.9;if(kind=='core')p=cl(1-r)**1.3}
  const k=(y*n+x)*4;im.data[k]=q[0];im.data[k+1]=q[1];im.data[k+2]=q[2];im.data[k+3]=u<p?255:0}
 g.putImageData(im,0,0);return SP[id]=v}
const tex=(kind,col,r=1,x=0,y=0)=>c.drawImage(sprite(kind,col),x-r,y-r,2*r,2*r);
const disc=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);c.fill()};
const circ=(r,w,col,x=0,y=0)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);c.stroke()};
const line=(x1,y1,x2,y2,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()};
const inrot=(a,f)=>{c.save();c.rotate(a);f();c.restore()};
// ---- levels. each is a unit disc; [x,y,q] places it in its parent
const FS=440;let WD=null;
const LV=[null,null,[0,0,.36],[0,0,.36],[0,0,.32],[0,0,.29],[0,0,.36],[.05,-.03,.4],[0,-.02,.3]];
function iris(col,dark,lx,ly,p=.36,s=1){c.save();c.translate(lx,ly);c.scale(s,s);disc(0,0,.66,INK);disc(0,0,.62,col);
 for(let i=0;i<44;i++){const a=i/44*TAU,l=.46+.12*rnd(i);line(Math.cos(a)*.37,Math.sin(a)*.37,Math.cos(a)*l,Math.sin(a)*l,.014,i%3?dark:CREAM)}
 tex('rim',INK,.62);disc(0,0,p,INK);c.restore()}
function lids(op,col,lash){ // op 1 open .. 0 closed
 const up=lerp(.2,-1.12,op),lo=lerp(.2,1.12,op),N=40,P=y=>{const a=[];for(let i=0;i<=N;i++){const x=-1+2*i/N;a.push([x,y*Math.sqrt(1-x*x)])}return a};
 if(op<.995){for(const[y,s]of[[up,-1],[lo,1]]){const a=P(y);c.fillStyle=col;c.beginPath();c.moveTo(-1.02,0);a.forEach(p=>c.lineTo(...p));c.arc(0,0,1.02,0,s<0?-Math.PI:Math.PI,s<0);c.closePath();c.fill();
   c.save();c.clip();tex('shade',INK);c.restore();
   c.strokeStyle=INK;c.lineWidth=.05;c.lineCap='round';c.beginPath();a.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke()}}
 if(lash){for(let i=0;i<7;i++){const x=-.72+i*.24,y=up*Math.sqrt(1-x*x),d=x*.35,L=.24;if(op<.5)line(x,y,x+d,y+L*(1-op*2),.05,INK)}}}
function eye(o){c.save();disc(0,0,1.06,INK);disc(0,0,1,CREAM);tex('shade','#E88FB0');c.beginPath();c.arc(0,0,1,0,TAU);c.clip();
 iris(o.col,o.dark,o.lx,o.ly,.36,o.s||1);if(o.inner){o.inner()}disc(o.lx-.24,o.ly-.27,.085,'#fff');disc(o.lx+.2,o.ly+.25,.04,'#fff');c.restore();lids(o.op,o.lid,1);circ(1.02,.06,INK)}
// blink timeline in beats
const blink=(b,at,w=.13)=>{const d=Math.abs(b-at)/w;return d>=1?1:d*d*(3-2*d)};
const LOOK=b=>{ // eyes in the wordmark: glance to "closer", then back to you
 const a=out(seg(b,9.75,10.1)),z=out(seg(b,10.95,11.25));return[.34*a*(1-z),.02*a*(1-z)]};
const eyeOpen=b=>b<4?out(seg(b,.02,.5))*.6+.4:Math.min(blink(b,10.5),blink(b,11.42));
const spin=e=>{ // record angle; the scratch SFX reads this same function
 let a=e*1.5;const s=x=>x*x*(3-2*x);if(e>0)a+=1.5*s(seg(e,0,.13))-1.9*s(seg(e,.13,.3))+1.7*s(seg(e,.3,.45));return a};
window.spin=spin;
const D={
0(b){const w=WD;inrot(b*.09+.1,()=>{c.translate(0,0);for(let i=0;i<14;i++){c.fillStyle='#FFB0D4';c.beginPath();c.moveTo(0,0);c.arc(0,0,9,i/14*TAU,(i+.5)/14*TAU);c.fill()}});if(b<8.2)return;c.save();c.scale(1/R0,1/R0);c.translate(-960,-540);c.font=`700 ${FS}px Bri`;c.letterSpacing=`${-.035*FS}px`;c.fillStyle=INK;
 c.fillText('L',w.L,w.y);c.fillText('k',w.k,w.y);
 // "closer" steps closer: each letter grows onto its own 16th
 let x=w.c;[...'closer'].forEach((ch,i)=>{const at=9+i*.125,k=pop(b-at+.12,.42);const m=c.measureText(ch).width;c.save();c.translate(x+m/2,w.y2);const s=k;if(k>.01){c.scale(s,s);c.fillText(ch,-m/2,0)}c.restore();x+=m});
 const pk=pop(b-9.9,.4);disc(w.dot,w.y2-40,40*pk,TOM);
 c.save();c.translate(w.e2,w.ey);c.scale(w.r,w.r);const[lx,ly]=LOOK(b),op=Math.min(out(seg(b,9.35,9.6)),blink(b,10.5),1);eye({col:MINT,dark:'#067A66',lx,ly,op,lid:VIO});c.restore();c.restore()},
1(b){const[lx,ly]=LOOK(b),cv=seg(b,9.05,9.35);eye({col:MINT,dark:'#067A66',lx:lx+(b<1?.13*wob(b-.2,1.6,3):0),ly,op:eyeOpen(b),lid:VIO,s:1})},
2(b){const e=b-1,a=spin(e);disc(0,0,1,INK);inrot(a,()=>{for(let r=.45;r<.98;r+=.045)circ(r,.012,r>.7&&r<.74?'#6B5A8C':'#3A2E52');
   for(const s of[0,Math.PI]){const g=c.createConicGradient(s,0,0);g.addColorStop(0,'rgba(255,156,200,0)');g.addColorStop(.06,'rgba(255,190,220,.55)');g.addColorStop(.12,'rgba(255,156,200,0)');g.addColorStop(1,'rgba(255,156,200,0)');disc(0,0,.97,g)}
   disc(0,0,.43,YEL);for(let i=0;i<16;i++)inrot(i/16*TAU,()=>line(.385,0,.41,0,.022,INK))});
  const k=1-out(seg(e,-.35,0));c.save();c.translate(1.35,-1.15);c.rotate(-k*.7+.02*wob(e,5,5));line(0,0,-.35,.62,.075,INK);line(-.35,.62,-.72,.78,.075,INK);line(0,0,-.35,.62,.045,CREAM);line(-.35,.62,-.72,.78,.045,CREAM);c.translate(-.75,.8);c.rotate(-.4);c.fillStyle=TOM;c.fillRect(-.13,-.07,.2,.14);c.restore();disc(1.35,-1.15,.17,INK);disc(1.35,-1.15,.1,YEL)},
3(b){const e=b-2;if(e>-.05&&e<1.2)for(let i=0;i<34;i++){const a=rnd(i)*TAU,v=.5+1.3*rnd(i+50),q=out(cl((e+.05)/.8)),r=.8+v*q,s=.075*rnd(i+90)*(1-seg(e,.2,1.1))+.01;disc(Math.cos(a)*r,Math.sin(a)*r+.25*Math.max(0,e)**2,s,i%4?ORG:YEL)}
  inrot(.25*out(seg(e,-.4,.3))+.05*e,()=>{disc(0,0,1,ORG);tex('rim','#D93A00');disc(0,0,.9,CREAM);const n=9,x=.13*env(e,5)*(e>=0?1:0)+.012;
   for(let i=0;i<n;i++)inrot(i/n*TAU,()=>{c.save();c.translate(x+.02,0);const h=Math.PI/n*.86;c.beginPath();c.moveTo(.35*Math.cos(h*.9),-.35*Math.sin(h*.9));c.arc(0,0,.82,-h,h);c.lineTo(.35*Math.cos(h*.9),.35*Math.sin(h*.9));c.closePath();c.lineJoin='round';c.lineWidth=.05;c.strokeStyle=c.fillStyle=ORG;c.stroke();c.fill();c.save();c.clip();tex('rim',TOM,.9);c.restore();
     for(let j=0;j<5;j++){const r=.48+.3*rnd(i*7+j),a=(rnd(i*3+j*5)-.5)*h*1.3;c.save();c.translate(r*Math.cos(a),r*Math.sin(a));c.rotate(a);c.fillStyle='#FFC265';c.beginPath();c.ellipse(0,0,.045,.012,0,0,TAU);c.fill();c.restore()}c.restore()})});
  const s=seg(e,-.07,.12);if(s>0&&s<1)inrot(-.5,()=>{const w=.07*(1-s);c.fillStyle='#fff';c.beginPath();c.moveTo(lerp(-3,1.5,s*s),0);c.lineTo(0,-w);c.lineTo(lerp(-1,3,Math.sqrt(s)),0);c.lineTo(0,w);c.fill()})},
4(b){const e=b-3;disc(0,0,1,CREAM);tex('shade',PINK);disc(0,0,.9,COB);tex('rim',INK,.9);
  const q=(e+.02)*4,st=Math.floor(q),fr=out(seg(q-st,0,.55)),n=st-1+fr;
  for(let i=0;i<12;i++)inrot(i/12*TAU-Math.PI/2,()=>{const lit=e>=0&&((i-st*3)%12+12)%12==0?1-seg(q-st,.3,1):0;line(i%3?.76:.66,0,.82,0,(i%3?.03:.06)*(1+lit*1.4),lit>.1?YEL:CREAM)});
  inrot(n*TAU/4+.12*wob((q-st)/4,9,16),()=>{line(0,.36,0,-.7,.075,TOM)});inrot(n*TAU/12+2,()=>line(0,0,0,-.52,.09,CREAM))},
5(b){const e=b-4,p=e<0?0:Math.exp(-3.2*e)*Math.cos(TAU*3.4*e),q=.5*wob(e-.5,3,5);
  if(e>0&&e<1.1)for(let i=0;i<4;i++){const u=e-i*.1;if(u>0){const r=1+3.2*out(cl(u/.9));circ(r,.12*(1-cl(u/.9)),i%2?CREAM:YEL)}}
  const s=1+.05*p;c.save();c.scale(s,s);disc(0,0,1,YEL);tex('shade',TOM);for(let i=0;i<8;i++)inrot(i/8*TAU+.39,()=>{disc(.9,0,.045,INK);line(.875,0,.925,0,.014,YEL)});
  disc(0,0,.82,INK);const z=1+.13*(p+q*.4);disc(0,0,.75*(1+.03*p),VIO);for(let r=.72;r>.36;r-=.065){circ(r*(1+(z-1)*(1-(r-.36)/.4)),.026,'#4A16B8')}tex('rim',INK,.76);circ(.37*z,.05,INK);c.restore()},
6(b){const e=b-5;disc(0,0,1,PINK);tex('shade','#E0357F');circ(.86,.03,'#FFD0E4');
  const g=e<-.12?.12*seg(e,-.5,-.12):.12+.88*pop(e+.12,.55),pts=[],N=90;for(let i=0;i<N;i++){const a=i/N*TAU;const r=(.68+.075*Math.sin(3*a+1)+.055*Math.sin(5*a+2.2)+.03*Math.sin(8*a)+.035*wob(e,4,3)*Math.sin(4*a+e*9))*g;pts.push([Math.cos(a)*r+.03,Math.sin(a)*r])}
  const blob=(dx,dy,s,col)=>{c.fillStyle=col;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0]*s+dx,p[1]*s+dy):c.moveTo(p[0]*s+dx,p[1]*s+dy));c.closePath();c.fill()};
  blob(.04,.06,1,'#C42A70');blob(0,0,1,'#FFFFFF');c.save();c.clip();tex('shade','#F5B9A0',.95);c.restore();
  if(e>-.05)for(let i=0;i<12;i++){const a=i/12*TAU+rnd(i),q=out(cl((e+.05)/.5)),r=.75+q*(.25+.6*rnd(i+3));disc(Math.cos(a)*r,Math.sin(a)*r,.05*rnd(i+8)+.02,'#fff')}},
7(b){const e=b-6;c.save();c.beginPath();c.arc(0,0,1,0,TAU);c.fillStyle=YEL;c.fill();c.clip();
  inrot(e*.35,()=>{for(let i=0;i<18;i++){c.fillStyle='#FFDD66';c.beginPath();c.moveTo(0,0);c.arc(0,0,1.1,i/18*TAU,(i+.5)/18*TAU);c.fill()}});tex('rim',TOM);
  const pr=1+.12*env(e,4);circ(.42*pr,.05,ORG,0,-.02);
  const cloud=(x,y,s)=>{for(const[a,d,r]of[[-.2,0,.1],[-.06,-.06,.14],[.1,-.03,.12],[.23,.01,.08]])disc(x+a*s,y+d*s,r*s,CREAM);c.fillStyle=CREAM;c.fillRect(x-.2*s,y,.43*s,.1*s)};
  const k=1-out(seg(e,-.45,.1));cloud(-.6-k,-.42+0,1);cloud(.62+k,-.25,.8);cloud(.33+k,-.72,.6);
  [[.3,'#5BD9C6',.05],[.42,MINT,-.07],[.56,COB,.09],[.74,'#1B25B8',-.1]].forEach(([y,col,v],i)=>{c.fillStyle=col;c.beginPath();c.moveTo(-1.1,1.1);const up=.5*(1-out(seg(e,-.4+i*.05,.05+i*.05)));for(let x=-1.1;x<=1.1;x+=.04)c.lineTo(x,y+up+.03*Math.sin(x*11+i*2+e*v*70));c.lineTo(1.1,1.1);c.fill()});
  for(let i=0;i<5;i++){const w=(.2-.03*i)*(1+.3*Math.sin(e*9+i*2));line(-w,.38+i*.1,w,.38+i*.1,.022,'#FFE9A8')}
  c.restore();circ(1,.03,'#F29A00')},
8(b){const e=b-7,op=Math.min(out(seg(e,-.03,.2)),e>.7?1-seg(e,.8,.93)+seg(e,1.02,1.25):1)*(1-0);
  const j=out(seg(e,.25,.36)),r=out(seg(e,.5,.61)),m=out(seg(e,.72,.8));const lx=-.32*j+.64*r-.32*m;
  eye({col:COB,dark:'#121C9E',lx,ly:.0,op:e>1.3?0:op,lid:TOM,s:1+.12*env(e,5)})}};
// ---- camera
function K(b){ // level float
 if(b<7.93){let k=1-.10*(1-out(seg(b,0,.6)));for(let n=1;n<=7;n++)k+=io(seg(b,n-.56,n+.02));const n=Math.floor(b+.56),fr=cl(b-n,0,.44);return k+(b>.0&&n<8?.05*fr*(1-seg(b-n,.3,.44)):0)}
 return 8*(1-rew(seg(b,7.93,9.06)))}
window.K=K;
function chain(){const o=[{x:0,y:0,s:1}];for(let i=1;i<=8;i++){const[p,q,z]=LV[i],a=o[i-1];o.push({x:a.x+p*a.s,y:a.y+q*a.s,s:a.s*z})}return o}
let CH;
function draw(b){const k=K(b),i=Math.min(7,Math.floor(k)),f=k-i,A=CH[i],B=CH[i+1],q=B.s/A.s,g=(1-q**f)/(1-q);
 const s=A.s*q**f,X=A.x+(B.x-A.x)*g,Y=A.y+(B.y-A.y)*g;
 let z=1,sx=0,sy=0,ro=0;for(let n=1;n<=7;n++){z+=[0,.03,.06,.02,.11,.05,.03,.05][n]*env(b-n,5);ro+=(n%2?1:-1)*.42*Math.sin(Math.PI*io(seg(b,n-.56,n+.02)))}
 if(b>7.9)ro+=.9*Math.sin(Math.PI*seg(k,.0,8))*(1);z+=.05*env(b-9,5);z*=1+.03*seg(b,9.2,12);
 const h=env(b-4,4);sx=26*h*Math.sin(b*61);sy=20*h*Math.sin(b*83+1);
 c.setTransform(1,0,0,1,0,0);c.fillStyle=PINK;c.fillRect(0,0,W,H);
 const S=R0/s*z,co=Math.cos(ro),si=Math.sin(ro);
 for(let l=0;l<=8;l++){const L=CH[l],r=L.s*S;if(l>0&&r<3)break;if(r>R0*60)continue; if(l&&CH[l+1]&&CH[l+1].s*S>1500)continue;
  if(b>9.3&&l>1)break;
  let ox=0;if(l==2&&b>9)ox=LOOK(b)[0]*CH[1].s;
  const dx=(L.x+ox-X)*S,dy=(L.y-Y)*S,m=()=>c.setTransform(co*r,si*r,-si*r,co*r,960+sx+dx*co-dy*si,540+sy+dx*si+dy*co);
  m();c.save();
  if(l==2){ // the record lives inside the pupil, behind the eyelids
   if(b>1.2&&b<8.4)D[2](b);else{const op=eyeOpen(b);c.beginPath();c.arc(0,0,1.0,0,TAU);c.clip();c.globalAlpha=b>9.05?1-seg(b,9.05,9.3):1;
     // clip to the open part of the eye
     const u=lerp(.2,-1.12,op)/.36,v=lerp(.2,1.12,op)/.36,R=1/.36;c.beginPath();for(let i=0;i<=30;i++){const x=(-1+i/15);c.lineTo(x*R,u*Math.sqrt(1-x*x))}for(let i=30;i>=0;i--){const x=(-1+i/15);c.lineTo(x*R,v*Math.sqrt(1-x*x))}c.clip();D[2](b)}
  }else D[l](b);c.restore()}
}
window.init=async()=>{const f=new FontFace('Bri','url(font.ttf)');await f.load();document.fonts.add(f);const cv=document.createElement('canvas');cv.width=W;cv.height=H;c=cv.getContext('2d',{willReadFrequently:true});window.cv=cv;
 c.font=`700 ${FS}px Bri`;c.letterSpacing=`${-.035*FS}px`;const m=s=>c.measureText(s).width,r=FS*.302,g=10;const t1=m('L')+4*r+g+m('k')+24,t2=m('closer')+100;let x=(W-t1)/2;const w=WD={y:505,y2:875,r,L:x};x+=m('L')+r+6;w.e1=x;x+=2*r+g;w.e2=x;x+=r+16;w.k=x;x=(W-t2)/2;w.c=x;w.dot=x+m('closer')+58;w.ey=w.y-FS*.268;
 LV[1]=[(w.e1-960)/R0,(w.ey-540)/R0,r/R0];CH=chain()};
window.frame=(i,n)=>{const acc=new Uint16Array(W*H*4);for(let s=0;s<n;s++){draw((i+.5*s/n)/60/BT+1e-6);const d=c.getImageData(0,0,W,H).data;for(let k=0;k<d.length;k++)acc[k]+=d[k]}
 const im=c.createImageData(W,H);let sd=(i>>2)*7919+17;for(let k=0;k<acc.length;k+=4){sd=(Math.imul(sd,1103515245)+12345)&0x7fffffff;const g=((sd>>16)%9)-4;im.data[k]=acc[k]/n+g+.5;im.data[k+1]=acc[k+1]/n+g+.5;im.data[k+2]=acc[k+2]/n+g+.5;im.data[k+3]=255}
 c.setTransform(1,0,0,1,0,0);c.putImageData(im,0,0);return cv.toDataURL('image/png').slice(22)};
