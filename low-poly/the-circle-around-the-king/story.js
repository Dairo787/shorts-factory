// "The Circle Around The King" (168 BC: Antiochus IV, the two Ptolemy brothers and Gaius Popillius Laenas; Livy 44.19, 45.10-12;
// Polybius 29.27, 31.10; Bevan, The House of Ptolemy ch. 9).
// One question: why would one Roman refuse the hand of a king with an army at his back? Answered by the brothers' quarrel, the trap,
// Rome's victory over Perseus and the circle; the payoff: the Rome that saved Egypt wanted it split.
// Sets: PLAIN (day, sandy plain at Eleusis, Alexandria's walls far off), M (the map table: the eastern Mediterranean, crown tokens
// for the kings), CITY (Alexandria: the palace front, a crowd, two thrones), MEMPHIS (the Nile bank, pyramids, a tent), SENATE (Rome).
// Three named figures on screen: Antiochus, Popillius, the elder Ptolemy. The younger brother and Cleopatra are map tokens only.
// Tone: nobody is hurt on screen.
const { THREE, at, lineStart, lineEnd, PI, rnd, clamp, smooth, lin, lerp, lam, basic, T, box, plane, cyl, ball, group,
  each, set, hills, forest, scatter, person, walk, SKIN, OUTFIT, house, temple, wall, tower, pyramid, tent, crowd, spear, shield,
  mapTable, shot, flash, sound, label, year, emph } = window.LP;

const L = (i) => lineStart(i), E = (i) => lineEnd(i);
const P = (scene, o, x, z, ry = 0, y = 0) => { const p = person(o); scene.add(p.g); p.g.position.set(x, y, z); p.g.rotation.y = ry; return p; };

// ------------------------------------------------------------ outfits (plain colours, no insignia)
const ANTI = { ...OUTFIT.ruler, hat: undefined, robe: 0x5e2a70, trousers: 0x3a2a3a, cape: 0x3c2250, hair: 0x2a1a10, beard: false, skin: SKIN.light };   // beardless, a plain band
const POP = { robe: 0xece6d8, trousers: 0xece6d8, sleeve: 0xece6d8, belt: 0xb8ae98, hair: 0x9a948c, skin: SKIN.light };
const PTOL = { robe: 0x2a4a8a, trousers: 0x2a4a8a, sleeve: 0x2a4a8a, belt: 0xd8c8a0, hair: 0x4a2e1a, skin: SKIN.light };
const SYR = { shirt: 0x8a3a2a, trousers: 0x6a5a44, sleeve: 0x8a3a2a, belt: 0x3a2a1e, hat: 'helmet', hatM: 0xa89a7a, hair: 0x2a1a10, skin: SKIN.tan };
const SEN = (c = 0xece6d8, h = 0x4a3a2a) => ({ robe: c, trousers: c, sleeve: c, belt: 0xb8ae98, hair: h, skin: SKIN.light });
const ENVOY = { robe: 0x2e2a2a, trousers: 0x2e2a2a, sleeve: 0x2e2a2a, hair: 0x2a1a10, beard: true, skin: SKIN.tan };
const ALEX = (i) => ({ shirt: [0xd8c8a0, 0xb8a47a, 0xc8b890, 0xe0d4b4][i % 4], trousers: 0x6a5a44, belt: 0x5a4a34, hair: [0x2a1a10, 0x4a2e1a][i % 2], skin: [SKIN.tan, SKIN.light, SKIN.brown][i % 3] });
const bandM = lam(0xf0ece0), goldM = lam({ color: 0xd8a83a, emissive: 0x2a1a04 }), tabletM = lam({ color: 0xe8dcb8, emissive: 0x1a160c }), stickM = lam(0x6a4a2a);
const diadem = (p) => box(p.head, 0.275, 0.045, 0.285, bandM, 0, 0.09, 0);           // a plain band, no emblem
const tablet = (hand) => { const g = group(hand); box(g, 0.34, 0.26, 0.04, tabletM, 0, -0.08, 0.08); return g; };
function stick(hand) { const g = group(hand); cyl(g, 0.02, 0.025, 1.25, 5, stickM, 0, -0.55, 0); return g; }
function crownToken(parent, base, s = 1) {   // a game piece on the map: a coloured disc with a small gold crown
  const g = group(parent); cyl(g, 0.2 * s, 0.24 * s, 0.1 * s, 10, lam({ color: base, emissive: 0x0a0a10 }), 0, 0.05 * s, 0);
  cyl(g, 0.12 * s, 0.12 * s, 0.1 * s, 8, goldM, 0, 0.15 * s, 0);
  for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; cyl(g, 0, 0.035 * s, 0.09 * s, 4, goldM, Math.cos(a) * 0.1 * s, 0.24 * s, Math.sin(a) * 0.1 * s); }
  return g;
}
function throne(parent, x, z, ry = 0) { const g = group(parent, x, 0, z, ry), w = lam({ map: T.plank, color: 0xc8a060 });
  box(g, 0.8, 0.12, 0.7, w, 0, 0.55, 0); box(g, 0.8, 1.0, 0.12, w, 0, 1.1, -0.3); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(g, 0.1, 0.55, 0.1, w, a * 0.33, 0.27, b * 0.28);
  for (const s of [-1, 1]) box(g, 0.1, 0.3, 0.7, w, s * 0.38, 0.75, 0); return g; }

