// "The Sack Of Rome" (410). Sets: Rome's brick walls and gate by day (the ransom carts, the empty walls, the fires by the gate
// and the Gardens of Sallust) and on a grey day (the gate opens, the Goths come in; inside: the bar lifted, the hungry crowd), the Gothic
// camp (Alaric, families; at dusk after his death), Honorius's hall in Ravenna (opening refusal, closing echo), a map of Italy (three
// sieges, the capital in Ravenna), a street in Rome (hunger, looting), a basilica that shelters people, the road out with Galla
// Placidia, and a scholar's desk (Jerome's hand writing; Augustine's books, no faces). Nobody is hit on screen; no blood.
// Real people are generic figures; flags are plain stripes. Named figures on screen: Alaric, Honorius, Galla Placidia.
const { THREE, at, lineStart, PI, rnd, smooth, lin, lerp, V, lam, T, box, plane, cyl, ball, prism, group, each, set, hills,
  forest, scatter, person, walkPose, OUTFIT, SKIN, house, tent, wall, tower, temple, horse, gallop, chest, table, scroll, spear,
  flag, puff, smokeColumn, fire, crowd, mapTable, shot, flash, label, emph } = window.LP;

const L = (i) => lineStart(i);
const PEPPER = at('pepper'), ALARIC = at('alaric'), BACK = at('back'), HON = at('honorius'), REFUSE = at('refusing');
const THREE2 = at('again'), STARVE = at('starve'), CAME = at('came'), SALARIAN = at('salarian'), TRAITORS = at('trick');
const HUNGER = at('hunger'), LOOTED = at('looted'), FIRES = at('fires'), GARDENS = at('house'), CHRIST = at('christians');
const SAFE = at('safe'), PLACIDIA = at('placidia'), JEROME = at('jerome'), AUG = at('augustine'), DIED = at('died');
const CAPITAL = at('capital'), RAVENNA = at('ravenna');

// ------------------------------------------------------------ people
const GOTH = { shirt: 0x7a6a4a, trousers: 0x5a4a3a, belt: 0x2a1c12, cape: 0x5a4a3a, beard: true, hair: 0x8a6a3a };
const GOTH2 = { ...GOTH, shirt: 0x5a6a5a, cape: 0x6a3a2a, hat: 'helmet', hatM: 0x8a8a8a };
const ALA = { ...GOTH, shirt: 0x4a3a2a, cape: 0x8a2a2a, belt: 0xd8a83a, hair: 0x9a6a3a };
const ROMAN = { shirt: 0xd8ccb0, trousers: 0xa89878, belt: 0x6a4a2a, hair: 0x3a2818 };
const HONO = { ...OUTFIT.ruler, robe: 0x5a2a6a, cape: 0x7a2a5a, beard: false, hair: 0x2a1a10 };
const GALLA = { robe: 0xe8dcc8, trousers: 0xe8dcc8, cape: 0x6a2a6a, belt: 0xd8a83a, hair: 0x2a1a10, longHair: true };
const GUARD = { ...OUTFIT.legionary, robe: 0x7a2a2a, trousers: 0x7a2a2a };

// a two-wheeled cart with sacks; .wheels spin, .sack is the front sack (it splits on "pepper")
function cart(S, { goods = 'sacks' } = {}) {
  const g = group(S), wood = lam({ map: T.plank, color: 0x9a7048 }), sackM = lam({ map: T.canvas, color: 0xc8b088 });
  box(g, 1.6, 0.14, 2.6, wood, 0, 0.75, 0); for (const s of [-1, 1]) box(g, 0.08, 0.35, 2.6, wood, s * 0.78, 0.95, 0);
  box(g, 0.08, 0.08, 1.6, wood, 0, 0.7, 2.0);
  const wheels = [-1, 1].map((s) => cyl(g, 0.55, 0.55, 0.1, 10, lam(0x5a3e26), s * 0.9, 0.55, 0, 0, 0, PI / 2));
  const sacks = [];
  if (goods === 'sacks') for (let i = 0; i < 4; i++) { const b = ball(g, 0.42, sackM, (i % 2 - 0.5) * 0.7, 1.15, (Math.floor(i / 2) - 0.5) * 1.0, 0); b.scale.y = 0.75; sacks.push(b); }
  else { chest(g, -0.35, 0.82, 0); chest(g, 0.4, 0.82, 0.6); }
  return { g, wheels, sack: sacks[3] };
}

