// "The Outlaw Who Named Greenland" (Iceland and Greenland, about 982-985; Landnámabók II.14, Eirik the Red's Saga ch. 2,
// Íslendingabók ch. 6). Erik hides from the men hunting him, the feud over the hall beams that made him an outlaw, the voyage to a
// coast of glaciers, three years of exploring, the name chosen to draw settlers, the fleet (only fourteen arrived), the colony, and
// the ice that covers four fifths of the island today. Sets: CREEK, FARM (Iceland: valley, Erik's island farm, Thorgest's farm,
// the assembly, the settlers), FIELD, MAP, SEA, ICE (the glacier coast), FJORD. Nobody is struck on screen: after the fight only two
// dropped spears and shields lie in the grass; the lost ship tips and sinks with nobody aboard. Plain clothes, no helmets with horns,
// no flags or symbols, no readable text.
const { THREE, at, lineStart, lineEnd, PI, rnd, clamp, smooth, lin, lerp, backOut, V, lam, basic, T, box, plane, cyl, ball, prism,
  group, each, set, hills, forest, scatter, person, walkPose, OUTFIT, horse, longship, row, spear, shield, fence, smokeColumn, weather,
  crowd, mapTable, shot, flash, label, year, emph } = window.LP;

const L = (i) => lineStart(i);
const SEARCHED = at('searched'), ERIK = at('erik'), ICELAND = at('iceland'), THORGEST = at('thorgest'), ASKED = at('asked'), GIVE = at('give');
const TOOK = at('took'), CAME = at('came'), FIGHT = at('fight'), OUTLAWED = at('outlawed'), GLIMPSED = at('glimpsed'), OCEAN = at('ocean');
const SOUTH = at('south'), NAMES = at('names'), NAME = at('name'), PEOPLE = at('people'), SHIPS = at('ships'), FOURTEEN = at('fourteen');
const LOST = at('lost'), OTHERS = at('others'), LONGER = at('longer'), ICE = at('ice');

// ------------------------------------------------------------ people (generic Norse figures, plain colours; never a likeness)
const ERIK_O = { shirt: 0x6a5a3a, trousers: 0x4a3a2a, belt: 0x2a1c12, cape: 0x9a2a1e, hair: 0xc0501e, beard: true };
const THOR_O = { shirt: 0x4a5a6a, trousers: 0x3a3a3a, belt: 0x1a1612, cape: 0x2a3a4a, hair: 0x6a5a4a, beard: true };
const MAN = (i) => ({ shirt: [0x7a6a4a, 0x5a6a5a, 0x8a7a5a, 0x6a5a4a, 0x7a5a4a][i % 5], trousers: [0x5a4a3a, 0x4a4a3a, 0x6a5a44][i % 3], belt: 0x2a1c12,
  hair: [0x8a6a3a, 0x5a3a20, 0xb07a3a, 0x3a2818, 0x9a8a6a][i % 5], beard: i % 2 === 0, cape: i % 3 ? undefined : [0x5a6a4a, 0x6a3a2a][i % 2] });
const HUNTER = { ...OUTFIT.viking, hat: 'cone', hatM: 0x8a8a8a, cape: 0x4a4a3a };
const beamM = lam({ map: T.plank, color: 0xc09a68 });
// two (or three) people carrying one long beam on their right shoulders; walks along local +z
function carry(S, outfits) {
  const g = group(S), ps = outfits.map((o, i) => { const p = person(o); g.add(p.g); p.g.position.set(0, 0, 1.3 - i * 1.3); p.arms[1].rotation.set(-2.7, 0, 0.15); return p; });
  box(g, 0.2, 0.2, 1.3 * outfits.length + 0.6, beamM, 0.27, 1.66, 1.3 - (outfits.length - 1) * 0.65);
  return { g, ps };
}
// an Icelandic turf house: low stone-and-turf walls, a grass roof, a dark door on +z
function turf(S, x, z, { w = 4.4, d = 3.2, h = 1.5, ry = 0 } = {}) {
  const g = group(S, x, 0, z, ry);
  box(g, w, h, d, lam({ map: T.stone, color: 0xa89a80 }), 0, h / 2, 0); prism(g, w + 0.4, 1.3, d + 0.4, lam({ map: T.grass }), 0, h, 0);
  box(g, 0.75, 1.25, 0.06, lam(0x2e2218), 0, 0.62, d / 2 + 0.03);
  return g;
}

