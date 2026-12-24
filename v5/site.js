(() => {
const root = document.querySelector('[data-root]');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const knots = (k, x) => {
  if (x <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (x <= k[i][0]) {
    let t = (x - k[i - 1][0]) / (k[i][0] - k[i - 1][0]); t = t * t * (3 - 2 * t);
    return lerp(k[i - 1][1], k[i][1], t);
  }
  return k[k.length - 1][1];
};
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const $ = q => root.querySelector(q), $$ = q => [...root.querySelectorAll(q)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const live = !reduce;
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const off = []; 
const on = (t, e, f, o) => { t.addEventListener(e, f, o); off.push(() => t.removeEventListener(e, f, o)); };
let dead = false; off.push(() => { dead = true; });
const loop = f => { let r = 0; const step = t => { r = 0; if (!dead && f(t) !== false) r = requestAnimationFrame(step); }; return () => { if (!r && !dead) r = requestAnimationFrame(step); }; };
const tween = (ms, f, ease = t => 1 - Math.pow(1 - t, 3)) => { let t0 = 0; loop(t => { t0 = t0 || t; const p = clamp((t - t0) / ms); f(ease(p)); return p < 1; })(); };
const seen = (el, f, m = '0px 0px -14% 0px') => { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); f(); } }), { rootMargin: m }); io.observe(el); off.push(() => io.disconnect()); };
const sizers = [];
const fit = cv => { const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2); cv.width = w * d; cv.height = h * d; const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); return [c, w, h]; };

/* Saç alanı: kökler, çizim kalemi, büyüyen ve taranabilen teller */
const field = (cv, o) => {
  let c, w, h, S = [], B = [], T = 1;
  const nb = 9, nc = o.colors.length;
  const build = () => {
    [c, w, h] = fit(cv); if (!w) return;
    const R = rng(o.seed || 7), N = Math.min(26000, w * h * 1.1 / (o.per || 70)); S = [];
    for (let i = 0; i < N; i++) {
      const x = (R() * 1.08 - .04) * w, y = (R() * 1.1 - .05) * h, u = x / w * 2 - 1, v = y / h, k = o.d(u, v), q = R();
      const a0 = R(), l0 = R(), c0 = R(), s0 = R(), t0 = R();
      if (q > k) continue;
      const a = o.a(u, v, w / h) + (a0 - .5) * (o.mess || .5) + Math.sin(x * .023 + y * .017) * .15, L = (o.len || 90) * (.55 + l0 * .75);
      S.push({ x, y, L, dx: Math.cos(a) * L, dy: Math.sin(a) * L, k: (c0 - .5) * L * .4, s: s0 * nc | 0, z: o.z ? o.z(u, v) : v, t: t0 * .45 + clamp(o.wave ? o.wave(u, v) : 0) * .5, bx: 0, by: 0, vx: 0, vy: 0 });
    }
    S.sort((a, b) => a.z - b.z);
    B = Array.from({ length: nb * nc }, () => []);
    S.forEach((s, i) => B[(i / S.length * nb | 0) * nc + s.s].push(s));
  };
  const draw = () => {
    if (!w) return; c.clearRect(0, 0, w, h);
    const intro = o.intro, G = intro ? clamp((T - .28) / .72) : T;
    if (intro && G < .6) {
      c.fillStyle = o.ink; c.globalAlpha = clamp(1 - G * 1.7) * .8;
      const D = clamp((T - .1) / .3) * 1.05;
      for (const s of S) if (s.t < D) c.fillRect(s.x - .9, s.y - .9, 1.8, 1.8);
      c.globalAlpha = 1;
    }
    c.lineCap = 'round';
    for (let i = 0; i < B.length; i++) {
      c.beginPath(); c.strokeStyle = o.colors[i % nc]; c.lineWidth = (o.lw || 1.1) * (i % 2 ? .8 : 1.15);
      for (const s of B[i]) {
        let g = clamp(G * 1.95 - s.t); if (g <= 0) continue; g = g * (2 - g);
        const ex = s.dx * g + s.bx, ey = s.dy * g + s.by;
        c.moveTo(s.x, s.y); c.quadraticCurveTo(s.x + ex * .5 - s.dy / s.L * s.k * g, s.y + ey * .5 + s.dx / s.L * s.k * g, s.x + ex, s.y + ey);
      }
      c.stroke();
    }
    if (o.line) {
      const M = intro ? clamp(T / .26) : 1; c.strokeStyle = o.ink; c.lineWidth = o.inkW || 2.2; c.setLineDash([12, 9]); c.beginPath();
      for (let i = 0; i <= 120 * M; i++) { const u = i / 60 - 1, x = (u + 1) / 2 * w, y = o.line(u) * h; i ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.stroke(); c.setLineDash([]);
    }
    for (const r of o.rings || []) { c.strokeStyle = o.ink; c.lineWidth = 2; c.setLineDash([9, 7]); c.beginPath(); c.ellipse((r[0] + 1) / 2 * w, r[1] * h, r[2] * w, r[3] * h, 0, 0, 7); c.stroke(); c.setLineDash([]); }
  };
  build(); draw(); sizers.push(() => { if (cv.clientWidth !== w || cv.clientHeight !== h) { build(); draw(); } });
  if (live && fine) {
    let px = 0, py = 0, mx = 0, my = 0;
    const go = loop(() => {
      let e = 0; const r2 = 120 * 120;
      for (const s of S) {
        const X = s.x + s.dx * .5 - px, Y = s.y + s.dy * .5 - py, d = X * X + Y * Y;
        if (d < r2) { const f = (1 - d / r2) * .11; s.vx += mx * f; s.vy += my * f; }
        if (s.vx || s.vy || s.bx || s.by) {
          s.vx = (s.vx - s.bx * .05) * .87; s.vy = (s.vy - s.by * .05) * .87; s.bx += s.vx; s.by += s.vy;
          const m = Math.hypot(s.bx, s.by), k = s.L * .8; if (m > k) { s.bx *= k / m; s.by *= k / m; }
          const q = Math.abs(s.bx) + Math.abs(s.by) + Math.abs(s.vx) + Math.abs(s.vy); if (q < .03) s.bx = s.by = s.vx = s.vy = 0; else e = Math.max(e, q);
        }
      }
      mx *= .6; my *= .6; draw(); return e > .05;
    });
    on(cv.parentElement, 'pointermove', e => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; mx = clamp(x - px, -40, 40); my = clamp(y - py, -40, 40); px = x; py = y; go(); });
  }
  return { re() { build(); }, set(t) { T = t; draw(); }, grow(ms) { tween(ms, t => { T = t; draw(); }, t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2); } };
};
const growOnSee = (f, el, ms) => { if (live) { f.set(0); seen(el, () => f.grow(ms)); } };

