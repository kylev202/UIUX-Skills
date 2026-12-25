import numpy as np, wave, json
from scipy.signal import butter,sosfilt,fftconvolve
sr=48000;BT=60/144;N=sr*5;S=BT/4
rng=np.random.default_rng(5);J=json.load(open('k.json'));bg=np.arange(12001)/1000
T=lambda d:np.arange(int(d*sr))/sr
m=lambda n:440*2**((n-69)/12)
def bus():return np.zeros((N,2))
def add(B,x,b,g=1,p=0):
    i=int(round(b*BT*sr))
    if i<0:x=x[-i:];i=0
    x=x[:max(0,N-i)]
    B[i:i+len(x)]+=np.stack([x*np.cos((p+1)*np.pi/4),x*np.sin((p+1)*np.pi/4)],1)*g*1.41
def f(x,lo=None,hi=None,o=2):
    if lo and hi:q=butter(o,[lo,hi],'band',fs=sr,output='sos')
    elif lo:q=butter(o,lo,'high',fs=sr,output='sos')
    else:q=butter(o,hi,'low',fs=sr,output='sos')
    return sosfilt(q,x)
def svf(x,fc,q=1.,kind='lp'):
    g=np.tan(np.pi*np.minimum(np.broadcast_to(fc,x.shape),18000)/sr);k=1/q;a=b=0.;y=np.empty_like(x)
    for i in range(len(x)):
        G=g[i];h=1/(1+G*(G+k));v3=x[i]-b;v1=h*a+G*h*v3;v2=b+G*v1;a=2*v1-a;b=2*v2-b;y[i]=v2 if kind=='lp' else v1*k
    return y
nz=lambda d:rng.normal(size=int(d*sr))
saw=lambda ph:2*(ph%1)-1
# ---- kit
def kick(d=.3,f0=50,p=170):t=T(d);return np.tanh(2.2*np.sin(2*np.pi*(f0*t+p*.022*(1-np.exp(-t/.022))))*np.exp(-t*11))+.25*f(nz(d),2500)*np.exp(-t*400)
def snare():t=T(.22);return np.tanh(1.5*(.7*np.sin(2*np.pi*(185*t+1.2*(1-np.exp(-t/.02))))*np.exp(-t*24)+.6*f(nz(.22),1200)*np.exp(-t*20)))
def clap():t=T(.2);e=sum(np.where(t>q,np.exp(-(t-q)*(140 if q<.02 else 24)),0) for q in(0,.01,.021));return f(nz(.2),900,4500)*e*.9
def hat(o=0):d=.18 if o else .05;t=T(d);return f(nz(d),7500)*np.exp(-t*(20 if o else 85))
def shak():t=T(.07);return f(nz(.07),5000)*np.sin(np.pi*t/.07)**2
def bass(n,d,g=1,sl=0):
    t=T(d);fr=m(n)*2**(sl/12*np.exp(-t/.04));ph=np.cumsum(fr)/sr
    x=.6*saw(ph)+.4*np.sign(np.sin(2*np.pi*ph));return np.tanh(1.7*(svf(x,180+1500*np.exp(-t*13),1.6)+.75*np.sin(2*np.pi*ph)))*np.minimum(1,t/.003)*np.minimum(1,(d-t)/.012)*g
def keys(ns,d=.22,dec=9,br=2600):
    t=T(d);x=0
    for n in ns:
        F=m(n);x=x+np.sin(2*np.pi*F*t+2.2*np.exp(-t*16)*np.sin(2*np.pi*F*t))+.35*np.sin(2*np.pi*2*F*t+np.exp(-t*30)*np.sin(2*np.pi*14*F*t))
    return x/len(ns)*np.exp(-t*dec)*np.minimum(1,t/.002)*np.minimum(1,(d-t)/.015)
