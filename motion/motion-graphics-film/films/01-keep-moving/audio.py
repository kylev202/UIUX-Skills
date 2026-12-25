import numpy as np, wave
sr=48000;N=sr*5;o=np.zeros((N,2));rng=np.random.default_rng(3)
def add(x,t,g=1,pan=0):
    i=int(round(t*sr));
    if i<0:x=x[-i:];i=0
    x=x[:N-i]
    if x.ndim==1:x=np.stack([x*np.sqrt((1-pan)/2),x*np.sqrt((1+pan)/2)],1)*1.41
    o[i:i+len(x)]+=x*g
T=lambda d:np.arange(int(d*sr))/sr
def filt(x,f,q=.7,kind='bp'):   # state-variable filter, f may be an array
    f=np.broadcast_to(f,x.shape);g=np.tan(np.pi*np.minimum(f,20000)/sr);k=1/q;a=b=0.;y=np.empty_like(x)
    for i in range(len(x)):
        G=g[i];h=1/(1+G*(G+k));v3=x[i]-b;v1=h*a+G*h*v3;v2=b+G*v1;a=2*v1-a;b=2*v2-b
        y[i]=v1*k if kind=='bp' else v2 if kind=='lp' else x[i]-k*v1-v2
    return y
def kick(d=.4,f=48,p=130):
    t=T(d);return np.tanh(1.6*np.sin(2*np.pi*(f*t+p*.03*(1-np.exp(-t/.03))))*np.exp(-t*9))
def pluck(f,d=1.2,b=4):
    t=T(d);return sum(np.sin(2*np.pi*f*m*t*(1+.0004*m))*np.exp(-t*(b+2.6*m*m**.4))/m**1.1 for m in (1,2,3,4,6))*np.minimum(1,t/.002)
def sweepn(d,f0,f1,shape=2):
    t=T(d);u=t/d;return filt(rng.normal(size=len(t)),f0*(f1/f0)**u,1.2)*u**shape*np.minimum(1,(1-u)/.04)
def clap(): 
    t=T(.16);return filt(rng.normal(size=len(t)),1900.,.9)*np.exp(-t*30)
def hat(): 
    t=T(.05);return filt(rng.normal(size=len(t)),8000.,.7,'hp')*np.exp(-t*90)
m=lambda n:440*2**((n-69)/12)
# fall into the point
t=T(.5);add(np.sin(2*np.pi*np.cumsum(900*(180/900)**(t/.5))/sr)*np.minimum(1,t/.01)*(1-t/.5)**.4*.5,0,.22)
add(kick(),0,.55)
for b in (.5,1,1.5,2,2.5,3):add(kick(),b,.8 if b<3 else 1)
for b in (1,2):add(clap(),b,.5)
for i,b in enumerate(np.arange(.75,3.4,.25)):add(hat(),b,.13,.3*(-1)**i)
# each dimension adds a note to the chord: D, A, F#, C#
notes=[50,57,66,73]
for i,b in enumerate((.5,1,1.5,2)):
    for j in range(i+1):add(pluck(m(notes[j]+12*(j==0)),1.1),b,.2 if j<i else .34,(-.4,.3,-.2,.4)[j])
for l,p in ((1,.4),(1.5,-.1),(2,.2)):add(sweepn(.27,500,5000),l-.27,.35,p)
# ring sweep: accelerating ticks climbing a scale, then the burst
sc=[62,66,69,73,74,78,81,85,86,90,93,97]
for i in range(24):
    u=(i+.5)/24;tt=2.42+.58*(.5+np.sign(u-.5)*.5*abs(2*u-1)**.33*1) if 0 else 2.45+.55*u
    add(pluck(m(sc[i//2]),.35,14),tt,.05+.09*u,np.sin(u*6.28)*.7)
add(sweepn(.6,300,7000,2.5),2.4,.5)
t=T(.5);env=np.minimum(1,t/.005)
for n,p in ((38,0),(50,-.5),(57,.5),(62,-.3),(66,.6),(73,-.6),(78,.2)):
    x=sum(((t*m(n)*d)%1*2-1) for d in (.996,1,1.005))/3
    add(filt(x,3800*np.exp(-t*2.2)+500,.8,'lp')*env*(1-t/.5)**.25,3,.17,p)
t=T(.35);add(filt(rng.normal(size=len(t)),6000.,.6,'hp')*np.exp(-t*9),3,.22)
add(sweepn(.3,6000,400,2),3.2,.4)          # implosion
t=T(.3);add(filt(rng.normal(size=len(t)),2500*np.exp(-t*8)+200,.8)*np.exp(-t*12),3.5,.4)
add(kick(.5,42,160),3.5,.95)
# ball: three bounces answer the chord, the full stop resolves it
def bonk(f):
    t=T(.18);return np.sin(2*np.pi*(f*t+f*.012*(1-np.exp(-t/.012))))*np.exp(-t*26)
for b,n,p in ((3.75,69,-.4),(4,73,0),(4.25,74,.4)):
    add(bonk(m(n-12)),b,.42,p*.5);add(pluck(m(n),1.2,3.2),b,.34,p)
add(kick(.5),4.25,.8)
for n,p in ((38,0),(50,-.4),(57,.4),(66,-.2),(81,.5)):add(pluck(m(n),.9,2.4),4.25,.2,p)
add(bonk(m(62)),4.5,.12,.2)
# small room
ir=np.stack([rng.normal(size=int(.7*sr))*np.exp(-T(.7)*8) for _ in 'LR'],1);n=2**19
for ch in (0,1):
    d=o[:,ch].copy();w=np.fft.irfft(np.fft.rfft(d,n)*np.fft.rfft(ir[:,ch],n),n)[:N];o[:,ch]=d+.012*w
o[-int(.3*sr):]*=(np.linspace(1,0,int(.3*sr))**1.5)[:,None]
o=np.tanh(o*1.1);o*=10**(-4.5/20)/abs(o).max()
w=wave.open('a.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((o*32767).astype('<i2').tobytes())
