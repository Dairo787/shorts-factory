// "Ptolemy Took Alexander's Body" (Diodorus XVIII 26-36, Strabo 17.1.8, Pausanias 1.6.3; Suetonius Aug. 18, Cassius Dio 51.16).
// Ptolemy meets the gold-roofed funeral carriage in Syria and turns it to Egypt; Perdiccas brings the royal army and its elephants;
// Ptolemy holds the Fort of Camels; at the island opposite Memphis the river bottom washes away; Perdiccas's officers kill him;
// Ptolemy feeds the army and keeps Egypt and the body; in 30 BC Octavian crowns the body and will not look at the Ptolemies.
// Colours: Ptolemy red cloak and bronze; his men red-brown with bronze helmets. Perdiccas blue cloak, grey hair; his men blue-grey.
// Octavian white robe, red cloak. Nobody is ever shown hurt: the spear thrust is cut as the elephant turns, the tent is cut before.
const { THREE, at, lineStart, lineEnd, PI, rnd, clamp, smooth, lin, lerp, lam, basic, T, box, plane, cyl, ball, prism, group, each, set,
  hills, forest, scatter, person, walk, walkPose, SKIN, house, tent, horse, gallop, spear, shield, smokeColumn, fire, crowd, mapTable,
  shot, flash, sound, label, year, emph } = window.LP;

const L = (i) => lineStart(i), E = (i) => lineEnd(i);
const GOLD = lam({ color: 0xd8a83a, emissive: 0x3a2404 }), PURP = lam({ color: 0x6a2a7a, emissive: 0x140818 });

const PTOL = { shirt: 0xa8402a, trousers: 0x8a3a2a, armour: 0xb8904a, cape: 0xa82a24, belt: 0x4a3020, hair: 0x2a1a10, beard: true, skin: SKIN.tan, boots: 0x5a3a20 };
const PERD = { shirt: 0x3a4a6a, trousers: 0x3a4a6a, armour: 0x9a9a9a, cape: 0x2a4a8a, belt: 0x2a2a2a, hair: 0xb0aaa0, beard: true, boots: 0x3a3a3a };
const OCT = { robe: 0xf0ead8, trousers: 0xf0ead8, cape: 0xa82a2a, belt: 0xc8a040, hair: 0x5a3a20, boots: 0x6a4a2a };
const EGS = { shirt: 0x9a5a3a, trousers: 0x9a5a3a, hat: 'helmet', hatM: 0xb08a4a, belt: 0x3a2a1a, skin: SKIN.tan, hair: 0x2a1a10 };
const MAC = { shirt: 0x5a6a8a, trousers: 0x5a6a8a, hat: 'helmet', hatM: 0x9a9a9a, belt: 0x2a2a2a, hair: 0x4a3a2a };
const GEN = { robe: 0x7a6a4a, trousers: 0x7a6a4a, armour: 0xa89a7a, cape: 0x4a5a3a, hair: 0x3a2a1a, beard: true };

// ------------------------------------------------------------ models built here: elephant, crocodile, the funeral carriage
const ELE = lam(0x8a8480), ELE2 = lam(0x77716b), TUSK = lam(0xe8e0c8);
function elephant(parent) {   // faces local +x; .body rears (rotation.z), .legs swing (rotation.z)
  const g = group(parent), body = group(g), legs = [];
  box(body, 2.6, 1.5, 1.5, ELE, 0, 2.05, 0); box(body, 2.0, 0.25, 1.35, lam(0x8a2a24), 0.1, 2.9, 0);             // a plain red saddle cloth
  for (const [x, z] of [[-0.9, -0.45], [-0.9, 0.45], [0.9, -0.45], [0.9, 0.45]]) { const l = group(body, x, 1.4, z); cyl(l, 0.3, 0.32, 1.4, 6, ELE, 0, -0.7, 0); legs.push(l); }
  const head = group(body, 1.45, 2.4, 0);
  box(head, 0.9, 1.1, 1.1, ELE, 0.25, 0, 0);
  for (const s of [-1, 1]) { box(head, 0.1, 1.05, 0.8, ELE2, 0.0, -0.05, s * 0.78, 0, s * 0.3, 0); box(head, 0.06, 0.08, 0.08, lam(0x141010), 0.71, 0.2, s * 0.32);
    cyl(head, 0.04, 0.07, 0.6, 5, TUSK, 0.8, -0.55, s * 0.26, 0, 0, -0.9); }
  const trunk = group(head, 0.62, -0.25, 0); cyl(trunk, 0.15, 0.2, 0.7, 6, ELE, 0, -0.3, 0);
  const t2 = group(trunk, 0, -0.62, 0); cyl(t2, 0.1, 0.15, 0.75, 6, ELE, 0, -0.35, 0);
  box(body, 0.06, 0.7, 0.06, ELE2, -1.32, 1.9, 0, 0, 0, -0.3);
  const m = person({ shirt: 0xd8c8a0, trousers: 0xd8c8a0, hat: 'turban', hatM: 0xe8dcc0, skin: SKIN.brown, hair: 0x1a1410 });
  body.add(m.g); m.g.position.set(0.95, 2.0, 0); m.g.rotation.y = PI / 2; for (const l of m.legs) l.rotation.x = -0.6; m.legs[0].rotation.z = 0.7; m.legs[1].rotation.z = -0.7;
  return { g, body, legs, head, trunk, t2, mahout: m };
}
const stride = (e, t, on, f = 1.1) => e.legs.forEach((l, i) => { l.rotation.z = on ? 0.28 * Math.sin(t * 2 * PI * f + ((i === 0 || i === 3) ? 0 : PI)) : 0; });
function croc(parent) {   // only the back, eyes and snout show above the water
  const g = group(parent), m = lam(0x3e4c2a), d = lam(0x2a361c);
  box(g, 1.6, 0.3, 0.5, m, 0, 0, 0); box(g, 0.75, 0.2, 0.3, m, 1.15, -0.03, 0); box(g, 1.0, 0.18, 0.22, m, -1.25, -0.03, 0);
  for (let i = 0; i < 5; i++) box(g, 0.12, 0.08, 0.14, d, -0.6 + i * 0.3, 0.17, 0);
  for (const s of [-1, 1]) box(g, 0.1, 0.1, 0.1, lam(0xc8b040), 0.8, 0.16, s * 0.13);
  return g;
}
function carriage(parent) {   // faces local +x: a wheeled floor, four gold columns and a vault of gold over the coffin
  const g = group(parent), wd = lam({ map: T.plank, color: 0x8a5a34 }), wheels = [];
  box(g, 4.2, 0.35, 2.0, wd, 0, 1.0, 0); box(g, 4.3, 0.12, 2.1, GOLD, 0, 1.22, 0);
  for (const [x, z] of [[-1.4, -1.08], [-1.4, 1.08], [1.4, -1.08], [1.4, 1.08]]) { const w = group(g, x, 0.62, z);
    cyl(w, 0.62, 0.62, 0.12, 10, lam(0x5a3a20), 0, 0, 0, PI / 2); cyl(w, 0.15, 0.15, 0.16, 6, GOLD, 0, 0, 0, PI / 2);
    for (let i = 0; i < 3; i++) box(w, 0.06, 1.12, 0.05, lam(0x4a2e18), 0, 0, 0, 0, 0, i * PI / 3); wheels.push(w); }
  for (const [x, z] of [[-1.95, -0.92], [-1.95, 0.92], [1.95, -0.92], [1.95, 0.92]]) cyl(g, 0.09, 0.11, 2.1, 6, GOLD, x, 2.33, z);
  box(g, 4.3, 0.22, 2.1, GOLD, 0, 3.45, 0); prism(g, 2.3, 1.0, 4.4, GOLD, 0, 3.56, 0, PI / 2);
  const coffin = group(g, 0, 1.28, 0); box(coffin, 2.3, 0.5, 0.8, GOLD, 0, 0.25, 0); box(coffin, 2.4, 0.12, 0.92, PURP, 0, 0.56, 0);
  for (const s of [-1, 1]) box(coffin, 2.4, 0.36, 0.04, PURP, 0, 0.36, s * 0.46);
  box(g, 3.6, 0.1, 0.1, wd, 3.9, 0.9, 0);
  return { g, wheels, coffin };
}
function mules(parent, n = 4) {   // n pairs in front of the carriage (+x)
  return Array.from({ length: n * 2 }, (_, i) => { const h = horse(parent, [0x6a5a4a, 0x5a4a3c][i % 2], 0x2a1a10); h.g.scale.setScalar(0.72); h.g.position.set(6.3 + Math.floor(i / 2) * 1.5, 0, (i % 2 ? 0.55 : -0.55)); return h; });
}
const rider = (h, o) => { const p = person(o); h.g.add(p.g); p.g.position.set(0, 0.72, 0); p.g.rotation.y = PI / 2; for (const l of p.legs) l.rotation.x = -1.2; p.legs[0].rotation.z = 0.4; p.legs[1].rotation.z = -0.4; return p; };

