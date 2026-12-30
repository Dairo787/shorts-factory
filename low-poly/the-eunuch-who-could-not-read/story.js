// "The Eunuch Who Could Not Read" (Ming China, 1624-1631; Ming Shi ch. 305 and 244, Mingji Beilüe ch. 3). Two readings aloud:
// in 1624 Wei's ally reads Yang Lian's list to the emperor and leaves out the key lines; in 1627 the new emperor has a new list read
// to Wei. The throne hall HALL carries both readings and the last shot echoes the first. Wei is always the dark green robe and the
// plain black cap; Yang Lian the blue robe, winged cap and beard; the emperors plain yellow robes. Nobody is shown hurt: Yang's
// death is an empty cell going dark, Wei's a lit window going out. No text in the world, no emblems.
const { THREE, at, lineStart, lineEnd, PI, rnd, smooth, lin, lerp, lam, basic, T, box, plane, cyl, ball, group, each, set, hills,
  forest, scatter, person, walk, walkPose, OUTFIT, SKIN, house, wall, tower, fort, tent, horse, gallop, table, scroll, spear, flag,
  smokeColumn, fire, crowd, mapTable, shot, flash, sound, label, emph } = window.LP;

const L = (i) => lineStart(i), E = (i) => lineEnd(i);

// ------------------------------------------------------------ outfits (plain colours, no badges)
const WEI = { robe: 0x2f5a46, trousers: 0x2f5a46, belt: 0x16120e, hair: 0x1a1410 };
const READER = { robe: 0xa8322a, trousers: 0xa8322a, belt: 0x16120e, hair: 0x1a1410 };
const EMP = { robe: 0xd8a83a, trousers: 0xd8a83a, belt: 0x8a2a24, hair: 0x1a1410 };
const EMP2 = { robe: 0xe2b448, trousers: 0xe2b448, belt: 0x5a3a8a, hair: 0x1a1410 };
const YANG = { robe: 0x2a3e6e, trousers: 0x2a3e6e, belt: 0xc8a040, hair: 0x2a2420, beard: true };
const OFFICIAL = { robe: 0x3a5a3a, trousers: 0x3a5a3a, belt: 0xc8a040, hair: 0x2a2420 };
const SCHOLAR = { robe: 0x8a8478, trousers: 0x8a8478, belt: 0x3a3028, hair: 0x2a2420 };
const GUARD = { coat: 0x5a5e66, trousers: 0x3a3a40, hat: 'helmet', hatM: 0x6a6e74, belt: 0x1a1612, hair: 0x1a1410, button: 0x5a5e66 };
const EUNUCH_CROWD = { robe: 0xa8322a, trousers: 0xa8322a, hat: 'cap', hatM: 0x141010 };
const OFFICIAL_CROWD = { robe: 0x2f4a6a, trousers: 0x2f4a6a, hat: 'cap', hatM: 0x141010 };
const PEASANT_CROWD = { shirt: 0x8a7a5a, trousers: 0x5a4a3a, hat: 'wide', hatM: 0xb89a5a };
const SOLDIER_CROWD = { coat: 0x6a6e74, trousers: 0x3a3a40, hat: 'helmet', hatM: 0x7a7e84 };

const BLACK = lam(0x141010), GOLD = lam({ color: 0xd8a83a, emissive: 0x2a1a04 });
// caps drawn on the head group: the eunuch's plain round cap, the official's cap with flat side wings, the emperor's cap with raised wings
function cap(p, kind) {
  const h = p.head;
  if (kind === 'eunuch') { cyl(h, 0.15, 0.155, 0.2, 8, BLACK, 0, 0.21, -0.01); box(h, 0.2, 0.1, 0.06, BLACK, 0, 0.17, -0.14); }
  else { box(h, 0.28, 0.16, 0.28, BLACK, 0, 0.19, -0.01); box(h, 0.2, 0.14, 0.14, BLACK, 0, 0.3, -0.07);
    for (const s of [-1, 1]) box(h, 0.26, 0.05, 0.015, BLACK, s * 0.27, kind === 'emperor' ? 0.34 : 0.24, -0.1, 0, 0, kind === 'emperor' ? s * 0.6 : 0); }
}
const mk = (S, o, kind) => { const p = person(o); S.add(p.g); cap(p, kind); p.robeM = lam(o.robe); return p; };
// seated on a seat whose top is `seat` (world y): legs hidden, a lap and a front drape of the robe, feet on the floor
function seated(p, seat) {
  p.legs.forEach((l) => { l.visible = false; }); p.g.position.y = seat - 0.8;
  box(p.g, 0.54, 0.18, 0.55, p.robeM, 0, 0.82, 0.22); box(p.g, 0.56, 0.8 - 0.02, 0.1, p.robeM, 0, 0.42, 0.47);
  for (const s of [-1, 1]) box(p.g, 0.15, 0.08, 0.24, lam(0x1a1410), s * 0.1, 0.04, 0.56);
}
// kneeling: hips low, the robe to the floor, shins along the floor behind
function kneel(p) {
  p.legs.forEach((l) => { l.visible = false; }); p.kneel = true;
  box(p.g, 0.5, 0.16, 0.62, p.robeM, 0, 0.44, -0.24);
}
const KNEEL_Y = -0.36;
// a hip roof (four slopes) with a slab of eaves under it
function hipRoof(parent, x, y, z, w, d, h, mat) {
  const g = group(parent, x, y, z);
  box(g, w + 0.8, 0.18, d + 0.8, mat, 0, 0.09, 0);
  const r = cyl(g, 0.25, 1, h, 4, mat, 0, 0.18 + h / 2, 0, 0, PI / 4, 0); r.scale.set((w + 0.4) / 1.414, 1, (d + 0.4) / 1.414);
  box(g, w * 0.55, 0.22, 0.3, mat, 0, 0.18 + h + 0.05, 0);
  return g;
}
const YTILE = lam({ color: 0xe0b040, emissive: 0x1a1004 }), GTILE = lam({ map: T.tile, color: 0x8a8a8a });
const RED = lam({ map: T.plaster, color: 0xb03a2c }), DOOR = lam(0x6a1e18), MARBLE = lam({ map: T.marble });
// a palace hall on a white platform with a central stair facing +z; its front doors are .doors (open = rotate)
function palaceHall(parent, x, z, { w = 14, d = 7, h = 4.4, plat = 1.6, roof = YTILE } = {}) {
  const g = group(parent, x, 0, z);
  box(g, w + 4, plat, d + 4, MARBLE, 0, plat / 2, 0);
  for (let i = 0; i < 6; i++) box(g, 4.2, plat * (6 - i) / 6, 0.5, MARBLE, 0, plat * (6 - i) / 12, d / 2 + 2 + 0.25 + i * 0.5);
  box(g, w, h, d, RED, 0, plat + h / 2, 0);
  for (let i = 0; i < 8; i++) cyl(g, 0.22, 0.24, h, 8, lam(0xa82a22), -w / 2 + 0.4 + i * (w - 0.8) / 7, plat + h / 2, d / 2 + 0.6);
  box(g, w + 0.4, 0.5, 0.4, lam(0x2a5a5a), 0, plat + h - 0.25, d / 2 + 0.6);
  const doors = [-1, 1].map((s) => { const hg = group(g, s * 1.5, plat, d / 2 + 0.02); box(hg, 1.5, 3.0, 0.1, DOOR, -s * 0.75, 1.5, 0); return hg; });
  hipRoof(g, 0, plat + h, 0, w + 1.2, d + 1.2, 2.4, roof);
  return { g, doors, top: plat };
}