// ------------------------------------------------------------ Rome's walls: brick curtain, round towers, the gate between two towers
const BRICK = lam({ map: T.stone, color: 0xe0a080 });
function romeWalls(S, { night = false } = {}) {
  wall(S, -70, -10, -3.4, -10, { h: 6, th: 1.4, mat: BRICK }); wall(S, 3.4, -10, 70, -10, { h: 6, th: 1.4, mat: BRICK });
  for (let x = -63; x <= 63; x += 10) if (Math.abs(x) > 8) tower(S, x, -9.6, { r: 1.5, h: 7.2, mat: BRICK });
  for (const s of [-1, 1]) tower(S, s * 3.4, -9.4, { r: 1.9, h: 8.2, mat: BRICK });
  box(S, 5.2, 1.8, 1.6, BRICK, 0, 5.4, -10);                                                                    // over the gate
  const doors = [-1, 1].map((s) => { const h = group(S, s * 1.6, 0, -9.3); box(h, 1.6, 4.4, 0.18, lam({ map: T.plank, color: 0x6a4a2e }), -s * 0.8, 2.2, 0); return h; });
  const bar = box(S, 3.4, 0.22, 0.22, lam(0x4a3220), 0, 2.4, -9.65);
  for (let i = 0; i < 30; i++) { const x = -30 + (i % 15) * 4 + rnd(); if (Math.abs(x) < 4.5 || (x > 12 && x < 23 && i < 15)) continue; house(S, x, -15 - Math.floor(i / 15) * 6 - rnd() * 3, { w: 3, d: 3, h: 2.6 + rnd() * 2.5, wall: 'plaster', roof: 'tile' }); }
  temple(S, -10, -30, { w: 7, d: 10, h: 4.5 }); temple(S, 12, -34, { w: 6, d: 9, h: 4 });
  hills(S, { z: -110, colors: [0x7a8a6a, 0x8a9676, 0x6e806a] });
  if (night) for (const s of [-1, 1]) { fire(S, s * 3.4, 8.6, -7.4, 0.55); fire(S, s * 2.6, 0, -11.6, 0.7); }
  return { doors, bar };
}

// ============================================================ SET 1: the walls by day (L00 ransom, L02 empty walls, L08 fires and gardens)
const DAY = set({ sky: 'day', fog: [40, 170], ground: 'grass' }); const DW = romeWalls(DAY);
DW.doors.forEach((h, i) => { h.rotation.y = (i ? -1 : 1) * 1.4; }); DW.bar.visible = false;   // gate open by day
const army = group(DAY); crowd(army, GOTH, { rows: 5, cols: 22, x: 0, z: 14, face: PI, t0: -1 });
const army2 = group(DAY); crowd(army2, GOTH2, { rows: 2, cols: 22, x: 0, z: 19, face: PI, t0: -1 });
flag(army, -8, 0, 12, { cols: [0x6a3a2a, 0xe8dcc0], pole: 3.2 }); flag(army, 8, 0, 12, { cols: [0xe8dcc0, 0x3a5a3a], pole: 3.2 });
const carts = [0, 1, 2].map((i) => { const c = cart(DAY); return c; });
const drivers = carts.map(() => { const p = person(ROMAN); DAY.add(p.g); return p; });
const grains = group(DAY); const pepM = lam(0x2a2018);
for (let i = 0; i < 60; i++) box(grains, 0.07, 0.07, 0.07, pepM, (rnd() - 0.5) * 0.9, 0.04 + rnd() * 0.08, (rnd() - 0.5) * 0.7, rnd(), rnd(), 0);
const garden = group(DAY); forest(garden, scatter(10, 10, 28, -20, -28), 'oak');
{ const v = group(DAY, 17.5, 0, -16); const pm = lam({ map: T.plaster, color: 0xe0c8a8 }); box(v, 7, 3.4, 5, pm, 0, 1.7, 0); prism(v, 7.4, 1.6, 5.4, lam({ map: T.tile }), 0, 3.4, 0);
  for (const x of [-2.4, -0.8, 0.8, 2.4]) cyl(v, 0.2, 0.22, 2.8, 8, lam({ map: T.marble }), x, 1.4, 2.8); box(v, 7, 0.3, 1.2, lam({ map: T.marble }), 0, 2.95, 2.8); }   // the house of Sallust
