// "The Pirates Kept Their Carpenter" (1717: Thomas Davis, Samuel Bellamy and the Whydah; Jameson 1923 docs. 107-114,
// Dow and Edmonds 1923 ch. VIII, National Geographic 2025, Yankee 2022). The vote on a pirate deck, a flash-forward to the storm,
// the capture of the Whydah, the vote again, the route north, the night wreck on the bar off Cape Cod, the dawn beach, the Boston
// jail and court, the empty gallows frame, and the bell under the sand. Davis, Bellamy and Julian are generic figures in plain
// period clothes, never likenesses. No flags with symbols, no readable text (the bell's name is scribble marks). Nobody is hit:
// the musket is never pointed, the drowned are never shown (debris on the sand), the hanging is an empty frame.
const { THREE, at, lineStart, lineEnd, PI, rnd, clamp, smooth, lin, lerp, V, lam, basic, T, box, plane, cyl, ball, prism, group,
  each, set, hills, forest, scatter, person, walk, walkPose, OUTFIT, SKIN, house, ship, rowboat, cannon, crate, barrel, chest,
  rifle, weather, crowd, mapTable, shot, flash, sound, label, emph } = window.LP;

const L = (i) => lineStart(i);
const E = (i) => lineEnd(i);

// ------------------------------------------------------------ anchors
const REFUSED = at('refused'), STORM = at('storm'), THOMAS = at('thomas'), SEIZED = at('seized'), CARP3 = at('carpenter', 3);
const SAMUEL = at('samuel'), PROMISED = at('promised'), GOLD = at('gold'), SAILAWAY = at('sail');
const NO = at('no'), SHOOT = at('shoot'), MAST = at('mast'), WINE = at('wine'), LIGHTNING = at('lightning'), LOST = at('lost');
const DROPPED = at('dropped'), CUT = at('cut'), STRUCK = at('struck'), MAINMAST = at('mainmast'), BELLAMY5 = at('bellamy', 5);
const JOHN = at('john'), PILOT = at('pilot'), SEVEN = at('aground'), CHAINED = at('chained'), KILL = at('kill'), SIX = at('six');
const SAILOR = at('sailor'), PROMISE2 = at('promise', 2), THREAT = at('threat'), FREE2 = at('free', 2), KNEES = at('knelt');
const WRECK = at('wreck'), BELL = at('bell'), RAISED = at('raised'), NAME = at('names'), SHIP8 = at('ship', 8);

// ------------------------------------------------------------ people (plain colours, no badges)
const DAVIS = { shirt: 0xe4d8bc, trousers: 0x5a4632, belt: 0x3a2a1e, hair: 0x7a4e2a, sleeve: 0xe4d8bc };
const BELLAMY = { coat: 0x7a1e22, trousers: 0x2a2420, hat: 'tricorne', hatM: 0x141010, button: 0xc8a040, hair: 0x1a1410, boots: 0x1a1410 };
const JULIAN = { shirt: 0x8a7a5a, trousers: 0x4a3a2a, belt: 0x2a1c12, hair: 0x141010, skin: SKIN.brown };
const PIR = [0xe8dcc0, 0x9a8a6a, 0x6a7a8a, 0xb8a47a, 0x7a5a4a, 0xd8c8a0, 0x8a6a5a, 0x5a6a5a].map((c, i) => ({ ...OUTFIT.pirate, shirt: c, sleeve: c,
  hat: i % 3 === 2 ? 'bandana' : 'tricorne', hatM: i % 3 === 2 ? 0x8a2a24 : 0x1a1410, beard: i % 2 === 0, hair: [0x1a1410, 0x5a3a20, 0x8a6a3a][i % 3],
  skin: [SKIN.light, SKIN.tan, SKIN.light, SKIN.brown][i % 4] }));
const JUDGE = { robe: 0x1a1a1e, trousers: 0x1a1a1e, belt: 0x1a1a1e, hair: 0xe8e4dc, longHair: true };
const SAILOR_O = { shirt: 0x6a7a8a, trousers: 0x3a3a3a, belt: 0x2a1c12, hat: 'cap', hatM: 0x2a3040, hair: 0x5a3a20 };
const DIVER = { shirt: 0x1a1c20, trousers: 0x1a1c20, sleeve: 0x1a1c20, boots: 0x1a1c20, glove: 0x1a1c20, hair: 0x1a1c20 };
const mk = (S, o, y = 0) => { const p = person(o); S.add(p.g); p.g.position.y = y; return p; };
// a carpenter's mallet, an axe, a chain between two hands, a ship's bell (scribble marks for the name, never letters)
const mallet = (h) => { const g = group(h); box(g, 0.04, 0.42, 0.04, lam(0x8a6a44), 0, -0.12, 0.03); box(g, 0.2, 0.12, 0.12, lam(0x6a4a2c), 0, -0.34, 0.03); return g; };
const axe = (h) => { const g = group(h); box(g, 0.05, 0.75, 0.05, lam(0x8a6a44), 0, -0.2, 0.04); box(g, 0.04, 0.16, 0.22, lam(0x9a9a9a), 0, -0.52, 0.14); return g; };
const BRONZE = lam({ color: 0xb08a40, emissive: 0x2a1a06 }), GREEN = lam({ color: 0x6a8a68, emissive: 0x0a140a });
function bell(parent, m, x = 0, y = 0, z = 0) {   // mouth down; about 0.5 tall; origin at the crown
  const g = group(parent, x, y, z); box(g, 0.1, 0.1, 0.06, m, 0, 0.03, 0);
  cyl(g, 0.12, 0.17, 0.12, 10, m, 0, -0.06, 0); cyl(g, 0.17, 0.24, 0.24, 10, m, 0, -0.24, 0); cyl(g, 0.25, 0.27, 0.06, 10, m, 0, -0.39, 0);
  const sc = lam({ color: 0x2e2a20 });   // a band of unreadable marks round the waist
  for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI + 0.2; if (i % 5 === 4) continue; const w = 0.025 + (i * 7 % 3) * 0.012;
    const b = box(g, w, 0.03 + (i % 2) * 0.012, 0.01, sc, Math.sin(a) * 0.205, -0.25 + (i % 3) * 0.008, Math.cos(a) * 0.205); b.rotation.y = a; }
  return g;
}
const chainM = lam({ color: 0x3a3a3c, emissive: 0x0a0a0a });

// ============================================================ the Whydah model: a two-masted ship() with our own mainmast (it falls)
function whydah(parent, { len = 16 } = {}) {
  const s = ship(parent, { masts: 2, len, sails: 0xe8dfc8 }), g = s.g, mastM = lam(0x6a5038), sailM = lam({ color: 0xe8dfc8, emissive: 0x141210 });
  const main = group(g, 0.2, 1.8, 0);
  cyl(main, 0.15, 0.2, 13.5, 6, mastM, 0, 6.75, 0);
  for (const [y, L2] of [[5.8, 6.4], [9.0, 5.0], [11.8, 3.6]]) { box(main, 0.12, 0.12, L2, mastM, 0, y, 0); cyl(main, 0.2, 0.2, L2 * 0.92, 6, sailM, 0.12, y - 0.12, 0, PI / 2); }
  const lamp = box(g, 0.25, 0.3, 0.25, basic(0xffd27a), -len / 2 - 0.3, 3.0, 0);
  return { g, main, lamp };
}

