// ---------- Props and timing helpers (from the approved Jam reel, 2026-12-11; shared by every StickFolkFacts video) ----------
// wt(3, 7) = start of word 7 (0-based) of script line 3 (1-based), in seconds from the start of narration/voice.wav
// VOICE_END (words.js) = length of voice.wav. C(base, extra) merges a character or costume with per-shot options.
const C = (base, extra) => Object.assign({}, base, extra);
const handheld = (t, a = 4) => shake(t * .35, a, 1, 2);
const wt = (line, i) => WORDS.filter(w => w.line === line - 1)[i].s;
const cutAt = t => Math.floor(t * FPS + 1e-6) / FPS;  // scene cuts on the same frame as the caption change
const drift = (t, a = 3) => shake(t * .35, a, 1, 2);
// camera that keeps world point (px, py) at the same screen point while zooming by z
const zoomAt = (px, py, z, dx = 0, dy = 0) => ({ x: px + (540 - px) / z + dx, y: py + (960 - py) / z + dy, z });
const walkLegs = (t, sp = 9, amp = .55) => ({ L: [Math.sin(t * sp) * amp + .05, -Math.max(0, Math.sin(t * sp + 1)) * .7], R: [-Math.sin(t * sp) * amp + .05, -Math.max(0, -Math.sin(t * sp + 1)) * .7] });
const walkArms = (t, sp = 9, amp = .6) => ({ L: [.3 - Math.sin(t * sp) * amp, -.3], R: [.3 + Math.sin(t * sp) * amp, -.3] });
const ramp = (t, a, d = .3) => easeOut(clamp((t - a) / d));
const wrapPi = a => a - TAU * Math.round(a / TAU);

// in-scene label: dark pill, white text, left edge at x, centred on y (label zone; same as the Gas reel)
function label(ctx, str, x, y, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(a);
  ctx.font = '700 46px Poppins'; const w = ctx.measureText(str).width + 52;
  const k = .9 + .1 * backOut(clamp(a));
  ctx.translate(x + w / 2, y); ctx.scale(k, k);
  rrect(ctx, -w / 2, -38, w, 76, 38); fillStroke(ctx, 'rgba(34,28,34,.88)', 5, '#fff');
  text(ctx, str, 0, 2, 46, '#fff', INK, 0, 'Poppins', 700);
  ctx.restore();
}
function wash(ctx, a, col = '#fffaf0') { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(a); ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); }

// ---------- cast and car colours (same in every scene) ----------
const CAR = { red: '#e0392f', blue: '#2f63c9', yellow: '#f2b52a', green: '#3fa35b', purple: '#7a4bc4', orange: '#f07a2a', teal: '#1fa89d', pink: '#e8619a', white: '#f1efe8', sky: '#55b8ea' };
const RING_COLS = ['red', 'yellow', 'teal', 'purple', 'orange', 'green', 'pink', 'sky', 'white', 'blue', 'yellow', 'purple', 'orange', 'teal', 'green', 'pink', 'white', 'sky', 'orange', 'purple', 'green', 'yellow'].map(k => CAR[k]);
const DRIVER_RED = { cap: '#f5c518', cols: PAL.navy, look: [.6, 0] };   // driver_red: yellow cap, red car
const DRIVER_BLUE = { cap: '#3fa35b', cols: ['#f1efe8', '#f1efe8'], look: [.6, 0] };  // driver_blue: green cap, blue car
const RESEARCHER = { cols: ['#f7f5ef', '#f7f5ef'], hat: 'none', belt: false };  // white coat, no hat

