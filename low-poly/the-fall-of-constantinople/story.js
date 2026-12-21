// "The Fall Of Constantinople" (1453). Sets: the land walls by day (opening, the long empty wall, the cannons pounding,
// today), the same walls by night (filling the gaps) and at dawn (the three waves, Giustiniani carried off, the break-in),
// Mehmed's camp with the giant bombard, the Byzantine hall where the cannon maker is turned away, a map of the Golden Horn
// with the chain and the overland route, the hill the ships are hauled over, Hagia Sophia, and a map of the empire's end.
// Nobody is hit on screen and there is no blood. Real people are generic figures; flags are plain stripes.
const { THREE, at, lineStart, PI, rnd, clamp, smooth, lin, lerp, eo, V, lam, basic, T, box, plane, cyl, ball, prism,
  group, each, set, hills, forest, scatter, person, walkPose, OUTFIT, SKIN, house, tent, wall, tower, ship, cannon, chest,
  coins, table, flag, puff, smokeColumn, fire, crowd, mapTable, shot, flash, label, emph } = window.LP;

const L = (i) => lineStart(i);
const MEHMED = at('mehmed'), CANNONS = at('cannons'), MAKER = at('maker'), PAY = at('pay'), CONST = at('constantine');
const POUNDED = at('pounded'), NIGHT = at('night'), CHAIN = at('chain'), OVERLAND = at('overland'), DAWN = at('early');
const WAVES = at('wave', 2), GIUST = at('giustiniani'), WOUNDED = at('wounded'), PANIC = at('panic'), BROKE = at('broke');
const HAGIA = at('hagia'), MOSQUE = at('mosque'), CAPITAL = at('capital'), END = at('end'), STAND = at('stand');

// ------------------------------------------------------------ people
const OTT = { robe: 0xa8322a, trousers: 0x3a2a2a, hat: 'turban', hatM: 0xf2ece0, belt: 0xd8a83a, skin: SKIN.tan };
const MEH = { ...OTT, robe: 0x2a6a4a, cape: 0xc8a040, trousers: 0x2a2a2a, hair: 0x1a1410 };
const BYZ = { coat: 0x5a5a64, trousers: 0x4a3a2a, sleeve: 0x5a5a64, hat: 'helmet', hatM: 0x9a9a9a, hair: 0x3a2818 };
const EMP = { ...OUTFIT.ruler, robe: 0x5a2a6a, cape: 0x8a2a3a, beard: true, hair: 0x3a2a1e };
const GEN = { ...OUTFIT.knight, cape: 0xb02a2a };
const URB = { coat: 0x6a4a2a, trousers: 0x3a3028, hat: 'cap', hatM: 0x3a2a1e, beard: true, hair: 0x7a5a3a };
const spearOf = (p) => { const g = group(p.hands[1]); cyl(g, 0.025, 0.025, 1.9, 5, lam(0x6a4a2a), 0, 0.3, 0); cyl(g, 0, 0.05, 0.18, 4, lam(0xb8b8b8), 0, 1.3, 0); return g; };

// ------------------------------------------------------------ the land walls: moat, outer wall, inner wall with big towers, the city behind
const STONE = lam({ map: T.stone, color: 0xf2eee6 });
function landWalls(S, { torches = false } = {}) {
  plane(S, 120, 3.2, lam({ color: 0x3e5a6a }), 0, 0.04, -5.2, -PI / 2, 0);                               // the moat
  wall(S, -60, -8, 60, -8, { h: 3.6, th: 1, mat: STONE });                                                  // outer wall
  for (let x = -49.5; x <= 54; x += 9) tower(S, x, -8, { r: 1.1, h: 5, mat: STONE });
  wall(S, -60, -13, 60, -13, { h: 7, th: 1.8, mat: STONE });                                                // inner wall
  for (let x = -54; x <= 54; x += 9) { if (x === 0) continue; const g = group(S, x, 0, -13); box(g, 3.2, 10, 3.2, STONE, 0, 5, 0); for (const sx of [-1, 0, 1]) box(g, 0.7, 0.6, 3.3, STONE, sx * 1.2, 10.3, 0); box(g, 0.3, 0.7, 0.06, lam(0x1a1410), 0, 7.5, 1.62); }
  for (let i = 0; i < 26; i++) house(S, -40 + i * 3.2 + rnd(), -20 - rnd() * 14, { w: 2.6, d: 2.6, h: 2 + rnd() * 2.5, wall: 'plaster', roof: 'tile' });
  { const g = group(S, 6, 0, -40); box(g, 9, 5, 9, lam({ map: T.plaster, color: 0xd8b8a0 }), 0, 2.5, 0); const d = ball(g, 4.6, lam(0x8a9098), 0, 5, 0, 1); d.scale.y = 0.6; }   // the great church far behind
  hills(S, { z: -110, colors: [0x7a8a7a, 0x8a9686, 0x6e806e] });
  if (torches) for (let x = -40.5; x <= 45; x += 9) fire(S, x, 7.5, -13.75, 0.5);
}