// ============================================================ SET DECK: a pirate deck at sea in daylight (L01, L05, L07, L09-L12, L22 pilot, last shot)
const DY = 1.52;
const DECK = set({ sky: 'day', fog: [40, 170], ground: 'water' });
{ const hullM = lam({ map: T.woodHull });
  const h = new THREE.Mesh(new THREE.BoxGeometry(20, 2.6, 6.2), hullM); h.position.set(0, 0.22, 0); DECK.add(h);
  plane(DECK, 20, 6, lam({ map: T.deck }), 0, DY, 0, -PI / 2, 0, 8, 2.4);
  for (const s of [-1, 1]) { box(DECK, 20, 0.6, 0.16, lam(0x4a3018), 0, DY + 0.3, s * 3.02); for (let x = -9; x <= 9; x += 1.5) box(DECK, 0.12, 0.6, 0.12, lam(0x5e3e22), x, DY + 0.3, s * 2.9); }
  box(DECK, 3, 1.4, 6.2, lam({ map: T.woodHull }), -8.6, DY + 0.7, 0);                    // the raised stern deck
  for (const [x, hh] of [[0, 15], [6.2, 12.5], [-6.0, 11]]) { cyl(DECK, 0.2, 0.27, hh, 7, lam(0x6a5038), x, DY + hh / 2, 0);
    for (const [y, L2] of [[0.45, 7], [0.7, 5.2]]) { box(DECK, 0.14, 0.14, L2, lam(0x6a5038), x, DY + hh * y, 0); cyl(DECK, 0.22, 0.22, L2 * 0.92, 6, lam({ color: 0xe8dfc8, emissive: 0x141210 }), x + 0.14, DY + hh * y - 0.14, 0, PI / 2); } }
  for (const s of [-1, 1]) for (const x of [-4, -1.6]) { const c = cannon(DECK); c.g.position.set(x, DY, s * 2.35); c.g.rotation.y = s > 0 ? PI : 0; }
  for (const [x, z] of [[2.2, -2.2], [2.9, -2.3], [-3.4, 2.2]]) barrel(DECK, x, DY, z);
  crate(DECK, 2.5, DY, 2.2, 0.7); crate(DECK, -2.6, DY, -2.3, 0.6);
  // rope coil at the foot of the mainmast
  for (let i = 0; i < 4; i++) cyl(DECK, 0.42 - i * 0.07, 0.42 - i * 0.07, 0.06, 10, lam(0x8a7448), 0.6, DY + 0.03 + i * 0.06, -0.7, 0, 0, 0, true);
}
// the wheel at the stern deck
const wheel = group(DECK, -7.0, DY + 1.0, 0); wheel.rotation.y = PI / 2;
{ const wm = lam(0x6a4a2c); cyl(wheel, 0.5, 0.5, 0.06, 10, wm, 0, 0, 0, PI / 2); for (let i = 0; i < 4; i++) box(wheel, 0.05, 1.3, 0.05, wm, 0, 0, 0.03, 0, 0, i * PI / 4); box(DECK, 0.3, 1.0, 0.3, wm, -7.0, DY + 0.5, 0); }
// the ship's bell on a small frame (seen from L12 on)
const bellFrame = group(DECK, 4.2, DY, 1.9);
{ const fm = lam(0x5e3e22); for (const s of [-1, 1]) box(bellFrame, 0.12, 1.9, 0.12, fm, s * 0.42, 0.95, 0); box(bellFrame, 1.0, 0.14, 0.16, fm, 0, 1.9, 0); }
const deckBell = bell(bellFrame, BRONZE, 0, 1.8, 0);
const goldChest = chest(DECK, -1.6, DY, -1.4);
const coinsUp = Array.from({ length: 8 }, (_, i) => cyl(DECK, 0.07, 0.07, 0.025, 6, lam({ color: i % 3 ? 0xd8a83a : 0xc8ccd0, emissive: 0x2a2004 }), 0, 0, 0));
const farShip = ship(DECK, { masts: 3, len: 13, sails: 0xe0d6bc }).g;   // the old ship given to the Whydah's captain
const davis = mk(DECK, DAVIS, DY); mallet(davis.hands[1]);
const bel = mk(DECK, BELLAMY, DY);
const crew = PIR.map((o) => mk(DECK, o, DY));
const gunman = crew[3]; const musket = rifle(gunman.hands[1]); musket.rotation.set(-1.2, 0, 0.4);
const julDeck = mk(DECK, JULIAN, DY + 1.4);
// crew stations round Davis (never between the camera and him); each faces the centre
const RING = [[-0.9, 1.6], [-1.4, 0.3], [-0.7, -0.8], [1.9, -0.3], [1.5, -1.3], [2.3, 1.2], [-2.0, 1.7], [0.4, -1.7]];
const DV = [0.45, 0.6], DA = [2.65, 0.9], BA = [1.55, 0.9];
const win = (t, a, b) => t >= a - 0.05 && t < b;
each((t) => {
  const vote1 = t < L(1), face = win(t, L(2), SEIZED), plea = win(t, L(4), L(5)), gold = win(t, GOLD - 0.25, L(7)), ask = win(t, L(8), L(11)), alone = win(t, L(11), L(12));
  const pilot = win(t, PILOT - 0.25, L(22)), memory = win(t, PROMISE2 - 0.2, L(29)), last = t >= SHIP8 - 0.25;
  davis.g.visible = vote1 || face || plea || ask || alone || memory || last;
  let dp = DV, dr = 0.3;
  if (plea || ask || memory) { dp = DA; dr = -PI / 2; }
  if (alone || last) { dp = [3.4, 2.15]; dr = 0.9; }
  davis.g.position.set(dp[0], DY, dp[1]); davis.g.rotation.y = dr;
  if (alone) davis.g.position.x = lerp(3.0, 3.4, smooth(L(11), L(11) + 1.5, t));
  const beg = plea ? smooth(L(4), L(4) + 0.5, t) : 0; davis.arms[0].rotation.set(-1.1 * beg, 0, 0.45 * beg); davis.arms[1].rotation.set(-1.1 * beg, 0, -0.45 * beg); davis.head.rotation.x = 0.25 * beg;
  davis.head.rotation.y = 0;
  if (win(t, SAILAWAY - 0.1, L(9))) { const k = smooth(SAILAWAY - 0.1, SAILAWAY + 0.4, t); davis.g.rotation.y = -PI / 2 + 1.2 * k; davis.arms[0].rotation.set(-1.4 * k, 0, 0); }
  if (vote1) davis.head.rotation.y = 0.35 * Math.sin(lin(0.2, 3, t) * PI * 1.5);
  // Bellamy
  bel.g.visible = plea || win(t, L(7), L(11)) || memory;
  bel.g.position.set(BA[0], DY, BA[1]); bel.g.rotation.y = PI / 2;
  const prom = plea ? smooth(PROMISED - 0.3, PROMISED + 0.3, t) : memory ? 1 : 0; bel.arms[1].rotation.set(-1.6 * prom, 0, 0);
  if (win(t, L(9), L(11))) { const k = smooth(L(9), L(9) + 0.6, t); bel.g.rotation.y = PI / 2 + 0.9 * k; bel.arms[0].rotation.x = -1.3 * smooth(L(9) + 0.2, L(9) + 0.8, t); } else bel.arms[0].rotation.x = 0;
  // the crew: the vote (L01), the answer (L11) and the threat recalled (L29)
  const crowdOn = vote1 || win(t, L(9), L(11)) || win(t, THREAT - 0.2, L(29));
  const c = vote1 ? DV : DA;
  crew.forEach((p, i) => { const [x0, z0] = RING[i], x = x0 + c[0] - DV[0], z = z0 + c[1] - DV[1]; p.g.visible = crowdOn; p.g.position.set(x, DY, z); p.g.rotation.y = Math.atan2(c[0] - x, c[1] - z);
    const up = vote1 ? smooth(-0.3 + i * 0.05, REFUSED + 0.1 + i * 0.05, t) : t >= NO - 0.3 ? smooth(NO - 0.3 + i * 0.04, NO + 0.2 + i * 0.04, t) : 0;
    const shake = up * 0.25 * Math.sin(t * 7 + i * 1.9);
    if (p !== gunman) { p.arms[1].rotation.set(-2.7 * up + shake, 0, 0); p.arms[0].rotation.set(-1.0 * up * (i % 2), 0, 0); }
    else { p.arms[1].rotation.set(-0.9, 0, -0.3); p.arms[0].rotation.set(-0.9, 0, 0.3); }
    p.head.rotation.x = -0.15 * up; });
  // the chest of gold and silver (L07)
  goldChest.g.visible = gold; goldChest.lid.rotation.x = -1.9 * smooth(GOLD - 0.3, GOLD + 0.5, t);
  coinsUp.forEach((cc, i) => { const k = lin(GOLD + 0.1 + i * 0.08, GOLD + 0.9 + i * 0.08, t); cc.visible = gold && k > 0 && k < 1; cc.position.set(-1.6 + (i - 3.5) * 0.06, DY + 0.5 + 0.6 * Math.sin(k * PI), -1.4 + (i % 2) * 0.1); cc.rotation.x = t * 4 + i; });
  // the bell is on deck once Davis is aboard the Whydah
  bellFrame.visible = t >= L(11) - 0.05;
  deckBell.rotation.z = 0.12 * Math.sin(t * 1.6);
  // the old ship sails away (L08-L09)
  farShip.visible = win(t, L(7), L(9)); farShip.position.set(lerp(8, 24, lin(L(7), L(9), t)), 0, -38); farShip.rotation.y = -0.3;
  // Julian at the wheel (pilot, L22)
  julDeck.g.visible = pilot; julDeck.g.position.set(-7.6, DY + 1.4, 0); julDeck.g.rotation.y = PI / 2; julDeck.arms[0].rotation.x = julDeck.arms[1].rotation.x = -1.3;
  wheel.rotation.x = pilot ? 0.3 * Math.sin(t * 0.8) : 0;
});

