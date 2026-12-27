// "Pompey Sailed Into The Storm" (Rome, 57 BC; Plutarch, Pompey 49-50; Cicero, Att. 4.1; Dio 39.9; Res Gestae 5).
// Cold open on the storm at the jetty (the same moment returns at L15-L19), then the hungry city, the senate, the map, the harbour,
// back to the storm, the fed city, and Augustus's list on the temple wall in Ankara. Pompey, Cicero and Augustus are generic figures
// in plain dress, never likenesses. The angry crowd only raises torches: nothing burns, nobody is hurt. No readable text anywhere.
const { THREE, at, lineStart, lineEnd, PI, rnd, clamp, smooth, lin, lerp, V, lam, basic, T, box, plane, cyl, ball, prism, group,
  each, set, hills, forest, scatter, person, walkPose, OUTFIT, SKIN, house, temple, ship, table, barrel, crate, torch, weather,
  crowd, mapTable, shot, flash, label, emph, tex, px, col, noise, uvs } = window.LP;

const L = (i) => lineStart(i);
const E = (i) => lineEnd(i);

// ------------------------------------------------------------ people (plain colours, no badges)
const POMPEY = { robe: 0xd8c8a0, trousers: 0xd8c8a0, cape: 0xa8322a, belt: 0x5a3a22, hair: 0x5a3a22, skin: SKIN.light };
const CICERO = { robe: 0xf0ece0, trousers: 0xf0ece0, cape: 0xe8e2d0, belt: 0x7a2a3a, hair: 0x9a9088 };
const AUGUSTUS = { robe: 0xf0ece0, trousers: 0xf0ece0, cape: 0x5a2a6a, belt: 0xc8a040, hair: 0xb08a5a };
const SENATOR = { robe: 0xf0ece0, trousers: 0xf0ece0, belt: 0x8a2a3a, hair: 0x8a8078 };
const CAPTAIN = { shirt: 0x7a6248, trousers: 0x4a3a2a, belt: 0x2a1c12, hair: 0x2a1a10, beard: true, skin: SKIN.tan };
const PORTER = { shirt: 0xb8a47a, trousers: 0x6a5a44, belt: 0x3a2a1e, hair: 0x2a1a10, skin: SKIN.tan };
const ROMANS = [0xb86a4a, 0x8a9a6a, 0xc8a050, 0x7a6a8a, 0xa8946a].map((c, i) => ({ shirt: c, trousers: 0x6a5a44, belt: 0x3a2a1e, hair: [0x3a2818, 0x5a3a20, 0x1a1410][i % 3] }));
const HOOD = { robe: 0x3a3430, trousers: 0x3a3430, hat: 'hood', hatM: 0x2e2a26 };
const mk = (S, o) => { const p = person(o); S.add(p.g); return p; };

const sackM = lam({ map: T.canvas, color: 0xd8c49a }), jarM = lam(0xb8704a);
const sack = (p, x, y, z, s = 1) => { const g = group(p, x, y, z); box(g, 0.5 * s, 0.42 * s, 0.36 * s, sackM, 0, 0.21 * s, 0); box(g, 0.2 * s, 0.1 * s, 0.16 * s, sackM, 0, 0.46 * s, 0); return g; };
const jar = (p, x, y, z, s = 1) => { const g = group(p, x, y, z); cyl(g, 0.12 * s, 0.2 * s, 0.5 * s, 7, jarM, 0, 0.25 * s, 0); cyl(g, 0.05 * s, 0.12 * s, 0.22 * s, 7, jarM, 0, 0.6 * s, 0); return g; };

// ============================================================ SET SEA: the jetty in the storm (L00-L01, L15-L19)
const SEA = set({ sky: 'grey', fog: [12, 60], ground: 'water', light: 0.75 });
SEA.background = new THREE.Color(0x6a7480);
hills(SEA, { z: -80, colors: [0x5a6660, 0x66706a] });
SEA.traverse((o) => { if (o.isMesh && o.material && o.material.fog === false) o.material.color = new THREE.Color(0x6e7884); });
const cloudM = basic({ color: 0x4e5660, fog: false });
for (let i = 0; i < 14; i++) box(SEA, 18 + rnd() * 16, 2 + rnd() * 2, 6, cloudM, -50 + i * 8, 22 + rnd() * 6, -60 - rnd() * 20);
const streakM = basic({ color: 0xc8d2da, transparent: true, opacity: 0.75 });
const streaks = Array.from({ length: 220 }, () => ({ m: box(SEA, 0.03, 0.7, 0.03, streakM), x: -6 + rnd() * 16, z: -2 + rnd() * 12, ph: rnd() }));
const JET = lam({ map: T.stone, color: 0x9a948a });
{ const j = new THREE.Mesh(uvs(new THREE.BoxGeometry(40, 1.2, 4), 20, 1), JET); j.position.set(-4, 0.2, 4.2); SEA.add(j);
  for (let x = -20; x < 14; x += 4) box(SEA, 0.35, 1.4, 0.35, lam(0x4a3a2a), x, 0.9, 2.35); }
