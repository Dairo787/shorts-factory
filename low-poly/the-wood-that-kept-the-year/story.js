// "The Wood That Kept The Year" (L'Anse aux Meadows, Newfoundland; the Norse wood felled in 1021, dated by Kuitems et al., Nature 2021).
// A Norse man chops wood with an iron axe (the hook and the echo at the payoff); the saga voyage of Leif Erikson along a coast of flat
// stone and a forest coast; the 1960 find and the dig; the carbon dates that spread over the whole Viking Age; the burst of radiation
// from space that marked the tree ring of 993 all over the world; the ring found in a cross-section and the rings counted out to the
// bark; 1021; Columbus 471 years later. Sets: CAMP (1021, day), DUSK (the same camp at dusk), SEA (the saga coasts), MAP, DIG (1960),
// DESK (scroll, dates bar, wood pieces, the cross-section), SPACE, WOODS. Nobody is hurt; no helmets, no horns, no flags, no
// readable text. Leif and the Ingstads are generic figures, never a likeness. The camp is never called Leif's (L12: debated).
const { THREE, at, lineStart, lineEnd, PI, rnd, clamp, smooth, lin, lerp, backOut, V, lam, basic, T, box, plane, cyl, ball, prism,
  group, each, set, hills, forest, scatter, person, walkPose, OUTFIT, longship, row, scroll, weather,
  mapTable, shot, flash, label, year, emph } = window.LP;

const L = (i) => lineStart(i);
const CHOP = at('chopped'), NFL = at('newfoundland'), KEPT = at('kept'), TOOLS = at('tools'), VIKINGS = at('vikings');
const LEIF = at('leif'), WEST = at('west'), THOUSAND = at('thousand'), STONE = at('stone'), FOREST = at('forest'), VINLAND = at('vinland');
const HOUSES = at('houses'), TIMBER = at('timber'), WRITTEN = at('written'), HELGE = at('helge'), BUMPS = at('bumps');
const DIG = at('grass'), WALLS = at('walls'), RIVETS = at('rivets'), LEIFS = at('leifs'), NFL2 = at('newfoundlands');
const CARBON = at('carbon'), AGE = at('age'), THREE_ = at('three'), BLADES = at('blades'), OUTER = at('outermost'), RADIATION = at('radiation');
const STRUCK = at('struck'), TREES = at('trees'), RADIOCARBON = at('radiocarbon'), RING3 = at('ring', 3), COUNTED = at('counted');
const BARK = at('bark'), SAME = at('same'), Y1021 = at('twenty-one'), EARLIEST = at('earliest'), COLUMBUS = at('columbus');

// ------------------------------------------------------------ shared models (built here from the engine's boxes and cylinders)
const NORSE = (i) => ({ shirt: [0x7a6a4a, 0x5a6a5a, 0x8a5a3a, 0x6a5a4a][i % 4], trousers: [0x5a4a3a, 0x4a4a3a, 0x6a5a44][i % 3], belt: 0x2a1c12,
  hair: [0xb07a3a, 0x5a3a20, 0x8a6a3a, 0x3a2818][i % 4], beard: i % 2 === 0, cape: i % 3 ? undefined : 0x5a6a4a });
const woodM = lam({ map: T.logs, color: 0xc8a070 }), cutM = lam({ color: 0xf0d8a8, emissive: 0x2a2010 }), barkM = lam(0x4a3220);
function axe(p) {   // an iron axe in a hand group: haft up local +y, blade at the top
  const g = group(p); cyl(g, 0.025, 0.03, 0.9, 5, lam(0x7a5a3a), 0, 0.35, 0);
  box(g, 0.05, 0.16, 0.2, lam({ color: 0x8a8c90, emissive: 0x0c0c0e }), 0, 0.74, 0.1); return g;
}
function turf(S, x, z, { w = 4.4, d = 3.2, h = 1.4, ry = 0 } = {}) {   // a Norse sod house: low walls, a grass roof, a dark door on +z
  const g = group(S, x, 0, z, ry);
  box(g, w, h, d, lam({ map: T.soil, color: 0xb09070 }), 0, h / 2, 0); prism(g, w + 0.4, 1.3, d + 0.4, lam({ map: T.grass }), 0, h, 0);
  box(g, 0.75, 1.15, 0.06, lam(0x2e2218), 0, 0.58, d / 2 + 0.03);
  return g;
}
function carry(S, outfits) {   // people carrying one long log on their right shoulders; walks along local +z
  const g = group(S), ps = outfits.map((o, i) => { const p = person(o); g.add(p.g); p.g.position.set(0, 0, 1.3 - i * 1.3); p.arms[1].rotation.set(-2.7, 0, 0.15); return p; });
  cyl(g, 0.13, 0.15, 1.3 * outfits.length + 0.8, 6, woodM, 0.27, 1.66, 1.3 - (outfits.length - 1) * 0.65, PI / 2);
  return { g, ps };
}

