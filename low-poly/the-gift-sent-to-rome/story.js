// "The Gift Sent To Rome" (410, one ancient account: Procopius). Suspense test: the viewer knows the secret from line 2, Rome
// never does. One set of walls W carries the whole gate story (youths walk in, siege, the guards, the opening), plus Alaric's camp,
// a nobleman's dining hall, a servant's room at night and a street. The youths are blond, in blue-grey tunics, in every scene, so
// the viewer can always find them. The guards are never seen harmed: the cut comes first. No blood.
const { THREE, at, lineStart, PI, rnd, smooth, lin, lerp, V, lam, T, box, plane, cyl, ball, prism, group, each, set, hills,
  forest, scatter, person, walkPose, OUTFIT, SKIN, house, tent, wall, tower, temple, horse, gallop, chest, table, scroll, spear,
  flag, puff, smokeColumn, fire, crowd, mapTable, shot, flash, label, emph } = window.LP;


const L = (i) => lineStart(i);
const SECRET = at('secretly'), WALLS = at('could'), PRETEND = at('pretended'), PACK = at('army', 1), NOBODY = at('nobody');
const ASLEEP = at('asleep'), MEET = at('meet'), SALARIAN = at('salarian'), OPENED = at('opened'), SOULS = at('souls');

const GOTH = { shirt: 0x7a6a4a, trousers: 0x5a4a3a, belt: 0x2a1c12, cape: 0x5a4a3a, beard: true, hair: 0x8a6a3a };
const GOTH2 = { ...GOTH, shirt: 0x5a6a5a, cape: 0x6a3a2a, hat: 'helmet', hatM: 0x8a8a8a };
const ALA = { ...GOTH, shirt: 0x4a3a2a, cape: 0x8a2a2a, belt: 0xd8a83a, hair: 0x9a6a3a };
const YOUTH = { shirt: 0x5a86a8, trousers: 0x8a7a62, belt: 0x4a3220, hair: 0xd8a850 };
const ROMAN = { shirt: 0xd8ccb0, trousers: 0xa89878, belt: 0x6a4a2a, hair: 0x3a2818 };
const NOBLE = { robe: 0xf0e8d8, trousers: 0xf0e8d8, cape: 0x8a2a3a, belt: 0xc8a040, hair: 0x8a8078 };
const GUARD = { ...OUTFIT.legionary, robe: 0x7a2a2a, trousers: 0x7a2a2a };

// ------------------------------------------------------------ Rome's walls: brick curtain, round towers, the gate between two towers
const BRICK = lam({ map: T.stone, color: 0xe0a080 });
function romeWalls(S) {
  wall(S, -70, -10, -3.4, -10, { h: 6, th: 1.4, mat: BRICK }); wall(S, 3.4, -10, 70, -10, { h: 6, th: 1.4, mat: BRICK });
  for (let x = -63; x <= 63; x += 10) if (Math.abs(x) > 8) tower(S, x, -9.6, { r: 1.5, h: 7.2, mat: BRICK });
  for (const s of [-1, 1]) tower(S, s * 3.4, -9.4, { r: 1.9, h: 8.2, mat: BRICK });
  box(S, 5.2, 1.8, 1.6, BRICK, 0, 5.4, -10);                                                                    // over the gate
  const doors = [-1, 1].map((s) => { const h = group(S, s * 1.6, 0, -9.3); box(h, 1.6, 4.4, 0.18, lam({ map: T.plank, color: 0x6a4a2e }), -s * 0.8, 2.2, 0); return h; });
  const bar = box(S, 3.4, 0.22, 0.22, lam(0x4a3220), 0, 2.4, -9.65);
  for (let i = 0; i < 30; i++) { const x = -30 + (i % 15) * 4 + rnd(); if (Math.abs(x) < 4.5 || (x > 12 && x < 23 && i < 15)) continue; house(S, x, -15 - Math.floor(i / 15) * 6 - rnd() * 3, { w: 3, d: 3, h: 2.6 + rnd() * 2.5, wall: 'plaster', roof: 'tile' }); }
  temple(S, -10, -30, { w: 7, d: 10, h: 4.5 }); temple(S, 12, -34, { w: 6, d: 9, h: 4 });
  hills(S, { z: -110, colors: [0x7a8a6a, 0x8a9676, 0x6e806a] });
    return { doors, bar };
}