// ============================================================ SET PLAIN: Eleusis, four miles from Alexandria (the city far off to -z)
const PLAIN = set({ sky: 'day', fog: [40, 170], ground: 'sand' });
hills(PLAIN, { z: -140, h: [4, 9], colors: [0xc8b48a, 0xbca67a] });
const cityG = group(PLAIN, 0, 0, -74);
for (let i = -5; i <= 5; i++) wall(cityG, i * 7 - 3.5, 0, i * 7 + 3.5, 0, { h: 4, mat: lam({ map: T.sandstone }) });
for (let i = -5; i <= 5; i += 2) tower(cityG, i * 7, 0.5, { h: 6, mat: lam({ map: T.sandstone }) });
for (let i = 0; i < 22; i++) house(cityG, -34 + i * 3.2, -5 - (i % 3) * 3, { w: 2.8, d: 2.6, h: 3 + (i % 4), wall: i % 3 ? 'plaster' : 'sandstone', roof: 'flat' });
forest(PLAIN, [[-9, -6, 1.6], [-12, 4, 1.9], [-16, -12, 2.1], [14, -14, 1.8], [18, -4, 2.2], [-22, -20, 2.0], [9, -22, 1.7], [-7, 14, 1.6], [24, 8, 2.0]], 'palm');
const AX = 1.0, PX = -1.0;                                                                     // Antiochus and Popillius face each other along x
const anti = P(PLAIN, ANTI, AX, 0, -PI / 2), pop = P(PLAIN, POP, PX, 0, PI / 2); diadem(anti);
const popTab = tablet(pop.hands[1]), antiTab = tablet(anti.hands[1]), popStick = stick(pop.hands[0]);
const attend = [P(PLAIN, SEN(0xe0d8c8, 0x3a2818), -2.6, -0.9, PI / 2), P(PLAIN, SEN(0xe0d8c8, 0x5a4a3a), -2.7, 0.8, PI / 2)];
const friends = [P(PLAIN, { ...SEN(0x4a6a4a, 0x2a1a10), beard: true, skin: SKIN.tan }, 2.5, -1.0, -PI / 2), P(PLAIN, { ...SEN(0x8a6a4a, 0x3a2818), beard: true, skin: SKIN.tan }, 2.6, 1.0, -PI / 2)];
const spearmen = [];
for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { const p = P(PLAIN, SYR, 4.2 + r * 1.2, (c - 2) * 1.1, -PI / 2); const sp = spear(p.hands[1]); sp.rotation.x = 0; p.arms[1].rotation.x = -0.25; spearmen.push({ p, x: 4.2 + r * 1.2, z: (c - 2) * 1.1, sp }); }
const army = crowd(PLAIN, { ...SYR }, { rows: 7, cols: 14, x: 18, z: -8, face: -PI / 2, dx: 1.0, dz: 1.2 });
army.forEach(({ im }) => { im.rotation.y = 0; });
// the circle: 64 short dark strokes in the sand around Antiochus, drawn in order by the stick tip
const ringM = lam(0x8a6a40), RING = [];
for (let i = 0; i < 64; i++) { const a = i / 64 * 2 * PI; RING.push({ m: box(PLAIN, 0.14, 0.02, 0.05, ringM, AX + Math.cos(a) * 0.9, 0.012, Math.sin(a) * 0.9, 0, -a + PI / 2, 0), a }); }
const A0 = PI;                                                                                   // the circle starts on Popillius's side
each((t) => {
  const hook = t < L(3), meet = t >= L(18) - 0.3, gone = t > L(27) - 0.2;
  // Antiochus: hand out in the hook; in the meeting he steps up (L18), reads (L20), waits in the circle, nods (L24), shakes (L25), leaves (L26)
  anti.g.visible = !gone; friends.forEach((f) => { f.g.visible = !gone && t < L(26); });
  anti.arms[0].rotation.x = 0; anti.head.rotation.set(0, 0, 0);
  if (hook) { anti.g.position.set(AX, 0, 0); anti.g.rotation.y = -PI / 2; anti.arms[1].rotation.x = -1.25; }
  else if (t < L(26)) {
    walk(anti, [AX + 1.0, 0], [AX, 0], L(18), L(18) + 1.2, t, { face: -PI / 2 });
    const reading = t > at('handed') + 0.5 && t < L(23);
    anti.arms[1].rotation.x = t < L(19) ? lerp(0, -1.25, smooth(at('held'), at('hand', 2), t)) : reading ? -0.9 : t >= L(25) ? -1.25 : -0.2;
    if (reading) anti.head.rotation.x = 0.35;
    if (t > at('consult') && t < L(21)) anti.head.rotation.y = lerp(0, -1.1, smooth(at('consult'), at('consult') + 0.5, t));   // looks round to his friends
    if (t > at('wanted') - 0.6 && t < L(25)) anti.head.rotation.x = 0.25 * Math.abs(Math.sin((t - at('wanted')) * 5));   // nods
  } else { walk(anti, [AX, 0], [AX + 14, 0.5], L(26) + 0.3, L(27) + 1.5, t); anti.arms[1].rotation.x = 0; }
  antiTab.visible = !hook && t > at('handed') + 0.35 && t < L(25);
  // Popillius: tablet out in the hook; in the meeting he holds it at his side, hands it over (L19), walks the circle (L21), shakes (L25)
  pop.g.visible = !gone; attend.forEach((a) => { a.g.visible = !gone; });
  popTab.visible = hook || (meet && t < at('handed') + 0.35);
  popStick.visible = true; popStick.rotation.set(0, 0, 0); pop.arms[0].rotation.set(0, 0, 0); pop.head.rotation.set(0, 0, 0);
  if (hook) { pop.g.position.set(PX, 0, 0); pop.g.rotation.y = PI / 2; pop.arms[1].rotation.x = -1.2; }
  else {
    const c0 = at('drew') - 0.9, c1 = at('drew'), c2 = E(21) + 0.4;
    if (t < c1) { walk(pop, [PX, 0], [AX - 1.3, 0], c0, c1, t, { face: PI / 2 }); }
    else if (t < c2) {   // around the king, stick tip on the ring
      const a = A0 - 2 * PI * smooth(c1, c2, t), x = AX + Math.cos(a) * 1.3, z = Math.sin(a) * 1.3;
      pop.g.position.set(x, 0, z); pop.g.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a)) + PI;   // walks clockwise, the king on his left
      const sw = Math.sin((t - c1) * 9) * 0.35; pop.legs[0].rotation.x = sw; pop.legs[1].rotation.x = -sw;
    } else { pop.g.position.set(AX - 1.3, 0, 0); pop.g.rotation.y = PI / 2; pop.legs.forEach((l) => { l.rotation.x = 0; }); }
    pop.arms[1].rotation.x = t < L(19) ? -0.15 : t < at('handed') + 0.35 ? -1.2 : t < at('order') + 0.3 ? -1.0 : t >= L(25) ? -1.25 : 0;
    const drawing = t > c1 - 0.3 && t < c2 + 0.2;
    if (drawing) { pop.arms[0].rotation.x = -0.55; pop.arms[0].rotation.z = 0.5; }            // the stick reaches down to the ring
  }
  const k = smooth(at('drew'), E(21) + 0.4, t);
  RING.forEach((r, i) => { r.m.visible = !gone && k * 64 > i + 0.5; });
  // spearmen: stand; at L26 they turn and march away east with the army
  spearmen.forEach(({ p, x, z }, i) => { p.g.visible = !gone;
    if (t < L(26) + 0.2) { p.g.position.set(x, 0, z); p.g.rotation.y = -PI / 2; p.legs.forEach((l) => { l.rotation.x = 0; }); }
    else walk(p, [x, z], [x + 16, z], L(26) + 0.2 + (i % 5) * 0.05, L(27) + 1.5, t); });
  army.forEach(({ im }) => { im.visible = t < L(26); });
});