// ============================================================ SET CREEK: the hidden ship (L01-L02)
const CREEK = set({ sky: 'grey', fog: [22, 120], ground: 'water' });
const rockM = lam({ map: T.stone, color: 0x8a8c84 }), mossM = lam({ map: T.grass, color: 0xa8b090 });
for (const s of [-1, 1]) {
  box(CREEK, 6, 2.6, 30, rockM, s * 6.4, 1.3, -6); plane(CREEK, 6, 30, mossM, s * 6.4, 2.61, -6, -PI / 2, 0, 3, 12);
  for (let z = -20; z <= 8; z += 1.9) { const h = 2.3 + rnd() * 0.8, r = 0.9 + rnd() * 0.6; cyl(CREEK, r * 0.7, r, h, 6, rockM, s * (3.6 + rnd() * 0.4), h / 2 - 0.1, z); }
}
box(CREEK, 14, 2.8, 4, rockM, 0, 1.4, -21); plane(CREEK, 14, 4, mossM, 0, 2.81, -21, -PI / 2);
for (const [x, z, r] of [[-40, -70, 12], [36, -80, 16], [-80, -40, 10], [70, -30, 9], [10, -110, 18]]) { const c = cyl(CREEK, r * 0.6, r, 4, 7, lam(0x7c8a78), x, 1.2, z); c.scale.z = 0.6; }
const hideShip = longship(CREEK, { len: 9 }); hideShip.g.rotation.y = PI / 2; hideShip.g.position.set(0, 0, -3); hideShip.sail.visible = false;
const erikC = person({ ...ERIK_O }); CREEK.add(erikC.g); erikC.g.position.set(0.25, 0.08, 0.6); erikC.g.rotation.y = 0.3;
for (const l of erikC.legs) l.rotation.x = -1.4;
const friendShip = longship(CREEK, { len: 8, sail: [0x2a4a6a, 0xe8dcc0] }); friendShip.g.rotation.y = -PI / 2;
const LEAVE0 = L(8) - 0.3, LEAVE1 = GLIMPSED + 0.3;
const hunters = [0, 1, 2].map(() => { const p = person(HUNTER); CREEK.add(p.g); spear(p.hands[1]); return p; });
each((t) => {
  const out = t >= LEAVE0 - 0.5, k = lin(LEAVE0, LEAVE1, t);
  hideShip.sail.visible = out; hideShip.g.rotation.y = out ? -PI / 2 : PI / 2; hideShip.g.position.set(0, 0.04 * Math.sin(t * 1.3), out ? lerp(-1, 15, k) : -3);
  hideShip.g.rotation.z = 0.015 * Math.sin(t * 1.1); row(hideShip, t, out ? 0.8 : 0);
  friendShip.g.visible = out; friendShip.g.position.set(8.5, 0.05 * Math.sin(t * 1.2 + 1), lerp(10, 22, k)); row(friendShip, t + 0.3, 0.8);
  erikC.g.visible = !out; hunters.forEach((p) => { p.g.visible = !out; });
  // Erik crouches at the stern, faces the creek mouth; he looks up at the ridge on "Erik" and freezes
  const up = smooth(ERIK - 0.2, ERIK + 0.4, t); erikC.head.rotation.set(-0.5 * up, -0.7 * up, 0); erikC.g.position.y = 0.08 + 0.04 * Math.sin(t * 1.3);
  hunters.forEach((p, i) => { const z = lerp(-12, 2, lin(-0.5, L(2), t)) - i * 1.5; p.g.position.set(-5.2 - (i % 2) * 0.7, 2.6, z); p.g.rotation.y = 0;
    walkPose(p, t + i * 0.3, true, 1.2); p.head.rotation.y = -0.9 + 0.35 * Math.sin(t * 0.7 + i); });
});

// ============================================================ SET FARM: Iceland (valley, Erik's island farm, Thorgest's farm, assembly, settlers)
const FARM = set({ sky: 'day', fog: [30, 160], ground: 'grass' });
hills(FARM, { z: -95, h: [16, 34], colors: [0x7a7a6e, 0x6e7468, 0x86847a] });
for (let x = -140; x < 150; x += 26) { const hh = 22 + rnd() * 10; cyl(FARM, 0.5, 6, 4, 6, lam(0xeef2f4), x + 6, hh - 2.5, -102); }   // snow on the far peaks
plane(FARM, 70, 50, lam({ map: T.water, color: 0xb8c8cc }), 50, 0.03, -36, -PI / 2, 0, 20, 14, 10, 10);   // the sea behind Erik's island farm
// the valley farm (L03)
turf(FARM, 0, -9); turf(FARM, 5.5, -11, { w: 3, d: 2.6 }); fence(FARM, -6, -5.5, -1.5, -5.5);
const horseV = horse(FARM, 0x6a4a2e, 0x2a1a10);
// Erik's island farm (L04)
turf(FARM, 40, -4, { w: 6, d: 4, h: 1.8 });
// Thorgest's farm (L04-L06)
turf(FARM, -40, -5, { w: 6, d: 4, h: 1.8 }); turf(FARM, -46, -9, { w: 3.4, d: 2.8 });
const leaning = group(FARM, -41.6, 0, -2.85); for (let i = 0; i < 3; i++) box(leaning, 0.2, 3.0, 0.2, beamM, i * 0.34, 1.35, 0.15, -0.22, 0, 0.04 * (i - 1));
const thor = person(THOR_O); FARM.add(thor.g);
const tMen = [3, 4].map((i) => { const p = person(MAN(i)); FARM.add(p.g); return p; });
const erikF = person(ERIK_O); FARM.add(erikF.g);
const carryA = carry(FARM, [MAN(0), ERIK_O]);                       // L04: the beam goes to Thorgest
const carryB = carry(FARM, [MAN(1), ERIK_O, MAN(2)]);               // L06: the beams come back
// the assembly (L08): a ring of men on open ground, Erik in the middle
const AS = V(0, 0, 40), ring = Array.from({ length: 14 }, (_, i) => { const p = person(MAN(i)); FARM.add(p.g); const a = i / 14 * 2 * PI;
  p.g.position.set(AS.x + Math.sin(a) * 4.6, 0, AS.z + Math.cos(a) * 4.6); p.g.rotation.y = a + PI; return p; });