for (const [x, z] of [[-6, 4.6], [-5.3, 4.9], [-7.2, 4.4]]) sack(SEA, x, 0.8, z);
const gship = ship(SEA, { masts: 1, len: 10, sails: 0xd8ccb0 }); const G = gship.g; G.position.set(0, 0, 0);
// the deck cargo: sacks and jars
for (let i = 0; i < 8; i++) sack(G, -3.2 + (i % 4) * 0.7, 1.81, i < 4 ? -0.6 : 0.2, 0.9);
for (let i = 0; i < 4; i++) jar(G, -0.4 + i * 0.45, 1.81, -1.0, 0.9);
const sailRoll = group(G, 0.72, 1.8 + 11 * 0.42, 0);   // a furled sail that drops on "sail" (L17)
const sailSheet = box(sailRoll, 0.06, 4.4, 5.2, lam({ color: 0xd8ccb0, emissive: 0x141210 }), 0, -2.2, 0);
const plank = box(SEA, 0.6, 0.08, 2.0, lam({ map: T.plank, color: 0xa07a52 }), 1.8, 1.4, 2.3, 0.35, 0, 0);
// the anchor rope at the bow (comes up on "anchors")
const rope = box(SEA, 0.07, 3, 0.07, lam(0x3a3028), 0, 0, 0), anc = group(SEA);
{ const am = lam(0x2a2826); box(anc, 0.1, 0.9, 0.1, am, 0, 0, 0); box(anc, 0.8, 0.1, 0.1, am, 0, -0.42, 0); for (const s of [-1, 1]) box(anc, 0.1, 0.3, 0.1, am, s * 0.38, -0.3, 0); }
const caps = [0, 1].map(() => mk(SEA, CAPTAIN));
const pomSea = mk(SEA, POMPEY);
const crew = Array.from({ length: 3 }, (_, i) => mk(SEA, { ...CAPTAIN, shirt: [0x8a7a5a, 0x6a5a4a, 0x9a8a6a][i], beard: i !== 1 }));
weather(SEA, { kind: 'rain', x: 2, z: 4, w: 16, d: 12, h: 8, n: 140, t0: -1, t1: L(2) - 0.05 });
weather(SEA, { kind: 'rain', x: 2, z: 4, w: 16, d: 12, h: 8, n: 140, t0: at('broke') - 0.1, t1: E(19) + 0.5 });
const caps0 = []; for (let i = 0; i < 26; i++) caps0.push({ m: box(SEA, 0.9 + rnd(), 0.06, 0.25, basic(0xd8e0e4)), x: -20 + rnd() * 40, z: -30 + rnd() * 26, ph: rnd() * 6 });
const SAIL = at('sail', 2), NEC = at('necessary'), BOARD = at('board', 2);
const stormy = (t) => t < L(2) || (t >= at('broke') - 0.1 && t < E(19) + 0.5);
each((t) => {
  const st = stormy(t) ? 1 : 0.15;
  const away = smooth(NEC, NEC + 3.5, t) * (t < L(20) ? 1 : 0);
  G.position.set(away * 6, 0.08 * Math.sin(t * 1.7) * st, -away * 1.5);
  G.rotation.set(0.09 * st * Math.sin(t * 1.3), away * 0.15, 0.04 * st * Math.sin(t * 0.9 + 1));
  G.updateMatrixWorld(true);
  streaks.forEach((r) => { r.m.visible = stormy(t); r.m.position.set(r.x - ((t * 0.9 + r.ph) % 1) * 1.2, 7 - ((t * 1.6 + r.ph) % 1) * 7.5, r.z); r.m.rotation.z = 0.18; });
  caps0.forEach((c) => { c.m.visible = stormy(t); c.m.position.set(c.x + Math.sin(t + c.ph) * 0.5, 0.05 + 0.08 * Math.sin(t * 2 + c.ph), c.z); });
  // anchor: hangs in the water until "anchors" (L00) and until "sail" (L17); hauled up after each
  const up = t < L(2) ? smooth(at('anchors') - 0.2, at('anchors') + 1.0, t) : smooth(SAIL, SAIL + 1.2, t);
  const bow = G.localToWorld(V(7.2, 2.3, 0));
  const len = lerp(3.2, 0.6, up); rope.scale.y = len / 3; rope.position.set(bow.x, bow.y - len / 2, bow.z); anc.position.set(bow.x, bow.y - len - 0.2, bow.z);
  sailSheet.scale.y = Math.max(0.05, t < L(2) ? 0.05 : smooth(SAIL, SAIL + 0.6, t)); sailSheet.position.y = -2.2 * sailSheet.scale.y;
  plank.visible = t >= L(15) && t < NEC + 0.2;
  // Pompey: on deck at the rail with his arm up (L00-L01, L18-L19); on the jetty (L15-L16); up the plank on "board" (L17)
  let pos, ry = 0, walk = false;
  const onDeck = V(1.8, 1.81, 1.1);
  if (t < L(2) || t >= L(18)) pos = G.localToWorld(onDeck.clone());
  else { const k = smooth(BOARD - 0.3, BOARD + 1.0, t);
    if (k <= 0) { pos = V(1.8, 0.8, 3.7); ry = PI * 0.95; }
    else { const a = V(1.8, 0.8, 3.4), b = G.localToWorld(onDeck.clone()); pos = a.lerp(b, k); pos.y = lerp(0.8, b.y, k) + 0.15 * Math.sin(k * PI); ry = PI; walk = k < 1; } }
  pomSea.g.position.copy(pos); pomSea.g.rotation.y = (t < L(2) || t >= L(18)) ? 0.25 : ry; walkPose(pomSea, t, walk, 2);
  const shout = (t < L(2)) ? smooth(at('ordered') - 0.3, at('ordered') + 0.3, t) : t >= L(18) ? smooth(L(18), L(18) + 0.4, t) : (t > SAIL - 0.3 && t < L(18) ? 1 : 0);
  pomSea.arms[1].rotation.set(-2.6 * shout + (walk ? 0 : 0), 0, -0.2 * shout);
  pomSea.head.rotation.x = -0.15 * shout;
  pomSea.g.visible = !(t >= L(20));
  // the captains: on the jetty; they step back on "hesitated"
  caps.forEach((p, i) => { const back = smooth(at('hesitated') - 0.1, at('hesitated') + 0.6, t);
    p.g.position.set(3.0 + i * 0.9 + back * 0.6, 0.8, 3.3 + i * 0.5 + back * 0.4); p.g.rotation.y = -PI / 2 + 0.55 - back * 0.25; walkPose(p, t, back > 0.05 && back < 0.95, 1.6);
    p.head.rotation.x = 0.25 * back; p.g.visible = t >= L(15) && t < L(18); });
  crew.forEach((p, i) => { const w = G.localToWorld(V(-2.4 + i * 1.3, 1.81, -0.4 + (i % 2) * 0.6)); p.g.position.copy(w); p.g.rotation.y = i === 1 ? 0.6 : PI / 2; walkPose(p, t, false);
    p.arms[0].rotation.x = p.arms[1].rotation.x = -1.2 - 0.3 * Math.sin(t * 3 + i); p.g.visible = t < L(2) || t >= L(18); });
});

