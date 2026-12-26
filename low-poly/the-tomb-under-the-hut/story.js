// "The Tomb Under The Hut" (Valley of the Kings, November 1922; Carter's own journal and book, Griffith Institute).
// Sets: the valley by day (VD) and at dusk (VK), built by one function (huts over a stair cut in the bedrock, a fill that drops
// and rises, the sealed door with its two patches); a map table (the cable to England, Carnarvon's journey); the passage and the
// antechamber in one interior (rubble with the robbers' tunnel, the second door, the candle, the room of gilded things); and a
// cross-section of the valley floor (flood debris, the huts on top). Carter and Carnarvon are generic 1920s figures, never a
// likeness. The seals are dark blobs (no readable signs, no hieroglyphs). Tutankhamun's body is never shown.
const { THREE, at, lineStart, lineEnd, PI, rnd, smooth, lin, lerp, V, lam, basic, T, box, plane, cyl, ball, prism, group, each, set,
  hills, person, walkPose, notice, fire, crowd, mapTable, shot, flash, label, emph } = window.LP;

const L = (i) => lineStart(i), LE = (i) => lineEnd(i);
const STEP = at('step'), SUNSET = at('sunset'), PATCH1 = at('patches'), FILLED = at('filled'), ROLLED = at('rolled');
const CABLED = at('cabled'), ARRIVED = at('arrived'), PATCH2 = at('patches', 2), TWICE = at('twice'), HOLE = at('hole');
const FLICK = at('flicker'), HUTS = at('huts', 2), NOBODY = at('nobody'), TODAY = at('today');

const WORK = { robe: 0xe6dcc4, trousers: 0xe6dcc4, hat: 'turban', hatM: 0xf2ece0, skin: SKIN_OF(0x9a6440), boots: 0x6a4a30, hair: 0x1a1410 };
function SKIN_OF(c) { return c; }
const WORK2 = { ...WORK, robe: 0xb8a888, trousers: 0xb8a888, hatM: 0xe0d6c0 };
const CARTER = { coat: 0x3a3a3c, trousers: 0x3a3a3c, button: 0x2a2a2a, hat: 'wide', hatM: 0x4a4038, hair: 0x2a1e16 };
const CARN = { coat: 0xc8bea0, trousers: 0xc8bea0, button: 0xa89878, hat: 'wide', hatM: 0xe2dac4, hair: 0x6a5a48 };
const DAVIS = { coat: 0x6a6658, trousers: 0x6a6658, button: 0x4a463c, hat: 'wide', hatM: 0xd8d0bc, hair: 0x9a948a, beard: true };

// ------------------------------------------------------------ fill level of the stair: 0 = ground (y 0), -4.4 = the floor at the door
const fillY = (t) => {
  if (t < STEP - 0.3) return 0;
  if (t < L(4)) return -0.62 * smooth(STEP - 0.3, STEP + 0.4, t);                          // the first step shows on "step"
  if (t < FILLED - 0.1) return lerp(-0.62, -3.4, smooth(L(4), SUNSET + 0.6, t));          // steps go down; the door's top at sunset
  if (t < L(11)) return lerp(-3.4, 0, smooth(FILLED - 0.1, ROLLED - 0.2, t));             // filled back in
  return -4.45;                                                                           // the whole staircase cleared
};

const STONE = lam({ map: T.stone, color: 0xd8c8a8 }), ROCK = lam({ map: T.sandstone, color: 0xe8d0a8 }), FLOOR = lam({ map: T.dirt, color: 0xe8d8b8 });
const CHIPS = lam({ map: T.pebble, color: 0xf0e8d8 }), PLASTER = lam({ map: T.plaster, color: 0xe8dcc0 }), PATCHM = lam({ map: T.plaster, color: 0xc8b490 });
const SEAL = lam(0x4a3a2c), SEALT = lam(0x7a3a2a);