// ============================================================ SET SEA: the Caribbean, by day (L03-L04, L06, L08, L13)
const SEA = set({ sky: 'day', fog: [40, 190], ground: 'water' });
const isles = group(SEA);   // Caribbean palm islands: hidden for the wine ship off Cape Cod (L13)
{ const isl = cyl(isles, 9, 13, 1.2, 9, lam({ map: T.sand }), -20, -0.3, -60); isl.scale.z = 0.5; forest(isles, scatter(10, -28, -12, -63, -57, [1.4, 2.2]), 'palm');
  const isl2 = cyl(isles, 6, 9, 1.0, 8, lam({ map: T.sand }), 34, -0.3, -80); isl2.scale.z = 0.5; forest(isles, scatter(6, 29, 39, -82, -78, [1.4, 2.0]), 'palm'); }
const merch = ship(SEA, { masts: 2, len: 10, sails: 0xe0d6bc }).g;            // the St. Michael (L03-L04)
const pirA = ship(SEA, { masts: 3, len: 13, sails: 0xd8ccb0 }).g;             // Bellamy's ship
const boat = rowboat(SEA); const boatMen = [DAVIS, PIR[0], PIR[3]].map((o) => mk(boat, o, 0.2));
const chestBox = box(boat, 0.5, 0.3, 0.35, lam({ map: T.plank, color: 0x9a6a3a }), 0, 0.42, 0.9);   // his tool chest
const why = whydah(SEA); const old = ship(SEA, { masts: 3, len: 13, sails: 0xd8ccb0 }).g;
const pink = ship(SEA, { masts: 1, len: 8, sails: 0xe0d6bc }).g; for (let i = 0; i < 6; i++) barrel(pink, -2.6 + i * 0.8, 1.81, (i % 2) * 0.6 - 0.3, 0.9);
each((t) => {
  const capt = t >= SEIZED - 0.3 && t < L(4), chase = t >= L(5) - 0.05 && t < L(6), give = t >= L(7) - 0.05 && t < L(8), wine = t >= WINE - 0.3 && t < L(13);
  merch.visible = capt; merch.position.set(0, 0.05 * Math.sin(t), 0); merch.rotation.y = 0.15;
  pirA.visible = capt || chase || give;
  if (capt) { pirA.position.set(1, 0.05 * Math.sin(t + 1), -9); pirA.rotation.y = 0.1; }
  boat.visible = t >= L(3) - 0.05 && t < L(4); { const k = smooth(L(3), E(3) + 0.3, t); boat.position.set(lerp(1.5, 2.2, k), 0.05, lerp(-2.6, -7.0, k)); boat.rotation.y = PI + 0.1; }
  boatMen.forEach((p, i) => { p.g.position.set(0, 0.15, [-1.0, -0.1, 0.9][i]); p.g.rotation.y = PI; for (const l of p.legs) l.rotation.x = -1.4; p.g.position.y = -0.2;
    if (i) { const r = Math.sin(t * 4 + i); p.arms[0].rotation.x = p.arms[1].rotation.x = -1.2 + 0.5 * r; } });
  why.g.visible = chase || give || wine; old.visible = give;
  if (chase) { const k = lin(L(5), E(5), t); why.g.position.set(lerp(4, 9, k), 0, -14); why.g.rotation.y = 0.05; pirA.position.set(lerp(-14, -6, k), 0, -10); pirA.rotation.y = 0.05; }
  if (give) { why.g.position.set(-6, 0, -16); why.g.rotation.y = 0.3; pirA.position.set(-16, 0, -22); pirA.rotation.y = 0.3; const k = lin(L(7), E(7) + 0.5, t); old.position.set(lerp(6, 16, k), 0, lerp(-6, -14, k)); old.rotation.y = 0.6; }
  if (wine) { why.g.position.set(-3, 0, -14); why.g.rotation.y = -0.1; }
  isles.visible = t < L(12); pink.visible = wine; pink.position.set(4, 0.05 * Math.sin(t * 1.2), -5); pink.rotation.y = -0.15;
  if (why.g.visible) { why.g.position.y = 0.06 * Math.sin(t * 1.1); }
});

// ============================================================ SET MAP: the route from the Caribbean to Cape Cod (L07, L13, L24)
const M = mapTable({ w: 6.4, h: 10.4 });
const P = (lon, lat) => [(lon + 71) * 0.27, (30 - lat) * 0.4];
const PP = (a) => a.map(([lo, la]) => P(lo, la));
M.land(PP([[-92, 44], [-71, 44], [-70, 43.6], [-70.6, 42.6], [-71, 42.3], [-70.6, 41.95], [-70.05, 41.62], [-69.93, 41.7], [-69.95, 42.0], [-70.2, 42.08], [-70.1, 41.92], [-70.5, 41.78],
  [-70.9, 41.5], [-71.4, 41.4], [-72.5, 41.2], [-74, 40.6], [-74.0, 39.5], [-75.0, 38.8], [-75.8, 37.6], [-76.0, 37.0], [-75.5, 35.3], [-77, 34.5], [-79, 33.2], [-81, 31.5], [-81.3, 30],
  [-80.1, 26.8], [-80.4, 25.2], [-81.5, 25.4], [-82.6, 27.5], [-83, 29], [-84, 30], [-86, 30.4], [-92, 30]]));
M.land(PP([[-84.9, 21.9], [-82, 23.1], [-80, 23.1], [-77.5, 21.8], [-75.5, 20.7], [-74.2, 20.2], [-77.7, 19.9], [-78.5, 21.0], [-81, 21.8], [-83, 21.8]]));
M.land(PP([[-74.4, 19.8], [-72.8, 19.9], [-70, 19.7], [-68.4, 18.6], [-70, 18.2], [-71.6, 17.6], [-74.4, 18.4]]));
M.land(PP([[-78.3, 18.4], [-77, 18.5], [-76.2, 18.0], [-77, 17.8], [-78.2, 18.1]]));
M.land(PP([[-67.2, 18.5], [-65.6, 18.4], [-65.6, 18.0], [-67.2, 18.0]]));
for (const [lo, la, r] of [[-75.1, 23.2, 0.09], [-77.8, 24.6, 0.12], [-76.5, 25.2, 0.1], [-73.9, 22.4, 0.08], [-78.3, 26.6, 0.12], [-63.2, 17.7, 0.05]]) {
  const [x, z] = P(lo, la); M.land(Array.from({ length: 6 }, (_, i) => [x + Math.cos(i / 6 * 2 * PI) * r, z + Math.sin(i / 6 * 2 * PI) * r * 0.7])); }
