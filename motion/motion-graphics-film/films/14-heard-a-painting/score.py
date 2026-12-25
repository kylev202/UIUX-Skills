"""The one table both paint.py and audio.py read. A stroke is a note: height is pitch, width is how low it is, wobble is vibrato.
Painting is 3072 x 1728. Points are (x, midi note). 120 BPM, beat = 0.5 s."""
import numpy as np
PW, PH, SEC, FPS = 3072, 1728, 16.0, 60
Y = lambda n: 1650 - (np.asarray(n, float) - 33) * 26
E = []
def add(kind, t, d, pts, w, c, **k): E.append(dict(kind=kind, t=t, d=d, pts=pts, w=w, c=c, id=len(E), **k))
ULTRA, NIGHT, VIO, HOT, CORAL, ORANGE, YEL, TEAL, MINT, WHITE, WINE = '#1f3fe0', '#10143f', '#5b34d6', '#f02f7c', '#ff5a47', '#ff6414', '#ffc928', '#0a8f8a', '#9af0cf', '#fff6ea', '#7c1748'
# long bowed notes: one arc each
add('sweep', 0, 1.9, [(90, 48), (480, 43), (1000, 42), (1480, 47), (1860, 58)], 390, (ULTRA, NIGHT), vib=1)
add('sweep', 2, 1.85, [(1780, 61), (1380, 66), (960, 62), (560, 53), (200, 55)], 270, (HOT, VIO), vib=1)
add('sweep', 4, 1.85, [(-20, 41), (480, 36), (1080, 37), (1480, 42), (1730, 49)], 370, (NIGHT, TEAL), vib=.6)
add('sweep', 6, 1.85, [(1440, 53), (1700, 63), (2080, 71), (2480, 71), (2860, 61)], 270, (TEAL, MINT), vib=1)
add('sweep', 8, .95, [(200, 55), (380, 70), (760, 81), (1230, 78), (1640, 70)], 250, (WINE, HOT), vib=.8)
add('sweep', 9, .92, [(1080, 60), (1370, 74), (1830, 85), (2340, 86), (2760, 79)], 210, (YEL, WHITE), vib=.8)
add('sweep', 10, 1.0, [(60, 40), (850, 42), (1600, 56), (2230, 75), (2830, 93)], 470, (ORANGE, CORAL), vib=0, big=1)
# plucked notes: tapered commas that lean along the arc they sit on
def dabs(t, step, notes, xs, w, cs, l=250, a=(-.7, .7), bend=.9):
    for i, n in enumerate(notes):
        g = a[0] + (a[1]-a[0])*i/(len(notes)-1); p = [(xs[i], n)]
        for k in range(3): q = g + bend*(k/2 - .5)*(1 if i % 2 else -.6); p.append((p[-1][0] + l/3*np.cos(q), p[-1][1] - l/3*np.sin(q)/26))
        add('dab', t + i*step, min(.22, step*.85), p, w, cs[i % len(cs)])
dabs(2, .5, (69, 72, 76, 74), (430, 760, 1100, 1440), 150, [(ORANGE, CORAL), (YEL, ORANGE)], 330)
dabs(4, .25, (72, 76, 79, 81, 84, 81, 79, 76), (520, 680, 860, 1050, 1250, 1450, 1640, 1800), 125, [(YEL, ORANGE), (ORANGE, YEL), (YEL, WHITE)], 270)
dabs(6, .25, (74, 79, 83, 86, 88, 86, 83, 79), (1580, 1720, 1880, 2050, 2230, 2400, 2560, 2690), 120, [(WHITE, HOT), (HOT, CORAL), (HOT, VIO)], 260)
run = [62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88, 88, 86, 84, 81, 79, 76, 74, 72, 69, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88, 91]
dabs(8, .0625, run, [int(1180 + (i*66 if i < 16 else 990 + (i-16)*22)) for i in range(32)], 66, [(MINT, WHITE)]*6 + [(ULTRA, MINT)]*5 + [(WHITE, YEL)]*5, 170, (-1.0, 1.4))
# trills: one brush scrubbing between two notes
for t, x, n, m, c in ((3.0, 330, 61, 68, (WHITE, HOT)), (5.0, 1900, 60, 67, (ULTRA, MINT)), (7.0, 700, 47, 54, (VIO, ULTRA))):
    add('sweep', t, .9, [(x + i*38, (n, m)[i % 2]) for i in range(9)], 105, c, vib=0, trill=1)
# drums: a low hook for each kick, a flick of paint for each snare
for i, (t, x, n) in enumerate(((4, 330, 36), (5, 700, 37), (6, 1050, 41), (7, 1270, 41), (8, 210, 45), (8.5, 620, 43), (9, 980, 40), (9.5, 1230, 43))): add('slab', t, .15, [(x, n + 2), (x + 190, n - .5), (x + 400, n + (0, 2)[i % 2])], 250, ((ULTRA, TEAL), (WINE, NIGHT), (NIGHT, ULTRA))[i % 3])
for i, t in enumerate((4.5, 5.5, 6.5, 7.5, 8.25, 8.75, 9.25, 9.75)): add('spatter', t, 0, [((900, 1700, 2250, 1300, 700, 1640, 1250, 2300)[i], (70, 62, 74, 80, 78, 67, 60, 70)[i])], 0, ((ORANGE,)*2, (YEL,)*2, (NIGHT,)*2, (ULTRA,)*2, (WHITE,)*2, (NIGHT,)*2, (WHITE,)*2, (HOT,)*2)[i])
add('knife', 7.5, .46, [(640, 58), (1050, 60), (1560, 63)], 230, (WHITE, WHITE))                     # no paint on it: it only drags what is there
add('spatter', 11, 0, [(2760, 91)], 0, (ORANGE, ORANGE), big=1)
E.sort(key=lambda e: e['t'])

def spline(P, u):                                         # Catmull-Rom through the points, u in 0..1
    P = np.asarray(P, float); u = np.clip(np.asarray(u, float), 0, 1)*(len(P)-1); i = np.minimum(u.astype(int), len(P)-2); f = (u-i)[..., None]
    a, b, c, d = P[np.maximum(i-1, 0)], P[i], P[i+1], P[np.minimum(i+2, len(P)-1)]
    return .5*(2*b + (c-a)*f + (2*a-5*b+4*c-d)*f*f + (3*b-a-3*c+d)*f**3)
def at(e, s):                                             # (x, midi) of the brush s seconds into its stroke: the sound uses the same numbers
    u = np.clip(np.asarray(s, float)/max(e['d'], 1e-6), 0, 1)
    if e['kind'] in ('dab', 'slab'): u = 1 - (1-u)**2.2
    elif e.get('big'): u = u**1.35
    p = spline(e['pts'], u); v = e.get('vib', 0)
    if v: p[..., 1] += v*.16*np.sin(2*np.pi*5.5*np.asarray(s))*np.clip(np.asarray(s)/.5 - .3, 0, 1)
    return p
SWEEP = (12.0, 13.5)                                      # the light that plays the painting back, left to right
light_x = lambda t: -300 + (t - SWEEP[0])/(SWEEP[1] - SWEEP[0])*(PW + 300)
light_t = lambda x: SWEEP[0] + (x + 300)/(PW + 300)*(SWEEP[1] - SWEEP[0])