// ------------------------------------------------------------ the valley (built twice: day and dusk)
function valley(sky) {
  const S = set({ sky, fog: [30, 160], ground: null });
  const geo = (w, h, d, rx, ry) => { const g = new THREE.BoxGeometry(w, h, d); const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * rx, a.getY(i) * ry); return g; };
  const slab = (w, d, x, z) => { const m = new THREE.Mesh(geo(w, 8, d, w / 3, d / 3), FLOOR); m.position.set(x, -4, z); S.add(m); };
  slab(150, 300, -75.8, 0); slab(150, 300, 75.8, 0); slab(1.6, 148, 0, -76); slab(1.6, 148, 0, 76);                // a pit 1.6 x 4 at x 0, z -2..2
  for (let i = 0; i < 16; i++) { const top = -(i + 1) * 0.275, z = 2 - (i + 0.5) * 0.25; box(S, 1.6, top + 6, 0.25, i ? ROCK : lam({ map: T.sandstone, color: 0xfff0d0, emissive: 0x2a2010 }), 0, (top - 6) / 2, z); }
  const fill = box(S, 1.58, 6, 3.98, CHIPS, 0, -3, 0);
  // the doorway in the pit's back face (z = -2): plaster, the two patches (upper part), seals on the patches, the king's seals lower down
  const door = group(S, 0, 0, -1.985);
  plane(door, 1.2, 1.9, PLASTER, 0, -3.5, 0); box(door, 1.4, 0.16, 0.12, lam(0x5a3e26), 0, -2.5, 0.02);
  const patchM = lam({ map: T.plaster, color: 0xc8b490 }); const patches = [[-0.25, -2.95, 0.5, 0.55], [0.28, -3.2, 0.42, 0.7]].map(([x, y, w, h]) => box(door, w, h, 0.03, patchM, x, y, 0.01));
  for (const [x, y] of [[-0.35, -2.8], [-0.15, -3.05], [0.2, -3.0], [0.36, -3.35], [-0.32, -3.15], [0.22, -3.45]]) { const s = cyl(door, 0.04, 0.04, 0.03, 8, SEAL, x, y, 0.03, PI / 2); s.scale.set(1, 1, 1.5); }
  for (const [x, y] of [[-0.4, -3.9], [-0.1, -4.05], [0.2, -3.85], [0.42, -4.1], [-0.25, -4.2], [0.05, -3.7]]) { const s = cyl(door, 0.045, 0.045, 0.03, 8, SEALT, x, y, 0.02, PI / 2); s.scale.set(1, 1, 1.5); }
  // workmen's huts: low walls of rough stones; the one over the stair is taken apart on L01 and rebuilt on L09
  const hutStones = [];
  const hut = (cx, cz, w, d, keep = true) => { const out = []; for (const [ax, az, bx, bz] of [[-w, -d, w, -d], [w, -d, w, d], [w, d, -w, d], [-w, d, -w, -d]]) {
    const n = Math.round(Math.hypot(bx - ax, bz - az) / 0.42); for (let i = 0; i < n; i++) for (let r = 0; r < 2; r++) { const k = (i + 0.5) / n;
      const m = box(S, 0.42, 0.3, 0.34, lam(r ? 0xb8a688 : 0xa8987c), cx + lerp(ax, bx, k), 0.15 + r * 0.3, cz + lerp(az, bz, k), 0, Math.atan2(bz - az, bx - ax) + (rnd() - .5) * 0.2, 0); out.push(m); } }
    if (!keep) hutStones.push(...out); return out; };
  hut(0, 0, 1.25, 1.35, false);
  for (const [x, z, w, d] of [[-3.6, 1.2, 1.2, 1.1], [3.4, 1.8, 1.1, 1.3], [-3.2, 4.6, 1.3, 1.0], [3.6, 5.2, 1.2, 1.1], [-6.4, -0.4, 1.0, 1.2], [6.6, 0, 1.2, 1.0]]) hut(x, z, w, d);
  // the hillock with the later king's tomb above, cliffs behind and to the sides
  box(S, 16, 6, 12, ROCK, 0, 3, -8.6); const gate = box(S, 1.8, 2.6, 0.2, lam(0x1a1410), 4.2, 1.3, -2.55);
  for (const [x, z, w, h, d] of [[-12, -14, 14, 16, 10], [10, -16, 16, 20, 12], [0, -30, 50, 26, 10], [-22, 0, 10, 18, 40], [22, 2, 10, 15, 40], [-14, 22, 18, 12, 10], [14, 24, 18, 14, 10]]) box(S, w, h, d, ROCK, x, h / 2 - 0.5, z);
  for (let i = 0; i < 14; i++) box(S, 0.6 + rnd(), 0.4 + rnd() * 0.5, 0.6 + rnd(), lam(0xc8b08a), (rnd() - .5) * 16, 0.2, 7 + rnd() * 9, 0, rnd() * 3, 0);   // spoil and boulders
  const men = [WORK, WORK2, WORK, WORK2].map((o) => { const p = person(o); S.add(p.g); const b = cyl(p.hands[1], 0.18, 0.14, 0.22, 8, lam(0x8a6a3a), 0, -0.05, 0.15); return { ...p, basket: b }; });
  const carter = person(CARTER); S.add(carter.g); const carn = person(CARN); S.add(carn.g); const davis = person(DAVIS); S.add(davis.g);
  const stoneInHand = box(S, 0.42, 0.3, 0.34, lam(0xa8987c));
  each((t) => {
    const f = fillY(t); fill.position.y = f - 3; fill.visible = f > -4.4;
    const huts = t < L(1) ? 1 - smooth(0.2, STEP - 0.4, t) : t < L(8) ? 0 : t < L(11) ? smooth(ROLLED - 0.1, LE(8), t) : 0;
    hutStones.forEach((m, i) => { const on = i / hutStones.length < huts; m.visible = on; });
    patches.forEach((p, i) => { const g = t >= PATCH2 && t < L(14) ? 0.5 + 0.5 * Math.sin((t - PATCH2) * 7 + i) : 0; p.material.emissive.setRGB(0.25 * g, 0.12 * g, 0); });
    // workmen: one lifts a stone at frame 0, others carry baskets; at night they fill the stair
    men.forEach((p, i) => {
      p.g.visible = t < L(3) || (t >= FILLED - 0.2 && t < L(9)) || (t >= L(11) - 0.1 && t < L(13));
      const night = t >= FILLED - 0.2 && t < L(9);
      const pos = night ? [[-1.2, 0, 1.8], [1.2, 0, 1.6], [-1.4, 0, -0.6], [1.4, 0, 0.4]][i] : t >= L(11) - 0.1 && t < L(13) ? [[-2.2, 0, 3.4], [2.0, 0, 3.2], [-2.8, 0, 2.2], [2.6, 0, 2.4]][i] : [[t < STEP + 0.6 ? 0.9 : 1.7, 0, t < STEP + 0.6 ? 2.3 : 3.0], [-1.6, 0, 2.6], [3.6, 0, 0.4], [-3.0, 0, 5.4]][i];
      p.g.position.set(...pos); p.g.rotation.y = Math.atan2(-pos[0], -pos[2]) + (i ? 0.3 : 0);
      walkPose(p, t, false); p.basket.visible = i > 0;
      const bend = i === 0 && t < STEP ? 0.6 * (0.5 + 0.5 * Math.sin(t * 3)) : night ? 0.4 + 0.3 * Math.sin(t * 4 + i) : 0;
      p.g.rotation.x = bend * 0.5; p.arms[0].rotation.x = p.arms[1].rotation.x = -0.9 - bend;
    });
    stoneInHand.visible = t < STEP + 0.6; men[0].g.updateMatrixWorld(true); const sp = men[0].hands[1].getWorldPosition(V(0, 0, 0)); stoneInHand.position.set(sp.x - 0.05, sp.y + lerp(0, 0.4, smooth(0.1, 1.2, t)), sp.z - 0.2);
    // Carter: at the pit's head (L01), on the stair at the door (L06-L08, L12-L14), watching the fill (L09)
    const onStair = (t >= L(6) && t < L(8)) || (t >= L(11) && t < L(14));
    carter.g.visible = t >= at("carter's") - 0.6 && t < L(2) || (t >= L(6) && t < L(9)) || (t >= L(10) && t < L(14));
    if (onStair) { const lowStep = t < L(8) ? -3.4 : -4.4; carter.g.position.set(-0.55, lowStep, t < L(8) ? -1.25 : -1.75); carter.g.rotation.y = PI; carter.head.rotation.x = -0.15; carter.arms[1].rotation.x = -1.6 * smooth(L(6) - 0.2, L(6) + 0.3, t) * (t < L(8) ? 1 : 0); }
    else if (t < L(2)) { carter.g.position.set(lerp(-2.2, -1.1, smooth(at("carter's") - 0.6, L(1), t)), 0, 2.6); carter.g.rotation.y = PI * 0.82; walkPose(carter, t, t < L(1) - 0.3, 1.5); carter.head.rotation.x = 0.35; }
    else { carter.g.position.set(-1.6, 0, 2.8); carter.g.rotation.y = PI * 0.8; walkPose(carter, t, false); carter.head.rotation.x = 0.3; }
    carn.g.visible = t >= ARRIVED - 0.3 && t < L(14); carn.g.position.set(lerp(-3.4, 0.9, smooth(ARRIVED - 0.3, LE(10), t)), 0, 2.4); carn.g.rotation.y = t < LE(10) ? PI / 2 : PI; walkPose(carn, t, t < LE(10), 1.5); carn.head.rotation.x = 0.4;
    davis.g.visible = t >= L(3) && t < L(4); const dk = lin(L(3), L(4), t); davis.g.position.set(lerp(1.0, 2.6, dk), 0, lerp(4.5, 10.5, dk)); davis.g.rotation.y = 0.25; walkPose(davis, t, true, 1.3);
  });
  return { S, gate };
}
const VD = valley('day').S, VK = valley('dusk').S;

