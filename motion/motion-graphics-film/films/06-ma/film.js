// "ma": a hand-built monoline display face. every letter is a parametric skeleton, so weight, width and limbs can act.
const W=1920,H=1080,PI=Math.PI,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,s5=(a,b,t)=>{const x=cl((t-a)/(b-a));return x*x*x*(x*(6*x-15)+10)},eo=(a,b,t,p=4)=>1-Math.pow(1-cl((t-a)/(b-a)),p),mix=(a,b,k)=>a+(b-a)*k;
const spr=(u,f=3.2,d=7)=>u<=0?0:1-Math.exp(-d*u)*Math.cos(2*PI*f*u);     // settles on 1 with a little life
const BEAT=.6,GRID=3.6;
let g;
const line=(p,s,col)=>{g.lineWidth=s;g.strokeStyle=col;g.lineJoin='round';g.lineCap='butt';g.stroke(p)};
// m: stems at x, x+p1, x+p1+p2 (centre lines). legs = [dx,dy] of each foot
function M(x,base,h,s,p1,p2,col,legs=[[0,0],[0,0],[0,0]]){
  const X=[x+s/2,x+s/2+p1,x+s/2+p1+p2],top=base-h+s/2;
  const leg=(i,from)=>{const [dx,dy]=legs[i],q=new Path2D();q.moveTo(X[i],from);if(dx||dy)q.bezierCurveTo(X[i],mix(from,base,.45),X[i]+dx*.55,mix(from,base+dy,.62),X[i]+dx,base+dy);else q.lineTo(X[i],base);line(q,s,col)};
  const st=new Path2D();st.moveTo(X[0],base-h);st.lineTo(X[0],top+Math.min(p1,h)/2+2);line(st,s,col);leg(0,top+p1/2-8);
  [[0,p1],[1,p2]].forEach(([i,p])=>{const r=p/2,ry=Math.min(r,h*.55),a=new Path2D();a.moveTo(X[i],top+ry);a.ellipse(X[i]+r,top+ry,r,ry,0,PI,2*PI);line(a,s,col);leg(i+1,top+ry-8)});
  g.fillStyle=col;g.fillRect(X[0],base-h,p1/2,s*.42);
  return s+p1+p2}
function A(x,base,h,s,col){const r=(h-s)/2,cx=x+s/2+r,q=new Path2D();q.arc(cx,base-h/2,r,0,2*PI);line(q,s,col);const v=new Path2D();v.moveTo(cx+r,base-h);v.lineTo(cx+r,base);line(v,s,col);g.fillStyle=col;g.fillRect(cx,base-h,r,s*.42);g.fillRect(cx,base-s*.42,r,s*.42);return h}
const poly=(pts,col)=>{g.fillStyle=col;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill()};
// marks, drawn as heavy as the letters they change
const mark={
 acute:(x,y,k,col)=>poly([[x-92*k,y+72*k],[x-8*k,y-88*k],[x+118*k,y-88*k],[x-12*k,y+72*k]],col),
 grave:(x,y,k,col)=>poly([[x+92*k,y+72*k],[x+8*k,y-88*k],[x-118*k,y-88*k],[x+12*k,y+72*k]],col),
 hook:(x,y,k,col)=>{const q=new Path2D();q.moveTo(x-62*k,y-46*k);q.bezierCurveTo(x-40*k,y-98*k,x+62*k,y-88*k,x+52*k,y-26*k);q.bezierCurveTo(x+46*k,y+10*k,x+2*k,y+12*k,x+2*k,y+82*k);line(q,62*k,col)},
 tilde:(x,y,k,col,ph=0,a=1)=>{const q=new Path2D();for(let i=0;i<=40;i++){const u=i/40,X=x+(u-.5)*330*k,Y=y-Math.sin(u*2*PI+ph)*42*k*a;i?q.lineTo(X,Y):q.moveTo(X,Y)}line(q,78*k,col)},
 dot:(x,y,k,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,72*k,0,2*PI);g.fill()}};