// baseball cap on a drawStick head (head centre hx, hy, radius hr), brim to the right
function cap(ctx, hx, hy, hr, col, lw) {
  ctx.beginPath(); ctx.arc(hx, hy - hr * .05, hr * 1.04, Math.PI + .12, -.12); ctx.closePath(); fillStroke(ctx, col, lw);
  ctx.save(); ctx.beginPath(); ctx.arc(hx, hy - hr * .05, hr * 1.04, Math.PI + .12, -.12); ctx.closePath(); ctx.clip();
  ctx.fillStyle = 'rgba(40,10,30,.16)'; ctx.fillRect(hx + hr * .3, hy - hr * 1.2, hr, hr * 1.2); ctx.restore();
  ellipse(ctx, hx + hr * 1.0, hy - hr * .2, hr * .62, hr * .15, .05); fillStroke(ctx, col, lw);
  circle(ctx, hx, hy - hr * 1.07, hr * .1); fillStroke(ctx, col, lw * .8);
}

// ---------- side-view car, facing right; (x, y) = ground contact centre; L = length in px ----------
// o: { col, brake 0..1 (lamp on), glow 0..1 (red glow size), wheel (rad), driver, lean, bob, flip }
function carSide(ctx, x, y, L, o = {}) {
  const k = L / 200, lw = (4 + .008 * L) / k, col = o.col || CAR.red;
  ctx.save(); ctx.translate(x, y); ctx.scale(k * (o.flip ? -1 : 1), k);
  ellipse(ctx, 0, 2, 108, 10); ctx.fillStyle = 'rgba(40,20,30,.22)'; ctx.fill();
  ctx.translate(0, o.bob || 0);
  if (o.glow > 0) {
    const r = 40 + 110 * o.glow, g = ctx.createRadialGradient(-100, -60, 4, -100, -60, r);
    g.addColorStop(0, `rgba(255,70,45,${.85 * Math.min(1, o.glow + .3)})`); g.addColorStop(.45, `rgba(255,60,40,${.35 * Math.min(1, o.glow + .3)})`); g.addColorStop(1, 'rgba(255,60,40,0)');
    ctx.fillStyle = g; ctx.fillRect(-100 - r, -60 - r, 2 * r, 2 * r);
  }
  // cabin and window
  const cab = () => { ctx.beginPath(); ctx.roundRect(-64, -134, 122, 70, [30, 34, 0, 0]); };
  const win = () => { ctx.beginPath(); ctx.roundRect(-52, -122, 98, 50, [18, 22, 4, 4]); };
  cab(); fillStroke(ctx, col, lw);
  win(); ctx.fillStyle = o.driver ? '#d6eef7' : '#2f3e50'; ctx.fill();
  if (o.driver) {
    const d = o.driver, s = 118, ox = -6, oy = -98 + .765 * s;
    ctx.save(); win(); ctx.clip();
    drawStick(ctx, { x: ox, y: oy, s, cols: d.cols, hat: 'none', belt: false, shadow: false, lean: d.lean || 0,
      arms: { L: { ik: [.3, -.62] }, R: { ik: [.28, -.6] } }, face: { eyes: 'normal', look: d.look || [.6, 0], mouth: 'flat', blink: d.blink || 0 } });
    const hr = .19 * s, lean = d.lean || 0, hx = ox + Math.sin(lean) * .765 * s, hy = oy - Math.cos(lean) * .765 * s;
    cap(ctx, hx, hy, hr, d.cap, lw * .9);
    ctx.beginPath(); ctx.ellipse(36, -86, 5, 17, .15, 0, TAU); ctx.lineWidth = lw * 1.1; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(10, -122, 14, 50);
    ctx.restore();
  } else {
    ctx.save(); win(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.beginPath(); ctx.moveTo(-10, -122); ctx.lineTo(10, -122); ctx.lineTo(-14, -72); ctx.lineTo(-34, -72); ctx.fill(); ctx.restore();
  }
  win(); fillStroke(ctx, null, lw * .8);
  if (!o.driver) line(ctx, -2, -122, -2, -72, lw * .9, INK);
  // body
  const body = () => { ctx.beginPath(); ctx.roundRect(-102, -82, 204, 60, 26); };
  body(); ctx.fillStyle = col; ctx.fill();
  ctx.save(); body(); ctx.clip(); ctx.fillStyle = 'rgba(30,10,40,.18)'; ctx.fillRect(-110, -44, 220, 30); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-80, -76, 150, 7); ctx.restore();
  body(); fillStroke(ctx, null, lw);
  line(ctx, -8, -78, -8, -36, lw * .6, 'rgba(34,28,34,.5)');
  // lamps
  rrect(ctx, 90, -70, 12, 16, 5); fillStroke(ctx, '#ffe27a', lw * .6);
  rrect(ctx, -104, -72, 13, 20, 5); fillStroke(ctx, o.brake > .5 ? '#ff3b2f' : '#9c2f28', lw * .6);
  if (o.brake > .5) { circle(ctx, -100, -62, 7); ctx.fillStyle = 'rgba(255,230,200,.9)'; ctx.fill(); }
  // wheels
  for (const wx of [-60, 62]) {
    circle(ctx, wx, -24, 25); fillStroke(ctx, '#2d2b31', lw);
    circle(ctx, wx, -24, 11); fillStroke(ctx, '#cfd3d8', lw * .5);
    const a = o.wheel || 0; line(ctx, wx + Math.cos(a) * 4, -24 + Math.sin(a) * 4, wx + Math.cos(a) * 19, -24 + Math.sin(a) * 19, lw * .6, '#8a8f96');
  }
  ctx.restore();
}

