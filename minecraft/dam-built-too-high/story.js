// "How High Can a Block Dam Go?" (Build It. Test It. Break It.; height limit: water pressure on a block dam)
// The one fixed rule of this toy simulation: a row of the dam can hold back at most 3 rows of water above its own bottom
// for every block of thickness it has (depth on a row <= 3 x its thickness). Deeper water pushes harder, so the bottom row
// is the first to fail. The trend is real (water pressure grows with depth); the "3 rows per block" number is made up.
// Wall 1 thick: holds 2 and 3, bursts past 3. Bottom half 2 thick: holds 6. Base 3 thick, middle 2, top 1: holds 9; a 10th
// row bursts it. Every outcome is computed from the blocks actually placed (thickOf) and the water level (holdsAt).
const { THREE, DUR, at, lineStart, lineEnd, lineWords, M, WM, B, box, group, each, puffs, set, terrain, trees,
  tex16, lam, C, mul, rnd, clamp, lin, lerp, easeIO, shot, shake, emph,
  sfx, orbit, keys, tile, fall, digits, meter, readout, banner, disclaimer, verdict } = window.VX;

const L = lineStart, E = lineEnd;
const word = (line, k) => lineWords(line)[k];
const wordOf = (line, w) => { const x = lineWords(line).find((v) => v.w.toLowerCase().replace(/[^a-z]/g, '') === w); if (!x) throw new Error(`"${w}" not in line ${line}`); return x; };
const PER_BLOCK = 3;                                         // rows of water one block of thickness holds back

const S = set({ sky: 'day', ground: 'grass', fog: [90, 260] });

// ---------------------------------------------------------------- landscape: a canyon, the dam sits in a notch at z 0..3
// cells shifted by .5 so a cell covers [i, i+1] x [j, j+1]; the channel is x -4..4, the reservoir z -26..0 (upstream, -z)
const land = group(S, 0, 0, 0);
const hAt = (i, j) => {
  const inside = i >= -4 && i <= 3;
  const far = Math.abs(i + .5) > 13 ? Math.min(4, Math.floor((Math.abs(i + .5) - 13) / 3)) : 0;
  if (inside) return j < -26 ? 11 : 0;
  if (j <= 2) return 11 + (far ? 1 : 0) + (Math.abs(i + .5) > 9 && (i + j) % 3 === 0 ? 1 : 0);
  if (j === 3) return 4;
  if (j <= 5) return 2 + far;
  return 1 + far + (Math.abs(i + .5) > 9 && ((i * 7 + j * 3) % 5 === 0) ? 1 : 0);
};
terrain(land, hAt, { x0: -40, x1: 39, z0: -40, z1: 34, top: 'grass', fill: 'dirt' });
land.children.forEach((m) => { m.position.x += .5; m.position.z += .5; });
B(S, WM.gravel, -4, -.02, -26, 4, .04, 40);                                  // dry river bed, through the reservoir and downstream
B(S, WM.stone, -4.6, 0, -.2, -4, 11.05, 3.2); B(S, WM.stone, 4, 0, -.2, 4.6, 11.05, 3.2);   // rock where the dam meets the canyon
trees(S, [[-8, -6, 11, 4, 'pine'], [8, -10, 11, 5], [-11, -16, 11, 5], [10, 1, 11, 4, 'pine'], [-9, 1, 11, 4],
  [-12, 9, 1, 4, 'pine'], [13, 12, 1, 5], [-14, 18, 1, 5], [12, 22, 1, 4, 'pine'], [-17, 6, 3, 5]]);
for (let i = 0; i < 34; i++) {                                               // boulders on the valley floor (foreground)
  const side = i % 2 ? 1 : -1, x = side * (1.2 + rnd() * 2.6), z = 7 + rnd() * 30, s = .5 + rnd() * 1.1;
  box(S, i % 3 ? WM.stone : WM.cobble, x, s * .3, z, s, s * .7, s);
}
for (const [x, z] of [[-2.6, 11], [2.4, 15], [-1.8, 19], [2.8, 24], [-2.9, 28], [1.2, 32]]) { box(S, M.leaves, x, .5, z, 1, 1, 1); box(S, M.leaves, x + .9, .5, z + .4, 1, 1, 1); }

// depth gauge in the reservoir: alternating red and white one-block segments (no text in the world)
for (let k = 0; k < 11; k++) box(S, k % 2 ? '#f2f2f2' : '#d23a2c', -3.55, k + .5, -2.2, .32, 1, .32);

