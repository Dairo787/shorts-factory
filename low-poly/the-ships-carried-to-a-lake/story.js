// "The Ships Carried To A Lake" (Tenochtitlan, 1520-1521). Cortés's thirteen brigantines, built in pieces in Tlaxcala,
// carried overland, floated down a canal onto the lake; the canoe fleet, the wind, the siege, the canoe on 13 August, the lakebed today.
// Tone rules: nobody is hit on screen, no blood, no bodies; canoes scatter and flee; smoke over roofs only. No flags, no standards,
// no emblems: plain sails. Real people (Cortés, Cuauhtémoc) are generic figures. Every time is a word anchor.
const { THREE, at, lineStart, lineEnd, PI, rnd, clamp, smooth, lin, lerp, backOut, V, lam, basic, T, uvs, box, plane, cyl, prism,
  flatShape, group, each, set, hills, forest, scatter, person, walkPose, SKIN, house, spear, torch, fire, smokeColumn, splash,
  mapTable, shot, flash, label, emph } = window.LP;

const L = (i) => lineStart(i), LE = (i) => lineEnd(i);

// ------------------------------------------------------------ shared models
const CLOAK = { robe: 0xeae4d0, trousers: 0xeae4d0, sleeve: 0xc88a5e, skin: SKIN.tan, hair: 0x1a1410, boots: 0x9a6440 };   // porters, builders, city people
const SPANISH = { coat: 0x5a5a60, trousers: 0x4a3a2a, hat: 'helmet', hatM: 0x9a9a9a, beard: true, hair: 0x3a2818 };
const plankM = lam({ map: T.plank, color: 0xc8a070 });
// a brigantine: low hull, one mast, a plain square sail (sailK 0 = furled, 1 = full), oars. Bow toward local +x.
function brig(parent, { crew = 3 } = {}) {
  const g = group(parent), hull = lam({ map: T.woodHull }), dk = lam(0x5a3e28);
  const hb = new THREE.Mesh(uvs(new THREE.BoxGeometry(6, 0.9, 1.8), 1.2, 0.5), hull); hb.position.y = 0.3; g.add(hb);
  const bw = cyl(g, 0.01, 0.9, 1.4, 4, lam(0x5e3e22), 3.6, 0.3, 0, 0, PI / 4, -PI / 2); bw.scale.set(1, 1, 1);
  box(g, 1.0, 0.5, 1.8, hull, -2.6, 0.95, 0);
  plane(g, 6, 1.7, lam({ map: T.deck }), 0, 0.76, 0, -PI / 2, 0, 3, 1);
  cyl(g, 0.07, 0.09, 4.6, 5, dk, 0.4, 3.0, 0);
  box(g, 0.08, 0.08, 2.6, dk, 0.4, 4.6, 0);
  const sail = group(g, 0.5, 4.6, 0);
  const sm = lam({ map: T.canvas, color: 0xf0e8d4, emissive: 0x24221c, side: THREE.DoubleSide });
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 2.4, 2, 2), sm); sp.rotation.y = PI / 2; sp.position.y = -1.2; sail.add(sp);
  const oars = []; for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const o = group(g, -1.6 + i * 0.9, 0.7, s * 0.9); box(o, 0.05, 0.05, 2.0, dk, 0, -0.2, s * 0.9, s * 0.25); oars.push({ o, s }); }
  const men = []; for (let i = 0; i < crew; i++) { const p = person(SPANISH); p.g.scale.setScalar(0.8); p.g.position.set(-1.5 + i * 1.2, 0.76, (i % 2 ? 0.35 : -0.35)); p.g.rotation.y = PI / 2; g.add(p.g); men.push(p); }
  const setSail = (k, t) => { sp.scale.set(1, Math.max(0.08, k), 1); sp.position.y = -1.2 * Math.max(0.08, k); sp.position.x = 0.25 * k + 0.05 * k * Math.sin(t * 3); sp.rotation.x = 0; sail.rotation.y = 0; };
  const rowOars = (t, on) => oars.forEach(({ o, s }) => { o.rotation.y = on ? s * 0.3 * Math.sin(t * 4) : 0; });
  return { g, setSail, rowOars, men, sail };
}
// a dugout canoe with two paddlers (generic city warriors in white cloaks). Bow toward local +x.
function canoe(parent, { men = 2, cloak = 0xeae4d0 } = {}) {
  const g = group(parent);
  box(g, 2.6, 0.3, 0.6, lam(0x5a3a22), 0, 0.1, 0); box(g, 2.4, 0.06, 0.44, lam(0x2a1a10), 0, 0.26, 0);
  for (const s of [-1, 1]) cyl(g, 0.01, 0.3, 0.5, 4, lam(0x5a3a22), s * 1.5, 0.1, 0, 0, PI / 4, s * -PI / 2);
  const ps = []; for (let i = 0; i < men; i++) { const p = person({ ...CLOAK, robe: cloak, trousers: cloak }); p.g.scale.setScalar(0.7); p.g.position.set(-0.6 + i * 1.1, -0.25, 0); p.g.rotation.y = PI / 2; for (const l of p.legs) l.rotation.x = -1.4; g.add(p.g); ps.push(p); }
  return { g, ps };
}
// one stepped temple platform with two small shrines on top (plain colours, no carvings)
function temple(parent, x, z, s = 1) {
  const g = group(parent, x, 0, z), m = lam({ map: T.plaster, color: 0xe8dcc0 });
  for (let i = 0; i < 4; i++) box(g, (6 - i * 1.2) * s, 0.9 * s, (6 - i * 1.2) * s, m, 0, (0.45 + i * 0.9) * s, 0);
  box(g, 1.2 * s, 3.6 * s, 2.4 * s, lam({ map: T.stone, color: 0xd8ccb0 }), 0, 1.8 * s, 2.6 * s);   // stair
  for (const [dx, c] of [[-0.75, 0xb0463a], [0.75, 0x3a6aa0]]) { box(g, 1.2 * s, 1.0 * s, 1.4 * s, lam(c), dx * s, 4.1 * s, -0.2 * s); box(g, 1.3 * s, 0.15 * s, 1.5 * s, lam(0x6a4a34), dx * s, 4.65 * s, -0.2 * s); }
  return g;
}

