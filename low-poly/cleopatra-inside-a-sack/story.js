// "Cleopatra Arrived Inside A Sack" (Alexandria, 48-47 BC). Sets: the palace hall (night, dawn, day), the city gate
// (dusk; by day for the thrown band and the war), the palace harbour at dusk, a map of the Nile delta, the river.
// Plutarch's bed-sack is told as his account; the famous carpet appears only as the films' version in the last line.
// Real people are generic figures (no likeness). The boy king's end is a splash and rings on the river: nobody shown.
const { THREE, at, lineStart, PI, rnd, clamp, smooth, lin, lerp, backOut, V, lam, basic, T, uvs, box, plane, cyl, ball, prism,
  group, each, set, hills, forest, scatter, person, walkPose, OUTFIT, SKIN, house, wall, tower, temple, rowboat, table, scroll,
  spear, shield, fire, smokeColumn, crowd, splash, mapTable, shot, flash, label, emph } = window.LP;

const L = (i) => lineStart(i);
const SACK = at('sack'), CARRIED = at('carried'), TORE = at('tore'), THREW = at('threw'), DOWN = at('down');
const FILMS = at('films'), PLUT2 = at('plutarch', 2);

// ------------------------------------------------------------ shared figures
const band = (head) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 4, 12), lam({ color: 0xf4f0e6, emissive: 0x2a2a26 })); m.rotation.x = PI / 2; m.position.y = 0.08; head.add(m); return m; };
const CLEO = { robe: 0xf0ead8, trousers: 0xf0ead8, belt: 0xd8a83a, longHair: true, hair: 0x1a1410, skin: SKIN.tan, boots: 0xc88a5e };
const BOY = { robe: 0xece4cc, trousers: 0xece4cc, belt: 0x8a6a2a, hair: 0x2a1a10, skin: SKIN.tan, boots: 0xc88a5e };
const CAESAR = { robe: 0xe8e2d0, trousers: 0xe8e2d0, cape: 0xa82a2a, belt: 0x8a2a24, hair: 0x6a6258, boots: 0x6a4a2a };
const FRIEND = { ...OUTFIT.peasant, shirt: 0x8a7a5a, beard: true, hair: 0x3a2818, skin: SKIN.tan };
// the tied bed-sack: a pale cloth bundle along local x, three cords
function sack(parent) {
  const g = group(parent), m = lam({ map: T.canvas, color: 0xd8c8a0, emissive: 0x1a1610 }), cm = lam(0x5a3e26), cords = [];
  cyl(g, 0.27, 0.3, 1.2, 7, m, 0, 0, 0, 0, 0, PI / 2); ball(g, 0.29, m, -0.6, 0, 0); ball(g, 0.27, m, 0.6, 0, 0);
  for (const x of [-0.45, 0, 0.45]) cords.push(cyl(g, 0.31, 0.31, 0.05, 7, cm, x, 0, 0, 0, 0, PI / 2));
  return { g, cords };
}

// ============================================================ SET 1: the palace hall (night, then dawn, then day)
const HALL = set({ sky: false, bg: 0x1a120c, fog: [16, 42], ground: null, light: 0.9 });
plane(HALL, 18, 26, lam({ map: T.marble, color: 0xe8dcc8 }), 0, 0, -2, -PI / 2, 0, 9, 13, 9, 13);
{ const wm = lam({ map: T.plaster, color: 0xd8b888 }), stripe = lam(0x2a4a8a), red = lam(0x8a2a22);
  box(HALL, 18, 7, 0.4, wm, 0, 3.5, -12.2); box(HALL, 18, 7, 0.4, wm, 0, 3.5, 9.2); box(HALL, 0.4, 7, 22, wm, -8.2, 3.5, -1.5);
  box(HALL, 0.4, 7, 10, wm, 8.2, 3.5, -8); box(HALL, 0.4, 7, 9.6, wm, 8.2, 3.5, 4.4); box(HALL, 0.4, 3.4, 2.4, wm, 8.2, 5.3, -2);   // right wall with a door gap at z -2
  for (const [x, z, w, d] of [[0, -11.95, 18, 0.1], [-7.95, -1.5, 0.1, 22]]) { box(HALL, w, 0.3, d, stripe, x, 1.1, z); box(HALL, w, 0.12, d, red, x, 1.4, z); }
  plane(HALL, 18, 22, lam(0x7a5a3a), 0, 7, -1.5, PI / 2, 0); for (let z = -11; z < 9; z += 2.2) box(HALL, 18, 0.35, 0.35, lam(0x5a3e26), 0, 6.8, z); }