// ---------- top-view car (for the ring); centre (x, y), heading ang, length L ----------
function carTopShape(ctx) { ctx.beginPath(); ctx.roundRect(-50, -26, 100, 52, 17); }
function carTop(ctx, L, col, brake = 0, lwPx = 3.5) {
  const k = L / 100, lw = lwPx / k; ctx.save(); ctx.scale(k, k);
  if (brake > 0) {
    const r = 34 + 60 * brake, g = ctx.createRadialGradient(-54, 0, 2, -54, 0, r);
    g.addColorStop(0, `rgba(255,50,30,${.95 * brake})`); g.addColorStop(.5, `rgba(255,60,40,${.45 * brake})`); g.addColorStop(1, 'rgba(255,60,40,0)'); ctx.fillStyle = g; ctx.fillRect(-54 - r, -r, 2 * r, 2 * r);
  }
  carTopShape(ctx); fillStroke(ctx, col, lw);
  ctx.save(); carTopShape(ctx); ctx.clip(); ctx.fillStyle = 'rgba(30,10,40,.16)'; ctx.fillRect(-60, 8, 120, 30); ctx.restore();
  ctx.beginPath(); ctx.moveTo(8, -20); ctx.lineTo(28, -17); ctx.quadraticCurveTo(31, 0, 28, 17); ctx.lineTo(8, 20); ctx.closePath(); fillStroke(ctx, '#2f3e50', lw * .7);
  rrect(ctx, -22, -18, 30, 36, 8); fillStroke(ctx, mix(col.length === 7 ? col : '#ffffff', '#ffffff', .22), lw * .7);
  rrect(ctx, -38, -17, 12, 34, 5); fillStroke(ctx, '#2f3e50', lw * .7);
  const on = brake > .15;
  for (const sy of [-22, 11]) { rrect(ctx, -53, sy, 7, 11, 3); fillStroke(ctx, on ? '#ff3b2f' : '#9c2f28', lw * .5); }
  for (const sy of [-22, 12]) { rrect(ctx, 45, sy, 6, 10, 3); fillStroke(ctx, '#ffe27a', lw * .5); }
  ctx.restore();
}
// car on the ring ground plane seen with pitch (sp = sin pitch, 1 = straight down); (x, y) projected centre
function carOnGround(ctx, x, y, heading, L, col, brake, sp, o = {}) {
  const h = (1 - sp) * L * .26;
  ctx.save(); ctx.translate(x + L * .05, y + L * .06 * sp); ctx.scale(1, sp); ctx.rotate(heading);
  ctx.scale(L / 100 * 1.06, L / 100 * 1.08); carTopShape(ctx); ctx.fillStyle = 'rgba(40,30,40,.25)'; ctx.fill(); ctx.restore();
  if (h > .5) { ctx.save(); ctx.translate(x, y); ctx.scale(1, sp); ctx.rotate(heading); ctx.scale(L / 100, L / 100); carTopShape(ctx); ctx.fillStyle = mix(col, '#221c22', .45); ctx.fill(); ctx.lineWidth = 3.5 * 100 / L; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); }
  ctx.save(); ctx.translate(x, y - h); ctx.scale(1, sp); ctx.rotate(heading); carTop(ctx, L, col, brake, o.lw || 3.5); ctx.restore();
  if (o.driver) {  // driver_red seen from above: white head with the yellow cap
    const r = L * .13, hy = y - h - r * (1 - sp) * 1.6;
    circle(ctx, x, hy, r); fillStroke(ctx, HEAD, 2.5);
    ctx.beginPath(); ctx.arc(x, hy, r * 1.05, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath(); fillStroke(ctx, o.driver.cap, 2.5);
  }
}

