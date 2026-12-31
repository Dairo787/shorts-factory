// "Can a block house survive a hurricane?" (Build It. Test It. Break It.; natural forces: wind).
// The one fixed rule of this toy simulation: the wind lifts each roof block by (wind speed) x (wind speed);
// a roof block flies off once that lift passes its hold. Plain roof block: hold 10. Strapped roof block: hold 30.
// Wind 2 -> 4, wind 3 -> 9 (hold), wind 4 -> 16 (roof gone). Strapped: wind 5 -> 25 (holds), wind 6 -> 36 (gone).
// Three times the hold only moves the failure from wind 4 to wind 6, because lift grows with speed squared.
// Wind speeds and hold numbers are invented (disclaimer on screen the whole video).
const { THREE, DUR, lineStart, lineEnd, lineWords, B, box, group, each, puffs, set, terrain, trees,
  tex16, lam, C, mul, rnd, clamp, lin, lerp, easeIO, shot, shake, emph,
  sfx, orbit, keys, tile, digits, readout, banner, disclaimer, verdict } = window.VX;

const L = lineStart, E = lineEnd;
const word = (line, k) => lineWords(line)[k];

// ---------------------------------------------------------------- THE RULE
const HOLD_PLAIN = 10, HOLD_STRAPPED = 30;
const liftOf = (w) => w * w;
const flies = (w, hold) => liftOf(w) > hold + 1e-9;

// wind speed over time (pure function of time); every test ramps in visible steps
const tR = L(9) + .1;                                     // rebuild starts
const windAt = keys([
  [0, 1], [word(5, 2).s, 1], [word(5, 4).e, 2],
  [word(6, 3).s, 2], [word(6, 4).e, 3],
  [word(8, 4).s, 3], [word(8, 6).e, 4], [tR, 4], [tR + 1, 1],
  [L(11) + .4, 1], [word(12, 2).e, 5],
  [word(13, 0).s, 5], [word(13, 5).e, 6],
]);
const lift = (t) => liftOf(windAt(t));

// the rule decides when each roof goes
const scan = (from, to, hold) => { for (let t = from; t < to; t += 1 / 240) if (flies(windAt(t), hold)) return t; return null; };
const tb1 = scan(L(5), L(9), HOLD_PLAIN);
const tb2 = scan(L(11), DUR, HOLD_STRAPPED);
if (tb1 === null || tb2 === null) throw new Error('a breaking test never passes the hold');
if (tb1 < word(8, 4).s) throw new Error('the plain roof broke before test three');
if (scan(tR + 1.05, L(13), HOLD_STRAPPED) !== null && scan(tR + 1.05, L(13), HOLD_STRAPPED) < word(13, 0).s) throw new Error('strapped roof broke before test five ended');
const near = (a, b) => Math.abs(a - b) < 1e-6;
if (!near(lift(word(5, 7).s), 4) || !near(lift(word(6, 7).s), 9) || !near(lift(word(8, 7).s), 16)) throw new Error('tests one to three do not lift 4 / 9 / 16');
if (!near(lift(word(12, 5).s), 25) || !near(lift(word(13, 6).s), 36)) throw new Error('tests four and five do not lift 25 / 36');
if (flies(2, HOLD_PLAIN) || flies(3, HOLD_PLAIN) || !flies(4, HOLD_PLAIN) || flies(5, HOLD_STRAPPED) || !flies(6, HOLD_STRAPPED)) throw new Error('rule outcomes changed');
if (HOLD_STRAPPED !== 3 * HOLD_PLAIN) throw new Error('strapped hold is not three times the plain hold');
for (let t = L(11); t < tb2; t += 1 / 60) if (lift(t) > HOLD_STRAPPED) throw new Error('strapped roof over its hold before it breaks');

const S = set({ sky: 'grey', ground: 'grass', fog: [70, 230] });

