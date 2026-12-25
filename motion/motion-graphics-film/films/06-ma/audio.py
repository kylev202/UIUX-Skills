import numpy as np,wave
from scipy.signal import butter,sosfilt,fftconvolve
sr=48000;N=5*sr;rng=np.random.default_rng(6);T=lambda d:np.arange(int(d*sr))/sr;m=lambda n:440*2**((n-69)/12);BT=.6
B={k:np.zeros((N,2)) for k in('vox','mus','drm','sfx')};SD=np.zeros((N,2))
def flt(x,f,k='low',o=2):return sosfilt(butter(o,f,k,fs=sr,output='sos'),x)
def add(b,x,t,g=1,p=0,rv=.2):
    i=int(max(0,t)*sr);x=x[:N-i];p=np.clip(p,-1,1);s=np.stack([x*np.cos((p+1)*np.pi/4),x*np.sin((p+1)*np.pi/4)],1)*g*1.41;B[b][i:i+len(x)]+=s;SD[i:i+len(x)]+=s*rv
nz=lambda d:rng.normal(size=int(d*sr));saw=lambda p:2*(p%1)-1;end=lambda t,d,r=.03:np.clip((d-t)/r,0,1)
# ---- the singer. tones as (time 0..1, pitch level 1..5): level, rising, falling, dipping, broken-rising, dropped-and-stopped
TONE=[([(0,3.4),(1,3.35)],.52,None),([(0,3),(.35,3.1),(1,5)],.48,None),([(0,2.3),(1,1)],.54,None),([(0,3),(.45,1.1),(.62,1.1),(1,3)],.54,None),([(0,3.1),(.42,3.4),(.5,3.3),(1,5.2)],.50,.44),([(0,2.8),(.6,1.4),(1,1)],.27,.86)]
def ma(k,base=57,d=None,span=2.6,br=.03):
    pts,dd,brk=TONE[k];d=d or dd;t=T(d);u=t/d;lv=np.interp(u,*zip(*pts));w=int(.03*sr);lv=np.convolve(np.pad(lv,w,'edge'),np.hanning(2*w+1)/np.hanning(2*w+1).sum(),'same')[w:-w]
    f0=m(base+(lv-3)*span)*(1+.006*np.sin(2*np.pi*5.6*t)*np.clip(u*2-.6,0,1));ph=np.cumsum(f0)/sr
    src=flt(saw(ph)+.5*saw(ph*1.004+.3),4200,o=1);amp=np.minimum(1,t/.018)*end(t,d,.02 if k==5 else .09)
    if brk is not None:                                    # the catch in the throat
        q=np.exp(-((u-brk)/.055)**2);src=src*(1-q*.9)+q*.6*src*(np.sin(2*np.pi*46*t)>.2);amp=amp*(1-.55*q)
    src=src+br*nz(d);op=np.clip((t-.085)/.05,0,1);o=np.zeros_like(t);n=len(t)     # lips closed for m, then open to a
    for a,b,bw,g0,g1 in((260,820,80,1,1),(1050,1320,110,.10,.62),(2200,2750,160,.04,.34),(3300,3600,240,.0,.16)):
        c=a+(b-a)*op;r=np.exp(-np.pi*bw/sr);w=2*r*np.cos(2*np.pi*c/sr);kk=(1-r)*2;y=np.zeros(n);z1=z2=0.
        for i in range(n):v=kk*src[i]+w[i]*z1-r*r*z2;z2=z1;z1=v;y[i]=v
        o+=y*(g0+(g1-g0)*op)
    return o/np.abs(o).max()*amp*(.55+.45*op)
V=[ma(k) for k in range(6)];V2=[ma(k,69,span=2.6,br=.05) for k in range(6)]
for k in range(6):
    add('vox',V[k],k*BT+.0,.62,0,.22);add('vox',V2[k],k*BT+.012,.10,.4,.6)
for d in(.16,.32):add('vox',V[0]*.5,d+.05,.16,.7 if d<.2 else -.7,1.2)        # the ghost leaves echoes
# finale: all six at once, then quick-fire in order
for k,p in enumerate((-.8,-.4,0,.4,.8,.1)):add('vox',V[k],3.6,.17,p,.5)
SH=[ma(k,60,d=.13) for k in range(6)]
for k in range(6):add('vox',SH[k],4.2+k*.1,.40,-.7+.28*k,.35)
# ---- drums & bass
def kick(d=.3):t=T(d);return np.tanh(2.2*np.sin(2*np.pi*(48*t+3.4*(1-np.exp(-t*42)))))*np.exp(-t*10)*end(t,d)
def snap(d=.16):t=T(d);return flt(nz(d),[1300,5200],'band')*(np.exp(-t*34)+.6*np.exp(-((t-.014)/.004)**2))
def hat(d=.05):t=T(d);return flt(nz(d),8500,'high')*np.exp(-t*90)
def bass(n,d):t=T(d);p=m(n)*t;return np.tanh(1.7*(np.sin(2*np.pi*p)+.3*flt(saw(p),600)*np.exp(-t*8)))*np.minimum(1,t/.004)*end(t,d)
def bell(n,d=1.,q=((1,1,4),(2.76,.5,7),(5.4,.25,12))):t=T(d);return sum(a*np.sin(2*np.pi*m(n)*r*t)*np.exp(-t*k) for r,a,k in q)*end(t,d)
def chord(ns,d,br=2400,dec=5):t=T(d);x=sum(saw(m(n)*q*t+rng.random()) for n in ns for q in(.996,1,1.004))/len(ns);return flt(x,br)*np.exp(-t*dec)*np.minimum(1,t/.004)*end(t,d)
for i in range(8):add('drm',kick(),i*BT,.80 if i else .5)
for i in range(1,8):add('drm',snap(),i*BT-.3+.0,.26 if i<7 else .3,.1,.4)
for i in range(4,33):add('drm',hat(),i*.15,.06 if i%2 else .1,.3*(-1)**i)
for i,n in enumerate((45,41,38,36,40,41,45,41)):
    add('mus',bass(n,.26),i*BT,.36)
    if i>0:add('mus',bass(n+(12 if i%2 else 0),.12),i*BT+.375,.24)
