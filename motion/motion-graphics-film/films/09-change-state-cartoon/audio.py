import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=48000;N=5*SR;t=np.arange(N)/SR;rng=np.random.default_rng(3);M=np.zeros((N,2));F=lambda f:f/30;T=lambda d:np.arange(int(d*SR))/SR;hz=lambda m:440*2**((m-69)/12);nz=lambda d:rng.standard_normal(int(d*SR))
def add(x,at,g=1,pan=0):
    i=int(round(at*SR));n=min(len(x),N-i);a=(np.clip(pan,-1,1)+1)*np.pi/4;M[i:i+n]+=x[:n,None]*g*np.array([np.cos(a),np.sin(a)])*1.2
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x);sw=lambda f:np.sin(2*np.pi*np.cumsum(f)/SR)
def thump(f0,f1,d,k,g=9):v=T(d);return sw(f1+(f0-f1)*np.exp(-v*k))*np.exp(-v*g)
def xyl(m,d=.5):v=T(d);f=hz(m);return (np.sin(2*np.pi*f*v)*np.exp(-v*9)+.45*np.sin(2*np.pi*3*f*v)*np.exp(-v*22)+.15*np.sin(2*np.pi*6.1*f*v)*np.exp(-v*50))*np.minimum(1,v*1500)
def pizz(m,d=.35):v=T(d);f=hz(m);return sum(np.sin(2*np.pi*f*k*v)*np.exp(-v*(10+6*k))/k for k in range(1,7))*np.minimum(1,v*900)
def brass(m,d,dk=1.4):v=T(d);f=hz(m)*(1-.06*np.exp(-v*45));e=np.minimum(1,v/.015)*np.exp(-v*dk)*np.minimum(1,(d-v)/.05);return sum(sw(f*k*(1+.0016*q))*np.exp(-k*(.2+.5*np.exp(-v*30)))/k**.35 for k in range(1,11) for q in(-1,1))*e*.5
def whistle(f0,f1,d,p=1,vib=0):v=T(d);u=v/d;return sw(f0*(f1/f0)**(u**p)*(1+vib*np.sin(2*np.pi*7*v)))*np.minimum(1,v*80)*np.minimum(1,(d-v)*60)
def pop(f,d=.07):v=T(d);return sw(f*(1+2*(v/d)**2))*np.exp(-v*38)*np.minimum(1,v*900)
def boing(f,d=.4,g=6):v=T(d);return sw(f*(1+.35*np.sin(2*np.pi*14*v)*np.exp(-v*6))*(1+.5*(1-np.exp(-v*6))))*np.exp(-v*g)*np.minimum(1,v*600)
# SOLID: five blocks, five notes up
for i,(f,m) in enumerate(zip((0,3.75,7.5,11.25,15),(60,62,64,67,72))):
    p=-.6+.3*i;add(thump(210,62,.25,34,13),F(f),.75,p*.5);v=T(.06);add(bp(nz(.06),700,4500)*np.exp(-v*80),F(f),.5,p);add(xyl(m),F(f),.42,p);add(xyl(m+12),F(f),.14,p)
    if f:add(whistle(1500,520,F(3.4)),F(f-3.4),.05,p)