// ---------------------------------------------------------------- the dam blocks
const tint = (a, b, c) => lam(tex16((x, y) => mul(C(x === 0 || y === 0 ? a : x === 15 || y === 15 ? c : b), .93 + rnd() * .12)));
const MAT = { wall: tint('#e3ddd2', '#bdb6aa', '#7d766c'), base: tint('#f0b57a', '#d68c47', '#94551f'), top: tint('#ff8a7a', '#e2392c', '#7d1712') };
const blocks = [];
function block(stage, row, k, x, t, mat) { const m = tile(S, x, row - .5, k + .5, mat); const b = { m, stage, row, k, x, y: row - .5, z: k + .5, t }; blocks.push(b); return b; }
const XS = Array.from({ length: 8 }, (_, i) => -3.5 + i);
function rows(stage, list, t0, t1, mat) {        // list = [[row, k], ...]: 8 blocks across for each, dropped in from t0 to t1
  const out = []; list.forEach(([r, k], n) => XS.forEach((x, i) => out.push([r, k, x, (n * 8 + i) / (list.length * 8 - 1 || 1)])));
  return out.map(([r, k, x, f]) => block(stage, r, k, x, lerp(t0, t1, f), mat(r, k)));
}

const tHook = L(1) - .2;
// wall A: one block thick; rows 1-2 at L01, row 3 at test two, row 4 at test three
const A12 = rows('A', [[1, 0], [2, 0]], L(1) + .05, E(1) - .1, () => MAT.wall);
const A3 = rows('A', [[3, 0]], L(7) + .02, wordOf(7, 'rows').e, () => MAT.wall);
const A4 = rows('A', [[4, 0]], L(9) + .2, wordOf(9, 'row').e, () => MAT.wall);
const wallA = [...A12, ...A3, ...A4];
if (wallA.length !== 32) throw new Error(`wall A is ${wallA.length} blocks, not 32`);
// wedge: bottom half two thick (rows 1-3), six high (72 blocks), then base three thick, middle two, nine high (+72), then row 10
const B1 = rows('B', [[1, 0], [1, 1], [2, 0], [2, 1], [3, 0], [3, 1], [4, 0], [5, 0], [6, 0]], L(12) + .3, wordOf(13, 'fill').s - .25, (r, k) => k ? MAT.base : MAT.wall);
const B2 = rows('C', [[1, 2], [2, 2], [3, 2], [4, 1], [5, 1], [6, 1], [7, 0], [8, 0], [9, 0]], L(15) + .05, wordOf(15, 'grows').e, (r, k) => k ? MAT.base : MAT.wall);
const B3 = rows('D', [[10, 0]], L(17) + .1, wordOf(17, 'top').e, () => MAT.top);
if (B1.length !== 72 || B2.length !== 72 || B3.length !== 8) throw new Error('wedge block counts are wrong');
const wedge = [...B1, ...B2, ...B3];
// the hook shows wall A rows 1-3 at rest (a tease of test two), then it is rebuilt from the ground at L01
const hookShown = new Set([...A12, ...A3]);

// ---------------------------------------------------------------- the rule
const placed = (list, t) => list.filter((b) => t >= b.t + .05);
function thickOf(list, t) {                                  // row -> thickness, from the blocks actually in place
  const th = {}; for (const b of placed(list, t)) { th[b.row] ??= new Set(); th[b.row].add(b.k); }
  const out = {}; for (const r in th) out[r] = th[r].size; return out;
}
const heightOf = (th) => Math.max(0, ...Object.keys(th).map(Number));
// the lowest row whose water depth is more than 3 x its thickness, or 0 if every row holds
function failRow(w, th) { for (let r = 1; r <= heightOf(th); r++) { const d = w - (r - 1); if (d > PER_BLOCK * (th[r] || 0) + 1e-9) return r; } return 0; }

// ---------------------------------------------------------------- water level (rows) behind the dam
const fill = (a, b, from, to) => [[a, from], [b, to]];
const wA = keys([[0, 2.0], [tHook - .02, 2.7], [tHook, 0],
  ...fill(wordOf(5, 'fill').s, E(5) + .15, 0, 2),
  ...fill(wordOf(7, 'right').s, wordOf(7, 'limit').e, 2, 3),
  ...fill(wordOf(9, 'row').e + .05, wordOf(9, 'row').e + 1.45, 3, 4)]);
