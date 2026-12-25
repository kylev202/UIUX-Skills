import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
R=48000;N=5*R;out=np.zeros((N+2*R,2));rv=np.zeros_like(out);rng=np.random.default_rng(5);mt=lambda m:440*2**((m-69)/12);fr=lambda n:n/30
T=lambda d:np.arange(int(d*R))/R
flt=lambda x,a,k,o=2:sosfilt(butter(o,np.array(a)/(R/2),k,output='sos'),x)
def put(x,t,g=1.,pan=0.,w=.15):
    i=max(0,int(t*R));x=np.asarray(x)[:len(out)-i];s=np.stack([x*np.sqrt((1-pan)/2),x*np.sqrt((1+pan)/2)],1)*g;out[i:i+len(x)]+=s;rv[i:i+len(x)]+=s*w
env=lambda t,a,d:np.minimum(1,t/a)*np.exp(-t/d);nz=lambda d,lo,hi:flt(rng.normal(0,1,int(d*R)),[lo,hi],'band')
def modal(fs,ds,gs,d=.6,click=.3):t=T(d);x=sum(g*np.sin(2*np.pi*f*t+i)*np.exp(-t/q) for i,(f,q,g) in enumerate(zip(fs,ds,gs)));return x+click*nz(d,1500,14000)*np.exp(-t/.0025)
def kick(g=1):t=T(.4);return np.sin(2*np.pi*(46*t+3.4*(1-np.exp(-t/.03))))*env(t,.001,.13)*g
def bass(m,d):t=T(d);x=sum(np.sin(2*np.pi*mt(m)*k*t)/k for k in range(1,7));return flt(np.tanh(x*1.2),520,'low')*np.minimum(1,t/.005)*np.minimum(1,(d-t)/.03).clip(0)
def ep(m,d=.7):t=T(d);f=mt(m);return (np.sin(2*np.pi*f*t+1.6*np.exp(-t*9)*np.sin(2*np.pi*f*t))+.25*np.sin(2*np.pi*f*7*t)*np.exp(-t*30))*env(t,.002,d*.38)
def pluck(m,d=.5):f=mt(m);t=T(d);return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(5+3.5*k))/k for k in range(1,8))*np.minimum(1,t/.0015)
def pad(ms,d,a=.2,c=2600):
    t=T(d);x=0
    for m in ms:
        for s in(-.005,.0,.005):x=x+(2*((mt(m)*(1+s)*t+s*77+.3)%1)-1)
    return flt(x/len(ms)/3,c,'low')*np.minimum(1,t/a)*np.minimum(1,(d-t)/.15).clip(0)
# --- 0-1 s : pen on paper, each long stroke a scratch that follows the drawing
def scratch(d,p=0):t=T(d);v=np.sin(np.pi*np.clip(t/d,0,1))**.6*(1+.4*np.sin(2*np.pi*(17+p)*t+p));return (nz(d,1700,7500)*.8+nz(d,300,900)*.35)*v*(1+.5*(rng.random(len(t))>.997))
for f,d,p in((0,.28,-.5),(2,.3,.4),(4,.32,-.2),(8,.3,.1),(10,.34,.3),(13,.26,-.1),(16,.3,.2),(19,.24,.0)):put(scratch(d,p*9),fr(f),.32,p,.08)
for i in range(3):put(nz(.03,2500,9000)*np.exp(-T(.03)/.006),fr(27.5+i*.8),.5,.3-.3*i)
ARP=[64,71,76,78, 80,78,76,71];CH=[(52,59,64,68),(49,56,61,64),(45,52,57,61),(47,54,59,63)]
for j in range(8):put(pluck(ARP[j]),j*.125,.20+.02*j,(-1)**j*.35,.5)
put(pad((52,59,64,68),1.15,.5,1200),0,.22,0,.4)
# --- 1-1.5 : four colour shapes land on four sixteenths
for i,(f,m) in enumerate(((30,68),(33.75,71),(37.5,76),(41.25,80))):
    put(nz(.11,500,6000)*np.sin(np.pi*T(.11)/.11)**2,fr(f)-.05,.7,-.4+.27*i);t=T(.16);put(np.sin(2*np.pi*(mt(m)*t*.5+3*(1-np.exp(-t/.012))))*env(t,.001,.05),fr(f),.6,-.4+.27*i);put(ep(m),fr(f),.34,-.3+.2*i,.5)
