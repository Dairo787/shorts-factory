// Cubic Curious, "Build It. Test It. Break It.": Can a train climb a track this steep?
// The one fixed rule of this toy simulation: a ramp of 10 blocks of track, its top end resting on a column of N blocks,
// climbs N blocks in every 10 of track, so the slope pulls the engine back by weight x N / 10 (the part of the weight along
// the slope; N / 10 is the sine of the angle). The engine climbs while that pull stays at or under what drives it:
// smooth wheels grip 6 t; a toothed middle rail cannot slip, so then the motor's 16 t push is the limit.
// Engine 20 t. Tonnes are made up. The code finds every slip from the rule and asserts each narrated number.
const { THREE, DUR, lineStart, lineEnd, lineWords, M, WM, B, box, group, each, puffs, set, trees,
  tex16, lam, C, mul, rnd, clamp, lin, lerp, easeIO, easeOut, shot, shake, emph,
  sfx, orbit, tile, digits, meter, readout, banner, disclaimer, verdict } = window.VX;

const L = lineStart, E = lineEnd;
const word = (line, k) => lineWords(line)[k];

// ---------------------------------------------------------------- the rule
const W = 20, GRIP = 6, MOTOR = 16, RAMP = 10, LE = 3.0;          // engine tonnes, limits (t), ramp blocks, engine length
const onRamp = (u) => clamp((u + LE) / LE, 0, 1);                // share of the engine already on the slope (u = rear)
const pullAt = (u, n) => W * n / RAMP * onRamp(u);               // tonnes pulling it back
const climbs = (u, n, limit) => pullAt(u, n) <= limit + 1e-9;

const S = set({ sky: 'day', ground: 'grass', fog: [80, 260] });

// ---------------------------------------------------------------- scenery: mountains behind, rocks and flowers in front
const solid = (hex) => lam(tex16(() => mul(C(hex), .93 + rnd() * .12)));
const pick = (a) => C(a[Math.floor(rnd() * a.length)]);
for (let i = -46; i <= 54; i += 4) for (let j = -64; j <= -22; j += 4) {              // stepped mountain range behind
  const ridge = 20 - Math.abs(j + 44) * .55 + 7 * Math.sin(i * .09) + 4 * Math.sin(i * .23 + 1);
  const h = Math.max(2, Math.round(ridge - Math.max(0, (j + 30)) * 1.6));
  B(S, WM.stone, i - 2, 0, j - 2, i + 2, h, j + 2);
  if (h > 17) B(S, WM.snow, i - 2, h, j - 2, i + 2, h + .6, j + 2); else B(S, WM.grass, i - 2, h, j - 2, i + 2, h + .3, j + 2);
}
trees(S, [[-18, -14, 0, 5, 'pine'], [-11, -17, 0, 6, 'pine'], [-3, -19, 0, 5, 'pine'], [6, -18, 0, 6, 'pine'], [14, -16, 0, 5, 'pine'],
  [21, -13, 0, 6, 'pine'], [27, -9, 0, 5], [-25, -8, 0, 5], [-30, 2, 0, 6, 'pine'], [34, 2, 0, 5, 'pine'], [-52, 22, 0, 5],
  [56, 20, 0, 5, 'pine'], [-40, 44, 0, 5, 'pine'], [46, 44, 0, 5], [0, -24, 0, 6, 'pine'], [-34, -20, 0, 6, 'pine']]);