// ============================================================ SET M: the map table, north at the top (eastern Mediterranean)
const M = mapTable({ w: 6.4, h: 10.4 });
const G = (lon, lat) => [(lon - 28) * 0.356, (33.5 - lat) * 0.63];
const poly = (pts) => pts.map(([a, b]) => G(a, b));
M.land(poly([[19, 30.6], [20, 31.5], [21, 32.8], [22.5, 32.9], [23.5, 32.2], [25, 31.6], [27, 31.2], [29, 30.9], [29.9, 31.2], [31, 31.6], [32, 31.3], [32.5, 31.1], [34, 31.3], [34.5, 31.6], [35, 32.8], [35.8, 34.5], [35.9, 35.5], [36.2, 36.0], [36.0, 36.6], [37, 36.8], [37, 25.2], [19, 25.2]]));
M.land(poly([[37, 36.9], [36, 36.7], [35, 36.6], [34, 36.2], [33, 36.1], [32, 36.5], [30.6, 36.7], [29.5, 36.2], [28, 36.7], [27.3, 37.5], [26.9, 38.4], [26.3, 39.5], [26.6, 40.3], [27.5, 40.4], [29, 41.0], [29, 41.8], [37, 41.8]]));
M.land(poly([[19, 41.8], [26.3, 41.8], [26.3, 40.9], [24.5, 40.9], [23.5, 40.2], [22.9, 40.6], [22.6, 40.0], [23.0, 39.2], [22.9, 38.3], [23.9, 38.0], [23.2, 37.5], [22.8, 36.5], [22.4, 36.6], [21.7, 36.8], [21.2, 37.7], [21.6, 38.3], [20.7, 38.8], [20.2, 39.6], [19.5, 40.6], [19, 40.8]]));
M.land(poly([[23.5, 35.4], [24.5, 35.6], [26.3, 35.2], [25.5, 35.0], [24, 35.2]]));
const cyprusPts = poly([[32.3, 34.9], [32.9, 35.4], [34.6, 35.7], [34.0, 35.2], [33.9, 34.9], [33.0, 34.6]]);
M.land(cyprusPts);
const cyprus = M.region(cyprusPts, 0x8e9a5c);
M.tint(cyprus, [[-1, 0x8e9a5c], [at('cyprus', 2) - 0.1, 0xc0402e], [L(14), 0x8e9a5c], [L(28), 0x8e9a5c]]);
const macedon = M.region(poly([[20.6, 41.6], [24.6, 41.6], [24.5, 40.9], [23.5, 40.2], [22.9, 40.6], [22.6, 40.0], [21.6, 39.9], [20.8, 40.4]]), 0x8e9a5c);
M.tint(macedon, [[-1, 0x8e9a5c], [at('perseus') - 0.1, 0x6a5aa0]]);
M.land(poly([[25.1, 37.3], [25.45, 37.3], [25.45, 37.5], [25.1, 37.5]]));                           // Delos (drawn larger than life)
// the Nile and its delta
M.line(poly([[31.1, 25.2], [31.25, 29.85]]), { color: 0x3f6aa8, dashed: false, width: 0.08 });
M.line(poly([[31.25, 29.85], [30.3, 31.4]]), { color: 0x3f6aa8, dashed: false, width: 0.06 });
M.line(poly([[31.25, 29.85], [31.8, 31.45]]), { color: 0x3f6aa8, dashed: false, width: 0.06 });
const [ALx, ALz] = G(29.9, 31.2), [MEx, MEz] = G(31.25, 29.85), [PEx, PEz] = G(32.55, 31.04), [SYx, SYz] = G(36.2, 36.1), [DEx, DEz] = G(25.3, 37.4), [CYx, CYz] = G(21.86, 32.82);
M.pin(ALx, ALz, { t0: -1, color: 0xe8c040, s: 0.7 });                                              // Alexandria
M.pin(MEx, MEz, { t0: at('memphis') + 0.1, color: 0xd23a2e, s: 0.7 });                            // Memphis
M.pin(PEx, PEz, { t0: at('pelusium') + 0.1, color: 0x6a2a7a, s: 0.7 });                           // Pelusium (the garrison)
// the kings' tokens: elder (blue), younger (green), their sister (white), Antiochus (purple)
const tokElder = crownToken(M.map, 0x2a4a8a), tokYoung = crownToken(M.map, 0x3a7a4a), tokSis = crownToken(M.map, 0xe8e0d0, 0.8), tokAnti = crownToken(M.map, 0x6a2a7a, 1.1);
const place = (g, x, z, y = 0) => g.position.set(x, y, z);
each((t) => {
  // Antiochus: in Syria; comes down to Memphis (L03), back to Syria (L06), down again (L12), home (L27)
  const down1 = smooth(L(3), at('memphis') + 0.3, t), back1 = smooth(L(6) + 0.4, E(6), t), down2 = smooth(at('marched'), E(12), t), home = smooth(L(27), E(27), t);
  let ax = SYx, az = SYz;
  if (t < L(6) + 0.4) { ax = lerp(SYx, MEx + 0.35, down1); az = lerp(SYz, MEz, down1); }
  else if (t < at('marched')) { ax = lerp(MEx + 0.35, SYx, back1); az = lerp(MEz, SYz, back1); }
  else { const k = down2 * (1 - home); ax = lerp(SYx, PEx + 0.3, k); az = lerp(SYz, PEz - 0.15, k); }
  place(tokAnti, ax, az);
  // the elder at Memphis, the younger at Alexandria (from L05); the peace (L10): the elder slides to Alexandria, the sister between them
  const join = smooth(at('peace'), E(10) + 0.3, t), split = smooth(L(29), at('cyrene') + 0.4, t);
  tokYoung.visible = t > L(5); tokSis.visible = t > at('cleopatra') - 0.1;
  const lean = t > L(8) && t < L(10) ? 0.35 * Math.sin((t - L(8)) * 4) : 0;                         // the two tokens rock toward each other (the fight Antiochus wants)
  place(tokElder, lerp(MEx - 0.1, ALx + 0.5, join), lerp(MEz, ALz + 0.05, join)); tokElder.rotation.z = lean;
  place(tokYoung, lerp(lerp(ALx - 0.15, ALx - 0.45, join), CYx, split), lerp(ALz, CYz, split)); tokYoung.rotation.z = -lean;
  place(tokSis, lerp(ALx + 0.1, ALx + 0.05, join), lerp(ALz + 0.5, ALz + 0.45, join));
  tokSis.visible = tokSis.visible && t < L(28);
});
M.line([G(36.2, 35.9), G(35.2, 33.8), G(34.2, 31.6), G(32.9, 31.1), [MEx + 0.35, MEz]], { t0: L(3) + 0.1, t1: at('memphis') + 0.3, arrow: true, width: 0.06, color: 0xb070c8, until: L(6) });
M.line([[ALx + 0.2, ALz - 0.1], G(32.9, 31.4), G(34.5, 32.2), G(35.6, 34.4), G(36.2, 35.8)], { t0: L(6) + 0.4, t1: E(6), arrow: true, width: 0.06, color: 0xb070c8, until: L(7) + 0.5 });
M.line([G(35.9, 35.9), G(34.6, 35.5)], { t0: at('fleet') + 0.1, t1: at('cyprus') + 0.3, arrow: true, width: 0.06, color: 0xb070c8, until: L(14) });
M.line([G(36.2, 35.9), G(35.2, 33.8), G(34.2, 31.6), [PEx + 0.3, PEz - 0.15]], { t0: at('marched') + 0.1, t1: E(12), arrow: true, width: 0.06, color: 0xb070c8, until: L(14) });
M.line([[-3.2, G(0, 41)[1]], G(20.2, 40.6), G(21.6, 40.5)], { t0: at('rome') + 0.1, t1: at('war', 2) + 0.4, arrow: true, width: 0.06, color: 0xd23a2e, until: L(17) });
M.line([[DEx, DEz + 0.2], G(27, 35.6), G(29, 33.3), [ALx, ALz - 0.25]], { t0: at('sailed') + 0.1, t1: at('beaten') + 0.2, width: 0.05, color: 0xffffff, until: L(18) });