// ---------- ring geometry and the car-following simulation ----------
// screen angle phi = -theta: theta grows as a car drives, so cars run anticlockwise seen from above.
const N_CARS = 22, GAP_EVEN = TAU / N_CARS, W0 = TAU / 12;  // one lap in 12 s on screen (time is compressed)
const VJAM = W0 * 2 / 3;  // the clump drifts back at 2/3 of the cars' speed (about 20 vs 30 km/h)
// o: { t0, t1, theta0, J(t) zone centre (theta), K(t) zone strength 0..1, sigma, rip(t) ripple 0..1 }
function ringSim(o) {
  const dt = 1 / 120, steps = Math.ceil((o.t1 - o.t0) / dt) + 2, gmin = GAP_EVEN * (o.gmin || .5);
  const th = new Float64Array(N_CARS), v = new Float64Array(N_CARS).fill(W0), TH = [], V = [];
  for (let i = 0; i < N_CARS; i++) th[i] = o.theta0 + i * GAP_EVEN;
  for (let s = 0; s < steps; s++) {
    TH.push(Float64Array.from(th)); V.push(Float64Array.from(v));
    const t = o.t0 + s * dt, J = o.J(t), K = o.K(t), rip = o.rip ? o.rip(t) : 0;
    for (let i = 0; i < N_CARS; i++) {
      const ahead = th[(i + 1) % N_CARS] + (i === N_CARS - 1 ? TAU : 0), gap = ahead - th[i];
      const d = wrapPi(th[i] - J);
      const vz = W0 * (1 - K * Math.exp(-((d / o.sigma) ** 2))) * (1 + rip * .16 * Math.sin(t * 2.6 + i * 1.9));
      const vf = W0 * clamp((gap - gmin) / (GAP_EVEN * .95 - gmin), 0, 1.3);
      const vt = Math.min(vz, vf);
      v[i] = Math.max(0, v[i] + clamp(vt - v[i], -W0 * 6 * dt, W0 * 1.6 * dt));
    }
    for (let i = 0; i < N_CARS; i++) th[i] += v[i] * dt;
    for (let i = N_CARS - 1; i >= 0; i--) { const ahead = th[(i + 1) % N_CARS] + (i === N_CARS - 1 ? TAU : 0); if (th[i] > ahead - gmin * .9) th[i] = ahead - gmin * .9; }
  }
  return t => { const s = clamp(Math.round((t - o.t0) / dt), 0, steps - 1); return { th: TH[s], v: V[s] }; };
}
const brakeOf = v => clamp((.55 - v / W0) / .3);