const routeA = M.line(PP([[-63.2, 17.8], [-68, 19.2], [-73.8, 20.2]]), { t0: -1, color: 0xffffff });                     // earlier: from Saba to the Windward Passage
const pinW = M.pin(...P(-73.8, 20.3), { t0: at('whydah') - 0.1, color: 0xd23a2e });
const slaveRoute = M.line(PP([[-77, 18.0], [-75.5, 19.2], [-73.6, 20.6], [-71, 23], [-67.5, 26]]), { t0: L(6) + 0.1, t1: L(6) + 1.6, color: 0xc8b07a, arrow: true });
const north = M.line(PP([[-73.8, 20.3], [-75, 23.2], [-74.2, 30], [-74.6, 36.8], [-71.5, 40], [-69.6, 41.4]]), { t0: L(12), t1: WINE - 0.1, color: 0xffffff, arrow: true });
const pinCC = M.pin(...P(-69.5, 41.25), { t0: WINE - 0.3, color: 0xe8c040 });
const pinWreck = M.pin(...P(-69.93, 41.93), { t0: L(23) - 0.05, color: 0xd23a2e, s: 0.6 });
const pinPink = M.pin(...P(-69.92, 41.76), { t0: SEVEN - 0.6, color: 0xe8c040, s: 0.6 });
each((t) => { const tail = t >= L(12) - 0.05; routeA.mat.color.set(tail ? 0xd8d0c0 : 0xffffff); slaveRoute.mat.visible = t < L(12); });

// ============================================================ SET NIGHT: the night of 26 April off Cape Cod (L02, L14-L18)
const NIGHT = set({ sky: 'night', fog: [14, 80], ground: 'water', light: 1.9 });
const hemi = []; NIGHT.traverse((o) => { if (o.isLight) hemi.push([o, o.intensity]); });
const W2 = whydah(NIGHT);
const others = [0, 1, 2].map((i) => { const s = ship(NIGHT, { masts: i === 0 ? 2 : 1, len: i === 0 ? 10 : 8, sails: 0xc8c0b0 }).g; const lp = box(s, 0.25, 0.3, 0.25, basic(0xffd27a), -5, 3, 0); return { s, lp }; });
// the shore: a sand bar with breakers, the beach and the dunes beyond (to +x)
const SANDM = lam({ map: T.sand, color: 0xb0a080 });
box(NIGHT, 40, 1.2, 200, SANDM, 62, -0.2, 0); for (let i = 0; i < 9; i++) { const d = cyl(NIGHT, 0.5, 6 + rnd() * 4, 4 + rnd() * 3, 6, SANDM, 52 + rnd() * 10, 1.5, -60 + i * 15); d.scale.x = 0.6; }
const surfM = basic({ color: 0xe8eef2 });
const surf = Array.from({ length: 70 }, (_, i) => ({ m: box(NIGHT, 1.2 + rnd() * 2, 0.35, 0.8 + rnd(), surfM), x: i < 40 ? 24 + rnd() * 3 : 38 + rnd() * 3, z: -40 + rnd() * 80, ph: rnd() * 6 }));
weather(NIGHT, { kind: 'rain', x: 6, z: 0, w: 30, d: 26, h: 12, n: 260, t0: -1, t1: L(3) });
weather(NIGHT, { kind: 'rain', x: 10, z: 0, w: 34, d: 30, h: 12, n: 260, t0: L(13) - 0.1, t1: E(17) + 0.5 });
const anchorRope = box(NIGHT, 0.07, 1, 0.07, lam(0x5a4a34), 0, 0, 0), anc = group(NIGHT);
{ const am = lam(0x2a2826); box(anc, 0.12, 1.0, 0.12, am, 0, 0, 0); box(anc, 0.9, 0.12, 0.12, am, 0, -0.45, 0); for (const s of [-1, 1]) box(anc, 0.12, 0.34, 0.12, am, s * 0.42, -0.32, 0); }
const axeman = mk(NIGHT, PIR[1]); axe(axeman.hands[1]);
const bowMen = [PIR[4], PIR[6]].map((o) => mk(NIGHT, o));
const BOLTS = [STORM - 0.05, LIGHTNING + 0.05, LIGHTNING + 0.9, STRUCK + 0.02, MAINMAST + 0.4];
each((t) => {
  // lightning: the whole set brightens for a moment
  let b = 0; for (const c of BOLTS) b = Math.max(b, 1 - Math.abs(t - c) / 0.18); hemi.forEach(([o, i0]) => { o.intensity = i0 * (1 + 1.6 * clamp(b, 0, 1)); });
  const flashFwd = t < L(3);
  // the Whydah: sails in, finds breakers, anchors, cuts, strikes, heels, loses the mainmast
  let x = -8, heel = 0, pitch = 0;
  if (flashFwd) { x = 2; heel = 0.12 + 0.2 * smooth(STORM - 0.4, STORM + 0.8, t); pitch = 0.08 * Math.sin(t * 2.2); }
  else { x = t < DROPPED ? lerp(-12, 9, smooth(L(13), DROPPED, t)) : t < CUT + 0.4 ? lerp(9, 9.3, lin(DROPPED, CUT + 0.4, t)) : lerp(9.3, 16, lin(CUT + 0.4, STRUCK, t));
    heel = 0.05 * Math.sin(t * 1.3) + 0.24 * smooth(STRUCK, STRUCK + 0.5, t); pitch = t < STRUCK ? 0.07 * Math.sin(t * 1.9) : -0.06 * smooth(STRUCK, STRUCK + 0.3, t); }
  W2.g.position.set(x, t >= STRUCK && !flashFwd ? -0.35 : 0.05 * Math.sin(t * 1.4), 0); W2.g.rotation.set(heel, 0, pitch); W2.g.updateMatrixWorld(true);
  const fall = flashFwd ? 0 : smooth(MAINMAST + 0.2, E(17) - 0.2, t);
  W2.main.rotation.x = fall * 1.35; W2.main.visible = !(t >= L(18));
  W2.lamp.visible = true;
  // the other three ships: their stern lights drift off into the rain from "lost"
  others.forEach(({ s, lp }, i) => { const away = smooth(LOST - 0.2 + i * 0.3, LOST + 1.5 + i * 0.3, t); s.visible = t >= L(13) - 0.05 && t < L(14) && away < 0.98;
    s.position.set(-14 + i * 6 - away * 18, 0.05 * Math.sin(t + i), [-12, 10, -22][i] * (1 + away)); lp.visible = away < 0.8; });
  surf.forEach((f) => { const k = (t * 0.4 + f.ph) % 1; f.m.position.set(f.x - k * 2.5, 0.08 + 0.06 * Math.sin(t * 3 + f.ph), f.z); f.m.scale.x = 0.6 + 0.8 * Math.sin(k * PI); });
  // the anchor: drops from the bow on "dropped", the cable is cut on "cut"
  const bow = W2.g.localToWorld(V(9.6, 2.2, 0.4)), drop = smooth(DROPPED - 0.1, DROPPED + 0.8, t), cut = t >= CUT + 0.15;
  const ropeOn = t >= DROPPED - 0.2 && t < L(16) && !flashFwd;
  const len = cut ? 0.5 : lerp(0.3, 3.2, drop); anchorRope.visible = ropeOn; anchorRope.scale.y = len; anchorRope.position.set(bow.x + 0.2, bow.y - len / 2, bow.z);
  anc.visible = ropeOn && !cut; anc.position.set(bow.x + 0.2, bow.y - len - 0.3, bow.z);
  const ax = W2.g.localToWorld(V(8.6, 1.81, 0.9)); axeman.g.position.copy(ax); axeman.g.rotation.set(0, PI / 2 + 0.6, 0); axeman.g.visible = ropeOn;
  axeman.arms[1].rotation.x = -2.6 + 2.2 * smooth(CUT - 0.05, CUT + 0.2, t) * (t < CUT + 0.6 ? 1 : 0.6);
  bowMen.forEach((p, i) => { p.g.position.copy(W2.g.localToWorld(V(5.6 + i * 1.3, 1.81, -0.8 + i * 0.5))); p.g.rotation.set(0, PI / 2 + (i ? -0.3 : 0.2), 0); p.g.visible = !flashFwd && t < L(15);
    p.arms[0].rotation.x = p.arms[1].rotation.x = t >= L(14) ? -1.6 : -0.3; });
});