/* Kaydırmaya bağlı hareketler, yumuşatılmış */
const items = [];
const scrub = (el, map, ap, s = .14) => { if (el) items.push({ el, map, ap, s, c: null }); };
const vhNow = () => innerHeight;
const tick = loop(() => {
  let busy = false; const vh = vhNow();
  for (const i of items) {
    const r = i.el.getBoundingClientRect(); if (r.bottom < -vh || r.top > vh * 2) continue;
    const t = i.map(r, vh); if (i.c === null) i.c = t; else if (Math.abs(t - i.c) > .0006) { i.c += (t - i.c) * i.s; busy = true; } else i.c = t;
    i.ap(i.c);
  }
  return busy;
});

/* Menü, başlık çubuğu, bağlantılar */
const head = $('[data-head]'), burger = $('[data-burger]'), menu = $('[data-menu]');
const setMenu = v => { menu.toggleAttribute('data-open', v); burger.setAttribute('aria-expanded', v); burger.textContent = v ? (burger.dataset.kapat || 'Kapat') : (burger.dataset.menu || 'Menü'); };
on(burger, 'click', () => setMenu(!menu.hasAttribute('data-open')));
$$('a[href^="#"]').forEach(a => on(a, 'click', e => { const id = a.getAttribute('href'), t = id.length > 1 && $(id); if (!t) return; e.preventDefault(); setMenu(false); t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }));

