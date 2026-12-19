// InfoMotion Daily (motion-graphics) helpers, 2026-12-19. The helpers of the approved GPS video
// (comparison/eight-full/motion-graphics/build/story.html) moved here unchanged, plus generic pieces for the channel's
// three tools: data over time (num/countUp, bars, graph), places (route, pin, streets) and how things are built (layers).
// Every frame is a pure function of time: one paused GSAP timeline M.tl, seeked by render.mjs. story.js uses M.* only.
'use strict';
const M = (() => {
const S = window.S, DUR = window.DUR, gsap = window.gsap;
const tl = gsap.timeline({ paused: true });
const $ = (id) => { const e = document.getElementById(id); if (!e) throw new Error(`no element #${id}`); return e; };
const add = (parent, html) => (typeof parent === 'string' ? $(parent) : parent).insertAdjacentHTML('beforeend', html);
const AMB = '#FFC23D', CYN = '#3FD8E8', COR = '#FF5C6C', WHT = '#F4F6FB', NAVY = '#0E1430', GREY = '#8C96B3', DIM = '#C9D2E6';

// ---------- word clock: every cue is a word start on the narration ----------
// lines are 'L01'.. (script.txt line 1 = L01) or 0-based numbers; w('L03', 2) = start of the 3rd word of line 3
const LN = {}; S.lines.forEach((l, i) => { LN[l.id] = { s: l.s, e: l.e, w: S.words.filter(x => x.line === i) }; });
const ln = (L) => { const k = typeof L === 'number' ? S.lines[L] && S.lines[L].id : L; if (!LN[k]) throw new Error(`no line ${L} (script has ${S.lines.length})`); return LN[k]; };
const w = (L, i) => { const x = ln(L).w[i]; if (!x) throw new Error(`no word ${i} in line ${L} (${ln(L).w.length} words)`); return x.s; };
const wEnd = (L, i) => ln(L).w[i].e;
const lineS = (L) => ln(L).s, lineE = (L) => ln(L).e;
// at('satellite') = start of the first "satellite"; at('clock', 2) = the second one (punctuation and case ignored)
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9$%µ]/g, '');
function at(word, n = 1, end = false) {
  let k = 0; for (const x of S.words) if (norm(x.w) === norm(word) && ++k === n) return end ? x.e : x.s;
  throw new Error(`word "${word}" #${n} not in narration`);
}

// ---------- motion helpers (same contract as the GPS build) ----------
let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
function X(id, px = 0, py = 0, init = {}) {             // transform state for an SVG group: x, y, s, sx, sy, r about (px, py)
  const el = typeof id === 'string' ? $(id) : id;
  const st = Object.assign({ x: 0, y: 0, s: 1, sx: 1, sy: 1, r: 0 }, init);
  st.ap = () => el.setAttribute('transform', `translate(${st.x.toFixed(2)} ${st.y.toFixed(2)}) translate(${px} ${py}) rotate(${st.r.toFixed(3)}) scale(${(st.s * st.sx).toFixed(4)} ${(st.s * st.sy).toFixed(4)}) translate(${-px} ${-py})`);
  st.ap(); return st;
}
const tw = (st, vars, t) => tl.to(st, Object.assign({}, vars, { onUpdate: st.ap }), t);
const camV = (s, fx, fy, sx = fx, sy = fy) => ({ s, x: sx - fx * s, y: sy - fy * s });
const cam = (st, s, fx, fy, sx, sy, t, dur, ease) => tw(st, Object.assign(camV(s, fx, fy, sx, sy), { duration: dur, ease: ease || 'power2.inOut' }), t);
function drawIn(el, t, dur, ease) {
  el = typeof el === 'string' ? $(el) : el;
  const L = el.getTotalLength(); el.style.strokeDasharray = L; el.style.strokeDashoffset = L;
  tl.to(el, { strokeDashoffset: 0, duration: dur, ease: ease || 'power3.out' }, t);
}
const pop = (sel, t, from = 0, ease = 'back.out(2.4)', dur = .38) => tl.fromTo(sel, { scale: from, opacity: 0 }, { scale: 1, opacity: 1, duration: dur, ease, transformOrigin: '50% 50%' }, t);
const fadeIn = (sel, t, dur = .3, dy = 10) => tl.fromTo(sel, { opacity: 0, y: dy }, { opacity: 1, y: 0, duration: dur, immediateRender: false }, t);
const fadeOut = (sel, t, dur = .25) => tl.to(sel, { opacity: 0, duration: dur }, t);
// time-driven frame function between a and b (seek-safe: the proxy value is the timeline time)
function ticker(a, b, f) { const o = { t: a }; f(a); tl.fromTo(o, { t: a }, { t: b, duration: b - a, ease: 'none', immediateRender: false, onUpdate: () => f(o.t) }, a); }
function count(t, dur, from, to, fn, ease) { const o = { v: from }; fn(from); tl.fromTo(o, { v: from }, { v: to, duration: dur, ease: ease || 'power3.out', immediateRender: false, onUpdate: () => fn(o.v) }, t); }

