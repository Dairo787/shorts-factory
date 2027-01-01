// "The Hill Rome Cursed" (Carthage, 146 BC to the Augustan colony; Appian, Punic Wars 132-136 and Civil Wars 1.24-26; Plutarch,
// Gaius Gracchus 11; Ridley 1986 on the salt myth; Burkhart 2021 on the Byrsa platform).
// One question: Rome forbade anyone to live in Carthage, above all to rebuild its citadel hill, the Byrsa. Will the curse hold?
// Sets: BURN (dusk, the city burning on and around its hill, Scipio at a wall), ROME (the Senate steps before a temple), SITE (day,
// the same hill across a century: ruins, surveyors, the markers, Appian's town beside it, then the hill cut down and buried under
// a platform with the new city on top), CAMP (night, Caesar's awning), DREAM (the weeping army in blue mist), M (the map).
// Tone: nobody is struck on screen, no bodies, no blood. Three named figures on screen: Scipio, Gracchus, Caesar. Augustus is never drawn.
const { THREE, at, lineStart, lineEnd, PI, rnd, clamp, smooth, lin, lerp, lam, basic, T, uvs, box, plane, cyl, ball, prism, group,
  each, set, hills, forest, scatter, person, walk, SKIN, OUTFIT, house, temple, wall, scroll, fire, smokeColumn, crowd, spear, shield,
  table, mapTable, shot, flash, sound, label, year, emph } = window.LP;

const L = (i) => lineStart(i), E = (i) => lineEnd(i);
const P = (scene, o, x, z, ry = 0, y = 0) => { const p = person(o); scene.add(p.g); p.g.position.set(x, y, z); p.g.rotation.y = ry; return p; };

// ------------------------------------------------------------ outfits (plain colours, no insignia)
const SCIPIO = { ...OUTFIT.legionary, cape: 0xa82a24, hair: 0x3a2818, skin: SKIN.light };
const GRACCHUS = { robe: 0x5a6a7a, trousers: 0x5a6a7a, sleeve: 0x5a6a7a, belt: 0x2a2a30, hair: 0x2a1a10, skin: SKIN.light };
const CAESAR = { robe: 0xece6d8, trousers: 0xece6d8, sleeve: 0xece6d8, cape: 0x6a2a6a, belt: 0x6a2a6a, hair: 0x8a8070, skin: SKIN.light };
const SEN = (c = 0xece6d8, h = 0x4a3a2a) => ({ robe: c, trousers: c, sleeve: c, belt: 0xb8ae98, hair: h, skin: SKIN.light });
const SURV = { shirt: 0xb09a72, trousers: 0x7a6a4e, belt: 0x4a3a2a, hair: 0x3a2818, skin: SKIN.tan };
const SEER = { robe: 0xd8ccb0, trousers: 0xd8ccb0, hat: 'headcloth', hatM: 0xe8e0cc, belt: 0x8a6a3a, skin: SKIN.light };

// ------------------------------------------------------------ shared builders
const stoneM = lam({ map: T.stone, color: 0xd8ccb4 }), plasterM = lam({ map: T.plaster });
// the Byrsa: a wide low hill (base) with a summit cap; the cap can be cut away (summit.scale.y)
function byrsa(S, topCol = 0xd8c090, map = T.dirt) {
  const hm = lam({ map, color: topCol });
  const base = cyl(S, 8.5, 14, 4.5, 10, hm, 0, 2.25, 0);
  const summit = group(S, 0, 4.5, 0); cyl(summit, 6.5, 8.5, 1.6, 10, hm, 0, 0.8, 0);
  const top = group(summit, 0, 1.6, 0);   // things standing on the summit
  return { base, summit, top };
}
// Punic houses on the summit and around the foot of the hill (flat roofs)
function punicTown(S, hill) {
  const onTop = [], below = [];
  for (const [x, z] of [[-3.5, -2.5], [0, -3.8], [3.4, -2.2], [-4.2, 1.2], [-0.6, 0.2], [3.2, 1.6], [0.6, 3.6], [-3, 4], [4.6, -0.2]]) onTop.push(house(hill.top, x, z, { w: 2.4, d: 2.2, h: 1.9, wall: 'plaster', roof: 'flat', ry: (x * 3 + z) % 1 }));
  for (let i = 0; i < 46; i++) { const a = i / 46 * 2 * PI + 0.2 * Math.sin(i * 3.1), r = 17 + (i % 3) * 3.6;
    const x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > 12 && Math.abs(x - 6) < 10) continue;   // the plain in front stays open
    below.push(house(S, x, z, { w: 3, d: 2.6, h: 2 + (i % 2) * 0.5, wall: i % 4 ? 'plaster' : 'sandstone', roof: 'flat', ry: -a + PI / 2 })); }
  return { onTop, below };
}
function sea(S, x0 = -44) {
  const w = T.water.clone(); w.needsUpdate = true;
  plane(S, 200, 400, lam({ map: w, color: 0xb8c8cc }), x0 - 100, 0.03, 0, -PI / 2, 0, 50, 100);
  plane(S, 6, 400, lam({ map: T.sand }), x0 + 2, 0.02, 0, -PI / 2, 0, 2, 100);
}