// ============================================================ SET ROAD: the desert road in Syria (L01, L02, L06, L08)
const ROAD = set({ sky: 'day', fog: [40, 170], ground: 'sand' });
plane(ROAD, 400, 5, lam({ map: T.dirt }), 0, 0.01, 0, -PI / 2, 0, 100, 1.5);
hills(ROAD, { z: -95, colors: [0xc8a878, 0xb89868, 0xd4b488] }); hills(ROAD, { z: 105, colors: [0xc8a878, 0xb89868] });
forest(ROAD, scatter(10, -70, 70, -45, -14), 'palm'); forest(ROAD, scatter(6, -70, 70, 14, 45), 'palm');
const cv = group(ROAD); cv.rotation.y = PI; const CAR = carriage(cv), team = mules(cv);
const escort = Array.from({ length: 3 }, (_, i) => { const p = person(GEN); cv.add(p.g); p.g.position.set(-1 + (i % 3) * 1.8, 0, 1.9); p.g.rotation.y = PI / 2; spear(p.hands[1]); return p; });
const ptH = horse(ROAD, 0x7a5232), ptR = rider(ptH, PTOL);
const col = group(ROAD); crowd(col, EGS, { rows: 6, cols: 3, x: 0, z: 0, dx: 0.9, dz: 1.1, face: PI, t0: -1 });
const colSp = group(col); for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) cyl(colSp, 0.025, 0.025, 2.4, 4, lam(0x7a5a3a), (c - 1) * 0.9 + 0.3, 1.6, r * 1.1);
const cvx = (t) => t < L(5) ? lerp(10, 3.5, smooth(-0.5, L(1), t)) : t < L(7) ? lerp(6, 1, lin(L(5), L(7), t)) : 0;
each((t) => {
  const meet = t < L(5), mulesOnly = t >= L(5) && t < L(7), south = t >= L(7);
  if (meet) { cv.rotation.y = PI; cv.position.set(cvx(t), 0, 0); }
  else if (mulesOnly) { cv.rotation.y = PI; cv.position.set(cvx(t), 0, 0); }
  else { cv.rotation.y = PI / 2 * 3 + 0.0; cv.position.set(1.6, 0, lerp(-4, 4, lin(L(7), L(8), t))); }   // heading south (toward +z)
  const moving = meet ? t < L(1) : true;
  CAR.wheels.forEach((w) => { w.rotation.z = -t * (moving ? 1.6 : 0); });
  team.forEach((h, i) => gallop(h, t + i * 0.13, moving, 1.2));
  escort.forEach((p, i) => { p.g.visible = meet; walkPose(p, t + i * 0.2, moving, 1.2); });
  // Ptolemy and his column: ride in from the west to meet it, then ride beside it south
  const px = meet ? lerp(-9, -4.2, smooth(-0.5, L(1) + 0.5, t)) : 0;
  ptH.g.visible = ptR.g.visible = col.visible = !mulesOnly;
  if (meet) { ptH.g.position.set(px, 0, 1.2); ptH.g.rotation.y = 0; col.position.set(px - 2.0, 0, 1.2 + 0.9); col.rotation.y = -PI / 2; gallop(ptH, t, t < L(1) + 0.3, 1.6); }
  else { const z = lerp(-4, 4, lin(L(7), L(8), t)) + 1.0; ptH.g.position.set(-1.4, 0, z); ptH.g.rotation.y = -PI / 2; col.position.set(-2.0, 0, z - 2.2); col.rotation.y = PI; gallop(ptH, t, true, 1.3); }
});

// ============================================================ SET BAB: Babylon at dusk, the dead king on his bier (L03)
const BAB = set({ sky: 'dusk', fog: [30, 120], ground: 'dirt' });
for (let i = 0; i < 10; i++) for (const s of [-1, 1]) house(BAB, s * (7 + (i % 3) * 3.2), -4 - i * 3.4, { w: 3, d: 3, h: 2.6 + rnd() * 3, wall: 'sandstone', roof: 'flat' });
{ const tw = group(BAB, 0, 0, -26); for (let i = 0; i < 5; i++) box(tw, 12 - i * 2.2, 2.2, 12 - i * 2.2, lam({ map: T.sandstone }), 0, 1.1 + i * 2.2, 0); }   // a stepped temple tower behind
const bier = group(BAB, 0, 0, -1);
box(bier, 2.6, 0.9, 1.2, lam({ map: T.sandstone, color: 0xe0c8a0 }), 0, 0.45, 0); box(bier, 2.4, 0.3, 0.9, PURP, 0, 1.05, 0); box(bier, 0.35, 0.25, 0.4, PURP, 1.0, 1.3, 0);
for (const [x, z] of [[-1.4, -0.75], [-1.4, 0.75], [1.4, -0.75], [1.4, 0.75]]) cyl(bier, 0.07, 0.07, 2.8, 6, GOLD, x, 1.4, z);
box(bier, 3.0, 0.08, 1.7, lam({ color: 0x8a2a3a, emissive: 0x1a0808 }), 0, 2.82, 0);
for (const x of [-2.3, 2.3]) fire(BAB, x, 1.15, -1, 0.5), cyl(BAB, 0.18, 0.22, 1.1, 6, lam(0x5a4a3a), x, 0.55, -1);
const babPt = person(PTOL), babPd = person(PERD), babG = person(GEN); [babPt, babPd, babG].forEach((p) => BAB.add(p.g));
babPt.g.position.set(-1.0, 0, 0.9); babPt.g.rotation.y = PI * 0.85; babPd.g.position.set(1.0, 0, 0.9); babPd.g.rotation.y = -PI * 0.85; babG.g.position.set(-2.3, 0, -0.4); babG.g.rotation.y = PI / 2;
each((t) => { [babPt, babPd, babG].forEach((p) => { p.head.rotation.x = 0.35; }); const k = smooth(at('generals') - 0.2, at('generals') + 0.6, t); babPt.head.rotation.y = 0.5 * k; babPd.head.rotation.y = -0.5 * k; });