// ============================================================ CAMP (1021): grassy shore, sod houses, the longship in the bay, the woodcutter
function camp(sky) {
  const S = set({ sky, fog: [26, 150], ground: 'grass' });
  plane(S, 220, 120, lam({ map: T.water, color: 0xb8c8cc }), 0, 0.03, -78, -PI / 2, 0, 60, 30, 20, 10);   // the bay
  plane(S, 220, 6, lam({ map: T.sand, color: 0xc8b890 }), 0, 0.02, -17, -PI / 2, 0, 50, 2);
  hills(S, { z: -120, h: [6, 14], colors: [0x5e6e5e, 0x6a7a68, 0x56665a] });
  turf(S, -6, -8, { w: 6, d: 3.6 }); turf(S, 2.5, -10, { w: 5, d: 3.4 }); turf(S, 9, -7.5, { w: 3.6, d: 3 });
  forest(S, [...scatter(70, -60, 60, 6, 50, [1.6, 3.0], (x, z) => !(Math.abs(x) < 9 && z < 16)), ...scatter(30, 18, 60, -14, 8, [1.5, 2.8]), ...scatter(30, -60, -18, -14, 8, [1.5, 2.8])]);
  const ship = longship(S, { len: 11 }); ship.g.position.set(-4, 0, -26); ship.sail.visible = false;
  // the woodcutter at a fir log on a chopping block (faces +x, toward the log)
  const man = person({ ...NORSE(0), shirt: 0x6a5a3a, cape: undefined }); S.add(man.g); man.g.position.set(-0.9, 0, 1.2); man.g.rotation.y = PI / 2;
  const ax = axe(man.hands[1]); ax.rotation.x = PI / 2;
  const log = group(S, 0.35, 0, 1.2); cyl(log, 0.45, 0.5, 0.5, 8, woodM, 0, 0.25, 0); cyl(log, 0.42, 0.42, 0.02, 8, cutM, 0, 0.51, 0);
  cyl(log, 0.22, 0.22, 1.6, 7, barkM, 0, 0.72, 0, PI / 2);
  const notch = box(log, 0.2, 0.08, 0.12, cutM, 0, 0.93, 0);   // the bright cut face in the log
  const chips = Array.from({ length: 8 }, () => ({ m: box(S, 0.06, 0.03, 0.08, cutM), a: rnd() * 2 * PI, v: 0.6 + rnd() * 0.8, h: 0.5 + rnd() * 0.6 }));
  const others = [1, 2, 3].map((i) => { const p = person(NORSE(i)); S.add(p.g); return p; });
  return { S, ship, man, ax, notch, chips, others };
}
const C = camp('day'), CD = camp('dusk');
// chop strokes: the axe comes down on "chopped" (the hook), on "kept", and again on "twenty-one" (the payoff echo)
const STROKES = [CHOP, KEPT, KEPT + 0.9, Y1021, Y1021 + 0.95];
each((t) => {
  for (const K of [C, CD]) {
    // the last stroke before t: ph runs 0 (axe up) to 1 (axe down), then lifts again
    let last = -9; for (const s of STROKES) if (t >= s - 0.25) last = s;
    const d = t - last, down = d < 0 ? smooth(-0.25, 0, d) : 1 - smooth(0.25, 0.85, d);
    const swing = down;
    K.man.arms[1].rotation.set(lerp(-2.9, -0.7, swing), 0, 0); K.man.arms[0].rotation.set(lerp(-2.7, -0.8, swing), 0, 0.1);
    K.man.head.rotation.x = 0.25 * swing; K.man.g.rotation.z = 0;
    K.notch.visible = t >= CHOP; K.notch.scale.set(1, 1, 1 + 0.4 * (t >= KEPT ? 1 : 0));
    K.chips.forEach((c) => { const k = lin(last, last + 0.55, t); c.m.visible = k > 0 && k < 1; c.m.position.set(0.35 + Math.cos(c.a) * 0.7 * k, 0.95 + c.h * k * (1 - k) * 2.2 * c.v, 1.2 + Math.sin(c.a) * 0.7 * k); c.m.rotation.set(k * 9, k * 5, 0); });
    K.ship.g.position.y = 0.06 * Math.sin(t * 1.2); K.ship.g.rotation.z = 0.02 * Math.sin(t * 0.9);
    K.others.forEach((p, i) => { const k = ((t * 0.08 + i * 0.33) % 1); p.g.position.set(lerp(-14, 14, k), 0, -13 + i * 1.2); p.g.rotation.y = PI / 2; walkPose(p, t + i, true, 1.4); });
  }
  // at dusk the longship rows out of the bay (L22)
  const k = lin(L(19) - 0.6, lineEnd(19) + 0.4, t); CD.ship.sail.visible = true; CD.ship.g.position.set(lerp(-4, 18, k), CD.ship.g.position.y, lerp(-26, -40, k)); CD.ship.g.rotation.y = -0.4; row(CD.ship, t, 0.8);
});