// ============================================================ SET 1: the highland road and the boatyard (shots 1, 11-13)
const ROAD = set({ sky: 'day', fog: [30, 120], ground: 'grass' });
plane(ROAD, 400, 5, lam({ map: T.dirt }), 0, 0.02, 0, -PI / 2, 0, 100, 1.2, 40, 1);
hills(ROAD, { z: -90, h: [7, 14] }); hills(ROAD, { z: 100, h: [6, 12] });
forest(ROAD, [...scatter(60, -80, 80, -60, -6, [1.4, 2.6], (x, z) => !(Math.abs(x + 2) < 14 && z > -42 && z < -18)), ...scatter(50, -80, 80, 7, 60, [1.4, 2.6])], 'oak');
// the column: pairs of porters walking -x with planks or ribs raised on their hands; it never ends (wraps every SPAN)
const SPAN = 84, PAIRS = 28, SPEED = 1.1, porters = [];
for (let i = 0; i < PAIRS; i++) {
  const g = group(ROAD), load = group(g, 0, 2.06, 0);
  if (i % 3 === 2) { box(load, 0.18, 0.18, 1.6, plankM, -0.9, 0.1, 0); box(load, 0.18, 0.18, 1.6, plankM, 0.9, 0.1, 0); box(load, 2.0, 0.14, 0.2, plankM, 0, 0.1, -0.7); box(load, 0.16, 0.7, 0.16, plankM, -0.9, 0.45, -0.75); box(load, 0.16, 0.7, 0.16, plankM, 0.9, 0.45, -0.75); }   // a rib frame
  else box(load, 2.9, 0.12, 0.42, plankM, 0, 0.06, 0);   // a long plank
  const ps = [-0.9, 0.9].map((dx) => { const p = person(CLOAK); p.g.position.set(dx, 0, 0); p.g.rotation.y = -PI / 2; g.add(p.g); return p; });
  porters.push({ g, ps, off: i * 3 + (i % 2) * 0.4, z: (i % 2 ? 0.35 : -0.35) });
}
const escorts = Array.from({ length: 8 }, (_, i) => { const p = person({ ...CLOAK, robe: 0xa8463a, trousers: 0xa8463a, belt: 0xe8dcc0 }); ROAD.add(p.g); spear(p.hands[1]).rotation.x = 0.2; return { p, off: i * 10.5 + 4, z: i % 2 ? 2.6 : -2.6 }; });
// the boatyard (Tlaxcala): a hull frame on blocks, builders, flat-roofed houses behind
const YARD = V(-2, 0, -30);
const frame = group(ROAD, YARD.x, 0, YARD.z);
{ box(frame, 7, 0.25, 0.3, plankM, 0, 0.7, 0); const hs = new THREE.Mesh(uvs(new THREE.BoxGeometry(5.6, 0.7, 1.5), 1.2, 0.5), lam({ map: T.woodHull })); hs.position.set(-0.3, 1.15, 0); frame.add(hs); cyl(frame, 0.01, 0.75, 1.3, 4, lam(0x5e3e22), 3.0, 1.15, 0, 0, PI / 4, -PI / 2); for (const x of [-3, 3]) box(frame, 0.6, 0.6, 0.6, lam(0x6a6a62), x, 0.3, 0);
  for (let i = 0; i < 8; i++) { const x = -2.8 + i * 0.8, h = 1.1 + Math.sin(i / 7 * PI) * 0.4; for (const s of [-1, 1]) box(frame, 0.14, h, 0.14, plankM, x, 0.8 + h / 2, s * (0.6 + 0.2 * Math.sin(i / 7 * PI)), s * 0.15); }
  for (const s of [-1, 1]) for (let k = 0; k < 2; k++) box(frame, 5.2, 0.16, 0.08, plankM, 0, 0.95 + k * 0.22, s * (0.66 + k * 0.05)); }
