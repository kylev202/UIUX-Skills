// Every sound is made here, live. Nothing plays until the reader asks.
export function createSound() {
  let ac, out, beds = [], at = -1, on = false, paper, pf, timer; const lift = [0, 0, 0, 0, 0];
  const noise = (s = 2) => { const b = ac.createBuffer(1, ac.sampleRate * s, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };
  const loop = (buf, type, f, q, to, gain) => { const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = gain; s.connect(fl).connect(g).connect(to); s.start(); return { g, fl }; };
  const tone = (f, t, d, v, type, to, bend = 1) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * bend, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + Math.min(0.03, d / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(to); o.start(t); o.stop(t + d + 0.05); return o; };
  const puff = (t, d, v, f, to, type = 'bandpass', q = 0.8) => { const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + d * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(fl).connect(g).connect(to); s.start(t, Math.random()); s.stop(t + d + 0.05); };
  const VOL = [2, 0.85, 0.65, 2.6, 2.4]; let nb, beat = 0; const TUNE = [0, 2, 4, 7, 4, 2, 0, null, 2, 4, 7, 9, 7, 4, 2, null, 9, 7, 9, 12, 9, 7, 4, null, 2, 4, 2, 0, -3, 0, 0, null];
  // called every 250 ms; each hour schedules its own small events
  function events() {
    const t = ac.currentTime + 0.05, b = beds[at], L = lift[at]; beat++; if (!b) return;
    if (at === 0) { if (beat % 7 === 0) puff(t, 0.55, 0.12, 2600, b.g); if (beat % 7 === 3) puff(t, 0.45, 0.09, 2100, b.g); if (Math.random() < 0.13) for (let i = 0; i < 3; i++) tone(2600 + Math.random() * 900, t + i * 0.11, 0.09, 0.035, 'sine', b.g, 1.25); }
    if (at === 1 && Math.random() < 0.02) tone(330, t, 0.7, 0.03, 'triangle', b.g, 0.8);
    if (at === 2 && Math.random() < 0.35 + L * 0.5) tone(500 + Math.random() * 900, t, 0.07, 0.02 + L * 0.03, 'sine', b.g, 1.7);
    if (at === 3) { const n = TUNE[beat % 32], root = 220; if (beat % 4 === 0) tone(root / 2 * [1, 1, 1.498, 1.335][(beat >> 3) % 4], t, 0.5, 0.11, 'triangle', b.g); if (beat % 2) puff(t, 0.05, 0.05, 7000, b.g, 'highpass'); if (beat % 8 === 4) puff(t, 0.12, 0.12, 1700, b.g); if (n !== null && n !== undefined) { const f = root * 2 ** (n / 12); tone(f, t, 0.32, 0.05 + L * 0.07, 'sawtooth', b.voice, 1.004); tone(f * 1.006, t + 0.16, 0.3, 0.02 + L * 0.03, 'sawtooth', b.voice); } }
    if (at === 4) { if (beat % 5 < 2) for (let i = 0; i < 4; i++) tone(4300, t + i * 0.045, 0.03, 0.022, 'sine', b.g); if (Math.random() < 0.006) tone(560, t, 0.5, 0.05, 'triangle', b.g, 0.7); }
  }
  function boot() {
    ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = 0; const lim = ac.createDynamicsCompressor(); out.connect(lim).connect(ac.destination); nb = noise(3);
    beds = [0, 1, 2, 3, 4].map(() => { const g = ac.createGain(); g.gain.value = 0; g.connect(out); return { g }; });
    loop(nb, 'bandpass', 500, 0.6, beds[0].g, 0.02); beds[0].extra = loop(nb, 'highpass', 5200, 0.5, beds[0].g, 0);
    const c = loop(nb, 'bandpass', 5200, 9, beds[1].g, 0.3), lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 23; lg.gain.value = 0.2; lfo.connect(lg).connect(c.g.gain); lfo.start(); const slow = ac.createOscillator(), sg = ac.createGain(); slow.frequency.value = 0.13; sg.gain.value = 700; slow.connect(sg).connect(c.fl.frequency); slow.start(); beds[1].extra = c;
    loop(nb, 'highpass', 1400, 0.4, beds[2].g, 0.1); beds[2].extra = loop(nb, 'lowpass', 420, 0.8, beds[2].g, 0.12);
    loop(nb, 'bandpass', 700, 0.7, beds[3].g, 0.035); const v = ac.createBiquadFilter(), d = ac.createDelay(1), fb = ac.createGain(); v.type = 'bandpass'; v.frequency.value = 1100; v.Q.value = 0.8; d.delayTime.value = 0.26; fb.gain.value = 0.42; v.connect(beds[3].g); v.connect(d).connect(fb).connect(d); d.connect(beds[3].g); beds[3].voice = v;
    loop(nb, 'lowpass', 240, 0.5, beds[4].g, 0.05); beds[4].extra = loop(nb, 'bandpass', 120, 18, beds[4].g, 0.25);
    const p = loop(nb, 'bandpass', 1500, 0.5, out, 0); paper = p.g; pf = p.fl; timer = setInterval(() => on && !document.hidden && events(), 250);
  }
  const mixBeds = () => ac && beds.forEach((b, i) => b.g.gain.setTargetAtTime(i === at ? VOL[i] : 0, ac.currentTime, 0.35));
  const level = () => { if (!ac) return; const t = ac.currentTime; beds[0].extra.g.gain.setTargetAtTime(lift[0] * 0.05, t, 0.3); beds[1].extra.fl.Q.setTargetAtTime(9, t, 0.3); beds[1].g.gain.setTargetAtTime(at === 1 ? VOL[1] * (1 - lift[1] * 0.5) : 0, t, 0.35); beds[2].extra.g.gain.setTargetAtTime(0.12 + lift[2] * 0.22, t, 0.3); beds[4].extra.g.gain.setTargetAtTime(0.25 * (1 - lift[4]), t, 0.03); };
  document.addEventListener('visibilitychange', () => { if (ac && on) document.hidden ? ac.suspend() : ac.resume(); });
  return {
    async toggle() { if (!ac) boot(); on = !on; if (on) await ac.resume(); out.gain.setTargetAtTime(on ? 0.8 : 0, ac.currentTime, 0.12); mixBeds(); level(); return on; },
    scene(i) { at = i; mixBeds(); level(); },
    tab(i, v) { lift[i] = v; if (!ac || !on) return; const t = ac.currentTime; puff(t, 0.16, 0.25, 1900, out); level(); if (i === 0) puff(t + 0.05, 1.1, v ? 0.12 : 0.03, 4200, out, 'highpass'); if (i === 1) for (let k = 0; k < 4; k++) puff(t + 0.12 + k * 0.09, 0.08, 0.4, 260, out, 'lowpass'); if (i === 4) tone(1400, t, 0.04, 0.12, 'square', out); },
    turn(v) { if (ac && on) { paper.gain.setTargetAtTime(Math.min(0.16, v * 0.3), ac.currentTime, 0.05); pf.frequency.setTargetAtTime(900 + v * 2600, ac.currentTime, 0.05); } },
    land() { if (ac && on) { const t = ac.currentTime; puff(t, 0.14, 0.7, 180, out, 'lowpass'); puff(t, 0.09, 0.18, 2400, out); } },
    peek: () => ({ on, at, state: ac?.state }),
  };
}
