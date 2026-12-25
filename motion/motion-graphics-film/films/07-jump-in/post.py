import cv2,numpy as np,subprocess,sys
from PIL import Image,ImageDraw,ImageFont
FT=ImageFont.truetype('/usr/share/fonts/opentype/inter/InterDisplay-Black.otf',250);INK=(74,14,40)
L=[];S=2                                    # letters: (sprite, x, baseline, pop frame)
def layout():
    n=0
    for txt,x0,y in(("Jump",112,500),("in.",112,735)):
        for i,c in enumerate(txt):
            x=x0+FT.getlength(txt[:i+1])-FT.getlength(c)-6*i
            im=Image.new('L',(420,420));ImageDraw.Draw(im).text((60,330),c,font=FT,fill=255,anchor='ls');L.append((np.array(im,'f4')/255,x-60,y-330,93.75+n*.8));n+=1
layout()
def pop(u):                                 # stretch up, squash on landing, settle (frames)
    if u<=0:return None
    y=np.interp(u,[0,2.2,4,6,8],[.15,1.22,.93,1.03,1]);x=np.interp(u,[0,2.2,4,6,8],[.5,.88,1.07,.985,1]);return x,y
def title(im,f):
    if f<93:return im
    A=np.zeros(im.shape[:2],'f4');K=20
    for k in range(K):
        for sp,x,y,t0 in L:
            q=pop(f+(k+.5)/K*.5-t0)
            if q is None:continue
            sx,sy=q;cx,cy=60+80,330;M=np.float32([[sx,0,x+cx-sx*cx],[0,sy,y+cy-sy*cy]]);A+=cv2.warpAffine(sp,M,(1920,1080),flags=cv2.INTER_LINEAR)/K
    A=np.clip(A,0,1)[...,None];return im*(1-A)+np.array(INK[::-1],'f4')*A
rng=np.random.default_rng(1);yy,xx=np.mgrid[0:1080,0:1920].astype('f4');V=(1-.20*np.clip(((xx/960-1)**2+(yy/540-1)**2)/2,0,1)**1.5)[...,None]
def grade(im,f):
    b=cv2.resize(cv2.GaussianBlur(cv2.resize(np.maximum(im-205,0),(480,270),interpolation=cv2.INTER_AREA),(0,0),9),(1920,1080));im=title((im+.22*b)*V,f)
    return np.clip(im+rng.normal(0,1.5,(1080,1920,1)),0,255).astype('u1')
if __name__=='__main__':
    if len(sys.argv)>1:
        for f in map(int,sys.argv[1:]):cv2.imwrite(f't{f}.png',grade(cv2.resize(cv2.imread(f'pb/{f:04d}.png'),(1920,1080)).astype('f4'),f))
        sys.exit()
    p=subprocess.Popen('ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 1920x1080 -r 24 -i - -i a.wav -af volume=-2.3dB -c:v libx264 -crf 15 -preset slow -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -vf scale=out_color_matrix=bt709 -c:a aac -b:a 256k -t 5 -movflags +faststart jump-in.mp4',shell=True,stdin=subprocess.PIPE)
    for f in range(120):p.stdin.write(grade(cv2.imread(f'fr/{f:04d}.png').astype('f4'),f).tobytes())
    p.stdin.close();p.wait()