let tb1 = null; for (let t = wordOf(9, 'row').e; t < L(11); t += 1 / 240) if (failRow(wA(t), thickOf(wallA, t))) { tb1 = t; break; }
if (tb1 === null) throw new Error('test three never bursts');
if (failRow(wA(tb1), thickOf(wallA, tb1)) !== 1) throw new Error('test three should burst at the bottom row');
const wB = keys([[L(12), 0], ...fill(wordOf(13, 'fill').s, L(14) - .05, 0, 6),
  ...fill(wordOf(15, 'grows').e + .1, wordOf(16, 'holds').s - .1, 6, 9),
  ...fill(wordOf(17, 'ten').s, wordOf(17, 'ten').s + 2.4, 9, 10)]);
let tb2 = null; for (let t = wordOf(17, 'ten').s; t < DUR; t += 1 / 240) if (failRow(wB(t), thickOf(wedge, t))) { tb2 = t; break; }
if (tb2 === null) throw new Error('the ten-row test never bursts');
if (failRow(wB(tb2), thickOf(wedge, tb2)) !== 1) throw new Error('the ten-row test should burst at the bottom row');
// asserts: every passing test passes, at its stated level, and the water never tops the dam
for (let t = tHook + .01; t < tb1; t += 1 / 60) {
  const th = thickOf(wallA, t), w = wA(t); if (failRow(w, th)) throw new Error(`wall A fails early at ${t.toFixed(2)}`);
  if (w > heightOf(th) + 1e-6) throw new Error(`water over wall A at ${t.toFixed(2)}`);
}
for (let t = L(12); t < tb2; t += 1 / 60) {
  const th = thickOf(wedge, t), w = wB(t); if (failRow(w, th)) throw new Error(`wedge fails early at ${t.toFixed(2)}`);
  if (w > 1e-6 && w > heightOf(th) + 1e-6) throw new Error(`water over the wedge at ${t.toFixed(2)}`);
}
const thAt = (list, t) => thickOf(list, t);
if (wA(E(6)) !== 2 || wA(E(8)) !== 3) throw new Error('tests one and two are not at 2 and 3 rows');
const t14 = word(14, 0).s, t16 = wordOf(16, 'holds').s;
if (wB(t14) !== 6 || thAt(wedge, t14)[1] !== 2 || thAt(wedge, t14)[4] !== 1 || heightOf(thAt(wedge, t14)) !== 6) throw new Error('six-row test is wrong');
if (wB(t16) !== 9 || thAt(wedge, t16)[1] !== 3 || thAt(wedge, t16)[4] !== 2 || thAt(wedge, t16)[7] !== 1 || heightOf(thAt(wedge, t16)) !== 9) throw new Error('nine-row test is wrong');
// the bottom row is always (one of) the most loaded: the read-out shows it
for (const [list, wf, a, b] of [[wedge, wB, L(12), tb2]]) for (let t = a; t < b; t += 1 / 30) {
  if (t >= L(15) && t < wordOf(15, 'grows').e + .1) continue;          // mid-build: the read-out shows the plan, not the meter
  const th = thickOf(list, t), w = wf(t); if (!th[1] || w <= 0) continue;
  for (let r = 2; r <= heightOf(th); r++) if ((w - r + 1) / (PER_BLOCK * th[r]) > w / (PER_BLOCK * th[1]) + 1e-9) throw new Error(`row ${r} more loaded than the bottom`);
}

const DRAIN = 1.1;
const level = (t) => {
  if (t < L(12)) { if (t < tb1) return wA(t); return wA(tb1) * (1 - easeIO(lin(tb1 + .05, tb1 + .05 + DRAIN, t))); }
  if (t < tb2) return wB(t); return wB(tb2) * (1 - easeIO(lin(tb2 + .05, tb2 + .05 + DRAIN, t)));
};