for (const [x, z] of [[-9, -38], [-4, -40], [3, -39], [8, -37], [-12, -33]]) house(ROAD, x, z, { wall: 'plaster', roof: 'flat', w: 3.2, d: 2.6, h: 2 });
const builders = [[-1.5, -1.6, 0.2], [1.4, -1.5, -0.3], [3.9, 0.6, -1.7]].map(([x, z, ry]) => { const p = person(CLOAK); p.g.position.set(YARD.x + x, 0, YARD.z + z); p.g.rotation.y = PI + ry; ROAD.add(p.g); box(p.hands[1], 0.08, 0.08, 0.3, lam(0x4a3a2a), 0, -0.05, 0.12); return p; });
each((t) => {
  porters.forEach(({ g, ps, off, z }) => { const x = 40 - ((t * SPEED + off) % SPAN); g.position.set(x, 0, z);
    ps.forEach((p, j) => { walkPose(p, t + j * 0.31 + off, true, 1.6); for (const a of p.arms) { a.rotation.x = -2.95; a.rotation.z = 0; } p.head.rotation.x = 0.1; });
    g.children[0].position.y = 2.06 + 0.03 * Math.sin(t * 2 * PI * 1.6 + off); });
  escorts.forEach(({ p, off, z }) => { p.g.position.set(40 - ((t * SPEED + off) % SPAN), 0, z); p.g.rotation.y = -PI / 2; walkPose(p, t + off, true, 1.6); p.arms[1].rotation.x = -0.4; });
  builders.forEach((p, i) => { const k = Math.abs(Math.sin(t * (5 + i) + i)); p.arms[1].rotation.x = -0.6 - 1.4 * k; p.arms[0].rotation.x = -0.5; p.head.rotation.x = 0.25; });
});

// ============================================================ SET 2: the lake and the island city (shots 2-5, 7-9, 17-21, 25-29)
const LAKE = set({ sky: 'day', fog: [30, 130], ground: null });
const lakeTex = T.water.clone(); lakeTex.needsUpdate = true; lakeTex.repeat.set(100, 100);
const waterM = lam({ map: lakeTex, color: 0xb8c8cc });
const lakeW = plane(LAKE, 600, 600, waterM, 0, 0, 0, -PI / 2, 0, 1, 1, 40, 40);
const DRY = new THREE.Color(0x8a7458), WET = new THREE.Color(0xb8c8cc);
// shore to the east (x > 46) and hills all round
const shore = new THREE.Mesh(uvs(new THREE.BoxGeometry(200, 1, 300, 10, 1, 10), 50, 75), lam({ map: T.grass })); shore.position.set(146, -0.3, 0); LAKE.add(shore);
hills(LAKE, { z: -150, h: [18, 36] }); hills(LAKE, { z: 160, h: [14, 30] });
for (let i = 0; i < 10; i++) { const c = cyl(LAKE, 0.5, 16, 20 + rnd() * 16, 5, lam(0x6f8272), -150 - rnd() * 20, 8, -140 + i * 30); c.scale.x = 0.5; }
forest(LAKE, scatter(60, 50, 110, -60, 60, [1.5, 2.6], (x, z) => !(Math.abs(z - 6) < 5)), 'oak');
// the island city
const CITY = group(LAKE);
const ISLE = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 2 * PI, r = 10 + 1.4 * Math.sin(i * 2.3); return [Math.cos(a) * r, Math.sin(a) * r * 0.85]; });
CITY.add(new THREE.Mesh(flatShape(ISLE, 0.18), lam({ map: T.dirt, color: 0xd8c8a0 })));
temple(CITY, 0, -1.5, 1.1); temple(CITY, -5.5, 3.5, 0.55);
const houses = []; for (let i = 0; i < 46; i++) { const a = rnd() * 2 * PI, r = 3 + rnd() * 6.2, x = Math.cos(a) * r * 1.05, z = Math.sin(a) * r * 0.85;
  if (Math.hypot(x, z + 1.5) < 4.6 || Math.hypot(x + 5.5, z - 3.5) < 2.2) continue; houses.push(house(CITY, x, z, { wall: 'plaster', roof: 'flat', w: 1.3 + rnd() * 0.8, d: 1.2 + rnd() * 0.6, h: 0.9 + rnd() * 0.5, ry: (rnd() > .5 ? 0 : PI / 2) })); }
// the east causeway (stone) with a wooden bridge over a gap at x 20-22; a north causeway fading into the haze
const stoneM = lam({ map: T.stone, color: 0xc8c0b0 });
box(LAKE, 10.6, 0.5, 1.8, stoneM, 15.1 - 0.4, 0.25, 0); box(LAKE, 24.4, 0.5, 1.8, stoneM, 34.2, 0.25, 0);
const bridge = group(LAKE, 19.8, 0.5, 0);   // hinged at the city side
for (let i = 0; i < 5; i++) box(bridge, 0.4, 0.1, 1.7, plankM, 0.2 + i * 0.42, 0, 0);
box(LAKE, 1.8, 0.5, 60, stoneM, -1, 0.25, -40); box(LAKE, 60, 0.5, 1.8, stoneM, -40, 0.25, 1);
// Cortés on the shore (generic: dark coat, no badge), and three Spanish soldiers for the causeway shots
const cortes = person({ coat: 0x2a2a2e, trousers: 0x3a3a3a, button: 0x6a6a6a, beard: true, hair: 0x2a1a10 }); LAKE.add(cortes.g);
const squad = [0, 1, 2].map(() => { const p = person(SPANISH); LAKE.add(p.g); return p; });
// the canoe fleet (wide shots) and the ships
const NC = 44, fleet = Array.from({ length: NC }, (_, i) => { const c = canoe(LAKE); const col = i % 11, row = Math.floor(i / 11);
  return { ...c, home: V(-4 + col * 1.3 + rnd() * 0.5, 0, -9.5 - row * 0.8), line: V(4 + col * 2.6 + rnd() * 0.6, 0, -17 - row * 1.6 - rnd() * 0.4), flee: V(-2 + col * 1.4 + rnd(), 0, -10 - row * 0.7 - rnd()), ph: rnd() * 6 }; });
