// "The King Who Paid Double" (Ur, end of the third millennium BC). Sets: Ibbi-Sin's mud-brick hall at Ur, the town of
// Isin (grain heaps, walls, the river quay), a map of southern Mesopotamia (north up), and Ur with its stepped temple tower.
// The royal letters are told as "old clay letters"; the lament and the king list are named. Real people are generic
// figures (no likeness). No year shown: the chronologies disagree.
const { THREE, at, lineStart, PI, rnd, clamp, smooth, lin, lerp, backOut, V, lam, basic, T, box, plane, cyl, ball,
  group, each, set, hills, forest, scatter, person, walkPose, OUTFIT, SKIN, house, wall, tower, rowboat, table,
  spear, shield, fire, smokeColumn, crowd, mapTable, shot, flash, label, emph } = window.LP;

const L = (i) => lineStart(i);
const DOUBLE = at('double'), FOOD = at('food'), SILVER = at('silver'), STORED = at('stored'), GUARD = at('guard');
const TWO = at('twice'), CHARGED = at('charged'), REBUILT = at('rebuilt'), SEIZED = at('seized'), APE = at('ape');
const ELAM = at('elam'), STORMED = at('stormed'), AWAY = at('away'), CHAINS = at('chains'), LIST = at('list'), NEXT = at('next');

// ------------------------------------------------------------ shared figures and props
const KING = { robe: 0x2a3a7a, trousers: 0x2a3a7a, cape: 0x8a2a2a, hat: 'crown', belt: 0xd8a83a, hair: 0x1a1410, beard: true, skin: SKIN.tan, boots: 0x6a4a2a };
const ISHBI = { robe: 0x5a7a3a, trousers: 0x5a7a3a, belt: 0xc8a040, hair: 0x1a1410, beard: true, skin: SKIN.tan, boots: 0x6a4a2a };
const ELAMITE = { shirt: 0x8a5a3a, trousers: 0x5a4030, belt: 0x2a1c12, hat: 'helmet', hatM: 0x9a8a6a, skin: SKIN.tan, hair: 0x1a1410, beard: true };
const CLAY = lam({ color: 0xb08a5a, emissive: 0x1a1006 }), MARK = lam(0x5a3e26), SILV = lam({ color: 0xd0d4d8, emissive: 0x2a2c30 });
const GRAIN = lam({ color: 0xd8b060, emissive: 0x2a1c04 }), SACKM = lam({ map: T.canvas, color: 0xd8c090, emissive: 0x1a1408 });
function tablet(p, x, y, z, s = 1) {   // a clay letter: a flat pale-brown block with rows of wedge marks
  const g = group(p, x, y, z); box(g, 0.34 * s, 0.06 * s, 0.46 * s, CLAY);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) if (rnd() > 0.2) box(g, 0.05 * s, 0.012 * s, 0.025 * s, MARK, (-0.11 + c * 0.075) * s, 0.034 * s, (-0.17 + r * 0.085) * s, 0, rnd() * 0.6 - 0.3, 0);
  return g;
}
const bar = (p, x, y, z) => box(p, 0.3, 0.08, 0.12, SILV, x, y + 0.04, z);
function gsack(p, x, y, z, s = 1) { const g = group(p, x, y, z); cyl(g, 0.17 * s, 0.24 * s, 0.46 * s, 7, SACKM, 0, 0.23 * s, 0); ball(g, 0.1 * s, SACKM, 0, 0.5 * s, 0); return g; }
const heap = (p, x, z, r = 1, h = 0.9) => cyl(p, 0.03, r, h, 9, GRAIN, x, h / 2, z);
const pop = (g, t, t0) => { const k = lin(t0, t0 + 0.3, t); g.visible = k > 0; g.scale.setScalar(Math.max(0.01, backOut(k))); };

