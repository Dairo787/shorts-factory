// "The Dragons Before Lindisfarne" (Northumbria, 793). Sets: the night coast with the dragons the writers reported,
// a famine field, Lindisfarne by day (beach, longships, the small stone church, the graveyard), inside the church,
// Alcuin's desk at Charlemagne's court, a map of the North Sea, and the carved grave marker. The dragons are shown as
// what the writers said they saw. No killing and no blood are shown. Real people are generic figures.
const { THREE, at, lineStart, PI, rnd, clamp, smooth, lin, lerp, backOut, V, lam, basic, T, box, plane, cyl, ball, prism,
  group, each, set, hills, forest, scatter, person, walkPose, OUTFIT, SKIN, house, fence, barrel, chest, longship, row,
  table, scroll, sword, shield, fire, mapTable, shot, flash, label, emph } = window.LP;

const L = (i) => lineStart(i);
const DRAGONS = at('dragons'), FAMINE = at('famine'), LANDED = at('landed'), STRIPPED = at('stripped'), BLOOD = at('blood');
const ALCUIN = at('alcuin'), WROTE = at('wrote'), NOBODY = at('nobody'), RAIDS = at('raids'), IRELAND = at('ireland');
const CHRISTIANS = at('christians'), STONES = at('gravestones'), WARRIORS = at('warriors');

const VIK = { ...OUTFIT.viking };
const VIK2 = { ...OUTFIT.viking, shirt: 0x5a6a7a, hair: 0x5a3a20, cape: 0x7a3a2a };
const MONK = { ...OUTFIT.monk, skin: SKIN.light, hair: 0x5a4a3a };
const axe = (p) => { const g = group(p); cyl(g, 0.03, 0.03, 0.9, 5, lam(0x6a4a2a), 0, 0.3, 0); box(g, 0.05, 0.22, 0.2, lam(0xb8b8b8), 0, 0.7, 0.1); return g; };
const STONEM = lam({ map: T.stone, color: 0xb0aca0 });
function church(p, x, z, s = 1) {   // a small stone church: nave, chancel, slate roof, dark door
  const g = group(p, x, 0, z); g.scale.setScalar(s); const rf = lam(0x4a4a50);
  box(g, 4, 3, 7, STONEM, 0, 1.5, 0); prism(g, 4.6, 1.8, 7.4, rf, 0, 3, 0); box(g, 3, 2.4, 2.6, STONEM, 0, 1.2, -4.6); prism(g, 3.5, 1.3, 2.9, rf, 0, 2.4, -4.6);
  box(g, 1.1, 1.9, 0.1, lam(0x2a1c12), 0, 0.95, 3.52); for (const sx of [-1, 1]) box(g, 0.1, 0.8, 0.5, lam(0x2a2a30), sx * 2.02, 2, -1);
  box(g, 0.14, 1.1, 0.14, STONEM, 0, 4.6, 3.3); box(g, 0.6, 0.14, 0.14, STONEM, 0, 4.85, 3.3);   // a stone cross on the gable
  return g;
}

// ============================================================ SET 1: the night coast and the dragons (L01)
const SKY = set({ sky: 'night', fog: [40, 160], ground: 'water', light: 1.1 });
{ const isle = cyl(SKY, 26, 30, 2, 12, lam({ map: T.grass, color: 0x5a7a4a }), 0, 0.2, -34); isle.scale.z = 0.5;
  church(SKY, 2, -32, 0.9); hills(SKY, { z: -120, colors: [0x2a3448, 0x323c52] }); }
