import sys,os;from base import *
from functools import lru_cache
cv2.setNumThreads(1);LIQ=np.load('liq.npy',mmap_mode='r');G=lambda a,s:cv2.GaussianBlur(np.asarray(a,'f4'),(0,0),s);ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
hx=lambda h:np.array([int(h[i:i+2],16) for i in(0,2,4)],'f4')
INK=hx('1B1238');CREAM=hx('FFF6E3')
def shift(a,dx,dy):return cv2.warpAffine(a,np.float32([[1,0,dx],[0,1,dy]]),(W,H),borderMode=cv2.BORDER_REPLICATE)
def sdf(m,s=1.2):b=(m>.5).astype('u1');return G(cv2.distanceTransform(b,cv2.DIST_L2,5)-cv2.distanceTransform(1-b,cv2.DIST_L2,5),s) if b.any() else np.full((H,W),-999,'f4')
A=lambda x:np.clip(x+.5,0,1)
def put(im,a,c):im+=(np.asarray(c,'f4')-im)*a[...,None]
def boil(m,f,amp=2.2):                                          # hand-drawn line: the drawing is redone every 3 frames
    k=int(f//3)%4;dx=(BN[k]-.5)*2*amp;dy=(BN[k+1]-.5)*2*amp;return cv2.remap(m,np.asarray(xx+dx,'f4'),np.asarray(yy+dy,'f4'),cv2.INTER_LINEAR)
BN=[noise(70,100+i,oc=2) for i in range(5)];N1=noise(300,11);N2=noise(90,12)
HT=(lambda u,v:np.hypot((u%15)-7.5,(v%15)-7.5))((xx+yy)*.7071,(xx-yy)*.7071)     # halftone grid
def toon(im,sd,fill,shade,hi,ex=0,side=None,ink=10,hl=True,hw=(15,25)):
    if ex:
        e=sd.copy()
        for k in range(3,ex+1,3):e=np.maximum(e,shift(sd,k*.8,k))
        put(im,A(e+ink),INK);put(im,A(e),side);put(im,A(sd+4),INK)
    else:put(im,A(sd+ink),INK)
    put(im,A(sd),fill);sh=A(sd)*(1-A(shift(sd,-13,-17)));put(im,sh,shade);band=shift(sd,-34,-42);t=np.clip(-band/60+.12,0,1)*A(sd)*(1-sh);put(im,np.clip((t*9.5-HT)*.8+.5,0,1)*A(sd)*(t>.02),shade)
    if hl:
        s=G(sd,3);gx=cv2.Sobel(s,cv2.CV_32F,1,0);gy=cv2.Sobel(s,cv2.CV_32F,0,1);n=np.hypot(gx,gy)+1e-3;face=(gx*.6+gy*.8)/n;m=A(sd-hw[0])*(1-A(sd-hw[1]))*np.clip((face-.62)*7,0,1);put(im,m,hi)
def splat(q,s):
    o=np.zeros((H//2,W//2),'f4');x=(q[:,0]/2).astype(int).clip(0,W//2-1);y=(q[:,1]/2).astype(int).clip(0,H//2-1);np.add.at(o,(y,x),1);return cv2.resize(G(o,s),(W,H),interpolation=cv2.INTER_CUBIC)/(90000/((SOLID>.5).sum()/4))
_q=pts(SOLID,90000,1);REL=TM[_q[:,1].astype(int).clip(0,H-1),_q[:,0].astype(int).clip(0,W-1)]
# ---- backdrops: flat colour, sunburst, circle wipes
def burst(im,m,c1,c2,cx,cy,n,rot):
    a=np.arctan2(yy-cy,xx-cx);w=np.clip(np.sin(a*n+rot*n)*np.hypot(xx-cx,yy-cy)/n*.9+.5,0,1);put(im,m,c1);put(im,m*w,c2)
def ground(im,m,c,c2):put(im,m*A(yy-FLOOR+6),c);put(im,m*A(yy-FLOOR+6)*(1-A(yy-FLOOR-12)),c2)
def wipe(f,f0,f1,cx,cy):
    u=np.clip((f-f0)/(f1-f0),0,1);return None if u<=0 else A(2300*u**1.5*(1+.05*N1)-np.hypot(xx-cx,yy-cy)) if u<1 else np.ones((H,W),'f4')
def back(f):
    im=np.zeros((H,W,3),'f4');o=np.ones((H,W),'f4')
    if f<44:burst(im,o,hx('FF7A59'),hx('FF6A4B'),W/2,FLOOR,12,f*.012);ground(im,o,hx('D9432F'),hx('C23524'))
    m=wipe(f,31,42,W/2,FLOOR)
    if m is not None and f<92:
        if f<42:put(im,wipe(f+1.3,31,42,W/2,FLOOR),CREAM)
        burst(im,m,hx('FFCB3D'),hx('FFC01F'),W/2,FLOOR,12,-f*.012);ground(im,m,hx('F59A1B'),hx('E08410'))
    m=wipe(f,73,87,W/2,520)
    if m is not None:
        if f<87:put(im,wipe(f+1.2,73,87,W/2,520),CREAM)
        put(im,m,hx('2AA7A0'));d=np.clip((.9-(yy/H))*9.5,0,8);put(im,m*np.clip((d-HT)*.8+.5,0,1),hx('1F938F'));ground(im,m,hx('15726F'),hx('0F5F5D'))
    if f>=105:
        c=(W/2,640);burst(im,o,hx('5B2BD9'),hx('6C3CF0'),*c,16,f*.02);g=np.hypot(xx-c[0],(yy-c[1])*1.25);u=1+.35*np.exp(-(f-105)*.4)*np.cos((f-105)*.9)
        for R,col,ph in((960,'FF4F8B',0),(840,'FFF6E3',.06),(790,'FF8A1F',.1)):
            a=np.arctan2((yy-c[1])*1.25,xx-c[0])+ph+.03*np.sin(f//3);sp=np.abs(((a*22/(2*np.pi))%1)*2-1);rag=1+.05*np.sin(np.floor(a*22/(2*np.pi)+.5)*2.4);rr=R*u*rag*(.80+.22*sp)*min(1,.55+(f-104)*.3);put(im,A((rr-g)*.7),hx(col))
        ex=np.clip((560-g)/60,0,8);put(im,np.clip((ex*1.0-HT)*.8+.5,0,1),hx('FF9F2E'))
    return im
# ---- letters
def split(word):
    n,l,s,c=cv2.connectedComponentsWithStats((word>.5).astype('u1'));k=[i for i in range(1,n) if s[i,4]>800];k.sort(key=lambda i:c[i][0]);return [((G((l==i).astype('f4'),.8)),s[i]) for i in k]
LS,LL=split(SOLID),split(LIGHT);LAND=[0,3.75,7.5,11.25,15]
def xf(m,cx,by,sx,sy,dx=0,dy=0,rot=0):
    c,s=np.cos(rot),np.sin(rot);M=np.float32([[c*sx,-s*sy,0],[s*sx,c*sy,0]]);M[:,2]=np.array([cx+dx,by+dy])-M[:,:2]@np.array([cx,by]);return cv2.warpAffine(m,M,(W,H))
def drop(f,t0):                                                 # fall stretched, land squashed, settle
    u=f-t0
    if u<0:return -(-u)**1.35*150,.86,1.32
    k=np.exp(-u*.42);return 0,1+.34*k*np.cos(u*1.05),1-.36*k*np.cos(u*1.05)
def star(im8,x,y,r,col,n=5,rot=0,inner=.45,ink=9):
    a=np.arange(2*n)*np.pi/n+rot-np.pi/2;R=np.where(np.arange(2*n)%2,r*inner,r);p=np.stack([x+R*np.cos(a),y+R*np.sin(a)],1);poly(im8,p,col,ink)
def poly(im8,p,col,ink=9):
    q=[np.round(np.asarray(p)*16).astype('i4')];cv2.polylines(im8,q,True,tuple(map(float,INK)),ink*2,cv2.LINE_AA,4);cv2.fillPoly(im8,q,tuple(map(float,col)),cv2.LINE_AA,4)
def line(im8,p,w,col=INK):cv2.polylines(im8,[np.round(np.asarray(p)*16).astype('i4')],False,tuple(map(float,col)),w,cv2.LINE_AA,4)
def ell(im8,x,y,a,b,col,rot=0,th=-1,a0=0,a1=360):cv2.ellipse(im8,(int(round(x*16)),int(round(y*16))),(max(1,int(a*16)),max(1,int(b*16))),rot,a0,a1,tuple(map(float,col)),th,cv2.LINE_AA,4)
# ---- cloud: 330 puffs, each rising off the water
RG=np.random.default_rng(5)
def puffs():
    m=cv2.distanceTransform((GAS>.5).astype('u1'),cv2.DIST_L2,5);c=[];cand=pts(m>25,12000,6)
    for p in cand:
        if all((p[0]-q[0])**2+(p[1]-q[1])**2>21**2 for q in c):c.append(p)
    return np.array(c)
PB=puffs();NP=len(PB);PA=match(PB,pts(LIQUID,NP,7),24);PR=RG.uniform(25,34,NP);PT=RG.random(NP);PS=RG.choice([-1,1],NP)
def cloud(f):
    u=np.clip((f-71-7*PT-3*np.sin(PA[:,0]/160))/(12+3*PT),0,1);e=u*u*(3-2*u);b=np.sin(np.pi*u);p=PA*(1-e)[:,None]+PB*e[:,None]
    th=f*.25*PS+PT*9;p[:,0]+=b*(95*np.cos(th));p[:,1]+=b*(-150+60*np.sin(th))+4*np.sin(f*.35+PT*20)*e;r=PR*(np.minimum(1,u*4)*(1+1.0*b))*(1+.05*np.sin(f*.5+PT*30))
    if f>=99:q=np.clip((f-99)/5,0,1);p[:,0]=p[:,0]*(1-.10*q)+.10*q*W/2+RG.normal(0,1)*0;p+=np.stack([np.sin(PT*40+f*9),np.cos(PT*70+f*7)],1)*7*q;r=r*(1+.10*q)
    return p,r,u>0
def cloudmask(p,r):
    m=np.zeros((H,W),'u1')
    for (x,y),R in zip(p,r):
        if R>1:cv2.circle(m,(int(x),int(y)),int(R),255,-1)
    return m.astype('f4')/255
BOLTS=[[(0,0),(-60,150),(5,140),(-50,330),(95,105),(25,115),(80,0)]]
# ---- the character: one pair of eyes that never leaves the screen
K=[(0,724,622),(22,724,622),(27,724,600),(31,735,590),(35,770,575),(39,830,560),(43,850,570),(48,800,575),(54,762,620),(60,762,622),(71,762,622),(77,800,430),(83,900,360),(89,960,540),(98,960,556),(103.9,960,556),(105,862,484),(150,862,484)]
def at(f,i):return np.interp(f,[k[0] for k in K],[k[i] for k in K])
def face(im8,f):
    x,y=at(f,1),at(f,2);sx=sy=1.;s=1.
    if f<LAND[1]+8:d,sx,sy=drop(f,LAND[1]);y+=d-0+(1-sy)*180
    sx,sy=np.clip(sx,.8,1.2),np.clip(sy,.75,1.25)
    if 35<=f<46:y+=8*np.sin(f*.9)
    if 105<=f:k=1+.45*np.exp(-(f-105)*.5)*np.cos((f-105)*1.);s=.84*k
    if 88<f<104:s=1.22
    if 30<=f<44:s=1.12
    panic=18<=f<42;dizzy=73<=f<90;R=46*s;gap=43*s;bl=(f in range(52,54)) or f in range(66,69) or f in range(95,97) or f in range(136,139)
    lx,ly=(0,.0)
    if f<16:lx,ly=.35*min(1,max(0,(f-7)/3)),-.1
    elif panic:lx,ly=(.25*np.sin(f*1.7),-.35) if f>27 else (0,-.55)
    elif 44<=f<71:lx,ly=.0 if f<60 else (.4 if f<65 else 0),.05
    elif 97<=f<105:lx,ly=.1*np.sin(f*2.6),-.4
    for sd in(-1,1):
        ex=x+sd*gap*sx;ey=y;a,b=R*sx,R*1.12*sy
        if panic:a,b=a*1.08,b*1.14
        ell(im8,ex,ey,a+8,b+8,INK)
        if bl:ell(im8,ex,ey,a,b,LID(f));line(im8,[(ex-a*.8,ey+4),(ex-a*.3,ey+15),(ex+a*.3,ey+15),(ex+a*.8,ey+4)],9);continue
        ell(im8,ex,ey,a,b,(255,255,255))
        if dizzy:
            t=np.linspace(0,1,46);an=t*4.6*np.pi+f*.55*sd;line(im8,np.stack([ex+a*.78*t*np.cos(an),ey+b*.78*t*np.sin(an)],1),8)
        elif f>=107:star(im8,ex,ey,R*.80,hx('FF3D7F'),5,.12*np.sin(f*.5),.5,3);ell(im8,ex-R*.16,ey-R*.2,R*.13,R*.13,(255,255,255))
        else:
            p=(.30 if panic else .50);px=ex+lx*a*.7-sd*a*.12;py=ey+ly*b*.7;ell(im8,px,py,a*p,b*p,INK);ell(im8,px+a*.14*(p/.5),py-b*.2*(p/.5),a*p*.36,b*p*.34,(255,255,255))
        if f<18:                                               # a tough guy, for now
            q=np.array([(ex-sd*a*1.15,ey-b*.25),(ex+sd*a*1.05,ey-b*.78),(ex+sd*a*1.1,ey-b*1.3),(ex-sd*a*1.1,ey-b*.72)]);poly(im8,q,INK,2)
        elif 44<=f<71:line(im8,[(ex-a*.6,ey-b*1.25),(ex,ey-b*1.48),(ex+a*.6,ey-b*1.25)],10)
    my=y+R*1.12*sy+(24 if f<105 else 13)*s
    if f<18:line(im8,[(x-26,my+7),(x-9,my+1),(x+9,my+1),(x+26,my+7)],10)
    elif panic:h=16+7*np.sin(f*1.3);ell(im8,x,my+13,27,h+8,INK);ell(im8,x,my+13+h*.4,17,h*.5,hx('FF5A6E'))
    elif 44<=f<71:t=np.linspace(-1,1,17);ell(im8,x,my-6,30,24,INK,0,-1,0,180);ell(im8,x,my+7,15,8,hx('FF5A6E'))
    elif f<105:ell(im8,x,my+9,13,11 if f<97 else 15,INK)
    else:ell(im8,x,my-9,34,30,INK,0,-1,0,180);ell(im8,x,my-6,26,7,(255,255,255),0,-1,0,180);ell(im8,x,my+10,14,7,hx('FF3D7F'))
    if 16<=f<27:                                               # sweat
        for i,(dx,t0) in enumerate(((-110,16),(118,19))):
            u=f-t0
            if 0<=u<9:qx,qy=x+dx+np.sign(dx)*u*4,y-55+u*u*1.6-u*4;poly(im8,[(qx,qy-24),(qx+11,qy-2),(qx+7,qy+10),(qx-7,qy+10),(qx-11,qy-2)],hx('9BE8FF'),5)
def LID(f):return hx('38A9F0') if f<72 else hx('E9E4FF') if f<105 else hx('FFD92E')
TF=ImageFont.truetype(FP,74)
_t=Image.new('L',(900,200));ImageDraw.Draw(_t).text((450,130),'CHANGE STATE!',font=TF,fill=255,anchor='ms');_t=np.array(_t,'f4')/255
def art(f):
    im=back(f)
    # contact shadow, a flat cartoon ellipse
    if f<44 or 52<f<76 or f>=105:put(im,A((1-np.hypot((xx-W/2-20)/780,(yy-FLOOR-26)/34))*30)*.28,INK)
    if f<44:
        k=np.zeros((H,W),'f4')
        for (m,s),t0 in zip(LS,LAND):
            if f>t0-4.2:d,a,b=drop(f,t0);k=np.maximum(k,xf(m,s[0]+s[2]/2,FLOOR,a,b,0,d) if f<t0+12 else m)
        jit=0 if f<17 else 1.4*np.sin(f*4)*min(1,(f-17)/5);k=shift(k,jit,0) if jit else k;k=k*A((TM-f)*3) if f>19 else k
        liq=np.zeros((H,W),'f4')
        if f>21:q=np.array(LIQ[int(f-18)]);on=REL<f;liq=splat(q[on],3.4) if on.any() else liq
        if f<22:
            toon(im,sdf(boil(k,f)),hx('BDF1FF'),hx('6CC6F2'),(255,255,255),30,hx('3E8FD6'))
        else:
            if k.max()>.5:toon(im,sdf(boil(k,f)),hx('BDF1FF'),hx('6CC6F2'),(255,255,255),max(0,30-int(3*(f-22))) or 0,hx('3E8FD6'))
            L=(G(liq,2.5)>.30).astype('f4');toon(im,sdf(boil(L,f),2.),hx('38A9F0'),hx('1D7FD0'),hx('C9F3FF'),hw=(13,24))
    elif f<84:
        q=np.array(LIQ[min(73,int(f-18))]);k=ss(48,57,f);d=G(splat(q,3.4),2.5) if k<1 else 0
        if k>0:t=f/30;am=1.5-.8*ss(60,70,f);wx=am*(7*np.sin(yy/44+t*13));wy=am*7*np.sin(xx/75+t*10)+9*np.exp(-max(0,f-60)*.35)*np.sin((f-60)*1.1)*(f>=60);d=d*(1-k)+k*G(cv2.remap(LIQUID,np.asarray(xx+wx,'f4'),np.asarray(yy+wy,'f4'),cv2.INTER_LINEAR),3)
        L=(d>.34).astype('f4')
        if f>72:                                               # boils away in round bites
            u=(f-72)/11;c=np.ones((H,W),'u1');r=np.random.default_rng(8)
            for i in range(150):x,y=r.uniform(180,1740),r.uniform(480,860);R=95*np.clip(u*1.5-r.random()*.6,0,1);cv2.circle(c,(int(x),int(y)),int(R),0,-1) if R>2 else 0
            L=L*c
        toon(im,sdf(boil(L,f),1.8),hx('38A9F0'),hx('1D7FD0'),hx('C9F3FF'),hw=(13,24))
    if 71<f<105:
        p,r,on=cloud(f)
        if on.any():
            sd=sdf(boil(cloudmask(p[on],r[on]),f,1.5),1.2);z=ss(97,103,f);toon(im,sd,hx('FFFFFF')*(1-z)+hx('8E86C9')*z,hx('CFC6F5')*(1-z)+hx('5D54A0')*z,(255,255,255),hl=False,ink=11)
    im8=np.clip(im,0,255).astype('u1').copy()
    if 71<f<105:                                               # little curls that say "puff"
        for i in np.where(on&(r>24))[0][::10]:x,y=p[i];ell(im8,x,y,r[i]*.5,r[i]*.5,hx('8F86CF') if f<98 else INK,0,6,200+PT[i]*90,330+PT[i]*90)
    if 44<=f<72 or 28<f<44:                                    # bubbles in the water
        r_=np.random.default_rng(2)
        for i in range(16):
            x=r_.uniform(230,1690);ph=(f*.045+r_.random())%1;y=FLOOR-15-ph*270;R=r_.uniform(5,12)
            if L[int(y)-26:int(y)+20,int(x)-24:int(x)+24].min()>.5 and abs(x-at(f,1))>120:ell(im8,x,y,R,R,hx('C9F3FF'),0,4)
    if f<20:                                                   # impact marks
        for (m,s),t0 in zip(LS,LAND):
            u=f-t0
            if 0<=u<5:
                for sd,cx in((-1,s[0]-6),(1,s[0]+s[2]+6)):
                    for an in(.15,.6,1.05):r0,r1=22+u*20,60+u*20-u*u*1.2;c_,s_=np.cos(an)*sd,-np.sin(an);line(im8,[(cx+c_*r0,FLOOR+s_*r0),(cx+c_*r1,FLOOR+s_*r1)],max(3,int(15-3*u)),CREAM)
    if 97.5<=f<105:                                            # storm: two strikes, then the big one
        for t0,x,s_ in((97.5,520,1.),(101,1420,1.1)):
            if t0<=f<t0+3:poly(im8,[(x+a*s_,690+b*s_) for a,b in BOLTS[0]],hx('FFE23A'),10)
    if f>=105:
        im=im8.astype('f4');k=np.zeros((H,W),'f4')
        for i,(m,s) in enumerate(LL):
            u=f-105-(0 if i==2 else .35*abs(i-2));a=1 if u>14 else max(.3,1+.42*np.exp(-u*.36)*np.cos(u*.95));b=1 if u>14 else max(.3,1+.42*np.exp(-u*.36)*np.cos(u*.95-.7));k=np.maximum(k,xf(m,s[0]+s[2]/2,FLOOR-150,a,b,0,-6*np.sin(np.clip((f-118-i*1.5)/7,0,1)*np.pi)*4))
        toon(im,sdf(boil(k,f)),hx('FFE23A'),hx('FFB400'),(255,255,255),34,hx('E8274B'),ink=12)
        im8=np.clip(im,0,255).astype('u1').copy()
        for i,(x,y,r) in enumerate(((200,420,52),(1740,440,60),(1560,300,34),(395,285,36),(1770,790,40),(160,780,34))):
            u=f-107-i*1.7
            if u>0:star(im8,x,y,r*min(1.2,u*.4)*(1+.14*np.sin(f*.55+i*2)) if u<3 else r*(1+.14*np.sin(f*.55+i*2)),(CREAM,hx('38E0D0'))[i%2],4,.1*np.sin(f*.3+i),.36,8)
    if f<105 or f>=105:face(im8,f)
    if f>=119:                                                 # ribbon with the line
        u=f-120;a=1+.5*np.exp(-u*.5)*np.cos(u) if u>=0 else .4;w,h=395*a,58*(2-a if a<1.6 else .5);cx,cy=W/2,930;t=-.025;R=lambda x,y:(cx+x*np.cos(t)-y*np.sin(t),cy+x*np.sin(t)+y*np.cos(t))
        for sd in(-1,1):poly(im8,[R(sd*(w-40),-h+26),R(sd*(w+80),-h+26),R(sd*(w+48),12),R(sd*(w+80),h+22),R(sd*(w-40),h+22)],hx('B3123A'),8)
        poly(im8,[R(-w,-h),R(w,-h),R(w,h),R(-w,h)],hx('E8274B'),9);M=np.float32([[a*np.cos(t),-np.sin(t)*a,0],[a*np.sin(t),np.cos(t)*a,0]]);M[:,2]=np.array([cx,cy])-M[:,:2]@np.array([450,104]);m=cv2.warpAffine(_t,M,(W,H),flags=cv2.INTER_AREA);im=im8.astype('f4');put(im,m,CREAM);im8=im.astype('u1')
    return im8
def hold(f):                                                    # drawn on twos, on ones where it is fast
    if f<18 or 26<=f<60 or 72<=f<88 or 104<=f<114 or 118<=f<126:return f
    return f-((f-105)%2 if f>=88 else f%2)
def cam(f):
    s=sum(a*np.exp(-(f-t)*.5)*(f>=t) for t,a in [(x,9) for x in LAND]+[(33,8),(60,7),(98,9),(101,9),(105,22)]);z=1.09+.03*np.sin(f/150*np.pi)+.08*np.exp(-max(0,f-105)*.3)*(f>=105)-.05*ss(70,86,f)*(f<105)-.05*(f>=105);return z,s*np.sin(f*2.6+1),s*np.cos(f*3.3)
def frame(f):
    im=art(hold(f));z,dx,dy=cam(f);cx,cy=W/2,640;ty=24-440*(z-1)
    im=cv2.warpAffine(im,np.float32([[z,0,cx*(1-z)+dx],[0,z,cy*(1-z)+dy+ty+0]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    if f==104:im=np.where((im.mean(2)<120)[...,None],np.uint8(CREAM),np.uint8(INK))   # one inverted frame before the light
    return im
if __name__=='__main__':
    os.makedirs(sys.argv[1],exist_ok=True)
    for f in eval(sys.argv[2]):cv2.imwrite(f'{sys.argv[1]}/{f:04d}.png',frame(f)[...,::-1],[cv2.IMWRITE_PNG_COMPRESSION,2])
