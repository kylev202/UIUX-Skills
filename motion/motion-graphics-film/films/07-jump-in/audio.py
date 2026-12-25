import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=48000;N=5*SR;t=np.arange(N)/SR;rng=np.random.default_rng(3);M=np.zeros((N,2));F=lambda f:f/24
def add(x,at,g=1,pan=0):
    i=int(round(at*SR));n=min(len(x),N-i);a=(pan+1)*np.pi/4;M[i:i+n]+=x[:n,None]*g*np.array([np.cos(a),np.sin(a)])*1.2
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
T=lambda d:np.arange(int(d*SR))/SR;hz=lambda m:440*2**((m-69)/12)
def pizz(m,d=.5):u=T(d);f=hz(m);return sum(np.sin(2*np.pi*f*k*u)*np.exp(-u*(9+5*k))/k for k in range(1,7))*np.minimum(1,u*900)
def mar(m,d=.9):u=T(d);f=hz(m);return (np.sin(2*np.pi*f*u)*np.exp(-u*6)+.3*np.sin(2*np.pi*4*f*u)*np.exp(-u*18)+.1*np.sin(2*np.pi*9.2*f*u)*np.exp(-u*40))*np.minimum(1,u*1200)
def brass(m,d):u=T(d);f=hz(m);e=np.minimum(1,u/.018)*np.exp(-u*1.5)*np.minimum(1,(d-u)/.06);return sum(np.sin(2*np.pi*f*k*u*(1+.0015*q)+q)*np.exp(-k*(.22+.5*np.exp(-u*30)+u*.25))/k**.4 for k in range(1,12) for q in(-1,1))*e*.5
def gl(f0,f1,d,p=1):u=T(d);f=f0*(f1/f0)**((u/d)**p);return np.sin(2*np.pi*np.cumsum(f)/SR)
nz=lambda d:rng.standard_normal(int(d*SR));B=F(15)
# night: a shy pizzicato, one note per thought
for f,m in((0,57),(15,64),(22.5,60),(30,63)):add(pizz(m,.7),F(f),.30,-.25);add(pizz(m-12,.7),F(f),.2,.1)
u=T(F(60));add(bp(nz(F(60)),120,420)*.02,0,1)
add(gl(900,1250,.05)*np.hanning(int(.05*SR)),F(8),.10,-.4);add(gl(900,1250,.05)*np.hanning(int(.05*SR)),F(29.2),.10,-.4)     # blinks
x=gl(210,95,.17)*np.hanning(int(.17*SR));add(x,F(14),.5,-.4)                                                            # gulp
# crouch: rubber creak + roll, both climbing, cut dead at take-off
d=F(60)-F(45);u=T(d);x=np.sin(2*np.pi*np.cumsum(95+190*(u/d)**2+14*np.sin(2*np.pi*np.cumsum(16+30*u/d)/SR))/SR);add(np.tanh(3*x)*(u/d)**1.3*np.minimum(1,(d-u)/.01),F(45),.15,-.35)
for k in range(24):
    a=(k/24)**.8*d;v=T(.09);add(bp(nz(.09),180,2500)*np.exp(-v*45),F(45)+a,.10+.42*(k/24)**2,-.1)
# take-off: boing with a wobble, air, then a held breath
u=T(.5);add(np.sin(2*np.pi*np.cumsum(230+620*(1-np.exp(-u*9))+55*np.sin(2*np.pi*13*u)*np.exp(-u*5))/SR)*np.exp(-u*5.5)*np.minimum(1,u*500),F(60),.42,-.2)
v=T(.42);add(bp(nz(.42),500,4200)*np.sin(np.pi*(v/.42)**.6)**2,F(60),.32,0)
add(gl(1500,560,F(73)-F(66),1.4)*np.sin(np.pi*T(F(73)-F(66))/(F(73)-F(66))),F(66),.10,.25)
# the press: clunk + body thump + lamp zing, and the whole band wakes up
def thump(f0,f1,d,k):v=T(d);return np.sin(2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-v*k))/SR)*np.exp(-v*9)
def clunk(g,at):
    v=T(.12);add(bp(nz(.12),900,5200)*np.exp(-v*60),at,g,.2);add(np.sin(2*np.pi*320*v)*np.exp(-v*45),at,g*.8,.2)
clunk(.75,F(75));add(thump(190,48,.5,28),F(75),1.0);v=T(.5);add(sum(np.sin(2*np.pi*q*v+i) for i,q in enumerate((2093,3136,4186,5274)))*np.exp(-v*7)*.25,F(77.5),.28,.3)
CH={75:(48,(60,64,67,72)),90:(53,(60,65,69,72)),105:(48,(64,67,72,76))}
for f,(b,c) in CH.items():
    L=.36 if f<105 else .62
    for i,m in enumerate(c):add(brass(m,L),F(f),.115,(i-1.5)*.4)
    add(thump(130,hz(b-12),.55,30),F(f),.55)
mel=[(75,72),(78.75,76),(82.5,79),(86.25,84),(90,81),(93.75,84),(97.5,81),(101.25,79),(105,84),(108.75,88)]
for f,m in mel:add(mar(m),F(f),.34,.25);add(mar(m-12),F(f),.16,-.3)
for k in range(8):
    f=75+k*3.75
    if k%2:v=T(.1);add(bp(nz(.1),1200,7000)*np.exp(-v*38),F(f),.32,.1)                                                  # clap
    v=T(.04);add(bp(nz(.04),7000,15000)*np.exp(-v*110),F(f),.2,-.35)
for f,m in((75,36),(82.5,36),(86.25,40),(90,41),(97.5,41),(101.25,43),(105,36)):add(pizz(m+12,.5),F(f),.5)
u=T(.24);add(np.sin(2*np.pi*np.cumsum(330+380*(1-np.exp(-u*12)))/SR)*np.exp(-u*9),F(79.5),.25,.15);clunk(.35,F(90))
for i in range(7):v=T(.07);add(gl(420+70*i,900+110*i,.07)*np.exp(-v*32),F(93.75+i*.8),.24,-.6+.1*i)                       # letters pop
for i,m in enumerate((84,88,91,96)):add(mar(m,1.),F(105)+i*.035,.22,-.4+.27*i)
r=int(.9*SR);ir=rng.standard_normal((r,2))*np.exp(-np.arange(r)/SR*6.5)[:,None]*.012;M+=np.stack([fftconvolve(M[:,c],ir[:,c])[:N] for c in(0,1)],1)
M*=np.interp(t,[4.72,4.995],[1,0])[:,None];M=np.tanh(M*1.05);M/=abs(M).max();wavfile.write('a.wav',SR,(M*.8*32767).astype('i2'))