// ============================================================ SET BURN: Carthage burning at dusk (the Byrsa at the origin, sea to -x)
const BURN = set({ sky: 'dusk', fog: [50, 190], ground: 'dirt' });
hills(BURN, { z: -120, h: [14, 28], colors: [0x5a5a62, 0x66666e] });
sea(BURN);
const bh = byrsa(BURN); const bt = punicTown(BURN, bh); void bt;
const SX = 10.3, SZ = 35.0, SRY = -1.18;                                                   // Scipio on the plain, looking at the burning lower town
const scipio = P(BURN, SCIPIO, SX, SZ, SRY);
const legion = crowd(BURN, { ...OUTFIT.legionary }, { rows: 3, cols: 9, x: -4, z: 24, face: PI, dx: 1.1, dz: 1.2 });
void legion;
const burnSpots = [[-3, -2, 4.5 + 1.6 + 1.9], [2.5, 1.5, 8], [0.6, -3.6, 8], [-15, 8, 2.2], [14, -10, 2.2], [-18, -8, 2.2], [18, 4, 2.2], [-6, 19, 2.2], [20, 12, 2.2]];
burnSpots.forEach(([x, z, y]) => { fire(BURN, x, y, z, 3.4); smokeColumn(BURN, x, y + 0.6, z, { n: 30, color: 0x3a3634, size: 12, h: 24 }); });
each((t) => {
  // Scipio stands still, looking at the city; at L03 he turns his head away and lowers it
  scipio.head.rotation.x = smooth(L(3), L(3) + 0.8, t) * 0.3;
  scipio.arms[0].rotation.x = -0.1; scipio.arms[1].rotation.x = -0.15;
});