for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI + 0.2; box(FARM, 0.6, 0.45, 0.5, rockM, AS.x + Math.sin(a) * 6.2, 0.2, AS.z + Math.cos(a) * 6.2, 0, a, 0); }
const elder = ring[7];   // stands at the far side of the ring (a = PI), facing Erik and the camera
// the settlers (L14-L15): Erik on a rock, a crowd gathers in rows
const STP = V(30, 0, 40); box(FARM, 1.6, 0.6, 1.4, rockM, STP.x, 0.3, STP.z);
crowd(FARM, MAN(0), { rows: 7, cols: 9, x: STP.x, z: STP.z + 2.6, face: PI, first: 2, t0: L(13) - 0.3, more: PEOPLE - 0.3, dt: 0.22 }).forEach((p) => { p.im.frustumCulled = false; });
each((t) => {
  // Erik: valley (L03), Thorgest's door (L05), the assembly (L08), the settlers' rock (L14-L15); hidden while he is in a carry group
  const valley = t < L(3), door = t >= L(4) && t < L(5), asm = t >= L(7) && t < L(8), rock = t >= L(13) - 0.3 && t < L(15);
  erikF.g.visible = valley || door || asm || rock; for (const a of erikF.arms) a.rotation.set(0, 0, 0); erikF.head.rotation.set(0, 0, 0);
  horseV.g.visible = valley;
  if (valley) { const k = lin(L(2) - 0.4, lineEnd(2) + 0.3, t); erikF.g.position.set(-0.6, 0, lerp(-5.4, 3.8, k)); erikF.g.rotation.y = 0; walkPose(erikF, t, true, 1.3);
    erikF.head.rotation.x = 0.25; erikF.arms[1].rotation.x = -0.5;
    horseV.g.position.set(0.5, 0, lerp(-5.8, 3.4, k)); horseV.g.rotation.y = -PI / 2; horseV.legs.forEach((l, i) => { l.rotation.z = 0.35 * Math.sin(t * 2 * PI * 1.3 + (i < 2 ? 0 : PI) + (i % 2) * 0.6); }); }
  if (door) { erikF.g.position.set(-40, 0, -0.6); erikF.g.rotation.y = PI; walkPose(erikF, t, false);
    erikF.arms[1].rotation.set(-1.25 * smooth(ASKED - 0.15, ASKED + 0.3, t), 0, 0); }
  if (asm) { erikF.g.position.copy(AS); erikF.g.rotation.y = 0; walkPose(erikF, t, false); erikF.head.rotation.x = 0.35 * smooth(OUTLAWED, OUTLAWED + 0.5, t); }
  if (rock) { erikF.g.position.set(STP.x, 0.6, STP.z); erikF.g.rotation.y = 0; walkPose(erikF, t, false);
    erikF.arms[1].rotation.x = -2.6 * smooth(NAME - 0.25, NAME + 0.2, t); erikF.arms[0].rotation.x = -0.9 * smooth(PEOPLE - 0.2, PEOPLE + 0.3, t); }
  // L04: Erik and a man carry a beam out of his hall (to "Thorgest"), then up to Thorgest's door
  const a4 = t >= L(3) - 0.3 && t < L(4); carryA.g.visible = a4;
  if (a4) { if (t < THORGEST) { const k = lin(L(3) - 0.3, THORGEST, t); carryA.g.position.set(40, 0, lerp(-1.4, 2.4, k)); carryA.g.rotation.y = 0; }
    else { const k = lin(THORGEST, lineEnd(3), t); carryA.g.position.set(-40, 0, lerp(5.4, 0.2, k)); carryA.g.rotation.y = PI; }
    carryA.ps.forEach((p, i) => walkPose(p, t + i * 0.25, true, 1.3)); }
  // Thorgest at his door from L04; turns his back on "give"; with two men he comes after the beams on "came"
  const chase = t >= CAME - 0.1 && t < L(6);
  thor.g.visible = t >= L(3) && t < L(6); tMen.forEach((p) => { p.g.visible = chase; });
  if (!chase) { thor.g.position.set(-40, 0, -2.5); const back = smooth(GIVE - 0.1, GIVE + 0.5, t); thor.g.rotation.y = lerp(0, PI, back) * (t >= L(4) ? 1 : 0); walkPose(thor, t, false);
    thor.arms[0].rotation.set(-0.5 * (t >= L(4) && t < GIVE ? 1 : 0), 0, 0); }
  else { const k = lin(CAME - 0.1, L(6), t); thor.g.position.set(lerp(-41, -37.5, k), 0, lerp(-1.6, 0.6, k)); thor.g.rotation.y = 1.9; walkPose(thor, t, true, 1.8);
    tMen.forEach((p, i) => { p.g.position.set(lerp(-42.6, -39.2, k) - i * 0.9, 0, lerp(-2.4, -0.2, k) - i * 0.5); p.g.rotation.y = 1.9; walkPose(p, t + i * 0.3, true, 1.8); }); }
  // L06: the beams leave the wall on "took", carried off to the right
  const b6 = t >= TOOK - 0.1 && t < L(6); carryB.g.visible = b6; leaning.visible = t < TOOK - 0.1 || t >= L(6);
  if (b6) { const k = lin(TOOK - 0.1, L(6), t); carryB.g.position.set(lerp(-40.6, -33.5, k), 0, lerp(-1.4, 1.6, k)); carryB.g.rotation.y = 1.9; carryB.ps.forEach((p, i) => walkPose(p, t + i * 0.25, true, 1.6)); }
  // L05 (before "took"): Erik and two men arrive at Thorgest's farm
  // the assembly: the elder raises his arm on "outlawed"; the ring is still
  ring.forEach((p, i) => { walkPose(p, t, false); p.head.rotation.y = 0.15 * Math.sin(i * 1.7); });
  elder.arms[1].rotation.x = -2.5 * smooth(OUTLAWED - 0.2, OUTLAWED + 0.25, t);
});
// Erik and two men walking in to Thorgest's farm (L06, before "took")
const arrive = [ERIK_O, MAN(1), MAN(2)].map((o) => { const p = person(o); FARM.add(p.g); return p; });
each((t) => { const on = t >= L(5) - 0.2 && t < TOOK - 0.1; arrive.forEach((p, i) => { p.g.visible = on; const k = lin(L(5) - 0.3, TOOK - 0.1, t);
  p.g.position.set(lerp(-34, -39.4, k) + i * 0.9, 0, lerp(3.2, 0.0, k) + i * 0.6); p.g.rotation.y = -2.0; walkPose(p, t + i * 0.3, k < 1, 1.6); }); });

