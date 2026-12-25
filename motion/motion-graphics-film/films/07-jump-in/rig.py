"""Pip: an original little character. every part is posed from keyed channels (frames at 24 fps, flat extremes, moving holds)."""
import numpy as np
from scipy.interpolate import PchipInterpolator as PC
FPS=24;N=120;BX=1.75;PT=.95;BH=.28          # button x, pedestal top, button height
C=lambda k:(lambda f,p=PC(*np.array(k,float).T):float(p(min(max(f,k[0][0]),k[-1][0]))))
OFF,LAND=60,73
ch=dict(
 # bottom of the body above its support, stretch, spine bend (+ = toward the button), whole tilt
 z =C([(0,.27),(12,.285),(17,.25),(22,.28),(38,.27),(43,.29),(47,.27),(54,.095),(57,.085),(59,.24),(60,.42)]),
 s =C([(0,1.0),(12,1.05),(16,.93),(21,1.02),(26,1.0),(37,.985),(41,.95),(45,1.04),(54,.72),(57,.69),(59,1.12),(61,1.33),(66,1.06),(71,1.14),(73,1.16),(75,.62),(78,.66),(81,1.28),(85,1.08),(89,1.12),(91,.74),(94,1.09),(97,.97),(101,.965),(105.5,1.07),(109,1.01),(114,1.03),(119,1.02)]),
 b =C([(0,-.30),(12,-.42),(18,-.02),(23,.06),(36,.10),(41,-.12),(46,.06),(54,.24),(57,.28),(60,-.10),(64,-.30),(69,.34),(73,.15),(76,.35),(81,-.25),(86,-.12),(91,.10),(95,-.16),(100,-.22),(106,.02),(119,.05)]),
 r =C([(0,.0),(12,-.03),(18,.0),(46,.03),(54,.10),(57,.13),(60,.46),(66,.30),(71,-.12),(73,-.06),(76,0),(82,-.10),(90,.05),(94,0),(119,0)]),
 yaw=C([(0,62),(12,64),(15,48),(19,-6),(22,0),(37,3),(40,20),(44,66),(47,62),(57,64),(66,50),(73,30),(78,14),(84,6),(92,-4),(97,-32),(101,-34),(105,4),(108,0),(119,0)]),
 # eyes lead: they arrive before the head does
 gx=C([(0,8),(12,10),(14,-26),(18,-6),(22,0),(38,0),(39.5,26),(43,10),(57,16),(73,0),(79,-10),(83,8),(94,0),(95.5,-24),(100,-10),(102.5,22),(106,0),(119,0)]),
 gy=C([(0,24),(12,30),(17,-2),(22,2),(38,2),(41,18),(46,24),(57,30),(62,10),(70,-28),(73,-24),(78,8),(83,-14),(90,-10),(95,22),(100,26),(105,2),(119,0)]),
 lid=C([(0,146),(6,146),(8,20),(9,20),(11.5,150),(13.5,150),(15.5,18),(17,18),(19.5,150),(27,144),(29,18),(30,18),(32.5,138),(39.5,138),(41,30),(43.5,112),(50,112),(57,104),(60,110),(63,165),(71,160),(73,150),(74.5,14),(77,14),(79.5,172),(89,170),(90.5,30),(93,120),(95,160),(100.5,156),(102,16),(103,16),(105.5,156),(111,140),(119,136)]),
 low=C([(0,178),(38,178),(44,140),(56,122),(61,150),(65,178),(101,178),(107,122),(119,116)]),
 mw=C([(0,.075),(14,.06),(24,.07),(40,.08),(48,.10),(57,.13),(61,.10),(66,.12),(73,.09),(79,.075),(90,.07),(99,.09),(105.5,.17),(119,.175)]),
 mh=C([(0,.012),(14,.010),(40,.010),(57,.011),(60,.02),(63,.085),(71,.075),(74,.012),(79,.085),(88,.09),(92,.04),(98,.055),(102,.014),(105.5,.055),(119,.045)]),
 mc=C([(0,.0),(14,-.03),(27,-.035),(40,-.02),(57,-.03),(62,.02),(73,0),(79,.0),(95,.02),(105.5,.085),(119,.09)]),
 btn=C([(0,1),(73,1),(75.5,.16),(78,.14),(80,1.10),(82.5,.95),(85,1.0),(90,1),(91.5,.78),(95,1.03),(98,1),(119,1)]),
)
# arms: hand offset from the shoulder, in body axes (out, toward front, up), left/right; two frames behind the body
ARM=[(0,(.13,.02,-.26)),(12,(.14,.04,-.25)),(18,(.18,.02,-.22)),(24,(.12,.02,-.27)),(38,(.12,.03,-.27)),(48,(.15,.04,-.22)),(56,(.25,-.24,-.03)),(58.5,(.26,-.26,.02)),(62,(.20,.14,.33)),(67,(.36,.04,.20)),(72,(.33,.06,.27)),(76,(.30,.10,-.14)),(82,(.30,.02,.32)),(88,(.36,.02,.15)),(93,(.28,.06,-.18)),(97,(.17,.05,-.24)),(100,(.16,.05,-.26)),(103.5,(.30,.05,.20)),(107,(.27,.06,.25)),(111,(.30,.06,.19)),(119,(.28,.06,.22))]
arm=[C([(f,v[i]) for f,v in ARM]) for i in range(3)]
G=None
def air(f,f0,f1,x0,z0,x1,z1,top):         # true ballistic arc through both ends with a given apex
    T=f1-f0;u=(f-f0);a=np.sqrt(top-z0);b=np.sqrt(top-z1);g=((a+b)/T)**2;return x0+(x1-x0)*u/T,z0+2*a*np.sqrt(g)*u-g*u*u