function dragon(p, c) {   // a glowing winged shape: body, neck, head, two flapping wings, tail
  const g = group(p), m = basic({ color: c }), m2 = basic({ color: 0xffd070 }), wings = [];
  box(g, 3.2, 0.6, 0.7, m, 0, 0, 0); box(g, 1.4, 0.4, 0.4, m, 2.1, 0.4, 0, 0, 0, 0.5); box(g, 0.8, 0.45, 0.45, m2, 2.9, 0.75, 0);
  for (let i = 0; i < 4; i++) box(g, 0.9, 0.3 - i * 0.05, 0.3 - i * 0.05, m, -2 - i * 0.8, -0.1 * i, 0);
  for (const sd of [-1, 1]) { const w = group(g, 0.2, 0.2, sd * 0.3); const wing = box(w, 2.2, 0.08, 2.8, m, 0, 0, sd * 1.4); wings.push({ w, sd }); }
  each((t) => wings.forEach(({ w, sd }) => (w.rotation.x = sd * 0.6 * Math.sin(t * 5))));
  return g;
}
const dragons = [dragon(SKY, 0xff7a2a), dragon(SKY, 0xff5a20)]; dragons.forEach((d) => d.scale.setScalar(1.6));
each((t) => {
  dragons.forEach((d, i) => { const k = (t * 0.08 + 0.38 + i * 0.3) % 1; d.position.set(lerp(-22, 22, k), 16 + 3 * i + 2 * Math.sin(t * 1.3 + i), -50 - i * 8); d.rotation.set(0, 0, 0.08 * Math.sin(t * 2)); d.visible = t < L(1); });
});

// ============================================================ SET 2: the famine field (L02)
const FIELD = set({ sky: 'grey', fog: [20, 90], ground: 'dirt' });
for (let i = 0; i < 160; i++) box(FIELD, 0.05, 0.25 + rnd() * 0.25, 0.05, lam(0x8a7a52), -12 + rnd() * 24, 0.15, -14 + rnd() * 16, rnd() * 0.6 - 0.3, 0, rnd() * 0.6 - 0.3);
fence(FIELD, -8, -1, 8, -1); house(FIELD, -6, -12, { w: 4, d: 3, h: 2.2, wall: 'stone', roof: 'thatch' });
forest(FIELD, scatter(10, -40, 40, -40, -20, [1.4, 2.2]), 'dead');
const fBar = [barrel(FIELD, 1.2, 0, 1.2), barrel(FIELD, 2.0, 0, 1.6)]; const fP = person({ ...OUTFIT.peasant, shirt: 0x8a7a5a }); FIELD.add(fP.g);
fP.g.position.set(0.3, 0, 1.3); fP.g.rotation.y = 0.6;
each((t) => { walkPose(fP, t, false); fP.head.rotation.x = 0.55; fP.arms[0].rotation.x = fP.arms[1].rotation.x = -0.3; });

// ============================================================ SET 3: Lindisfarne by day (beach, church, graveyard)
const ISLE = set({ sky: 'grey', fog: [30, 140], ground: 'water' });
{ const g = box(ISLE, 80, 1.2, 50, lam({ map: T.grass, color: 0x7a9a5a }), 0, 0.3, -27); box(ISLE, 80, 0.5, 8, lam({ map: T.sand }), 0, 0.1, -1);
  hills(ISLE, { z: -120, colors: [0x7a8a8a, 0x8a9696] }); }
