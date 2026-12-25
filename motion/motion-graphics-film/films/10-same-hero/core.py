import numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
W,H=1920,1080;cv2.setNumThreads(1);yy,xx=np.mgrid[0:H,0:W].astype('f4')
hx=lambda h:tuple(int(h[i:i+2],16) for i in(0,2,4));G=lambda a,s:cv2.GaussianBlur(np.asarray(a,'f4'),(0,0),s)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def noise(sc,seed,w=W,h=H,oc=4):
    r=np.random.default_rng(seed);o=np.zeros((h,w),'f4');a=1.
    for k in range(oc):
        s=max(1,sc/2**k);g=r.random((int(h/s)+4,int(w/s)+4)).astype('f4');o+=a*cv2.resize(g,None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC)[:h,:w];a*=.5
    return (o-o.min())/(o.max()-o.min())
def I(p):return [np.round(np.asarray(p,'f8')*16).astype('i4')]
def fill(im,p,c,aa=True):cv2.fillPoly(im,I(p),c,cv2.LINE_AA if aa else 8,4)
def stroke(im,p,w,c,closed=False,aa=True):cv2.polylines(im,I(p),closed,c,max(1,int(round(w))),cv2.LINE_AA if aa else 8,4)
def text(s,font,size,pad=20):
    f=ImageFont.truetype(font,size);b=f.getbbox(s,anchor='ls');im=Image.new('L',(b[2]-b[0]+2*pad,b[3]-b[1]+2*pad));ImageDraw.Draw(im).text((pad-b[0],pad-b[1]),s,font=f,fill=255,anchor='ls');return np.array(im)
bez=lambda a,b,c,n=14:np.array([(1-t)**2*np.array(a)+2*t*(1-t)*np.array(b)+t*t*np.array(c) for t in np.linspace(0,1,n)])
def ell(c,a,b,rot=0,n=40,p=2.):t=np.arange(n)/n*2*np.pi;x=a*np.sign(np.cos(t))*np.abs(np.cos(t))**(2/p);y=b*np.sign(np.sin(t))*np.abs(np.sin(t))**(2/p);return np.stack([c[0]+x*np.cos(rot)-y*np.sin(rot),c[1]+x*np.sin(rot)+y*np.cos(rot)],1)
def arc(f,a,b,top):u=(f-a)/(b-a);return 4*top*u*(1-u) if 0<=u<=1 else 0
def height(f):
    if f>=106:return 215*np.sin(np.clip((f-106)/14,0,1)*np.pi/2)
    return arc(f,16.5,29.5,240)+arc(f,31.5,44.5,150)+arc(f,60,90,225)
class Pose:
    """one performance, shared by every art style. px at 1080p; y down"""
    def __init__(s,f,cx=850,gy=850,k=1.25,ground=False):
        s.f=f;s.k=k;s.h=0 if ground else height(f);vy=height(f+.5)-height(f-.5);s.air=ss(10,90,height(f));ph=f/15*2*np.pi;s.ph=ph;A=s.air;s.punch=max(0,1-abs(f-96.5)/5) if 90<=f<106 else 0
        land=sum(np.exp(-max(0,f-t)*.55)*(f>=t) for t in(29.5,44.5,90));st=1+.10*A*np.clip(abs(vy)/40,0,1)-.20*land*(1-A)+.045*np.cos(2*ph)*(1-A);tilt=.20*(1-A)+A*np.clip(-vy*.007+.12,-.15,.4)+.45*s.punch
        U=lambda x,y:np.array([cx+x*k,gy-(s.h)+y*k]);s.U=U;bob=-10*abs(np.sin(ph))*(1-A);s.C=c=U(26*s.punch*3,-205+bob);s.t=tilt;s.a=102*k/np.sqrt(st);s.b=126*k*st;s.gy=gy;s.cx=cx
        R=np.array([[np.cos(tilt),-np.sin(tilt)],[np.sin(tilt),np.cos(tilt)]]);B=lambda x,y:c+R@np.array([x*s.a,y*s.b]);s.B=B;s.body=ell(c,s.a,s.b,tilt,56,2.35)
        s.legs=[];s.feet=[]
        for i,o in enumerate((np.pi,0)):                               # back leg, front leg
            q=ph+o;run=np.array([88*np.cos(q),-max(0,-np.sin(q))*78]);jump=np.array([(-105,-30),(112,-62)][i]) ;g=run*(1-A)+(np.array([0,-0])+jump)*A;ft=U(g[0]+20*s.punch*(1-2*i)*-3,g[1]-12);hip=B((-.30,.34)[i],.86);kn=(ft+hip)/2+np.array([34*k,-14*k]);s.legs.append(bez(hip,kn,ft));s.feet.append((ft,(.55*max(0,-np.sin(q))*(1-A)+(.7,-.35)[i]*A)))
        s.arms=[];s.hands=[]
        for i,o in enumerate((0,np.pi)):
            q=ph+o;run=np.array([92*np.cos(q)+30,30-48*np.cos(q)]);jump=np.array([(-128,-92),(138,-128)][i]);g=run*(1-A)+jump*A
            if s.punch and i:g=g*(1-s.punch)+np.array([255,-18])*s.punch
            if s.punch and not i:g=g*(1-s.punch)+np.array([-110,10])*s.punch
            sh=B((-.80,.90)[i],(.12,.30)[i]);hd=sh+g*k*np.array([1,1]);s.arms.append(bez(sh,(sh+hd)/2+np.array([0,46*k*(1-.8*s.punch)]),hd));s.hands.append(hd)
        s.eyes=[B(.16,-.30),B(.74,-.30)];s.r=36*k;s.look=(.35,-.05-.3*A);s.mouth=B(.50,.12);s.open=max(.35,A,s.punch);top=B(.02,-.97);lag=-.55-.25*np.sin(2*ph)*(1-A)-np.clip(vy*.022,-.9,.9)-.6*s.punch
        s.ant=bez(top,top+np.array([np.sin(tilt),-np.cos(tilt)])*62*k,top+np.array([np.sin(tilt+lag),-np.cos(tilt+lag)])*118*k);s.ball=s.ant[-1]
    def scale(s,q,dx=0,dy=0):                                        # same pose on a smaller canvas
        import copy;o=copy.copy(s);T=lambda p:(np.asarray(p)+np.array([dx,dy]))*q
        for n in('C','body','mouth','ant','ball'):setattr(o,n,T(getattr(s,n)))
        o.legs=[T(x) for x in s.legs];o.arms=[T(x) for x in s.arms];o.hands=[T(x) for x in s.hands];o.eyes=[T(x) for x in s.eyes];o.feet=[(T(p),a) for p,a in s.feet];o.a*=q;o.b*=q;o.r*=q;o.k*=q;o.gy=(s.gy+dy)*q;o.cx=(s.cx+dx)*q;return o
    def shoe(s,i,g=1.):p,a=s.feet[i];return ell(p+np.array([16*np.cos(a),16*np.sin(a)-2])*s.k,46*s.k*g,26*s.k*g,a,26,2.3)
    def grin(s,g=1.):w=34*s.k*g;h=(12+26*s.open)*s.k*g;t=np.linspace(0,np.pi,16);p=np.stack([w*np.cos(t),h*np.sin(t)],1);c,q=np.cos(s.t),np.sin(s.t);return s.mouth+p@np.array([[c,q],[-q,c]])
TEAL,DTEAL,YEL=hx('25C4B8'),hx('128A8B'),hx('FFC928')
