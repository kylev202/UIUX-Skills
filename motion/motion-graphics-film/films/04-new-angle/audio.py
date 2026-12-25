import numpy as np, wave
from scipy.signal import butter,sosfilt,fftconvolve
sr=48000;N=5*sr;rng=np.random.default_rng(4);T=lambda d:np.arange(int(d*sr))/sr;m=lambda n:440*2**((n-69)/12)
B={k:np.zeros((N,2)) for k in('mus','drm','sfx','vox')};SD=np.zeros((N,2))
def flt(x,f,k='low',o=2):return sosfilt(butter(o,f,k,fs=sr,output='sos'),x)
def add(b,x,t,g=1,p=0,rv=.2):
    i=int(t*sr)
    if i>=N:return
    x=x[:N-i];p=np.clip(p,-1,1);s=np.stack([x*np.cos((p+1)*np.pi/4),x*np.sin((p+1)*np.pi/4)],1)*g*1.41;B[b][i:i+len(x)]+=s;SD[i:i+len(x)]+=s*rv
nz=lambda d:rng.normal(size=int(d*sr));saw=lambda ph:2*(ph%1)-1
def kick(d=.34,f=47,a=190):t=T(d);return np.tanh(2*np.sin(2*np.pi*(f*t+a*.02*(1-np.exp(-t/.02))))*np.exp(-t*10))*np.minimum(1,(d-t)/.02)+.2*flt(nz(d),3000)*np.exp(-t*500)
def clap():t=T(.2);return flt(nz(.2),[1000,5200],'band')*sum(np.where(t>q,np.exp(-(t-q)*(150 if q<.02 else 26)),0) for q in(0,.011,.022))
def hat(o=0):d=.16 if o else .045;t=T(d);return flt(nz(d),8000,'high')*np.exp(-t*(24 if o else 95))
def tile(n,d=.11,b=1.):   # one ceramic layer clicking into place
    t=T(d);f=m(n);return (np.sin(2*np.pi*f*t)*np.exp(-t*42)+.45*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*80)+.25*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*130))*b+.16*flt(nz(d),4000,'high')*np.exp(-t*420)
def voice(f0,F,d,br=.05,att=.02,rel=.08):
    """tiny formant singer. f0: pitch curve, F: list of (from,to,bandwidth,gain)"""
    t=T(d);u=t/d;ph=np.cumsum(f0(u))/sr;src=flt(saw(ph),3200,o=1)+br*nz(d);o=np.zeros_like(t);n=len(t);H=480
    for a,b,bw,g in F: # time-varying resonator, block by block
        y=np.zeros(n);z1=z2=0.
        c=a+(b-a)*np.clip(u*1.6,0,1);r=np.exp(-np.pi*bw/sr);w=2*r*np.cos(2*np.pi*c/sr);k=(1-r)*2
        for i in range(n):v=k*src[i]+w[i]*z1-r*r*z2;z2=z1;z1=v;y[i]=v
        o+=y*g
    return o/np.abs(o).max()*np.minimum(1,t/att)*np.minimum(1,(d-t)/rel)
hm=lambda f,d=.34:voice(lambda u:f*(1-.06*np.sin(np.pi*np.clip(u*2,0,1))+.62*np.clip((u-.35)/.65,0,1)**1.6),[(270,300,70,1),(1050,1250,160,.16),(2300,2400,220,.05)],d,.02,.03,.07)
ah=lambda f,d=.42:voice(lambda u:f*(1.10-.10*np.clip(u*6,0,1)-.10*u**2+.006*np.sin(u*38)),[(520,800,90,1),(1000,1250,110,.65),(2500,2750,170,.28),(3500,3500,250,.12)],d,.05,.008,.16)
def bass(n,d):t=T(d);p=m(n)*t;return np.tanh(1.8*(np.sin(2*np.pi*p)+.35*flt(saw(p*1.003),700)*np.exp(-t*9)))*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.02)
def stab(ns,d,br=3000,dec=6):
    t=T(d);x=sum(saw(m(n)*q*t+rng.random()) for n in ns for q in(.995,1,1.005))/(3*len(ns))**.5;lo=flt(x,700);hi=flt(x,br);e=np.exp(-t*dec);return (lo*(1-e)+hi*e)*np.exp(-t*dec*.35)*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.05)
