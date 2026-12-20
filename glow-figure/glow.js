// Glow-figure engine (Minimalistic Graphics, 2026-12-13). One 1080x1920 canvas, drawn as a pure function of time t,
// so every frame is deterministic for the headless renderer ('hf-seek' event). Look: near-black, white glowing pawn
// figures (the subject lit, others grey), pill tags, tiny spaced caps labels, counters and line charts, word-synced
// captions, one continuous shot (scenes crossfade), slow camera push, film grain, vignette, bloom.
// A video = DATA (narration words, from build.py) + story.js, which calls G.scene(...) with word-anchored times.
'use strict';
const G = (() => {
  const W = 1080, H = 1920, FLOOR = 1180, XF = 0.35;   // canvas, floor line y, scene crossfade seconds
  const cv = document.getElementById('c'), ctx = cv.getContext('2d');
  const buf = document.createElement('canvas'); buf.width = W; buf.height = H; const b = buf.getContext('2d');
  const D = window.DATA, words = D.words, scenes = [], overlays = [];
  const FONT = 'Inter', FONT_HEAD = '"Inter Tight"';

  // ---------- time helpers ----------
  const clamp = (x, a = 0, z = 1) => Math.max(a, Math.min(z, x));
  const ease = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; };
  const out = x => 1 - (1 - clamp(x)) ** 3;
  const back = x => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
  const ramp = (t, a, d = .35) => clamp((t - a) / d);           // 0..1 from time a over d seconds
  const lerp = (a, z, k) => a + (z - a) * k;
  // word time: G.at('car') = start of the first "car"; G.at('car', 2) = second one; G.at(17) = word index 17
  const norm = s => s.toLowerCase().replace(/[^a-z0-9$%]/g, '');
  function at(w, n = 1, end = false) {
    if (typeof w === 'number') return end ? words[w].e : words[w].s;
    let k = 0; for (const x of words) if (norm(x.w) === norm(w) && ++k === n) return end ? x.e : x.s;
    throw new Error(`word "${w}" #${n} not in narration`);
  }
  const lineStart = i => words.find(x => x.line === i).s;
  const lineEnd = i => { const ws = words.filter(x => x.line === i); return ws[ws.length - 1].e; };

  // ---------- deterministic noise ----------
  let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const grain = [0, 1, 2, 3].map(() => { const c = document.createElement('canvas'); c.width = 270; c.height = 480;
    const g = c.getContext('2d'), im = g.createImageData(270, 480);
    for (let i = 0; i < im.data.length; i += 4) { const v = rnd() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 22; }
    g.putImageData(im, 0, 0); return c; });
  const bokeh = Array.from({ length: 9 }, () => ({ x: rnd() * W, y: rnd() * H * .8, r: 30 + rnd() * 90, a: .012 + rnd() * .016, v: (rnd() - .5) * 8 }));

  // ---------- primitives (draw on context c, alpha a) ----------
  function glowOn(c, blur, col = 'rgba(255,255,255,.9)') { c.shadowColor = col; c.shadowBlur = blur; }
  function glowOff(c) { c.shadowBlur = 0; }
  // pawn figure standing on y (feet), height s px. lit: 0 grey .. 1 white glowing
  function pawn(c, x, y, s, { lit = 1, a = 1, label, labelA = 1, cap = false, tie = false } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a;
    const grey = Math.round(lerp(95, 255, lit)), col = `rgb(${grey},${grey},${grey})`;
    const hr = s * .17, by = y - s * .62, bw = s * .26;
    const body = () => { c.beginPath(); c.moveTo(x - bw, y); c.bezierCurveTo(x - bw, by + s * .1, x - bw * .55, by, x, by);
      c.bezierCurveTo(x + bw * .55, by, x + bw, by + s * .1, x + bw, y); c.closePath(); };
    for (const refl of [1, 0]) {                            // mirror reflection on the glossy floor first
      c.save();
      if (refl) { c.translate(0, 2 * y); c.scale(1, -1); c.globalAlpha *= .13; }
      const g = c.createLinearGradient(x - bw, 0, x + bw, 0); g.addColorStop(0, col); g.addColorStop(1, `rgb(${grey * .72|0},${grey * .72|0},${grey * .72|0})`);
      c.fillStyle = g; if (!refl) glowOn(c, 28 * lit); body(); c.fill();
      c.beginPath(); c.arc(x, by - hr * .95, hr, 0, Math.PI * 2); c.fill(); glowOff(c);
      if (tie && !refl) { c.fillStyle = '#111'; c.beginPath(); c.moveTo(x, by + 6); c.lineTo(x - 7, by + s * .2); c.lineTo(x, by + s * .26); c.lineTo(x + 7, by + s * .2); c.fill(); }
      if (cap && !refl) { c.fillStyle = '#111'; c.fillRect(x - hr * 1.3, by - hr * 2, hr * 2.6, hr * .35); }
      c.restore();
    }
    if (label) tag(c, x, y + 44, label, labelA);
    c.restore();
  }
  function crowd(c, cx, y, n, s, gap, { a = 1, lit = 0, highlight = -1, hl = 1 } = {}) {
    for (let i = 0; i < n; i++) pawn(c, cx + (i - (n - 1) / 2) * gap, y, s, { a, lit: i === highlight ? hl : lit });
  }
  function floor(c, a = 1, y = FLOOR) {
    c.save(); const g = c.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, `rgba(255,255,255,${.28 * a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, y, W, 2); c.restore();
  }
  // small all-caps label with wide spacing
  function tag(c, x, y, text, a = 1, size = 22, col = '200,200,200') {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; c.font = `600 ${size}px ${FONT}`; c.letterSpacing = `${size * .18}px`;
    c.textAlign = 'center'; c.fillStyle = `rgb(${col})`; c.fillText(text.toUpperCase(), x, y); c.restore();
  }
  // white pill badge with black caps text; k = 0..1 entrance (scale pop)
  function pill(c, x, y, text, k = 1, size = 30, dark = false) {
    if (k <= 0) return; c.save(); c.font = `700 ${size}px ${FONT}`; c.letterSpacing = `${size * .08}px`;
    const tw = c.measureText(text.toUpperCase()).width, w = tw + size * 1.4, h = size * 1.75, sc = back(k);
    c.translate(x, y); c.scale(sc, sc); c.globalAlpha *= clamp(k * 2);
    glowOn(c, 30, 'rgba(255,255,255,.55)'); c.fillStyle = dark ? '#111' : '#f4f4f4';
    c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h / 2); c.fill(); glowOff(c);
    if (dark) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.stroke(); }
    c.fillStyle = dark ? '#eee' : '#0a0a0a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text.toUpperCase(), 0, 2);
    c.restore();
  }
  // big glowing headline (lines array), k entrance 0..1
  function headline(c, lines, y, size, k = 1, a = 1) {
    if (k <= 0 || a <= 0) return; c.save(); c.globalAlpha *= a * clamp(k * 1.5); c.font = `800 ${size}px ${FONT_HEAD}`;
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; glowOn(c, 50);
    const sc = lerp(1.18, 1, out(k)); c.translate(W / 2, y); c.scale(sc, sc);
    lines.forEach((l, i) => { const [txt, dim] = Array.isArray(l) ? l : [l, false]; c.fillStyle = dim ? 'rgba(255,255,255,.35)' : '#fff';
      c.fillText(txt.toUpperCase(), 0, (i - (lines.length - 1) / 2) * size * 1.08); });
    glowOff(c); c.restore();
  }
  function counter(c, x, y, value, size, { prefix = '$', a = 1, label } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; c.font = `800 ${size}px ${FONT_HEAD}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#fff'; glowOn(c, 45); c.fillText(prefix + (prefix ? Math.round(value).toLocaleString('en-US') : String(Math.round(value))), x, y); glowOff(c);
    if (label) tag(c, x, y + size * .78, label, 1, 24);
    c.restore();
  }
  // outline car; style 'new' (sleek, glowing) or 'old' (boxy, dim); s = length px
  function car(c, x, y, s, { style = 'new', a = 1, lit = 1 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.lineWidth = 4; c.lineJoin = 'round';
    c.strokeStyle = `rgba(255,255,255,${lerp(.35, 1, lit)})`; if (lit > .5) glowOn(c, 24);
    const L = s / 2, h = s * .16, wr = s * .085;
    c.beginPath();
    if (style === 'new') { c.moveTo(-L, -wr); c.lineTo(-L, -h * .9); c.quadraticCurveTo(-L * .55, -h * 1.05, -L * .3, -h * 1.9); c.quadraticCurveTo(L * .1, -h * 2.2, L * .35, -h * 1.15); c.quadraticCurveTo(L * .9, -h, L, -h * .55); c.lineTo(L, -wr); }
    else { c.moveTo(-L, -wr); c.lineTo(-L, -h * 1.2); c.lineTo(-L * .55, -h * 1.25); c.lineTo(-L * .35, -h * 2.3); c.lineTo(L * .4, -h * 2.3); c.lineTo(L * .6, -h * 1.25); c.lineTo(L, -h * 1.15); c.lineTo(L, -wr); }
    c.stroke();
    for (const wx of [-L * .58, L * .58]) { c.beginPath(); c.arc(wx, -wr, wr, 0, Math.PI * 2); c.stroke(); }
    glowOff(c); c.restore();
  }
  function house(c, x, y, s, a = 1) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x - s / 2, y); c.lineTo(x - s / 2, y - s * .6); c.lineTo(x, y - s); c.lineTo(x + s / 2, y - s * .6); c.lineTo(x + s / 2, y); c.stroke();
    c.strokeRect(x - s * .1, y - s * .32, s * .2, s * .32); c.restore();
  }
  // line chart: f(u) in 0..1 for u in 0..1, drawn up to progress p; dashed axis; dot at the tip
  function chart(c, x, y, w, h, f, p, { a = 1, lit = 1, label, dash = false } = {}) {
    if (a <= 0 || p <= 0) return; c.save(); c.globalAlpha *= a; c.lineWidth = 5; c.lineCap = 'round';
    c.strokeStyle = `rgba(255,255,255,${lerp(.35, 1, lit)})`; if (lit > .5) glowOn(c, 26); if (dash) c.setLineDash([14, 12]);
    c.beginPath(); const n = 80;
    for (let i = 0; i <= n * p; i++) { const u = i / n; const px = x + u * w, py = y - f(u) * h; i ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.stroke(); c.setLineDash([]); const u = p, tx = x + u * w, ty = y - f(u) * h;
    c.fillStyle = '#fff'; c.beginPath(); c.arc(tx, ty, 9, 0, Math.PI * 2); c.fill(); glowOff(c);
    if (label) tag(c, tx, ty - 30, label, clamp(p * 3), 22);
    c.restore();
  }
  function axis(c, x, y, w, h, a = 1) {
    c.save(); c.globalAlpha *= a * .5; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x, y); c.lineTo(x + w, y); c.stroke(); c.restore();
  }
  function spotlight(c, x, y, a = 1, wTop = 70, wBot = 260) {
    if (a <= 0) return; c.save(); const g = c.createLinearGradient(0, 0, 0, y);
    g.addColorStop(0, `rgba(255,255,255,0)`); g.addColorStop(1, `rgba(255,255,255,${.16 * a})`);
    c.fillStyle = g; c.beginPath(); c.moveTo(x - wTop, 0); c.lineTo(x + wTop, 0); c.lineTo(x + wBot, y); c.lineTo(x - wBot, y); c.fill();
    c.fillStyle = `rgba(255,255,255,${.08 * a})`; c.beginPath(); c.ellipse(x, y, wBot, 26, 0, 0, Math.PI * 2); c.fill(); c.restore();
  }
  function ring(c, x, y, k, rMax = 220) {                       // expanding pulse ring, k 0..1
    if (k <= 0 || k >= 1) return; c.save(); c.strokeStyle = `rgba(255,255,255,${.6 * (1 - k)})`; c.lineWidth = 4 * (1 - k) + 1;
    c.beginPath(); c.arc(x, y, rMax * out(k), 0, Math.PI * 2); c.stroke(); c.restore();
  }
  function arrow(c, x1, y1, x2, y2, p = 1, a = 1) {
    if (p <= 0) return; c.save(); c.globalAlpha *= a; c.strokeStyle = '#fff'; c.lineWidth = 4; glowOn(c, 16);
    const ex = lerp(x1, x2, p), ey = lerp(y1, y2, p); c.beginPath(); c.moveTo(x1, y1); c.lineTo(ex, ey); c.stroke();
    if (p > .9) { const an = Math.atan2(y2 - y1, x2 - x1); c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex - 22 * Math.cos(an - .5), ey - 22 * Math.sin(an - .5));
      c.moveTo(ex, ey); c.lineTo(ex - 22 * Math.cos(an + .5), ey - 22 * Math.sin(an + .5)); c.stroke(); }
    glowOff(c); c.restore();
  }


  // ---------- extra props (2026-12-16, WireFocus batch; additive) ----------
  const stroke = (c, lit) => { c.strokeStyle = `rgba(255,255,255,${lerp(.35, 1, lit)})`; c.lineWidth = 4; c.lineJoin = 'round'; if (lit > .5) glowOn(c, 22); };
  // phone outline, s = height px; screen text optional
  function phone(c, x, y, s, { a = 1, lit = 1, text, glowScreen = 0 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; stroke(c, lit); const w = s * .5;
    c.beginPath(); c.roundRect(x - w / 2, y - s / 2, w, s, s * .08); c.stroke();
    if (glowScreen > 0) { c.fillStyle = `rgba(255,255,255,${.18 * glowScreen})`; c.beginPath(); c.roundRect(x - w / 2 + 8, y - s / 2 + 14, w - 16, s - 28, s * .05); c.fill(); }
    glowOff(c); if (text) { c.font = `800 ${s * .12}px ${FONT_HEAD}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; glowOn(c, 20); c.fillText(text, x, y); glowOff(c); }
    c.restore();
  }
  // stack of n banknotes (outlined, with a $), s = width px
  function cash(c, x, y, s, n = 1, { a = 1, lit = 1 } = {}) {
    if (a <= 0 || n <= 0) return; c.save(); c.globalAlpha *= a; const h = s * .45;
    for (let i = 0; i < n; i++) { const yy = y - i * 7; c.fillStyle = '#050505'; c.beginPath(); c.roundRect(x - s / 2, yy - h, s, h, 6); c.fill(); stroke(c, lit); c.stroke(); glowOff(c); }
    c.font = `800 ${h * .55}px ${FONT_HEAD}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = `rgba(255,255,255,${lerp(.4, 1, lit)})`; c.fillText('$', x, y - (n - 1) * 7 - h / 2);
    c.restore();
  }
  function card(c, x, y, s, { a = 1, lit = 1, rot = 0 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); stroke(c, lit); const h = s * .63;
    c.beginPath(); c.roundRect(-s / 2, -h / 2, s, h, 14); c.stroke(); c.strokeRect(-s / 2 + s * .1, -h * .15, s * .18, h * .22); glowOff(c);
    c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-s / 2 + s * .1, h * .22, s * .6, 5); c.restore();
  }
  // light bulb; k 0..1 = off..on
  function bulb(c, x, y, s, k = 1, a = 1) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; stroke(c, Math.max(.3, k)); const r = s * .32;
    c.beginPath(); c.arc(x, y - s * .2, r, Math.PI * .8, Math.PI * 2.2); c.lineTo(x + r * .45, y + s * .18); c.lineTo(x - r * .45, y + s * .18); c.closePath(); c.stroke();
    c.beginPath(); c.moveTo(x - r * .4, y + s * .26); c.lineTo(x + r * .4, y + s * .26); c.moveTo(x - r * .3, y + s * .33); c.lineTo(x + r * .3, y + s * .33); c.stroke(); glowOff(c);
    if (k > 0) { const g = c.createRadialGradient(x, y - s * .2, 0, x, y - s * .2, s * 1.2); g.addColorStop(0, `rgba(255,255,255,${.35 * k})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - s * 1.2, y - s * 1.4, s * 2.4, s * 2.4); }
    c.restore();
  }
  // outlined box with a caps label inside (a parcel, a bill, a block of money...)
  function box(c, x, y, w, h, text, { a = 1, lit = 1, fill = false, size = 24 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; stroke(c, lit);
    c.fillStyle = fill ? 'rgba(255,255,255,.92)' : '#050505'; c.beginPath(); c.roundRect(x - w / 2, y - h, w, h, 8); c.fill(); c.stroke(); glowOff(c);
    if (text) { c.font = `700 ${size}px ${FONT}`; c.letterSpacing = `${size * .08}px`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = fill ? '#0a0a0a' : `rgba(255,255,255,${lerp(.5, 1, lit)})`; c.fillText(text.toUpperCase(), x, y - h / 2 + 1); }
    c.restore();
  }
  // calendar page with big text (a month, a day)
  function calendar(c, x, y, s, text, { a = 1, lit = 1 } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; stroke(c, lit);
    c.beginPath(); c.roundRect(x - s / 2, y - s / 2, s, s, 14); c.stroke(); c.beginPath(); c.moveTo(x - s / 2, y - s * .22); c.lineTo(x + s / 2, y - s * .22); c.stroke(); glowOff(c);
    c.font = `800 ${s * .3}px ${FONT_HEAD}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(text, x, y + s * .12); c.restore();
  }
  // vertical bar growing to height h*k from baseline y, with an optional label above and caption below
  function bar(c, x, y, w, h, k, { a = 1, lit = 1, top, under } = {}) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; const hh = h * clamp(k);
    c.fillStyle = `rgba(255,255,255,${lerp(.3, .95, lit)})`; if (lit > .5) glowOn(c, 24); c.beginPath(); c.roundRect(x - w / 2, y - hh, w, hh, 8); c.fill(); glowOff(c);
    if (top && k > .05) tag(c, x, y - hh - 26, top, clamp(k * 3), 26, '255,255,255');
    if (under) tag(c, x, y + 44, under, 1, 22);
    c.restore();
  }
  // a cross-out X over a point, p 0..1 drawn
  function cross(c, x, y, s, p = 1, a = 1) {
    if (p <= 0) return; c.save(); c.globalAlpha *= a; c.strokeStyle = '#fff'; c.lineWidth = 6; c.lineCap = 'round'; glowOn(c, 16);
    const p1 = clamp(p * 2), p2 = clamp(p * 2 - 1); c.beginPath(); c.moveTo(x - s, y - s); c.lineTo(lerp(x - s, x + s, p1), lerp(y - s, y + s, p1));
    if (p2 > 0) { c.moveTo(x + s, y - s); c.lineTo(lerp(x + s, x - s, p2), lerp(y - s, y + s, p2)); } c.stroke(); glowOff(c); c.restore(); }
  // ---------- captions: word groups, spoken words white, upcoming dim ----------
  // swear words show censored on screen, first vowel starred: "b*tch", "f*cking" (owner, 2026-12-20); the voice says them in full
  const SWEAR = /^(mother)?(fuck\w*|shit\w*|bitch\w*|bastard\w*|asshole\w*|ass|dick|dicks|piss\w*)$/i;
  const censor = w => { const m = w.match(/^([^A-Za-z]*)([A-Za-z]+)(.*)$/);
    return m && SWEAR.test(m[2]) ? m[1] + m[2].replace(/(mother)?(\w)([^aeiou]*)[aeiou]/i, '$1$2$3*') + m[3] : w; };
  const groups = []; { let g = [];
    words.forEach((x, i) => { g.push(i); const brk = /[.,!?;:]$/.test(x.w) || g.length >= 3 || (words[i + 1] && words[i + 1].line !== x.line);
      if (brk || i === words.length - 1) { groups.push(g); g = []; } }); }
  function captions(c, t, y = 1470, size = 64) {
    const gi = groups.findIndex((g, k) => t >= words[g[0]].s - .05 && (k === groups.length - 1 || t < words[groups[k + 1][0]].s - .05));
    if (gi < 0) return; const g = groups[gi], last = words[g[g.length - 1]];
    if (t > last.e + .6 && gi === groups.length - 1) return;
    c.save(); c.font = `700 ${size}px ${FONT}`; c.textBaseline = 'middle';
    const parts = g.map(i => censor(words[i].w.replace(/[.,;:]$/, ''))), widths = parts.map(p => c.measureText(p).width), sp = size * .28;
    let x = W / 2 - (widths.reduce((s, v) => s + v, 0) + sp * (parts.length - 1)) / 2;
    const k = ramp(t, words[g[0]].s - .05, .12);
    parts.forEach((p, j) => { const said = t >= words[g[j]].s - .02; c.fillStyle = said ? '#fff' : 'rgba(255,255,255,.32)';
      if (said) glowOn(c, 22, 'rgba(255,255,255,.6)'); c.fillText(p, x, y + (1 - k) * 14); glowOff(c); x += widths[j] + sp; });
    c.restore();
  }

  // ---------- scenes ----------
  // G.scene(t0, t1, draw(c, lt, t)) - lt = seconds since t0; scenes crossfade over XF; camera pushes in 4% per scene
  function scene(t0, t1, draw, { push = .04 } = {}) { scenes.push({ t0, t1, draw, push }); }
  function overlay(draw) { overlays.push(draw); }

  function background(c, t) {
    c.fillStyle = '#050505'; c.fillRect(0, 0, W, H);
    for (const o of bokeh) { c.fillStyle = `rgba(255,255,255,${o.a})`; c.beginPath(); c.arc(o.x + Math.sin(t * .2 + o.r) * 20, o.y + t * o.v % 60, o.r, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.05)'; for (let gx = 60; gx < W; gx += 60) for (let gy = 60; gy < H; gy += 60) c.fillRect(gx, gy, 2, 2);
  }
  function draw(t) {
    background(b, t);
    for (const s of scenes) {
      const a = Math.min(clamp((t - s.t0 + XF) / XF), clamp((s.t1 + XF - t) / XF));
      if (a <= 0) continue;
      b.save(); b.globalAlpha = a; const k = 1 + s.push * ease((t - s.t0) / Math.max(.1, s.t1 - s.t0));
      b.translate(W / 2, FLOOR - 200); b.scale(k, k); b.translate(-W / 2, -(FLOOR - 200));
      s.draw(b, t - s.t0, t); b.restore();
    }
    for (const o of overlays) { b.save(); o(b, t); b.restore(); }
    // bloom: blurred copy added on top, then vignette and grain
    ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.drawImage(buf, 0, 0);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .22; ctx.filter = 'blur(18px)'; ctx.drawImage(buf, 0, 0);
    ctx.filter = 'none'; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    const v = ctx.createRadialGradient(W / 2, H * .45, H * .2, W / 2, H * .45, H * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.75)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'overlay'; ctx.drawImage(grain[Math.floor(t * 24) % 4], 0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
  }
  function start() {
    window.addEventListener('hf-seek', e => draw(e.detail.time));
    document.fonts.ready.then(() => draw(0));
    window.__glowDraw = draw;
  }
  return { W, H, FLOOR, clamp, ease, out, back, ramp, lerp, at, lineStart, lineEnd, pawn, crowd, floor, tag, pill, headline, counter,
           car, house, chart, axis, spotlight, ring, arrow, phone, cash, card, bulb, box, calendar, bar, cross, captions, scene, overlay, start, dur: D.dur };
})();