const bloom = lam(tex16(() => rnd() < .22 ? pick(['#f2d23a', '#e8503c', '#f4f0e8', '#c46ad8']) : pick(['#4c8631', '#5c9b3b', '#3f7a2a'])));
const clear = (x, z) => (x > -16 && x < 14 && z > -4 && z < 4);                     // keep the railway itself free
for (let i = 0; i < 320; i++) {                                                      // a ring of low rocks and flower beds
  const a = rnd() * Math.PI * 2, r = 9 + rnd() * 30, x = 3 + r * Math.sin(a), z = r * Math.cos(a);
  if (clear(x, z) || z < -12) continue;
  if (i % 3 === 0) { const w = 2 + rnd() * 2.5; B(S, WM.cobble, x - w / 2 - .2, 0, z - 1.1, x + w / 2 + .2, .35, z + 1.1); B(S, bloom, x - w / 2, .35, z - .9, x + w / 2, .55, z + .9); }
  else { const s = .6 + rnd() * 1.1; box(S, i % 2 ? WM.stone : WM.cobble, x, s * .35, z, s * 1.2, s * .7, s); }
}
for (const [x, z] of [[-9, 9], [16, 8], [-14, -7], [19, -6], [12, 15], [-6, 16]]) { B(S, M.leaves, x - 1, 0, z - 1, x + 1, 1.2, z + 1); }

// ---------------------------------------------------------------- the railway: flat embankment, hinge at (0, 1)
B(S, WM.gravel, -20, 0, -1.1, 0, 1, 1.1);
for (let x = -19.6; x < 0; x += .7) B(S, M.log[0], x - .16, 1, -.95, x + .16, 1.06, .95);
for (const z of [-.55, .55]) B(S, 'steel', -20, 1.06, z - .07, 0, 1.18, z + .07);
B(S, WM.stone, -.6, 0, -1.3, 0, 1.02, 1.3);                                          // hinge cap
const ramp = group(S, 0, 1, 0);                                                      // rotates about z: the ramp tilts
const tileMat = lam(tex16((x, y) => mul(C(x === 0 || y === 0 ? '#e9a45a' : x === 15 || y === 15 ? '#9a5a26' : '#cf8238'), .94 + rnd() * .12)));
const colMat = lam(tex16((x, y) => mul(C(x === 0 || y === 0 ? '#9fd0ef' : x === 15 || y === 15 ? '#2f6d98' : '#4f97c8'), .94 + rnd() * .12)));
const rampBlocks = [];
for (let i = 0; i < RAMP; i++) {
  const m = tile(ramp, i + .5, -.5, 0, tileMat); m.scale.z = 2;
  B(m, M.log[0], -.2, .5, -.46, .2, .56, .46);                                        // sleeper (child coords: z halved)
  for (const z of [-.275, .275]) B(m, 'steel', -.5, .56, z - .035, .5, .68, z + .035);
  rampBlocks.push({ m, i, t: 0 });
}
if (rampBlocks.length !== 10) throw new Error(`ramp is ${rampBlocks.length} blocks, not 10`);
const teeth = [];                                                                    // toothed middle rail
const rackBase = B(ramp, 'dark', .1, 0, -.12, RAMP - .1, .1, .12);
for (let x = .3; x < RAMP - .1; x += .5) teeth.push({ m: box(ramp, M.gold, x, .26, 0, .26, .32, .3), x });
const colBase = B(S, WM.stone, 0, 0, -1.1, 1, 1, 1.1);                               // the column stands on one stone
const colBlocks = [];
for (let k = 1; k <= 9; k++) { const m = tile(S, .5, .5 + k, 0, colMat); m.scale.z = 2; colBlocks.push({ m, k }); }
if (colBlocks.length !== 9) throw new Error('column needs 9 blocks');

// ---------------------------------------------------------------- the engine (origin: rear wheel contact, +x forward)
const eng = new THREE.Group(); S.add(eng);
B(eng, 'dark', .1, .42, -.8, LE - .1, .72, .8);
B(eng, solid('#2f6fc0'), 1.15, .72, -.58, LE - .15, 1.72, .58);                      // body
B(eng, solid('#2f6fc0'), .15, .72, -.8, 1.2, 2.35, .8);                              // cab
B(eng, 'dark', .05, 2.35, -.9, 1.32, 2.52, .9);
B(eng, 'glass', .35, 1.6, -.82, 1.0, 2.1, .82);
B(eng, solid('#f2c43a'), 1.15, 1.15, -.6, LE - .15, 1.32, .6);                      // stripe
B(eng, 'dark', LE - .75, 1.72, -.2, LE - .35, 2.2, .2);
B(eng, 'gold', LE - .17, .9, -.3, LE - .05, 1.25, .3);                               // lamp
const wheels = [];
for (const x of [.6, LE - .6]) for (const z of [-.58, .58]) wheels.push(box(eng, M.dark, x, .33, z, .62, .62, .2));
const gear = group(eng, LE / 2, .3, 0);
for (let k = 0; k < 8; k++) { const g = box(gear, 'iron', 0, 0, 0, .7, .16, .22); g.rotation.z = k * Math.PI / 8; }
box(gear, 'gold', 0, 0, 0, .3, .3, .26);