// ============================================================ SET 1: the walls by day (L01, L04 the empty wall, L05 pounding, L12 today)
const DAY = set({ sky: 'day', fog: [40, 170], ground: 'grass' }); landWalls(DAY);
const armyDay = group(DAY); crowd(armyDay, OTT, { rows: 5, cols: 18, x: 0, z: 6, face: PI, t0: -1 });
flag(armyDay, -6, 0, 5, { cols: [0xb02a2a, 0xe8dcc0], pole: 3.2 }); flag(armyDay, 7, 0, 5, { cols: [0xe8dcc0, 0x2a4a2a], pole: 3.2 });
const defsDay = [0, 1, 2, 3].map((i) => { const p = person(BYZ); DAY.add(p.g); spearOf(p); return p; });
const empOnWall = person(EMP); DAY.add(empOnWall.g);
const bigC = cannon(DAY); bigC.g.scale.setScalar(2.2); bigC.g.position.set(-1, 0, 10);
const chunk = box(DAY, 2.2, 1.6, 1.1, STONE, 1.5, 3.9, -8); const rubble = group(DAY, 1.5, 0, -7.2);
for (let i = 0; i < 9; i++) box(rubble, 0.6 + rnd() * 0.6, 0.4 + rnd() * 0.5, 0.6 + rnd() * 0.5, STONE, (rnd() - 0.5) * 3, 0.3, (rnd() - 0.5) * 1.6, rnd(), rnd(), rnd());
puff(DAY, -1, 2.2, 7, POUNDED - 0.1, { size: 1.6, color: 0xe8e4dc }); puff(DAY, 1.5, 3.6, -7.4, POUNDED + 0.45, { size: 1.4, color: 0xc8b89a });
each((t) => {
  // L01: the army comes up, then pulls back ("turned back"); gone from L02 on, and in the empty-wall and today shots
  armyDay.visible = t < L(1); armyDay.position.z = t < at('turned') ? lerp(4, 0, smooth(0, at('turned'), t)) : lerp(0, 10, smooth(at('turned'), L(1) - 0.2, t));
  defsDay.forEach((p, i) => { p.g.position.set([-22, -13.5, 13.5, 22][i], 7, -12.9); p.g.rotation.y = 0; walkPose(p, t, false); p.g.visible = t < STAND - 1; });
  empOnWall.g.position.set(0.4, 7.05, -13.3); empOnWall.g.rotation.y = 0.25; walkPose(empOnWall, t, false); empOnWall.g.visible = t >= L(4) && t < L(5);
  empOnWall.head.rotation.y = t >= L(4) ? 0.5 * Math.sin((t - L(4)) * 1.2) : 0;                                    // he looks along the empty wall
  bigC.g.visible = t >= L(5) && t < L(6); bigC.g.position.z = 10 + (t > POUNDED - 0.1 && t < POUNDED + 0.6 ? 0.5 * Math.sin(lin(POUNDED - 0.1, POUNDED + 0.6, t) * PI) : 0);
  const fall = smooth(POUNDED + 0.45, POUNDED + 1.0, t); chunk.position.set(1.5, lerp(3.9, 0.6, fall), lerp(-8, -7.2, fall)); chunk.rotation.x = fall * 0.9;
  chunk.visible = t < L(5) + 0.01 || (t >= L(5) && t < L(6)); rubble.visible = t >= POUNDED + 0.9 && t < L(6);
});