// ============================================================ SEA: the saga coasts (flat stone and glaciers, then forest and white sand) and the houses
const SEA = set({ sky: 'grey', fog: [40, 190], ground: 'water' });
const stoneM = lam({ map: T.stone, color: 0x9a9890 }), iceM = lam({ color: 0xeef4f8, emissive: 0x202830 });
for (let x = -120; x < -10; x += 7) box(SEA, 7.2, 0.6 + rnd() * 0.5, 22, stoneM, x, 0.3, -40 - rnd() * 3);   // the flat-stone coast (left)
for (let x = -120; x < -10; x += 16) { const h = 14 + rnd() * 10; cyl(SEA, 1, 10 + rnd() * 5, h, 6, iceM, x + rnd() * 5, h / 2, -70 - rnd() * 10); }   // glaciers behind it
plane(SEA, 140, 30, lam({ map: T.sand, color: 0xf0e8d0 }), 76, 0.05, -38, -PI / 2, 0, 30, 6);   // white sand (right)
plane(SEA, 140, 60, lam({ map: T.grass }), 76, 0.07, -80, -PI / 2, 0, 30, 12);
forest(SEA, scatter(160, 12, 140, -105, -52, [1.6, 3.0]));
const saga = longship(SEA, { len: 10 });
const sagaHouses = [[40, -46], [47, -48], [54, -45.5]].map(([x, z]) => turf(SEA, x, z, { w: 5, d: 3.4 }));
const carriers = [0, 1].map((j) => carry(SEA, [NORSE(j), NORSE(j + 1)]));
const leif = person({ ...NORSE(0), shirt: 0x5a4a6a, cape: 0x8a3a2a, hair: 0xb07a3a, beard: true }); saga.g.add(leif.g); leif.g.position.set(3.4, 0.8, 0); leif.g.rotation.y = PI / 2;
const crew = [0, 1, 2, 3].map((i) => { const p = person(NORSE(i + 1)); saga.g.add(p.g); p.g.position.set(-3 + i * 1.6, 0.8, (i % 2 ? 0.5 : -0.5)); p.g.rotation.y = PI / 2; return p; });
const docked = longship(SEA, { len: 10 }); docked.g.position.set(62, 0, -33); docked.g.rotation.y = 0; docked.sail.visible = false;
each((t) => {
  // L04-L05: the ship sails from the flat-stone coast toward the forest coast; L06: houses rise, logs carried to the docked ship
  const k = lin(L(4) - 0.5, lineEnd(4) + 0.5, t);
  saga.g.position.set(lerp(-60, 34, k), 0.08 * Math.sin(t * 1.4), -26); saga.g.rotation.set(0.02 * Math.sin(t * 1.1), 0, 0.03 * Math.sin(t * 0.9)); row(saga, t, 0.8);
  saga.g.visible = t < L(5); docked.g.visible = t >= L(5) - 0.2;
  leif.arms[1].rotation.x = -1.6 * smooth(VINLAND - 0.3, VINLAND + 0.2, t);
  sagaHouses.forEach((g, i) => { const kk = lin(HOUSES - 0.2 + i * 0.2, HOUSES + 0.25 + i * 0.2, t); g.visible = kk > 0; g.scale.set(1, Math.max(0.01, backOut(kk)), 1); });
  carriers.forEach(({ g, ps }, j) => { const kk = ((Math.max(0, t - TIMBER + 0.8) * 0.18 + j * 0.45) % 1); g.visible = t >= TIMBER - 0.8 && t < L(6);
    g.position.set(52 + j * 4, 0, lerp(-50, -36, kk)); g.rotation.y = 0; ps.forEach((p, i) => walkPose(p, t + i * 0.3, true, 1.4)); });
  docked.g.position.y = 0.05 * Math.sin(t * 1.3);
});

// ============================================================ MAP: Greenland, the coasts to the west, Newfoundland
const M = mapTable({ w: 6.4, h: 10.4 });
const GL = [[0.4, -5.2], [3.2, -5.2], [3.2, -2.4], [2.6, -1.4], [1.9, -0.6], [1.3, -0.9], [0.9, -1.9], [0.5, -3.0], [0.2, -4.2]];
const BAFFIN = [[-3.2, -5.2], [-1.0, -5.2], [-0.6, -4.4], [-0.9, -3.4], [-1.4, -2.6], [-2.2, -2.2], [-3.2, -2.4]];
const LAB = [[-3.2, -1.7], [-1.9, -1.6], [-1.2, -0.9], [-0.9, 0.2], [-0.5, 1.2], [-0.4, 2.0], [-1.0, 2.5], [-1.7, 2.9], [-2.4, 3.4], [-3.2, 3.6]];
const NF = [[-0.55, 2.6], [-0.2, 2.9], [0.2, 3.5], [0.9, 3.7], [1.1, 4.3], [0.7, 4.9], [-0.2, 4.9], [-0.9, 4.6], [-1.0, 4.0], [-0.8, 3.3]];
const MAIN = [[-3.2, 3.9], [-2.0, 3.6], [-1.3, 4.6], [-1.5, 5.2], [-3.2, 5.2]];
for (const p of [GL, BAFFIN, LAB, NF, MAIN]) M.land(p);
M.line([[1.2, -1.2], [-0.2, -2.0], [-1.1, -2.9]], { t0: WEST, t1: THOUSAND + 0.3, until: L(5) + 0.1 });
M.line([[-1.1, -2.9], [-0.4, -1.4], [-0.3, 0.4], [0.2, 1.8], [0.6, 2.4]], { t0: L(4) - 0.1, t1: lineEnd(4), until: L(5) + 0.1, arrow: true });
M.pin(-1.15, -2.9, { t0: STONE - 0.1, until: L(5) + 0.1, s: 0.7, color: 0xe8c040 });
M.pin(-0.95, 0.0, { t0: FOREST - 0.1, until: L(5) + 0.1, s: 0.7, color: 0xe8c040 });
M.pin(-0.55, 2.62, { t0: BUMPS - 0.2, color: 0xd23a2e });   // L'Anse aux Meadows, at the northern tip of Newfoundland