const doorGlow = plane(HALL, 2.4, 3.6, basic(0x2a3a6a), 8.45, 1.8, -2, 0, -PI / 2);
for (const z of [-10, -6.5, -3, 0.5, 4]) for (const x of [-5.5, 5.5]) {
  const c = new THREE.Mesh(uvs(new THREE.CylinderGeometry(0.42, 0.48, 7, 8), 2, 3), lam({ map: T.marble })); c.position.set(x, 3.5, z); HALL.add(c);
  box(HALL, 1.1, 0.3, 1.1, lam({ map: T.marble }), x, 0.15, z);
  if (z > -9) { box(HALL, 0.12, 0.12, 0.5, lam(0x3a3632), x - Math.sign(x) * 0.5, 2.3, z); fire(HALL, x - Math.sign(x) * 0.72, 2.35, z, 0.55); }
}
// the throne on a low dais at the back left
{ const gold = lam({ color: 0xd8a83a, emissive: 0x2a1a04 }), dk = lam(0x5a2a2a);
  box(HALL, 3, 0.3, 2.4, lam({ map: T.marble }), -2, 0.15, -9.5); box(HALL, 1.1, 0.5, 0.9, gold, -2, 0.55, -9.4); box(HALL, 1.2, 1.9, 0.2, gold, -2, 1.25, -9.9);
  box(HALL, 0.9, 0.06, 0.8, dk, -2, 0.82, -9.35); }
