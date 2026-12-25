import sys,json,pickle,os,numpy as np,cv2,OpenEXR,anim
from PIL import Image,ImageDraw,ImageFont
W,H=1920,1080;cv2.setNumThreads(1);yy,xx=np.mgrid[0:H,0:W].astype('f4');IDX,WIRE=pickle.load(open('wire2.pkl','rb'))
hx=lambda h:np.array([int(h[i:i+2],16) for i in(0,2,4)],'f4');ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));eo=lambda t:1-(1-np.clip(t,0,1))**3
MIX=lambda im,a,c:im+(np.asarray(c,'f4')-im)*(np.asarray(a,'f4')[...,None] if np.ndim(a)==2 else a)
rng=np.random.default_rng(3);PAPER,INK,RED,BLUE=hx('F3ECDD'),hx('1B2150'),hx('E8502A'),hx('3D6BD6')
_n=cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype('f4'),(0,0),1.1);_m=cv2.resize(rng.normal(0,1,(28,48)).astype('f4'),(W,H),interpolation=cv2.INTER_CUBIC);PAP=PAPER*(1+.007*_n/_n.std()+.005*_m)[...,None]
GRID=np.zeros((H,W),'f4')
for s,a in((27,.07),(135,.13)):GRID[(H//2)%s::s]=np.maximum(GRID[(H//2)%s::s],a);GRID[:,(W//2)%s::s]=np.maximum(GRID[:,(W//2)%s::s],a)
def font(b,s):return ImageFont.truetype('jostb.ttf' if b else 'jost.ttf',s)
TEXTM={'wht','org'}
class P:                                                             # geometry buffers of one frame, 2x size
    def __init__(s,f,d='p'):
        with OpenEXR.File(f'{d}/{f:04d}.exr') as e:c={k:v.pixels for p in e.parts for k,v in p.channels.items()}
        s.z=c['ViewLayer.Depth.Z'];s.i=np.rint(c['ViewLayer.Object Index.X']).astype('i4');s.n=np.stack([c['ViewLayer.Normal.'+a] for a in'XYZ'],2);s.lens,m,s.sh=json.load(open(f'{d}/{f:04d}.json'));s.M=np.array(m);s.z=np.where(s.i==0,1e6,s.z);s.dist=float(s.z.min())
    def down(s,a):return cv2.resize(a.astype('f4'),(W,H),interpolation=cv2.INTER_AREA)
    def lines(s,k=1.):                                               # three pens: outline, part edges, creases
        def jump(a,t):e=np.zeros(a.shape[:2],bool);e[:-1]|=np.abs(np.diff(a,axis=0))>t;e[:,:-1]|=np.abs(np.diff(a,axis=1))>t;return e
        out=jump((s.i>0).astype('f4'),.5)|jump(np.minimum(s.z,s.dist+60),.55);part=jump(s.i.astype('f4'),.5);cr=np.zeros_like(out);d=(s.n[:-1]*s.n[1:]).sum(2)<.80;cr[:-1]|=d;d=(s.n[:,:-1]*s.n[:,1:]).sum(2)<.80;cr[:,:-1]|=d;cr&=(s.i>0)
        dil=lambda e,w:cv2.dilate(e.astype('u1'),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(w,w)))
        fill=np.isin(s.i,[i for i,(p,c,m) in IDX.items() if m in('wht','org','ink') and i>12]);a,b,c=s.down(dil(out,int(7*k)|1)),s.down(dil(part,int(3*k)|1)),s.down(dil(cr,3));return np.clip(np.maximum(np.maximum(a,b*.9),c*.5),0,1)
    def flat(s,parts=None,shade=True):                                # poster colours in two tones, light from upper left
        T=np.zeros((max(IDX)+1,3),'f4');A=np.zeros(max(IDX)+1,'f4')
        for i,(p,c,m) in IDX.items():T[i]=hx(c);A[i]=1 if parts is None or m in parts else 0
        C=T[s.i];a=A[s.i]
        if shade:
            l=s.n@np.array([-.52,-.50,.69],'f4');mt=np.isin(s.i,[i for i,(p,c,m) in IDX.items() if m in('sil','sil2')]);C=np.where((l<.20)[...,None],C*np.array([.70,.68,.80],'f4'),C);C=np.where(((l>.80)|(mt&(l>.62)))[...,None],C+(255-C)*.45,C)
        a3=s.down(a);return s.down(C*a[...,None])/np.maximum(a3,1e-4)[...,None],a3
    def proj(s,X):
        q=np.c_[X,np.ones(len(X))]@s.M.T;d=-q[:,2];return np.stack([W/2+q[:,0]/d*s.lens*W,H/2-q[:,1]/d*s.lens*W],1),d
    def wires(s,amt=1.,hidden=.16):                                    # the mesh itself: rings and ribs, hidden lines faint
        v,h,v2=[np.zeros((H,W),'u1') for _ in range(3)]
        for part,X,w in WIRE:
            X=X+np.array(s.sh[part]);t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X,axis=0),axis=1))];N=max(2,int(t[-1]/.07)+1);u=np.linspace(0,t[-1],N);X=np.stack([np.interp(u,t,X[:,k]) for k in range(3)],1);p,d=s.proj(X);ij=np.clip(np.rint(p*2).astype(int),0,[2*W-1,2*H-1]);z=s.z[ij[:,1],ij[:,0]];vis=d<z+.035;q=np.rint(p*16).astype('i4');vs=vis[:-1]&vis[1:]
            for msk,im in((vs,v if w else v2),(~vs,h)):
                S=np.stack([q[:-1][msk],q[1:][msk]],1)
                if len(S):cv2.polylines(im,list(S),False,255,1,cv2.LINE_AA,4)
        return np.clip(np.maximum(np.maximum(v/255.*.95,v2/255.*.55),h/255.*hidden)*amt,0,1).astype('f4')