// ============================================================ SET BEACH: the outer beach at dawn (L19-L24) and the boat of 1984 (L33)
const BEACH = set({ sky: 'dusk', fog: [30, 150], ground: 'sand' });
plane(BEACH, 600, 300, lam({ map: (() => { const t2 = T.water.clone(); t2.needsUpdate = true; return t2; })(), color: 0xa8b4bc }), 0, 0.05, -153, -PI / 2, 0, 150, 75, 30, 20);
for (let i = 0; i < 16; i++) { const d = cyl(BEACH, 0.6, 7 + rnd() * 5, 3 + rnd() * 3, 6, lam({ map: T.sand, color: 0xd8c8a0 }), -110 + i * 20 + rnd() * 6, 1, 26 + rnd() * 6); d.scale.z = 0.5; }
forest(BEACH, scatter(20, -120, 220, 34, 44, [1.0, 1.8]), 'fir', 0x4a5a3a);
const foam = Array.from({ length: 60 }, () => ({ m: box(BEACH, 2 + rnd() * 3, 0.08, 0.4, basic(0xeef2f2)), x: -70 + rnd() * 160, ph: rnd() }));
const plankM = lam({ map: T.plank, color: 0xa07a52 });
for (let i = 0; i < 46; i++) { const x = -60 + rnd() * 120, z = -1.5 + rnd() * 6; if (Math.abs(x) < 2.5 && z < 3) continue;
  if (i % 5 === 0) barrel(BEACH, x, 0, z).rotation.set(PI / 2, rnd() * PI, 0);
  else box(BEACH, 0.3 + rnd() * 0.4, 0.1, 1.2 + rnd() * 2.2, plankM, x, 0.06, z, 0, rnd() * PI, 0.1 * rnd()); }
cyl(BEACH, 0.2, 0.26, 9, 7, lam(0x6a5038), 6, 0.25, 1.2, 0, 0.3, PI / 2);   // a broken spar
{ const ribs = group(BEACH, -9, 0, -0.5, 0.4); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) box(ribs, 0.2, 1.6, 0.25, lam(0x4e3420), s * 1.0, 0.6, i * 0.7 - 1.7, 0, 0, s * 0.35); }
// generic debris where the surf runs out (no one's belongings: none are recorded)
box(BEACH, 0.35, 0.1, 1.9, plankM, 0.5, 0.06, 1.0, 0, 0.7, 0.05); for (let i = 0; i < 4; i++) cyl(BEACH, 0.3 - i * 0.05, 0.3 - i * 0.05, 0.05, 10, lam(0x8a7448), 1.2, 0.03 + i * 0.05, 1.5, 0, 0, 0, true);
const julB = mk(BEACH, JULIAN), davB = mk(BEACH, DAVIS);
// the wine ship aground far to the south (x +200), with its seven pirates
const pinkB = ship(BEACH, { masts: 1, len: 8, sails: false }).g; pinkB.position.set(200, -0.3, -1.5); pinkB.rotation.set(0.25, 0.4, 0);
for (let i = 0; i < 4; i++) barrel(BEACH, 196 + i * 1.6, 0, 1.5 + (i % 2));
const seven = PIR.slice(0, 7).map((o) => mk(BEACH, o));
// the 1984 boat offshore
const modern = group(BEACH, 4, 0, -36); { box(modern, 7, 1.1, 2.4, lam(0xf0f0ec), 0, 0.5, 0); const bw = cyl(modern, 0.01, 1.7, 2.2, 4, lam(0xf0f0ec), 4.4, 0.5, 0, 0, PI / 4, -PI / 2); bw.scale.set(1, 1, 0.7);
  box(modern, 2.4, 1.3, 2.0, lam(0xd8dcdc), -0.8, 1.7, 0); box(modern, 2.2, 0.5, 2.05, lam(0x3a4a5a), -0.8, 2.0, 0); box(modern, 7.2, 0.18, 2.5, lam(0x2a5a8a), 0, 0.9, 0); }
each((t) => {
  foam.forEach((f) => { const k = (t * 0.18 + f.ph) % 1; f.m.position.set(f.x, 0.07, lerp(-6, -1.0, k)); f.m.scale.x = 0.4 + 0.8 * Math.sin(k * PI); });
  julB.g.visible = t >= L(20) - 0.05 && t < L(23); davB.g.visible = t >= L(20) - 0.05 && t < L(23);
  julB.g.position.set(-3.8, 0, 1.2); julB.g.rotation.y = -0.4 + 0.25 * smooth(JOHN, JOHN + 1.2, t);
  davB.g.position.set(2.6, 0, 0.9); davB.g.rotation.y = 0.5;
  const rise = smooth(L(20), L(20) + 1.6, t); for (const p of [julB, davB]) { p.g.position.y = -0.5 * (1 - rise); p.g.rotation.x = 0.5 * (1 - rise); }
  davB.head.rotation.x = t >= L(22) ? -0.08 : 0;
  seven.forEach((p, i) => { p.g.visible = t >= L(23) - 0.05 && t < L(24); walk(p, [197 + i * 0.8, -0.5 + (i % 3) * 0.7], [195 + i * 1.2, 6 + (i % 3) * 0.8], L(23), E(23) + 0.2, t + i * 0.05); });
  modern.visible = t >= L(32) - 0.05; modern.position.y = 0.06 * Math.sin(t * 1.3);
});

// ============================================================ SET JAIL: the Boston jail (L25-L26)
const JAIL = set({ sky: false, bg: 0x0c0a0a, fog: [8, 26], ground: false, light: 0.75 });
plane(JAIL, 20, 14, lam({ map: T.stone, color: 0x6a645a }), 0, 0, 0, -PI / 2, 0, 8, 6);
box(JAIL, 20, 6, 0.4, lam({ map: T.stone, color: 0x8a8476 }), 0, 3, -3); box(JAIL, 0.4, 6, 12, lam({ map: T.stone, color: 0x7a7468 }), -8, 3, 3); box(JAIL, 0.4, 6, 12, lam({ map: T.stone, color: 0x7a7468 }), 8, 3, 3);
box(JAIL, 1.2, 0.9, 0.1, lam({ color: 0xc8d8e8, emissive: 0x8a9aaa }), 1.5, 3.8, -2.78); for (const o of [-0.35, 0, 0.35]) box(JAIL, 0.07, 0.9, 0.14, lam(0x1a1a1a), 1.5 + o, 3.8, -2.74);
const beam = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.02, 4.4), basic({ color: 0xc8d8e8, transparent: true, opacity: 0.08, depthWrite: false })); beam.position.set(1.5, 1.9, -0.9); beam.rotation.x = -0.75; JAIL.add(beam);
box(JAIL, 12, 0.45, 0.8, lam({ map: T.plank, color: 0x6a5a48 }), -1, 0.22, -2.3);
const jailed = PIR.slice(0, 7).map((o, i) => { const p = mk(JAIL, o, -0.36); p.g.position.set(-6.4 + i * 1.25, -0.36, -2.25); for (const l of p.legs) l.rotation.x = -1.45; p.arms[0].rotation.x = p.arms[1].rotation.x = -0.55;
  box(p.g, 0.5, 0.05, 0.05, chainM, 0, 1.0, 0.45); box(JAIL, 0.05, 0.05, 0.9, chainM, -6.4 + i * 1.25, 0.95, -2.6); return p; });
const davJ = mk(JAIL, DAVIS, -0.36); davJ.g.position.set(2.7, -0.36, -2.25); for (const l of davJ.legs) l.rotation.x = -1.45; davJ.arms[0].rotation.x = davJ.arms[1].rotation.x = -0.55;
box(davJ.g, 0.5, 0.05, 0.05, chainM, 0, 1.0, 0.45); box(JAIL, 0.05, 0.05, 0.9, chainM, 2.7, 0.95, -2.6);
each((t) => {
  const look = smooth(KILL - 0.6, KILL + 0.2, t); davJ.head.rotation.y = 0.6 * smooth(L(25) + 0.3, L(25) + 1.2, t) - 0.2 * look; davJ.head.rotation.x = 0.15;
  jailed.forEach((p, i) => { p.head.rotation.y = -0.9 * smooth(KILL - 0.3 + i * 0.05, KILL + 0.3 + i * 0.05, t); p.head.rotation.x = 0.1; });
});