// Caesar's table with scrolls, two empty stools in front of it
table(HALL, 3, -4.1, 1.8, 0.9);
for (const [x, z] of [[2.6, -4.0], [3.5, -4.2]]) scroll(HALL, x, 0.84, z, 0.45);
for (const x of [1.4, 4.6]) { box(HALL, 0.6, 0.06, 0.6, lam({ map: T.plank, color: 0x9a7048 }), x, 0.5, -2.9); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(HALL, 0.05, 0.5, 0.05, lam(0x6a4a2c), x + a * 0.24, 0.25, -2.9 + b * 0.24); }
box(HALL, 0.6, 0.5, 0.6, lam({ map: T.plank, color: 0x9a7048 }), 3, 0.25, -5.0);   // Caesar's stool behind the table
const hFriend = person(FRIEND); HALL.add(hFriend.g);
const caesar = person(CAESAR); HALL.add(caesar.g);
const cleo = person(CLEO); HALL.add(cleo.g); band(cleo.head);
const boy = person(BOY); HALL.add(boy.g); boy.g.scale.setScalar(0.82); band(boy.head);
const hSack = sack(HALL);
// the film carpet: a red runner that unrolls toward the camera in front of the dais
const carpet = plane(HALL, 1.6, 4.2, lam({ color: 0xa8302a, emissive: 0x200606, side: THREE.DoubleSide }), -2, 0.02, -5.9, -PI / 2, 0);
const roll = cyl(HALL, 0.22, 0.22, 1.6, 8, lam({ color: 0x8a2420, emissive: 0x200606 }), -2, 0.22, -7.8, 0, 0, PI / 2);
const SPOT_A = V(0.55, 0.28, 2.3);   // where the sack is set down in the opening (and lies again in the last shot)
const TABLE_SPOT = V(3, 0.28, -2.9);
const DAWN0 = new THREE.Color(0x1e2a5a), DAWN1 = new THREE.Color(0xf2c890), DAY = new THREE.Color(0xfbeed0);
const DOOR = V(7.6, 0, -2);
each((t) => {
  // --- the friend: walks in with the sack (L01) and lowers it; walks in from the side door to Caesar (L05)
  const w1 = t < L(1), w2 = t >= CARRIED && t < L(5);
  hFriend.g.visible = w1 || w2;
  let carry = 0;   // 1 = sack on the shoulder, 0 = on the floor
  if (w1) { const k = lin(-0.2, SACK, t); hFriend.g.position.set(-0.1, 0, lerp(-0.6, 1.6, k)); hFriend.g.rotation.y = 0.12; walkPose(hFriend, t, k < 1, 1.6); carry = 1 - smooth(SACK, SACK + 0.6, t); }
  if (w2) { const k = lin(CARRIED, CARRIED + 1.5, t), x = lerp(DOOR.x - 0.4, 4.3, k), z = lerp(DOOR.z, -2.6, k);
    hFriend.g.position.set(x, 0, z); hFriend.g.rotation.y = k < 1 ? -1.6 : lerp(-1.6, -PI / 2 - 0.5, smooth(0, 1, (t - CARRIED - 1.5) * 3)); walkPose(hFriend, t, k < 1, 1.6);
    carry = 1 - smooth(CARRIED + 1.6, CARRIED + 2.2, t); }
  if (hFriend.g.visible) { hFriend.arms[1].rotation.set(lerp(-0.9, -2.9, carry), 0, lerp(-0.15, 0.35, carry)); hFriend.arms[0].rotation.set(lerp(-0.9, -2.9, carry), 0, lerp(0.15, -0.35, carry)); hFriend.g.updateMatrixWorld(true); }
  // --- the sack: on the shoulder, lowered to the floor; hidden from line 6 until the last shot
  hSack.g.visible = t < L(5) || t >= PLUT2;
  if (t >= PLUT2) { hSack.g.position.copy(SPOT_A); hSack.g.rotation.set(0, 0.35, 0.03 * Math.sin(t * 7) * smooth(PLUT2 + 0.6, PLUT2 + 1.0, t)); }
  else if (hSack.g.visible) {
    const floor = w2 || t >= CARRIED ? TABLE_SPOT : SPOT_A, sh = hFriend.g.localToWorld(V(0.05, 1.8, -0.05));
    if (t >= L(1) && t < CARRIED) { hSack.g.position.copy(SPOT_A); hSack.g.rotation.set(0, 0.35, 0); }
    else { hSack.g.position.lerpVectors(floor, sh, carry); hSack.g.rotation.set(0, lerp(floor === SPOT_A ? 0.35 : 0, hFriend.g.rotation.y, carry), 0); }
    const wig = t > SACK + 0.7 && t < L(2) ? 0.08 * Math.sin(t * 9) * Math.sin(t * 2.3) : 0;   // something moves inside
    hSack.g.rotation.z += wig; hSack.g.scale.set(1, 1 + Math.abs(wig) * 0.6, 1);
  }
  // --- Caesar: reads at the table (L03-L05), stands on "Caesar" (L05); judges between them (L06-L07); walks out (L10)
  const atTable = t < L(5), judge = t >= L(5) && t < L(7), leave = t >= L(9) && t < L(10);
  caesar.g.visible = atTable || judge || leave;
  if (atTable) { const up = smooth(at('caesar', 2), at('caesar', 2) + 0.6, t);
    caesar.g.position.set(3, lerp(-0.31, 0, up), -4.95); caesar.g.rotation.y = 0; walkPose(caesar, t, false);
    for (const l of caesar.legs) l.rotation.x = lerp(-1.4, 0, up); caesar.head.rotation.x = lerp(0.35 + 0.05 * Math.sin(t * 1.3), -0.05, up);
    caesar.arms[0].rotation.x = caesar.arms[1].rotation.x = lerp(-0.9, -0.2, up); }
  if (judge) { caesar.g.position.set(0.9, 0, -3.0); caesar.g.rotation.y = 0.75; walkPose(caesar, t, false); caesar.head.rotation.set(0, 0, 0);
    const point = smooth(at('brother'), at('brother') + 0.4, t); caesar.arms[1].rotation.set(lerp(-0.2, -1.35, point), 0, 0); caesar.arms[0].rotation.x = 0; }
  if (leave) { const k = lin(L(9) + 0.3, L(10), t); caesar.g.position.set(lerp(-1.0, 0.3, k), 0, lerp(-8.2, -6.6, k)); caesar.g.rotation.y = 1.9; walkPose(caesar, t, k > 0 && k < 1, 1.5); }
  // --- Cleopatra: beside Caesar (L06-L07), on the throne (L10), rises from the film carpet (L11)
  const standL6 = t >= L(5) && t < L(7), throne = t >= L(9) && t < L(10), film = t >= L(10) && t < PLUT2;
  cleo.g.visible = standL6 || throne || film;
  cleo.g.rotation.x = 0; walkPose(cleo, t, false); cleo.head.rotation.set(0, 0, 0);
  if (standL6) { cleo.g.position.set(-0.1, 0, -3.6); cleo.g.rotation.y = 0.8; cleo.head.rotation.y = t > TORE ? 0.35 : 0; }
  if (throne) { cleo.g.position.set(-2, -0.01, -9.35); cleo.g.rotation.y = 0; for (const l of cleo.legs) l.rotation.x = -1.4; cleo.arms[0].rotation.x = cleo.arms[1].rotation.x = -0.55; }
  if (film) { const r = smooth(at('carpet') + 0.15, at('carpet') + 0.85, t); cleo.g.position.set(-2, 0.04, -4.05); cleo.g.rotation.set(-PI / 2 * (1 - r), 0, 0);
    cleo.g.visible = t >= at('carpet') - 0.05; cleo.arms[0].rotation.z = 0.5 * r; cleo.arms[1].rotation.z = -0.5 * r; }
  // the carpet unrolls from the dais toward the camera on "unroll"
  const u = smooth(at('unroll') - 0.1, at('carpet') + 0.1, t);
  carpet.visible = roll.visible = film && t < PLUT2; carpet.scale.y = Math.max(0.01, u); carpet.position.z = -8.0 + 2.1 * u; roll.position.z = -8.0 + 4.2 * u; roll.scale.setScalar(1 - 0.6 * u); roll.position.y = 0.22 * (1 - 0.6 * u);
  // --- the boy king (L06), sent for before dawn: faces Caesar and his sister (Dio 42.35.1)
  boy.g.visible = t >= L(5) && t < L(6);
  boy.g.position.set(1.9, 0, -1.9); boy.g.rotation.y = -2.4; walkPose(boy, t, false); boy.head.rotation.y = t > at('share') ? -0.3 : 0;
  // --- light through the side door: night blue, dawn gold from "dawn", daylight from line 10
  doorGlow.material.color.copy(t < at('dawn') ? DAWN0 : t < L(9) ? DAWN0.clone().lerp(DAWN1, smooth(at('dawn'), at('dawn') + 1.2, t)) : DAY);
});