// ============================================================ SET CALM: the grain fleet on a calm sea (L20)
const CALM = set({ sky: 'day', fog: [30, 160], ground: 'water' });
hills(CALM, { z: -110 });
const fleet = Array.from({ length: 7 }, (_, i) => { const s = ship(CALM, { masts: 1, len: 9, sails: 0xe8dfc8 }).g; s.userData.x0 = -10 - i * 7 + rnd() * 3; s.userData.z = -6 - (i % 3) * 9 - rnd() * 3; for (let k = 0; k < 6; k++) sack(s, -2.6 + k * 0.6, 1.81, 0, 0.8); return s; });
each((t) => fleet.forEach((s, i) => { s.position.set(s.userData.x0 + (t - L(20)) * 2.2, 0.05 * Math.sin(t + i), s.userData.z); s.rotation.set(0.02 * Math.sin(t * 1.1 + i), 0, 0); }));

// ============================================================ SET ROME: a street with market stalls (L02, L03, L20, L22)
const ROME = set({ sky: 'day', fog: [24, 120], ground: 'pebble' });
for (let i = 0; i < 9; i++) for (const s of [-1, 1]) house(ROME, s * 5.2, 3 - i * 3.6, { w: 3, d: 3.2, h: 3 + rnd() * 2.4, wall: 'plaster', roof: 'tile', ry: s * PI / 2 * -1 });
temple(ROME, 0, -38, { w: 7, d: 9, h: 4.5 }); hills(ROME, { z: -100 });
const stalls = [[-2.6, 0.5], [2.6, -2.5], [-2.6, -5.5], [2.6, -8.5]].map(([x, z]) => {
  const g = group(ROME, x, 0, z, x < 0 ? PI / 2 : -PI / 2); table(g, 0, 0, 2.0, 1.0);
  for (const s of [-1, 1]) cyl(g, 0.05, 0.05, 2.2, 5, lam(0x6a4a2c), s * 0.95, 1.1, -0.4);
  box(g, 2.3, 0.06, 1.3, lam({ color: [0xb8463a, 0xd8c8a0, 0x5a7a8a][Math.floor(rnd() * 3)] }), 0, 2.2, -0.1, 0.2);
  const full = group(g, 0, 0.82, 0); for (let k = 0; k < 6; k++) sack(full, -0.75 + (k % 3) * 0.75, 0, k < 3 ? -0.2 : 0.22, 0.85);
  const ground = group(g); for (let k = 0; k < 4; k++) sack(ground, -1.3 - k * 0.1, 0, 0.9 + (k % 2) * 0.5, 0.9);
  const loaves = group(g, 0, 0.82, 0.25); for (let k = 0; k < 2; k++) { const b = ball(loaves, 0.12, lam(0xb07a3a), -0.3 + k * 0.6, 0.06, 0); b.scale.set(1.4, 0.7, 1); }
  return { g, full, loaves, ground };
});
const seller = mk(ROME, ROMANS[2]), buyer = mk(ROME, { ...ROMANS[3], longHair: true, shirt: 0x8a5a7a });
const runners = Array.from({ length: 14 }, (_, i) => mk(ROME, ROMANS[i % 5]));
const shoppers = Array.from({ length: 10 }, (_, i) => mk(ROME, ROMANS[(i + 2) % 5]));
const aug = mk(ROME, AUGUSTUS);
const COIN = ball(ROME, 0.05, lam({ color: 0xd8a83a, emissive: 0x3a2404 }), 0, 0, 0);
each((t) => {
  const fed = t >= L(20);
  stalls.forEach((s, i) => { s.full.visible = s.ground.visible = fed; s.loaves.visible = fed || i > 0 ? fed : false; });
  // L02: a buyer holds out a coin at an empty stall; the seller spreads his hands
  const l2 = t < L(4);
  seller.g.visible = buyer.g.visible = l2 || fed;
  seller.g.position.set(-3.5, 0, 0.5); seller.g.rotation.y = PI / 2; walkPose(seller, t, false);
  const shrug = smooth(at('expensive') - 0.4, at('expensive') + 0.2, t) * (fed ? 0 : 1);
  seller.arms[0].rotation.set(-0.6 * shrug, 0, 0.7 * shrug); seller.arms[1].rotation.set(-0.6 * shrug, 0, -0.7 * shrug);
  buyer.g.position.set(-1.6, 0, 0.6); buyer.g.rotation.y = -PI / 2; walkPose(buyer, t, false);
  buyer.arms[1].rotation.x = fed ? -0.5 : -1.2; COIN.visible = !fed && l2;
  buyer.g.updateMatrixWorld(true); COIN.position.copy(buyer.hands[1].getWorldPosition(V()).add(V(0, -0.06, 0)));
  // L03: the crowd runs down the street toward the far end
  runners.forEach((p, i) => { const on = t >= L(3) - 0.2 && t < L(4); p.g.visible = on;
    const k = (t - L(3) + 0.2) * 3.4; p.g.position.set((i % 4 - 1.5) * 1.0 + 0.2 * Math.sin(i), 0, 6 - Math.floor(i / 4) * 1.4 - k); p.g.rotation.y = PI; walkPose(p, t + i * 0.17, true, 2.8);
    p.arms[i % 2].rotation.x = i % 3 === 0 ? -2.4 : p.arms[i % 2].rotation.x; });
  // L20 and L22: shoppers carry sacks away; L22 Augustus walks between the stalls
  shoppers.forEach((p, i) => { p.g.visible = fed; const z = 2 - i * 1.9 - ((t * 0.6 + i) % 2); p.g.position.set(i % 2 ? 1.6 : 0.8, 0, z); p.g.rotation.y = i % 2 ? 0 : PI; walkPose(p, t + i * 0.3, true, 1.4); });
  aug.g.visible = t >= L(22) - 0.1 && t < L(23); aug.g.position.set(0, 0, lerp(-1.5, 0.8, lin(L(22), L(23), t))); aug.g.rotation.y = 0; walkPose(aug, t, t < L(23), 1.3);
});

