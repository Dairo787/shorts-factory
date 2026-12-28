// Stamford Bridge, 25 September 1066. Saga material (heat, mail left behind, the rider) is said as saga in the narration.
const { set, mapTable, person, walk, horse, gallop, longship, row, shield, spear, sword, group, box, cyl, ball, plane, lam, basic, T, at, lineStart, lineEnd, each, shot,
  label, emph, tex, px, col, forest, scatter, hills, flag, wall, smokeColumn, crowd, splash, clamp, smooth, lerp, PI, rnd, DUR } = window.LP;

const L = (i, f = 0) => lineStart(i) + (lineEnd(i) - lineStart(i)) * f;   // a moment inside a line
const N = PI, S = 0;   // facing: north (-z) / south (+z)

// ------------------------------------------------------------ people
const NORSE = [0x8a4a32, 0x5a6a7a, 0x7a6a3a, 0x6a4a5a, 0x4a6a52, 0x9a7a52], HAIR = [0xd8a860, 0xb07a3a, 0x8a5a2a, 0x5a3a20];
const norse = (parent, i, x, z, face) => {
  const p = person({ shirt: NORSE[i % 6], trousers: [0x4a3a2a, 0x3a3a40, 0x5a4a3a][i % 3], belt: 0x2a1c12, hair: HAIR[i % 4], beard: i % 3 !== 0, hat: i % 4 === 0 ? 'cone' : undefined, hatM: 0x8a8a8a, boots: 0x2a1c12 });
  parent.add(p.g); p.g.position.set(x, 0, z); p.g.rotation.y = face; p.g.scale.setScalar(0.95 + rnd() * 0.1);
  if (i % 2 === 0) { const s = shield(p.hands[0], [0xa82a24, 0xe8dcc0, 0x2a4a8a, 0xc8a040][(i >> 1) % 4]); s.position.set(0, 0.1, 0.1); }
  if (i % 3 !== 1) { const s = spear(p.hands[1]); s.position.y = -0.25; }
  return p;
};
const saxon = (parent, i, x, z, face) => {
  const p = person({ shirt: 0x6a7078, sleeve: 0x7a8088, trousers: [0x4a3a2a, 0x5a2a24, 0x2a3a4a][i % 3], armour: 0x8c9096, belt: 0x3a2a1e, hat: 'cone', hatM: 0xb4b8c0, hair: HAIR[(i + 1) % 4], beard: i % 4 === 0 });
  parent.add(p.g); p.g.position.set(x, 0, z); p.g.rotation.y = face;
  const s = shield(p.hands[0], i % 3 ? 0x8a2a24 : 0x2a4a6a); s.position.set(0, 0.1, 0.1);
  const sp = spear(p.hands[1]); sp.position.y = -0.25;
  return p;
};
// the three named men look the same in every shot
const hardradaF = (parent) => { const p = person({ shirt: 0x2a4a7a, trousers: 0x3a2a24, cape: 0xa82a24, belt: 0xd8a83a, hair: 0xd8a050, beard: true, longHair: true, hat: 'crown' }); parent.add(p.g); p.g.scale.setScalar(1.18); return p; };
const tostigF = (parent) => { const p = person({ shirt: 0x3a6a42, trousers: 0x4a3a2a, cape: 0x2a3a2a, belt: 0x2a1c12, hair: 0x5a3a20, beard: true }); parent.add(p.g); return p; };
const haroldF = (parent) => { const p = person({ shirt: 0x7a2030, trousers: 0x3a3038, armour: 0x9ca0a8, cape: 0x7a2030, hat: 'cone', hatM: 0xd0b050, hair: 0x6a4428 }); parent.add(p.g); return p; };
const rider = (parent) => {
  const g = group(parent), h = horse(g, 0x6a4a34), p = haroldF(g);
  p.g.position.set(-0.05, 0.72, 0); p.g.rotation.y = PI / 2;
  p.legs.forEach((l, i) => { const s = i ? 1 : -1; l.position.x = s * 0.3; l.rotation.z = s * 0.28; l.rotation.x = -0.25; });
  p.arms[1].rotation.x = -0.5;
  return { g, h, p };
};
const mail = (parent, x, z, ry, y = 0.07) => { const g = group(parent, x, y, z, ry), m = lam(0x8c9096), d = lam(0x6e727a);
  box(g, 0.55, 0.12, 0.8, m, 0, 0, 0); for (const s of [-1, 1]) box(g, 0.16, 0.09, 0.55, d, s * 0.38, -0.01, -0.12, 0, s * 0.45, 0); box(g, 0.2, 0.13, 0.12, lam(0x3a3632), 0, 0, -0.4); return g; };