def ptext(im,s,x,y,f,c,a=1.,anchor='mm',rot=0):
    t=Image.new('L',(W,H));ImageDraw.Draw(t).text((x,y),s,font=f,fill=255,anchor=anchor);t=np.array(t)
    if rot:t=cv2.warpAffine(t,cv2.getRotationMatrix2D((float(x),float(y)),rot,1),(W,H))
    return MIX(im,t.astype('f4')/255*a,c)
def dline(m,a,b,u,w=2,dash=None):                                    # pen line, u = how much is drawn
    a,b=np.array(a,'f8'),np.array(b,'f8');L=np.hypot(*(b-a));e=L*np.clip(u,0,1);d=(b-a)/L;t=0;pat=dash or(1e9,0);i=0
    while t<e:q=min(e,t+pat[i%len(pat)]);(i%2==0) and cv2.line(m,tuple(np.rint((a+d*t)*16).astype(int).tolist()),tuple(np.rint((a+d*q)*16).astype(int).tolist()),255,w,cv2.LINE_AA,4);t=q;i+=1
# ------------------------------------------------------------------ the drawing
F0=None
def front():
    global F0
    if F0 is None:
        p=P(0);ln=p.lines();cx=lambda x:W/2+x*W/10.6;cz=lambda z:H/2-(z-.15)*W/10.6;T=np.full((H,W),99.,'f4');idx=p.i[::2,::2];D={}
        for k,(part,c,m) in IDX.items():
            g=(idx==k)
            if g.sum()<3:continue
            ys,xs=np.nonzero(g);t0,du={'body':(3,9),'bottom':(5,6),'top':(6,9),'flange':(9,6),'rear':(13,5),'iris':(14,5),'barrel':(10,6),'aper':(10,6),'focus':(10,8),'front':(12,8),'glassA':(15,7),'glassB':(16,7)}.get(part,(15,7));big=len(xs)>4e4
            cX,cY=(xs.min()+xs.max())/2,(ys.min()+ys.max())/2;r=np.random.default_rng(k);off=0 if big or part not in('body','top','front') else r.uniform(4,11)
            if part in('body','top','bottom') and big:ph=(xx-xs.min())/max(1,xs.max()-xs.min())
            else:ph=(np.arctan2(yy-cY,xx-cX)/(2*np.pi)+1.25)%1
            g2=cv2.dilate(g.astype('u1'),np.ones((9,9)))>0;T[g2]=np.minimum(T[g2],(t0+off+ph*du)[g2])
        F0=(p,ln,T,cx,cz)
    return F0
def dims(m,f,cx,cz,out=0):                                             # construction, centre and dimension lines
    x0,x1,z0,z1,lx,lz,R=cx(-3.5),cx(3.5),cz(-1.8),cz(2.05),cx(.3),cz(-.28),1.24*W/10.6;u=lambda a,d:(f-a)/d;C=(16,6,3,6)
    dline(m,(0,lz),(W,lz),eo(u(0,9)),1,C);dline(m,(lx,0),(lx,H),eo(u(1,9)),1,C)
    for a,b,t in(((x0,0),(x0,H),1),((x1,0),(x1,H),2),((0,z0),(W,z0),2),((0,z1),(W,z1),3),((0,cz(1.0)),(W,cz(1.0)),4),((0,cz(1.55)),(W,cz(1.55)),4)):dline(m,a,b,eo(u(t,9)),1)
    for r,t in((R*1.0,3),(R*.62,5),(R*1.32,4)):e=360*eo(u(t,10));e>1 and cv2.ellipse(m,(int(lx*16),int(lz*16)),(int(r*16),int(r*16)),-90,0,e,255,1,cv2.LINE_AA,4)
    dline(m,(lx-900,lz+900),(lx+900,lz-900),eo(u(5,10)),1)