// ============================================================ SET STEPS: the crowd at the temple where the senate met, dusk (L04-L07, L11)
const STEPS = set({ sky: 'dusk', fog: [22, 110], ground: 'pebble' });
const TPL = temple(STEPS, 0, -9, { w: 9, d: 10, h: 5 });
for (const s of [-1, 1]) for (let i = 0; i < 3; i++) house(STEPS, s * (10 + i * 0.5), -4 - i * 5, { w: 4, d: 4, h: 4 + rnd() * 2, wall: 'plaster', roof: 'tile', ry: s * -PI / 2 });
hills(STEPS, { z: -100 });
const mob = group(STEPS); crowd(mob, ROMANS[0], { rows: 5, cols: 12, x: 0, z: 0, dx: 0.8, dz: 0.9, face: PI, t0: -1 });
const mob2 = group(STEPS); crowd(mob2, ROMANS[3], { rows: 4, cols: 11, x: 0.4, z: 0.45, dx: 0.8, dz: 0.9, face: PI, t0: -1 });
const fronts = Array.from({ length: 6 }, (_, i) => { const p = mk(STEPS, ROMANS[(i + 1) % 5]); p.torch = [1, 2, 4].includes(i) ? torch(p.hands[1]) : null; if (p.torch) { p.torch.scale.setScalar(1.8); } return p; });
const cic = mk(STEPS, CICERO);
const hood = mk(STEPS, HOOD);
const ears = [0, 1].map((i) => mk(STEPS, ROMANS[i + 2]));
each((t) => {
  const vis = t >= L(4) - 0.1 && t < L(8);
  mob.visible = mob2.visible = vis; mob.position.set(0, 0, 0.5); mob2.position.set(0, 0, 0.5);
  const turn = smooth(at('shouted') - 0.1, at('shouted') + 0.6, t);   // the front row turns toward Cicero (left) and points
  fronts.forEach((p, i) => { p.g.visible = vis; p.g.position.set(-2.5 + i * 1.0, 0, -0.6); p.g.rotation.y = lerp(PI, PI + 1.0, turn); walkPose(p, t, false);
    const pump = 0.25 * Math.sin(t * 6 + i);
    p.arms[1].rotation.set(p.torch ? -2.7 + pump : lerp(-2.4 + pump, -1.5, turn), 0, 0); p.arms[0].rotation.x = p.torch ? 0 : lerp(0, -1.5, turn) * (i % 2); });
  cic.g.visible = t >= L(5) && t < L(8); cic.g.position.set(-5.2, 0.0, -1.8); cic.g.rotation.y = PI / 2 - 0.3; walkPose(cic, t, false);
  cic.arms[0].rotation.x = -0.6 * smooth(L(6), L(6) + 0.5, t);
  // the hooded man: at the back of the crowd, waving them on (L07); in a side street, whispering (L11)
  const l11 = t >= L(11) - 0.1 && t < L(12);
  hood.g.visible = (t >= L(7) - 0.1 && t < L(8)) || l11;
  if (!l11) { hood.g.position.set(3.2, 0, 4.4); hood.g.rotation.y = PI - 0.4; walkPose(hood, t, false); hood.arms[1].rotation.x = -2.2 - 0.5 * Math.sin(t * 7); }
  else { hood.g.position.set(8.0, 0, 3.0); hood.g.rotation.y = -PI / 2 - 0.2; walkPose(hood, t, false); hood.arms[1].rotation.x = -0.9; hood.head.rotation.y = 0.15 * Math.sin(t * 2); }
  ears.forEach((p, i) => { p.g.visible = l11; p.g.position.set(7.1 - i * 0.2, 0, 2.5 + i * 0.9); p.g.rotation.y = PI / 2 + 0.3 - i * 0.6; walkPose(p, t, false); p.head.rotation.x = 0.15; });
});

