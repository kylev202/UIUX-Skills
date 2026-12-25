import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=48000;N=5*SR;t=np.arange(N)/SR;rng=np.random.default_rng(3);M=np.zeros((N,2));F=lambda f:f/30;T=lambda d:np.arange(int(d*SR))/SR;hz=lambda m:440*2**((m-69)/12);nz=lambda d:rng.standard_normal(int(d*SR))
def add(x,at,g=1,pan=0):
    i=int(round(at*SR));n=min(len(x),N-i);a=(np.clip(pan,-1,1)+1)*np.pi/4;M[i:i+n]+=x[:n,None]*g*np.array([np.cos(a),np.sin(a)])*1.2
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x);sw=lambda f:np.sin(2*np.pi*np.cumsum(f)/SR)
def sub(f0,f1,d,k,g=7):v=T(d);return sw(f1+(f0-f1)*np.exp(-v*k))*np.exp(-v*g)
# SOLID: struck steel
v=T(1.3);add(sum(np.sin(2*np.pi*f*v+i)*np.exp(-v*(2.5+i*1.1))/(1+.35*i) for i,f in enumerate((146.8,221,392,587,911,1370,2093,3170)))*np.minimum(1,v*3000),0,.30);add(sub(170,41,.7,22,5),0,1.);v=T(.09);add(bp(nz(.09),1500,9000)*np.exp(-v*55),0,.6)
for k in range(15):v=T(.03);add(bp(nz(.03),2500,11000)*np.exp(-v*190),F(12+9*(k/15)**.7),.16+.3*rng.random(),rng.uniform(-.8,.8))      # cracks
# heat, collapse, slosh
d=F(33)-F(14);v=T(d);add(bp(nz(d),250,1500)*(v/d)**2*.6+sw(50+40*(v/d)**2)*(v/d)**2*.7,F(14),.42);add(sub(120,38,.6,14,6),F(33),.85);v=T(.7);add(bp(nz(.7),180,1300)*np.exp(-v*5.5)*np.minimum(1,v*60),F(33),.7);add(bp(nz(.4),700,4500)*np.hanning(int(.4*SR)),F(35),.18,-.8);add(bp(nz(.4),700,4500)*np.hanning(int(.4*SR)),F(37),.18,.8)
def bub(f,d):v=T(d);return sw(f*(1+1.5*(v/d)**2))*np.exp(-v*5/d*.7)*np.minimum(1,v*700)
for k in range(26):add(bub(rng.uniform(260,900),rng.uniform(.04,.09)),F(36)+rng.random()*.72,.10+.1*rng.random(),rng.uniform(-.9,.9))
d=F(60)-F(46);v=T(d);add(bp(nz(d),300,2600)*(v/d)**2.5,F(46),.32);add(sw(110*4**((v/d)**1.5))*(v/d)**2*np.minimum(1,(d-v)/.01),F(46),.16)
# LIQUID: glass-harp chord with a wet wobble
def pad(m,d,a=.02,wob=0,br=5):
    v=T(d);f=hz(m)*(1+wob*np.sin(2*np.pi*5.5*v)*np.exp(-v*3));return sum(sw(f*k*(1+q*.0022))/k**1.6 for k in range(1,br+1) for q in(-1,1))*.5*np.minimum(1,v/a)*np.minimum(1,(d-v)/.12)
for i,m in enumerate((50,57,62,66,69)):add(pad(m,.72,.012,.012)*np.exp(-T(.72)*1.8),F(60),.16,(i-2)*.35)
add(sub(150,55,.45,24),F(60),.8);add(bub(420,.13),F(60),.5);add(bub(640,.1),F(63.75),.3,.4)
for k in range(60):q=(k/60)**.75;add(bub(rng.uniform(350,1300)*(1+q),rng.uniform(.025,.06)),F(68)+q*F(16),.05+.14*q*(1-q)*3,rng.uniform(-1,1))   # boil
# GAS: steam, breath, air
d=F(105)-F(73);v=T(d);x=nz(d);add(bp(x,3000,12000)*np.minimum(1,v/.12)*np.exp(-v*2.8),F(73),.24,-.3);add(bp(nz(d),700,2600)*np.sin(np.pi*np.minimum(1,v/d*1.05))**2,F(73),.30,.3)
for i,m in enumerate((55,62,66,69,74)):add(pad(m,F(18),.25,0,3),F(87),.11,(i-2)*.45)
add(sub(110,49,.5,20),F(90),.55)
d=F(105)-F(95);v=T(d);add(bp(nz(d),900,9000)*(v/d)**3*np.minimum(1,(d-v)/.004),F(95),.6);add(sw(220*6**((v/d)**2))*(v/d)**3*np.minimum(1,(d-v)/.004),F(95),.16)
# LIGHT
for i,m in enumerate((38,50,57,62,66,69,74,78)):add(pad(m,1.5,.006,0,9)*np.exp(-T(1.5)*1.1),F(105),.115,(i-3.5)*.25)
add(sub(210,36.7,1.1,16,3.2),F(105),1.05);v=T(.5);add(bp(nz(.5),2500,14000)*np.exp(-v*9),F(105),.42);v=T(1.45);add(sum(np.sin(2*np.pi*hz(m)*v+i)*(.6+.4*np.sin(2*np.pi*(3+i)*v)) for i,m in enumerate((86,90,93,98)))*np.exp(-v*2),F(105),.07)
for i,m in enumerate((81,86,90,93)):v=T(.9);add((np.sin(2*np.pi*hz(m)*v)+.3*np.sin(2*np.pi*hz(m)*3.01*v)*np.exp(-v*14))*np.exp(-v*5),F(120)+i*F(1.875),.20,-.5+.33*i)
# pulse at 120 BPM: its voice changes state too
for b in range(10):
    f=b*15
    if f not in(0,60,90,105):add(sub(120,44,.3,30,11),F(f),.5)
    for h in(7.5,):v=T(.05);add(bp(nz(.05),(2500,900,6000,7000)[min(3,(f>=30)+(f>=75)+(f>=105))],14000)*np.exp(-v*80),F(f+h),.16,.3)
r=int(1.1*SR);ir=rng.standard_normal((r,2))*np.exp(-np.arange(r)/SR*5)[:,None]*.010;M+=np.stack([fftconvolve(M[:,c],ir[:,c])[:N] for c in(0,1)],1)
M*=np.interp(t,[4.6,4.995],[1,0])[:,None];M=np.tanh(M*.9);M/=abs(M).max();wavfile.write('a.wav',SR,(M*.8*32767).astype('i2'))