X0=-.95
def btop(f):return PT+.04+(BH-.04)*ch['btn'](f)
XR=C([(0,X0),(12,X0-.04),(18,X0+.02),(24,X0),(38,X0),(46,X0+.03),(57,X0-.10),(60,X0+.14)])
def root(f):
    if f<OFF:return XR(f),ch['z'](f)
    if f<LAND:return air(f,OFF,LAND,X0+.14,.42,BX,PT+BH+.16,2.02)
    if f<80:return BX,btop(f)+np.interp(f,[73,75,78,80],[.16,.05,.05,.24])
    if f<90:return air(f,80,90,BX,btop(80)+.24,BX,PT+BH+.20,1.92)
    return BX,btop(f)+float(PC([90,92,95,98,102,119],[.20,.08,.30,.26,.275,.28])(f))
def foot(f,sd):
    x,z=root(f);y=-sd*.0
    tuck=np.interp(f,[60,62,66,71,73],[0,.0,1,.25,0]);rel=np.array([-.10+.16*tuck,0,-.36+.24*tuck])+np.array([.05*sd,0,.03*sd])*tuck
    if 80<=f<90:q=np.sin(np.pi*(f-80)/10);rel=np.array([.03*sd,0,-.24+.02*q-.05*np.sin((f-80)*1.9+sd)*q])
    w=np.interp(f,[59.5,61.5],[0,1]) if f<70 else (np.interp(f,[71.5,73],[1,0]) if f<79 else (np.interp(f,[79.6,80.8],[0,1]) if f<86 else np.interp(f,[88.8,90],[1,0])))
    pl=np.array([X0,0,0.]) if f<70 else np.array([BX,0,btop(f)])
    p=(1-w)*pl+w*(np.array([x,0,z])+rel);yw=np.radians(YAWF(f));side=np.array([np.cos(yw),np.sin(yw),0]);return p+side*sd*.19,w
YAWF=C([(0,40),(38,40),(44,50),(60,52),(73,24),(80,10),(90,0),(119,0)])
HB,R0=1.12,.52
prof=lambda v:R0*np.power(np.clip(1-np.abs(2*v-1)**2.7,0,1),1/2.25)*(1.05-.20*v)
class Pose:
    def __init__(s,f):
        s.f=f;s.x,s.z=root(f);q=ch['s'](f);s.H=HB*q;s.w=1/np.sqrt(q);s.B=ch['b'](f);s.R=ch['r'](f);s.yaw=np.radians(ch['yaw'](f))
    def spine(s,v):
        v=np.asarray(v,float);n=24;u=np.linspace(0,1,n+1)*v[...,None];a=s.R+s.B*u;tz=getattr(np,'trapezoid',None) or np.trapz
        cx=tz(np.sin(a),u,axis=-1)*s.H;cz=tz(np.cos(a),u,axis=-1)*s.H;a1=s.R+s.B*v
        return np.stack([s.x+cx,0*cx,s.z+cz],-1),np.stack([np.cos(a1),0*a1,-np.sin(a1)],-1),np.stack([np.sin(a1),0*a1,np.cos(a1)],-1)
    def surf(s,v,az,off=0):               # az 0 = camera, + = toward the button
        c,n,t=s.spine(v);az=np.asarray(az,float);d=np.sin(az)[...,None]*n+np.cos(az)[...,None]*np.array([0,-1,0.]);return c+d*(prof(np.asarray(v))*s.w+off)[...,None],d,t