// ============================================================ SET HALL: the throne hall (L01-L03, L05, L08, L12-L14, L16, L23, L27-L28, L34-L35)
const HALL = set({ sky: false, bg: 0x1c120a, fog: [16, 42], ground: null, light: 1.05 });
{ plane(HALL, 30, 30, lam({ map: T.stone, color: 0x6e665c }), 0, 0, 0, -PI / 2, 0, 12, 12);
  box(HALL, 30, 9, 0.4, RED, 0, 4.5, -9.2);
  for (const s of [-1, 1]) plane(HALL, 30, 9, lam({ map: T.plaster, color: 0xa8382a, side: THREE.DoubleSide }), s * 8.5, 4.5, 0, 0, PI / 2);
  plane(HALL, 30, 9, lam({ map: T.plaster, color: 0xa8382a, side: THREE.DoubleSide }), 0, 4.5, 9, 0, 0);
  plane(HALL, 30, 30, lam({ color: 0x4a2a1a, side: THREE.DoubleSide }), 0, 7.5, 0, PI / 2, 0);
  for (const s of [-1, 1]) for (let z = -7; z <= 6; z += 3.25) cyl(HALL, 0.3, 0.32, 7.5, 8, lam(0xa82a22), s * 3.4, 3.75, z);
  box(HALL, 5.2, 0.3, 3.4, MARBLE, 0, 0.15, -6.4); box(HALL, 3.8, 0.3, 2.6, MARBLE, 0, 0.45, -6.6);
  box(HALL, 1.3, 0.5, 0.95, GOLD, 0, 0.85, -6.45); box(HALL, 1.45, 1.4, 0.22, GOLD, 0, 1.75, -6.95);
  for (const s of [-1, 1]) box(HALL, 0.18, 0.5, 0.9, GOLD, s * 0.62, 1.3, -6.45);
  box(HALL, 5, 3.4, 0.16, lam({ color: 0xb88a3a, emissive: 0x1a1004 }), 0, 2.3, -8.0);
  for (const s of [-1, 0, 1]) box(HALL, 1.3, 2.6, 0.04, lam(0x8a5a2a), s * 1.6, 2.3, -7.9);
  // the side office (L05): a long table piled with papers
  table(HALL, 5.4, 2.4, 2.4, 1.0); for (let i = 0; i < 7; i++) scroll(HALL, 4.6 + (i % 4) * 0.5, 0.86 + Math.floor(i / 4) * 0.05, 2.25 + (i % 2) * 0.25, 0.4);
  // standing lamps
  for (const [x, z] of [[-2.2, -5.2], [2.2, -5.2], [-6.5, 2], [6.8, 4]]) { const g = group(HALL, x, 0, z); cyl(g, 0.06, 0.12, 1.5, 6, lam(0x3a2a1a), 0, 0.75, 0); cyl(g, 0.2, 0.14, 0.12, 8, lam(0x3a2a1a), 0, 1.5, 0); }
}
const lampFires = [[-2.2, -5.2], [2.2, -5.2], [-6.5, 2], [6.8, 4]].map(([x, z]) => fire(HALL, x, 1.56, z, 0.4));
const emp = mk(HALL, EMP, 'emperor'); seated(emp, 1.1); emp.g.position.x = 0; emp.g.position.z = -6.35;
const emp2 = mk(HALL, EMP2, 'emperor'); seated(emp2, 1.1); emp2.g.position.z = -6.35; emp2.g.scale.set(0.93, 1, 0.93);
const reader = mk(HALL, READER, 'eunuch');
const RS = group(reader.g, 0, 1.28, 0.36); { plane(RS, 0.62, 0.42, lam({ map: T.parch, side: THREE.DoubleSide, emissive: 0x2a2418 }), 0, 0, 0, -1.0, 0); for (const s of [-1, 1]) cyl(RS, 0.03, 0.03, 0.46, 6, lam(0x6a4a2a), s * 0.32, 0, 0, -1.0, 0, 0); }
const wei = mk(HALL, WEI, 'eunuch'); const weiK = mk(HALL, WEI, 'eunuch'); kneel(weiK);
const weiPaper = scroll(wei.hands[1], 0, -0.05, 0.1, 0.3); weiPaper.rotation.x = PI / 2;
const clerks = [0, 1].map(() => mk(HALL, READER, 'eunuch'));
const clerkPaper = scroll(clerks[0].hands[1], 0, -0.05, 0.12, 0.3); clerkPaper.rotation.x = PI / 2;
const leaving = Array.from({ length: 8 }, () => mk(HALL, READER, 'eunuch'));
const T2 = L(23);   // from L24 on: the second reign
each((t) => {
  const reign2 = t >= T2;
  emp.g.visible = !reign2 && !(t >= L(15) - 0.05 && t < L(16)); emp2.g.visible = reign2 && t >= L(26) - 0.1;
  // the emperor listens; raises his hand over Wei (L14)
  emp.arms[1].rotation.x = -0.9 - 0.5 * smooth(L(13) - 0.1, L(13) + 0.5, t) * (1 - smooth(L(14), L(14) + 0.3, t)); emp.arms[0].rotation.x = -0.9;
  emp2.arms[0].rotation.x = emp2.arms[1].rotation.x = -0.9; emp2.head.rotation.x = 0.12;
  // the reader: first reading (L01-L03, L13), second reading (L27-L28), last shot (L35)
  const r1 = t < L(3) || (t >= L(12) - 0.05 && t < L(14)), r2 = t >= L(26) - 0.1 && t < L(28), r3 = t >= at('again', 2) - 0.4;
  reader.g.visible = r1 || r2 || r3;
  reader.g.position.set(0.95, 0, -3.3); reader.g.rotation.y = -2.95;
  reader.arms[0].rotation.x = reader.arms[1].rotation.x = -1.25; reader.arms[0].rotation.z = 0.35; reader.arms[1].rotation.z = -0.35;
  reader.head.rotation.x = 0.28 + 0.06 * Math.sin(t * 1.3) + (t >= at('skipped') && t < L(2) ? 0.18 * smooth(at('skipped'), at('skipped') + 0.4, t) : 0);
  RS.position.y = 1.28 + 0.03 * Math.sin(t * 1.3);
  // Wei standing: alone in a far corner (L03, not at the reading), with the clerks (L05), by the empty throne (L08), alone looking up (L11)
  const w3 = t < L(3), w5 = t >= L(4) - 0.05 && t < L(5), w8 = t >= L(7) - 0.05 && t < L(8), w11 = t >= at('time') - 0.3 && t < L(11);
  wei.g.visible = w3 || w5 || w8 || w11; weiPaper.visible = w8;
  wei.arms[0].rotation.x = 0; wei.arms[1].rotation.x = 0; wei.head.rotation.x = 0;
  if (w3) { wei.g.position.set(-5.6, 0, 3.0); wei.g.rotation.y = 0.6; wei.arms[0].rotation.x = wei.arms[1].rotation.x = -0.5; }
  if (w5) { wei.g.position.set(5.4, 0, 1.3); wei.g.rotation.y = 0.35; wei.arms[1].rotation.x = -1.3 * smooth(L(4) + 1.4, L(4) + 1.9, t); wei.arms[1].rotation.z = 0.5; }
  if (w8) { wei.g.position.set(-1.0, 0.6, -5.4); wei.g.rotation.y = 0.5; wei.arms[1].rotation.x = -0.9; }
  if (w11) { wei.g.position.set(6.6, 0, -1.0); wei.g.rotation.y = -0.8; wei.arms[0].rotation.x = wei.arms[1].rotation.x = -0.5; wei.head.rotation.x = 0.3 * (1 - smooth(at('time'), at('time') + 0.6, t)); }
  clerks.forEach((c, i) => { c.g.visible = w5; clerkPaper.visible = true;
    if (w5) { c.g.position.set(i ? 6.9 : 3.9, 0, 1.9); c.g.rotation.y = i ? -1.9 : 1.9; c.arms[1].rotation.x = -1.1; c.head.rotation.x = 0.25; }
  });
  // Wei kneeling: before the first emperor (L12-L14), before the second (L27-L28)
  const k1 = t >= L(11) - 0.05 && t < L(14), k2 = r2;
  weiK.g.visible = k1 || k2; weiK.g.position.set(-0.6, KNEEL_Y, -3.6); weiK.g.rotation.y = PI - 0.1; weiK.g.rotation.x = 0.0;
  weiK.head.rotation.x = k1 ? 0.45 : 0.15 + 0.25 * smooth(at('listen') - 0.6, at('listen') + 0.3, t);
  weiK.arms[0].rotation.x = weiK.arms[1].rotation.x = k1 ? -0.7 : -0.4;
  // L34: the eunuchs leave the hall toward the far door
  leaving.forEach((p, i) => { p.g.visible = t >= L(33) - 0.05 && t < L(34); const row = Math.floor(i / 2), side = i % 2 ? 1 : -1;
    walk(p, [side * 1.0, -3.4 + row * 1.3], [side * 1.0, 4.6 + row * 1.3], L(33) - 0.2, E(33) + 1.4, t); });
  lampFires.forEach((f, i) => { if (i < 2) f.scale.setScalar(t >= L(15) - 0.05 && t < L(16) ? lerp(1, 0.35, lin(L(15), E(15), t)) : 1); });
});