const fires = [[-6.5, -15.5, 6.2, 6, 0], [-10.5, -16, 6.4, 5, 0], [6.5, -15.5, 6.2, 6, 0], [16, -16, 5.2, 4, 1], [19.5, -16.5, 5.0, 3.5, 1], [17, -21, 4.5, 4, 1]].map(([x, z, y, s, g]) => fire(DAY, x, y, z, s, { t0: g ? GARDENS - 0.3 : FIRES - 0.2 }));
smokeColumn(DAY, -7, 5, -15.5, { t0: FIRES - 0.2, n: 12, size: 3.2, h: 14, color: 0x5a5650 }); smokeColumn(DAY, 7, 5, -15.5, { t0: FIRES, n: 12, size: 3.2, h: 14, color: 0x5a5650 }); smokeColumn(DAY, 17.5, 5, -16, { t0: GARDENS - 0.2, n: 12, size: 3.4, h: 14, color: 0x5a5650 });
each((t) => {
  army.visible = army2.visible = t < L(2);
  army.position.z = t < BACK ? 0 : lerp(0, 18, smooth(BACK, L(2), t));
  carts.forEach((c, i) => { const k = smooth(-1.5 + i * 0.3, at('three') - 0.3 + i * 0.4, t), z = lerp(-4 - i * 3.5, [4.2, 0.5, -3][i], k);
    c.g.position.set([2.2, -1.2, 0.6][i], 0, z); c.g.visible = t < L(1); c.wheels.forEach((w) => { w.rotation.x = z * 1.8; });
    const p = drivers[i]; p.g.position.set(c.g.position.x, 0, z + 2.6); p.g.rotation.y = 0; walkPose(p, t, k > 0 && k < 1); p.arms[0].rotation.x = p.arms[1].rotation.x = -0.9; p.g.visible = c.g.visible; });
  const sp = smooth(at('pounds') - 0.2, at('pounds') + 0.4, t), s = carts[0].sack;                                            // the front sack splits and the pepper pours out
  s.rotation.z = -sp * 1.2; s.position.x = 0.35 + sp * 0.35;
  grains.position.set(2.2 + 1.05, 0, 4.2 + 0.5); grains.scale.set(1, 0.2 + 1.6 * smooth(at('pounds'), PEPPER + 0.6, t), 1); grains.visible = t > at('pounds') - 0.05 && t < L(1);
});

// ============================================================ SET 2: the walls on a grey day: the gate opens (L05), inside: the bar and the hungry crowd (L06)
const NGT = set({ sky: 'grey', fog: [30, 130], ground: 'grass', light: 1.1 }); const NW = romeWalls(NGT);   // no source gives the hour (Procopius: midday in one story): a grey day
const column = group(NGT); crowd(column, GOTH, { rows: 12, cols: 3, x: 0, z: 0, face: PI, t0: -1 }); crowd(column, GOTH2, { rows: 4, cols: 3, x: 0, z: 11.5, face: PI, t0: -1 });
const hoods = [0, 1].map(() => { const p = person({ robe: 0x3a3430, trousers: 0x3a3430, hat: 'hood', hatM: 0x3a3430 }); NGT.add(p.g); return p; });
const hungry = group(NGT); crowd(hungry, { ...ROMAN, shirt: 0xa89a80 }, { rows: 2, cols: 7, x: 0, z: 0, face: 0, t0: -1, dx: 1.0 });
each((t) => {
  const open = t < L(6) ? smooth(CAME - 0.3, SALARIAN + 0.2, t) : smooth(TRAITORS + 0.5, HUNGER - 0.2, t);
  NW.doors.forEach((h, i) => { h.rotation.y = (i ? -1 : 1) * 1.45 * open; });
  NW.bar.visible = t >= L(6) ? t < TRAITORS + 0.4 : t < CAME - 0.3; NW.bar.position.y = 2.4 + (t >= L(6) ? 0.9 * smooth(TRAITORS - 0.2, TRAITORS + 0.4, t) : 0);
  column.visible = t < L(6); column.position.z = lerp(14, -26, smooth(SALARIAN - 0.4, L(6), t));
  hoods.forEach((p, i) => { p.g.visible = t >= L(6) && t < HUNGER - 0.2; p.g.position.set(i ? 0.9 : -0.9, 0, -10.4); p.g.rotation.y = PI; walkPose(p, t, false); p.arms[0].rotation.x = p.arms[1].rotation.x = -2.4; });
  hungry.visible = t >= HUNGER - 0.25; hungry.position.set(0, 0, lerp(-13.5, -15.5, smooth(HUNGER, HUNGER + 1.2, t)));
});

// ============================================================ SET 3: the Gothic camp (L01 Alaric, L03 families)
const CAMP = set({ sky: 'day', fog: [30, 150], ground: 'grass' });
for (let i = 0; i < 24; i++) tent(CAMP, -26 + (i % 12) * 4.6 + rnd(), -9 - Math.floor(i / 12) * 7 - rnd() * 2, { color: i % 3 ? 0xd8c8a0 : 0x8a6a4a });
tent(CAMP, 0, -4.5, { color: 0x8a3a2a }).scale.setScalar(2);
hills(CAMP, { z: -90, colors: [0x7a8a5a, 0x8a9a68] }); forest(CAMP, scatter(12, -60, 60, -70, -40), 'oak');
const marchers = group(CAMP); crowd(marchers, GOTH, { rows: 6, cols: 12, x: 0, z: 0, face: -PI / 2, t0: -1 });
const ala = person(ALA); CAMP.add(ala.g); spear(ala.hands[1]);
flag(CAMP, 2.6, 0, -2, { cols: [0x8a2a2a, 0xe8dcc0], pole: 3.4 });
const fam = Array.from({ length: 6 }, (_, i) => { const p = person(i % 2 ? { ...GOTH, beard: false, longHair: true, shirt: 0x8a6a5a, cape: 0x6a5a4a } : GOTH); if (i > 3) p.g.scale.setScalar(0.65); CAMP.add(p.g); return p; });
const famCarts = [0, 1].map(() => cart(CAMP));
each((t) => {
  ala.g.position.set(0, 0, -1.2); ala.g.rotation.y = 0; walkPose(ala, t, false); ala.g.visible = t < L(3);
  marchers.visible = t >= BACK - 0.3 && t < L(2); marchers.position.set(lerp(6, -10, smooth(BACK - 0.3, L(2), t)), 0, 9);
  fam.forEach((p, i) => { p.g.visible = t >= L(3); const x = lerp(-9, 4, lin(L(3) - 0.5, HON + 0.5, t)) - (i % 3) * 1.6; p.g.position.set(x, 0, 6 + Math.floor(i / 3) * 1.4 + (i > 3 ? 0.5 : 0)); p.g.rotation.y = PI / 2; walkPose(p, t + i * 0.2, true, 1.4); });
  famCarts.forEach((c, i) => { c.g.visible = t >= L(3); const x = lerp(-4, 9, lin(L(3) - 0.5, HON + 0.5, t)) - i * 9; c.g.position.set(x, 0, 6.7); c.g.rotation.y = PI / 2; c.wheels.forEach((w) => { w.rotation.x = -x * 1.8; }); });
});