// ============================================================ SET 2: the city gate (dusk: shut out; day: the war)
function gate(sky, war) {
  const S = set({ sky, fog: [22, 95], ground: 'sand' });
  const sm = lam({ map: T.sandstone });
  wall(S, -40, -8, -2.4, -8, { h: 5, mat: sm }); wall(S, 2.4, -8, 40, -8, { h: 5, mat: sm });
  for (const x of [-2.9, 2.9]) tower(S, x, -8, { r: 1.3, h: 7.2, mat: sm });
  box(S, 4.2, 1.2, 1.0, sm, 0, 5.4, -8); for (const s of [-1, 1]) box(S, 1.9, 4.6, 0.3, lam({ map: T.plank, color: 0x8a6440 }), s * 0.98, 2.3, -8);
  for (let i = 0; i < 16; i++) house(S, -28 + i * 3.7 + rnd(), -14 - rnd() * 8, { w: 3 + rnd() * 1.5, d: 3, h: 5 + rnd() * 4, wall: 'sandstone', roof: 'flat' });
  forest(S, [...scatter(24, -40, 40, -2, 30, [1.1, 1.8], (x, z) => Math.abs(x) > 7 || z > 16), ...scatter(10, -30, 30, -26, -20, [1.4, 2.2])], 'palm');
  hills(S, { z: -90, colors: [0xc8a878, 0xb89868, 0xd0b080] });
  return S;
}
const GATE = gate('dusk', false);
const guards = Array.from({ length: 7 }, (_, i) => { const p = person({ shirt: 0xc8b088, trousers: 0x8a6a44, belt: 0x4a3420, hat: 'helmet', hatM: 0xa8843a, skin: SKIN.tan, hair: 0x2a1a10 });
  GATE.add(p.g); p.g.position.set(-3 + i, 0, -4.6 + (i % 2) * 0.25); spear(p.hands[1]); const s = shield(p.hands[0], 0x8a3a24); s.position.z = 0.15; return p; });