// ------------------------------------------------------------ set A: the river, the bridge and the field
function field(sky, deck = 0.3) {
  const s = set({ sky, ground: 'grass', fog: [34, 120], shadow: 30, sun: [10, 14, 4] });
  plane(s, 200, 6, lam({ map: T.water.clone(), color: 0xb0c4cc }), 0, 0.03, 0, -PI / 2, 0, 60, 2, 20, 2).material.map.needsUpdate = true;
  for (const z of [-3.2, 3.2]) plane(s, 200, 0.7, lam({ map: T.dirt }), 0, 0.045, z, -PI / 2, 0, 60, 1, 40, 1);
  const wd = lam({ map: T.plank, color: 0xb89468 }), dk = lam(0x5a3e28);
  box(s, 2.4, 0.16, 8.4, wd, 0, deck, 0);
  if (deck > 0.5) for (const e of [-1, 1]) box(s, 2.4, 0.14, Math.hypot(2.4, deck), wd, 0, deck / 2, e * 5.4, e * Math.atan2(deck, 2.4), 0, 0);   // ramps
  for (const x of [-1.15, 1.15]) { box(s, 0.12, 0.1, 8.4, dk, x, deck + 0.85, 0); for (let z = -4; z <= 4; z += 1.6) box(s, 0.14, deck + 1, 0.14, dk, x, (deck + 1) / 2, z); }
  plane(s, 3, 40, lam({ map: T.dirt }), 0, 0.02, -24, -PI / 2, 0, 1, 14, 4, 30); plane(s, 3, 18, lam({ map: T.dirt }), 0, 0.02, 13, -PI / 2, 0, 1, 6, 4, 10);
  hills(s, { z: -75 });
  forest(s, scatter(46, -40, 40, -60, -12, [1.1, 2.1], (x) => Math.abs(x) > 9), 'oak');
  forest(s, scatter(22, -34, 34, 14, 40, [1.1, 1.9], (x) => Math.abs(x) > 11), 'oak');
  forest(s, scatter(70, -34, 34, -3.6, -2.9, [0.14, 0.3], (x) => Math.abs(x) > 3), 'oak', 0x6a8a34);
  return s;
}

// waiting: the Norwegians stand about on the south bank, Hardrada looking up the road
const A = field('day');
const hard = hardradaF(A), tost = tostigF(A);
const camp = [];
for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, x = side * (2.3 + (i % 5) * 1.15 + rnd() * 0.5), z = 7.4 + Math.floor(i / 5) * 1.6 + rnd() * 0.8; camp.push(norse(A, i, x, z, N + side * 0.5 + (rnd() - 0.5) * 1.6)); }
each((t) => {
  walk(hard, [0.6, 6.2], [0.5, 5.2], 0, L(0, 0.5), t, { face: N });
  tost.g.position.set(-0.75, 0, 5.7); tost.g.rotation.y = N + 0.25;
  camp.forEach((p, i) => { p.g.position.y = 0; p.head.rotation.y = 0.35 * Math.sin(t * 0.5 + i * 2.1); });
  hard.arms[1].rotation.x = t > lineStart(1) && t < lineEnd(1) ? -1.5 * smooth(lineStart(1), lineStart(1) + 0.5, t) : hard.arms[1].rotation.x;
});