// ============================================================ SET HALL: the senate inside (L08)
const HALL = set({ sky: false, bg: 0x2a1a12, fog: [14, 40], ground: false, light: 1.05 });
plane(HALL, 30, 30, lam({ map: T.marble, color: 0xd8c8a8 }), 0, 0, 0, -PI / 2, 0, 8, 8);
box(HALL, 30, 9, 0.4, lam({ map: T.plaster, color: 0xb05a40 }), 0, 4.5, -7);
for (const s of [-1, 1]) box(HALL, 0.4, 9, 30, lam({ map: T.plaster, color: 0xa8523a }), s * 7, 4.5, 0);
for (const x of [-4.5, -1.5, 1.5, 4.5]) cyl(HALL, 0.32, 0.36, 9, 8, lam({ map: T.marble }), x, 4.5, -6.3);
for (const x of [-2.6, 2.6]) box(HALL, 1.4, 2.6, 0.1, lam({ color: 0xffe2a8, emissive: 0x5a4a28 }), x, 4.6, -6.75);
const seated = [];
for (const s of [-1, 1]) for (let r = 0; r < 3; r++) { box(HALL, 0.9, 0.5 + r * 0.45, 9, lam({ map: T.marble, color: 0xc8b898 }), s * (3.2 + r * 0.9), (0.5 + r * 0.45) / 2, -1);
  for (let k = 0; k < 6; k++) { const p = mk(HALL, SENATOR); p.g.position.set(s * (3.2 + r * 0.9), 0.5 + r * 0.45 - 0.62, -4.6 + k * 1.4); p.g.rotation.y = -s * PI / 2; for (const l of p.legs) l.rotation.x = -1.45; seated.push(p); } }
const cicH = mk(HALL, CICERO);
each((t) => {
  cicH.g.position.set(0, 0, 0.6); cicH.g.rotation.y = 0.15; walkPose(cicH, t, false);
  cicH.arms[1].rotation.set(-1.5 * smooth(at('proposed') - 0.3, at('proposed') + 0.2, t), 0, -0.1);
  seated.forEach((p, i) => { p.head.rotation.y = 0.25 * Math.sin(i * 2.1); p.arms[0].rotation.x = -0.5; });
});

// ============================================================ SET MAP: the central Mediterranean on a desk (L09, L13, L14, L21)
const M = mapTable({ w: 6.4, h: 10.4 });
const ITALY = [[-1.2, -5.2], [0.4, -5.2], [0.6, -4.2], [1.1, -3.2], [1.8, -2.2], [2.6, -1.4], [2.45, -0.95], [1.95, -1.2], [2.05, -0.6], [1.7, -0.1], [1.4, 0.2], [1.2, -0.3], [1.3, -0.9], [0.9, -1.6], [0.3, -2.3], [-0.2, -3.0], [-0.6, -3.8], [-1.2, -4.4]];
const SICILY = [[0.9, 0.55], [1.5, 0.4], [1.95, 0.35], [1.75, 0.8], [1.55, 1.25], [1.2, 0.9]];
const SARDINIA = [[-1.5, -1.9], [-0.9, -1.95], [-0.8, -1.2], [-0.95, -0.4], [-1.4, -0.5], [-1.55, -1.2]];
const CORSICA = [[-1.35, -3.2], [-1.0, -3.25], [-0.95, -2.4], [-1.3, -2.2]];
const AFRICA = [[-3.2, 2.2], [-1.5, 2.0], [-0.4, 2.0], [0.0, 1.5], [0.35, 1.55], [0.5, 2.3], [1.0, 3.2], [2.0, 3.6], [3.2, 3.8], [3.2, 5.2], [-3.2, 5.2]];
const SPAIN = [[-3.2, -5.2], [-2.3, -5.2], [-2.5, -4.0], [-2.9, -3.0], [-3.2, -2.6]];
const GAUL = [[-2.3, -5.2], [-1.2, -5.2], [-1.2, -4.4], [-1.8, -4.65], [-2.4, -4.4]];
const GREECE = [[3.2, -2.6], [2.9, -1.6], [3.0, -0.6], [2.7, 0.2], [3.2, 0.6]];
const LANDS = [ITALY, SICILY, SARDINIA, CORSICA, AFRICA, SPAIN, GAUL, GREECE].map((p) => M.region(p, 0x8e9a5c));
const GOLD = 0xd8b048;
LANDS.forEach((m, i) => M.tint(m, [[-1, 0x8e9a5c], [at('whole') + i * 0.08, GOLD], [L(10), 0x8e9a5c]]));
const ROMEP = [0.25, -2.6];
M.pin(ROMEP[0], ROMEP[1], { t0: -1, color: 0xd23a2e });
const RAYS = [[-3.0, -4.5], [-3.2, -1.0], [-2.6, 1.6], [-1.6, 4.6], [0.4, 4.8], [2.6, 4.6], [3.2, 2.0], [3.1, -0.9], [2.0, -4.8], [-0.4, -5.0]];
const AG = at('agents');
RAYS.forEach(([x, z], i) => M.line([ROMEP, [x, z]], { t0: AG + i * 0.07, t1: AG + 0.9 + i * 0.07, color: 0xfff6d0, until: L(14) }));
const TRIP = [['sicily', [1.4, 0.75]], ['sardinia', [-1.15, -1.2]], ['africa', [0.25, 2.1]]];
TRIP.forEach(([w, p]) => { const t0 = at(w); M.line([ROMEP, p], { t0, t1: t0 + 0.6, color: 0xffffff, dashed: false, width: 0.06, until: L(15) }); M.pin(p[0], p[1], { t0: t0 + 0.6, until: L(15), color: 0xd8b048 }); });
const FOR = at('foreign');
[[[1.4, 0.75], [3.1, -1.4]], [[0.25, 2.1], [-2.8, 2.6]], [[1.4, 0.75], [2.8, 3.4]], [[-1.15, -1.2], [-3.0, -3.4]]].forEach(([a, b], i) =>
  M.line([a, b], { t0: FOR + i * 0.15, t1: FOR + 0.8 + i * 0.15, color: 0xd8b048, arrow: true, width: 0.07 }));