// ------------------------------------------------------------ the map: Luxor to England (the cable), England to Luxor (Carnarvon)
const M = mapTable({ w: 6.4, h: 10.4 });
M.land([[-3.2, -5.2], [3.2, -5.2], [3.2, -1.6], [2.4, -1.2], [1.6, -1.9], [0.9, -1.0], [0.4, -1.8], [-0.4, -0.9], [-1.1, -1.5], [-1.9, -1.0], [-2.4, -1.8], [-3.2, -1.4]]);   // Europe
M.land([[-2.2, -4.6], [-1.5, -4.9], [-1.2, -4.0], [-1.4, -3.2], [-2.0, -3.0], [-2.3, -3.7]]);                                                                      // Britain (unlabelled shape)
M.land([[-3.2, 5.2], [-3.2, 0.9], [-1.6, 0.4], [0.2, 0.9], [1.3, 0.6], [2.3, 0.9], [2.6, 1.6], [3.2, 2.4], [3.2, 5.2]]);                                              // North Africa
M.line([[2.0, 0.8], [2.05, 1.6], [2.25, 2.4], [2.15, 3.3], [2.3, 4.4], [2.25, 5.2]], { color: 0x3b64a0, dashed: false, width: 0.07 });                             // the Nile
const route = [[2.2, 3.4], [2.0, 1.4], [1.2, 0.2], [-0.2, -0.6], [-1.2, -1.6], [-1.7, -3.2]];
M.pin(2.2, 3.4, { t0: CABLED - 0.2 }); M.pin(-1.7, -3.8, { color: 0x2e5ed2, t0: at('england') - 0.1 });
M.line(route, { t0: CABLED, t1: at('england') + 0.2, until: L(10) - 0.05 });
M.line([...route].reverse(), { t0: L(10), t1: ARRIVED, color: 0xffd040, arrow: true });
const wire = group(M.set, 2.2, 0.02, 4.6, 0.15); notice(wire, 0, 0, 0, 1.6, 1.1).rotation.x = -PI / 2;                                                            // the cable form (scribbles only)