// ============================================================ DIG (1960): grassy bumps by the sea, the trenches, the rivets
const DIGS = set({ sky: 'grey', fog: [22, 120], ground: 'grass' });
plane(DIGS, 220, 120, lam({ map: T.water, color: 0xb0c0c4 }), 0, 0.03, -80, -PI / 2, 0, 60, 30, 20, 10);
plane(DIGS, 220, 5, lam({ map: T.pebble }), 0, 0.02, -18, -PI / 2, 0, 50, 2);
hills(DIGS, { z: -120, h: [5, 10], colors: [0x6a7468, 0x5e6a5e] });
const moundM = lam({ map: T.grass, color: 0xd8e0c8 });
const MOUNDS = [[-3, -4, 5, 3.2], [3.2, -5, 4.2, 3], [0, -10, 6, 3.6], [6.5, -10.5, 3.2, 2.4]];
const mounds = MOUNDS.map(([x, z, w, d]) => { const m = ball(DIGS, 1, moundM, x, 0, z, 1); m.scale.set(w / 2, 0.45, d / 2); return m; });
// the trenches: dark soil floors with low sod wall outlines (rise on "dig")
const trench = MOUNDS.map(([x, z, w, d]) => { const g = group(DIGS, x, 0, z);
  plane(g, w + 0.6, d + 0.6, lam({ map: T.soil }), 0, 0.04, 0, -PI / 2, 0, 2, 2);
  for (const [bx, bz, bw, bd] of [[0, -d / 2, w, 0.35], [0, d / 2, w, 0.35], [-w / 2, 0, 0.35, d], [w / 2, 0, 0.35, d]]) box(g, bw, 0.35, bd, lam({ map: T.soil, color: 0x9a8a60 }), bx, 0.17, bz);
  box(g, 0.3, 0.12, 0.3, lam(0x5a4632), 0, 0.1, 0); return g; });
