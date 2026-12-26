#!/usr/bin/env python3
"""Turn a video into files an agent can read:  read_film.py film.mp4 out_folder [--note "one line about it"] [--height 720] [--crf 27] [--no-copy]
  watch.webp  a grid of timed frames, with the sound of that stretch drawn under each row (height is pitch, brightness is loudness, ticks are hits)
  watch.md    length, cuts, hits, and for every stretch the main colours, how much moves, how loud it is
  film.mp4    a small copy that plays
Needs ffmpeg, numpy, opencv-python-headless, pillow, scipy."""
import argparse, json, os, subprocess, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
from scipy.signal import stft
a = argparse.ArgumentParser(); a.add_argument('film'); a.add_argument('out'); a.add_argument('--note', default=''); a.add_argument('--height', type=int, default=720); a.add_argument('--crf', type=int, default=27); a.add_argument('--no-copy', action='store_true'); a = a.parse_args()
os.makedirs(a.out, exist_ok=True); sh = lambda *c: subprocess.run(c, capture_output=True, check=True).stdout
p = json.loads(sh('ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', a.film)); v = next(s for s in p['streams'] if s['codec_type'] == 'video'); n, d = map(int, v['r_frame_rate'].split('/')); fps = n / d; dur = float(p['format']['duration']); sound = any(s['codec_type'] == 'audio' for s in p['streams'])
TW, TH = 160, 90; F = np.frombuffer(sh('ffmpeg', '-v', 'error', '-i', a.film, '-vf', f'scale={TW}:{TH}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'), 'u1').reshape(-1, TH, TW, 3); N = len(F)
g = F.astype('f4').mean(3); diff = np.r_[0, np.abs(np.diff(g, axis=0)).mean((1, 2))]
hist = np.stack([np.concatenate([np.histogram(f[..., c], 12, (0, 256))[0] for c in range(3)]) for f in F]).astype('f4') / (TW * TH)
hd = np.r_[0, np.abs(np.diff(hist, axis=0)).sum(1) / 6]; med = np.array([np.median(diff[max(0, i - 8):i + 9]) for i in range(N)])
cuts = [i / fps for i in range(1, N) if diff[i] > 14 and diff[i] > 5 * med[i] + 4 and hd[i] > .12]                                   # a cut: one frame changes far more than its neighbours
cuts = [c for i, c in enumerate(cuts) if not i or c - cuts[i - 1] > .1]
hits = []; x = None
if sound:
    R = 24000; x = np.frombuffer(sh('ffmpeg', '-v', 'error', '-i', a.film, '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'), 'f4'); H = 120; fr, _, Z = stft(x, R, nperseg=1024, noverlap=1024 - H); Z = np.abs(Z); L = np.log1p(200 * Z); flux = np.r_[0, np.maximum(0, np.diff(L, axis=1)).sum(0)]
    env = np.convolve(flux, np.ones(5) / 5, 'same'); th = np.array([np.median(env[max(0, i - 60):i + 60]) for i in range(len(env))]); w = 16
    hits = [i * H / R for i in range(w, len(env) - w) if env[i] == env[i - w:i + w + 1].max() and env[i] > 2.2 * th[i] + .10 * env.max()]
    band = np.geomspace(50, 11000, 65); S = np.stack([Z[(fr >= lo) & (fr < max(hi, lo + 24))].max(0, initial=0) for lo, hi in zip(band[:-1], band[1:])]); S = np.clip((20 * np.log10(S / (S.max() + 1e-9) + 1e-5) + 62) / 62, 0, 1)
def main_colours(im, k=5):
    q = cv2.resize(im, (64, 36), interpolation=cv2.INTER_AREA).reshape(-1, 3).astype('f4'); cv2.setRNGSeed(1); _, l, c = cv2.kmeans(q, k, None, (3, 20, 1.), 2, cv2.KMEANS_PP_CENTERS); s = np.bincount(l.ravel(), minlength=k) / len(q); out = []
    for i in np.argsort(-s):
        if s[i] > .03 and all(np.abs(c[i] - c[j]).sum() > 40 for j in out): out.append(i)
    return ' '.join('#%02x%02x%02x %d%%' % (*c[i].astype(int), round(s[i] * 100)) for i in out)
