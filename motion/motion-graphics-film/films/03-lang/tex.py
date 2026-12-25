# static materials: lacquer, gold leaf, eggshell, karst mountains
import numpy as np, cv2
from scipy.spatial import cKDTree
W,H=2080,1200;OX,OY=80,60;HZ=700+OY;MX=int(1920*.618)+OX
rng=np.random.default_rng(21);yy,xx=np.mgrid[0:H,0:W].astype('f4')
def fbm(sx,sy,o=6,g=.5,seed=0,w=W,h=H):
    r=np.random.default_rng(seed);a=np.zeros((h,w),'f4');A=1;n=0
    for i in range(o):
        gx,gy=int(w/sx*2**i)+3,int(h/sy*2**i)+3
        if gx>w or gy>h:break
        a+=A*cv2.resize(r.random((gy,gx),'f4'),(w,h),interpolation=cv2.INTER_CUBIC);n+=A;A*=g
    a/=n;return np.clip((a-a.mean())/(a.std()*4.4)+.5,0,1)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
col=lambda *c:np.array(c,'f4')/255
def build():
    # gold leaf: crumpled foil normals + leaf seams + worn holes
    cr=fbm(150,150,7,.62,1);nx=cv2.GaussianBlur(cv2.Sobel(cr,5,1,0),(0,0),.8);ny=cv2.GaussianBlur(cv2.Sobel(cr,5,0,1),(0,0),.8);s=9/max(nx.std(),1e-6)*.05
    nx*=s;ny*=s
    sq=170;jx=(fbm(300,300,4,.5,2)-.5)*26;jy=(fbm(300,300,4,.5,3)-.5)*26
    u=(xx+jx)/sq;v=(yy+jy)/sq;leaf=np.random.default_rng(4).random((20,20))[(v.astype(int))%20,(u.astype(int))%20].astype('f4')
    seam=1-ss(0,.014,np.minimum(np.minimum(u%1,1-u%1),np.minimum(v%1,1-v%1)))
    wear=ss(.60,.70,fbm(46,46,6,.7,5))
    # eggshell mosaic
    def shell(n,seed):
        r=np.random.default_rng(seed);S=520;p=r.random((n,2))*S;Y,X=np.mgrid[0:S,0:S].astype('f4');wb=(fbm(60,60,4,.5,seed,S,S)-.5)*16
        d,i=cKDTree(p).query(np.stack([X+wb,Y-wb],-1).reshape(-1,2),k=2);gap=(d[:,1]-d[:,0]).reshape(S,S);t=r.random(n)[i[:,0]].reshape(S,S)
        m=.35+.65*ss(.25,1.5,gap);c=(col(226,208,172)*(1-t[...,None])+col(255,246,226)*t[...,None]);c=c*(.9+.2*fbm(20,20,4,.6,seed+1,S,S)[...,None])
        return (c*m[...,None]+col(120,78,44)*(1-m[...,None])).astype('f4')
    egg=shell(4200,9)
    # mountains, far -> near. towers = (centre, height, half width)
    def ridge(tw,base,rough,seed):
        x=np.arange(W,dtype='f4');h=np.zeros(W,'f4')+base
        for c,a,w,p in tw:h=np.maximum(h,base+a*np.exp(-np.abs((x-c-OX)/w)**p))
        r=np.random.default_rng(seed);n=np.zeros(W,'f4');A=1.
        for i in range(8):
            k=int(W/190*2**i)+3
            if k>W:break
            n+=A*(cv2.resize(r.random((1,k),'f4'),(W,1),interpolation=cv2.INTER_CUBIC)[0]-.5);A*=.58
        return h+n*rough*(.35+.65*(h-base)/max(1,(h-base).max()))
    LY=[ # towers, base, roughness, top colour, foot colour, gold
     ([(120,250,120,2.4),(330,190,90,2.2),(560,235,104,2.3),(800,150,150,2),(1420,130,110,2.2),(1620,270,120,2.6),(1850,230,130,2.4)],36,70,(74,104,92),(178,170,128),.45),
     ([(10,330,120,2.8),(250,180,100,2.2),(430,250,84,2.8),(660,130,110,2),(1560,170,90,2.4),(1760,350,112,3),(1930,260,90,2.4)],22,84,(34,76,70),(118,136,106),.7),
     ([(130,250,96,3),(350,110,120,2),(1690,190,92,2.8),(1890,370,120,3)],12,92,(15,45,45),(66,96,80),.9),
     ([(-10,190,150,2.6),(1840,130,150,2.2),(1990,240,110,2.6)],4,60,(9,17,19),(24,50,47),1.)]
    layers=[]
    for i,(tw,b,ro,ct,cf,g) in enumerate(LY):
        h=ridge(tw,b,ro,40+i);top=HZ-h;d=yy-top[None]
        m=np.clip(d+.5,0,1);sl=cv2.GaussianBlur(np.gradient(h)[None].astype('f4'),(0,0),9)[0]
        lit=np.clip(-np.sign(np.arange(W)-MX)*-sl*1.0,-1.6,1.6)          # flank that faces the moon
        st=fbm(15,230,6,.66,60+i);wr=fbm(120,120,5,.55,70+i)
        st=cv2.remap(st,(xx+(wr-.5)*46).astype('f4'),(yy+d*.12).astype('f4'),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
        k=ss(.02,1.,np.clip(d/(np.maximum(h,60)[None]*1.02),0,1))**1.25
        C=col(*ct)*(1-k[...,None])+col(*cf)*k[...,None]
        C=C*(1+(st[...,None]-.5)*.95*(1-.75*k[...,None]))*(1+.30*lit[None,:,None]*(1-k[...,None]))
        vein=ss(.62,.8,st)*ss(150,10,d)*np.clip(.35+lit[None],0,1)
        line=np.exp(-((d-2.0)/1.9)**2)*(.35+.65*ss(.3,.62,fbm(120,40,4,.6,80+i)))
        gm=np.clip((line+vein*.8*(wr>.35))*g,0,1)*m
        layers.append(np.dstack([np.clip(C,0,1.2)*m[...,None],m,gm]).astype('f4'))
    # lacquer ground: near black with cinnabar breathing underneath
    f1,f2=fbm(520,380,6,.55,90),fbm(130,120,6,.6,91)
    lac=col(13,7,8)+(ss(.45,.95,f1)[...,None]*col(66,15,11)*.42)+((f2-.5)[...,None]*col(20,9,7))
    dust=np.random.default_rng(6).random((H,W),'f4')
    np.savez('tex.npz',nx=nx,ny=ny,leaf=leaf,seam=seam,wear=wear,egg=egg,L=np.stack(layers),lac=lac.astype('f4'),dust=dust,f1=f1,f2=f2,f3=fbm(620,70,6,.58,92),f4=fbm(300,300,7,.62,93))
if __name__=='__main__':build()