for (let i = 0; i < 7; i++) { const s = group(DIGS, -6 + i * 2, 0, 0.5); cyl(s, 0.03, 0.03, 0.8, 4, lam(0xd8d0c0), 0, 0.4, 0); }   // survey stakes
const local = person({ ...OUTFIT.peasant, shirt: 0x4a5a6a, trousers: 0x3a3a3a, hat: 'cap', hatM: 0x2a2a2a, hair: 0x5a5a5a }); DIGS.add(local.g);
const helge = person({ coat: 0x5a5a48, trousers: 0x4a4a40, button: 0x3a3a30, hat: 'cap', hatM: 0x6a6050, hair: 0xd8d0c0 }); DIGS.add(helge.g);
const anne = person({ shirt: 0xc8b890, trousers: 0x4a4a5a, hair: 0x8a6a4a, longHair: true }); DIGS.add(anne.g);
const crewD = [0, 1].map((i) => { const p = person({ shirt: [0xa8946a, 0x6a7a8a][i], trousers: 0x4a4a40, hat: 'cap', hatM: 0x3a3a30 }); DIGS.add(p.g); return p; });
// the finds board: rivets on a cloth (shot close)
const BOARD = V(10, 0, 4), board = group(DIGS, BOARD.x, 0.6, BOARD.z);
box(board, 2.4, 0.06, 1.6, lam({ map: T.plank, color: 0xa08060 }), 0, 0, 0); box(DIGS, 0.1, 0.6, 0.1, lam(0x5a4632), BOARD.x - 1, 0.3, BOARD.z - 0.6); box(DIGS, 0.1, 0.6, 0.1, lam(0x5a4632), BOARD.x + 1, 0.3, BOARD.z + 0.6);
box(board, 2.1, 0.02, 1.3, lam({ map: T.canvas, color: 0xe8e0d0 }), 0, 0.04, 0);
const rustM = lam({ color: 0x6a4030, emissive: 0x100804 }), rivets = [];
for (let i = 0; i < 12; i++) { const r = group(board, -0.8 + (i % 6) * 0.32, 0.06, -0.3 + Math.floor(i / 6) * 0.55); box(r, 0.12, 0.04, 0.12, rustM, 0, 0.02, 0); box(r, 0.04, 0.04, 0.26, rustM, 0, 0.03, 0.15, 0, 0.3, 0); r.rotation.y = rnd() * 3; rivets.push(r); }
each((t) => {
  // L08: the local man leads Helge across the meadow to the bumps
  const walk = lin(L(7) - 0.3, lineEnd(7), t), on8 = t < L(8);
  local.g.position.set(lerp(-1, 0.8, walk), 0, lerp(8, 0.2, walk)); local.g.rotation.y = PI; walkPose(local, t, walk < 1 && on8, 1.5);
  helge.g.position.set(lerp(0.4, 2.0, walk), 0, lerp(9.6, 1.4, walk)); helge.g.rotation.y = PI; walkPose(helge, t + 0.3, walk < 1 && on8, 1.5);
  local.arms[1].rotation.x = -1.5 * smooth(BUMPS - 0.3, BUMPS + 0.2, t) * (on8 ? 1 : 0);
  // from L09: the dig. Trenches open on "dig"; the mounds sink away; Anne Stine kneels at a trench, Helge stands by
  const dg = smooth(DIG - 0.2, DIG + 0.8, t);
  mounds.forEach((m, i) => { m.visible = dg < 0.99; m.scale.y = 0.45 * (1 - dg); });
  trench.forEach((g) => { g.visible = dg > 0.01; g.scale.set(1, Math.max(0.01, dg), 1); });
  anne.g.visible = t >= L(8) - 0.2; anne.g.position.set(-1.6, 0, -1.9); anne.g.rotation.y = PI; for (const l of anne.legs) l.rotation.x = t >= DIG ? -1.3 : 0;
  anne.g.position.y = t >= DIG ? -0.38 : 0; anne.arms[1].rotation.x = t >= DIG ? -0.9 + 0.25 * Math.sin(t * 5) : 0;
  if (!on8) { helge.g.position.set(0.6, 0, -1.6); helge.g.rotation.y = PI + 0.4; walkPose(helge, t, false); local.g.visible = false; }
  else local.g.visible = true;
  anne.head.rotation.x = t >= DIG ? 0.5 : 0;
  crewD.forEach((p, i) => { p.g.visible = t >= DIG; p.g.position.set(3 + i * 1.4, -0.38, -4 - i * 0.6); p.g.rotation.y = PI - 0.6; for (const l of p.legs) l.rotation.x = -1.3; p.arms[1].rotation.x = -0.8 + 0.3 * Math.sin(t * 4 + i); });
  rivets.forEach((r, i) => { r.visible = t >= RIVETS - 0.3 + i * 0.04 || t < L(8); });
});

// ============================================================ DESK: the saga scroll (L07), the dates bar (L13), the wood (L14-L15), the cross-section (L18-L20)
const DESK = set({ sky: false, bg: 0x2a1a10, fog: [30, 90], ground: null });
DESK.add(new THREE.AmbientLight(0xffffff, 0.35));
plane(DESK, 90, 90, lam({ map: T.desk }), 0, -0.06, 0, -PI / 2, 0, 30, 30, 10, 10);
// the scroll and a quill (scribbles only: no readable text)
const SC = group(DESK, -6, 0, 0); scroll(SC, 0, 0.02, 0, 2.2); SC.scale.setScalar(1.6);
const scribM = lam(0x3a3228); for (let r = 0; r < 9; r++) for (let c = 0; c < 6; c++) if (rnd() > 0.2) box(SC, 0.22 + rnd() * 0.12, 0.01, 0.04, scribM, -0.75 + c * 0.3, 0.035, -0.38 + r * 0.095);
const quill = group(DESK, -4.3, 0.15, 0.6, 0.6); { const fg = new THREE.ConeGeometry(0.18, 1.8, 4); fg.scale(1, 1, 0.25); const f = new THREE.Mesh(fg, lam({ color: 0xf4f0e6, emissive: 0x2a2a26 })); f.rotation.z = PI / 2; quill.add(f); }
// the dates bar: a ruler, and a band that spreads across its whole length on "spread"
const RU = group(DESK, 0, 0, -8);
box(RU, 6, 0.08, 0.7, lam({ map: T.plank, color: 0xd8c098 }), 0, 0.04, 0);
for (let i = 0; i <= 12; i++) box(RU, 0.04, 0.02, i % 3 ? 0.18 : 0.32, lam(0x3a2a1a), -2.8 + i * (5.6 / 12), 0.09, -0.22);
const band = box(RU, 5.6, 0.06, 0.26, lam({ color: 0xe8803a, emissive: 0x3a1a06 }), 0, 0.12, 0.12);
// three wood pieces (L14), cut faces bright, bark on one side
const PIECES = group(DESK, 7, 0, 0);
const pieces = [0, 1, 2].map((i) => { const g = group(PIECES, 0.2 * (i - 1), 0, -1.5 + i * 1.5, 0.15 * (i - 1)); cyl(g, 0.32, 0.36, 1.8, 7, woodM, 0, 0.34, 0, 0, 0, PI / 2);
  cyl(g, 0.3, 0.3, 0.02, 7, cutM, 0.91, 0.34, 0, 0, 0, PI / 2); box(g, 0.5, 0.06, 0.3, cutM, -0.2, 0.66, 0, 0, 0, 0.35); return g; });