church(ISLE, 0, -18);
for (let i = 0; i < 6; i++) house(ISLE, -16 + i * 6 + rnd(), -30 - rnd() * 4, { w: 3, d: 3, h: 2, wall: 'stone', roof: 'thatch' });
const GM = lam(0x8e8a80); const graves = Array.from({ length: 7 }, (_, i) => { const g = group(ISLE, -6.5 + (i % 4) * 1.3, 0.9, -12.5 - Math.floor(i / 4) * 1.4); box(g, 0.5, 0.8, 0.14, GM, 0, 0.4, 0); cyl(g, 0.25, 0.25, 0.14, 8, GM, 0, 0.8, 0, PI / 2); return g; });
const ships = [0, 1, 2].map((i) => { const s = longship(ISLE, { len: 10 }); s.g.rotation.y = PI / 2 + (i - 1) * 0.15; return s; });
const SHIP0 = [V(-8, 0, 60), V(0, 0, 66), V(9, 0, 62)], SHIP1 = [V(-7, 0, 5), V(0, 0, 4.2), V(7, 0, 5.5)];
const raiders = Array.from({ length: 12 }, (_, i) => { const p = person(i % 2 ? VIK : VIK2); ISLE.add(p.g); (i % 3 ? axe : sword)(p.hands[1]); shield(p.hands[0], [0xc8a040, 0xb02a2a, 0x2a4a8a][i % 3]).position.z = 0.15; return p; });
const monks = [0, 1, 2].map(() => { const p = person(MONK); ISLE.add(p.g); return p; });
const burier = person(MONK); ISLE.add(burier.g); const newStone = group(ISLE); box(newStone, 0.5, 0.8, 0.14, GM, 0, 0.4, 0); cyl(newStone, 0.25, 0.25, 0.14, 8, GM, 0, 0.8, 0, PI / 2);
each((t) => {
  // longships come in on "landed" and run up the beach; on L08 they appear far out at sea
  const atSea = t >= L(7) && t < RAIDS;
  ships.forEach((s, i) => { s.g.visible = (t >= L(2) && t < L(3)) || atSea;
    const k = atSea ? lin(L(7) - 0.5, RAIDS + 2, t) * 0.25 : 1 - (1 - lin(L(2) - 1.2, LANDED + 0.9, t)) ** 2;
    s.g.position.lerpVectors(SHIP0[i], SHIP1[i], k); s.g.position.y = 0.05 * Math.sin(t * 1.5 + i); row(s, t, k < 1 ? 0.7 : 0); });
  raiders.forEach((p, i) => { const go = smooth(LANDED + 0.6 + i * 0.05, LANDED + 3.2, t), sh = SHIP1[i % 3];
    p.g.visible = t >= LANDED + 0.5 && t < L(4); p.g.position.set(sh.x + (i % 4 - 1.5) * 0.9, 0.35 + go * 0.6, sh.z - 1.4 - go * 7 - Math.floor(i / 4) * 0.8); p.g.rotation.y = PI; walkPose(p, t + i * 0.13, go > 0 && go < 1, 2.2); p.arms[1].rotation.x = -2.2; });
  // monks at the church door (L04), the graveyard (L10)
  monks.forEach((m, i) => { m.g.visible = t >= L(3) && t < L(4); m.g.position.set(-1.2 + i * 1.2, 0.9, -13.8); m.g.rotation.y = 0; walkPose(m, t, false); m.head.rotation.y = t > LANDED ? 0.4 : 0; });
  const g10 = t >= L(9) && t < L(10); burier.g.visible = newStone.visible = g10; graves.forEach((g) => (g.visible = t < L(4) || t >= L(9)));
  burier.g.position.set(-1.5, 0.9, -14.6); burier.g.rotation.y = -1.9; walkPose(burier, t, false);
  const set10 = smooth(CHRISTIANS + 0.3, at('burying') + 0.6, t); burier.arms[0].rotation.x = burier.arms[1].rotation.x = lerp(-1.2, -0.4, set10);
  newStone.position.set(-2.3, 0.9 + 0.7 * (1 - set10), -14.8); newStone.rotation.z = 0.5 * (1 - set10);
});

// ============================================================ SET 4: inside the church (L05)
const NAVE = set({ sky: false, bg: 0x141010, fog: [10, 30], ground: false, light: 0.85 });
{ plane(NAVE, 8, 16, lam({ map: T.stone, color: 0x8a8478 }), 0, 0, -4, -PI / 2, 0, 4, 8);
  box(NAVE, 8, 5, 0.4, STONEM, 0, 2.5, -10.5); box(NAVE, 0.4, 5, 16, STONEM, -3.8, 2.5, -4); box(NAVE, 0.4, 5, 16, STONEM, 3.8, 2.5, -4);
  plane(NAVE, 8, 16, lam(0x3a2a20), 0, 5, -4, PI / 2, 0);
  plane(NAVE, 0.6, 1.4, basic(0xd8d0b0), 0, 3.2, -10.28);   // the east window, daylight
  box(NAVE, 2.2, 1.0, 0.9, STONEM, 0, 0.5, -8.6);
  for (const x of [-0.9, 0.9]) { cyl(NAVE, 0.05, 0.07, 0.4, 6, lam({ color: 0xd8a83a, emissive: 0x2a1a04 }), x, 1.2, -8.6); fire(NAVE, x, 1.45, -8.6, 0.3); } }