// small grain ships on the map for L21 (sailing out from the islands)
const mships = [[1.4, 0.75], [0.25, 2.1], [-1.15, -1.2]].map(([x, z]) => { const g = group(M.map, x, 0.05, z); box(g, 0.34, 0.1, 0.12, lam(0x6a4628), 0, 0, 0); box(g, 0.02, 0.24, 0.2, lam(0xe8dfc8), 0, 0.15, 0); return g; });
each((t) => mships.forEach((g) => { g.visible = t >= L(21) - 0.1; }));

// ============================================================ SET PORT: the harbour quay in fair weather (L10, L12, L14)
const PORT = set({ sky: 'day', fog: [24, 120], ground: 'water' });
hills(PORT, { z: -90 });
{ const q = new THREE.Mesh(uvs(new THREE.BoxGeometry(60, 1.2, 10), 30, 5), JET); q.position.set(0, 0.2, 7); PORT.add(q); }
for (let i = 0; i < 5; i++) { const g = ship(PORT, { masts: 1, len: 9, sails: false }).g; g.position.set(-14 + i * 9, 0, 0.2); }
const piles = [];
for (let i = 0; i < 6; i++) { const pg = group(PORT, -9 + i * 3.6, 0.8, 4.2); for (let k = 0; k < 6; k++) sack(pg, (k % 3) * 0.55, Math.floor(k / 3) * 0.44, 0, 1); piles.push(pg); }
for (let i = 0; i < 5; i++) jar(PORT, -7 + i * 0.5, 0.8, 5.6);
for (let i = 0; i < 3; i++) house(PORT, -10 + i * 9, 11, { w: 6, d: 3.5, h: 3.6, wall: 'plaster', roof: 'tile' });
const pomP = mk(PORT, POMPEY);
const porters = [0, 1, 2].map((i) => { const p = mk(PORT, { ...PORTER, shirt: [0xb8a47a, 0x9a8a6a, 0xc8b48a][i] }); p.load = sack(p.g, 0, 1.95, 0, 0.8); return p; });
each((t) => {
  // L10: Pompey walks along the quay past the grain; L12: he stands at the edge, looking out to sea
  const l12 = t >= L(12) - 0.1;
  if (!l12) { pomP.g.position.set(lerp(-7, -2.5, lin(L(10), at('crops'), t)), 0.8, 5.0); pomP.g.rotation.y = PI / 2; walkPose(pomP, t, true, 1.5); }
  else { pomP.g.position.set(1.2, 0.8, 2.6); pomP.g.rotation.y = PI; walkPose(pomP, t, false); }
  porters.forEach((p, i) => { p.g.visible = t >= L(14) + 0.5; const k = ((t - L(14)) * 0.4 + i / 3) % 1;
    p.g.position.set(4 + i * 1.2, 0.8, lerp(5.5, 2.4, k)); p.g.rotation.y = PI; walkPose(p, t + i, true, 1.8); p.arms[0].rotation.x = p.arms[1].rotation.x = -2.9; });
});

// ------------------------------------------------------------ rows of unreadable marks (never letters)
const marks = (base, ink, rows = 14) => tex(32, 48, (g) => { noise(g, 0, 0, 32, 48, base, 0.05);
  for (let r = 0; r < rows; r++) { const y = 2 + r * 3.2 | 0; for (let x = 2; x < 30; x++) if (rnd() > 0.35) px(g, x, y, col(ink), 1, 1 + (rnd() > 0.7 ? 1 : 0)); } });