// ============================================================ SET COURT: the court room in Boston (L27-L31)
const COURT = set({ sky: false, bg: 0x1a120c, fog: [12, 40], ground: false, light: 1.05 });
plane(COURT, 24, 20, lam({ map: T.plank, color: 0x8a6a48 }), 0, 0, 2, -PI / 2, 0, 8, 7);
box(COURT, 24, 8, 0.3, lam({ map: T.plaster, color: 0xd8ccb0 }), 0, 4, -6); box(COURT, 0.3, 8, 16, lam({ map: T.plaster, color: 0xc8bca0 }), -9, 4, 2); box(COURT, 0.3, 8, 16, lam({ map: T.plaster, color: 0xc8bca0 }), 9, 4, 2);
for (const x of [-6, 6]) box(COURT, 1.6, 2.6, 0.1, lam({ color: 0xfff0c8, emissive: 0x6a5a38 }), x, 4.6, -5.82);
box(COURT, 8, 1.6, 1.4, lam({ map: T.plank, color: 0x5a3a22 }), 0, 0.8, -4.2); box(COURT, 8.4, 0.12, 1.6, lam(0x4a2e1a), 0, 1.66, -4.2);   // the bench
const judges = [-2.4, 0, 2.4].map((x) => { const p = mk(COURT, JUDGE, 0.55); p.g.position.set(x, 0.55, -5.0); return p; });
const dock = group(COURT, 0, 0, 2.8); { const dm = lam({ map: T.plank, color: 0x6a4a2c }); box(dock, 4.2, 1.1, 0.12, dm, 0, 0.55, -0.9); for (const s of [-1, 1]) box(dock, 0.12, 1.1, 1.8, dm, s * 2.1, 0.55, 0); }
const dockMen = PIR.slice(0, 7).map((o) => mk(COURT, o));
const DOCKP = [[-1.4, 2.4], [0, 2.4], [1.4, 2.4], [-1.6, 3.3], [-0.55, 3.3], [0.55, 3.3], [1.6, 3.3]];
const davC = mk(COURT, DAVIS); const witness = mk(COURT, SAILOR_O);
const wbox = group(COURT, 5.2, 0, -0.6); box(wbox, 1.4, 1.0, 0.1, lam({ map: T.plank, color: 0x6a4a2c }), 0, 0.5, 0.6); box(wbox, 0.1, 1.0, 1.2, lam({ map: T.plank, color: 0x6a4a2c }), -0.7, 0.5, 0);
crowd(COURT, { shirt: 0x6a5a4a, trousers: 0x4a3a2a, hat: 'tricorne', hatM: 0x2a2018 }, { rows: 3, cols: 5, x: -6.2, z: 2.5, dx: 0.8, dz: 1.0, face: PI / 2 + 0.3, t0: -1 });
const davChain = box(davC.g, 0.5, 0.05, 0.05, chainM, 0, 1.0, 0.45);
each((t) => {
  const six = t < L(27), kneel = smooth(KNEES - 0.5, KNEES + 0.3, t);
  dockMen.forEach((p, i) => { p.g.visible = six; p.g.position.set(DOCKP[i][0], 0, DOCKP[i][1]); p.g.rotation.y = PI; p.head.rotation.x = 0.2 * smooth(SIX - 0.2, SIX + 0.5, t); });
  davC.g.visible = !six; davC.g.position.set(0, -0.62 * kneel, 2.6); davC.g.rotation.y = PI;
  for (const l of davC.legs) l.rotation.x = 1.35 * kneel;
  const ch = t < FREE2 + 0.1; davChain.visible = ch; davC.arms[0].rotation.set(ch ? -0.55 : -0.9 * kneel, 0, kneel * 0.3); davC.arms[1].rotation.set(ch ? -0.55 : -0.9 * kneel, 0, -kneel * 0.3);
  davC.head.rotation.x = 0.25 * kneel - 0.1;
  const judgeUp = smooth(SIX - 0.3, SIX + 0.2, t) * (t < L(27) ? 1 : 0) + smooth(FREE2 - 0.4, FREE2 + 0.1, t) * (t < KNEES ? 1 : 0);
  judges.forEach((p, i) => { p.g.rotation.y = 0; p.arms[1].rotation.x = i === 1 ? -1.5 * judgeUp : -0.4; p.head.rotation.x = 0.15; });
  witness.g.visible = t >= L(28) - 0.05 && t < L(29); witness.g.position.set(5.2, 0, -0.4); witness.g.rotation.y = -PI / 2 - 0.5;
  witness.arms[1].rotation.set(-1.5 * smooth(SAILOR + 0.4, SAILOR + 1.0, t), 0, 0);
});

// ============================================================ SET QUAY: Boston waterfront, November (L32): an empty gallows frame
const QUAY = set({ sky: 'grey', fog: [20, 110], ground: 'dirt' });
plane(QUAY, 400, 200, lam({ map: (() => { const t2 = T.water.clone(); t2.needsUpdate = true; return t2; })(), color: 0x8a9aa4 }), 0, 0.04, -106, -PI / 2, 0, 100, 50, 20, 10);
for (let i = 0; i < 12; i++) house(QUAY, -30 + i * 5.2, 14 + (i % 2) * 2, { w: 4, d: 3.4, h: 3 + (i % 3), wall: i % 3 ? 'plank' : 'plaster', roof: 0x4a3a30, ry: PI });
hills(QUAY, { z: -90, colors: [0x6a7468, 0x76806e] });
{ const gm = lam(0x3a2a1e); box(QUAY, 4.2, 0.5, 2.2, lam({ map: T.plank, color: 0x7a5a3a }), 0, 0.25, -2); for (const s of [-1, 1]) box(QUAY, 0.3, 4.2, 0.3, gm, s * 1.7, 2.6, -2); box(QUAY, 4.0, 0.3, 0.3, gm, 0, 4.7, -2); }
crowd(QUAY, { shirt: 0x5a4a3a, trousers: 0x3a3028, hat: 'tricorne', hatM: 0x1e1a16 }, { rows: 2, cols: 9, x: 0, z: 6, dx: 0.9, dz: 0.9, face: PI, t0: -1 });

// ============================================================ SET DEEP: the wreck under the sand off Cape Cod (L33-L34)
const DEEP = set({ sky: false, bg: 0x1c4a5a, fog: [3, 24], ground: 'sand', light: 0.85 });
plane(DEEP, 200, 200, lam({ map: (() => { const t2 = T.water.clone(); t2.needsUpdate = true; return t2; })(), color: 0x6ab0c0, side: THREE.DoubleSide, emissive: 0x1a4a5a }), 0, 10, 0, PI / 2, 0, 50, 50);
// broken timbers lying flat, mostly buried and scattered (L19: the ship broke to pieces)
for (let i = 0; i < 16; i++) box(DEEP, 0.28, 0.14, 1.0 + rnd() * 1.2, lam(0x3e3424), -3.5 + rnd() * 6, 0.04, -6 + rnd() * 6, 0, rnd() * PI, 0.1 * (rnd() - 0.5));
box(DEEP, 0.4, 0.16, 6, lam(0x3e3424), 0.3, 0.05, -3.4, 0, 0.2, 0);
{ const c = cyl(DEEP, 0.18, 0.26, 2.2, 8, lam(0x4a4a40), -2.4, 0.15, 0.6, PI / 2 - 0.1, 0.5, 0); c.rotation.order = 'YXZ'; }
for (let i = 0; i < 30; i++) ball(DEEP, 0.15 + rnd() * 0.3, lam(0x8a7a5a), -10 + rnd() * 20, 0, -12 + rnd() * 16);
const deepBell = group(DEEP, 1.6, 0, 1.6); const dBell = bell(deepBell, GREEN, 0, 0, 0); deepBell.rotation.set(0, 0.3, 1.25);
const diver = mk(DEEP, DIVER); box(diver.g, 0.3, 0.6, 0.22, lam(0xd8c040), 0, 1.25, -0.27); box(diver.head, 0.27, 0.12, 0.05, lam({ color: 0x8ab8c8, emissive: 0x2a4a5a }), 0, 0.03, 0.145);
for (const l of diver.legs) box(l, 0.2, 0.04, 0.4, lam(0x1a1c20), 0, -0.85, 0.2);
const bubbles = Array.from({ length: 24 }, () => ({ m: ball(DEEP, 0.05 + rnd() * 0.05, basic(0xd8f0f4)), ph: rnd(), dx: (rnd() - 0.5) * 0.6 }));
const motes = Array.from({ length: 40 }, () => ({ m: box(DEEP, 0.04, 0.04, 0.04, basic(0xa8d0d8)), x: -6 + rnd() * 12, y: 0.5 + rnd() * 5, z: -6 + rnd() * 10, ph: rnd() * 6 }));
each((t) => {
  const lift = 0, fan = t < L(33); diver.g.visible = fan;
  diver.g.rotation.set(PI / 2 - 0.25, fan ? 0.4 : 0.7, 0);
  diver.g.position.set(fan ? lerp(-3.2, -1.2, smooth(L(32), WRECK, t)) : 0.55, fan ? 1.25 : 0.75 + 0.6 * lift, fan ? -1.4 : 0.35);
  diver.arms[0].rotation.x = fan ? -1.6 + 0.6 * Math.sin(t * 4) : -2.4; diver.arms[1].rotation.x = fan ? -1.6 - 0.6 * Math.sin(t * 4) : -2.4;
  diver.legs.forEach((l, i) => { l.rotation.x = 0.3 * Math.sin(t * 3 + i * PI); });
  deepBell.position.y = 0.12 + 0.9 * lift; deepBell.rotation.z = lerp(1.25, 0.15, lift);
  const head = diver.head.getWorldPosition(V(0, 0, 0));
  bubbles.forEach((b) => { const k = (t * 0.35 + b.ph) % 1; b.m.visible = fan; b.m.position.set(head.x + b.dx * k, head.y + k * 6, head.z); });
  motes.forEach((m) => m.m.position.set(m.x + 0.2 * Math.sin(t * 0.5 + m.ph), m.y + 0.1 * Math.sin(t * 0.7 + m.ph), m.z));
});

