#!/usr/bin/env python3
"""Check a finished film:  check.py film.mp4 [--hits 1.0,1.5,2.0] [--sheet sheet.png]
Reports size, fps, frames, length, loudness and peak. For each planned hit it finds the nearest sudden rise in the sound,
and it writes a contact sheet to look at. A swoosh or loud music close to the hit can pull the reading tens of ms away: render that sound alone to be sure,
and otherwise call the hit unmeasured, not exact."""
import argparse, json, re, subprocess, numpy as np
a = argparse.ArgumentParser(); a.add_argument('film'); a.add_argument('--hits', default=''); a.add_argument('--sheet'); a = a.parse_args()
sh = lambda *c: subprocess.run(c, capture_output=True, check=True)
p = json.loads(sh('ffprobe', '-v', 'error', '-count_frames', '-show_streams', '-show_format', '-of', 'json', a.film).stdout); v = next(s for s in p['streams'] if s['codec_type'] == 'video')
n, d = map(int, v['r_frame_rate'].split('/')); fps = n / d
print(f"{v['width']}x{v['height']}  {fps:g} fps  {v['nb_read_frames']} frames  {float(p['format']['duration']):.3f} s  {int(p['format']['size'])/1e6:.1f} MB")
if any(s['codec_type'] == 'audio' for s in p['streams']):
    e = sh('ffmpeg', '-hide_banner', '-nostats', '-i', a.film, '-af', 'ebur128=peak=true', '-f', 'null', '-').stderr.decode().split('Summary:')[-1]
    print('loudness', re.search(r'I:\s+(-?[\d.]+)', e)[1], 'LUFS (aim -14)   peak', re.search(r'Peak:\s+(-?[\d.]+)', e)[1], 'dBTP (keep below -1)')
    x = np.frombuffer(sh('ffmpeg', '-v', 'error', '-i', a.film, '-ac', '1', '-ar', '48000', '-f', 'f32le', '-').stdout, 'f4').astype('f8'); h = 48
    x = np.diff(x, prepend=0); r = np.log(np.sqrt((x[:len(x)//h*h].reshape(-1, h)**2).mean(1)) + 1e-4); k = 4; rise = np.zeros(len(r))   # 1 ms steps
    c = np.cumsum(np.r_[0, r]); i = np.arange(k, len(r) - k); rise[i] = (c[i+k] - c[i])/k - (c[i] - c[i-k])/k
    for t in filter(None, a.hits.split(',')):
        t = float(t); lo = max(0, int(t*1000) - 50); w = rise[lo:int(t*1000) + 51]
        if len(w): j = int(w.argmax()); print(f'hit {t:.3f}s  sound {lo + j - t*1000:+.0f} ms  ' + ('' if w[j] > .7 else '(weak)'))
if a.sheet: sh('ffmpeg', '-v', 'error', '-y', '-i', a.film, '-vf', f"select='not(mod(n,{max(1, round(fps/6))}))',scale=384:-2,tile=5x6", '-fps_mode', 'vfr', '-frames:v', '1', a.sheet); print('sheet', a.sheet)