// ============================================================ SET CITY: Alexandria, the palace front
const CITY = set({ sky: 'day', fog: [30, 140], ground: 'pebble' });
temple(CITY, 0, -7, { w: 9, d: 6, h: 4.2 });
for (let i = 0; i < 8; i++) { house(CITY, -16 + i * 1.2 * (i < 4 ? 1 : 0) - (i >= 4 ? -8 - (i - 4) * 3.6 : 0), -6 - (i % 2) * 3, { w: 3.2, d: 3, h: 3 + (i % 3) * 0.6, wall: i % 2 ? 'plaster' : 'sandstone', roof: 'flat' }); }
for (let i = 0; i < 6; i++) house(CITY, -14 + (i % 3) * 3.6, -3 + Math.floor(i / 3) * 0.4 - 4, { w: 3.2, d: 3, h: 3.4 + (i % 2), wall: 'plaster', roof: 'flat' });
forest(CITY, [[-8, -1, 1.7], [8, -1, 1.8], [-12, 4, 1.6], [12, 5, 2.0]], 'palm');
box(CITY, 10, 0.3, 2.2, lam({ map: T.marble }), 0, 0.15, -2.6); box(CITY, 10, 0.3, 1.6, lam({ map: T.marble }), 0, 0.45, -2.9);
const thrones = [throne(CITY, -0.7, -3.0), throne(CITY, 0.7, -3.0)];
thrones.forEach((g) => { g.position.y = 0.6; });
const seatCrowns = thrones.map((g) => { const c = group(g, 0, 0.62, 0.05); cyl(c, 0.13, 0.13, 0.1, 8, goldM, 0, 0.05, 0); for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; cyl(c, 0, 0.04, 0.1, 4, goldM, Math.cos(a) * 0.11, 0.14, Math.sin(a) * 0.11); } return c; });
const banners = [-3.6, 3.6].map((x) => { const g = group(CITY, x, 0, -2.2); cyl(g, 0.05, 0.05, 3.2, 5, lam(0x6a5038), 0, 1.6, 0);
  [0x2a4a8a, 0xe8e0d0, 0x2a4a8a].forEach((c, i) => box(g, 0.8, 0.5, 0.03, lam(c), 0.42, 2.9 - i * 0.5, 0)); return g; });