const cross = group(NAVE); { const gm = lam({ color: 0xe8b83a, emissive: 0x3a2404 }); box(cross, 0.1, 0.7, 0.08, gm, 0, 0.35, 0); box(cross, 0.4, 0.08, 0.08, gm, 0, 0.5, 0); }
const nChest = chest(NAVE, 0, 0, 0, { gold: true }).g;
const clothM = lam({ color: 0xe8e2d0, side: THREE.DoubleSide }), altarCloth = plane(NAVE, 2.4, 1.1, clothM, 0, 0.98, -8.15);
const nR = [person(VIK), person(VIK2), person(VIK)]; nR.forEach((p) => NAVE.add(p.g)); axe(nR[2].hands[1]);
const heldCloth = plane(NAVE, 0.9, 1.0, clothM);
each((t) => {
  const k = lin(STRIPPED, L(5) - 0.2, t);
  nR[0].g.position.set(lerp(-0.6, -1.4, k), 0, lerp(-7.9, -2, k)); nR[0].g.rotation.y = k > 0 ? 0.1 : PI; walkPose(nR[0], t, k > 0 && k < 1, 1.8);
  nR[0].arms[0].rotation.x = nR[0].arms[1].rotation.x = -1.3; nR[0].g.updateMatrixWorld(true); cross.position.copy(nR[0].g.localToWorld(V(0, 1.15, 0.45)));
  nR[1].g.position.set(lerp(0.7, 1.2, k), 0, lerp(-7.9, -1.6, k)); nR[1].g.rotation.y = k > 0 ? -0.1 : PI; walkPose(nR[1], t + 0.3, k > 0 && k < 1, 1.8);
  nR[1].arms[0].rotation.x = nR[1].arms[1].rotation.x = -1.0; nR[1].g.updateMatrixWorld(true); nChest.position.copy(nR[1].g.localToWorld(V(0, 0.6, 0.45))); nChest.rotation.y = nR[1].g.rotation.y;
  if (t < STRIPPED) { cross.position.set(0, 1.0, -8.6); nChest.position.set(-0.6, 0, -7.9); nChest.rotation.y = 0; nR[0].arms[0].rotation.x = nR[0].arms[1].rotation.x = 0; nR[1].arms[0].rotation.x = nR[1].arms[1].rotation.x = 0; }
  const pull = smooth(BLOOD - 0.2, BLOOD + 0.3, t); altarCloth.visible = pull <= 0; heldCloth.visible = pull > 0;
  nR[2].g.position.set(-0.9, 0, -7.4); nR[2].g.rotation.y = 0.95; walkPose(nR[2], t, false); nR[2].arms[1].rotation.x = -0.4; nR[2].arms[0].rotation.x = lerp(-0.4, -1.2, pull);
  nR[2].g.updateMatrixWorld(true); heldCloth.position.copy(nR[2].g.localToWorld(V(0, 0.95, 0.5))); heldCloth.rotation.set(0, 0.95, 0);
});

// ============================================================ SET 5: Alcuin's desk at Charlemagne's court (L06-L07)
const STUDY = set({ sky: false, bg: 0x1a140e, fog: [8, 26], ground: false, light: 1.0 });
{ plane(STUDY, 10, 10, lam({ map: T.plank, color: 0x8a6440 }), 0, 0, -2, -PI / 2, 0, 5, 5);
  box(STUDY, 10, 5, 0.3, lam({ map: T.plaster, color: 0xd8c8a8 }), 0, 2.5, -4); box(STUDY, 0.3, 5, 10, lam({ map: T.plaster, color: 0xd8c8a8 }), -3.5, 2.5, -2);
  plane(STUDY, 1.0, 1.6, basic(0xf2e6c0), 1.2, 2.6, -3.84); box(STUDY, 1.2, 0.1, 0.2, lam(0x6a4a2a), 1.2, 1.75, -3.8);
  for (let i = 0; i < 6; i++) box(STUDY, 0.18, 0.6, 0.45, lam([0x7a2a22, 0x2a4a6a, 0x5a4a2a][i % 3]), -3.2, 1.6, -3 + i * 0.25); box(STUDY, 0.5, 0.06, 2, lam(0x6a4a2a), -3.1, 1.28, -2.4); }