// ---------------------------------------------------------------- landscape: a grassy yard, hills behind, scenery all round
terrain(S, (i, j) => {
  const r = Math.hypot(i, j); if (r < 34) return 0;
  return 1 + Math.floor((r - 34) / 5) + (Math.sin(i * .3) + Math.cos(j * .27) > .8 ? 1 : 0);
}, { x0: -70, x1: 70, z0: -70, z1: 70 });
const treeList = [[-11, -8, 'oak'], [-15, 3, 'pine'], [10, -10, 'pine'], [14, -4, 'oak'], [-17, 7, 'oak'], [-20, -14, 'pine'], [22, 10, 'oak'], [-24, 16, 'pine'], [6, -18, 'oak'], [-4, -20, 'pine'], [26, -12, 'pine'], [18, 18, 'pine']];
const treeG = treeList.map(([x, z, k], i) => { const g = group(S, x, 0, z); trees(g, [[0, 0, 0, k === 'pine' ? 6 : 5, k]]); g.userData.ph = i * 1.7; return g; });
// fence round the yard (logs), gap downwind where the roof lands
const logM = lam(tex16((x, y) => mul(C(x % 5 === 0 ? '#5d4128' : '#7b5734'), .92 + rnd() * .14)));
for (let a = -7; a <= 7; a++) for (const [x, z] of [[a, -7], [a, 7], [-7, a]]) {
  box(S, logM, x, .6, z, .3, 1.2, .3);
}
for (const [x0, z0, x1, z1] of [[-7, -7.1, 7, -6.9], [-7, 6.9, 7, 7.1], [-7.1, -7, -6.9, 7]]) { B(S, logM, x0, .75, z0, x1, .9, z1); B(S, logM, x0, .35, z0, x1, .5, z1); }
// rocks and bushes in every direction, so the lower frame always has something in it
const leafM = lam(tex16((x, y) => mul(C(['#4f8a33', '#5d9a3c', '#447a2c'][(x * 7 + y * 3) % 3]), .9 + rnd() * .2)));
const rockM = lam(tex16((x, y) => mul(C(['#8b8b8b', '#7a7a7a', '#9a9a9a'][(x + y * 5) % 3]), .9 + rnd() * .2)));
for (let i = 0; i < 70; i++) {
  const a = rnd() * Math.PI * 2, r = 9 + rnd() * 20, x = Math.cos(a) * r, z = Math.sin(a) * r;
  if (x > 6 && Math.abs(z) < 6) continue;                       // keep the landing ground clear
  if (treeList.some(([tx, tz]) => Math.hypot(tx - x, tz - z) < 2.5)) continue;
  const s = .5 + rnd() * .9;
  if (i % 3) box(S, leafM, x, s * .45, z, s * 1.3, s * .9, s * 1.2); else box(S, rockM, x, s * .3, z, s, s * .6, s * .9);
}
// extra foreground bushes and rocks on the camera side
for (let i = 0; i < 26; i++) { const x = -6 + rnd() * 20, z = 10 + rnd() * 12, s = .5 + rnd() * .8; if (Math.abs(x) < 1.2) continue; box(S, i % 3 ? leafM : rockM, x, s * .4, z, s * 1.2, s * .8, s * 1.1); }
// a dirt path to the door
B(S, lam(tex16((x, y) => mul(C('#8a6a45'), .88 + rnd() * .2))), -.6, 0, 2.6, .6, .04, 7);

// ---------------------------------------------------------------- the house: 48 wall blocks + 25 roof blocks
const wallM = lam(tex16((x, y) => mul(C(x === 0 || y === 0 ? '#e7c48f' : x === 15 || y === 15 ? '#8c6538' : y % 4 === 3 ? '#a77a45' : '#cfa267'), .94 + rnd() * .12)));
const glassM = lam(tex16((x, y) => x === 0 || y === 0 || x === 15 || y === 15 ? [140, 100, 60, 255] : mul(C('#a9d8f0'), .92 + rnd() * .12)));
const doorM = lam(tex16((x, y) => mul(C(x === 0 || x === 15 || y === 0 || y === 15 ? '#4a2f18' : x === 12 && y === 8 ? '#e0c060' : '#6b4424'), .94 + rnd() * .1)));
const roofM = lam(tex16((x, y) => mul(C(x === 0 || y === 0 ? '#e76a4f' : x === 15 || y === 15 ? '#7d2316' : (y % 4 === 3) ? '#a63421' : '#c9442c'), .94 + rnd() * .12)));
const walls = [], roof = [];
for (let k = 0; k < 3; k++) for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) {
  if (Math.abs(x) !== 2 && Math.abs(z) !== 2) continue;
  const door = z === 2 && x === 0 && k < 2, win = k === 1 && ((Math.abs(x) === 2 && z === 0) || (z === -2 && x === 0));
  walls.push({ m: tile(S, x, k + .5, z, door ? doorM : win ? glassM : wallM), x, y: k + .5, z });
}
for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) roof.push({ m: tile(S, x, 3.5, z, roofM), x, y: 3.5, z });
if (walls.length !== 48 || roof.length !== 25) throw new Error(`house is ${walls.length} + ${roof.length} blocks, not 48 + 25`);