// set A2: the same field when the English arrive
const B = field('day');
const hard2 = hardradaF(B), tost2 = tostigF(B);
const line2 = [];
for (let i = 0; i < 20; i++) { const side = i % 2 ? 1 : -1, x = side * (1.9 + (i >> 1) % 5 * 1.0), z = 5.6 + Math.floor(i / 10) * 1.4 + rnd() * 0.3; line2.push(norse(B, i, x, z, N)); }
const host = [];
for (let i = 0; i < 40; i++) { const x = (i % 8 - 3.5) * 1.05 + (rnd() - 0.5) * 0.35, row0 = Math.floor(i / 8); host.push({ p: saxon(B, i, x, -20, S), x, row0 }); }
const rear = crowd(B, { coat: 0x6a7078, trousers: 0x3a3a40, hat: 'cone', hatM: 0xb4b8c0 }, { rows: 9, cols: 16, x: 0, z: -34, dz: -1.2, face: S, first: 9 });
const banner = flag(B, 0, 0, -20, { cols: [0x7a2030, 0xd8b048], pole: 3.6, w: 1.4 });
const dust = group(B, 0, 0, 0);
for (let i = 0; i < 7; i++) smokeColumn(dust, (i - 3) * 2.2, 0.2, -30, { color: 0xc8b088, size: 4.5, h: 4, n: 7 });
const tAtk = lineStart(14), tComing = lineStart(9);
each((t) => {
  const adv = smooth(tComing - 2, lineStart(10), t), charge = smooth(tAtk, tAtk + 3.5, t);
  host.forEach(({ p, x, row0 }) => {
    const z = lerp(-27, -11, adv) - row0 * 1.35 + charge * 6.2, moving = (t < lineStart(10) && t > tComing - 2) || (charge > 0.02 && charge < 0.98);
    p.g.position.set(x, 0, z);
    for (let i = 0; i < 2; i++) p.legs[i].rotation.x = moving ? (i ? 1 : -1) * 0.45 * Math.sin((z / 1.4) * 2 * PI) : 0;
    p.arms[1].rotation.x = -1.2 * charge;
  });
  dust.visible = t < lineStart(10);
  dust.position.z = lerp(-8, 10, adv);
  banner.position.z = lerp(-27, -11, adv) + charge * 6.2 + 0.9;
  hard2.g.position.set(0.55, 0, 4.9); hard2.g.rotation.y = N;
  tost2.g.position.set(-0.6, 0, 4.7); tost2.g.rotation.y = N;
});

// the single rider (saga): rides to the near end of the bridge; Tostig steps out to meet him
const C = field('day');
const R = rider(C);
{ const s = sword(R.p.hands[1]); s.rotation.x = PI; }
const tost3 = tostigF(C), hard3 = hardradaF(C);
for (let i = 0; i < 18; i++) { const side = i % 2 ? 1 : -1; norse(C, i, side * (2.2 + (i >> 1) % 3 * 1.1), 6.5 + Math.floor(i / 6) * 1.4, N); }
for (let i = 0; i < 32; i++) saxon(C, i, (i % 8 - 3.5) * 1.1, -13 - Math.floor(i / 8) * 1.4, S);
flag(C, -5.2, 0, -12, { cols: [0x7a2030, 0xd8b048], pole: 3.6, w: 1.4 });
each((t) => {
  const k = smooth(lineStart(10), lineStart(10) + 3.2, t);
  R.g.position.set(0, 0.38 * clamp((lerp(-9.5, 0.4, k) + 4.9) / 0.7, 0, 1), lerp(-9.5, 0.4, k)); const turn = smooth(lineStart(10) + 2.4, lineStart(10) + 3.4, t);
  R.g.rotation.y = -PI / 2 * (1 - turn) + (t > lineStart(18) - 0.05 ? -PI / 2 * turn : 0);
  R.p.head.rotation.y = -1.25 * turn * (t > lineStart(18) - 0.05 ? 0 : 1);
  if (t > lineStart(18) - 0.05) { R.g.position.set(-1, 0, -10.5); R.g.rotation.y = -PI / 2; }
  R.p.arms[1].rotation.x = t > lineStart(18) - 0.05 ? -2.6 : -0.5;
  gallop(R.h, t, k > 0.01 && k < 0.99, 1.3);
  walk(tost3, [-0.3, 6.4], [-0.15, 4.7], lineStart(10) + 0.5, lineStart(10) + 3.4, t, { face: N });
  hard3.g.position.set(1.5, 0, 6.0); hard3.g.rotation.y = N - 0.2;
  hard3.head.rotation.y = t > lineStart(13) ? -0.45 * smooth(lineStart(13), lineStart(13) + 0.8, t) : 0;
  tost3.arms[1].rotation.x = t > lineStart(11) && t < lineEnd(11) ? -1.1 * smooth(lineStart(11), lineStart(11) + 0.4, t) : tost3.arms[1].rotation.x;
});