// ============================================================ SET 2: the walls by night: the defenders fill the gap (L05)
const NGT = set({ sky: 'night', fog: [30, 120], ground: 'grass', light: 1.2 }); landWalls(NGT, { torches: true });
const gapPile = group(NGT, 1.5, 0, -7.4); for (let i = 0; i < 10; i++) box(gapPile, 0.6 + rnd() * 0.5, 0.5, 0.6, STONE, (rnd() - 0.5) * 2.6, 0.25 + Math.floor(i / 4) * 0.45, (rnd() - 0.5) * 1.2, rnd(), rnd(), 0);
const fillers = [0, 1, 2].map((i) => { const p = person({ ...BYZ, hat: undefined, coat: 0x6a5a44 }); NGT.add(p.g); return p; });
const carried = [0, 1, 2].map((i) => i === 1 ? group(NGT) : box(NGT, 0.6, 0.45, 0.5, STONE));
{ const b = carried[1]; cyl(b, 0.28, 0.24, 0.7, 8, lam({ map: T.plank, color: 0xa88060 }), 0, 0, 0); }
fire(NGT, -2.5, 0, -6.4, 0.6); fire(NGT, 5, 0, -6.6, 0.6);
each((t) => {
  fillers.forEach((p, i) => { const k = ((t - L(5)) * 0.35 + i * 0.33) % 1, x = lerp(-6 + i * 1.5, 0.6 + i * 0.7, k);
    p.g.position.set(x, 0, -6.6 + i * 0.25); p.g.rotation.y = PI / 2; walkPose(p, t + i * 0.3, true, 1.6); p.arms[0].rotation.x = p.arms[1].rotation.x = -1.2;
    p.g.updateMatrixWorld(true); carried[i].position.copy(p.g.localToWorld(V(0, 1.05, 0.42))); });
  gapPile.scale.y = 0.5 + 0.5 * smooth(NIGHT - 0.5, L(6), t);
});

// ============================================================ SET 3: Mehmed's camp and the giant bombard (L02, L03)
const CAMP = set({ sky: 'day', fog: [30, 140], ground: 'dirt' });
for (let i = 0; i < 22; i++) tent(CAMP, -24 + (i % 11) * 4.6 + rnd(), -10 - Math.floor(i / 11) * 7 - rnd() * 2, { color: i % 3 ? 0xf2ece0 : 0xc84a3a });
tent(CAMP, 0, -5, { color: 0xc84a3a }).scale.setScalar(2.2);
hills(CAMP, { z: -90, colors: [0x8a7a5a, 0x9a8a68] }); forest(CAMP, scatter(12, -60, 60, -70, -40), 'oak');
crowd(CAMP, OTT, { rows: 6, cols: 14, x: 0, z: 2.5, face: 0, t0: at('brought') - 0.2, dt: 0.12 });
const meh = person(MEH); CAMP.add(meh.g);
const bomb = group(CAMP, 0, 0, 16); { const bm = lam({ color: 0x9a7a3a, emissive: 0x1a1206 });                 // the bombard: a huge bronze barrel on a wooden bed
  box(bomb, 2.4, 0.7, 8.6, lam({ map: T.plank, color: 0x8a6440 }), 0, 0.35, 0); cyl(bomb, 0.95, 1.05, 8, 10, bm, 0, 1.6, 0, PI / 2);
  cyl(bomb, 1.12, 1.12, 0.3, 10, bm, 0, 1.6, 3.9, PI / 2); cyl(bomb, 1.12, 1.12, 0.3, 10, bm, 0, 1.6, -1.2, PI / 2); cyl(bomb, 0.62, 0.62, 0.05, 10, lam(0x0e0c0a), 0, 1.6, 4.06, PI / 2);
  ball(bomb, 0.6, lam(0x8a8478), -2.4, 0.6, 3.2); ball(bomb, 0.6, lam(0x8a8478), -2.8, 0.6, 2.2); }