// ---------------------------------------------------------------- stage times (word anchors)
const tHook = L(1) - .15;
const rT0 = L(1) - .05, rT1 = word(1, 3).e;                                          // ramp blocks drop
rampBlocks.forEach((b, i) => { b.t = rT0 + i / 9 * (rT1 - rT0); sfx(b.t, 'clack'); });
const tEngDrop = word(1, 8).s;
// column block k slides in at colT[k]
const colT = { 1: word(3, 2).s + .2, 2: word(7, 2).s + .1, 3: word(7, 2).s + .5, 4: word(9, 2).s + .15 };
const t5 = word(13, 2).s - .35; for (let k = 5; k <= 8; k++) colT[k] = t5 + (k - 5) * .42;
colT[9] = word(15, 2).s + .15;
for (let k = 1; k <= 9; k++) sfx(colT[k], 'clack');
const tTeeth0 = word(11, 4).s, tTeeth1 = word(11, 7).e, tGear = word(11, 10).s;
teeth.forEach((q, i) => { q.t = tTeeth0 + i / (teeth.length - 1) * (tTeeth1 - tTeeth0); if (i % 3 === 0) sfx(q.t, 'clack'); });
sfx(tGear + .28, 'clack');

const hump = (a, b, t) => (t > a && t < b ? Math.sin(Math.PI * (t - a) / (b - a)) : 0);
function height(t) {                                                                 // blocks the ramp's top end climbs
  if (t < tHook) return 9;
  let h = 0;
  for (let k = 1; k <= 9; k++) h += easeIO(lin(colT[k] - .42, colT[k] - .16, t)) + .28 * hump(colT[k] - .42, colT[k] + .06, t);
  return h;
}
const level = (t) => { let n = 0; for (let k = 1; k <= 9; k++) if (t >= colT[k]) n++; return t < tHook ? 9 : n; };
const theta = (t) => Math.asin(clamp(height(t) / RAMP, 0, 1));

// ---------------------------------------------------------------- runs: u(t) = the engine's rear along the track
const U0 = -4.5, UTOP = RAMP - LE - .45, SPEED = 6;
function run(n, limit, tStart, label) {
  const tFull = tStart + (UTOP - U0) / SPEED;
  const up = (t) => U0 + (UTOP - U0) * clamp((t - tStart) / (tFull - tStart), 0, 1);
  let tb = null; for (let t = tStart; t <= tFull; t += 1 / 240) if (!climbs(up(t), n, limit)) { tb = t; break; }
  const r = { n, limit, tStart, tFull, tb, label };
  if (tb !== null) {
    r.ub = up(tb); r.tSlide = tb + .6;
    const D = r.ub - (U0 + .6); r.tStop = r.tSlide + Math.sqrt(D / 3.2);
    r.u = (t) => t < tb ? up(t) : t < r.tSlide ? r.ub : t < r.tStop ? r.ub - 3.2 * (t - r.tSlide) ** 2 : U0 + .6;
  } else r.u = up;
  r.maxPull = (() => { let m = 0; for (let t = tStart; t <= tFull; t += 1 / 240) m = Math.max(m, pullAt(r.u(Math.min(t, tb ?? 1e9)), n)); return m; })();
  return r;
}
// passing runs reach the top before their verdict; failing runs are timed so the slip falls near its words
const startFor = (n, limit, tAim) => tAim - ((limit / (W * n / RAMP)) * LE - LE - U0) / SPEED;
const R1 = run(1, GRIP, L(5) - .1, 'test one');
const R2 = run(3, GRIP, colT[3] + .2, 'test two');
const R3 = run(4, GRIP, Math.max(colT[4] + .2, startFor(4, GRIP, L(10) + .25)), 'test three');
const R4 = run(8, MOTOR, E(13) + .05, 'test four');
const R5 = run(9, MOTOR, Math.max(colT[9] + .2, startFor(9, MOTOR, L(16) + .35)), 'test five');
const RUNS = [R1, R2, R3, R4, R5];

