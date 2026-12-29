// "How Hard Can the Ground Shake Before a 40-Block Tower Falls?" (Build It. Test It. Break It.; natural forces)
// The one fixed rule of this toy simulation: a tower tips when the shake level is MORE THAN 10 x width / height.
// Tower 1: 2 wide, 10 tall -> limit 2.  Tower 2 (the same 40 blocks): 4 wide, 5 tall -> limit 8 (four times higher).
// Shake levels are made-up units. The trend (wider and shorter needs a stronger push to start rocking) follows the
// rigid-block rocking threshold g x b/h (claim ledger); the simulation simplifies: here the start of rocking past the
// limit means a fall, and below the limit the tower only rocks (drawn, not part of the rule).
const { THREE, DUR, lineStart, lineEnd, lineWords, M, WM, B, box, group, each, puffs, set, terrain, trees, inst,
  tex16, lam, C, mul, rnd, clamp, lin, lerp, easeIO, easeOut, shot, shake, emph,
  sfx, orbit, keys, tile, digits, meter, readout, banner, disclaimer, verdict } = window.VX;

const L = lineStart, E = lineEnd;
const word = (line, k) => lineWords(line)[k];
const limit = (w, h) => 10 * w / h;                                  // THE RULE
const T1 = { w: 2, h: 10 }, T2 = { w: 4, h: 5 };
if (limit(T1.w, T1.h) !== 2 || limit(T2.w, T2.h) !== 8) throw new Error('rule does not give the narrated limits 2 and 8');

const S = set({ sky: 'day', ground: null, fog: [80, 240] });

// ---------------------------------------------------------------- landscape: grass plain, a trench around the shaking ground
const SX0 = -9, SX1 = 11, SZ0 = -4, SZ1 = 4;                           // slab cells (centres)
B(S, WM.dirt, -90, -2, -90, 90, 0, 90);
terrain(S, (i, j) => {
  if (i >= SX0 - 1 && i <= SX1 + 1 && j >= SZ0 - 1 && j <= SZ1 + 1) return 0;   // trench + slab hole
  let h = 1;
  if (j < -12) h += Math.min(5, Math.floor((-12 - j) / 3));            // hills behind
  if (Math.abs(i) > 30) h += Math.min(3, Math.floor((Math.abs(i) - 30) / 4));
  return h;
}, { x0: -60, x1: 60, z0: -50, z1: 72 });
trees(S, [[-16, -6, 1, 5], [-20, -1, 1, 5, 'pine'], [17, -8, 1, 5, 'pine'], [22, -3, 1, 4], [-26, -14, 3, 5, 'pine'], [27, -16, 3, 5],
  [-19, 15, 1, 4, 'pine'], [21, 17, 1, 4], [-24, 12, 1, 5], [24, 14, 1, 5, 'pine'], [6, -18, 3, 5, 'pine'], [-6, -20, 3, 4]]);
// foreground: boulders, and low bushes, so the lower frame is never a plain sheet of grass
for (let i = 0; i < 34; i++) {
  const x = -22 + rnd() * 46, z = 7.5 + rnd() * 16, s = .6 + rnd() * 1.3;
  if (Math.abs(x - 1) < 6 && z < 11) continue;
  box(S, i % 3 ? WM.stone : WM.cobble, x, 1 + s * .3, z, s, s * .7, s);
}
const bush = []; for (let i = 0; i < 26; i++) { const x = -20 + rnd() * 42, z = 8 + rnd() * 14; bush.push([x, 1.35, z, .9, .7, .9]); }
inst(S, M.leaves, bush);

// ---------------------------------------------------------------- the shaking ground (moves as one group)
const SL = group(S, 0, 0, 0);
const top = [], under = [];
for (let i = SX0; i <= SX1; i++) for (let j = SZ0; j <= SZ1; j++) { top.push([i, .5, j]); under.push([i, -.5, j]); }
inst(SL, M.plank, top.map(([x, y, z]) => [x, y, z, 1, 1, 1]));
inst(SL, M.dirt, under.map(([x, y, z]) => [x, y, z, 1, 1, 1]));