const crew = [0, 1].map(() => { const p = person({ ...OTT, robe: 0x7a5a3a }); CAMP.add(p.g); return p; });
each((t) => {
  meh.g.position.set(0, 0, -1.4); meh.g.rotation.y = 0; walkPose(meh, t, false); meh.arms[1].rotation.x = t > at('take') ? -1.5 : -0.2; meh.arms[1].rotation.z = 0.15;
  crew.forEach((p, i) => { p.g.position.set(-3.2 + i * 6.4, 0, 13); p.g.rotation.y = i ? -0.6 : 0.6; walkPose(p, t, false); });
  bomb.visible = crew[0].g.visible = crew[1].g.visible = t >= at('giant') - 0.4;
});

// ============================================================ SET 4: the Byzantine hall: the cannon maker is turned away (L04)
const HALL = set({ sky: false, bg: 0x1a1410, fog: [10, 34], ground: false, light: 1.0 });
{ plane(HALL, 14, 14, lam({ map: T.marble, color: 0xb8a890 }), 0, 0, -3, -PI / 2, 0, 5, 5);
  box(HALL, 14, 6, 0.3, lam({ map: T.plaster, color: 0xc8a878 }), 0, 3, -7); for (const x of [-4, 4]) cyl(HALL, 0.35, 0.4, 6, 8, lam({ map: T.marble }), x, 3, -5.5);
  box(HALL, 1.6, 0.4, 1.2, lam(0x5a2a6a), 0, 0.2, -5.6); box(HALL, 1.3, 2.4, 0.3, lam({ color: 0xc8a040, emissive: 0x1a1206 }), 0, 1.6, -6.3); box(HALL, 1.2, 0.5, 0.9, lam(0x5a2a6a), 0, 0.65, -5.7); }
const emp = person(EMP); HALL.add(emp.g); const urb = person(URB); HALL.add(urb.g);
const model = cannon(HALL); model.g.scale.setScalar(0.45); table(HALL, -0.2, -3.3, 1.2, 0.7);
const coffer = chest(HALL, 1.6, 0, -4.6, { gold: false });
each((t) => {
  emp.g.position.set(0, 0.3, -5.6); emp.g.rotation.y = 0; walkPose(emp, t, false); for (const l of emp.legs) l.rotation.x = -1.4; emp.g.position.y = 0.05;
  emp.head.rotation.y = t > PAY - 0.3 ? 0.45 * Math.sin((t - PAY) * 7) * (1 - smooth(PAY + 0.6, PAY + 1.2, t)) : 0;   // a slow "no"
  emp.arms[1].rotation.x = t > PAY - 0.3 ? -0.6 : 0;
  coffer.lid.rotation.x = -1.6 * smooth(at('byzantines') - 0.2, at('byzantines') + 0.4, t);   // the coffer is opened: it is empty
  const leave = smooth(PAY + 0.5, L(4), t);
  urb.g.position.set(lerp(-0.4, -2.6, leave), 0, lerp(-2.5, 1.6, leave)); urb.g.rotation.y = leave > 0 ? lerp(PI, PI + 0.8, leave) : PI; walkPose(urb, t, leave > 0 && leave < 1, 1.6);
  if (leave <= 0) { urb.arms[0].rotation.x = urb.arms[1].rotation.x = -0.9; }
  model.g.position.set(-0.2, 0.72, -3.3); model.g.rotation.y = 0.4;
});

// ============================================================ SET 5: map of the Golden Horn (north up = -z): the chain and the overland route (L07)
const M = mapTable({ w: 6.4, h: 10.4 });
const CITY = [[-3.2, 0.1], [0.4, -0.2], [1.4, -0.1], [1.9, 0.5], [1.6, 1.8], [0.4, 2.4], [-3.2, 3.0]];
const NORTH = [[-3.2, -1.3], [-1.0, -1.6], [0.6, -1.3], [1.5, -1.5], [2.0, -2.2], [2.2, -5.2], [-3.2, -5.2]];
const ASIA = [[2.9, -5.2], [3.2, -5.2], [3.2, 5.2], [2.7, 5.2], [2.9, 1.4], [2.7, -1.0], [3.0, -3.2]];
M.land(CITY); M.land(NORTH); M.land(ASIA);
for (let x = -2.9; x < 0.2; x += 0.4) for (let z = 0.4; z < 2.4; z += 0.4) if (rnd() < 0.7) box(M.map, 0.18, 0.12 + rnd() * 0.12, 0.18, lam({ map: T.plaster, color: 0xd8c0a0 }), x + rnd() * 0.1, 0.06, z + rnd() * 0.1);
M.line([[-3.0, 0.2], [-3.0, 3.0]], { color: 0x5a4a3a, dashed: false, width: 0.12 });                                       // the land walls
M.pin(-0.8, 1.2, { color: 0x6a2a7a, s: 1.1 });
M.line([[1.55, -0.15], [1.75, -1.45]], { t0: CHAIN - 0.1, t1: CHAIN + 0.6, color: 0x2a2a2a, dashed: false, width: 0.1 });      // the chain across the mouth
M.line([[2.45, 0.4], [2.45, -2.0], [1.4, -2.6], [-0.2, -2.2], [-0.6, -0.9]], { t0: OVERLAND - 0.3, t1: at('behind') + 0.2, color: 0xb02a2a, arrow: true, width: 0.09 });