// ============================================================ SET 1: Ibbi-Sin's hall at Ur (mud brick, torchlight)
const HALL = set({ sky: false, bg: 0x1a120c, fog: [14, 40], ground: null, light: 0.95 });
{ const fl = lam({ map: T.sandstone, color: 0xc8a878 }), wm = lam({ map: T.plaster, color: 0xc89a68 }), band = lam(0x2a4a7a);
  plane(HALL, 16, 20, fl, 0, 0, -3, -PI / 2, 0, 8, 10);
  box(HALL, 16, 6, 0.4, wm, 0, 3, -10.2); box(HALL, 0.4, 6, 20, wm, -7.2, 3, -3); box(HALL, 0.4, 6, 20, wm, 7.2, 3, -3);
  box(HALL, 16, 0.25, 0.1, band, 0, 2.2, -9.95); box(HALL, 0.1, 0.25, 20, band, -6.95, 2.2, -3); box(HALL, 0.1, 0.25, 20, band, 6.95, 2.2, -3);
  plane(HALL, 16, 20, lam(0x6a4a30), 0, 6, -3, PI / 2, 0); for (let z = -10; z < 7; z += 1.8) box(HALL, 16, 0.3, 0.3, lam(0x4a3220), 0, 5.85, z);
  for (const z of [-8, -4.5, -1]) for (const x of [-4.6, 4.6]) { box(HALL, 0.9, 6, 0.9, wm, x, 3, z);
    box(HALL, 0.12, 0.12, 0.45, lam(0x3a3632), x - Math.sign(x) * 0.6, 2.4, z); fire(HALL, x - Math.sign(x) * 0.8, 2.45, z, 0.5); }
  // the throne on a dais at the back
  const gold = lam({ color: 0xd8a83a, emissive: 0x2a1a04 });
  box(HALL, 2.6, 0.3, 2, fl, 0, 0.15, -8.6); box(HALL, 1.0, 0.5, 0.8, gold, 0, 0.55, -8.5); box(HALL, 1.1, 1.7, 0.2, gold, 0, 1.15, -8.95);
  // storage jars along the left wall: empty, one tipped over (L02 "food was running out")
  const jm = lam({ color: 0xb0603a, emissive: 0x1a0804 }), jd = lam(0x1a0e08);
  for (let i = 0; i < 6; i++) { const j = group(HALL, -6.3, 0, -7 + i * 1.0); cyl(j, 0.38, 0.24, 0.8, 8, jm, 0, 0.4, 0); cyl(j, 0.2, 0.36, 0.22, 8, jm, 0, 0.91, 0); cyl(j, 0.22, 0.22, 0.08, 8, jm, 0, 1.05, 0); cyl(j, 0.16, 0.16, 0.02, 8, jd, 0, 1.1, 0);
    if (i === 4) { j.rotation.z = PI / 2; j.position.set(-5.7, 0.38, -2.6); } }
  heap(HALL, -6.2, -1.2, 0.35, 0.18); }