// ------------------------------------------------------------ the passage and the antechamber (one interior)
const IN = set({ sky: false, bg: 0x050302, fog: [8, 30], ground: false, light: 0.38 });
const rockM = lam({ map: T.sandstone, color: 0xb89a74 }), darkStones = lam({ map: T.pebble, color: 0x4a443e });
plane(IN, 1.6, 9.2, lam({ map: T.dirt, color: 0xc8b090 }), 0, 0, -4.6, -PI / 2, 0, 1, 5);
for (const s of [-1, 1]) box(IN, 0.3, 2.4, 9.2, rockM, s * 0.95, 1.2, -4.6); box(IN, 2.2, 0.3, 9.2, rockM, 0, 2.25, -4.6);
// the rubble filling the passage, with the robbers' tunnel of darker stones in its upper left; it is cleared back on L16
const rubble = group(IN, 0, 0, -8.5); box(rubble, 1.6, 2.1, 7, CHIPS, 0, 1.05, 3.5); const tun = box(rubble, 0.62, 0.62, 7.02, lam({ map: T.pebble, color: 0x4a443e }), -0.42, 1.62, 3.5);
// the second door (z = -9) with a hole that widens on "hole"; built from boxes around the hole
const D2 = group(IN, 0, 0, -9.1), HX = -0.38, HY = 1.75;
const dm = lam({ map: T.plaster, color: 0xd8ccb0 });
box(D2, 1.6, HY - 0.15, 0.25, dm, 0, (HY - 0.15) / 2, 0); box(D2, 1.6, 2.1 - (HY + 0.15), 0.25, dm, 0, (2.1 + HY + 0.15) / 2, 0);
box(D2, HX - 0.15 + 0.8, 0.3, 0.25, dm, (-0.8 + HX - 0.15) / 2, HY, 0); box(D2, 0.8 - HX - 0.15, 0.3, 0.25, dm, (0.8 + HX + 0.15) / 2, HY, 0);
const plug = box(D2, 0.3, 0.3, 0.25, dm, HX, HY, 0);
for (const [x, y] of [[0.3, 1.2], [-0.2, 0.7], [0.45, 0.5], [0.1, 1.5]]) { const s = cyl(D2, 0.06, 0.06, 0.03, 8, SEAL, x, y, 0.14, PI / 2); s.scale.set(1, 1, 1.5); }
const p2 = [box(D2, 0.5, 0.6, 0.03, PATCHM, 0.25, 1.1, 0.13), box(D2, 0.4, 0.5, 0.03, PATCHM, -0.3, 0.6, 0.13)];
box(D2, 1.6, 0.14, 0.3, lam(0x5a3e26), 0, 2.15, 0);
// the antechamber behind: walls, gilded couches with beast heads, two dark statues by a sealed door, white boxes, overturned chariots
const R0 = -9.3, R1 = -15.8;
plane(IN, 9, 7, lam({ map: T.dirt, color: 0xb8a080 }), 0, 0, (R0 + R1) / 2, -PI / 2, 0, 3, 3);
box(IN, 9, 3.2, 0.3, rockM, 0, 1.6, R1); for (const s of [-1, 1]) box(IN, 0.3, 3.2, 6.6, rockM, s * 4.4, 1.6, (R0 + R1) / 2); box(IN, 9, 0.3, 6.6, rockM, 0, 3.2, (R0 + R1) / 2);
for (const s of [-1, 1]) box(IN, 3.6, 3.2, 0.3, rockM, s * 2.6, 1.6, R0);
const GOLD = lam({ color: 0xe0a830, emissive: 0x3a2404 }), GOLD2 = lam({ color: 0xc89020, emissive: 0x2a1a02 }), EBONY = lam({ color: 0x1a1614, emissive: 0x060404 });
const couch = (x, z, head) => { const g = group(IN, x, 0, z, PI / 2); box(g, 2.2, 0.12, 0.7, GOLD, 0, 0.7, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) box(g, 0.1, 0.7, 0.1, GOLD2, a * 0.9, 0.35, b * 0.28);
  for (const b of [-1, 1]) box(g, 2.0, 0.22, 0.06, GOLD2, 0, 0.85, b * 0.34); const h = group(g, 1.15, 1.1, 0); box(h, 0.34, 0.4, 0.34, GOLD, 0, 0, 0); box(h, 0.2, 0.16, 0.24, GOLD2, 0.22, -0.08, 0);
  for (const s of [-1, 1]) box(h, 0.06, head === 'cow' ? 0.3 : 0.14, 0.08, GOLD, -0.05, 0.26, s * 0.12); return g; };