if (live) {
  let W = 0; const setVh = () => { if (innerWidth !== W) { W = innerWidth; root.style.setProperty('--vh', clamp(innerHeight, 600, 1100) + 'px'); } };
  setVh(); root.dataset.m = '1';
  $$('[data-lines],[data-rise],[data-wipe]').forEach(el => seen(el, () => el.setAttribute('data-in', '')));
  $$('[data-rise]').forEach(el => { const i = [...el.parentElement.children].filter(x => x.hasAttribute('data-rise')).indexOf(el); el.style.setProperty('--i', i); });
  $$('[data-expand]').forEach(el => scrub(el, (r, vh) => clamp((vh - r.top) / (vh * .75)), p => { el.style.clipPath = p > .999 ? 'none' : `inset(0 ${(1 - p) * 3.4}% 0 ${(1 - p) * 3.4}% round ${(1 - p) * 36}px)`; }));
  $$('[data-drift]').forEach(el => scrub(el, (r, vh) => (r.top + r.height / 2 - vh / 2) / vh, p => { el.firstElementChild.style.transform = `translate3d(0,${p * +el.dataset.drift}px,0)`; }));
  $$('[data-zoom]').forEach(el => scrub(el, (r, vh) => clamp((vh - r.top) / (vh + r.height)), p => { el.firstElementChild.style.transform = `scale(${1.2 - p * .2})`; }));
  if (fine) $$('[data-mag]').forEach(b => { let x = 0, y = 0, tx = 0, ty = 0; const go = loop(() => { x += (tx - x) * .16; y += (ty - y) * .16; b.style.transform = `translate(${x}px,${y}px)`; return Math.abs(tx - x) + Math.abs(ty - y) > .05; });
    on(b, 'pointermove', e => { const r = b.getBoundingClientRect(); tx = (e.clientX - r.left - r.width / 2 + x) * .22; ty = (e.clientY - r.top - r.height / 2 + y) * .3; go(); }); on(b, 'pointerleave', () => { tx = ty = 0; go(); }); });
  let last = 0;
  const sc = () => { const y = Math.max(0, -root.getBoundingClientRect().top); if (Math.abs(y - last) > 6) { head.toggleAttribute('data-up', y > last && y > 240 && !menu.hasAttribute('data-open')); last = y; } tick(); };
  on(document, 'scroll', sc, { capture: true, passive: true });
  on(window, 'resize', () => { setVh(); });
}
on(window, 'resize', () => { sizers.forEach(f => f()); tick(); });
/* Perde: başlıktan sarkan saç ortadan ayrılır */
if ($('#kB')) {
  const cv = $('#kB'); let c, w, h, S = [], O = live ? 0 : 1, X = 0, px = -999, py = 0, pw = 0, pt = 0, vis = true;
  const cols = ['#150B07', '#2A170E', '#1D100A', '#4A2817', '#6E3D22', '#35200F', '#8F5530'];
  const build = () => { [c, w, h] = fit(cv); const R = rng(4), n = clamp(w * 1.15, 520, 1900); S = cols.map(() => []); for (let i = 0; i < n; i++) { const x = (R() * 1.16 - .08) * w; S[R() * cols.length | 0].push({ x, p: Math.floor(x / 34) * 1.7 + R() * .9, a: 8 + R() * 16, e: 1.02 + R() * .12 - (R() < .12 ? R() * .4 : 0), j: (R() - .5) * 46 }); } };
  const V = [0, .14, .3, .46, .64, .82, 1];
  const pt2 = (s, v, t, out) => {
    const m = w / 2, side = s.x < m ? -1 : 1, dx = Math.abs(s.x - m), sm = clamp(v * 3.3), gw = w * (w < 700 ? .455 : .37), gap = gw * sm * sm * (3 - 2 * sm) * (O + X * .75);
    let x = m + side * (gap + dx * Math.max(.16, 1 - gap / (w * .56))) + Math.sin(v * 5.2 + s.p + t) * s.a * v + s.j * v * v, y = v * s.e * h;
    if (pw > .01) { const ax = x - px, ay = y - py, d = Math.hypot(ax, ay), r = 150; if (d < r) { x += (ax < 0 ? -1 : 1) * (1 - d / r) ** 2 * 80 * pw; } }
    out[0] = x; out[1] = y;
  };
  const P = V.map(() => [0, 0]);
  const draw = t => {
    c.clearRect(0, 0, w, h); c.lineCap = 'round';
    S.forEach((g, i) => { c.strokeStyle = cols[i]; c.lineWidth = i > 3 ? 1.1 : 2; c.beginPath();
      for (const s of g) { V.forEach((v, k) => pt2(s, v, t, P[k])); c.moveTo(P[0][0], P[0][1]); for (let k = 1; k < 6; k++) c.quadraticCurveTo(P[k][0], P[k][1], (P[k][0] + P[k + 1][0]) / 2, (P[k][1] + P[k + 1][1]) / 2); c.lineTo(P[6][0], P[6][1]); }
      c.stroke(); });
    c.strokeStyle = '#D89A6A'; c.lineWidth = 1; c.globalAlpha = .5; c.beginPath();
    for (const g of S) for (let i = 0; i < g.length; i += 5) { const s = g[i], b = .24 + Math.sin(s.p) * .05; for (let k = 0; k < 4; k++) { pt2(s, b + k * .05, t, P[0]); k ? c.lineTo(P[0][0], P[0][1]) : c.moveTo(P[0][0], P[0][1]); } }
    c.stroke(); c.globalAlpha = 1;
  };
  build(); draw(0); sizers.push(() => { build(); draw(0); });
  if (live) {
    const go = loop(t => { pw += (pt - pw) * .08; draw(t / 1500); return vis; }); go();
    const io = new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis) go(); }); io.observe(cv); off.push(() => io.disconnect());
    setTimeout(() => tween(2600, v => { O = v; }, t => t < .5 ? 4 * t ** 3 : 1 - Math.pow(-2 * t + 2, 3) / 2), 450);
    if (fine) { on($('#hero'), 'pointermove', e => { const r = cv.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; pt = 1; }); on($('#hero'), 'pointerleave', () => { pt = 0; }); }
    scrub($('#hero'), r => clamp(-r.top / (r.height * .8)), p => { X = p; $('#ht').style.transform = `translateY(${p * 120}px) scale(${1 - p * .08})`; });
  }
}
scrub($('#plan'), (r, vh) => clamp((vh * .75 - r.top) / (r.height * .9)), p => { if (live) $('#tel').style.clipPath = `inset(0 0 ${(1 - p) * 100}% 0)`; });