table(HALL, 0, -2.4, 1.9, 1.0);
const hTab = tablet(HALL, -0.15, 0.85, -2.4);
const bars = [0, 1, 2, 3].map((i) => bar(HALL, 0.45 + (i % 2) * 0.34, 0.82 + Math.floor(i / 2) * 0.08, -2.55));
const hHeap = heap(HALL, -1.8, -2.6, 0.7, 0.7);
const sacksL = [gsack(HALL, 0.19, 0.82, -2.2, 0.5), gsack(HALL, 0.41, 0.82, -2.2, 0.5)], barL = bar(HALL, 0.3, 0.82, -2.5);   // the buying price: two measures a shekel ("twice")
const sackR = gsack(HALL, -0.25, 0.82, -2.2, 0.5), barR = bar(HALL, -0.25, 0.82, -2.5);                                                // what he was charged: a shekel a measure
const king = person(KING); HALL.add(king.g);
const hIshbi = person(ISHBI); HALL.add(hIshbi.g);
const stylus = group(king.hands[1]); box(stylus, 0.03, 0.34, 0.03, lam(0x8a6a3a), 0, 0.1, 0.06, 0.5, 0, 0);
each((t) => {
  // the king: leans over the tablet (L01), checks the jars (FOOD), hands over the silver (L03), reads the reply (L06), alone (L08)
  walkPose(king, t, false); king.head.rotation.set(0, 0, 0); king.arms[0].rotation.set(0, 0, 0); king.arms[1].rotation.set(0, 0, 0);
  if (t < FOOD) { king.g.position.set(0, 0, -3.15); king.g.rotation.y = 0; king.head.rotation.x = 0.45; king.arms[0].rotation.x = king.arms[1].rotation.x = -0.8; }
  else if (t < L(2)) { king.g.position.set(-5.3, 0, -3.4); king.g.rotation.y = -PI / 2 - 0.4; king.head.rotation.x = 0.45; king.arms[1].rotation.x = -0.7; }
  else if (t < L(3)) { king.g.position.set(-0.6, 0, -3.1); king.g.rotation.y = 0.5; const give = smooth(SILVER - 0.3, SILVER + 0.3, t); king.arms[1].rotation.x = -1.2 * give; }
  else { king.g.position.set(0, 0, -3.15); king.g.rotation.y = 0; king.head.rotation.x = 0.4; king.arms[0].rotation.x = king.arms[1].rotation.x = -0.85; }
  stylus.visible = t >= L(7) && t < L(8);
  if (stylus.visible) {   // L08: he presses hard marks into a fresh tablet with a stylus
    king.head.rotation.x = 0.5; king.arms[0].rotation.x = -0.75; king.arms[1].rotation.set(-0.95 + 0.12 * Math.abs(Math.sin(t * 7)), 0, 0.15); }
  // Ishbi-Erra receives the silver (L03)
  hIshbi.g.visible = t >= L(2) && t < L(3);
  hIshbi.g.position.set(0.9, 0, -1.2); hIshbi.g.rotation.y = -2.3; walkPose(hIshbi, t, false); hIshbi.arms[0].rotation.x = hIshbi.arms[1].rotation.x = -0.9 * smooth(SILVER - 0.6, SILVER, t);
  // the silver: on the table until "silver", then in Ishbi-Erra's hands; back on the table for L06 (one bar in each pair)
  const gone = t >= SILVER + 0.2 && t < L(3), took = smooth(SILVER - 0.1, SILVER + 0.4, t);
  bars.forEach((b, i) => { b.visible = t < L(3) && !(t >= L(3)); if (t >= L(2) && t < L(3)) { hIshbi.g.updateMatrixWorld(true); const hp = hIshbi.g.localToWorld(V(0, 1.05 + Math.floor(i / 2) * 0.08, 0.45)); const p0 = V(0.45 + (i % 2) * 0.34, 0.86 + Math.floor(i / 2) * 0.08, -2.55); b.position.lerpVectors(p0, hp.add(V((i % 2) * 0.2 - 0.1, 0, 0)), took); } });
  // L06 props: two sacks to one bar, then one sack to one bar
  for (const g of [...sacksL]) pop(g, t, TWO); barL.visible = t >= TWO; barL.scale.setScalar(t >= TWO ? 1 : 0.01);
  pop(sackR, t, CHARGED); barR.visible = t >= CHARGED - 0.25; barR.scale.setScalar(1); if (t < L(5) || t >= L(7)) { for (const g of [...sacksL, sackR, barL, barR]) g.visible = false; }
  // the hall tablet (moved aside while the L06 props are on the table)
  hTab.visible = !(t >= CHARGED - 0.3 && t < L(6));
});