const sun = (S, x, y, z, r) => { const m = ball(S, r, new THREE.MeshBasicMaterial({ color: 0xfff2b0, fog: false }), x, y, z, 1); return m; };

// ============================================================ SET W: the walls and the Salarian Gate
const W = set({ sky: 'day', fog: [40, 170], ground: 'grass' }); const WW = romeWalls(W);
const file = Array.from({ length: 14 }, (_, i) => { const p = person(YOUTH); W.add(p.g); return p; });
const host = group(W); crowd(host, GOTH, { rows: 5, cols: 20, x: 0, z: 0, face: PI, t0: -1 }); const host2 = group(W); crowd(host2, GOTH2, { rows: 2, cols: 20, x: 0, z: 0, face: PI, t0: -1 });
for (const x of [-7, 7]) flag(host, x, 0, -1, { cols: [0x8a2a2a, 0xe8dcc0], pole: 3.4 });
const column = group(W); crowd(column, GOTH, { rows: 22, cols: 3, x: 0, z: 0, face: PI, t0: -1 });
const gd = [-1, 1].map((s) => { const p = person(GUARD); W.add(p.g); spear(p.hands[1]); return p; });
const alaGate = person(ALA); W.add(alaGate.g);
each((t) => {
  const sneak = t >= L(13) - 0.05, open = t < L(3) ? 1 : smooth(OPENED - 0.12, OPENED + 0.9, t);
  WW.doors.forEach((h, i) => { h.rotation.y = (i ? -1 : 1) * 1.45 * open; });
  WW.bar.visible = t >= L(3) && t < OPENED - 0.1; WW.bar.position.y = 2.4 + 0.9 * smooth(at('gate', 4), OPENED - 0.15, t);
  file.forEach((p, i) => {
    p.g.visible = t < L(3) || (sneak && t < L(15)); p.head.rotation.x = 0;
    if (t < L(3)) { const k = t < L(2) ? lerp(9, -1, lin(-0.3, L(2), t)) : lerp(-13.4, -14.4, lin(L(2), L(3), t));        // two by two, in through the gate
      p.g.position.set((i % 2 ? 0.55 : -0.55), 0, k + Math.floor(i / 2) * 1.5); p.g.rotation.y = PI; walkPose(p, t + (i % 3) * 0.2, true, 1.4);
      p.head.rotation.x = t < L(2) ? 0.2 : 0.45 * (1 - smooth(SECRET - 0.25, SECRET + 0.15, t)); }                       // heads down; the eyes come up on "secretly"
    else { const k = lin(L(13) - 0.2, L(14) + 0.1, t), z = lerp(-21, -12.6, k) - Math.floor(i / 4) * 1.2; p.g.position.set((i % 4 - 1.5) * 1.0, 0, z); p.g.rotation.y = 0; walkPose(p, t + i * 0.13, k < 1, 2.4);
      if (k >= 1 && i < 4) p.arms[0].rotation.x = p.arms[1].rotation.x = -2.5 * (1 - smooth(OPENED - 0.1, OPENED + 0.4, t)); } });
  host.visible = host2.visible = (t >= WALLS - 0.4 && t < L(4)) || (t >= L(11) - 0.05 && t < L(15)) || t >= SOULS - 0.1; const hz = t < L(5) ? 6 : 1; host.position.set(0, 0, hz); host2.position.set(0, 0, hz + 5.2);
  column.visible = t >= L(15) - 0.05 && t < L(16); column.position.z = lerp(-7, -22, lin(L(15), L(16), t));
  gd.forEach((p, i) => { p.g.visible = t >= L(5) && t < L(14); const day = t >= L(13) - 0.05; p.g.position.set(i ? 1.3 : -1.3, 0, -10.9); p.g.rotation.y = day ? (i ? -0.7 : 0.7) : PI; walkPose(p, t, false); });
  const front = t >= L(11) - 0.05 && t < L(12); alaGate.g.visible = front || t >= SOULS - 0.1; alaGate.g.position.set(0, 0, front ? -1.0 : lerp(-12.2, -12.8, lin(SOULS, SOULS + 1.5, t))); alaGate.g.rotation.y = PI; walkPose(alaGate, t, false);
});