def grid(nu,nv,close=True):return [(i*nu+j,i*nu+(j+1)%nu,(i+1)*nu+(j+1)%nu,(i+1)*nu+j) for i in range(nv-1) for j in range(nu if close else nu-1)]
SPH=lambda nu,nv,mx=np.pi:np.array([(np.sin(a)*np.cos(u),np.sin(a)*np.sin(u),np.cos(a)) for a in np.linspace(1e-3,mx,nv) for u in np.arange(nu)/nu*2*np.pi])
S1=SPH(28,18);LIDM=SPH(36,12,np.pi/2);SF=grid(28,18);LF=grid(36,12)
def frame3(z,x):z=z/np.linalg.norm(z);x=x-z*(x@z);x=x/np.linalg.norm(x);return np.stack([x,np.cross(z,x),z])
def tube(P,r,nu=14):
    P=np.asarray(P);T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]+1e-9;ref=np.array([0.,1,0.02]);A=np.cross(T,ref);A/=np.linalg.norm(A,axis=1)[:,None]+1e-9;Bn=np.cross(T,A);u=np.arange(nu)/nu*2*np.pi;r=np.broadcast_to(r,len(P))
    return (P[:,None]+r[:,None,None]*(np.cos(u)[None,:,None]*A[:,None]+np.sin(u)[None,:,None]*Bn[:,None])).reshape(-1,3)
