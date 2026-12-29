// "Can a boat made of 90 blocks float 100 cars?" (Build It. Test It. Break It.; patterns from minecraft/examples/bridge-vs-train)
// The one fixed rule of this toy simulation: every block of hull space under the water lifts 1 t.
// The boat floats while its weight is no more than the lift of its whole hull (outer length x width x height);
// past that, water pours over the rim and it sinks. Hull blocks weigh 0.5 t, cars 1 t. Tonnes are invented.
// The trend is real (Archimedes: buoyancy = weight of water displaced; a taller hull displaces more), the numbers are not.
const { THREE, DUR, at, lineStart, lineEnd, lineWords, M, WM, B, box, group, each, puffs, set, terrain, trees,
  tex16, lam, C, mul, rnd, clamp, lin, lerp, easeIO, shot, shake, emph, label, flash,
  sfx, orbit, tile, digits, meter, readout, banner, disclaimer, verdict } = window.VX;

const L = lineStart, E = lineEnd;
const word = (line, k) => lineWords(line)[k];

// ---------------------------------------------------------------- the rule (one place)
const LEN = 12, WID = 5, BLOCK_T = .5, CAR_T = 1;
const lift = (h) => LEN * WID * h;                 // tonnes of lift when the hull is under to its rim
const floats = (w, h) => w <= lift(h) + 1e-9;
const draftOf = (w) => w / (LEN * WID);            // how deep the hull sits for a weight it can carry

const S = set({ sky: 'day', ground: null, fog: [80, 240] });
const S0 = 0;                                      // water surface

// ---------------------------------------------------------------- harbour: water with a hole for the hull, a quay, hills
const HX = LEN / 2, HZ = WID / 2;
for (const [x0, z0, x1, z1] of [[-90, -90, -HX, 70], [HX, -90, 90, 70], [-HX, -90, HX, -HZ], [-HX, HZ, HX, 70]])
  B(S, WM.water, x0, S0 - 12, z0, x1, S0, z1, { cast: false });
const lid = B(S, WM.water, -HX - .01, S0 - 12, -HZ - .01, HX + .01, S0 - .005, HZ + .01, { cast: false });   // closes the hole when the hull is not in it

const land = group(S, 0, 0, 0);
terrain(land, (i, j) => {
  if (j < -11) return 2 + Math.min(5, Math.floor((-11 - j) / 3)) + (hash(i, j) < .25 ? 1 : 0);
  if (i < -24) return 2 + Math.min(4, Math.floor((-24 - i) / 4));
  return 0;
}, { x0: -60, x1: 60, z0: -44, z1: 30 });
function hash(i, j) { const h = Math.sin(i * 127.1 + j * 311.7) * 43758.5; return h - Math.floor(h); }
trees(S, [[-30, -16, 4, 5, 'pine'], [-20, -15, 3, 4], [-8, -18, 4, 5, 'pine'], [6, -16, 3, 4], [16, -19, 4, 5, 'pine'], [26, -15, 3, 4],
  [-36, -4, 3, 5, 'pine'], [-34, 8, 3, 4], [34, -22, 5, 5], [-14, -24, 6, 4, 'pine'], [0, -27, 6, 5]]);