// ============================================================ SET 4: Honorius's hall in Ravenna (L03 he refuses; L15 he is safe)
const HALL = set({ sky: false, bg: 0x1a1410, fog: [10, 36], ground: false, light: 1.05 });
{ plane(HALL, 16, 16, lam({ map: T.marble, color: 0xc8b8a0 }), 0, 0, -3, -PI / 2, 0, 5, 5);
  box(HALL, 16, 7, 0.3, lam({ map: T.plaster, color: 0xc8a878 }), 0, 3.5, -7.5); for (const x of [-4.5, 4.5]) cyl(HALL, 0.35, 0.4, 7, 8, lam({ map: T.marble }), x, 3.5, -6);
  for (const x of [-2.4, 2.4]) { box(HALL, 1.2, 2.4, 0.1, lam(0x3a5a6a), x, 4.2, -7.3); box(HALL, 1.2, 0.8, 0.12, lam(0x5a7a6a), x, 3.4, -7.28); }   // windows: water and reeds
  box(HALL, 1.8, 0.45, 1.3, lam(0x5a2a6a), 0, 0.22, -5.6); box(HALL, 1.4, 2.6, 0.3, lam({ color: 0xc8a040, emissive: 0x1a1206 }), 0, 1.75, -6.35); box(HALL, 1.3, 0.5, 1.0, lam(0x5a2a6a), 0, 0.7, -5.7); }
const hono = person(HONO); HALL.add(hono.g);
const guards = [-1, 1].map((s) => { const p = person(GUARD); HALL.add(p.g); spear(p.hands[1]); p.g.position.set(s * 2.6, 0, -5.4); return p; });
const grapes = group(HALL, 1.3, 0, -5.2); { const tb = cyl(grapes, 0.35, 0.35, 0.06, 8, lam(0xc8a040), 0, 0.9, 0); cyl(grapes, 0.06, 0.08, 0.9, 6, lam(0x8a6a3a), 0, 0.45, 0); for (let i = 0; i < 7; i++) ball(grapes, 0.08, lam(0x5a2a5a), (rnd() - .5) * 0.3, 0.98, (rnd() - .5) * 0.3); }
each((t) => {
  hono.g.position.set(0, 0.05, -5.6); hono.g.rotation.y = 0; walkPose(hono, t, false); for (const l of hono.legs) l.rotation.x = -1.4;
  hono.head.rotation.y = t > REFUSE - 0.3 && t < L(4) ? 0.45 * Math.sin((t - REFUSE) * 7) * (1 - smooth(REFUSE + 0.7, REFUSE + 1.3, t)) : 0;   // a slow "no"
  hono.arms[1].rotation.x = t > REFUSE - 0.3 && t < L(4) ? -0.7 : t > L(15) ? -0.5 : 0;
  guards.forEach((p) => { p.g.rotation.y = 0; walkPose(p, t, false); });
});

// ============================================================ SET 5: map of Italy (north up = -z): three sieges round Rome (L04), the capital in Ravenna (L14)
const M = mapTable({ w: 6.4, h: 10.4 });
const ITALY = [[-3.2, -4.4], [-2.4, -4.9], [-0.8, -5.0], [0.6, -4.7], [0.8, -4.4], [0.6, -3.9], [0.7, -3.5], [1.5, -2.3], [2.1, -1.6], [2.4, -1.0], [2.2, -0.7],
  [2.8, -0.2], [3.15, 0.35], [2.9, 0.6], [2.4, 0.9], [2.15, 1.6], [1.95, 2.1], [2.0, 2.6], [1.65, 2.95], [1.3, 2.3], [0.9, 1.4], [0.6, 0.4], [0.0, -0.3],
  [-0.3, -0.9], [-0.9, -1.7], [-1.4, -2.6], [-1.9, -3.3], [-2.3, -3.6], [-2.9, -3.6], [-3.2, -3.8]];
