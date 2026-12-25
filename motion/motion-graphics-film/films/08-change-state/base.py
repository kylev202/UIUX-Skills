import numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
W,H=1920,1080;FLOOR=770;FP='/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
def word(s,w,base=FLOOR,track=0,maxh=None):
    f=ImageFont.truetype(FP,400);x=[];p=0
    for i,c in enumerate(s):x.append(p);p+=f.getlength(c)+track*4
    b=f.getbbox(s,anchor='ls');k=w/(p-track*4);k=min(k,maxh/290) if maxh else k;f=ImageFont.truetype(FP,int(400*k));tw=(p-track*4)*k
    im=Image.new('L',(W,H));d=ImageDraw.Draw(im)
    for c,q in zip(s,x):d.text((W/2-tw/2+q*k,base),c,font=f,fill=255,anchor='ls')
    return np.array(im,'f4')/255
SOLID=word('SOLID',1480,FLOOR,2,430);LIQUID=word('LIQUID',1600,FLOOR,3,400);GAS=word('GAS',1500,800,5,520);LIGHT=word('LIGHT',1480,FLOOR,4,430)
def noise(sc,seed,w=W,h=H,oc=4):
    r=np.random.default_rng(seed);o=np.zeros((h,w),'f4');a=1;t=0
    for k in range(oc):
        s=sc/2**k;g=r.random((int(h/s)+4,int(w/s)+4)).astype('f4');o+=a*cv2.resize(g,None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC)[:h,:w];t+=a;a*=.5
    o/=t;return (o-o.min())/(o.max()-o.min())
yy,xx=np.mgrid[0:H,0:W].astype('f4')
top=np.where(SOLID.max(1)>.5)[0][0]
TM=19+11*noise(150,5)+5*(yy-top)/(FLOOR-top)-1.5            # frame at which each bit of the solid lets go
def pts(m,n,seed):
    r=np.random.default_rng(seed);i=np.where(m.ravel()>.5)[0];i=r.choice(i,n,replace=n>len(i));return np.stack([i%W+r.random(n),i//W+r.random(n)],1).astype('f4')
def match(a,b,cols=90):                                      # cheap optimal transport: sort into columns, then by height
    ia=np.argsort(a[:,0]);ib=np.argsort(b[:,0]);o=np.empty_like(b)
    for ca,cb in zip(np.array_split(ia,cols),np.array_split(ib,cols)):o[ca[np.argsort(a[ca,1])]]=b[cb[np.argsort(b[cb,1])]]
    return o