// ============================================================ SET GATE: the palace courtyard (L04, L10-L11, L17-L18, L26, L31)
const GATE = set({ sky: 'day', fog: [40, 160], ground: 'pebble' });
const GH = palaceHall(GATE, 0, -15);
{ for (const s of [-1, 1]) { wall(GATE, s * 16, -24, s * 16, 14, { h: 4.2, th: 0.9, mat: RED }); }
  wall(GATE, -16, -24, 16, -24, { h: 4.2, th: 0.9, mat: RED });
  wall(GATE, -16, 14, -3.2, 14, { h: 4.2, th: 0.9, mat: RED }); wall(GATE, 3.2, 14, 16, 14, { h: 4.2, th: 0.9, mat: RED });
  const gg = group(GATE, 0, 0, 14); for (const s of [-1, 1]) box(gg, 2.6, 5, 2.4, RED, s * 3.2, 2.5, 0); box(gg, 9, 1.4, 2.4, RED, 0, 5.5, 0); hipRoof(gg, 0, 6.2, 0, 9, 2.8, 1.6, YTILE);
  plane(GATE, 4.6, 60, lam({ map: T.marble, color: 0xd8d0c0 }), 0, 0.02, 4, -PI / 2, 0, 2, 20);
  for (const s of [-1, 1]) hipRoof(GATE, s * 30, 0, -40, 20, 10, 3, YTILE);
  hills(GATE, { z: -110, colors: [0x7a8a7a, 0x8a968a] });
  // the side door in the west wall (L11)
  box(GATE, 0.3, 2.6, 1.6, DOOR, -15.5, 1.3, 2); }
const gk = mk(GATE, READER, 'eunuch');
const yang = mk(GATE, YANG, 'official'); const yangPaper = scroll(yang.hands[1], 0, -0.05, 0.12, 0.3); yangPaper.rotation.x = PI / 2;
const scholar = mk(GATE, SCHOLAR, 'official'); const schPaper = scroll(scholar.hands[1], 0, -0.05, 0.12, 0.3); schPaper.rotation.x = PI / 2; kneel(scholar);
const taker = mk(GATE, READER, 'eunuch');
const weiG = mk(GATE, WEI, 'eunuch');
const steps = group(GATE); crowd(steps, EUNUCH_CROWD, { rows: 2, cols: 16, x: 0, z: -12.6, dx: 0.8, face: 0, y: GH.top, t0: -1 });
const flankL = group(GATE), flankR = group(GATE);
crowd(flankL, EUNUCH_CROWD, { rows: 12, cols: 2, x: -3.4, z: -9.6, dx: 0.8, dz: 1.0, face: PI / 2, t0: -1 });
crowd(flankR, EUNUCH_CROWD, { rows: 12, cols: 2, x: 3.4, z: -9.6, dx: 0.8, dz: 1.0, face: -PI / 2, t0: -1 });
const offs = group(GATE); crowd(offs, OFFICIAL_CROWD, { rows: 4, cols: 8, x: -9.5, z: 1.2, dx: 0.9, face: PI, t0: -1 });
const riders = [0, 1, 2].map((i) => { const h = horse(GATE, [0x6a4a2a, 0x3a2a1a, 0x8a6a4a][i]); const r = person(GUARD); h.g.add(r.g); r.g.position.set(0, 0.7, 0); r.g.rotation.y = PI / 2; r.legs.forEach((l, j) => { l.rotation.x = -1.2; l.rotation.z = (j ? -1 : 1) * 0.25; }); return h; });
each((t) => {
  // L04: Wei crosses the courtyard
  weiG.g.visible = t >= L(3) - 0.05 && t < L(4); walk(weiG, [-6, 4], [-2.2, 0.4], L(3) - 0.2, at('eunuch') - 0.3, t, { face: 0.5 });
  // L10: the hall doors stay shut; L11: Yang hands his paper in at the side door
  const y11 = t >= L(10) - 0.05 && t < at('time') - 0.3, y18 = t >= L(17) - 0.05 && t < L(18);
  yang.g.visible = y11 || y18; yangPaper.visible = y11;
  if (y11) { walk(yang, [-11.5, 4.2], [-14.2, 2.4], L(10) - 0.3, at('gate') - 0.2, t, { face: -PI / 2 + 0.2 }); yang.arms[1].rotation.x = -1.3 * smooth(at('gate') - 0.3, at('gate') + 0.2, t); }
  if (y18) { yang.g.position.set(-9.5, 0, 0.3); yang.g.rotation.y = PI; walkPose(yang, t, false); yang.head.rotation.x = 0.12; yang.arms[0].rotation.x = yang.arms[1].rotation.x = -0.6; }
  gk.g.visible = y11; gk.g.position.set(-15.0, 0, 2.0); gk.g.rotation.y = PI / 2; gk.arms[1].rotation.x = -1.1 * smooth(at('gate'), at('gate') + 0.4, t);
  // L17-L18: hundreds of eunuchs line the steps; the officials stand silent
  steps.visible = flankL.visible = flankR.visible = t >= L(16) - 0.05 && t < L(18) + 0.2 || (t >= L(17) - 0.05 && t < L(18));
  offs.visible = t >= L(17) - 0.05 && t < L(18);
  // L26: a scholar holds up the new list at the foot of the steps; a eunuch comes down for it
  const s26 = t >= L(25) - 0.05 && t < L(26);
  scholar.g.visible = taker.g.visible = s26; scholar.g.position.set(0.4, KNEEL_Y, -7.0); scholar.g.rotation.y = PI; scholar.arms[1].rotation.x = -2.4; scholar.head.rotation.x = -0.1;
  walk(taker, [0.4, -10.0], [0.4, -8.4], L(25), L(25) + 1.6, t, { face: 0, y: lerp(GH.top, 0.4, smooth(L(25), L(25) + 1.6, t)) }); taker.arms[1].rotation.x = -1.2 * smooth(L(25) + 1.4, L(25) + 1.9, t);
  // L31: guards ride out of the palace gate
  riders.forEach((h, i) => { const on = t >= L(30) - 0.05 && t < L(31); h.g.visible = on; const k = lin(L(30) - 0.2, E(30) + 0.8, t);
    h.g.position.set((i - 1) * 1.6, 0, lerp(6, 24, k) - Math.abs(i - 1) * 2.2); h.g.rotation.y = -PI / 2; gallop(h, t + i * 0.2, on); });
  GH.doors.forEach((d) => { d.rotation.y = 0; });
});