couch(-3.4, -11.2, 'lion'); couch(-3.4, -12.6, 'cow'); couch(-3.4, -14.0, 'lion');
const statue = (x) => { const p = person({ robe: GOLD, trousers: EBONY, skin: 0x1a1614, hat: 'headcloth', hatM: GOLD, belt: GOLD2, boots: GOLD2 }); p.g.position.set(x, 0, R1 + 0.5); p.g.scale.setScalar(1.25); IN.add(p.g);
  const st = cyl(p.hands[1], 0.03, 0.03, 1.4, 5, GOLD2, 0, 0.3, 0); p.arms[1].rotation.x = -0.3; return st; };
statue(0.9); statue(3.1);
box(IN, 1.1, 1.9, 0.08, dm, 2.0, 0.95, R1 + 0.16); for (const [x, y] of [[1.8, 1.2], [2.2, 0.8], [2.0, 1.5]]) { const s = cyl(IN, 0.06, 0.06, 0.03, 8, SEAL, x, y, R1 + 0.21, PI / 2); s.scale.set(1, 1, 1.5); }
for (let i = 0; i < 7; i++) { const b = ball(IN, 0.17, lam(0xe8e2d4), -1.6 + (i % 4) * 0.34, 0.18 + Math.floor(i / 4) * 0.26, -15.0 + (i % 3) * 0.2); b.scale.set(1, 0.75, 0.8); }
for (let i = 0; i < 4; i++) { const w = group(IN, 2.4 + (i % 2) * 0.9, 0.55 + (i > 1 ? 0.4 : 0), -10.6 - (i % 2) * 0.6); w.rotation.set(0.4 + i * 0.5, 0.3, 1.2 + i * 0.4);
  cyl(w, 0.5, 0.5, 0.06, 10, GOLD, 0, 0, 0); for (let j = 0; j < 3; j++) box(w, 0.04, 0.06, 0.95, GOLD2, 0, 0.03, 0, 0, j * PI / 3, 0); }