// ============================================================ SET ANKARA: the temple walls today, the list on the stone (L24)
const ANK = set({ sky: 'day', fog: [30, 150], ground: 'dirt' });
const stoneWall = lam({ map: T.stone, color: 0xd8ccb0 });
const inscr = lam({ map: marks(0xd2c6aa, 0x7a3a2a, 15), emissive: 0x1a1810 });
{ const W = 7, D = 14, H = 7;   // the cella walls stand, the roof is gone; the inscribed walls face the porch (+z)
  for (const s of [-1, 1]) { const w = new THREE.Mesh(uvs(new THREE.BoxGeometry(0.9, H, D), 7, 4), stoneWall); w.position.set(s * W / 2, H / 2, -D / 2); ANK.add(w); }
  for (const s of [-1, 1]) { box(ANK, 1.9, H, 0.9, stoneWall, s * 2.55, H / 2, 0); plane(ANK, 1.5, 5.2, inscr, s * 2.55, 3.2, 0.46); }
  box(ANK, 3.2, 0.8, 0.9, stoneWall, 0, H - 0.4, 0); box(ANK, W + 1.4, 0.4, D + 3, lam({ map: T.stone, color: 0xc8bca0 }), 0, 0.2, -D / 2 + 1);
  for (const x of [-3.6, 3.6]) cyl(ANK, 0.35, 0.4, 5, 8, stoneWall, x, 2.9, 2.4);
  for (let i = 0; i < 6; i++) box(ANK, 0.6 + rnd(), 0.4, 0.6 + rnd(), stoneWall, -6 + rnd() * 12, 0.2, 3 + rnd() * 3);
  hills(ANK, { z: -90, colors: [0xa89a7a, 0x9a8c6e, 0xb4a686] });
  for (let i = 0; i < 6; i++) house(ANK, -26 + i * 9 + rnd() * 2, -32 - rnd() * 6, { w: 5, d: 4, h: 4 + rnd() * 3, wall: 'plaster', roof: 'flat' }); }