// build times: walls during the hook (a few already down at frame 0), roof on L01
const sortUp = (a, b) => a.y - b.y || a.z - b.z || a.x - b.x;
const wT0 = -.45, wT1 = E(0) - .1, rT0 = word(1, 5).s, rT1 = E(1) - .1;
[...walls].sort(sortUp).forEach((b, i) => { b.t = wT0 + i / 47 * (wT1 - wT0); if (b.t > 0) sfx(b.t, 'clack'); });
[...roof].sort((a, b) => a.x - b.x || a.z - b.z).forEach((b, i) => { b.t = rT0 + i / 24 * (rT1 - rT0); sfx(b.t, 'clack'); });

// flights: windward edge first; each block is carried downwind and lands in the field
const G = 12;
function plan(b, t0, seedK) {
  const vx = 6 + rnd() * 4, vy = 4 + rnd() * 2.5, vz = (b.z * .35) + (rnd() - .5) * 1.6;
  const T = (vy + Math.sqrt(vy * vy + 2 * G * (b.y - .5))) / G;
  return { t0, vx, vy, vz, T, spin: -(2 + rnd() * 4), seedK };
}
for (const b of roof) b.f1 = plan(b, tb1 + (b.x + 2) * .07 + rnd() * .05, 1);
for (const b of roof) b.f2 = plan(b, tb2 + (b.x + 2) * .07 + rnd() * .05, 2);
const flyAt = (b, f, t) => {
  const u = clamp(t - f.t0, 0, f.T), land = t - f.t0 >= f.T;
  const x = b.x + f.vx * u, z = b.z + f.vz * u, y = land ? .5 : b.y + f.vy * u - .5 * G * u * u;
  const rz = land ? Math.round(f.spin * f.T / (Math.PI / 2)) * Math.PI / 2 : f.spin * u;
  return { x, y, z, rz };
};
const dust = [];
for (const b of roof) for (const f of [b.f1, b.f2]) { const p = flyAt(b, f, f.t0 + f.T); dust.push({ t: f.t0 + f.T, x: p.x, y: .1, z: p.z, n: 5, r: .5, s: .16, col: '#b9a88a' }); }
for (const b of [...walls, ...roof]) if (b.t > 0) dust.push({ t: b.t, x: b.x, y: b.y - .45, z: b.z, n: 4, r: .45, s: .13 });
for (const tb of [tb1, tb2]) { sfx(tb, 'crack'); sfx(tb + .9, 'clack'); sfx(tb + 1.15, 'clack'); shake(tb, .08); dust.push({ t: tb, x: -2, y: 4, z: 0, n: 22, r: 1.6, s: .3, col: '#e0d6c4' }); }
puffs(S, dust, 160);

// ---------------------------------------------------------------- straps: five steel bands, one over each row of roof blocks
const strapM = lam(tex16((x, y) => mul(C(y % 8 === 0 ? '#3a3f46' : '#6b737d'), .92 + rnd() * .14)));
const straps = [];
for (let i = 0; i < 5; i++) {
  const x = -2 + i, g = group(S, x, 0, 0);
  B(g, strapM, -.16, 4.0, -2.56, .16, 4.09, 2.56);
  for (const z of x === 0 ? [-2.56] : [-2.56, 2.5]) B(g, strapM, -.16, 1.7, z, .16, 4.09, z + .06);   // middle strap skips the door
  for (const z of x === 0 ? [-2.62] : [-2.62, 2.56]) box(g, strapM, 0, 1.85, z + .03, .42, .18, .08);    // bolt plates on the walls
  straps.push({ g, x, t: word(9, 4).s + i * .16 });
}
for (const s of straps) sfx(s.t + .2, 'clack');
const tSnap = tb2 + .05;