box(IN, 0.6, 0.35, 0.4, GOLD2, 1.0, 0.2, -12.6, 0, 0.5, 0.35); box(IN, 0.35, 0.35, 0.35, lam(0xd8d0b8), -1.6, 0.18, -12.4, 0.3, 0.7, 0);   // an overturned chest, a white box
for (const [x, z, w, h, d] of [[-0.2, -14.9, 0.8, 1.1, 0.7], [-0.9, -13.8, 0.7, 0.9, 0.6], [-1.6, -15.1, 0.9, 0.7, 0.6]]) { const g = group(IN, x, 0, z, 0.3); box(g, w, h, d, GOLD, 0, h / 2, 0); box(g, w + 0.1, 0.1, d + 0.1, GOLD2, 0, h + 0.05, 0); box(g, w * 0.6, 0.12, 0.02, EBONY, 0, h * 0.6, d / 2 + 0.01); }
fire(IN, HX, HY - 0.1, -9.0, 0.11, { t0: HOLE + 0.3, t1: L(19) });
const roomLight = new THREE.PointLight(0xffc070, 0, 14, 1.2); roomLight.position.set(-0.3, 2.2, -11.2); IN.add(roomLight);
const candleLight = new THREE.PointLight(0xffb060, 0, 6, 1.5); IN.add(candleLight);
const carterIn = person(CARTER), carnIn = person(CARN); IN.add(carterIn.g); IN.add(carnIn.g);
const candle = group(carterIn.hands[1]); cyl(candle, 0.03, 0.03, 0.22, 6, lam(0xf0e8d0), 0, 0.12, 0); const flame = fire(candle, 0, 0.24, 0, 0.12);
each((t) => {
  const clear = smooth(L(15) - 0.6, L(15) + 0.6, t); rubble.scale.z = Math.max(0.01, 1 - clear); rubble.visible = clear < 0.98;
  
  plug.visible = t < HOLE + 0.2; p2.forEach((p) => p.material.emissive.setRGB(0.04 * (t > L(15) + 0.3 && t < L(16) ? 1 : 0), 0.02 * (t > L(15) + 0.3 && t < L(16) ? 1 : 0), 0));
  const look = smooth(HOLE + 0.3, at('room') + 0.4, t), seen = t >= L(17) ? smooth(L(17), L(19) - 0.5, t) : 0;
  roomLight.intensity = t < L(16) ? 0 : t < L(20) ? 6 * seen * (0.85 + 0.15 * Math.sin(t * 13)) : 9;
  // Carter at the hole with the candle (L16-L20), Carnarvon behind him
  carterIn.g.visible = t >= L(16) && t < L(20); carnIn.g.visible = t >= L(18) - 0.1 && t < L(20);
  carterIn.g.position.set(-0.06, 0, -8.55); carterIn.g.rotation.y = PI; carterIn.head.rotation.x = -0.12;
  carterIn.arms[1].rotation.set(-2.5 * look, 0, -0.25 * look); candleLight.intensity = t >= L(16) && t < L(20) ? 2.2 * (0.8 + 0.2 * Math.sin(t * 19)) : 0;
  carterIn.g.updateMatrixWorld(true); candleLight.position.copy(carterIn.hands[1].getWorldPosition(V(0, 0, 0))).add(V(0, 0.3, 0.1));
  flame.scale.setScalar(t >= FLICK - 0.2 && t < LE(17) + 0.3 ? 0.7 + 0.6 * Math.abs(Math.sin(t * 23)) : 1);
  carnIn.g.position.set(0.35, 0, -7.4 + 0.3 * smooth(L(18), L(18) + 0.6, t)); carnIn.g.rotation.y = PI + 0.25; carnIn.head.rotation.x = -0.1;
  carnIn.arms[0].rotation.x = -0.8 * smooth(L(18), L(18) + 0.4, t);
});

// ------------------------------------------------------------ the cross-section of the valley floor (L24-L26)
const SEC = set({ sky: 'day', fog: [60, 190], ground: null });
const rockS = lam({ map: T.sandstone, color: 0xe0c898 }), voidM = lam(0x2a1c12);
box(SEC, 90, 40, 80, rockS, 0, -20, -40);
plane(SEC, 400, 400, lam({ map: T.sand, color: 0xe8d4b0 }), 0, 1.25, -280, -PI / 2, 0, 80, 80, 20, 20);
const cut = (w, h, x, y) => box(SEC, w, h, 0.1, voidM, x, y, 0.05);
for (let i = 0; i < 8; i++) cut(0.6, 0.5 * (i + 1), -2 + i * 0.6, -0.25 * (i + 1));                                                   // the stair in profile
cut(6, 2.2, 5.8, -5.1); cut(4.8, 3.2, 11.2, -5.6); cut(3.6, 3.0, 15.4, -6.6);                                                         // passage, antechamber, burial chamber
const shrine = box(SEC, 1.8, 1.6, 0.12, lam({ color: 0xe0a830, emissive: 0x4a3006 }), 15.4, -7.2, 0.1);
for (let i = 0; i < 5; i++) box(SEC, 0.4, 0.35, 0.12, lam({ color: 0xd8a030, emissive: 0x3a2404 }), 9.6 + i * 0.7, -6.9 + (i % 2) * 0.3, 0.1);
const debris = box(SEC, 90, 1.25, 80, lam({ map: T.pebble, color: 0xb8a68a }), 0, 0.625, -40);
const hill = group(SEC); box(hill, 18, 7, 20, rockS, -13, 3.5, -12); box(hill, 2.2, 3, 0.2, lam(0x1a1410), -7.4, 2.8, -2.0);             // the later king's tomb above
const secHuts = []; for (const [x, z] of [[-0.8, -0.8], [0.6, -0.6], [2.0, -1.0], [-1.2, -3.0], [1.2, -3.2], [3.2, -2.4], [-2.6, -1.6]]) {
  const g = group(SEC, x, 1.25, z); box(g, 0.9, 0.55, 0.12, lam(0xa8987c), 0, 0.27, 0.4); box(g, 0.12, 0.55, 0.9, lam(0xb8a688), 0.4, 0.27, 0); box(g, 0.12, 0.55, 0.9, lam(0xb8a688), -0.4, 0.27, 0); secHuts.push(g); }