// ============================================================ MAP: the eastern Mediterranean (sea top left, Egypt bottom left, Babylon right)
const M = mapTable({ w: 6.4, h: 10.4 });
M.land([[-3.2, 0.25], [-1.7, 0.45], [-0.75, -0.25], [-0.35, -1.9], [0.05, -3.4], [-0.5, -5.2], [3.2, -5.2], [3.2, 5.2], [-3.2, 5.2]]);
const EGY = M.region([[-3.2, 0.25], [-1.7, 0.45], [-1.0, 0.8], [-0.9, 5.2], [-3.2, 5.2]], 0x9aa666);
const EMP = M.region([[-0.75, -0.25], [-0.35, -1.9], [0.05, -3.4], [-0.5, -5.2], [3.2, -5.2], [3.2, 5.2], [-0.9, 5.2], [-1.0, 0.8]], 0x9aa666);
M.tint(EGY, [[-1, 0x9aa666], [at('egypt', 1) - 0.1, 0xd8a83a], [at('rome') + 0.4, 0xa82a2a]]);
M.tint(EMP, [[-1, 0x9aa666], [at('regent', 1), 0x5a7ab8], [L(29) - 0.2, 0x9aa666]]);
M.line([[-2.25, 0.35], [-2.2, 1.6], [-2.05, 3.0], [-1.95, 5.1]], { color: 0x3b64a0, dashed: false, width: 0.07 });           // the Nile
M.line([[2.4, 1.4], [1.9, -0.4], [2.6, -2.4]], { color: 0x3b64a0, dashed: false, width: 0.05 });                           // the Euphrates
const ISL = M.region([[-2.35, 1.95], [-2.12, 1.85], [-2.05, 2.3], [-2.3, 2.4]], 0xd8c08a);
M.pin(2.1, 0.3, { t0: at('babylon', 1), until: L(3) + 1.0, color: 0xd8b040 });
M.line([[2.1, 0.3], [1.3, -1.4], [0.35, -1.75]], { t0: L(6), t1: at('syria') + 0.4, color: 0xfff6d0, until: L(7) });
M.line([[0.35, -1.75], [-0.45, -0.7], [-1.3, 0.55], [-2.05, 1.6]], { t0: at('south') - 0.1, t1: at('south') + 1.0, color: 0xd8a83a, arrow: true, width: 0.07, until: L(7) });
M.line([[0.6, -1.4], [-0.3, -0.3], [-1.45, 0.85]], { t0: L(8) + 0.2, t1: L(8) + 1.6, color: 0x2a4a8a, arrow: true, width: 0.09, until: L(9) });
M.pin(-2.15, 1.75, { t0: at('memphis') - 0.1, until: at('nile') - 0.2 });
M.pin(-2.55, 0.45, { t0: L(33) + 0.3, until: L(35), color: 0xd8b040 });                                                    // Alexandria
M.line([[-3.2, -3.4], [-2.9, -1.4], [-2.6, 0.35]], { t0: at('rome') - 0.1, t1: at('rome') + 0.9, color: 0xe8e2d0, arrow: true, width: 0.09, until: L(35) });
void ISL;

// ============================================================ SET CAMP (day) and CAMPN (night): Perdiccas's camp, the royal tent
function campBuild(S, night) {
  const tents = []; for (let i = 0; i < 18; i++) tents.push(tent(S, -18 + (i % 9) * 4.4 + rnd(), -8 - Math.floor(i / 9) * 6 - rnd() * 2, { color: i % 3 ? 0xd8c8a0 : 0x8a7a5a }));
  const roy = tent(S, 0, -2.5, { color: 0x4a5a8a }); roy.scale.setScalar(2.3);
  hills(S, { z: -90, colors: night ? [0x2a3048, 0x323a52] : [0xc8a878, 0xb89868] }); forest(S, scatter(10, -60, 60, -60, -30), 'palm');
  return { tents, roy };
}
const CAMP = set({ sky: 'day', fog: [35, 150], ground: 'sand' }); campBuild(CAMP, false);
const perd = person(PERD); CAMP.add(perd.g);
const ranks = group(CAMP); crowd(ranks, MAC, { rows: 4, cols: 12, x: 0, z: 0, face: 0, t0: -1 });
const rankSp = group(ranks); for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) cyl(rankSp, 0.025, 0.025, 2.4, 4, lam(0x7a5a3a), (c - 5.5) * 0.86 + 0.3 + (r % 2) * 0.2, 1.6, r * 0.95);
const campEle = [0, 1].map((i) => { const e = elephant(CAMP); e.g.position.set(i ? 7 : -7, 0, 3); e.g.rotation.y = PI / 2; return e; });
const ptCamp = person(PTOL); CAMP.add(ptCamp.g);
const porters = [0, 1, 2, 3].map(() => { const p = person({ ...EGS, hat: undefined }); CAMP.add(p.g); box(p.g, 0.6, 0.4, 0.4, lam({ map: T.canvas, color: 0xd8c08a }), 0, 2.15, 0); p.arms[0].rotation.x = p.arms[1].rotation.x = -2.9; return p; });
const sacks = group(CAMP, 2.6, 0, 3.4); for (let i = 0; i < 10; i++) box(sacks, 0.6, 0.4, 0.4, lam({ map: T.canvas, color: 0xd8c08a }), (i % 4) * 0.62 - 0.9, 0.2 + Math.floor(i / 4) * 0.4, (i % 2) * 0.3);
const greet = Array.from({ length: 8 }, () => { const p = person(MAC); CAMP.add(p.g); return p; });
each((t) => {
  const early = t < L(29);
  perd.g.visible = early; perd.g.position.set(0, 0, 0.6); perd.g.rotation.y = 0; walkPose(perd, t, false);
  const strike = smooth(at('strike') - 0.3, at('strike') + 0.2, t); perd.arms[1].rotation.x = -2.6 * strike * (t < L(10) + 0.3 ? 1 : 0); perd.head.rotation.y = t < at('strike') - 0.3 ? 0.5 * (1 - smooth(L(9), L(9) + 0.8, t)) : 0;
  const march = t >= L(10) - 0.1 && t < L(11); ranks.visible = early;
  ranks.position.set(0, 0, march ? lerp(4.5, -0.5, lin(L(10), L(11), t)) : 4.5); ranks.rotation.y = 0;
  campEle.forEach((e, i) => { e.g.visible = early; e.g.position.set(i ? 6.5 : -6.5, 0, march ? lerp(6, 1, lin(L(10), L(11), t)) : 6); stride(e, t + i * 0.4, march); });
  const day2 = t >= L(30) - 0.05; ptCamp.g.visible = day2; sacks.visible = day2;
  if (day2) { walk(ptCamp, [-5, 6], [-1.2, 2.4], L(30), L(30) + 2.2, t, { face: PI });
    const turn = smooth(at('pass') - 0.3, at('pass') + 0.6, t); if (t > L(30) + 2.2) ptCamp.g.rotation.y = PI - turn * PI * 0.8; if (turn > 0.2) walk(ptCamp, [-1.2, 2.4], [-3.4, 6.5], at('pass') + 0.2, at('pass') + 2.6, t); }
  porters.forEach((p, i) => { p.g.visible = day2 && t < L(31); walk(p, [-6 - i * 1.1, 7 + (i % 2)], [1.6 + (i % 2) * 0.9, 3.0 + i * 0.2], L(30) + 0.2 + i * 0.2, at('grain') + 0.3, t); });
  greet.forEach((p, i) => { p.g.visible = day2; p.g.position.set(-0.8 + (i % 4) * 1.0, 0, -0.6 - Math.floor(i / 4) * 1.0); p.g.rotation.y = 0.1;
    const acc = smooth(L(31) - 0.2, L(31) + 0.6, t) * (1 - smooth(at('pass'), at('pass') + 0.8, t)); p.arms[0].rotation.x = p.arms[1].rotation.x = -1.5 * acc; walkPose(p, t, false); if (!acc) { p.arms[0].rotation.x = p.arms[1].rotation.x = 0; } });
});
const CAMPN = set({ sky: 'night', fog: [20, 90], ground: 'sand', light: 1.2 }); const CN = campBuild(CAMPN, true);
campfire(CAMPN, 3.2, 3.2); campfire(CAMPN, -3.6, 4.0);
function campfire(S, x, z) { const g = group(S, x, 0, z); for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; cyl(g, 0.06, 0.06, 0.7, 5, lam(0x5a3e26), Math.cos(a) * 0.15, 0.08, Math.sin(a) * 0.15, 0, -a, PI / 2 - 0.3); } fire(g, 0, 0.05, 0, 1); return g; }
const angry = Array.from({ length: 9 }, () => { const p = person(MAC); CAMPN.add(p.g); return p; });
const offs = [0, 1, 2].map(() => { const p = person({ ...MAC, cape: 0x3a3a4a, armour: 0x8a8a8a }); CAMPN.add(p.g); return p; });
const flapN = box(CN.roy, 0.34, 0.7, 0.04, lam(0x1a1a22), 0, 0.35, 0.67, 0.35);
each((t) => {
  angry.forEach((p, i) => { p.g.position.set(-2.4 + (i % 5) * 1.2, 0, 5.2 + Math.floor(i / 5) * 1.1); p.g.rotation.y = PI; const k = Math.abs(Math.sin(t * 3 + i * 1.3)); p.arms[1].rotation.x = -2.6 - 0.3 * k; p.arms[0].rotation.x = i % 2 ? -0.3 : -2.4; });
  offs.forEach((p, i) => { const tt = L(29) + i * 0.35; walk(p, [-0.9 + i * 0.9, 4.5], [0, 0.6], tt, tt + 1.8, t); p.g.visible = t < tt + 1.75; });
  flapN.rotation.x = 0.35 - 0.3 * Math.sin(clamp((t - L(29) - 2.1) / 0.8, 0, 1) * PI);
});