// ---------------------------------------------------------------- lift arrows (yellow, turn red past the hold)
const arrowY = new THREE.MeshBasicMaterial({ color: 0xffd23a }), arrowR = new THREE.MeshBasicMaterial({ color: 0xff4436 });
const arrows = [-2, 0, 2].map((x) => {
  const g = group(S, x, 4.1, 0), shaft = box(g, arrowY, 0, .5, 0, .22, 1, .22), head = box(g, arrowY, 0, 1.1, 0, .6, .25, .6), head2 = box(g, arrowY, 0, 1.3, 0, .34, .2, .34);
  return { g, shaft, head, head2 };
});

// ---------------------------------------------------------------- wind streaks
const streakM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55, fog: true });
const streaks = Array.from({ length: 90 }, (_, i) => {
  const m = box(S, streakM, 0, 0, 0, 1, .07, .07, { cast: false, receive: false });
  return { m, ph: rnd(), y: .6 + rnd() * 9, z: -14 + rnd() * 28, len: 1.4 + rnd() * 2.2, k: i / 90 };
});

// ---------------------------------------------------------------- on-screen: fiction label, title, live read-out, verdicts
disclaimer('Simplified block sim - made-up wind units');
banner('A block house<br>vs a hurricane', 0, L(1) - .1);
const hold = (t0, until) => Math.max(until, t0 + 1.45);
verdict(word(5, 6).s, true, { text: 'Easy!', until: word(6, 3).s, set: S, y: 7 });
if (word(6, 3).s - word(5, 6).s < 1.4) throw new Error('Easy! held under 1.4 s');
verdict(L(7), true, { until: hold(L(7), word(8, 2).s), set: S, y: 7 });
verdict(tb1 + .25, false, { text: 'Roof gone!', until: hold(tb1 + .25, tR) });
verdict(word(12, 5).s, true, { text: 'Still on!', until: L(13), set: S, y: 7 });
if (L(13) - word(12, 5).s < 1.4) throw new Error('Still on! held under 1.4 s');
verdict(tb2 + .25, false, { text: 'Roof gone!', until: hold(tb2 + .25, L(14) + .2) });

const n1 = (v) => { const r = Math.round(v * 10) / 10; return Number.isInteger(r) ? String(r) : r.toFixed(1); };
const liftMeter = (v, max) => {
  const c = v > max + 1e-6 ? '#ff4436' : v > max * .9 ? '#ffd23a' : '#6fdc5a';
  return `<div style="color:${c};font-size:88px;margin-top:6px">${digits(n1(v))} <span style="color:#fff;font-size:56px">/ ${digits(max)} hold</span></div>` +
    `<div style="height:38px;background:#15100c;margin-top:12px"><div style="height:38px;width:${Math.min(100, v / max * 100)}%;background:${c}"></div></div>`;
};
readout((t) => {
  if (t < L(2)) {
    const nw = walls.filter((b) => t >= b.t).length, nr = roof.filter((b) => t >= b.t).length;
    return `Wall <span style="font-size:96px">${digits(nw)}/${digits(48)}</span> &nbsp; Roof <span style="font-size:96px">${digits(nr)}/${digits(25)}</span>`;
  }
  if (t < L(5)) return `The rule<div style="font-size:60px;color:#ffd23a;margin-top:8px">Lift = wind x wind</div>` +
    (t >= L(4) ? `<div style="font-size:52px;margin-top:6px">Roof block flies if lift &gt; ${digits(10)}</div>` : '');
  if (t < tR) return `Wind ${digits(n1(windAt(t)))} &nbsp; lift per roof block` + liftMeter(lift(t), HOLD_PLAIN);
  if (t < L(11)) {
    const ns = straps.filter((s) => t >= s.t + .25).length;
    if (t < L(10)) return `Straps <span style="font-size:96px">${digits(ns)}/${digits(5)}</span>`;
    return `Strapped hold<div style="font-size:96px;color:#ffd23a">${digits(10)} &rarr; ${digits(30)} <span style="font-size:60px">(x${digits(3)})</span></div>`;
  }
  if (t < L(14) + .2) return `Wind ${digits(n1(windAt(t)))} &nbsp; lift per roof block` + liftMeter(lift(t), HOLD_STRAPPED);
  return `Hold x${digits(3)}<div style="font-size:62px;color:#ffd23a;margin-top:8px">Last hold: wind ${digits(3)} &rarr; ${digits(5)}</div>`;
});
emph('hurricane', 'ten', 'gone', 'thirty', ['three', 4], 'two');