bez=lambda a,b,c,n:np.array([(1-t)**2*a+2*t*(1-t)*b+t*t*c for t in np.linspace(0,1,n)])
# antenna: a light chain on springs, simulated, so follow-through is earned rather than keyed
NA=9
def anchor(f):p=Pose(f);c,n,t=p.spine(np.array(.985));return c,n,t,p
def antenna():
    sub=10;out=np.zeros((N+2,NA,3));c,n,t,p=anchor(0);L=.47/(NA-1);rest=lambda c,n,t:np.array([c+t*L*i+(-n)*.012*i*i*.35 for i in range(NA)])
    P=rest(c,n,t);V=P*0;dt=1/FPS/sub
    for fi in range((N+2)*sub):
        f=fi/sub
        if fi%sub==0:out[fi//sub]=P
        c,n,t,p=anchor(min(f,N));Rg=rest(c,n,t);k=np.linspace(1,0,NA)[:,None]**1.5*2600+190
        V+=((Rg-P)*k-V*(7.5+20*np.linspace(1,0,NA)[:,None])+np.array([0,0,-3.]))*dt;P=P+V*dt;P[0]=Rg[0];P[1]=Rg[1]
        for i in range(2,NA):
            d=P[i]-P[i-1];P[i]=P[i-1]+d/np.linalg.norm(d)*L
    return out
ANT=antenna()
def parts(f):
    p=Pose(f);o={}
    vv=(1-np.cos(np.linspace(0,np.pi,34)))/2;vv=np.clip(vv,1e-4,1-1e-4);U=np.arange(48)/48*2*np.pi;VV,UU=np.meshgrid(vv,U,indexing='ij');o['body']=p.surf(VV,UU)[0].reshape(-1,3)
    gx,gy,lid,low=(np.radians(ch[k](f)) for k in('gx','gy','lid','low'))
    for sd,nm in((-1,'L'),(1,'R')):
        az=p.yaw+sd*np.radians(23.5);c,d,t=p.surf(np.array(.665),np.array(az),-.055);fd=np.sin(p.yaw+sd*.12)*p.spine(np.array(.665))[1]+np.cos(p.yaw+sd*.12)*np.array([0,-1,0.]);r=.172;sq=np.clip(p.H/HB,.8,1.15)
        rt=np.cross(t,fd);rt/=np.linalg.norm(rt);   # screen-right-ish axis of the face
        o['eye'+nm]=c+S1@np.stack([rt,fd,t*sq])*r
        g=fd*np.cos(gx)*np.cos(gy)+(-rt)*0+np.cross(fd,t)*0+rt*np.sin(gx)*np.cos(gy)*1+t*np.sin(gy)
        M=frame3(g,t);o['pup'+nm]=c+g*r*.80+S1@(M*np.array([[.093],[.093],[.040]]));o['spk'+nm]=c+g*(r*.80+.030)+M[0]*.036-M[1]*.030*1+S1*.0175
        for q,ang,k in(('up',lid,1),('lo',low,-1)):
            pole=np.cos(ang)*fd+k*np.sin(ang)*t;o[q+nm]=c+(LIDM@frame3(pole,rt))*np.array([1,1,1])*(r+.020)
    # mouth, laid on the skin
    w,h,cu=ch['mw'](f),ch['mh'](f),ch['mc'](f);xs=np.linspace(-1,1,25);ys=np.linspace(-1,1,7);YY,XX=np.meshgrid(ys,xs,indexing='ij');e=np.sqrt(np.clip(1-XX**2,0,1));dy=cu*XX**2+YY*h*e
    o['mouth']=p.surf(.485+dy/HB,p.yaw+XX*w/.5,.004)[0].reshape(-1,3)
    fl=max(0,f-2);dx=[a(fl) for a in arm]
    for sd,nm in((-1,'L'),(1,'R')):
        az=p.yaw+sd*np.pi/2*.93;sh,d,t=p.surf(np.array(.40),np.array(az),-.05);fw=np.sin(p.yaw)*p.spine(np.array(.4))[1]+np.cos(p.yaw)*np.array([0,-1,0.]);h=sh+d*(dx[0]+.03)+fw*dx[1]+t*dx[2]*(1.12 if (sd>0)==(f>105) else .94);mid=(sh+h)/2+d*.10
        o['arm'+nm]=tube(bez(sh,mid,h,9),np.linspace(.062,.055,9));o['hand'+nm]=h+S1*np.array([.082,.082,.082])
        ft,wa=foot(f,sd);hip=p.spine(np.array(.06))[0]+np.array([np.cos(p.yaw*.7),np.sin(p.yaw*.7),0])*sd*.17;an=ft+np.array([0,0,.075]);kn=(hip+an)/2+np.array([.10,-.06,0])*(1 if f<74 else .5);o['leg'+nm]=tube(bez(hip+np.array([0,0,.12]),kn,an,9),.058)
        yw=np.radians(YAWF(f));fz=np.array([np.sin(yw),-np.cos(yw),0]);sx=np.array([np.cos(yw),np.sin(yw),0]);pt=np.interp(wa,[0,1],[0,-.55]);F=fz*np.cos(pt)+np.array([0,0,1.])*np.sin(pt);U3=np.cross(sx,F)*-1;U3=U3*np.sign(U3[2]);s1=S1.copy();s1[:,2]=np.maximum(s1[:,2],-.55);o['foot'+nm]=ft+np.array([0,0,.045])+F*.05+s1@np.stack([sx*.095,F*.145,U3*.08])
    i=int(min(f,N));k=min(f,N)-i;A=ANT[i]*(1-k)+ANT[min(i+1,N+1)]*k;o['ant']=tube(A,np.linspace(.026,.016,NA),10);o['ball']=A[-1]+S1*.082
    b=ch['btn'](f);hh=.04+(BH-.04)*b;a=np.arange(64)/64*2*np.pi;pr=[(.50,-.05),(.50,hh-.09),(.485,hh-.045),(.45,hh-.012),(.40,hh),(.2,hh+.004),(.001,hh+.005)];o['btn']=np.array([(BX+q*np.cos(u),q*np.sin(u),PT+z) for q,z in pr for u in a])
    return o
TOPO=dict(body=grid(48,34),mouth=grid(25,7,False),ant=grid(10,NA),ball=SF,btn=grid(64,7))
for nm in'LR':TOPO.update({'eye'+nm:SF,'pup'+nm:SF,'spk'+nm:SF,'up'+nm:LF,'lo'+nm:LF,'arm'+nm:grid(14,9),'hand'+nm:SF,'leg'+nm:grid(14,9),'foot'+nm:SF})
