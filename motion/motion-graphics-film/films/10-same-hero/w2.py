from core import *
MIX=lambda im,a,c:im+(np.asarray(c,'f4')-im)*np.asarray(a,'f4')[...,None]
def mask(fn):m=np.zeros((H,W),'u1');fn(m);return m.astype('f4')/255
# ---------------------------------------------------------------- 5. sumi-e: brush, wash, bleed, one red
P1=noise(7,51,oc=2);P2=noise(180,52);P3=noise(40,53);DRY=noise(5,54,oc=2)
WASHB=G(noise(300,55,2*W,H),1)
def brush(m,p,w,seed=0,dry=.35,taper=(.25,1.,.35),n=34):               # many bristles, each running out of ink at its own place
    p=np.asarray(p,'f8');d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];L=d[-1]+1e-6;N=max(8,int(L/9));u=np.linspace(0,1,N);c=np.stack([np.interp(u*L,d,p[:,i]) for i in(0,1)],1)
    for i in(0,1):c[:,i]=np.convolve(np.pad(c[:,i],2,'edge'),np.ones(5)/5,'valid')
    t=np.gradient(c,axis=0);t/=np.hypot(*t.T)[:,None]+1e-6;nn=np.stack([-t[:,1],t[:,0]],1);ww=w*np.interp(u,[0,.35,1],taper);r=np.random.default_rng(seed);b=max(1,int(round(w/n*1.9)))
    for o in np.linspace(-1,1,n):
        e=1-dry*r.random()**1.6*(1.2 if abs(o)>.55 else .7);s=dry*.12*r.random();j=np.cumsum(r.normal(0,.012,N));q=c+nn*((o*.5+j*.35)*ww)[:,None];a,z=int(s*N),max(int(s*N)+2,int(e*N));stroke(m,q[a:z],b,255)
        if e<.9 and r.random()<.6:a=min(N-3,z+int(N*.05));stroke(m,q[a:a+max(2,int(N*.10*r.random()))],max(1,b-1),255)