const gCleo = person(CLEO); GATE.add(gCleo.g); band(gCleo.head);
each((t) => {
  // Cleopatra walks toward the gate and stops; the guards lower their spears on "shut"
  const k = smooth(L(1) - 0.3, L(1) + 1.6, t); gCleo.g.position.set(0.25, 0, lerp(2.4, 0.6, k)); gCleo.g.rotation.y = PI; walkPose(gCleo, t, k > 0.02 && k < 0.98, 1.4);
  const dn = smooth(at('shut'), at('shut') + 0.35, t);
  guards.forEach((p, i) => { p.arms[1].rotation.x = lerp(0, -1.2, smooth(at('shut') + i * 0.04, at('shut') + i * 0.04 + 0.35, t)); p.arms[0].rotation.x = -0.5 * dn; });
});
const WAR = gate('day', true);
const marchers = Array.from({ length: 12 }, (_, i) => { const p = person({ shirt: 0xc8b088, trousers: 0x8a6a44, belt: 0x4a3420, hat: 'helmet', hatM: 0xa8843a, skin: SKIN.tan, hair: 0x2a1a10 });
  WAR.add(p.g); spear(p.hands[1]); shield(p.hands[0], 0x8a3a24).position.z = 0.15; return { p, row: i % 3, col: Math.floor(i / 3) }; });
smokeColumn(WAR, -6, 5, -16, { t0: L(7), size: 2.4, h: 9 }); smokeColumn(WAR, 9, 6, -19, { t0: at('war') - 0.2, size: 4.5, h: 14, n: 16, color: 0x6a6460 }); smokeColumn(WAR, -4, 6, -22, { t0: at('war'), size: 4, h: 12, color: 0x7a7470 });
fire(WAR, 9, 6.2, -17.5, 2.2, { t0: at('war') - 0.1 });
// L07 outside the palace among the people (Dio 42.35.2): the boy tears off his white band and throws it down
crowd(WAR, { shirt: 0xb8a078, trousers: 0x6a5a44, skin: SKIN.tan, hair: 0x2a1a10 }, { rows: 3, cols: 9, x: 0.6, z: -4.4, dz: 0.9, face: 0, t0: -1 });
const wBoy = person(BOY); WAR.add(wBoy.g); wBoy.g.scale.setScalar(0.82); const boyBand = band(wBoy.head);
const looseBand = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 4, 12), lam({ color: 0xf4f0e6, emissive: 0x2a2a26 })); WAR.add(looseBand);
const BAND0 = V(), BAND1 = V(1.3, 0.03, 0.9);
each((t) => {
  marchers.forEach(({ p, row, col }) => { const x = -9 + col * 1.6 + (t - L(7)) * 1.5, z = -1.4 + row * 1.0; p.g.visible = t >= L(7); p.g.position.set(x, 0, z); p.g.rotation.y = PI / 2; walkPose(p, t + row * 0.2, true, 1.9); p.arms[1].rotation.x = -0.3; });
  wBoy.g.visible = t < L(7); wBoy.g.position.set(0.4, 0, -0.2); wBoy.g.rotation.y = 0.35; walkPose(wBoy, t, false);
  const reach = smooth(TORE - 0.1, TORE + 0.3, t), fling = smooth(THREW - 0.1, THREW + 0.2, t);
  wBoy.arms[1].rotation.set(lerp(lerp(0, -2.9, reach), -0.6, fling), 0, lerp(0, -0.4, reach)); wBoy.arms[0].rotation.x = t > TORE ? -0.4 : 0;
  wBoy.head.rotation.x = t > TORE ? 0.15 * Math.sin((t - TORE) * 14) * Math.exp(-(t - TORE) * 2) : 0;
  boyBand.visible = t < THREW;
  if (t < THREW) { wBoy.g.updateMatrixWorld(true); BAND0.copy(wBoy.head.localToWorld(V(0, 0.08, 0))); }
  const fk = lin(THREW, DOWN, t); looseBand.visible = t >= THREW && t < L(7);
  looseBand.position.set(lerp(BAND0.x, BAND1.x, fk), lerp(BAND0.y, BAND1.y, fk) + 1.1 * fk * (1 - fk), lerp(BAND0.z, BAND1.z, fk)); looseBand.rotation.set(PI / 2 + fk * 4, fk * 3, 0);
});

