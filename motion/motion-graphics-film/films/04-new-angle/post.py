import numpy as np,cv2,sys,os,time,pyoidn
from PIL import Image,ImageDraw,ImageFont
from look import grade
W,H=1920,1080
FN=[l for l in os.popen("fc-list | grep -i 'Inter' | grep -iE 'otf|ttf|ttc'").read().splitlines()]
def font(px,wt):
    c=[l.split(':')[0] for l in FN if 'Inter Display' in l and ('style='+wt) in l.replace(' ','')]
    return ImageFont.truetype(c[0],px) if c else None
F=font(126,'SemiBold') or font(126,'Bold')
def layer(s,x,y):
    im=Image.new('L',(W*2,H*2),0);f=F.font_variant(size=252);d=ImageDraw.Draw(im);d.text((x*2,y*2),s,font=f,fill=255,anchor='ls');return np.asarray(im.resize((W,H),Image.LANCZOS)).astype('f4')/255
w1,ws,w2=F.getlength('New angle.'),F.getlength(' '),F.getlength('New answer.');X=(W-w1-ws-w2)/2;Y=985
A,B=layer('New angle.',X,Y),layer('New answer.',X+w1+ws,Y)
eo=lambda a,b,t,p=4:1-(1-np.clip((t-a)/(b-a),0,1))**p
def slats(L,x0,x1,t0,t):
    """text arrives in seven horizontal layers, each sliding in like the sculpture's"""
    o=np.zeros_like(L);y0,y1=Y-104,Y+38;n=7;h=(y1-y0)/n
    for i in range(n):
        k=eo(t0-.10+i*.018,t0+.22+i*.018,t);
        if k<=0:continue
        a,b=int(y0+i*h),int(y0+(i+1)*h);dx=(1-k)*150*(1 if i%2 else -1);M=np.float32([[1,0,dx],[0,1,0]]);r=cv2.warpAffine(L[a:b],M,(W,b-a),flags=cv2.INTER_LINEAR);o[a:b]=r*min(1,k*1.4)
    return o
def go(src,dst,i):
    a=np.fromfile(src,'f4').reshape(H,W,9);c=pyoidn.denoise(np.ascontiguousarray(a[...,:3]),albedo=np.ascontiguousarray(np.clip(a[...,3:6],0,1)),normal=np.ascontiguousarray(a[...,6:9]),hdr=True)
    c=grade(np.asarray(c));t=i/60
    if t>3.3:
        m=np.maximum(slats(A,0,0,3.5,t),slats(B,0,0,4.0,t))[...,None];c=c*(1-m)+np.float32([1,.975,.94])*m
    r=np.random.default_rng(i);c=c+cv2.resize(r.normal(0,.0065,(H//1,W//1)).astype('f4'),(W,H))[...,None]
    cv2.imwrite(dst+'.t.png',(np.clip(c,0,1)*255+.5).astype('u1')[...,::-1],[cv2.IMWRITE_PNG_COMPRESSION,1]);os.rename(dst+'.t.png',dst)
if __name__=='__main__':
    d,o,fr=sys.argv[1],sys.argv[2],eval(sys.argv[3]);os.makedirs(o,exist_ok=True)
    for i in fr:
        p=f'{d}/{i:04d}.raw'
        while not os.path.exists(p):time.sleep(.3)
        q=f'{o}/{i:04d}.png'
        if not os.path.exists(q):go(p,q,i)
        os.remove(p)