void banners;
const townsfolk = [];
for (let i = 0; i < 18; i++) { const r = Math.floor(i / 6), c = i % 6; const p = P(CITY, ALEX(i), -3.6 + c * 1.45 + (r % 2) * 0.5, 2.0 + r * 1.3, PI + 0.15 * Math.sin(i * 7.1)); townsfolk.push({ p, i }); }
const mob = crowd(CITY, { shirt: 0xc8b48a, trousers: 0x6a5a44, hair: 0x2a1a10, skin: SKIN.tan }, { rows: 4, cols: 12, x: 0, z: 6.2, face: PI, dx: 0.95, dz: 1.1 });
each((t) => {
  const onCrowd = t < L(6);
  townsfolk.forEach(({ p, i }) => { p.g.visible = onCrowd; const up = smooth(at('made') + i * 0.04, at('made') + 0.4 + i * 0.04, t);
    p.arms[1].rotation.x = -2.7 * up; p.arms[0].rotation.x = -2.5 * up * (i % 2); });
  mob.forEach(({ im }) => { im.visible = onCrowd; });
  // the two thrones side by side (L11); far apart, turned away (L28)
  const apart = t > L(28) - 0.2;
  thrones[0].position.x = apart ? -2.0 : -0.7; thrones[1].position.x = apart ? 2.0 : 0.7;
  thrones[0].rotation.y = apart ? 0.5 : 0; thrones[1].rotation.y = apart ? -0.5 : 0;
  seatCrowns.forEach((c) => { c.visible = t > L(11) - 0.5; });
});

// ============================================================ SET MEMPHIS: the Nile bank, pyramids beyond, the king's tent
const MEMPHIS = set({ sky: 'day', fog: [40, 190], ground: 'sand' });
pyramid(MEMPHIS, -30, -70, { size: 26 }); pyramid(MEMPHIS, 4, -86, { size: 30 }); pyramid(MEMPHIS, 30, -74, { size: 18 });
{ const w = T.water.clone(); w.needsUpdate = true; plane(MEMPHIS, 400, 16, lam({ map: w, color: 0xb8c8cc }), 0, 0.03, 12, -PI / 2, 0, 100, 4); }
plane(MEMPHIS, 400, 3, lam({ map: T.grass }), 0, 0.02, 3.2, -PI / 2, 0, 100, 1);
forest(MEMPHIS, [[-6, 2.6, 1.8], [-9, 3.4, 2.1], [7, 2.8, 1.7], [12, 3.2, 2.0], [-14, -8, 2.0], [16, -12, 1.9]], 'palm');
tent(MEMPHIS, -2.6, -2.0, { color: 0xe8dcc0 }); tent(MEMPHIS, 3.4, -3.4, { color: 0xc8b090 });
const ptol = P(MEMPHIS, PTOL, 0, 0, 0.2); diadem(ptol);
const antiM = P(MEMPHIS, ANTI, 1.1, 0.2, -0.2); diadem(antiM);
each((t) => {
  antiM.g.visible = t < L(5);
  // L04: side by side; Antiochus turns to the king and gestures
  antiM.g.rotation.y = t > L(4) + 0.6 ? -0.9 : -0.2; antiM.arms[1].rotation.x = t > L(4) + 0.8 ? -0.8 : 0;
  // L09: the elder Ptolemy turns his head from the tents toward the north (Alexandria, toward the camera side)
  ptol.head.rotation.y = t > L(9) && t < E(9) + 1 ? lerp(0.6, 0, smooth(L(9), at('trap'), t)) : 0;
  ptol.g.rotation.y = t > L(7) - 0.3 && t < L(9) ? 0.6 : 0.2;
});