// ============================================================ SET FIELD: after the fight (L07): dropped spears and shields, nobody on screen
const FIELD = set({ sky: 'grey', fog: [14, 70], ground: 'grass' });
fence(FIELD, -8, -3.5, 8, -3.5); turf(FIELD, -7, -16, { w: 5, d: 3.6 }); hills(FIELD, { z: -70, h: [12, 24], colors: [0x707468, 0x7a7c72] });
for (const [x, z, ry] of [[-0.6, 0.4, 1.3], [0.9, -0.8, -1.7]]) { const g = group(FIELD, x, 0.04, z, ry); const sp = spear(g); sp.rotation.set(PI / 2, 0, 0); sp.position.set(0, 0, -0.5); }
for (const [x, z, c] of [[-1.3, -0.9, 0xb02a2a], [1.5, 0.5, 0xc8a040]]) { const g = group(FIELD, x, 0.06, z); const sh = shield(g, c); sh.rotation.set(-PI / 2 + 0.15, 0, 0); }
const tufts = []; for (let i = 0; i < 40; i++) tufts.push(box(FIELD, 0.06, 0.25, 0.06, lam(0x7a9a4a), (rnd() - .5) * 8, 0.12, (rnd() - .5) * 6));
each((t) => { tufts.forEach((m, i) => { m.rotation.z = 0.3 * Math.sin(t * 2.4 + i); }); });

// ============================================================ SET MAP: Iceland and Greenland on a parchment map
const M = mapTable({ w: 6.4, h: 10.4 });
const GL = [[-2.6, -5.1], [-0.6, -5.2], [1.0, -4.6], [1.4, -3.4], [1.0, -2.2], [1.3, -1.0], [0.9, 0.2], [0.6, 1.4], [0.3, 2.4], [-0.2, 3.3], [-0.5, 3.75],
  [-0.9, 3.3], [-1.3, 2.2], [-1.6, 1.0], [-2.0, -0.2], [-2.3, -1.6], [-2.9, -2.8], [-3.0, -4.2]];
const ISL = [[1.7, 2.6], [2.1, 2.2], [2.6, 2.25], [3.0, 2.5], [3.05, 2.9], [2.6, 3.25], [2.1, 3.2], [1.75, 3.0]];
const iceland = M.land(ISL); const green = M.land(GL, 0x96a066);
const GC = [-0.85, -1.1], ice = group(M.map, GC[0], 0, GC[1]);   // the ice sheet: the coast pulled in about 10%, so it covers about four fifths
{ const pts = GL.map(([x, z]) => [(x - GC[0]) * 0.9, (z - GC[1]) * 0.9]); const sh = new THREE.Shape(); pts.forEach(([x, z], i) => i ? sh.lineTo(x, -z) : sh.moveTo(x, -z));
  const g = new THREE.ShapeGeometry(sh); g.rotateX(-PI / 2); g.translate(0, 0.03, 0); ice.add(new THREE.Mesh(g, basic(0xeaf4fc))); }