def dims2(im,f,cx,cz,a):
    m=np.zeros((H,W),'u1');u=eo((f-20)/8);x0,x1,z0,z1=cx(-3.5),cx(3.5),cz(-1.8),cz(2.05);y=z0+92;x=x1+118;F=font(0,34);lx,lz=cx(.3),cz(-.28);R=1.24*W/10.6
    if u>0:
        mx,my=(x0+x1)/2,(z0+z1)/2
        for p,q in(((mx-70,y),(x0,y)),((mx+70,y),(x1,y)),((x,my-44),(x,z1)),((x,my+44),(x,z0))):
            dline(m,p,q,u,2)
            if u>.97:d=np.array(q,'f8')-p;d/=np.hypot(*d);n=np.array([-d[1],d[0]]);cv2.fillPoly(m,[np.rint([np.array(q),np.array(q)-d*20+n*5,np.array(q)-d*20-n*5]).astype('i4')],255,cv2.LINE_AA)
        k=np.array([-.80,.60]);p1=np.array([lx,lz])+k*R;p2=p1+k*150;q=1-ss(29,32,f);m3=np.zeros((H,W),'u1');dline(m3,p2,p1,u,2);dline(m3,p2,p2-np.array([150,0]),u,2);im=MIX(im,m3/255.*q,RED)
        m2=np.zeros((H,W),'u1');im=MIX(im,m/255.*a,RED);n=lambda v:str(int(round(v*eo((f-20)/9))));im=ptext(im,n(138),mx,y,F,RED,a*u);im=ptext(im,n(76),x,my,F,RED,a*u,rot=90);im=ptext(im,'Ø '+n(48),p2[0]-78,p2[1]-22,F,RED,a*u*q)
    return im
LAY=[(30,('lea','red','yel')),(33.75,('sil','sil2','bra')),(37.5,('blk','ink','gw','frost','g1','g2','g3','bld')),(41.25,('wht','org','film'))]
def drawing(f):
    p,ln,T,cx,cz=front();im=PAP.copy();im=MIX(im,GRID*eo(f/6),BLUE);m=np.zeros((H,W),'u1');dims(m,f,cx,cz);im=MIX(im,m/255.*.42*(1-.55*ss(30,40,f)),BLUE)
    if f>=30:
        global FL
        if 'FL' not in globals():FL=[p.flat(k,False) for _,k in LAY]+[p.flat(None,True)]
        col,al=im,None;jx=0
        for (t,_),(C,A) in zip(LAY,FL):
            if f<t:continue
            u=eo((f-t+.6)/3.4);r=np.hypot(xx-cx(.3),yy-cz(-.28));w=np.clip((u*1250-r)/6,0,1);d=(1-u)*14;M=np.float32([[1,0,-d],[0,1,d*.7]]);im=MIX(im,cv2.warpAffine(A,M,(W,H))*w,C)
        if f>=40:                                                       # shadow and shine shapes
            u=eo((f-40)/4);C,A=FL[4];im=MIX(im,A*u,C);idx=p.i[::2,::2];ln_=np.isin(idx,[i for i,(q,c,_) in IDX.items() if q in('flange','rear','iris','barrel','aper','focus','front','glassA','glassB')]).astype('f4');bd=np.isin(idx,[i for i,(q,c,_) in IDX.items() if q in('body','bottom','top')]).astype('f4');s=cv2.warpAffine(ln_,np.float32([[1,0,46*u],[0,1,40*u]]),(W,H))*(1-ln_)*bd;im*=(1-.30*s)[...,None]
            gl=np.isin(idx,[i for i,(q,c,mm) in IDX.items() if mm in('gw','frost','g1')]).astype('f4');q=xx+yy*.62;o=(f-40)*26-120;b=((np.abs(q-(cx(.3)+cz(-.28)*.62-118+0*o))<34)|(np.abs(q-(cx(.3)+cz(-.28)*.62-50))<12)|(np.abs((q-250)%330-120)<18)&(yy<cz(.9)));im=MIX(im,cv2.GaussianBlur((b*gl).astype('f4'),(0,0),.8)*.55*u,(255,255,255))
    a=ln*np.clip((f-T)/1.2,0,1);im=MIX(im,a,INK);tip=ln*((f-T>-.2)&(f-T<1.6));im=MIX(im,cv2.GaussianBlur(tip,(0,0),2.2)*1.2 if tip.any() else 0,RED);return dims2(im,f,cx,cz,1-ss(43,47,f))