# ---- each scene's own sound
t=T(.62);add('sfx',np.sin(2*np.pi*np.cumsum(880+90*np.sin(2*np.pi*5.5*t)+120*t)/sr)*np.sin(np.pi*t/.62),0,.07,.2,1.3)       # ghost: theremin
add('mus',chord((65,69,72,76),.55,3200,4),.6,.17,0,.4);add('sfx',bell(89,.5),.68,.07,.3,.5);add('sfx',bell(93,.4),.9,.05,.3,.5)  # mother: warm chord
t=T(.12);add('sfx',flt(nz(.12),[1500,9000],'band')*np.exp(-t*38)*np.minimum(1,t/.002),1.25,.34,-.1,.3);add('sfx',bell(98,.3,((1,1,22),(1.48,.8,26),(2.3,.6,30))),1.25,.09,0,.4) # but: the cut
add('sfx',bell(45,1.1,((1,1,3),(2.0,.6,4),(2.4,.5,5),(3.0,.3,7),(4.5,.2,9))),1.8,.24,0,.9);t=T(.2);add('sfx',flt(nz(.2),300)*np.exp(-t*22)*4,1.86,.32,0,.2)   # grave: bell, earth
def hoof(f):t=T(.07);return np.sin(2*np.pi*f*t*(1-.8*t))*np.exp(-t*75)+.3*flt(nz(.07),[800,3000],'band')*np.exp(-t*120)
for j,(o,f) in enumerate(((0,620),(.1,520),(.2,780),(.3,620),(.4,520),(.5,780))):add('sfx',hoof(f),2.4+o,.34,-.6+.24*j,.25)     # horse: triplet gallop
t=T(.11);add('sfx',np.sin(2*np.pi*np.cumsum(320+1100*(t/.11)**2)/sr)*np.sin(np.pi*t/.11)**.7,3.075,.26,.3,.6)                                   # seed: plop
for j,n in enumerate((69,72,76,81,84,88)):add('sfx',bell(n,.3,((1,1,14),(3,.3,24))),3.12+j*.055,.07,-.3+.12*j,.4)                          # it grows
t=T(.4);add('sfx',flt(nz(.4),[400,4500],'band')*np.exp(-((t-.12)/.09)**2),3.55,.16,0,.3)
add('mus',chord((53,60,65,69,72,76),.6,5200,3.5),3.6,.26,0,.4);add('mus',chord((53,60,65,69,72,77,81),.8,6500,3.2),4.2,.34,0,.6);add('drm',snap(),4.2,.3,0,.5)
for q,n in((4.8,89),):add('sfx',bell(n,.2),q,.0)
dk=np.ones(N)
for i in range(8):a=int(i*BT*sr);t=T(.14);dk[a:a+len(t)]=np.minimum(dk[a:a+len(t)],.4+.6*t/.14)
B['mus']*=dk[:,None];ir=np.stack([rng.normal(size=int(.9*sr))*np.exp(-T(.9)*7.5) for _ in'LR'],1);ir[:600]=0
wet=np.stack([flt(flt(fftconvolve(SD[:,c],ir[:,c])[:N],6500),280,'high') for c in(0,1)],1)
for k,v in B.items():print(k,[round(20*np.log10(np.sqrt((v[int(i*.6*sr):int((i+1)*.6*sr)]**2).mean())+1e-5)) for i in range(8)])
mix=B['vox']*1.15+B['mus']*.8+B['drm']*.72+B['sfx']+wet*.02;mix=np.tanh(mix*1.05);mix[-9600:]*=np.linspace(1,0,9600)[:,None]**1.2;mix/=abs(mix).max()/.8
w=wave.open('a.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((mix*32767).astype('<i2').tobytes())
# check that the sung pitch really follows each tone
for k in range(6):
    x=V[k];L=2048;o=[]
    for c in np.linspace(.2,.92,7):
        i=int(c*len(x))-L//2;i=max(0,min(i,len(x)-L));s=x[i:i+L]*np.hanning(L);a=np.fft.irfft(np.abs(np.fft.rfft(s,4*L))**2);lo,hi=int(sr/420),int(sr/90);o.append(sr/(lo+a[lo:hi].argmax()))
    print(['ma','má','mà','mả','mã','mạ'][k],np.round(o).astype(int))