def bell(n,d=.9,k=5):t=T(d);F=m(n);return(np.sin(2*np.pi*F*t+1.4*np.exp(-t*9)*np.sin(2*np.pi*3.5*F*t))+.3*np.sin(2*np.pi*2*F*t))*np.exp(-t*k)
def brass(ns,d,br=4500):
    t=T(d);x=sum(saw(m(n)*q*t+rng.random()) for n in ns for q in(.994,1,1.006))/(3*len(ns))**.5;return svf(x,400+br*np.exp(-t*5)*np.minimum(1,t/.02),.9)*np.minimum(1,t/.006)*np.minimum(1,(d-t)/.05)
MU,DR,FX=bus(),bus(),bus()
# ================= music: each world adds a layer
def groove(b0,pat):
    for s,n,l,*z in pat:add(MU,bass(n,l*S*.95,1,z[0] if z else 0),b0+s/4,.40)
groove(0,[(0,38,1.6),(3,50,.8),(4,38,1.5),(6,48,1),(7,50,1),(8,43,1.6),(11,55,.8),(12,41,1),(13,43,1),(14,36,1),(15,37,1)])
groove(5,[(0,46,1.5),(3,58,.8),(4,36,1.5),(6,48,1),(7,48,.6)])
Dm=[60,65,69,76];G7=[59,65,69,76];Bb=[62,65,69,74];C9=[62,64,70,76]
for b,ch in((.5,Dm),(1.5,Dm),(1.75,Dm),(2.5,G7),(3.25,G7),(3.5,G7),(5.5,Bb),(5.75,Bb),(6.5,C9),(6.75,C9)):add(MU,keys(ch),b,.30,.25)
for b in(0,1.5,2,3.5,5,6):add(DR,kick(),b,.72)
for b in(1,3,6):add(DR,snare(),b,.40);add(DR,clap(),b,.3)
for i in range(4,28):
    if 16<=i<20:continue
    add(DR,shak() if i%2 else hat(i%8==6),i/4,.10 if i%2 else .15,.35*(-1)**i)
# ================= world 1: the eye. lid pops open, two little glances
def blip(a,b,d=.09):t=T(d);u=t/d;return np.sin(2*np.pi*np.cumsum(a*(b/a)**u)/sr)*np.sin(np.pi*u**.6)
def lid(up=1):return np.concatenate([blip(260,1300,.075) if up else blip(1100,240,.07)])+0
add(FX,lid(),.02,.5);add(FX,f(nz(.02),3000)*.5,.02,.3)
# whoosh into every world: noise peaks as the camera lands
def whoosh(d,up=1):
    t=T(d);u=t/d;return svf(nz(d),250*(18**(u if up else 1-u)),1.1,'bp')*(u**2.2)*np.minimum(1,(1-u)/.06)
for n in range(1,8):add(FX,whoosh(.5*BT),n-.5,.42,(-1)**n*.35)
# ---- world 2: vinyl. the scratch reads the same angle the picture spins by
b=1+np.arange(int(.62*BT*sr))/(BT*sr);ang=np.interp(b,bg,J['s']);tb=T(1.2)
smp=(saw(m(62)*tb)+saw(m(65)*tb)+saw(m(69)*tb))*.33+.9*svf(nz(1.2),900+700*np.sin(2*np.pi*3.1*tb),2.5,'bp')
pos=(ang-ang.min())/2.4*.42;v=np.abs(np.gradient(ang))*sr*BT
scr=np.interp(pos,tb,smp)*np.minimum(1,v/8)**.7;add(FX,f(scr,250,7000,1)*np.minimum(1,(b[-1]-b)/.03),1,.62,.1)
cr=np.zeros(int(1.1*BT*sr));cr[rng.integers(0,len(cr),26)]=rng.normal(size=26);add(FX,f(cr,1500,8000,1),.9,1.0,.4)
# ---- world 3: orange. blade, wet squish, droplets
t=T(.13);add(FX,f(nz(.13),4000,12000)*np.exp(-((t-.035)/.02)**2)+.35*np.sin(2*np.pi*5200*t)*np.exp(-t*45),2-.07,.42,-.3)
t=T(.2);add(FX,svf(nz(.2),500+2600*np.abs(np.sin(2*np.pi*13*t))*np.exp(-t*7),4,'bp')*np.exp(-t*13)*np.minimum(1,t/.004),2,.95)
for i in range(9):
    F=rng.uniform(700,1900);add(FX,blip(F,F*1.9,.035),2.12+i*.085,.13*(1-i*.07),rng.uniform(-.8,.8))