// ground around the ring: grass with mow stripes and a few round trees (top-down shapes, also used in 3/4)
function grassPlane(ctx, x0, y0, x1, y1, stripe = 70) {
  ctx.fillStyle = '#86c95f'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.fillStyle = 'rgba(255,255,255,.07)';
  for (let y = Math.floor(y0 / (2 * stripe)) * 2 * stripe; y < y1; y += 2 * stripe) ctx.fillRect(x0, y, x1 - x0, stripe);
}
// ring track: centre (cx, cy), radius R, width tw, vertical squash sp
function ringTrack(ctx, cx, cy, R, tw, sp, lw = 6) {
  const ro = R + tw / 2, ri = R - tw / 2;
  ellipse(ctx, cx, cy + 10 * sp, ro + 8, (ro + 8) * sp); ctx.fillStyle = 'rgba(40,60,30,.18)'; ctx.fill();
  ellipse(ctx, cx, cy, ro, ro * sp); fillStroke(ctx, '#a9abaf', lw);
  ellipse(ctx, cx, cy, ro - 7, (ro - 7) * sp); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.stroke();
  ellipse(ctx, cx, cy, ri, ri * sp); fillStroke(ctx, '#7fbf58', lw);
  ctx.save(); ellipse(ctx, cx, cy, ri, ri * sp); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.06)';
  for (let y = cy - ri; y < cy + ri; y += 120 * sp) ctx.fillRect(cx - ri, y, 2 * ri, 60 * sp); ctx.restore();
}
function treeTop(ctx, x, y, r, seed = 1, sp = 1) {  // a round bush or tree crown; sp < 1 adds a trunk and height
  const R = rng(seed);
  if (sp < 1) { ellipse(ctx, x + r * .2, y + r * .15, r * 1.1, r * .45); ctx.fillStyle = 'rgba(40,50,30,.25)'; ctx.fill(); rrect(ctx, x - r * .12, y - r * .9, r * .24, r * .95, 4); fillStroke(ctx, '#7b5132', 4); y -= r * 1.05; }
  ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, d = r * .45, rr = r * (.55 + R() * .15); ctx.moveTo(x + Math.cos(a) * d + rr, y + Math.sin(a) * d * (sp < 1 ? .8 : 1)); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * (sp < 1 ? .8 : 1), rr, 0, TAU); }
  ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#3f9a4a'; ctx.fill();
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(20,60,20,.25)'; ctx.fillRect(x, y - r * 2, r * 2, r * 4); ctx.fillStyle = 'rgba(255,255,255,.18)'; ellipse(ctx, x - r * .35, y - r * .35, r * .35, r * .22, -.5); ctx.fill(); ctx.restore();
}
// the study's camera on a short pole (no brand); h = pole height px, spin = lens angle
function cameraPole(ctx, x, base, h, spin = 0, sc = 1) {
  ctx.save(); ctx.translate(x, base); ctx.scale(sc, sc);
  ellipse(ctx, 0, 0, 46, 12); ctx.fillStyle = 'rgba(40,20,30,.22)'; ctx.fill();
  rrect(ctx, -30, -14, 60, 16, 6); fillStroke(ctx, '#5b6168', 5);
  rrect(ctx, -9, -h, 18, h, 6); fillStroke(ctx, '#a7adb3', 5);
  circle(ctx, 0, -h - 26, 30); fillStroke(ctx, '#3d4349', 6);
  const lx = Math.sin(spin) * 22, near = Math.cos(spin);
  if (near > -.3) { circle(ctx, lx, -h - 26, 12 * (.6 + .4 * Math.max(0, near))); fillStroke(ctx, '#7fd0ff', 4); circle(ctx, lx - 3, -h - 30, 3.5); ctx.fillStyle = '#fff'; ctx.fill(); }
  ctx.restore();
}