// ============================================================ SET ROME: the Senate steps before a temple (temple at z -7, steps face +z)
const ROME = set({ sky: 'day', fog: [40, 160], ground: 'dirt' });
hills(ROME, { z: -110, h: [12, 22], colors: [0x6f7a6a, 0x7c8678] });
plane(ROME, 30, 24, lam({ map: T.stone, color: 0xe6dccb }), 0, 0.012, 2, -PI / 2, 0, 12, 10);
temple(ROME, 0, -8, { w: 8, d: 9, h: 4.6 });
for (let i = 0; i < 4; i++) box(ROME, 9.6, 0.25, 1.0, lam({ map: T.marble }), 0, 0.125 + i * 0.25, -2.4 - i * 0.55 + 1.6);
[[-14, -4], [14, -4], [-14, 6], [14, 6]].forEach(([x, z]) => house(ROME, x, z, { w: 5, d: 4, h: 4, wall: 'plaster', roof: 'tile', ry: x < 0 ? PI / 2 : -PI / 2 }));
const speaker = P(ROME, SEN(0xf2ecdc, 0x9a9080), 0, -2.0, 0, 1.0);
const senators = [];
for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) senators.push(P(ROME, SEN([0xece6d8, 0xe0d8c6, 0xf0ead8][(r + c) % 3], [0x4a3a2a, 0x8a8070, 0x2a1a10][c % 3]), -4 + c * 1.6 + (r % 2) * 0.4, 1.4 + r * 1.3, PI));
const gracchusR = P(ROME, GRACCHUS, -2.2, -1.6, 0.1, 1.0);
const caesarR = P(ROME, CAESAR, 1.2, 0.5, 0.2);
// the soothsayer at an altar (right of the steps)
const altar = box(ROME, 1.0, 1.0, 0.8, lam({ map: T.marble }), 7.5, 0.5, 2.5); void altar;
fire(ROME, 7.5, 1.0, 2.5, 0.8);
const seer = P(ROME, SEER, 7.5, 1.6, 0);
// the dropped scroll on the steps (L21) and the found note on a table (L23)
const dropped = scroll(ROME, 0.6, 1.02, -0.65, 0.6); dropped.rotation.y = 0.5;
const noteTable = table(ROME, 9, 9, 1.4, 0.9);
const note = scroll(ROME, 9, 0.84, 9, 0.9); void noteTable;
const cloak = plane(ROME, 0.9, 0.6, lam({ color: 0xece6d8, side: THREE.DoubleSide }), -2.0, 0.03, 3.6, -PI / 2, 0.7);
each((t) => {
  // L04-L05: the speaker raises his arm; senators face him
  speaker.g.visible = t < L(9) || (t > L(13) - 0.5 && t < L(16));
  speaker.arms[1].rotation.x = (t > L(4) && t < E(5) + 0.5) ? -1.5 - 0.1 * Math.sin(t * 2) : (t > L(13) && t < L(14)) ? -1.3 : -0.1;
  // L14: senators raise their arms at Gracchus; L15: they scatter down and away (no one struck)
  const scatterK = smooth(L(15), E(15) + 0.6, t);
  senators.forEach((p, i) => {
    const x0 = -4 + (i % 6) * 1.6 + (Math.floor(i / 6) % 2) * 0.4, z0 = 1.4 + Math.floor(i / 6) * 1.3, dir = x0 < 0 ? -1 : 1;
    if (t < L(15)) { p.g.position.set(x0, 0, z0); p.g.rotation.y = t > L(13) ? PI + dir * 0.25 : PI; p.arms[1].rotation.x = t > L(13) && t < L(14) && i % 2 ? -1.6 : -0.1; p.legs.forEach((l) => { l.rotation.x = 0; }); }
    else walk(p, [x0, z0], [x0 + dir * (7 + (i % 3)), z0 + 4 + (i % 4)], L(15) + (i % 5) * 0.08, E(15) + 1.4, t);
    p.g.visible = (t > L(4) - 0.5 && t < L(6)) || (t > L(13) - 0.5 && t < L(16));
  });
  cloak.visible = t > L(15) + 0.6 && t < L(16);
  // Gracchus on the steps (L13): both arms up, denying the report
  gracchusR.g.visible = t > L(14) - 0.5 && t < L(15);
  gracchusR.arms[0].rotation.x = gracchusR.arms[1].rotation.x = t > L(14) + 0.2 ? -2.2 - 0.15 * Math.sin(t * 4) : -0.3;
  // Caesar on the steps (L20), pointing south
  caesarR.g.visible = t > L(20) - 0.5 && t < L(21);
  caesarR.arms[1].rotation.x = t > L(20) + 0.4 ? -1.45 : -0.2;
  seer.g.visible = t > L(12) - 0.5 && t < L(13);
  seer.head.rotation.y = 0.35 * Math.sin((t - L(12)) * 5) * smooth(L(12) + 0.6, L(12) + 1.0, t);
  seer.arms[0].rotation.x = seer.arms[1].rotation.x = -0.9;
  dropped.visible = t > L(21) - 0.2 && t < L(22);
  note.scale.x = lerp(0.2, 1, smooth(L(23) + 0.2, L(23) + 1.2, t));
});

// ============================================================ SET SITE: the same hill across a century (day; sea to -x)
const SITE = set({ sky: 'day', fog: [50, 200], ground: 'grass' });
hills(SITE, { z: -120, h: [14, 28], colors: [0x6f7a6a, 0x7c8678, 0x66705e] });
sea(SITE);
const sh = byrsa(SITE, 0xb8c088, T.grass);
const RUIN = group(SITE), ruinTop = group(sh.top);
const stub = (g, x, z, i) => { const s = group(g, x, 0, z, i * 0.7); const hh = 0.35 + (i % 3) * 0.25;
  box(s, 2.6, hh, 0.3, stoneM, 0, hh / 2, -1.1); box(s, 0.3, hh * 0.8, 2.2, stoneM, -1.2, hh * 0.4, 0); if (i % 2) box(s, 0.3, hh * 1.3, 2.2, stoneM, 1.2, hh * 0.65, 0); };