const ships = Array.from({ length: 13 }, (_, i) => ({ ...brig(LAKE), x: 2 + i * 2.6 + (i % 2) * 0.6, z0: -44 - (i % 3) * 2.2, ph: rnd() * 6 }));
// the lone canoe (13 August) and its ship, west of the city
const lone = canoe(LAKE, { men: 2 }), king = person({ ...CLOAK, robe: 0xe8dcc0, cape: 0x2a6a5a, belt: 0xc8a040, trousers: 0xe8dcc0 });
box(king.head, 0.29, 0.06, 0.3, lam(0x2a6a5a), 0, 0.1, 0);   // a plain cloth headband (no emblem)
lone.g.add(king.g); king.g.position.set(0.05, 0.18, 0); king.g.rotation.y = -PI / 2;
const lship = brig(LAKE, { crew: 3 });
// smoke over roofs during the siege (no fire on people), thinning to nothing at "fell"
const smokes = [[3, 4], [-3, -6], [6, -3]].map(([x, z]) => smokeColumn(CITY, x, 1.2, z, { t0: L(17), t1: at('fell') + 0.6, color: 0x8a8680, size: 1.6, h: 9 }));
// today: grey blocks rise on the dry bed (L25)
const blocks = []; { const bm = [0x9a9a96, 0x8a8c90, 0xb0aca4, 0x7e8286].map((c) => lam(c));
  for (let i = 0; i < 260; i++) { const x = -60 + rnd() * 106, z = -70 + rnd() * 110; if (x > 40 && Math.abs(z) < 4) continue; const h = 0.8 + rnd() * (Math.hypot(x, z) < 14 ? 5 : 2.4);
    const b = box(LAKE, 1.2 + rnd() * 1.4, 1, 1.2 + rnd() * 1.4, bm[i % 4], x, 0, z); b.geometry.translate(0, 0.5, 0); blocks.push({ b, h, d: rnd() * 0.8 }); } }