// ============================================================ SET BENCH: the emperor's carpentry room (L06-L07, L24)
const BENCH = set({ sky: false, bg: 0x22160c, fog: [10, 30], ground: null, light: 1.1 });
{ plane(BENCH, 16, 16, lam({ map: T.plank, color: 0x8a6a4a }), 0, 0, 0, -PI / 2, 0, 5, 5);
  box(BENCH, 16, 6, 0.3, lam({ map: T.plaster, color: 0xc8b088 }), 0, 3, -3.2);
  for (const s of [-1, 1]) plane(BENCH, 12, 6, lam({ map: T.plaster, color: 0xb8a078, side: THREE.DoubleSide }), s * 4.5, 3, 0, 0, PI / 2);
  plane(BENCH, 16, 16, lam({ color: 0x4a3020, side: THREE.DoubleSide }), 0, 5, 0, PI / 2, 0);
  for (const x of [-1.6, 1.6]) { box(BENCH, 1.2, 1.4, 0.1, lam({ color: 0xffe8b0, emissive: 0x6a5a30 }), x, 2.6, -3.0); box(BENCH, 0.06, 1.4, 0.14, lam(0x3a2a1c), x, 2.6, -2.98); box(BENCH, 1.2, 0.06, 0.14, lam(0x3a2a1c), x, 2.6, -2.98); }
  const bt = table(BENCH, 0, -1.4, 2.4, 0.9); box(BENCH, 1.6, 0.08, 0.36, lam({ map: T.plank, color: 0xd8b888 }), 0.1, 0.86, -1.4);
  for (let i = 0; i < 18; i++) box(BENCH, 0.08, 0.02, 0.05, lam(0xe8cc98), (rnd() - 0.5) * 2.2, 0.01, -0.7 + (rnd() - 0.5) * 1.4, 0, rnd() * 3, 0);
  for (let i = 0; i < 4; i++) box(BENCH, 0.9, 0.06, 0.2, lam({ map: T.plank, color: 0xc8a070 }), -3.2, 0.05 + i * 0.07, -2.4 + (i % 2) * 0.1);
  box(BENCH, 0.5, 0.06, 0.06, lam(0x6a4a2a), -0.7, 0.86, -1.1); box(BENCH, 0.12, 0.12, 0.12, lam(0x8a8a8a), -0.48, 0.88, -1.1); }   // a hammer
const sawM = lam(0xb8b8b8);
const mkSaw = (p) => { const g = group(p); box(g, 0.03, 0.12, 0.62, sawM, 0, 0, 0.36); box(g, 0.05, 0.14, 0.14, lam(0x6a4a2a), 0, 0, 0); return g; };
const empB = mk(BENCH, EMP, 'emperor'); empB.g.position.set(0.1, 0, -2.1); empB.g.rotation.y = 0; const saw = mkSaw(empB.hands[1]);
const lyingSaw = group(BENCH, 0.5, 0.92, -1.3); box(lyingSaw, 0.62, 0.02, 0.12, sawM, 0, 0, 0); box(lyingSaw, 0.14, 0.05, 0.14, lam(0x6a4a2a), -0.36, 0.01, 0);
const weiB = mk(BENCH, WEI, 'eunuch'); const weiBPaper = scroll(weiB.hands[1], 0, -0.05, 0.1, 0.3); weiBPaper.rotation.x = PI / 2;
each((t) => {
  const on = t < T2; empB.g.visible = on; lyingSaw.visible = !on;
  empB.head.rotation.x = 0.55; const sawing = Math.sin(t * 7);
  empB.arms[1].rotation.x = -1.2 + 0.25 * sawing; empB.arms[1].rotation.z = -0.1; empB.arms[0].rotation.x = -0.9;
  saw.rotation.x = 1.25; saw.position.z = 0.0;
  // L07: Wei comes in with papers; the emperor waves him off without looking up
  const w7 = t >= L(6) - 0.05 && t < L(7); weiB.g.visible = w7;
  walk(weiB, [3.0, 0.6], [1.45, -1.95], L(6) - 0.3, L(6) + 1.6, t, { face: -PI / 2 }); weiB.arms[1].rotation.x = -1.0;
  const wave = smooth(at('handle') - 0.6, at('handle') - 0.2, t) * (1 - smooth(at('handle') + 0.5, at('handle') + 0.9, t));
  empB.arms[0].rotation.x = -0.9 - 0.6 * wave; empB.arms[0].rotation.z = 0.7 * wave;
});

// ============================================================ SET DESK: Yang Lian's room at night (L09, L14-L15)
const DESK = set({ sky: false, bg: 0x0a0c16, fog: [6, 20], ground: null, light: 0.75 });
{ plane(DESK, 12, 12, lam({ map: T.plank, color: 0x5a4a3a }), 0, 0, 0, -PI / 2, 0, 4, 4);
  box(DESK, 12, 5, 0.3, lam({ map: T.plaster, color: 0x8a8070 }), 0, 2.5, -2.4);
  for (const s of [-1, 1]) plane(DESK, 10, 5, lam({ map: T.plaster, color: 0x7a7060, side: THREE.DoubleSide }), s * 3.6, 2.5, 0, 0, PI / 2);
  box(DESK, 1.0, 1.1, 0.1, lam({ color: 0x2a3a6a, emissive: 0x18244a }), -1.4, 2.4, -2.24);
  table(DESK, 0, -1.1, 1.6, 0.8); plane(DESK, 0.5, 0.36, lam({ map: T.notice, emissive: 0x2a2418 }), 0, 0.83, -1.05, -PI / 2, 0);
  box(DESK, 0.55, 0.5, 0.5, lam(0x5a3a22), 0, 0.25, -0.3); box(DESK, 0.55, 0.7, 0.08, lam(0x5a3a22), 0, 0.85, -0.05);
  const st = group(DESK, 0.6, 0.82, -1.25); cyl(st, 0.05, 0.07, 0.18, 6, lam(0x8a7a5a), 0, 0.09, 0); fire(st, 0, 0.18, 0, 0.18); }
const yangD = mk(DESK, YANG, 'official'); seated(yangD, 0.5); yangD.g.position.z = -0.4; yangD.g.rotation.y = PI;
const brush = cyl(yangD.hands[1], 0.012, 0.012, 0.22, 5, lam(0x3a2a1a), 0, -0.08, 0.05, 0.6);
const yangS = mk(DESK, YANG, 'official'); const yangSPaper = scroll(yangS.hands[1], 0, -0.05, 0.12, 0.3); yangSPaper.rotation.x = PI / 2;
each((t) => {
  const sit = t < L(14); yangD.g.visible = sit; yangS.g.visible = !sit;
  const write = t < L(9); yangD.arms[1].rotation.x = write ? -0.95 + 0.06 * Math.sin(t * 6) : -0.8; yangD.arms[0].rotation.x = -0.8; brush.visible = write;
  yangD.head.rotation.x = write ? 0.5 : 0.35 + 0.3 * smooth(at('rebuked') - 0.2, at('rebuked') + 0.5, t);
  yangS.g.position.set(-0.8, 0, -0.6); yangS.g.rotation.y = 0.5; walkPose(yangS, t, false); yangS.arms[1].rotation.x = -0.9 - 0.3 * smooth(at('again') - 0.3, at('again') + 0.2, t); yangS.head.rotation.x = -0.05;
});

// ============================================================ SET ROAD: a road in the north at dusk (L19 Yang led away, L30 Wei's carts)
const ROAD = set({ sky: 'dusk', fog: [30, 130], ground: 'grass' });
{ plane(ROAD, 4, 300, lam({ map: T.dirt }), 0, 0.02, 0, -PI / 2, 0, 1, 70);
  hills(ROAD, { z: -100, colors: [0x6a6a5a, 0x7a7a66] }); forest(ROAD, scatter(30, -60, 60, -80, 40, [1.2, 2.2], (x) => Math.abs(x) > 12), 'oak'); }