// the cross-section: 40 rings, bark outside; ring 29 in from the bark glows on "ring" (L18); ticks count out to the bark (L19)
const XS = group(DESK, 0, 0, 8), NR = 40, R0 = 2.2, DR = 0.05, MARK = 29;
const ringM = [lam(0xd8b07a), lam(0xc49a64)], markM = lam({ color: 0xd8b07a, emissive: 0x000000 }), outerM = lam(0xd8b07a);
cyl(XS, R0 + 0.12, R0 + 0.14, 0.2, 24, barkM, 0, 0.1, 0);
for (let i = 0; i < NR; i++) { const r = R0 - i * DR, m = i === MARK ? markM : i === 0 ? outerM : ringM[i % 2]; cyl(XS, r, r, 0.2 + (i + 1) * 0.002, 24, m, 0, 0.1 + (i + 1) * 0.001, 0); }
const ticks = Array.from({ length: MARK }, (_, i) => box(XS, 0.035, 0.02, 0.1, basic(0xffffff), 0, 0.24, R0 - (MARK - 1 - i) * DR - DR / 2));
const ORANGE = new THREE.Color(0xff8a2a), WOOD = new THREE.Color(0xd8b07a), PALE = new THREE.Color(0xfff2c0);
each((t) => {
  band.scale.x = Math.max(0.01, smooth(CARBON, AGE + 0.3, t)); band.position.x = -2.8 * (1 - band.scale.x);
  pieces.forEach((g, i) => { const k = lin(THREE_ - 0.2 + i * 0.2, THREE_ + 0.15 + i * 0.2, t); g.visible = t < L(11) - 0.2 || k > 0; g.position.y = (1 - backOut(k)) * 0.8; });
  const glow = smooth(RING3 - 0.15, RING3 + 0.3, t); markM.color.copy(WOOD).lerp(ORANGE, glow); markM.emissive.setRGB(0.35 * glow, 0.12 * glow, 0);
  outerM.color.copy(WOOD).lerp(PALE, smooth(OUTER, OUTER + 0.4, t) * (t < L(13) ? 1 : 0));
  const c0 = COUNTED - 0.1, c1 = BARK; ticks.forEach((m, i) => { m.visible = t >= lerp(c0, c1, i / (MARK - 1)); });
  quill.rotation.z = 0.1 * Math.sin(t * 2);
});

// ============================================================ SPACE: a burst from the sun strikes the Earth (L16)
const SPACE = set({ sky: 'night', fog: [200, 400], ground: null });
const sun = ball(SPACE, 6, basic(0xffd060), -16, 14, -40, 1);
const corona = ball(SPACE, 7.5, basic({ color: 0xffa030, transparent: true, opacity: 0.35, depthWrite: false }), -16, 14, -40, 1);
const earth = group(SPACE, 4, -2, -10);
const sea = lam({ color: 0x2e5ea8, emissive: 0x06101e }); ball(earth, 3, sea, 0, 0, 0, 2);
for (const [x, y, z, s] of [[1.6, 1.4, 2.0, 1.3], [-1.8, 0.4, 2.2, 1.1], [0.4, -1.6, 2.4, 1.0], [2.4, -0.4, 1.4, 0.9], [-0.6, 2.4, 1.2, 1.0]]) { const m = ball(earth, s, lam({ color: 0x5c8a40, emissive: 0x0c1808 }), x * 0.82, y * 0.82, z * 0.82, 1); m.scale.set(1, 1, 0.5); m.lookAt(earth.position.clone().multiplyScalar(-1)); }
const waves = [0, 1, 2].map(() => ball(SPACE, 1, basic({ color: 0xffb040, transparent: true, opacity: 0.5, depthWrite: false }), -16, 14, -40, 1));
each((t) => {
  earth.rotation.y = t * 0.15; corona.scale.setScalar(1 + 0.06 * Math.sin(t * 6));
  waves.forEach((w, i) => { const k = lin(RADIATION - 0.4 + i * 0.25, STRUCK + 0.2 + i * 0.25, t); w.visible = k > 0 && k < 1;
    w.position.set(lerp(-16, 4, k), lerp(14, -2, k), lerp(-40, -10, k)); w.scale.setScalar(1 + k * 2.4); w.material.opacity = 0.55 * (1 - k * 0.6); });
  const hit = t > STRUCK ? Math.exp(-(t - STRUCK) * 2.5) : 0; sea.emissive.setRGB(0.024 + 0.5 * hit, 0.06 + 0.25 * hit, 0.12);
});