// the bridge
const D = field('grey', 1.5);
const lone = person({ shirt: 0x8a4a32, trousers: 0x3a3a40, armour: 0x8c9096, belt: 0x2a1c12, hair: 0xb07a3a, beard: true, hat: 'cone', hatM: 0x8a8a8a }); D.add(lone.g);
{ const a = group(lone.hands[1]); cyl(a, 0.03, 0.03, 1.3, 5, lam(0x6a4a2c), 0, 0.45, 0); box(a, 0.34, 0.24, 0.04, lam(0xb8bcc4), 0.15, 1.0, 0); }
const front = []; for (let i = 0; i < 9; i++) front.push(saxon(D, i, (i % 3 - 1) * 0.75, -5 - Math.floor(i / 3) * 1.1, S));
for (let i = 9; i < 27; i++) saxon(D, i, (i % 9 - 4) * 1.0, -9 - Math.floor(i / 9) * 1.3, S);
for (let i = 0; i < 12; i++) norse(D, i, (i % 6 - 2.5) * 1.3, 7 + Math.floor(i / 6) * 1.4, N);
const boat = group(D);
box(boat, 0.9, 0.25, 2.0, lam({ map: T.plank, color: 0x8a6a48 }), 0, 0.14, 0);
const thrust = spear(boat); thrust.position.set(0.4, -0.7, -0.1); thrust.scale.set(2.2, 1, 2.2);
const under = saxon(boat, 1, 0, 0, -PI / 2); under.g.scale.setScalar(0.7); under.g.position.y = -0.25; under.hands[1].visible = false;
const tStab = lineStart(15) + (lineEnd(15) - lineStart(15)) * 0.62, tFall = tStab + 1.3;
each((t) => {
  lone.g.position.set(0, 1.58, 0.6); lone.g.rotation.y = N;
  const sw = t < tStab ? Math.max(0, Math.sin((t - lineStart(15)) * 4.2)) : 0;
  lone.arms[1].rotation.x = -0.4 - 1.7 * sw;
  const f = smooth(tFall, tFall + 0.7, t);   // he sinks to his knees behind the rail: nothing graphic
  lone.g.position.y = 1.58 - 0.55 * f; lone.g.rotation.x = -0.35 * f;
  front.forEach((p, i) => { p.g.position.z = -5 - Math.floor(i / 3) * 1.1 + 0.25 * Math.sin(t * 2.2 + i) - 0.3; });
  boat.position.set(lerp(-7, -0.45, smooth(tStab - 2.2, tStab, t)), 0, 0.7);
  const up = smooth(tStab - 0.25, tStab, t); under.arms[1].rotation.x = -1.2 - 1.4 * up; thrust.position.y = -0.7 + 1.1 * up;
});

// after: the empty field, the fallen banner and shields
const E = field('dusk');
const fb = flag(E, -0.6, 0.12, 6.2, { cols: [0x8a2a24, 0x1a1a1a], pole: 3.2, w: 1.3 }); fb.rotation.z = -PI / 2 + 0.03;
for (let i = 0; i < 9; i++) { const sp = spear(E); sp.position.set((rnd() - 0.5) * 10, -0.2, 6 + rnd() * 8); sp.rotation.set((rnd() - 0.5) * 0.7, 0, (rnd() - 0.5) * 0.7); }
for (let i = 0; i < 16; i++) { const s = shield(E, [0xa82a24, 0xe8dcc0, 0x2a4a8a, 0xc8a040][i % 4]); s.position.set((rnd() - 0.5) * 13, 0.06 + rnd() * 0.05, 4.6 + rnd() * 9); s.rotation.set(-PI / 2 + (rnd() - 0.5) * 0.25, 0, rnd() * 6); }