// ---------- labels ----------
function tag(parent, id, x, y, text, lx, ly, color) {   // pill at (x,y) centre, optional leader to the object at (lx,ly)
  const wdt = text.length * 16 + 44, c = color || DIM;
  add(parent, `<g id="${id}" opacity="0">${lx != null ? `<path id="${id}L" d="M${lx},${ly} L${x},${y}" stroke="${c}" stroke-width="3" fill="none" opacity=".8"/><circle cx="${lx}" cy="${ly}" r="7" fill="${c}"/>` : ''}
    <g id="${id}P"><rect x="${x - wdt / 2}" y="${y - 27}" width="${wdt}" height="54" rx="27" fill="${NAVY}" stroke="${c}" stroke-width="3"/>
    <text x="${x}" y="${y + 10}" text-anchor="middle" font-size="29" fill="#EEF2FA">${text}</text></g></g>`);
}
function showTag(id, t) {
  tl.set('#' + id, { opacity: 1 }, t);
  if (document.getElementById(id + 'L')) drawIn($(id + 'L'), t, .25);
  pop('#' + id + 'P', t + .08, .4);
}
function brackets(parent, id, cx, cy, hw, hh, color, sw) {
  const k = Math.min(hw, hh) * .45;
  const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => `M${cx + a * hw},${cy + b * hh + -b * k} L${cx + a * hw},${cy + b * hh} L${cx + a * hw + -a * k},${cy + b * hh}`).join(' ');
  add(parent, `<path id="${id}" d="${c}" stroke="${color}" stroke-width="${sw}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>`);
}
const showBr = (id, t) => tl.fromTo('#' + id, { opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1, duration: .3, ease: 'expo.out', transformOrigin: '50% 50%' }, t);
function readout(parent, id, cx, cy, wdt, txt, col) {   // mono readout pill; text element is #<id>T
  add(parent, `<g id="${id}" opacity="0"><rect x="${cx - wdt / 2}" y="${cy - 36}" width="${wdt}" height="72" rx="18" fill="${NAVY}" stroke="${col}" stroke-width="3"/>
    <text id="${id}T" class="mono" x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="40" fill="${col}">${txt}</text></g>`);
}
function corner(parent, id, x, y, text, col) {          // top-left label pill (x 64, y 318 sits inside the card corner)
  const wdt = text.length * 17 + 50;
  add(parent, `<g id="${id}" opacity="0"><rect id="${id}B" x="${x}" y="${y}" width="${wdt}" height="60" rx="30" fill="${NAVY}" stroke="${col}" stroke-width="3"/>
    <text id="${id}T" x="${x + 26}" y="${y + 41}" font-size="31" font-weight="700" fill="#fff">${text}</text></g>`);
}
function showCorner(id, t) {
  tl.set('#' + id, { opacity: 1 }, t);
  tl.fromTo('#' + id + 'B', { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: .35, ease: 'expo.out' }, t);
  tl.fromTo('#' + id + 'T', { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: .3 }, t + .12);
}