// ============================================================ SET 6: the hill the ships are hauled over (L07)
const HILL = set({ sky: 'day', fog: [30, 140], ground: 'grass' });
{ const h = cyl(HILL, 30, 40, 6, 14, lam({ map: T.grass, color: 0x7a9a5a }), 0, -1.6, -6); h.scale.z = 0.5; forest(HILL, scatter(14, -40, 40, -40, -18), 'oak'); hills(HILL, { z: -100 }); }
const logs = Array.from({ length: 9 }, (_, i) => cyl(HILL, 0.18, 0.18, 4.2, 6, lam({ map: T.logs, color: 0xc0a080 }), -16 + i * 3.6, 1.6, 0, 0, 0, PI / 2));
const hauled = ship(HILL, { masts: 1, len: 9, sails: false }); hauled.g.scale.setScalar(0.7);
const pullers = Array.from({ length: 6 }, () => { const p = person({ ...OTT, robe: 0x8a6a4a }); HILL.add(p.g); return p; });
const ropeM = lam(0x3a3028), ropes = pullers.map(() => box(HILL, 0.04, 0.04, 1, ropeM));
each((t) => {
  const k = lin(OVERLAND - 0.4, L(7) + 0.2, t), x = lerp(-8, 1, k);
  hauled.g.position.set(x, 2.1, 0); hauled.g.rotation.set(0, 0, 0);
  pullers.forEach((p, i) => { p.g.position.set(x + 5 + (i % 3) * 1.2, 1.7, (i < 3 ? -1.0 : 1.0)); p.g.rotation.y = PI / 2; walkPose(p, t + i * 0.2, true, 1.3); p.arms[0].rotation.x = p.arms[1].rotation.x = -1.3;
    const a = V(x + 3.4, 2.9, 0), b = V(p.g.position.x - 0.3, 2.8, p.g.position.z); ropes[i].position.copy(a).add(b).multiplyScalar(0.5); ropes[i].scale.z = a.distanceTo(b); ropes[i].lookAt(b); });
});