// ---------------------------------------------------------------- the 40 blocks
const towerMat = lam(tex16((x, y) => mul(C(x === 0 || y === 0 ? '#9fd0ee' : x === 15 || y === 15 ? '#3f7aa6' : '#6aa8d6'), .94 + rnd() * .12)));
const blocks = [];
for (let k = 0; k < T1.h; k++) for (const x of [-2.5, -1.5]) for (const z of [-.5, .5]) blocks.push({ m: tile(SL, x, 1.5 + k, z, towerMat), x, y: 1.5 + k, z });
const pos2 = [];
for (let k = 0; k < T2.h; k++) for (const x of [-3.5, -2.5, -1.5, -.5]) for (const z of [-.5, .5]) pos2.push({ x, y: 1.5 + k, z });
if (blocks.length !== 40 || pos2.length !== 40) throw new Error(`towers are ${blocks.length} and ${pos2.length} blocks, not 40`);
blocks.forEach((b, i) => { b.to = pos2[i]; });                         // lowest blocks fill the lowest places
const PIV1 = -1, PIV2 = 0, BASE = 1;                                 // right bottom edges (tips to the right)

// construction: drops in bottom layer first
const bT0 = L(1) - .15, bT1 = E(2) - .4;
blocks.forEach((b, i) => { b.t = bT0 + i / 39 * (bT1 - bT0); if (i % 2 === 0) sfx(b.t, 'clack'); });

// ---------------------------------------------------------------- shake level over time (word-anchored tests)
const tests = [];
function test(line, lv, tUp, tHold) { const t0 = L(line); tests.push({ t0, lv, tUp, tEnd: tHold }); }
const tA = L(5), tB = L(7), tC = L(9), tD = L(13), tE = L(15), tF = L(17);
test(5, 1, tA + .45, E(6) + .15);
test(7, 2, word(7, 1).e, E(8) + .1);
test(9, 3, word(9, 1).e, L(11) - .35);
test(13, 3, word(13, 2).e, E(14) + .1);
test(15, 8, word(15, 1).e + .1, word(16, 4).s);                       // "the ground goes still"
test(17, 9, E(17) + .05, DUR + 1);
const base = (t) => (t < L(1) - .2 ? .5 : 0);                       // a light tremble in the hook (under any limit)
function lvTest(s, t) {                                              // one test's level (ramps up from where the last one left off)
  if (t < s.tUp) return lerp(s.l0, s.lv, lin(s.t0, s.tUp, t));
  if (t < s.tEnd) return s.lv;
  return s.lv * (1 - lin(s.tEnd, s.tEnd + .45, t));
}
tests.forEach((s, i) => { const p = tests[i - 1]; s.l0 = p && s.t0 < p.tEnd + .45 ? lvTest(p, s.t0) : base(s.t0); });
const lvAt = (t) => {                                                // the latest test that has started wins
  for (let i = tests.length - 1; i >= 0; i--) { const s = tests[i]; if (t >= s.t0) return t < s.tEnd + .45 ? lvTest(s, t) : base(t); }
  return base(t);
};
const tower = (t) => (t < L(11) ? T1 : T2);

// ---------------------------------------------------------------- the rule decides when each tower tips
const firstOver = (a, b, lim) => { for (let t = a; t < b; t += 1 / 240) if (lvAt(t) > lim + 1e-9) return t; return null; };
const tb1 = firstOver(tC, L(11), limit(T1.w, T1.h));
const tb2 = firstOver(tF, DUR, limit(T2.w, T2.h));
if (tb1 === null || tb2 === null) throw new Error('a breaking test never exceeds its limit');
for (const [a, b, T] of [[tA, tC, T1], [tD, tF, T2]]) if (firstOver(a, b, limit(T.w, T.h)) !== null) throw new Error('a passing test broke the rule');
const heldAt = (i) => Math.min(tests[i].tEnd, tests[i + 1] ? tests[i + 1].t0 : 1e9) - .05;
for (const [t, want] of [[heldAt(0), 1], [heldAt(1), 2], [heldAt(3), 3], [heldAt(4), 8]]) if (Math.abs(lvAt(t) - want) > 1e-6) throw new Error(`level at ${t.toFixed(2)} is ${lvAt(t)}, not ${want}`);
const TIP1 = 1.0, TIP2 = .78;                                        // seconds to hit the ground (taller falls slower)
const hit1 = tb1 + TIP1, hit2 = tb2 + TIP2;
const tReb = L(11) + .45;                                            // the 40 blocks fly into the new shape
blocks.forEach((b, i) => { b.mt = tReb + i / 39 * (E(11) - .55 - tReb); sfx(b.mt + .55, 'clack'); });
if (hit2 > DUR - 1.2) throw new Error(`final fall lands at ${hit2.toFixed(2)}, too close to the end (${DUR})`);