// ============================================================ SET CAMP: Alaric's camp (L03 Alaric, L04 he turns away, L05 the gift and the packing; L16-L17 the demand, two years earlier)
const CAMP = set({ sky: 'day', fog: [30, 150], ground: 'grass' });
const tents = Array.from({ length: 24 }, (_, i) => tent(CAMP, -26 + (i % 12) * 4.6 + rnd(), -9 - Math.floor(i / 12) * 7 - rnd() * 2, { color: i % 3 ? 0xd8c8a0 : 0x8a6a4a }));
const big = tent(CAMP, 0, -4.5, { color: 0x8a3a2a }); big.scale.setScalar(2);
hills(CAMP, { z: -90, colors: [0x7a8a5a, 0x8a9a68] }); forest(CAMP, scatter(12, -60, 60, -70, -40), 'oak');
const ala = person(ALA); CAMP.add(ala.g); const env = [-1, 1].map(() => { const p = person(NOBLE); CAMP.add(p.g); return p; });
const gone = group(CAMP); crowd(gone, GOTH, { rows: 6, cols: 14, x: 0, z: 0, face: -PI / 2, t0: -1 });
const given = Array.from({ length: 6 }, () => { const p = person(YOUTH); CAMP.add(p.g); return p; });
each((t) => {
  const back = t >= L(16) - 0.05;
  ala.g.position.set(0, 0, -1.2); walkPose(ala, t, false); const turn = back ? 0 : smooth(PRETEND - 0.1, PRETEND + 0.6, t); ala.g.rotation.y = turn * 2.5; ala.head.rotation.y = -0.9 * turn;   // he turns away, but looks back
  ala.g.visible = t < L(5) || back; if (back) ala.arms[1].rotation.x = -1.4 * smooth(at('demanded') - 0.2, at('demanded') + 0.3, t) * (1 - smooth(L(17) - 0.3, L(17), t));
  env.forEach((p, i) => { p.g.visible = back; p.g.position.set(i ? 1.0 : -1.0, 0, 1.6); p.g.rotation.y = PI + (i ? 0.35 : -0.35); walkPose(p, t, false); p.arms[i].rotation.x = -0.9 * smooth(at('asked') - 0.2, at('asked') + 0.3, t); });
  given.forEach((p, i) => { p.g.visible = t >= at('sent', 3) - 0.3 && t < PACK - 0.2; p.g.position.set(lerp(0.5, 4.5, lin(at('sent', 3) - 0.4, PACK, t)) - i * 1.0, 0, 3.4); p.g.rotation.y = PI / 2; walkPose(p, t + i * 0.2, true, 1.5); p.head.rotation.x = 0.3; });
  gone.visible = t >= PACK - 0.25 && t < L(6); gone.position.set(lerp(6, -5, lin(PACK - 0.3, L(6), t)), 0, 7);
  tents.forEach((g, i) => { const a = PACK - 0.1 + (i % 12) * 0.09; g.scale.y = back ? 1 : Math.max(0.03, 1 - smooth(a, a + 0.45, t)); });                                                     // the tents come down
});