// ============================================================ SET 2: Isin (grain heaps, walls, the quay, the new king)
const ISIN = set({ sky: 'day', fog: [24, 100], ground: 'sand' });
const BRICK = lam({ map: T.sandstone, color: 0xc89a68 });
const isinWalls = group(ISIN);
wall(isinWalls, -30, -9, -2.2, -9, { h: 4.5, mat: BRICK }); wall(isinWalls, 2.2, -9, 30, -9, { h: 4.5, mat: BRICK });
for (const x of [-2.7, 2.7, -11, 11]) tower(isinWalls, x, -9, { r: 1.2, h: 6, mat: BRICK });
box(ISIN, 1.6, 3.2, 0.3, lam({ map: T.plank, color: 0x7a5a3a }), -0.82, 1.6, -9); box(ISIN, 1.6, 3.2, 0.3, lam({ map: T.plank, color: 0x7a5a3a }), 0.82, 1.6, -9);
for (let i = 0; i < 12; i++) house(ISIN, -26 + i * 4.6 + rnd(), -15 - rnd() * 6, { w: 3.2, d: 3, h: 3 + rnd() * 2, wall: 'sandstone', roof: 'flat' });
forest(ISIN, scatter(16, -34, 34, -6, 26, [1.2, 1.9], (x, z) => Math.abs(x) > 8 && x < 14), 'palm');
hills(ISIN, { z: -95, colors: [0xc8a878, 0xb89868, 0xd0b080] });
// the river along the right edge with a quay
plane(ISIN, 14, 90, lam({ map: T.water, color: 0x8ab0b8 }), 22, 0.03, 0, -PI / 2, 0, 4, 20);
box(ISIN, 3.2, 0.5, 30, BRICK, 13.4, 0.25, 4);
const heaps = [[-3, -2.4, 1.3, 1.3], [0, -3.2, 1.6, 1.6], [3, -2.2, 1.2, 1.2], [-1.4, -5.2, 1.1, 1.1], [1.8, -5.4, 1.3, 1.2]].map(([x, z, r, h], i) => ({ m: heap(ISIN, x, z, r, h), i, h }));
const iSacks = [[-4.6, 0.2], [-4.0, 0.6], [4.2, 0.4], [4.8, 0.0], [4.5, -0.6]].map(([x, z]) => gsack(ISIN, x, 0, z, 1.1));
const boats = Array.from({ length: 9 }, (_, i) => { const b = rowboat(ISIN); b.position.set(16.6 + (i % 3) * 2.0, 0.03, -5 + Math.floor(i / 3) * 3 + (i % 3) * 0.7); b.rotation.y = PI / 2; return b; });
const iIshbi = person(ISHBI); ISIN.add(iIshbi.g);
const throne = group(ISIN, 0, 0, 1.0); { const gold = lam({ color: 0xd8a83a, emissive: 0x2a1a04 }); box(throne, 1.0, 0.5, 0.8, gold, 0, 0.25, 0); box(throne, 1.1, 1.6, 0.2, gold, 0, 0.8, -0.45); }
const newCrown = group(ISIN); { const g = lam({ color: 0xe8b83a, emissive: 0x3a2404 }); cyl(newCrown, 0.2, 0.2, 0.14, 8, g, 0, 0, 0, 0, 0, 0, true); for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; box(newCrown, 0.06, 0.12, 0.04, g, 0.19 * Math.cos(a), 0.1, 0.19 * Math.sin(a), 0, -a, 0); } }
each((t) => {
  // grain heaps rise on "stored" (L04) and stay
  heaps.forEach(({ m, i }) => { const k = smooth(STORED + i * 0.18, STORED + i * 0.18 + 0.7, t); m.scale.set(Math.max(0.05, k), Math.max(0.01, k), Math.max(0.05, k)); m.position.y = m.scale.y * 0.5 * heaps[i].h; });
  iSacks.forEach((s, i) => pop(s, t, STORED + 0.4 + i * 0.12));
  // boats appear one after another on "hundred" (L05)
  boats.forEach((b) => (b.visible = false));
  // the walls rise on "rebuilt" (L07)
  const wk = t < L(6) ? 0.55 : smooth(REBUILT - 0.1, REBUILT + 0.6, t) * 0.45 + 0.55; isinWalls.scale.y = wk;
  // Ishbi-Erra: points at the river (L05); sits on the throne and is crowned on "next" (L11)
  walkPose(iIshbi, t, false); iIshbi.arms[0].rotation.set(0, 0, 0); iIshbi.arms[1].rotation.set(0, 0, 0); iIshbi.head.rotation.set(0, 0, 0);
  iIshbi.g.visible = t >= L(3); throne.visible = t >= L(10);
  if (t < L(10)) { iIshbi.g.position.set(4.6, 0, 1.4); iIshbi.g.rotation.y = -0.5; }
  else { iIshbi.g.position.set(0, -0.06, 1.05); iIshbi.g.rotation.y = 0; for (const l of iIshbi.legs) l.rotation.x = -1.4; iIshbi.arms[0].rotation.x = iIshbi.arms[1].rotation.x = -0.5; }
  newCrown.visible = t >= NEXT - 0.4; if (newCrown.visible) { iIshbi.g.updateMatrixWorld(true); const hp = iIshbi.head.localToWorld(V(0, 0.3, 0)); const k = smooth(NEXT - 0.4, NEXT + 0.2, t); newCrown.position.set(hp.x, hp.y + 1.4 * (1 - k), hp.z); }
});