[[-3.5, -2.5], [0, -3.8], [3.4, -2.2], [-4.2, 1.2], [-0.6, 0.2], [3.2, 1.6], [0.6, 3.6], [-3, 4]].forEach(([x, z], i) => stub(ruinTop, x, z, i));
for (let i = 0; i < 30; i++) { const a = i / 30 * 2 * PI, r = 17 + (i % 3) * 3.6, x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > 12 && Math.abs(x - 6) < 10) continue; stub(RUIN, x, z, i); }
// the salt patch (L07-L08): dark soil, white grains falling (a modern myth)
const SOIL = group(SITE, 20, 0, 26);
plane(SOIL, 3, 3, lam({ map: T.soil }), 0, 0.02, 0, -PI / 2);
const grains = Array.from({ length: 60 }, () => ({ m: box(SOIL, 0.04, 0.04, 0.04, basic(0xf8f8f4)), x: (rnd() - 0.5) * 1.6, z: (rnd() - 0.5) * 1.2, d: rnd() * 1.2 }));
// Gracchus, the surveyors and the boundary markers (L09-L11, L16, L22)
const gracchusS = P(SITE, GRACCHUS, 2.5, 22.5, 0.5);
const surveyors = [P(SITE, SURV, -1, 21, 1.6), P(SITE, SURV, 5.5, 20.6, -1.4)];
const stakeM = lam(0x8a6a44), capM = lam(0xe8e0cc);
const markers = Array.from({ length: 8 }, (_, i) => { const g = group(SITE, -4 + i * 1.9, 0, 20 - i * 0.15); const k = group(g); cyl(k, 0.06, 0.07, 1.1, 5, stakeM, 0, 0.55, 0); box(k, 0.16, 0.16, 0.16, capM, 0, 1.12, 0); return { g, k }; });
// two grey wolves trotting away (L11), built from boxes, facing +x
function wolf(parent) {
  const g = group(parent), m = lam(0x7a7670), d = lam(0x5a5650), legs = [];
  box(g, 0.95, 0.38, 0.32, m, 0, 0.62, 0); box(g, 0.4, 0.42, 0.34, m, 0.35, 0.66, 0);
  const head = group(g, 0.6, 0.86, 0); box(head, 0.3, 0.26, 0.26, m, 0.05, 0, 0); box(head, 0.22, 0.12, 0.14, d, 0.25, -0.06, 0);
  for (const s of [-1, 1]) prism(head, 0.08, 0.14, 0.05, d, -0.03, 0.13, s * 0.08);
  for (const [x, z] of [[-0.35, -0.11], [-0.35, 0.11], [0.35, -0.11], [0.35, 0.11]]) { const l = group(g, x, 0.5, z); box(l, 0.09, 0.5, 0.09, d, 0, -0.25, 0); legs.push(l); }
  box(g, 0.45, 0.1, 0.1, m, -0.65, 0.62, 0, 0, 0, 0.5);
  return { g, legs };
}
const wolves = [wolf(SITE), wolf(SITE)];
// Appian's version (L25): a new town beside the hill, to the right
const BESIDE = group(SITE);
for (let i = 0; i < 14; i++) house(BESIDE, 30 + (i % 4) * 3.6, -6 + Math.floor(i / 4) * 3.4, { w: 3, d: 2.6, h: 2.2, wall: 'plaster', roof: 'tile' });
// the platform (L28) and the Roman centre on it (L29); the hill top is cut (L27)
const PLAT = group(SITE);
const platM = lam({ map: T.stone, color: 0xd8ccb0 });
const platform = new THREE.Mesh(uvs(new THREE.BoxGeometry(30, 4.6, 26), 12, 2), platM); platform.position.y = 2.3; PLAT.add(platform);
const ROMAN = group(SITE, 0, 4.6, 0);
temple(ROMAN, 0, -5, { w: 6, d: 8, h: 3.6 });
for (const sd of [-1, 1]) for (let i = 0; i < 9; i++) cyl(ROMAN, 0.22, 0.26, 2.6, 8, lam({ map: T.marble }), sd * 10, 1.3, -8 + i * 2);
for (const sd of [-1, 1]) box(ROMAN, 1.2, 0.4, 18, lam({ map: T.marble }), sd * 10, 2.8, 0);
box(ROMAN, 4, 0.3, 1.2, lam({ map: T.marble }), 0, 0.15, 11.2);
const romanTown = group(SITE);
for (let i = 0; i < 36; i++) { const a = i / 36 * 2 * PI, r = 20 + (i % 3) * 3.6, x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > 12 && Math.abs(x - 6) < 10) continue; house(romanTown, x, z, { w: 3, d: 2.8, h: 2.4, wall: 'plaster', roof: 'tile', ry: -a + PI / 2 }); }
const dust = Array.from({ length: 14 }, () => ({ m: ball(SITE, 0.6, basic({ color: 0xd8c8a8, transparent: true, opacity: 0.4, depthWrite: false })), a: rnd() * 2 * PI, r: 2 + rnd() * 6, s: 0.7 + rnd() }));
const settlers = crowd(SITE, { shirt: 0xc8b48a, trousers: 0x7a6a4e, hair: 0x3a2818 }, { rows: 2, cols: 8, x: 36, z: 8, face: PI, dx: 1.0, dz: 1.1 });
const settlersOn = (t) => t > L(25) + 0.3 && t < L(26);
each((t) => {
  // the summit cut (L27) and the platform rising (L28); the Roman centre (L29 on)
  const cut = smooth(at('cut') - 0.1, at('soil') + 0.2, t), fill = smooth(L(28), at('deep') + 0.2, t), rise = smooth(L(29), at('center') + 0.3, t);
  sh.summit.scale.y = Math.max(0.01, 1 - cut); sh.summit.visible = cut < 0.99; ruinTop.visible = cut < 0.35;
  platform.scale.y = Math.max(0.01, fill); platform.position.y = 2.3 * Math.max(0.01, fill); PLAT.visible = fill > 0.01;
  ROMAN.visible = rise > 0.01; ROMAN.scale.set(1, Math.max(0.01, rise), 1);
  settlers.forEach(({ im }) => { im.visible = settlersOn(t); });
  romanTown.visible = t > L(29) + 0.3; RUIN.visible = t < L(29) + 0.3;
  BESIDE.visible = t > L(25) + 0.3 && t < L(26); BESIDE.children.forEach((h, i) => { h.scale.y = Math.max(0.01, smooth(L(25) + 0.3 + i * 0.12, L(25) + 0.7 + i * 0.12, t)); });
  dust.forEach((d) => { const k = lin(at('cut'), E(28), t); d.m.visible = k > 0 && k < 1; d.m.position.set(Math.cos(d.a) * d.r, 5 + k * 3, Math.sin(d.a) * d.r); d.m.scale.setScalar(d.s * (0.5 + k)); d.m.material.opacity = 0.45 * (1 - k); });
  // salt falling (L07), gone (L08)
  grains.forEach((g) => { const k = lin(L(7) + g.d, L(7) + g.d + 0.7, t); g.m.visible = t > L(7) + g.d && t < L(8); g.m.position.set(g.x, lerp(2.2, 0.04, Math.min(1, k)), g.z); });
  // Gracchus points; surveyors set the markers one by one (L09-L10)
  gracchusS.g.visible = t > L(9) - 0.5 && t < L(11);
  gracchusS.arms[1].rotation.x = t > L(9) + 0.5 ? -1.4 : -0.2;
  surveyors.forEach((p, i) => { p.g.visible = t > L(9) - 0.5 && t < L(11); p.g.rotation.x = 0.0; p.arms[0].rotation.x = p.arms[1].rotation.x = -0.9 - 0.2 * Math.sin(t * 3 + i); });
  markers.forEach(({ g, k }, i) => { g.visible = t > L(9) + 0.4 + i * 0.25 && t < L(16); k.rotation.z = t > L(11) - 0.05 ? (i % 2 ? 1.5 : -1.45) : 0; k.rotation.y = i * 0.7; });
  // the wolves trot away far off (L11), as reported
  wolves.forEach((w, i) => { w.g.visible = false; w.g.position.set(4 + 3.0 * (t - L(11)) + i * 1.4, 0, 17 - i * 1.0); w.g.rotation.y = -0.15;
    w.legs.forEach((l, j) => { l.rotation.z = 0.5 * Math.sin(t * 12 + (j < 2 ? 0 : PI) + (j % 2) * 0.6); }); });
});

