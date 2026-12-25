import numpy as np, wave
from scipy.signal import lfilter,butter,sosfilt,fftconvolve
sr=48000;N=5*sr;rng=np.random.default_rng(8);T=lambda d:np.arange(int(d*sr))/sr
m=lambda n:440*2**((n-69)/12);dry=np.zeros((N,2));send=np.zeros((N,2))
def flt(x,f,k='low',o=2):return sosfilt(butter(o,f,k,fs=sr,output='sos'),x)
def add(x,t,g=1,p=0,rv=.5):
    i=int(t*sr);x=x[:N-i];s=np.stack([x*np.cos((p+1)*np.pi/4),x*np.sin((p+1)*np.pi/4)],1)*g*1.41;dry[i:i+len(x)]+=s;send[i:i+len(x)]+=s*rv
def tranh(n,d=2.6,bend=None,br=.5):
    """plucked silk/steel string; bend = pitch curve in semitones (the left hand pressing the string)"""
    f=m(n);P=sr/f-.5;k=int(P);fr=P-k;L=int((d+.4)*sr);ex=np.zeros(L);b=rng.uniform(-1,1,k);b=flt(b,2200+6500*br);b-=b.mean()
    pk=int(k*.13)+1;b=b-.9*np.roll(b,pk);ex[:k]=b;g=.5**(1/(f*min(1.5,.55+110/f)))
    a=np.zeros(k+3);a[0]=1;a[k]=-g*.5*(1-fr);a[k+1]=-g*.5;a[k+2]=-g*.5*fr
    y=lfilter([1],a,ex);t=T(d)
    if bend is not None:y=np.interp(np.cumsum(2**(bend(t)/12)),np.arange(L),y)
    else:y=y[:len(t)]
    y=y+.35*flt(y,[max(180,f*.9),min(9000,f*3.2)],'band',1);y=y/np.abs(y).max()
    return y*np.minimum(1,(d-t)/.1)
nhan=lambda at,dep,vib=.22:(lambda t:dep*np.clip((t-at)/.13,0,1)**1.5*np.exp(-np.clip(t-at-.35,0,None)*3)+vib*np.sin(2*np.pi*5.6*t)*np.clip((t-at)/.4,0,1))
def chuong(f,d,k=1.2):
    t=T(d);return sum(a*np.sin(2*np.pi*f*r*t+i)*np.exp(-t*k*(1+.55*i)) for i,(r,a) in enumerate(((1,1),(2.005,.5),(2.98,.35),(4.17,.22),(5.43,.12))))*np.minimum(1,t/.004)
def sao(pts,d):
    """bamboo flute gliding through (time, note) points"""
    t=T(d);n=np.interp(t,[p[0] for p in pts],[p[1] for p in pts]);n=flt(n-n[0],14)+n[0]
    vib=.20*np.sin(2*np.pi*5.1*t)*np.clip((t-.35)/.5,0,1);ph=2*np.pi*np.cumsum(m(n+vib))/sr
    e=np.minimum(1,t/.14)*np.minimum(1,(d-t)/.45)**1.3;br=flt(rng.normal(size=len(t)),[900,4200],'band')
    return (np.sin(ph)+.30*np.sin(2*ph)+.10*np.sin(3*ph)+br*.16)*e*(1+.10*np.sin(2*np.pi*5.1*t))
def pad(ns,d,a):
    t=T(d);x=0
    for n in ns:
        for q in(-.05,.04):x=x+np.sin(2*np.pi*m(n+q)*t+rng.random()*6)+.25*np.sin(4*np.pi*m(n+q)*t+rng.random()*6)
    return x/len(ns)*np.sin(np.pi*np.clip(t/d,0,1)**a)**1.4