// ============================================================ SET 3: map of southern Mesopotamia (north up = -z)
const M = mapTable({ w: 6.4, h: 10.4 });
M.land([[-3.2, -5.2], [3.2, -5.2], [3.2, 2.4], [2.6, 2.9], [2.2, 3.7], [1.8, 5.2], [-3.2, 5.2]], 0xd0b880);
M.region([[2.0, -5.2], [3.2, -5.2], [3.2, 1.8], [2.6, 1.2], [2.2, -0.6], [1.9, -2.8]], 0x9a7a5a);   // the hills of Elam to the east
const RIVER = 0x3b64a0;
M.line([[-2.6, -5.2], [-1.3, -1.6], [-0.2, 1.2], [1.0, 2.9], [2.2, 3.4]], { color: RIVER, dashed: false, width: 0.08 });   // Euphrates
M.line([[-0.5, -5.2], [0.5, -2.2], [1.5, 0.4], [2.3, 2.2], [2.5, 2.8]], { color: RIVER, dashed: false, width: 0.08 });     // Tigris
const UR = [1.25, 3.1], ISN = [-0.75, -0.1], NIP = [-0.85, -1.55], ELM = [2.6, -0.6];
M.pin(...UR, { color: 0xf2ece0, s: 1.4 }); const isn = M.pin(...ISN, { color: 0xf2ece0, s: 1.2 });
const nip = M.pin(...NIP, { color: 0xf2ece0, s: 1.1 });
M.line([UR, [0.6, 2.0], [0.0, 1.0], ISN], { color: 0xe8dcc0, width: 0.05 });   // the road north from Ur
const cuts = [[0.75, 2.2], [0.2, 1.3]].map(([x, z], i) => M.pin(x, z, { color: 0xb02a2a, t0: at('cut') + i * 0.2, s: 1.1 }));
M.line([ISN, [-0.85, -0.9], [NIP[0], NIP[1] + 0.25]], { t0: SEIZED - 0.2, t1: SEIZED + 0.6, color: 0x6a9a4a, arrow: true, width: 0.07 });
M.line([ELM, [2.3, 0.8], [1.9, 2.0], [UR[0] + 0.15, UR[1] - 0.35]], { t0: L(8) + 0.2, t1: ELAM + 0.3, color: 0xb02a2a, arrow: true, width: 0.1 });
const rings = [ISN, NIP].map(([x, z], i) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 4, 16), basic(0x5a9a3a)); r.rotation.x = PI / 2; r.position.set(x, 0.05, z); M.map.add(r); return r; });
each((t) => { nip.children[1].material.color.setHex(t >= SEIZED + 0.5 ? 0x6a9a4a : 0xf2ece0); isn.children[1].material.color.setHex(t >= STORED ? 0x6a9a4a : 0xf2ece0);
  rings.forEach((r, i) => { const k = lin(GUARD + 0.2 + i * 0.35, GUARD + 0.5 + i * 0.35, t); r.visible = k > 0; r.scale.setScalar(Math.max(0.01, backOut(k))); }); });

// ============================================================ SET 4: Ur (stepped temple tower; stormed; the king led away)
const URS = set({ sky: 'day', fog: [26, 110], ground: 'sand' });
{ const zb = lam({ map: T.sandstone, color: 0xb88a5a });
  box(URS, 14, 4, 10, zb, 0, 2, -24); box(URS, 9.5, 3, 7, zb, 0, 5.5, -24.5); box(URS, 6, 2.5, 4.5, zb, 0, 8.25, -25); box(URS, 2.6, 2, 2.2, lam({ map: T.plaster, color: 0xd8c8a8 }), 0, 10.5, -25);
  box(URS, 2.4, 0.4, 9, zb, 0, 3.2, -16.5, -0.55, 0, 0);   // the front stair
  wall(URS, -34, -10, -2.6, -10, { h: 4, mat: zb }); wall(URS, 2.6, -10, 34, -10, { h: 4, mat: zb });
  for (const x of [-3.1, 3.1]) tower(URS, x, -10, { r: 1.2, h: 5.5, mat: zb });
  for (let i = 0; i < 14; i++) house(URS, -30 + i * 4.4 + rnd(), -14 - rnd() * 4, { w: 3, d: 3, h: 2.6 + rnd() * 1.6, wall: 'sandstone', roof: 'flat' });
  forest(URS, scatter(22, -40, 40, -4, 40, [1.2, 2.0], (x) => Math.abs(x) > 7), 'palm');
  hills(URS, { z: -100, colors: [0xc8a878, 0xb89868] }); }
