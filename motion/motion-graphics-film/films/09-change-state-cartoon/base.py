import numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
W,H=1920,1080;FLOOR=800;FP='titan.woff'
def word(s,w,base=FLOOR,track=0,maxh=None):
    f=ImageFont.truetype(FP,400);x=[];p=0
    for i,c in enumerate(s):x.append(p);p+=f.getlength(c)+track*4
    b=f.getbbox(s,anchor='ls');k=w/(p-track*4);k=min(k,maxh/290) if maxh else k;f=ImageFont.truetype(FP,int(400*k));tw=(p-track*4)*k
    im=Image.new('L',(W,H));d=ImageDraw.Draw(im)
    for c,q in zip(s,x):d.text((W/2-tw/2+q*k,base),c,font=f,fill=255,anchor='ls')
    return np.array(im,'f4')/255
SOLID=word('SOLID',1400,FLOOR,6);LIQUID=word('LIQUID',1560,FLOOR,6);
def plug(m,k):                                               # the face letter is a solid blob: no hole behind the mouth
    n,l,s,c=cv2.connectedComponentsWithStats((m<.5).astype('u1'));h=sorted([i for i in range(1,n) if 200<s[i,4]<60000],key=lambda i:c[i][0]);o=m.copy();o[cv2.dilate((l==h[k]).astype('u1'),np.ones((7,7)))>0]=1;return o
SOLID=plug(SOLID,0);LIQUID=plug(LIQUID,0)
GAS=word('GAS',1330,800,14);LIGHT=word('LIGHT',1400,FLOOR,8)
def noise(sc,seed,w=W,h=H,oc=4):
    r=np.random.default_rng(seed);o=np.zeros((h,w),'f4');a=1;t=0
    for k in range(oc):
        s=sc/2**k;g=r.random((int(h/s)+4,int(w/s)+4)).astype('f4');o+=a*cv2.resize(g,None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC)[:h,:w];t+=a;a*=.5
    o/=t;return (o-o.min())/(o.max()-o.min())
yy,xx=np.mgrid[0:H,0:W].astype('f4')
top=np.where(SOLID.max(1)>.5)[0][0]
TM=21+9*noise(210,5)+5*(yy-top)/(FLOOR-top)-1.5            # frame at which each bit of the solid lets go
def pts(m,n,seed):
    r=np.random.default_rng(seed);i=np.where(m.ravel()>.5)[0];i=r.choice(i,n,replace=n>len(i));return np.stack([i%W+r.random(n),i//W+r.random(n)],1).astype('f4')
def match(a,b,cols=90):                                      # cheap optimal transport: sort into columns, then by height
    ia=np.argsort(a[:,0]);ib=np.argsort(b[:,0]);o=np.empty_like(b)
    for ca,cb in zip(np.array_split(ia,cols),np.array_split(ib,cols)):o[ca[np.argsort(a[ca,1])]]=b[cb[np.argsort(b[cb,1])]]
    return o