// ============================================================ SET FORT: the Fort of Camels by the river at dusk (L12-L17)
const FORT = set({ sky: 'dusk', fog: [30, 140], ground: 'sand' });
plane(FORT, 400, 24, lam({ map: T.water, color: 0xb8c8cc }), 0, 0.02, -22, -PI / 2, 0, 80, 5);
forest(FORT, scatter(16, -60, 60, -45, -36), 'palm'); hills(FORT, { z: -100, colors: [0xa08060, 0x907052] });
const STK = lam({ map: T.logs, color: 0xc0a080 }), front = [];
const stakeLine = (ax, az, bx, bz, keep) => { const Ln = Math.hypot(bx - ax, bz - az), n = Math.round(Ln / 0.36); for (let i = 0; i <= n; i++) { const k = i / n, g = group(FORT, lerp(ax, bx, k), 0, lerp(az, bz, k));
  cyl(g, 0.17, 0.17, 2.4, 5, STK, 0, 1.2, 0); cyl(g, 0, 0.17, 0.4, 5, STK, 0, 2.6, 0); if (keep) front.push({ g, x: g.position.x }); } };
stakeLine(-6, -5, 6, -5); stakeLine(-6, -5, -6, 5); stakeLine(6, -5, 6, 5); stakeLine(-6, 5, 6, 5, true);
box(FORT, 11.6, 0.15, 1.3, lam({ map: T.plank, color: 0x9a7048 }), 0, 1.55, 4.1);                                   // the wall-walk behind the front stakes
for (const x of [-4.5, 4.5]) for (const z of [3.6, 4.6]) box(FORT, 0.15, 1.55, 0.15, lam(0x6a4a2c), x, 0.78, z);
tent(FORT, -2.5, -1.5, { color: 0xb8a070 }); tent(FORT, 2.2, -2.2, { color: 0xb8a070 });
const ptF = person(PTOL); FORT.add(ptF.g); const ptSpear = spear(ptF.hands[1]); ptSpear.rotation.x = PI / 2 - 0.25;
const garr = Array.from({ length: 6 }, (_, i) => { const p = person(EGS); FORT.add(p.g); spear(p.hands[1]); shield(p.hands[0], 0xa8402a).position.set(0.08, 0.1, 0.1); p.g.position.set(0.1 + i * 1.08, 1.62, 4.0); p.g.rotation.y = 0; return p; });
const fEle = [0, 1, 2].map((i) => { const e = elephant(FORT); return e; });
const runners = [0, 1, 2].map(() => { const p = person(EGS); FORT.add(p.g); spear(p.hands[1]); return p; });
const attackers = group(FORT); crowd(attackers, MAC, { rows: 3, cols: 14, x: 0, z: 0, face: PI, t0: -1 });
const atSp = group(attackers); for (let r = 0; r < 3; r++) for (let c = 0; c < 14; c++) cyl(atSp, 0.025, 0.025, 2.4, 4, lam(0x7a5a3a), (c - 6.5) * 0.86 + 0.3 + (r % 2) * 0.2, 1.6, r * 0.95);
const TEAR = at('tearing'), BLIND = at('blinded');
each((t) => {
  // elephants: walk up to the front wall, push, the lead one rears and turns on "blinded", all pull back on L17
  fEle.forEach((e, i) => { const x0 = [-1.6, -4.8, 4.6][i];
    let z = lerp(22, 7.3, smooth(L(12) - 0.3, L(14), t)), ry = PI / 2; e.body.rotation.z = 0;
    if (t > L(14)) z = 7.3 - 0.35 * Math.max(0, Math.sin((t - L(14)) * 3 + i));
    if (i === 0) { const r = smooth(BLIND + 0.15, BLIND + 0.5, t) * (1 - smooth(BLIND + 1.0, BLIND + 1.6, t)); e.body.rotation.z = 0.32 * r;
      const tn = smooth(BLIND + 0.9, BLIND + 2.4, t); ry = PI / 2 + tn * PI * 0.8; if (tn > 0) z = 7.3 + 3 * tn; }
    const back = smooth(L(17), L(18), t); if (back > 0) { ry = lerp(ry, -PI / 2, Math.min(1, back * 1.5)); z = Math.max(z, 7.3 + back * 12); }
    e.g.position.set(x0, 0, z); e.g.rotation.y = ry; stride(e, t + i * 0.3, (t < L(14)) || back > 0 && back < 1);
    e.trunk.rotation.z = t > L(14) && t < BLIND + 0.2 ? 0.6 + 0.3 * Math.sin(t * 4 + i) : 0.15; });
  front.forEach((s) => { const near = s.x > -3.2 && s.x < 0.2; const k = near ? smooth(TEAR + 0.2 + (s.x + 3) * 0.12, TEAR + 0.9 + (s.x + 3) * 0.12, t) : 0; s.g.rotation.x = 0.55 * k; });
  attackers.position.set(-1.0, 0, t < L(17) ? lerp(30, 14, smooth(L(12) - 0.3, L(14) + 1, t)) : lerp(14, 28, smooth(L(17), L(18) + 0.5, t)));
  // Ptolemy on the wall-walk
  ptF.g.visible = t >= L(13) - 0.1; walk(ptF, [-6.6, 4.25], [-1.6, 4.25], L(13) - 0.1, E(13) + 0.2, t, { y: 1.62, face: 0 });
  runners.forEach((p, i) => { p.g.visible = ptF.g.visible && t < L(15) - 0.05; walk(p, [-7.6 - i * 1.0, 4.25], [-2.9 - i * 1.0, 4.25], L(13), E(13) + 0.5, t, { y: 1.62, face: 0 }); });
  if (t < E(13) + 0.2) return;
  const th = smooth(BLIND - 0.35, BLIND - 0.05, t) * (1 - smooth(BLIND + 0.3, BLIND + 0.9, t));
  ptF.arms[1].rotation.x = lerp(0.35, -0.55, th); ptF.arms[0].rotation.x = lerp(-0.2, -0.9, th); ptF.g.rotation.x = 0.12 * th;
  garr.forEach((p, i) => { p.arms[1].rotation.x = -0.2; p.head.rotation.y = 0.2 * Math.sin(i); });
});

