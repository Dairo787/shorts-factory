// Explainer Atlas engine (flat-vector science, Kurzgesagt-style grammar; never its birds, Duck, palette or logo).
// Reusable parts of the owner-approved comparison reel (comparison/eight-full/kurzgesagt/build/template.html, 2026-12-11):
// deep navy-purple space with drifting, twinkling stars; flat bodies lit from the RIGHT (dark night side on the left,
// soft halo); rounded label pills; zoom-through flashes and diagonal wipes; word-synced white captions at y 1150.
// One GSAP timeline, seeked frame by frame by render.mjs, so every frame is a pure function of time.
// A video = DATA (narration words, from build.py) + story.js, which builds scenes with word-anchored times.
'use strict';
const K = (() => {
  const D = window.DATA, words = D.words, END = D.dur, gsap = window.gsap;
  const tl = gsap.timeline({ paused: true });
  const NS = 'http://www.w3.org/2000/svg', $ = id => document.getElementById(id), ROOT = $('root');
  const C = { pink: '#ff3d8b', teal: '#14b8a6', yellow: '#ffc93b', cyan: '#2fe6ff', orange: '#ff8a3d', violet: '#7c5cff',
    green: '#3fd28f', blue: '#2f8cff', red: '#ff4d6d', lilac: '#b69cff', night: '#170f4a', ink: '#120a3a', white: '#ffffff' };

  // ---------- time: word anchors ----------
  const norm = s => String(s).toLowerCase().replace(/[^a-z0-9$%]/g, '');
  // at('moon') = start of the first "Moon"; at('moon', 2) = the second one; at(17) = word index 17; end=true -> word end
  function at(w, n = 1, end = false) {
    if (typeof w === 'number') { if (!words[w]) throw new Error(`word index ${w} not in narration`); return end ? words[w].e : words[w].s; }
    let k = 0; for (const x of words) if (norm(x.w) === norm(w) && ++k === n) return end ? x.e : x.s;
    throw new Error(`word "${w}" #${n} not in narration`);
  }
  const lineWords = i => { const ws = words.filter(x => x.line === i); if (!ws.length) throw new Error(`line ${i} not in narration`); return ws; };
  const lineStart = i => lineWords(i)[0].s, lineEnd = i => { const ws = lineWords(i); return ws[ws.length - 1].e; };
  const nLines = Math.max(...words.map(w => w.line)) + 1;

  // ---------- svg + rigs (transforms set by hand; tweens are fromTo in time order) ----------
  let seed = 7, uid = 0;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const g = (parent, attrs = {}) => el('g', attrs, parent);
  const RIGS = [], UPD = [];
  function rig(node, ox = 540, oy = 960, init = {}) {
    const st = { x: 0, y: 0, s: 1, sx: 1, sy: 1, r: 0, ...init };
    st._f = () => node.setAttribute('transform', `translate(${st.x.toFixed(2)} ${st.y.toFixed(2)}) translate(${ox} ${oy}) rotate(${st.r.toFixed(3)}) scale(${Math.max(1e-4, st.s * st.sx).toFixed(4)} ${Math.max(1e-4, st.s * st.sy).toFixed(4)}) translate(${-ox} ${-oy})`);
    st._last = { x: st.x, y: st.y, s: st.s, sx: st.sx, sy: st.sy, r: st.r };
    st._f(); RIGS.push(st); return st;
  }
  // move a rig to `to` from where its previous move ended; call in time order per rig
  function mv(st, to, t, d, ease = 'power2.inOut') {
    const from = {}; for (const k in to) from[k] = st._last[k];
    Object.assign(st._last, to);
    tl.fromTo(st, from, { ...to, duration: Math.max(.01, d), ease, immediateRender: false, onUpdate: st._f }, t);
  }
  // camera target for a content rig (origin 540,960): scene point (px,py) lands at screen (cx,cy) with zoom s
  const cam = (px, py, s, cx = 540, cy = 960) => ({ s, x: cx - 540 - s * (px - 540), y: cy - 960 - s * (py - 960) });
  const fade = (node, a, b, t, d, ease = 'power1.inOut') => tl.fromTo(node, { opacity: a }, { opacity: b, duration: d, ease, immediateRender: false }, t);
  function show(node, t0, t1) {
    if (t0 <= 0) gsap.set(node, { visibility: 'visible' }); else { gsap.set(node, { visibility: 'hidden' }); tl.set(node, { visibility: 'visible' }, t0); }
    if (t1 < END) tl.set(node, { visibility: 'hidden' }, t1);
  }
  function loop(t0, t1, period, f, off = 0) {   // f(phase 0..1) repeated from t0 to t1
    const p = { p: 0 }, n = Math.max(0, Math.floor((t1 - t0 - off) / period));
    tl.fromTo(p, { p: 0 }, { p: 1, duration: period, ease: 'none', repeat: n, immediateRender: false, onUpdate: () => f(p.p) }, t0 + off);
    f(0);
  }
  const upd = f => UPD.push(f);                  // f(t) runs every frame after the rigs
  const pop = (node, ox, oy, t, from = 0, d = .4, ease = 'back.out(2.2)') => { const st = rig(node, ox, oy, { s: from }); mv(st, { s: 1 }, t, d, ease); return st; };
  const slideIn = (node, ox, oy, t, dx = 760, dy = 0, d = .6) => { const st = rig(node, ox, oy, { x: dx, y: dy }); mv(st, { x: 0, y: 0 }, t, d, 'back.out(1.3)'); return st; };
  function sparkle(parent, x, y, s, col = '#fff') {
    return el('path', { d: `M${x},${y - s} Q${x},${y} ${x + s},${y} Q${x},${y} ${x},${y + s} Q${x},${y} ${x - s},${y} Q${x},${y} ${x},${y - s}Z`, fill: col }, parent);
  }
  function twinkle(parent, x, y, s, t, col = '#fff') {   // a 4-point star that pops and fades
    const sp = sparkle(parent, x, y, s, col), st = rig(sp, x, y, { s: 0 });
    mv(st, { s: 1.15, r: 45 }, t, .25, 'back.out(3)'); mv(st, { s: 0, r: 90 }, t + .45, .35, 'power2.in');
  }
  function ping(parent, x, y, r0, r1, col, t, d = .6, sw = 6) {   // an expanding ring that fades
    const c = el('circle', { cx: x, cy: y, r: r0, fill: 'none', stroke: col, 'stroke-width': sw, opacity: 0 }, parent);
    tl.fromTo(c, { attr: { r: r0 }, opacity: .95 }, { attr: { r: r1 }, opacity: 0, duration: d, ease: 'power2.out', immediateRender: false }, t);
    return c;
  }
  const blink = (node, t0, t1, period = .9) => loop(t0, t1, period, q => node.setAttribute('opacity', q < .55 ? 1 : .25));
  function label(parent, x, y, text, { size = 40, fill = '#fff', weight = 600, anchor = 'middle', opacity = 1 } = {}) {  // SVG text: moves with the camera
    const e = el('text', { x, y, 'text-anchor': anchor, 'font-family': 'Poppins', 'font-weight': weight, 'font-size': size, fill, opacity }, parent);
    e.textContent = text; return e;
  }
  // dotted line from A to B whose dots appear one by one between t0 and t1
  function dots(parent, A, B, t0, t1, { n = 24, r = 5, col = '#fff', op = .9 } = {}) {
    const grp = g(parent);
    for (let i = 0; i <= n; i++) {
      const q = i / n, d = el('circle', { cx: (A[0] + (B[0] - A[0]) * q).toFixed(1), cy: (A[1] + (B[1] - A[1]) * q).toFixed(1), r, fill: col, opacity: 0 }, grp);
      tl.fromTo(d, { opacity: 0 }, { opacity: op, duration: .08, immediateRender: false }, t0 + q * (t1 - t0));
    }
    return grp;
  }
  // arrow from (x0,y0) to (x1,y1) that draws itself from t over d seconds
  function arrow(parent, x0, y0, x1, y1, t, { col = '#fff', w = 10, d = .45, head = 30 } = {}) {
    const grp = g(parent), L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI;
    const ln = el('line', { x1: x0, y1: y0, x2: x0, y2: y0, stroke: col, 'stroke-width': w, 'stroke-linecap': 'round' }, grp);
    tl.fromTo(ln, { attr: { x2: x0, y2: y0 } }, { attr: { x2: x1 - (x1 - x0) * head * .6 / L, y2: y1 - (y1 - y0) * head * .6 / L }, duration: d, ease: 'power2.out', immediateRender: false }, t);
    const hd = el('path', { d: `M0,0 L${-head},${-head * .62} L${-head},${head * .62} Z`, fill: col, transform: `translate(${x1} ${y1}) rotate(${a.toFixed(2)})`, opacity: 0 }, grp);
    tl.fromTo(hd, { opacity: 0 }, { opacity: 1, duration: .1, immediateRender: false }, t + d * .85);
    return grp;
  }

  // ---------- drawings (flat, lit from the right) ----------
  function planet(parent, cx, cy, r, o) {        // o: base, halo, haloOp, rings, draw(land, cx, cy, r), night (opacity of the dark side)
    const grp = g(parent), id = 'pl' + (uid++);
    const hg = el('radialGradient', { id: id + 'h' }, grp);
    el('stop', { offset: .76, 'stop-color': o.halo, 'stop-opacity': o.haloOp ?? .55 }, hg); el('stop', { offset: 1, 'stop-color': o.halo, 'stop-opacity': 0 }, hg);
    el('circle', { cx, cy, r: r * 1.3, fill: `url(#${id}h)` }, grp);
    const rt = `rotate(-14 ${cx} ${cy})`;
    if (o.rings) el('ellipse', { cx, cy, rx: r * 1.95, ry: r * .36, fill: 'none', stroke: '#a9c2ff', 'stroke-width': Math.max(2, r * .025), opacity: .4, transform: rt }, grp);
    const cp = el('clipPath', { id }, grp); el('circle', { cx, cy, r }, cp);
    const body = g(grp, { 'clip-path': `url(#${id})` });
    el('circle', { cx, cy, r, fill: o.base }, body);
    const land = g(body);
    if (o.draw) o.draw(land, cx, cy, r);
    el('ellipse', { cx: cx - r * .56, cy, rx: r * 1.02, ry: r * 1.26, fill: C.night, opacity: o.night ?? .74 }, body);   // night side (left)
    el('circle', { cx: cx + r * .42, cy: cy - r * .42, r: r * .3, fill: 'url(#hiG)' }, body);
    if (o.rings) el('path', { d: `M${cx - r * 1.95},${cy} A${r * 1.95},${r * .36} 0 0 0 ${cx + r * 1.95},${cy}`, fill: 'none', stroke: '#c6d6ff', 'stroke-width': Math.max(2, r * .025), opacity: .5, transform: rt }, grp);
    return { g: grp, land, body };
  }
  function earthSurf(p, cx, cy, r) {             // fixed shapes (no random), so a loop's last frame can equal frame 0
    for (const [dx, dy, a, b] of [[-1.2, .45, .5, .22], [.2, .55, .45, .2], [1.2, -.1, .4, .2], [-.3, -.75, .45, .16]]) el('ellipse', { cx: cx + dx * r, cy: cy + dy * r, rx: a * r, ry: b * r, fill: '#2875dc', opacity: .7 }, p);
    [[-1.55, -.3, .36, .26], [-1.0, .3, .28, .36], [-.42, -.55, .34, .2], [.05, .18, .32, .26], [.52, -.32, .26, .34], [1.08, .38, .38, .24], [1.5, -.5, .28, .2], [-.12, -.9, .3, .12], [.9, -.75, .22, .13]].forEach(([dx, dy, a, b], i) => {
      const x = cx + dx * r, y = cy + dy * r;
      el('ellipse', { cx: x, cy: y, rx: a * r, ry: b * r, fill: '#3fd28f' }, p);
      el('ellipse', { cx: x + a * r * .55, cy: y - b * r * .5, rx: a * r * .55, ry: b * r * .6, fill: '#3fd28f' }, p);
      el('ellipse', { cx: x - a * r * .5, cy: y + b * r * .55, rx: a * r * .45, ry: b * r * .5, fill: '#3fd28f' }, p);
      if (i % 2 === 0) el('ellipse', { cx: x + a * r * .2, cy: y + b * r * .1, rx: a * r * .42, ry: b * r * .4, fill: '#d9b65c' }, p);
    });
    for (const [dx, dy, a] of [[-.8, -.15, .24], [.35, -.05, .2], [1.3, .1, .26], [-.25, .62, .22], [.75, -.62, .18]]) el('ellipse', { cx: cx + dx * r, cy: cy + dy * r, rx: a * r / 2, ry: Math.max(2, r * .016), fill: '#fff', opacity: .45 }, p);
  }
  function craters(col) {
    return (p, cx, cy, r) => { for (const [dx, dy, a] of [[-.35, -.3, .22], [.3, .25, .18], [.45, -.4, .12], [-.1, .5, .15], [.05, -.02, .1], [-.55, .2, .13], [.62, .05, .08]]) el('ellipse', { cx: cx + dx * r, cy: cy + dy * r, rx: a * r, ry: a * r * .85, fill: col, opacity: .85 }, p); };
  }
  function bands(cols) {
    return (p, cx, cy, r) => { const n = cols.length * 2; for (let k = 0; k < n; k++) { const y = cy - r + (k + .5) * (2 * r / n); el('rect', { x: cx - 2 * r, y: y - r * .05, width: 4 * r, height: r * (.08 + (k % 3) * .05), rx: r * .04, fill: cols[k % cols.length], opacity: .75 }, p); } };
  }
  const BODY = {
    earth: { base: '#2f8cff', halo: '#5fdcff', draw: earthSurf },
    moon: { base: '#d2cce8', halo: '#cfc9ff', haloOp: .35, draw: craters('#a59ec6') },
    mars: { base: '#e0663c', halo: '#ff9a6a', haloOp: .4, draw: craters('#b84a2a') },
    mercury: { base: '#b7aecb', halo: '#d6cff0', haloOp: .3, draw: craters('#8f87a8') },
    venus: { base: '#f2c46b', halo: '#ffe0a0', haloOp: .45, draw: bands(['#e3ac4c', '#f7d58e']) },
    jupiter: { base: '#e8b98a', halo: '#ffd7a8', haloOp: .4, draw: bands(['#c98a5a', '#f3d2a8', '#b9764a']) },
    saturn: { base: '#f0d58c', halo: '#ffe9b0', haloOp: .4, rings: true, draw: bands(['#d9b66a', '#f6e2a8']) },
    uranus: { base: '#8fe3f0', halo: '#b8f4ff', haloOp: .4 },
    neptune: { base: '#4f78ff', halo: '#5b86ff', rings: true, draw: bands(['#6f95ff', '#3a5ee6']) },
  };
  function sun(parent, cx, cy, r) {              // the light source: no night side
    const grp = g(parent);
    el('circle', { cx, cy, r: r * 3.2, fill: 'url(#sunG)' }, grp);
    el('circle', { cx, cy, r, fill: '#ffd36e' }, grp);
    el('circle', { cx: cx + r * .12, cy: cy - r * .12, r: r * .82, fill: '#ffe49a' }, grp);
    el('circle', { cx: cx + r * .3, cy: cy - r * .3, r: r * .35, fill: '#fff3c4', opacity: .8 }, grp);
    return grp;
  }
  function star(parent, x, y, r, col = '#fff') {   // a glowing point star
    const grp = g(parent);
    el('circle', { cx: x, cy: y, r: r * 3, fill: col, opacity: .45, filter: 'url(#blur3)' }, grp);
    el('circle', { cx: x, cy: y, r, fill: '#fff' }, grp);
    return grp;
  }
  function pulse(parent, cols = [C.cyan, '#b4fcff']) {   // a glowing ring with a short trail, travelling along +x (rotate the rig to aim)
    const grp = g(parent), id = 'pt' + (uid++);
    const lg = el('linearGradient', { id, x1: 0, y1: 0, x2: 1, y2: 0 }, grp);
    el('stop', { offset: 0, 'stop-color': cols[0], 'stop-opacity': 0 }, lg); el('stop', { offset: 1, 'stop-color': cols[0], 'stop-opacity': .85 }, lg);
    el('path', { d: 'M-200,0 L-14,-17 L-14,17 Z', fill: `url(#${id})` }, grp);
    el('circle', { cx: 0, cy: 0, r: 42, fill: cols[0], opacity: .45, filter: 'url(#glowS)' }, grp);
    el('circle', { cx: 0, cy: 0, r: 22, fill: 'none', stroke: cols[1], 'stroke-width': 8 }, grp);
    el('circle', { cx: 0, cy: 0, r: 9, fill: '#fff' }, grp);
    return grp;
  }
  // a simple flat person, feet at (x,y), height h, facing right; skin/shirt/pants colours; lit from the right
  function person(parent, x, y, h, { skin = '#f2b48c', shirt = C.teal, pants = '#3b2f86', hair = '#2a1d4f' } = {}) {
    const grp = g(parent), u = h / 100, p = { g: grp };
    el('ellipse', { cx: x - 4 * u, cy: y + 2 * u, rx: 22 * u, ry: 4 * u, fill: C.ink, opacity: .35 }, grp);
    el('rect', { x: x - 13 * u, y: y - 44 * u, width: 11 * u, height: 44 * u, rx: 5 * u, fill: pants }, grp);
    el('rect', { x: x + 1 * u, y: y - 44 * u, width: 11 * u, height: 44 * u, rx: 5 * u, fill: pants }, grp);
    el('rect', { x: x - 3 * u, y: y - 44 * u, width: 15 * u, height: 44 * u, rx: 5 * u, fill: '#fff', opacity: .08 }, grp);
    const body = g(grp); p.body = body;
    el('rect', { x: x - 17 * u, y: y - 78 * u, width: 34 * u, height: 40 * u, rx: 14 * u, fill: shirt }, body);
    el('rect', { x: x - 17 * u, y: y - 78 * u, width: 15 * u, height: 40 * u, rx: 12 * u, fill: C.night, opacity: .28 }, body);
    const arm = g(body); p.arm = arm;            // shoulder at (x+8u, y-72u)
    el('rect', { x: x + 3 * u, y: y - 76 * u, width: 9 * u, height: 32 * u, rx: 4.5 * u, fill: shirt }, arm);
    el('circle', { cx: x + 7.5 * u, cy: y - 44 * u, r: 5 * u, fill: skin }, arm);
    el('circle', { cx: x, cy: y - 89 * u, r: 12 * u, fill: skin }, body);
    el('path', { d: `M${x - 12 * u},${y - 89 * u} A${12 * u},${12 * u} 0 0 1 ${x + 12 * u},${y - 92 * u} Q${x},${y - 96 * u} ${x - 12 * u},${y - 89 * u}Z`, fill: hair }, body);
    el('circle', { cx: x - 5 * u, cy: y - 89 * u, r: 12 * u, fill: C.night, opacity: .18 }, body);
    el('circle', { cx: x + 6 * u, cy: y - 89 * u, r: 1.8 * u, fill: C.ink }, body);
    return p;
  }
  function cell(parent, cx, cy, r, { col = '#ff7aa8', nucleus = '#b0306e' } = {}) {   // a round cell with a nucleus
    const grp = g(parent);
    el('circle', { cx, cy, r: r * 1.15, fill: col, opacity: .25 }, grp);
    el('circle', { cx, cy, r, fill: col }, grp);
    el('circle', { cx: cx - r * .25, cy: cy + r * .1, r: r * .9, fill: C.night, opacity: .16 }, grp);
    el('circle', { cx: cx + r * .1, cy: cy - r * .05, r: r * .36, fill: nucleus }, grp);
    el('circle', { cx: cx + r * .45, cy: cy - r * .45, r: r * .2, fill: '#fff', opacity: .35 }, grp);
    return grp;
  }
  // flat full-frame backdrops for scenes that leave space: body (warm magenta), ocean, sky, ground (cut-away soil)
  const BACKDROP = { body: ['#3d0f3f', '#7a1d52'], ocean: ['#0a3a6b', '#041a3a'], sky: ['#59b7ff', '#c9ecff'], ground: ['#6b3f2a', '#2f1a14'], space: null };
  function backdrop(parent, kind) {
    const cols = BACKDROP[kind]; if (cols === undefined) throw new Error(`unknown backdrop ${kind}`);
    const grp = g(parent);
    if (!cols) { el('rect', { width: 1080, height: 1920, fill: 'url(#spaceG)' }, grp); el('rect', { width: 1080, height: 1920, fill: 'url(#haze)' }, grp); }
    else {
      const id = 'bd' + (uid++), lg = el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, grp);
      el('stop', { offset: 0, 'stop-color': cols[0] }, lg); el('stop', { offset: 1, 'stop-color': cols[1] }, lg);
      el('rect', { width: 1080, height: 1920, fill: `url(#${id})` }, grp);
      for (let i = 0; i < 26; i++) el('circle', { cx: (rnd() * 1080).toFixed(0), cy: (rnd() * 1920).toFixed(0), r: (6 + rnd() * 26).toFixed(0), fill: '#fff', opacity: (.03 + rnd() * .05).toFixed(3) }, grp);
    }
    return grp;
  }

  // ---------- overlays (HTML above the picture; screen-fixed) ----------
  function pill(text, bg, x, y, t0, t1, { out = false, fg = '#fff', size = 40 } = {}) {
    const d = document.createElement('div'); d.className = 'tag'; d.style.background = bg; d.style.color = fg; d.style.fontSize = size + 'px';
    d.innerHTML = `<i></i><span></span>`; d.lastChild.textContent = text; ROOT.insertBefore(d, $('caps'));
    gsap.set(d, { x, y, xPercent: -50, yPercent: -50, transformOrigin: '50% 50%' });
    tl.set(d, { visibility: 'visible' }, t0);
    tl.fromTo(d, { scale: 0, rotation: -6 }, { scale: 1, rotation: 0, duration: .35, ease: 'back.out(2.2)', immediateRender: false }, t0);
    tl.fromTo(d, { y }, { y: y - 10, duration: Math.max(.3, t1 - t0 - .35), ease: 'sine.inOut', immediateRender: false }, t0 + .35);
    if (out) tl.to(d, { scale: 0, duration: .16, ease: 'power2.in' }, t1 - .16);
    tl.set(d, { visibility: 'hidden' }, t1);
    return d;
  }
  // a pill whose number counts from `from` to `to` between tA and tB; fmt(v) -> text
  function counter(x, y, t0, t1, from, to, tA, tB, fmt = v => Math.round(v).toLocaleString('en-US'), bg = C.teal, { size = 44, ease = 'power1.inOut' } = {}) {
    const d = pill(fmt(from), bg, x, y, t0, t1, { size }), sp = d.lastChild, v = { v: from }, f = () => { sp.textContent = fmt(v.v); };
    d.style.minWidth = '300px'; d.style.justifyContent = 'center';
    tl.fromTo(v, { v: from }, { v: to, duration: Math.max(.05, tB - tA), ease, immediateRender: false, onUpdate: f }, tA); f();
    tl.fromTo(d, { scale: 1 }, { scale: 1.12, duration: .08, immediateRender: false }, tB);
    tl.fromTo(d, { scale: 1.12 }, { scale: 1, duration: .3, ease: 'back.out(3)', immediateRender: false }, tB + .08);
    return d;
  }
  const note = (t0, t1, text = 'Not to scale') => { const n = $('note'); n.textContent = text; show(n, t0, t1); };

  // ---------- background: space gradient + stars drifting right to left (template draws the gradient) ----------
  const SG = $('stars');
  for (let i = 0; i < 200; i++) {
    const x = -40 + rnd() * 1760, y = rnd() * 1920, r = rnd() < .85 ? .9 + rnd() * 2 : 2.6 + rnd() * 1.6, o0 = .3 + rnd() * .6;
    const c = el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: r.toFixed(1), fill: rnd() < .55 ? '#7766de' : '#e4deff', opacity: o0.toFixed(2) }, SG);
    if (i % 3 === 0) { const per = 1.4 + rnd() * 1.8, off = rnd() * per; loop(0, END, per, q => c.setAttribute('opacity', (o0 * (.3 + .7 * Math.abs(Math.cos(Math.PI * q)))).toFixed(3)), off); }
  }
  for (let i = 0; i < 18; i++) {
    const x = -40 + rnd() * 1760, y = rnd() * 1920, s = 6 + rnd() * 8, p = sparkle(SG, x, y, s, '#c3b6ff'), per = 2 + rnd() * 2;
    loop(0, END, per, q => { const k = .35 + .65 * Math.abs(Math.sin(Math.PI * q)); p.setAttribute('transform', `translate(${x} ${y}) scale(${k.toFixed(3)}) translate(${-x} ${-y})`); p.setAttribute('opacity', (.3 + .6 * k).toFixed(3)); }, rnd() * per);
  }
  tl.fromTo(SG, { x: 0 }, { x: -560, duration: END, ease: 'none', immediateRender: true }, 0);

  // ---------- scenes ----------
  // scene(t0, t1, {enter, bg, focus, drift}) -> { root, c, cam }. Draw in c with frame coordinates (0..1080, 0..1920);
  // move the camera with mv(cam, K.cam(px, py, zoom, cx, cy), t, d). enter: 'fade' (default), 'zoom' (zoom-through from
  // `focus` [x,y] with a soft flash), 'wipe' (diagonal wipe with a teal stripe), 'cut'. bg: a backdrop name (opaque).
  // drift: a slow push-in over the scene (default on). Scenes are stacked in call order; call them in time order.
  const SC = $('scenes'), FX = $('fx'), scenes = [];
  function scene(t0, t1, { enter = 'fade', bg, focus = [540, 760], drift = true } = {}) {
    if (!(t1 > t0)) throw new Error(`scene ${t0}-${t1}: end must be after start`);
    const root = g(SC), id = 'sc' + (uid++);
    if (bg) backdrop(root, bg);
    const ent = g(root), dr = g(ent), c = g(dr), camR = rig(c, 540, 960);
    const s = { root, t0, t1, enter, opaque: !!bg };
    if (enter === 'fade' && t0 > .05) fade(root, 0, 1, t0 - .12, .25);
    if (enter === 'zoom') {
      const z = rig(ent, 540, 960, cam(focus[0], focus[1], 3.4, 540, 960)); mv(z, { s: 1, x: 0, y: 0 }, Math.max(0, t0 - .12), 1.0, 'power3.out');
      const f = el('circle', { cx: 540, cy: 760, r: 420, fill: '#e9e4ff', opacity: 0, filter: 'url(#glow)' }, FX); fade(f, 0, .16, t0 - .2, .15); fade(f, .16, 0, t0 - .05, .25);
    }
    if (enter === 'wipe') {
      const cp = el('clipPath', { id }, $('defs')), poly = el('polygon', { points: '0,0 0,0 0,0' }, cp); root.setAttribute('clip-path', `url(#${id})`);
      if (!bg) { const bgw = backdrop(root, 'space'); root.insertBefore(bgw, root.firstChild); show(bgw, t0 - .1, t0 + .2); }  // hides the old scene under the wipe
      const stripe = el('polygon', { fill: '#3cf2d0', opacity: 0 }, FX), p = { p: 0 };
      const f = () => { const Lx = 1700 - p.p * 2500; poly.setAttribute('points', `${Lx},-10 2200,-10 2200,1930 ${Lx - 560},1930`); stripe.setAttribute('points', `${Lx - 40},-10 ${Lx},-10 ${Lx - 560},1930 ${Lx - 600},1930`); };
      f(); tl.fromTo(p, { p: 0 }, { p: 1, duration: .28, ease: 'power2.inOut', immediateRender: false, onUpdate: f }, t0 - .1);
      tl.set(stripe, { opacity: 1 }, t0 - .1); tl.set(stripe, { opacity: 0 }, t0 + .18);
      Object.assign(s, { wipeEnd: t0 + .18 });
    }
    if (drift) { const d = rig(dr, 540, 960); mv(d, { s: 1.045 }, t0, t1 - t0 + .3, 'none'); }
    scenes.push(s);
    return { root, c, cam: camR };
  }

  // ---------- captions: 1-4 words, at most 18 characters, break after punctuation; numbers and K.emph words in yellow ----------
  const EMPH = new Set();
  const emph = (...ws) => ws.forEach(w => EMPH.add(norm(w)));
  function captions() {
    const box = $('caps'), chunks = [];
    for (let i = 0; i < nLines; i++) {
      let cur = [];
      const push = () => { if (cur.length) chunks.push(cur); cur = []; };
      for (const w of lineWords(i)) {
        if (cur.length && (cur.length === 4 || [...cur, w].map(x => x.w).join(' ').length > 18)) push();
        cur.push(w);
        if (/[,.;:!?]["')]*$/.test(w.w) && (cur.length > 1 || /[.!?]["')]*$/.test(w.w))) push();
      }
      push();
    }
    chunks.forEach((ws, k) => {
      const s = ws[0].s, nxt = chunks[k + 1], e = nxt ? Math.min(nxt[0].s, ws[ws.length - 1].e + 1.2) : END;
      const d = document.createElement('div'); d.className = 'cap';
      for (const [j, w] of ws.entries()) {
        const b = document.createElement(/[0-9]/.test(w.w) || EMPH.has(norm(w.w)) ? 'b' : 'span'); b.textContent = w.w;
        d.appendChild(b); if (j < ws.length - 1) d.appendChild(document.createTextNode(' '));
      }
      box.appendChild(d);
      gsap.set(d, { yPercent: -50, transformOrigin: '50% 50%', visibility: 'hidden' });
      tl.set(d, { visibility: 'visible' }, s);
      tl.fromTo(d, { scale: .86 }, { scale: 1, duration: .16, ease: 'back.out(2.5)', immediateRender: false }, s);
      tl.set(d, { visibility: 'hidden' }, e);
    });
    return chunks.length;
  }

  // ---------- finish: scene exits (by the next scene's entry), captions, register the timeline ----------
  function finish() {
    scenes.forEach((s, i) => {
      const nx = scenes[i + 1];
      let hideAt = s.t1 + .16;
      if (nx && nx.enter === 'wipe') hideAt = nx.wipeEnd;
      else if (nx && nx.enter === 'cut') hideAt = nx.t0;
      else if (nx && !nx.opaque) { fade(s.root, 1, 0, nx.t0 - .12, .25); hideAt = nx.t0 + .14; }  // crossfade over a shared background
      show(s.root, i === 0 ? 0 : s.t0 - .12, nx ? hideAt : END + 1);
    });
    const n = captions();
    tl.set({}, {}, END);
    const tick = () => { RIGS.forEach(r => r._f()); const t = tl.time(); UPD.forEach(f => f(t)); };
    tl.eventCallback('onUpdate', tick); tick();
    window.__timelines = { main: tl };
    window.__stats = { scenes: scenes.length, captions: n, dur: END };
  }

  return { W: 1080, H: 1920, dur: END, words, tl, gsap, C, at, lineStart, lineEnd, lineWords, nLines, rnd, el, g, rig, mv, cam, fade, show,
    loop, upd, pop, slideIn, sparkle, twinkle, ping, blink, label, dots, arrow, planet, BODY, earthSurf, craters, bands, sun, star,
    pulse, person, cell, backdrop, pill, counter, note, scene, emph, finish };
})();
