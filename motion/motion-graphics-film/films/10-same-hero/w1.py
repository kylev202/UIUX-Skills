from core import *
# ---------------------------------------------------------------- 1. rubber-hose film, 1930s: ink on painted watercolour, 24 fps, scratches
PAPR=noise(9,1,oc=2);WASH=noise(260,2,2*W,H);WASH2=noise(70,3,2*W,H)
def _hill(seed,base,amp):x=np.arange(2*W);r=np.random.default_rng(seed);return base+sum(amp/(i+1)*np.sin(2*np.pi*(i+1)*x/(2*W)*2+r.random()*7) for i in range(4))
def _bg():
    Y=np.arange(H)[:,None];im=205+30*(1-Y/H)*np.ones((H,2*W))-34*WASH;cl=np.clip((WASH-.55)*5,0,1)*(Y<430);im+=26*cl
    for s,b,a,v in((1,560,60,168),(2,660,45,136),(3,750,26,108)):m=G((Y>_hill(s,b,a)[None]).astype('f4'),2);im=im*(1-m)+m*(v+34*(WASH2-.5)+22*(WASH-.5))
    r=np.random.default_rng(4);im=im.astype('f4');lay=np.clip(im,0,255).astype('u1')
    for i in range(7):
        x=int(180+i*545+r.integers(-60,60));q=r.uniform(.8,1.25)
        for X in(x,x-2*W):fill(lay,[(X-14,850),(X-9,850-190*q),(X+9,850-190*q),(X+16,850)],70);[cv2.circle(lay,(int(X+a*q),int(850-(210+b)*q)),int(c*q),92,-1,cv2.LINE_AA) for a,b,c in((0,60,82),(-62,20,60),(62,22,62))];cv2.circle(lay,(int(X-22*q),int(850-290*q)),int(40*q),122,-1,cv2.LINE_AA)
    im=G(lay,1.6)+20*(WASH2-.5);m=(Y>846);im=np.where(m,176+30*(WASH2-.5)-20*(Y-846)/230,im);im[846:852]=60;return im.astype('f4')