smokeColumn(URS, -6, 4, -14, { t0: STORED > 0 ? at('stormed') : 0, size: 3, h: 12 }); smokeColumn(URS, 5, 9, -24, { t0: at('stormed') + 0.3, size: 4, h: 14, n: 16, color: 0x6a6460 });
fire(URS, 5, 9.6, -23.5, 2.2, { t0: at('stormed') + 0.2 }); fire(URS, -6, 3.2, -13.5, 1.6, { t0: at('stormed') });
const attackers = Array.from({ length: 15 }, (_, i) => { const p = person(ELAMITE); URS.add(p.g); spear(p.hands[1]); shield(p.hands[0], 0x6a3a24).position.z = 0.15; return { p, r: i % 3, c: Math.floor(i / 3) }; });
const uKing = person(KING); URS.add(uKing.g);
const escorts = [person(ELAMITE), person(ELAMITE)]; escorts.forEach((e) => { URS.add(e.g); spear(e.hands[1]); });
each((t) => {
  // L09: the army runs at the gate
  attackers.forEach(({ p, r, c }) => { p.g.visible = t >= ELAM && t < AWAY; const k = t - STORMED; p.g.position.set(-3 + c * 1.5 + r * 0.4, 0, 4 + r * 1.1 - Math.max(0, k) * 3.2); p.g.rotation.y = PI; walkPose(p, t + r * 0.2, true, 2.4); p.arms[1].rotation.x = -0.6; });
  // the king led out between two soldiers ("away"), then far down the road toward the hills (L10)
  const led = t >= AWAY, k = lin(AWAY, L(10) + 6, t);
  uKing.g.visible = led; escorts.forEach((e) => (e.g.visible = led));
  const z = lerp(-8.2, 14, k);   // walks toward the camera side (south-east, toward Elam) along the road
  uKing.g.position.set(0, 0, z); uKing.g.rotation.y = 0; walkPose(uKing, t, led, 1.3); uKing.head.rotation.x = 0.35;
  uKing.arms[0].rotation.set(-0.5, 0, 0.35); uKing.arms[1].rotation.set(-0.5, 0, -0.35);   // hands held together in front
  escorts.forEach((e, i) => { e.g.position.set(i ? 0.9 : -0.9, 0, z - 0.5); e.g.rotation.y = 0; walkPose(e, t + i * 0.3, led, 1.3); e.arms[1].rotation.x = -0.3; });
});