M.land(ITALY); M.land([[0.6, 3.25], [1.75, 3.1], [1.55, 4.1], [1.0, 3.9], [0.5, 3.55]]);
M.land([[-3.2, -5.2], [3.2, -5.2], [3.2, -4.4], [1.6, -4.5], [0.6, -4.7], [-0.8, -5.0], [-2.4, -4.9], [-3.2, -4.4]]);
M.land([[1.6, -4.5], [3.2, -4.4], [3.2, -1.4], [2.7, -2.6], [2.2, -3.6]]);
const RX = -0.05, RZ = -0.95, VX = 0.5, VZ = -3.5;
const ring = (r) => Array.from({ length: 17 }, (_, i) => [RX + r * Math.cos(i / 16 * 2 * PI), RZ + r * Math.sin(i / 16 * 2 * PI)]);
[0.32, 0.5, 0.68].forEach((r, i) => M.line(ring(r), { t0: THREE2 - 0.2 + i * 0.35, t1: THREE2 + 0.2 + i * 0.35, color: 0xb02a2a, dashed: false, width: 0.06, until: L(5) }));
M.pin(RX, RZ, { color: 0xd23a2e, s: 1.1, until: CAPITAL - 0.1 }); M.pin(RX, RZ, { color: 0x8a8a8a, s: 1.1, t0: CAPITAL - 0.1 });
M.pin(VX, VZ, { color: 0x6a2a7a, s: 1.2, t0: CAPITAL + 0.2 });
M.line([[RX + 0.1, RZ - 0.15], [0.1, -1.9], [0.4, -2.9], [VX, VZ + 0.2]], { t0: CAPITAL - 0.2, t1: CAPITAL + 0.5, color: 0x6a2a7a, arrow: true, width: 0.08 });

// ============================================================ SET 6: a street in Rome (L04 hunger; L07 looting)
const ST = set({ sky: 'day', fog: [20, 90], ground: 'pebble' });
for (let i = 0; i < 9; i++) for (const s of [-1, 1]) house(ST, s * 4.6, 2 - i * 3.6, { w: 3, d: 3.2, h: 3 + rnd() * 2.2, wall: 'plaster', roof: 'tile', ry: s * PI / 2 });
temple(ST, 0, -38, { w: 7, d: 9, h: 4.5 }); hills(ST, { z: -100 });
for (const z of [-2, -7]) table(ST, -2.4, z, 1.4, 0.8);
const jar = group(ST, 1.6, 0, -4); { const jm = lam({ color: 0xb8704a }); cyl(jar, 0.4, 0.3, 1.0, 10, jm, 0, 0.5, 0); cyl(jar, 0.22, 0.34, 0.2, 10, jm, 0, 1.1, 0); }
const queue = Array.from({ length: 5 }, (_, i) => { const p = person({ ...ROMAN, shirt: [0xa89a80, 0x8a7a6a, 0xb8a888][i % 3] }); p.g.scale.x = 0.85; ST.add(p.g); return p; });
const looters = Array.from({ length: 5 }, (_, i) => { const p = person(i % 2 ? GOTH2 : GOTH); ST.add(p.g); const c = chest(p.hands[0], 0, 0, 0, { gold: true }); c.g.position.set(0.32, -0.05, 0.3); return p; });
each((t) => {
  queue.forEach((p, i) => { p.g.visible = t < L(5); p.g.position.set(1.6, 0, -2.6 + i * 0.95); p.g.rotation.y = PI; walkPose(p, t, false); p.head.rotation.x = 0.35; p.arms[0].rotation.x = -0.5 * (i === 0 ? 1 : 0); });
  looters.forEach((p, i) => { p.g.visible = t >= L(7); const k = lin(L(7) - 0.3 + i * 0.25, L(8) + 0.3, t); p.g.position.set((i % 2 ? 1 : -1) * (1.2 + (i % 3) * 0.5), 0, lerp(-7 - i * 1.6, 3.5 - i * 1.6, k));
    p.g.rotation.y = 0; walkPose(p, t + i * 0.3, true, 1.6); p.arms[0].rotation.x = p.arms[1].rotation.x = -1.1; });
});