// ---------- scenes: one <g> per beat inside the card; pop = cut punch layer, cam = camera layer ----------
const SC = {};
function scene(id) {
  add('scenes', `<g id="${id}" style="opacity:0;visibility:hidden"><g id="${id}pop"><g id="${id}cam"></g></g></g>`);
  SC[id] = { g: $(id), pop: $(id + 'pop'), cam: $(id + 'cam') };
  SC[id].cs = X(SC[id].cam);
  return SC[id];
}
const show = (id, a, b) => { if (a === 0) gsap.set(SC[id].g, { autoAlpha: 1 }); else tl.set(SC[id].g, { autoAlpha: 1 }, a);   // a set at 0 never fires on seek(0)
  if (b != null) tl.set(SC[id].g, { autoAlpha: 0 }, b); };
const cutPop = (id, t) => { const st = X(SC[id].pop, 540, 665); tl.fromTo(st, { s: .9 }, { s: 1, duration: .4, ease: 'back.out(2.2)', onUpdate: st.ap }, t); };

// ---------- drawings ----------
function clock(parent, id, cx, cy, r, col, inner) {     // clock ring: ticks, hand, ghost hand and gap arc; .set(angle, ghostAngle)
  let ticks = '';
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6;
    ticks += `<line x1="${(cx + Math.sin(a) * (r - 18)).toFixed(1)}" y1="${(cy - Math.cos(a) * (r - 18)).toFixed(1)}" x2="${(cx + Math.sin(a) * (r - 6)).toFixed(1)}" y2="${(cy - Math.cos(a) * (r - 6)).toFixed(1)}" stroke="${col}" stroke-opacity=".6" stroke-width="${i % 3 ? 3 : 5}" stroke-linecap="round"/>`; }
  const kn = Math.max(9, r * .085);
  add(parent, `<g id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${col}" stroke-opacity=".18" stroke-width="${Math.max(10, r * .1)}"/>
    <circle id="${id}ring" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${col}" stroke-width="5"/>${ticks}${inner || ''}
    <path id="${id}gap" d="" stroke="${AMB}" stroke-width="${Math.max(10, r * .1)}" stroke-opacity=".55" fill="none" stroke-linecap="round"/>
    <g id="${id}gh" opacity="0"><line x1="${cx}" y1="${cy - r * .6}" x2="${cx}" y2="${cy - r - 14}" stroke="${GREY}" stroke-width="7" stroke-linecap="round"/><circle cx="${cx}" cy="${cy - r}" r="${kn}" fill="${GREY}"/></g>
    <g id="${id}h"><line id="${id}hl" x1="${cx}" y1="${cy - r * .6}" x2="${cx}" y2="${cy - r - 14}" stroke="${col}" stroke-width="9" stroke-linecap="round"/><circle id="${id}hk" cx="${cx}" cy="${cy - r}" r="${kn}" fill="${col}" stroke="${NAVY}" stroke-width="3"/></g></g>`);
  const h = $(id + 'h'), gh = $(id + 'gh'), gp = $(id + 'gap');
  const pt = (d) => [cx + r * Math.sin(d * Math.PI / 180), cy - r * Math.cos(d * Math.PI / 180)];
  return {
    set(a, g) {
      h.setAttribute('transform', `rotate(${a.toFixed(2)} ${cx} ${cy})`);
      if (g == null) return;
      gh.setAttribute('transform', `rotate(${g.toFixed(2)} ${cx} ${cy})`);
      const a0 = Math.min(a, g), a1 = Math.max(a, g);
      if (a1 - a0 < 1) { gp.setAttribute('d', ''); return; }
      const [x0, y0] = pt(a0), [x1, y1] = pt(a1);
      gp.setAttribute('d', `M${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 0 1 ${x1.toFixed(1)},${y1.toFixed(1)}`);
    }
  };
}
function streets(parent, x0, y0, x1, y1, step, col, sw) {   // thin generic street grid (never a real city map)
  let m = '';
  for (let x = x0 + step * .4; x < x1; x += step * (.7 + rnd() * .6)) m += `<path d="M${x.toFixed(0)},${y0} L${(x + (rnd() - .5) * 30).toFixed(0)},${y1}" stroke="${col}" stroke-width="${sw}"/>`;
  for (let y = y0 + step * .4; y < y1; y += step * (.7 + rnd() * .6)) m += `<path d="M${x0},${y.toFixed(0)} L${x1},${(y + (rnd() - .5) * 30).toFixed(0)}" stroke="${col}" stroke-width="${sw}"/>`;
  m += `<path d="M${x0},${y0 + (y1 - y0) * .8} L${x1},${y0 + (y1 - y0) * .25}" stroke="${col}" stroke-width="${sw * 2.2}"/>`;
  add(parent, m);
}
const EARTH = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r + 22}" fill="#2B55C4" opacity=".25"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#earthG)"/>
  <circle cx="${cx}" cy="${cy}" r="${r - 10}" fill="none" stroke="#6E95F0" stroke-width="6" stroke-opacity=".55"/>`;

// big number text; countUp animates it. fmt(v) -> string (default: whole number with thousands commas)
const commas = (v, dec = 0) => v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
function num(parent, id, x, y, size, col, { anchor = 'middle', prefix = '', suffix = '', cls = 'big' } = {}) {
  add(parent, `<text id="${id}" class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" fill="#fff" opacity="0">${prefix}<tspan id="${id}V" fill="${col}">0</tspan>${suffix}</text>`);
}
function countUp(id, t, dur, from, to, fmt = (v) => commas(Math.round(v)), ease) {
  tl.set('#' + id, { opacity: 1 }, t);
  count(t, dur, from, to, (v) => { $(id + 'V').textContent = fmt(v); }, ease);
}
// bar chart on a baseline: bars(parent, id, {x, y, w, h, gap, values, max, colors, labels, valueFmt}); growBars(id, t, stagger)
function bars(parent, id, o) {
  const n = o.values.length, gap = o.gap ?? 40, bw = (o.w - gap * (n - 1)) / n, max = o.max ?? Math.max(...o.values.map(Math.abs));
  let m = `<g id="${id}"><line x1="${o.x - 20}" y1="${o.y}" x2="${o.x + o.w + 20}" y2="${o.y}" stroke="#33438A" stroke-width="4"/>`;
  o.values.forEach((v, i) => { const x = o.x + i * (bw + gap), h = o.h * Math.abs(v) / max, c = (o.colors || [])[i] || CYN;
    m += `<rect id="${id}b${i}" x="${x}" y="${o.y - h}" width="${bw}" height="${h}" rx="10" fill="${c}"/>`;
    if (o.labels) m += `<text id="${id}l${i}" x="${x + bw / 2}" y="${o.y + 50}" text-anchor="middle" font-size="30" fill="${DIM}" opacity="0">${o.labels[i]}</text>`;
    m += `<text id="${id}v${i}" class="big" x="${x + bw / 2}" y="${o.y - h - 18}" text-anchor="middle" font-size="44" fill="${c}" opacity="0">${(o.valueFmt || commas)(v)}</text>`; });
  add(parent, m + '</g>'); return { n, values: o.values, fmt: o.valueFmt || commas };
}
function growBars(id, b, t, stagger = .25, dur = .6) {
  for (let i = 0; i < b.n; i++) { const t0 = t + i * stagger;
    tl.fromTo('#' + id + 'b' + i, { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: dur, ease: 'back.out(1.4)', immediateRender: true }, t0);
    tl.set(['#' + id + 'l' + i, '#' + id + 'v' + i], { opacity: 1 }, t0);
    count(t0, dur, 0, b.values[i], (v) => { $(id + 'v' + i).textContent = b.fmt(Math.round(v)); }); }
}
// line graph inside the box (x, y = top-left, w, h); pts = [[x0..1, y0..1], ...] (0,0 bottom-left); drawGraph draws with a tip dot
function graph(parent, id, x, y, wd, ht, pts, col, { dashed = false, axes = true, sw = 7 } = {}) {
  const P = pts.map(([u, v]) => [x + u * wd, y + ht - v * ht]);
  const d = P.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  add(parent, `<g id="${id}">${axes ? `<path d="M${x},${y} L${x},${y + ht} L${x + wd},${y + ht}" stroke="#33438A" stroke-width="4" fill="none"/>` : ''}
    <path id="${id}P" d="${d}" stroke="${col}" stroke-width="${sw}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${dashed ? 'stroke-dasharray="18 14"' : ''} opacity="0"/>
    <circle id="${id}K" r="13" fill="#fff" stroke="${col}" stroke-width="5" opacity="0"/></g>`);
  GR[id] = P; return P;
}
const GR = {};
function drawGraph(id, t, dur, ease = 'power2.inOut', onP) {   // onP(k, x, y) each frame, e.g. to drive a counter with the tip
  const P = GR[id], seg = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i][0], q[1] - P[i][1])), L = seg.reduce((a, b) => a + b, 0);
  tl.set(['#' + id + 'P', '#' + id + 'K'], { opacity: 1 }, t);
  const o = { k: 0 }, f = (k) => {                       // partial polyline up to k of its length (works for dashed lines too)
    let left = L * k, d = `M${P[0][0].toFixed(1)},${P[0][1].toFixed(1)}`, x = P[0][0], y = P[0][1];
    for (let i = 0; i < seg.length && left > 0; i++) { const u = Math.min(1, left / seg[i]); x = P[i][0] + (P[i + 1][0] - P[i][0]) * u; y = P[i][1] + (P[i + 1][1] - P[i][1]) * u;
      d += ` L${x.toFixed(1)},${y.toFixed(1)}`; left -= seg[i]; }
    $(id + 'P').setAttribute('d', d); $(id + 'K').setAttribute('cx', x); $(id + 'K').setAttribute('cy', y); if (onP) onP(k, x, y); };
  f(0); tl.fromTo(o, { k: 0 }, { k: 1, duration: dur, ease, immediateRender: false, onUpdate: () => f(o.k) }, t);
}
// map route: pts in card pixels, drawn as a smooth path; pin(...) drops a map pin at (x, y)
function route(parent, id, pts, col, sw = 9) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; d += ` Q${x0 + (x1 - x0) * .5 + (y1 - y0) * .15},${y0 + (y1 - y0) * .5 - (x1 - x0) * .15} ${x1},${y1}`; }
  add(parent, `<path id="${id}" d="${d}" stroke="${col}" stroke-width="${sw}" fill="none" stroke-linecap="round" opacity="0"/>`);
}
function drawRoute(id, t, dur) { tl.set('#' + id, { opacity: 1 }, t); drawIn($(id), t, dur, 'power2.inOut'); }
function pin(parent, id, x, y, col = COR) {
  add(parent, `<g id="${id}" opacity="0"><g transform="translate(${x} ${y})"><ellipse cx="0" cy="4" rx="16" ry="6" fill="#000" opacity=".35"/>
    <path d="M0,0 C-10,-22 -30,-36 -30,-58 A30,30 0 1 1 30,-58 C30,-36 10,-22 0,0 Z" fill="${col}" stroke="${NAVY}" stroke-width="4"/><circle cx="0" cy="-58" r="11" fill="${NAVY}"/></g></g>`);
}
const dropPin = (id, t) => tl.fromTo('#' + id, { opacity: 0, y: -80 }, { opacity: 1, y: 0, duration: .45, ease: 'bounce.out', immediateRender: false }, t);
// exploded view: n flat isometric slabs stacked at (cx, cy); explode(id, t) lifts them apart, labels slide in
function layers(parent, id, cx, cy, wd, cols, labels, { thick = 26, gap = 95 } = {}) {
  const n = cols.length, hw = wd / 2, hh = wd * .29;
  let m = `<g id="${id}">`;
  for (let i = n - 1; i >= 0; i--) { const c = cols[i];
    m += `<g id="${id}s${i}"><path d="M${cx - hw},${cy} L${cx},${cy + hh} L${cx},${cy + hh + thick} L${cx - hw},${cy + thick} Z" fill="${c}" opacity=".55"/>
      <path d="M${cx + hw},${cy} L${cx},${cy + hh} L${cx},${cy + hh + thick} L${cx + hw},${cy + thick} Z" fill="${c}" opacity=".35"/>
      <path d="M${cx},${cy - hh} L${cx + hw},${cy} L${cx},${cy + hh} L${cx - hw},${cy} Z" fill="${c}" stroke="${NAVY}" stroke-width="3"/>
      ${labels && labels[i] ? `<g id="${id}t${i}" opacity="0"><path d="M${cx + hw - 10},${cy} L${cx + hw + 40},${cy}" stroke="${DIM}" stroke-width="3"/><text x="${cx + hw + 50}" y="${cy + 10}" font-size="30" fill="#EEF2FA">${labels[i]}</text></g>` : ''}</g>`; }
  add(parent, m + '</g>'); return { n, gap };
}
function explode(id, L, t, dur = .8, stagger = .12) {     // layer 0 rises highest; layer n-1 stays put
  for (let i = 0; i < L.n; i++) { const st = X(id + 's' + i), dy = -(L.n - 1 - i) * L.gap;
    tw(st, { y: dy, duration: dur, ease: 'expo.inOut' }, t + i * stagger);
    if (document.getElementById(id + 't' + i)) fadeIn('#' + id + 't' + i, t + dur * .7 + i * stagger, .3, 0); }
}
function arrow(parent, id, x1, y1, x2, y2, col = WHT, sw = 6) {
  const a = Math.atan2(y2 - y1, x2 - x1), k = 22, p = (s) => `${(x2 + k * Math.cos(a + s)).toFixed(1)},${(y2 + k * Math.sin(a + s)).toFixed(1)}`;
  add(parent, `<g id="${id}" opacity="0"><path id="${id}L" d="M${x1},${y1} L${x2},${y2}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" fill="none"/>
    <path d="M${p(Math.PI * .82)} L${x2},${y2} L${p(-Math.PI * .82)}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>`);
}
const showArrow = (id, t, dur = .35) => { tl.set('#' + id, { opacity: 1 }, t); drawIn($(id + 'L'), t, dur); };