// ---------- side-view world (ring_side / red_car_close / motorway) ----------
// background layers scroll with camera world-x camX at a depth factor; horizon at y hz
function sideBG(ctx, camX, hz = 560, o = {}) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#3ea6ee'); g.addColorStop(1, '#c9ecfb'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, hz + 40);
  drawSun(ctx, 850, 260, 70, o.t || 0, .8);
  for (const [x, y, s, sd] of [[180, 220, 95, 3], [640, 150, 70, 5], [1000, 330, 80, 8], [420, 400, 55, 2]]) { const xx = ((x - camX * .05) % 1500 + 1500) % 1500 - 200; drawCloud(ctx, xx, y, s, sd, .95); }
  // distant tree line
  const off = camX * .25;
  ctx.fillStyle = '#5aa65a'; ctx.beginPath(); ctx.moveTo(0, hz + 5);
  for (let x = -60; x <= W + 60; x += 30) { const wx = x + off, hh = 28 + 16 * Math.sin(wx * .021) + 10 * Math.sin(wx * .057); ctx.lineTo(x - ((off % 30) + 30) % 30, hz - hh); }
  ctx.lineTo(W, hz + 5); ctx.closePath(); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(34,28,34,.55)'; ctx.stroke();
  ctx.fillStyle = '#9bd27a'; ctx.fillRect(0, hz, W, H - hz);
}
// straight track strip from y0 to y1 with scrolling marks; camX = camera world x
function trackStrip(ctx, camX, y0, y1, o = {}) {
  ctx.fillStyle = '#a9abaf'; ctx.fillRect(-1200, y0, 3500, y1 - y0); line(ctx, -1200, y0, 2300, y0, 6); line(ctx, -1200, y1, 2300, y1, 6);
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-1200, y0 + 8, 3500, 4);
  ctx.fillStyle = 'rgba(80,80,90,.25)';
  for (let k = -12; k < 24; k++) { const x = k * 110 - (((camX * (o.depth || 1)) % 110) + 110) % 110; ctx.fillRect(x, y0 + (y1 - y0) * .55, 40, 5); }
}
function grassTufts(ctx, camX, y0, y1, depth = 1, seed = 4, n = 16) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) {
    const span = 1500, x = ((R() * span - camX * depth) % span + span) % span - 200, y = lerp(y0, y1, R()), s = 10 + R() * 12;
    ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x - s * .4, y - s * 1.2); ctx.lineTo(x, y - s * .2); ctx.lineTo(x + s * .5, y - s * 1.4); ctx.lineTo(x + s, y);
    ctx.lineWidth = 4; ctx.strokeStyle = '#4f9a3e'; ctx.lineJoin = 'round'; ctx.stroke();
  }
}
// speed streaks behind a moving object
function streaks(ctx, x, y, a, len = 120) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  for (const [dy, l] of [[-70, 1], [-35, .7], [0, .9]]) line(ctx, x - len * l, y + dy, x - 20, y + dy, 7, '#ffffff');
  ctx.restore();
}