// ============================================================ SET 3: the palace harbour at dusk
const HARB = set({ sky: 'dusk', fog: [24, 110], ground: 'water' });
{ const sm = lam({ map: T.sandstone, color: 0xe8d0a8 });
  const q = new THREE.Mesh(uvs(new THREE.BoxGeometry(40, 1.6, 12), 20, 1), sm); q.position.set(0, 0, -10); HARB.add(q);
  for (let i = 0; i < 3; i++) box(HARB, 5, 0.8 - i * 0.27, 0.5, sm, 0, (0.8 - i * 0.27) / 2, -3.75 + i * 0.5);
  const tg = temple(HARB, 0, -10.5, { w: 8, d: 5, h: 4 }); tg.position.y = 0.8;
  for (const x of [-12, -8.5, 8.5, 12]) { const c = cyl(HARB, 0.35, 0.4, 3.6, 8, lam({ map: T.marble }), x, 2.6, -5.0); }
  box(HARB, 26, 0.4, 0.9, lam({ map: T.marble }), 0, 4.6, -5.0);
  for (const x of [-2.8, 2.8]) { cyl(HARB, 0.06, 0.06, 1.4, 5, lam(0x3a3632), x, 1.5, -4.2); fire(HARB, x, 2.2, -4.2, 0.6); }
  forest(HARB, scatter(20, -20, 20, -16, -6, [1.3, 2.0], (x) => Math.abs(x) > 6, 0.8), 'palm');
  hills(HARB, { z: -95, colors: [0xb89868, 0xc8a878] }); }
const boat = rowboat(HARB);
const rower = person(FRIEND), passenger = person(CLEO); band(passenger.head); boat.add(rower.g); boat.add(passenger.g);
rower.g.position.set(0, -0.33, -0.2); rower.g.rotation.y = PI; passenger.g.position.set(0, -0.33, -1.1);
for (const p of [rower, passenger]) for (const l of p.legs) l.rotation.x = -1.3;
const qSack = sack(HARB); qSack.g.position.set(0.9, 1.08, -4.8);
const qFriend = person(FRIEND); HARB.add(qFriend.g); qFriend.g.position.set(-0.5, 0.8, -4.7); qFriend.g.rotation.y = PI / 2;
const BOAT0 = V(-7, 0, 9), BOAT1 = V(-0.2, 0, -0.9);
each((t) => {
  const k = 1 - (1 - lin(L(3) - 0.6, at('brought') + 1.0, t)) ** 2;
  boat.position.lerpVectors(BOAT0, BOAT1, k); boat.position.y = 0.02 + 0.03 * Math.sin(t * 2.1); boat.rotation.set(0.02 * Math.sin(t * 1.7), PI + 0.6 * (1 - k), 0.02 * Math.sin(t * 2.3));
  const ph = t * 2 * PI * 0.8; rower.arms[0].rotation.x = rower.arms[1].rotation.x = -0.9 + 0.5 * Math.sin(ph); rower.g.rotation.x = 0.12 * Math.sin(ph);
  boat.visible = true; passenger.g.visible = rower.g.visible = t < L(4);
  // on the quay: the friend ties the cords one after another on "tied"; something stirs inside
  const inL5 = t >= L(4); qSack.g.visible = qFriend.g.visible = inL5;
  qSack.cords.forEach((c, i) => { const s = smooth(at('tied') + i * 0.25, at('tied') + i * 0.25 + 0.2, t); c.scale.set(1, 1, 1); c.visible = s > 0.05; c.scale.setScalar(Math.max(0.01, s)); });
  qFriend.arms[0].rotation.x = qFriend.arms[1].rotation.x = -0.9 + 0.25 * Math.sin(t * 9); qFriend.head.rotation.x = 0.3; walkPose(qFriend, t, false); qFriend.arms[0].rotation.x = qFriend.arms[1].rotation.x = -0.6 + 0.15 * Math.sin(t * 9); qFriend.head.rotation.x = 0.4;
  qSack.g.rotation.z = 0.04 * Math.sin(t * 6);
});