const TODAY = at('today');
each((t) => {
  lakeTex.offset.set(t * 0.03, t * 0.012);
  // today: the water turns to dry earth and the city of blocks rises, the old city sinks away
  const dry = smooth(TODAY + 0.2, at('bed') + 0.2, t);
  waterM.color.copy(WET).lerp(DRY, dry); lakeW.material.map = dry > 0.5 ? T.dirt : lakeTex;
  blocks.forEach(({ b, h, d }) => { const k = smooth(TODAY + 0.6 + d, TODAY + 1.6 + d, t); b.visible = k > 0; b.scale.y = Math.max(0.01, h * k); });
  CITY.scale.y = Math.max(0.01, 1 - smooth(TODAY + 0.6, TODAY + 2.2, t));
  // Cortés: on the shore looking at the city (L02-L03), turning his head on "trap"
  cortes.g.visible = t < L(3); cortes.g.position.set(47.5, 0.2, 2.6); cortes.g.rotation.y = -PI / 2 - 0.15; walkPose(cortes, t, false);
  cortes.head.rotation.y = lerp(0, 0.35, smooth(at('trap') - 0.3, at('trap'), t));
  // the bridge: lifts on the second "raised"... first on "raised" (L05: the threat), the squad stopped at the gap
  const lift = smooth(at('raised') - 0.1, at('raised') + 0.6, t) * (t < L(5) + 0.1 ? 1 : 0) + (t >= L(5) ? 1 : 0);
  bridge.rotation.z = lift * 1.35;
  squad.forEach((p, i) => { p.g.visible = t >= L(4) - 0.5 && t < L(6); const stop = 22.9 + i * 1.0, walkK = smooth(L(4) - 0.5, at('raised') + 0.4, t);
    p.g.position.set(lerp(30 + i * 1.0, stop, walkK), 0.5, (i - 1) * 0.45); p.g.rotation.y = -PI / 2; walkPose(p, t + i * 0.2, walkK > 0.02 && walkK < 0.98, 1.8);
    if (walkK >= 0.98) { p.head.rotation.y = 0.5 * Math.sin((t - at('raised')) * 1.4 + i); p.arms[1].rotation.x = i === 1 ? -0.8 : 0; } });
  // the canoe fleet: out from the city on "canoes" (L13), race to the line, stop on "stopped", flee home after "chased"
  const out0 = at('canoes'), stopT = at('stopped'), flee0 = at('broke'), fleeK = smooth(flee0, LE(15) + 0.6, t);
  fleet.forEach((c, i) => { const go = smooth(out0 + (i % 11) * 0.06, stopT + 0.2, t);
    const p = c.home.clone().lerp(c.line, go).lerp(c.flee, fleeK);
    c.g.visible = t >= out0 - 0.1 && t < L(19) + 30 && t < TODAY + 0.6; c.g.position.set(p.x, 0.02 * Math.sin(t * 2 + c.ph), p.z);
    c.g.rotation.y = fleeK > 0.05 ? PI / 2 + 0.3 * Math.sin(c.ph) : -PI / 2 + 0.1 * Math.sin(c.ph);   // bow toward -z going out, +z fleeing
    const paddle = (go > 0.02 && go < 0.98) || (fleeK > 0.02 && fleeK < 0.98); c.ps.forEach((m, j) => { m.arms[0].rotation.x = paddle ? -0.9 + 0.6 * Math.sin(t * 7 + j + i) : -0.3; m.arms[1].rotation.x = paddle ? -0.9 - 0.6 * Math.sin(t * 7 + j + i) : -0.3; }); });
  // the thirteen ships: waiting in a line, sails furled; sails fill on "wind", they drive through the canoe line (to z -8) and stop
  const windK = smooth(at('wind'), at('wind') + 0.8, t), drive = smooth(at('wind') + 0.6, LE(15) + 0.4, t);
  ships.forEach((s) => { s.g.visible = t >= L(11) - 0.1 && t < TODAY + 0.6; s.g.position.set(s.x, 0.05 * Math.sin(t * 1.3 + s.ph), lerp(s.z0, -12 - (s.z0 + 44) * 0.4, drive)); s.g.rotation.set(0.015 * Math.sin(t + s.ph), -PI / 2, 0.02 * Math.sin(t * 0.8 + s.ph)); s.setSail(windK, t); s.rowOars(t, drive > 0 && drive < 0.95); });
  // the lone canoe and the ship coming alongside (L21-L24), west of the city
  const a21 = L(19); lone.g.visible = t >= a21 - 0.1 && t < TODAY + 0.6; lship.g.visible = lone.g.visible;
  const along = smooth(a21, at('canoe') + 0.6, t), tow = smooth(L(22), L(23), t);
  lone.g.position.set(-22 + tow * 3, 0.02 * Math.sin(t * 2), -14 + along * 1.5); lone.g.rotation.y = PI / 2 + 0.4;
  lship.g.position.set(lerp(-40, -22.8, along) + tow * 3, 0.04 * Math.sin(t * 1.3), lerp(-24, -16.2, along)); lship.g.rotation.y = lerp(-0.6, PI / 2 + 0.4 - PI / 2 + 0.0, along) - 0.6 * (1 - along);
  lship.setSail(1 - along * 0.85, t); lship.rowOars(t, false);
  lone.ps.forEach((m) => { m.arms[0].rotation.x = -0.3; m.arms[1].rotation.x = -0.3; });
  king.arms[0].rotation.set(0, 0, 0.15); king.arms[1].rotation.set(0, 0, -0.15); king.head.rotation.y = 0.4 * smooth(at('canoe'), at('canoe') + 0.5, t);
});

// ============================================================ SET 3: the map table (shots 6, 22-23)
const M = mapTable({ w: 6.4, h: 10.4 });
M.land([[-3.2, -5.2], [3.2, -5.2], [3.2, 5.2], [-3.2, 5.2]]);
const LK = [[-2.3, -3.8], [-0.6, -4.3], [1.4, -3.6], [2.4, -1.6], [2.0, 0.8], [2.5, 3.0], [1.0, 4.4], [-1.2, 4.0], [-2.5, 2.2], [-2.0, 0.2], [-2.7, -1.8]];
M.map.add(new THREE.Mesh(flatShape(LK, 0.022), lam({ map: T.mapWater, color: 0xc0d0ff })));
const MI = [[-0.65, -0.5], [-0.2, -0.75], [0.35, -0.55], [0.5, 0], [0.3, 0.5], [-0.25, 0.6], [-0.6, 0.25]];
M.map.add(new THREE.Mesh(flatShape(MI, 0.03), lam({ color: 0xd8c8a0, emissive: 0x1a140a })));
for (let i = 0; i < 10; i++) box(M.map, 0.08, 0.06 + rnd() * 0.05, 0.08, lam(0xf0e8d4), -0.4 + rnd() * 0.8, 0.06, -0.4 + rnd() * 0.8);
box(M.map, 0.22, 0.14, 0.22, lam(0xe8dcc0), 0, 0.1, -0.05);
// causeways draw themselves on "causeway" (L04)
const CW = at('causeway');
[[[0.45, 0.05], [2.25, 0.0]], [[-0.62, 0.0], [-2.2, 0.1]], [[0.0, -0.7], [-0.1, -4.1]], [[-0.1, 0.55], [-0.15, 2.2], [-0.5, 3.9]]].forEach((p, i) => M.line(p, { dashed: false, color: 0xd8ccb0, width: 0.07, t0: CW + i * 0.12, t1: CW + 0.6 + i * 0.12 }));
// the thirteen ship tokens pop in on "key" (L18) around the island; the ring of the siege draws on "besieged" (L19)
const tokens = Array.from({ length: 13 }, (_, i) => { const a = i / 13 * 2 * PI + 0.2, r = 1.3 + (i % 2) * 0.35, g = group(M.map, Math.cos(a) * r * 1.05, 0.04, Math.sin(a) * r * 1.5);
  box(g, 0.34, 0.08, 0.12, lam(0x5a3e28), 0, 0.04, 0); prism(g, 0.02, 0.28, 0.22, lam({ color: 0xf6f0e0, emissive: 0x3a3830 }), 0, 0.08, 0, PI / 2); g.rotation.y = -a; g.userData.k = 1.8; return { g, i }; });