// ============================================================ SET VILLA: a nobleman's dining hall (L07, L09)
const VILLA = set({ sky: false, bg: 0x2a1a12, fog: [12, 40], ground: false, light: 1.1 });
{ plane(VILLA, 16, 16, lam({ map: T.marble, color: 0xd0b898 }), 0, 0, -2, -PI / 2, 0, 5, 5); box(VILLA, 16, 6, 0.3, lam({ map: T.plaster, color: 0xb04a38 }), 0, 3, -6);
  box(VILLA, 16, 0.5, 0.34, lam(0xd8b060), 0, 4.4, -5.98); for (const x of [-5, -1.8, 1.8, 5]) cyl(VILLA, 0.28, 0.32, 6, 8, lam({ map: T.marble }), x, 3, -5.2);
  for (const x of [-3.4, 3.4]) box(VILLA, 1.5, 2.2, 0.1, lam({ color: 0xffe8b0, emissive: 0x6a5a30 }), x, 2.7, -5.82); }                                                                 // bright noon windows
const couch = (x, z, ry) => { const g = group(VILLA, x, 0, z); g.rotation.y = ry; box(g, 1.5, 0.45, 1.0, lam(0x7a4a2a), 0, 0.23, 0); box(g, 1.5, 0.16, 1.0, lam(0xa83a4a), 0, 0.52, 0); box(g, 1.5, 0.7, 0.2, lam(0x8a5a30), 0, 0.8, -0.5); return g; };
const nobles = [[-2.3, -1.6, 0.9], [0, -2.9, 0], [2.3, -1.6, -0.9]].map(([x, z, ry]) => { const g = couch(x, z, ry), p = person(NOBLE); g.add(p.g); p.g.position.set(0, -0.2, 0.1); for (const l of p.legs) l.rotation.x = -1.45; return p; });
table(VILLA, 0, -0.9, 1.8, 1.0);
const food = group(VILLA, 0, 0.84, -0.9); for (let i = 0; i < 9; i++) ball(food, 0.09, lam([0x6a2a5a, 0xc87a30, 0x8a9a3a][i % 3]), (i % 3 - 1) * 0.3 - 0.25, 0.08, (Math.floor(i / 3) - 1) * 0.18, 0);
const mkJug = (p, x, y, z) => { const g = group(p, x, y, z), m = lam({ color: 0xb8704a }); cyl(g, 0.13, 0.1, 0.32, 8, m, 0, 0.16, 0); cyl(g, 0.06, 0.1, 0.12, 8, m, 0, 0.38, 0); return g; };
const serv = [0, 1, 2].map(() => { const p = person(YOUTH); VILLA.add(p.g); p.jug = mkJug(p.g, 0, 1.02, 0.42); return p; });
each((t) => {
  const eat = t < ASLEEP - 0.6, sleep = smooth(ASLEEP - 0.6, ASLEEP + 0.4, t);
  nobles.forEach((p, i) => { p.head.rotation.x = 0.75 * sleep; p.head.rotation.z = (i - 1) * 0.25 * sleep; p.g.rotation.x = -0.06 + 0.12 * sleep; p.arms[1].rotation.x = eat ? -1.0 - 0.7 * Math.max(0, Math.sin(t * 2.6 + i * 2)) : lerp(-0.9, -0.2, sleep); });
  serv.forEach((p, i) => {
    const x0 = [-1.2, 1.15, 3.6][i], z0 = [-3.7, -3.7, -3.2][i];
    if (t < L(8)) { const k = smooth(L(7) - 0.2, NOBODY - 0.2, t); p.g.position.set(lerp(x0 + (i ? 1.4 : -1.4), x0, k), 0, z0); p.g.rotation.y = k < 1 ? (i ? -1 : 1) * PI / 2 : 0; walkPose(p, t + i * 0.3, k < 1, 1.3); p.head.rotation.x = k < 1 ? 0.3 : 0.3 * (1 - smooth(NOBODY, NOBODY + 0.5, t)); }
    else { p.g.position.set(x0, 0, z0); p.g.rotation.y = 0; walkPose(p, t, false); p.head.rotation.x = 0; }
    p.arms[0].rotation.x = p.arms[1].rotation.x = -0.95;
  });
});