// asserts: the narrated slopes, the narrated tonnes, and the outcomes all come from the rule
[[R1, 1], [R2, 3], [R3, 4], [R4, 8], [R5, 9]].forEach(([r, n]) => { if (level(r.tStart) !== n || Math.abs(height(r.tStart) - n) > 1e-6) throw new Error(`${r.label}: ramp at ${height(r.tStart)} blocks, not ${n}`); });
for (const [r, p] of [[R1, 2], [R2, 6], [R4, 16]]) { if (r.tb !== null) throw new Error(`${r.label} slipped`); if (Math.abs(r.maxPull - p) > 1e-6) throw new Error(`${r.label}: pull ${r.maxPull}, not ${p}`); }
for (const [r, p] of [[R3, 8], [R5, 18]]) { if (r.tb === null) throw new Error(`${r.label} never slips`); if (Math.abs(W * r.n / RAMP - p) > 1e-6) throw new Error(`${r.label}: pull ${p}?`); }
if (!(R3.tStart > colT[4] + .1 && R5.tStart > colT[9] + .1 && R4.tStart > colT[8] + .1)) throw new Error('a run starts before its ramp is up');
if (!(R2.tStart > colT[3] + .1)) throw new Error('test two starts before block three');
if (!(R1.tFull < word(6, 4).s && R2.tFull < L(8) + .05)) throw new Error('a passing run is late for its verdict');
if (!(R4.tFull < word(14, 7).s)) throw new Error('test four reaches the top after "climbs"');
if (!(R3.tStop < tTeeth0 - .2 && R5.tb > E(15))) throw new Error('slip timing');
if (!(tGear > R3.tStop)) throw new Error('the gear goes on before the engine is back');

// ---------------------------------------------------------------- verdicts (both outcomes land hard)
const V1 = R1.tFull + .05, V2 = R2.tFull + .05, V3 = R3.tSlide, V4 = R4.tFull + .05, V5 = R5.tSlide;
const top = (t) => { const a = theta(t); return [(UTOP + LE / 2) * Math.cos(a), 1 + (UTOP + LE / 2) * Math.sin(a) + 1.5]; };
const V1u = Math.max(V1 + 1.5, E(6) + .1), V2u = Math.max(V2 + 1.5, E(8) + .1), V4u = Math.max(V4 + 1.5, E(14) + .1);
verdict(V1, true, { text: 'It climbs!', until: V1u, set: S, x: top(V1)[0], y: top(V1)[1] });
verdict(V2, true, { text: 'It climbs!', until: V2u, set: S, x: top(V2)[0], y: top(V2)[1] });
verdict(V3, false, { text: 'Slipped!', until: L(11) + .1 });
verdict(V4, true, { text: 'It climbs!', until: V4u, set: S, x: top(V4)[0], y: top(V4)[1] });
verdict(V5, false, { text: 'Too steep!', until: L(17) + .2 });
for (const r of [R3, R5]) { sfx(r.tb, 'crack'); shake(r.tb, .05); }
if (!(V1u <= L(7) + .6 && V2u <= word(9, 2).s - .1 && V4u <= colT[9] - .5)) throw new Error('a verdict runs into the next test');
if (V3 + 1.4 > L(11) + .1 || V5 + 1.4 > L(17) + .2) throw new Error('a failure verdict is too short');