const KEY = at('key');
M.line([...LK, LK[0]].map(([x, z]) => [x * 1.1, z * 1.07]), { dashed: true, color: 0xd23a2e, width: 0.07, t0: at('besieged'), t1: LE(17) });
each((t) => { tokens.forEach(({ g, i }) => { const k = lin(KEY - 0.6 + i * 0.07, KEY - 0.3 + i * 0.07, t); g.visible = k > 0; g.scale.setScalar(Math.max(0.01, 1.8 * backOut(k))); }); });

// ============================================================ SET 4: the night causeway (shot 10)
const NIGHT = set({ sky: 'night', fog: [20, 90], ground: 'water' });
box(NIGHT, 80, 0.5, 2.0, stoneM, 20, 0.25, 0);
for (let i = 0; i < 18; i++) { const x = -22 - rnd() * 14, z = -8 + rnd() * 16; house(NIGHT, x, z, { wall: 'plaster', roof: 'flat', w: 1.6, d: 1.4, h: 1 + rnd() }); }
temple(NIGHT, -30, -2, 1.0);
const night = Array.from({ length: 6 }, (_, i) => { const p = person(i % 3 ? SPANISH : { ...CLOAK, robe: 0xa8463a, trousers: 0xa8463a }); NIGHT.add(p.g); if (i % 2 === 0) torch(p.hands[1]); return { p, i }; });
each((t) => { night.forEach(({ p, i }) => { const x = -8 + i * 1.6 + (t - L(5)) * 1.9; p.g.position.set(x, 0.5, (i % 2 ? 0.45 : -0.45)); p.g.rotation.y = PI / 2; walkPose(p, t + i * 0.3, true, 2.2); if (i % 2 === 0) p.arms[1].rotation.x = -1.2; }); });

// ============================================================ SET 5: the canal down to the lake (shots 14-16)
const CANAL = set({ sky: 'day', fog: [30, 120], ground: 'dirt' });
plane(CANAL, 3.4, 70, waterM, 0, 0.05, -5, -PI / 2, 0, 1, 20, 2, 20);
for (const s of [-1, 1]) { box(CANAL, 0.4, 0.6, 70, lam({ map: T.logs, color: 0xb09070 }), s * 1.9, 0.3, -5); for (let i = 0; i < 12; i++) { const c = cyl(CANAL, 0.4, 1.4, 0.9, 6, lam(0x7a5e3c), s * (3.6 + rnd() * 0.8), 0.3, 28 - i * 5.2); c.scale.z = 1.6; } }
plane(CANAL, 300, 200, waterM, 0, 0.06, -140, -PI / 2, 0, 50, 34, 20, 20);
hills(CANAL, { z: -110, h: [16, 32] }); forest(CANAL, scatter(40, -50, 50, -38, 40, [1.4, 2.4], (x) => Math.abs(x) > 8), 'oak');
const diggers = [[-2.7, 18], [2.7, 15], [-2.9, 11], [2.6, 7], [-2.7, 3], [2.8, -1], [-2.6, 22], [2.7, 24]].map(([x, z], i) => { const p = person(CLOAK); p.g.position.set(x, 0, z); p.g.rotation.y = x < 0 ? PI / 2 : -PI / 2; CANAL.add(p.g); const st = group(p.hands[1]); box(st, 0.05, 0.9, 0.05, lam(0x6a4a2c), 0, -0.3, 0.05); box(st, 0.22, 0.2, 0.04, lam(0x8a8a80), 0, -0.8, 0.05); return { p, i }; });
const cship = brig(CANAL, { crew: 3 });
each((t) => {
  diggers.forEach(({ p, i }) => { const k = Math.abs(Math.sin(t * 3 + i)); p.arms[1].rotation.x = -0.4 - 1.0 * k; p.arms[0].rotation.x = -0.6 - 0.6 * k; p.head.rotation.x = 0.35; });
  const k = smooth(L(9) - 0.3, at('lake', 2) + 0.5, t); cship.g.visible = true; cship.g.position.set(0, 0.05, lerp(14, -42.5, k)); cship.g.rotation.y = PI / 2; cship.setSail(0.1, t); cship.rowOars(t, true);
});
splash(CANAL, 0, 0.1, -40.5, at('lake', 2), { n: 12, r: 1.6, h: 1.5 });

