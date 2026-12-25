import numpy as np, cv2, sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from multiprocessing import Pool
from tex import W,H,OX,OY,HZ,MX,ss,col
cv2.setNumThreads(1)
Z=np.load('tex.npz');T={k:Z[k] for k in Z.files};L=T['L']
yy,xx=np.mgrid[0:H,0:W].astype('f4')
VW,VH=1920,1080;T0=.80;YI=870+OY
GD,GM,GL=col(92,46,14),col(206,146,56),col(255,232,164)
FONT=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../../../image-direction/canvas-design/canvas-fonts/Lora-Regular.ttf'
def ez(a,b,t):x=np.clip((t-a)/(b-a),0,1);return float(x*x*x*(x*(6*x-15)+10))
eo=lambda a,b,t,p=3:1-(1-float(np.clip((t-a)/(b-a),0,1)))**p
mix=lambda a,b,k:a*(1-k)+b*k
def over(dst,c,a):return dst*(1-a[...,None])+c*a[...,None]
def goldmap(l):
    l=np.clip(l,0,1.25)[...,None];return np.where(l<.5,mix(GD,GM,l*2),mix(GM,GL,np.minimum(l*2-1,1.3)))
def warp(im,dx,dy=0):return cv2.warpAffine(im,np.float32([[1,0,dx],[0,1,dy]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
# ------- hand-drawn sprites (coverage masks at 3x)
def cat(p,n=10,close=True):
    p=np.array(p,float);N=len(p);o=[]
    for i in range(N if close else N-1):
        a,b,c,d=[p[(i+j)%N] if close else p[min(max(i+j,0),N-1)] for j in(-1,0,1,2)]
        for s in np.linspace(0,1,n,endpoint=False):o.append(.5*(2*b+(c-a)*s+(2*a-5*b+4*c-d)*s*s+(3*b-a-3*c+d)*s**3))
    return np.array(o)
def crane(ph,s):
    """returns rgba sprite of a flying crane, heading right"""
    S=3;w=int(300*s*S);h=int(260*s*S);im=Image.new('RGBA',(w,h),(0,0,0,0));d=ImageDraw.Draw(im);k=s*S;O=np.array([140,135])
    P=lambda p:[tuple((np.array(q)+O)*k) for q in p]
    ivory=(246,232,204,255);shade=(196,164,128,255);dark=(28,13,12,255);gold=(222,164,72,255)
    def wing(sc,c1,far):
        a1=np.deg2rad(-(72+0)-42*np.sin(ph)*-1+ (0));lift=np.sin(ph)
        e=np.array([-16*sc,-40*lift*sc-4]);wr=e+np.array([-6*sc,-34*np.sin(ph-.45)*sc-3]);tip=wr+np.array([-34*sc,-46*np.sin(ph-.95)*sc-2])
        r0,r1=np.array([20,-3]),np.array([-26,3]);le=[r0,r0*.4+e*.6+[9,0],wr+[8,-2],tip]
        te=[tip+[-6,9],wr+[-26,15],e+[-28,13],r1]
        out=cat(le+te,8);d.polygon(P(out),fill=c1)
        pr=cat([wr*.75+tip*.25+[-4,3],tip,tip+[-6,9],wr+[-27,16],wr*.6+e*.4+[-26,14],wr+[-12,8]],8);d.polygon(P(pr),fill=dark)
        for q in np.linspace(.12,.88,7):
            a=mix(np.array([14,-1]),wr+[2,1],q);b=mix(np.array([-22,3]),wr+[-24,14],q);d.line(P([mix(a,b,.35),b]),fill=(150,108,70,255),width=max(1,int(.7*k)))
        d.line(P(cat(le,8,False)),fill=gold,width=max(1,int(1.1*k)),joint='curve')
    wing(.86,shade,True)
    d.line(P([(-34,2),(-62,5),(-96,7)]),fill=dark,width=max(1,int(1.8*k)));d.line(P([(-34,4),(-60,8),(-92,11)]),fill=dark,width=max(1,int(1.4*k)))
    d.polygon(P(cat([(28,-3),(12,-9),(-14,-8),(-40,1),(-44,5),(-18,9),(12,7)])),fill=ivory)
    d.polygon(P(cat([(-28,-2),(-48,1),(-56,7),(-42,8),(-26,6)])),fill=dark)
    nk=cat([(20,-3),(40,-2),(58,-7),(78,-9)],10,False)
    for i,q in enumerate(nk):
        r=mix(6.5,2.7,i/len(nk));x,y=(q+O)*k;d.ellipse([x-r*k,y-r*k,x+r*k,y+r*k],fill=ivory if i<len(nk)*.45 else dark)
    x,y=(np.array([81,-10])+O)*k;d.ellipse([x-4.2*k,y-3.6*k,x+4.2*k,y+3.6*k],fill=ivory);d.polygon(P([(79,-13.6),(85,-12),(80,-10.6)]),fill=(196,38,22,255));d.polygon(P([(84,-11.6),(104,-7.6),(84,-7.8)]),fill=gold)
    wing(1.,ivory,False)
    return np.asarray(im.resize((w//S,h//S),Image.LANCZOS)).astype('f4')/255
def boat():
    S=4;im=Image.new('RGBA',(520*S,330*S),(0,0,0,0));d=ImageDraw.Draw(im);P=lambda p:[(x*S,y*S) for x,y in p]
    dk=(15,7,8,255);g=(226,168,76,255);rd=(120,30,18,255)
    hull=cat([(40,244),(120,272),(260,279),(400,270),(486,236)],14,False);bot=cat([(478,246),(400,288),(260,298),(120,290),(52,254)],14,False)
    d.line(P([(196,40),(262,330)]),fill=(70,34,18,255),width=4*S);d.line(P([(195,40),(236,221)]),fill=g,width=int(1.2*S))
    # figure: long tunic, conical hat, both hands on the pole
    d.polygon(P(cat([(262,150),(284,148),(296,178),(300,222),(306,276),(252,277),(256,220),(254,180)],8)),fill=dk)
    d.line(P(cat([(264,160),(244,172),(222,160)],8,False)),fill=dk,width=9*S,joint='curve');d.line(P(cat([(276,166),(256,196),(231,196)],8,False)),fill=dk,width=9*S,joint='curve')
    d.ellipse([262*S,122*S,284*S,150*S],fill=dk)
    d.polygon(P(cat([(236,136),(258,117),(275,103),(290,118),(308,139),(272,143)],8)),fill=(232,205,160,255))
    for x in(247,258,270,283,296):d.line(P([(275,104),(x,140)]),fill=(168,112,58,255),width=int(1.1*S))
    d.line(P(cat([(284,150),(297,180),(301,222),(306,272)],8,False)),fill=g,width=int(1.8*S),joint='curve')
    d.polygon(P(list(hull)+list(bot)),fill=dk);d.line(P(hull),fill=g,width=int(2.4*S),joint='curve')
    d.line(P([(x,y+8) for x,y in hull[4:-4]]),fill=rd,width=int(2*S),joint='curve')
    a=cat([(330,266),(344,232),(392,226),(420,262)],10,False);d.polygon(P(a),fill=(44,18,13,255));d.line(P(a),fill=g,width=int(1.6*S),joint='curve')
    for x in(352,368,384,400):d.line(P([(x-4,230),(x+4,265)]),fill=(122,72,34,255),width=int(S))
    return np.asarray(im.resize((520,330),Image.LANCZOS)).astype('f4')/255
BOAT=boat()
def title():
    S=2;im=Image.new('L',(620*S,330*S),0);d=ImageDraw.Draw(im);d.text((20*S,10*S),'Lặng',font=ImageFont.truetype(FONT,142*S),fill=255);a=np.asarray(im.resize((620,330),Image.LANCZOS)).astype('f4')/255
    im=Image.new('RGBA',(66*S*2,66*S*2),(0,0,0,0));d=ImageDraw.Draw(im);q=S*2;d.rounded_rectangle([2*q,2*q,64*q,64*q],7*q,fill=(178,34,20,255));iv=(250,232,200,255)
    d.ellipse([24*q,12*q,42*q,30*q],fill=iv)
    for i,y in enumerate((38,46,54)):d.arc([(8+i*3)*q,(y-10)*q,(58-i*3)*q,(y+3)*q],20,160,fill=iv,width=int(2.6*q))
    return a,np.asarray(im.resize((66,66),Image.LANCZOS)).astype('f4')/255
TI,SEAL=title()
def paste(dst,sp,x,y,al=1.,sc=1.,flip=False,alpha=None):
    if flip:sp=sp[::-1]
    h,w=sp.shape[:2];M=np.float32([[sc,0,x-w*sc/2],[0,sc,y-h*sc/2]]);x0,y0=max(0,int(x-w*sc/2)-2),max(0,int(y-h*sc/2)-2);x1,y1=min(W,int(x+w*sc/2)+3),min(H,int(y+h*sc/2)+3)
    if x1<=x0 or y1<=y0:return
    M[0,2]-=x0;M[1,2]-=y0;pm=sp.copy();pm[...,:3]*=pm[...,3:];q=cv2.warpAffine(pm,M,(x1-x0,y1-y0),flags=cv2.INTER_LINEAR);a=q[...,3:]*al
    dst[y0:y1,x0:x1]=dst[y0:y1,x0:x1]*(1-a)+q[...,:3]*al
BIRDS=[(0,0,.92,0.),(-172,58,.72,1.1),(-128,-84,.66,2.3),(-318,-38,.56,.6),(-300,120,.50,3.0)]
sm=float
def render(t):
    lt=t*.55-1.0                                            # the light that travels over the gold
    lx,ly=np.cos(lt)*.9,-.5+.2*np.sin(lt)
    sp=np.clip(.36+.55*(T['nx']*lx+T['ny']*ly)*1.5+(T['leaf']-.5)*.30,0,1.2)
    sweep=np.exp(-(((xx*.8+yy*.6)-(150+t*560))/330)**2);sp=sp*(.86+.42*sweep);GP=goldmap(sp);GO=GP*(1-.5*T['seam'][...,None])
    drift=(t-2.5)*7
    # ---- sky
    rise=ez(1.15,3.75,t);my=mix(HZ+190.,262+OY,rise);up=ss(HZ+100,HZ-260,my)
    r=np.hypot(xx-MX,yy-my);vert=ss(HZ-640,HZ+40,yy)
    sky=T['lac']+vert[...,None]**1.5*col(92,112,92)*(.34+.34*T['f4'][...,None])+col(4,17,19)*(.6+.8*T['f1'][...,None])
    glow=(np.exp(-r/170)*.42+np.exp(-r/460)*.34)*up;sky=sky+glow[...,None]*col(206,150,82)
    f3=warp(T['f3'],-t*9);den=ss(.56,.95,f3)*ss(HZ-690,HZ-420,yy)*(.35+glow*1.1)
    da=np.clip((den*.60-T['dust'])*14,0,1)*(1-ss(HZ-60,HZ,yy)*.6);sky=over(sky,GP,da*.85)
    # ---- moon: eggshell inlay, gold ring
    R=150;a=np.clip(R-r+.5,0,1);iy=yy-my+260;ix=xx-MX+260;eg=cv2.remap(T['egg'],ix.astype('f4'),iy.astype('f4'),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    sky=over(sky,eg*(1.02-.20*(r/R)[...,None]**3)*(col(255,232,196) if 1 else 1),a)
    rg=np.exp(-((r-R-5)/2.6)**2)*(.55+.45*T['f2']);sky=over(sky,GO*1.1,np.clip(rg,0,1))
    S=sky
    # ---- mountains
    near=np.exp(-np.hypot(xx-MX,(yy-HZ)*1.2)/620)*up
    for i in range(len(L)):
        q=warp(L[i],drift*(.25+.5*i),0);A=q[...,3];g=q[...,4];C=q[...,:3]*(1+near[...,None]*(.34-.05*i))
        S=S*(1-A[...,None])+C;S=over(S,GO,np.clip(g*(.75+.6*near)*(1-T['wear']*.6),0,1))
        if i<3: # gold-dust mist lying between the ranges
            f=warp(T['f3'],-t*(12+7*i)+190*i);b=np.exp(-((yy-(HZ-34+12*i))/(46-7*i))**2)*ss(.30,.85,f);S=S+b[...,None]*col(188,176,132)*(.24+.22*near[...,None]);S=over(S,GP,np.clip((b*.20-warp(T['dust'],31.*i))*12,0,1)*.8)
    # ---- cranes
    bx=mix(420,985,ez(1.2,5.4,t))+OX+60*(t-3.5);by=470+OY-120*ez(1.8,5.4,t)
    if t>1.7:
        fa=ez(1.75,2.5,t)
        for dx,dy,s,p in BIRDS:paste(S,crane(p+t*5.6+.35*np.sin(t*2+p),s),bx+dx,by+dy+7*np.sin(t*2.1+p),fa)
    # ---- water
    y0=HZ;w=yy[y0:]-HZ;X=xx[y0:];Y=yy[y0:];per=1/(1+w/70)
    dE=np.hypot(X-MX,(Y-YI)/.30);tt=t-T0;ring=np.zeros_like(X);gl=np.zeros_like(X)
    if tt>0:
        for k in range(7):
            q=tt-k*.17
            if q<=0:continue
            rk=430*q**.86;am=np.exp(-q*.62)*(1-k*.09);wd=9+rk*.022
            e=np.exp(-((dE-rk)/wd)**2);ring+=e*am*(dE-rk)/wd;gl+=np.exp(-((dE-rk)/(3.2+rk*.007))**2)*am
    n1=cv2.remap(T['f3'],X*.55+t*24,np.clip(w*2.6+60,0,H-1),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)-.5;n2=cv2.remap(T['f4'],X*.8-t*30,np.clip(w*3.4,0,H-1),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)-.5
    px=X+(n1*34+n2*22)*(1-per)+ring*20*np.sign(X-MX);py=HZ-1-w*1.5+(n2*46)*(1-per)+ring*16
    rf=cv2.remap(S.astype('f4'),px.astype('f4'),np.clip(py,0,HZ-1).astype('f4'),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    dp=ss(0,360,w)[...,None];wa=rf*mix(.74,.50,dp)+T['lac'][y0:]*.55
    st=ss(.66,.84,cv2.remap(T['f3'],X*.7+t*14,np.clip(w*3.0+30,0,H-1),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT));wa=over(wa,GP[y0:],np.clip(st*np.exp(-np.abs(X-MX)/(90+w*.55))*.55*up,0,1))
    wa=over(wa,GO[y0:]*1.15,np.clip(gl*.85*(.45+.75*T['f2'][y0:]),0,1))
    hl=np.exp(-((w-1.5)/1.6)**2)*.5;wa=over(wa,GO[y0:],hl)
    im=S.copy();im[y0:]=wa
    # ---- boat glides on the still side
    xb=mix(520,640,(t-1.)/4)+OX;yb=HZ+118+1.5*np.sin(t*2.2)
    paste(im,BOAT,xb,yb-133*.62+148.8,.42,.62,True);paste(im,BOAT,xb,yb-133*.62+0,1,.62)
    # ---- the polish: black lacquer rubbed back to show the painting
    base=T['lac']*1.0+T['f1'][...,None]*col(26,8,7);
    if t<3.4:
        dv=np.where(yy>HZ,np.hypot(xx-MX,(yy-YI)/.42),np.hypot(xx-MX,(YI-HZ)/.42+(HZ-yy)/.62))
        Rf=-160+2350*ez(T0-.35,3.1,t) if t>T0 else -900
        e=(Rf-dv+(T['f4']-.5)*420+(T['f2']-.5)*120)/170;rv=ss(.25,.75,e+(T['dust']-.5)*.42)
        ed=np.exp(-((e-.42)/.30)**2);im=over(base,im,rv);im=over(im,GO*1.1,np.clip((ed*.42-T['dust'][::-1,::-1])*9,0,1))
        if tt>0:
            rr=im[y0:];rr[:]=over(rr,GO[y0:]*1.1,np.clip(gl*.9*(1-rv[y0:]),0,1))
    # ---- the drop
    if t<T0+.02:
        q=max(0,t-.24)/(T0-.24);yd=mix(330+OY,YI,q*q);sy=1+.55*q;R=15
        for m,al in((1,1.),(-1,.34)):
            Yd=yd if m>0 else 2*YI-yd
            v=(yy-Yd)*m;rad=R*np.sqrt(np.clip(1-(np.clip(v,0,None)/R)**2,0,1))*(v>=0)+np.where(v<0,R*np.clip(1+v/(52*sy),0,1)**1.7,0)
            aa=np.clip(rad-np.abs(xx-MX)+.5,0,1)*(rad>0);sh=np.clip(.62+.5*(-(xx-MX)/R)*.7+.25*np.clip(v/R,-1,1),0,1.2);im=over(im,goldmap(sh),aa*al)
            if m>0:
                th=np.exp(-((xx-MX)/1.1)**2)*(yy<Yd-40)*np.clip(1-q*2.2,0,1)*(.25+.5*T['f2']);im=over(im,GO*1.2,np.clip(th,0,1))
        gw=np.exp(-np.hypot(xx-MX,yy-yd)/90)*.30;im=im+gw[...,None]*col(190,84,30)
    if 0<tt<.55: # small crown of beads
        for i in range(9):
            an=i/9*6.283;vx=np.cos(an)*(95+30*(i%3));vy=235+60*((i*5)%4)
            X0=MX+vx*tt;Y0=YI+np.sin(an)*26*tt/.5-vy*tt+640*tt*tt
            if Y0<YI+14:cv2.circle(im,(int(X0*8),int(Y0*8)),int((4.6-(i%3))*8*(1-tt*1.2)),[float(v) for v in GL*.96],-1,cv2.LINE_AA,3)
    # ---- title and seal
    if t>3.25:
        x0,y1=150+OX,150+OY;h,w_=TI.shape;du=T['dust'][:h,:w_];wx=np.arange(w_)[None]/w_
        k=np.clip(ss(3.35,4.15,t-wx*.35)*1.6-du*.6,0,1);reg=im[y1:y1+h,x0:x0+w_];reg[:]=over(reg,np.clip(GO[y1:y1+h,x0:x0+w_]*.55+GL*.55,0,1),TI*k)
        ks=eo(4.08,4.3,t);
        if ks>0:paste(im,SEAL,x0+405,y1+128,ks,1+.35*(1-ks))
    # ---- polished surface, vignette, camera
    im=im+(sweep*.030)[...,None]*col(255,214,160)+((T['dust']-.5)*.012)[...,None]
    vg=1-.42*ss(.55,1.25,np.hypot((xx-W/2)/(W/2),(yy-H/2)/(H/2)))**1.3;im=im*vg[...,None]
    z=1.0+.045*ez(-1.5,6.5,t);cx,cy=MX*.5+W/2*.5,HZ*.5+H/2*.5;M=np.float32([[z,0,cx-cx*z-OX],[0,z,cy-cy*z-OY]])
    im=cv2.warpAffine(im.astype('f4'),M,(VW,VH),flags=cv2.INTER_CUBIC)
    lu=im@np.float32([.3,.59,.11]);im=lu[...,None]+(im-lu[...,None])*.90
    im=np.clip(im,0,None);im=np.where(im>.8,.8+.2*np.tanh((im-.8)/.2),im)
    return (np.clip(im,0,1)*255+.5).astype('u1')
def job(i):cv2.imwrite(f'{OUT}/{i:04d}.png',render(i/60)[...,::-1],[cv2.IMWRITE_PNG_COMPRESSION,1])
OUT='s'
if __name__=='__main__':
    OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True);fr=eval(sys.argv[2])
    with Pool(4) as p:p.map(job,fr,1)
