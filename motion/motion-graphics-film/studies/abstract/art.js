/* Four abstract ways to draw the same two scenes: 0 = a slow climb and a long drop, 1 = an eye.
   Principles and when to use each: ../../references/abstract.md. Run: node render.cjs <outdir> [style ...] */
const W=1920,H=1080,T=Math.PI*2;let R;const seed=s=>{R=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const rr=(a,b)=>a+(b-a)*R(),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,u)=>a+(b-a)*u,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const DOT='#FF4B1F';
const poly=(g,p)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath()};
function grain(g,amt,sc=1){const d=g.getImageData(0,0,W,H),a=d.data;for(let i=0;i<a.length;i+=4){const n=(R()+R()-1)*amt;a[i]+=n;a[i+1]+=n;a[i+2]+=n}g.putImageData(d,0,0)}
// the ride: slow climb, sharp crest, long fall
const crest=[860,250];
const ride=x=>{const d=x-crest[0];return crest[1]+(d<0?800*(1-Math.exp(-((d/520)**2))):1050*(1-Math.exp(-((d/470)**2))))};
/* 1 TENSION: overlapping planes, exact mixes, extreme line weights */
function tension(g,sc){const P=(...p)=>{const q=new Path2D();p.forEach((a,i)=>i?q.lineTo(...a):q.moveTo(...a));q.closePath();return q},C=(x,y,r)=>{const q=new Path2D();q.arc(x,y,r,0,T);return q},F=(c,p)=>{g.fillStyle=c;g.fill(p)};
 const X=(c,...ps)=>{g.save();ps.slice(1).forEach(p=>g.clip(p));F(c,ps[0]);g.restore()}; // overlap gets its own chosen colour
 const L=(w,...p)=>{g.lineWidth=w;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()};const INK='#14122B';g.strokeStyle=INK;
 if(sc==0){F('#EDE6F2',P([0,0],[W,0],[W,H],[0,H]));
  const A=C(250,1230,1010),B=C(60,1330,640),Y=P([860,250],[2100,480],[2100,1300],[1500,1300]),Rd=P([860,250],[1590,1300],[1130,1300]),Tl=P([1090,-60],[1480,-60],[2010,1180],[1850,1180]);
  F('#2F55F0',A);F('#FF9DC0',B);F('#FFC61A',Y);F('#9FD8F5',Tl);X('#12A07A',Y,Tl);F('#FF4F38',Rd);X('#7A1450',Rd,A);
  for(let i=0;i<44;i++){const a=-2.6+i*.047,l=30+i*i*.115;L(1.2+i*.07,[250+Math.cos(a)*(960-l),1230+Math.sin(a)*(960-l)],[250+Math.cos(a)*960,1230+Math.sin(a)*960])}
  L(54,[778,109],[1470,1306]);for(let i=0;i<11;i++)L(1.6,[900+i*24,257+i*4.5],[1640+i*66,1100]);
  F(DOT,C(905,176,70));
 }else{const c=[1080,560];F('#FFC61A',P([0,0],[W,0],[W,H],[0,H]));
  const U=C(960,-250,1090),D=C(900,1370,1110),I=C(...c,300),Lf=P([-100,120],[1080,560],[-100,620]),Rt=P([1080,560],[2060,250],[2060,560]);
  F('#2F55F0',U);F('#FF9DC0',D);X('#F6EFFA',U,D);X('#9FD8F5',Lf,U);X('#FFFFFF',Lf,U,D);F('#FF4F38',Rt);X('#7A1450',Rt,U);X('#FF8FA8',Rt,U,D);
  F('#12A07A',I);X('#0B5F6E',I,U);X('#12A07A',I,U,D);X('#0A3F5C',I,Rt);
  F(INK,C(...c,165));for(let i=0;i<72;i++){const a=i/72*T;L(1.4+3*(.5+.5*Math.cos(a-2.4)),[c[0]+Math.cos(a)*186,c[1]+Math.sin(a)*186],[c[0]+Math.cos(a)*(200+78*(.5+.5*Math.cos(a-2.4))),c[1]+Math.sin(a)*(200+78*(.5+.5*Math.cos(a-2.4)))])}
  L(54,[120,1180],[600,640]);for(let i=0;i<11;i++)L(1.6,[1300+i*30,-20],[1400+i*56,250-i*4]);F(DOT,C(...c,82));}
 grain(g,9)}