# ---- world 4: clock, one tick each time the hand steps (16ths)
for i in range(4):
    t=T(.06);F=(2100,1500,1800,1500)[i];x=np.sin(2*np.pi*F*t)*np.exp(-t*95)+.5*np.sin(2*np.pi*F*2.7*t)*np.exp(-t*140)+.5*f(nz(.06),3000)*np.exp(-t*300);add(FX,x,3+i/4,.62,(-.45,.45)[i%2])
# ---- world 5: speaker. everything else drops out for the sub
t=T(.95*BT);ph=np.cumsum(m(29)*(1+2.2*np.exp(-t/.035))*(1+.02*np.sin(2*np.pi*3*t)))/sr
add(FX,np.tanh(3*np.sin(2*np.pi*ph)*np.exp(-t*2.6))*np.minimum(1,(t[-1]-t)/.03),4,.42);add(DR,kick(.35,46,220),4,.6)
t=T(.4);add(FX,svf(saw(m(41)*t)+saw(m(41.1)*t),300+1800*(.5+.5*np.sin(2*np.pi*(3/BT/1.02)*t-1.5))**2,4)*np.exp(-t*4),4,.2)
add(DR,clap(),4.5,.35);add(DR,kick(.2),4.75,.45)
# ---- world 6: egg. crack, splat, wobble
for q in(-.14,-.10,-.05):add(FX,f(nz(.018),1800,9000)*np.exp(-T(.018)*220),5+q,.9,.2)
t=T(.26);add(FX,svf(nz(.26),2200*np.exp(-t*15)+260,3,'bp')*np.exp(-t*12),5,1.35)
t=T(.36);add(FX,np.sin(2*np.pi*np.cumsum(210+90*np.sin(2*np.pi*4/BT*t)*np.exp(-t*7))/sr)*np.exp(-t*8)*np.minimum(1,t/.01),5.04,.42)
# ---- world 7: sunrise. swell, harp, sea
t=T(1.0*BT);add(MU,brass([58,62,65,69,74],1.0*BT,3500),6,.16)
for i,n in enumerate((65,69,72,74,77,81,84,89)):add(FX,bell(n,.8,5),5.94+i*.095,.19,-.7+i*.2)
t=T(1.3*BT);add(FX,f(nz(1.3*BT),700,5000,1)*np.sin(np.pi*t/t[-1])**2,5.6,.13)
# ---- world 8: the sun opens its eye. music stops dead; only the eye speaks
def squeak(a,b,d=.1):t=T(d);u=t/d;F=a+(b-a)*np.sin(np.pi*u*.5)+45*np.sin(2*np.pi*34*t);return np.tanh(1.6*np.sin(2*np.pi*np.cumsum(F)/sr))*np.sin(np.pi*u)**.6
for B in(MU,DR):
    i=int(7*BT*sr);B[i:]=0;B[i-240:i]*=np.linspace(1,0,240)[:,None]
add(FX,lid(),7,.75);add(FX,bell(86,.35,14),7.02,.25)
add(FX,squeak(620,980),7.25,.34,-.6);add(FX,squeak(760,1240),7.5,.34,.6);add(FX,lid(0),7.8,.7)
# side-chain: kick ducks music
d=np.ones(N)
for b in(0,1.5,2,3.5,5,6):
    i=int(b*BT*sr);t=T(.16);d[i:i+len(t)]=np.minimum(d[i:i+len(t)],.35+.65*(t/.16)**1.3)