// ------------------------------------------------------------ set F: the sea. A great fleet in, a few ships home
function sea(sky, n, cols, spread, sail) {
  const s = set({ sky, ground: 'water', fog: [45, 150], shadow: 45 });
  const ls = [];
  for (let i = 0; i < n; i++) { const l = longship(s, sail ? { sail } : {}); const r = Math.floor(i / cols), x = (i % cols - (cols - 1) / 2) * spread[0] + (r % 2) * spread[0] * 0.4 + (rnd() - 0.5) * 2, z = -r * spread[1] + (rnd() - 0.5) * 2; l.g.rotation.y = PI / 2; ls.push({ l, x, z, i }); }
  hills(s, { z: -110, h: [5, 12] });
  return { s, ls };
}
const F = sea('day', 36, 6, [9, 17]);
each((t) => F.ls.forEach(({ l, x, z, i }) => { l.g.position.set(x, 0.12 * Math.sin(t * 1.3 + i), z + 1.1 * t - 4); row(l, t + i * 0.13, 0.5); }));
const G = sea('dusk', 3, 3, [9, 14]);
each((t) => G.ls.forEach(({ l, x, z, i }) => { l.g.position.set(x, 0.1 * Math.sin(t * 1.1 + i), z - 1.6 * (t - lineStart(17))); l.g.rotation.y = -PI / 2; row(l, t + i * 0.2, 0.4); }));
const W = sea('grey', 14, 5, [10, 16], [0x2a3a6a, 0x8a2a24]);
plane(W.s, 120, 30, lam({ map: T.sand }), 0, 0.3, 24, -PI / 2, 0, 30, 8, 20, 6);
each((t) => W.ls.forEach(({ l, x, z, i }) => { l.g.position.set(x, 0.12 * Math.sin(t * 1.3 + i), z + 2 * (t - lineStart(19)) - 6); row(l, t + i * 0.17, 0.5); }));

// ------------------------------------------------------------ set H: the ships left behind, and the mail coats
const H = set({ sky: 'day', ground: 'grass', fog: [30, 110], shadow: 18, sun: [8, 12, 8] });
plane(H, 120, 40, lam({ map: T.water.clone(), color: 0xb0c4cc }), 0, 0.03, -27, -PI / 2, 0, 36, 12, 20, 8).material.map.needsUpdate = true;
for (const [x, z] of [[-7, -10], [5, -11], [-1, -17]]) longship(H, { len: 9 }).g.position.set(x, 0, z);
const rings = tex(16, 16, (g) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px(g, x, y, col((x + y) % 2 ? 0x9aa0a8 : 0x6a7078)); });
rings.repeat.set(2, 2);
const shirtOnRack = (x, z) => { const g = group(H, x, 0, z), m = lam({ map: rings }), wd = lam(0x6a4a2c);
  box(g, 0.08, 1.7, 0.08, wd, 0, 0.85, -0.08); box(g, 1.0, 0.07, 0.07, wd, 0, 1.55, -0.08);
  box(g, 0.56, 0.78, 0.14, m, 0, 1.14, 0); box(g, 0.62, 0.22, 0.15, m, 0, 0.68, 0); for (const s of [-1, 1]) box(g, 0.18, 0.46, 0.13, m, s * 0.38, 1.32, 0, 0, 0, s * 0.35);
  box(g, 0.18, 0.1, 0.16, lam(0x2a2420), 0, 1.54, 0.01); cyl(g, 0, 0.19, 0.26, 6, lam(0xb4b8c0), 0, 1.84, -0.08); };
for (let i = 0; i < 12; i++) shirtOnRack((i % 4 - 1.5) * 1.25, -0.2 - Math.floor(i / 4) * 1.5);
for (let i = 0; i < 6; i++) mail(H, (i - 2.5) * 0.9, 1.4 + rnd() * 0.3, (rnd() - 0.5) * 0.8);
const walkers = [0, 1, 2, 3, 4].map((i) => norse(H, i, 0, 0, S));
each((t) => walkers.forEach((p, i) => { const x = -2.4 + i * 1.2; walk(p, [x, 2.4 + (i % 2) * 0.5], [x + 0.2, 8.6 + (i % 2) * 0.8], lineStart(6) - 0.6 + i * 0.25, lineStart(6) + 5.5, t); }));

const P = set({ sky: 'day', ground: 'sand', fog: [30, 110], shadow: 18 });
plane(P, 160, 60, lam({ map: T.water.clone(), color: 0xb0c4cc }), 0, 0.03, -36, -PI / 2, 0, 48, 18, 20, 12).material.map.needsUpdate = true;
const hc = haroldF(P); hc.g.position.set(0.5, 0, 0); hc.g.rotation.y = N;
for (let i = 0; i < 12; i++) saxon(P, i, (i % 6 - 2.5) * 1.5 + (i < 6 ? -0.2 : 0.5), 1.6 + Math.floor(i / 6) * 1.5, N);
flag(P, -1.4, 0, -0.4, { cols: [0x7a2030, 0xd8b048], pole: 3.4, w: 1.3 });
each((t) => { hc.head.rotation.y = 0.5 * Math.sin((t - lineStart(7)) * 0.9); });