// dust and sparks
const dust = [], sparks = [];
rampBlocks.forEach((b) => { if (b.i % 2 === 0) dust.push({ t: b.t, x: b.i + .5, y: .1, z: 0, n: 6, r: .6, s: .16 }); });
puffs(S, dust, 80);
const wheelPos = (u, t) => { const a = theta(t); return u < 0 ? [u, 1.1] : [u * Math.cos(a), 1 + u * Math.sin(a)]; };
for (const r of [R3, R5]) for (let k = 0; k < 5; k++) { const [x, y] = wheelPos(r.ub + .6, r.tb); sparks.push({ t: r.tb + k * .12, x, y, z: k % 2 ? .7 : -.7, n: 8, r: .5, s: .12, col: k % 2 ? '#ffd27a' : '#e8d9c0', g: 1.6 }); }
for (const r of [R3, R5]) sparks.push({ t: r.tStop, x: U0 + 1.5, y: 1.1, z: 0, n: 12, r: 1, s: .2, col: '#e8d9c0' });
puffs(S, sparks, 90);

// ---------------------------------------------------------------- on screen: the fiction label, title, live read-out
disclaimer('Fictional block sim - made-up tonnes');
banner('Can a train<br>climb this?', 0, tHook);
const WIN = [[R1, L(5) - .1, L(7)], [R2, L(7), L(9)], [R3, L(9), L(11) - .05], [R4, L(13) - .1, L(15)], [R5, L(15), L(17)]];
const runAt = (t) => (WIN.find(([, a, b]) => t >= a && t < b) || [])[0];
readout((t) => {
  if (t < tHook) return `Slope<div style="font-size:96px;color:#ffd23a">${digits(9)} in ${digits(10)}</div>`;
  if (t < L(2)) return `Engine<div style="font-size:96px">${digits(20)} t</div>`;
  if (t < L(4)) return `The rule<div style="font-size:60px;color:#ffd23a;margin-top:8px">${digits(1)} up in ${digits(10)} = ${digits(1)}/${digits(10)} of ${digits(20)} t</div>`;
  if (t < L(5) - .1) return `Smooth wheels<div style="font-size:64px;color:#ffd23a;margin-top:8px">grip: max ${digits(6)} t</div>`;
  if (t >= L(11) - .05 && t < L(13) - .1) return t < L(12) ? `Toothed rail<div style="font-size:64px;color:#ffd23a;margin-top:8px">no slipping</div>`
    : `Limit: the motor<div style="font-size:64px;color:#ffd23a;margin-top:8px">max ${digits(16)} t</div>`;
  if (t >= L(17)) return t < L(18) ? `Smooth wheels: <span style="color:#ffd23a">${digits(3)} in ${digits(10)}</span><br>Teeth: <span style="color:#ffd23a">${digits(8)} in ${digits(10)}</span>`
    : `<span style="color:#ff6a5a">${digits(9)} in ${digits(10)}: too steep</span>`;
  const r = runAt(t); if (!r) return null;
  const n = level(t), u = r.u(Math.min(t, r.tb ?? 1e9));
  const p = t >= r.tStart ? pullAt(u, n) : 0, over = r.tb !== null && t >= r.tb;
  return `Slope ${digits(n)} in ${digits(10)} <span style="font-size:44px">- pull vs ${r.limit === GRIP ? 'grip' : 'motor'}</span>` + meter(over ? W * n / RAMP : p, r.limit);
});