const left = group(ROAD), right = group(ROAD);
crowd(left, PEASANT_CROWD, { rows: 16, cols: 2, x: -3.2, z: -14, dx: 0.85, dz: 1.0, face: PI / 2, t0: -1 });
crowd(right, PEASANT_CROWD, { rows: 16, cols: 2, x: 3.2, z: -14, dx: 0.85, dz: 1.0, face: -PI / 2, t0: -1 });
const yangR = mk(ROAD, YANG, 'official'); const escort = [0, 1].map(() => { const p = person(GUARD); ROAD.add(p.g); spear(p.hands[1]); return p; });
function cart(parent) { const g = group(parent); box(g, 1.3, 0.12, 2.2, lam({ map: T.plank, color: 0x9a7048 }), 0, 0.75, 0); for (const s of [-1, 1]) { cyl(g, 0.45, 0.45, 0.08, 8, lam(0x5a3e26), s * 0.72, 0.45, 0, 0, 0, PI / 2); box(g, 0.08, 0.35, 2.2, lam({ map: T.plank, color: 0x8a6440 }), s * 0.62, 0.95, 0); }
  for (const [x, z] of [[-0.3, -0.5], [0.3, 0.1], [-0.25, 0.6]]) { const c = group(g, x, 0.81, z); box(c, 0.55, 0.36, 0.42, lam({ map: T.plank, color: 0x8a5a34 }), 0, 0.18, 0); box(c, 0.57, 0.06, 0.44, GOLD, 0, 0.3, 0); }
  box(g, 0.08, 0.08, 1.6, lam(0x5a3e26), 0, 0.7, 1.9); const h = horse(g, 0x6a4a2a); h.g.position.set(0, 0, 3.4); h.g.rotation.y = -PI / 2; return { g, h }; }
const carts = Array.from({ length: 5 }, () => cart(ROAD));
const armed = Array.from({ length: 10 }, () => { const p = person(GUARD); ROAD.add(p.g); spear(p.hands[1]); return p; });
each((t) => {
  const y19 = t >= L(18) - 0.05 && t < L(19); left.visible = right.visible = y19; yangR.g.visible = y19;
  const k = lin(L(18) - 0.2, E(18) + 0.6, t);
  walk(yangR, [0, -9], [0, -2], L(18) - 0.3, E(18) + 0.8, t); yangR.head.rotation.x = 0.15;
  escort.forEach((p, i) => { p.g.visible = y19; walk(p, [i ? 0.9 : -0.9, -8.4], [i ? 0.9 : -0.9, -1.4], L(18) - 0.3, E(18) + 0.8, t); p.arms[1].rotation.x = 0; });
  const c30 = t >= L(29) - 0.05 && t < L(30);
  carts.forEach((c, i) => { c.g.visible = c30; const z = lerp(-26, -10, lin(L(29) - 0.3, E(29) + 1, t)) + i * 5.5; c.g.position.set(0, 0, z); gallop(c.h, t, false);
    c.h.legs.forEach((l, j) => { l.rotation.z = 0.25 * Math.sin(t * 6 + j * 1.6); }); });
  armed.forEach((p, i) => { p.g.visible = c30; const z = lerp(-26, -10, lin(L(29) - 0.3, E(29) + 1, t)) + Math.floor(i / 2) * 5.5 + 1.5; p.g.position.set(i % 2 ? 1.5 : -1.5, 0, z); p.g.rotation.y = 0; walkPose(p, t + i * 0.2, true, 1.5); p.arms[1].rotation.x = 0; });
});

// ============================================================ SET PRISON: a dark cell (L20)
const PRISON = set({ sky: false, bg: 0x08090c, fog: [5, 16], ground: null, light: 0.5 });
const cellWin = lam({ color: 0xc8c0a0, emissive: 0x4a4430 });
{ plane(PRISON, 10, 10, lam({ map: T.stone, color: 0x6a6660 }), 0, 0, 0, -PI / 2, 0, 4, 4);
  box(PRISON, 10, 5, 0.4, lam({ map: T.stone, color: 0x6a6660 }), 0, 2.5, -2.2);
  for (const s of [-1, 1]) plane(PRISON, 10, 5, lam({ map: T.stone, color: 0x5a5650, side: THREE.DoubleSide }), s * 2.6, 2.5, 0, 0, PI / 2);
  box(PRISON, 0.9, 0.7, 0.05, cellWin, 0.4, 2.7, -1.98); for (let i = 0; i < 4; i++) box(PRISON, 0.06, 0.74, 0.1, lam(0x2a2a2a), 0.1 + i * 0.2, 2.7, -1.95);
  box(PRISON, 1.8, 0.4, 0.6, lam({ map: T.plank, color: 0x5a4a3a }), -0.6, 0.2, -1.6); }
each((t) => { const k = smooth(at('prison') - 0.2, E(19) + 0.4, t); cellWin.emissive.setRGB(lerp(0.29, 0.02, k), lerp(0.27, 0.02, k), lerp(0.19, 0.03, k)); cellWin.color.setRGB(lerp(0.78, 0.12, k), lerp(0.75, 0.12, k), lerp(0.63, 0.14, k)); });

// ============================================================ SET SHRINE: a shrine to Wei and the road past it (L21-L22)
const SHRINE = set({ sky: 'day', fog: [30, 140], ground: 'grass' });
const SH = group(SHRINE, 0, 0, -8);
{ box(SH, 7, 0.6, 5, MARBLE, 0, 0.3, 0); for (let i = 0; i < 3; i++) box(SH, 2.4, 0.6 - i * 0.2, 0.4, MARBLE, 0, (0.6 - i * 0.2) / 2, 2.7 + i * 0.4);
  box(SH, 6, 3.2, 0.3, RED, 0, 2.2, -2); for (const s of [-1, 1]) box(SH, 0.3, 3.2, 4, RED, s * 2.85, 2.2, 0);
  for (const x of [-2.2, -0.75, 0.75, 2.2]) cyl(SH, 0.16, 0.18, 3.2, 8, lam(0xa82a22), x, 2.2, 1.9);
  hipRoof(SH, 0, 3.8, 0, 6.4, 4.6, 1.8, GTILE);
  box(SH, 1.4, 0.9, 1.0, lam(0x5a3a22), 0, 1.05, -1.0); }
const statue = person({ robe: GOLD, trousers: GOLD, belt: GOLD, hair: GOLD, skin: 0xd8a83a }); SH.add(statue.g); statue.g.rotation.y = 0; statue.robeM = GOLD;
seated(statue, 1.5); statue.g.position.z = -1.05; cyl(statue.head, 0.15, 0.155, 0.2, 8, GOLD, 0, 0.21, -0.01); statue.arms[0].rotation.x = statue.arms[1].rotation.x = -0.8;
const burner = group(SHRINE, 0, 0, -2.6); cyl(burner, 0.4, 0.3, 0.6, 8, lam(0x6a5a3a), 0, 0.6, 0); for (const s of [-1, 1]) cyl(burner, 0.05, 0.05, 0.4, 5, lam(0x6a5a3a), s * 0.25, 0.15, 0);
smokeColumn(SHRINE, 0, 0.95, -2.6, { size: 0.5, h: 3.5, n: 8, color: 0xc8c4bc });
plane(SHRINE, 300, 4, lam({ map: T.dirt }), 0, 0.02, 4, -PI / 2, 0, 70, 1);
hills(SHRINE, { z: -90 }); forest(SHRINE, scatter(24, -60, 60, -70, -16, [1.4, 2.4], (x) => Math.abs(x) > 8), 'fir');
const kneelers = Array.from({ length: 6 }, (_, i) => { const p = mk(SHRINE, i % 2 ? OFFICIAL : { ...OFFICIAL, robe: 0x2f4a6a, trousers: 0x2f4a6a }, 'official'); kneel(p); return p; });
const carriage = group(SHRINE);
{ box(carriage, 2.2, 1.2, 1.4, lam({ map: T.plank, color: 0x8a2a24 }), 0, 1.5, 0); box(carriage, 2.6, 0.12, 1.8, lam(0x2a4a8a), 0, 2.85, 0);
  for (const [x, z] of [[-1.1, -0.8], [1.1, -0.8], [-1.1, 0.8], [1.1, 0.8]]) cyl(carriage, 0.04, 0.04, 1.6, 5, lam(0x5a3e26), x, 2.0, z);
  for (const s of [-1, 1]) cyl(carriage, 0.55, 0.55, 0.1, 8, lam(0x5a3e26), 0, 0.55, s * 0.78, PI / 2); }