// ============================================================ SET NILE: the river, the island opposite Memphis, Ptolemy's far bank (L18-L27)
const NILE = set({ sky: 'day', fog: [45, 190], ground: 'water' });
box(NILE, 300, 0.6, 30, lam({ map: T.sand }), 0, -0.22, 22);                                    // Perdiccas's bank (near, +z)
box(NILE, 60, 0.6, 7, lam({ map: T.sand }), 0, -0.22, -5.5);                                     // the island
box(NILE, 300, 0.6, 30, lam({ map: T.sand }), 0, -0.22, -36);                                    // Ptolemy's bank (far, -z), Memphis behind
forest(NILE, scatter(12, -28, 28, -7.5, -3.8), 'palm'); forest(NILE, scatter(26, -90, 90, -48, -24), 'palm'); forest(NILE, scatter(14, -80, 80, 26, 40), 'palm');
for (let i = 0; i < 16; i++) house(NILE, -26 + i * 3.6 + rnd(), -30 - rnd() * 6, { w: 3, d: 3, h: 2.4 + rnd() * 2.6, wall: 'sandstone', roof: 'flat' });
hills(NILE, { z: -110, colors: [0xc8a878, 0xb89868] });
const nEle = [0, 1, 2, 3].map((i) => { const e = elephant(NILE); e.g.position.set(-7.5, -0.95, 4.2 - i * 2.6); e.g.rotation.y = PI / 2; return e; });
const DEEP = at('deeper'), BACK = at('back');
const wade = Array.from({ length: 16 }, (_, i) => { const p = person(MAC); NILE.add(p.g); shield(p.hands[0], 0x5a6a8a).position.set(0.08, 0.15, 0.1); return { p, i, x: -4.5 + (i % 8) * 1.25 + (i > 7 ? 0.6 : 0), first: i < 8 }; });
const perdN = person(PERD); NILE.add(perdN.g);
const sandPuffs = Array.from({ length: 30 }, (_, i) => ({ m: ball(NILE, 1, basic({ color: 0x9a7a4a, transparent: true, opacity: 0.55, depthWrite: false }), 0, 0, 0), x: -5 + (i % 10) * 1.1, z: 2.6 - Math.floor(i / 10) * 1.3, ph: rnd() }));
const floats = Array.from({ length: 12 }, (_, i) => { const g = group(NILE); cyl(g, 0.38, 0.38, 0.06, 10, lam(0x5a6a8a), 0, 0, 0); return { g, x: -3 + rnd() * 12, z: -1.5 + rnd() * 4, v: 0.25 + rnd() * 0.2 }; });
const crocs = [0, 1, 2].map((i) => { const g = croc(NILE); return { g, x: -2.5 - i * 2.4, z: 1.6 - i * 1.1 }; });
// Ptolemy's bank: pyres, smoke, jars of bones handed to riders
// the near bank after the crossing: shields and spears left lying on the sand, nobody there
const left = group(NILE); for (let i = 0; i < 16; i++) { const x = -6 + (i % 8) * 1.5 + rnd() * 0.5, z = 7.6 + Math.floor(i / 8) * 1.3 + rnd() * 0.4; cyl(left, 0.38, 0.38, 0.06, 10, lam(0x5a6a8a), x, 0.12, z, 0.08 * (rnd() - 0.5), 0, 0.08 * (rnd() - 0.5)); box(left, 0.04, 0.04, 2.2, lam(0x7a5a3a), x + 0.5, 0.11, z - 0.3, 0, rnd() * 0.6 - 0.3, 0); }
each((t) => { left.visible = t >= L(25) - 0.05; });
const ptN = person(PTOL); NILE.add(ptN.g);
const pyres = [0, 1, 2].map((i) => { const g = group(NILE, 26 + i * 3.4, 0.08, -24.5); for (let k = 0; k < 4; k++) box(g, 1.6, 0.18, 0.2, lam(0x5a3e26), 0, 0.1 + k * 0.2, (k % 2 ? 0.4 : -0.4), 0, k % 2 ? 0 : PI / 2, 0); fire(g, 0, 0.8, 0, 1.1, { t0: L(27) - 0.3, t1: L(28) }); smokeColumn(NILE, 26 + i * 3.4, 1.8, -24.5, { t0: L(27) - 0.2, t1: L(28), size: 1.3, h: 7, color: 0x9a948a }); return g; });
const jarM = lam({ color: 0xb8704a });
const carriers = [0, 1].map(() => { const p = person(EGS); NILE.add(p.g); const j = group(p.hands[1]); cyl(j, 0.13, 0.1, 0.3, 8, jarM, 0, -0.1, 0.1); return p; });
const msgH = [0, 1].map((i) => { const h = horse(NILE, i ? 0x8a6a4a : 0x5a3a24); const r = rider(h, EGS); return h; });
each((t) => {
  const depth = (k) => k;   // feet height below the water
  wade.forEach(({ p, i, x, first }) => {
    p.g.visible = t >= L(19) - 0.1 && t < L(24); if (!p.g.visible) return;
    let z, y, ry = PI, on = false;
    const deepen = smooth(L(21) + 0.3, DEEP + 0.4, t);
    if (first) {   // the first eight cross early and reach the island
      const k = smooth(L(19) - 0.5, at('made') + 0.3, t); z = lerp(5.5, -2.4, k) - (i % 3) * 0.3; on = k > 0 && k < 1;
      y = z < -1.9 ? 0.08 : -lerp(0.0, 0.9, clamp((5.5 - z) / 2, 0, 1));
      if (t >= BACK - 0.2) { const b = smooth(BACK - 0.1, L(24), t); z = lerp(-2.4, 0.6, b) - (i % 3) * 0.3; y = z < -1.9 ? 0.08 : -1.25 - 0.3 * deepen; ry = 0; on = b < 1; }
    } else {       // the next eight are mid-river when the bottom goes
      const k = smooth(L(20), L(21) + 1.5, t); z = lerp(6.0, 1.6, k) - (i % 3) * 0.4; on = k > 0 && k < 1;
      y = -lerp(0.0, 0.85, clamp((6 - z) / 2, 0, 1)) - 0.55 * deepen;
    }
    // swept away: heads only, drifting downstream (+x)
    const sw = smooth(L(24), L(25) - 0.3, t); if (sw > 0) { x += sw * (3 + (i % 4)); y = Math.min(y, -1.5 - 0.15 * Math.sin(t * 3 + i)); }
    p.g.position.set(x + (sw > 0 ? sw * (3 + (i % 4)) : 0), y, z); p.g.rotation.y = ry; walkPose(p, t + i * 0.17, on, 1.0);
    if (sw > 0) { p.arms[0].rotation.x = -2.8 + 0.4 * Math.sin(t * 5 + i); p.arms[1].rotation.x = -2.6 + 0.4 * Math.cos(t * 5 + i); }
  });
  nEle.forEach((e, i) => { e.g.visible = t < L(25); e.g.position.y = -0.95 - 0.35 * smooth(L(21) + 0.3, DEEP + 0.4, t); e.trunk.rotation.z = 0.25 + 0.1 * Math.sin(t * 1.5 + i); });
  perdN.g.visible = t >= L(23) - 0.1 && t < L(24); perdN.g.position.set(1.0, 0.08, 8.4); perdN.g.rotation.y = PI; perdN.arms[1].rotation.x = -2.6 + 0.6 * Math.sin(t * 6); perdN.arms[0].rotation.x = -1.2;
  sandPuffs.forEach((s) => { const on = t >= L(21) - 0.1 && t < L(23) + 1.5; s.m.visible = on; if (!on) return; const k = ((t - L(21)) * 0.35 + s.ph) % 1; s.m.position.set(s.x + k * 3.5, 0.03, s.z); s.m.scale.set(0.35 + k * 0.9, 0.04, 0.3 + k * 0.6); s.m.material.opacity = 0.6 * (1 - k); });
  floats.forEach((f) => { f.g.visible = t >= L(24) - 0.05 && t < L(27); f.g.position.set(f.x + (t - L(24)) * f.v, 0.04 + 0.02 * Math.sin(t * 2 + f.x), f.z); f.g.rotation.z = 0.1 * Math.sin(t + f.z); });
  crocs.forEach((c, i) => { c.g.visible = t >= L(26) - 0.05 && t < L(27); c.g.position.set(c.x + (t - L(26)) * 0.9, -0.07, c.z); c.g.rotation.y = 0.15 * Math.sin(t * 0.7 + i); });
  ptN.g.visible = t >= L(27) - 0.1 && t < L(28); ptN.g.position.set(29.4, 0.08, -21.6); ptN.g.rotation.y = PI * 0.9;
  carriers.forEach((p, i) => { p.g.visible = ptN.g.visible; walk(p, [31.5 + i * 0.9, -22.5], [34.2 + i * 0.9, -20.4], at('bones') - 0.3, at('bones') + 1.6, t); p.arms[1].rotation.x = -0.8; });
  msgH.forEach((h, i) => { h.g.visible = ptN.g.visible; h.g.position.set(35.6 + i * 1.8, 0.08, -22.6 - i * 0.4); h.g.rotation.y = PI * 0.75; gallop(h, t, false); });
});