/* Tedavi çizgileri: dokununca titreyen teller */
$$('[data-str]').forEach((row, i) => {
  const path = row.querySelector('path'); if (!live) return; let a = 0, v = 0, x = 500;
  const go = loop(() => { v = (v - a * .16) * .93; a += v; path.setAttribute('d', `M0 30Q${x} ${30 + a} 1000 30`); if (Math.abs(a) + Math.abs(v) < .08) { path.setAttribute('d', 'M0 30Q500 30 1000 30'); return false; } });
  const pluck = (f, at) => { v += f; x = at; go(); };
  on(row, 'pointerenter', e => { const r = row.getBoundingClientRect(); pluck(e.clientY < r.top + r.height / 2 ? 13 : -13, clamp((e.clientX - r.left) / r.width, .1, .9) * 1000); });
  seen(row, () => setTimeout(() => pluck(16, 250 + i * 160), 200 + i * 110));
});

/* 12 ay: deri kesiti */
if ($('#kY')) {
  const cv = $('#kY'); let c, w, h, H = [], m = 12;
  const surf = x => h * .74 + Math.sin(x / w * 5 + .6) * h * .018;
  const build = () => { [c, w, h] = fit(cv); const R = rng(11); H = []; for (let x = -10; x < w + 10; x += 8 + R() * 9) H.push({ x, t: R(), l: h * (.22 + R() * .18), r: 30 + R() * h * .1, a: (R() - .5) * .5 + .2, k: (R() - .3) * 70, w: 1.8 + R() * 2.4, s: R() }); };
  const draw = () => {
    if (!w) return; c.clearRect(0, 0, w, h); c.lineCap = 'round';
    c.fillStyle = '#0F5A52'; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 20) c.lineTo(x, surf(x)); c.lineTo(w, surf(w)); c.lineTo(w, h); c.fill();
    c.strokeStyle = '#7FB8AE'; c.lineWidth = 1.5; c.beginPath(); for (let x = 0; x <= w; x += 20) x ? c.lineTo(x, surf(x)) : c.moveTo(x, surf(x)); c.stroke();
    for (const s of H) {
      const y = surf(s.x), rx = s.x - s.a * s.r * .6;
      c.globalAlpha = 1; c.strokeStyle = '#A9D2CA'; c.lineWidth = s.w * .8; c.beginPath(); c.moveTo(s.x, y); c.lineTo(rx, y + s.r); c.stroke();
      c.fillStyle = '#EEF1EE'; c.beginPath(); c.ellipse(rx, y + s.r, s.w * 1.3, s.w * 2, 0, 0, 7); c.fill();
      const stroke = (len, ox, oy, al, tilt) => { const a = -Math.PI / 2 + s.a + tilt, ex = Math.cos(a) * len, ey = Math.sin(a) * len; c.globalAlpha = al; c.strokeStyle = s.s > .75 ? '#FFFFFF' : s.s > .4 ? '#CFE3DE' : '#EE7A3F'; c.lineWidth = s.w * lerp(.6, 1, clamp(m / 9)); c.beginPath(); c.moveTo(s.x + ox, y + oy); c.quadraticCurveTo(s.x + ox + ex * .5, y + oy + ey * .62, s.x + ox + ex + s.k * len / h, y + oy + ey); c.stroke(); };
      const q = clamp((m - .35 - s.t * .5) / .6); if (q < 1) stroke(h * .07, q * 46, -Math.sin(q * 3.1) * 22 + q * q * 10, 1 - q, q * 1.5);
      const g = knots([[2.6, 0], [4, .1], [6, .36], [8, .64], [12, 1]], m - s.t * .9 + .9 * (m / 12)); if (g > .004) stroke(s.l * g, 0, 0, 1, 0);
    }
    c.globalAlpha = 1;
  };
  build(); draw(); sizers.push(() => { build(); draw(); });
  const caps = $$('.cap'), at = [0, .7, 3.2, 6.4, 10.6];
  const show = v => { m = v; draw(); const i = at.filter(a => v >= a).length - 1; caps.forEach((e, j) => { e.toggleAttribute('data-on', j === i); e.toggleAttribute('data-past', j < i); }); $('#rul').style.transform = `scaleX(${v / 12})`; };
  if (live) scrub($('.yr'), (r, vh) => clamp(-r.top / (r.height - vh)) * 12, show, .12);
}