MU*=d[:,None]
FX*=1.5;DR*=.72;MU*=.85
mix=MU+DR+FX
# ---- rewind: replay the finished soundtrack backwards, at the camera's own speed
i0=int(7.93*BT*sr);n=int(1.07*BT*sr);bb=7.93+np.arange(n)/(BT*sr);k=np.interp(bb,bg,J['k'])
fb=np.linspace(0,7.6,4000);fk=np.maximum.accumulate(np.interp(fb,bg,J['k']));fk+=np.linspace(0,1e-4,4000)
src=np.interp(k,fk,fb)*BT*sr;rw=np.stack([np.interp(src,np.arange(N),f(mix[:,c],None,7000)) for c in(0,1)],1)
sp=np.abs(np.gradient(src));rw*=(np.minimum(1,sp/1.2)*np.minimum(1,(n-np.arange(n))/500))[:,None]
END=bus();END[i0:i0+n]+=rw*.75
t=T(1.05*BT);u=t/t[-1];w=np.sin(2*np.pi*np.cumsum(300+2600*np.exp(-((u-.42)/.2)**2))/sr)*np.sin(np.pi*u)**1.5;add(END,w,7.95,.13)
add(END,whoosh(.62*BT),8.4,.5)
# ================= end card: groove back, tagline is the sonic logo
def E(x,b,g,p=0):add(END,x,b,g,p)
E(kick(.45,48,220),9,.9);E(snare(),9,.35);E(clap(),9,.3)
t=T(.5);E(f(nz(.5),5000)*np.exp(-t*8),9,.16)
E(brass([53,57,60,64,67,72],1.5*BT,6000),9,.25)
for s,n,l in((0,41,2.5),(3,53,.8),(4,41,1),(6,48,1),(7,51,1),(8,53,1.4)):E(bass(n,l*S*.95),9+s/4,.42)
for i,n in enumerate((72,74,76,77,79,81)):E(keys([n],.18,11),9+i/8,.34,-.5+i*.2)   # c-l-o-s-e-r
E(lid(),9.38,.42,-.2)
E(blip(500,1500,.06),9.9,.35,.5);E(bell(84,.8,5),9.9,.22,.4)                          # full stop
E(squeak(700,1050,.09),9.78,.13,.4)
for b in(10.5,):E(kick(.25),b,.55);E(lid(0),b-.1,.5);E(lid(),b+.05,.4)                  # blink
E(clap(),10,.35);E(snare(),10,.3)
for i in range(1,8):E(hat(i==6),9+i/4,.13,.3*(-1)**i)
E(kick(.4,44,200),11,.8);E(clap(),11,.3)                                                # button
E(brass([53,57,60,64,69],.9*BT,5000),11,.20)
t=T(.95*BT);E(np.sin(2*np.pi*m(29)*t)*np.exp(-t*4),11,.5)
for n,p in((77,-.4),(81,.4),(88,0)):E(bell(n,.42,6),11,.16,p)
E(lid(0),11.36,.38);E(lid(),11.46,.32)
END*=.78;mix=mix+END
np.save('stems.npy',np.stack([MU,DR,FX,END]).astype('f4'))
ir=np.stack([rng.normal(size=int(.5*sr))*np.exp(-T(.5)*11) for _ in'LR'],1);src=FX*.8+MU*.5+END*.35
wet=np.stack([f(fftconvolve(src[:,c],ir[:,c])[:N],350) for c in(0,1)],1);wet[int(7.03*BT*sr):int(7.2*BT*sr)]*=.5
mix+=wet*.018
mix=np.tanh(mix*.7);mix[-2400:]*=np.linspace(1,0,2400)[:,None]
mix*=10**(-1.5/20)/abs(mix).max()
w=wave.open('a.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((mix*32767).astype('<i2').tobytes())