// ============================================================ SET TOMB: a stone room in Alexandria (L32, L35-L37)
const TOMB = set({ sky: false, bg: 0x1a120c, fog: [10, 34], ground: false, light: 0.95 });
plane(TOMB, 24, 24, lam({ map: T.stone, color: 0xb0a490 }), 0, 0, 0, -PI / 2, 0, 8, 8);
box(TOMB, 14, 7, 0.4, lam({ map: T.stone, color: 0xc8b898 }), 0, 3.5, -4.5); for (const s of [-1, 1]) box(TOMB, 0.4, 7, 14, lam({ map: T.stone, color: 0xc0b090 }), s * 6.2, 3.5, 0);
box(TOMB, 5.4, 7, 0.4, lam({ map: T.stone, color: 0xc0b090 }), -3.5, 3.5, 7.5); box(TOMB, 5.4, 7, 0.4, lam({ map: T.stone, color: 0xc0b090 }), 4.7, 3.5, 7.5); box(TOMB, 2.0, 3.8, 0.4, lam({ map: T.stone, color: 0xc0b090 }), 0.6, 5.1, 7.5);
box(TOMB, 1.8, 3.2, 0.1, lam({ color: 0xf0d8a0, emissive: 0x6a5030 }), 0.6, 1.6, 7.8);   // daylight in the doorway
for (const x of [-3.8, 3.8]) cyl(TOMB, 0.35, 0.4, 7, 8, lam({ map: T.marble }), x, 3.5, -3.6);
box(TOMB, 14, 0.5, 14, lam({ map: T.stone, color: 0x8a7e6a }), 0, 6.8, 0);
const plat = box(TOMB, 3.4, 0.6, 1.8, lam({ map: T.marble, color: 0xe0d8c8 }), 0, 0.3, -1.2);
for (const x of [-2.6, 2.6]) { const st = group(TOMB, x, 0, 0.4); cyl(st, 0.16, 0.2, 1.2, 6, lam(0x6a5a4a), 0, 0.6, 0); fire(st, 0, 1.22, 0, 0.45); }
const goldCoffin = group(TOMB, 0, 0.6, -1.2); box(goldCoffin, 2.3, 0.5, 0.8, GOLD, 0, 0.25, 0); box(goldCoffin, 2.4, 0.12, 0.92, PURP, 0, 0.56, 0);
const glass = group(TOMB, 0, 0.6, -1.2);
box(glass, 2.2, 0.32, 0.6, lam({ color: 0xc8a050, emissive: 0x201406 }), 0, 0.2, 0); ball(glass, 0.2, lam({ color: 0xc8a050, emissive: 0x201406 }), 1.0, 0.36, 0);   // the wrapped body
box(glass, 2.5, 0.75, 0.9, new THREE.MeshLambertMaterial({ color: 0xd8f0f4, transparent: true, opacity: 0.38, flatShading: true, depthWrite: false }), 0, 0.38, 0);
for (const [x, z] of [[-1.25, -0.45], [-1.25, 0.45], [1.25, -0.45], [1.25, 0.45]]) box(glass, 0.05, 0.78, 0.05, lam(0xd8c890), x, 0.39, z);
const crown = group(TOMB); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI; box(crown, 0.1, 0.04, 0.06, GOLD, Math.cos(a) * 0.17, 0, Math.sin(a) * 0.17, 0, -a, 0); box(crown, 0.07, 0.06, 0.02, lam({ color: 0x8ab83a, emissive: 0x102004 }), Math.cos(a) * 0.17, 0.04, Math.sin(a) * 0.17, 0.4, -a + PI / 2, 0); }
const flowers = Array.from({ length: 14 }, (_, i) => ({ m: ball(TOMB, 0.06, lam({ color: [0xd8403a, 0xe8d040, 0xe8e0e0][i % 3], emissive: 0x200808 }), 0, 0, 0), x: -0.9 + (i % 7) * 0.3, z: -1.4 + Math.floor(i / 7) * 0.35, d: i * 0.06 }));
const ptCoffins = [0, 1, 2, 3].map((i) => { const g = group(TOMB, 4.6, 0, -2.6 + i * 1.6); box(g, 1.0, 0.7, 1.3, lam({ map: T.stone, color: 0x9a9080 }), 0, 0.35, 0); box(g, 1.1, 0.12, 1.4, lam({ map: T.stone, color: 0x8a8070 }), 0, 0.76, 0); return g; });
const ptT = person(PTOL), oct = person(OCT), guide = person({ robe: 0x5a7a7a, trousers: 0x5a7a7a, belt: 0xc8a040, hair: 0x2a1a10, skin: SKIN.tan });
[ptT, oct, guide].forEach((p) => TOMB.add(p.g));
const CROWN = at('crown'), PTOLS = at('ptolemies'), KING = at('king');
each((t) => {
  const late = t >= L(34); goldCoffin.visible = !late; glass.visible = late; ptCoffins.forEach((g) => { g.visible = late; }); crown.visible = false;
  ptT.g.visible = !late; ptT.g.position.set(0.2, 0, 1.0); ptT.g.rotation.y = PI; ptT.head.rotation.x = 0.25;
  oct.g.visible = guide.g.visible = late;
  if (late) {
    walk(oct, [0.6, 6], [0.3, 0.15], L(35) - 0.1, L(35) + 2.3, t, { face: PI });
    const look = smooth(PTOLS - 0.2, PTOLS + 0.5, t) * (1 - smooth(KING - 0.5, KING + 0.1, t));
    if (t > L(35) + 2.3) { oct.g.rotation.y = PI + look * 1.4; oct.head.rotation.y = look * 0.3; }
    const lay = smooth(CROWN - 0.5, CROWN + 0.2, t) * (1 - smooth(CROWN + 0.8, CROWN + 1.3, t));
    oct.arms[0].rotation.x = oct.arms[1].rotation.x = -1.2 * lay;
    const placed = t > CROWN + 0.15; crown.position.set(placed ? 0.1 : 0.3, placed ? 1.38 : 1.1, placed ? -1.15 : -0.4); crown.visible = t > L(36) - 0.1;
    guide.g.position.set(3.0, 0, 0.6); guide.g.rotation.y = -PI / 2 + 0.4; guide.arms[1].rotation.x = -1.3 * smooth(PTOLS - 0.6, PTOLS, t);
  }
  flowers.forEach((f) => { const k = lin(at('flowers') - 0.2 + f.d, at('flowers') + 0.4 + f.d, t); f.m.visible = late && k > 0; f.m.position.set(f.x, lerp(2.2, 1.38, k), f.z); });
});