// ============================================================ shots (cut on words)
// L00-L01: the storm at the jetty
shot(0, SEA, [[3.4, 2.4, 6.2], [1.8, 2.9, 1.0]], [[3.0, 2.5, 5.6], [1.8, 3.0, 1.0]]);                                          // Pompey at the rail in the rain, arm going up
shot(at('anchors') - 0.15, SEA, [[9.5, 2.2, 3.4], [7.3, 0.9, 0]], [[9.2, 2.6, 3.0], [7.3, 1.4, 0]]);                                   // the anchor rope comes up at the bow
shot(L(1), SEA, [[-1.5, 4.6, 3.6], [-1.6, 1.9, -0.3]], [[-1.0, 4.4, 3.0], [-1.6, 1.9, -0.3]]);                                     // the deck cargo: sacks and jars
// L02-L03: the hungry city
shot(L(2), ROME, [[0.4, 2.0, 3.8], [-2.6, 1.0, 0.5]], [[0.0, 1.9, 3.2], [-2.6, 1.0, 0.5]]);                                        // an empty stall, a coin held out
shot(at('expensive') - 0.2, ROME, [[-1.0, 1.7, 1.6], [-3.5, 1.4, 0.5]], [[-1.3, 1.7, 1.3], [-3.5, 1.45, 0.5]]);                         // the seller spreads his hands
shot(L(3), ROME, [[0, 2.2, -6], [0, 1.4, 4]], [[0, 2.0, -7.5], [0, 1.3, 2]]);                                                    // the crowd runs at the camera down the street
shot(at('senate') - 0.1, STEPS, [[0, 4.5, 11], [0, 3.5, -8]], [[0, 4.2, 9.5], [0, 3.6, -8]]);                                        // the temple where the senate sits
// L04-L07: the crowd, the threat, the blame
shot(L(4), STEPS, [[2.6, 1.6, -3.6], [-0.5, 2.0, 1.5]], [[1.8, 1.6, -3.2], [-0.8, 2.0, 1.5]]);                                      // torches raised, from the steps
shot(at('burn') - 0.1, STEPS, [[-1.3, 2.4, -5.0], [-0.8, 2.1, 0]], [[-1.0, 2.6, -5.4], [-0.6, 2.2, 0]]);                             // close on the torches
shot(L(5), STEPS, [[-6.6, 2.4, 2.6], [-1.0, 1.7, -0.8]], [[-6.2, 2.3, 2.2], [-1.0, 1.7, -0.8]]);                                     // the front row turns and points
shot(L(6), STEPS, [[-3.6, 1.8, -0.6], [-5.2, 1.65, -1.8]], [[-3.85, 1.8, -0.8], [-5.2, 1.7, -1.8]], { ease: 'out' });                    // Cicero
shot(L(7), STEPS, [[1.4, 2.2, 7.4], [3.2, 1.8, 4.4]], [[1.7, 2.1, 6.9], [3.2, 1.9, 4.4]]);                                           // the hooded man at the back, waving them on
// L08: the senate
shot(L(8), HALL, [[0, 3.0, 6.4], [0, 1.4, -1.0]], [[0, 2.6, 5.0], [0, 1.4, -1.0]]);                                               // Cicero among the seated senators
shot(at('proposed') - 0.2, HALL, [[0.9, 1.8, 2.6], [0, 1.6, 0.6]], [[0.75, 1.8, 2.3], [0, 1.65, 0.6]], { ease: 'out' });                    // his arm goes out
// L09: the whole world
shot(L(9), M.set, [[0, 9.5, 0.2], [0, 0, 0.2]], [[0, 8.6, 0.0], [0, 0, 0.0]], { ease: 'out', up: 'map' });                          // the map; every coast turns gold on "whole"
shot(at('five') - 0.1, M.set, [[0.2, 5.0, -1.6], [0.2, 0, -2.1]], [[0.2, 4.4, -1.7], [0.2, 0, -2.1]], { up: 'map' });                    // closer: Rome's coast, gold
// L10-L12: the harbour, the claim, the burden
shot(L(10), PORT, [[-8.4, 2.3, 8.8], [-7.0, 1.5, 5.0]], [[-3.9, 2.3, 8.8], [-2.5, 1.5, 5.0]]);                      // Pompey walks past the grain
shot(at('crops') - 0.1, PORT, [[-1.0, 6.5, 13.0], [-1.0, 1.0, 1.0]], [[0.0, 7.5, 14.0], [-1.0, 1.0, 0.0]]);                           // the whole quay
shot(L(11), STEPS, [[4.2, 2.1, 0.6], [7.8, 1.5, 2.8]], [[4.5, 2.1, 0.8], [7.8, 1.55, 2.8]]);                                        // the hooded man whispers
shot(L(12), PORT, [[3.4, 3.8, 7.8], [0.8, 1.4, -1]], [[3.0, 3.6, 7.0], [0.6, 1.4, -1]]);                                            // Pompey alone at the edge, the sea
// L13-L14: the agents, the voyage
shot(L(13), M.set, [[0, 10.5, 0.0], [0, 0, 0.0]], [[0, 9.4, 0.0], [0, 0, 0.0]], { ease: 'out', up: 'map' });                       // lines run out in every direction
shot(L(14), M.set, [[0.3, 6.6, 0.0], [0.3, 0, -0.2]], [[0.3, 6.0, -0.1], [0.3, 0, -0.2]], { ease: 'out', up: 'map' });                    // Sicily, Sardinia, Africa
shot(at('gathered') - 0.2, PORT, [[7.6, 2.4, 6.8], [5.0, 1.4, 3.2]], [[7.2, 2.3, 6.2], [5.0, 1.4, 3.2]]);                                // porters carry sacks aboard
// L15-L19: the storm again
shot(L(15), SEA, [[-3.5, 1.6, 8.5], [2.0, 2.4, 0]], [[-3.0, 1.5, 7.6], [2.0, 2.4, 0]]);                                             // the storm breaks over the moored ship
shot(L(16), SEA, [[4.6, 2.1, 7.2], [3.3, 1.6, 3.6]], [[4.4, 2.1, 6.8], [3.3, 1.65, 3.6]]);                                          // the captains step back
shot(L(17), SEA, [[-0.6, 2.0, 6.4], [1.8, 1.6, 2.6]], [[-0.3, 2.3, 5.8], [1.8, 2.2, 1.6]]);                                           // Pompey up the plank first
shot(SAIL - 0.15, SEA, [[2.4, 2.0, 9.0], [0.7, 4.8, 0]], [[2.2, 2.0, 8.4], [0.7, 5.0, 0]]);                                          // the sail drops
shot(L(18), SEA, [[3.2, 2.9, 4.6], [1.8, 3.25, 1.1]], [[2.9, 2.95, 4.0], [1.8, 3.3, 1.1]], { ease: 'out' });                             // close on Pompey, rain
shot(L(19), SEA, [[2.7, 2.85, 3.5], [1.8, 3.3, 1.1]], [[2.6, 2.85, 3.2], [1.8, 3.3, 1.1]]);                                           // the words
shot(NEC + 0.3, SEA, [[-4, 3.6, 12], [3, 2, 0]], [[-2, 4.0, 13], [6, 2, -1]]);                                                       // the ship pulls away into the storm
// L20-L21: the fed city
shot(L(20), CALM, [[6, 6, 22], [-4, 4, -12]], [[5, 5.5, 19], [-3, 4, -12]]);                                                  // the grain fleet on a calm sea
shot(at('markets', 2) - 0.1, ROME, [[0.4, 2.0, 3.8], [-2.6, 1.0, 0.5]], [[0.0, 1.9, 3.2], [-2.6, 1.0, 0.5]]);                                        // the stalls full of sacks
shot(L(21), M.set, [[0.2, 8.6, 0.6], [0.2, 0, 0.4]], [[0.2, 9.4, 0.6], [0.2, 0, 0.4]], { ease: 'out', up: 'map' });                    // lines go on to other shores
// L22-L23: Augustus, the list on the wall in Ankara
shot(L(22), ROME, [[0.6, 2.0, 4.2], [0, 1.5, -1]], [[0.4, 1.9, 3.6], [0, 1.55, -0.5]]);                                             // Augustus walks between full stalls
shot(L(23), ANK, [[-1.6, 3.3, 3.4], [-2.55, 3.2, 0.4]], [[-1.9, 3.2, 2.4], [-2.55, 3.2, 0.4]]);                                       // the marked wall, close
shot(at('list') - 0.1, ANK, [[-0.6, 3.4, 5.0], [-1.6, 3.0, -1.0]], [[1.2, 4.6, 12.0], [0, 3.0, -4.0]], { ease: 'inout' });                    // the marked wall; pull back to the temple ruins

// ------------------------------------------------------------ overlays
flash(L(2)); flash(at('senate') - 0.1, { d: 0.12, o: 0.6 }); flash(L(8), { d: 0.12, o: 0.6 }); flash(L(9)); flash(L(15)); flash(L(20)); flash(L(22)); flash(L(23));
label('Pompey', at('pompey') + 0.1, at('anchors') - 0.2, { x: 0.1, y: 0.2 });
label('Rome', L(2) + 0.1, L(3) - 0.1, { x: 0.1, y: 0.22 });
label('Cicero', at('cicero'), L(7) - 0.1, { x: 0.1, y: 0.2 });
label('Augustus', at('augustus'), L(23) - 0.1, { x: 0.1, y: 0.22 });
label('Ankara', at('temple') - 0.2, E(23) + 0.6, { x: 0.1, y: 0.2 });
emph(['storm', 1], 'hungry', 'burn', 'whole', 'arranged', 'hesitated', 'necessary', 'ankara');