const END = L(20);
M.line([[1.75, 2.75], [1.5, 2.0], [1.3, 1.2], [1.2, 0.4]], { t0: GLIMPSED + 0.1, t1: lineEnd(8), until: END });
M.line([[1.2, 0.4], [0.95, 1.6], [0.55, 2.7], [0.05, 3.7], [-0.55, 4.05], [-1.05, 3.4]], { t0: SOUTH, t1: lineEnd(10), until: END, arrow: true });
M.line([[-1.05, 3.4], [-0.5, 4.2], [0.5, 3.8], [1.3, 3.2], [1.7, 2.95]], { t0: L(12) - 0.4, t1: at('settlers'), until: END, arrow: true, color: 0xffe08a });
const pins = [[-1.25, 2.4], [-1.55, 1.5], [-1.85, 0.5], [-0.75, 3.1], [-1.4, 2.0], [-1.7, 1.0]].map(([x, z], i) => M.pin(x, z, { t0: NAMES + i * 0.22, until: L(12), s: 0.7, color: [0xd23a2e, 0xe8c040][i % 2] }));
each((t) => {
  green.visible = t >= GLIMPSED - 0.05;
  if (t >= GLIMPSED - 0.05 && t < GLIMPSED + 0.5) green.position.y = -0.01 + 0.01 * smooth(GLIMPSED - 0.05, GLIMPSED + 0.4, t);
  const k = smooth(ICE - 0.1, ICE + 0.7, t); ice.visible = k > 0.001; ice.scale.set(Math.max(0.01, k), 1, Math.max(0.01, k));
});

// ============================================================ SET SEA: Iceland's glacier, open ocean, the fleet and the storm
const SEA = set({ sky: 'grey', fog: [40, 190], ground: 'water' });
cyl(SEA, 1, 30, 20, 8, lam(0x6e6a66), -34, 9, -80); cyl(SEA, 1, 13, 8.8, 8, lam(0xf0f4f6), -34, 15.6, -80);   // the glacier mountain on Iceland's coast
{ const c = cyl(SEA, 20, 30, 4, 8, lam(0x5e6a5a), -40, 1, -64); c.scale.z = 0.4; }
const hero = longship(SEA, { len: 10 });
const fleet = Array.from({ length: 9 }, (_, i) => ({ ...longship(SEA, { len: 9, sail: i % 2 ? [0xe8dcc0, 0x8a4a2a] : [0xb02a2a, 0xe8dcc0] }), x: (i % 3) * 19 - 19 + (Math.floor(i / 3) % 2) * 8, z: -Math.floor(i / 3) * 15 }));
weather(SEA, { kind: 'rain', x: 10, z: -10, w: 40, d: 30, h: 10, n: 160, t0: FOURTEEN - 0.3, t1: lineEnd(17) + 0.4 });
each((t) => {
  // the hero ship: past the glacier (L10), heading out (to "ocean"), sailing home (L13); hidden during the fleet
  const homeward = t >= L(12) - 0.1 && t < L(13); hero.g.visible = t < L(10) || homeward;
  const k = homeward ? lin(L(12) - 0.2, L(13), t) : lin(L(9) - 0.3, L(10), t);
  hero.g.position.set(homeward ? lerp(14, -4, k) : lerp(-14, 10, k), 0.08 * Math.sin(t * 1.4), homeward ? -18 : -18 + k * 4);
  hero.g.rotation.set(0.02 * Math.sin(t * 1.1), homeward ? PI : 0, 0.03 * Math.sin(t * 0.9)); row(hero, t, 0.8);
  // the fleet: sails from L16; the storm from "fourteen"; on "driven" one ship (i 2) turns back, on "lost" another (i 4) tips over and sinks
  const storm = smooth(FOURTEEN - 0.3, FOURTEEN + 0.6, t), back = smooth(at('driven', 2) - 0.1, at('driven', 2) + 1.3, t), sink = lin(LOST - 0.1, LOST + 1.6, t);
  fleet.forEach((s, i) => { s.g.visible = t >= L(15) - 0.1; const drift = (t - L(15)) * 2.2;
    let x = s.x - drift, ry = PI, rz = (0.03 + 0.12 * storm) * Math.sin(t * (1.3 + storm * 1.5) + i), y = (0.08 + 0.35 * storm) * Math.sin(t * 1.7 + i * 1.3);
    if (i === 2) { ry = lerp(PI, 0.2, back); x = s.x - drift + back * 3; }
    if (i === 4) { rz = lerp(rz, 1.25, smooth(0, 0.45, sink)); y = lerp(y, -2.6, smooth(0.25, 1, sink)); s.g.visible = s.g.visible && sink < 1; }
    s.g.position.set(x, y, s.z); s.g.rotation.set(rz, ry, 0.02 * Math.sin(t + i)); row(s, t + i * 0.2, 0.75); });
});