# ---- the picture
COLS = 6; step = next(s for s in (.125, .2, .25, .5, 1, 2, 5, 10) if dur / s <= 42); T = np.arange(0, dur - .5 / fps, step); rows = int(np.ceil(len(T) / COLS)); CW = 320; CH = round(CW * int(v['height']) / int(v['width'])); SH = 64 if sound else 0; PAD = 6; HEAD = 22
try: font = ImageFont.truetype(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../image-direction/canvas-design/canvas-fonts/BricolageGrotesque-Bold.ttf'), 16)
except OSError: font = ImageFont.load_default(16)
B = np.frombuffer(sh('ffmpeg', '-v', 'error', '-i', a.film, '-vf', "select='" + '+'.join(f'eq(n,{min(N - 1, round(t * fps))})' for t in T) + f"',scale={CW}:{CH}", '-fps_mode', 'vfr', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'), 'u1').reshape(-1, CH, CW, 3)
RH = HEAD + CH + SH + PAD; im = Image.new('RGB', (COLS * (CW + 2), rows * RH), (24, 24, 28)); dr = ImageDraw.Draw(im)
for i, t in enumerate(T[:len(B)]):
    X, Y = i % COLS * (CW + 2), i // COLS * RH; im.paste(Image.fromarray(B[i]), (X, Y + HEAD)); cut = [c for c in cuts if t <= c < t + step]; dr.text((X + 5, Y + 1), f'{t:.2f}s' + (f'   cut {cut[0]:.2f}' if cut else ''), font=font, fill=(255, 190, 90) if cut else (230, 230, 230))
    if sound:
        k = np.clip(((t + np.arange(CW) / CW * step) * R / H).astype(int), 0, S.shape[1] - 1); q = S[::-1][:, k]; im.paste(Image.fromarray((np.stack([q ** .8, q ** 1.5 * .85, .25 + q * .3], 2) * 255 * (((t + np.arange(CW) / CW * step) < dur)[None, :, None])).astype('u1')), (X, Y + HEAD + CH))
        for h in hits:
            if t <= h < t + step: xh = X + int((h - t) / step * CW); dr.line([(xh, Y + HEAD + CH), (xh, Y + HEAD + CH + 11)], fill=(255, 255, 255), width=2)
im.save(f'{a.out}/watch.webp', quality=78, method=6)
# ---- the words
rms = lambda s, e: 20 * np.log10(np.sqrt((x[int(s * R):max(int(s * R) + 1, int(e * R))] ** 2).mean()) + 1e-6)
span = max(.5, step); rowsmd = []
for s in np.arange(0, dur - .05, span):
    i0, i1 = int(s * fps), min(N, int((s + span) * fps)); mv = np.median(diff[i0:i1]) if i1 > i0 else 0
    rowsmd.append(f"| {s:.1f} | {main_colours(F[min(N - 1, (i0 + i1) // 2)])} | {'still' if mv < .25 else 'slow' if mv < 1.5 else 'moving' if mv < 5 else 'fast'} ({mv:.1f}) | {f'{rms(s, min(dur, s + span)):.0f} dB' if sound else 'none'} | {' '.join(f'{h:.2f}' for h in hits if s <= h < s + span)} |")
tl = lambda l: ', '.join(f'{t:.2f}' for t in l) or 'none found'
open(f'{a.out}/watch.md', 'w').write(f"""# {os.path.basename(os.path.normpath(os.path.dirname(os.path.abspath(a.out)) if os.path.basename(os.path.normpath(a.out)) == 'watch' else a.out))}

{a.note + chr(10) + chr(10) if a.note else ''}Look at `watch.webp` first: frames every {step:g} s, read left to right, with their sound underneath.{'' if a.no_copy else ' `film.mp4` is a small copy that plays.'}

- Copy measured here: {v['width']}x{v['height']}, {fps:g} fps, {dur:.2f} s, {'with sound' if sound else 'silent'}
- Sudden changes (cuts, flashes, very fast moves; marked "cut" on the picture): {tl(cuts)}
- Sound hits: {tl(hits) if sound else 'silent'}

| From (s) | Main colours, by area | Movement | Loudness | Hits |
|---|---|---|---|---|
""" + '\n'.join(rowsmd) + '\n\nMeasured by `kit/read_film.py`. Movement is the middle value of the change in brightness between frames (0 to 255). Hits are sudden rises in the sound, so soft or bowed notes can be missed.\n')
if not a.no_copy: sh('ffmpeg', '-v', 'error', '-y', '-i', a.film, '-vf', f"scale=-2:'min({a.height},ih)':flags=lanczos,format=yuv420p", '-c:v', 'libx264', '-preset', 'slow', '-crf', str(a.crf), *(['-c:a', 'aac', '-b:a', '128k'] if sound else []), '-movflags', '+faststart', f'{a.out}/film.mp4.tmp.mp4')
if not a.no_copy: os.replace(f'{a.out}/film.mp4.tmp.mp4', f'{a.out}/film.mp4')
print(a.out, f'{dur:.1f}s cuts {len(cuts)} hits {len(hits)}', {f: f'{os.path.getsize(os.path.join(a.out, f)) / 1e6:.2f} MB' for f in ('film.mp4', 'watch.webp', 'watch.md') if os.path.exists(os.path.join(a.out, f))})