// ---------- kinetic type under the card (narrated words only); cnt = [from, to, digits] counts it up ----------
function kword(text, tin, tout, acc, cnt) {
  const lines = text.split('\n'), mx = Math.max(...lines.map(l => l.length));
  const size = Math.min(lines.length > 1 ? 190 : 260, Math.floor(1480 / mx));
  const d = document.createElement('div'); d.className = 'kw' + (acc ? ' acc' : '');
  d.innerHTML = lines.map(l => `<div class="ln" style="font-size:${size}px">${[...l].map(c => `<span class="ch">${c === ' ' ? '&nbsp;' : c}</span>`).join('')}</div>`).join('');
  $('root').appendChild(d);
  const ch = d.querySelectorAll('.ch');
  tl.fromTo(ch, { yPercent: 105, opacity: 1, rotation: 10 }, { yPercent: 0, rotation: 0, duration: .45, ease: 'back.out(1.8)', stagger: .035, immediateRender: false }, tin);
  tl.set(ch, { opacity: 1 }, tin);
  if (cnt) { const [a, b, n] = cnt; count(tin, .7, a, b, (v) => { String(Math.round(v)).padStart(n, ' ').split('').forEach((c, i) => { ch[i].textContent = c; }); }); }
  if (tout != null) tl.to(ch, { yPercent: -105, opacity: 0, duration: .22, ease: 'power3.in', stagger: .015 }, Math.max(tout - .25, tin + .3));   // never before it is in; opacity: descenders (commas) peek below the clip
}