// ============================================================ shots (cut on the key noun; no two neighbours share a framing)
const D = (x, y, z) => [x, DY + y, z];
shot(0, DECK, [D(1.4, 2.1, 5.0), D(0.2, 1.3, 0.6)], [D(1.25, 2.05, 4.5), D(0.2, 1.35, 0.6)]);                                       // L01 the vote at the mast
shot(L(1), NIGHT, [[-6, 2.2, 20], [2, 4, 0]], [[-4, 2.6, 17], [2, 4.5, 0]]);                                                         // L02 flash-forward: the storm
shot(THOMAS - 0.15, DECK, [D(0.85, 1.72, 2.05), D(0.45, 1.62, 0.6)], [D(0.78, 1.72, 1.8), D(0.45, 1.64, 0.6)], { ease: 'out' });           // L03 Davis's face
shot(SEIZED - 0.25, SEA, [[24, 7, 22], [0, 2, -4]], [[22, 6.6, 20], [0, 2, -4]]);                                                // the pirate ship alongside, Caribbean
shot(L(3), SEA, [[9, 3.2, -3.5], [2, 0.8, -4.5]], [[8.5, 3.0, -4.5], [2.1, 0.8, -6]]);                                             // L04 the rowboat takes him across
shot(CARP3 - 0.1, SEA, [[3.0, 1.75, -4.4], [2.05, 1.4, -6.0]], [[2.95, 1.7, -4.6], [2.1, 1.42, -6.2]]);                                     // his tool chest
shot(L(4), DECK, [D(2.9, 1.8, 5.4), D(2.1, 1.2, 0.9)], [D(2.8, 1.75, 4.9), D(2.1, 1.2, 0.9)]);                                     // L05 he begs before Bellamy
shot(PROMISED - 0.15, DECK, [D(2.45, 1.75, 2.2), D(1.55, 1.62, 0.9)], [D(2.38, 1.75, 2.0), D(1.55, 1.64, 0.9)], { ease: 'out' });    // Bellamy promises
shot(L(5), SEA, [[-2, 7, 16], [0, 3, -12]], [[1, 6.4, 14], [2, 3, -12]]);                                                        // L06 the chase, 1717
shot(L(6), M.set, [[-1.2, 6.2, 4.6], [-1.3, 0, 3.8]], [[-1.1, 5.6, 4.4], [-1.2, 0, 3.6]], { up: 'map' });                            // L07 Jamaica to London
shot(GOLD - 0.2, DECK, [D(-0.6, 0.9, -0.2), D(-1.6, 0.25, -1.4)], [D(-0.7, 0.8, -0.4), D(-1.6, 0.3, -1.4)]);                            // gold and silver
shot(L(7), SEA, [[-4, 4, 14], [5, 2.5, -10]], [[-3, 3.8, 13], [7, 2.5, -10]]);                                                   // L08 the old ship sails off
shot(L(8), DECK, [D(1.4, 1.85, 5.4), D(2.1, 1.35, 0.9)], [D(1.5, 1.8, 4.8), D(2.1, 1.37, 0.9)]);                                 // L09 Davis reminds Bellamy
shot(SAILAWAY - 0.15, DECK, [D(2.0, 2.0, 2.4), D(16, 1.0, -38)], [D(2.1, 2.0, 2.2), D(18, 1.0, -38)]);                              // over his shoulder: the old ship
shot(L(9), DECK, [D(4.4, 1.55, 3.6), D(1.4, 1.5, 0.9)], [D(4.0, 1.55, 3.2), D(1.4, 1.52, 0.9)]);                                     // L10 Bellamy turns to the crew
shot(NO - 0.15, DECK, [D(-2.4, 3.4, 5.4), D(2.7, 1.0, 0.8)], [D(-1.8, 3.2, 4.8), D(2.7, 1.0, 0.8)]);                                  // L11 the crew roars no
shot(SHOOT - 0.15, DECK, [D(3.55, 1.75, 1.25), D(4.35, 1.35, 0.0)], [D(3.6, 1.72, 1.1), D(4.35, 1.38, 0.0)]);                              // the musket, held, never pointed
shot(MAST - 0.25, DECK, [D(-1.0, 0.5, -1.5), D(0.1, 4.5, 0)], [D(-0.9, 0.55, -1.4), D(0.1, 6.0, 0)]);                                          // the mast
shot(L(11), DECK, [D(6.0, 2.2, 5.0), D(3.7, 1.4, 2.0)], [D(5.4, 2.15, 4.4), D(3.7, 1.42, 2.0)]);                                        // L12 alone by the Whydah's bell
shot(L(12), M.set, [[0.2, 10.5, 1.2], [0.2, 0, 0.4]], [[0.4, 8.8, -0.6], [0.4, 0, -1.2]], { up: 'map' });                              // L13 north to Cape Cod
shot(WINE - 0.3, SEA, [[10, 3.6, 4], [4, 1.6, -5]], [[9, 3.4, 3], [3, 1.6, -6]]);                                                  // the wine ship
shot(L(13), NIGHT, [[-24, 9, 26], [-6, 1, -2]], [[-21, 8, 23], [-6, 1, -2]]);                                                     // L14 night: four lights
shot(LOST - 0.2, NIGHT, [[-12, 3.2, 9], [-14, 2, -14]], [[-11, 3.0, 8], [-18, 2, -18]]);                                             // the lights vanish
shot(L(14), NIGHT, [[-14, 7, 7], [26, 0.5, -1]], [[-12, 6.6, 6.4], [26, 0.5, -1]]);                                                    // L15 breakers ahead, from the deck
shot(DROPPED - 0.2, NIGHT, [[24.5, 3.4, 6.5], [18.8, 1.4, 0]], [[24.2, 3.2, 6.0], [18.8, 1.3, 0]]);                                              // L16 the anchor drops
shot(CUT - 0.15, NIGHT, [[20.5, 4.4, 6.5], [18.8, 2.4, 0.4]], [[20.3, 4.3, 6.1], [18.8, 2.4, 0.4]]);                                    // the axe, the cable
shot(L(16), NIGHT, [[4, 3.5, 24], [17, 2.5, 0]], [[6, 3.5, 22], [18, 2.5, 0]]);                                                          // L17 she strikes the bar
shot(MAINMAST - 0.2, NIGHT, [[32, 4, 24], [16, 5.5, 0]], [[31, 4.2, 22], [16, 5, 0]]);                                                // L18 the mainmast goes
shot(L(18), BEACH, [[-14, 6, 12], [6, 0, -1]], [[-10, 5.4, 11], [10, 0, -1]]);                                                     // L19 dawn: wreckage along the beach
shot(L(19), BEACH, [[-30, 2.2, -2], [10, 0.5, -4]], [[-26, 2.2, -1], [14, 0.5, -4]]);                                                 // L20 the empty sea
shot(BELLAMY5 - 0.2, BEACH, [[0.2, 1.3, 2.9], [0.6, 0.1, 1.0]], [[0.25, 1.15, 2.6], [0.6, 0.1, 1.0]], { ease: 'out' });          // the empty surf: debris
shot(L(20), BEACH, [[-0.6, 3.4, 16], [-0.6, 0.9, 0.5]], [[-0.6, 3.1, 14.5], [-0.6, 0.9, 0.5]]);                                            // L21 two men alive
shot(JOHN - 0.2, BEACH, [[-2.9, 1.7, 3.2], [-3.8, 1.55, 1.2]], [[-3.1, 1.7, 2.9], [-3.8, 1.6, 1.2]], { ease: 'out' });               // L22 John Julian
shot(PILOT - 0.2, DECK, [D(-5.3, 3.1, 2.7), D(-7.4, 2.95, 0)], [D(-5.5, 3.05, 2.4), D(-7.4, 2.97, 0)]);                                  // at the wheel, a pilot
shot(L(22), BEACH, [[3.7, 1.75, 3.0], [2.6, 1.6, 0.9]], [[3.55, 1.75, 2.65], [2.6, 1.62, 0.9]], { ease: 'out' });                     // L23 the carpenter
shot(L(23), M.set, [[0.3, 3.4, -3.5], [0.2, 0, -4.35]], [[0.3, 3.0, -3.6], [0.2, 0, -4.4]], { up: 'map' });                         // L24 the two strandings
shot(SEVEN - 0.4, BEACH, [[204, 3.0, 12], [197, 1, 2]], [[203, 2.8, 11], [196, 1, 3]]);                                            // the seven pirates come ashore
shot(L(24), JAIL, [[4.2, 2.7, 6.6], [0.9, 0.9, -2.2]], [[3.8, 2.5, 5.8], [0.9, 0.9, -2.2]]);                                        // L25 Boston jail
shot(L(25), JAIL, [[2.85, 1.25, -0.5], [2.7, 1.15, -2.25]], [[2.9, 1.25, -0.8], [2.7, 1.17, -2.25]], { ease: 'out' });                  // L26 Davis afraid
shot(KILL - 0.15, JAIL, [[3.3, 1.5, 0.6], [-1.5, 0.9, -2.3]], [[3.2, 1.45, 0.3], [-1.0, 0.9, -2.3]]);                                 // the pirates turn their heads
shot(L(26), COURT, [[3.5, 3.2, 8.5], [0, 1.4, -3]], [[2.8, 3.0, 7.5], [0, 1.4, -3]]);                                                 // L27 the six before the judges
shot(SIX - 0.2, COURT, [[0.4, 1.9, -1.6], [0, 2.5, -5]], [[0.3, 1.9, -1.9], [0, 2.55, -5]], { ease: 'out' });                          // the judge's hand
shot(L(27), COURT, [[0.15, 1.6, -0.6], [0, 1.6, 2.6]], [[0.12, 1.6, -0.2], [0, 1.62, 2.6]]);                                           // L28 Davis alone in the dock
shot(L(28), COURT, [[1.4, 2.0, 2.2], [5.2, 1.5, -0.4]], [[1.8, 1.9, 1.6], [5.2, 1.55, -0.4]]);                                          // L29 the sailor speaks
shot(PROMISE2 - 0.2, DECK, [D(2.3, 1.85, 4.3), D(2.1, 1.3, 0.9)], [D(2.25, 1.82, 3.9), D(2.1, 1.32, 0.9)]);                          // memory: the promise
shot(THREAT - 0.2, DECK, [D(2.9, 4.2, 5.6), D(2.9, 1.0, 0.9)], [D(2.9, 3.9, 5.2), D(2.9, 1.0, 0.9)]);                                  // memory: the threat
shot(L(29), COURT, [[-4.2, 2.6, 6.8], [0.8, 1.3, -0.6]], [[-3.6, 2.5, 6.1], [0.8, 1.3, -0.6]]);                                           // L30 the verdict
shot(FREE2 - 0.25, COURT, [[1.0, 2.1, 0.3], [0, 1.3, 2.5]], [[0.95, 2.05, 0.45], [0, 1.3, 2.5]], { ease: 'out' });                     // the chain comes off
shot(L(30), COURT, [[3.4, 1.4, 3.3], [0, 0.9, 2.4]], [[3.0, 1.4, 3.0], [0, 0.85, 2.4]]);                                              // L31 he kneels
shot(L(31), QUAY, [[6.5, 3, 10], [0, 2.6, -2]], [[5.5, 3, 9], [0, 2.6, -2]]);                                                      // L32 November: the empty frame
shot(L(32), BEACH, [[2, 3.4, -10], [5, 1, -36]], [[3, 3.2, -14], [5, 1, -36]]);                                                    // L33 1984: a boat off the beach
shot(WRECK - 0.2, DEEP, [[-5, 2.6, 4.5], [-0.4, 0.6, -2]], [[-4.2, 2.4, 3.6], [-0.4, 0.6, -2]]);                                       // the wreck under the sand
shot(BELL - 0.15, DEEP, [[3.6, 1.6, 4.4], [1.6, 0.2, 1.5]], [[3.3, 1.5, 4.0], [1.6, 0.2, 1.5]]);                                         // L34 the bell, raised
shot(NAME - 0.15, DEEP, [[2.45, 0.75, 2.45], [1.65, 0.12, 1.55]], [[2.35, 0.68, 2.35], [1.65, 0.12, 1.55]], { ease: 'out' });                   // the marks of its name
shot(SHIP8 - 0.2, DECK, [D(6.2, 2.2, 5.2), D(3.8, 1.5, 2.0)], [D(5.4, 2.15, 4.4), D(3.8, 1.52, 2.0)]);                                     // last: Davis by the bell, as in L12

