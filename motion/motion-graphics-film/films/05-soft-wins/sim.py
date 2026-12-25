"""balloon meets nails. geometry + dynamics, pure numpy"""
import numpy as np
R=.92
from scipy.interpolate import CubicHermiteSpline as CH
# lowest point of the balloon over time (nail tips are at z=1): (t, z, velocity)
K=[(0,3.35,-.9),(1.0,2.05,-1.35),(1.72,1.22,-.80),(2.0,1.0,-.62),(2.18,.955,-.06),(2.44,.945,-.05),(2.5,.93,-.6),(2.76,.56,0),(3.0,.95,3.0),(3.25,1.36,0),(3.5,1.0,-2.8),(3.70,.60,0),(4.0,.76,0),(4.27,.655,0),(4.55,.69,0),(5.1,.685,0)]
k=np.array(K);low=CH(k[:,0],k[:,1],k[:,2])
def nails(n=12,sp=.172):
    p=[]
    rng=np.random.default_rng(3)
    for j in range(-n,n+1):
        for i in range(-n,n+1):p.append(((i+.5*(j&1))*sp,j*sp*.866))
    p=np.array(p)+np.array([.03,.02]);p=p[np.hypot(*p.T)<.70];return p+rng.normal(0,.006,p.shape)
P=nails();r=np.hypot(*P.T);D=P/np.maximum(r,1e-6)[:,None]
def arc(th,s):   # constant-curvature bend, unit length: (outward, up) at arclength s
    th=np.maximum(th,1e-4);a=th[...,None]*s;return (1-np.cos(a))/th[...,None],np.sin(a)/th[...,None]
S=np.linspace(.25,1,10)
def need(zlow):   # least bend that keeps each nail outside the balloon
    th=np.zeros(len(P))
    if zlow>=1:return th
    m=r<R*1.3;lo=np.zeros(m.sum());hi=np.full(m.sum(),2.9);zc=zlow+R
    def ok(t):
        x,z=arc(t,S);return (np.hypot(r[m][:,None]+x,z-zc)>=R+.034).all(1)
    g=ok(lo)
    for _ in range(14):
        c=(lo+hi)/2;o=ok(c);hi=np.where(o,c,hi);lo=np.where(o,lo,c)
    th[m]=np.where(g,0,hi);return np.maximum(th,th.max()*(1-.42*r/.7)*min(1,max(0,.93-zlow)/.22))   # crowded nails shove the ones outside them: the bed opens like a flower
def run(fps=60,n=301,sub=16):
    c=None;th=np.zeros(len(P));v=th*0;out=[];dt=1/fps/sub
    for f in range(n):
        out.append(th.copy())
        for q in range(sub):
            t=f/fps+q*dt;w=30.+0*r
            F=-w*w*th-2.6*v
            for t0,A in((2.5,0),(3.5,0)):   # shock ring through the field
                x=(t-t0-(r-.5)/5.2)/.045;F+=np.where(r>.45,A*np.exp(-x*x)*np.exp(-(r-.5)*.42),0)
            v+=F*dt;th=th+v*dt
            if t>=2.44:
                c=need(low(t)) if q%4==0 or c is None else c
                hit=th<c;v=np.where(hit,np.clip((c-th)/dt,0,14),v);th=np.where(hit,c,th)
            
    return np.array(out)
def balloon(t,nu=72,nv=56):
    """teardrop, knot up. soft: flattens where it is pressed, bulges sideways, wobbles after a hit"""
    z0=float(low(t));vel=float(low(t,1));acc=np.clip(float(low(t,2)),-60,60)
    sq=1-.0016*acc;sq=np.clip(sq,.86,1.07);wx=1/np.sqrt(sq)
    a=np.linspace(0,np.pi,nv);rad=R*np.sin(a);z=-R*np.cos(a);up=np.clip(z/R,0,1);z=z+.30*R*up**2.4;rad=rad*(1-.10*up**2)
    nk=[(.055,1.315),(.045,1.33),(.075,1.37),(.10,1.41),(.085,1.415),(.02,1.38)]
    keep=~((z>0)&(rad<.06));rad=np.r_[rad[keep],[q*R for q,_ in nk]];z=np.r_[z[keep],[q*R for _,q in nk]]
    u=np.linspace(0,2*np.pi,nu,endpoint=False)
    X=(rad[:,None]*np.cos(u));Y=(rad[:,None]*np.sin(u));Z=np.repeat(z[:,None],nu,1)
    X=X*wx;Y=Y*wx;Z=(Z+R)*sq+z0
    if t<2.53 and z0<1:   # resisted: tips dent it before they give way
        k=np.clip((2.53-t)/.06,0,1);fl=1.012;d=.03;Zf=fl+d*np.log1p(np.exp(np.clip((Z-fl)/d,-40,40)));low_=Z<z0+R*.6;Z=np.where(low_,Z+(Zf-Z)*k,Z)
    return np.stack([X,Y,Z],-1)
if __name__=='__main__':
    o=run();np.save('th.npy',o.astype('f4'));print(o.shape,[(f,o[f].max().round(2),o[f][r>.55].max().round(2)) for f in range(120,300,12)])
