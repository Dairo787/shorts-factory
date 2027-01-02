// WireFocus "rich" scene library (owner-approved look, 2027-01-02). Sits on top of glow.js without changing it: G keeps the
// clock, captions, bloom, vignette and grain; this file adds places, props, a figure with arms, a moving camera per shot,
// a reflecting floor and transitions. R.shot(...) replaces G.scene(...).
// Brightness ladder (the anti-chaos rule): You = 1 with glow, the thing being talked about = 1, other people = .5,
// props = .6, the room = .2 to .35. Nothing else may be bright.
'use strict';
const R = (() => {
  const { W, H, clamp, ease, out, back, ramp, lerp } = G, PI2 = Math.PI * 2;
  const CX = W / 2, CY = 760;                                    // the camera's centre on screen
  const grey = (v, a = 1) => { v = Math.round(255 * clamp(v)); return `rgba(${v},${v},${v},${a})`; };
  const DARK = '#0a0a0a';
  // run fn with saved state, moved to x,y, scaled, rotated, with alpha
  function put(c, x, y, fn, { s = 1, sx, sy, r = 0, a = 1 } = {}) {
    if (a <= 0 || s === 0) return; c.save(); c.globalAlpha *= clamp(a); c.translate(x, y); if (r) c.rotate(r); c.scale(sx ?? s, sy ?? s); fn(c); c.restore();
  }
  const line = (c, lit, w = 4) => { c.strokeStyle = grey(lit); c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.shadowColor = '#fff'; c.shadowBlur = lit > .85 ? 16 : 0; };
  const path = (c, pts, close) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); if (close) c.closePath(); };
  function seg(c, pts, lit, w = 4) { c.save(); line(c, lit, w); path(c, pts); c.stroke(); c.restore(); }
  function rect(c, x, y, w, h, lit, { fill = DARK, r = 8, lw = 4 } = {}) {
    c.save(); if (fill) { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
    if (lit != null) { line(c, lit, lw); c.beginPath(); c.roundRect(x, y, w, h, r); c.stroke(); } c.restore();
  }
  function disc(c, x, y, r, fill, lit, lw = 4) {
    c.save(); c.beginPath(); c.arc(x, y, Math.max(0, r), 0, PI2); if (fill) { c.fillStyle = fill; c.fill(); } if (lit != null) { line(c, lit, lw); c.stroke(); } c.restore();
  }
  function text(c, x, y, s, size, lit = 1, { align = 'center', head = true, dark = false, sp = 0 } = {}) {
    c.save(); c.font = head ? `800 ${size}px "Inter Tight"` : `700 ${size}px Inter`; c.letterSpacing = `${sp}px`; c.textAlign = align; c.textBaseline = 'middle';
    c.fillStyle = dark ? '#0a0a0a' : grey(lit); if (!dark && lit > .9) { c.shadowColor = '#fff'; c.shadowBlur = 18; } c.fillText(s, x, y + size * .04); c.restore();
  }
  function glow(c, x, y, r, a) { if (a <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, grey(1, a)); g.addColorStop(1, grey(1, 0)); c.save(); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); }

  // ---------- the figure: same bell body and round head as G.pawn, plus arms ----------
  // side: seen from the side, both arms start at the front shoulder. x,y = middle of the base; s = height unit. armL / armR = hand position [dx,dy] in units of s from the shoulder (y down).
  function fig(c, x, y, s, { lit = 1, armL, armR, lean = 0, tie = false, squash = 1, hairline = true, side = false } = {}) {
    c.save(); c.translate(x, y); c.rotate(lean); c.scale(2 - squash, squash);
    const hr = s * .17, by = -s * .62, bw = s * .26, col = grey(lerp(.3, 1, lit)), col2 = grey(lerp(.2, .74, lit));
    const g = c.createLinearGradient(-bw, 0, bw, 0); g.addColorStop(0, col); g.addColorStop(1, col2);
    c.fillStyle = g; c.shadowColor = '#fff'; c.shadowBlur = lit > .8 ? 30 : 0;
    c.beginPath(); c.moveTo(-bw, 0); c.bezierCurveTo(-bw, by + s * .1, -bw * .55, by, 0, by); c.bezierCurveTo(bw * .55, by, bw, by + s * .1, bw, 0); c.closePath(); c.fill();
    c.beginPath(); c.arc(0, by - hr * .95, hr, 0, PI2); c.fill(); c.shadowBlur = 0;
    if (tie) { c.fillStyle = '#111'; path(c, [[0, by + s * .03], [-s * .035, by + s * .22], [0, by + s * .3], [s * .035, by + s * .22]], true); c.fill(); }
    for (const [sgn, h] of [[-1, armL], [1, armR]]) {
      if (!h) continue;
      const sx = (side ? 1 : sgn) * bw * .62 - (side && sgn < 0 ? s * .03 : 0), sh = by + s * .17, hx = sx + h[0] * s, hy = sh + h[1] * s, sy = sh - s * .07 * clamp(-h[1] * 2.5);   // a raised arm starts higher, at the shoulder
      const mx = (sx + hx) / 2 + (side ? 1 : sgn) * s * .05, my = (sy + hy) / 2 + s * .07;                 // a soft elbow
      for (const [w, st] of hairline ? [[s * .115, 'rgba(0,0,0,.55)'], [s * .085, h[0] * sgn > 0 ? col : col2]] : [[s * .085, col]]) {
        c.strokeStyle = st; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(mx, my, hx, hy); c.stroke();
      }
      c.fillStyle = col; c.beginPath(); c.arc(hx, hy, s * .056, 0, PI2); c.fill();
    }
    c.restore();
  }
  // where the hand of fig() ends up on the page (no lean)
  const hand = (x, y, s, sgn, h) => [x + sgn * s * .26 * .62 + h[0] * s, y - s * .45 + h[1] * s];
  const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

  // ---------- props ----------
  // one hour of your life: a square block with a clock face. x,y = middle. label: a word under the clock (SAT, SUN)
  function hour(c, x, y, s, { lit = 1, solid = true, label, r = 0, a = 1, turn = 0 } = {}) {
    put(c, x, y, c => {
      const on = solid && lit > .5; c.save(); if (on) { c.shadowColor = '#fff'; c.shadowBlur = 26 * lit; }
      c.fillStyle = on ? grey(lerp(.45, 1, lit)) : DARK; c.beginPath(); c.roundRect(-s / 2, -s / 2, s, s, s * .14); c.fill(); c.restore();
      if (!on) { c.save(); line(c, lerp(.25, .7, lit), Math.max(2, s * .035)); c.beginPath(); c.roundRect(-s / 2, -s / 2, s, s, s * .14); c.stroke(); c.restore(); }
      const ink = on ? '#0a0a0a' : grey(lerp(.3, .75, lit)), cy = label ? -s * .12 : 0, cr = label ? s * .24 : s * .31;
      c.strokeStyle = ink; c.lineWidth = Math.max(2, s * .05); c.lineCap = 'round'; c.beginPath(); c.arc(0, cy, cr, 0, PI2); c.stroke();
      c.beginPath(); c.moveTo(0, cy); c.lineTo(Math.sin(turn) * cr * .62, cy - Math.cos(turn) * cr * .62); c.moveTo(0, cy); c.lineTo(cr * .45, cy + cr * .12); c.stroke();
      if (label) { c.font = `800 ${s * .25}px "Inter Tight"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = ink; c.fillText(label, 0, s * .32); }
    }, { r, a });
  }
  function web(c, x, y, s, a = 1) {                                // cobweb in a corner (fans out right and down from x,y)
    if (a <= 0) return; c.save(); c.globalAlpha *= a; c.strokeStyle = grey(.62); c.lineWidth = 2; const n = 4, an = i => (i / n) * Math.PI / 2;
    for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(an(i)) * s, y + Math.sin(an(i)) * s); c.stroke(); }
    for (const q of [.35, .62, .88]) { c.beginPath(); for (let i = 0; i <= n; i++) { const px = x + Math.cos(an(i)) * s * q, py = y + Math.sin(an(i)) * s * q;
      if (!i) c.moveTo(px, py); else { const m = (an(i) + an(i - 1)) / 2; c.quadraticCurveTo(x + Math.cos(m) * s * q * .84, y + Math.sin(m) * s * q * .84, px, py); } } c.stroke(); }
    c.restore();
  }
  // price tag hanging from a string whose top is at y0
  function price(c, x, y, s, txt, { lit = 1, y0, webA = 0, r = 0, solid = false, a = 1 } = {}) {
    const h = s * .46; c.save(); c.globalAlpha *= a; if (y0 != null) seg(c, [[x, y0], [x, y - h * .62]], .45, 3); c.restore();
    put(c, x, y, c => {
      c.save(); line(c, lit, 5); c.fillStyle = solid ? '#fff' : DARK;
      path(c, [[-s / 2, -h * .28], [-s * .36, -h / 2], [s * .36, -h / 2], [s / 2, -h * .28], [s / 2, h / 2], [-s / 2, h / 2]], true); c.fill(); c.stroke(); c.restore();
      disc(c, 0, -h * .36, h * .07, solid ? '#0a0a0a' : null, solid ? null : lit, 3);
      text(c, 0, h * .09, txt, h * .46, lit, { dark: solid }); web(c, -s / 2, -h * .28, s * .42, webA); put(c, s / 2, h / 2, c => web(c, 0, 0, s * .22, webA), { r: Math.PI });
    }, { r, a });
  }
  function coin(c, x, y, r, { a = 1, sq = 1, txt = '$' } = {}) { put(c, x, y, c => { c.save(); c.shadowColor = '#fff'; c.shadowBlur = 20; disc(c, 0, 0, r, '#fff'); c.restore(); disc(c, 0, 0, r * .8, null, .1, 2); text(c, 0, 0, txt, r * (txt.length > 1 ? .78 : 1.15), 0, { dark: true }); }, { sx: sq, sy: 1, a }); }
  function lamp(c, x, y, { on = 1, top = -400, w = 250, toY = 1330, a = .1 } = {}) {   // pendant lamp, shade bottom at y
    seg(c, [[x, top], [x, y - 46]], .3, 3); c.save(); c.fillStyle = '#111'; line(c, lerp(.35, .7, on), 3); path(c, [[x - 20, y - 46], [x + 20, y - 46], [x + 62, y], [x - 62, y]], true); c.fill(); c.stroke(); c.restore();
    if (on > 0) { c.save(); const g = c.createLinearGradient(0, y, 0, toY); g.addColorStop(0, grey(1, a * 2 * on)); g.addColorStop(1, grey(1, 0)); c.fillStyle = g; path(c, [[x - 58, y], [x + 58, y], [x + w, toY], [x - w, toY]], true); c.fill(); c.restore(); glow(c, x, y, 70, .5 * on); }
  }
  // window with a skyline; sun / moon at sky phase p: 0..1 crosses the window, kind 'sun' | 'moon'
  const SKY = [.35, .62, .44, .8, .5, .7, .3, .58, .75, .42];
  function win(c, x, y, w, h, { p = .7, kind = 'moon', day = 0, lit = .4, seed = 0 } = {}) {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, grey(lerp(.03, .2, day))); g.addColorStop(1, grey(lerp(.1, .42, day))); c.fillStyle = g; c.fillRect(x, y, w, h);
    if (p > -.1 && p < 1.1) { const mx = x + w * p, my = y + h * (.62 - .42 * Math.sin(Math.PI * clamp(p))), r = w * .075; glow(c, mx, my, r * 4, kind === 'sun' ? .5 : .28); disc(c, mx, my, r, '#fff'); if (kind === 'moon') disc(c, mx + r * .5, my - r * .25, r * .86, grey(.07)); }
    const n = 7, bw = w / n; for (let i = 0; i < n; i++) { const bh = h * .62 * SKY[(i + seed) % 10], bx = x + i * bw; c.fillStyle = '#050505'; c.fillRect(bx, y + h - bh, bw * .94, bh); c.fillStyle = grey(.6, lerp(.75, .1, day));
      for (let a = 0; a < 3; a++) for (let b = 0; b < bh / 26 - 1; b++) if ((a * 7 + b * 5 + i * 3 + seed) % 4 < 2) c.fillRect(bx + bw * (.16 + a * .26), y + h - bh + 12 + b * 26, bw * .13, 9); }
    c.restore(); rect(c, x, y, w, h, lit, { fill: null, r: 4, lw: 5 }); seg(c, [[x + w / 2, y], [x + w / 2, y + h]], lit, 3); seg(c, [[x, y + h / 2], [x + w, y + h / 2]], lit, 3); rect(c, x - 16, y + h, w + 32, 16, lit, { r: 3 });
  }
  function desk(c, x, y, w, h, lit = .6) { rect(c, x - w / 2, y - h, w, 22, lit, { r: 5 }); seg(c, [[x - w / 2 + 34, y - h + 22], [x - w / 2 + 34, y]], lit, 5); seg(c, [[x + w / 2 - 34, y - h + 22], [x + w / 2 - 34, y]], lit, 5); }
  function monitor(c, x, y, s, lit = .8, scr = .2, rows = 3, t = 0) {    // y = foot of the stand
    rect(c, x - s * .1, y - s * .2, s * .2, s * .2, lit * .8, { r: 3, lw: 3 }); rect(c, x - s * .55, y - s * .9, s * 1.1, s * .72, lit, { fill: grey(scr * .5), r: 10 });
    for (let i = 0; i < rows; i++) { const k = clamp((t * 1.7 + i * .37) % 1.3); c.fillStyle = grey(.75, .8); c.fillRect(x - s * .43, y - s * (.76 - i * .17), s * .8 * (i === rows - 1 ? k : .55 + .4 * ((i * 7 + 3) % 5) / 5), s * .055); }
  }
  function plant(c, x, y, k, lit = .55) { rect(c, x - 26, y - 44, 52, 44, lit, { r: 6 }); for (let i = 0; i < 5; i++) { const q = clamp(k * 1.6 - i * .15); if (q <= 0) continue; const s = i % 2 ? 1 : -1, hh = (50 + i * 26) * q; c.save(); line(c, lit, 4); c.beginPath(); c.moveTo(x, y - 44); c.quadraticCurveTo(x, y - 44 - hh, x + s * (34 - i * 3) * q, y - 52 - hh); c.stroke(); c.restore(); } }
  // wall calendar page with a big word; f 0..1 = the top page tearing off and dropping
  function cal(c, x, y, s, head, big, { lit = .8, f = 0, next } = {}) {
    const page = (h, b) => { rect(c, -s / 2, -s / 2, s, s * 1.08, lit, { r: 12 }); c.fillStyle = grey(lit * .9); c.beginPath(); c.roundRect(-s / 2, -s / 2, s, s * .26, [12, 12, 0, 0]); c.fill(); text(c, 0, -s * .37, h, s * .15, 0, { dark: true, head: false }); text(c, 0, s * .17, b, b.length > 2 ? s * .32 : s * .5, lit); };
    put(c, x, y, () => page(next?.[0] ?? head, next?.[1] ?? big)); if (f < 1 && next) put(c, x + f * 90, y + f * f * 700, () => page(head, big), { r: f * .9, a: 1 - f * .9 });
  }
  function bulb(c, x, y, s, k, { broken = 0, lit = .7 } = {}) {       // y = bottom of the screw base
    const r = s * .36, cy = y - s * .62; glow(c, x, cy, s * (1.2 + 2.2 * k), .55 * k);
    c.save(); line(c, lerp(lit, 1, k), 5); c.fillStyle = k > .02 ? grey(1, .12 + .88 * k) : '#0d0d0d'; c.shadowBlur = 50 * k;
    c.beginPath(); c.arc(x, cy, r, Math.PI * .74, Math.PI * 2.26); c.quadraticCurveTo(x + r * .48, y - s * .24, x + r * .42, y - s * .16); c.lineTo(x - r * .42, y - s * .16); c.quadraticCurveTo(x - r * .48, y - s * .24, x + Math.cos(Math.PI * .74) * r, cy + Math.sin(Math.PI * .74) * r); c.fill(); c.stroke(); c.restore();
    if (k < .6) seg(c, [[x - r * .3, y - s * .18], [x - r * .32, cy + r * .1], [x - r * .1, cy - r * .2], [x + r * .1, cy + r * .1], [x + r * .32, cy - r * .2], [x + r * .3, y - s * .18]], lerp(.5, 1, k), 3);
    rect(c, x - r * .42, y - s * .16, r * .84, s * .16, lit, { r: 4, lw: 4 }); seg(c, [[x - r * .42, y - s * .08], [x + r * .42, y - s * .08]], lit, 3);
    if (broken > 0) { c.save(); c.globalAlpha *= broken; seg(c, [[x - r * .5, cy - r * .7], [x - r * .1, cy - r * .2], [x - r * .35, cy + r * .1], [x + r * .1, cy + r * .5]], 1, 4); c.restore(); }
  }
  function smoke(c, x, y, k, s = 1) { if (k <= 0 || k >= 1) return; for (let i = 0; i < 6; i++) { const q = clamp(k * 1.25 - i * .05); if (q <= 0 || q >= 1) continue; disc(c, x + Math.sin(i * 2.3 + q * 3) * 44 * s * q, y - (40 + i * 34) * s * q, (18 + i * 5) * s * (.5 + q), grey(.55, .34 * (1 - q))); } }
  function sparks(c, x, y, k, n = 9, r = 150) { if (k <= 0 || k >= 1) return; for (let i = 0; i < n; i++) { const an = i / n * PI2 + .3, a = r * lerp(.4, 1, out(k)), b = r * lerp(.4, 1, out(clamp(k - .18))); c.save(); c.globalAlpha *= 1 - k; seg(c, [[x + Math.cos(an) * b, y + Math.sin(an) * b], [x + Math.cos(an) * a, y + Math.sin(an) * a]], 1, 6); c.restore(); } }
  function plate(c, x, y, txt, k, { size = 50, r = -.08, dark = false } = {}) { G.pill && put(c, x, y, c => { c.save(); c.font = `800 ${size}px "Inter Tight"`; const w = c.measureText(txt).width + size * 1.1, h = size * 1.6; c.shadowColor = '#fff'; c.shadowBlur = dark ? 0 : 26; c.fillStyle = dark ? '#0d0d0d' : '#fff'; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 10); c.fill(); if (dark) { line(c, .8, 4); c.stroke(); } c.restore(); text(c, 0, 0, txt, size, .95, { dark: !dark }); }, { s: lerp(1.9, 1, out(k)), r, a: k * 2 }); }

  // ---------- camera, floor, transitions ----------
  // cam keys: [[time, x, y, zoom], ...]; eased between keys
  function camAt(keys, t) { if (t <= keys[0][0]) return keys[0].slice(1); for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const a = keys[i - 1], b = keys[i], u = (t - a[0]) / (b[0] - a[0]), k = b[4] === 'lin' ? u : u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2; return [1, 2, 3].map(j => lerp(a[j], b[j], k)); } return keys.at(-1).slice(1); }
  const shots = [], mk = () => { const e = document.createElement('canvas'); e.width = W; e.height = H; return [e, e.getContext('2d')]; };
  const [lay, lc] = mk(), [lay2, lc2] = mk();
  // in: how this shot arrives: 'cut' | 'left' | 'right' | 'up' | 'down' (whip) | 'zoom' (push through fx,fy) | 'fade'
  // free: the camera may leave the floor (else it is held so the floor stays above the captions)
  function shot(t0, t1, cam, draw, { arrive = 'cut', d = .34, floor = 1330, fx = CX, fy = CY, free = false } = {}) { shots.push({ t0, t1, cam, draw, arrive, d, floor, fx, fy, free }); }
  const tmp = mk();
  function paint(cv, c, s, t) {
    let [x, y, z] = camAt(s.cam, t); if (!s.free) y = Math.max(y, s.floor - 610 / z); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = '#050505'; c.fillRect(0, 0, W, H);
    c.save(); c.translate(CX, CY); c.scale(z, z); c.translate(-x, -y); s.draw(c, t, (par, fn) => { c.save(); c.translate((x - CX) * par, (y - CY) * par); fn(c); c.restore(); }); c.restore();
    if (s.floor != null) { const fy = CY + (s.floor - y) * z; if (fy < H) { const [tc, tx] = tmp; tx.globalCompositeOperation = 'copy'; tx.drawImage(cv, 0, 0); tx.globalCompositeOperation = 'source-over';
      c.save(); c.beginPath(); c.rect(0, fy, W, H - fy); c.clip(); c.fillStyle = '#050505'; c.fillRect(0, fy, W, H - fy); c.globalAlpha = .2; c.translate(0, 2 * fy); c.scale(1, -1); c.drawImage(tc, 0, 0); c.restore();
      const g = c.createLinearGradient(0, fy, 0, fy + 120); g.addColorStop(0, 'rgba(5,5,5,0)'); g.addColorStop(1, 'rgba(5,5,5,1)'); c.fillStyle = g; c.fillRect(0, fy, W, H - fy);
      const l = c.createLinearGradient(0, 0, W, 0); l.addColorStop(0, grey(1, .05)); l.addColorStop(.5, grey(1, .45)); l.addColorStop(1, grey(1, .05)); c.fillStyle = l; c.fillRect(0, fy - 1, W, 3); } }
  }
  function smear(b, cv, dx, dy, vx, vy) { const n = Math.abs(vx) + Math.abs(vy) > 8 ? 15 : 1; for (let i = 0; i < n; i++) { b.globalAlpha = 1 / (i + 1); const q = n > 1 ? i / (n - 1) - .5 : 0; b.drawImage(cv, dx + vx * q, dy + vy * q); } b.globalAlpha = 1; }
  // the stage ends above the captions: nothing is ever drawn behind the words
  function render(b, t) { frame(b, t); const g = b.createLinearGradient(0, 1375, 0, 1425); g.addColorStop(0, 'rgba(5,5,5,0)'); g.addColorStop(1, 'rgba(5,5,5,1)'); b.fillStyle = g; b.fillRect(0, 1375, W, H - 1375); }
  function frame(b, t) {
    let i = shots.findIndex(s => t < s.t1); if (i < 0) i = shots.length - 1;
    // a transition is centred on the cut
    let j = -1; for (const k of [i, i + 1]) if (k > 0 && shots[k] && shots[k].arrive !== 'cut' && Math.abs(t - shots[k].t0) < shots[k].d / 2) j = k;
    if (j < 0) { paint(lay, lc, shots[i], t); b.drawImage(lay, 0, 0); return; }
    const A = shots[j - 1], B = shots[j], p = (t - B.t0) / B.d + .5, e = ease(p), v = (ease(p + .04) - ease(p - .04)) / .08;
    paint(lay, lc, A, t); paint(lay2, lc2, B, t);
    const dir = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[B.arrive];
    if (dir) { const [dx, dy] = dir, sm = .12 * v; smear(b, lay, dx * e * W, dy * e * H, dx * W * sm, dy * H * sm); b.save(); b.beginPath(); const ox = dx * (e - 1) * W, oy = dy * (e - 1) * H; b.rect(ox, oy, W, H); b.clip(); smear(b, lay2, ox, oy, dx * W * sm, dy * H * sm); b.restore(); }
    else if (B.arrive === 'zoom') { const z = 1 + 3.2 * e * e; b.save(); b.translate(B.fx, B.fy); b.scale(z, z); b.translate(-B.fx, -B.fy); b.drawImage(lay, 0, 0); b.restore(); const q = clamp((p - .35) / .5); b.save(); b.globalAlpha = q; const y = lerp(.72, 1, out(p)); b.translate(CX, CY); b.scale(y, y); b.translate(-CX, -CY); b.drawImage(lay2, 0, 0); b.restore(); }
    else { b.drawImage(lay, 0, 0); b.globalAlpha = clamp(p); b.drawImage(lay2, 0, 0); b.globalAlpha = 1; }
  }
  return { put, line, path, seg, rect, disc, text, glow, grey, fig, hand, mix, hour, web, price, coin, lamp, win, desk, monitor, plant, cal, bulb, smoke, sparks, plate, shot, render, shots, CX, CY, DARK };
})();