table(STUDY, 0, -2, 1.6, 0.9);
const letter = scroll(STUDY, -0.25, 0.84, -1.9, 0.55); const myPage = scroll(STUDY, 0.35, 0.84, -1.95, 0.55);
cyl(STUDY, 0.06, 0.08, 0.2, 6, lam(0xe8e0c8), 0.7, 0.92, -2.25); fire(STUDY, 0.7, 1.08, -2.25, 0.22);
const alc = person({ ...OUTFIT.monk, robe: 0x2a2a34, trousers: 0x2a2a34, hat: undefined, hair: 0x8a8070, skin: SKIN.light, belt: 0xd8c8a0 }); STUDY.add(alc.g);
const quill = group(alc.hands[1]); box(quill, 0.02, 0.4, 0.06, basic(0xf4f0e6), 0, 0.15, 0.05, 0.4, 0, 0);
each((t) => {
  alc.g.position.set(0, -0.31, -2.85); alc.g.rotation.y = 0; walkPose(alc, t, false); for (const l of alc.legs) l.rotation.x = -1.4;
  const reading = t < WROTE; alc.head.rotation.x = reading ? 0.45 + 0.04 * Math.sin(t * 1.4) : 0.5; alc.head.rotation.y = reading ? 0.25 : -0.2;
  alc.arms[0].rotation.x = -0.9; alc.arms[1].rotation.set(reading ? -0.9 : -1.0 + 0.1 * Math.sin(t * 9), 0, reading ? 0 : 0.25); quill.visible = !reading;
  myPage.visible = t >= WROTE - 0.2;
});

// ============================================================ SET 6: map of the North Sea (north up = -z)
const M = mapTable({ w: 6.4, h: 10.4 });
const GB = [[-1.6, -4.4], [-0.9, -4.6], [-0.6, -3.4], [-0.9, -2.6], [-0.4, -1.6], [-0.1, -0.4], [0.3, 0.8], [0.4, 1.8], [-0.2, 2.4], [-1.4, 2.6], [-1.0, 1.9], [-1.6, 1.0], [-1.2, 0.2], [-1.6, -0.8], [-1.2, -1.8], [-1.9, -2.6], [-1.6, -3.4]];
const IRL = [[-2.9, -1.6], [-2.2, -1.9], [-2.0, -0.6], [-2.3, 0.4], [-3.0, 0.3], [-3.1, -0.8]];
const SCAN = [[1.4, -5.2], [3.2, -5.2], [3.2, -1.6], [2.6, -2.0], [2.2, -3.2], [1.6, -3.8]];
const FRANK = [[-0.4, 3.2], [0.6, 2.9], [1.6, 2.1], [2.4, 1.4], [3.2, 1.2], [3.2, 5.2], [-1.6, 5.2], [-1.6, 3.8]];
M.land(GB); M.land(IRL); M.land(SCAN); M.land(FRANK);
const LIN = [-0.55, -2.0];
M.pin(...LIN, { color: 0xf2ece0, s: 1.0 });
M.line([[2.0, -3.2], [1.0, -2.6], [LIN[0] + 0.25, LIN[1]]], { t0: L(8) - 0.1, t1: L(8) + 0.6, color: 0xb02a2a, arrow: true, width: 0.08 });
M.line([[2.0, -3.4], [0.4, -4.6], [-1.4, -5.0], [-2.4, -3.0], [-2.6, -2.2]], { t0: IRELAND - 0.5, t1: IRELAND + 0.6, color: 0xb02a2a, arrow: true, width: 0.08 });
M.line([[2.2, -2.6], [1.4, 0.2], [0.9, 1.6], [0.9, 2.6]], { t0: at('lands') - 0.6, t1: at('lands') + 0.4, color: 0xb02a2a, arrow: true, width: 0.08 });
M.line([[2.1, -3.0], [0.8, -1.0], [0.6, 0.6]], { t0: RAIDS - 0.1, t1: RAIDS + 0.7, color: 0xb02a2a, arrow: true, width: 0.08 });

// ============================================================ SET 7: the grave marker with seven warriors (L11)
const SLAB = set({ sky: false, bg: 0x2a2a2c, fog: [10, 30], ground: false, light: 1.1 });
{ plane(SLAB, 20, 20, lam({ map: T.grass, color: 0x6a8a5a }), 0, 0, 0, -PI / 2, 0, 6, 6);
  const SM = lam(0x9a968a); box(SLAB, 2.6, 1.7, 0.3, SM, 0, 0.85, 0); const top = cyl(SLAB, 1.3, 1.3, 0.3, 12, SM, 0, 1.7, 0, PI / 2); top.scale.set(1, 1, 0.5);
  const rm = lam(0x7a766c), wm = lam(0xb8b4a8);   // seven warriors in relief, weapons raised
  for (let i = 0; i < 7; i++) { const x = -1.05 + i * 0.35, g = group(SLAB, x, 0.25, 0.17);
    box(g, 0.16, 0.42, 0.06, rm, 0, 0.32, 0); ball(g, 0.08, rm, 0, 0.62, 0); box(g, 0.06, 0.3, 0.05, rm, 0, 0.0, 0);
    box(g, 0.05, 0.28, 0.05, rm, 0.1, 0.62, 0, 0, 0, -0.5); box(g, 0.04, 0.34, 0.04, wm, 0.2, 0.86, 0, 0, 0, -0.2); box(g, 0.14, 0.08, 0.04, wm, 0.25, 1.0, 0); }
  box(SLAB, 2.4, 0.05, 0.08, rm, 0, 0.2, 0.16); box(SLAB, 2.4, 0.05, 0.08, rm, 0, 1.45, 0.16); }