// ============================================================ SET ROOM: a servant's room at night (L08)
const ROOM = set({ sky: false, bg: 0x0a0c16, fog: [5, 18], ground: false, light: 0.62 });
{ plane(ROOM, 10, 10, lam({ map: T.plank, color: 0x6a5a4a }), 0, 0, 0, -PI / 2, 0, 3, 3); box(ROOM, 10, 5, 0.3, lam({ map: T.plaster, color: 0x7a7a88 }), 0, 2.5, -2.4);
  box(ROOM, 1.1, 1.2, 0.1, lam({ color: 0x2a3a6a, emissive: 0x18244a }), 1.2, 2.3, -2.24); for (const o of [-0.18, 0.18]) box(ROOM, 0.05, 1.2, 0.12, lam(0x3a2a1c), 1.2 + o, 2.3, -2.2);
  box(ROOM, 2.0, 0.4, 0.9, lam({ map: T.plank, color: 0x6a4a30 }), -0.2, 0.2, -1.5); box(ROOM, 1.9, 0.12, 0.85, lam(0x8a8070), -0.2, 0.46, -1.5); }
const lone = person(YOUTH); ROOM.add(lone.g); lone.g.position.set(-0.1, -0.24, -1.35); for (const l of lone.legs) l.rotation.x = -1.4;
const stand = group(ROOM, 0.95, 0, -1.2); cyl(stand, 0.22, 0.22, 0.7, 8, lam(0x5a3e26), 0, 0.35, 0); fire(stand, 0, 0.72, 0, 0.35);
each((t) => { lone.head.rotation.x = 0.5 * (1 - smooth(L(8) + 0.6, L(8) + 1.2, t)); });

// ============================================================ SET ST: a street in Rome (L06 joy; L05 Goth envoys praise the nobles; L10 noon; L12 the servants walk)
const ST = set({ sky: 'day', fog: [30, 120], ground: 'pebble' });
for (let i = 0; i < 9; i++) for (const s of [-1, 1]) house(ST, s * 4.6, 2 - i * 3.6, { w: 3, d: 3.2, h: 3 + rnd() * 2.2, wall: 'plaster', roof: 'tile', ry: s * PI / 2 });
temple(ST, 0, -38, { w: 7, d: 9, h: 4.5 }); hills(ST, { z: -100 });
const noonSun = sun(ST, 0, 30, -120, 8);
const joy = Array.from({ length: 15 }, (_, i) => { const p = person(i % 4 ? { ...ROMAN, shirt: [0xd8ccb0, 0xb86a4a, 0x8a9a6a, 0xc8a050][i % 4] } : NOBLE); ST.add(p.g); return p; });
const goths = [0, 1].map(() => { const p = person(GOTH2); ST.add(p.g); return p; }), lords = [0, 1, 2].map(() => { const p = person(NOBLE); ST.add(p.g); return p; });
const walkers = Array.from({ length: 16 }, () => { const p = person(YOUTH); ST.add(p.g); return p; });
each((t) => {
  noonSun.position.y = lerp(24, 52, smooth(L(10) - 0.2, L(11), t));
  goths.forEach((p, i) => { p.g.visible = t >= L(5) - 0.05 && t < L(6); p.g.position.set(i ? 0.8 : -0.8, 0, 0.6); p.g.rotation.y = PI; walkPose(p, t, false); const k = smooth(at('praised') - 0.1, at('praised') + 0.5, t); p.g.rotation.x = -0.35 * k; });
  lords.forEach((p, i) => { p.g.visible = t >= L(5) - 0.05 && t < L(6); p.g.position.set((i - 1) * 1.1, 0, -2.2); p.g.rotation.y = 0; walkPose(p, t, false); p.arms[0].rotation.x = -0.6; });
  joy.forEach((p, i) => { p.g.visible = t >= L(6) - 0.05 && t < L(7); const h = Math.abs(Math.sin(t * 5 + i * 1.7)); p.g.position.set((i % 5 - 2) * 1.1, 0.22 * h, -1 - Math.floor(i / 5) * 1.5); p.g.rotation.y = 0.2 * Math.sin(i); p.arms[0].rotation.x = p.arms[1].rotation.x = -2.5 - 0.4 * h; });
  walkers.forEach((p, i) => { p.g.visible = t >= L(12) - 0.05 && t < L(13); const k = lin(L(12) - 0.1, L(13), t), row = Math.floor(i / 4); p.g.position.set((i % 4 - 1.5) * lerp(1.5, 1.05, k), 0, lerp(-9, -3.5, k) - row * 1.7); p.g.rotation.y = 0; walkPose(p, t, true, 1.6); });
});

