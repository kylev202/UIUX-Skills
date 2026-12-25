"""Sound for You never looked away.   python3 audio.py out.wav
The melody is the dot: its height picks the note, its left-right place sets the pan. At the end the whole tune
is replayed in 1.25 s while the path is drawn. Times are the film's (120 BPM, beat = 0.5 s)."""
import sys, os, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'kit'))
from sound import *
m = Mix(14.0, tail=3)
A0 = np.arcsin(650/791.3)
def bez(u): v = 1-u; return [sum(c*w for c, w in zip(q, (v**3, 3*v*v*u, 3*v*u*u, u**3))) for q in ((310, 470, 700, 960), (540, 372, 325, 325))]
def dot(t):                                               # same path as film.js
    if t < 1: return 310, 540
    if t < 4: x = 310 + 1300*(t-1)/3; return x, 540 - 340*(1 - ((x-960)/650)**2)
    if t < 6: a = A0*np.cos((t-4)/2*np.pi); return 960 + 791.3*np.sin(a), 88.7 + 791.3*np.cos(a)
    if t < 7: u = t-6; return bez(u*u + (u-u*u)*.45)
    if t < 9: a = -np.pi/2 + (t-7)*np.pi; return 960 + 215*np.cos(a), 540 + 215*np.sin(a)
    if t < 10: u = t-9; a = -np.pi/2 + 2*np.pi*(.5*u + 1.5*u*u); r = 215*(1-u**1.6); return 960 + r*np.cos(a), 540 + r*np.sin(a)
    return 960, 540
SCALE = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84]   # A minor pentatonic
def note(t): x, y = dot(t); return SCALE[int(np.clip(round((880-y)/680*(len(SCALE)-1)), 0, len(SCALE)-1))], (x-960)/800
tune = [(1 + i*.25, *note(1 + i*.25 + 1e-6)) for i in range(36)]
for i, (t, n, p) in enumerate(tune):                      # the dot sings in eighths
    m.put(pluck(n, .7), t, .34 if i % 2 == 0 else .25, pan=p*.8, room=.35)
    if i % 4 == 0: m.put(epiano(n-12, .9), t, .12, pan=-p*.4, room=.4)
# band: grows by one part per scene, so every cut adds something
for i in range(18):                                       # kick from the throw until the slam
    m.put(kick(), 1 + i*.5, .62)
for t in np.arange(2, 10, .5): m.put(noise(.09, 6000, 15000)*np.exp(-T(.09)/.02), t+.25, .13, pan=.25)
for t in np.arange(3, 10, 1.): m.put(noise(.2, 900, 7000)*np.exp(-T(.2)/.05), t+.5, .26, room=.4)
for t, n in ((2, 45), (3, 41), (4, 45), (5, 45), (6, 41), (7, 48), (8, 43), (9, 40)):
    for k in (0, .375, .75): m.put(bass(n, .3), t+k, .34)
for t, d, c in ((2, 1, (57, 60, 64)), (3, 1, (53, 57, 60)), (4, 2, (57, 60, 64)), (6, 1, (53, 57, 60)), (7, 1, (55, 60, 64)), (8, 1, (55, 59, 62)), (9, 1, (52, 56, 59))):
    m.put(pad(c, d, .06, 1900), t, .3, room=.3)
# what each scene sounds like
bark = lambda f, d: np.sin(2*np.pi*np.cumsum(f*(1 + .35*np.sin(np.pi*T(d)/d)))/R + 2.2*np.sin(2*np.pi*f*.5*T(d)))*np.sin(np.pi*T(d)/d)**.6
m.put(bark(310, .13), .30, .2, pan=-.7); m.put(bark(390, .16), 1.12, .24, pan=-.7)
m.put(filt(rng.normal(0, 1, int(2.1*R)), 700)*np.sin(np.pi*T(2.1)/2.1), 0, .35, room=.1)             # sea
m.put(whoosh(.5, .45), .78, .34, pan=-.6)
for i in range(5): m.put(modal((3100+i*160, 4700), (.03, .02), d=.12, click=0), 2.2 + i*.11, .07, pan=-.5+i*.1, room=.5)   # birds
m.put(whoosh(.3, .65), 2.80, .22, pan=.2)                                                            # iris
m.put(noise(.42, 1800, 9000)*env(T(.42), .02, .1), 3.93, .55, pan=.75, room=.25)                     # net
for k in range(4): m.put(modal((1850, 3300, 5200) if k % 2 == 0 else (1500, 2700, 4300), (.03, .02, .012), d=.2), 4 + k*.5, .5, pan=.6-k*.4)   # clock
m.put(whoosh(.36, .56), 5.70, .5, pan=-.3)                                                           # whip, fastest at 5.9
for i in range(16): m.put(modal((900, 2100), (.02, .012), d=.1, click=.8), 6 + i/16, .2, pan=-.8+i*.05)   # coaster chain
for t in rng.uniform(7, 8, 46): m.put(noise(.006, 2000, 12000), t, float(rng.uniform(.05, .2)), pan=float(rng.uniform(-.6, .6)))   # vinyl
m.put(whoosh(.36, .5, 200, 5000), 7.72, .42)                                                         # dive, fastest at 7.9
for i in range(5): m.put(modal((2093*2**(i*2/12), 4186*2**(i*2/12)), (.25, .1), d=.7, click=0), 8 + i*.19, .06, pan=-.7+i*.35, room=.9)   # stars
t = T(1.); m.put(np.sin(2*np.pi*np.cumsum(140*2**(2.6*t**1.6))/R)*t**1.5*(1 + .5*np.sin(2*np.pi*np.cumsum(4+18*t)/R)), 9, .2, room=.3); m.put(whoosh(1., .985, 300, 11000), 9, .5)   # drain
# slam, a quarter second of nothing, then the tune again as the line draws itself
m.put(kick(1.3), 10, 1., room=.12); m.put(modal((55, 82.5, 110, 165), (.13, .1, .08, .05), d=.4), 10, .5, room=.05)
for ts, n, p in tune:                                     # invert the drawing's ease so note and pen meet
    u = ts/10; lo = .5 - np.sin(np.arcsin(1 - 2*u)/3)
    m.put(pluck(n+12, .5), 10.25 + 1.25*lo, .24, pan=p*.8, room=.5)
m.put(modal((880, 1760, 2640), (.35, .2, .1), d=1.2, click=0), 11.5, .22, room=.8); m.put(kick(), 11.5, .55)
m.put(noise(.1, 500, 2500)*np.exp(-T(.1)/.02), 12.1, .4); m.put(modal((520, 1240), (.05, .03), d=.2), 12.36, .3)   # blink: shut, open
for i, n in enumerate((45, 57, 64, 67, 72, 76)): m.put(epiano(n, 1.6), 12.5 + i*.018, .3, pan=(i-2.5)*.22, room=.7)
m.put(kick(), 12.5, .7); m.put(bass(33, 1.2), 12.5, .3); m.put(pad((57, 60, 64, 67), 1.5, .05, 1600), 12.5, .3, room=.6)
m.save(sys.argv[1] if len(sys.argv) > 1 else 'a.wav', fade=.35)
