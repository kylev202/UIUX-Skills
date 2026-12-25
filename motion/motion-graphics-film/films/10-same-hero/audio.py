import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
R=48000;N=5*R;out=np.zeros((N+R,2));rng=np.random.default_rng(1);F=lambda n:R*0+int(n/30*R);mt=lambda m:440*2**((m-69)/12)
def flt(x,a,k):return sosfilt(butter(2,np.array(a)/(R/2),k,output='sos'),x)
def put(x,t,g=1.,pan=0.,bus=None):
    i=int(t*R);x=np.asarray(x)[:len(out)-i];o=out if bus is None else bus;o[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2);o[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)
T=lambda d:np.arange(int(d*R))/R
def env(t,a,d):return np.minimum(1,t/a)*np.exp(-t/d)
def kick(g=1.):t=T(.3);return np.sin(2*np.pi*(48*t+ (150-48)*.028*(1-np.exp(-t/.028))))*env(t,.001,.10)*g
def snare():t=T(.2);return flt(rng.normal(0,1,len(t)),[900,9000],'band')*env(t,.001,.05)*.8+np.sin(2*np.pi*190*t)*env(t,.001,.05)*.5
def hat(d=.02):t=T(.1);return flt(rng.normal(0,1,len(t)),7000,'high')*env(t,.0005,d)*.5
def piano(f,d=.4,det=0):t=T(d+.3);return sum(np.sin(2*np.pi*f*(1+det*s)*k*np.sqrt(1+.0004*k*k)*t)*np.exp(-t*(3+1.5*k))/k**1.1 for k in range(1,9) for s in(-1,1))*.5*np.minimum(1,t/.002)
def saw(f,d,c=2500,a=.004):t=T(d);x=sum(2*((f*(1+s)*t+abs(s)*50)%1)-1 for s in(-.004,0,.004))/3;return flt(x,c,'low')*np.minimum(1,t/a)*np.minimum(1,(d-t)/.02).clip(0)
def sq(f,d,w=.25):t=T(d);x=np.where((f*t)%1<w,1.,-1.)*(np.ceil(8*(1-t/d))/8);return x*.5
def fm(f,d,r=3.5,i=4):t=T(d+.2);return np.sin(2*np.pi*f*t+i*np.exp(-t*14)*np.sin(2*np.pi*f*r*t))*env(t,.001,d*.5)
def pluck(f,d=.6):
    n=int(R/f);b=rng.uniform(-1,1,n);b=np.convolve(b,[.5,.5],'same');L=int(d*R);y=np.zeros(L);y[:n]=b
    for i in range(n,L,n):m=min(n,L-i);p=y[i-n:i];y[i:i+m]=(.997*.5*(p+np.roll(p,1)))[:m]
    return y
