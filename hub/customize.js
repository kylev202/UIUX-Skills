/*
  hub/customize.js: applies parts from the library to any website template, live.
  Used by the hub viewer, by downloaded customized pages, and by agents.

  Config (every key optional):
    nav:    "default" | "glass" | "underline" | "dark"    desktop nav style
    bar:    "none" | "pill" | "label" | "line"            mobile bottom bar built from the nav links
                                                          (variants from effects/tab-bars.html)
    bg:     { url, scrim, ink: "light"|"dark", focal }    hero background (from backgrounds/index.json)
    font:   { family, url }                               one library font for the whole page
    accent: { var: "--accent", value: "#d62f73" }        accent token override
    grain:  true                                          SVG grain overlay (effects/grain-and-gradients.html)

  Ways to run it:
    1. <script src="customize.js" data-config='{"nav":"glass","bar":"pill"}'></script> at the end of <body>
    2. window.HUB_CUSTOM = {...} before the script tag
    3. window.HubCustomize.apply(config) at any time (apply again to change; cleanup() removes everything)

  Hooks it looks for (add them to new templates): data-hub="nav" on the main nav, data-hub="hero"
  on the hero's image surface. Without hooks it falls back to nav[aria-label="Main"] and skips the hero.
*/
(function () {
  if (window.HubCustomize) return;
  var script = document.currentScript;
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  var state = { style: null, bar: null, ind: null, io: null, nav: null, offs: [] };

  function lum(c) { var m = String(c).match(/[\d.]+/g); if (!m) return 1; var f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(+m[0]) + 0.7152 * f(+m[1]) + 0.0722 * f(+m[2]); }
  function pageIsDark() { var els = [document.body, document.documentElement]; for (var i = 0; i < els.length; i++) { var c = getComputedStyle(els[i]).backgroundColor; var a = String(c).match(/[\d.]+/g); if (a && !(a.length === 4 && +a[3] === 0)) return lum(c) < 0.2; } return false; }
  function on(el, ev, fn, opt) { el.addEventListener(ev, fn, opt); state.offs.push(function () { el.removeEventListener(ev, fn, opt); }); }

  // minimal interruptible spring (same model as the effects library)
  function Spring(x, k, c, cb) {
    var s = { x: x, v: 0, t: x, raf: 0, last: 0 };
    function frame(now) { var dt = Math.min(0.05, (now - (s.last || now)) / 1000) || 1 / 60; s.last = now;
      for (var n = Math.ceil(dt / (1 / 240)), h = dt / n, i = 0; i < n; i++) { var a = -k * (s.x - s.t) - c * s.v; s.v += a * h; s.x += s.v * h; }
      if (Math.abs(s.v) < 0.5 && Math.abs(s.x - s.t) < 0.05) { s.x = s.t; s.v = 0; s.raf = 0; s.last = 0; cb(s.x, 0); return; } cb(s.x, s.v); s.raf = requestAnimationFrame(frame); }
    s.to = function (t) { s.t = t; if (RM.matches) return s.jump(t); if (!s.raf) s.raf = requestAnimationFrame(frame); return s; };
    s.jump = function (t) { cancelAnimationFrame(s.raf); s.raf = 0; s.x = s.t = t; s.v = 0; cb(t, 0); return s; };
    s.stop = function () { cancelAnimationFrame(s.raf); };
    return s;
  }

  var ICONS = {
    home: 'M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z',
    book: 'M5 5h14v15H5zM5 9h14M9 3v4M15 3v4', menu: 'M5 7h14M5 12h14M5 17h10', shop: 'M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2',
    people: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 19c.8-3.4 3.2-5 6-5s5.2 1.6 6 5M16 5.5a3 3 0 0 1 0 5.6M18 14c1.6.5 2.6 2 3 4',
    price: 'M4 12 12 4h8v8l-8 8zM15.5 8.5h.01', star: 'M12 4l2.3 4.8 5.2.7-3.8 3.6.9 5.2L12 15.8 7.4 18.3l.9-5.2-3.8-3.6 5.2-.7z',
    help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 0 1 4.6 1.3c0 1.7-2.1 2-2.1 3.7M12 17h.01', mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
    grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', pin: 'M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11zM12 12.3a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6z',
    leaf: 'M5 19c0-8 5-13 14-14 0 9-5 14-13 14M5 19l7-7', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2', dot: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'
  };
  var KEYS = [[/home|top|start/, 'home'], [/book|reserv|appoint|schedule|timetable|class/, 'book'], [/menu|service|treat/, 'menu'], [/shop|store|product|order|cart|collection/, 'shop'],
    [/team|stylist|instructor|about|people|who|studio/, 'people'], [/pric|plan|subscri|rates?/, 'price'], [/review|testimon|work|case|portfolio|look/, 'star'], [/faq|help|question/, 'help'],
    [/contact|enquir|email/, 'mail'], [/feature|overview|dashboard|room|cabin|listing|home?s|propert/, 'grid'], [/deliver|visit|location|find|map/, 'pin'], [/flower|build|garden|material|craft|ingredient/, 'leaf'], [/experien|journal|story|blog|news|event/, 'star'], [/hour|open/, 'clock']];
  function iconFor(label) { var l = label.toLowerCase(); for (var i = 0; i < KEYS.length; i++) if (KEYS[i][0].test(l)) return ICONS[KEYS[i][1]]; return ICONS.grid; }
  function svg(d) { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; }

  function findNav() { return document.querySelector('[data-hub="nav"]') || document.querySelector('nav[aria-label="Main"]'); }
  function links(nav) { var out = [], seen = {}; if (!nav) return out; nav.querySelectorAll('a[href^="#"]').forEach(function (a) { var h = a.getAttribute('href'); if (h.length > 1 && !seen[h] && document.querySelector(h)) { seen[h] = 1; out.push({ href: h, label: (a.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 14) || h.slice(1) }); } }); return out.slice(0, 5); }

  function cleanup() {
    state.offs.forEach(function (f) { f(); }); state.offs = [];
    if (state.io) state.io.disconnect(); state.io = null;
    if (state.style) state.style.remove(); state.style = null;
    if (state.bar) state.bar.remove(); state.bar = null;
    if (state.ind) state.ind.remove(); state.ind = null;
    if (state.nav) { state.nav.removeAttribute('data-hub-nav'); state.nav.style.position = state.nav.dataset.hubPos || ''; delete state.nav.dataset.hubPos; state.nav.querySelectorAll('.hub-on').forEach(function (a) { a.classList.remove('hub-on'); }); }
    state.nav = null; document.documentElement.removeAttribute('data-hub-custom');
  }

  function apply(cfg) {
    cleanup(); if (!cfg) return;
    var dark = pageIsDark(), css = [], nav = findNav(), hero = document.querySelector('[data-hub="hero"]');
    var ink = dark ? '#ffffff' : 'var(--ink, #151515)', paper = dark ? '#111111' : '#ffffff';
    document.documentElement.setAttribute('data-hub-custom', '');

    /* accent */
    if (cfg.accent && cfg.accent.value) css.push(':root{' + (cfg.accent.var || '--accent') + ':' + cfg.accent.value + ' !important;--hub-accent:' + cfg.accent.value + '}');

    /* font */
    if (cfg.font && cfg.font.url) css.push('@font-face{font-family:"HubFont";src:url("' + cfg.font.url + '") format("woff2");font-weight:100 900;font-display:swap}',
      'body,body *{font-family:"HubFont",' + JSON.stringify(cfg.font.family || 'system-ui') + ',system-ui,sans-serif !important}');

    /* hero background */
    if (cfg.bg && cfg.bg.url && hero) {
      var layers = (cfg.bg.scrim ? cfg.bg.scrim + ',' : '') + 'url("' + cfg.bg.url + '") ' + (cfg.bg.focal || '50% 50%') + '/cover no-repeat';
      var tc = cfg.bg.ink === 'dark' ? '#141414' : '#ffffff';
      css.push('[data-hub="hero"]{background:' + layers + ' !important}', '[data-hub="hero"]>.slot-label{display:none !important}',
        '[data-hub="hero"] :is(h1,h2,h1 *,h2 *,p){color:' + tc + ' !important}', '[data-hub="hero"] h1 span{opacity:.72}');
    }

    /* desktop nav style */
    if (nav && cfg.nav && cfg.nav !== 'default' && !nav.hasAttribute('data-hub-lock')) {
      state.nav = nav; nav.setAttribute('data-hub-nav', cfg.nav);
      var N = '[data-hub-nav]', A = N + ' a';
      if (cfg.nav === 'glass') css.push(
        N + '{gap:2px !important;padding:4px !important;border-radius:999px !important;border:0 !important;background:' + (dark ? 'rgb(255 255 255/.1)' : 'rgb(255 255 255/.62)') + ' !important;box-shadow:inset 0 0 0 1px ' + (dark ? 'rgb(255 255 255/.16)' : 'rgb(255 255 255/.9)') + ',0 10px 26px -16px rgb(0 0 0/.45) !important;backdrop-filter:blur(14px) !important;-webkit-backdrop-filter:blur(14px) !important}',
        A + '{padding:9px 16px !important;border-radius:999px !important;color:' + ink + ' !important;opacity:.78;background:transparent !important;text-decoration:none !important;transition:background-color .16s ease-out,color .16s ease-out,opacity .16s}',
        A + ':hover{opacity:1;background:' + (dark ? 'rgb(255 255 255/.1)' : 'rgb(0 0 0/.05)') + ' !important}',
        A + '.hub-on{opacity:1;background:' + ink + ' !important;color:' + paper + ' !important}');
      if (cfg.nav === 'dark') css.push(
        N + '{gap:2px !important;padding:5px !important;border-radius:999px !important;border:0 !important;background:' + (dark ? '#f2f0ec' : '#121212') + ' !important;box-shadow:0 12px 28px -16px rgb(0 0 0/.6) !important}',
        A + '{padding:9px 16px !important;border-radius:999px !important;color:' + (dark ? '#121212' : '#f2f0ec') + ' !important;opacity:.72;background:transparent !important;text-decoration:none !important;transition:background-color .16s ease-out,opacity .16s}',
        A + ':hover{opacity:1}', A + '.hub-on{opacity:1;background:var(--hub-accent,' + (dark ? '#121212' : '#f2f0ec') + ') !important;color:' + (dark ? '#f2f0ec' : '#121212') + ' !important}');
      if (cfg.nav === 'underline') {
        css.push(N + '{gap:22px !important;padding:0 !important;background:transparent !important;box-shadow:none !important;border:0 !important;backdrop-filter:none !important}',
          A + '{padding:10px 0 !important;border-radius:0 !important;background:transparent !important;color:' + ink + ' !important;opacity:.7;text-decoration:none !important;transition:opacity .16s}',
          A + ':hover,' + A + '.hub-on{opacity:1}', '.hub-uline{position:absolute;left:0;bottom:2px;height:2px;width:20px;border-radius:2px;background:' + ink + ';pointer-events:none;transform-origin:0 50%;will-change:transform}');
        if (getComputedStyle(nav).position === 'static') { nav.dataset.hubPos = nav.style.position; nav.style.position = 'relative'; }
        var u = document.createElement('span'); u.className = 'hub-uline'; nav.appendChild(u); state.ind = u;
        var sp = Spring(0, 520, 40, function (x) { u.style.transform = 'translateX(' + x + 'px) scaleX(' + (u._w || 20) / 20 + ')'; });
        state.offs.push(function () { sp.stop(); });
        nav._hubMove = function (a) { if (!a) { u.style.opacity = 0; return; } u.style.opacity = 1; var r = a.getBoundingClientRect(), n = nav.getBoundingClientRect(); u._w = r.width; sp.to(r.left - n.left); };
      }
    }

    /* mobile bottom bar */
    if (cfg.bar && cfg.bar !== 'none') {
      var items = links(nav || document.querySelector('header'));
      if (items.length >= 2) {
        var B = '.hub-bar', fg = dark ? '#f1efe9' : '#1b1a18', bg = dark ? 'rgb(28 28 30/.9)' : 'rgb(255 255 255/.92)', sub = dark ? 'rgb(241 239 233/.55)' : 'rgb(27 26 24/.5)';
        css.push('@media (min-width:761px){' + B + '{display:none !important}}', '@media (max-width:760px){body{padding-bottom:96px !important}}',
          B + '{position:fixed;z-index:2147483000;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;gap:2px;padding:6px;border-radius:999px;background:' + bg + ';color:' + sub + ';box-shadow:inset 0 0 0 1px ' + (dark ? 'rgb(255 255 255/.12)' : 'rgb(0 0 0/.06)') + ',0 18px 36px -16px rgb(0 0 0/.45);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);font:600 11.5px/1.2 system-ui,sans-serif;width:min(' + (items.length * 76 + 12) + 'px,calc(100vw - 24px))}',
          B + ' a{position:relative;z-index:1;display:grid;justify-items:center;gap:3px;flex:1 1 0;min-width:0;padding:8px 4px;border-radius:999px;color:inherit;text-decoration:none;-webkit-tap-highlight-color:transparent;transition:color .16s ease-out}',
          B + ' a:focus-visible{outline:2px solid ' + fg + ';outline-offset:2px}', B + ' a[aria-current]{color:' + fg + '}', B + ' .lbl{white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}');
        if (cfg.bar === 'pill') css.push(B + ' .ind{position:absolute;z-index:0;top:6px;bottom:6px;left:0;border-radius:999px;background:var(--hub-accent,' + (dark ? 'rgb(255 255 255/.14)' : 'rgb(0 0 0/.07)') + ');will-change:transform}', B + ' a[aria-current]{color:' + (cfg.accent ? '#fff' : fg) + '}');
        if (cfg.bar === 'label') css.push(B + '{background:' + (dark ? 'rgb(245 243 240/.94)' : 'rgb(24 22 26/.9)') + ';color:' + (dark ? 'rgb(24 22 26/.6)' : 'rgb(245 243 240/.7)') + '}',
          B + '{width:auto}', B + ' a{grid-auto-flow:column;align-items:center;gap:0;flex:0 0 auto;min-width:0;padding:10px 12px;transition:background-color .24s ease-out,color .24s ease-out,padding .42s cubic-bezier(.34,1.36,.64,1)}',
          B + ' .lbl{max-width:0;opacity:0;overflow:hidden;transition:max-width .42s cubic-bezier(.34,1.36,.64,1),opacity .16s,margin .42s cubic-bezier(.34,1.36,.64,1)}',
          B + ' a[aria-current]{background:' + (dark ? '#18161a' : '#f4f1ee') + ';color:' + (dark ? '#f4f1ee' : '#18161a') + ';padding:10px 16px 10px 12px}', B + ' a[aria-current] .lbl{max-width:96px;opacity:1;margin-left:8px;transition-delay:0s,.09s,0s}');
        if (cfg.bar === 'line') css.push(B + '{border-radius:24px;padding:10px 6px 6px}', B + ' a{border-radius:14px}', B + ' a[aria-current] svg{transform:translateY(-2px);transition:transform .36s cubic-bezier(.34,1.56,.64,1)}',
          B + ' .ind{position:absolute;top:0;left:0;width:28px;height:3px;border-radius:3px;background:var(--hub-accent,' + fg + ');will-change:transform}');
        var bar = document.createElement('nav'); bar.className = 'hub-bar'; bar.setAttribute('aria-label', 'Sections');
        bar.innerHTML = (cfg.bar === 'pill' || cfg.bar === 'line' ? '<span class="ind" aria-hidden="true"></span>' : '') + items.map(function (it) { return '<a href="' + it.href + '">' + svg(iconFor(it.label + ' ' + it.href)) + '<span class="lbl">' + it.label.replace(/[<>&]/g, '') + '</span></a>'; }).join('');
        document.body.appendChild(bar); state.bar = bar;
        var ind = bar.querySelector('.ind'), isp = null;
        if (ind) isp = Spring(0, 420, cfg.bar === 'pill' ? 26 : 40, function (x, v) { var st = Math.min(0.3, Math.abs(v) / 2600); ind.style.transform = 'translateX(' + x + 'px) scale(' + (1 + st) + ',' + (1 - st * 0.4) + ')'; });
        if (isp) state.offs.push(function () { isp.stop(); });
        bar._hubMove = function (a, jump) { bar.querySelectorAll('a').forEach(function (x) { x === a ? x.setAttribute('aria-current', 'location') : x.removeAttribute('aria-current'); });
          if (!ind || !a) return; var w = cfg.bar === 'pill' ? a.offsetWidth : 28; ind.style.width = w + 'px'; var x = a.offsetLeft + (a.offsetWidth - w) / 2; jump ? isp.jump(x) : isp.to(x); };
        on(bar, 'click', function (e) { var a = e.target.closest('a'); if (!a) return; bar._hubMove(a); });
      }
    }

    /* grain */
    if (cfg.grain) css.push('html[data-hub-custom]::after{content:"";position:fixed;inset:0;z-index:2147482000;pointer-events:none;opacity:.08;mix-blend-mode:overlay;background-image:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27160%27 height=%27160%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%27.9%27 numOctaves=%272%27 stitchTiles=%27stitch%27/%3E%3C/filter%3E%3Crect width=%27100%25%27 height=%27100%25%27 filter=%27url(%23n)%27/%3E%3C/svg%3E")}');

    var st = document.createElement('style'); st.id = 'hub-custom-style'; st.textContent = css.join('\n'); document.head.appendChild(st); state.style = st;

    /* active section tracking shared by nav styles and the bar */
    var targets = []; (nav ? nav.querySelectorAll('a[href^="#"]') : []).forEach(function (a) { var h = a.getAttribute('href'); if (h.length > 1 && document.querySelector(h)) targets.push(h); });
    if (state.bar) state.bar.querySelectorAll('a').forEach(function (a) { if (targets.indexOf(a.getAttribute('href')) < 0) targets.push(a.getAttribute('href')); });
    var setActive = function (h, jump) {
      if (state.nav) { var hit = null; state.nav.querySelectorAll('a[href^="#"]').forEach(function (a) { var m = a.getAttribute('href') === h; a.classList.toggle('hub-on', m); if (m) hit = a; }); if (state.nav._hubMove) state.nav._hubMove(hit); }
      if (state.bar) { var b = state.bar.querySelector('a[href="' + h + '"]'); if (b) state.bar._hubMove(b, jump); }
    };
    if (targets.length && 'IntersectionObserver' in window) {
      state.io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) setActive('#' + en.target.id); }); }, { rootMargin: '-45% 0px -50% 0px' });
      targets.forEach(function (h) { var el = document.querySelector(h); if (el && el.id) state.io.observe(el); });
    }
    if (state.bar) requestAnimationFrame(function () { var first = state.bar.querySelector('a'); if (first && !state.bar.querySelector('[aria-current]')) state.bar._hubMove(first, true); });
    var remeasure = function () { var cur = state.bar && state.bar.querySelector('[aria-current]'); if (cur) state.bar._hubMove(cur, true); var n = state.nav && state.nav.querySelector('.hub-on'); if (n && state.nav._hubMove) state.nav._hubMove(n); };
    on(window, 'resize', remeasure);
    // widths change when a swapped-in font finishes loading
    if (document.fonts) { document.fonts.ready.then(remeasure); on(document.fonts, 'loadingdone', remeasure); }
  }

  window.HubCustomize = { apply: apply, cleanup: cleanup, version: 1 };
  var cfg = window.HUB_CUSTOM || null;
  if (!cfg && script && script.dataset.config) { try { cfg = JSON.parse(script.dataset.config); } catch (e) { console.warn('customize.js: bad data-config', e); } }
  if (cfg) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { apply(cfg); }); else apply(cfg); }
})();