const secMen = crowd(SEC, { robe: 0xe6dcc4, trousers: 0xe6dcc4, hat: 'turban', hatM: 0xf2ece0, skin: 0x9a6440 }, { rows: 1, cols: 5, x: 0.6, z: -1.9, y: 1.25, dx: 1.1, face: 0.3, t0: HUTS - 0.3 });
const sun = ball(SEC, 6, new THREE.MeshBasicMaterial({ color: 0xfff2b0, fog: false }), 0, 60, -170, 1);
each((t) => {
  const d = smooth(L(23) + 0.3, LE(23), t); debris.scale.y = Math.max(0.01, d); debris.position.y = 0.625 * d;
  secHuts.forEach((g, i) => { const k = lin(HUTS - 0.4 + i * 0.12, HUTS + i * 0.12, t); g.visible = k > 0; g.scale.y = Math.max(0.02, k); });
  secMen.forEach(({ im }) => { im.visible = t < NOBODY; });
  const a = t < NOBODY ? 0.3 : 0.3 + (t - NOBODY) * 2.6; sun.position.set(Math.cos(a) * 150, 20 + Math.sin(a) * 70, -170);
});

// ============================================================ shots (cut on spoken words)
const P = 2;   // the pit centre, valley coordinates: stair top at z 2, door at z -2
// L01: the hut corner, a workman lifts a stone; Carter comes in; the step
shot(0, VD, [[2.9, 2.1, 5.8], [0.2, 0.5, 1.2]], [[2.6, 2.0, 5.3], [0.1, 0.4, 1.2]]);
shot(at('howard') - 0.05, VD, [[0.8, 1.7, 5.9], [-1.2, 1.2, 2.6]], [[0.6, 1.65, 5.5], [-1.2, 1.2, 2.6]]);
shot(STEP - 0.1, VD, [[0.3, 1.5, 2.9], [0, -0.5, 1.4]], [[0.25, 1.3, 2.6], [0, -0.55, 1.3]], { ease: 'out' });
// L02-L04: the valley, the empty seasons, the man who left
shot(L(1), VD, [[0, 7.5, 22], [0, 2, -6]], [[0, 6, 17], [0, 2, -6]]);
shot(at('final') - 0.6, VD, [[-2.4, 1.6, 6.4], [-0.6, 0.9, 2.4]], [[-2.2, 1.5, 5.6], [-0.6, 0.9, 2.4]]);
shot(L(2), VD, [[8, 5, 14], [-3, 0, 2]], [[4, 4.5, 15], [-3, 0, 2]]);
shot(L(3), VD, [[2.4, 1.7, 13.5], [1.8, 1.2, 6]], [[2.6, 1.7, 15.0], [2.2, 1.2, 9]]);
// L05-L08: dusk, the steps go down, the door, the seals, the patches
shot(L(4), VK, [[2.0, 3.4, 5.2], [0, -1.4, -0.6]], [[1.6, 3.0, 4.4], [0, -2.0, -1.0]], { ease: 'out' });
shot(SUNSET - 0.1, VK, [[0.2, 0.4, 1.6], [0, -2.9, -2]], [[0.15, -0.2, 1.4], [0, -2.95, -2]]);
shot(L(5), VK, [[0.2, -1.2, 0.6], [0, -3.0, -2]], [[0.15, -1.5, 0.3], [0, -3.0, -2]]);
shot(at('jackal') - 0.1, VK, [[-0.1, -2.75, -0.7], [-0.2, -3.0, -2]], [[-0.1, -2.8, -0.85], [-0.2, -3.0, -2]], { ease: 'out' });
shot(L(6), VK, [[0.65, -1.2, 0.6], [-0.5, -2.6, -1.4]], [[0.6, -1.35, 0.45], [-0.5, -2.65, -1.4]]);
shot(L(7), VK, [[0.1, -2.45, -0.4], [0, -3.05, -2]], [[0.08, -2.6, -0.65], [0, -3.1, -2]], { ease: 'out' });
// L09: night falls, they fill it, the hut stones go back on top
shot(L(8), VK, [[3.4, 2.6, 6.2], [0, 0, 0.6]], [[2.8, 2.4, 5.0], [0, 0, 0.4]]);
shot(ROLLED - 0.1, VK, [[0, 5.5, 4.2], [0, 0, 0]], [[0, 6.5, 4.8], [0, 0, 0]]);
// L10-L11: the map: the cable to England, then Carnarvon's journey back
shot(L(9), M.set, [[1.2, 7.5, 3.6], [1.4, 0, 2.4]], [[0.4, 9.5, 1.2], [0.3, 0, 0.6]], { up: 'map', ease: 'inout' });
shot(at('england') - 0.1, M.set, [[-1.6, 5.2, -2.4], [-1.6, 0, -2.6]], [[-1.4, 5.8, -2.2], [-1.4, 0, -2.4]], { up: 'map' });
shot(L(10), M.set, [[0.4, 11, 0.4], [0.4, 0, 0.4]], [[1.6, 8.5, 2.4], [1.8, 0, 2.6]], { up: 'map', ease: 'inout' });
// L12-L14: day again, the whole staircase, the name, the patches
shot(L(11), VD, [[1.6, 2.6, 5.4], [0, -2.2, -0.8]], [[1.3, 2.2, 4.6], [0, -2.6, -1.0]]);
shot(at('lower') - 0.1, VD, [[0.3, -3.2, -0.95], [0.1, -3.95, -2]], [[0.25, -3.3, -1.05], [0.1, -3.95, -2]], { ease: 'out' });
shot(L(12), VD, [[0.6, -2.5, -0.65], [-0.45, -3.2, -1.75]], [[0.55, -2.6, -0.8], [-0.45, -3.2, -1.75]]);
shot(L(13), VD, [[0.1, -2.45, -0.4], [0, -3.1, -2]], [[0.08, -2.6, -0.65], [0, -3.1, -2]], { ease: 'out' });
// L15-L16: the passage: rubble, the robbers' tunnel; then the second door
flash(L(14));
shot(L(14), IN, [[0.3, 1.3, 2.2], [-0.2, 1.3, -2.4]], [[0.2, 1.35, 1.6], [-0.3, 1.4, -2.4]]);
shot(at('tunnel') + 0.2, IN, [[0.2, 1.45, 0.7], [-0.42, 1.6, -1.5]], [[0.1, 1.5, 0.3], [-0.42, 1.6, -1.5]], { ease: 'out' });
shot(L(15), IN, [[0.2, 1.4, -4.6], [0, 1.1, -9.1]], [[0.1, 1.35, -6.2], [0, 1.1, -9.1]]);
// L17-L20: the candle, the question, the answer
shot(L(16), IN, [[0.6, 2.05, -5.6], [-0.3, 1.6, -9.0]], [[0.55, 2.0, -6.0], [-0.3, 1.65, -9.0]]);
shot(L(17), IN, [[-0.2, 1.6, -10.6], [-0.38, 1.75, -9.0]], [[-0.25, 1.65, -10.2], [-0.38, 1.75, -9.0]], { ease: 'out' });
shot(L(18), IN, [[0.75, 2.05, -4.9], [-0.1, 1.5, -8.6]], [[0.7, 2.0, -5.3], [-0.1, 1.5, -8.6]]);
shot(L(19), IN, [[-0.38, 1.78, -9.0], [-0.2, 1.0, -14]], [[-0.38, 1.76, -9.3], [0.2, 1.0, -14]], { ease: 'out' });
// L21-L23: the room
shot(L(20), IN, [[0.2, 2.6, -9.6], [-2.4, 0.6, -13]], [[0.6, 2.5, -9.7], [1.6, 0.6, -13.4]], { ease: 'inout' });
shot(at('chariots') - 0.3, IN, [[1.0, 1.6, -9.6], [2.8, 0.5, -10.8]], [[0.9, 1.6, -9.7], [2.8, 0.5, -10.8]]);
shot(L(21), IN, [[-1.0, 1.9, -9.7], [-3.4, 0.6, -12.6]], [[-0.8, 1.8, -10.1], [-3.4, 0.6, -12.6]]);
shot(L(22), IN, [[2.0, 1.7, -10.4], [2.0, 1.3, -15.8]], [[2.0, 1.65, -11.4], [2.0, 1.3, -15.8]], { ease: 'out' });
// L24-L26: why it survived: the cross-section
flash(L(23));
shot(L(23), SEC, [[6, -1.5, 24], [6, -1.5, 0]], [[3, 0, 18], [2, -0.5, 0]]);
shot(L(24), SEC, [[1, 3.0, 13], [0.5, 0.4, -2]], [[1.5, 2.8, 11], [0.5, 0.5, -2]]);
shot(NOBODY - 0.1, SEC, [[7, -0.5, 30], [7, -2.5, 0]], [[7, 0, 34], [7, -2.5, 0]]);
// L27: today: back at the pit, the open stair down to the door (the first frame's place)
flash(L(26));
shot(L(26), VD, [[2.6, 2.4, 5.6], [0, -1.6, -0.6]], [[0.6, 2.4, 5.0], [0, -3.2, -1.8]], { ease: 'inout' });

// ------------------------------------------------------------ labels and caption emphasis
label('Howard Carter', at('howard'), LE(0), { x: 0.08, y: 0.42 });
label('Valley of the Kings', at('valley') - 0.1, at('final') - 0.6, { x: 0.08, y: 0.36 });
label('Lord Carnarvon', at('lord'), LE(9), { x: 0.08, y: 0.42 });
label('Tutankhamun', at('tutankhamun'), LE(11) + 0.6, { x: 0.08, y: 0.18 });
label("Carter's book", L(19), LE(19), { x: 0.08, y: 0.18 });
emph('step', ['intact', 1], ['patches', 1], 'twice', 'tunnel', 'candle', 'robbers', ['huts', 3]);