// ============================================================ WOODS: trees all over the world grow the marked ring (L17)
const WOODS = set({ sky: 'day', fog: [20, 120], ground: 'grass' });
forest(WOODS, scatter(140, -60, 60, -70, -8, [1.6, 3.0]));
hills(WOODS, { z: -110 });
const bandM = lam({ color: 0xd8b07a, emissive: 0x000000 }), bigTrees = [];
for (const [x, z, k] of [[-2.6, -1, 1.5], [1.8, -3, 1.7], [-0.4, -6, 1.6], [4.2, -7, 1.8], [-5, -6.5, 1.7]]) {
  const g = group(WOODS, x, 0, z); cyl(g, 0.22 * k, 0.28 * k, 2.2 * k, 7, barkM, 0, 1.1 * k, 0);
  for (const [r, h, y] of [[1.25, 1.6, 2.0], [0.95, 1.4, 2.8], [0.62, 1.2, 3.5]]) cyl(g, 0, r * k, h * k, 6, lam(0x2f5a30), 0, y * k, 0);
  cyl(g, 0.3 * k, 0.3 * k, 0.12, 7, bandM, 0, 0.9 * k, 0); bigTrees.push(g);
}
each((t) => { const g = smooth(RADIOCARBON - 0.5, RADIOCARBON + 0.3, t); bandM.color.copy(WOOD).lerp(ORANGE, g); bandM.emissive.setRGB(0.35 * g, 0.12 * g, 0); });

// ============================================================ shots (cut on words)
shot(0, C.S, [[1.2, 1.5, 5.4], [-0.35, 1.05, 1.1]], [[1.1, 1.45, 5.0], [-0.35, 1.05, 1.1]]);                                 // the axe swings down into the log
shot(NFL - 0.1, C.S, [[4.5, 3.2, 8.5], [-1, 1.2, -4]], [[3.8, 3.0, 7.6], [-1.2, 1.2, -4]]);                                  // wider: houses, the bay
shot(KEPT - 0.25, C.S, [[1.0, 1.4, 2.4], [0.3, 0.85, 1.2]], [[0.9, 1.3, 2.2], [0.3, 0.85, 1.2]], { ease: 'out' });         // the bright cut in the log
shot(L(1), C.S, [[1.9, 1.7, 3.6], [0.3, 0.8, 1.2]], [[1.8, 1.6, 3.3], [0.3, 0.8, 1.2]]);                                 // the cut face, close
shot(TOOLS - 0.2, C.S, [[-0.2, 1.6, 2.6], [-0.9, 1.3, 1.2]], [[-0.1, 1.6, 2.4], [-0.9, 1.35, 1.2]]);                         // the axe in his hands
shot(L(2), C.S, [[-12, 2.6, -14], [-4, 1.2, -26]], [[-11, 2.6, -15], [-4, 1.2, -26]]);                                            // the longship in the bay
shot(VIKINGS - 0.2, C.S, [[2, 4.5, 10], [-1, 1, -8]], [[1, 5, 12], [-1, 1, -8]], { ease: 'out' });                              // the camp, people at work
shot(L(3), M.set, [[1.4, 5.4, -2.0], [1.4, 0, -2.0]], [[0.6, 6.2, -1.8], [0.6, 0, -1.8]], { ease: 'out', up: 'map' });          // Greenland
shot(WEST - 0.1, M.set, [[0.0, 7.6, -1.6], [0.0, 0, -1.6]], [[-0.2, 8.2, -1.4], [-0.2, 0, -1.4]], { ease: 'out', up: 'map' });  // the route west
shot(L(4), SEA, [[-28, 3.4, -10], [-50, 2, -36]], [[-22, 3.4, -10], [-42, 2, -36]]);                                   // the flat-stone coast and glaciers
shot(FOREST - 0.1, SEA, [[-6, 3, -12], [8, 2, -40]], [[2, 3, -12], [20, 2, -40]]);                                        // toward the forest coast
shot(VINLAND - 0.2, SEA, [[30, 2.6, -18], [36, 2.4, -26]], [[33, 2.6, -18], [38, 2.4, -26]], { ease: 'out' });                  // Leif at the bow points ashore
shot(L(5), SEA, [[47, 5.5, -24], [47, 1, -45]], [[47, 5, -26], [47, 1, -45]]);                                           // houses rise on the shore
shot(TIMBER - 0.2, SEA, [[47, 2.4, -36], [56, 1.3, -41]], [[47.5, 2.4, -35], [56, 1.3, -41]]);                                   // logs carried to the ship
shot(L(6), DESK, [[-6, 4.2, 2.6], [-6, 0, 0]], [[-6, 3.6, 2.2], [-6, 0, 0]], { ease: 'out' });                                 // the saga scroll
shot(at('centuries') - 0.1, DESK, [[-4.6, 1.6, 1.6], [-6.4, 0.1, -0.2]], [[-4.8, 1.5, 1.4], [-6.4, 0.1, -0.2]]);   // the scroll, low and close
shot(L(7), DIGS, [[1.6, 2.2, 13], [1, 1.2, 2]], [[1.4, 2.0, 10], [1, 1.0, 0]]);                                           // the local man leads Helge across the meadow
shot(BUMPS - 0.2, DIGS, [[5, 2.6, 4], [0, 0.4, -6]], [[4.6, 2.4, 3.4], [0, 0.4, -6]]);                                          // the grassy bumps
shot(NFL2 - 0.15, M.set, [[-0.55, 3.4, 2.75], [-0.55, 0, 2.65]], [[-0.55, 2.8, 2.7], [-0.55, 0, 2.65]], { ease: 'out', up: 'map' });     // the pin at the northern tip
shot(L(8), DIGS, [[6, 6, 6], [0, 0, -6]], [[5, 6.8, 7], [0, 0, -6]], { ease: 'out' });                                          // under the grass: the trenches open
shot(WALLS - 0.1, DIGS, [[-0.9, 1.45, -4.6], [-1.6, 1.15, -1.9]], [[-0.95, 1.4, -4.3], [-1.6, 1.1, -1.9]]);                     // Anne Stine at the trench walls
shot(RIVETS - 0.3, DIGS, [[10, 2.1, 5.2], [10, 0.6, 4]], [[10, 1.9, 5.0], [10, 0.6, 4]], { ease: 'out' });                     // the rivets on the cloth
shot(L(9), SEA, [[50, 4, -30], [47, 1.2, -46]], [[48, 3.8, -31], [47, 1.2, -46]]);                                           // the saga houses...
shot(LEIFS - 0.2, DIGS, [[2, 3, 4], [-2, 0.2, -4]], [[1.6, 3, 3.6], [-2, 0.2, -4]]);                                            // ...against the trenches
shot(L(10), DESK, [[0, 7.4, -4.6], [0, 0, -8]], [[0, 6.8, -5.0], [0, 0, -8]], { ease: 'out' });                                 // the dates spread across the ruler
shot(L(11), DESK, [[7, 5.6, 1.2], [7, 0.2, 0]], [[7, 5.0, 1.0], [7, 0.2, 0]], { ease: 'out' });                                // three pieces of wood
shot(L(12), DESK, [[0, 5.6, 9.6], [0, 0, 8]], [[0, 5.0, 9.4], [0, 0, 8]]);                                                 // the cross-section, the outer ring
shot(L(13), SPACE, [[4, 4, 16], [-3, 3, -22]], [[4, 3, 14], [-2, 2, -20]], { ease: 'inout' });                              // the sun flares, the burst strikes the Earth
shot(L(14), WOODS, [[0, 1.4, 6.5], [0, 1.6, -4]], [[0, 1.6, 5], [0, 1.6, -4]]);                                            // trees grow the marked ring
shot(L(15), DESK, [[0, 4.2, 9.2], [0, 0, 8]], [[0, 3.6, 9.0], [0, 0, 8]], { ease: 'out' });                                   // the ring glows in the cross-section
shot(L(16), DESK, [[0, 2.4, 9.4], [0, 0, 9.4]], [[0, 2.1, 9.6], [0, 0, 9.6]], { up: 'map' });                                    // ticks count out to the bark
shot(L(17), DESK, [[0, 5.0, 9.6], [0, 0, 8]], [[0, 5.4, 9.8], [0, 0, 8]]);                                                 // all three
shot(Y1021 - 0.3, C.S, [[1.2, 1.5, 5.4], [-0.35, 1.05, 1.1]], [[1.1, 1.45, 5.0], [-0.35, 1.05, 1.1]]);                         // back to the axe: it bites again
shot(L(18), C.S, [[3, 2.6, 7], [-1, 1.2, -6]], [[4, 4.0, 11], [-1, 1.2, -8]], { ease: 'out' });                                // pull back over the camp
shot(at('americas') - 0.1, M.set, [[0, 13.5, 0.6], [0, 0, 0.6]], [[0, 12.5, 0.4], [0, 0, 0.4]], { ease: 'out', up: 'map' });     // the whole map, the pin
shot(L(19), CD.S, [[10, 3.6, 4], [4, 1.5, -30]], [[12, 4.4, 8], [8, 1.5, -34]], { ease: 'out' });                                 // dusk: the longship rows out of the bay