// ---------------------------------------------------------------- water meshes
const res = box(S, WM.water, 0, .5, -13, 7.98, 1, 25.9, { cast: false });                        // reservoir
const flood = box(S, WM.water, 0, .5, 12, 8, 1, 20, { cast: false });                             // the burst wave downstream
const ghostM = new THREE.MeshBasicMaterial({ color: 0x5aa2da, transparent: true, opacity: .4, depthWrite: false });
const ghost = box(S, ghostM, 0, 1, -2.5, 7.9, 2, 5, { cast: false, receive: false });           // the rule diagram
const arrowM = new THREE.MeshBasicMaterial({ color: 0xffd23a });
const arrows = group(S, 0, 0, 0);
for (let r = 1; r <= 2; r++) {          // push arrows, one per row side by side: longer on the deeper row
  const len = (3 - r) * 1.6, y = r - .5, x = -1.6 + (r - 1) * 3.2;
  B(arrows, arrowM, x - .2, y - .2, -.55 - len, x + .2, y + .2, -.55);
  B(arrows, arrowM, x - .5, y - .3, -.75, x + .5, y + .3, -.45); B(arrows, arrowM, x - .25, y - .2, -.45, x + .25, y + .2, -.15);
}
for (let i = 0; i < 14; i++) { const s = .5 + rnd() * .9; box(S, i % 3 ? WM.stone : WM.cobble, (i % 2 ? 1 : -1) * (1.5 + rnd() * 2.2), s * .3, -6 - rnd() * 18, s, s * .6, s); }   // reservoir floor
for (let i = 0; i < 18; i++) { const s = .6 + rnd() * 1, x = -3.4 + (i % 6) * 1.36 + (rnd() - .5) * .5, z = -7 - Math.floor(i / 6) * 3.2 - rnd() * 1.6; box(S, i % 4 === 0 ? M.leaves : i % 3 ? WM.stone : WM.cobble, x, s * .3, z, s, s * .6, s); }   // rocks and shrubs nearer the water-side camera
function floodAt(t, tb) {
  const a = t - tb; if (a < 0) return null;
  const front = 3 + 30 * easeIO(lin(0, 1.6, a)), hgt = lerp(2.4, .18, easeIO(lin(.15, 2.2, a)));
  return { front, hgt };
}

// ---------------------------------------------------------------- bursts: blocks pushed downstream and falling
const FLOOR = 0;
for (const b of wallA) b.f = { t0: tb1 + .02 + (b.row - 1) * .07 + rnd() * .05, push: (5 - b.row) * 1.1 + rnd() * 2.2, spin: .8 + rnd() * 1.6 };
for (const b of wedge) b.f = { t0: tb2 + .02 + (b.row - 1) * .06 + rnd() * .05, push: (11 - b.row) * .55 + (3 - b.k) * .5 + rnd() * 2.4, spin: .6 + rnd() * 1.6 };
const tClear = L(12);
const splashes = [], dust = [];
for (const [tb, n] of [[tb1, 4], [tb2, 7]]) {
  for (let i = 0; i < n; i++) splashes.push({ t: tb + i * .12, x: -3 + rnd() * 6, y: 1 + rnd() * 1.5, z: 3.5 + i * 1.6, n: 16, r: 1.3, s: .45, col: '#d6ecff', g: 2.2 });
  dust.push({ t: tb, x: 0, y: .6, z: 1.5, n: 26, r: 1.8, s: .35, col: '#e8e2d6' });
  sfx(tb, 'crack'); sfx(tb + .15, 'splash'); sfx(tb + .7, 'splash'); shake(tb, .1); shake(tb + .5, .06);
}
for (let i = 0; i < 8; i++) dust.push({ t: tClear + i * .03, x: -3 + rnd() * 6, y: .5, z: 4 + rnd() * 6, n: 6, r: .6, s: .2 });
puffs(S, splashes, 200); puffs(S, dust, 160);
puffs(S, [...wallA, ...wedge].filter((b, i) => i % 4 === 0).map((b) => ({ t: b.t, x: b.x, y: b.y - .45, z: b.z, n: 5, r: .5, s: .15 })), 90);
[...wallA, ...wedge].forEach((b, i) => { if (i % 3 === 0) sfx(b.t, 'clack'); });