// ---------------------------------------------------------------- per frame
const engU = (t) => {
  if (t < tHook) return U0 + .2 + .9 * easeIO(lin(0, tHook, t));
  if (t < R1.tStart) return U0;
  const r = [...RUNS].reverse().find((q) => t >= q.tStart - .6);
  const prev = RUNS[RUNS.indexOf(r) - 1];
  if (t < r.tStart) return prev && prev.tb === null ? (t < r.tStart - .6 ? prev.u(t) : U0) : U0 + (prev && prev.tb !== null ? .6 : 0) * (1 - lin(r.tStart - .6, r.tStart, t));
  return r.u(t);
};
let spinA = 0;
each((t) => {
  const a = theta(t), h = height(t);
  ramp.rotation.z = a;
  const cx = RAMP * Math.cos(a);
  colBase.position.x = cx + .5;
  for (const c of colBlocks) {
    const show = t < tHook || t >= colT[c.k] - .32; c.m.visible = show; if (!show) continue;
    const k = t < tHook ? 1 : easeOut(lin(colT[c.k] - .32, colT[c.k], t));
    const v = t - colT[c.k], bounce = t >= tHook && v > 0 && v < .4 ? .18 * Math.exp(-v * 10) * Math.sin(v * 28) : 0;
    c.m.position.set(cx + .5, .5 + c.k + bounce, 5 * (1 - k));
  }
  for (const b of rampBlocks) {                                                      // drop, squash, bounce
    const m = b.m; let y = -.5, s = 1, sy = 1; m.visible = true;
    if (t >= tHook && t < b.t) { const u = t - (b.t - .28); m.visible = u >= 0; const k = clamp(u / .28, 0, 1); y = -.5 + 4 * (1 - k * k); s = .55 + .45 * k; }
    else if (t >= b.t && t < b.t + .5) { const v = t - b.t, k = .3 * Math.exp(-v * 11) * Math.cos(v * 30); sy = 1 - k; y = -.5 - k / 2; }
    m.position.y = y; m.scale.set(s, s * sy, 2 * s);
  }
  const teethOn = t < tHook || t >= tTeeth0 - .3;
  rackBase.visible = teethOn;
  for (const q of teeth) {
    const vis = t < tHook || t >= q.t - .25; q.m.visible = vis; if (!vis) continue;
    const k = t < tHook ? 1 : clamp((t - (q.t - .25)) / .25, 0, 1); q.m.position.y = .26 + 2.5 * (1 - k * k);
  }
  // engine
  const dropK = t < tHook ? 1 : clamp((t - (tEngDrop - .3)) / .3, 0, 1);
  eng.visible = t < tHook || t >= tEngDrop - .3;
  const u = engU(t);
  const P = (s) => s < 0 ? [s, 1.12] : [s * Math.cos(a), 1.12 + s * Math.sin(a)];
  const [x0, y0] = P(u), [x1, y1] = P(u + LE);
  eng.position.set(x0, y0 + 4 * (1 - dropK * dropK), 0); eng.rotation.z = Math.atan2(y1 - y0, x1 - x0);
  const r = RUNS.find((q) => q.tb !== null && t >= q.tb && t < q.tSlide);
  spinA = -u / .31 - (r ? (t - r.tb) * 40 : 0) - RUNS.filter((q) => q.tb !== null && t >= q.tSlide).length * 24;
  for (const w of wheels) w.rotation.z = spinA;
  gear.visible = t < tHook || t >= tGear;
  gear.position.y = .3 + (t >= tHook && t < tGear + .3 ? 2.2 * (1 - clamp((t - tGear) / .3, 0, 1) ** 2) : 0);
  gear.rotation.z = -u / .35 + (R5.tb && t >= R5.tb && t < R5.tSlide ? Math.sin((t - R5.tb) * 60) * .08 : 0);
  void h;
});

// ---------------------------------------------------------------- payoff marks: where each drive gave up
const markMat = (hex) => new THREE.MeshBasicMaterial({ color: hex });
const marks = [[3, word(17, 3).s, 0xffd23a], [8, word(17, 7).s, 0xffd23a]].map(([k, t0, c]) => {
  const g = group(S, 0, 0, 0); B(g, markMat(c), -1.3, -.09, -1.25, 2.3, .09, 1.25); return { g, k, t0 };
});
const tNine = word(18, 0).s;
each((t) => {
  const cx = RAMP * Math.cos(theta(t));
  for (const q of marks) { q.g.visible = t >= q.t0; q.g.position.set(cx, 1 + q.k + .02, 0); q.g.scale.set(1 + .4 * Math.max(0, 1 - (t - q.t0) / .25), 1, 1); }
  const c9 = colBlocks[8].m, on = t >= tNine;
  c9.material = on && Math.floor((t - tNine) / .22) % 2 === 0 ? nineRed : colMat;
});
const nineRed = lam(tex16((x, y) => mul(C(x === 0 || y === 0 || x === 15 || y === 15 ? '#7d1712' : '#e2392c'), .95 + rnd() * .1)));
sfx(word(17, 3).s, 'clack'); sfx(word(17, 7).s, 'clack');