const FREQ = 2.4;
const slabX = (t) => .09 * lvAt(t) * Math.sin(2 * Math.PI * FREQ * t);
const rockAt = (t) => { const T = tower(t), r = clamp(lvAt(t) / limit(T.w, T.h), 0, 1); return .055 * r * r * Math.sin(2 * Math.PI * FREQ * t - .9); };

// fallen pose of a block: rotated 90 degrees about the pivot edge, then scattered a little
blocks.forEach((b) => { b.sc1 = { dx: rnd() * .5 - .1, dz: (rnd() - .5) * .9, rz: (rnd() - .5) * .35 }; b.sc2 = { dx: rnd() * .5 - .1, dz: (rnd() - .5) * .9, rz: (rnd() - .5) * .35 }; });
function tipPose(px, py, pz, piv, th, k, sc, lift) {
  const dx = px - piv, dy = py - BASE, c = Math.cos(th), s = Math.sin(th);
  const x = piv + dx * c + dy * s, y = BASE - dx * s + dy * c;
  const spread = k * (dy * .3 + sc.dx * 1.6), yr = lerp(y, 1.5 + (y - 1.5) * .5, k);
  return { x: x + spread, y: yr + lift, z: pz + k * sc.dz, rz: -th + k * sc.rz };
}
const thAt = (t, tb, T) => Math.min(Math.PI / 2, .5 * (Math.PI / (T * T)) * Math.pow(Math.max(0, t - tb), 2));

function pose(b, t) {
  const p = { x: b.x, y: b.y, z: b.z, rz: 0, s: 1, sy: 1, vis: true };
  if (t >= L(1) - .2 && t < b.t + .001) {                             // dropping in
    const u = t - (b.t - .26); p.vis = u >= 0; const k = clamp(u / .26, 0, 1); p.y = b.y + 4 * (1 - k * k); p.s = .55 + .45 * k; return p;
  }
  if (t >= b.t && t < b.t + .5) { const v = t - b.t, k = .3 * Math.exp(-v * 11) * Math.cos(v * 30); p.sy = 1 - k; p.y = b.y + (v < .18 ? .3 * Math.sin(Math.PI * v / .18) : 0) - k / 2; return p; }
  const fallen = (t0, piv, tb, T, hit, sc, src) => {
    const th = thAt(t, tb, T), k = easeOut(lin(hit, hit + .5, t)), lift = t > hit ? .35 * Math.sin(Math.PI * lin(hit, hit + .3, t)) * (1 - lin(hit, hit + .3, t)) : 0;
    return tipPose(src.x, src.y, src.z, piv, th, k, sc, lift);
  };
  if (t < tReb && t >= tb1) return { ...p, ...fallen(0, PIV1, tb1, TIP1, hit1, b.sc1, b) };
  if (t >= tReb && t < b.mt + .55) {
    if (t < b.mt) return { ...p, ...fallen(0, PIV1, tb1, TIP1, hit1, b.sc1, b) };
    const a = fallen(0, PIV1, tb1, TIP1, hit1, b.sc1, b), k = easeIO(lin(b.mt, b.mt + .55, t));
    return { ...p, x: lerp(a.x, b.to.x, k), y: lerp(a.y, b.to.y, k) + Math.sin(Math.PI * k) * (6 - (b.to.y - 1.5)), z: lerp(a.z, b.to.z, k), rz: a.rz * (1 - k) + k * Math.PI * 2 };
  }
  const src = t >= tReb ? b.to : b;
  if (t >= tReb && t >= tb2) return { ...p, ...fallen(0, PIV2, tb2, TIP2, hit2, b.sc2, src) };
  // standing: rock about the bottom edge on the side it leans to (drawn only)
  const r = rockAt(t), T = tower(t), piv = r < 0 ? (t >= tReb ? PIV2 : PIV1) : (t >= tReb ? PIV2 - T.w : PIV1 - T.w);
  const dx = src.x - piv, dy = src.y - BASE, c = Math.cos(r), s = Math.sin(r);
  return { ...p, x: piv + dx * c - dy * s, y: BASE + dx * s + dy * c, z: src.z, rz: r };
}

