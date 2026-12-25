"""Sound for You never looked away, abstract version.   python3 audio.py out.wav
Every shape has a voice and every arrival is on the 120 BPM grid (beat = 0.5 s). Times are film.js's."""
import sys, os, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'kit'))
from sound import *
m = Mix(14.0, tail=3); pi = np.pi
PENTA = [45, 48, 50, 52, 55, 57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88, 91]
def glide(f, amp, vib=0): t = T(len(f)/R); return np.sin(2*pi*np.cumsum(f)/R + vib*np.sin(2*pi*6*t))*amp
def thud(f=62, d=.5): return modal((f, f*1.52, f*2.1, f*3.3), (.16, .1, .06, .03), d=d, click=.5)
def clap(): t = T(.22); return noise(.22, 700, 7000)*(np.exp(-t/.045) + .6*np.exp(-np.abs(t-.012)/.004))
def rubber(f0, f1, d=.22): t = T(d); return glide(f0 + (f1-f0)*(t/d)**.5, env(t, .004, .1))
# rest: a low held note and the dot rocking on the mass
m.put(pad((33, 45, 52), 3.0, .5, 700), 0, .5, room=.4); m.put(epiano(69, 1.), 0.02, .2, pan=-.2, room=.7)
m.put(whoosh(.5, .9, 120, 1800), .52, .55, pan=-.4)
# climb: a tick every sixteenth, each a step higher and louder, while the masses push on the beat
for i in range(17):
    t = 1 + i/8; g = .16 + .018*i; n = PENTA[2+i]
    m.put(modal((hz(n+12), hz(n+12)*2.76), (.05, .02), d=.2, click=.5), t, g, pan=-.5+i*.03, room=.25); m.put(pluck(n, .35), t, g*.9, pan=-.5+i*.03, room=.3)
for t, g in ((1, 1.), (1.5, .55), (2, .95), (2.5, .6)): m.put(kick(1.1), t, g*.8); m.put(bass(33, .32), t, g*.45)
for t in (1, 2): m.put(thud(70), t, .4); m.put(pad((57, 60, 64), .9, .02, 1500), t, .32, room=.4)
t = T(.9); m.put(noise(.9, 1500, 9000)*(t/.9)**3, 2.1, .16, room=.3)
# the bar lands, everything stops, the dot wobbles
m.put(whoosh(.2, .92, 400, 9000), 2.81, .35, pan=.1); m.put(kick(1.3), 3, .95); m.put(modal((196, 311, 523, 830, 1390), (.3, .2, .12, .07, .04), d=.9, click=1.), 3, .42, room=.5)
for k in (3.12, 3.24, 3.36): m.put(modal((1250, 2900), (.02, .01), d=.08, click=.3), k, .08, room=.5)
# drop: tear, twelve strings, a falling tone
m.put(kick(1.2), 3.5, .85); m.put(noise(.3, 900, 12000)*np.exp(-T(.3)/.06), 3.5, .5, pan=-.1, room=.25)
for i in range(12): m.put(pluck(PENTA[18-i], .5), 3.5 + i*.0417, .2, pan=-.2+i*.07, room=.4)
u = T(.5)/.5; m.put(glide(900 - 640*u**2, .5*np.minimum(1, u*30)), 3.5, .2, room=.3)
m.put(modal((1319, 2637, 3951), (.3, .15, .08), d=.9, click=.2), 3.75, .16, pan=.6, room=.8)
# thrown: the bar kicks, the tone follows the dot's height
m.put(kick(1.3), 4, .95); m.put(thud(110, .4), 4, .6, pan=.3); m.put(clap(), 4, .3, pan=.3)
u = T(1.); y = 886 - 2346*u + 1949*u*u; m.put(glide(260*2**((886-y)/420), np.minimum(1, u/.02)*np.clip((1-u)/.03, 0, 1), .15), 4, .13, pan=.4, room=.6)
m.put(whoosh(.55, .5, 200, 6000), 4.02, .4); m.put(whoosh(.3, .93, 150, 5000), 4.72, .5)
# caught: two masses clap shut, then squeeze
m.put(clap(), 5, .8, room=.3); m.put(kick(1.4), 5, 1.); m.put(thud(55), 5, .6)
for i, t in enumerate((5.25, 5.5, 5.75)): m.put(rubber(150+40*i, 260+90*i), t, .5, pan=.4-.2*i); m.put(bass(45+[0, 3, 7][i], .2), t, .4); m.put(modal((hz(PENTA[8+2*i]+12),), (.06,), d=.2, click=.4), t, .25, pan=.4-.2*i, room=.4)
# spin: full band; each tick sounds as the dot passes it
m.put(rubber(180, 900, .14), 6, .6); m.put(modal((880, 1320, 2640), (.3, .2, .1), d=.9, click=.3), 6, .25, room=.6)
for i in range(48):
    q = 6 + (i/48/.75)**(1/1.4); a = -pi/2 + i/48*2*pi; b = i % 4 == 0
    m.put(modal((hz(PENTA[int(12 - 5*np.sin(a))]+12), 5200), (.05 if b else .018, .01), d=.15, click=.6), q, .3 if b else .1, pan=.6*np.cos(a), room=.25)