const fill=c=>{g.fillStyle=c;g.fillRect(-10,-10,W+20,H+20)};
let buf,bufg,b2,b2g;
const HH=500,S=150,PP=242,X0=370,B=860,AX=X0+S+2*PP+44,AC=AX+HH/2;   // the plain setting: m, a, and where a mark sits
const SC=[
{w:'ma',cap:'ghost',bg:'#160B2E',ink:'#F1EBFF',d(u,v){ // no mark. nothing holds it down
  fill(this.bg);const keep=g,fl=Math.sin(v*2.6)*16;
  const word=al=>{bufg.clearRect(0,0,W,H);g=bufg;M(X0,B,HH,S,PP,PP,this.ink);A(AX,B,HH,S,this.ink);
    g.fillStyle=this.bg;const bl=(v%1.4>.30&&v%1.4<.38)?.12:1;for(const e of [X0+S/2+PP*.5,X0+S/2+PP*1.5]){g.beginPath();g.ellipse(e+10*Math.sin(v*3),B-HH+S/2+2,27,40*bl,0,0,2*PI);g.fill()}
    g=keep;g.globalAlpha=al};
  word(1);const a=eo(-.04,.08,u,2);
  for(let k=3;k>=0;k--){b2g.clearRect(0,0,W,H);b2g.globalAlpha=1;for(let y=B-HH-12;y<B+4;y+=4){const q=cl((y-(B-HH*.55))/(HH*.55)),dx=Math.sin(y*.028-v*9-k*.7)*(6+58*q*q),dy=-k*46+fl+Math.sin(v*5+y*.012)*10*q;b2g.drawImage(buf,0,y,W,8,dx+k*20,y+dy,W,8)}g.globalAlpha=a*[1,.26,.14,.07][k];g.drawImage(b2,0,0)}
  g.globalAlpha=1;}},
{w:'má',cap:'mother',bg:'#FF3D6E',ink:'#FFF0DD',d(u,v){ // the m opens its arm over a small a
  fill(this.bg);const k=spr(u,2.6,7),o=spr(u-.07,2.6,6.5),s=150,p1=236,p2=mix(236,560,k),h=mix(500,700,k),b=940,w=s+p1+p2,x=(W-w)/2;
  M(x,b,h,s,p1,p2,this.ink);const h2=250*Math.max(0,o),hop=Math.abs(Math.sin(v*PI/.6))*22*(u>.3?1:0),ax=x+s+p1+(p2-s-h2)/2+s*0;
  if(h2>4){A(ax,b-hop,h2,h2*.30,'#FFD23A');mark.acute(ax+h2*.5+6,b-hop-h2-78*o,.66*Math.max(.01,spr(u-.12,3.4,7)),'#FFD23A')}}},
{w:'mà',cap:'but',bg:'#1F3DFF',ink:'#FFE600',d(u,v){ // the falling mark cuts the word in two, and the halves disagree
  fill(this.bg);const k=eo(.05,.24,u,4),off=k*(118+8*Math.sin(v*4)),n=[.905,-.425]; // along the cut
  const word=()=>{M(X0,B,HH,S,PP,PP,this.ink);A(AX,B,HH,S,this.ink)};
  const y0=430,y1=790;for(const sd of [-1,1]){g.save();g.translate(sd*off*.93,sd*off*.36);g.beginPath();if(sd<0){g.moveTo(-400,-400);g.lineTo(2400,-400);g.lineTo(2400,y1+75);g.lineTo(-400,y0-150)}else{g.moveTo(-400,y0-150);g.lineTo(2400,y1+75);g.lineTo(2400,1600);g.lineTo(-400,1600)}g.closePath();g.clip();word();g.restore()}
  const f=eo(0,.12,u,3);mark.grave(AC-60+mix(-330,40,f)-off*.5,mix(-150,232,f)-off*.2,1.0,'#fff')}},
{w:'mả',cap:'grave',bg:'#20302C',ink:'#C5D3C4',d(u,v){ // down, then a little up: the dipping tone
  fill(this.bg);const dn=eo(0,.2,u,3),up=s5(.2,.52,u),sink=mix(-40,250,dn)-70*up,gy=850;
  g.fillStyle='#F7E9A8';mark.hook(AC+10,206+24*dn-34*up,1.12,'#F7E9A8');
  g.save();g.beginPath();g.rect(0,0,W,gy);g.clip();g.save();g.translate(0,sink);
  g.fillStyle='#93A596';for(const i of [0,1]){g.beginPath();g.ellipse(X0+S/2+PP*(i+.5),B-HH+S/2+PP/2,PP/2,PP/2,0,PI,2*PI);g.rect(X0+S/2+PP*i,B-HH+S/2+PP/2,PP,600);g.fill()}
  g.beginPath();g.arc(AC,B-HH/2,HH/2-S/2,0,2*PI);g.fill();
  M(X0,B,HH,S,PP,PP,this.ink);A(AX,B,HH,S,this.ink);g.restore();g.restore();
  g.fillStyle='#0F1A17';g.beginPath();g.moveTo(-10,gy);for(let x=0;x<=W;x+=16)g.lineTo(x,gy-8-((x*7919)%23)-6*Math.sin(x*.013));g.lineTo(W+10,H+10);g.lineTo(-10,H+10);g.fill()}},
{w:'mã',cap:'horse',bg:'#FF7A00',ink:'#2B0A06',d(u,v){ // the stems run. the tilde is the mane
  fill(this.bg);const en=eo(0,.3,u,3),ph=v*2*PI/.3,bob=-Math.abs(Math.sin(ph/2))*46,x=mix(-420,0,en)+14*Math.sin(ph);
  g.fillStyle='#FFA640';for(let i=0;i<9;i++){const sp=2600+i*170,L=300+i*37,X=W-((v*sp+i*611)%(W+L+200));g.fillRect(X,170+i*92,L,14)}
  g.save();g.translate(x,bob);g.translate(900,600);g.rotate(-.05+.045*Math.sin(ph));g.translate(-900,-600);
  const f=(q)=>[150*Math.sin(ph+q),-70*Math.max(0,Math.cos(ph+q))];
  const tl=new Path2D();tl.moveTo(X0+60,B-HH+70);tl.bezierCurveTo(X0-90,B-HH-30,X0-190,B-HH+80+40*Math.sin(ph),X0-290,B-HH+10+70*Math.sin(ph+1));g.lineCap='butt';line(tl,64,this.ink);
  M(X0,B,HH,S,PP,PP,this.ink,[f(0),f(2.2),f(3.6)]);
  g.save();g.translate(AX+40,B-HH*.5);g.rotate(-.10-.06*Math.sin(ph+.6));A(-20,HH*.5-70,HH*.94,S*.96,this.ink);
  mark.tilde(200,-HH*.5-150,1.05,'#fff',.45*Math.sin(ph+.8),1.1+.25*Math.cos(ph));g.restore();g.restore()}},
{w:'mạ',cap:'rice seedling',bg:'#C9F26B',ink:'#0A5A33',d(u,v){ // a seed lands, and the word grows out of it
  fill(this.bg);const f=cl(u/.09),dy=mix(-100,965,f*f),k=spr(u-.08,2.4,6.5),kk=Math.max(.02,k),b=870;
  g.fillStyle='#8FD8F2';g.fillRect(-10,890,W+20,300);g.fillStyle='#BDEBFA';const rr=eo(.09,.6,u,2);g.strokeStyle='#fff';g.lineWidth=8*(1-rr)+2;g.globalAlpha=1-rr*.7;g.beginPath();g.ellipse(AC,965,90+520*rr,18+62*rr,0,0,2*PI);g.stroke();g.globalAlpha=1;
  if(k>0.02){const s=mix(24,150,cl(kk,0,1.15)),h=Math.max(s*1.4,HH*kk),sw=Math.sin(v*3)*.018;
    g.save();g.translate(950,b);g.transform(1,0,-sw-(1-kk)*.25,1,0,0);g.translate(-950,-b);
    M(X0,b,h,s,PP,PP,this.ink);const ax=AX+(HH-h)/2;A(ax,b,h,s,this.ink);
    const lf=spr(u-.2,2.4,6),L=(x,y,d,z)=>{g.fillStyle='#0A5A33';g.beginPath();g.moveTo(x,y+30);g.quadraticCurveTo(x+d*20*z,y-150*z,x+d*150*z,y-215*z);g.quadraticCurveTo(x+d*130*z,y-40*z,x,y+30);g.fill()};
    if(lf>0){L(X0+s/2,b-h,-1,.75*lf);L(X0+s/2,b-h,1,lf);L(ax+h-s/2,b-h,1,.85*lf);L(ax+h-s/2,b-h,-1,.6*lf)}g.restore()}
  mark.dot(AC,dy,1,'#FF3B1F')}}];