// ------------------------------------------------------------ set I: York's gate and the hostages promised
const I = set({ sky: 'day', ground: 'dirt', fog: [30, 100], shadow: 22 });
wall(I, -12, -4, -2, -4, { h: 4 }); wall(I, 2, -4, 12, -4, { h: 4 }); box(I, 4.6, 1.2, 1.0, lam({ map: T.stone }), 0, 4.0, -4);
for (const x of [-2.6, 2.6]) { box(I, 1.4, 5.4, 1.6, lam({ map: T.stone }), x, 2.7, -4); }
const elder = person({ robe: 0x5a4a3a, trousers: 0x3a2a1e, hair: 0xc8c4bc, beard: true, longHair: true, belt: 0xd8c8a0 }); I.add(elder.g);
const hardY = hardradaF(I), tostY = tostigF(I);
for (let i = 0; i < 10; i++) norse(I, i, (i % 2 ? 1 : -1) * (2.2 + (i >> 1) * 0.55), 2.5 + (i >> 1) * 0.5, N);
each((t) => {
  walk(elder, [0, -5.2], [0, -0.7], lineStart(4) + 0.4, lineEnd(4) - 0.4, t, { face: S });
  elder.arms[0].rotation.x = elder.arms[1].rotation.x = t > lineEnd(4) - 0.4 ? -0.9 * smooth(lineEnd(4) - 0.4, lineEnd(4) + 0.2, t) : elder.arms[0].rotation.x;
  hardY.g.position.set(1.25, 0, 1.0); hardY.g.rotation.y = N; tostY.g.position.set(-1.35, 0, 1.2); tostY.g.rotation.y = N + 0.2;
});

// ------------------------------------------------------------ set M: the map
const M = mapTable({ w: 7.6, h: 12 });
const ENG = [[-0.5, -4.6], [0.5, -4.4], [0.3, -3.2], [1.0, -2.4], [1.5, -1.2], [1.3, -0.3], [2.3, 0.4], [2.4, 1.4], [1.7, 1.9], [2.2, 2.6], [1.8, 3.1], [0.4, 3.0], [-0.8, 3.2], [-2.2, 3.8], [-1.4, 2.8], [-0.6, 2.2], [-1.9, 1.7], [-1.7, 0.6], [-0.9, 0.4], [-1.0, -1.0], [-0.6, -1.9], [-1.2, -2.8], [-0.7, -3.6]];
M.land(ENG);
M.land([[3.3, -6], [3.8, -6], [3.8, -2.4], [3.2, -3.0], [3.5, -3.8], [3.0, -4.6], [3.4, -5.2]]);   // Norway's coast
const YORK = [0.55, -0.9], SB = [0.95, -1.0], LON = [1.0, 1.9], HAS = [1.55, 2.95];
M.line([[3.8, -4.4], [2.6, -2.6], [1.55, -0.95], YORK], { t0: lineStart(2), t1: lineEnd(2), color: 0xffd040, arrow: true, width: 0.09 });
M.pin(...YORK, { t0: lineStart(2) + 1.6, color: 0xd8a83a });
M.line([[0.3, 3.1], [1.0, 3.2], [1.9, 3.15]], { t0: L(7, 0.55), t1: lineEnd(7), color: 0xe8e8ff, width: 0.09 });
M.line([LON, [0.7, 1.0], [0.55, 0.1], [0.3, -0.6], [0.95, -0.95]], { t0: lineStart(8), t1: lineEnd(8), color: 0xff5040, arrow: true, width: 0.1 });
M.pin(...LON, { t0: lineStart(8) - 0.2 });
M.pin(...SB, { t0: lineEnd(8) - 0.8, color: 0x2a4a8a });