// ------------------------------------------------------------ overlays
flash(L(3)); flash(L(4)); flash(L(6)); flash(L(7)); flash(NFL2 - 0.15); flash(L(8)); flash(L(10)); flash(L(13)); flash(L(14)); flash(L(15)); flash(Y1021 - 0.3); flash(L(19));
label('Newfoundland', NFL, L(1) - 0.1, { x: 0.1, y: 0.2 });
label('Leif Erikson', LEIF, STONE - 0.2, { x: 0.1, y: 0.2 });
label('Helge Ingstad', HELGE, BUMPS - 0.25, { x: 0.1, y: 0.2 });
label("L'Anse aux Meadows", BUMPS, L(8) - 0.1, { x: 0.1, y: 0.2 });
label('Anne Stine Ingstad', WALLS, RIVETS - 0.35, { x: 0.1, y: 0.2 });
label('Viking Age: 793-1066', AGE - 0.3, L(11) - 0.1, { x: 0.1, y: 0.2 });
label('Columbus: 1492', COLUMBUS, lineEnd(19) + 0.6, { x: 0.1, y: 0.2 });
year('about 1000 AD', THOUSAND - 0.2, THOUSAND + 2.8);
emph(['blade', 1], 'tools', 'disagree', 'bumps', ['proven', 1], 'radiation', 'same', 'columbus');