// ============================================================ SET 7: the basilica: the Goths stop at the church door (L09)
const BAS = set({ sky: 'day', fog: [40, 160], ground: 'pebble' });
{ const pm = lam({ map: T.plaster, color: 0xd8c0a0 }), rf = lam({ map: T.tile });
  box(BAS, 12, 8, 26, pm, 0, 4, -16); prism(BAS, 12.8, 3, 26.4, rf, 0, 8, -16);
  box(BAS, 7, 3.6, 26.2, pm, -7.6, 1.8, -16); box(BAS, 7, 3.6, 26.2, pm, 7.6, 1.8, -16);                                  // the aisles
  for (let x = -4.5; x <= 4.5; x += 1.8) cyl(BAS, 0.3, 0.34, 5.5, 8, lam({ map: T.marble }), x, 2.75, -2.2);
  box(BAS, 11, 0.6, 1.2, lam({ map: T.marble }), 0, 5.8, -2.2); box(BAS, 2.4, 4, 0.1, lam(0x1a1410), 0, 2, -2.94);
  for (let x = -4; x <= 4; x += 2.6) if (x) box(BAS, 0.9, 1.8, 0.1, lam(0x2a2a30), x, 5.4, -2.96); }
const sheltered = group(BAS); crowd(sheltered, ROMAN, { rows: 2, cols: 4, x: 0, z: -3.6, face: 0, t0: -1, dx: 0.6 });
const priest = person({ robe: 0xe8e2d0, trousers: 0xe8e2d0, hair: 0x8a8a8a, beard: true }); BAS.add(priest.g);
const gs = Array.from({ length: 4 }, (_, i) => { const p = person(i % 2 ? GOTH2 : GOTH); BAS.add(p.g); const s = spear(p.hands[1]); return { p, s }; });
each((t) => {
  priest.g.position.set(0, 0, -2.2); priest.g.rotation.y = 0; walkPose(priest, t, false); priest.arms[1].rotation.x = t > CHRIST ? -1.5 : 0;
  gs.forEach(({ p, s }, i) => { const k = smooth(L(9) - 0.2, SAFE - 0.1, t); p.g.position.set(-2.4 + i * 1.6, 0, lerp(14, 3.2 + (i % 2) * 0.6, k)); p.g.rotation.y = PI; walkPose(p, t + i * 0.25, k > 0 && k < 1, 1.6);
    s.rotation.x = -1.4 * smooth(SAFE - 0.1, SAFE + 0.6, t); });
});

// ============================================================ SET 8: the road out: the Goths leave with Galla Placidia (L10)
const RD = set({ sky: 'day', fog: [35, 160], ground: 'dirt' });
wall(RD, -80, -42, 80, -42, { h: 6, th: 1.4, mat: BRICK }); for (let x = -70; x <= 70; x += 12) tower(RD, x, -41.6, { r: 1.5, h: 7.2, mat: BRICK });
hills(RD, { z: -110 }); forest(RD, scatter(14, -60, 60, 10, 40), 'oak');
const leaving = group(RD); crowd(leaving, GOTH, { rows: 3, cols: 16, x: 0, z: 0, face: PI / 2, t0: -1, dx: 1.1 });
const rdCarts = [0, 1].map(() => cart(RD, { goods: 'chests' }));
const hrs = horse(RD, 0xe8e2d8, 0x8a7a6a); const galla = person(GALLA); hrs.g.add(galla.g); galla.g.position.set(0, 1.0, 0); galla.g.rotation.y = -PI / 2;
for (const l of galla.legs) l.rotation.x = -1.4;
const escort = [0, 1].map(() => { const p = person(GOTH2); RD.add(p.g); spear(p.hands[1]); return p; });
each((t) => {
  const x = lerp(-3.5, 3, lin(L(10) - 0.4, L(11) + 0.2, t));
  leaving.position.set(x - 14, 0, -4); rdCarts.forEach((c, i) => { c.g.position.set(x - 3 - i * 4.5, 0, -1.2); c.g.rotation.y = PI / 2; c.wheels.forEach((w) => { w.rotation.x = -x * 1.8; }); });
  hrs.g.position.set(x, 0, 1.4); hrs.g.rotation.y = 0; gallop(hrs, t, true, 1.2);
  escort.forEach((p, i) => { p.g.position.set(x + (i ? -1.6 : 1.6), 0, i ? 2.6 : 0.2); p.g.rotation.y = PI / 2; walkPose(p, t + i * 0.3, true, 1.5); });
});

// ============================================================ SET 9: a scholar's desk (L11 Jerome's hand writing by lamplight; L12 Augustine's books)
const DESK = set({ sky: false, bg: 0x140e0a, fog: [6, 24], ground: false, light: 0.9 });
{ plane(DESK, 14, 14, lam({ map: T.plank, color: 0x6a4a30 }), 0, 0, 0, -PI / 2, 0, 4, 4); box(DESK, 14, 6, 0.3, lam({ map: T.stone, color: 0xb89a7a }), 0, 3, -3);
  table(DESK, 0, -0.6, 2.2, 1.2); }