// ------------------------------------------------------------ set K: the end. Hastings: a crown in the grass
const K = set({ sky: 'dusk', ground: 'grass', fog: [20, 80], shadow: 16, sun: [-10, 6, 5] });
hills(K, { z: -55, h: [4, 10] });
{ const c = group(K, 0, 0.14, 0), g = lam({ color: 0xe0b040, emissive: 0x3a2804 }); cyl(c, 0.34, 0.34, 0.2, 10, g, 0, 0, 0); for (let i = 0; i < 6; i++) cyl(c, 0, 0.08, 0.22, 4, g, Math.cos(i * 1.047) * 0.29, 0.2, Math.sin(i * 1.047) * 0.29); c.rotation.z = 0.22; c.rotation.x = -0.1; }
const sh = shield(K, 0x8a2a24); sh.position.set(-1.0, 0.1, -0.7); sh.rotation.set(-PI / 2 + 0.15, 0, 0.5);
const sw = sword(K); sw.position.set(0.5, 0.06, 0.3); sw.rotation.set(PI / 2, 0, -1.0);
{ const b = flag(K, 1.4, 0, -2.2, { cols: [0x7a2030, 0xd8b048], pole: 2.6, w: 1.2 }); b.rotation.z = -0.22; }
for (let i = 0; i < 140; i++) cyl(K, 0, 0.03, 0.18 + rnd() * 0.16, 4, lam(0x5a7630), (rnd() - 0.5) * 9, 0.1, (rnd() - 0.5) * 9);