function tile(i,u,v,cap){const s=SC[i];s.d(u,v);
  g.fillStyle=s.ink;g.globalAlpha=1;if(cap){g.font=`700 ${cap}px Inter`;g.textBaseline='alphabetic';g.fillText(s.cap,74,cap>60?H-64:H-62);}}
function draw(ctx,t){g=ctx;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;
  if(t<GRID){const i=Math.min(5,Math.max(0,Math.floor(t/BEAT))),u=t-i*BEAT;
    const pu=u<.12;if(i&&pu){tile(i-1,BEAT+u,BEAT+u,46);const c=[[AC,H*.5],[AC,232],[AC,232],[AC,206],[AC,190],[AC,965]][i],r=eo(0,.12,u,2)*1900+40;g.save();g.beginPath();g.arc(c[0],c[1],r,0,2*PI);g.clip();tile(i,u,u,46);g.restore()}
    else tile(i,u,u,46);
    return}
  const z=eo(GRID,GRID+.38,t,4);fill('#F7F2E8');   // pull back: they were all the same word
  const sc=mix(1,1/3,z),ox=mix(-2*W,0,z),oy=mix(-H,0,z);
  for(let i=0;i<6;i++){const c=i%3,r=i>>1&&Math.floor(i/3),t0=4.2+i*.1,p=t>t0?Math.exp(-(t-t0)*9)*Math.sin((t-t0)*26)*.05:0;
    g.save();g.translate(ox+c*W*sc,oy+r*H*sc);g.scale(sc,sc);g.beginPath();g.rect(-1,-1,W+2,H+2);g.clip();g.translate(W/2,H/2);g.scale(1+p,1+p);g.translate(-W/2,-H/2);
    const v=t-i*BEAT;tile(i,v,v,mix(46,104,z));g.restore()}
  const T=(s,x,t0)=>{const k=eo(t0-.08,t0+.16,t,4);if(k<=0)return;g.save();g.beginPath();g.rect(0,722,W,358);g.clip();g.fillStyle='#160B2E';g.font='800 168px Inter';g.letterSpacing='-6px';g.fillText(s,x,mix(1180,958,k));g.restore();g.letterSpacing='0px'};
  T('One word.',70,3.9);T('Six lives.',1010,4.2)}
async function init(w,ext){buf=new OffscreenCanvas(W,H);bufg=buf.getContext('2d');b2=new OffscreenCanvas(W,H);b2g=b2.getContext('2d')}