// ============================================================ SET 4: the map of the Nile delta (north up)
const M = mapTable({ w: 6.4, h: 10.4 });
const SAND = 0xc8b078;
M.land([[-3.2, -1.0], [-2.4, -1.1], [-1.6, -1.5], [-0.9, -1.9], [0.0, -2.1], [0.9, -2.0], [1.7, -1.6], [2.4, -1.3], [3.2, -1.2], [3.2, 5.2], [-3.2, 5.2]], SAND);
M.region([[-1.5, -1.5], [0.2, 1.2], [1.6, -1.6], [0.9, -1.95], [0, -2.05], [-0.9, -1.85]], 0x6a9a4a);   // the green delta
const RIVER = 0x3b64a0;
M.region([[0.12, 5.2], [0.32, 5.2], [0.3, 1.2], [0.12, 1.2]], RIVER);
M.region([[0.12, 1.25], [0.3, 1.2], [-0.95, -1.8], [-1.1, -1.7]], RIVER);
M.region([[0.12, 1.2], [0.3, 1.25], [1.6, -1.55], [1.45, -1.65]], RIVER);
M.pin(-2.2, -1.25, { color: 0xf2ece0, s: 0.8 });   // Alexandria
const ARR = M.line([[-2.1, -0.9], [-1.3, -0.2], [-0.5, 0.6], [0.05, 1.5]], { t0: at('war', 2) - 0.2, t1: at('war', 2) + 0.9, color: 0xb02a2a, arrow: true, width: 0.07 });
M.pin(0.2, 1.6, { color: 0xb02a2a, t0: at('young'), s: 0.8 });

// ============================================================ SET 5: the river (reeds, palms, a splash and rings; nobody shown)
const RIV = set({ sky: 'day', fog: [20, 90], ground: 'water' });
for (const s of [-1, 1]) { box(RIV, 30, 0.6, 60, lam({ map: T.sand }), s * 20, 0.0, 0); forest(RIV, scatter(40, s * 6.5, s * 30, -40, 20, [1.2, 2.0]).map((p) => [...p.slice(0, 3), 0.3]), 'palm'); }
{ const rm = lam(0x5e8a3a); for (let i = 0; i < 90; i++) { const s = rnd() > .5 ? 1 : -1; box(RIV, 0.06, 0.8 + rnd() * 0.8, 0.06, rm, s * (4.6 + rnd() * 1.2), 0.4, -30 + rnd() * 45, rnd() * 0.3 - 0.15, 0, rnd() * 0.3 - 0.15); } }
hills(RIV, { z: -95, colors: [0xc8a878, 0xb89868] });
const DR = at('drowned');
splash(RIV, 0.6, 0.05, -1.6, DR + 0.05, { n: 12, r: 0.9, h: 1.4 });
const rings = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.04, 3, 16), basic({ color: 0xe8f0f0, transparent: true })); m.rotation.x = PI / 2; RIV.add(m); return m; });
each((t) => {
  rings.forEach((r, i) => { const k = lin(DR + i * 0.25, DR + i * 0.25 + 1.4, t); r.visible = k > 0 && k < 1; r.position.set(0.6, 0.06, -1.6); r.scale.setScalar(0.2 + k * 2.2); r.material.opacity = 1 - k; });
});