// ============================================================ SET SENATE: Rome, the Senate hall (open to the sky, benches in a U)
const SENATE = set({ sky: 'day', fog: [30, 140], ground: 'dirt' });
plane(SENATE, 16, 14, lam({ map: T.marble }), 0, 0.02, 0, -PI / 2, 0, 6, 5);
const benchM = lam({ map: T.plank, color: 0x9a7048 });
for (const [x, z, w, d] of [[-5, -1, 1.2, 9], [5, -1, 1.2, 9], [0, -5.5, 9, 1.2]]) box(SENATE, w, 0.45, d, benchM, x, 0.22, z);
for (let i = 0; i < 7; i++) { cyl(SENATE, 0.3, 0.34, 5, 8, lam({ map: T.marble }), -6.6 + i * 2.2, 2.5, -7.2); }
box(SENATE, 16, 0.6, 0.9, lam({ map: T.marble }), 0, 5.3, -7.2);
const hallM = lam({ map: T.plaster, color: 0x9a8872 });
wall(SENATE, -8, -8, 8, -8, { h: 5.5, mat: hallM }); wall(SENATE, 8, -8, 8, 7, { h: 5.5, mat: hallM }); wall(SENATE, -8, -8, -8, 7, { h: 5.5, mat: hallM });
const seated = [];
const sit = (p) => { p.legs.forEach((l) => { l.rotation.x = -PI / 2; }); p.g.position.y = -0.42 + 0.45; };
[[-5, -4, PI / 2], [-5, -2, PI / 2], [-5, 0, PI / 2], [-5, 2, PI / 2], [5, -4, -PI / 2], [5, -2, -PI / 2], [5, 2, -PI / 2], [-2.4, -5.5, 0], [0, -5.5, 0], [2.4, -5.5, 0]]
  .forEach(([x, z, ry], i) => { const p = P(SENATE, SEN(i % 3 ? 0xece6d8 : 0xe0d8c4, [0x4a3a2a, 0x8a8070, 0x2a1a10][i % 3]), x, z, ry); sit(p); seated.push(p); });
const popS = P(SENATE, POP, 5, 0, -PI / 2); sit(popS); const popSStick = stick(popS.hands[0]);
const envoys = [P(SENATE, ENVOY, -0.7, 1.6, 0), P(SENATE, { ...ENVOY, robe: 0x3a3430, trousers: 0x3a3430, sleeve: 0x3a3430 }, 0.7, 1.9, 0)];
envoys.forEach((e) => { e.g.rotation.order = 'YXZ'; e.g.rotation.set(-PI / 2 + PI, PI, 0);
  for (const h of e.hands) { const b = group(h); cyl(b, 0.015, 0.015, 0.5, 4, lam(0x6a5a3a), 0, -0.2, 0); for (let i = 0; i < 4; i++) box(b, 0.12, 0.03, 0.05, lam(0x6a8a4a), (i % 2 ? 0.05 : -0.05), -0.2 - i * 0.1, 0, 0, 0, i % 2 ? 0.5 : -0.5); } });   // olive branches (Livy 44.19)
each((t) => {
  // the envoys lie face down, arms stretched toward the benches (L14); gone after
  envoys.forEach((e, i) => { e.g.visible = t < L(15) + 0.3; e.g.position.set(i ? 0.7 : -0.7, 0.16, i ? 1.9 : 1.6); e.g.rotation.set(PI / 2, PI, 0); e.arms.forEach((a) => { a.rotation.x = -PI; }); });
  // Popillius rises (L15)
  const up = t > at('sent', 2) + 0.2;
  popS.legs.forEach((l) => { l.rotation.x = up ? 0 : -PI / 2; }); popS.g.position.y = up ? 0 : 0.03; popS.g.position.x = up ? 4.2 : 5;
  popS.g.visible = t < L(16); popSStick.visible = up;
});