for a,b in((16,900),(19,1100)):add(pop(b),F(a),.2,-.3 if a<17 else .3)
# melt: the note goes limp, then splash
add(whistle(920,190,F(33)-F(21),1.3,.025),F(21),.20);add(brass(48,F(31)-F(22),0)*np.linspace(1,.5,int((F(31)-F(22))*SR)),F(22),.0)
v=T(.6);add(bp(nz(.6),350,3800)*np.exp(-v*6)*np.minimum(1,v*90),F(32),.55);add(thump(140,50,.35,20),F(32),.6)
for k in range(22):add(pop(rng.uniform(300,1000),rng.uniform(.04,.08)),F(34)+rng.random()*.8,.14,rng.uniform(-.9,.9))
add(whistle(210,1250,F(60)-F(47),1.6),F(47),.15)
# LIQUID: boing + bouncy tune
add(boing(190,.5,5),F(60),.55);add(thump(150,55,.3,24),F(60),.6)
for f,m in((60,72),(63.75,76),(67.5,79),(71.25,76)):add(xyl(m),F(f),.42,.25);add(xyl(m-12),F(f),.2,-.25)
for m in(60,64,67):add(brass(m,.22),F(60),.10,(m-64)*.15)
# GAS: kettle, puffs, dizzy slide, cuckoo
add(whistle(700,2300,F(88)-F(73),.7,.02),F(73),.09,.2);d=F(90)-F(73);v=T(d);add(bp(nz(d),1500,9000)*np.minimum(1,v/.1)*np.exp(-v*3.5),F(73),.26)
for k in range(12):v=T(.09);add(bp(nz(.09),400,1700)*np.exp(-v*40)*np.minimum(1,v*200),F(73+k*1.25),.42,rng.uniform(-.8,.8));add(pop(420+45*k),F(73+k*1.25),.12,rng.uniform(-.8,.8))
for f,m in((90,79),(93.75,75)):add(whistle(hz(m),hz(m)*.985,.10),F(f),.30);add(pizz(m-24),F(f),.4)
add(thump(130,52,.3,24),F(90),.55)
# storm + reverse suck
def zap(at,g,p):
    v=T(.35);add(bp(nz(.35),900,12000)*np.exp(-v*18)*(.4+.6*(np.sin(2*np.pi*70*v)>0)),at,g,p);add(bp(nz(.35),50,220)*np.exp(-v*7),at,g*2.2,p)
zap(F(97.5),.32,-.5);zap(F(101),.38,.5);d=F(105)-F(101);v=T(d);add(bp(nz(d),700,7000)*(v/d)**3*np.minimum(1,(d-v)/.004),F(101),.4)
# LIGHT: ta-daaa
zap(F(105),.4,0);add(thump(200,43,.8,18,5),F(105),1.)
for i,m in enumerate((48,60,64,67,72,76)):add(brass(m,.36,2),F(105),.12,(i-2.5)*.3)
for i,m in enumerate((53,60,65,69,72)):add(brass(m,F(6.5)),F(112.5),.11,(i-2)*.35)
for i,m in enumerate((48,60,64,67,72,79)):add(brass(m,.92,1.3),F(120),.125,(i-2.5)*.3)
add(thump(160,48,.4,22),F(120),.7);v=T(1.);add(sum(np.sin(2*np.pi*q*v+i) for i,q in enumerate((3120,4310,5230,6770,8110)))*np.exp(-v*4)*.2,F(120),.12,.2);v=T(.9);add(bp(nz(.9),4500,14000)*np.exp(-v*4.5),F(105),.22);add(bp(nz(.9),4500,14000)*np.exp(-v*5),F(120),.18)
for i in range(6):add(xyl(84+(0,4,7,12,16,19)[i],.4),F(107+i*1.7),.16,-.7+.28*i)
for i,m in enumerate((84,88,91,96)):add(xyl(m),F(122+i*1.875),.22,-.4+.27*i)
add(boing(520,.22,14),F(138),.18)
# oompah underneath
for b in range(9):
    f=b*15
    if f in(105,):continue
    m={0:36,1:43,2:36,3:43,4:36,5:41,6:43,7:43,8:36}[b];add(brass(m+ (0),.2,6),F(f),.30);add(pizz(m+12),F(f),.4)
    if f<105 and f!=30:
        for q in(52,55,60):add(pizz(q+(5 if b==5 else 0),.2),F(f+7.5),.15,.2)
        v=T(.04);add(bp(nz(.04),5000,14000)*np.exp(-v*100),F(f+7.5),.2,.3)
r=int(.5*SR);ir=rng.standard_normal((r,2))*np.exp(-np.arange(r)/SR*11)[:,None]*.012;M+=np.stack([fftconvolve(M[:,c],ir[:,c])[:N] for c in(0,1)],1)
M*=np.interp(t,[4.8,4.995],[1,0])[:,None];M=np.tanh(M*.9);M/=abs(M).max();wavfile.write('a.wav',SR,(M*.8*32767).astype('i2'))