// ============================================================ shots (cut on words)
shot(0, HALL, [[1.2, 1.9, 1.2], [-0.1, 0.95, -2.5]], [[0.9, 1.75, 0.3], [-0.1, 0.95, -2.5]]);                    // the king of Ur over a clay letter, grain and silver
shot(DOUBLE, HALL, [[0.35, 1.55, -1.35], [-0.12, 0.85, -2.4]], [[0.25, 1.45, -1.6], [-0.12, 0.85, -2.4]]);          // close: the tablet
shot(L(1), M.set, [[0.3, 9.0, 1.5], [0.3, 0, 1.5]], [[0.3, 8.0, 1.5], [0.3, 0, 1.5]], { ease: 'out', up: 'map' });   // the road from Ur cut
shot(FOOD, HALL, [[-2.4, 1.8, 0.2], [-5.9, 0.7, -3.6]], [[-2.8, 1.7, -0.3], [-5.9, 0.7, -3.6]]);                // empty jars, the king looks in
shot(L(2), HALL, [[-2.4, 1.7, 1.2], [0.2, 1.0, -2.1]], [[-2.1, 1.65, 0.7], [0.2, 1.0, -2.1]]);                      // silver handed to Ishbi-Erra
shot(L(3), ISIN, [[0, 3.2, 9.5], [0, 1.2, -3]], [[0, 2.9, 8.2], [0, 1.2, -3]]);                                   // grain heaps rise inside Isin
shot(L(4), M.set, [[-0.8, 6.0, -0.7], [-0.8, 0, -0.7]], [[-0.8, 5.4, -0.8], [-0.8, 0, -0.8]], { ease: 'out', up: 'map' });   // he asks to guard Isin and Nippur: green rings
shot(L(5), HALL, [[0.8, 1.7, 0.4], [0, 1.1, -2.8]], [[0.6, 1.65, 0.0], [0, 1.1, -2.8]]);                           // the king reads the reply
shot(CHARGED, HALL, [[0, 1.7, -0.75], [0, 0.88, -2.35]], [[0, 1.62, -0.95], [0, 0.88, -2.35]]);                         // one sack a bar (charged), then two sacks a bar (bought)
shot(L(6), ISIN, [[-6, 2.2, 6], [-1, 2.4, -9]], [[-5.4, 2.0, 5.2], [-1, 2.6, -9]]);                                // Isin's walls rise
shot(REBUILT + 0.8, M.set, [[-0.8, 6.0, -0.7], [-0.8, 0, -0.7]], [[-0.8, 5.2, -0.8], [-0.8, 0, -0.8]], { ease: 'out', up: 'map' });   // the arrow to Nippur
shot(L(7), HALL, [[1.5, 1.6, 0.4], [0, 1.1, -2.8]], [[1.3, 1.55, -0.1], [0, 1.1, -2.8]]);                          // alone, he presses marks into a tablet
shot(L(8), M.set, [[1.4, 9.0, 1.0], [1.4, 0, 1.0]], [[1.4, 8.2, 1.0], [1.4, 0, 1.0]], { ease: 'out', up: 'map' });   // Elam to Ur
shot(STORMED, URS, [[4, 2.2, 14], [0, 3, -10]], [[3.4, 2.0, 12], [0, 3.4, -10]]);                                 // the army at the gate, smoke over the tower
shot(AWAY, URS, [[2.2, 1.6, 2.0], [0, 1.1, -7.0]], [[2.0, 1.55, 3.0], [0, 1.1, -5.6]]);                           // the king led out between soldiers
shot(L(9), URS, [[0.3, 1.7, 22], [0, 1.0, 12]], [[0.3, 2.6, 26], [0, 1.0, 10]], { ease: 'out' });                    // far down the road, the city burning behind
shot(L(10), HALL, [[0.35, 1.55, -1.35], [-0.12, 0.85, -2.4]], [[0.3, 1.5, -1.5], [-0.12, 0.85, -2.4]]);               // a clay list again
shot(NEXT - 0.3, ISIN, [[0, 1.6, 5.4], [0, 1.3, 1.0]], [[0, 1.5, 4.4], [0, 1.4, 1.0]], { ease: 'out' });              // Ishbi-Erra crowned before the grain of Isin

// ------------------------------------------------------------ overlays
flash(DOUBLE, { d: 0.12, o: 0.5 }); flash(L(3)); flash(L(6)); flash(STORMED); flash(NEXT - 0.3, { d: 0.12, o: 0.5 });
label('Ibbi-Sin, king of Ur', at('king'), L(1) - 0.1, { x: 0.1, y: 0.16 });
label('Ur', L(1), FOOD - 0.1, { x: 0.1, y: 0.16 });
label('Ishbi-Erra', at('ishbierra'), L(3) - 0.1, { x: 0.1, y: 0.16 });
label('Isin', STORED, L(4) - 0.1, { x: 0.1, y: 0.16 });
label('Isin and Nippur', GUARD, L(5) - 0.1, { x: 0.1, y: 0.16 });
label('Nippur', SEIZED, L(7) - 0.1, { x: 0.1, y: 0.16 });
label('Elam', ELAM, STORMED - 0.1, { x: 0.1, y: 0.16 });
label('Ishbi-Erra', NEXT, NEXT + 3.5, { x: 0.1, y: 0.16 });
emph('double', 'twice', 'ape', 'chains', ['ishbierra', 3]);