// ---------- jam trajectories along a straight road (side views) ----------
// Car k stops at X0 - k*dj and leaves at T0 + k*dt (front leaves first, the stop wave runs backwards).
// It stays stopped for `dwell` s; it brakes over tb s before stopping and speeds up over ta s after leaving.
function jamCar(k, t, p) {
  const X = p.X0 - k * p.dj, T = p.T0 + k * p.dt, A = T - p.dwell;
  const f = u => u < 1 ? u * u : 2 * u - 1;
  if (t < A) { const u = (A - t) / p.tb; return { x: X - p.v0 * p.tb / 2 * f(u), v: p.v0 * Math.min(1, u), brake: u < 1 ? 1 : 0 }; }
  if (t < T) return { x: X, v: 0, brake: 1 };
  const u = (t - T) / p.ta; return { x: X + p.v0 * p.ta / 2 * f(u), v: p.v0 * Math.min(1, u), brake: u < .25 ? 1 : 0 };
}
// curved arrow along a circle (screen angles a0 -> a1), drawn on to progress p
function arcArrow(ctx, cx, cy, r, sp, a0, a1, p, col, lw = 16) {
  if (p <= 0) return; const a = lerp(a0, a1, p), n = 40, pts = [];
  for (let i = 0; i <= n; i++) { const b = lerp(a0, a, i / n); pts.push([cx + Math.cos(b) * r, cy + Math.sin(b) * r * sp]); }
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  path(ctx, pts, false); ctx.lineWidth = lw + 10; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.stroke();
  const dir = Math.sign(a1 - a0), tx = -Math.sin(a) * dir, ty = Math.cos(a) * dir * sp, tl = Math.hypot(tx, ty), ux = tx / tl, uy = ty / tl;
  const hx = cx + Math.cos(a) * r + ux * 10, hy = cy + Math.sin(a) * r * sp + uy * 10, s = lw * 2.4;
  path(ctx, [[hx + ux * s, hy + uy * s], [hx - uy * s * .8, hy + ux * s * .8], [hx + uy * s * .8, hy - ux * s * .8]]); fillStroke(ctx, col, 7);
  ctx.restore();
}
// white bracket marker spanning x0..x1 at y (ticks point down)
function bracket(ctx, x0, x1, y, a = 1, sc = 1) {
  if (a <= 0 || x1 - x0 < 8) return; ctx.save(); ctx.globalAlpha = clamp(a);
  const cx = (x0 + x1) / 2; ctx.translate(cx, y); ctx.scale(sc, sc); ctx.translate(-cx, -y);
  const pts = [[x0, y + 38], [x0, y], [x1, y], [x1, y + 38]];
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  path(ctx, pts, false); ctx.lineWidth = 22; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 11; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  ctx.restore();
}
// round speedometer: white face, red needle; only the number 30 printed, at its mark
function speedo(ctx, x, y, r, val, a = 1) {  // val in km/h, scale 0..60
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); const k = .85 + .15 * backOut(clamp(a)); ctx.scale(k, k);
  circle(ctx, 0, 10, r + 6); ctx.fillStyle = 'rgba(40,20,30,.25)'; ctx.fill();
  circle(ctx, 0, 0, r + 14); fillStroke(ctx, '#3d4349', 8);
  circle(ctx, 0, 0, r); fillStroke(ctx, '#fffaf0', 6);
  const a0 = Math.PI * .75, a1 = Math.PI * 2.25, ang = v => a0 + (a1 - a0) * v / 60;
  for (let v = 0; v <= 60; v += 5) { const b = ang(v), big = v % 10 === 0, r1 = v === 30 ? r * .7 : big ? r * .78 : r * .86; line(ctx, Math.cos(b) * r1, Math.sin(b) * r1, Math.cos(b) * r * .94, Math.sin(b) * r * .94, v === 30 ? 9 : big ? 6 : 4, v === 30 ? '#d9443a' : INK); }
  const b = ang(val); ctx.save(); ctx.rotate(b); rrect(ctx, -r * .12, -6, r * .98, 12, 6); fillStroke(ctx, '#e0392f', 4); ctx.restore();
  circle(ctx, 0, 0, r * .13); fillStroke(ctx, '#3d4349', 5);
  const b30 = ang(30); text(ctx, '30', Math.cos(b30) * r * .46, Math.sin(b30) * r * .46 + 4, r * .4, INK, '#fffaf0', r * .09, 'Poppins', 700);  // on top of the needle, so it stays readable
  ctx.restore();
}
// near foreground below the caption band: big grass tufts and small flowers, scrolling faster than the road
function foreground(ctx, camX, y0 = 1260, depth = 1.5, seed = 12) {
  const R = rng(seed);
  const g = ctx.createLinearGradient(0, y0 - 60, 0, 1950); g.addColorStop(0, 'rgba(60,120,50,0)'); g.addColorStop(1, 'rgba(60,120,50,.35)'); ctx.fillStyle = g; ctx.fillRect(-1600, y0 - 60, 4200, 2000);
  for (let i = 0; i < 26; i++) {
    const span = 1900, x = ((R() * span - camX * depth) % span + span) % span - 400, y = lerp(y0, 1900, R()), s = 18 + R() * 22, fl = R();
    ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x - s * .45, y - s * 1.3); ctx.lineTo(x, y - s * .25); ctx.lineTo(x + s * .45, y - s * 1.5); ctx.lineTo(x + s, y);
    ctx.lineWidth = 6; ctx.strokeStyle = '#4f9a3e'; ctx.lineJoin = 'round'; ctx.stroke();
    if (fl < .35) { const fx = x + s * 1.6, fy = y - s * .6; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; circle(ctx, fx + Math.cos(a) * 7, fy + Math.sin(a) * 7, 6); ctx.fillStyle = fl < .18 ? '#ffffff' : '#ffe14d'; ctx.fill(); } circle(ctx, fx, fy, 5); ctx.fillStyle = '#f2a52a'; ctx.fill(); }
  }
}