/* 2 CUT PAPER: scissor edges, positive and its leftover, gouache mottling */
function paper(g,p,c,sh=1,sn=0){ // p smooth closed curve pts -> cut with short straight snips
 const n=p.length,o=[];for(let i=0;i<n;i++){const [a,b,d,e]=[p[(i+n-1)%n],p[i],p[(i+1)%n],p[(i+2)%n]];const len=Math.hypot(d[0]-b[0],d[1]-b[1]),k=Math.max(2,Math.round(len/(sn||38)));for(let j=0;j<k;j++){const t=(j+rr(-.18,.18))/k,q=m=>.5*(2*b[m]+(d[m]-a[m])*t+(2*a[m]-5*b[m]+4*d[m]-e[m])*t*t+(3*b[m]-a[m]-3*d[m]+e[m])*t*t*t);o.push([q(0)+rr(-1.6,1.6),q(1)+rr(-1.6,1.6)])}}
 g.save();g.shadowColor='rgba(10,8,40,.38)';g.shadowBlur=9*sh;g.shadowOffsetX=4*sh;g.shadowOffsetY=6*sh;g.fillStyle=c;poly(g,o);g.fill();g.restore();
 g.save();poly(g,o);g.clip();const a=rr(-.5,.5);g.translate(o[0][0],o[0][1]);g.rotate(a);for(let i=0;i<220;i++){g.globalAlpha=rr(.015,.05);g.fillStyle=R()<.5?'#fff':'#000';const y=rr(-1600,1600);g.fillRect(-2200,y,4400,rr(4,46))}g.restore()}
const petal=(x,y,l,w,a,b=0)=>[[0,0],[-w*.8,-l*.35],[-w*.55+b*.5,-l*.75],[b,-l],[w*.55+b*.5,-l*.7],[w*.8,-l*.3]].map(([u,v])=>[x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a)]);
const ring=(x,y,r,n=9)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*T)*r*rr(.96,1.04),y+Math.sin(i/n*T)*r*rr(.96,1.04)]);
function cut(g,sc){g.fillStyle=sc?'#F6EFE6':'#1B36C4';g.fillRect(0,0,W,H);
 if(sc==0){ // no hill is drawn: two sheets part, and the gap between them is the drop
  paper(g,[[-90,-90],[620,-120],[1010,-90],[930,70],[640,150],[470,360],[330,640],[120,800],[-90,840]],'#F7A9C4');
  paper(g,[[1130,-90],[1600,-110],[2010,-90],[2010,760],[1900,900],[1790,820],[1640,520],[1440,260],[1210,110]],'#FFC21F');
  paper(g,[[-90,1010],[190,960],[460,770],[640,480],[800,300],[960,290],[1010,430],[1000,700],[1080,1000],[1090,1190],[-90,1190]],'#0E1440');
  paper(g,[[1090,330],[1230,390],[1400,640],[1560,960],[1740,1190],[1180,1190],[1130,900],[1070,600]],'#F2482B'); // its leftover, slid down the slope
  paper(g,petal(150,1130,420,90,.5,40),'#0E9E77');paper(g,petal(330,1150,420,80,.78,40),'#F6EFE6');paper(g,petal(500,1170,370,66,1.02,30),'#F7A9C4');
  paper(g,petal(1960,330,330,60,-1.75,-60),'#1B36C4');
  paper(g,ring(985,190,86),DOT,1,17);
 }else{ // the eye is the bare table between two lids
  paper(g,[[-90,-90],[1000,-110],[2010,-90],[2010,560],[1850,500],[1560,300],[1200,175],[840,200],[430,400],[120,650],[-90,730]],'#1B36C4');
  paper(g,[[-90,900],[180,760],[430,850],[780,950],[1160,930],[1520,790],[1790,610],[2010,650],[2010,1190],[900,1200],[-90,1190]],'#F2482B');
  for(const [x,y,l,w,a,b,c] of [[470,330,330,52,-.75,-50,'#F7A9C4'],[720,205,300,50,-.42,-40,'#FFC21F'],[1010,130,270,48,-.05,10,'#F6EFE6'],[1310,165,300,50,.36,40,'#0E9E77'],[1580,270,340,52,.68,50,'#F7A9C4']])paper(g,petal(x,y,l,w,a,b),c);
  paper(g,ring(1060,560,330,11),'#0E9E77',1,60);paper(g,[[1060,250],[1260,310],[1375,470],[1370,640],[1240,800],[1200,640],[1190,480]],'#FFC21F');
  paper(g,ring(1045,565,182,10),'#0E1440',1,30);paper(g,ring(1050,560,84),DOT,1,17);
  paper(g,[[-90,1190],[-90,1010],[300,960],[700,1060],[1010,1190]],'#0E1440');}
 grain(g,8)}