BGF=_bg()
def film(f,p):
    o=int(f*24)%(2*W);im=np.roll(BGF,-o,1)[:,:W].copy();im=np.clip(im,0,255).astype('u1');k=p.k;K=14;w=11*k
    cv2.ellipse(im,(int(p.cx+10),int(p.gy+8)),(int(120*k),int(15*k)),0,0,360,96,-1,cv2.LINE_AA)
    def limb(c,wd):stroke(im,c,wd,K)
    def glove(h,s=1):cv2.circle(im,tuple(int(v) for v in h),int(36*k*s),K,-1,cv2.LINE_AA);cv2.circle(im,tuple(int(v) for v in h),int(28*k*s),244,-1,cv2.LINE_AA);[stroke(im,[h+np.array([d-3,-14])*k,h+np.array([d+3,8])*k],4*k,K) for d in(-9,5)]
    def shoe(i):fill(im,p.shoe(i,1.24),K);fill(im,p.shoe(i,1.0),205);
    limb(p.arms[0],w*1.5);glove(p.hands[0]);limb(p.legs[0],w*1.5);shoe(0);stroke(im,p.ant,w,K);cv2.circle(im,tuple(int(v) for v in p.ball),int(24*k),K,-1,cv2.LINE_AA);cv2.circle(im,tuple(int(v) for v in p.ball-5*k),int(7*k),235,-1,cv2.LINE_AA)
    stroke(im,p.body,w*1.5,K,True);fill(im,p.body,92);fill(im,ell(p.B(.30,-.02),p.a*.66,p.b*.72,p.t),240)
    for e in p.eyes:
        fill(im,ell(e,p.r*.92,p.r*1.45),K);fill(im,ell(e,p.r*.72,p.r*1.24),250);c=e+np.array([4,8])*k;t=np.linspace(-.25,2*np.pi-1.05,26);fill(im,np.vstack([[c],np.stack([c[0]+p.r*.52*np.cos(t),c[1]+p.r*.86*np.sin(t)],1)]),K)     # pie-cut pupils
    fill(im,p.grin(1.25),K);fill(im,ell(p.mouth+np.array([0,22])*k,16*k,9*k),170);limb(p.legs[1],w*1.5);shoe(1);limb(p.arms[1],w*1.5);glove(p.hands[1])
    r=np.random.default_rng(int(f*7));a=im.astype('f4')*(1+.07*(r.random()-.5));a+=r.normal(0,11,(H//2,W//2)).astype('f4').repeat(2,0).repeat(2,1)*.8
    for i in range(3):x=int(r.integers(0,W));a[:,x:x+2]+=r.choice([-70,60])*(r.random()>.35)
    for i in range(7):cv2.ellipse(a,(int(r.integers(0,W)),int(r.integers(0,H))),(int(r.integers(2,8)),int(r.integers(1,4))),float(r.integers(0,180)),0,360,float(r.choice([20,235])),-1)
    v=np.clip(1.22-1.0*(((xx/W-.5)*1.5)**2+((yy/H-.5)*1.6)**2),0,1);a=np.clip(a*v,0,255)[...,None]/255;im=(a**1.05*np.array([255,238,205]))
    if f<9:R=170+f**1.9*22;im*=np.clip((R-np.hypot(xx-p.C[0],yy-p.C[1]))*.35+.5,0,1)[...,None]
    return cv2.warpAffine(im.astype('u1'),np.float32([[1,0,r.normal()*1.6],[0,1,r.normal()*2.2]]),(W,H),borderMode=cv2.BORDER_REPLICATE)
# ---------------------------------------------------------------- 2. vector arcade: only glowing lines
def neon(f,p):
    im=np.zeros((H,W,3),'u1');k=p.k;hz=600;C1,C2,C3,C4=hx('FF2FB3'),hx('27E8FF'),hx('FFE14A'),hx('8A4BFF')
    for i in range(16):y=hz+ (H-hz)*((i+0)/15)**2.2;stroke(im,[(0,y),(W,y)],3,C4)
    o=(f*24/170)%1
    for i in range(-16,17):x=(i-o)*170;stroke(im,[(960+x*.34,hz),(960+x*2.0*1.3,H)],3,C4)
    x=[-100];pts=[];r=np.random.default_rng(3);xs=np.arange(0,2600,130)-(f*7)%130;hs=r.uniform(30,190,60);n0=int(f*7//130)
    stroke(im,[(a,hz-hs[(i+n0)%60]*(1-.0*i)) for i,a in enumerate(xs)],4,C1);stroke(im,[(0,hz),(W,hz)],5,C1)
    for i in range(10):
        y=140+i*30;c=1-((y-290)/170)**2
        if c>0:w=170*np.sqrt(c);stroke(im,[(1420-w,y),(1420+w,y)],4,C3)
    ox=p.cx-(f-23)*30;                                               # the spike it clears
    for d in(0,70):stroke(im,[(ox-45+d,850),(ox+d,740),(ox+45+d,850)],7,C1,True)
    stroke(im,[(0,852),(W,852)],5,C2);L=7*k
    sil=np.zeros_like(im);
    for c in p.legs+p.arms:stroke(sil,c,26*k,(255,)*3)
    fill(sil,p.body,(255,)*3);im[sil[...,0]>90]=(im[sil[...,0]>90]*.06).astype('u1')
    for c,q in((p.legs[0],C4),(p.arms[0],C4),(p.legs[1],C2),(p.arms[1],C2)):stroke(im,c[::4],L,q)
    im2=np.zeros((H,W),'u1');fill(im2,p.body,255);im[im2>0]=0
    stroke(im,ell(p.C,p.a,p.b,p.t,16,2.2),L,C2,True);[stroke(im,p.shoe(i)[::4],L,(C4,C2)[i],True) for i in(0,1)];[stroke(im,ell(e,p.r*.85,p.r*1.05,0,8),L*.8,C3,True) or fill(im,ell(e+np.array([8,0])*k,p.r*.3,p.r*.4,0,4),C3) for e in p.eyes];stroke(im,p.grin()[::3],L*.8,C1,True);stroke(im,p.ant[::4],L,C2);stroke(im,ell(p.ball,18*k,18*k,f*.3,4),L,C3,True);stroke(im,p.legs[1][::4],L,C2);stroke(im,p.arms[1][::4],L,C2);[stroke(im,ell(h,22*k,22*k,0,6),L*.8,(C4,C2)[i],True) for i,h in enumerate(p.hands)]
    a=im.astype('f4');s=cv2.resize(a,(W//4,H//4),interpolation=cv2.INTER_AREA);gl=cv2.resize(G(s,2.2)*1.5+G(s,9)*1.8,(W,H));a=a*.95+gl+np.minimum(a,a.min(2)[...,None]*0+a.max(2)[...,None])*.35;a+=np.array([10,4,26]);a*=(.86+.14*np.cos(yy*np.pi*2/4))[...,None];return np.clip(a,0,255).astype('u1')
# ---------------------------------------------------------------- 3. eight bits: 240x135, a fixed palette, hard steps
PF=ImageFont.truetype('pix.woff',8)
def ptxt(im,s,x,y,c):m=Image.new('1',(240,135));ImageDraw.Draw(m).text((x,y),s,font=PF,fill=1);im[np.array(m)]=c
def bit8(f,p):
    g=f-f%2;q=p.scale(1/8);w,h=240,135;im=np.zeros((h,w,3),'u1');P=[hx(c) for c in('2B1B5A','5A2A8C','C43E8F','FF8A5C','FFD36B')];K=hx('150C2E')
    b=[(0,40),(40,62),(62,80),(80,92),(92,106)]
    for (a,z),c in zip(b,P):im[a:z]=c
    for (a,z),c in zip(b[1:],P[1:]):im[a-2:a:2,::2]=c;im[a-1:a:2,1::2]=c
    cv2.circle(im,(178,66),20,hx('FFF1B8'),-1)
    for i in range(6):x=(i*52-g*1)%312-40;[cv2.rectangle(im,(x+a,100-a//2*2-6),(x+44-a,106),hx('43216E'),-1) for a in range(0,22,4)]
    for i in range(17):
        x=int(i*16-(g*3)%16);im[106:135,max(0,x):max(0,x+16)]=hx('7A3B2E')
        if 0<=x+15<240:im[106:135,max(0,x+15)]=K;im[120,max(0,x):max(0,x+16)]=K
        im[106:109,max(0,x):max(0,x+16)]=hx('5BD06A');im[109:111,max(0,x):max(0,x+16):3]=hx('5BD06A')
    hit=f>=38;bx=int(850/8+3-(f-38)*3)
    if p.k<1.5:
        for d in(-32,-16,0,16,32):
            on=d==0;yb=int(24-(4 if hit and f<41 and on else 0));x=bx+d
            if -16<x<240:cv2.rectangle(im,(x-8,yb),(x+7,yb+15),K,-1);cv2.rectangle(im,(x-7,yb+1),(x+6,yb+14),hx('FFB52E') if on and not hit else hx('B5613A'),-1);im[yb+3:yb+5,max(0,x-5):max(0,x-3)]=hx('FFF1B8')
        if hit:u=f-38;y=int(20-u*3+u*u*.18);r=abs(int(6*np.cos(g*.8)))+1;cv2.ellipse(im,(bx,y),(r,7),0,0,360,K,-1);cv2.ellipse(im,(bx,y),(max(0,r-1),6),0,0,360,hx('FFE35A'),-1)
        ptxt(im,'1UP',8,5,hx('FFFFFF'));ptxt(im,'%06d'%(4100+(100 if hit else 0)),8,14,hx('FFFFFF'));ptxt(im,'WORLD',184,5,hx('FFFFFF'));ptxt(im,'3-8',192,14,hx('FFFFFF'))
    s=np.zeros((h,w),'u1');k=q.k;T,D,Y=hx('2BD4C0'),hx('12808A'),hx('FFD23A')
    ly=np.zeros((h,w,3),'u1');M=np.zeros((h,w),'u1')
    def d(fn,c):fn(ly,c);fn(M,255)
    for c in(q.legs[0],q.arms[0]):d(lambda i,v:stroke(i,c,28*k,v,aa=False),D)
    d(lambda i,v:fill(i,q.shoe(0,1.1),v,False),hx('A3262E'));d(lambda i,v:stroke(i,q.ant,8*k,v,aa=False),D);d(lambda i,v:cv2.circle(i,tuple(int(a) for a in q.ball),max(2,int(20*k)),v,-1),Y);d(lambda i,v:fill(i,q.body,v,False),T)
    B=np.zeros((h,w),'u1');fill(B,q.body,255,False);sh=cv2.warpAffine(B,np.float32([[1,0,-2*max(1,p.k)],[0,1,-3*max(1,p.k)]]),(w,h));ly[(B>0)&(sh==0)]=D
    for e in q.eyes:e=np.round(e);r=max(2,int(round(q.r*.75)));cv2.rectangle(ly,(int(e[0]-r+1),int(e[1]-r)),(int(e[0]+r-1),int(e[1]+r)),(255,255,255),-1);cv2.rectangle(ly,(int(e[0]),int(e[1]-r//2)),(int(e[0]+r-1),int(e[1]+r//2)),K,-1)
    fill(ly,q.grin(1.1),hx('8C1D3F'),False)
    for c in(q.legs[1],q.arms[1]):d(lambda i,v:stroke(i,c,28*k,v,aa=False),D if c is q.legs[1] else T)
    d(lambda i,v:fill(i,q.shoe(1,1.1),v,False),hx('E23B3B'));[d(lambda i,v:cv2.circle(i,tuple(int(a) for a in z),max(2,int(22*k)),v,-1),(255,255,255)) for z in q.hands[1:]]
    O=cv2.dilate(M,cv2.getStructuringElement(cv2.MORPH_CROSS,(3,3)));im[O>0]=K;im[M>0]=ly[M>0]
    a=cv2.resize(im,(W,H),interpolation=cv2.INTER_NEAREST).astype('f4');a*=np.where((yy.astype(int)%8)>=6,.80,1.)[...,None];return np.clip(a*1.05,0,255).astype('u1')
# ---------------------------------------------------------------- 4. early 3D: 384x216, flat triangles, snapped corners, 15-bit dither, fog
BAY=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]],'f4')/16-.47
def sph(c,a,b,d,rot,nu=8,nv=6):
    V=np.array([(a*np.sin(v)*np.cos(u),-b*np.cos(v),d*np.sin(v)*np.sin(u)) for v in np.linspace(0,np.pi,nv) for u in np.arange(nu)/nu*2*np.pi]);x=V[:,0]*np.cos(rot)-V[:,1]*np.sin(rot);y=V[:,0]*np.sin(rot)+V[:,1]*np.cos(rot);V=np.stack([x+c[0],y+c[1],V[:,2]+c[2]],1);T=[]
    for i in range(nv-1):
        for j in range(nu):p,q,r,s=i*nu+j,i*nu+(j+1)%nu,(i+1)*nu+(j+1)%nu,(i+1)*nu+j;T+=[(p,q,r),(p,r,s)]
    return V[np.array(T)]
def prism(p0,p1,r0,r1,z0,z1):
    d=np.r_[np.asarray(p1)-p0,z1-z0];d=d/(np.linalg.norm(d)+1e-6);u=np.cross(d,[0,0,1.]);u/=np.linalg.norm(u)+1e-6;v=np.cross(d,u);R=[(np.cos(a),np.sin(a)) for a in(.6,2.2,3.75,5.3)];A=[np.r_[p0,z0]+r0*(c*u+s*v) for c,s in R];B=[np.r_[p1,z1]+r1*(c*u+s*v) for c,s in R];T=[]
    for i in range(4):j=(i+1)%4;T+=[(A[i],A[j],B[j]),(A[i],B[j],B[i])]
    return np.array(T+[(B[0],B[1],B[2]),(B[0],B[2],B[3])])
def poly3(f,p):
    w,h=384,216;q=p.scale(.2);k=q.k;im=np.zeros((h,w,3),'f4');Y,X=np.mgrid[0:h,0:w].astype('f4');hz=104;FOG=np.array([150,178,222.]);t=np.clip(Y/hz,0,1)[...,None];im[:]=np.array([58,92,190.])*(1-t)+FOG*t
    z=1/np.maximum(Y-hz,.5);u=(X-w/2)*z*22+f*1.52;v=z*620;ch=((np.floor(u*.5)+np.floor(v*.9))%2)[...,None];g=ch*np.array([92,176,74.])+(1-ch)*np.array([66,140,62.]);path=((Y>164)&(Y<184))[...,None];g=np.where(path,np.array([206,164,104.])-26*((np.floor(u*2.2)%2)[...,None]),g);fg=np.clip((Y-hz)/52,0,1)[...,None]**.8;im=np.where((Y>hz)[...,None],g*fg+FOG*(1-fg),im)
    tri=[]
    def add(T,c,zb=0):
        n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);n/=np.linalg.norm(n,axis=1)[:,None]+1e-6;n*=np.sign(n[:,2])[:,None]+(n[:,2]==0)[:,None];l=np.clip(n@np.array([-.45,-.70,.55]),0,1)*.72+.40
        for a,s in zip(T,l):tri.append((a[:,2].mean()+zb,a,np.array(c)*s))
    for i in range(9):                                               # blocky trees slide by
        d=(.55,.75,1.)[i%3];x=((i*97-f*5.2*d)%(w+160))-80;y=hz+[14,26,44][i%3];s=[26,38,58][i%3];zz=-900+100*(i%3);fo=[.45,.7,1][i%3]
        for a,b in((0,1.),(.55,.72)):
            for e in range(3):x0,x1=x-s*.5*b+e*s*b/3,x-s*.5*b+(e+1)*s*b/3;add(np.array([[(x0,y-s*(.25+a),zz),(x1,y-s*(.25+a),zz),(x,y-s*(1.25+a),zz)]]),np.array([(40,120,70),(56,150,84),(34,100,62)][e])*fo*1.15+FOG*(1-fo)*.8,a)
    co,si=.92,.39
    def yaw(T):T=T.copy();x=T[...,0]-q.cx;zv=T[...,2].copy();T[...,0]=q.cx+x*1.0+zv*si;return T
    Z=52*k*1.;T0,D0=np.array(hx('2CD6C8')),np.array(hx('1A8F98'))
    for i in(0,1):
        s=(-1,1)[i];L=q.legs[i];add(yaw(prism(L[0],L[6],17*k,15*k,s*Z,s*Z)),D0);add(yaw(prism(L[6],L[-1],15*k,14*k,s*Z,s*Z)),D0);c,a=q.feet[i];add(yaw(sph((*(c+np.array([14,-2])*k),s*Z),48*k,26*k,30*k,a,6,4)),hx('E8443A'),4*k)
        A=q.arms[i];z0=s*92*k;add(yaw(prism(A[0],A[6],16*k,14*k,z0,z0)),T0,(60*k if i else -60*k));add(yaw(prism(A[6],A[-1],14*k,13*k,z0,z0)),T0,(60*k if i else -60*k));add(yaw(sph((*q.hands[i],z0),26*k,26*k,26*k,0,6,4)),(250,246,236),(70*k if i else -60*k))
    add(yaw(sph((*q.C,0),q.a,q.b,94*k,q.t,9,7)),T0);add(yaw(prism(q.ant[0],q.ant[-1],7*k,5*k,0,0)),D0);add(yaw(sph((*q.ball,0),20*k,20*k,20*k,0,6,4)),hx('FFC928'))
    if p.k<1.5:
        gx=q.cx+44-(f-53)*7.;a=f*.32;O=[(np.cos(a+i*np.pi/2)*13,0,np.sin(a+i*np.pi/2)*13) for i in range(4)]
        if f<53.5:
            for d in(-22,22):add(np.array([[np.array(O[i])+(gx,116,0),np.array(O[(i+1)%4])+(gx,116,0),(gx,116+d,0)] for i in range(4)]),hx('FF4FA0'),600)
        else:
            for i in range(10):an=i*.63;R=(f-53)*7;add(np.array([[(gx+np.cos(an)*R,116+np.sin(an)*R,0),(gx+np.cos(an)*R+7,116+np.sin(an)*R,0),(gx+np.cos(an)*R+3,116+np.sin(an)*R-8,0)]]),hx('FFE35A'),600)
    cv2.ellipse(im,(int(q.cx+4),int(q.gy+3)),(int(118*k),int(16*k)),0,0,360,(96,82,60),-1)
    for _,T,c in sorted(tri,key=lambda a:a[0]):cv2.fillConvexPoly(im,np.round(T[:,:2]).astype('i4'),tuple(float(v) for v in np.clip(c,0,255)))
    ex=30*k
    for e in q.eyes:e=e+np.array([ex*.45,0]);cv2.fillConvexPoly(im,np.round(ell(e,q.r*.86,q.r*1.12,0,6)).astype('i4'),(248,248,248));cv2.fillConvexPoly(im,np.round(ell(e+np.array([q.r*.28,0]),q.r*.44,q.r*.62,0,6)).astype('i4'),(24,18,40))
    cv2.fillConvexPoly(im,np.round(q.grin(1.05)[::3]+np.array([ex*.45,0])).astype('i4'),(120,24,52))
    A=q.arms[1]
    im=im+np.tile(BAY,(h//4,w//4))[...,None]*11;im=np.floor(np.clip(im,0,255)/8)*8.2;return cv2.resize(np.clip(im,0,255).astype('u1'),(W,H),interpolation=cv2.INTER_NEAREST)