/* Saç alanları */
{
  const br = ['#0A1F1D', '#3A2114', '#2A170E', '#5B331D', '#8F5530'], ink = '#B8461A', ab = Math.abs;
  const L1 = u => knots([[0, .84], [.62, .54], [1.05, .86]], ab(u)), L0 = u => knots([[0, .5], [.58, .08], [1.05, .86]], ab(u));
  const under = (L, k = 1) => (u, v) => { const e = L(u) - v; return e < 0 ? 0 : e < .05 ? .4 * k : k; }, up = u => -Math.PI / 2 + u * .85;
  const hole = (u, v) => [[-.46, .62, .24, .13], [.42, .72, .2, .11]].some(q => ((u - q[0]) / q[2]) ** 2 + ((v - q[1]) / q[3]) ** 2 < 1);
  const brow = u => .5 + (u < .15 ? (.15 - u) * .16 : (u - .15) ** 2 * .42), bw = u => u < -.8 || u > .7 ? 0 : u < -.6 ? .13 * (u + .8) / .2 : .13 * Math.min(1, (.72 - u) / .6);
  const T = {
    fue: { per: 54, len: 112, d: under(L1), a: up, line: u => L1(u) + .035, ink, inkW: 2.6, intro: true, wave: (u, v) => (L1(u) - v) * 1.1 },
    dhi: { per: 50, len: 92, seed: 8, mess: .35, d: () => 1, a: (u, v, r) => Math.atan2((v - .46) / r * 2, u) + 1.05, z: (u, v) => -Math.hypot(u, v - .46), wave: (u, v) => Math.hypot(u, (v - .46) * 1.6) * .8, intro: true, ink },
    kadin: { per: 50, len: 104, seed: 3, d: (u, v) => { const e = ab(u) - (.04 + v * .12); return e < 0 ? .1 : e < .12 ? .5 : 1; }, a: (u, v) => u > 0 ? .3 + v * .5 : Math.PI - .3 - v * .5, z: (u, v) => v - ab(u) * .4, wave: u => ab(u) },
    sakal: { per: 44, len: 46, lw: 1.3, seed: 5, d: (u, v) => { const e = v - knots([[0, .4], [.12, .36], [.3, .3], [.62, .34], [1.05, .02]], ab(u)); return e < 0 ? 0 : hole(u, v) ? .07 : e < .06 ? .4 : 1; }, a: u => Math.PI / 2 + u * .5, rings: [[-.46, .62, .13, .15], [.42, .72, .11, .13]], ink },
    kas: { per: 11, len: 74, lw: 1.5, seed: 9, mess: .3, d: (u, v) => ab(v - brow(u)) < bw(u) ? .8 : 0, a: (u, v) => u < -.55 ? -1.25 : knots([[-.55, -1.1], [-.1, -.5], [.3, 0], [.9, .55]], u) + (v > brow(u) ? -.25 : .2), z: u => -u, wave: u => (u + 1) / 2, intro: true, ink },
    yfue: { per: 58, len: 78, d: under(L0), a: up, line: u => L1(u) - .04, ink },
    sonra: { per: 54, len: 96, seed: 4, d: under(L1), a: up, wave: (u, v) => L1(u) - v }
  };
  $$('[data-field]').forEach(cv => { const f = field(cv, { colors: br, ...T[cv.dataset.field] }); if (live) { f.set(0); seen(cv, () => setTimeout(() => !dead && f.grow(cv.closest('.pn') ? 2000 : 3400), 300)); } });
  $$('.step').forEach((s, i, a) => { if (live && i < a.length - 1) scrub(a[i + 1], (r, vh) => clamp((vh - r.top) / (vh * .8)), p => { s.firstElementChild.style.transform = `scale(${1 - p * .05})`; }); });
  const kC = $('#kC');
  if (kC) {
    let sh = 'oval', hy = .7, dr = false; const dv = new Float32Array(41), box = kC.parentElement;
    const base = u => { const a = ab(u), c = lerp(.42, .86, hy); return sh === 'duz' ? knots([[0, c], [.6, c - .05], [1.05, c + .02]], a) : sh === 'm' ? knots([[0, c], [.58, c - .44], [1.05, c]], a) : knots([[0, c], [.62, c - .28], [1.05, c + .02]], a); };
    const Lc = u => { const i = clamp((u + 1) / 2) * 40, k = Math.min(39, i | 0); return clamp(base(u) + lerp(dv[k], dv[k + 1], i - k), .04, .95); };
    const f = field(kC, { colors: br, per: 58, len: 124, a: up, d: (u, v) => under(Lc)(u, v), line: u => Lc(u) + .035, ink, inkW: 2.6, intro: true, wave: (u, v) => (Lc(u) - v) * 1.1 });
    const again = g => { f.re(); if (g && live) { f.set(0); f.grow(2600); } else f.set(1); };
    $$('[data-hat]').forEach(b => on(b, 'click', () => { sh = b.dataset.hat; dv.fill(0); $$('[data-hat]').forEach(x => x.setAttribute('aria-pressed', x === b)); again(true); }));
    on($('#hy'), 'input', e => { hy = +e.target.value / 100; again(false); });
    on(box, 'pointerdown', e => { if (e.pointerType === 'mouse') { dr = true; box.setPointerCapture(e.pointerId); } });
    on(box, 'pointermove', e => { if (!dr) return; const r = kC.getBoundingClientRect(), u = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height - .035;
      for (let i = 0; i < 41; i++) { const x = i / 20 - 1, k = Math.exp(-(((x - u) / .16) ** 2)); dv[i] += (y - base(x) - dv[i]) * k; } f.set(1); });
    on(box, 'pointerup', () => { if (dr) { dr = false; again(true); } });
    if (live) { f.set(0); seen(kC, () => f.grow(4200), '0px 0px -40% 0px'); }
  }
  const cmp = $('#cmp'), rg = $('#rg');
  if (cmp) {
    field($('#bO'), { colors: br, a: up, per: 84, len: 70, d: under(L0, .55) }); field($('#bS'), { colors: br, a: up, per: 56, len: 108, d: under(L1) });
    const setX = x => { cmp.style.setProperty('--x', x + '%'); rg.value = x; };
    on(rg, 'input', () => setX(+rg.value));
    on(cmp, 'pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) { const r = cmp.getBoundingClientRect(); setX(clamp((e.clientX - r.left) / r.width * 100, 2, 98)); } });
    if (live) { setX(96); seen(cmp, () => tween(1900, t => setX(lerp(96, 46, t)), t => t < .5 ? 8 * t ** 4 : 1 - Math.pow(-2 * t + 2, 4) / 2), '0px 0px -35% 0px'); }
  }
}
if (live) scrub($('#fan'), (r, vh) => clamp((vh * .95 - r.top) / (vh * .55)), p => { $$('#fan>*').forEach((e, i) => { const k = i - 1; e.style.transform = `translateX(${(1 - p) * -k * 78}%) rotate(${lerp(k * 2, k * 5, p)}deg) translateY(${Math.abs(k) * 10 * p}px)`; }); });
if (live) tick();

})();

/* canlandırma döngüleri: hareket azaltma tercihinde oynatma */
(function(){var v=document.querySelectorAll('.pk video');if(!v.length)return;
if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){v.forEach(function(e){e.removeAttribute('autoplay');e.pause();});return;}
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var p=e.target.play();if(p&&p.catch)p.catch(function(){});}else e.target.pause();});});v.forEach(function(e){io.observe(e);});}})();