// ============================================================ shots
shot(0, W, [[0, 3.4, 15], [0, 2.2, -6]], [[0, 3.1, 11.5], [0, 2.2, -8]]);                                                    // young men walk into Rome
shot(L(1) + 0.1, W, [[4.4, 2.0, 1.5], [0, 1.4, 6]], [[3.8, 1.9, 0], [0, 1.4, 4]]);                                      // along the file: heads down
shot(L(2), W, [[-0.35, 1.85, -16.6], [-0.5, 1.7, -13.4]], [[-0.45, 1.8, -16.0], [-0.55, 1.72, -13.9]], { ease: 'out' });       // one face; the eyes come up
shot(L(3), CAMP, [[0.5, 1.75, 2.0], [0, 1.6, -1.2]], [[0.3, 1.75, 1.4], [0, 1.65, -1.2]], { ease: 'out' });                  // Alaric
shot(WALLS - 0.3, W, [[0, 8.5, 25], [0, 2.4, -8]], [[0, 7.5, 21], [0, 2.4, -8]]);                                          // his army, the shut gate
shot(L(4), CAMP, [[1.6, 2.0, 3.6], [0, 1.4, -1.2]], [[1.2, 1.9, 2.4], [0, 1.5, -1.2]]);                                      // Alaric turns away, and looks back
shot(L(5), ST, [[2.6, 2.4, 3.8], [0, 1.2, -1.4]], [[2.1, 2.2, 3.2], [0, 1.2, -1.4]]);                                        // his envoys bow to the nobles
shot(at('sent', 3) - 0.15, CAMP, [[0, 2.0, 8.2], [0, 1.2, 1]], [[0.3, 1.9, 7.4], [0, 1.2, 1]]);                              // the gift is led out
shot(PACK - 0.2, CAMP, [[-4, 6.5, 17], [0, 1, 0]], [[-2, 6.0, 15.5], [0, 1, 0]]);                                           // tents fall, the army turns away
shot(L(6), ST, [[0, 2.6, 6], [0, 1.6, -2]], [[0, 2.4, 4.6], [0, 1.6, -2]]);                                                // Rome is overjoyed
shot(L(7), VILLA, [[0, 2.6, 4.6], [0, 1.2, -2.6]], [[0, 2.3, 3.2], [0, 1.3, -3]]);                                         // the hall: servants bring wine
shot(NOBODY - 0.2, VILLA, [[-0.5, 1.75, -1.1], [-1.2, 1.65, -3.7]], [[-0.75, 1.75, -1.7], [-1.2, 1.7, -3.7]], { ease: 'out' });     // a servant's face, looking up
shot(L(8), ROOM, [[1.5, 1.7, 2.6], [0, 1.1, -1.3]], [[1.1, 1.5, 1.7], [0, 1.15, -1.3]]);                                     // alone at night
shot(at('hour') - 0.2, ROOM, [[0.35, 1.45, 0.5], [-0.1, 1.42, -1.3]], [[0.25, 1.45, 0.05], [-0.1, 1.45, -1.3]]);                // closer
shot(L(9), VILLA, [[0.5, 1.7, 0.9], [0.4, 1.2, -3.2]], [[0.45, 1.65, 0.2], [0.4, 1.3, -3.2]]);                               // the plan: a master asleep, a servant watching
shot(MEET - 0.2, W, [[0, 2.4, -20], [0, 2.3, -10]], [[0, 2.2, -17], [0, 2.3, -10]]);                                        // the gate from inside, barred, two guards
shot(L(10), ST, [[0, 1.6, 4], [0, 9, -30]], [[0, 1.6, 3], [0, 12, -30]]);                                                 // the sun stands over Rome
shot(L(11), W, [[2.6, 1.9, -6.2], [-0.4, 1.7, 1]], [[1.3, 1.8, -4.4], [-0.2, 1.7, 1]]);                                      // Alaric and the army, silent
shot(L(12), ST, [[0, 1.5, 3.4], [0, 1.5, -6]], [[0, 1.4, 1.6], [0, 1.5, -5]]);                                            // they walk
shot(L(13), W, [[1.2, 3.0, -22.5], [0, 1.4, -11]], [[0.8, 2.6, -19.5], [0, 1.4, -11]]);                                       // the guards; cut before anything happens
shot(L(14), W, [[0.2, 2.0, -18.4], [0, 2.4, -9.6]], [[0, 1.9, -16.2], [0, 2.5, -9.6]]);                                       // the bar rises
shot(OPENED - 0.15, W, [[0, 3.2, -19.5], [0, 1.9, -6]], [[0, 3.6, -21.5], [0, 1.9, -6]], { ease: 'out' });                     // the doors swing: the army
shot(L(15), W, [[-9, 15, 10], [0, 2, -10]], [[-7, 17, 6], [0, 1, -12]]);                                                   // the column pours in
shot(L(16), CAMP, [[3.2, 2.3, 4.6], [0, 1.4, 0]], [[2.6, 2.1, 4.0], [0, 1.5, -0.4]]);                                        // two years earlier: the demand
shot(L(17), CAMP, [[-1.9, 1.9, -2.6], [0.6, 1.5, 1.6]], [[-1.6, 1.85, -2.0], [0.6, 1.5, 1.6]]);                                // the question, over his shoulder
shot(L(18), CAMP, [[0.5, 1.75, 1.2], [0, 1.65, -1.2]], [[0.25, 1.72, 0.3], [0, 1.7, -1.2]], { ease: 'out' });                  // the answer, in the camp
shot(SOULS - 0.05, W, [[0, 1.95, -16.4], [0, 1.75, -12]], [[0, 1.8, -14.6], [0, 1.72, -12]], { ease: 'out' });                  // Alaric inside the gate, his army behind him

flash(L(3)); flash(L(6)); flash(L(8), { d: 0.15, o: 0.5 }); flash(L(10)); flash(OPENED - 0.1); flash(L(16), { d: 0.3, o: 0.9 });
label('Rome', 0.9, L(1) + 1.2, { x: 0.1, y: 0.16 });
label('Alaric', at('alaric'), WALLS - 0.4, { x: 0.1, y: 0.16 });
label('Salarian Gate', SALARIAN - 0.2, L(10) - 0.1, { x: 0.1, y: 0.16 });
label('Noon', L(10), L(11) - 0.1, { x: 0.1, y: 0.16 });
label('Two years earlier', L(16), SOULS - 0.1, { x: 0.1, y: 0.16 });
emph('gift', 'enemy', 'overjoyed', 'nobody', 'hour', 'noon', 'asleep', 'waiting', 'opened', 'souls');