// ---------------------------------------------------------------- dust and sounds
const dust = [];
for (let t = .1; t < DUR; t += .3) { const lv = lvAt(t); if (lv < .9) continue;
  for (const x of [SX0 - 1, SX1 + 1]) dust.push({ t, x, y: .3, z: (rnd() - .5) * 8, n: Math.round(3 + lv), r: .5, s: .16, col: '#b89b74', g: 1.2 });
  for (const z of [SZ0 - 1, SZ1 + 1]) dust.push({ t: t + .12, x: -8 + rnd() * 18, y: .3, z, n: Math.round(2 + lv), r: .5, s: .14, col: '#b89b74', g: 1.2 });
}
for (const [tb, hit, piv, n] of [[tb1, hit1, PIV1, 10], [tb2, hit2, PIV2, 5]]) {
  sfx(tb, 'crack'); shake(hit, .1);
  for (let i = 0; i < 8; i++) dust.push({ t: hit + i * .02, x: piv + 1 + i * n / 8, y: 1.2, z: (rnd() - .5) * 2, n: 12, r: 1.4, s: .3, col: '#e8d9c0' });
  for (let i = 0; i < 6; i++) sfx(hit + .05 + i * .06, 'clack');
}
puffs(S, dust, 160);
puffs(SL, blocks.filter((b, i) => i % 3 === 0).map((b) => ({ t: b.t, x: b.x, y: b.y - .45, z: b.z, n: 6, r: .5, s: .15 })), 60);

// ---------------------------------------------------------------- width and height markers for the rule
const ymat = new THREE.MeshBasicMaterial({ color: 0xffd23a });
function marks(w, h, x0) { const g = group(SL, 0, 0, 1.4);
  B(g, ymat, x0, .9, -.08, x0 + w, 1.1, .08); B(g, ymat, x0, .7, -.08, x0 + .18, 1.3, .08); B(g, ymat, x0 + w - .18, .7, -.08, x0 + w, 1.3, .08);
  B(g, ymat, x0 + w + .35, 1, -.08, x0 + w + .55, 1 + h, .08); B(g, ymat, x0 + w + .2, 1, -.08, x0 + w + .7, 1.18, .08); B(g, ymat, x0 + w + .2, .82 + h, -.08, x0 + w + .7, 1 + h, .08);
  return g; }
const mk1 = marks(2, 10, -3), mk2 = marks(4, 5, -4);

// ---------------------------------------------------------------- on-screen: label the fiction, title, live read-out, verdicts
disclaimer('Simplified block sim - made-up shake levels');
banner('40 blocks<br>vs an earthquake', 0, L(1) - .1);
const hold = (t0, nxt) => Math.max(t0 + 1.4, nxt);
const vA = tests[0].tUp + .1; verdict(vA, true, { until: hold(vA, L(7) - .05), set: SL, x: -2, y: 8 });
const vB = word(8, 0).s; verdict(vB, true, { text: 'Still up!', until: hold(vB, L(9) - .05), set: SL, x: -2, y: 8 });
const vC = tb1 + .35; verdict(vC, false, { text: 'Toppled!', until: hold(vC, tReb) });
const vD = word(13, 6).s; verdict(vD, true, { until: hold(vD, L(15) - .05), set: SL, x: -2, y: 5 });
const vE = word(16, 0).s; verdict(vE, true, { until: hold(vE, L(17) - .05), set: SL, x: -2, y: 5 });
const vF = tb2 + .3; verdict(vF, false, { text: 'Toppled!', until: DUR + 1 });
const ruleTxt = (T) => `${digits(10)} x ${digits(T.w)} wide / ${digits(T.h)} tall = level ${digits(limit(T.w, T.h))}`;
readout((t) => {
  if (t < L(1) - .1) return null;
  if (t < L(3)) return `Blocks<div style="font-size:110px">${digits(blocks.filter((b) => t >= b.t).length)} / ${digits(40)}</div>`;
  if (t < L(4)) return `The rule: max shake =<div style="font-size:62px;color:#ffd23a;margin-top:8px">${digits(10)} x width / height</div>`;
  if (t < tA - .05) return `Limit<div style="font-size:58px;color:#ffd23a;margin-top:8px">${ruleTxt(T1)}</div>`;
  if (t < L(11)) return `Shake level` + meter(t >= tb1 ? 3 : lvAt(t), 2, '');
  if (t < L(12)) return `Same ${digits(40)} blocks<div style="font-size:60px;color:#ffd23a">${digits(4)} wide, ${digits(5)} tall</div>`;
  if (t < tD - .05) return `New limit<div style="font-size:58px;color:#ffd23a;margin-top:8px">${ruleTxt(T2)}</div>`;
  return `Shake level` + meter(t >= tb2 ? 9 : lvAt(t), 8, '');
});