// quay: stone, top at y 1.2, the parked cars wait on it
const QY = 1.2;
B(S, WM.stone, -25, S0 - 12, -6, -7, QY - .2, 6);
B(S, WM.concrete, -25, QY - .2, -6, -7, QY, 6);
for (const z of [-5.2, 5.2]) for (let x = -23.5; x < -7.5; x += 4) B(S, 'dark', x - .2, QY, z - .2, x + .2, QY + .5, z + .2);   // bollards
B(S, WM.brick, -24.5, QY, -5.6, -21.5, QY + 3, -2.6); B(S, WM.roof, -24.8, QY + 3, -5.9, -21.2, QY + 3.4, -2.3);      // shed
B(S, WM.plank, -7, QY - .5, -6, -6.4, QY, 6);                                                                     // wooden edge
// foreground: low sandbars, grass islets and rocks spread over the water (all low, so nothing hides the boat)
for (let i = 0; i < 34; i++) {
  const a = -Math.PI * .15 + rnd() * Math.PI * 1.3, r = 10 + rnd() * 26, x = Math.cos(a) * r * 1.25, z = Math.sin(a) * r + 2;
  if (x < -6 && z < 8) continue;
  const sx = 2 + Math.round(rnd() * 3), sz = 2 + Math.round(rnd() * 2), h = .25 + rnd() * .35;
  B(S, i % 3 === 0 ? WM.sand : WM.stone, x - sx / 2, S0 - 2, z - sz / 2, x + sx / 2, S0 + h, z + sz / 2);
  if (i % 3) B(S, WM.grass, x - sx / 2 + .4, S0 + h, z - sz / 2 + .4, x + sx / 2 - .4, S0 + h + .3, z + sz / 2 - .4);
  if (i % 4 === 1) box(S, M.leaves, x - sx / 4, S0 + h + .75, z, .9, .9, .9);
}
for (const [x, z] of [[9, 6], [-4, 8], [15, -6]]) { B(S, '#d8352a', x - .3, S0 - .2, z - .3, x + .3, S0 + .5, z + .3); B(S, 'wool', x - .3, S0 + .5, z - .3, x + .3, S0 + .8, z + .3); }

// ---------------------------------------------------------------- the hull: 90 blocks (12 x 5 floor + one ring of wall), then 30 more
const boat = group(S, 0, 0, 0);
const hullMat = lam(tex16((x, y) => mul(C(x === 0 || y === 0 ? '#e6b878' : x === 15 || y === 15 ? '#7a5130' : (y % 4 === 3 ? '#8d6238' : '#c08a52')), .94 + rnd() * .12)));
const newMat = lam(tex16((x, y) => mul(C(x === 0 || y === 0 ? '#9fd6ff' : x === 15 || y === 15 ? '#2c5f8a' : (y % 4 === 3 ? '#3c78a8' : '#5a9ad0')), .94 + rnd() * .12)));
const hull = [];
for (let y = 0; y < 3; y++) for (let i = 0; i < LEN; i++) for (let k = 0; k < WID; k++) {
  const wall = i === 0 || i === LEN - 1 || k === 0 || k === WID - 1;
  if (y > 0 && !wall) continue;
  const x = -HX + .5 + i, z = -HZ + .5 + k;
  hull.push({ m: tile(boat, x, y + .5, z, y === 2 ? newMat : hullMat), x, y: y + .5, z, row: y });
}
const first = hull.filter((b) => b.row < 2), extra = hull.filter((b) => b.row === 2);
if (first.length !== 90) throw new Error(`hull is ${first.length} blocks, not 90`);
if (extra.length !== 30) throw new Error(`new wall row is ${extra.length} blocks, not 30`);
if (lift(2) !== 120 || lift(3) !== 180) throw new Error('hull space is wrong');

// construction (floor first) and the extra row
const bT0 = L(1) - .15, bT1 = E(2) - .4;
[...first].sort((a, b) => a.y - b.y || a.x - b.x || a.z - b.z).forEach((b, i) => { b.t = bT0 + i / 89 * (bT1 - bT0); if (i % 3 === 0) sfx(b.t, 'clack'); });
const floorDone = Math.max(...first.filter((b) => b.row === 0).map((b) => b.t)) + .02;

// ---------------------------------------------------------------- cars: 120 on the quay, nearest the boat first
const CAR_COLS = ['#d8352a', '#2f6fd0', '#f2c23a', '#3aa655', '#f0f0f0', '#8a3fc8', '#ef7d22', '#29a3b8'];
const cars = [];
for (let i = 0; i < 120; i++) {
  const g = new THREE.Group(); S.add(g);
  const col = CAR_COLS[(i * 5 + (i >> 3)) % CAR_COLS.length];
  B(g, 'dark', -.38, 0, -.21, .38, .12, .21);
  B(g, col, -.45, .08, -.2, .45, .26, .2);
  B(g, '#cfe6f2', -.22, .26, -.17, .18, .41, .17);
  B(g, col, -.24, .4, -.18, .2, .44, .18);
  const c = Math.floor(i / 10), r = i % 10;
  const dock = { x: -8.3 - c * 1.18, y: QY, z: -3.15 + r * .7 };
  const layer = Math.floor(i / 60), j = i % 60;                       // aboard: 2 layers of 10 x 6
  const perm = (j * 37) % 60, ci = perm % 10, ri = Math.floor(perm / 10);
  const slot = { x: -4.5 + ci, y: 1 + layer * .45, z: -1.25 + ri * .5 };
  cars.push({ g, dock, slot, i });
}

