import sys;from core import *;import w1,w2
ST=[w1.film,w1.neon,w1.bit8,w1.poly3,w2.ink,w2.paper,w2.comic,w2.anime];EC=['FFFFFF','FF2FB3','FFE35A','FF4FA0','CE3426','F2645A','160824','FFFFFF']
def band(l):return [(l+190,-10),(l-190,H+10)]
def slab(a,b):m=np.zeros((H,W),'u1');fill(m,[(a+190,-10),(b+190,-10),(b-190,H+10),(a-190,H+10)],255);return (m/255.).astype('f4')[...,None]
E8=[-900]+[560+i*118 for i in range(7)]+[W+900]
def big(i,f):u=f-120;s=1.80*(1+.05*np.exp(-u*.35)*np.cos(u*.9));p=Pose(118,945,866+0*u,s,True);return ST[i](f if i not in(6,) else 121+(f%12)*.0+2*(f//2-60),p).astype('f4')
LT=text('SAME HERO. ANY WORLD.','titan.woff',104,0)
_f=ImageFont.truetype('titan.woff',104);SP=(_f.getlength('SAME HERO. ')-6)
def frame(f):
    if f<120:
        i=f//15;q=f%15;im=ST[i](f,Pose(f)).astype('f4')
        if i<7 and q>=13 or i and q<3:                                # wipe that travels with the run, centred on the beat
            u=(q-13+1)/6. if q>=13 else (q+3)/6.;new=i+1 if q>=13 else i;x=-300+u**.9*(W+650);A=im if q<3 else ST[new](f,Pose(f)).astype('f4');O=ST[new-1](f,Pose(f)).astype('f4') if q<3 else im
            m=slab(-3000,x);im=O*(1-m)+A*m;m=slab(x,x+58);im=im*(1-m)+m*np.array(hx(EC[new]),'f4');m=slab(x+84,x+100);im=im*(1-m)+m*np.array(hx(EC[new]),'f4')
        return im
    im=big(7,f)
    for i in range(8):
        a=ss(0,1,(f-120-i*1.5)/3.);a=1-(1-a)**2
        if a<=0:continue
        s=big(i,f) if i<7 else im.copy();m=slab(E8[i],E8[i+1]);d=int((1-a)*H*(1 if i%2 else -1));M=np.float32([[1,0,0],[0,1,d]]);mm=cv2.warpAffine(m[...,0],M,(W,H))[...,None];im=im*(1-mm)+cv2.warpAffine(s,M,(W,H))*mm
        if i<7:l=slab(E8[i+1]-5,E8[i+1]+5);im=im*(1-l*a)+255*l*a
    u=f-133
    if u>=0:
        y0=H-(150*(1+.16*np.exp(-u*.45)*np.cos(u*1.0)))*min(1,(u+1)/2.);y0=int(y0);im[y0:]=np.array(hx('150C2E'));h,w=LT.shape;ty=y0+(150-h)//2;v=min(H,ty+h)
        if v>ty:g=LT[:v-ty].astype('f4')[...,None]/255;x0=(W-w)//2;c=np.where((np.arange(w)>SP)[None,:,None],np.array(hx('FFD23A'),'f4'),np.array([255,250,240],'f4'));im[ty:v,x0:x0+w]=im[ty:v,x0:x0+w]*(1-g)+g*c
    return im
if __name__=='__main__':
    for f in eval(sys.argv[2]):cv2.imwrite(f'{sys.argv[1]}/{f:04d}.png',np.clip(frame(f),0,255).astype('u1')[...,::-1])