def ink(f,p):
    k=p.k;im=np.ones((H,W,3),'f4')*np.array([243,234,214.]);im*=(.955+.06*P1+.05*(P2-.5))[...,None];o=(f-60)*7
    im=MIX(im,np.clip((245-np.hypot(xx-1330+o*.15,yy-330)+14*(P3-.5))*.25,0,1)*(.78+.22*P2)*.95,(206,52,38))
    X=np.arange(W)
    for i,(b,a,al,sp) in enumerate(((560,170,.30,.35),(660,130,.48,.7))):
        r=np.random.default_rng(60+i);x=X+o*sp+900*i;y=b-a*np.abs(sum(np.sin(x/(330/(j+1))+r.random()*6)/(j+1.) for j in range(4)))*.8;d=yy-y[None]+10*(P3-.5);im=MIX(im,np.clip(d*.4,0,1)*np.exp(-np.clip(d,0,900)/150)*al*(.55+.75*P2),(38,38,46))
    g=mask(lambda m:brush(m,[(x-o*1.6%400-200,858+9*np.sin(x/170)) for x in range(-100,2700,60)],34,3,.25,(1,.8,1)));im=MIX(im,g*.85*(.6+.5*P3),(26,24,30))
    for i in range(3):                                                # bamboo, three strokes a stalk
        x=(260+i*760-o*2.2)%2300-190
        for j in range(5):im=MIX(im,mask(lambda m:brush(m,[(x+j*7,850-j*165),(x+j*7+5,850-j*165-150)],26,i*9+j,.3,(1,.8,1),18))*.62,(40,44,48))
        for j in range(5):im=MIX(im,mask(lambda m:brush(m,[(x+22,330+j*34),(x+100+18*j,370+j*60)],24,i*7+j,.2,(.2,1.,.05),14))*.72,(34,40,40))
    # the leap leaves one sweeping stroke behind it
    if k<1.5 and f>60:q=[(p.cx-(f-g_)*30-20,p.gy-height(g_)-165*k) for g_ in np.arange(max(60,f-17),f+.1,.5)];im=MIX(im,mask(lambda m:brush(m,q,150,5,.55,(.05,.5,1.),60))*.80,(30,28,38)) if len(q)>3 else im
    S=int(f//2)%3
    def bl(q,w,s,t=(.7,1,.6)):
        nonlocal im;im=MIX(im,mask(lambda m:brush(m,q,w,s+S,.22,t,24))*.95,(20,18,26))
    bl(p.arms[0],40*k,1);bl(p.legs[0],44*k,2,(.6,.9,.8));bl([p.feet[0][0]+np.array([-22,4])*k,p.feet[0][0]+np.array([56*np.cos(p.feet[0][1]),4+56*np.sin(p.feet[0][1])])*k],50*k,3,(.8,1,.4))
    m=mask(lambda m:fill(m,p.body,255));e=G(m,16*k);im=MIX(im,m,(247,240,224));w=np.clip(.12+.95*(1-e)*1.4+.35*(P2-.5)+.40*np.clip((yy-p.C[1])/(p.b),0,1),0,.93);im=MIX(im,m*w,(28,58,70))
    b=np.vstack([p.body,p.body[:3]]);r=np.roll(p.body,-20,0);bl(np.vstack([r[:52]]),24*k,7,(1.3,.8,.35));bl(p.ant,15*k,8,(1,.7,.6));im=MIX(im,mask(lambda m:fill(m,ell(p.ball,24*k,23*k),255)),(206,52,38))
    for q in p.eyes:im=MIX(im,mask(lambda m:fill(m,ell(q,p.r*.95,p.r*1.15),255)),(250,246,234));bl(np.roll(ell(q,p.r*.95,p.r*1.15,p.t,26),4,0)[:24],8*k,11,(1.3,.8,.5));im=MIX(im,mask(lambda m:fill(m,ell(q+np.array([p.r*.3,0]),p.r*.42,p.r*.55),255)),(16,14,20))
    bl(p.grin(1.1)[::-1],20*k,13,(.5,1.6,.3));bl(p.arms[1],42*k,4);bl(p.legs[1],46*k,5,(.6,.9,.8));bl([p.feet[1][0]+np.array([-22,4])*k,p.feet[1][0]+np.array([56*np.cos(p.feet[1][1]),4+56*np.sin(p.feet[1][1])])*k],54*k,6,(.8,1,.4))
    r=np.random.default_rng(12);sp=np.zeros((H,W),'u1')
    for i in range(46):x=r.uniform(0,W);y=r.uniform(120,860);R=r.pareto(2.2)*2.2+1.2;cv2.circle(sp,(int((x-o*2)%W),int(y)),int(min(R,13)),255,-1,cv2.LINE_AA)
    im=MIX(im,sp/255.*.8,(24,22,30));pe=np.zeros((H,W),'u1')
    for i in range(16):x=(r.uniform(0,2000)-f*r.uniform(16,30))%2000-40;y=(r.uniform(0,900)+f*r.uniform(5,10))%900;fill(pe,ell((x,y),r.uniform(9,17),6,f*.2+i,14),255)
    im=MIX(im,pe/255.*.95,(218,88,92))
    if k<1.5:st=np.zeros((H,W),'u1');cv2.rectangle(st,(1712,820),(1792,900),255,-1);im=MIX(im,st/255.*np.clip(P3*2.2,0,1)*.92,(200,44,34));t=text('P',"titan.woff",62,0);h,w=t.shape;st*=0;st[860-h//2:860-h//2+h,1752-w//2:1752-w//2+w]=t;im=MIX(im,st/255.,(246,236,216))
    return np.clip(im,0,255).astype('u1')
# ---------------------------------------------------------------- 6. cut paper: layers, real shadows, on threes
GR=noise(3,61,oc=2)*.5+noise(40,62)*.5;SM=lambda a,s:cv2.resize(cv2.GaussianBlur(cv2.resize(a,(W//2,H//2),interpolation=cv2.INTER_AREA),(0,0),s/2),(W,H))
def sheet(im,m,c,lift=10,edge=True):
    sh=SM(cv2.warpAffine(m,np.float32([[1,0,lift*.8],[0,1,lift*1.25]]),(W,H)),2+lift*.7);im*=(1-.42*sh*(1-m))[...,None]
    if edge:im[:]=MIX(im,m,np.array(c)*.25+190)
    q=cv2.warpAffine(m,np.float32([[1,0,1.6],[0,1,3.2]]),(W,H))*m if edge else m;im[:]=MIX(im,q,0)*1.+(q*(.90+.20*GR))[...,None]*np.array(c)
def paper(f,p):
    f=f-f%3;k=p.k;im=np.ones((H,W,3),'f4')*np.array(hx('FFD9A0'));im*=(.92+.16*GR)[...,None];r=np.random.default_rng(int(f));J=lambda q,a=1.6:np.asarray(q)+r.normal(0,a,2);o=(f-75)*1.
    for i,(R,c) in enumerate(((430,'FFC777'),(330,'FFAE5C'),(230,'FF8F52'),(140,'FFF0CF'))):sheet(im,mask(lambda m:fill(m,ell((1270,420),R,R,0,70)+18*np.sin(np.arange(70)*1.7+i)[:,None]*(i<3)*.35,255)),hx(c),12)
    def hill(b,a,wl,sp,c,l,sd):x=np.arange(-40,W+80,40);y=b+a*np.sin((x+o*sp)/wl+sd)+a*.4*np.sin((x+o*sp)/wl*2.3+sd*2);sheet(im,mask(lambda m:fill(m,[*zip(x,y),(W+80,H+50),(-40,H+50)],255)),hx(c),l)
    hill(560,70,260,5,'8E7CC3',14,.4);hill(660,60,210,10,'5B6FB5',16,2.2)
    for x0,y0,s in((330,210,1.),(1010,140,.7),(1640,250,.95),(2050,170,.8)):
        x=(x0-o*8+300)%2300-250;y=y0+8*np.sin(f*.2+x0);st=mask(lambda m:stroke(m,[(x,-20),(x,y)],3,255));im[:]=MIX(im,st*.7,(120,90,90))
        def cl(m):[cv2.circle(m,(int(x+a*s),int(y+b*s)),int(c*s),255,-1,cv2.LINE_AA) for a,b,c in((-95,20,52),(-30,-14,74),(55,0,64),(115,28,44))];cv2.rectangle(m,(int(x-95*s),int(y+18*s)),(int(x+115*s),int(y+72*s)),255,-1)
        sheet(im,mask(cl),(255,250,240),20)
    hill(770,34,150,18,'2F9E8F',18,1.)
    for i in range(4):
        x=(i*560-o*22+200)%2240-160;y=800
        sheet(im,mask(lambda m:fill(m,[(x-9,y+60),(x-6,y-150),(x+6,y-150),(x+9,y+60)],255)),hx('7A4B3A'),8);[sheet(im,mask(lambda m:fill(m,[(x-92+j*17,y-60-j*72),(x,y-190-j*72),(x+92-j*17,y-60-j*72)],255)),hx(('1F7A6C','27907E','37A892')[j]),9) for j in range(3)]
    hill(860,8,300,30,'F2645A',20,0)
    lf=22
    def part(fn,c,l=lf):sheet(im,mask(fn),c,l)
    d0,d1=(18,120,120),(34,190,178);jj=[J((0,0)) for _ in range(9)]
    def limb(c,j,col,w=30):part(lambda m:[stroke(m,c[:9]+jj[j],w*k,255),stroke(m,c[8:]+jj[j],w*k,255)],col,16);cv2.circle(im,tuple(int(v) for v in c[8]+jj[j]),int(6*k),(236,196,90),-1)
    limb(p.arms[0],0,d0);part(lambda m:cv2.circle(m,tuple(int(v) for v in p.hands[0]+jj[0]),int(28*k),255,-1,cv2.LINE_AA),(255,246,230));limb(p.legs[0],1,d0);part(lambda m:fill(m,p.shoe(0,1.1)+jj[1],255),(196,60,62))
    part(lambda m:stroke(m,p.ant+jj[2],11*k,255),d0,14);part(lambda m:cv2.circle(m,tuple(int(v) for v in p.ball+jj[2]),int(23*k),255,-1,cv2.LINE_AA),(255,200,60),14);part(lambda m:fill(m,p.body[::3]+jj[3],255),d1,26);part(lambda m:fill(m,ell(p.B(-.05,.42),p.a*.66,p.b*.42,p.t,18)+jj[3],255),(120,222,206),7)
    for i,e in enumerate(p.eyes):part(lambda m:fill(m,ell(e,p.r,p.r*1.16,p.t,16)+jj[4+i],255),(255,252,244),9);part(lambda m:fill(m,ell(e+np.array([p.r*.28,0]),p.r*.48,p.r*.6,0,12)+jj[4+i],255),(44,30,62),5)
    part(lambda m:fill(m,p.grin(1.1)+jj[3],255),(150,30,70),5);limb(p.legs[1],6,d0);part(lambda m:fill(m,p.shoe(1,1.1)+jj[6],255),(238,82,74));limb(p.arms[1],7,d1);part(lambda m:cv2.circle(m,tuple(int(v) for v in p.hands[1]+jj[7]),int(28*k),255,-1,cv2.LINE_AA),(255,246,230))
    return np.clip(im*(1.06-.22*(((xx/W-.45)**2+(yy/H-.4)**2)))[...,None],0,255).astype('u1')
# ---------------------------------------------------------------- 7. printed comic: on twos, dots, off-register plates, no motion blur
def dots(t,pitch,ang,soft=1.1):c,s=np.cos(ang)*pitch_(pitch),np.sin(ang)*pitch_(pitch);u,v=xx*c+yy*s,-xx*s+yy*c;d=np.hypot(u%1-.5,v%1-.5)*pitch;return np.clip((np.sqrt(np.clip(t,0,1.2))*pitch*.62-d)*soft+.5,0,1)
pitch_=lambda p:1/p
def comic(f,p):
    g=f-f%2;k=p.k;im=np.ones((H,W,3),'f4')*np.array(hx('2A1AA8'));cx,cy=p.hands[1] if p.punch>.2 else (p.C[0]+150*k,p.C[1]);cx=float(np.clip(cx,700,1300));a=np.arctan2(yy-cy,xx-cx);rr=np.hypot(xx-cx,yy-cy)
    w=np.clip(np.sin(a*13+g*.8)*rr/13+.5,0,1);im=MIX(im,w,hx('FF2E88'));im=MIX(im,dots(np.clip(1.15-rr/620,0,1),24,.3),hx('FFE600'));im=MIX(im,dots(np.clip((yy-560)/700,0,.8),18,.9)*.9,hx('16C8F0'))
    q=np.zeros((H,W),'u1');r=np.random.default_rng(int(g))
    for i in range(26):an=r.uniform(0,6.28);r0=r.uniform(560,820);d=np.array([np.cos(an),np.sin(an)]);n=np.array([-d[1],d[0]]);c=np.array([cx,cy]);fill(q,[c+d*r0,c+d*2200+n*r.uniform(8,24),c+d*2200-n*r.uniform(8,24)],255)
    im=MIX(im,q/255.,(14,8,34));INK=(16,8,36)
    if 94<=f<105 and k<1.5:                                         # impact
        u=(g-94)/11;R=300*(1+.35*np.exp(-u*7));t=np.arange(36)/36*2*np.pi;Rr=np.where(np.arange(36)%2,R*.62,R*(1+.16*np.sin(np.arange(36)*2.7)));h_=Pose(96).hands[1];c=np.array([h_[0]+225,h_[1]-165]);s=np.stack([c[0]+1.45*Rr*np.cos(t),c[1]+Rr*np.sin(t)],1);m=mask(lambda m:fill(m,s,255));im=MIX(im,cv2.dilate(m,np.ones((19,19))),INK);im=MIX(im,m,hx('FFE600'));im=MIX(im,m*dots(np.clip((yy-c[1]+90)/300,0,.9),16,.6),hx('FF7A1A'))
        t=text('POW!','bang.woff',270);th,tw=t.shape;M=cv2.getRotationMatrix2D((tw/2,th/2),9,1.+.25*np.exp(-u*7));M[:,2]+=np.array([c[0]-tw/2,c[1]-th/2]);tm=cv2.warpAffine(t,M,(W,H)).astype('f4')/255
        for d in range(22,0,-4):im=MIX(im,cv2.dilate(cv2.warpAffine(tm,np.float32([[1,0,d*.8],[0,1,d]]),(W,H)),np.ones((15,15))),INK)
        im=MIX(im,cv2.dilate(tm,np.ones((15,15))),INK);im=MIX(im,tm,(255,255,255));im=MIX(im,tm*np.clip((yy-c[1])/60+.2,0,1),hx('FF2E88'))
    # hero: colour plate printed off-register under the line plate
    C=np.zeros((H,W,3),'u1');A=np.zeros((H,W),'u1');Ln=np.zeros((H,W),'u1')
    def pt(fn,c):fn(C,c);fn(A,255)
    def ln(q_,w,cl=True):stroke(Ln,q_,w,255,cl)
    T,D=hx('17E0CC'),hx('0A7FA8');lw=9*k
    def limb(c,col,w=34):
        X=np.zeros((H,W),'u1');stroke(X,c,w*k+2*lw,255);Y=np.zeros((H,W),'u1');stroke(Y,c,w*k,255);Ln[X>0]=X[X>0];Ln[Y>0]=np.minimum(Ln[Y>0],255-Y[Y>0]);pt(lambda i,v:stroke(i,c,w*k,v),col)
    def shape(q_,col,w=1.):fill(Ln,q_,0);pt(lambda i,v:fill(i,q_,v),col);ln(q_,lw*w)
    fist=lambda i,s=1.:shape(ell(p.hands[i],38*k*s,34*k*s,0,9),(255,255,255))
    limb(p.arms[0],D);fist(0);limb(p.legs[0],D);shape(p.shoe(0,1.2),hx('C2185B'));limb(p.ant,D,9);shape(ell(p.ball,24*k,24*k),hx('FFE600'));shape(p.body,T,1.5)
    B=mask(lambda m:fill(m,p.body,255));sh=np.clip(B-cv2.warpAffine(B,np.float32([[1,0,-34*k],[0,1,-26*k]]),(W,H)),0,1);X=Ln.copy()
    for e in p.eyes:shape(ell(e,p.r*1.05,p.r*(1.2 if p.punch<.4 else .95),p.t),(255,255,255));fill(Ln,ell(e+np.array([p.r*.35,p.r*.05]),p.r*.42,p.r*.5),255)
    if p.punch>.2:stroke(Ln,[p.eyes[0]+np.array([-p.r*1.1,-p.r*1.35]),p.eyes[0]+np.array([p.r*.9,-p.r*.62])],lw*1.8,255);stroke(Ln,[p.eyes[1]+np.array([-p.r*.8,-p.r*.62]),p.eyes[1]+np.array([p.r*1.1,-p.r*1.35])],lw*1.8,255)
    shape(p.grin(1.25),hx('B0123E'));limb(p.legs[1],D);shape(p.shoe(1,1.2),hx('FF3B6B'));limb(p.arms[1],T);fist(1,1.+.7*p.punch)
    ht=np.clip(1-np.abs(yy-yy),0,1)
    C=C.astype('f4');bs=sh*(1-(C.min(2)>250));C=MIX(C,bs*(C[...,1]>200)*(C[...,0]<60),hx('0A8FC0'));bd=cv2.warpAffine(B,np.float32([[1,0,-74*k],[0,1,-56*k]]),(W,H));C=MIX(C,np.clip(B-bd,0,1)*dots(np.full((H,W),.42,'f4'),13,.7)*(C[...,1]>200)*(C[...,0]<60),hx('0A8FC0'))
    im=MIX(im,cv2.dilate(np.maximum(A,Ln),np.ones((int(9*k),)*2)).astype('f4')/255,(255,255,255));dx=8*k
    for ch,(ox,oy) in enumerate(((-dx,-dx*.4),(dx*.2,dx*.2),(dx,dx*.5))):M=np.float32([[1,0,ox],[0,1,oy]]);a_=cv2.warpAffine(A,M,(W,H)).astype('f4')/255;c_=cv2.warpAffine(C[...,ch],M,(W,H));im[...,ch]=im[...,ch]*(1-a_)+c_*a_
    im=MIX(im,Ln/255.,INK);o=im.copy()
    for ch,d in((0,-5),(2,5)):o[...,ch]=cv2.warpAffine(im[...,ch],np.float32([[1,0,d],[0,1,0]]),(W,H),borderMode=cv2.BORDER_REPLICATE)
    o*=(.95+.09*P1)[...,None]
    if k<1.5:o[:26]=o[-26:]=248;o[:,:26]=o[:,-26:]=248;[cv2.rectangle(o,(26,26),(W-27,H-27),INK,8)]
    return np.clip(o,0,255).astype('u1')
# ---------------------------------------------------------------- 8. anime sky: towering cloud, two-tone shadow, rim light, wind
def _clouds():                                                     # cumulus: a height field of puffs, lit from the sun, cut to three soft tones
    X=3*W//2;r=np.random.default_rng(7);hf=np.zeros((H,X),'f4');Y0,X0=np.mgrid[0:H,0:X].astype('f4')
    for cx,cy,s,n in((420,1010,1.15,150),(1560,1040,1.62,230),(2500,1010,1.1,140)):
        for _ in range(n):
            q=r.random();x=cx+r.normal(0,250*s)*(1-.62*q);y=cy-q**1.15*520*s;R=(34+r.random()**2*92)*s*(1.1-.45*q)
            y0,y1,x0,x1=max(0,int(y-R)),min(H,int(y+R)),max(0,int(x-R)),min(X,int(x+R))
            if y1>y0 and x1>x0:d=R*R-(X0[y0:y1,x0:x1]-x)**2-(Y0[y0:y1,x0:x1]-y)**2;hf[y0:y1,x0:x1]=np.maximum(hf[y0:y1,x0:x1],np.sqrt(np.maximum(d,0))+(d>0)*(60*(1-q)))
    n1=noise(60,71,X,H);a=np.clip(G(hf,1.2)/7,0,1);h=G(hf,5)+n1*26;h2=G(hf,26)
    gx,gy=cv2.Sobel(h,5,1,0,ksize=5)/128,cv2.Sobel(h,5,0,1,ksize=5)/128;g2x,g2y=cv2.Sobel(h2,5,1,0,ksize=5)/128,cv2.Sobel(h2,5,0,1,ksize=5)/128
    l=.5+.38*(gx*.6+gy*.9)/np.sqrt(1+gx**2+gy**2)+.42*(g2x*.7+g2y*.9)/np.sqrt(1+g2x**2+g2y**2)+.16*(1-Y0/H*1.5)
    t1,t2=ss(.40,.47,l)[...,None],ss(.60,.68,l)[...,None];c=np.array([112,164,226.])*(1-t1)+np.array([190,220,248.])*t1;c=c*(1-t2)+np.array([255,252,243.])*t2
    return np.dstack([c,a]).astype('f4')
import os
if os.path.exists('cl.npy'):CL=np.load('cl.npy')
else:CL=_clouds();np.save('cl.npy',CL.astype('f4'))
def anime(f,p):
    k=p.k;t=(yy/H)[...,None];im=np.array([16,74,196.])*(1-t)**1.3+np.array([126,214,250.])*(1-(1-t)**1.3);o=int((f-105)*9+430);u=max(0,int((f-105)*4)) if k<1.5 else 40
    c=np.roll(CL,-o,1)[:,:W];c=np.vstack([np.zeros((u,W,4),'f4'),c[:H-u]]);im=MIX(im,c[...,3],0)+c[...,:3]*c[...,3:];S=(330,150);d=np.hypot(xx-S[0],yy-S[1]);im+=(np.exp(-d/90)*230+np.exp(-d/420)*95)[...,None]*np.array([1,.96,.82])
    s=np.zeros((H,W),'u1');r=np.random.default_rng(int(f)//2);an0=np.arctan2(-.8,.55)
    for i in range(24):y=r.uniform(0,H*1.3);x=r.uniform(-200,W);L=r.uniform(300,900);dv=np.array([.62,-.78]) if k<1.5 else np.array([.8,-.6]);a=np.array([x,y]);n=np.array([.78,.62])*r.uniform(1.,3.6);fill(s,[a-n,a+dv*L,a+n],int(r.uniform(90,220)))
    far=np.clip(np.hypot((xx-p.C[0])/1.2,yy-p.C[1])/(330*k)-.75,0,1);im=MIX(im,s/255.*far,(255,255,255))
    g=max(0,p.gy-height(f)*0+ (max(0,f-104)*34 if k<1.5 else 40))
    for j,(c_,w_,h_) in enumerate(((hx('1E7F4F'),26,120),(hx('4CC25E'),30,86))):
        if g-h_<H:q=[(x,g+(0 if (i%2) else -h_*(.6+.4*np.sin(i*1.9+j)))) for i,x in enumerate(np.arange(-40-(f*40%(2*w_)),W+80,w_))];m=np.zeros((H,W),'u1');fill(m,[*q,(W+80,H+400),(-90,H+400)],255);im=MIX(im,m/255.,c_)
    LC=(20,52,84);C=im.astype('f4')
    def cel(fn,base,shade,rim=True,line=True):
        nonlocal C;m=mask(fn)
        if line:C=MIX(C,cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(7*k)|1,)*2)),LC)
        C=MIX(C,m,base);sh=np.clip(m-cv2.warpAffine(m,np.float32([[1,0,-26*k],[0,1,-30*k]]),(W,H)),0,1);C=MIX(C,sh,shade)
        if rim:q=np.clip(m-cv2.warpAffine(m,np.float32([[1,0,7*k],[0,1,8*k]]),(W,H)),0,1);C=MIX(C,q*.9,(255,250,226))
    T0,T1=(46,214,200),(20,140,170);D0,D1=(24,150,156),(18,92,130)
    L=lambda c,w:(lambda m:stroke(m,c,w*k,255));cel(L(p.arms[0],30),D0,D1);cel(lambda m:fill(m,ell(p.hands[0],27*k,26*k),255),(255,250,244),(176,196,230));cel(L(p.legs[0],32),D0,D1);cel(lambda m:fill(m,p.shoe(0,1.15),255),(206,52,64),(130,30,70));cel(L(p.ant,10),D0,D1,False);cel(lambda m:fill(m,ell(p.ball,22*k,22*k),255),(255,206,54),(240,140,40))
    cel(lambda m:fill(m,p.body,255),T0,T1);b=mask(lambda m:fill(m,ell(p.B(-.42,-.52),p.a*.17,p.b*.24,p.t+.5),255));C=MIX(C,b*.85,(226,255,250))
    for i,e in enumerate(p.eyes):                                      # big wet eyes with a gradient iris
        R=p.r*1.12;m=mask(lambda m:fill(m,ell(e,R,R*1.28,p.t),255));C=MIX(C,mask(lambda m:fill(m,ell(e+np.array([0,-R*.05]),R*1.1,R*1.4,p.t),255)),LC);C=MIX(C,m,(255,255,255));z=e+np.array([R*.24,R*.02]);ir=mask(lambda m:fill(m,ell(z,R*.66,R*.98,p.t),255))*m;gv=np.clip((yy-z[1])/(R*1.9)+.5,0,1)[...,None];C=C*(1-ir[...,None])+ir[...,None]*(np.array([44,26,96.])*(1-gv)+np.array([240,96,170.])*gv);C=MIX(C,mask(lambda m:fill(m,ell(z,R*.28,R*.44),255))*m,(20,12,44));C=MIX(C,mask(lambda m:[fill(m,ell(z+np.array([-R*.24,-R*.48]),R*.26,R*.30),255),fill(m,ell(z+np.array([R*.26,R*.45]),R*.13,R*.15),255)]),(255,255,255))
        C=MIX(C,mask(lambda m:fill(m,ell(e+np.array([(-1,1)[i]*R*.35,R*1.75]),R*.52,R*.20,p.t),255))*.55,(255,130,150))
    gm=mask(lambda m:fill(m,p.grin(1.25),255));C=MIX(C,cv2.dilate(gm,np.ones((int(5*k),)*2)),LC);C=MIX(C,gm,(170,30,62));C=MIX(C,gm*mask(lambda m:fill(m,ell(p.mouth+np.array([0,34])*k,26*k,16*k),255)),(255,128,130))
    cel(L(p.legs[1],33),D0,D1);cel(lambda m:fill(m,p.shoe(1,1.15),255),(240,70,72),(168,38,80));cel(L(p.arms[1],31),T0,T1);cel(lambda m:fill(m,ell(p.hands[1],28*k,27*k),255),(255,250,244),(176,196,230))
    im=C;v=np.array([W/2-S[0],H/2-S[1]])
    for u_,R,c_ in((.5,60,(120,255,210)),(.85,26,(255,220,140)),(1.35,110,(150,190,255)),(1.7,46,(255,170,220))):im=im+(np.clip((R-np.hypot(xx-S[0]-v[0]*u_,yy-S[1]-v[1]*u_))*.3,0,1)*.12)[...,None]*np.array(c_)
    b=cv2.resize(cv2.GaussianBlur(cv2.resize(np.maximum(im-225,0),(W//4,H//4)),(0,0),7),(W,H));return np.clip(im+b*.8,0,255).astype('u1')