// ---------------------------------------------------------------- the schedule (word-anchored)
const FLY = .6, RAMP = .35;
function load(ids, t0, lastLand, run) {        // spread launches so the last car lands at lastLand
  const n = ids.length, span = lastLand - FLY - t0;
  if (span < 0) throw new Error('load window too short');
  ids.forEach((id, k) => { const c = cars[id]; const tl = t0 + (n < 2 ? span : span * k / (n - 1)); c[run] = { t: tl, land: tl + FLY }; if (k % 4 === 0) sfx(tl + FLY, 'clack'); });
}
const range = (a, b) => Array.from({ length: b - a }, (_, k) => a + k);
// run 1 (the 90-block hull)
load(range(0, 50), L(5) - .75, word(6, 0).s - .05, 'r1');
load(range(50, 75), L(7) - .2, word(7, 7).s - RAMP, 'r1');
const tWave = L(10) - .05;                                           // the last 25 arrive together
for (const id of range(75, 100)) cars[id].r1 = { t: tWave - FLY, land: tWave };
sfx(tWave, 'clack');
// run 2 (120 blocks)
const tRw0 = L(11) + .02, tRw1 = tRw0 + .85;                          // rewind of run 1
const wT0 = Math.max(tRw1 + .05, word(11, 3).s), wT1 = E(11) - .2;
[...extra].sort((a, b) => a.x - b.x || a.z - b.z).forEach((b, i) => { b.t = wT0 + i / 29 * (wT1 - wT0); if (i % 2 === 0) sfx(b.t, 'clack'); });
load(range(0, 100), L(14) - .35, word(15, 3).s - .4, 'r2');
load(range(100, 120), L(16) - .15, word(16, 7).s - .05, 'r2');

const R1_START = L(5) - 1;                                           // run 1 time the rewind returns to
const ramp = (t, land) => clamp((t - land) / RAMP, 0, 1);
const hullW = (t, run) => run === 'r1' ? 90 * BLOCK_T : 90 * BLOCK_T + extra.reduce((s, b) => s + BLOCK_T * ramp(t, b.t), 0);
const hullH = (t, run) => run === 'r1' ? 2 : 2 + (t >= wT0 - .3 ? 1 : 0);
const weight = (t, run) => hullW(t, run) + cars.reduce((s, c) => s + (c[run] ? CAR_T * ramp(t, c[run].land) : 0), 0);
const aboard = (t, run) => cars.filter((c) => c[run] && t >= c[run].land).length;

// ---------------------------------------------------------------- the rule decides when it sinks
let tSink = null; for (let t = R1_START; t < tRw0; t += 1 / 240) if (!floats(weight(t, 'r1'), 2)) { tSink = t; break; }
if (tSink === null) throw new Error('run 1 never sinks');
if (tSink < tWave - 1e-6) throw new Error('run 1 sank before the hundred-car wave');
if (Math.abs(weight(word(8, 0).s, 'r1') - 120) > 1e-6) throw new Error('75 cars should put the hull exactly at its limit');
if (aboard(word(6, 1).s, 'r1') !== 50 || aboard(word(8, 0).s, 'r1') !== 75) throw new Error('car counts at the verdicts are wrong');
for (let t = tRw1; t < DUR + .5; t += 1 / 60) if (!floats(weight(t, 'r2'), 3)) throw new Error(`run 2 sinks at ${t.toFixed(2)}`);
if (Math.abs(weight(word(15, 3).s, 'r2') - 160) > 1e-6 || aboard(word(15, 3).s, 'r2') !== 100) throw new Error('100 cars on the new hull should weigh 160 t');
const tFull = word(16, 7).s;
if (Math.abs(weight(tFull + RAMP, 'r2') - 180) > 1e-6 || aboard(tFull, 'r2') !== 120) throw new Error('120 cars should fill the new hull to 180 t');
if (120 - 75 !== 45) throw new Error('forty-five');