/* 3 RHYTHM: one field of bands; the scene is only a disturbance of it */
function rhythm(g,sc){const cols=sc==0?['#0B1B4D','#F4F0FF','#FF7A59','#0B1B4D','#8FD3FF','#F4F0FF']:['#1A0F3C','#FFF1DC','#E8407A','#1A0F3C','#FFC247','#FFF1DC'];
 const N=sc?66:78,Y=(k,x)=>{ // edge k of the bands at x
  const u=k/N; if(sc==0){const base=mix(-420,1500,u),rx=ride(x),d=(base-rx)/330,pinch=Math.exp(-d*d*.55);const flow=mix(base,rx+(base-rx)*.36,pinch);return flow+ (rx-620)*.42*Math.exp(-d*d*.16)+ 16*Math.sin(x*.004+u*7)}
  const base=mix(-60,1140,u),cx=960,cy=540,ex=Math.pow(Math.cos(cl(Math.abs(x-cx)/1010)*Math.PI/2),1.6),half=640*ex,q=(base-cy)/600,s=Math.sign(q)||1,aq=Math.abs(q);let y=cy+s*(half*Math.pow(aq,.55)*Math.pow(Math.max(0,1-aq),1.5)+aq*600);return y};
 const seq=k=>cols[((k%cols.length)+cols.length)%cols.length];
 for(let k=0;k<N;k++){g.fillStyle=seq(k);g.beginPath();for(let x=-4;x<=W+4;x+=4){x==-4?g.moveTo(x,Y(k,x)):g.lineTo(x,Y(k,x))}for(let x=W+4;x>=-4;x-=4)g.lineTo(x,Y(k+1.03,x));g.fill()}
 if(sc==1){ // iris: the same bands turned a quarter, so it reads only by direction
  const r0=250;g.save();g.beginPath();g.arc(960,540,r0,0,T);g.clip();for(let k=0;k<40;k++){g.fillStyle=seq(k+1);const X=j=>{const u=(j/40-.5)*2;return 960+Math.sign(u)*Math.pow(Math.abs(u),.72)*r0};g.fillRect(X(k),540-r0,X(k+1)-X(k)+1,2*r0)}g.restore();
  g.fillStyle='#1A0F3C';g.beginPath();g.arc(960,540,112,0,T);g.fill();g.fillStyle=DOT;g.beginPath();g.arc(960,540,66,0,T);g.fill()
 }else{g.fillStyle='#0B1B4D';g.beginPath();g.arc(crest[0],crest[1]-80,74,0,T);g.fill();g.fillStyle=DOT;g.beginPath();g.arc(crest[0],crest[1]-80,58,0,T);g.fill()}
 grain(g,7)}
/* 4 GESTURE: loaded brush marks that follow the force, colour in big masses */
const hx=c=>[1,3,5].map(i=>parseInt(c.substr(i,2),16));
function stroke(g,x,y,len,w,c,field,zone){let pts=[[x,y]],a,k0=zone&&zone(x,y),over=0;for(let i=0;i<len/9;i++){a=field(x,y);if(zone&&zone(x,y)!==k0&&++over>4)break;x+=Math.cos(a)*9;y+=Math.sin(a)*9;pts.push([x,y])}const n=Math.max(5,Math.round(w/2.6)),b=hx(c),load=rr(.55,1);
 for(let j=0;j<n;j++){const o=((j+.5)/n-.5)*w,v=rr(-24,24),dry=load*rr(.65,1.35),st=Math.floor(rr(0,3));g.strokeStyle=`rgb(${b.map(q=>q+v|0)})`;g.lineWidth=w/n*rr(.9,1.7);g.lineCap='round';g.beginPath();const m=Math.min(pts.length-1,Math.floor(pts.length*Math.min(1,dry)));for(let i=st;i<m;i++){const p=pts[i],q=pts[i+1],t=Math.atan2(q[1]-p[1],q[0]-p[0]),X=p[0]-Math.sin(t)*o,Yy=p[1]+Math.cos(t)*o;i==st?g.moveTo(X,Yy):g.lineTo(X,Yy)}g.stroke()}}