// ============================================================ SET 7: the walls at dawn: three waves, Giustiniani carried away, the break-in (L08-L10)
const DAWNS = set({ sky: 'night', fog: [30, 140], ground: 'grass', light: 1.35 }); landWalls(DAWNS, { torches: true });
const breach = group(DAWNS, 1.5, 0, -8); for (let i = 0; i < 12; i++) box(breach, 0.7 + rnd() * 0.6, 0.5, 0.7, STONE, (rnd() - 0.5) * 3.2, 0.25 + Math.floor(i / 5) * 0.45, (rnd() - 0.5) * 1.6, rnd(), rnd(), 0);
const wv = [0, 1, 2].map((i) => { const g = group(DAWNS); crowd(g, i === 2 ? { ...OTT, robe: 0x2a3a6a } : OTT, { rows: 3, cols: 14, x: 0, z: 0, face: PI, t0: -1 }); return g; });
const wTimes = [DAWN, at('final'), at('wave', 2)];   // the attack began in the night (WP) and went on to dawn (WHE)
const gDef = [0, 1, 2, 3].map(() => { const p = person(BYZ); DAWNS.add(p.g); spearOf(p); return p; });
const giu = person(GEN); DAWNS.add(giu.g); const bearers = [0, 1].map(() => { const p = person({ ...BYZ, hat: undefined }); DAWNS.add(p.g); return p; });
const inside = group(DAWNS); crowd(inside, OTT, { rows: 4, cols: 8, x: 0, z: 0, face: PI, t0: -1 });
smokeColumn(DAWNS, -8, 2, -24, { t0: BROKE, n: 10, size: 2.4, h: 10 }); smokeColumn(DAWNS, 10, 2, -28, { t0: BROKE + 0.4, n: 10, size: 2.4, h: 10 });
const ottFlag = flag(DAWNS, 0, 7, -13, { cols: [0xb02a2a, 0xe8dcc0], pole: 2.6 });
each((t) => {
  wv.forEach((g, i) => { g.visible = t >= wTimes[i] - 0.3 && t < L(8); g.position.set((i - 1) * 3, 0, lerp(30, 2 + i * 3, smooth(wTimes[i] - 0.3, wTimes[i] + 2.2, t))); });
  gDef.forEach((p, i) => { p.g.position.set([-7.5, -5, 5.5, 7.5][i], 7, -12.9); p.g.rotation.y = 0; const run = smooth(PANIC, PANIC + 0.8, t);
    p.g.rotation.y = run > 0 ? PI : 0; p.g.position.z = -12.9 - run * 1.4; walkPose(p, t + i * 0.2, run > 0, 2.2); p.g.visible = t < BROKE; });
  // Giustiniani on the inner wall; on "wounded" he sinks, then two men carry him off along the wall-walk
  const sink = smooth(WOUNDED, WOUNDED + 0.5, t), carry = smooth(at('carried') - 0.1, PANIC + 0.4, t);
  giu.g.visible = t >= L(8) && t < BROKE; giu.g.rotation.set(-sink * 1.35, carry > 0 ? PI / 2 : 0, 0);
  giu.g.position.set(1.2 - carry * 4.2, 7 + sink * 0.55, -12.9 + sink * 0.2); walkPose(giu, t, false); giu.arms[1].rotation.x = -0.2;
  bearers.forEach((p, i) => { p.g.visible = t >= WOUNDED + 0.1 && t < BROKE; p.g.position.set(1.2 - carry * 4.2 + (i ? -0.9 : 0.9), 7, -12.9 + (i ? -0.4 : 0.4)); p.g.rotation.y = carry > 0 ? -PI / 2 : 0;
    walkPose(p, t + i * 0.3, carry > 0 && carry < 1, 1.6); p.arms[0].rotation.x = p.arms[1].rotation.x = -0.9; });
  inside.visible = t >= BROKE - 0.2; inside.position.set(1.5, 0, lerp(3, -9.5, smooth(BROKE - 0.2, L(10), t)));
  ottFlag.visible = t >= L(10) - 0.1;
});

// ============================================================ SET 8: Hagia Sophia becomes a mosque (L11)
const HS = set({ sky: 'day', fog: [40, 160], ground: 'pebble' });
const hs = group(HS, 0, 0, -8); { const pm = lam({ map: T.plaster, color: 0xd8b49a }), dm = lam(0x8a9098);
  box(hs, 14, 7, 14, pm, 0, 3.5, 0); box(hs, 10, 2, 10, pm, 0, 8, 0); cyl(hs, 4.2, 4.4, 1.4, 12, pm, 0, 9.7, 0);
  const d = new THREE.Mesh(new THREE.SphereGeometry(4.2, 12, 6, 0, 2 * PI, 0, PI / 2), dm); d.position.set(0, 10.4, 0); d.scale.y = 0.75; hs.add(d);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; box(hs, 0.4, 0.7, 0.2, lam(0x2a2a30), Math.cos(a) * 4.32, 9.7, Math.sin(a) * 4.32, 0, -a + PI / 2, 0); }
  for (let i = -2; i <= 2; i++) box(hs, 0.7, 1.6, 0.1, lam(0x2a2a30), i * 2.4, 4.6, 7.02); box(hs, 2, 3, 0.1, lam(0x3a2a1e), 0, 1.5, 7.03); }
const minarets = [[-7.9, -0.6]].map(([x, z]) => { const g = group(HS, x, 0, z); cyl(g, 0.45, 0.55, 10, 8, lam({ map: T.plaster, color: 0xe8dcc8 }), 0, 5, 0);
  cyl(g, 0.7, 0.7, 0.3, 8, lam(0xd8ccb8), 0, 8, 0); cyl(g, 0, 0.5, 2, 8, lam(0x8a9098), 0, 11, 0); return g; });   // one small minaret (WP: before 1481, southwest corner)
