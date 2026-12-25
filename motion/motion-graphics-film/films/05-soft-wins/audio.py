import numpy as np,wave,sim
from scipy.signal import butter,sosfilt,fftconvolve
sr=48000;N=5*sr;rng=np.random.default_rng(2);T=lambda d:np.arange(int(d*sr))/sr;m=lambda n:440*2**((n-69)/12)
B={k:np.zeros((N,2)) for k in('mus','drm','sfx')};SD=np.zeros((N,2))
def flt(x,f,k='low',o=2):return sosfilt(butter(o,f,k,fs=sr,output='sos'),x)
def add(b,x,t,g=1,p=0,rv=.2):
    i=int(t*sr);x=x[:N-i];p=np.clip(p,-1,1);s=np.stack([x*np.cos((p+1)*np.pi/4),x*np.sin((p+1)*np.pi/4)],1)*g*1.41;B[b][i:i+len(x)]+=s;SD[i:i+len(x)]+=s*rv
nz=lambda d:rng.normal(size=int(d*sr));saw=lambda p:2*(p%1)-1
end=lambda t,d,r=.03:np.minimum(1,(d-t)/r)
tt=np.arange(N)/sr;low=sim.low(tt)
# --- tension: high strings, a semitone rub, louder as the balloon nears the tips; cut dead at contact
near=np.clip((3.35-low)/2.35,0,1);on=(tt<1.985);x=0
for n,g in((74,1),(75,.8),(81,.6),(62,.7)):
    trem=.62+.38*np.sin(2*np.pi*(9.5+n%3)*tt+n);x=x+g*trem*sum(saw(m(n)*q*tt+rng.random()) for q in(.997,1,1.004))/3
