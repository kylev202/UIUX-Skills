"""Synthesised sound for short films. numpy + scipy only, no samples, so nothing to license.
    from sound import Mix, modal, kick, bass, pluck, epiano, pad, noise, whoosh
    m = Mix(5.0); m.put(kick(), 1.0, .8); m.put(modal((980,2350,4100),(.07,.04,.02)), 1.5, .4, pan=-.3, room=.4); m.save('a.wav')
Times are seconds. Take them from the same constants the picture uses."""
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
R = 48000
rng = np.random.default_rng(5)
T = lambda d: np.arange(int(d * R)) / R
hz = lambda midi: 440 * 2 ** ((midi - 69) / 12)
env = lambda t, attack, decay: np.minimum(1, t / attack) * np.exp(-t / decay)
def filt(x, f, kind='low', order=2): return sosfilt(butter(order, np.array(f) / (R / 2), kind, output='sos'), x)
def noise(d, lo, hi): return filt(rng.normal(0, 1, int(d * R)), [lo, hi], 'band')
def modal(freqs, decays, gains=None, d=.6, click=.3):
    """A struck object: a few ringing modes plus a tiny noise click. Small = high and short, heavy = low and long."""
    t = T(d); gains = gains or [1 / (i + 1) for i in range(len(freqs))]
    return sum(g * np.sin(2*np.pi*f*t + i) * np.exp(-t/q) for i, (f, q, g) in enumerate(zip(freqs, decays, gains))) + click * noise(d, 1500, 14000) * np.exp(-t/.0025)
def kick(g=1.): t = T(.4); return g * np.sin(2*np.pi*(46*t + 3.4*(1 - np.exp(-t/.03)))) * env(t, .001, .13)
def bass(midi, d=.4): t = T(d); x = sum(np.sin(2*np.pi*hz(midi)*k*t)/k for k in range(1, 7)); return filt(np.tanh(1.2*x), 520) * np.minimum(1, t/.005) * np.clip((d-t)/.03, 0, 1)
def pluck(midi, d=.5): t = T(d); f = hz(midi); return sum(np.sin(2*np.pi*f*k*t) * np.exp(-t*(5+3.5*k))/k for k in range(1, 8)) * np.minimum(1, t/.0015)
def epiano(midi, d=.7): t = T(d); f = hz(midi); return (np.sin(2*np.pi*f*t + 1.6*np.exp(-t*9)*np.sin(2*np.pi*f*t)) + .25*np.sin(2*np.pi*f*7*t)*np.exp(-t*30)) * env(t, .002, d*.38)
def pad(midis, d, attack=.2, cut=2600):
    t = T(d); x = sum(2*((hz(m)*(1+s)*t + s*77 + .3) % 1) - 1 for m in midis for s in (-.005, 0, .005))
    return filt(x/len(midis)/3, cut) * np.minimum(1, t/attack) * np.clip((d-t)/.15, 0, 1)
def whoosh(d, peak=.7, lo=300, hi=9000):
    """Air for a move. peak is where in the move it is fastest (0..1): start it early so the peak meets the fastest frame."""
    u = T(d)/d; return noise(d, lo, hi) * np.where(u < peak, (u/peak)**2, np.clip((1-u)/(1-peak), 0, 1)**1.5)
class Mix:
    def __init__(s, seconds, tail=2): s.n = int(seconds*R); s.dry = np.zeros((s.n + tail*R, 2)); s.wet = np.zeros_like(s.dry)
    def put(s, x, t, gain=1., pan=0., room=.15):
        i = max(0, int(round(t*R))); x = np.asarray(x)[:len(s.dry)-i]; y = np.stack([x*np.sqrt((1-pan)/2), x*np.sqrt((1+pan)/2)], 1)*gain
        s.dry[i:i+len(y)] += y; s.wet[i:i+len(y)] += y*room
    def save(s, path, room=.75, fade=.12, peak=.89):
        t = T(1.3); ir = np.stack([filt(rng.normal(0, 1, len(t)), 6500)*np.exp(-t/.28) for _ in (0, 1)], 1); ir /= np.sqrt((ir**2).sum(0))
        x = s.dry + room*np.stack([fftconvolve(s.wet[:, c], ir[:, c])[:len(s.dry)] for c in (0, 1)], 1); x = np.tanh(x[:s.n]*.95)
        k = int(fade*R); x[-k:] *= np.linspace(1, 0, k)[:, None]; wavfile.write(path, R, (x/np.abs(x).max()*peak*32767).astype('i2'))
