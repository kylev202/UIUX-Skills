"""Wet paint: every bristle carries colour, picks up what it crosses, and leaves relief that is lit.
python3 paint.py <outdir> [--every n] [--part k/n] [--from s --to s]   Parts replay the whole painting but only write their share."""
import sys, os, cv2, numpy as np
from score import *
from PIL import Image, ImageDraw, ImageFont
cv2.setNumThreads(1)
arg = lambda n, d: sys.argv[sys.argv.index('--'+n)+1] if '--'+n in sys.argv else d
out = sys.argv[1]; every = int(arg('every', 1)); k, n = map(int, arg('part', '0/1').split('/')); t0, t1 = float(arg('from', 0)), float(arg('to', SEC)); os.makedirs(out, exist_ok=True)
rgb = lambda c: np.array([int(c[i:i+2], 16) for i in (5, 3, 1)], np.float32)     # BGR for cv2
rs = np.random.RandomState(4)
weave = np.sin(np.arange(PW)*2*np.pi/7)[None]*.5 + np.sin(np.arange(PH)*2*np.pi/7)[:, None]*.5
C = np.full((PH, PW, 3), (203, 188, 244), np.uint8); HT = (weave*.55 + cv2.GaussianBlur(rs.randn(PH, PW), (0, 0), 1.2)*1.2).astype(np.float32); WET = np.zeros((PH, PW), np.uint8)