def marimba(f):t=T(.4);return (np.sin(2*np.pi*f*t)+.35*np.sin(2*np.pi*f*3.95*t)*np.exp(-t*40))*env(t,.001,.09)
def brass(f,d):t=T(d);c=np.minimum(1,t/.03);x=sum(np.sin(2*np.pi*f*k*t+.1*np.sin(35*t))*c**(1+k*.25)/k for k in range(1,11));return x*.45*np.minimum(1,(d-t)/.03).clip(0)
def strg(f,d,a=.03):t=T(d);x=sum(2*((f*(1+s)*t+abs(s)*999+.004*np.sin(2*np.pi*5.5*t+s*900))%1)-1 for s in(-.006,-.002,.003,.007))/4;return flt(x,[180,5200],'band')*np.minimum(1,t/a)*np.minimum(1,(d-t)/.08).clip(0)
def noise(d,lo,hi):return flt(rng.normal(0,1,int(d*R)),[lo,hi],'band')
# ONE tune, four notes a beat, passed from instrument to instrument
S=.125;tune=[[72,76,79,76],[81,79,76,72],[77,81,84,81],[79,83,86,79],[81,84,88,84],[77,81,84,77],[79,79,86,83],[86,88,91,95]]
root=[48,45,41,43,45,41,43,43];ch=[(60,64,67),(57,60,64),(53,57,60),(55,59,62),(57,60,64),(53,57,60),(55,59,62),(55,59,62)]
B=lambda i:i*.5
g=np.zeros_like(out)                                                # 1 scratchy film: honky-tonk through a tiny horn
for j,m in enumerate(tune[0]):put(piano(mt(m),.15,.004),j*S,.55,0,g)
for j in(0,2):put(piano(mt(36+12),.2),j*S,.6,0,g)
for j in(1,3):[put(piano(mt(m),.1),j*S,.28,0,g) for m in ch[0]]
put(noise(.5,300,3500)*.05,0,1,0,g);[put(noise(.003,800,6000)*2,rng.random()*.48,.5,0,g) for _ in range(14)]
g[:,0]=g[:,1]=flt(g.mean(1),[420,3000],'band')*2.4;g[int(.5*R):]*=np.exp(-np.arange(len(g)-int(.5*R))/400)[:,None];out+=g
for j,m in enumerate(tune[1]):put(saw(mt(m),.13,4200),B(1)+j*S,.34,.2);put(saw(mt(m),.12,2500),B(1)+j*S+.09,.12,-.5)   # 2 neon synths
for j in range(4):put(saw(mt(root[1]-12+12*(j%2)),.12,900),B(1)+j*S,.55)
for j,m in enumerate(tune[2]):put(sq(mt(m),.115),B(2)+j*S,.32,-.1);put(sq(mt(ch[2][j%3]+12),.115,.5),B(2)+j*S,.10,.3)         # 3 chip
t=T(.5)
for j in range(4):put(2*np.abs(2*((mt(root[2]-0)*T(.12))%1)-1)-1,B(2)+j*S,.42)
put(np.sign(rng.normal(0,1,int(.03*R)))*.2,B(2)+.25,.7)
for j,m in enumerate(tune[3]):put(fm(mt(m),.22),B(3)+j*S,.42,.15)                                                           # 4 early 3D: FM bells, slap bass
for j,m in enumerate((0,12,0,10)):put(fm(mt(root[3]-12+m),.12,1,5),B(3)+j*S,.6)
for j,m in enumerate(tune[4]):put(pluck(mt(m)),B(4)+j*S,.75,-.2)                                                            # 5 ink: plucked strings, big drum
put(pluck(mt(root[4]),1.),B(4),.8,.1);t=T(.5);put(np.sin(2*np.pi*(62*t+2.2*(1-np.exp(-t/.03))))*env(t,.001,.16),B(4),1.1);put(np.sin(2*np.pi*(mt(88)*t+.0*t)+3*np.sin(2*np.pi*5*t)*t)*np.sin(np.pi*t/.5)+noise(.5,1800,3600)*.15*np.sin(np.pi*t/.5),B(4),.13,.3)
for j,m in enumerate(tune[5]):put(marimba(mt(m)),B(5)+j*S,.75,.2)                                                          # 6 paper: toy marimba, paper rustle
put(marimba(mt(root[5])),B(5),.8);[put(noise(.06,2500,9000)*np.exp(-T(.06)/.02),B(5)+j*.1,.16,(-1)**j*.5) for j in range(5)]
for j in(0,1):[put(brass(mt(m),.11),B(6)+j*S*.0+j*S,.26,p) for m,p in zip(ch[6],(-.3,0,.3))]                                    # 7 comic: brass stabs, scratch
for j,m in enumerate(tune[6][2:]):put(brass(mt(m),.12),B(6)+.25+j*S,.34,.1)
t=T(.16);put(np.sin(2*np.pi*np.cumsum(500+900*np.abs(np.sin(2*np.pi*9*t)))/R)*.2+noise(.16,700,4000)*np.abs(np.sin(2*np.pi*9*t))*.5,B(6),.4,-.3)
for j,m in enumerate(tune[7]):put(strg(mt(m),.2),B(7)+j*S,.40,.2);put(strg(mt(m-12),.2),B(7)+j*S,.30,-.2)                    # 8 anime: rising strings
t=T(.5);put(noise(.5,3000,14000)*(t/.5)**2.2,B(7),.28)
for i in range(1,8):
    k=(.9 if i in(1,2,3,6) else .55);put(kick(),B(i),k);put(kick(),B(i)+.25,.0 if i==4 else k*.45)
    if i in(1,3,6):put(snare(),B(i)+.25,.5)
    if i in(1,2,3,6,7):[put(hat(),B(i)+j*S+.0625*0,.35 if j%2 else .2,.3) for j in range(4)]
    put(noise(.12,900,11000)*np.sin(np.pi*T(.12)/.12)**2,B(i)-.07,.42,-.2);put(np.sin(2*np.pi*(700*T(.05)+6000*T(.05)**2))*env(T(.05),.001,.015),B(i),.12)