const page = scroll(DESK, -0.1, 0.83, -0.5, 0.9);
const lamp = group(DESK, 0.75, 0.82, -0.85); cyl(lamp, 0.12, 0.16, 0.12, 8, lam(0xb8704a), 0, 0.06, 0); fire(lamp, 0.12, 0.14, 0, 0.22);
const arm = group(DESK, 0.55, 1.15, 0.5); { box(arm, 0.14, 0.14, 0.75, lam(0x6a4e34), 0, 0, -0.3); box(arm, 0.1, 0.1, 0.12, lam({ color: SKIN.light, emissive: 0x241008 }), 0, -0.02, -0.72);
  box(arm, 0.02, 0.02, 0.3, lam(0xe8e2d0), 0.04, 0.05, -0.85, 0.6, 0, 0); }
const books = group(DESK, -0.5, 0.82, -0.75); for (let i = 0; i < 5; i++) box(books, 0.5, 0.12, 0.38, lam([0x6a2a2a, 0x2a4a5a, 0x5a4a2a, 0x3a5a3a, 0x6a3a5a][i]), (rnd() - .5) * 0.06, 0.06 + i * 0.12, (rnd() - .5) * 0.06, 0, (rnd() - .5) * 0.3, 0);
const openBook = group(DESK, 0.35, 0.83, -0.35); for (const s of [-1, 1]) box(openBook, 0.38, 0.03, 0.5, lam({ map: T.parch }), s * 0.2, 0.02, 0, 0, 0, s * -0.08);
each((t) => {
  const j = t < L(12); arm.visible = page.visible = j; lamp.visible = true; books.visible = openBook.visible = !j;
  arm.position.x = 0.15 + 0.25 * Math.sin(t * 9) * 0.5 + 0.3 * ((t * 0.7) % 1); arm.position.z = 0.15 + 0.08 * Math.floor((t * 0.7) % 3);
});

// ============================================================ SET 10: the camp at dusk: Alaric's tent stands empty (L13)
const DUSK = set({ sky: 'dusk', fog: [30, 140], ground: 'grass' });
for (let i = 0; i < 16; i++) tent(DUSK, -22 + (i % 8) * 5.6 + rnd(), -12 - Math.floor(i / 8) * 7, { color: i % 3 ? 0xd8c8a0 : 0x8a6a4a });
tent(DUSK, 0, -4.5, { color: 0x8a3a2a }).scale.setScalar(2); hills(DUSK, { z: -90, colors: [0x6a6a5a, 0x7a7a62] });
const still = group(DUSK); crowd(still, GOTH, { rows: 3, cols: 10, x: 0, z: 5, face: PI, t0: -1 });
const lowFlag = flag(DUSK, 2.6, 0, -2, { cols: [0x8a2a2a, 0xe8dcc0], pole: 3.4 });
fire(DUSK, -3, 0, 1, 0.7);
each((t) => { lowFlag.position.y = -1.6 * smooth(DIED, L(14) - 0.2, t); });