const meh2 = person(MEH); HS.add(meh2.g);
crowd(HS, OTT, { rows: 2, cols: 10, x: 0, z: 6, face: PI, t0: CAPITAL - 0.3 });
each((t) => {
  const rise = smooth(MOSQUE - 0.2, MOSQUE + 0.9, t); minarets.forEach((g, i) => { g.scale.y = Math.max(0.001, smooth(MOSQUE - 0.2 + i * 0.12, MOSQUE + 0.9 + i * 0.12, t)); g.visible = rise > 0; });
  const w = smooth(L(11), HAGIA + 0.6, t); meh2.g.position.set(0, 0, lerp(8, 3.4, w)); meh2.g.rotation.y = PI; walkPose(meh2, t, w > 0 && w < 1, 1.4);
});

// ============================================================ SET 9: map: the end of the Byzantine Empire (L12)
const E = mapTable({ w: 6.4, h: 10.4 });
const BALK = [[-3.2, -5.2], [3.2, -5.2], [3.2, -2.6], [1.2, -0.6], [0.4, 0.2], [-0.6, 1.6], [-1.6, 3.4], [-3.2, 3.6]];
const ANAT = [[1.6, 0.6], [3.2, -0.6], [3.2, 5.2], [0.0, 5.2], [0.2, 2.6]];
E.land(BALK); E.land(ANAT);
const ottA = E.region([[1.7, 0.8], [3.1, -0.3], [3.1, 5.0], [0.3, 5.0], [0.5, 2.6]], 0xb03a2a);
const ottB = E.region([[-3.0, -2.0], [1.5, -2.2], [0.9, -0.8], [0.1, 0.1], [-0.8, 1.4], [-3.0, 1.6]], 0xb03a2a);
const byz = E.region([[0.95, -0.85], [1.45, -0.6], [1.35, -0.2], [0.75, -0.35]], 0x6a2a7a); byz.position.y = 0.01;
E.tint(byz, [[-1, 0x6a2a7a], [END + 0.2, 0xb03a2a]]);
E.pin(1.1, -0.5, { color: 0xf2ece0, s: 0.9 });