class Brush:
    def __init__(s, e):
        s.e = e; r = s.r = np.random.RandomState(100 + e['id']); w = e['w']; s.n = max(9, int(w/6.5)); v = np.linspace(-1, 1, s.n)
        s.off = v*w/2 + r.uniform(-2, 2, s.n); a, b = map(rgb, e['c']); m = np.clip(.5 + .75*np.interp(v, np.linspace(-1, 1, 6), r.uniform(-1, 1, 6)) + r.normal(0, .12, s.n), 0, 1)[:, None]
        s.col = a*(1-m) + b*m; s.col = np.clip(s.col*(1 + r.normal(0, .07, (s.n, 1))), 0, 255); s.load = s.col.copy()
        s.h = 5 + 6*r.rand(s.n) + 5*np.abs(v)**6; s.th = r.randint(6, 13, s.n); s.short = e['kind'] in ('dab', 'slab'); s.end = 1 - np.abs(r.normal(0, .13, s.n)) - .06*np.abs(v); s.start = np.abs(r.normal(0, .035, s.n)) + .03*v**2; s.C0 = C.copy(); s.H0 = HT.copy(); s.W0 = WET.copy(); s.A = np.zeros((PH, PW), np.uint8); s.R = s.A.copy(); s.K = s.A.copy(); s.lag = w*.09*(1 - v**2) + r.uniform(-1, 1, s.n)*min(9, w*.05); s.order = r.permutation(s.n); s.half = s.th*(.33 if w < 80 else .55); s.knife = e['kind'] == 'knife'; s.prev = None; s.ang = None; s.s = 0
        if s.knife: s.col = None
    def go(s, to):                                         # paint from the last time to `to` (seconds into the stroke)
        e = s.e; to = min(to, e['d']); a, b = at(e, s.s), at(e, to); L = np.hypot(b[0]-a[0], (b[1]-a[1])*26); steps = max(1, int(L/16)); ts = np.linspace(s.s, to, steps+1)[1:]; s.s = to
        for t in ts:
            u = t/e['d']; p = at(e, t); q = at(e, max(0, t - .02)) if t > .02 else at(e, 0); f = at(e, min(e['d'], t + .012)); dx, dy = f[0]-q[0], -(f[1]-q[1])*26; g = np.arctan2(dy, dx)
            if s.ang is None: s.ang = g
            s.ang += np.arctan2(np.sin(g - s.ang), np.cos(g - s.ang))*(.35 if not e.get('trill') else .12)
            press = min(1, .35 + u*3.2)*(1 - .72*u**2.2) if s.short else 1 if e.get('trill') else min(1, .6 + u*5)*(.86 + .14*np.sin(3 + 6*u + e['id']))*(1 if u < .8 else 1 - .3*(u-.8)/.2); nx, ny = -np.sin(s.ang), np.cos(s.ang); X = p[0] + nx*s.off*press; Yy = Y(p[1]) + ny*s.off*press; lg = 0 if e.get('trill') else s.lag; X = X + np.cos(s.ang)*lg; Yy = Yy + np.sin(s.ang)*lg; P = np.stack([X, Yy], 1)
            xi, yi = np.clip(X, 0, PW-1).astype(int), np.clip(Yy, 0, PH-1).astype(int); under = s.C0[yi, xi].astype(np.float32); wet = s.W0[yi, xi][:, None]/255.
            if s.col is None: s.col = under.copy(); s.load = under.copy()
            s.col += (under - s.col)*(.10 if s.knife else .006 if e.get('big') else .02)*wet + (s.load - s.col)*(0 if s.knife else .02)
            if s.prev is not None:   # C0 and H0 are the painting before this stroke, so it never picks up itself
                x0, y0 = np.maximum(0, np.minimum(P.min(0), s.prev.min(0)) - 16).astype(int); x1, y1 = np.minimum((PW, PH), np.maximum(P.max(0), s.prev.max(0)) + 16).astype(int)
                if x1 > x0 and y1 > y0:
                    # each bristle is a strip with square ends, and relief keeps the highest pass, so the steps leave no seams
                    co = C[y0:y1, x0:x1].copy(); al = np.zeros(co.shape[:2], np.uint8); hh = np.zeros_like(al); kk = np.zeros_like(al); d = P - s.prev; d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-6; nn = np.stack([-d[:, 1], d[:, 0]], 1); a0, b0 = s.prev - d*.6 - (x0, y0), P + d*.6 - (x0, y0)
                    q = lambda i, k: (np.stack([a0[i] - nn[i]*k, a0[i] + nn[i]*k, b0[i] + nn[i]*k, b0[i] - nn[i]*k])*8).astype(np.int32); on = lambda o: [i for i in o if s.start[i] <= u <= s.end[i]]
                    for z, i in enumerate(s.order):
                        if not s.start[i] <= u <= s.end[i]: continue
                        cv2.fillConvexPoly(kk, q(i, s.half[i]), 1 + z*250//s.n, cv2.LINE_8, 3); cv2.fillConvexPoly(co, q(i, s.half[i]), tuple(map(float, s.col[i])), cv2.LINE_AA, 3); cv2.fillConvexPoly(al, q(i, s.half[i]), 255, cv2.LINE_AA, 3)
                    for w, hi in ((1, 5), (.45, 10)):      # low flanks first, then ridges, each from low to high
                        for i in on(np.argsort(s.h)): cv2.fillConvexPoly(hh, q(i, s.half[i]*w), int(s.h[i]*hi), cv2.LINE_AA, 3)
                    sl = np.s_[y0:y1, x0:x1]; top = kk >= s.K[sl]; C[sl][top] = co[top]; np.maximum(s.K[sl], kk, out=s.K[sl]);   # a bristle keeps its layer for the whole stroke, or neighbours leave dashes
                    np.maximum(s.A[sl], al, out=s.A[sl]); np.maximum(s.R[sl], hh, out=s.R[sl]); f = al > 0; af = s.A[sl].astype(np.float32)/255*(.5 if s.knife else 1); new = s.H0[sl]*(1 - af*.8) + s.R[sl].astype(np.float32)/10*af; HT[sl][f] = new[f]; np.maximum(WET[sl], al, out=WET[sl])
            s.prev = P
def spatter(e):
    r = np.random.RandomState(300 + e['id']); x, m = e['pts'][0]; y = Y(m); big = e.get('big'); c = rgb(e['c'][0]); a0 = r.uniform(0, 6.28)
    for i in range(150 if big else 46):
        a = r.uniform(0, 6.28) if big else a0 + r.normal(0, .55); d = abs(r.normal(0, 1))*(520 if big else 330); R = max(2, (30 if big else 17)*np.exp(-d/300)*r.rand()**1.6 + 2); q = (int(x + np.cos(a)*d), int(y + np.sin(a)*d*.8)); ax = (int(R*(1 + d/500)), int(R)); cc = tuple(map(float, np.clip(c*(1 + r.normal(0, .06)), 0, 255)))
        cv2.ellipse(C, q, ax, np.degrees(a), 0, 360, cc, -1, cv2.LINE_AA); cv2.ellipse(HT, q, ax, np.degrees(a), 0, 360, 9., -1); cv2.ellipse(HT, q, (max(1, ax[0]//2), max(1, ax[1]//2)), np.degrees(a), 0, 360, 13., -1); cv2.ellipse(WET, q, ax, np.degrees(a), 0, 360, 255, -1)

CAM = np.array([(0, 1.36, 880, 1290), (2, 1.2, 1130, 1130), (4, 1.02, 1190, 930), (6, .92, 1420, 960), (8, .80, 1500, 900), (9.9, .72, 1540, 880), (11, .625, 1536, 864), (16, .625, 1536, 864)])
def cam(t):
    i = min(len(CAM)-2, np.searchsorted(CAM[:, 0], t, 'right')-1); a, b = CAM[i], CAM[i+1]; T = CAM[:, 0]; m = lambda j: (CAM[min(j+1, len(CAM)-1), 1:] - CAM[max(j-1, 0), 1:])/(T[min(j+1, len(CAM)-1)] - T[max(j-1, 0)]) if 0 < j < len(CAM)-2 else np.zeros(3)
    h = b[0]-a[0]; u = (t-a[0])/h; s, x, y = (2*u**3-3*u*u+1)*a[1:] + (u**3-2*u*u+u)*h*m(i) + (-2*u**3+3*u*u)*b[1:] + (u**3-u*u)*h*m(i+1)
    kick = sum(np.exp(-(t-q)/.07)*np.sin((t-q)*75)*g for q, g in [(e['t'], 7) for e in E if e['kind'] == 'slab'] + [(11, 26)] if 0 <= t-q < .5); s = max(s, .625); hx, hy = 960/s, 540/s
    return s, np.clip(x, hx, PW-hx), np.clip(y + kick, hy, PH-hy) if s > .626 else y + kick
font = ImageFont.truetype(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../image-direction/canvas-design/canvas-fonts/BricolageGrotesque-Bold.ttf'), 104)
word = []
for i, l in enumerate(('You just heard', 'a painting.')): im = Image.new('L', (1920, 1080)); ImageDraw.Draw(im).text((1130, 800 + i*104), l, 255, font); word.append(np.array(im))
gr = np.random.RandomState(9).normal(0, 2.2, (8, 1080, 1920)).astype(np.float32); xs = np.arange(1920, dtype=np.float32)[None]
ss = lambda a, b, x: (lambda u: u*u*(3-2*u))(np.clip((x-a)/(b-a), 0, 1))
def shade(t):
    s, cx, cy = cam(t); M = np.float32([[s, 0, 960-cx*s], [0, s, 540-cy*s]]); fl = cv2.INTER_LINEAR; src, hs = (C, HT)
    c = cv2.warpAffine(src, M, (1920, 1080), flags=fl, borderMode=cv2.BORDER_REPLICATE).astype(np.float32); h = cv2.warpAffine(hs, M, (1920, 1080), flags=fl, borderMode=cv2.BORDER_REPLICATE); h = cv2.GaussianBlur(h, (0, 0), .8)
    gx = cv2.Sobel(h, cv2.CV_32F, 1, 0, ksize=3)/8*s; gy = cv2.Sobel(h, cv2.CV_32F, 0, 1, ksize=3)/8*s; d = gx*.75 + gy*.66           # light from the upper left
    lit = np.clip(1 + d*.17, .55, 1.5); spec = np.clip(d*.42 - .55, 0, 1)**2*70; img = c*lit[..., None] + spec[..., None]
    dark = ss(11.4, 11.95, t)*(1 - ss(13.42, 13.6, t))
    if dark > 0:                                           # lights down; a low lamp crosses and every ridge answers
        X = (light_x(t) - cx)*s + 960; band = np.exp(-((xs - X)/300)**2); side = np.tanh((xs - X)/60); r = gx*side*-1; room = np.float32([.30, .22, .20]); lamp = c*np.clip(.98 + r*.55, .1, 1.9)[..., None]*np.float32([.86, .98, 1.1]) + (np.clip(np.abs(gx)*.7 - .8, 0, 1.3)**2*110)[..., None]
        img = img*(1-dark) + dark*(c*np.clip(1 + d*.1, .6, 1.4)[..., None]*room*.8 + lamp*band[..., None])
    for i, m in enumerate(word):
        q = 13.5 + i*.25; u = 1 - 2**(-10*np.clip((t-q)/.45, 0, 1)) if t > q else 0
        if u: o = int(round(100*(1-u))); w = np.zeros_like(m); w[o:] = m[:1080-o]; w[:800+i*104] = 0; w[808+i*104+116:] = 0; a = (w/255.)[..., None]; img = img*(1-a) + a*np.float32([63, 20, 16])
    return np.clip(img + gr[int(t*24) % 8][..., None], 0, 255).astype(np.uint8)
live, todo = [], list(E); N = int(SEC*FPS); want = [f for f in range(int(t0*FPS), int(t1*FPS), every)]; mine = set(want[len(want)*k//n: len(want)*(k+1)//n])
for f in range(max(mine)+1):
    t = (f+1)/FPS if f/FPS < 11 else f/FPS                  # the brush touches in the frame the note starts
    while todo and todo[0]['t'] <= f/FPS + 1e-6: e = todo.pop(0); spatter(e) if e['kind'] == 'spatter' else live.append(Brush(e))
    for b in live: b.go(t - b.e['t'])
    live = [b for b in live if b.s < b.e['d'] - 1e-9]
    if f in mine: cv2.imwrite(f'{out}/{want.index(f):04d}.jpg', shade(f/FPS), [cv2.IMWRITE_JPEG_QUALITY, 96])