const SINK0 = tSink + .35, SINK1 = SINK0 + 1.6;                      // water pours over, then down
// boat bottom y, tilt for run 1 at time te
function hullPose(te, run) {
  const w = weight(te, run), h = hullH(te, run);
  let y = S0 - Math.min(draftOf(w), h) + .02, rz = 0;
  if (run === 'r1' && te > SINK0) { const k = lin(SINK0, SINK1, te); y -= 9 * k * k; rz = .08 * Math.sin(Math.min(1, k * 1.5) * Math.PI / 2); }
  return { y, rz };
}
// run 1 time for a real time (rewind folds it back)
const te1 = (t) => t < tRw0 ? t : t < tRw1 ? lerp(tRw0, R1_START, easeIO(lin(tRw0, tRw1, t))) : R1_START;
const run = (t) => t < tRw1 ? 'r1' : 'r2';
const timeIn = (t) => t < tRw1 ? te1(t) : t;

// splashes, sounds, shakes
const splashes = [];
for (let i = 0; i < 10; i++) splashes.push({ t: tSink + .05 + i * .03, x: -5.5 + i * 1.2, y: S0 + .3, z: (i % 2 ? 1 : -1) * HZ, n: 10, r: .8, s: .25, col: '#cfe8ff', g: 2 });
for (let i = 0; i < 6; i++) splashes.push({ t: SINK0 + .9 + i * .06, x: -4 + i * 1.6, y: S0 + .2, z: rnd() - .5, n: 16, r: 1.4, s: .4, col: '#cfe8ff', g: 2.4 });
sfx(tSink + .05, 'splash'); sfx(SINK0 + .9, 'splash'); shake(tSink + .05, .06); shake(SINK0 + .9, .08);
for (let i = 0; i < 9; i++) splashes.push({ t: SINK1 - .2 + i * .14, x: -4.5 + (i * 37 % 9), y: S0 + .1, z: (i % 3 - 1) * 1.2, n: 7, r: .5, s: .22, col: '#e6f4ff', g: 1.2 });
puffs(S, splashes, 200);
puffs(S, first.filter((b, i) => i % 3 === 0).map((b) => ({ t: b.t, x: b.x, y: hullPose(b.t, 'r1').y + b.y - .45, z: b.z, n: 6, r: .5, s: .15 })), 60);
puffs(S, extra.filter((b, i) => i % 2 === 0).map((b) => ({ t: b.t, x: b.x, y: S0 + 1.3, z: b.z, n: 6, r: .5, s: .15 })), 40);
label('Rewind', tRw0, tRw1 + .05, { x: 360, y: 560 }); flash(tRw0); flash(tRw1);

// ---------------------------------------------------------------- hull space marker (yellow box, the "space" the rule counts)
const spaceMat = new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: .32, depthWrite: false });
const edgeMat = new THREE.LineBasicMaterial({ color: 0xffd23a });
function spaceBox(y0, y1) {
  const m = B(boat, spaceMat, -HX - .03, y0, -HZ - .03, HX + .03, y1, HZ + .03, { cast: false });
  m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), edgeMat)); return m;
}
const space2 = spaceBox(0, 2), space3 = spaceBox(2, 3);