# stillness: a held breath, the water and the night air
add(pad([38,45],5,.75),0,.13,0,.4)
t=T(5);add(flt(rng.normal(size=N),[250,1500],'band',1)*(.35+.65*np.sin(np.pi*t/5)**2)*(1+.4*np.sin(2*np.pi*.7*t)),0,.020,.2,.6)
add(chuong(m(98),.9,4),.03,.035,.25,1)                               # glint on the hanging drop
# the drop touches: 0.80
def giot(f0,f1,d):t=T(d);u=t/d;return np.sin(2*np.pi*np.cumsum(f0*(f1/f0)**(u**.6))/sr)*np.exp(-t*24)*np.minimum(1,t/.0015)
T0=.80;add(giot(520,1500,.16),T0,.42,.25,.9);add(giot(900,2300,.09),T0+.085,.14,.35,.9)
add(tranh(38,3.4,br=.25),T0,.50,-.05,.5);add(tranh(50,2.8,br=.4),T0+.012,.26,.1,.6);add(chuong(m(62),3.2,1.1),T0,.10,.2,.8)
for i in range(6):add(giot(1500+260*i,2600+200*i,.04),T0+.22+.055*i,.035*(1-i*.1),rng.uniform(-.2,.7),1)
# seven gold rings leave the centre 0.17 s apart: seven strings, climbing and widening
for k,n in enumerate((57,60,62,65,67,69,72)):add(tranh(n,2.2,br=.45),T0+.17*(k+1),.20+.012*k,.25+(-1)**k*(.08+.10*k),.65)
# polishing: fine sand over lacquer, following the revealed edge
t=T(1.9);add(flt(rng.normal(size=len(t)),[3500,9500],'band')*np.sin(np.pi*(t/1.9)**.8)**2*(.6+.4*np.sin(2*np.pi*3.4*t)),.95,.035,-.1,.5)
# moonrise: the harmony opens
add(pad([50,57,62,65,69],3.5,.62),1.5,.17,.1,.6);add(pad([74,77],2.6,.6),2.2,.055,.3,.9)
# cranes: flute above everything, wing beats underneath
add(sao([(0,69),(.30,69),(.38,72),(.72,72),(.80,74),(1.25,74),(1.33,72),(1.5,69),(2.3,69)],2.35),2.22,.125,-.3,.9)
for i in range(5):
    t=T(.2);add(flt(rng.normal(size=len(t)),700)*np.sin(np.pi*t/.2)**2,2.05+i*.46,.05,-.6+.2*i,.5)
add(tranh(74,2.2,nhan(.10,1.0),.5),2.78,.20,.35,.7)
# the name, written; the seal, pressed
for i,n in enumerate((81,77,74,72)):add(tranh(n,1.6,br=.55),3.36+.09*i,.095,-.6+.12*i,.9)
t=T(.12);add(np.sin(2*np.pi*(190*t+2*(1-np.exp(-t/.01))))*np.exp(-t*38)+.25*flt(rng.normal(size=len(t)),1800)*np.exp(-t*90),4.10,.34,-.3,.6)
add(tranh(50,.9,br=.3),4.10,.24,-.1,.5);add(tranh(69,.9,nhan(.16,.0,.28),.45),4.12,.24,.05,.8);add(chuong(m(74),.9,1.6),4.10,.075,-.2,.9)
# hall
ir=np.stack([rng.normal(size=int(2.4*sr))*np.exp(-T(2.4)*2.9) for _ in'LR'],1);ir[:int(.018*sr)]=0
wet=np.stack([flt(flt(fftconvolve(send[:,c],ir[:,c])[:N],4200),220,'high') for c in(0,1)],1)
mix=dry+wet*.0095;mix=np.tanh(mix*1.1);mix[-int(.55*sr):]*=(np.cos(np.linspace(0,np.pi/2,int(.55*sr)))**1.2)[:,None];mix/=abs(mix).max()/.6
w=wave.open('a.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((mix*32767).astype('<i2').tobytes())
print('rms per .25s',[round(20*np.log10(np.sqrt((mix[i*12000:(i+1)*12000]**2).mean())+1e-6)) for i in range(20)])
print('dry/wet',np.sqrt((dry**2).mean()),np.sqrt(((wet*.0095)**2).mean()))
for n in (38,57,72,81):
    y=tranh(n)[4800:4800+65536];F=np.abs(np.fft.rfft(y*np.hanning(len(y)),2**19));f=m(n);a,b=int(f*.94*2**19/sr),int(f*1.06*2**19/sr);print(n,'cents off',round(1200*np.log2((a+F[a:b].argmax())*sr/2**19/f),1))