// ============================================================ SET ICE: the coast of glaciers (L11)
const ICES = set({ sky: 'grey', fog: [40, 200], ground: 'water' });
const iceM = lam({ color: 0xeef4f8, emissive: 0x202830 }), iceB = lam({ color: 0xc8dce8, emissive: 0x18202a });
const coastM = lam(0x4e5250);
for (let x = -100; x < 110; x += 9) { if (Math.abs(x + 6) < 10) continue; const h = 6 + rnd() * 6; cyl(ICES, 2, 6 + rnd() * 2, h, 6, coastM, x + rnd() * 3, h / 2 - 0.3, -32 - rnd() * 4); }
for (let x = -100; x < 110; x += 15) { const h = 20 + rnd() * 12; cyl(ICES, 0.6, 11 + rnd() * 5, h, 6, coastM, x + rnd() * 6, h / 2, -56 - rnd() * 10); cyl(ICES, 0.5, 4.5, h * 0.32, 6, iceM, x + rnd() * 2, h * 0.85, -56 - rnd() * 10); }
// the glacier: a white tongue running down from the mountains to the sea, ending in an ice cliff
for (let i = 0; i < 6; i++) box(ICES, 18 - i * 1.8, 4 + i * 2.2, 8, i % 2 ? iceB : iceM, -6, (4 + i * 2.2) / 2 - 0.3, -31 - i * 6);
for (let i = 0; i < 8; i++) { const b = box(ICES, 1 + rnd() * 1.6, 0.6 + rnd() * 0.6, 1 + rnd() * 1.4, iceM, -20 + rnd() * 40, 0.1, -12 - rnd() * 14); b.rotation.y = rnd() * 3; }
const scout = longship(ICES, { len: 9 });
each((t) => { const k = lin(L(10) - 0.2, lineEnd(10) + 0.3, t), turn = smooth(SOUTH - 0.2, SOUTH + 1.4, t);
  scout.g.position.set(lerp(-16, 2, k), 0.07 * Math.sin(t * 1.4), lerp(-18, -15, k) + turn * 4); scout.g.rotation.set(0.02 * Math.sin(t), -turn * 1.0, 0.03 * Math.sin(t * 0.8)); row(scout, t, 0.8); });

// ============================================================ SET FJORD: Greenland (L12 three years, L19-L20 the colony)
const FJORD = set({ sky: 'day', fog: [30, 170], ground: 'water' });
const fjGrass = lam({ map: T.grass }), fjRock = lam(0x6e7266), fjSnow = lam(0xf2f6f8);
plane(FJORD, 40, 20, fjGrass, 0, 0.06, -38, -PI / 2, 0, 10, 5);                                           // the head of the fjord
for (const s of [-1, 1]) { plane(FJORD, 5, 46, fjGrass, s * 9.5, 0.05, -12, -PI / 2, 0, 1.5, 12);           // shore strips on both sides
  for (let z = -60; z < 20; z += 11) { const h = 14 + rnd() * 8; cyl(FJORD, 1, 9, h, 6, fjRock, s * (19 + rnd() * 3), h / 2 - 0.5, z); cyl(FJORD, 0.6, 3.2, h * 0.3, 6, fjSnow, s * (19 + rnd() * 3), h * 0.86, z); } }
for (let x = -40; x <= 40; x += 13) { const h = 18 + rnd() * 10; cyl(FJORD, 1, 10, h, 6, fjRock, x, h / 2, -58); cyl(FJORD, 0.6, 3.6, h * 0.3, 6, fjSnow, x, h * 0.86, -58); }
const explorer = longship(FJORD, { len: 9 });
const houses = [[0, -36], [-5, -38], [5, -37.5], [-9.5, -20], [9.5, -14], [-9.5, -4], [9.5, 2]].map(([x, z], i) => ({ g: turf(FJORD, x, z, { w: 3.4, d: 2.6, h: 1.3, ry: Math.abs(x) > 8 ? -Math.sign(x) * PI / 2 : 0 }), i }));
const smokes = houses.slice(0, 3).map(({ g }) => smokeColumn(FJORD, g.position.x + 0.8, 2.3, g.position.z, { t0: L(19) - 0.1, t1: L(20), size: 0.5, h: 5, n: 8, color: 0xd8d4cc }));
weather(FJORD, { kind: 'snow', x: 0, z: -24, w: 30, d: 30, h: 12, n: 120, t0: lerp(L(11), lineEnd(11), 0.45), t1: lerp(L(11), lineEnd(11), 0.75) });
const SEAS = [0x6f8f3e, 0xa08a4a, 0xe8eef0, 0x6f8f3e].map((c) => new THREE.Color(c));
each((t) => {
  // the explorer's ship glides up the fjord during L12
  explorer.g.visible = t < L(13); const k = lin(L(11) - 0.2, lineEnd(11), t);
  explorer.g.position.set(0, 0.07 * Math.sin(t * 1.3), lerp(14, -22, k)); explorer.g.rotation.set(0.02 * Math.sin(t), PI / 2, 0); row(explorer, t, 0.8);
  // the seasons cycle three times... once per year: green, brown, white, green (L12)
  const s = clamp((t - L(11)) / (lineEnd(11) - L(11)), 0, 0.999) * 3, i = Math.min(2, Math.floor(s)), f = smooth(0, 1, s - i);
  fjGrass.color.copy(t < L(11) || t > lineEnd(11) + 0.2 ? SEAS[0] : SEAS[i].clone().lerp(SEAS[i + 1], f)).multiplyScalar(1 / 0.44);
  // houses rise at the head of the fjord on "took", along the shores on "others"
  houses.forEach(({ g, i }) => { const t0 = (i < 3 ? at('settled') : OTHERS) + (i % 4) * 0.18, kk = lin(t0, t0 + 0.4, t); g.visible = kk > 0; g.scale.set(1, Math.max(0.01, backOut(kk)), 1); });
});