// ---------------------------------------------------------------- per frame
function blockDrop(b, t, base) {          // drop, squash, bounce (as the worked example)
  if (t < b.t - .28) return null;
  if (t < b.t) { const k = clamp((t - (b.t - .28)) / .28, 0, 1); return { y: base + 4 * (1 - k * k), s: .55 + .45 * k, sy: 1 }; }
  if (t < b.t + .5) { const v = t - b.t, k = .3 * Math.exp(-v * 11) * Math.cos(v * 30); return { y: base + (v < .18 ? .3 * Math.sin(Math.PI * v / .18) : 0) - k / 2, s: 1, sy: 1 - k }; }
  return { y: base, s: 1, sy: 1 };
}
each((t) => {
  const r = run(t), te = timeIn(t);
  const hp = t < floorDone ? { y: S0 - draftOf(45) + .02, rz: 0 } : hullPose(te, r);
  boat.position.set(0, hp.y, 0); boat.rotation.z = hp.rz;
  for (const b of hull) {
    let p = { y: b.y, s: 1, sy: 1 };
    if (b.row < 2 && t >= bT0 - .3 && t < b.t + .5) p = blockDrop(b, t, b.y);
    if (b.row === 2) p = t < wT0 - .3 ? null : blockDrop(b, t, b.y);
    if (t < bT0 - .3 && b.row === 2) p = null;
    b.m.visible = !!p; if (!p) continue;
    b.m.position.set(b.x, p.y, b.z); b.m.scale.set(p.s, p.s * p.sy, p.s);
  }
  const rimY = hp.y + hullH(te, r);
  lid.visible = (t >= bT0 - .3 && t < floorDone) || rimY < S0 - .03;
  space2.visible = t >= word(3, 3).s && t < L(4);
  space3.visible = t >= word(13, 2).s && t < L(14) - .1;
  // cars
  const hook = t < bT0 - .3;
  for (const c of cars) {
    const sch = c[r];
    let x = c.dock.x, y = c.dock.y, z = c.dock.z, ry = 0, rz = 0;
    const tt = r === 'r1' ? te : t;
    if (hook && c.i < 0) { /* none aboard in the hook */ }
    if (sch && tt >= sch.t) {
      const k = clamp((tt - sch.t) / FLY, 0, 1), bp = hullPose(Math.min(tt, sch.land), r);
      const sx = c.slot.x, sy = bp.y + c.slot.y, sz = c.slot.z;
      if (k < 1) { const e = easeIO(k); x = lerp(c.dock.x, sx, e); z = lerp(c.dock.z, sz, e); y = lerp(c.dock.y, sy, e) + Math.sin(Math.PI * k) * 4; ry = -k * Math.PI * 2; }
      else {
        const p2 = hullPose(tt, r), cz = Math.cos(p2.rz), sn = Math.sin(p2.rz);
        x = sx * cz - c.slot.y * sn; y = p2.y + sx * sn + c.slot.y * cz; z = sz; rz = p2.rz;
        const v = tt - sch.land; if (v < .3) y += .25 * Math.exp(-v * 14) * Math.abs(Math.sin(v * 30));
      }
    }
    c.g.position.set(x, y, z); c.g.rotation.set(0, ry, rz);
  }
});

// ---------------------------------------------------------------- on-screen
disclaimer('Simplified block sim - made-up tonnes');
banner('90 blocks<br>vs 100 cars', 0, L(1) - .1);
verdict(word(6, 1).s, true, { text: 'It floats!', until: L(7) - .05, set: S, y: 3 });
verdict(word(8, 0).s, true, { text: 'Still up!', until: L(9) - .05, set: S, y: 3 });
verdict(SINK0 + .7, false, { text: 'Sunk!', until: tRw0 - .02 });
verdict(word(15, 3).s, true, { text: 'It floats!', until: L(16) - .1, set: S, y: 3 });
verdict(tFull + .15, true, { text: 'Full! Floats!', until: DUR + 1, set: S, y: 3.5 });
const big = (s) => `<div style="font-size:64px;color:#ffd23a;margin-top:8px">${s}</div>`;
readout((t) => {
  const r = run(t), te = timeIn(t);
  if (t < L(1) - .1) return null;
  if (t < L(3)) return `Blocks<div style="font-size:110px">${digits(first.filter((b) => t >= b.t).length)} / ${digits(90)}</div>`;
  if (t < L(4)) return `The rule${big(`1 block of space = 1 t lift`)}<div style="font-size:48px;margin-top:6px">${digits(12)} x ${digits(5)} x ${digits(2)} = ${digits(120)} t lift</div>`;
  if (t < L(5) - .75) return `Weights${big(`Hull ${digits(90)} x ${digits('0.5')} = ${digits(45)} t`)}<div style="font-size:52px;margin-top:6px">Car = ${digits(1)} t</div>`;
  if (t < tRw0) {
    if (t >= tSink) return `Cars ${digits(aboard(tSink + RAMP, 'r1'))}<span style="font-size:44px"> weight / lift</span>` + meter(weight(tSink + RAMP, 'r1'), 120);
    return `Cars ${digits(aboard(te, 'r1'))}<span style="font-size:44px"> weight / lift</span>` + meter(weight(te, 'r1'), 120);
  }
  if (t < L(12)) return `Blocks<div style="font-size:110px">${digits(90 + extra.filter((b) => t >= b.t).length)} / ${digits(120)}</div>`;
  if (t < L(13)) return `Hull${big(`${digits(45)} t &rarr; ${digits(60)} t`)}`;
  if (t < L(14) - .35) return `Lift${big(`${digits(120)} t &rarr; ${digits(180)} t`)}<div style="font-size:48px;margin-top:6px">${digits(12)} x ${digits(5)} x ${digits(3)}</div>`;
  if (t >= word(17, 0).s + 1.25) return `Cars carried${big(`${digits(75)} &rarr; ${digits(120)}`)}`;
  return `Cars ${digits(aboard(t, 'r2'))}<span style="font-size:44px"> weight / lift</span>` + meter(weight(t, 'r2'), 180);
});