const weiC = mk(SHRINE, WEI, 'eunuch'); carriage.add(weiC.g); seated(weiC, 2.1); weiC.g.rotation.y = PI / 2 - 0.7; weiC.g.position.x = -0.2;
const team = [0, 1, 2, 3].map((i) => { const h = horse(carriage, [0x7a5232, 0x5a3a22, 0xd8d0c0, 0x7a5232][i]); h.g.position.set(2.6 + Math.floor(i / 2) * 1.9, 0, (i % 2 ? 0.45 : -0.45)); return h; });
each((t) => {
  const x = lerp(-16, 8, lin(L(21) - 0.3, E(21) + 0.8, t)); carriage.position.set(x, 0, 4); team.forEach((h, i) => gallop(h, t + i * 0.13, true, 1.6));
  kneelers.forEach((p, i) => { p.g.position.set(-5 + i * 2.2, KNEEL_Y, 6.6); p.g.rotation.y = PI; p.g.rotation.x = 0; const bow = smooth(x - 1.5, x + 1.5, -5 + i * 2.2 + 6);
    p.head.rotation.x = 0.5; p.arms[0].rotation.x = p.arms[1].rotation.x = -0.6; });
});

// ============================================================ SET CORR: a palace passage at night (L25)
const CORR = set({ sky: 'night', fog: [14, 70], ground: 'pebble', light: 1.2 });
{ wall(CORR, -2.6, -40, -2.6, 10, { h: 5, th: 0.8, mat: RED }); wall(CORR, 2.6, -40, 2.6, 10, { h: 5, th: 0.8, mat: RED });
  plane(CORR, 4.4, 60, lam({ map: T.marble, color: 0xb8b0a0 }), 0, 0.02, -15, -PI / 2, 0, 2, 20);
  for (let z = -30; z <= 6; z += 6) for (const s of [-1, 1]) { const g = group(CORR, s * 2.0, 0, z); cyl(g, 0.04, 0.04, 2.0, 5, lam(0x3a2a1a), 0, 1.0, 0); cyl(g, 0.18, 0.18, 0.36, 8, lam({ color: 0xd84a2a, emissive: 0x8a2a10 }), 0, 2.15, 0); } }
const brother = mk(CORR, EMP2, 'emperor');
each((t) => { walk(brother, [0, -9], [0, -2.5], L(24) - 0.4, E(24) + 0.6, t); brother.arms[0].rotation.x = -0.55; brother.arms[0].rotation.z = 0.35; });

// ============================================================ SET MAP: north China (L29, L32)
const M = mapTable({ w: 6.4, h: 10.4 });
const P = (lon, lat) => [(lon - 117) * 0.55, (36.5 - lat) * 0.8];
M.land([[111.2, 43.0], [122.8, 43.0], [122.8, 39.6], [121.2, 38.8], [121.9, 40.6], [121.0, 40.9], [119.6, 39.9], [118.2, 39.1], [117.7, 38.8], [118.1, 38.1], [119.1, 37.6], [119.8, 37.2], [120.7, 37.8], [121.6, 37.5], [122.5, 37.3], [122.4, 36.9], [120.4, 36.0], [119.3, 34.8], [120.3, 33.7], [120.9, 32.6], [121.8, 31.8], [121.9, 30.9], [122.0, 30.0], [111.2, 30.0]].map(([a, b]) => P(a, b)));
const BJ = P(116.4, 39.9), FC = P(116.15, 37.87), FY = P(117.56, 32.87);
M.pin(...BJ, { color: 0xd8a83a, t0: L(28) - 0.1 });
M.line([BJ, FC, FY], { t0: L(28) + 0.3, t1: at('fengyang') + 0.4, color: 0xe8e2d0 });
M.pin(...FY, { color: 0xe8e2d0, t0: at('fengyang') });
M.line([BJ, FC], { t0: L(31), t1: at('fucheng') + 0.2, color: 0xd23a2e, dashed: false, width: 0.07 });
M.pin(...FC, { color: 0xd23a2e, t0: at('fucheng') });

// ============================================================ SET TOWN: Fucheng at night (L33)
const TOWN = set({ sky: 'night', fog: [16, 80], ground: 'dirt', light: 1.2 });
for (let i = 0; i < 8; i++) house(TOWN, (i % 4 - 1.5) * 4.2 + (i > 3 ? 1.5 : 0), -3 - Math.floor(i / 4) * 6, { w: 3.2, d: 3, h: 2.6, wall: 'plaster', roof: GTILE.color.getHex() });
hills(TOWN, { z: -80, colors: [0x2a3040, 0x323848] });
const winM = lam({ color: 0xffd890, emissive: 0xb08a3a });
box(TOWN, 0.6, 0.55, 0.06, winM, -1.4, 1.5, -1.47);
const moon = ball(TOWN, 3, basic({ color: 0xf0ecd8, fog: false }), 30, 40, -120, 1);
each((t) => { const k = smooth(at('life', 2) - 0.1, at('life', 2) + 0.5, t); winM.emissive.setRGB(lerp(0.69, 0, k), lerp(0.54, 0, k), lerp(0.23, 0, k)); winM.color.setRGB(lerp(1, 0.1, k), lerp(0.85, 0.1, k), lerp(0.56, 0.12, k)); });

// ============================================================ SET FRONT: an army camp by a frontier fort (L35)
const FRONT = set({ sky: 'grey', fog: [40, 160], ground: 'dirt' });
fort(FRONT, 0, -18, { w: 18, d: 12, h: 4 }); hills(FRONT, { z: -90, colors: [0x7a7a6a, 0x8a8676] });
for (let i = 0; i < 10; i++) tent(FRONT, -14 + (i % 5) * 3.2 + (i > 4 ? 15 : 0), -4 - (i % 2) * 3, { color: 0xd8c8a0 });
const troops = group(FRONT); crowd(troops, SOLDIER_CROWD, { rows: 4, cols: 10, x: -7, z: -9, face: Math.PI / 2 + 0.4, t0: -1 });
flag(FRONT, 4.5, 0, -8, { cols: [0xb02a2a, 0xd8a83a], pole: 4 });
const gens = [0, 1].map((i) => { const p = person({ coat: 0x7a7e84, trousers: 0x3a3a40, armour: 0x9a9a9a, hat: 'helmet', hatM: 0x9a9a9a, hair: 0x1a1410, beard: true, cape: 0x8a2a24 }); FRONT.add(p.g); p.g.position.set(1.4 + i * 1.1, 0, -4.2); p.g.rotation.y = 2.3; return p; });
const envoyH = horse(FRONT, 0xd8d0c0); const envoy = mk(FRONT, READER, 'eunuch'); envoyH.g.add(envoy.g); envoy.g.position.set(0, 0.7, 0); envoy.g.rotation.y = PI / 2; envoy.legs.forEach((l, j) => { l.rotation.x = -1.2; l.rotation.z = (j ? -1 : 1) * 0.25; });
each((t) => { const k = lin(L(34) - 0.3, at('again', 2) - 0.2, t); envoyH.g.position.set(lerp(-7, -1.6, k), 0, lerp(4, -2.6, k)); envoyH.g.rotation.y = -0.85; gallop(envoyH, t, k < 1, 1.6); });