// ============================================================ SET CAMP: Caesar's awning at night near the ruins
const CAMP = set({ sky: 'night', fog: [30, 140], ground: 'dirt', light: 1.35 });
hills(CAMP, { z: -110, h: [10, 20], colors: [0x3a4050, 0x343a48] });
for (let i = 0; i < 10; i++) stub(CAMP, -20 + i * 4.5, -22 - (i % 3) * 3, i);
const canvasM = lam({ map: T.canvas, color: 0xe8dcc0, emissive: 0x2a2418, side: THREE.DoubleSide });
for (const [x, z] of [[-1.6, -1.2], [1.6, -1.2], [-1.6, 1.2], [1.6, 1.2]]) cyl(CAMP, 0.05, 0.05, 2.4, 5, lam(0x5a3e26), x, 1.2, z);
box(CAMP, 3.6, 0.08, 2.8, canvasM, 0, 2.42, 0);
box(CAMP, 0.9, 0.35, 2.0, lam({ map: T.plank }), -0.8, 0.2, 0);                                        // the cot
const caesarC = P(CAMP, CAESAR, -0.8, 0, 0); caesarC.g.rotation.order = 'YXZ';
const desk = table(CAMP, 1.2, 0.3, 1.2, 0.7); void desk;
const lampFire = fire(CAMP, 1.55, 0.85, 0.15, 0.25);
const lampLight = new THREE.PointLight(0xffb060, 3.2, 7, 1.5); lampLight.position.set(1.5, 1.4, 0.6); CAMP.add(lampLight);
const memo = scroll(CAMP, 1.05, 0.84, 0.35, 0.6);
each((t) => {
  // asleep on the cot (L18), then standing at the table writing (L19)
  const writing = t > L(19) - 0.3;
  if (!writing) { caesarC.g.position.set(-0.8, 0.5, 0.9); caesarC.g.rotation.set(-PI / 2, 0, 0); caesarC.arms[1].rotation.x = 0; }
  else { caesarC.g.position.set(1.15, 0, -0.35); caesarC.g.rotation.set(0.15, 0, 0); caesarC.arms[1].rotation.x = -0.8 - 0.12 * Math.abs(Math.sin(t * 7)); caesarC.head.rotation.x = 0.35; }
  const empty = t > L(22) - 0.2; caesarC.g.visible = !empty; memo.visible = !empty; 
});