def ep(n,d=.5,k=7):t=T(d);f=m(n);return np.sin(2*np.pi*f*t+1.3*np.exp(-t*20)*np.sin(2*np.pi*2*f*t))*np.exp(-t*k)*np.minimum(1,t/.002)*np.minimum(1,(d-t)/.03)
S5=lambda x:x*x*x*(x*(6*x-15)+10)
scale=[50,53,55,57,60];pit=lambda i:scale[i%5]+12*(i//5)+12
L=46
# --- 0..1.0  helix unwinds, foot to top: one tile per layer, at the instant it locks
t=T(1.0);add('mus',flt(saw(m(38)*t)+saw(m(38.08)*t)+saw(m(45)*t),420)*np.minimum(1,t/.02)*(.55+.45*t)*np.minimum(1,(1-t)/.02),0,.13,0,.3)
w=nz(1.0);add('sfx',flt(w,[500,5000],'band')*(.5+.5*np.sin(2*np.pi*(4*t-1.6*t*t)*2))*(.25+.75*(1-t))*np.minimum(1,(1-t)/.05),0,.05,.3,.4)
for i in range(L):
    u=i/(L-1);add('sfx',tile(pit(i*20//L),b=.8),.42+.42*u+.10,.09+.10*u,-.5+u,.25)
add('drm',kick(),0,.40);[add('drm',hat(),q,.05,.3) for q in(.25,.5,.75)]
# --- 1.0  "?"  the object asks
add('vox',hm(196,.36),1.0,.62,0,.35);add('drm',kick(),1.0,.62);add('sfx',tile(86,.3),1.0,.16,0,.6)
add('mus',stab([50,57,60,64,67],.48,1800,5),1.0,.17,0,.4);add('mus',bass(38,.4),1.0,.34)
for q,n in((1.25,72),(1.375,76)):add('mus',ep(n),q,.10,.4,.5)
# --- 1.5..2.0  the turn drops through the layers: descending run, mirrored in stereo
for i in range(L):
    u=i/(L-1);add('sfx',tile(pit(i*20//L)+(0),b=1),1.5+.27*(1-u)+.115,.12+.07*(1-u),.6-1.2*u,.2)
t=T(.5);add('sfx',flt(nz(.5),[300,6500],'band')*(t/.5)**2.5*np.minimum(1,(.5-t)/.012),1.5,.22,0,.2)
add('mus',(lambda t:np.sin(2*np.pi*np.cumsum(110*(4**(t/.48)))/sr)*(t/.48)**2*np.minimum(1,(.48-t)/.01))(T(.48)),1.5,.10)
# --- 2.0  "!"  the object answers. groove starts
for n,p in((57,0),(60,-.35),(65,.35),(69,0)):add('vox',ah(m(n),.44),2.0,.27,p,.35)
add('mus',stab([53,57,60,65,69,72],.5,6500,5),2.0,.30,0,.35);t=T(.4);add('drm',flt(nz(.4),5000,'high')*np.exp(-t*10),2.0,.10,0,.3)
for b in(2,2.5,3,3.5,4,4.5):add('drm',kick(),b,.78 if b in(2,3,4) else .62)
for b in(2.5,3.5,4.5):add('drm',clap(),b,.34,0,.3)
for i in range(16,40):
    if i%2:add('drm',hat(i%4==2),i/8,.10,.3*(-1)**(i//2))
    if i%4==2 and i<38:add('drm',hat(1),i/8,.11,-.2)
for tt,n,d in((2,41,.22),(2.25,41,.10),(2.375,53,.1),(2.5,36,.22),(2.75,36,.1),(2.875,48,.1),(3,38,.22),(3.25,38,.1),(3.375,50,.1),(3.5,34,.22),(3.75,36,.2),(4,41,.24),(4.25,41,.1),(4.375,53,.1),(4.5,41,.42)):add('mus',bass(n,d),tt,.40)
# --- 2.42..3.0 the crowd comes up asking: many voices, spread by where they stand
for i in range(9):
    d=3+i*2.0;p=(-1)**i*(.25+.08*i);add('vox',hm(m([60,64,67,69,72,76,62,65,74][i]),.24),2.42+.030*d+.02*(i%2),.17-.009*i,p,.55)
for i in range(22):
    d=2.7+i*.85;t=T(.07);add('sfx',np.sin(2*np.pi*np.cumsum(260+14*i+500*t/.07)/sr)*np.sin(np.pi*t/.07)**.7,2.42+.030*d+.05,.13*(1-i*.028),np.sin(i*2.4)*.8,.4)
# --- 3.0..3.75 the wave: every sculpture turns, nearest first (same delay law as the picture)
k=0
for r in range(9):
    for c in range(-6,7):
        x=(c+(.5 if r&1 else 0))*2.75;z=r*2.695;d=np.hypot(x,z)
        if d<1 or d>24:continue
        w0=3+.72*(1-np.exp(-d/11));g=.085*np.exp(-d/13)
        for j in range(4):add('sfx',tile([65,69,72,77,81,84,89][(k+j)%7]+(12 if d>12 else 0),.09),w0+.04+j*.052,g,x/18,.3);k+=1
for q,(ns,g) in enumerate((([53,57,60,65],.16),([57,60,65,69],.19),([60,65,69,72],.24))):
    for n,p in zip(ns,(-.6,.6,-.25,.25)):add('vox',ah(m(n),.30),3.0+q*.25,g*.5,p*(1+q*.2),.5)
add('mus',stab([50,57,60,65,69],.45,4500,6),3.0,.22,0,.3);add('mus',stab([46,53,57,62,65],.4,4500,6),3.5,.22,0,.3)
# --- text: seven slats, seven clicks per line; 4.0 is the answer
for t0,o,p in((3.5,0,-.4),(4.0,12,.4)):
    for i in range(7):add('sfx',tile([65,67,69,72,74,77,81][i]+o,.12),t0-.02+i*.018,.15,p+.1*(i-3),.4)
add('sfx',flt(nz(.3),[900,9000],'band')*(T(.3)/.3)**3,3.7,.16,.2)
for n,p in((53,0),(60,-.5),(65,.5),(69,-.3),(72,.3),(77,0)):add('vox',ah(m(n),.62),4.0,.17,p,.6)
add('mus',stab([53,57,60,64,67,72,76],.95,7500,3),4.0,.30,0,.5);t=T(.5);add('drm',flt(nz(.5),5000,'high')*np.exp(-t*8),4,.12,0,.4)
for i,(q,n) in enumerate(((4.25,84),(4.375,88),(4.5,91),(4.625,96))):add('mus',ep(n,.4,8),q,.12,-.4+.25*i,.7)
# mix
dk=np.ones(N)
for b in(0,1,2,2.5,3,3.5,4,4.5):i=int(b*sr);t=T(.18);dk[i:i+len(t)]=np.minimum(dk[i:i+len(t)],.3+.7*(t/.18)**1.2)
B['mus']*=dk[:,None];ir=np.stack([rng.normal(size=int(1.1*sr))*np.exp(-T(1.1)*6) for _ in'LR'],1);ir[:600]=0
wet=np.stack([flt(flt(fftconvolve(SD[:,c],ir[:,c])[:N],7000),300,'high') for c in(0,1)],1)*(.4+.6*dk[:,None])
for k,v in B.items():print(k,[round(20*np.log10(np.sqrt((v[i*24000:(i+1)*24000]**2).mean())+1e-5)) for i in range(10)])
print('wet',round(20*np.log10(np.sqrt(((wet*.03)**2).mean())),1))
mix=B['mus']*.85+B['drm']*.75+B['sfx']*1.25+B['vox']*1.15+wet*.03;mix=np.tanh(mix*.9);mix[-9600:]*=np.linspace(1,0,9600)[:,None]**1.3;mix/=abs(mix).max()/.8
w=wave.open('a.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((mix*32767).astype('<i2').tobytes())