for t in np.arange(5, 8.01, .5): m.put(kick(1.1), t, .75)
for t in np.arange(5.5, 8.5, 1.): m.put(clap(), t, .32, room=.3)
for t in np.arange(6, 8.4, .125): m.put(noise(.05, 7000, 15000)*np.exp(-T(.05)/.014), t, .16 if (t*8) % 4 == 2 else .07, pan=.25)
for t, n, c in ((6, 41, (57, 60, 64)), (6.5, 41, (57, 60, 64)), (7, 43, (59, 62, 67)), (7.5, 43, (59, 62, 67)), (8, 45, (60, 64, 69))):
    for k in (0, .25, .375): m.put(bass(n, .16), t+k, .42)
    m.put(pad(c, .5, .01, 2600), t, .34, room=.35)
for t, p, n in ((6.5, .7, 81), (7, -.7, 76)): m.put(noise(.2, 2000, 12000)*np.exp(-T(.2)/.05), t, .4, pan=p); m.put(pluck(n, .5), t, .35, pan=p, room=.5)
m.put(rubber(320, 90, .25), 7.5, .6)
u = T(.5)/.5; m.put(glide(180*2**(3.2*u**1.6), u**1.6), 8, .22, room=.3); m.put(whoosh(.5, .98, 300, 11000), 8, .6)
m.put(kick(1.5), 8.5, 1., room=.1); m.put(thud(48, .4), 8.5, .6, room=.05)
# half a second of dark, then the eye
m.put(whoosh(.55, .35, 250, 7000), 8.98, .5); m.put(rubber(80, 240, .45), 9, .4)
m.put(kick(1.1), 9.5, .7)
for i, n in enumerate((57, 64, 69, 72, 76, 83)): m.put(epiano(n, 1.6), 9.5 + i*.012, .26, pan=(i-2.5)*.2, room=.7)
for i in range(9): m.put(modal((hz(PENTA[8+i]+12), hz(PENTA[8+i]+12)*2.7), (.04, .02), d=.15), 9.5 + i*.0278, .14, pan=(-1)**i*.5, room=.4)
m.put(clap(), 10, .5, room=.3); m.put(kick(1.2), 10, .85); m.put(thud(82), 10, .45, pan=-.6)
for p, n in ((-.7, 76), (.7, 81)): m.put(pluck(n, .6), 10, .35, pan=p, room=.5)
for i in range(11): m.put(pluck(PENTA[8+i], .4), 10 + i*.0227, .13, pan=.5, room=.5)
# the eye looks: a small slide each way, panned; the words land on 11
m.put(rubber(420, 760, .16), 10.44, .26, pan=.6, room=.3); m.put(rubber(760, 380, .2), 10.92, .22, pan=-.1, room=.3); m.put(rubber(380, 620, .16), 11.86, .24, room=.3)
for t in np.arange(10.5, 12.1, .5): m.put(kick(), t, .5)
for t in (10.5, 11.5): m.put(clap(), t, .2, room=.35)
for t, n, c in ((10, 41, (57, 60, 64, 67)), (11, 43, (59, 62, 67, 69))):
    m.put(pad(c, 1., .02, 2000), t, .4, room=.5)
    for k in (0, .375, .75): m.put(bass(n, .28), t+k, .36)
for t, n in ((11, 79), (11.25, 76), (11.5, 74), (11.75, 72)): m.put(epiano(n, .7), t, .26, room=.6)
m.put(noise(.1, 500, 2500)*np.exp(-T(.1)/.02), 12.28, .45); m.put(modal((520, 1240), (.05, .03), d=.2), 12.5, .25)
for i, n in enumerate((33, 45, 57, 60, 64, 67, 71, 76)): m.put(epiano(n, 2.4), 12.5 + i*.015, .27, pan=(i-3.5)*.16, room=.8)
m.put(kick(), 12.5, .75); m.put(bass(33, 1.2), 12.5, .3); m.put(pad((57, 60, 64, 71), 1.5, .03, 1500), 12.5, .35, room=.6)
m.save(sys.argv[1] if len(sys.argv) > 1 else 'a.wav', fade=.4)