function blockPose(b, t) {
  const p = { x: b.x, y: b.y, z: b.z, rx: 0, s: 1, sy: 1, vis: true };
  if (b.stage === 'A') {
    if (t < tHook) { p.vis = hookShown.has(b); return p; }
    if (t >= tClear + .3) { p.vis = false; return p; }
  } else if (t < b.t - .28) { p.vis = false; return p; }
  if (t < b.t) { const k = clamp((t - (b.t - .28)) / .28, 0, 1); p.vis = t >= b.t - .28; p.y = b.y + 4 * (1 - k * k); p.s = .55 + .45 * k; return p; }
  const tb = b.stage === 'A' ? tb1 : tb2;
  if (t < tb || t < b.f.t0) {
    if (t < b.t + .5) { const v = t - b.t, k = .3 * Math.exp(-v * 11) * Math.cos(v * 30); p.sy = 1 - k; p.y = b.y + (v < .18 ? .3 * Math.sin(Math.PI * v / .18) : 0) - k / 2; }
    return p;
  }
  const q = fall(b.z, b.y - .5, t, b.f.t0, b.f.spin, FLOOR);
  const a = t - b.f.t0;
  p.z = q.x + b.f.push * (1 - Math.exp(-2.6 * a)); p.y = q.y + .5; p.rx = q.rz;
  p.x = b.x * (1 + .06 * Math.min(a, 1));
  if (b.stage === 'A' && t >= tClear) p.s = 1 - easeIO(lin(tClear, tClear + .3, t));
  return p;
}

// ---------------------------------------------------------------- on-screen: label the simulation, title, live read-out, verdicts
disclaimer('Simplified block sim - made-up rule');
banner('How high before<br>the dam bursts?', 0, tHook);
const v = (t0, holds, o) => verdict(t0, holds, { y: 3, z: 1.5, ...o });
v(word(6, 0).s, true, { until: Math.max(word(6, 0).s + 1.4, E(6)), set: S, y: 3.5 });
v(word(8, 0).s, true, { text: 'Still holds!', until: Math.max(word(8, 0).s + 1.4, E(8)), set: S, y: 4.5 });
verdict(tb1 + .2, false, { text: 'Burst!', until: L(12) - .1 });
v(t14, true, { until: L(15), set: S, y: 7.5 });
v(t16, true, { text: 'Nine holds!', until: L(17), set: S, y: 10 });
verdict(tb2 + .2, false, { text: 'Burst!', until: DUR + 1 });

const meterRows = (list, t) => {
  const th = thickOf(list, t), cap = PER_BLOCK * (th[1] || 1), w = level(t);
  const burst = (t >= tb1 && t < L(12)) || t >= tb2;           // after a burst: the row of water that broke it (4th, 10th)
  const shown = burst ? Math.ceil(t >= tb2 ? wB(tb2) : wA(tb1)) : Math.floor(w + 1e-6);   // while filling: whole rows reached
  return `Bottom row <span style="color:#ffd23a">(base ${digits(th[1] || 1)} thick)</span>` + meter(shown, cap, 'rows');
};
readout((t) => {
  if (t < tHook) return `Water on the bottom row` + meter(Math.floor(wA(t) + 1e-6), 3, 'rows');
  if (t < L(3)) return `Blocks<div style="font-size:100px">${digits(placed(wallA, t).filter((b) => b.row <= 2).length)} / ${digits(16)}</div><div style="font-size:52px;color:#ffd23a">${digits(8)} wide x ${digits(1)} thick</div>`;
  if (t < L(4)) return `The rule<div style="font-size:50px;color:#ffd23a;margin-top:8px">Deeper water pushes harder</div>`;
  if (t < L(5) - .1) return `The rule<div style="font-size:50px;color:#ffd23a;margin-top:8px">${digits(1)} block thick holds ${digits(3)} rows</div>`;
  if (t < L(12)) return meterRows(wallA, t);
  if (t < wordOf(13, 'fill').s - .1) return `Base ${digits(2)} thick<div style="font-size:64px;color:#ffd23a;margin-top:8px">holds ${digits(6)} rows</div>`;
  if (t >= L(15) && t < wordOf(15, 'grows').e + .1) return `Base ${digits(3)} thick<div style="font-size:64px;color:#ffd23a;margin-top:8px">holds ${digits(9)} rows</div>`;
  return meterRows(wedge, t);
});

each((t) => {
  for (const b of blocks) { const p = blockPose(b, t); b.m.visible = p.vis; b.m.position.set(p.x, p.y, p.z); b.m.rotation.x = p.rx; b.m.scale.set(p.s, p.s * p.sy, p.s); }
  const w = level(t); res.visible = w > .02; res.scale.y = Math.max(.02, w - .1); res.position.y = res.scale.y / 2;
  const f = t < L(12) ? floodAt(t, tb1) : floodAt(t, tb2);
  flood.visible = !!f && !(t >= tClear - .05 && t < tb2);
  if (f) { flood.scale.set(8, f.hgt, f.front - 3); flood.position.set(0, f.hgt / 2, 3 + (f.front - 3) / 2); }
  const rule = t >= L(3) && t < L(5) - .1; ghost.visible = rule; arrows.visible = rule;
});