each((t) => {
  SL.position.x = slabX(t);
  for (const b of blocks) { const p = pose(b, t); b.m.visible = p.vis; b.m.position.set(p.x, p.y, p.z); b.m.rotation.z = p.rz; b.m.scale.set(p.s, p.s * p.sy, p.s); }
  mk1.visible = t >= L(3) && t < tA - .05; mk2.visible = t >= L(12) && t < tD - .05;
});

// ---------------------------------------------------------------- camera: a new angle per stage, closer at each result
const sh = (t0, a, b, o = {}) => shot(t0, S, a, b, { ease: 'inout', ...o });
sh(0, orbit(-34, 16, 72, -1, 5), orbit(-26, 14, 64, -1, 5));                       // hook: the tower on trembling ground
sh(bT0, orbit(42, 24, 52, -1, 2), orbit(30, 20, 46.8, -1, 2.5));                       // build
sh(L(3), orbit(8, 8, 52, 0, 2.5), orbit(2, 6, 46.8, 0, 2.5));                             // the rule, width and height marked
sh(L(4), orbit(-6, 10, 50, -1, 2.5), orbit(-12, 9, 46, -1, 2.5));                       // the limit for this tower
sh(tA - .05, orbit(-52, 18, 54.6, 0, 1.5), orbit(-42, 16, 52, 0, 1.5));                     // test one
sh(vA, orbit(-18, 9, 50, -2, 4.5), orbit(-12, 8, 45, -2, 4.5));                         // holds
sh(tB, orbit(46, 16, 54.6, 0.5, 1.5), orbit(36, 14, 49.4, 0.5, 1.5));                           // test two
sh(vB, orbit(16, 6, 48, -2, 4.5), orbit(10, 5, 44, -2, 4.5));                          // still up (low)
sh(tC, orbit(-30, 20, 57.2, 0.5, 1.5), orbit(-22, 18, 52, 0.5, 1.5));                           // test three
sh(tb1 + .15, orbit(30, 26, 44.2, 0.5, 1.5), orbit(22, 22, 41.6, 0.5, 1.5), { ease: 'out' });   // it topples
sh(tReb, orbit(18, 24, 52, -1, 1.5), orbit(8, 20, 44.2, -1, 1.5));                         // the same blocks rebuild
sh(L(12), orbit(-10, 8, 44.2, -1, 1.5), orbit(-3, 6, 39, -1, 1.5));                        // new limit, marked
sh(tD - .05, orbit(-50, 16, 46.8, 0, 1.5), orbit(-40, 14, 42.9, 0, 1.5));                     // test four: level three again
sh(vD, orbit(-16, 6, 28.6, -2, 1.5), orbit(-10, 5, 26, -2, 1.5));                          // barely rocks
sh(tE - .05, orbit(48, 18, 46.8, 0.5, 1.5), orbit(38, 15, 42.9, 0.5, 1.5));                       // test five: level eight
sh(vE, orbit(22, 4, 28.6, -2, 1.5), orbit(14, 4, 26, -2, 1.5));                        // holds (low)
sh(tF - .05, orbit(-36, 20, 49.4, 0.5, 1.5), orbit(-26, 17, 44.2, 0.5, 1.5));                     // level nine
sh(tb2 + .15, orbit(32, 24, 36.4, 0.5, 1.5), orbit(24, 20, 41.6, 0.5, 1.5), { ease: 'out' }); // final topple
emph('four', 'gone');