// ============================================================ SET DREAM: the army weeping, in blue mist
const DREAM = set({ sky: 'night', fog: [6, 30], ground: 'dirt', bg: 0x2a3a5a, light: 1.2 });
const weepers = [];
for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { const p = P(DREAM, { ...OUTFIT.legionary, cape: 0x7a2a24 }, -4.5 + c * 1.5 + (r % 2) * 0.5, -r * 1.7, 0); p.head.rotation.x = 0.55; p.arms[0].rotation.x = -2.3; p.arms[0].rotation.z = -0.45; weepers.push(p); }
each((t) => { weepers.forEach((p, i) => { p.head.rotation.x = 0.55 + 0.04 * Math.sin(t * 1.5 + i); }); });

// ============================================================ SET M: the map (north at the top): Italy, Sicily, Sardinia, Africa
const M = mapTable({ w: 6.4, h: 10.4 });
M.land([[-3.2, -5.2], [3.2, -5.2], [3.2, -4.1], [1.0, -4.2], [-0.2, -4.4], [-1.2, -4.3], [-2.0, -4.0], [-3.2, -4.2]]);
M.land([[-1.2, -4.3], [-0.2, -4.4], [0.3, -3.6], [1.0, -2.8], [1.7, -2.0], [2.1, -1.6], [1.7, -1.3], [1.4, -0.7], [1.0, -0.5], [1.1, -1.2], [0.6, -1.9], [-0.2, -2.7], [-0.9, -3.4]]);
M.land([[0.1, -0.2], [1.1, -0.35], [0.7, 0.4]]);
M.land([[-2.6, -3.2], [-2.0, -3.1], [-1.9, -2.0], [-2.4, -1.8], [-2.7, -2.5]]);
M.land([[-3.2, 2.4], [-2.2, 2.1], [-1.4, 2.0], [-0.9, 1.5], [-0.6, 1.7], [-0.4, 2.3], [0.6, 2.6], [1.6, 3.2], [3.2, 3.4], [3.2, 5.2], [-3.2, 5.2]]);
M.pin(-0.55, -3.1, { t0: -1, color: 0xd23a2e });                                                         // Rome
M.pin(-1.05, 1.95, { t0: -1, color: 0xe8c040 });                                                         // Carthage
const tiny = Array.from({ length: 12 }, (_, i) => M.pin(-0.55 + Math.cos(i * 0.52) * (0.3 + (i % 3) * 0.12), -3.1 + Math.sin(i * 0.52) * (0.3 + (i % 3) * 0.12), { t0: L(10) + 0.2 + i * 0.1, until: L(11), color: 0xf0e8d8, s: 0.5 }));
void tiny;
M.line([[3.2, 4.0], [2.0, 3.6], [0.6, 3.0], [-0.6, 2.4]], { t0: L(17) + 0.1, t1: at('africa') + 0.5, arrow: true, width: 0.06, color: 0xd8b0e0, until: L(18) });
M.line([[-0.5, -2.9], [-0.9, -1.6], [-1.2, 0.2], [-1.1, 1.7]], { t0: L(24) + 0.1, t1: E(24), arrow: true, width: 0.06, color: 0xffe080 });