// ============================================================ shots (cut on the key noun; no angle twice in a row)
shot(0, ROAD, [[-2.5, 2.2, 5.5], [-8, 1.6, 1.2]], [[-2.8, 2.1, 5.0], [-6.5, 1.6, 1.2]]);                                          // Ptolemy rides out, his column behind
shot(at('carriage') - 0.15, ROAD, [[0.2, 2.3, 6.4], [6.5, 1.8, -0.4]], [[0.8, 2.2, 5.6], [5.0, 1.8, -0.2]]);                   // the carriage comes on, the mules, gold roof
shot(L(1), ROAD, [[3.5, 2.7, 6.0], [3.5, 2.4, 0]], [[3.5, 2.6, 5.3], [3.5, 2.4, 0]], { ease: 'out' });                         // under the gold vault: the purple-draped coffin
shot(at('alexander') - 0.1, ROAD, [[8.5, 5.5, 7.5], [3.5, 3.0, 0]], [[7.6, 5.0, 6.6], [3.5, 2.8, 0]]);                           // the vault from above, front three-quarter
shot(L(2), BAB, [[0, 2.6, 6.6], [0, 1.3, -1]], [[0, 2.3, 5.4], [0, 1.3, -1]]);                                                 // Babylon: the dead king on his bier
shot(at('generals') - 0.1, BAB, [[0.9, 2.7, -4.0], [0, 1.5, 0.8]], [[0.7, 2.6, -3.6], [0, 1.5, 0.8]]);                   // the generals over him
shot(L(3), M.set, [[0.4, 10.5, 0.6], [0.4, 0, 0.6]], [[0.0, 9.5, 0.8], [0.0, 0, 0.8]], { up: 'map' });                       // Egypt turns gold
shot(L(4), CAMP, [[1.8, 1.9, 4.6], [0, 1.5, 0.4]], [[1.4, 1.85, 3.9], [0, 1.55, 0.4]], { ease: 'out' });                        // Perdiccas, the regent, before the royal tent
shot(at('half-brother') - 0.2, CAMP, [[-9, 4.2, 12], [0, 1.2, 4]], [[-7.6, 3.8, 10.6], [0, 1.2, 4]]);                                 // his ranks and elephants
shot(L(5), ROAD, [[4, 9, 10], [4, 0.5, 0]], [[0, 8.5, 9], [0, 0.5, 0]], { ease: 'linear' });                                                     // the long mule team, from above
shot(at('west') - 0.2, ROAD, [[-4, 1.5, 6.5], [-4, 1.2, 0]], [[-5.5, 1.5, 6.3], [-5.5, 1.2, 0]], { ease: 'linear' });                                    // low beside the mules
shot(L(6), M.set, [[0.2, 9.5, -0.6], [0.2, 0, -0.6]], [[-0.2, 8.8, -0.2], [-0.2, 0, -0.2]], { up: 'map', ease: 'inout' });        // the route bends south to Egypt
shot(L(7), ROAD, [[-3.5, 2.6, 9.5], [0, 1.6, 0]], [[-3.2, 2.4, 8.8], [0, 1.6, 1.5]]);                                             // Ptolemy beside the carriage, heading south
const zR = (t) => lerp(-4, 4, lin(L(7), L(8), t)) + 1.0;
shot(at('greed') - 0.15, ROAD, [[-3.2, 2.7, zR(at('greed')) + 3.0], [-1.4, 2.3, zR(at('greed'))]], [[-3.0, 2.7, zR(L(8)) + 3.0], [-1.4, 2.3, zR(L(8))]], { ease: 'linear' });     // Ptolemy close, riding
shot(L(8), M.set, [[-0.3, 8.5, -0.2], [-0.3, 0, -0.2]], [[-0.5, 7.8, 0.1], [-0.5, 0, 0.1]], { up: 'map' });                     // a blue arrow toward Egypt
shot(L(9), CAMP, [[-0.6, 1.75, 2.0], [0, 1.65, 0.6]], [[-0.45, 1.75, 1.7], [0, 1.7, 0.6]], { ease: 'out' });                    // Perdiccas close: he decides
shot(L(10), CAMP, [[16, 4.5, 14], [0, 1.4, 2]], [[14.5, 4.2, 12.5], [0, 1.4, 1.5]]);                                               // the army marches out with its elephants
shot(at('elephants', 1) - 0.1, CAMP, [[11.5, 2.8, -3.8], [6.5, 2.4, 1.0]], [[11.0, 2.8, -3.2], [6.5, 2.4, 1.0]], { ease: 'out' });  // an elephant close
shot(L(11), FORT, [[-9, 3.6, 14], [-1, 2.6, 4.2]], [[-8.2, 3.4, 13], [-1, 2.6, 4.2]]);                                         // Ptolemy's men on the palisade
shot(L(12), FORT, [[-1, 9.5, 34], [-1, 1.5, 10]], [[-1, 8.5, 31], [-1, 1.5, 8]]);                                                    // elephants come on toward the fort
shot(at('camels') - 0.2, FORT, [[12, 5, 16], [-1, 1.5, 6]], [[11, 4.7, 15], [-1, 1.5, 6]]);                                          // the Fort of Camels, the river behind
shot(L(13), FORT, [[0.6, 2.8, 1.2], [-4.2, 2.6, 4.25]], [[0.2, 2.75, 1.6], [-3.0, 2.6, 4.25]]);                                     // Ptolemy and his men run along the wall-walk
shot(L(14), FORT, [[3.0, 2.0, 5.6], [-1.6, 1.8, 5.8]], [[2.7, 2.0, 5.5], [-1.6, 1.8, 5.8]], { ease: 'out' });                    // an elephant pushes the stakes over
shot(L(15), FORT, [[1.2, 3.9, 6.2], [-1.6, 3.2, 4.25]], [[1.0, 3.85, 5.9], [-1.6, 3.2, 4.25]], { ease: 'out' });            // Ptolemy on top with a long spear
shot(L(16), FORT, [[-5.6, 4.4, 2.2], [-1.5, 2.9, 5.6]], [[-5.4, 4.35, 2.4], [-1.5, 2.9, 5.6]]);                                  // the thrust; the leading elephant rears
shot(BLIND + 0.9, FORT, [[4.5, 3.8, 16], [-1, 2, 8]], [[4.0, 3.6, 15], [-1, 2, 8.5]]);                                            // it turns away
shot(L(17), FORT, [[-7, 8, 2], [0, 1, 12]], [[-6, 7.5, 3], [0, 1, 14]]);                                                         // the attack pulls back, from behind the wall
shot(L(18), M.set, [[-1.9, 4.2, 2.8], [-2.1, 0, 1.9]], [[-2.0, 3.6, 2.5], [-2.1, 0, 1.9]], { up: 'map' });                      // Memphis, the island
shot(at('nile') - 0.15, NILE, [[10, 9, 18], [-1, 0, -2]], [[8, 8, 16], [-1, 0, -2.5]]);                                          // the river, the island, Memphis
shot(L(19), NILE, [[-13, 3.4, -6], [-7.5, 1.3, 1.5]], [[-12.4, 3.3, -5.4], [-7.5, 1.3, 1.5]]);                                             // elephants in the river
shot(L(20), NILE, [[2.6, 2.6, 5.5], [-0.5, 0.6, -2.4]], [[2.2, 2.4, 4.6], [-0.5, 0.6, -2.4]]);                                   // the first men reach the island
shot(L(21), NILE, [[1.5, 1.6, 6.0], [1.0, 0.0, 2.0]], [[2.2, 1.4, 5.5], [1.8, 0.0, 2.0]], { ease: 'out' });                       // at the waterline: sand clouds drift away
shot(L(22), NILE, [[-1.2, 1.4, 5.8], [0.6, 0.6, 1.6]], [[-1.0, 1.25, 5.2], [0.6, 0.5, 1.6]], { ease: 'out' });                     // the water climbs up their chests
shot(L(23), NILE, [[2.6, 1.85, 5.6], [1.0, 1.7, 8.4]], [[2.3, 1.8, 5.9], [1.0, 1.7, 8.4]], { ease: 'out' });                    // Perdiccas waves them back
shot(at('island', 2) - 0.1, NILE, [[0, 4.5, 9], [0, 0, -1]], [[0.5, 4.2, 8], [0, 0, -1]]);                                         // they come back off the island
shot(L(24), NILE, [[6.5, 1.3, 4.5], [3, 0, 0.5]], [[7.0, 1.2, 4.0], [4.5, 0, 0.5]]);                                             // swept downstream
shot(L(25), NILE, [[-1.0, 1.0, 11.5], [0.5, 0.3, 6.0]], [[-1.0, 2.6, 13.0], [0.5, 0.2, 4.0]], { ease: 'inout' });   // the near bank: shields and spears left on the sand, the empty river beyond                                 // the empty river, floating shields
shot(L(26), NILE, [[-5.5, 1.1, 4.5], [-2.5, 0, 0.8]], [[-4.8, 1.0, 4.3], [-1.5, 0, 0.6]]);                                          // crocodile backs among the shields
shot(L(27), NILE, [[24.0, 2.3, -16.0], [28.5, 1.4, -22.5]], [[24.6, 2.2, -16.6], [28.8, 1.4, -22.5]]);                              // Ptolemy's bank: the pyres
shot(at('bones') - 0.15, NILE, [[33.0, 1.9, -15.5], [34.8, 1.3, -21.2]], [[33.3, 1.85, -15.9], [34.8, 1.3, -21.2]], { ease: 'out' });   // the jars carried to the riders
shot(L(28), CAMPN, [[1.5, 2.2, 1.6], [0, 1.8, 5.6]], [[1.2, 2.1, 1.9], [0, 1.8, 5.6]]);                                             // night: the camp turns on him
shot(L(29), CAMPN, [[5.5, 2.4, 6], [0, 1.3, 1.5]], [[4.8, 2.2, 5.2], [0, 1.3, 1]]);                                               // three officers go into the tent; the flap falls
shot(L(30), CAMP, [[1.5, 1.9, 0.5], [-3, 1.5, 4.5]], [[1.2, 1.85, 0.9], [-2.5, 1.5, 4.0]]);                                             // the next day: Ptolemy walks in, grain carried
shot(at('grain') - 0.2, CAMP, [[6.5, 2.2, 8], [2.4, 0.8, 3.4]], [[6.0, 2.1, 7.4], [2.4, 0.8, 3.4]], { ease: 'out' });             // the sacks of grain
shot(L(31), CAMP, [[-10, 3.2, 0.6], [0, 1.4, 0.8]], [[-9.2, 3.0, 0.7], [0, 1.4, 0.8]]);                                    // the army acclaims him
shot(at('pass') - 0.2, CAMP, [[-2.0, 1.9, 9.5], [-2.3, 1.6, 4]], [[-2.2, 1.85, 9.0], [-2.6, 1.6, 4.5]]);                          // he turns away
shot(L(32), TOMB, [[1.4, 2.2, -3.4], [0.2, 1.3, 0.8]], [[1.1, 2.1, -3.1], [0.2, 1.3, 0.8]]);                                           // he kept the body: Ptolemy before the gold coffin
shot(L(33), M.set, [[-1.6, 8.5, 1.4], [-1.6, 0, 1.4]], [[-1.8, 7.5, 1.2], [-1.8, 0, 1.2]], { up: 'map' });                        // Egypt stays gold
shot(L(34), M.set, [[-1.6, 8.0, -0.8], [-1.6, 0, -0.8]], [[-1.8, 7.6, -0.4], [-1.8, 0, -0.4]], { up: 'map' });                    // Rome's arrow; Egypt turns red
shot(L(35), TOMB, [[1.2, 2.3, -3.3], [0.4, 1.5, 3]], [[1.0, 2.25, -3.1], [0.4, 1.5, 2]]);                                                   // Octavian walks in to the glass case
shot(L(36), TOMB, [[-2.4, 2.3, 1.6], [0.1, 1.3, -1.1]], [[-2.2, 2.25, 1.4], [0.1, 1.3, -1.1]], { ease: 'out' });                    // the crown, the flowers
shot(L(37), TOMB, [[-1.8, 2.2, 7.2], [2.0, 1.0, -1.0]], [[-1.6, 2.15, 6.9], [2.0, 1.0, -1.0]]);                                     // the guide points to the Ptolemies; he looks
shot(KING - 0.3, TOMB, [[-3.0, 3.4, 3.6], [0.2, 1.0, -0.8]], [[-3.5, 4.0, 4.4], [0.2, 1.0, -0.8]], { ease: 'out' });                     // he turns back to the king