// ------------------------------------------------------------ shots
// 0-1: the hook. A king waits; then what is coming
shot(0, A, [[1.9, 2.15, 1.5], [0.25, 1.75, 5.4]], [[1.3, 2.1, 2.3], [0.35, 1.85, 5.3]], { fov: 42 });
shot(at('collect'), A, [[-6.5, 5.5, 15], [0, 0.6, 2]], [[-5.2, 4.8, 13.4], [0, 0.6, 1]], { fov: 46 });
shot(lineStart(1), B, [[2.2, 2.9, 9.2], [0, 1.2, -6]], [[1.5, 2.6, 7.8], [0, 1.3, -14]], { fov: 40 });
// 2-3: who and with what
shot(lineStart(2), M.set, [[0.3, 14.5, -1.2], [0.3, 0, -1.2]], [[0.6, 12.4, -1.6], [0.6, 0, -1.6]], { up: 'map' });
shot(at('Hardrada', 2), A, [[-1.8, 1.9, 1.2], [0.4, 1.7, 5.3]], [[-1.0, 2.0, 1.7], [0.45, 1.8, 5.3]], { fov: 42 });
shot(lineStart(3), F.s, [[6, 8, 30], [0, 2, -8]], [[2, 11, 34], [0, 1, -20]], { fov: 46 });
shot(at('English'), A, [[-2.6, 2.0, 2.4], [-0.3, 1.45, 5.6]], [[-2.0, 1.9, 2.7], [-0.5, 1.45, 5.7]], { fov: 40 });
// 4-5: York
shot(lineStart(4), I, [[5.0, 4.8, 8], [0, 1.2, 0]], [[3.8, 4.0, 6.8], [0, 1.2, -0.5]], { fov: 46 });
shot(at('city'), I, [[0.5, 2.5, 4.6], [0, 1.4, -2]], [[0.4, 2.3, 4.0], [0, 1.4, -1.5]], { fov: 40 });
shot(lineStart(5), A, [[10.5, 3.4, 4], [0, 1.2, 5.2]], [[9, 3.0, 2], [0, 1.2, 4.4]], { fov: 46 });
// 6: the mail left behind
shot(lineStart(6), H, [[1.2, 3.0, 9.6], [0, 0.9, -1]], [[0.6, 2.8, 8.4], [0, 0.9, -1]], { fov: 46 });
shot(at('left'), H, [[2.6, 1.9, 3.4], [0, 1.0, -0.6]], [[1.6, 1.8, 3.0], [-0.3, 1.05, -0.6]], { fov: 46 });
// 7-8: the man they did not expect
shot(lineStart(7), A, [[-7, 2.4, 12], [0, 1.2, 6]], [[-6, 2.3, 11], [0, 1.2, 5.6]], { fov: 46 });
shot(at('who', 2), P, [[4.6, 2.4, -2.6], [0, 1.4, 0.2]], [[3.6, 2.2, -2.6], [0.2, 1.6, 0]], { fov: 46 });
shot(lineStart(8), M.set, [[0.6, 10, 0.7], [0.6, 0, 0.7]], [[0.7, 8, 0.1], [0.7, 0, 0.1]], { up: 'map' });
// 9: dust, then steel
shot(lineStart(9), B, [[0.5, 3.4, 10], [0, 1.6, -16]], [[0.5, 3.0, 8.4], [0, 1.6, -18]], { fov: 40 });
shot(at('then'), B, [[4.6, 2.4, -6.5], [0, 1.3, -15]], [[3.2, 2.1, -7], [-0.5, 1.3, -15]], { fov: 42 });
// 10-13: the rider
shot(lineStart(10), C, [[3.4, 3.0, 9.4], [0, 1.6, -2]], [[3.0, 2.8, 8.4], [0, 1.6, -1]], { fov: 40 });
shot(at('offered'), C, [[5.4, 2.6, 4.8], [-0.1, 1.5, 1.6]], [[4.8, 2.5, 4.4], [-0.1, 1.55, 1.6]], { fov: 46 });
shot(lineStart(11), C, [[1.3, 2.3, 0.9], [-0.25, 1.45, 4.3]], [[1.0, 2.2, 1.2], [-0.25, 1.45, 4.3]], { fov: 46 });
shot(lineStart(12), C, [[-1.0, 2.3, 6.4], [0.5, 1.9, 0.4]], [[-0.7, 2.3, 5.6], [0.45, 2.0, 0.4]], { fov: 46 });
shot(at('or'), C, [[3.3, 1.3, 2.9], [1.4, 2.05, 6.0]], [[2.9, 1.4, 3.1], [1.45, 2.15, 6.0]], { fov: 40 });
shot(lineStart(13), C, [[-0.4, 2.0, 2.5], [1.2, 1.9, 5.9]], [[-0.2, 2.0, 3.0], [1.35, 1.95, 6.0]], { fov: 40 });
shot(at('Harold', 3), C, [[1.2, 2.4, 4.6], [0, 2.25, 0.4]], [[0.3, 2.45, 3.2], [-0.05, 2.35, 0.4]], { fov: 36, ease: 'out' });
// 14-16: the battle
shot(lineStart(14), B, [[7.5, 3.0, 2], [-1, 1.0, -7]], [[6.5, 2.7, 3], [-1, 1.0, -4]], { fov: 46 });
shot(lineStart(15), D, [[4.6, 3.4, 8.0], [0, 1.6, -1]], [[3.8, 3.1, 6.8], [0, 1.8, -0.5]], { fov: 46 });
shot(at('held'), D, [[0.7, 3.7, -3.8], [0, 2.6, 0.6]], [[0.5, 3.55, -3.2], [0, 2.6, 0.6]], { fov: 46 });
shot(at('until'), D, [[-7.2, 2.1, 4.6], [-0.6, 1.4, 0.5]], [[-6.0, 2.0, 4.2], [-0.2, 1.45, 0.5]], { fov: 40 });
shot(lineStart(16), E, [[4.5, 4.2, 0], [0, 0.2, 8]], [[3.4, 3.6, 1], [0, 0.2, 8]], { fov: 46 });
// 17: the fleet, and what was left of it
shot(lineStart(17), F.s, [[0, 24, 34], [0, 0, -26]], [[0, 28, 38], [0, 0, -30]], { fov: 46 });
shot(at('twenty-four'), G.s, [[7, 5, 17], [0, 1.6, -6]], [[5, 6, 20], [0, 1.6, -10]], { fov: 46 });
// 18-20: the turn
shot(lineStart(18), C, [[2.4, 2.4, -5.2], [-1, 1.9, -10.5]], [[1.4, 2.3, -6.2], [-1, 2.0, -10.5]], { fov: 46 });
shot(lineStart(19), W.s, [[-9, 5.5, 27], [0, 1.8, -4]], [[-7, 4.5, 24], [0, 1.8, -4]], { fov: 46 });
shot(lineStart(20), M.set, [[0.9, 8.5, 1.4], [0.9, 0, 1.4]], [[1.4, 6, 2.7], [1.4, 0, 2.7]], { up: 'map' });
shot(at('King', 4), K, [[1.3, 1.2, 2.5], [0, -0.15, 0]], [[1.8, 2.1, 3.7], [0, -0.2, -0.4]], { fov: 46 });
M.pin(...HAS, { t0: lineStart(20) + 0.5, color: 0x1a1414, s: 1.3 });

label('Harald Hardrada', 0.15, lineEnd(0));
label('Tostig', at('Tostig'), at('Tostig') + 2.2);
label('York', at('York'), at('York') + 2.2);
label('Stamford Bridge', at('Stamford'), at('Stamford') + 2.2);
label('King Harold', at('who', 2), at('who', 2) + 2.2);
label('Hastings', at('Hastings') - 1.6, DUR, { y: 0.24 });
emph('hostages', 'army', 'rider', 'dead', 'twenty-four');