// ============================================================ shots (cut on words)
shot(0, HALL, [[1.7, 1.55, 4.9], [0, 1.15, 0.2]], [[1.5, 1.5, 4.6], [0, 1.15, 0.6]]);                                   // the friend carries the sack through the torchlit hall
shot(SACK, HALL, [[2.0, 0.8, 4.6], [0.5, 0.3, 2.3]], [[1.75, 0.65, 4.2], [0.5, 0.3, 2.3]]);                                 // he lowers it; something moves inside
shot(L(1), GATE, [[0.9, 1.75, 5.6], [0.2, 1.4, -3.0]], [[0.8, 1.7, 4.7], [0.2, 1.4, -3.0]]);                                // the guards close the road; Cleopatra stops
shot(at('shut') + 0.6, GATE, [[7, 8, 11], [0, 2.2, -6]], [[8, 10, 13], [0, 2.2, -6]], { ease: 'out' });                    // the walled city, the small figure outside
shot(L(2), HALL, [[3.9, 1.9, 0.6], [3.0, 1.1, -4.8]], [[3.6, 1.75, -0.6], [3.0, 1.15, -4.8]]);                              // Caesar reads at his table; two empty stools
shot(L(3), HARB, [[-8.5, 2.6, 14], [0, 1.4, -4]], [[-7.8, 2.4, 12.8], [0, 1.4, -4]]);                                             // dusk: the boat heads for the palace steps
shot(at('brought'), HARB, [[2.2, 1.3, 2.4], [-0.3, 0.6, -1.0]], [[1.9, 1.2, 1.9], [-0.3, 0.6, -1.0]]);                      // close: the friend rows, the queen sits in the stern
shot(L(4), HARB, [[2.6, 2.6, -0.8], [0.2, 1.1, -4.8]], [[2.3, 2.4, -1.4], [0.2, 1.1, -4.8]]);                               // he ties the cords on the quay
shot(CARRIED, HALL, [[4.7, 1.75, 2.6], [4.4, 1.0, -2.6]], [[4.5, 1.7, 2.1], [4.0, 1.0, -2.8]]);                              // through the side door to Caesar, who stands
shot(L(5), HALL, [[0.2, 1.8, 3.6], [0.9, 1.0, -2.6]], [[0.3, 1.75, 3.0], [0.9, 1.0, -2.6]]);                              // dawn: Caesar points the boy to his sister
shot(at('share'), HALL, [[1.3, 1.55, -5.0], [1.9, 1.0, -1.9]], [[1.35, 1.5, -4.7], [1.9, 1.0, -1.9]]);                    // past Caesar's shoulder: the boy faces them
shot(L(6), WAR, [[1.6, 1.15, 2.6], [0.5, 1.1, -0.3]], [[1.45, 1.1, 2.3], [0.6, 0.9, 0.2]]);                               // outside among the people: he tears off the white band and throws it down
shot(L(7), WAR, [[4, 1.5, 4], [-3, 1.6, -4]], [[3.5, 1.5, 3.6], [-1, 1.6, -4]]);                                           // his soldiers march on the palace
shot(at('war'), WAR, [[10, 6, 12], [2, 3, -10]], [[11, 7, 14], [2, 3.5, -10]], { ease: 'out' });                           // smoke and fire over the city
shot(L(8), M.set, [[-0.8, 10.5, 0.5], [-0.8, 0, 0.3]], [[-0.6, 8.6, 0.6], [-0.6, 0, 0.4]], { ease: 'out', up: 'map' });      // the delta: the march to the river
shot(DR, RIV, [[3.4, 1.5, 4.2], [0.1, 0.3, -2.0]], [[3.1, 1.4, 3.8], [0.1, 0.3, -2.0]]);                                    // a splash and rings on the river
shot(L(9), HALL, [[-0.5, 1.75, -3.2], [-1.3, 1.15, -8.4]], [[-0.7, 1.65, -3.8], [-1.4, 1.1, -8.6]]);                          // Cleopatra on the throne; Caesar walks away
shot(L(10), HALL, [[-0.2, 1.35, -0.6], [-2.0, 0.55, -5.6]], [[-0.4, 1.4, -1.0], [-2.0, 0.8, -5.2]]);                        // the films' carpet unrolls; she stands up
shot(PLUT2, HALL, [[2.3, 0.95, 5.0], [0.5, 0.35, 2.3]], [[2.0, 0.8, 4.6], [0.5, 0.3, 2.3]], { ease: 'out' });               // the bed-sack again, as in the opening

// ------------------------------------------------------------ overlays
flash(L(1)); flash(L(3)); flash(L(6)); flash(L(8)); flash(DR, { d: 0.12, o: 0.6 }); flash(PLUT2, { d: 0.12, o: 0.5 });
label('Cleopatra', at('cleopatra'), L(1) - 0.1, { x: 0.1, y: 0.16 });
label('Alexandria, 48 BC', at('alexandria'), L(2) - 0.1, { x: 0.1, y: 0.16 });
label('Julius Caesar', at('julius'), L(3) - 0.1, { x: 0.1, y: 0.16 });
label('Ptolemy XIII', at('brother'), at('tore'), { x: 0.1, y: 0.16 });
label('The Nile', at('war', 2), DR - 0.1, { x: 0.1, y: 0.16 });
emph(['sack', 1], ['bed-sack', 2], ['throne', 2], 'down', ['war', 1], 'drowned', 'carpet');
