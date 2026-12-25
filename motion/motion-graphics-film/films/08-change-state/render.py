import sys,os;from base import *
cv2.setNumThreads(1);LIQ=np.load('liq.npy',mmap_mode='r');G=lambda a,s:cv2.GaussianBlur(np.asarray(a,'f4'),(0,0),s);ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));col=lambda *c:np.array(c,'f4')
N1,N2,N3=noise(420,11),noise(90,12),noise(26,13,oc=3);BR=cv2.blur(np.random.default_rng(2).random((H,W)).astype('f4'),(161,1));BR=(BR-BR.mean())/BR.std()
def splat(q,w=None,s=2.):                                      # bilinear at half res for speed, then blur
    x=q[:,0]/2;y=q[:,1]/2;i=np.floor(x).astype(int);j=np.floor(y).astype(int);a=x-i;b=y-j;o=np.zeros(H//2*W//2,'f8');w=1 if w is None else w
    for dx,dy,ww in((0,0,(1-a)*(1-b)),(1,0,a*(1-b)),(0,1,(1-a)*b),(1,1,a*b)):
        I=i+dx;J=j+dy;k=(I>=0)&(I<W//2)&(J>=0)&(J<H//2);o+=np.bincount((J*(W//2)+I)[k],(ww*w)[k],H//2*W//2)
    return cv2.resize(G(o.reshape(H//2,W//2).astype('f4'),s),(W,H),interpolation=cv2.INTER_CUBIC)
def env(nx,ny,nz,t):                                           # a dark studio: strip lights, a cool sky, a warm floor
    rx=2*nz*nx;ry=2*nz*ny;v=-ry;o=np.zeros(nx.shape+(3,),'f4')
    o+=ss(-.2,1,v)[...,None]*col(.16,.24,.42)+ss(-.1,1,-v)[...,None]*col(.20,.09,.15)+.035
    b=lambda x,c,w,e:ss(c-w-e,c-w,x)*(1-ss(c+w,c+w+e,x))
    o+=(b(v+.12*rx,.52,.13,.10)*(.45+.55*ss(-1,.6,rx+.5*np.sin(t*1.3))))[...,None]*col(2.1,2.25,2.5);o+=(b(rx-.25*v,.72+.12*np.sin(t*2),.07,.08))[...,None]*col(1.5,1.7,2.2);o+=(b(rx+.3*v,-.80,.09,.1))[...,None]*col(1.7,.75,1.35);o+=b(v,-.42,.05,.14)[...,None]*col(1.2,.62,.40)
    return o
def bevel(mask,R,soft):
    d=cv2.distanceTransform((mask>.5).astype('u1'),cv2.DIST_L2,5);u=np.clip(d/R,0,1);return G(R*np.sqrt(1-(1-u)**2),soft)
def normal(h):
    h=np.asarray(h,'f4')
    gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)/8;gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)/8;n=1/np.sqrt(1+gx*gx+gy*gy);return -gx*n,-gy*n,n
# cracks for the cold metal
_r=np.random.default_rng(8);_p=_r.random((46,2))*[W,560]+[0,300];_d=np.sort(np.stack([np.hypot(xx+38*N2-p[0],yy+38*N2-p[1]) for p in _p]),0)[:2];CR=np.exp(-((_d[1]-_d[0])/3.2)**2)
HS=bevel(SOLID,15,1.3)
def solid(f):
    keep=ss(-.4,.8,TM-f)*SOLID;h=HS;crk=CR*ss(12,19,f+6*N1);nx,ny,nz=normal(h-3*crk*0);t=f/30
    c=env(nx,ny,nz,t*.7+.4)*.75;fl=(nz>.985)[...,None];face=(.17+.15*(1-(yy-340)/430)+.022*BR+.38*np.exp(-((xx-.55*yy-(-700+f*150))/130)**2))[...,None]*col(.86,.97,1.15);m=G((nz>.985).astype('f4'),1.)[...,None];c=c*(1-m)+face*m
    heat=np.exp(-np.clip(TM-f,0,30)/3.0)*ss(9,17,f)+.9*crk*ss(12,18,f);c=c*(1-.6*np.clip(heat,0,1))[...,None]+bb(heat);return c,keep
def bb(h):h=np.clip(h,0,1.3)[...,None];return h**1.2*col(2.6,.62,.10)+h**4*col(.9,1.5,1.0)
def liquid(q,f,act):
    d=splat(q[act],s=3.0) if act.any() else np.zeros((H,W),'f4');d/=90000/((SOLID>.5).sum()/4);k=ss(46,60,f)
    if k>0:                                                    # once gathered, the letter edges tighten but keep breathing
        t=f/30;wx=(5*np.sin(yy/46+t*11)+3*np.sin(yy/21-t*17))*(1.25-.6*ss(60,72,f));wy=5*np.sin(xx/70+t*9);L=cv2.remap(LIQUID,np.asarray(xx+wx,'f4'),np.asarray(yy+wy,'f4'),cv2.INTER_LINEAR);d=d*(1-k)+k*(.42*np.minimum(d,1)+.62*G(L,3.2))
    a=ss(.26,.44,d);t=f/30;h=bevel(d>.35,46,6.5);ins=np.clip(h/46,0,1);h=h+ins*(6*np.sin(xx/95+N1*5+t*8)*np.cos(yy/62+N1*4-t*6)+9*G(np.minimum(d,1.4),14));nx,ny,nz=normal(h*1.15);c=env(nx,ny,nz,t*1.6)
    hot=np.clip(1.15-(f-24)/24,0,1)*np.clip(.35+.9*N1-.25*ny,0,1.2);c=c*(1-.55*np.clip(hot,0,1))[...,None]+bb(hot*.95);c+=ins[...,None]*.02;return c,a
# gas: 420k motes, each starting where a drop was
NG=420000
_L=np.array(LIQ[73]);_i=np.random.default_rng(3).integers(0,len(_L),NG);ga=pts(LIQUID,NG,21);gb=match(ga,pts(GAS,NG,22),160);gc=match(gb,pts(LIGHT,NG,23),160);gr=np.random.default_rng(9).random((NG,3)).astype('f4')
def curl(p,t,s):
    x=p[:,0]/s;y=p[:,1]/s;o=np.zeros_like(p)
    for k,(a,b,c) in enumerate(((1,.7,0),(-.6,1.3,2),(1.9,-1.1,4),(2.3,2.7,1))):
        q=a*x+b*y+c+t*(1.1+.5*k);g=np.cos(q)/(1+.55*k);o[:,0]+=b*g;o[:,1]-=a*g
    return o
def gas(f):
    t0=70.5+10*gr[:,0]+3*np.sin(ga[:,0]/170)
    u=np.clip((f-t0)/(13+4*gr[:,1]),0,1);e=(u*u*(3-2*u))[:,None];p=ga*(1-e)+gb*e;b=(4*u*(1-u))[:,None];p=p+curl(p,f/30*2.2,150)*(b*95+e*7)+curl(p,f/30*3.1+3,60)*(b*44+e*5);p[:,1]-=(b[:,0]*(60+110*gr[:,2]))+e[:,0]*gr[:,2]**6*70*np.clip((f-84)/14,0,1)
    p+=(gr[:,:2]-.5)*e*9;v=np.clip((f-100-2.2*gr[:,1])/4.6,0,1)[:,None]**2.2;p=p*(1-v)+gc*v;return p,u>0
GA=cv2.boxFilter(np.ones((H,W),'f4'),-1,(1,1))
def smoke(f):
    p,on=gas(f)
    if not on.any():return np.zeros((H,W,3),'f4'),np.zeros((H,W),'f4')
    p=p[on];r=splat(p,s=1.6)/3.4;big=splat(p,s=9)/3.4;d=.62*r+.55*big+.25*G(big,30);lit=G(big,16);sh=cv2.warpAffine(lit,np.float32([[1,0,16],[0,1,34]]),(W,H));L=np.exp(-1.15*np.clip(sh-.25*lit,0,3))      # light from the top left, shadow away from it
    a=1-np.exp(-1.7*d*(.72+.56*N3));k=ss(200,850,yy+240*(N1-.5))[...,None];c=(col(.98,.93,1.05)*(1-k)+col(1.0,.42,.60)*k)*(.13+1.18*L[...,None])+col(.07,.05,.20)*(1-L[...,None]);hot=ss(99,105,f)*1.3;return c*(1+hot),np.clip(a,0,1)
FN=ImageFont.truetype('/usr/share/fonts/opentype/inter/InterDisplay-SemiBold.otf',74)
TG=Image.new('L',(W,H));ImageDraw.Draw(TG).text((W/2,930),'Change state.',font=FN,fill=255,anchor='ms');TG=np.array(TG,'f4')/255
TB=np.clip(G(TG,34)*5,0,1)[...,None]
def rays(m,cx,cy,n,z):                                         # march outwards from the lamp, each step dimmer than the last
    m=cv2.resize(m,(W//3,H//3),interpolation=cv2.INTER_AREA);cx/=1.5;cy/=1.5;o=np.zeros_like(m);ws=0
    for i in range(72):
        u=i/72;k=1-z*u;w=np.exp(-3.1*u)*(1-u)**1.2;ws+=w;o+=w*cv2.warpAffine(m,np.float32([[k,0,cx*(1-k)],[0,k,cy*(1-k)]]),(m.shape[1],m.shape[0]),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP)
    return G(o/ws,.8)
def light(f):
    t=(f-105)/30;fl=np.exp(-t*7);m=LIGHT;hm=cv2.resize(m,(W//2,H//2),interpolation=cv2.INTER_AREA);cx=(.5+.62*np.cos(np.pi*(1-min(1,t/1.35))*.9)*-1*-1)*W/2;cx=W/4+(-.55+1.1*ss(0,1.35,t))*W/2*.6;cy=290;src=hm*(.35+1.1*ss(.35,.75,cv2.resize(noise(60,31),(W//2,H//2))))*np.exp(-((xx[::2,::2]/2-cx)/330)**2);o=np.zeros((H,W,3),'f4');dust=.75+.5*N1
    for c,(z,a) in enumerate(((.93,1.),(.915,.62),(.90,.38))):
        r=rays(src,cx,cy,7,z);o[...,c]+=cv2.resize(r,(W,H))*dust*(2.1+2.4*fl)*a
    for s,a in((5,.35),(24,.22),(100,.13)):o+=G(m,s)[...,None]*a*(1+2.2*fl)*(col(1,.72,.46) if s>5 else col(1,.9,.76))
    dx=2+6*fl
    for c,k in((0,dx),(1,0),(2,-dx)):o[...,c]+=cv2.warpAffine(m,np.float32([[1,0,k],[0,1,0]]),(W,H))*(2.6,2.35,1.95)[c]
    e=ss(118.5,123,f+0);
    if f>=118:                                                  # the tagline is uncovered by a passing glint
        g=(xx-W/2)/210;fr=-1.4+2.8*ss(119,127,f);o+=(TG*ss(fr+.12,fr-.12,g) if 0 else TG*np.clip((fr-g)/.25,0,1))[...,None]*(1.7+2.4*np.exp(-((g-fr)/.22)**2))[...,None]
    return o+fl*col(.55,.34,.2)*np.exp(-t*9)
VG=(1-.55*np.clip(((xx/W-.5)**2*1.7+(yy/H-.5)**2*2.2)*1.6,0,1))[...,None]
def scene(f):
    s=np.zeros((H,W,3),'f4')
    k=ss(0,1,(f-20)/20);u=ss(70,90,f);c0=col(.040,.052,.075);c1=col(.050,.030,.050);c2=col(.055,.030,.085);bg=(c0*(1-k)+c1*k)*(1-u)+c2*u;bg=bg*(1-ss(103,106,f)*.75);s+=bg*(.5+1.1*np.exp(-(((xx-W/2)/900)**2+((yy-520)/420)**2)))[...,None];ink=np.zeros((H,W),'f4')
    if f<44:
        c,a=solid(f);s=s*(1-a[...,None])+c*a[...,None];ink=np.maximum(ink,a)
    if 18<=f<84:
        i=min(73,max(0,f-18));fi=int(i);w=i-fi;q=np.array(LIQ[fi]*(1-w)+LIQ[min(73,fi+1)]*w);act=TM[q[:,1].astype(int).clip(0,H-1),q[:,0].astype(int).clip(0,W-1)]<f if f<20 else REL<f;c,a=liquid(q,f,act)
        if f>70:                                                # boil: holes open, then the skin goes
            b=N2*.55+N3*.45;th=ss(70,83,f)*1.15-.08;a=a*ss(th-.02,th+.05,b);rim=np.exp(-((b-th-.04)/.035)**2);c+=rim[...,None]*col(1.2,.65,.95)*ss(70,74,f)
        s=s*(1-a[...,None])+c*a[...,None];ink=np.maximum(ink,a)
    if 70<f<107:c,a=smoke(f);a=a*(1-ss(104,107,f));s=s*(1-a[...,None])+c*a[...,None];ink=np.maximum(ink,a*.5)
    if f>=105:s=s+light(f)
    # wet floor
    fl=np.clip(2*FLOOR+14-yy,0,H-1);rf=cv2.remap(np.asarray(s,'f4'),np.asarray(xx+2.2*np.sin(yy/11+f*.3)*(yy-FLOOR)/120,'f4'),fl.astype('f4'),cv2.INTER_LINEAR);m=(ss(FLOOR+4,FLOOR+10,yy)*np.exp(-np.clip(yy-FLOOR,0,400)/135)*.42)[...,None]*(1-.75*ss(72,86,f)*(1-ss(103,106,f)))*(1-.62*ss(106,122,f))
    s=s+G(rf,3.5)*m*(1-ink[...,None])*(1-.72*TB*ss(110,120,f));return s*VG
REL=TM[pts(SOLID,90000,1)[:,1].astype(int).clip(0,H-1),pts(SOLID,90000,1)[:,0].astype(int).clip(0,W-1)]
def cam(f):
    z=1.0+.020*np.sin(f/150*np.pi)+1.0*np.exp(-f*1.25)*(f<8)+.05*np.exp(-max(0,f-105)*.28)*(f>=105)+.035*ss(70,104,f)*(f<105);sh=11*np.exp(-f*.42)+6*np.exp(-max(0,f-105)*.45)*(f>=105)+5*np.exp(-abs(f-33)*.3)*(f<48);return z,sh*np.sin(f*2.7+.5),sh*np.cos(f*3.4)
def tone(x):x=np.maximum(x,0)*1.02;return np.clip((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0,1)**(1/2.2)
def frame(f,sub=2):
    A=0
    for k in range(sub):
        g=f+k/sub*.5;s=np.asarray(scene(g),'f4');cy=.52*H;n=max(1,(32 if f<8 else 4 if f<16 or 104<f<116 else 1)//(1 if sub<2 else 1))
        for q in range(n):z,dx,dy=cam(g+q/n/sub*.5);A=A+cv2.warpAffine(s,np.float32([[z,0,W/2*(1-z)+dx],[0,z,cy*(1-z)+dy]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)/sub/n
    hi=cv2.resize(np.maximum(A-.95,0),(W//4,H//4),interpolation=cv2.INTER_AREA);A=A+cv2.resize(G(hi,4)*.28+G(hi,18)*.30,(W,H));im=tone(A*.8);im+=np.random.default_rng(f).normal(0,.008,(H,W,1));return (np.clip(im,0,1)[...,::-1]*255).astype('u1')
if __name__=='__main__':
    os.makedirs(sys.argv[1],exist_ok=True)
    for f in eval(sys.argv[2]):cv2.imwrite(f'{sys.argv[1]}/{f:04d}.png',frame(f,int(sys.argv[3])),[cv2.IMWRITE_PNG_COMPRESSION,2])