// ============================================================ shots (cut on words)
shot(0, CREEK, [[2.4, 2.6, 8.6], [-0.6, 0.9, -4]], [[2.2, 3.4, 9.6], [-2.2, 2.0, -5]]);                                  // the hidden ship; rise toward the ridge
shot(SEARCHED - 0.1, CREEK, [[-1.4, 3.6, 4.4], [-5.4, 3.3, -4]], [[-1.6, 3.6, 3.4], [-5.4, 3.3, -6]]);                       // the hunters on the ridge
shot(L(1), CREEK, [[1.5, 1.9, 4.2], [0.2, 1.45, 0.6]], [[1.3, 1.85, 3.7], [0.2, 1.5, 0.6]], { ease: 'out' });                 // Erik at the stern looks up
shot(ICELAND - 0.1, M.set, [[2.4, 3.4, 2.9], [2.4, 0, 2.75]], [[2.4, 2.8, 2.8], [2.4, 0, 2.75]], { ease: 'out', up: 'map' });   // Iceland
shot(L(2), FARM, [[-0.2, 1.7, 7.6], [-0.2, 1.3, -2]], [[-0.2, 1.6, 6.6], [-0.2, 1.2, -1]]);                                  // Erik leads his horse out of the valley
shot(at('killing') - 0.1, FARM, [[6, 4.5, 14], [0, 1, -4]], [[7, 4.8, 15], [0, 1, -3]]);                                     // wide: the farm left behind
shot(L(3), FARM, [[43.5, 2.0, 7.0], [40, 1.4, -1]], [[42.6, 1.9, 6.4], [40, 1.4, 0]]);                                     // Erik's island farm: the beam carried out
shot(at('beams') - 0.1, FARM, [[35.6, 2.0, 3.6], [40.0, 1.5, 0.8]], [[35.6, 2.0, 4.4], [40.0, 1.5, 1.6]]);                      // the beam on their shoulders
shot(THORGEST - 0.1, FARM, [[-37.8, 1.9, 4.2], [-40, 1.4, -1.6]], [[-38.2, 1.85, 3.6], [-40, 1.4, -1.6]]);                     // Thorgest at his door
shot(L(4), FARM, [[-36.4, 1.9, 1.6], [-40.3, 1.2, -1.6]], [[-36.8, 1.85, 1.2], [-40.3, 1.2, -1.6]]);                          // Erik asks
shot(GIVE - 0.15, FARM, [[-39.2, 1.75, 0.4], [-40.4, 1.5, -2.6]], [[-39.4, 1.75, 0.0], [-40.5, 1.5, -2.6]], { ease: 'out' });  // Thorgest turns away; the beams behind him
shot(L(5), FARM, [[-31, 2.6, 7], [-38.5, 1.2, -1]], [[-32, 2.5, 6], [-38.5, 1.2, -1]]);                                    // Erik and two men come to the farm
shot(TOOK - 0.1, FARM, [[-34.5, 2.2, 6.5], [-38.5, 1.3, -0.6]], [[-33.8, 2.2, 6.2], [-36.5, 1.3, 0]]);                         // they carry the beams off
shot(CAME - 0.1, FARM, [[-33.5, 1.9, 3.8], [-39.5, 1.2, -1.2]], [[-33.2, 1.9, 3.8], [-38.5, 1.2, -0.6]]);                      // Thorgest and his men come after them
shot(L(6), FIELD, [[0.2, 0.75, 3.2], [0, 0.1, -0.2]], [[0.1, 0.7, 2.7], [0, 0.1, -0.2]]);                                   // two spears in the grass
shot(FIGHT - 0.1, FIELD, [[2.2, 2.4, 5.2], [0, 0.2, -1.2]], [[2.8, 2.7, 5.8], [0, 0.2, -1.2]]);                               // wider: the shields by the fence
shot(L(7), FARM, [[4, 6.5, 52], [0, 0.8, 40]], [[3, 5.8, 50], [0, 0.8, 40]]);                                             // the assembly ring
shot(OUTLAWED - 0.1, FARM, [[0.9, 2.0, 43.6], [-0.2, 1.4, 36.2]], [[0.8, 1.95, 43.0], [-0.2, 1.5, 36.2]], { ease: 'out' });      // the elder's arm goes up; Erik's head goes down
shot(L(8), CREEK, [[13, 3.4, 32], [3, 1.6, 8]], [[12, 3.8, 34], [4, 1.6, 14]]);                                             // friends sail with him out past the islands
shot(at('islands', 2) - 0.1, CREEK, [[22, 6, 40], [4, 1.5, 16]], [[20, 6.5, 42], [4, 1.5, 20]]);                              // past the islands
shot(GLIMPSED - 0.15, M.set, [[0.7, 7.6, 1.6], [0.7, 0, 1.6]], [[0.2, 9.2, 0.8], [0.2, 0, 0.8]], { ease: 'out', up: 'map' });     // the land appears; the route west
shot(L(9), SEA, [[-4, 3.0, 2], [-20, 6, -60]], [[0, 2.6, 0], [-6, 5, -60]], { ease: 'inout' });                             // past the glacier
shot(OCEAN - 0.1, SEA, [[16, 1.4, -10], [6, 2, -16]], [[16.5, 1.3, -9], [8, 2, -15]]);                                      // into the open ocean
shot(L(10), ICES, [[6, 4.5, 8], [-6, 6, -34]], [[4, 4.2, 6], [-5, 6, -34]]);                                               // the glacier on the far coast
shot(SOUTH - 0.1, M.set, [[0.1, 5.4, 2.6], [0.1, 0, 2.6]], [[-0.2, 5.0, 2.8], [-0.2, 0, 2.8]], { ease: 'out', up: 'map' });       // the route south
shot(L(11), FJORD, [[8, 7, 26], [0, 1.5, -18]], [[6, 6, 18], [0, 1.5, -24]]);                                             // into the fjord; the seasons turn
shot(at('fjords') - 0.1, FJORD, [[-6, 2.6, -12], [0, 1.4, 2]], [[-6, 2.6, -14], [0, 1.4, -2]]);                          // the ship deep in the fjord
shot(NAMES - 0.1, M.set, [[-1.3, 4.6, 2.0], [-1.3, 0, 2.0]], [[-1.4, 4.2, 1.9], [-1.4, 0, 1.9]], { ease: 'out', up: 'map' });     // names along the coast
shot(L(12), SEA, [[-14, 4, -2], [4, 2, -18]], [[-15, 4, -3], [0, 2, -18]]);                                       // sailing home
shot(L(13), FARM, [[34.2, 2.3, 41.6], [30, 1.9, 40.4]], [[33.6, 2.25, 41.4], [30, 2.0, 40.4]], { ease: 'out' });                   // Erik on the rock
shot(at('greenland') + 0.3, FARM, [[34, 3.2, 52], [30, 1.4, 41]], [[33, 3.4, 51], [30, 1.4, 41]]);                           // the first listeners
shot(PEOPLE - 0.1, FARM, [[37, 5.5, 54], [30, 1, 43]], [[38, 7, 57], [30, 1, 43]], { ease: 'out' });                          // the crowd grows
shot(L(15), SEA, [[30, 5, 18], [2, 2, -15]], [[27, 4.6, 16], [-2, 2, -15]]);                                               // the fleet sails
shot(SHIPS - 0.1, SEA, [[0, 22, 34], [-4, 0, -16]], [[-6, 24, 37], [-8, 0, -16]]);                                         // more than twenty ships (high)
shot(L(16), SEA, [[20, 5, 24], [-8, 1.5, -14]], [[17, 4.6, 22], [-10, 1.5, -14]]);                                              // the storm
shot(L(17), SEA, [[14, 4, 16], [-2, 1.5, -15]], [[12, 4, 15], [-4, 1.5, -15]]);                                               // one turns back
shot(LOST - 0.1, SEA, [[6, 3.6, 18], [-4, 1, -15]], [[5, 3.2, 16], [-5, 0.6, -15]], { ease: 'out' });                    // one is lost
shot(L(18), FJORD, [[3, 4, -22], [0, 1.2, -37]], [[2.4, 3.6, -24], [0, 1.2, -37]]);                                          // houses at the head of the fjord
shot(OTHERS - 0.1, FJORD, [[0, 9, 14], [0, 0, -20]], [[0, 10, 16], [0, 0, -22]]);                                            // and along the shores
shot(L(19), FJORD, [[6, 3, -26], [0, 1.6, -37]], [[5, 3.2, -27], [0, 1.6, -37]]);                                            // the colony, smoke rising
shot(LONGER - 0.1, FJORD, [[0, 16, 30], [0, 0, -18]], [[0, 22, 40], [0, 0, -20]], { ease: 'out' });                          // pull away up the fjord
shot(L(20), M.set, [[-0.8, 9.4, 0.4], [-0.8, 0, -0.6]], [[-0.8, 10.4, 0.2], [-0.8, 0, -0.7]], { up: 'map' });                    // the whole island
shot(L(21), M.set, [[-0.8, 10.6, -0.6], [-0.8, 0, -0.6]], [[-0.8, 9.8, -0.6], [-0.8, 0, -0.6]], { up: 'map' });                  // the ice spreads over four fifths

// ------------------------------------------------------------ overlays
flash(ICELAND - 0.1); flash(L(2)); flash(L(6)); flash(L(7)); flash(L(8)); flash(GLIMPSED - 0.15); flash(L(9)); flash(SOUTH - 0.1); flash(L(11)); flash(NAMES - 0.1);
flash(L(13)); flash(L(15)); flash(L(18)); flash(L(20));
label('Erik the Red', ERIK, ICELAND - 0.15, { x: 0.1, y: 0.2 });
label('Iceland', ICELAND, L(2) - 0.1, { x: 0.1, y: 0.2 });
label('Thorgest', THORGEST, lineEnd(3), { x: 0.1, y: 0.2 });
label('Greenland', at('greenland', 2), lineEnd(21) + 0.4, { x: 0.1, y: 0.2 });
year('about 982 AD', at('nine-eighty-two'), at('nine-eighty-two') + 3);
emph(['outlaw', 1], ['beams', 1], 'died', 'glimpsed', ['greenland', 1], 'fourteen', 'longer', 'ice');