function gesture(g,sc){g.fillStyle=sc==0?'#F3C9B8':'#101235';g.fillRect(0,0,W,H);
 const f0=(x,y)=>{const s=(ride(x+6)-ride(x-6))/12,d=y-ride(x);return Math.atan(s*mix(1,.35,cl(-d/500)))+.10*Math.sin(x*.006+y*.004)};
 const c=[960,540],lid=x=>330*Math.pow(Math.cos(cl(Math.abs(x-960)/900)*Math.PI/2),1.25);
 const f1=(x,y)=>{const dx=x-c[0],dy=y-c[1],r=Math.hypot(dx,dy),swirl=Math.atan2(dy,dx)+Math.PI/2-.12;if(r<285)return swirl;const l=(lid(x+6)-lid(x-6))/12;return Math.atan((dy<0?-l:l)*cl(Math.abs(dy)/(lid(x)+80)*1.1,0,1.1))+.06*Math.sin(x*.008)};
 const pick=a=>a[Math.floor(R()*a.length)],ph=rr(0,9),clump=(a,x,y)=>{const n=.5+.25*Math.sin(x*.0043+ph+1.7*Math.sin(y*.005))+.25*Math.sin(y*.0071-x*.0021+ph*2);return a[Math.floor(cl(n+rr(-.13,.13),0,.999)*a.length)]};
 const reg=sc==0?(x,y)=>{const d=y-ride(x);if(x>crest[0]-20&&d>-20&&d<60+230*cl((x-crest[0])/500))return 0;if(d>0)return 1;return d>-150?2:3}
 :(x,y)=>{const r=Math.hypot(x-c[0],y-c[1]),l=lid(x),dy=Math.abs(y-c[1]);if(r<125)return 0;if(r<285)return 1;if(dy<l)return 2;if(dy<l+110&&l>25)return y<540?3:4;return 5};
 const pals=sc==0?[['#FF4B1F','#FF4B1F','#FF8A2B','#FFD23F'],['#0B1238','#14205E','#23389A','#14205E','#7A1E4E'],['#FBF3E6','#FBF3E6','#F9D9CB'],['#8CC7D9','#F3C9B8','#EFA9A4','#F3C9B8','#FBF3E6']]
 :[['#070818','#101235'],['#0E5E7E','#19A7A0','#19A7A0','#7FE0B8','#FFD23F'],['#FBF3E6','#FBF3E6','#F3CFC6'],['#E8407A','#FF8A2B','#FF8A2B','#FFD23F'],['#7B5BE0','#7B5BE0','#E8407A'],['#101235','#1C1F5C','#2B2F86']];
 const col=(x,y)=>clump(pals[reg(x,y)],x,y);
 for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){g.fillStyle=pals[reg(x+1,y+1)][0];g.fillRect(x,y,2,2)} // underpainting, so no gap shows the wrong mass
 const f=sc?f1:f0;for(const [n,w0,w1,l0,l1] of [[190,90,170,420,900],[420,40,80,220,480],[620,10,26,90,260]])for(let i=0;i<n;i++){const x=rr(-300,W+40),y=rr(-80,H+80);const m=Math.min(l1,l0*rr(1,2));const q=9*Math.floor(m/18);/*colour from the middle*/const a=f(x,y);const X=x+Math.cos(a)*q,Z=y+Math.sin(a)*q;let L=m,ww=rr(w0,w1);if(sc==1){const r=Math.hypot(x-960,y-540);if(r<330){ww=Math.min(ww,46);L=Math.min(L,240)}}stroke(g,x,y,L,ww,col(x,y),f,reg)}
 if(sc==0){for(let i=0;i<9;i++)stroke(g,crest[0]+rr(-10,60),crest[1]+rr(-10,40),1000,rr(16,60),pick(['#FF4B1F','#FFD23F','#FF8A2B']),f)}
 const D=sc?[960,540,70]:[crest[0]-10,crest[1]-92,66];for(let i=0;i<26;i++){const r=D[2]*Math.sqrt(R())*.75;let a0=rr(0,T);stroke(g,D[0]+Math.cos(a0)*r,D[1]+Math.sin(a0)*r,r*2.2+30,22,i<20?'#FF4B1F':'#FF7A3A',(x,y)=>Math.atan2(y-D[1],x-D[0])+Math.PI/2+.12)}
 grain(g,8)}