flash(L(1), { d: 0.15, o: 0.6 }); flash(THOMAS - 0.15); flash(L(13)); flash(STRUCK, { d: 0.12, o: 0.55 }); flash(L(18), { d: 0.2, o: 0.6 });
flash(L(24)); flash(PROMISE2 - 0.2, { d: 0.18, o: 0.6 }); flash(L(29) , { d: 0.12, o: 0.4 }); flash(L(31)); flash(WRECK - 0.2); flash(SHIP8 - 0.2, { d: 0.25, o: 0.7 });
label('Thomas Davis', THOMAS, SEIZED - 0.3, { x: 0.1, y: 0.2 });
label('Samuel Bellamy', SAMUEL, L(5) - 0.1, { x: 0.1, y: 0.2 });
label('The Whydah', at('whydah') + 0.1, L(6) - 0.1, { x: 0.1, y: 0.2 });
label('Cape Cod', at('cape'), WINE - 0.4, { x: 0.1, y: 0.2 });
label('John Julian', JOHN, PILOT - 0.3, { x: 0.1, y: 0.2 });
label('Boston', at('boston'), L(25) - 0.1, { x: 0.1, y: 0.2 });
emph('refused', 'storm', 'promised', 'no', 'struck', ['carpenter', 4], 'forced', 'will');
sound('cloth', 0.3, 0.6); sound('wind', L(1), 0.8); sound('coins', GOLD, 0.8); sound('cloth', L(7) + 0.4, 0.5);
sound('wind', L(13), 0.9); sound('whoosh', DROPPED + 0.3, 0.5); sound('thud', CUT + 0.15, 0.7); sound('thud', STRUCK, 1.2); sound('whoosh', MAINMAST + 0.4, 0.7);
sound('wind', L(18), 0.5); sound('clink', CHAINED, 0.8); sound('tap', SIX, 0.6); sound('clink', FREE2 + 0.1, 0.9); sound('cloth', KNEES, 0.6);