// ============================================================ SET 6: a street inside the city (shots 16, 24)
const STREET = set({ sky: 'grey', fog: [14, 60], ground: 'water' });
for (const s of [-1, 1]) { box(STREET, 3, 0.4, 60, lam({ map: T.dirt, color: 0xd8c8a0 }), s * 3.2, 0.2, -10); for (let i = 0; i < 9; i++) house(STREET, s * 6, 12 - i * 4.2, { wall: 'plaster', roof: 'flat', w: 3.2, d: 3.6, h: 1.8 + (i % 3) * 0.4, ry: s * -PI / 2 }); }
temple(STREET, 0, -34, 1.1);
const tied = [[-1.2, 4, 0.1], [1.1, -1, -0.15], [-1.1, -6, 0.05]].map(([x, z, r]) => { const c = canoe(STREET, { men: 0 }); c.g.position.set(x, 0.02, z); c.g.rotation.y = PI / 2 + r; return c; });
plane(STREET, 0.9, 1.6, lam(0xc8a45a), 3.0, 0.42, 6, -PI / 2, 0.2);   // a sleeping mat by a door
const drinker = person({ ...CLOAK, robe: 0xd8d0bc, trousers: 0xd8d0bc }); STREET.add(drinker.g);
each((t) => {
  drinker.g.visible = t >= L(18) - 0.1; drinker.g.position.set(1.95, -0.15, 2.0); drinker.g.rotation.y = -PI / 2;
  for (const l of drinker.legs) l.rotation.x = -1.5;   // kneeling at the edge
  const sc = Math.abs(Math.sin((t - L(18)) * 2.2)); drinker.arms[0].rotation.x = -0.6 - 0.9 * sc; drinker.arms[1].rotation.x = -0.6 - 0.9 * sc; drinker.head.rotation.x = 0.3 + 0.2 * sc;
  tied.forEach((c, i) => c.g.position.y = 0.02 * Math.sin(t * 1.5 + i));
});