// ---------------------------------------------------------------- camera: a new angle for every stage, every shot moves
const sh = (t0, a, b, o = {}) => shot(t0, S, a, b, { ease: 'inout', ...o });
sh(0, orbit(-34, 30, 36, 0, 2.5, -1), orbit(-26, 27, 31, 0, 2.5, -1));                       // hook: water creeping up a thin wall
sh(tHook + .05, orbit(38, 30, 30, 0, 1.5, 1), orbit(28, 26, 27, 0, 1.5, 1));                  // build
sh(L(2), orbit(-12, 22, 26, 0, 1.5, 1), orbit(-4, 20, 24, 0, 1.5, 1));                         // the finished wall, low
sh(L(3), orbit(176, 58, 24, 0, 1, -2.5), orbit(184, 54, 22, 0, 1, -2.5));                     // the rule, from the water side
sh(wordOf(3, 'so').s, orbit(172, 30, 25, 0, 1.5, -2), orbit(182, 28, 24, 0, 1.5, -2));                     // the rule, from the water side
sh(L(4), orbit(30, 44, 22, 0, 1, 0), orbit(20, 40, 20, 0, 1, 0));
sh(L(5) - .1, orbit(-48, 26, 32, 0, 2, -1), orbit(-40, 24, 29, 0, 2, -1));                   // test one
sh(word(6, 0).s - .05, orbit(-14, 12, 21, 0, 1.5, 1), orbit(-8, 11, 19, 0, 1.5, 1));          // closer: it holds
sh(word(6, 0).s + 1.4, orbit(46, 28, 32, 0, 2, -1), orbit(36, 25, 29, 0, 2, -1));                     // test two
sh(word(8, 0).s - .05, orbit(18, 10, 20, 0, 2, 1), orbit(12, 9, 18, 0, 2, 1));                // low: still holding
sh(word(8, 0).s + 1.4, orbit(-40, 30, 34, 0, 2.5, -1), orbit(-30, 27, 30, 0, 2.5, -1));               // test three
sh(tb1 + .1, orbit(26, 34, 32, 0, 1, 5), orbit(18, 30, 28, 0, 1, 6), { ease: 'out' });       // burst
sh(L(11), orbit(-18, 18, 22, 0, 1, 4), orbit(-10, 16, 20, 0, 1, 4));
sh(wordOf(11, 'base').s, orbit(34, 22, 24, 0, 1, 3), orbit(26, 20, 22, 0, 1, 3));          // the empty notch: base gone                          // low at the base: debris
sh(L(12), orbit(50, 28, 34, 0, 3, 1), orbit(40, 25, 31, 0, 3, 1));                           // wedge build
sh(wordOf(13, 'fill').s - .2, orbit(-38, 30, 36, 0, 3, -1), orbit(-30, 28, 33, 0, 3, -1));   // fill to six
sh(t14 - .05, orbit(8, 14, 27, 0, 3, 1), orbit(2, 12, 25, 0, 3, 1));                          // holds
sh(L(15), orbit(58, 24, 38, 0, 4, 1), orbit(48, 22, 35, 0, 4, 1));                            // grow to nine
sh(wordOf(15, 'grows').e + .05, orbit(-30, 28, 40, 0, 4, -1), orbit(-22, 25, 37, 0, 4, -1)); // fill to nine
sh(t16 - .05, orbit(-30, 16, 32, 0, 4, 1), orbit(-22, 14, 30, 0, 4, 1));                      // low side: nine holds
sh(L(17), orbit(28, 30, 40, 0, 5, 0), orbit(20, 28, 37, 0, 5, 0));                            // row ten
sh(tb2 + .1, orbit(-28, 36, 38, 0, 2, 6), orbit(-20, 32, 35, 0, 2, 7), { ease: 'out' });     // the base bursts
emph(['three', 1], 'bursts', 'not');
// every row is complete (8 across) at each verdict
for (const [list, t] of [[wallA, E(6)], [wallA, E(8)], [wedge, t14], [wedge, t16]]) for (const b of placed(list, t)) if (placed(list, t).filter((c) => c.row === b.row && c.k === b.k).length !== 8) throw new Error(`row ${b.row} not 8 wide`);
