"""Sound for You just heard a painting.   python3 audio.py out.wav
Reads score.py, so a bowed note bends exactly as its stroke bends, and the brush hiss follows the brush's speed."""
import sys, os, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'kit'))
from sound import *
from scipy.ndimage import gaussian_filter1d as gf
from score import *
m = Mix(SEC, tail=3); pi = np.pi; pan = lambda x: float(np.clip((x - PW/2)/PW*1.5, -.8, .8))
SC = np.array([a + 12*o for o in range(1, 9) for a in (0, 2, 4, 7, 9)])                     # C major pentatonic: fits every chord below
snap = lambda n: SC[np.abs(SC[None] - np.asarray(n, float).reshape(-1, 1)).argmin(1)]
def bow(e):                                                # a string section whose finger is the brush
    d = e['d']; t = T(d); c = np.arange(0, d, .005); p = at(e, c); n = np.interp(t, c, gf(snap(p[:, 1]).astype(float), 5)*.88 + p[:, 1]*.12); v = np.interp(t, c, np.hypot(np.gradient(p[:, 0], .005), np.gradient(p[:, 1]*26, .005)))
    f = hz(n + e.get('oct', 0)); x = sum(2*((np.cumsum(f*(1+s))/R + s*91) % 1) - 1 for s in (-.006, 0, .005))/3; x = filt(x, 900 + 1500*(e['w'] < 280)); x += .5*np.sin(2*pi*np.cumsum(f/2)/R); a = np.minimum(1, t/.05)*np.clip((d - t)/.18, 0, 1)
    return x*a, noise(d, 1200, 6500)*np.clip(v/900, 0, 1.6)*a
for e in E:
    t, k, x = e['t'], e['kind'], e['pts'][0][0]; c = pan(np.mean([q[0] for q in e['pts']]))
    if k == 'sweep' and e.get('trill'):
        for i, (px, n) in enumerate(e['pts'][:-1]): z = t + i*e['d']/8; m.put(pluck(float(snap(n)[0]) + 12, .25), z, .2, pan=c, room=.35); m.put(noise(.07, 2000, 9000)*np.hanning(int(.07*R)), z, .12, pan=c)
    elif k == 'sweep' and e.get('big'):                    # the last stroke climbs through the whole song
        s = T(1.); cut = np.clip((.94 - s)/.02, 0, 1); p = at(e, s); f = hz(p[:, 1]); y = sum(2*((np.cumsum(f*q)/R) % 1) - 1 for q in (.5, 1, 1.006, 1.5))/4; m.put(filt(y, 5200)*(.35 + .65*s)*cut, t, .5, pan=0, room=.4); m.put(noise(1., 500, 9000)*s**1.5*cut, t, .5, room=.3)   # 60 ms of air before the splash
    elif k == 'sweep': a, h = bow(e); m.put(a, t, .42 if e['w'] > 280 else .3, pan=c*.6, room=.45); m.put(h, t, .16, pan=c)
    elif k == 'dab': n = float(snap(e['pts'][0][1])[0]); q = e['w'] > 100; m.put(pluck(n, .7), t, .42 if q else .22, pan=c, room=.45); m.put(epiano(n, .5), t, .12 if q else .05, pan=c, room=.5); m.put(noise(.06, 1500, 8000)*np.hanning(int(.06*R)), t, .16, pan=c)
    elif k == 'slab': m.put(kick(1.2), t, .85); m.put(modal((82, 131, 190), (.09, .06, .04), d=.3, click=.5), t, .35, pan=c*.5)
    elif k == 'spatter' and not e.get('big'):
        m.put(noise(.2, 900, 9000)*np.exp(-T(.2)/.045), t, .5, pan=c, room=.35)
        for i in range(9): m.put(modal((1700 + 260*i, 3900), (.012, .006), d=.05, click=.7), t + .02 + .16*rng.random()**1.5, .12, pan=float(np.clip(c + rng.uniform(-.4, .4), -.9, .9)))
    elif k == 'knife': s = T(e['d']); m.put(noise(e['d'], 1800, 5200)*np.sin(pi*s/e['d'])*(1 + .6*np.sin(2*pi*38*s)), t, .42, pan=c, room=.3)
# the band underneath, thicker every two seconds
for t, d, b, ch in ((0, 2, 45, (57, 60, 64)), (2, 2, 41, (57, 60, 65)), (4, 2, 36, (55, 60, 64)), (6, 2, 43, (55, 59, 62)), (8, 1, 45, (57, 60, 64)), (9, 1, 41, (57, 60, 65)), (10, 1, 43, (59, 62, 67))):
    m.put(pad(ch, d, .12, 1300 + 120*t), t, .22 + .012*t, room=.5)
    if t >= 4:
        for q in np.arange(0, d, .5): m.put(bass(b, .22), t+q, .36); m.put(bass(b, .12), t+q+.375, .22)
for t in np.arange(4, 10.9, .125): m.put(noise(.05, 7000, 15000)*np.exp(-T(.05)/.013), t, .15 if round(t*8) % 4 == 2 else .06, pan=.3)
for i, t in enumerate(np.arange(10, 11, .125)): m.put(kick(.8), t, .25 + .07*i)
# the splash, then nothing but the room
m.put(kick(1.5), 11, 1., room=.3); m.put(noise(.5, 500, 10000)*np.exp(-T(.5)/.09), 11, .7, room=.8); m.put(modal((65, 98, 131, 196), (.3, .2, .12, .08), d=.9), 11, .5, room=.4)
for i in range(40): m.put(modal((1500 + 3000*rng.random(), 5200), (.014, .006), d=.06, click=.8), 11.03 + .4*rng.random()**1.6, .14, pan=float(rng.uniform(-.2, .9)), room=.4)
# the lamp crosses, and every stroke it touches says its note again
s = T(1.5); m.put(noise(1.5, 3000, 9000)*np.sin(pi*s/1.5)**2, 12, .06, room=.6); m.put(epiano(36, 1.8), 12, .3, room=.6)
last = {}
for e in sorted((e for e in E if e['kind'] in ('sweep', 'dab', 'slab')), key=lambda e: np.mean([q[0] for q in e['pts']])):
    x = np.mean([q[0] for q in e['pts']]); t = light_t(x); n = int(snap(np.mean([q[1] for q in e['pts']]))[0]) + (12 if e['w'] < 300 else 0)
    if t - last.get(n, -9) < .09: continue
    last[n] = t; m.put(modal((hz(n), hz(n)*2, hz(n)*3.01), (.35, .18, .08), d=1., click=.05), t, .16, pan=pan(x), room=.9)
for i, n in enumerate((36, 48, 55, 62, 64, 67, 71, 74)): m.put(epiano(n, 2.4), 13.5 + i*.012, .28, pan=(i-3.5)*.17, room=.8)
m.put(kick(), 13.5, .75); m.put(pad((60, 64, 67, 74), 2.4, .05, 1500), 13.5, .32, room=.6); m.put(pluck(79, .8), 13.75, .3, room=.7); m.put(pluck(84, .9), 14, .26, room=.8)
m.save(sys.argv[1] if len(sys.argv) > 1 else 'a.wav', fade=.5)