x=flt(x,2600)*(.12+.88*near**2)*on*np.minimum(1,tt/.05)*np.clip((1.985-tt)/.012,0,1);add('mus',x,0,.17,0,.5)
hum=np.sin(2*np.pi*np.cumsum(46+34*near)/sr)*near**1.5*np.clip((1.985-tt)/.012,0,1)*on;add('mus',np.tanh(2*hum),0,.30)
wh=np.sin(2*np.pi*np.cumsum(np.interp(low,[1,3.35],[520,1500]))/sr+.5*np.sin(2*np.pi*6*tt))*on*np.minimum(1,tt/.3)*np.clip((1.985-tt)/.012,0,1);add('sfx',wh,0,.05,.1,.6)   # falling whistle: pitch = real height
def ting(n,d=.9):t=T(d);f=m(n);return sum(a*np.sin(2*np.pi*f*q*t)*np.exp(-t*k) for q,a,k in((1,1,5),(2.76,.6,8),(5.4,.35,13),(8.9,.2,20)))*end(t,d)
for t0,n,p in((.02,93,-.5),(.5,98,.4),(1.0,95,-.2),(1.5,100,.3)):add('sfx',ting(n),t0,.075,p,.7)      # light on the points
def tick():t=T(.03);return flt(nz(.03),[2500,7000],'band')*np.exp(-t*260)
for i in range(4):add('drm',tick(),i*.5,.20,0,.3)
# --- 2.0 contact: silence, only rubber
t=T(.45);f=430+520*(t/.45)**2+18*np.sin(2*np.pi*31*t);g=(.35+.65*(t/.45)**2)*(.55+.45*np.sign(np.sin(2*np.pi*np.cumsum(38+30*t/.45)/sr)));sq=flt(saw(np.cumsum(f)/sr)*flt(g,120),[600,3800],'band')
add('sfx',sq*np.minimum(1,t/.015)*end(t,.45,.015),2.02,.17,.05,.25);t=T(.09);add('sfx',np.sin(2*np.pi*(150*t+3*np.exp(-t*60)))*np.exp(-t*45)+.2*flt(nz(.09),1800)*np.exp(-t*90),2.0,.40,0,.2)
# --- the nails: every one twangs, pitch from its place, vibrato from its own simulated swing
TH=np.load('th.npy');ft=np.arange(len(TH))/60;order=np.argsort(sim.r)
sc=[53,57,60,62,65,69,72,74,77]
def twang(i,k,t0,t1,g):
    d=t1-t0;t=T(d);th=np.interp(t0+t,ft,TH[:,i]);n=sc[k*len(sc)//len(order)];f=m(n)*(1+.16*(th-.35));ph=np.cumsum(f)/sr;return (np.sin(2*np.pi*ph)*np.exp(-t*4.5)+.55*np.sin(2*np.pi*2.02*ph)*np.exp(-t*7)+.4*np.sin(2*np.pi*3.9*ph)*np.exp(-t*12)+.25*np.sin(2*np.pi*6.6*ph)*np.exp(-t*22))*np.minimum(1,t/.0015)*end(t,d,.08)*g
for k,i in enumerate(order):
    p=sim.P[i,0]/.7*.85;j=.045*sim.r[i]/.7
    add('sfx',twang(i,k,2.5+j*.6,3.55,1),2.5+j*.6,.036,p,.25);add('sfx',twang(i,k,3.5+j,4.6,1),3.5+j,.022,p,.25)
def boing(d=.55,f0=95):t=T(d);return np.sin(2*np.pi*np.cumsum(f0*(1+1.1*(1-np.exp(-t*7)))*(1+.10*np.sin(2*np.pi*(9*t+4*t*t))*np.exp(-t*3)))/sr)*np.exp(-t*5.5)*np.minimum(1,t/.003)*end(t,d)
add('sfx',boing(),2.5,.42,0,.2);add('sfx',boing(.45,120),3.5,.26,0,.2)
t=T(.42);add('sfx',np.sin(2*np.pi*np.cumsum(420+520*np.sin(np.pi*t/.42*.62))/sr)*np.sin(np.pi*t/.42)**.8,3.02,.085,.35,.6)   # slide whistle over the apex
# --- the release: a warm little groove
def kick(d=.3):t=T(d);return np.tanh(1.8*np.sin(2*np.pi*(52*t+2.6*(1-np.exp(-t*48)))))*np.exp(-t*11)*end(t,d)
def snap():t=T(.12);return flt(nz(.12),[1700,3600],'band')*(np.exp(-t*60)+.5*np.exp(-((t-.012)/.004)**2))
def brush(d=.1):t=T(d);return flt(nz(d),5200,'high')*np.sin(np.pi*np.minimum(1,t/d))**.6*np.exp(-t*18)
def upb(n,d=.42):t=T(d);p=m(n)*t;return (np.sin(2*np.pi*p)+.5*np.sin(4*np.pi*p)*np.exp(-t*8)+.25*np.sin(6*np.pi*p)*np.exp(-t*16)+.12*flt(nz(d),900)*np.exp(-t*90))*np.exp(-t*3.2)*np.minimum(1,t/.003)*end(t,d)
def ep(ns,d,k=3.):
    t=T(d);return sum((np.sin(2*np.pi*m(n)*t+1.5*np.exp(-t*9)*np.sin(2*np.pi*m(n)*t)+.35*np.exp(-t*26)*np.sin(2*np.pi*14*m(n)*t)) for n in ns))/len(ns)**.5*np.exp(-t*k)*np.minimum(1,t/.002)*end(t,d,.06)
def pad(ns,d):t=T(d);return flt(sum(saw(m(n)*q*t+rng.random()) for n in ns for q in(.996,1,1.004))/len(ns),1500)*np.minimum(1,t/.02)*np.exp(-t*1.6)*end(t,d,.12)
for b,g in((2.5,.95),(3,.45),(3.5,.85),(4,.95),(4.5,.45)):add('drm',kick(),b,g)
for b in(2.75,3.25,3.75,4.25):add('drm',snap(),b,.42,.15,.45)
for i in range(20,38):add('drm',brush(),i/8+(.018 if i%2 else 0),.10 if i%2 else .06,-.3,.2)
for t0,n in((2.5,41),(2.75,48),(3.0,45),(3.25,43),(3.5,46),(3.75,48),(4.0,41),(4.25,48),(4.5,53)):add('mus',upb(n,.7 if t0==4.5 else .3),t0,.42)
for t0,ns,d,g in((2.5,(57,60,64,67),.9,.24),(3.135,(57,60,64,67),.3,.13),(3.5,(58,62,65,69),.45,.24),(3.885,(58,60,64,67),.12,.12),(4.0,(57,60,64,67,72),1.,.28)):add('mus',ep(ns,d),t0,g,-.1,.4)
add('mus',pad((53,60,64,69),1.0),2.5,.13,0,.6);add('mus',pad((53,60,64,69,72,76),1.0),4.0,.20,0,.6)
for t0,n in((4.0,84),(4.125,81),(4.25,79),(4.375,76),(4.5,84)):add('mus',ep((n,),.5,6),t0,.12,.35,.7)
# mix
dk=np.ones(N)
for b in(2.5,3.5,4):i=int(b*sr);t=T(.15);dk[i:i+len(t)]=np.minimum(dk[i:i+len(t)],.45+.55*t/.15)
B['mus']*=dk[:,None];ir=np.stack([rng.normal(size=int(1.0*sr))*np.exp(-T(1.0)*7) for _ in'LR'],1);ir[:700]=0
wet=np.stack([flt(flt(fftconvolve(SD[:,c],ir[:,c])[:N],6500),260,'high') for c in(0,1)],1)
gate=np.ones(N);a,b=int(2.0*sr),int(2.5*sr);gate[a:b]=np.maximum(.06,np.exp(-np.arange(b-a)/sr*30));wet*=gate[:,None]   # the held breath is really quiet
for k,v in B.items():print(k,[round(20*np.log10(np.sqrt((v[i*24000:(i+1)*24000]**2).mean())+1e-5)) for i in range(10)])
mix=B['mus']+B['drm']*.8+B['sfx']*1.1+wet*.02;print('wet',round(20*np.log10(np.sqrt(((wet*.02)**2).mean())),1))
mix=np.tanh(mix*1.1);mix[-9600:]*=np.linspace(1,0,9600)[:,None]**1.3;mix/=abs(mix).max()/.8
w=wave.open('a.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((mix*32767).astype('<i2').tobytes())