// ============================================================ shots (cut on words)
shot(0, BURN, [[11, 1.75, 39.5], [4, 2.8, 12]], [[10.8, 1.75, 39.0], [4, 2.8, 12]], { fov: 50 });                        // Scipio at the wall, the city burning
shot(at('carthage'), BURN, [[-40, 14, 30], [0, 3, 0]], [[-37, 13, 28], [0, 3, 0]], { fov: 48 });                             // the burning city from the sea side
shot(L(1), BURN, [[24, 26, 40], [0, 2, 4]], [[21, 24, 37], [0, 2, 4]], { fov: 48 });                                          // high wide: the city, the legion on the plain
shot(L(2), BURN, [[8.9, 1.85, 36.2], [SX, 1.68, SZ]], [[8.95, 1.85, 36.15], [SX, 1.68, SZ]], { fov: 44 });              // close on Scipio's face
shot(at('troy'), BURN, [[-14, 16, 34], [0, 6, 0]], [[-13, 15.5, 33], [0, 6, 0]], { fov: 44 });                        // past his shoulder to the burning hill
shot(L(3), BURN, [[7.6, 0.7, 36.9], [SX, 1.85, SZ]], [[7.7, 0.72, 36.8], [SX, 1.85, SZ]], { fov: 50 });                 // low: Scipio turns his head away
shot(L(4), ROME, [[0, 3.6, 12.5], [0, 2.0, -2]], [[0, 3.4, 11.5], [0, 2.0, -2]], { fov: 50 });                              // the Senate: the speaker raises his arm
shot(L(5), ROME, [[5.5, 2.0, -0.2], [0, 1.9, -2.0]], [[5.2, 2.0, -0.4], [0, 1.9, -2.0]], { fov: 44 });                      // the speaker, side on
shot(L(6), SITE, [[10, 16, 34], [0, 4, 0]], [[9, 15, 32], [0, 4, 0]], { fov: 46 });                                           // the ruined Byrsa, from the plain
shot(L(7), SITE, [[21.6, 1.5, 28.2], [20, 0.2, 26]], [[21.5, 1.4, 28.0], [20, 0.2, 26]], { fov: 48 });                     // salt falling (a modern myth)
shot(L(8), SITE, [[18.6, 0.9, 27.4], [20, 0.1, 26]], [[18.7, 0.85, 27.3], [20, 0.1, 26]], { fov: 46 });                    // the same soil, no salt
shot(L(9), SITE, [[6.5, 1.9, 27.5], [2, 1.2, 20]], [[6.0, 1.9, 27.0], [2, 1.2, 20]], { fov: 50 });                         // Gracchus points, the surveyors set markers
shot(L(10), M.set, [[-0.5, 4.6, -2.6], [-0.5, 0, -2.6]], [[-0.5, 4.0, -2.7], [-0.5, 0, -2.7]], { ease: 'out', up: 'map' });   // settlers gather at Rome (pins)
shot(L(11), SITE, [[-6, 2.6, 27], [4, 0.5, 18]], [[-5.6, 2.5, 26.6], [5, 0.5, 18]], { fov: 50 });                           // the markers down, wolves far off
shot(L(12), ROME, [[9.0, 1.9, 6.2], [7.5, 1.5, 1.8]], [[8.9, 1.9, 5.9], [7.5, 1.5, 1.8]], { fov: 46 });                     // the soothsayer at the altar
shot(L(13), ROME, [[-9, 4.2, 9], [0, 1.2, 0]], [[-8.4, 4.0, 8.6], [0, 1.2, 0]], { fov: 48 });                              // senators raise their arms
shot(L(14), ROME, [[-2.0, 2.75, 1.0], [-2.2, 2.55, -1.6]], [[-2.0, 2.75, 0.85], [-2.2, 2.6, -1.6]], { fov: 46 });              // Gracchus, both arms up
shot(L(15), ROME, [[0, 11, 16], [0, 0.5, 2]], [[0, 11.5, 17], [0, 0.5, 2]], { fov: 48 });                                   // high: the crowd scatters
shot(L(16), SITE, [[-22, 12, 26], [0, 3, 4]], [[-21, 11.5, 25], [0, 3, 4]], { fov: 46 });                                  // the site empty again, high and wide, the markers gone
shot(L(17), M.set, [[0.2, 6.2, 2.8], [0.2, 0, 2.8]], [[0.0, 5.6, 2.7], [0.0, 0, 2.7]], { ease: 'out', up: 'map' });           // Caesar into Africa
shot(L(18), CAMP, [[-0.8, 2.6, 4.2], [-0.8, 0.5, 0.6]], [[-0.8, 2.5, 3.9], [-0.8, 0.5, 0.6]], { fov: 48 });                // Caesar asleep under the awning
shot(at('weeping'), DREAM, [[0, 1.9, 6.2], [0, 1.4, -1.5]], [[0, 1.85, 5.6], [0, 1.4, -1.5]], { fov: 50 });                // the dream: the army weeping
shot(L(19), CAMP, [[1.0, 1.95, 2.6], [1.15, 1.45, -0.35]], [[1.02, 1.95, 2.4], [1.15, 1.45, -0.35]], { fov: 46 });                         // Caesar writes the note by the lamp
shot(L(20), ROME, [[4.8, 1.9, 5.4], [1.2, 1.6, 0.5]], [[4.5, 1.9, 5.1], [1.2, 1.6, 0.5]], { fov: 46 });                     // Caesar on the steps, pointing
shot(L(21), ROME, [[2.4, 2.6, 3.0], [0.6, 0.8, -0.65]], [[2.3, 2.5, 2.8], [0.6, 0.8, -0.65]], { fov: 46 });                 // the empty steps, a dropped scroll
shot(L(22), CAMP, [[-0.6, 2.2, 3.9], [0, 0.5, 0]], [[-0.55, 2.15, 3.7], [0, 0.5, 0]], { fov: 48 });                                 // the empty awning at night: the cot and the table, nobody there
shot(L(23), ROME, [[9.6, 1.9, 10.2], [9, 0.8, 9]], [[9.5, 1.8, 10.0], [9, 0.8, 9]], { fov: 46 });                          // the note, unrolled
shot(L(24), M.set, [[-0.9, 7.0, -0.6], [-0.9, 0, -0.6]], [[-0.9, 6.3, -0.6], [-0.9, 0, -0.6]], { ease: 'out', up: 'map' });   // settlers sail from Rome to Carthage
shot(L(25), SITE, [[12, 18, 40], [26, 1, 0]], [[11.5, 17.5, 39], [26, 1, 0]], { fov: 52 });                                    // Appian's version: a town beside the hill
shot(L(26), SITE, [[-16, 14, 18], [0, 5, 0]], [[-15, 13.5, 17], [0, 5, 0]], { fov: 46 });                                 // the Byrsa, closer
shot(at('cut'), SITE, [[16, 12, 16], [0, 4.5, 0]], [[15, 11.6, 15.4], [0, 4.5, 0]], { fov: 46 });                           // the summit cut down
shot(L(28), SITE, [[24, 6, -20], [0, 2.5, 0]], [[23, 6.2, -19], [0, 2.5, 0]], { fov: 48 });                               // the slopes buried: the platform rises
shot(L(29), SITE, [[-20, 16, 26], [0, 5, 0]], [[-18, 15, 24], [0, 5, 0]], { fov: 48 });                                   // the new centre on the platform
shot(L(30), SITE, [[24, 26, 40], [0, 2, 4]], [[21, 24, 37], [0, 2, 4]], { fov: 48 });                                        // the opening wide (L01), now the Roman city