// ============================================================ shots
// L01-L03: the first reading
shot(0, HALL, [[0.85, 2.05, -5.75], [0.95, 1.7, -3.3]], [[0.88, 2.0, -5.5], [0.95, 1.7, -3.3]]);                              // the reader, the emperor behind
shot(at('emperor') - 0.1, HALL, [[0.45, 2.15, -4.1], [0, 2.0, -6.35]], [[0.4, 2.12, -4.4], [0, 2.02, -6.35]], { ease: 'out' });          // the emperor listens
shot(L(1), HALL, [[3.6, 1.85, -3.1], [1.0, 1.45, -3.4]], [[3.4, 1.83, -3.15], [1.0, 1.45, -3.4]]);                             // the reader's face over the scroll
shot(at('skipped') - 0.1, HALL, [[0.3, 2.35, -5.2], [0.95, 1.35, -3.0]], [[0.35, 2.3, -5.0], [0.95, 1.33, -3.0]], { ease: 'out' });   // his eyes go down the page
shot(L(2), HALL, [[-4.6, 1.75, 4.7], [-5.6, 1.65, 3.0]], [[-4.75, 1.73, 4.4], [-5.6, 1.65, 3.0]]);                       // Wei, in his own corner of the palace
shot(at('reader') - 0.15, HALL, [[-0.9, 2.0, -5.4], [0.95, 1.55, -3.3]], [[-0.8, 1.98, -5.25], [0.95, 1.55, -3.3]]);   // the reader, one of Wei's men
// L04-L08: Wei, the paperwork, the carpenter emperor
shot(L(3), GATE, [[-12, 6, 16], [-2, 2.5, -10]], [[-10, 5.4, 13], [-2, 2.5, -10]]);                                         // the palace courtyard, Wei crossing
shot(at('eunuch') - 0.2, GATE, [[-0.7, 1.8, 3.3], [-2.2, 1.6, 0.4]], [[-0.85, 1.78, 2.9], [-2.2, 1.6, 0.4]]);               // Wei close
shot(L(4), HALL, [[4.4, 2.6, 6.0], [5.4, 1.1, 2.2]], [[4.8, 2.4, 5.2], [5.4, 1.1, 2.2]]);                                       // papers carried to him
shot(L(4) + 1.6, HALL, [[6.2, 1.8, 2.9], [5.3, 1.5, 1.2]], [[6.0, 1.78, 2.7], [5.3, 1.5, 1.2]]);                               // he points; he does not read
shot(at('handled') - 0.2, HALL, [[5.0, 3.6, 3.4], [5.2, 0.8, 1.9]], [[5.05, 3.5, 3.3], [5.2, 0.8, 1.9]]);   // the piles of papers
shot(L(5), BENCH, [[1.3, 1.75, 0.9], [0.1, 1.2, -2.0]], [[1.1, 1.7, 0.6], [0.1, 1.2, -2.0]]);                                     // the emperor at his bench
shot(L(6), BENCH, [[-2.0, 2.2, 1.7], [0.8, 1.2, -1.6]], [[-1.8, 2.1, 1.4], [0.8, 1.2, -1.6]]);                                    // Wei comes in with papers
shot(at('history', 2) - 0.1, BENCH, [[0.5, 1.75, -0.8], [1.45, 1.55, -1.95]], [[0.55, 1.74, -0.9], [1.45, 1.55, -1.95]]);   // Wei holds out the papers
shot(at('handle') - 0.4, BENCH, [[-0.9, 1.75, -0.3], [0.1, 1.55, -2.05]], [[-0.8, 1.74, -0.45], [0.1, 1.55, -2.05]], { ease: 'out' });     // the wave, from across the bench
shot(L(7), HALL, [[1.2, 2.0, -2.2], [-0.9, 1.7, -5.4]], [[0.9, 1.9, -2.7], [-0.9, 1.75, -5.4]]);                                  // Wei by the empty throne
// L09-L18: Yang Lian's list
shot(L(8), DESK, [[0.6, 1.6, -2.1], [0, 1.3, -0.4]], [[0.5, 1.58, -2.0], [0, 1.3, -0.4]]);                                         // Yang writing
shot(at('charges') - 0.2, DESK, [[0.35, 1.25, -1.3], [0.0, 0.85, -1.05]], [[0.3, 1.2, -1.25], [0.0, 0.85, -1.05]], { ease: 'out' });  // the page
shot(L(9), GATE, [[0, 2.6, 1.5], [0, 3.2, -13]], [[0, 2.5, 0.0], [0, 3.2, -13]]);                                              // the hall doors shut, the steps empty
shot(at('cancelled') - 0.2, GATE, [[2.5, 0.8, -6.5], [0, 3.0, -11.5]], [[2.3, 0.8, -6.7], [0, 3.2, -11.5]]);   // the shut doors from the foot of the steps
shot(L(10), GATE, [[-12.3, 1.9, -0.4], [-14.6, 1.45, 2.4]], [[-12.5, 1.88, -0.1], [-14.6, 1.45, 2.4]]);                                  // Yang at the side door
shot(at('time') - 0.3, HALL, [[5.2, 1.8, 1.0], [6.6, 1.6, -1.0]], [[5.35, 1.78, 0.75], [6.6, 1.6, -1.0]]);                          // Wei looks up: he has time
shot(L(11), HALL, [[0.9, 1.5, -5.4], [-0.6, 1.0, -3.6]], [[0.8, 1.48, -5.2], [-0.6, 1.0, -3.6]]);                                  // Wei kneels in tears
shot(at('posts') - 0.6, HALL, [[-1.4, 2.2, -4.6], [0, 1.95, -6.35]], [[-1.3, 2.18, -4.7], [0, 1.95, -6.35]]);   // the emperor looks down at him
shot(L(12), HALL, [[2.0, 4.0, 0.8], [0.2, 1.0, -4.8]], [[1.8, 3.8, 0.3], [0.2, 1.0, -4.9]]);                                             // the reading again, from high and wide
shot(L(13), HALL, [[0.8, 1.55, -3.3], [0, 2.0, -6.35]], [[0.7, 1.5, -3.5], [0, 2.0, -6.35]]);                                        // the emperor's hand over Wei
shot(at('rebuked') - 0.4, DESK, [[-0.9, 1.6, -1.9], [0, 1.3, -0.4]], [[-0.8, 1.58, -1.8], [0, 1.3, -0.4]]);                           // Yang, rebuked
shot(L(14), DESK, [[0.9, 1.7, 1.5], [-0.8, 1.5, -0.6]], [[0.7, 1.68, 1.2], [-0.8, 1.5, -0.6]]);                                      // Yang stands with a new paper
shot(L(15), HALL, [[0, 1.6, 2.6], [0, 1.4, -6.4]], [[0, 1.6, 1.4], [0, 1.4, -6.4]]);                                                // three days: the empty throne, lamps burning down
shot(L(16), GATE, [[13, 12, 10], [0, 1.5, -10]], [[11, 11, 8], [0, 1.5, -10]]);                                                     // hundreds of eunuchs on the steps
shot(at('armour') - 0.2, GATE, [[0, 1.7, -4.0], [-3.4, 1.5, -6.5]], [[0.1, 1.7, -4.2], [-3.4, 1.5, -6.8]]);   // a row of eunuchs, armour hidden under red robes
shot(L(17), GATE, [[-9.1, 1.75, -1.4], [-9.5, 1.7, 0.3]], [[-9.15, 1.74, -1.2], [-9.5, 1.72, 0.3]], { ease: 'out' });                // Yang silent among the officials
// L19-L23: the purge and the shrines
shot(L(18), ROAD, [[0, 2.4, 6.5], [0, 1.4, -6]], [[0, 2.2, 4.4], [0, 1.4, -6]]);                                                    // Yang led along the road, the crowd lining it
shot(at('tens') - 0.2, ROAD, [[-7, 5.5, -1], [0, 1.0, -5.5]], [[-6.6, 5.2, -1.3], [0, 1.0, -5]]);   // the crowd lining the road
shot(at('passed') - 0.3, ROAD, [[0.3, 1.8, 0.8], [0, 1.65, -2.6]], [[0.3, 1.8, 1.0], [0, 1.65, -2.2]]);                              // Yang close
shot(L(19), PRISON, [[1.2, 1.7, 1.8], [-0.2, 1.4, -1.6]], [[0.8, 1.6, 1.2], [-0.2, 1.4, -1.6]]);                                     // the empty cell goes dark
shot(L(20), SHRINE, [[0, 2.4, 6.5], [0, 2.0, -8.5]], [[0, 2.2, 3.5], [0, 2.0, -8.5]]);                                               // a shrine to the living Wei
shot(L(21), SHRINE, [[8.0, 2.2, 9.5], [-2.0, 1.3, 5.0]], [[7.4, 2.1, 9.2], [-2.5, 1.3, 5.0]]);                                       // the carriage, the kneeling officials
shot(at('nine') - 0.3, SHRINE, [[-1.2, 1.15, 4.7], [-0.6, 0.95, 6.6]], [[-1.0, 1.15, 4.8], [-0.4, 0.95, 6.6]]);                              // the bowed heads
shot(L(22), HALL, [[0.25, 0.95, -3.3], [0, 2.1, -6.35]], [[0.2, 0.9, -3.6], [0, 2.1, -6.35]]);                                       // the emperor, Ten Thousand Years
// L24-L28: the turn
shot(L(23), BENCH, [[1.4, 1.5, 0.9], [0.3, 0.9, -1.3]], [[1.2, 1.45, 0.6], [0.3, 0.9, -1.3]]);                                       // the empty bench, the saw put down
shot(L(24), CORR, [[0, 1.75, 2.5], [0, 1.6, -6]], [[0, 1.75, 1.6], [0, 1.6, -6]]);                                                   // the brother walks in at night
shot(at('fearing') - 0.2, CORR, [[-0.9, 1.7, -0.6], [0, 1.5, -4.5]], [[-0.85, 1.7, -0.8], [0, 1.5, -4.0]]);   // closer
shot(at('sleeves') - 0.3, CORR, [[0.7, 1.6, -0.2], [0, 1.45, -2.5]], [[0.6, 1.6, -0.35], [0, 1.45, -2.5]], { ease: 'out' });           // the hand at his sleeve
shot(L(25), GATE, [[2.6, 2.6, -9.8], [0.4, 1.0, -7.0]], [[2.4, 2.5, -9.6], [0.4, 1.0, -7.0]]);                                       // a scholar holds up the new list
shot(at('charges', 2) - 0.2, GATE, [[-3.5, 3.0, -6.0], [0.4, 0.9, -7.7]], [[-3.3, 2.9, -6.2], [0.4, 0.9, -7.7]]);   // the list taken up
shot(L(26), HALL, [[-3.4, 2.6, 0.6], [0.2, 1.2, -4.5]], [[-3.1, 2.5, 0.2], [0.2, 1.2, -4.5]]);                                    // the new emperor; Wei kneels; the list read to him
shot(at('aloud', 2) - 0.2, HALL, [[2.9, 1.85, -4.8], [0.95, 1.5, -3.3]], [[2.8, 1.84, -4.85], [0.95, 1.5, -3.3]]);   // the reader
shot(at('time', 2) - 0.1, HALL, [[-0.3, 1.45, -5.5], [-0.6, 1.3, -3.6]], [[-0.32, 1.44, -5.35], [-0.6, 1.3, -3.6]], { ease: 'out' });  // Wei listening
// L29-L33: the road to Fengyang
shot(L(28), M.set, [[0.2, 9.5, 2.6], [0, 0, 0.2]], [[0.1, 8.6, 2.2], [0, 0, 0.2]], { up: 'map' });                                   // the map: Beijing to Fengyang
shot(L(29), ROAD, [[5.5, 2.6, 2.0], [0, 1.0, -8]], [[4.8, 2.4, 1.0], [0, 1.0, -8]]);                                                 // forty carts, armed men
shot(at('escort') - 0.2, ROAD, [[-2.4, 1.5, -4.0], [0, 1.4, -10]], [[-2.3, 1.5, -4.4], [0, 1.4, -10]]);   // the armed escort
shot(L(30), GATE, [[2.5, 1.2, 24], [0, 1.6, 12]], [[2.0, 1.1, 22], [0, 1.6, 12]]);                                                   // guards ride out of the gate
shot(L(31), M.set, [[-0.6, 6.0, -0.2], [-0.4, 0, -1.8]], [[-0.55, 5.4, -0.4], [-0.45, 0, -1.6]], { up: 'map' });                    // the red line stops at Fucheng
shot(L(32), TOWN, [[1.2, 1.6, 6.0], [-1.4, 1.5, -1.5]], [[0.8, 1.6, 4.8], [-1.4, 1.5, -1.5]]);                                       // a lit window goes out
// L34-L35: the payoff
shot(L(33), HALL, [[0, 1.8, 7.6], [0, 1.4, -4]], [[0, 1.8, 7.0], [0, 1.5, -5]]);                                                     // the eunuchs leave the hall
shot(at('posted') - 0.2, HALL, [[0.4, 2.1, -3.6], [0, 2.0, -6.35]], [[0.38, 2.08, -3.8], [0, 2.0, -6.35]]);   // the new emperor watches them go
shot(L(34), FRONT, [[-10, 3.4, 9], [-1, 1.4, -5]], [[-8.5, 3.2, 7.5], [-1, 1.4, -5]]);                                                 // a eunuch rides into the army camp
shot(at('again', 2) - 0.35, HALL, [[0.85, 2.05, -5.75], [0.95, 1.7, -3.3]], [[0.88, 2.0, -5.5], [0.95, 1.7, -3.3]]);                        // echo of the first shot: a eunuch at the emperor's side again

flash(L(3)); flash(L(8)); flash(L(18)); flash(L(23), { d: 0.25, o: 0.8 }); flash(L(28)); flash(L(34));
label('Wei Zhongxian', at('zhongxian') - 0.3, L(3) - 0.2, { x: 0.1, y: 0.2 });
label('Beijing', at('beijing') - 0.1, E(3) + 0.9, { x: 0.1, y: 0.22 });
label('Yang Lian', at('yang'), L(9) - 0.2, { x: 0.1, y: 0.2 });
label('Fengyang', at('fengyang') + 0.2, E(28), { x: 0.1, y: 0.2 });
label('Fucheng', at('fucheng') + 0.2, E(31), { x: 0.1, y: 0.2 });
emph('skipped', 'carpentry', 'cancelled', 'armour', 'shrines', 'sleeves', 'listen', ['again', 2]);
sound('paper', 0.15, 0.7); sound('paper', at('gate'), 0.8); sound('cloth', at('tears') - 0.2, 0.8); sound('clink', at('armour'), 0.6);
sound('wind', L(18), 0.5); sound('coins', at('treasure'), 0.6); sound('wind', L(32), 0.4); sound('poof', at('life', 2), 0.4); sound('whoosh', at('again', 2) - 0.3, 0.5);