// ============================================================ shots (cut on words)
shot(0, SKY, [[0, 3, 14], [0, 9, -40]], [[0, 3.4, 11], [0, 11, -40]]);                                            // the night coast; dragons cross the sky
shot(at('england'), SKY, [[0, 4, 6], [6, 17, -50]], [[0, 4.5, 5], [8, 18, -50]]);                                         // look up at the dragons
shot(FAMINE - 0.15, FIELD, [[2.6, 1.8, 5.5], [0, 0.8, -2]], [[2.2, 1.7, 4.8], [0, 0.8, -2]]);                     // a bare field, empty barrels
shot(L(2), ISLE, [[0, 13, -18], [0, 0.5, 14]], [[0, 12, -16], [0, 0.5, 9]]);                                        // longships run onto the beach
shot(L(3), ISLE, [[9, 5, 8], [0, 2, -16]], [[10, 6, 10], [0, 2.4, -16]], { ease: 'out' });                           // the small island church, monks at the door
shot(L(4), NAVE, [[0.6, 1.7, -2.4], [0, 0.9, -8.2]], [[0.4, 1.65, -3.2], [0, 0.9, -8.2]]);                          // inside: the cross and the chest carried off
shot(BLOOD - 0.3, NAVE, [[2.2, 1.6, -5.0], [-0.4, 1.0, -8.0]], [[1.9, 1.55, -5.4], [-0.4, 1.0, -8.0]]);                // a raider pulls the cloth off the altar
shot(L(5), STUDY, [[1.6, 1.6, 0.4], [0, 1.0, -2.6]], [[1.3, 1.55, -0.1], [0, 1.0, -2.6]]);                          // Alcuin reads the news
shot(WROTE, STUDY, [[1.3, 1.5, -1.2], [0.1, 0.95, -2.3]], [[1.1, 1.45, -1.4], [0.1, 0.95, -2.3]]);                     // he writes
shot(L(7), ISLE, [[0, 1.4, 1.5], [0, 1.6, 60]], [[0, 1.4, 1.2], [0, 1.8, 60]]);                              // from the beach: sails on the horizon
shot(L(8), M.set, [[0, 12.5, 0], [0, 0, 0]], [[0, 11.5, 0], [0, 0, 0]], { ease: 'out', up: 'map' });                  // raids spread around Britain, Ireland, Francia
shot(L(9), ISLE, [[1.4, 2.2, -8.6], [-2.6, 1.2, -14]], [[1.0, 2.1, -9.2], [-2.6, 1.2, -14]]);                       // the graveyard: a new stone is set
shot(L(10), SLAB, [[0.3, 1.2, 7.2], [0, 0.95, 0]], [[0.1, 1.05, 5.6], [0, 0.9, 0]], { ease: 'out' });                    // the grave marker: seven warriors

// ------------------------------------------------------------ overlays
flash(L(2)); flash(L(10), { d: 0.12, o: 0.5 });
label('Northumbria, 793', 1.0, FAMINE - 0.3, { x: 0.1, y: 0.16 });
label('Lindisfarne', at('lindisfarne'), L(4) - 0.1, { x: 0.1, y: 0.16 });
label('Alcuin', ALCUIN, L(7) - 0.1, { x: 0.1, y: 0.16 });
label('Grave marker, Lindisfarne', WARRIORS - 0.4, WARRIORS + 3.2, { x: 0.1, y: 0.16 });
emph('dragons', 'famine', 'stripped', 'horror', 'sea', ['seven', 2], 'axes');