// ============================================================ shots (cut on words)
// map shots straight down, clamped so the desk never shows: ms(t, [x, z, h], [x, z, h])
const mclamp = ([x, z, h]) => { const hw = h * 0.275 + 0.05, hh = h * 0.49 + 0.05; return [clamp(x, -3.2 + hw, 3.2 - hw), clamp(z, -5.2 + hh, 5.2 - hh), h]; };
const ms = (t, a, b = a) => { const [x0, z0, h0] = mclamp(a), [x1, z1, h1] = mclamp(b); shot(t, M.set, [[x0, h0, z0], [x0, 0, z0]], [[x1, h1, z1], [x1, 0, z1]], { ease: 'out', up: 'map' }); };
const F = [AX - 1.0, 1.6, 0];                                                                     // the point between the two men
shot(0, PLAIN, [[0.3, 1.45, 5.0], [0, 1.2, 0]], [[0.25, 1.45, 4.5], [0, 1.2, 0]], { fov: 50 });                           // side two-shot: the hand out, the tablet held out
shot(at('letter') - 0.2, PLAIN, [[-1.9, 1.7, -1.5], [0.3, 1.35, 0.0]], [[-1.75, 1.68, -1.4], [0.3, 1.35, 0.0]], { fov: 44 });   // over Popillius's shoulder: the tablet, the king's face             // close: the tablet between them
shot(L(1), PLAIN, [[-0.4, 1.7, 2.9], [AX + 0.6, 1.55, 0]], [[-0.3, 1.7, 2.7], [AX + 0.6, 1.55, 0]], { fov: 46 });   // the king, his spearmen behind                    // over Popillius toward Antiochus
shot(at('alexandria'), PLAIN, [[14, 11, 16], [-4, 1, -20]], [[13, 10.6, 15], [-4, 1, -22]], { fov: 50 });              // high wide: the army on the plain, the walls far off
ms(L(2), [2.0, -0.2, 7.6], [1.9, 0.1, 6.8]);   // Syria to Egypt
ms(L(3), [1.6, 0.8, 4.4], [1.4, 1.2, 4.0]);      // the arrow reaches Memphis
shot(L(4), MEMPHIS, [[0.9, 1.65, 4.6], [0.55, 1.35, 0]], [[0.8, 1.6, 4.1], [0.55, 1.35, 0]], { fov: 48 });             // Antiochus beside the elder Ptolemy
shot(at('ptolemy'), MEMPHIS, [[-1.2, 1.9, 2.4], [0.4, 1.65, 0]], [[-1.1, 1.9, 2.2], [0.4, 1.65, 0]], { fov: 44 });        // closer, from the king's side
shot(L(5), CITY, [[0, 3.2, 14], [0, 2.2, -2]], [[0, 3.0, 12.5], [0, 2.2, -2]], { fov: 50 });                            // the crowd before the palace raises its arms
ms(L(6), [1.9, 0.2, 6.2], [2.0, -0.2, 5.8]);    // back to Syria
shot(L(7), MEMPHIS, [[2.6, 2.4, 6.2], [0, 1.0, -0.6]], [[2.3, 2.3, 5.8], [0, 1.0, -0.6]], { fov: 48 });                 // the elder left at Memphis, alone by his tent
ms(at('pelusium'), [PEx, PEz + 0.3, 3.0], [PEx - 0.1, PEz + 0.3, 2.7]);   // Pelusium
ms(L(8), [1.7, 0.0, 7.0], [1.7, -0.1, 6.6]);
ms(at('attack'), [SYx - 0.2, SYz + 0.4, 3.0], [SYx - 0.2, SYz + 0.4, 2.7]);   // Antiochus's token waits      // the two tokens rock; Antiochus waits
shot(L(9), MEMPHIS, [[0.35, 1.78, 1.5], [0, 1.72, 0]], [[0.32, 1.78, 1.35], [0, 1.72, 0]], { fov: 44 });               // close on the elder Ptolemy
ms(L(10), [ALx + 0.2, ALz + 0.3, 2.9], [ALx + 0.35, ALz + 0.2, 2.6]);   // the peace
shot(L(11), CITY, [[3.4, 2.2, 3.6], [0, 1.2, -3.0]], [[3.1, 2.1, 3.3], [0, 1.2, -3.0]], { fov: 46 });                  // two thrones side by side
ms(L(12), [2.4, -0.2, 5.6], [2.3, 0.1, 5.2]);   // fleet to Cyprus, army down the coast
ms(L(13), [1.7, 0.3, 5.8], [1.7, 0.3, 5.4]);     // Cyprus and Pelusium
shot(L(14), SENATE, [[-4.2, 2.4, 3.4], [0, 0.3, 1.6]], [[-3.9, 2.3, 3.2], [0, 0.3, 1.6]], { fov: 48 });                       // envoys face down before the benches
shot(at('floor'), SENATE, [[-1.6, 3.4, -2.6], [0, 0.2, 0.8]], [[-1.5, 3.2, -2.4], [0, 0.2, 0.8]], { fov: 48 });   // the envoys' heads to the floor, olive branches
shot(L(15), SENATE, [[1.6, 1.75, 1.6], [4.4, 1.5, 0]], [[1.8, 1.75, 1.5], [4.4, 1.55, 0]], { fov: 46 });                // Popillius rises
ms(L(16), [-1.0, -2.2, 6.4], [-1.0, -2.4, 6.0]);
ms(at('perseus'), [-1.8, -4.4, 3.2], [-1.8, -4.4, 2.9]);   // Macedon   // Rome against Macedon
ms(L(17), [-0.2, -0.6, 7.0], [-0.1, -0.4, 6.6]);   // Delos to Alexandria
shot(L(18), PLAIN, [[-2.6, 1.6, 2.6], [1.5, 1.5, 0]], [[-2.4, 1.6, 2.4], [1.3, 1.5, 0]], { fov: 46 });                  // Antiochus steps up, hand out
shot(L(19), PLAIN, [[2.1, 1.85, -1.2], [-1.0, 1.45, 0.1]], [[2.0, 1.85, -1.1], [-1.0, 1.45, 0.1]], { fov: 46 });          // over Antiochus: Popillius holds out the order
shot(L(20), PLAIN, [[-0.6, 1.75, 1.1], [AX, 1.65, 0]], [[-0.55, 1.75, 1.0], [AX, 1.65, 0]], { fov: 44 });                 // close on Antiochus: reads, looks to his friends
shot(at('drew') - 0.6, PLAIN, [[AX - 1.6, 4.2, 4.0], [AX + 0.1, 0.4, -0.2]], [[AX - 1.5, 4.0, 3.7], [AX + 0.1, 0.4, -0.2]], { fov: 48 });       // high: the stick draws the circle
shot(L(22), PLAIN, [[0.7, 1.25, 1.7], [AX - 1.3, 1.5, 0]], [[0.65, 1.27, 1.6], [AX - 1.3, 1.52, 0]], { fov: 46 });       // low, Popillius and his stick
shot(L(23), PLAIN, [[AX - 0.8, 1.65, 1.6], [AX, 1.6, 0]], [[AX - 0.75, 1.65, 1.5], [AX, 1.6, 0]], { fov: 44 });           // close on Antiochus, still
shot(L(24), PLAIN, [[AX + 0.5, 2.6, 3.4], [AX, 1.0, 0]], [[AX + 0.45, 2.5, 3.2], [AX, 1.0, 0]], { fov: 46 });             // medium: he nods, inside the circle
shot(L(25), PLAIN, [[F[0], 1.55, 3.8], [F[0], 1.45, 0]], [[F[0], 1.55, 3.4], [F[0], 1.45, 0]], { fov: 48 });                // the handshake (echo of the first frame)
shot(L(26), PLAIN, [[-10, 6, 12], [8, 1, 0]], [[-9.5, 6, 11.5], [10, 1, 0]], { fov: 50 });                              // wide: the army marches away east
ms(L(27), [1.4, -1.6, 7.6], [1.2, -1.8, 7.2]);   // Antiochus home; Macedon fallen
shot(L(28), CITY, [[0, 2.6, 7.5], [0, 1.2, -3.0]], [[0, 2.5, 6.8], [0, 1.2, -3.0]], { fov: 48 });                       // the thrones set far apart
ms(L(29), [-0.5, 1.0, 7.0], [-0.5, 1.0, 6.6]);
ms(at('cyrene'), [CYx + 0.2, CYz + 0.2, 3.2], [CYx + 0.2, CYz + 0.2, 2.9]);   // Cyrene   // the split: Cyrene and Egypt
shot(L(30), SENATE, [[-2.6, 2.6, 5.6], [1.5, 1.2, -2.5]], [[-2.4, 2.5, 5.2], [1.5, 1.2, -2.5]], { fov: 48 });           // the Senate benches
shot(L(31), PLAIN, [[6, 9, 10], [-2, 0.5, -12]], [[5.5, 8.6, 9.4], [-2, 0.5, -12]], { fov: 50 });   // high: the empty plain
shot(at('strong'), PLAIN, [[AX - 0.5, 2.0, 4.6], [AX - 2, 1.0, -30]], [[AX - 0.5, 1.9, 4.1], [AX - 2, 1.0, -30]], { fov: 50 }); // ground level, Alexandria beyond (echo of the first frame)