def bgfloat(f):                                                       # paper gives way to the studio with the same sweep as the materials
    v=anim.swp(f);g=np.clip(1-np.hypot((xx-W*.52)/1250,(yy-H*.45)/820),0,1)[...,None];st=hx('0C3A44')*(1-g)+hx('2A8A92')*g;x=W*(v+6)/18*1.35-260+(yy-H/2)*-.28;a=np.clip((x-xx)/3,0,1);pp=MIX(PAP,GRID,BLUE);im=pp*(1-a[...,None])+st*a[...,None];e=np.clip(1-np.abs(xx-x-9)/9,0,1)*(v>-6)*(v<12);return MIX(im,e,RED)
def beauty(f):i=cv2.imread(f'b/{f:04d}.png',-1);i=cv2.resize(i,(W,H),interpolation=cv2.INTER_LANCZOS4).astype('f4');return i[...,2::-1],i[...,3]/255
def over(im,f):
    C,A=beauty(f);C=C+(C-cv2.GaussianBlur(C,(0,0),1.4))*.45;s=cv2.GaussianBlur(cv2.warpAffine(A,np.float32([[1,0,18],[0,1,46]]),(W,H)),(0,0),26);im=im*(1-.22*s*(1-A))[...,None];return MIX(im,A,np.clip(C,0,255))
TG=None
def tag(im,f):
    u=f-133
    if u<0:return im
    F=font(1,88);w=[F.getlength(t) for t in('EVERY LINE ','MATTERS.')];x=W/2-sum(w)/2;split=1
    for i,(t,ww,t0) in enumerate((('EVERY LINE ',w[0],0),('MATTERS.',w[1],2.2))):
        k=eo((u-t0+1)/4.5) if u>=t0-0 else 0
        if k>0:
            l=Image.new('L',(W,H));ImageDraw.Draw(l).text((x,986+70*(1-k)),t,font=F,fill=255,anchor='lm');l=np.array(l).astype('f4')/255;l[1052:]=0;sp=SPL(f)+(H/2-yy)*.32;c=np.where((xx<sp)[...,None],INK,hx('FFF6E6'));im=MIX(im,l*min(1,k*1.5),c)
        x+=ww
    return im
def SPL(f):return 2300-(2300-980)*(lambda u:1-np.exp(-u*.30)*np.cos(u*.33))(max(0,f-121))
def frame(f):
    if f<45:return drawing(f)
    if f<60:
        p=P(f);im=MIX(PAP,GRID,BLUE);t=ss(45,53,f);C,A=p.flat();r=ss(46,54,f);im=MIX(im,A*(1-.93*r),C);w=p.wires(ss(45.5,51,f));im=MIX(im,w,BLUE*.85);im=MIX(im,p.lines()*(1-.45*r),INK)
        if f<48:_,_,_,cx,cz=front();im=dims2(im,f,cx,cz,1-ss(43,47.5,f))
        return im
    if f<120:
        im=over(bgfloat(f),f)
        if f<91:
            p=P(f);k=1-ss(78,90,f);im=MIX(im,p.lines(.8)*.85*k,INK)
            if f<70:im=MIX(im,p.wires(1-ss(60,70,f),.0),BLUE*.85)
        g=ss(116.8,119.6,f);return im
    C,_=beauty(f);C=np.clip(C+(C-cv2.GaussianBlur(C,(0,0),1.4))*.45,0,255);u=f-120;sp=SPL(f)+(H/2-yy)*.32;p=P(f);L=p.lines();D=MIX(PAP,GRID,BLUE);D=MIX(D,p.wires(.5,.07),BLUE);D=MIX(D,L,INK);a=np.clip((sp-xx)/1.5,0,1)[...,None]*0+np.clip((sp-xx)*.7+.5,0,1)[...,None];im=C*(1-a)+D*a;im=MIX(im,np.clip(3.2-np.abs(xx-sp),0,1),RED) if 0<SPL(f)<2250 else im;im=tag(im,f)
    fl=np.exp(-u*.62)*(1 if u>0 else 1);return im+(255-im)*min(1,fl*1.0)
if __name__=='__main__':
    for f in eval(sys.argv[2]):cv2.imwrite(f'{sys.argv[1]}/{f:04d}.png',np.clip(frame(f),0,255).astype('u1')[...,::-1])