// ---------- captions (chunks from build.py, emphasis in amber) + timeline registration ----------
function finish() {
  const cap = $('cap');
  for (const c of S.caps) {
    const size = Math.min(88, Math.floor(1700 / Math.max(8, c.text.length)));
    const html = c.text.split(' ').map((x, i) => c.emphasis.includes(i) ? `<span class="em">${x}</span>` : x).join(' ');
    tl.set(cap, { innerHTML: `<span style="font-size:${size}px">${html}</span>`, opacity: 1 }, c.s);
    tl.fromTo(cap, { scale: .88 }, { scale: 1, duration: .16, ease: 'back.out(3)', immediateRender: false }, c.s);
    tl.set(cap, { opacity: 0 }, c.e);
  }
  tl.set({}, {}, DUR);
  window.__timelines = { main: tl };
  tl.seek(0, false);
}

return { S, DUR, tl, gsap, $, add, AMB, CYN, COR, WHT, NAVY, GREY, DIM, w, wEnd, at, lineS, lineE, rnd, clamp, smooth, X, tw, camV, cam,
  drawIn, pop, fadeIn, fadeOut, ticker, count, tag, showTag, brackets, showBr, readout, corner, showCorner, scene, show, cutPop,
  clock, streets, EARTH, commas, num, countUp, bars, growBars, graph, drawGraph, route, drawRoute, pin, dropPin, layers, explode,
  arrow, showArrow, kword, finish };
})();