// ---------------------------------------------------------------- per frame
function dropPose(b, t, p) {
  if (t < b.t) { const u = t - (b.t - .28); p.vis = u >= 0; const k = clamp(u / .28, 0, 1); p.y = b.y + 4 * (1 - k * k); p.s = .55 + .45 * k; return true; }
  if (t < b.t + .5) { const v = t - b.t, k = .3 * Math.exp(-v * 11) * Math.cos(v * 30); p.sy = 1 - k; p.y = b.y + (v < .18 ? .3 * Math.sin(Math.PI * v / .18) : 0) - k / 2; return true; }
  return false;
}
function roofPose(b, t) {
  const p = { x: b.x, y: b.y, z: b.z, rz: 0, rx: 0, s: 1, sy: 1, vis: true };
  if (dropPose(b, t, p)) return p;
  if (t >= b.f2.t0) { Object.assign(p, flyAt(b, b.f2, t)); return p; }
  if (t >= b.f1.t0) {
    const s0 = tR + (b.x + 2) * .05 + (b.z + 2) * .02;
    if (t < s0) { Object.assign(p, flyAt(b, b.f1, t)); return p; }
    const k = easeIO(lin(s0, s0 + .75, t));                               // rebuild: each block flies back
    if (k < 1) { const q = flyAt(b, b.f1, s0); p.x = lerp(q.x, b.x, k); p.z = lerp(q.z, b.z, k); p.y = lerp(q.y, b.y, k) + Math.sin(Math.PI * k) * 3; p.rz = q.rz * (1 - k); return p; }
  }
  // rattle as the lift nears the hold (drawn, not part of the rule)
  const holdNow = t >= tR ? HOLD_STRAPPED : HOLD_PLAIN, r = Math.pow(clamp(lift(t) / holdNow, 0, 1), 4);
  const ph = (b.x * 3.1 + b.z * 1.7);
  p.y += r * .14 * Math.max(0, Math.sin(t * 38 + ph)); p.rx = r * .05 * Math.sin(t * 29 + ph);
  return p;
}
each((t) => {
  for (const b of walls) { const p = { x: b.x, y: b.y, z: b.z, s: 1, sy: 1, vis: true }; dropPose(b, t, p); b.m.visible = p.vis; b.m.position.set(p.x, p.y, p.z); b.m.scale.set(p.s, p.s * p.sy, p.s); }
  for (const b of roof) { const p = roofPose(b, t); b.m.visible = p.vis; b.m.position.set(p.x, p.y, p.z); b.m.rotation.set(p.rx, 0, p.rz); b.m.scale.set(p.s, p.s * p.sy, p.s); }
  for (const s of straps) {
    s.g.visible = t >= s.t;
    if (!s.g.visible) continue;
    const k = clamp((t - s.t) / .25, 0, 1); s.g.position.set(s.x, 2.5 * (1 - k * k), 0); s.g.rotation.set(0, 0, 0);
    if (t >= tSnap) {                                                    // the straps tear off with their row
      const b = roof.find((r) => r.x === s.x && r.z === 0), q = flyAt(b, b.f2, t);
      s.g.visible = t - b.f2.t0 < b.f2.T; s.g.position.set(q.x - s.x + s.x, q.y - 3.5, q.z); s.g.rotation.z = q.rz;
    }
  }
  // arrows: on for the rule and the tests, length from the lift
  const on = (t >= L(3) && t < tb1 + .1) || (t >= L(11) && t < tb2 + .1);
  const holdNow = t >= tR ? HOLD_STRAPPED : HOLD_PLAIN, frac = t < L(5) ? .6 + .1 * Math.sin(t * 6) : lift(t) / holdNow;
  arrows.forEach((a, i) => {
    a.g.visible = on; if (!on) return;
    const len = .4 + 1.6 * clamp(frac, 0, 1.3), m = frac > 1 ? arrowR : arrowY;
    a.g.position.y = 4.15 + .08 * Math.sin(t * 9 + i);
    a.shaft.scale.y = len; a.shaft.position.y = len / 2; a.head.position.y = len + .12; a.head2.position.y = len + .32;
    a.shaft.material = a.head.material = a.head2.material = m;
  });
  // wind: streak count and speed grow with the wind; trees lean downwind
  const w = windAt(t);
  for (const s of streaks) {
    const vis = s.k < .12 + w * .14; s.m.visible = vis; if (!vis) continue;
    const span = 70, x = ((s.ph * span + t * (5 + w * 4.5)) % span) - span / 2;
    s.m.position.set(x, s.y + .15 * Math.sin(t * 3 + s.ph * 9), s.z); s.m.scale.x = s.len * (.6 + w * .25);
  }
  for (const g of treeG) g.rotation.z = -(.008 * w * w) - .012 * w * (.5 + .5 * Math.sin(t * (2 + w) + g.userData.ph));
});