// ------------------------------------------------------------ overlays
flash(L(2)); flash(L(4)); flash(L(5)); flash(L(6)); flash(L(7)); flash(at('pelusium')); flash(L(9)); flash(L(10)); flash(L(11)); flash(L(12)); flash(L(14));
flash(L(16)); flash(L(18)); flash(L(27)); flash(L(28)); flash(L(29)); flash(L(30)); flash(L(31));
year('168 BC', at('one-sixty-eight'), at('one-sixty-eight') + 3);
label('Antiochus IV of Syria', at('antiochus') + 0.1, at('alexandria') - 0.1, { x: 0.1, y: 0.2 });
label('Eleusis, near Alexandria', at('alexandria') + 0.2, L(2) - 0.1, { x: 0.1, y: 0.2 });
label('Memphis', at('memphis') + 0.2, L(4) - 0.1, { x: 0.1, y: 0.24 });
label('Ptolemy VI, the elder', at('ptolemy') + 0.1, L(5) - 0.1, { x: 0.1, y: 0.2 });
label('Alexandria', L(5) + 0.2, E(5), { x: 0.1, y: 0.2 });
label('Pelusium', at('pelusium') + 0.2, L(8) - 0.1, { x: 0.1, y: 0.24 });
label('Cleopatra II', at('cleopatra') + 0.1, L(11) - 0.1, { x: 0.1, y: 0.24 });
label('Cyprus', at('cyprus', 2) + 0.1, L(14) - 0.1, { x: 0.1, y: 0.24 });
label('the Senate, Rome', L(14) + 0.2, L(15) - 0.1, { x: 0.1, y: 0.2 });
label('Gaius Popillius Laenas', at('gaius') + 0.1, L(16) - 0.1, { x: 0.1, y: 0.2 });
label('Macedon', at('perseus') + 0.1, L(17) - 0.1, { x: 0.1, y: 0.24 });
label('Delos to Alexandria', L(17) + 0.2, L(18) - 0.1, { x: 0.1, y: 0.24 });
label('Polybius', at('polybius') + 0.1, E(27), { x: 0.1, y: 0.24 });
label('Cyrene', at('cyrene') + 0.1, L(30) - 0.1, { x: 0.1, y: 0.24 });
emph('trap', 'circle', 'beaten', 'hesitated', ['split', 2], 'proud');
sound('wind', 0.2, 0.5); sound('paper', at('letter'), 0.5); sound('tap', at('memphis') + 0.15, 0.5); sound('cloth', at('made') + 0.2, 0.5);
sound('tap', at('pelusium') + 0.15, 0.5); sound('tap', at('peace') + 0.3, 0.4); sound('cloth', L(14) + 0.3, 0.4); sound('cloth', at('sent') + 0.2, 0.5);
sound('whoosh', at('sailed') + 0.2, 0.4); sound('paper', at('handed') + 0.3, 0.6); sound('tap', at('drew') + 0.1, 0.4); sound('tap', at('drew') + 0.7, 0.4);
sound('cloth', at('shake', 2) + 0.1, 0.5); sound('wind', L(26) + 0.2, 0.5); sound('wind', L(31), 0.5);
