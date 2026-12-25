import numpy as np,cv2,sys,glob,os
from PIL import Image,ImageDraw,ImageFont
W,H=1920,1080
fp=os.popen("find / -name 'BricolageGrotesque-Bold.ttf' 2>/dev/null | head -1").read().strip()
F=ImageFont.truetype(fp,600);INK=np.float32([.115,.05,.33])
def lay(s):
    im=Image.new('L',(2600,900),0);ImageDraw.Draw(im).text((100,650),s,font=F,fill=255,anchor='ls');return np.asarray(im).astype('f4')/255
A,B=lay('Soft'),lay('wins.');S=265/600
def put(L,base,t,t0):
    u=t-t0
    if u<-.10:return None
    # drops in, lands on the beat, squashes like the balloon and settles
    if u<0:y=-(1-(1+u/.10)**2)*150;sy,sx,al=1.10,.95,min(1,(u+.10)/.05)
    else:q=np.exp(-u*7.5)*np.cos(2*np.pi*4.8*u);y=0;sy=1-.26*q;sx=1+.15*q;al=1
    M=np.float32([[S*sx,0,150-100*S*sx],[0,S*sy,base+y-650*S*sy]]);return cv2.warpAffine(L,M,(W,H),flags=cv2.INTER_AREA)*al
def title(img,i):
    t=i/60;m=np.zeros((H,W),'f4')
    for L,b,t0 in((A,500,3.5),(B,745,4.0)):
        p=put(L,b,t,t0)
        if p is not None:m=np.maximum(m,p)
    c=img.astype('f4')/255;m=m[...,None];return ((c*(1-m)+INK[::-1]*m)*255+.5).astype('u1')
if __name__=='__main__':
    os.makedirs('fin',exist_ok=True)
    for i in eval(sys.argv[1]):cv2.imwrite(f'fin/{i:04d}.png',title(cv2.imread(f'full/{i:04d}.png'),i),[cv2.IMWRITE_PNG_COMPRESSION,1])