// ------------------------------------------------------------ overlays
flash(L(4)); flash(L(6)); flash(L(10)); flash(L(11)); flash(L(12)); flash(L(16)); flash(L(17)); flash(L(18)); flash(at('weeping')); flash(L(19)); flash(L(20));
flash(L(22)); flash(L(23)); flash(L(24)); flash(L(25)); flash(L(26)); flash(L(30));
year('146 BC', at('one-forty-six'), at('one-forty-six') + 3);
label('Scipio', 1.0, at('carthage') - 0.1, { x: 0.1, y: 0.2 });
label('Carthage', at('carthage') + 0.2, L(1) - 0.1, { x: 0.1, y: 0.2 });
label('the Senate, Rome', L(4) + 0.2, L(5) - 0.1, { x: 0.1, y: 0.2 });
label('Byrsa', at('byrsa') + 0.1, L(7) - 0.1, { x: 0.1, y: 0.2 });
label('a modern myth', L(7) + 0.3, L(8) - 0.1, { x: 0.1, y: 0.2 });
label('Gaius Gracchus', at('gaius') + 0.1, L(10) - 0.1, { x: 0.1, y: 0.2 });
label('as reported', L(11) + 0.3, L(12) - 0.1, { x: 0.1, y: 0.2 });
label('Rome', L(10) + 0.2, L(11) - 0.1, { x: 0.1, y: 0.2 });
label('Africa', at('africa') + 0.1, L(18) - 0.1, { x: 0.1, y: 0.2 });
label('Rome to Carthage', L(24) + 0.2, L(25) - 0.1, { x: 0.1, y: 0.2 });
label('Julius Caesar', L(18) + 0.3, at('weeping') - 0.1, { x: 0.1, y: 0.2 });
label('the dream', at('weeping') + 0.2, L(19) - 0.1, { x: 0.1, y: 0.2 });
label("Appian's version", L(25) + 0.3, L(26) - 0.1, { x: 0.1, y: 0.2 });
label('reconstruction', L(27) + 0.2, E(29), { x: 0.1, y: 0.2 });
emph('wept', 'byrsa', 'salt', 'wolves', 'weeping', ['note', 1], 'beside', 'rebuild');
sound('wind', 0.2, 0.5); sound('whoosh', at('carthage'), 0.5); sound('cloth', L(4) + 0.3, 0.4); sound('wind', L(6) + 0.2, 0.5);
sound('tap', L(9) + 0.6, 0.5); sound('tap', L(9) + 1.1, 0.5); sound('thud', L(11) + 0.1, 0.5); sound('cloth', L(15) + 0.2, 0.6); sound('wind', L(16) + 0.2, 0.5);
sound('paper', L(19) + 0.3, 0.6); sound('paper', L(21) + 0.2, 0.5); sound('wind', L(22) + 0.2, 0.5); sound('paper', L(23) + 0.3, 0.6);
sound('thud', at('cut') + 0.2, 0.7); sound('thud', at('buried') + 0.2, 0.7); sound('wind', L(30), 0.5);