// ============================================================ shots (cut on words)
shot(0, DAY, [[0, 4, 26], [0, 5, -10]], [[0, 5, 22], [0, 6, -10]]);                                                    // the walls; an army comes and is turned back
shot(at('thousand') - 0.1, DAY, [[3, 5, 26], [0, 1.5, 6]], [[2.5, 5, 25], [0, 1.5, 7]]);                                            // the army pulls back from the moat
shot(L(1), CAMP, [[0, 1.7, 3.2], [0, 1.6, -1.4]], [[0, 1.7, 2.4], [0, 1.65, -1.4]], { ease: 'out' });                     // Mehmed in front of his tent
shot(at('brought'), CAMP, [[9, 6, 12], [0, 1, 0]], [[7, 6, 11], [0, 1, 0]]);                                            // the army gathers
shot(at('giant') - 0.15, CAMP, [[11, 4.6, 27], [0, 1.4, 15.5]], [[10, 4.3, 25.5], [0, 1.4, 15.5]], { ease: 'out' });             // the giant bombard
shot(at('offered') - 0.1, HALL, [[1.6, 2.0, 1.4], [-0.1, 1.2, -4]], [[1.3, 1.9, 0.9], [-0.1, 1.2, -4]]);                                   // the maker offers his gun; the empty coffer
shot(L(4), DAY, [[2.2, 9.3, -8.4], [-0.4, 8.2, -13.3]], [[2.4, 9.3, -8.9], [-1, 8.2, -13.3]]);                               // Constantine on the long, thin-held wall
shot(at('ten'), DAY, [[-40, 16, 8], [10, 6, -13]], [[-36, 15, 6], [12, 6, -13]]);                                         // miles of wall, a few men
shot(L(5), DAY, [[-2.5, 3.2, 15], [1, 2, -7]], [[-2.2, 3.1, 14.2], [1, 2, -7]]);                                                 // the cannon fires; a piece of wall falls
shot(at('defenders') - 0.1, NGT, [[6, 3.6, 5], [-0.5, 1.4, -7]], [[5.2, 3.4, 4.2], [-0.5, 1.4, -7]]);                                  // by night they fill the gap
shot(L(6), M.set, [[0, 12.5, 0], [0, 0, 0]], [[0, 11.2, 0], [0, 0, 0]], { ease: 'out', up: 'map' });                       // the Golden Horn: the chain, the route over Galata
shot(at('hauled'), HILL, [[-1, 4.5, 15], [-2, 2.4, 0]], [[1, 4.5, 14], [2, 2.4, 0]]);                                          // a ship hauled over the hill on logs
shot(at('behind') + 0.4, M.set, [[-0.2, 6.5, -0.2], [-0.4, 0, -0.9]], [[-0.3, 5.8, -0.4], [-0.5, 0, -0.9]], { ease: 'out', up: 'map' });   // the ships inside the harbour
shot(L(7), DAWNS, [[0, 8, 34], [0, 3, 0]], [[0, 8, 28], [0, 3, 0]]);                                                      // dawn: the waves come on
shot(WAVES - 0.4, DAWNS, [[16, 6, 14], [0, 2, 2]], [[14, 6, 12], [0, 2, 2]]);                                              // three waves at the walls
shot(L(8), DAWNS, [[3.4, 8.8, -9.6], [1.0, 7.9, -12.9]], [[3.1, 8.8, -9.9], [0.8, 7.9, -12.9]]);                             // Giustiniani on the wall
shot(at('carried') - 0.1, DAWNS, [[1.8, 10.6, -8.4], [-1.5, 7.4, -12.9]], [[0.8, 10.5, -8.6], [-2.8, 7.4, -12.9]]);             // he is carried away; panic
shot(BROKE - 0.4, DAWNS, [[9, 7, 8], [1, 1.5, -7]], [[8, 7.5, 7], [1, 1.8, -8]]);                                    // from inside: they pour through the breach
shot(L(10), DAWNS, [[2.5, 9.5, -6], [0, 8.6, -13]], [[2, 9.8, -5], [0, 8.8, -13]], { ease: 'out' });   // the flag over the wall where he fell
shot(L(11), HS, [[0, 3, 34], [0, 7.5, -8]], [[0, 3.4, 30], [0, 8, -8]]);                                                    // Hagia Sophia; Mehmed walks up; minarets rise
shot(CAPITAL - 0.3, HS, [[18, 6, 22], [0, 7, -8]], [[16, 7, 20], [0, 7.5, -8]]);                                          // his capital
shot(L(12), E.set, [[0, 12.5, 0], [0, 0, 0]], [[0.5, 10.5, -0.2], [0.6, 0, -0.3]], { ease: 'out', up: 'map' });                  // the last purple corner turns red
shot(L(13), DAY, [[0, 4, 26], [0, 5, -10]], [[0, 5, 21], [0, 6, -10]], { ease: 'out' });                                    // the walls today (echo of the first shot)

// ------------------------------------------------------------ overlays
flash(L(1)); flash(at('offered') - 0.1); flash(L(6)); flash(L(7)); flash(L(11)); flash(L(13), { d: 0.15, o: 0.6 });
label('Constantinople', 0.5, at('thousand') - 0.2, { x: 0.1, y: 0.16 });
label('Mehmed II', MEHMED, at('brought') - 0.1, { x: 0.1, y: 0.16 });
label('Constantine XI', CONST, at('ten') - 0.1, { x: 0.1, y: 0.16 });
label('Golden Horn', CHAIN - 0.2, at('hauled') - 0.1, { x: 0.1, y: 0.16 });
label('Giovanni Giustiniani', GIUST, at('carried') - 0.2, { x: 0.1, y: 0.16 });
label('Hagia Sophia', HAGIA, CAPITAL - 0.4, { x: 0.1, y: 0.16 });
label('Istanbul', at('istanbul'), at('istanbul') + 4, { x: 0.1, y: 0.16 });
emph(['walls', 1], 'twenty-one-year-old', 'cannons', 'pay', 'chain', 'overland', 'wounded', 'mosque', 'end', 'istanbul');