// ============================================================ shots (cut on words)
const sm = (k) => smooth(0.1, 0.9, k);
const C1 = at('city'), PX = (t) => 40 - ((t * SPEED + 33.4) % SPAN);
shot(0, ROAD, [[PX(0) - 1.4, 1.25, 4.0], [PX(0), 1.75, 0.35]], [[PX(C1) - 1.4, 1.25, 4.0], [PX(C1), 1.75, 0.35]]);                                   // porters pass close with planks
shot(at('city'), ROAD, [[-14, 6.5, 10], [12, 1.5, -2]], [[-15, 7.5, 12], [16, 1.5, -2]], { ease: 'out' });                 // the column, long view
shot(at('lake'), LAKE, [[54, 4.2, 9], [0, 2.2, -1]], [[51, 3.8, 8], [0, 2.2, -1]]);                                         // the island city from the shore
shot(at('tenochtitlan'), LAKE, [[14, 6, 12], [0, 2.4, -1.5]], [[11, 5.5, 11], [0, 2.6, -1.5]]);                             // the temple, the houses
shot(at('man'), LAKE, [[50.6, 1.9, 5.4], [47.5, 1.6, 2.6]], [[50.2, 1.85, 5.0], [47.4, 1.6, 2.6]]);                            // Cortés on the shore
shot(L(2), LAKE, [[49.5, 2.3, -0.4], [20, 1.2, 0]], [[48.5, 2.2, -0.3], [20, 1.2, 0]]);                                        // over his shoulder down the causeway
shot(at('trap'), M.set, [[0, 12.5, 0.2], [0, 0, 0.2]], [[0, 11.0, 0.15], [0, 0, 0.15]], { ease: 'out', up: 'map' });             // the map: causeways draw
shot(at('bridges'), LAKE, [[23.5, 1.6, 3.6], [20.6, 0.6, 0]], [[23.2, 1.5, 3.3], [20.6, 0.6, 0]]);                              // the bridge over the gap
shot(at('raised'), LAKE, [[25.5, 2.2, 4.2], [21, 1.0, 0]], [[25.3, 2.1, 3.9], [21, 1.0, 0]]);                                   // the bridge lifts, soldiers stopped
shot(at('starved'), LAKE, [[28, 5, 9], [16, 0.8, 0]], [[29, 5.6, 10], [16, 0.8, 0]]);                                            // wide: the gap, the city beyond
shot(L(5), NIGHT, [[10, 3.2, 7], [0, 1.0, 0]], [[12, 3.0, 6.5], [3, 1.0, 0]]);                                                    // night: the Spanish hurry out
shot(at('driven'), NIGHT, [[6, 1.4, 3.2], [1, 1.3, 0]], [[8.5, 1.4, 3.2], [3.5, 1.3, 0]]);
shot(L(6), ROAD, [[YARD.x + 1.5, 4.6, YARD.z + 8.5], [YARD.x, 1.0, YARD.z]], [[YARD.x + 1.0, 4.2, YARD.z + 7.6], [YARD.x, 1.0, YARD.z]]);   // the hull frame
shot(at('tlaxcala'), ROAD, [[YARD.x - 5.5, 2.4, YARD.z + 4.5], [YARD.x + 0.5, 1.0, YARD.z - 0.5]], [[YARD.x - 5.9, 2.4, YARD.z + 4.0], [YARD.x + 0.5, 1.0, YARD.z - 0.5]]);   // builders
shot(L(8), ROAD, [[30, 9, 14], [-10, 1, 0]], [[34, 9.5, 15], [-14, 1, 0]], { ease: 'out' });                                     // the long column
shot(at('six'), ROAD, [[4, 1.0, -4.2], [-6, 2.0, 1]], [[2.5, 1.0, -4.2], [-7.5, 2.0, 1]]);                                       // low, from the other side
shot(L(9), CANAL, [[-0.8, 2.4, 25], [-1.6, 0.9, 15]], [[-0.8, 2.4, 23.5], [-1.6, 0.9, 13.5]]);   // the diggers by the canal, the ship behind
shot(at('canal'), CANAL, [[0, 9, 4], [0, 0, -30]], [[0, 8, -6], [0, 0, -40]], { ease: 'out' });   // the canal to the lake
shot(L(10), STREET, [[0, 1.3, 14], [0, 1.0, -6]], [[0, 1.2, 11.5], [0, 1.0, -8]]);                                                // an empty street of water
shot(L(11), LAKE, [[14, 4.5, -4], [2, 0.6, -11]], [[14.5, 4.6, -5], [6, 0.6, -15]]);                                         // canoes pour out
shot(at('five'), LAKE, [[18, 14, 4], [16, 0, -20]], [[18, 15, 5], [16, 0, -21]], { ease: 'out' });                              // many canoes
shot(L(12), LAKE, [[20, 2.2, -10], [18, 0.8, -22]], [[20, 2.1, -11], [18, 0.8, -23]]);                                            // racing at the ships
shot(at('stopped'), LAKE, [[34, 6, -14], [16, 0.8, -30]], [[34, 6, -15], [16, 0.8, -30]]);                                        // two lines, still water
shot(L(13), LAKE, [[16, 0.7, -20.5], [16, 1.2, -44]], [[16, 0.68, -21.0], [16, 1.2, -44]]);                                       // low between them: nothing moves
shot(L(14), LAKE, [[13.5, 3.0, -37], [10, 3.4, -44]], [[13.2, 3.2, -36], [10, 3.4, -42]]);                                        // the sails fill
shot(L(15), LAKE, [[30, 4.5, -6], [16, 0.8, -22]], [[30, 4.8, -5], [14, 0.8, -18]]);                                              // through the canoe line
shot(at('chased'), LAKE, [[8, 7, -30], [2, 1.5, -8]], [[8, 7.5, -32], [1, 1.5, -6]]);                                             // chased back to the houses
shot(L(16), M.set, [[0, 9.5, 0.1], [0, 0, 0.1]], [[0, 8.0, 0.05], [0, 0, 0.05]], { ease: 'out', up: 'map' });                    // ship tokens round the island
shot(L(17), M.set, [[0, 12.5, 0.2], [0, 0, 0.2]], [[0, 11.8, 0.2], [0, 0, 0.2]], { ease: 'out', up: 'map' });                      // the ring of the siege
shot(at('besieged'), LAKE, [[20, 9, 16], [0, 1.5, -2]], [[17, 9, 15], [0, 1.5, -2]]);                                             // smoke over the city
shot(L(18), STREET, [[-1.8, 1.7, 5.6], [1.9, 0.6, 2.0]], [[-1.6, 1.65, 5.2], [1.9, 0.6, 2.0]]);                                     // drinking the salt water
shot(L(19), LAKE, [[-14, 3.5, -8], [-24, 1.2, -16]], [[-15, 3.2, -9], [-23, 1.2, -15]]);                                          // a ship comes alongside a canoe
shot(L(20), LAKE, [[-20.4, 2.2, -8.9], [-22.0, 1.1, -12.5]], [[-20.6, 2.2, -9.2], [-22.0, 1.15, -12.5]]);                        // Cuauhtémoc in the canoe
shot(L(21), LAKE, [[-12, 6, -4], [-22, 1, -15]], [[-12.5, 6.5, -4.5], [-21, 1, -15]]);                                           // ship and canoe together
shot(at('aztec', 3), LAKE, [[-18.5, 2.6, -8.2], [-22.4, 1.0, -14]], [[-18.8, 2.7, -8.5], [-22.4, 1.0, -14]]);
shot(L(22), LAKE, [[30, 7, 12], [0, 2.5, -1]], [[34, 7.4, 13], [0, 2.5, -1]]);                                                     // the city falls quiet
shot(L(23), LAKE, [[54, 4.2, 9], [0, 2.2, -1]], [[56, 6.5, 12], [0, 1.6, -1]], { ease: 'out' });                                 // the same shore view: the lake drains, blocks rise

// ------------------------------------------------------------ overlays
flash(at('lake')); flash(at('trap')); flash(at('bridges')); flash(L(5)); flash(L(6)); flash(L(9)); flash(L(10)); flash(L(11)); flash(L(16)); flash(at('besieged')); flash(L(18)); flash(L(19)); flash(L(23));
label('Tenochtitlan', at('tenochtitlan'), at('man'));
label('Hernan Cortes', at('hernán'), L(2) + 0.6);
label('Tlaxcala', at('tlaxcala'), LE(7) + 0.2);
label('Cuauhtemoc', at('cuauhtémoc'), LE(20) + 0.2);
emph('warships', 'trap', ['raised', 2], 'smallpox', 'wind', 'key', 'fell', 'gone');
