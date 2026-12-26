/* Runs film drawing code live inside a web page. Plain script, no dependencies: window.PageFilm.
   stage()     a canvas that draws only when something changes, and can read the real boxes of real text
   sections()  turns scroll into one number (which scene), how far through each one we are, and how far each block of words is open
   follow()    lets the picture catch up with the scroll over a tenth of a second, so a wheel's notches don't show; the scroll itself is never touched
   glide()     an ease with soft ends and an even middle. The usual smoothstep moves half as fast again in the middle, which feels like a surge
   play()      runs a whole film ({ w, h, fps, seconds, draw(g, t) }, as kit/render.cjs expects) on a loop, on scroll, or to its own sound */
(function (root) {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), soft = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
  const glide = (u, r = .16) => { u = clamp(u); const v = 1 / (1 - r); return u < r ? v * u * u / (2 * r) : u > 1 - r ? 1 - v * (1 - u) ** 2 / (2 * r) : v * (u - r / 2); };
  const calm = root.matchMedia('(prefers-reduced-motion: reduce)');

  // frame(g, view) draws one frame and returns true while it wants another. Call wake() after anything changes.
  function stage(canvas, frame, { maxPixels = 3.2e6, flat = true } = {}) {      // flat: false leaves the canvas free for WebGL, and frame gets null
    const g = flat ? canvas.getContext('2d') : null, view = { w: 0, h: 0, t: 0, still: calm.matches, size: 0 }; let q = 0, seen = true, due = false, slow = 0, k = 1, last = 0, late = 0, again = false, resize = false;
    const fit = () => { const r = canvas.getBoundingClientRect(), d = Math.min(root.devicePixelRatio || 1, 2, Math.sqrt(maxPixels / Math.max(1, r.width * r.height))) * k, W = Math.round(r.width * d), H = Math.round(r.height * d); view.w = r.width; view.h = r.height; view.scale = d; if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } view.size++; wake(); };
    const run = (now) => { q = 0; if (!seen || document.hidden) { due = true; return; } view.t = now / 1000; view.still = calm.matches; if (resize) { resize = false; fit(); }      // resizing empties a canvas, so only ever just before drawing
      g?.setTransform(view.scale, 0, 0, view.scale, 0, 0);
      const a = performance.now(), more = frame(g, view); slow = performance.now() - a > 12 ? slow + 1 : Math.max(0, slow - 1); if (slow > 20 && k > .5) { k *= .75; slow = 0; resize = true; wake(); }   // too slow here: fewer pixels
      if (more && again && now - last > 26 && now - last < 400 && k > .5 && ++late > 24) { k *= .8; late = 0; resize = true; wake(); } else if (now - last <= 20) late = Math.max(0, late - 1);   // the graphics chip is behind: fewer pixels
      last = now; again = more; if (more) wake(); };
    const wake = () => { if (!q) q = requestAnimationFrame(run); };
    const back = () => { if (due && seen && !document.hidden) { due = false; wake(); } };
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; back(); }).observe(canvas); document.addEventListener('visibilitychange', back);
    new ResizeObserver(fit).observe(canvas); calm.addEventListener('change', wake); fit();
    // where an element really is, in canvas pixels, ignoring any transform the picture has put on it
    view.box = (el, pad = 0) => { let x = 0, y = 0, e = el; const s = el.closest('[data-pin]'), c = canvas.getBoundingClientRect(); while (e && e !== s) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } const r = (s || document.documentElement).getBoundingClientRect(); return { x: x + r.left - c.left - pad, y: y + r.top - c.top - pad, w: el.offsetWidth + pad * 2, h: el.offsetHeight + pad * 2 }; };
    return { view, wake };
  }

  // Each section is taller than the screen and holds one [data-pin] (position: sticky). While it's pinned the scene stands still and the words are open;
  // between two pins the scene changes with nothing to read. level runs 0, 1, 2 …; open[i] is 0..1.
  // behind: how many pixels the picture is behind the scroll, from follow().
  function sections(list, still, behind = 0) {
    const vh = root.innerHeight, open = [], through = []; let level = 0;
    list.forEach((el, i) => { const r = el.getBoundingClientRect(), y = r.top + behind, room = Math.max(1, r.height - vh), q = -y / room; through[i] = clamp(q);       // 0 when it pins, 1 when it lets go
      const into = i ? soft((q + .02) / .16) : 1, out = i < list.length - 1 ? soft((.98 - q) / .16) : 1; open[i] = still ? +(r.top < vh * .5 && r.bottom > vh * .5) : Math.min(into, out);
      if (i) level += clamp(1 - y / vh); });
    return { level: still ? Math.round(level) : level, open, through };
  }

  function follow(seconds = .1) { let at = null, then = 0; return (now, still) => { const y = root.scrollY, dt = Math.min(.1, now - then); then = now; if (at === null || still || Math.abs(y - at) > root.innerHeight * 2) at = y; else at += (y - at) * (1 - Math.exp(-dt / seconds)); if (Math.abs(y - at) < .4) at = y; return y - at; }; }

  // The film fills the canvas like object-fit: cover, and focus(t) -> [x, y] keeps what the eye follows inside the crop on narrow screens.
  function play(canvas, film, { clock = 'loop', track, audio, poster = film.seconds - .1, focus = film.dot } = {}) {
    let from = null, held = 0, going = clock === 'loop', cx = null;
    const time = (v) => { if (v.still) return poster; if (clock === 'scroll') { const r = (track || canvas).getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - root.innerHeight)) * (film.seconds - 1 / film.fps); }
      if (audio) return Math.min(film.seconds - .001, audio.currentTime); if (!going) return held; from ??= v.t; return held = (v.t - from) % film.seconds; };
    const s = stage(canvas, (g, v) => { const t = time(v), k = Math.max(v.w / film.w, v.h / film.h), [fx] = focus ? focus(t) : [film.w / 2], half = v.w / k / 2, want = clamp(fx, half, film.w - half);
      cx = cx === null || clock === 'scroll' || v.still ? want : cx + (want - cx) * .12; g.save(); g.translate(v.w / 2, v.h / 2); g.scale(k, k); g.translate(-cx, -film.h / 2); g.beginPath(); g.rect(0, 0, film.w, film.h); g.clip(); film.draw(g, t); g.restore(); return !v.still && (going || (audio && !audio.paused)); });
    if (clock === 'scroll') root.addEventListener('scroll', s.wake, { passive: true });
    audio?.addEventListener('play', s.wake); audio?.addEventListener('seeked', s.wake);
    return { ...s, start() { from = null; going = true; s.wake(); }, stop() { going = false; }, time: () => time(s.view) };
  }
  root.PageFilm = { stage, sections, follow, glide, play, soft, clamp, calm };
})(window);