// ---------------------------------------------------------------- camera: a new angle per stage, every shot moving
const sh = (t0, a, b, o = {}) => shot(t0, S, a, b, { ease: 'inout', ...o });
sh(0, orbit(-38, 16, 30, 0, 2), orbit(-26, 14, 26, 0, 2));                         // hook: the yard in the wind
sh(L(1), orbit(42, 34, 26, 0, 2.5), orbit(30, 30, 23, 0, 2.5));                     // the roof goes on
sh(L(2), orbit(8, 26, 23, 0, 3), orbit(-2, 22, 20, 0, 3.2));                        // the rule: arrows
sh(L(3), orbit(30, 14, 22, 0, 3.4), orbit(22, 12, 20, 0, 3.4));                       // lift = wind x wind
sh(L(4), orbit(-18, 36, 17, 0, 3.6), orbit(-28, 32, 15, 0, 3.6));                   // close on the roof
sh(L(5), orbit(-62, 15, 30, 1, 2), orbit(-50, 13, 27, 1, 2));                       // test one
sh(word(5, 6).s - .05, orbit(-30, 6, 19, 0, 3), orbit(-20, 5, 16, 0, 3));           // easy
sh(word(6, 2).s, orbit(56, 18, 30, 0, 2), orbit(46, 15, 27, 0, 2));                         // test two
sh(L(7), orbit(24, 5, 19, 0, 3), orbit(16, 4, 17, 0, 3));                           // it holds
sh(word(8, 2).s, orbit(-46, 20, 29, 1, 2), orbit(-36, 17, 26, 1, 2));               // test three
sh(tb1 + .45, orbit(14, 9, 21, 3, 2.5), orbit(8, 11, 29, 5, 1.5), { ease: 'out' }); // the roof goes
sh(tR, orbit(36, 30, 28, 2, 2), orbit(26, 27, 26, 1, 2));                           // rebuild
sh(word(9, 4).s - .1, orbit(-12, 46, 20, 0, 3), orbit(-22, 42, 18, 0, 3));           // straps go on
sh(L(10), orbit(62, 24, 24, 0, 2.5), orbit(52, 21, 22, 0, 2.5));                    // three times the hold
sh(L(11), orbit(-56, 32, 30, 1, 2), orbit(-48, 28, 27, 1, 2));                      // can it take three times the wind?
sh(L(12), orbit(46, 15, 30, 0, 2), orbit(36, 12, 27, 0, 2));                        // test four
sh(word(12, 5).s - .05, orbit(14, 5, 19, 0, 3), orbit(6, 4, 16, 0, 3));              // still on
sh(L(13), orbit(-42, 20, 29, 1, 2), orbit(-32, 17, 26, 1, 2));                      // test five
sh(tb2 + .45, orbit(20, 9, 21, 3, 2.5), orbit(12, 11, 30, 6, 1.5), { ease: 'out' }); // the strapped roof goes
sh(L(14) + .2, orbit(-22, 30, 40, 5, 1), orbit(-12, 26, 44, 5, 1));                 // payoff: wide