// ============================================================ shots (cut on words)
shot(0, DAY, [[0, 8, 30], [0, 2, -4]], [[0, 7.5, 26], [0, 2, -4]]);                                            // Rome's gate open, ransom carts rolling out to the Goths
shot(at('silver') - 0.1, DAY, [[7, 3.2, 12], [1.5, 1.2, 2]], [[6.4, 3, 11], [1.5, 1.2, 2.5]]);                                // the carts come on
shot(at('three') - 0.1, DAY, [[4.6, 2.3, 7.6], [3.0, 1.0, 4.4]], [[4.3, 2.1, 7.1], [3.0, 0.9, 4.5]], { ease: 'out' });           // a sack splits: pepper
shot(L(1), CAMP, [[0, 1.75, 2.4], [0, 1.6, -1.2]], [[0, 1.75, 1.8], [0, 1.65, -1.2]], { ease: 'out' });                  // Alaric before his tent
shot(BACK - 0.3, CAMP, [[10, 6, 20], [0, 1, 8]], [[8, 6, 19], [-2, 1, 8]]);                                             // the army marches off
shot(L(2), DAY, [[-30, 22, 30], [0, 2, -16]], [[-24, 20, 26], [2, 2, -16]]);                                             // the walls, no enemy
shot(L(3), CAMP, [[0, 4, 21], [0, 1, 6]], [[1, 4, 20], [1, 1, 6]]);                                                    // families with carts
shot(HON - 0.15, HALL, [[1.5, 2.1, 0.8], [0, 1.4, -5.6]], [[1.1, 2.0, 0.2], [0, 1.4, -5.6]]);                                // Honorius refuses
shot(L(4), M.set, [[0, 12.5, 0], [0, 0, 0]], [[-0.05, 9, -0.6], [-0.05, 0, -0.8]], { ease: 'out', up: 'map' });              // Italy; three rings close on Rome
shot(STARVE - 0.2, ST, [[-1, 2.6, 4], [1.4, 1.2, -3]], [[-0.8, 2.5, 3.4], [1.4, 1.2, -3]]);                                  // hunger: a queue at an empty jar
shot(L(5), NGT, [[0, 3.5, 24], [0, 3.5, -10]], [[0, 3.2, 19], [0, 3, -10]]);                                              // the gate
shot(SALARIAN - 0.3, NGT, [[7, 5, 8], [0, 1.5, -8]], [[6, 5, 6], [0, 1.5, -9]]);                                         // the Goths pour through
shot(L(6), NGT, [[3, 2.3, -17], [0, 2.2, -9.6]], [[2.5, 2.2, -16.5], [0, 2.2, -9.6]]);                                       // inside: hooded men lift the bar
shot(HUNGER - 0.25, NGT, [[0, 5, -24], [0, 1, -11]], [[0, 4.6, -22.5], [0, 1, -11]]);                                       // a hungry crowd before the open gate
shot(L(7), ST, [[0, 2.4, 9], [0, 1.4, -6]], [[0, 2.2, 7], [0, 1.4, -6]]);                                                 // three days of looting
shot(L(8), DAY, [[-14, 18, 12], [0, 4, -16]], [[-12, 17.5, 10], [0, 4, -16]]);                                                // fires by the gate
shot(GARDENS - 0.2, DAY, [[26, 15, 0], [17.5, 2.5, -16]], [[25, 14.5, -1], [17.5, 2.5, -16]]);                                         // the Gardens of Sallust burn
shot(L(9), BAS, [[10, 6, 22], [0, 3, -4]], [[8, 5.5, 18], [0, 3, -4]]);                                                // the basilica; Goths come up
shot(SAFE - 0.6, BAS, [[5.5, 2.4, 7.5], [0, 1.4, -2.4]], [[5, 2.3, 7], [0, 1.4, -2.4]]);                                      // they lower their spears at the door
shot(L(10), RD, [[-1, 2.8, 9.5], [-1.5, 1.8, 1.4]], [[1.5, 2.8, 9.5], [1.5, 1.8, 1.4]]);                                                  // the road out; Galla Placidia
shot(L(11), DESK, [[0.4, 2.0, 1.4], [0.1, 0.85, -0.5]], [[0.35, 1.8, 1.0], [0.1, 0.85, -0.5]]);                               // Jerome's hand writing by lamplight
shot(at('wrote') + 0.2, DESK, [[-0.2, 1.4, 0.4], [-0.1, 0.85, -0.5]], [[-0.2, 1.3, 0.2], [-0.1, 0.85, -0.5]]);   // the page
shot(L(12), DESK, [[1.4, 1.7, 1.1], [-0.1, 0.95, -0.6]], [[1.2, 1.6, 0.8], [-0.1, 0.95, -0.6]]);                            // Augustine's books
shot(L(13), DUSK, [[6, 3.5, 16], [0, 2, -3]], [[5, 3.4, 14], [0, 2, -3]]);
shot(at('without'), DUSK, [[2.5, 2.6, 3], [1.5, 2.2, -3]], [[2.4, 2.4, 2.4], [1.8, 1.8, -3]]);   // the flag comes down                                               // dusk: the empty tent, the flag comes down
shot(L(14), M.set, [[-0.05, 7, -0.95], [-0.05, 0, -0.95]], [[0.25, 9.5, -2.2], [0.25, 0, -2.2]], { ease: 'inout', up: 'map' });   // Rome greys; the line to Ravenna
shot(L(15), HALL, [[0.6, 1.9, -1.2], [0, 1.5, -5.6]], [[0, 2.6, 4.5], [0, 1.6, -5.6]], { ease: 'out' });                       // Honorius, safe (echo of L03)

// ------------------------------------------------------------ overlays
flash(L(1)); flash(L(2)); flash(HON - 0.15); flash(L(4)); flash(L(5)); flash(L(9)); flash(L(11)); flash(L(13)); flash(L(15), { d: 0.15, o: 0.6 });
label('Rome', 1.0, at('silver') - 0.2, { x: 0.1, y: 0.16 });
label('Alaric', ALARIC, BACK - 0.4, { x: 0.1, y: 0.16 });
label('Honorius', HON, L(4) - 0.1, { x: 0.1, y: 0.16 });
label('Salarian Gate', SALARIAN - 0.2, L(6) - 0.1, { x: 0.1, y: 0.16 });
label('House of Sallust', GARDENS, L(9) - 0.1, { x: 0.1, y: 0.16 });
label('Galla Placidia', PLACIDIA - 0.3, L(11) - 0.1, { x: 0.1, y: 0.16 });
label('Bethlehem', at('bethlehem') - 0.1, L(12) - 0.1, { x: 0.1, y: 0.16 });
label('The City of God', at('book'), L(13) - 0.1, { x: 0.1, y: 0.16 });
label('Ravenna', CAPITAL + 0.2, RAVENNA + 2.5, { x: 0.1, y: 0.16 });
emph('pepper', 'eight', 'refusing', 'starve', 'salarian', ['three', 2], 'christians', 'placidia', ['taken', 3], 'capital', ['safe', 2]);