put(bass(40,.42),1.,.55);put(kick(),1.,.8)
# --- 1.5-2 : it turns
t=T(.55);put(nz(.55,200,7000)*(t/.55)**1.5*np.sin(np.pi*t/.55)**.6,1.47,.55,.1);put(np.sin(2*np.pi*np.cumsum(180*2**(1.7*t/.5))/R)*np.sin(np.pi*t/.55)*.5,1.47,.28);put(bass(37,.42),1.5,.5);put(kick(),1.5,.8)
for i in range(14):put(np.sin(2*np.pi*(2400+i*170)*T(.02))*np.exp(-T(.02)/.003),1.52+.42*(i/14)**.8,.13,-.6+i*.09)
[put(ep(m),1.5+i*.125,.24,.2,.5) for i,m in enumerate((73,76,80,85))]
# --- 2-3 : it opens, then gets its materials
t=T(.5);put((nz(.5,300,9000)*np.exp(-t/.07)),2.0,.55,0,.4);put(kick(1.1),2.0,1.)
for i in range(6):put(modal((1900+300*i,3100+410*i,5200),(.05,.03,.02),(1,.5,.3),.2,.4),2.01+i*.023,.16,-.6+.22*i,.5)
put(pad((57,61,64,68,71),1.0,.03,3200),2.,.34,0,.5);put(bass(45,.45),2.,.6);put(bass(45,.2),2.375,.5);put(bass(47,.42),2.5,.6)
for j,m in enumerate((76,80,83,88,87,83,80,78)):put(pluck(m),2+j*.125,.27,(-1)**j*.4,.6)
t=T(.62);put(nz(.62,2500,14000)*np.sin(np.pi*t/.62)**2,2.44,.34,0,.4);put(sum(np.sin(2*np.pi*mt(88+k)*t)*np.sin(np.pi*np.clip(t*4-i*.45,0,1)) for i,k in enumerate((0,3,7,10,12)))*.14,2.45,.6,.2,.8)
# --- 3-3.6 : every part clicks home on a sixteenth, small to large
CL=[(92,(620,1500,2600),.05,-.3),(93.75,(980,2350,4100),.07,-.1),(95.6,(1500,3300,5400),.05,.0),(97.5,(820,1900,3700),.06,.1),(99.4,(1300,2900,4700),.06,.2),(101.25,(700,1650,3300),.06,.1),(103.1,(1100,2500,5200),.08,0),(105,(340,900,2100),.13,0),(106.9,(1700,3600,6100),.05,.3),(108.75,(2300,4300,7300),.05,-.4)]
for f,fs,q,p in CL:
    b=1.25 if f==105 else 1;t=T(.14);put(nz(.14,700,7000)*(t/.14)**2.5,fr(f)-.14,.13,p);put(modal(fs,(q,q*.6,q*.35),(1,.6,.35),.5,.9),fr(f),.40*b,p,.45);t=T(.1);put(np.sin(2*np.pi*(120*t+1.2*(1-np.exp(-t/.01))))*env(t,.001,.03),fr(f),.6*b)
put(kick(),3.,.8);put(kick(1.1),3.5,1.);put(bass(40,.45),3.0,.6);put(bass(47,.42),3.5,.6);[put(ep(m),3+i*.0625*1,.13,(-1)**i*.5,.5) for i,m in enumerate((64,68,71,76,80,83,88,92))]
# --- 3.6-4 : focus ring, aperture, breath, shutter
for i in range(9):put(modal((2600+90*i,4800),(.012,.008),(1,.6),.08,.5),3.63+.033*i,.13+.01*i,.2,.2)
t=T(.36);put(np.sin(2*np.pi*np.cumsum(300+2400*(t/.36)**2)/R)*(t/.36)**2*.4+nz(.36,2000,12000)*(t/.36)**3,3.63,.22,0,.3)
put(modal((1250,2900,5300),(.018,.012,.008),(1,.7,.5),.2,1.6),4.0,.95,0,.3);put(modal((900,2100,4300),(.022,.014,.01),(1,.7,.4),.2,1.3),4.055,.6,.1,.3);t=T(1.);put(nz(1.,3000,16000)*env(t,.001,.12),4.0,.35,0,.5);put(np.sin(2*np.pi*(5200*t+300*t*t))*env(t,.02,.35),4.03,.03,.3,.5)
put(kick(1.2),4.,1.1);put(bass(40,.95),4.,.7);put(pad((52,59,64,68,71,75),1.0,.01,4200),4.,.55,0,.6);[put(ep(m,1.),4.+i*.012,.22,-.4+.2*i,.6) for i,m in enumerate((64,68,71,76,83))]
for j,m in enumerate((88,87,83,88)):put(pluck(m),4.125+j*.125,.24,(-1)**j*.4,.6)
put(kick(),4.4333,.75);put(ep(80,.6),4.4333,.32,-.2,.6);put(ep(88,.6),4.5067,.36,.2,.6)
for b in np.arange(1,3.5,.25):put(nz(.05,7000,16000)*np.exp(-T(.05)/.010),b+.125,.18,.3)
r=T(1.3);ir=np.stack([flt(rng.normal(0,1,len(r)),6500,'low')*np.exp(-r/.28) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0));w=np.stack([fftconvolve(rv[:,c],ir[:,c])[:len(out)] for c in(0,1)],1);x=np.tanh((out+w*.75)[:N]*.95);x[-int(.12*R):]*=np.linspace(1,0,int(.12*R))[:,None];wavfile.write('a.wav',R,(x/np.abs(x).max()*.89*32767).astype('i2'))