// ---------------------------------------------------------------- camera: a new angle for every stage, every shot moves
const sh = (t0, a, b, o = {}) => shot(t0, S, a, b, { ease: 'inout', ...o });
sh(0, orbit(-38, 20, 52, -7, 1), orbit(-30, 18, 46, -5, 1));                  // hook: boat and the cars waiting
sh(bT0, orbit(44, 34, 40, 0, 0), orbit(34, 30, 36, 0, 0));                    // build
sh(L(2), orbit(70, 22, 36, 0, .5), orbit(62, 20, 34, 0, .5));                   // build, second angle
sh(L(3), orbit(14, 14, 40, 0, 1), orbit(6, 12, 36, 0, 1));                    // the rule, space marked
sh(L(4), orbit(-24, 26, 44, -4, 1), orbit(-16, 22, 40, -3, 1));               // weights, the quay
sh(L(5) - .75, orbit(-58, 30, 44, -4, 1), orbit(-48, 26, 40, -3, 1));         // test one
sh(word(6, 1).s - .05, orbit(-18, 14, 24, 0, 1), orbit(-10, 12, 22, 0, 1));     // it floats
sh(L(7) - .2, orbit(52, 26, 44, 0, 1), orbit(42, 22, 40, 0, 1));              // test two
sh(word(8, 0).s - .05, orbit(22, 9, 22, 0, .5), orbit(14, 8, 21, 0, .5));     // rim at the water
sh(L(9) - .1, orbit(-46, 24, 46, -3, 1), orbit(-36, 20, 42, -2, 1));          // test three
sh(tSink + .05, orbit(30, 32, 34, 0, 0), orbit(24, 30, 32, 0, -1), { ease: 'out' }); // sinks
sh(tRw0, orbit(-6, 30, 42, -2, 1), orbit(4, 26, 38, 0, 1));                   // rewind, the new row
sh(L(12), orbit(38, 14, 40, 0, 1), orbit(28, 12, 36, 0, 1));                  // heavier
sh(L(13), orbit(6, 12, 38, 0, 1.5), orbit(-2, 10, 35, 0, 1.5));               // more space
sh(L(14) - .35, orbit(-60, 26, 48, -4, 1), orbit(-50, 22, 44, -3, 1));        // test four
sh(word(15, 3).s - .05, orbit(-22, 38, 28, 0, 0), orbit(-14, 34, 26, 0, 0));    // it floats
sh(L(16) - .15, orbit(48, 30, 42, 0, 1), orbit(40, 26, 40, 0, 1));            // the last twenty
sh(tFull + .1, orbit(18, 36, 27, 0, 0), orbit(10, 32, 29, 0, 0));             // full
sh(word(17, 0).s + 1.25, orbit(-30, 30, 46, -1.5, 0), orbit(-22, 26, 44, -1, 0)); // the empty quay, the full boat
emph('down', 'brim', ['forty-five', 2]);