# foley
f=lambda n:n/30
t=T(.28);put(np.sin(2*np.pi*(260*t+900*t*t))*env(t,.004,.1),f(16.5),.20)
put(sq(988,.07,.5),f(38),.36);put(sq(1319,.28,.5),f(38)+.07,.36)
[put(fm(mt(96+a),.12,2.01,2),f(53.5)+i*.035,.17,.2) for i,a in enumerate((0,4,7,12))]
t=T(.4);put(noise(.4,500,5000)*np.sin(np.pi*t/.4)**2,f(60),.34)
t=T(.35);put(np.tanh(3*np.sin(2*np.pi*(70*t+4.5*(1-np.exp(-t/.02)))))*env(t,.001,.09)+noise(.35,400,7000)*env(t,.001,.05)*1.2,f(94),1.0)
t=T(.4);put(noise(.4,400,8000)*np.sin(np.pi*t/.4)**2,f(105.5),.28)
# finale: every instrument lands on the same chord
t0=4.0;C=(60,64,67,72,76)
for m in C:put(strg(mt(m),.95,.01),t0,.15,.3);put(brass(mt(m),.55),t0,.11,-.2);put(piano(mt(m),.8,.003),t0,.13);put(saw(mt(m),.7,3000),t0,.07,-.4)
put(kick(1.),t0,1.1);t=T(.95);put(flt(rng.normal(0,1,len(t)),5000,'high')*env(t,.001,.25),t0,.22);put(np.sin(2*np.pi*mt(36)*t)*env(t,.003,.4),t0,.6)
V=(lambda x:piano(x,.1,.004)*.7,lambda x:saw(x,.1,4000)*.5,lambda x:sq(x,.09)*.6,lambda x:fm(x,.12)*.6,lambda x:pluck(x,.4),lambda x:marimba(x)*.9,lambda x:brass(x,.1)*.5,lambda x:strg(x,.15,.005)*.7)
for i,m in enumerate((72,74,76,79,81,83,84,88)):put(V[i](mt(m)),t0+i*1.5/30,.45,-.8+i*.22);put(hat(.012),t0+i*1.5/30,.35,-.8+i*.22)
put(kick(),4.5,.9);put(snare(),4.5,.55);[put(brass(mt(m),.3),4.5,.13,.1) for m in(60,67,72,76,84)];[put(sq(mt(m),.12)*1.,4.5+j*.06,.12,.2) for j,m in enumerate((84,88,91,96))]
r=T(.7);ir=np.stack([rng.normal(0,1,len(r))*np.exp(-r/.14) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0));w=np.stack([fftconvolve(out[:,c],ir[:,c])[:len(out)] for c in(0,1)],1);x=(out+.13*w)[:N]
x=np.tanh(x*1.05);x[-int(.12*R):]*=np.linspace(1,0,int(.12*R))[:,None]**1.3;wavfile.write('a.wav',R,(x/np.abs(x).max()*.89*32767).astype('i2'))