// ---------------------------------------------------------------- camera: a new angle every stage, closer at each result
const sh = (t0, a, b, o = {}) => shot(t0, S, a, b, { ease: 'inout', ...o });
sh(0, orbit(-28, 7, 36, 1.5, 5), orbit(-18, 9, 33, 1.5, 5.2));                          // hook: the engine below a steep track
sh(tHook, orbit(38, 26, 40, 2, 1.5), orbit(26, 22, 36, 2, 1.5));                      // build
sh(L(2), orbit(-30, 30, 46, 0, 1), orbit(-20, 27, 44, 1, 1));                         // one rule
sh(L(3), orbit(4, 12, 44, 5, 2.5), orbit(12, 13, 41, 5, 2.5));                        // the rule: one block up
sh(word(3, 6).s, orbit(-52, 14, 30, 1, 2), orbit(-42, 12, 28, 2, 2));                 // the pull on the engine
sh(L(4) - .05, orbit(-14, 6, 15, -3, 1.6), orbit(-6, 5, 14, -2.5, 1.6));              // smooth wheels
sh(L(5) - .05, orbit(-42, 16, 44, 4, 2.5), orbit(-30, 14, 41, 4, 2.5));               // test one
sh(V1, orbit(-12, 5, 22, 6, 2.2), orbit(-6, 4, 20, 6, 2.4), { ease: 'out' });         // it climbs
sh(V1u, orbit(44, 18, 44, 4, 3), orbit(32, 15, 41, 4, 3));                            // test two
sh(V2, orbit(16, 5, 23, 5, 3.4), orbit(9, 4, 21, 5, 3.6), { ease: 'out' });           // it climbs
sh(V2u, orbit(-46, 19, 44, 3, 3), orbit(-34, 15, 41, 3, 3));                          // test three
sh(R3.tb - .05, orbit(-22, 7, 17, -.5, 2.2), orbit(-15, 6, 19, -1.5, 2), { ease: 'out' }); // slip, close and low
sh(L(11) + .1, orbit(30, 34, 30, 4, 2.5), orbit(20, 30, 27, 4, 2.5));                 // teeth go in
sh(tGear - .1, orbit(-8, 12, 15, -3, 2), orbit(-2, 10, 14, -2.5, 2));                 // the gear
sh(L(12), orbit(-14, 14, 38, 3, 3), orbit(-4, 12, 36, 3, 3));                         // teeth cannot slip
sh(word(12, 5).s, orbit(58, 20, 24, 1, 3), orbit(50, 17, 22, 1, 3));                  // motor limit
sh(L(13) - .05, orbit(50, 13, 40, 3, 5), orbit(38, 11, 38, 3, 5));                    // test four: ramp goes up
sh(R4.tStart + .2, orbit(-36, 9, 38, 2, 5), orbit(-26, 9, 35, 2, 5.5));               // the climb
sh(V4, orbit(-12, 3, 25, 3, 6.5), orbit(-5, 3, 23, 3, 7), { ease: 'out' });           // it climbs
sh(V4u, orbit(30, 11, 42, 2, 5), orbit(20, 10, 40, 2, 5));                            // test five
sh(R5.tb - .05, orbit(-26, 6, 21, 0, 3), orbit(-18, 5, 23, -1, 3), { ease: 'out' });  // rolls back
sh(L(17), orbit(40, 24, 46, 2, 4), orbit(28, 20, 43, 2, 4));                          // payoff
sh(L(18), orbit(-10, 9, 40, 3, 5), orbit(2, 11, 44, 3, 5));                           // too steep
emph('six', 'slides', 'teeth', 'steep');