flash(L(2)); flash(L(3)); flash(L(4)); flash(L(11)); flash(L(18)); flash(L(27)); flash(L(28)); flash(L(30)); flash(L(32)); flash(L(35));
year('323 BC', at('three-twenty-three'), at('three-twenty-three') + 3);
label('Ptolemy', 0.9, at('carriage') - 0.2, { x: 0.08, y: 0.17 });
label('Alexander the Great', at('alexander'), E(1), { x: 0.08, y: 0.17 });
label('Babylon', at('babylon', 1) + 0.2, at('generals') - 0.2, { x: 0.08, y: 0.2 });
label('Egypt', at('egypt', 1), E(3), { x: 0.08, y: 0.17 });
label('Perdiccas', at('perdiccas', 1), E(4), { x: 0.08, y: 0.17 });
label('Syria', at('syria'), at('south') - 0.1, { x: 0.08, y: 0.17 });
label('Fort of Camels', at('camels') - 0.1, E(12), { x: 0.08, y: 0.17 });
label('Memphis', at('memphis'), E(18), { x: 0.08, y: 0.17 });
label('Octavian', at('octavian'), E(35), { x: 0.08, y: 0.17 });
emph('dead', 'greed', 'blinded', 'deeper', 'swallowed', ['killed', 1], 'pass', 'corpses');
sound('cloth', at('carriage') - 0.1, 0.6); sound('wind', L(5), 0.5); sound('thud', TEAR + 0.6, 0.9); sound('whoosh', BLIND - 0.3, 0.8);
sound('wind', L(19), 0.6); sound('cloth', L(29) + 2.1, 0.7); sound('clink', CROWN + 0.15, 0.7);
