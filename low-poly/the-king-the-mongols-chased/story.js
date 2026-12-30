// "The King The Mongols Chased" (Thomas of Split, Historia Salonitana 36 and 39; Ilkić and Filipčić 2021; UNESCO, Trogir).
// 1241: King Béla packs his army into one tight camp inside a ring of wagons by the Sajó; Batu sees a flock in a pen; a deserter warns;
// a first win at the bridge, then sleep; seven machines clear the bridge; at dawn the plain is full of riders; the ring closes,
// arrows and fire; the ropes block the way out; a gap is opened and the army runs. Béla escapes; Kadan hunts him to Trogir (March 1242),
// where a channel with a bottom of deep mud stops the riders; the herald gets no answer; they ride away.
// Colours: Béla dark red robe, plain gold crown, brown beard. Batu dark blue coat, Kadan dark green coat, both brown caps, black hair.
// Mongol riders brown coats; Hungarian soldiers grey coats and round helmets. Nobody is shown hurt: arrows land in the ground, no bodies.
const { THREE, at, lineStart, lineEnd, lineWords, PI, rnd, clamp, smooth, lin, lerp, lam, basic, T, box, plane, cyl, ball, prism, flatShape,
  group, each, set, hills, forest, scatter, person, walk, walkPose, OUTFIT, SKIN, house, tent, horse, gallop, wall, tower, rowboat, ship,
  crate, barrel, chest, shield, spear, torch, fire, campfire, smokeColumn, puff, mapTable, shot, flash, sound, label, emph } = window.LP;

const L = (i) => lineStart(i), E = (i) => lineEnd(i);
const nrm = (s) => String(s).toLowerCase().replace(/[^a-z0-9$%]/g, '');
const W = (i, w, n = 1, end = false) => { const ws = lineWords(i).filter((x) => nrm(x.w) === nrm(w)); if (!ws[n - 1]) throw new Error(`word "${w}" #${n} not in line ${i}`); return end ? ws[n - 1].e : ws[n - 1].s; };

const BELA = { ...OUTFIT.ruler, robe: 0x7a2424, trousers: 0x3a2424, cape: 0x4a2a5a, belt: 0xc8a040, hair: 0x5a3a20, beard: true };
const BATU = { coat: 0x2a3a5a, trousers: 0x3a2a2a, button: 0x2a3a5a, belt: 0xc8a040, hat: 'helmet', hatM: 0x6a4a2a, hair: 0x141010, beard: true, skin: SKIN.tan, boots: 0x2a1c12 };
const KADAN = { ...BATU, coat: 0x2a5a3a, button: 0x2a5a3a };
const MONG = { coat: 0x7a5a3a, trousers: 0x4a3a2a, button: 0x7a5a3a, belt: 0x2a1c12, hat: 'helmet', hatM: 0x5a3a24, hair: 0x141010, skin: SKIN.tan, boots: 0x2a1c12 };
const HUN = { coat: 0x8a8c90, trousers: 0x5a4a3a, sleeve: 0x8a8c90, button: 0x8a8c90, belt: 0x3a2a1e, hat: 'helmet', hatM: 0x9a9a9a, hair: 0x5a3a20, boots: 0x3a2a1e };
const SLEEP = { shirt: 0xc8b890, trousers: 0x5a4a3a, hair: 0x5a3a20 };
const GUARD = { coat: 0x6a5a4a, trousers: 0x4a3a2a, button: 0x6a5a4a, hat: 'helmet', hatM: 0x8a8a8a, belt: 0x2a1c12, hair: 0x3a2818 };
const WOOD = lam({ map: T.plank, color: 0x9a7048 }), DARKW = lam(0x5a3e26), MUD = lam({ map: T.soil, color: 0xb08860 });

// ------------------------------------------------------------ models built here: wagon, stone-thrower, bow, instanced riders and men
function wagon(parent, x, z, ry) {   // a plain farm cart, long side along local x
  const g = group(parent, x, 0, z, ry);
  box(g, 2.3, 0.18, 1.15, WOOD, 0, 0.82, 0); for (const s of [-1, 1]) box(g, 2.3, 0.42, 0.08, WOOD, 0, 1.1, s * 0.56); for (const s of [-1, 1]) box(g, 0.08, 0.42, 1.15, WOOD, s * 1.12, 1.1, 0);
  const wheels = [];
  for (const [wx, wz] of [[-0.75, -0.66], [-0.75, 0.66], [0.75, -0.66], [0.75, 0.66]]) { const w = group(g, wx, 0.46, wz); cyl(w, 0.46, 0.46, 0.08, 10, DARKW, 0, 0, 0, PI / 2); for (let i = 0; i < 3; i++) box(w, 0.05, 0.86, 0.05, lam(0x4a3420), 0, 0, 0, 0, 0, i * PI / 3); wheels.push(w); }
  box(g, 1.4, 0.07, 0.07, DARKW, 1.85, 0.62, 0, 0, 0, 0.3);
  return { g, wheels };
}
function thrower(parent, x, z, ry) {   // a plain wooden stone-thrower: frame, axle and a swinging arm (.arm.rotation.z)
  const g = group(parent, x, 0, z, ry);
  box(g, 2.2, 0.2, 1.4, WOOD, 0, 0.1, 0);
  for (const s of [-1, 1]) { box(g, 0.14, 1.9, 0.14, WOOD, -0.25, 1.0, s * 0.6, 0, 0, 0.25); box(g, 0.14, 1.9, 0.14, WOOD, 0.25, 1.0, s * 0.6, 0, 0, -0.25); }
  box(g, 0.1, 0.1, 1.4, DARKW, 0, 1.85, 0);
  const arm = group(g, 0, 1.85, 0); box(arm, 2.6, 0.12, 0.12, DARKW, 0.5, 0, 0); box(arm, 0.5, 0.5, 0.5, lam(0x6a6460), -0.7, -0.25, 0);
  ball(arm, 0.18, lam(0x8a8478), 1.75, 0.1, 0);
  return { g, arm };
}
const bow = (p) => { const g = group(p); const m = lam(0x7a5a2a); box(g, 0.04, 0.5, 0.04, m, 0, 0.22, 0.1, 0.4); box(g, 0.04, 0.5, 0.04, m, 0, -0.22, 0.1, -0.4); box(g, 0.012, 0.86, 0.012, lam(0xe8e0c8), 0, 0, 0); g.rotation.x = PI / 2; return g; };
const mount = (h, o) => { const p = person(o); h.g.add(p.g); p.g.position.set(0, 0.72, 0); p.g.rotation.y = PI / 2; for (const l of p.legs) l.rotation.x = -1.2; p.legs[0].rotation.z = 0.4; p.legs[1].rotation.z = -0.4; return p; };

// instanced riders: f(i, t) -> { x, z, ry, y?, run? } or null (hidden). Horse faces local +x like the engine's horse.
const M4 = new THREE.Matrix4(), M5 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), V3 = new THREE.Vector3(), S3 = new THREE.Vector3(), E3 = new THREE.Euler();
const local = (x, y, z, rz = 0, rx = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, rz)), new THREE.Vector3(1, 1, 1));
function instanced(parent, n, parts, f) {
  const ims = parts.map(([geo, mat, mx, tint]) => { const im = new THREE.InstancedMesh(geo, mat, n); im.frustumCulled = false; im.castShadow = true; im.receiveShadow = true;
    if (tint) for (let i = 0; i < n; i++) im.setColorAt(i, new THREE.Color(tint[i % tint.length])); parent.add(im); return { im, mx }; });
  each((t) => { for (let i = 0; i < n; i++) { const p = f(i, t);
    if (!p) { M4.makeScale(0, 0, 0); for (const { im } of ims) im.setMatrixAt(i, M4); continue; }
    const bob = p.run ? 0.07 * Math.abs(Math.sin(t * 11 + i * 1.7)) : 0;
    M4.compose(V3.set(p.x, (p.y ?? 0) + bob, p.z), Q4.setFromEuler(E3.set(0, p.ry, 0)), S3.set(1, 1, 1));
    for (const { im, mx } of ims) { M5.multiplyMatrices(M4, mx); im.setMatrixAt(i, M5); } }
    for (const { im } of ims) im.instanceMatrix.needsUpdate = true; });
}
const BG = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const HORSES = [0x7a5232, 0x5a3a22, 0x9a7a5a, 0x3a2a1e, 0xb0a090];
function riderCrowd(parent, n, f, { coat = 0x7a5a3a } = {}) {
  const white = lam(0xffffff), sk = lam({ color: SKIN.tan, emissive: 0x241008 });
  instanced(parent, n, [
    [BG(1.5, 0.6, 0.55), white, local(0, 1.25, 0), HORSES], [BG(0.32, 0.75, 0.3), white, local(0.85, 1.65, 0, -0.7), HORSES], [BG(0.6, 0.26, 0.26), white, local(1.2, 1.98, 0, 0.25), HORSES],
    [BG(0.14, 0.95, 0.14), white, local(-0.55, 0.5, -0.18), HORSES], [BG(0.14, 0.95, 0.14), white, local(-0.55, 0.5, 0.18), HORSES],
    [BG(0.14, 0.95, 0.14), white, local(0.55, 0.5, -0.18, 0.25), HORSES], [BG(0.14, 0.95, 0.14), white, local(0.55, 0.5, 0.18, -0.2), HORSES],
    [BG(0.08, 0.55, 0.1), lam(0x2a1a10), local(-0.8, 1.15, 0, -0.4)],
    [BG(0.3, 0.66, 0.5), lam(coat), local(0, 1.93, 0)], [BG(0.32, 0.18, 0.16), lam(0x4a3a2a), local(0.15, 1.55, -0.33)], [BG(0.32, 0.18, 0.16), lam(0x4a3a2a), local(0.15, 1.55, 0.33)],
    [BG(0.14, 0.5, 0.13), lam(coat), local(0.12, 1.9, -0.32, 0.5)], [BG(0.14, 0.5, 0.13), lam(coat), local(0.12, 1.9, 0.32, 0.5)],
    [BG(0.27, 0.29, 0.25), sk, local(0, 2.42, 0)], [new THREE.CylinderGeometry(0.13, 0.16, 0.16, 8), lam(0x5a3a24), local(0, 2.62, 0)],
    [BG(0.04, 1.0, 0.04), lam(0x7a5a2a), local(0.3, 2.0, 0.42, 0.2)],
  ], f);
}
function menCrowd(parent, n, f, { coat = 0x8a8c90 } = {}) {   // walking or running soldiers, faces local +z (like person)
  const sk = lam({ color: SKIN.light, emissive: 0x241008 });
  instanced(parent, n, [
    [BG(0.15, 0.82, 0.16), lam(0x5a4a3a), local(-0.1, 0.43, 0, 0, 0.35)], [BG(0.15, 0.82, 0.16), lam(0x5a4a3a), local(0.1, 0.43, 0, 0, -0.35)],
    [BG(0.5, 0.72, 0.3), lam(coat), local(0, 1.2, 0)], [BG(0.13, 0.56, 0.14), lam(coat), local(-0.32, 1.22, 0, 0, -0.4)], [BG(0.13, 0.56, 0.14), lam(coat), local(0.32, 1.22, 0, 0, 0.4)],
    [BG(0.25, 0.29, 0.27), sk, local(0, 1.74, 0)], [new THREE.SphereGeometry(0.17, 8, 4, 0, 2 * PI, 0, PI / 2), lam(0x9a9a9a), local(0, 1.82, 0)],
  ], f);
}
// an arrow that flies from a to b between t0 and t0 + d, then stays stuck in the ground
function arrow(parent, a, b, t0, d = 0.7) {
  const g = group(parent); cyl(g, 0.018, 0.018, 0.9, 4, lam(0x6a4a2a), 0, 0, 0, 0, 0, PI / 2); box(g, 0.12, 0.02, 0.1, lam(0xe8e0c8), -0.42, 0, 0);
  const P = new THREE.Vector3(), N = new THREE.Vector3();
  each((t) => { const k = lin(t0, t0 + d, t); g.visible = t >= t0; if (!g.visible) return;
    const pos = (kk) => P.set(lerp(a[0], b[0], kk), lerp(a[1], b[1], kk) + 3.2 * kk * (1 - kk), lerp(a[2], b[2], kk));
    const now = pos(Math.min(k, 0.999)).clone(); pos(Math.min(k + 0.01, 1)); N.copy(P).sub(now);
    if (k >= 1) { pos(1); g.position.copy(P); g.position.y = 0.32; } else g.position.copy(now);
    if (N.lengthSq() > 1e-8) { g.rotation.set(0, Math.atan2(-N.z, N.x), Math.atan2(N.y, Math.hypot(N.x, N.z))); } });
  return g;
}

// ------------------------------------------------------------ the camp by the river: built three times (day, night, dawn)
// River along x at z -16 (z -19.5 .. -12.5), the bridge at x 10, woods and Batu's hill beyond. The ring of wagons (radius 7.6) round (0, 0).
const RING = 7.6, NW = 18;
const tentSpots = []; for (let x = -6; x <= 6; x += 1.55) for (let z = -6; z <= 6; z += 1.55) { if (Math.hypot(x, z) < 5.9 && !(Math.abs(x) < 1 && Math.abs(z) < 1) && !(x > 0.9 && x < 5.4 && z > 0.8 && z < 5.3)) tentSpots.push([x + (Math.abs(z * 7) % 1) * 0.12, z]); }
function campBuild(S, mode) {
  const night = mode === 'night', waterM = lam({ map: T.water, color: night ? 0x6a7a90 : 0xb8c8cc });
  plane(S, 400, 7, waterM, 0, 0.03, -16, -PI / 2, 0, 80, 1.5);
  for (const s of [-1, 1]) plane(S, 400, 0.8, lam({ map: T.dirt }), 0, 0.035, -16 + s * 3.8, -PI / 2, 0, 80, 0.2);
  const br = group(S, 10, 0, -16); box(br, 2.4, 0.2, 10.5, lam({ map: T.plank, color: 0x8a6a48 }), 0, 0.75, 0);
  for (let z = -4.5; z <= 4.5; z += 1.5) for (const s of [-1, 1]) { cyl(br, 0.1, 0.1, 1.6, 5, DARKW, s * 1.1, 0.3, z); box(br, 0.08, 0.5, 1.5, DARKW, s * 1.15, 1.1, z); }
  const hill = cyl(S, 3.0, 12, 5.2, 9, lam({ map: T.grass, color: 0xb8c0a0 }), -16, 2.6, -36); void hill;
  forest(S, scatter(70, -70, 60, -62, -22, [1.4, 2.6], (x, z) => Math.hypot(x + 16, z + 36) > 12.5 && !(x > 1.5 && x < 19 && z > -30)), 'oak', night ? 0x2a4a2a : 0x4a7a34);
  forest(S, scatter(10, -16 - 7, -16 + 7, -46, -37.5, [1.0, 1.6], (x, z) => Math.hypot(x + 16, z + 36) > 4.5 && Math.hypot(x + 16, z + 36) < 9).map(([x, z, k]) => [x, z, k, 5.2 * (1 - (Math.hypot(x + 16, z + 36) - 3) / 9)]), 'oak', night ? 0x2a4a2a : 0x4a7a34);
  hills(S, { z: -100, colors: night ? [0x232c44, 0x2a334c] : mode === 'dawn' ? [0x8a7a8a, 0x7a6e80] : [0x6f8272, 0x7c8e7e] });
  hills(S, { z: 100, colors: night ? [0x232c44, 0x2a334c] : mode === 'dawn' ? [0x8a7a8a, 0x7a6e80] : [0x6f8272, 0x7c8e7e] });
  const wagons = []; for (let i = 0; i < NW; i++) { const a = i / NW * 2 * PI; wagons.push(wagon(S, Math.cos(a) * RING, Math.sin(a) * RING, -a + PI / 2)); }
  for (let i = 0; i < NW; i++) { const a = (i + 0.5) / NW * 2 * PI; const sh = shield(S, [0xb0402a, 0xd8c8a0, 0x4a5a7a][i % 3], true); sh.position.set(Math.cos(a) * (RING + 0.1), 0.5, Math.sin(a) * (RING + 0.1)); sh.rotation.y = -a + PI / 2; sh.rotation.x = -0.2; }
  const tents = tentSpots.map(([x, z], i) => tent(S, x, z, { color: i % 4 ? 0xeee6d6 : 0xd8c8a0, ry: i * 0.7 }));
  const roy = tent(S, 0, 0, { color: 0xa83a2a }); roy.scale.set(1.3, 1.4, 1.3);
  const ropeM = lam(0x8a7a5a);   // ropes: each tent tied to two neighbours, crossing the paths
  tentSpots.forEach(([x, z], i) => { for (const [dx, dz] of [[1.55, 0.5], [0.4, 1.55]]) { const bx = x + dx, bz = z + dz; if (Math.hypot(bx, bz) > 6.2) continue;
    const a = new THREE.Vector3(x, 1.45, z), b = new THREE.Vector3(bx, 0.05, bz), L2 = a.distanceTo(b), r = box(S, 0.025, L2, 0.025, ropeM, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    r.lookAt(b); r.rotateX(PI / 2); } });
  return { wagons, tents, roy, br };
}

// ============================================================ SET DAY (L01-L03, L05-L08)
const DAY = set({ sky: 'day', fog: [40, 160], ground: 'grass' });
const dayC = campBuild(DAY, 'day');
const bela = person(BELA); DAY.add(bela.g); bela.g.position.set(3.4, 0, 11.4);
const carts = [0, 1].map(() => wagon(DAY, 0, 0, 0));
const pushers = [0, 1].map(() => { const p = person(HUN); DAY.add(p.g); return p; });
const batu = person(BATU); DAY.add(batu.g);
const hunRide = [0, 1, 2].map((i) => { const h = horse(DAY, HORSES[i]); return { h, p: mount(h, HUN) }; });
dayC.wagons.slice(3, 5).forEach((w) => { w.g.visible = false; });   // the two carts still rolling in fill these two gaps
const slot = (i) => { const a = i / NW * 2 * PI; return [Math.cos(a) * RING, Math.sin(a) * RING, -a + PI / 2]; };
each((t) => {
  bela.g.visible = t < L(3);
  // L01: Béla points; two carts roll into the two empty slots of the ring
  const pt = smooth(0.2, 1.0, t) * (1 - smooth(L(1) - 0.3, L(1) + 0.3, t));
  bela.g.rotation.y = 0.55; bela.arms[1].rotation.x = -0.5 * pt; bela.arms[1].rotation.z = 1.35 * pt; bela.head.rotation.y = 0.45 * pt;
  carts.forEach((c, i) => { const [sx, sz, sr] = slot(i + 3), k = smooth(-0.5, L(1) - 0.4, t), off = (1 - k) * 6;
    c.g.position.set(sx + Math.cos(sr) * off, 0, sz - Math.sin(sr) * off); c.g.rotation.y = sr; c.wheels.forEach((w) => { w.rotation.z = -k * 6; });
    const p = pushers[i]; p.g.position.set(c.g.position.x - Math.cos(sr) * 1.6, 0, c.g.position.z + Math.sin(sr) * 1.6); p.g.rotation.y = Math.atan2(-Math.cos(sr), Math.sin(sr)); walkPose(p, t + i * 0.3, k < 0.98, 1.4); p.arms[0].rotation.x = p.arms[1].rotation.x = -1.2; });
  // L06: Hungarian horsemen ride along the near bank toward the camp
  hunRide.forEach(({ h }, i) => { const k = lin(L(4) - 0.3, E(4) + 0.4, t); h.g.position.set(lerp(-26, -8, k) - i * 2.6, 0, -10.2 + (i % 2) * 1.3); h.g.rotation.y = 0; gallop(h, t + i * 0.2, true, 1.6); });
  // L07: Batu climbs the hill across the water and looks down at the camp
  walk(batu, [-16, -42.5], [-16, -38.6], L(5) - 0.2, W(5, 'looked') + 0.2, t, { face: 0.32, y: 0 });
  const yk = clamp((batu.g.position.z + 42.5) / 3.9, 0, 1); batu.g.position.y = lerp(3.2, 5.2, yk);
  if (t > W(5, 'looked')) batu.g.rotation.y = 0.32;   // turns to the camp (toward +z, a little right)
  batu.head.rotation.x = 0.18;
});

// ============================================================ SET NIGHT (L09-L15)
const NIGHT = set({ sky: 'night', fog: [25, 110], ground: 'grass', light: 1.25 });
const nightC = campBuild(NIGHT, 'night');
for (const [x, z] of [[5.6, 9.4], [-5, 8.4], [9.4, -1], [-8.8, 3], [0, -8.9], [7, -6.5]]) campfire(NIGHT, x, z);
const belaN = person(BELA); NIGHT.add(belaN.g); belaN.g.position.set(4.3, 0, 10.5); belaN.g.rotation.y = 0.5;
const deserter = person({ shirt: 0x6a5a4a, trousers: 0x4a3a2a, hair: 0x3a2818 }); NIGHT.add(deserter.g);
const nRide = [0, 1, 2, 3].map(() => { const p = person(HUN); NIGHT.add(p.g); torch(p.hands[0]); spear(p.hands[1]); return p; });
const enemyFirst = [0, 1, 2].map((i) => { const h = horse(NIGHT, HORSES[(i + 3) % 5]); return { h, p: mount(h, MONG) }; });
const guards = [0, 1].map(() => { const p = person(HUN); NIGHT.add(p.g); spear(p.hands[1]); return p; });
const throwers = Array.from({ length: 7 }, (_, i) => thrower(NIGHT, 4.4 + i * 1.9, -24.4 - (i % 2) * 0.6, PI / 2));
for (const x of [3.8, 9.2, 15.6]) { const tt = group(NIGHT, x, 0, -23.2); cyl(tt, 0.05, 0.06, 1.8, 5, DARKW, 0, 0.9, 0); fire(tt, 0, 1.8, 0, 0.5); }
const stones = throwers.map(() => ball(NIGHT, 0.22, lam(0x8a8478)));
const sleepers = Array.from({ length: 6 }, (_, i) => { const p = person(SLEEP); NIGHT.add(p.g); p.g.rotation.x = -PI / 2; p.g.position.set(1.7 + (i % 3) * 1.25, 0.16, 1.7 + Math.floor(i / 3) * 1.6); p.g.rotation.z = 1.2 + i * 0.5; return p; });
const stack = group(NIGHT, 4.7, 0, 1.3); for (let i = 0; i < 4; i++) { const s = shield(stack, [0xb0402a, 0xd8c8a0, 0x4a5a7a][i % 3]); s.position.set(i * 0.15, 0.42, i * 0.06); s.rotation.x = -0.35; }
const fordR = riderCrowd(NIGHT, 16, (i, t) => {   // L15: riders cross by the bridge and the fords
  const t0 = W(13, 'crossed') - 0.6 + (i % 8) * 0.25, k = lin(t0, t0 + 3.2, t); if (t < W(13, 'stones')) return null;
  const onBridge = i < 6, x = onBridge ? 10 + ((i % 2) - 0.5) * 0.9 : 3 + (i - 6) * 1.25 - (i % 2) * 0.4;
  return { x, z: lerp(-27, -8, k), ry: -PI / 2, y: onBridge && Math.abs(lerp(-27, -8, k) + 16) < 5.2 ? 0.85 : 0, run: true }; }, { coat: 0x6a4a2e });
void fordR;
each((t) => {
  // L09: the deserter runs between the fires to the king; Béla turns
  walk(deserter, [15, 14.5], [5.3, 12.1], L(7) - 0.3, W(7, 'warning') - 0.2, t, { face: -1.9 });
  deserter.g.visible = t < L(9);
  const turn = smooth(W(7, 'warning') - 0.5, W(7, 'warning') + 0.2, t); belaN.g.rotation.y = lerp(0.5, 1.3, turn); belaN.head.rotation.y = 0.2 * turn;
  // L11-L12: Hungarian troops on foot to the bridge at midnight; Mongols already on the near end, pushed back over
  const go = lin(L(9) - 0.4, W(9, 'bridge') + 0.6, t), back = lin(L(10), W(10, 'guards'), t), home = lin(W(10, 'guards'), E(10) + 0.6, t);
  nRide.forEach((p, i) => { const x0 = 9.4 + (i % 2) * 1.2, dz = Math.floor(i / 2) * 1.2;
    if (home > 0) { walk(p, [x0, -9.6 + dz], [x0 - 1, 1.5 + dz], W(10, 'guards'), E(10) + 0.6, t); p.arms[1].rotation.x = -2.6; }
    else { walk(p, [x0, -1.5 + dz], [x0, -9.6 + dz], L(9) - 0.6, W(9, 'bridge') + 0.8, t); p.arms[1].rotation.x = -0.3; }
    p.g.visible = t < L(11); });
  enemyFirst.forEach(({ h }, i) => { const off = smooth(0, 0.5, back), zz = lerp(-12.4 + (i % 2) * 0.9, -15.2 - i * 0.9, back); h.g.position.set(10 + (i - 1) * 0.8 + off * (2.6 + i * 0.4), off > 0.5 ? 0 : 0.85, zz);   // pushed off the bridge into the shallows, unhurt
    h.g.rotation.y = back > 0 ? -PI / 2 + PI : PI / 2 + PI; h.g.visible = t < E(10) + 0.2; gallop(h, t + i, back > 0 && back < 1, 1.6); });
  // guards at the near end of the bridge; they run when the stones land
  const flee = lin(W(13, 'stones') + 0.9, W(13, 'stones') + 2.2, t);
  guards.forEach((p, i) => { p.g.visible = t > W(10, 'guards') - 0.2; if (flee <= 0) { p.g.position.set(9.3 + i * 1.4, 0, -10.4); p.g.rotation.y = PI; walkPose(p, t, false); } else walk(p, [9.3 + i * 1.4, -10.4], [6 + i * 6, -3], W(13, 'stones') + 0.9, W(13, 'stones') + 2.4, t); });
  // L14: seven machines rise one by one; L15: the arms swing and the stones fly to the guards
  throwers.forEach((m, i) => { const k = lin(W(12, 'seven') - 0.3 + i * 0.22, W(12, 'seven') + 0.1 + i * 0.22, t); m.g.scale.set(1, Math.max(0.02, k), 1);
    const sw = smooth(W(13, 'stones') - 0.2 + i * 0.08, W(13, 'stones') + 0.15 + i * 0.08, t); m.arm.rotation.z = lerp(-0.55, 1.1, sw); });
  stones.forEach((s, i) => { const t0 = W(13, 'stones') + 0.1 + i * 0.08, k = lin(t0, t0 + 0.9, t); s.visible = k > 0 && k < 1;
    s.position.set(lerp(4.4 + i * 1.9, 8.6 + (i % 3) * 1.1, k), 3.2 + 6 * k * (1 - k) - 2.9 * k, lerp(-24.4, -11.2 + (i % 2), k)); });
});

// ============================================================ SET DAWN (L16-L25): the ring closes, the gap, the road
const DAWN = set({ sky: 'dusk', fog: [40, 170], ground: 'grass', light: 1.15 });
const dawnC = campBuild(DAWN, 'dawn');
plane(DAWN, 120, 3.2, lam({ map: T.dirt }), 66, 0.04, 0, -PI / 2, 0, 30, 1);   // the road east from the camp
const ringR = (i, t, N) => {   // A: the plain covered (L16); B: the ring closes (L19); C: the gap opens (L22); D: files along the road (L23)
  const a0 = i / N * 2 * PI;
  if (t < L(17)) { const spread = (i * 7919 % 1000) / 1000; const a = lerp(-PI * 0.15, PI * 0.5, (i % N) / N); return { x: Math.cos(a) * (17 + spread * 16) + (i % 5) * 0.9, z: Math.max(-10.5, Math.sin(a) * (17 + spread * 16) + ((i * 13) % 7) * 0.4), ry: -a + PI, run: false }; }
  if (t < L(20)) { const k = smooth(L(17) - 0.3, E(17), t), a = a0 + 0.25 * (1 - k); const rA = lerp(24, 11.5, k);
    return { x: Math.cos(a) * rA, z: Math.sin(a) * rA, ry: k < 1 ? -a + PI / 2 + PI : -a + PI, run: k < 1 }; }
  if (t < L(21)) { const g = smooth(W(20, 'gap') - 0.2, W(20, 'gap') + 1.2, t); let a = Math.atan2(Math.sin(a0), Math.cos(a0)); const s = Math.sign(a) || 1, m = Math.abs(a);
    a = s * (0.75 * g + m * (PI - 0.75 * g) / PI); return { x: Math.cos(a) * 11.5, z: Math.sin(a) * 11.5, ry: -a + PI, run: g > 0 && g < 1 }; }
  const side = i % 2 ? 1 : -1, j = Math.floor(i / 2), k = lin(L(21) - 0.2, E(21) + 1.5, t);
  return { x: 14 + j * 1.7 + k * 14, z: side * 3.4, ry: 0, run: true };
};
riderCrowd(DAWN, 56, (i, t) => (t < L(14) - 0.1 || t > E(21) + 0.4 || (t > W(21, 'dead') - 0.1 && t < L(22) + 9)) && t < L(14) - 0.1 ? null : (t > W(21, 'dead') - 0.1 ? null : ringR(i, t, 56)), { coat: 0x7a5a3a });
riderCrowd(DAWN, 80, (i, t) => {   // L16: more riders over the whole plain (only until the ring closes)
  if (t < L(14) - 0.1 || t >= L(17)) return null;
  const c = i % 10, r = Math.floor(i / 10); return { x: 13 + c * 2.6 + (r % 2) * 1.3 + Math.sin(i * 3.1) * 0.5, z: -9 + r * 3.4 + Math.sin(i * 1.7) * 0.6, ry: PI, run: false }; }, { coat: 0x6a4a2e });
menCrowd(DAWN, 30, (i, t) => {   // the Hungarians run out through the gap, then along the road between the riders
  const t0 = W(20, 'gap') + 0.6 + (i % 10) * 0.18, k = lin(t0, t0 + 5.5, t); if (t < t0 || t > W(21, 'dead') - 0.1) return null;
  const lane = ((i * 37) % 9) / 9 - 0.5, row = Math.floor(i / 10);
  if (t < L(21)) return { x: lerp(3.2, 15, k) - row * 1.2, z: lerp(1.4 + lane, lane * 1.6 - 0.6, k), ry: PI / 2 };
  const k2 = lin(L(21) - 0.2, E(21) + 1.5, t); return { x: 15 + (i % 15) * 1.5 + k2 * 14, z: lane * 2.6, ry: PI / 2 };
});
const guardRun = person(HUN); DAWN.add(guardRun.g);
const dawnSleep = Array.from({ length: 5 }, (_, i) => { const p = person(SLEEP); DAWN.add(p.g); p.g.rotation.x = -PI / 2; p.g.position.set(3.6 + (i % 2) * 1.2, 0.16, 0.9 + Math.floor(i / 2) * 1.1); p.g.rotation.z = i * 0.7 + 0.4; return p; });
const comb = person(SLEEP); DAWN.add(comb.g); comb.g.position.set(2.0, -0.7, 3.9); comb.g.rotation.y = 0.9;
const wash = person({ ...SLEEP, shirt: 0xa8946a }); DAWN.add(wash.g); wash.g.position.set(2.6, 0, 2.5); wash.g.rotation.y = 0.6;
const basin = group(DAWN, 2.6 + 0.45 * Math.sin(0.6), 0, 2.5 + 0.45 * Math.cos(0.6)); crate(basin, 0, 0, 0, 0.55); cyl(basin, 0.22, 0.16, 0.12, 8, lam(0x8a6a4a), 0, 0.61, 0); cyl(basin, 0.19, 0.19, 0.02, 8, lam(0x6a9ab0), 0, 0.66, 0);
const pushMen = Array.from({ length: 4 }, () => { const p = person(HUN); DAWN.add(p.g); return p; });
// arrows from the ring into the ground between the tents; fires along the wagons
const ARROWS = []; for (let i = 0; i < 36; i++) { const a = rnd() * 2 * PI, sp = tentSpots[(i * 5) % tentSpots.length];
  ARROWS.push(arrow(DAWN, [Math.cos(a) * 11.5, 2.2, Math.sin(a) * 11.5], [sp[0] + 0.7, 0.2, sp[1] + 0.6], W(18, 'arrows') - 0.4 + (i % 12) * 0.18, 0.8)); }
const FIRES = [3, 6, 9, 12, 15].map((i) => { const a = i / NW * 2 * PI, x = Math.cos(a) * RING, z = Math.sin(a) * RING;
  fire(DAWN, x, 1.0, z, 1.3, { t0: W(18, 'fires') + (i % 3) * 0.2, t1: L(22) }); smokeColumn(DAWN, x, 2, z, { t0: W(18, 'fires') + 0.3, t1: L(23), color: 0x5a5450, size: 1.5, h: 8 }); return [x, z]; });
const dropped = group(DAWN); for (let i = 0; i < 22; i++) { const x = 18 + i * 2.2 + rnd(), z = (rnd() - 0.5) * 2.6;
  if (i % 3 === 2) { const h = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 4, 0, 2 * PI, 0, PI / 2), lam(0x9a9a9a)); h.position.set(x, 0.05, z); h.rotation.x = 1.4; dropped.add(h); }
  else { const s = shield(dropped, [0xb0402a, 0xd8c8a0, 0x4a5a7a][i % 3]); s.position.set(x, 0.06, z); s.rotation.set(PI / 2, 0, rnd()); } }
if (true) { const v = group(dropped, 30, 0, -0.9); cyl(v, 0.12, 0.08, 0.25, 8, lam({ color: 0xd8a83a, emissive: 0x3a2404 }), 0, 0.12, 0, 1.4); cyl(v, 0.12, 0.08, 0.25, 8, lam({ color: 0xc8c8c8, emissive: 0x202020 }), 3.5, 0.12, 1.2, 1.5); }
const belaD = horse(DAWN, 0xd8d0c0, 0x8a8070), belaDR = mount(belaD, BELA);
const escort = [0, 1].map((i) => { const h = horse(DAWN, HORSES[i]); return { h, p: mount(h, HUN) }; });
const kadanH = horse(DAWN, 0x3a2a1e), kadan = mount(kadanH, KADAN); bow(kadan.hands[1]);
riderCrowd(DAWN, 12, (i, t) => { const t0 = W(23, 'hunt') - 0.4 + (i % 6) * 0.15; if (t < L(23) || t > E(23) + 0.4) return null; const k = lin(t0, t0 + 3, t);
  return { x: lerp(8, 40, k) - Math.floor(i / 2) * 2.2, z: 3.2 + (i % 2) * 1.4, ry: 0, run: true }; }, { coat: 0x6a4a2e });
each((t) => {
  dropped.visible = t > W(21, 'dead') - 0.3;
  { const k = smooth(W(20, 'gap') - 0.1, W(20, 'gap') + 0.6, t), w0 = dawnC.wagons[0].g; w0.position.set(lerp(RING, 9.8, k), 0, lerp(0, 3.5, k)); w0.rotation.y = PI / 2 + 0.6 * k; }   // the wagon at the gap is pushed aside
  // L17: a guard runs shouting into the camp; sleepers on the ground
  walk(guardRun, [5.6, 4.2], [3.0, 1.6], L(15) - 0.2, E(15), t); guardRun.arms[1].rotation.x = -2.6; guardRun.g.visible = t < L(16);
  dawnSleep.forEach((p, i) => { p.g.visible = t < L(17); p.head.rotation.y = 0.3 * Math.sin(i); });
  // L18: one sits up combing his hair; one washes his face at a basin
  comb.legs.forEach((l) => { l.rotation.x = -PI / 2; }); const cb = Math.sin(t * 5) * 0.25;
  comb.arms[1].rotation.x = -2.7 + cb * 0.3; comb.arms[1].rotation.z = -0.55; comb.arms[0].rotation.x = -0.4; comb.head.rotation.x = 0.15;
  wash.head.rotation.x = 0.5; wash.arms[0].rotation.x = wash.arms[1].rotation.x = -1.9 + 0.15 * Math.sin(t * 4); wash.arms[0].rotation.z = -0.35; wash.arms[1].rotation.z = 0.35;
  comb.g.visible = wash.g.visible = basin.visible = t < L(17);
  // L21: men push between the ropes and stop, no way through
  pushMen.forEach((p, i) => { const sz = 1.2 + i * 0.95; walk(p, [3.6, sz], [1.35, sz + 0.2], L(19) - 0.2, L(19) + 1.6, t); p.g.visible = t > L(18) && t < L(20);
    if (t > L(19) + 1.6) { p.g.rotation.y = -PI / 2 + 0.4 * Math.sin(t * 3 + i); p.arms[0].rotation.x = p.arms[1].rotation.x = -1.1; } });
  // L24: Béla rides away with two men; L25: Kadan close on his horse
  const run = lin(L(22) - 0.4, E(22) + 0.8, t);
  belaD.g.position.set(lerp(44, 64, run), 0, 0.2); belaD.g.rotation.y = 0; gallop(belaD, t, true, 1.7); belaD.g.visible = t > L(22) - 0.5 && t < L(23);
  escort.forEach(({ h }, i) => { h.g.position.set(lerp(44, 64, run) - 2.2 - i * 0.6, 0, (i ? 1.1 : -1.1)); h.g.rotation.y = 0; gallop(h, t + i * 0.2, true, 1.7); h.g.visible = belaD.g.visible; });
  kadanH.g.position.set(10.5, 0, 5.2); kadanH.g.rotation.y = -0.35; kadanH.g.visible = t > L(23) - 0.3 && t < L(24); kadan.head.rotation.y = 0.35 * smooth(L(23), L(23) + 0.8, t);
  gallop(kadanH, t, t > W(23, 'hunt') - 0.3, 1.6); if (t > W(23, 'hunt') - 0.3) kadanH.g.position.x = 10.5 + (t - W(23, 'hunt') + 0.3) * 6;
});

// ============================================================ DESK (L04) and MAP (L05, L26, L35): Hungary and the Adriatic coast
const M = mapTable({ w: 6.4, h: 10.4 });
const SEA = [[-3.2, 0.6], [-2.4, 1.2], [-1.4, 2.4], [-0.6, 3.6], [0.4, 4.6], [1.4, 5.2], [-3.2, 5.2]];
M.land([[-3.2, -5.2], [3.2, -5.2], [3.2, 5.2], [1.4, 5.2], [0.4, 4.6], [-0.6, 3.6], [-1.4, 2.4], [-2.4, 1.2], [-3.2, 0.6]]);
const HUNG = M.region([[-2.4, -3.8], [0.4, -4.6], [2.6, -4.0], [3.0, -1.6], [2.2, 0.2], [0.2, 0.8], [-1.8, 0.2], [-2.6, -1.6]], 0x9aa666);
M.tint(HUNG, [[-1, 0x9aa666], [W(3, 'hungary') - 0.1, 0xc8b060], [L(24), 0x9aa666]]);
M.line([[3.2, -2.6], [2.3, -2.4], [1.4, -2.1]], { t0: W(3, 'mongol') - 0.2, t1: W(3, 'hungary') + 0.4, color: 0x3a2a1e, arrow: true, width: 0.1, dashed: false, until: L(4) });
M.pin(1.15, -2.1, { t0: E(3) - 0.4, until: L(4), color: 0xd23a2e });
M.line([[1.15, -2.1], [0.4, -0.8], [-0.6, 0.6], [-1.3, 1.8], [-1.75, 2.15]], { t0: L(24) + 0.2, t1: W(24, 'sea') + 0.3, color: 0xd8b040, width: 0.06, until: W(24, 'island') });
M.pin(-1.75, 2.15, { t0: W(24, 'sea'), until: W(24, 'island'), color: 0xd8b040 });
M.line([[0.6, -1.6], [1.6, 0.2], [2.4, 2.4], [3.1, 3.6]], { t0: L(33) + 0.1, t1: W(33, 'hungary') + 0.5, color: 0x3a2a1e, arrow: true, width: 0.1, dashed: false });
void SEA;
// the page on the desk, away from the map: a parchment leaf of scribbles, a candle, an inkwell
const PG = group(M.set, 9, 0.01, 0);
plane(PG, 1.6, 2.2, lam({ map: T.notice, emissive: 0x2a2418 }), 0, 0.02, 0, -PI / 2, 0.15);
plane(PG, 1.6, 2.2, lam({ map: T.notice, emissive: 0x2a2418 }), 1.7, 0.02, 0.1, -PI / 2, -0.08);
cyl(PG, 0.12, 0.14, 0.7, 8, lam(0xece2c4), -1.3, 0.35, -0.9); fire(PG, -1.3, 0.72, -0.9, 0.3);
cyl(PG, 0.18, 0.2, 0.25, 8, lam(0x1e1a18), 2.8, 0.125, -0.9); const quill = box(PG, 0.04, 0.02, 1.2, lam(0xf2ece0), 2.6, 0.32, -0.6, 0.4, 0.5, 0);
void quill;

// ============================================================ SET TROGIR (L26-L34, L36-L37): the walled island town, the muddy channel, the shore
const TRO = set({ sky: 'day', fog: [50, 190], ground: 'water' });
const isl = [[-9, -4.5], [-4, -6], [4, -6], [9.5, -4], [10.5, 0], [8.5, 4.2], [2, 5.2], [-5, 5], [-9.8, 2.5], [-10.5, -1]];
const islM = new THREE.Mesh(flatShape(isl, 0.45), lam({ map: T.pebble, color: 0xd8d0b8 })); TRO.add(islM);
box(TRO, 20, 0.45, 9.6, lam({ map: T.pebble, color: 0xc8c0a8 }), 0, 0.2, -0.4).scale.set(0.98, 1, 0.95);
const wm = lam({ map: T.stone, color: 0xe8dcc0 });
for (let i = 0; i < isl.length; i++) { const [ax, az] = isl[i], [bx, bz] = isl[(i + 1) % isl.length]; wall(TRO, ax * 0.92, az * 0.92, bx * 0.92, bz * 0.92, { h: 2.4, th: 0.6, mat: wm }).position.y += 0.45; }
for (const [x, z] of [[-9, -4], [9, -3.6], [9, 3.6], [-9, 2.2]]) tower(TRO, x * 0.92, z * 0.92, { r: 0.9, h: 3.8, mat: wm }).position.y = 0.45;
const roofs = [0xa4523a, 0xb8603e, 0x9a4a34];
for (let x = -7.5; x <= 7.5; x += 1.9) for (let z = -3.6; z <= 3.2; z += 1.9) { if (Math.abs(x) > 7 && Math.abs(z) > 2.5) continue;
  const h = house(TRO, x + (z % 2) * 0.3, z, { w: 1.7, d: 1.6, h: 1.8 + ((x * 3 + z * 7) % 3 + 3) % 3 * 0.5, wall: 'plaster', roof: 'tile' }); h.g.position.y = 0.45; }
{ const bell = group(TRO, 2.2, 0.45, -0.6); box(bell, 1.4, 6.5, 1.4, wm, 0, 3.25, 0); cyl(bell, 0.02, 1.1, 1.6, 4, lam({ map: T.tile }), 0, 7.3, 0, 0, PI / 4); }
// the mainland (north, +z) across a narrow channel with a bottom of mud; the other island (south, -z) across the sea
plane(TRO, 400, 200, lam({ map: T.grass, color: 0xc8c49a }), 0, 0.5, 112.4, -PI / 2, 0, 100, 50, 20, 10);
plane(TRO, 400, 2.4, lam({ map: T.sand }), 0, 0.46, 11.4, -PI / 2, 0, 100, 0.6);
plane(TRO, 400, 5.4, MUD, 0, 0.08, 7.9, -PI / 2, 0, 100, 1);
plane(TRO, 400, 5.4, lam({ map: T.water, color: 0xa89878, transparent: true, opacity: 0.3 }), 0, 0.14, 7.9, -PI / 2, 0, 100, 1);
plane(TRO, 400, 200, lam({ map: T.grass, color: 0xb0b48a }), 0, 0.4, -118, -PI / 2, 0, 100, 50, 20, 10);
hills(TRO, { z: 60, colors: [0x8a9a7a, 0x7c8e6e, 0x9aa888], h: [8, 20] }); hills(TRO, { z: -40, colors: [0x7c8e6e, 0x8a9a7a], h: [6, 14] });
forest(TRO, scatter(40, -80, 80, 46, 80, [1.2, 2.2]), 'oak', 0x5a7a3a); forest(TRO, scatter(30, -80, 80, -60, -21, [1.0, 2.0]), 'oak', 0x5a7a3a);
const shipsT = [0, 1].map((i) => { const s = ship(TRO, { masts: 1, len: 9 }); s.g.position.set(-4 + i * 9, 0, -11 - i * 1.5); s.g.rotation.y = i ? 0.2 : -0.15; s.g.scale.setScalar(0.75); return s; });
const chestT = chest(shipsT[0].g, 1.5, 1.85, 0.5); void chestT;
const boat = group(TRO, 1.5, 0, -8.2); const rb = rowboat(boat); rb.rotation.y = PI / 2;
const belaT = person(BELA); boat.add(belaT.g); belaT.g.position.set(0.9, -0.15, 0); belaT.g.rotation.y = PI; for (const l of belaT.legs) l.rotation.x = -1.3;   // sits in the stern, looking north to the shore
const oars = [0, 1].map((i) => { const p = person(GUARD); boat.add(p.g); p.g.position.set(-0.3 - i * 0.9, -0.15, 0); p.g.rotation.y = -PI / 2; for (const l of p.legs) l.rotation.x = -1.3; return p; });
const guardsT = [-3, 0.6, 4].map((x) => { const p = person(GUARD); TRO.add(p.g); p.g.position.set(x, 2.85 + 0.45 - 0.1, 4.5); spear(p.hands[1]); return p; });
const kadT = horse(TRO, 0x3a2a1e), kadTR = mount(kadT, KADAN); bow(kadTR.hands[1]);
const herald = horse(TRO, 0xb0a090), heraldR = mount(herald, { ...MONG, coat: 0xa8843a, button: 0xa8843a });
const stopper = horse(TRO, HORSES[0]), stopperR = mount(stopper, MONG); void stopperR;
const shoreR = (i, t) => {   // Kadan's riders: down to the shore (L27), along it (L29), turning away (L34)
  if (t < L(25) - 0.2 || t > E(32) + 2) return null;
  const k = smooth(L(25) - 0.2, E(25) + 0.3, t), away = smooth(L(32) - 0.1, E(32) + 1.5, t), col2 = i % 8, row = Math.floor(i / 8);
  const x = -12 + col2 * 3.2 + (row % 2) * 1.2, z = lerp(32 + row * 3, 13.4 + row * 2.2, k) + away * 22;
  return { x, z, ry: away > 0.02 ? -PI / 2 : PI / 2, run: (k > 0 && k < 1) || (away > 0 && away < 1), y: 0.5 };
};
riderCrowd(TRO, 24, shoreR, { coat: 0x7a5a3a });
each((t) => {
  const vis = t > L(24) && t < L(34); boat.visible = t > L(25) && t < L(34);
  boat.position.x = 1.5 + 0.15 * Math.sin(t * 0.8); oars.forEach((p, i) => { p.arms[0].rotation.x = p.arms[1].rotation.x = -1.2 + 0.5 * Math.sin(t * 2.6); });
  belaT.head.rotation.x = -0.05; shipsT.forEach((s, i) => { s.g.position.y = 0.05 * Math.sin(t * 1.3 + i); s.g.visible = t > L(25) && t < L(34); });
  // Kadan rides along the shore, then sits his horse; the herald rides to the water's edge and shouts
  const along = smooth(L(27) - 0.3, E(27) + 0.6, t);
  kadT.g.visible = t > L(25) && t < E(32) + 1.5; kadT.g.position.set(lerp(-14, 3.5, along), 0.5, 12.0); kadT.g.rotation.y = 0; gallop(kadT, t, along > 0 && along < 1, 1.5);
  if (t < L(27)) { kadT.g.rotation.y = PI / 2; } if (t < L(27)) kadT.g.position.set(-14, 0.5, lerp(28, 12.0, smooth(L(25) - 0.2, E(25) + 0.3, t)));
  if (t > L(32)) { kadT.g.rotation.y = -PI / 2; kadT.g.position.z = 12.0 + smooth(L(32), E(32) + 1.5, t) * 20; gallop(kadT, t, true, 1.5); }
  kadTR.head.rotation.y = t > L(27) && t < L(32) ? -0.6 : 0;
  // L31: a rider walks his horse into the mud, stops and backs out
  const s0 = L(29) - 0.3, s1 = smooth(s0, s0 + 0.9, t), s2 = smooth(s0 + 1.1, E(29) + 0.3, t), sz = 11.6 - 1.6 * s1 + 1.2 * s2;
  stopper.g.visible = t > L(28) - 0.4 && t < L(30); stopper.g.position.set(-6, 0.5 - 0.35 * s1 * (1 - s2), sz); stopper.g.rotation.y = PI / 2; gallop(stopper, t, s1 > 0 && s1 < 1, 0.8);
  stopper.neck.rotation.z = -0.7 + 0.35 * s1 * (1 - s2);
  // L32: the herald at the water's edge, arm raised
  herald.g.visible = t > L(30) - 0.3 && t < L(32); herald.g.position.set(-1.2, 0.5, lerp(15, 11.0, smooth(L(30) - 0.3, L(30) + 1.2, t))); herald.g.rotation.y = PI / 2;
  gallop(herald, t, t < L(30) + 1.2, 1.2); heraldR.arms[1].rotation.x = -2.5 * smooth(L(30) + 1.0, L(30) + 1.5, t); heraldR.head.rotation.x = -0.15;
  guardsT.forEach((p) => { p.g.visible = vis; p.g.rotation.y = 0; });
});

// ============================================================ shots (cut on the key noun; no angle twice in a row)
const S = (t0, set_, a, b, o) => shot(t0, set_, a, b, o);
S(0, DAY, [[7.4, 2.0, 16.2], [2.6, 1.3, 9.4]], [[7.9, 2.8, 17.0], [2.0, 1.2, 8.8]]);                                               // Béla points, the carts roll into the ring
S(W(0, 'wagons') - 0.2, DAY, [[22, 16, 22], [0, 0.5, 0]], [[20, 15, 20], [0, 0.5, 0]]);                                             // the whole ring of wagons, high
S(L(1), DAY, [[-0.2, 1.0, 4.9], [1.2, 1.1, -1.2]], [[0.3, 1.0, 4.6], [1.6, 1.1, -1.4]], { ease: 'linear' });                      // low between the tents, ropes crossing
S(L(2), DAY, [[4.5, 1.9, 13.3], [3.4, 1.75, 11.4]], [[4.4, 1.9, 13.1], [3.4, 1.75, 11.4]], { ease: 'out' });                       // Béla close
S(W(2, 'thomas') - 0.1, M.set, [[9.6, 3.0, 2.6], [9.4, 0, -0.1]], [[9.5, 2.6, 2.1], [9.4, 0, -0.1]]);                              // the page of scribbles by the candle
S(W(2, 'danger') - 0.3, DAY, [[6, 4.6, -27], [0, 1.0, 0]], [[5.4, 4.4, -26], [0, 1.0, 0]]);                                          // the camp from across the river
S(L(3), M.set, [[0.4, 12, -0.6], [0.4, 0, -0.6]], [[0.6, 11, -0.8], [0.6, 0, -0.8]], { up: 'map' });                                // Hungary; the dark arrow breaks in
S(L(4), DAY, [[-6, 2.2, -4.5], [-14, 1.4, -10]], [[-4, 2.1, -5], [-10, 1.4, -10]], { ease: 'linear' });                           // Hungarian horsemen along the near bank
S(L(5), DAY, [[-13.5, 5.8, -34], [-16, 5.2, -40.5]], [[-13.6, 6.0, -34.2], [-16, 5.9, -39.4]]);                                          // Batu climbs the hill across the water
S(W(5, 'looked') - 0.2, DAY, [[-15.0, 7.0, -36.9], [-16.0, 6.85, -38.6]], [[-15.05, 7.0, -37.0], [-16.0, 6.85, -38.6]], { ease: 'out' });   // Batu close
S(L(6), DAY, [[-17.6, 7.6, -40.6], [0, 0.5, 0]], [[-17.3, 7.4, -40.0], [0, 0.5, 0]]);                                                // over his shoulder: the camp below like a pen
S(L(7), NIGHT, [[11, 3.4, 19], [8, 1.0, 11.5]], [[10.4, 3.2, 18.4], [7.5, 1.0, 11.5]]);                                               // night: the deserter runs past the fires
S(W(7, 'warning') - 0.1, NIGHT, [[5.95, 1.85, 10.2], [4.3, 1.75, 10.5]], [[5.85, 1.85, 10.25], [4.3, 1.75, 10.5]], { ease: 'out' });   // Béla by the firelight
S(L(8), NIGHT, [[16, 2.6, -6], [9, 1, -22]], [[15.4, 2.5, -6.6], [9, 1, -22]]);                                                         // the dark bridge, the far bank
S(L(9), NIGHT, [[6.4, 2.3, -3.2], [10, 1.6, -11]], [[6.8, 2.3, -4.0], [10, 1.6, -12]]);                                              // troops with torches to the bridge
S(W(9, 'across') - 0.1, NIGHT, [[15, 2.6, -6.5], [10, 1.5, -12.5]], [[14.7, 2.6, -6.8], [10, 1.5, -12.5]], { ease: 'out' });        // Mongols already on the near end
S(L(10), NIGHT, [[4, 6.5, -6], [10, 1, -16]], [[4.5, 6.2, -6.5], [10, 1, -16]]);                                                       // pushed back over the bridge
S(W(10, 'guards') - 0.1, NIGHT, [[6.0, 2.4, -0.5], [10, 1.4, -9]], [[6.2, 2.4, 0.2], [10, 1.4, -8]]);                    // guards left; the troops go back cheering
S(L(11), NIGHT, [[6.6, 3.2, 6.0], [2.9, 0.3, 2.6]], [[6.3, 3.0, 5.8], [2.9, 0.3, 2.6]], { ease: 'out' });                          // sleepers, shields stacked
S(L(12), NIGHT, [[16.5, 3.4, -18.5], [9, 1.2, -24.4]], [[16.0, 3.3, -18.8], [9, 1.2, -24.4]]);                                         // seven machines rise in the torchlight
S(L(13), NIGHT, [[16, 7, -4], [8, 0.5, -17]], [[15.4, 6.8, -4.5], [8, 0.4, -17]], { ease: 'linear' });                              // stones, the guards run, riders cross
S(L(14), DAWN, [[-9, 9, -2], [18, 0, 6]], [[-8.6, 9.4, -1.6], [18, 0, 6]]);                                                          // dawn: the plain covered with riders
S(L(15), DAWN, [[6.8, 4.2, 6.6], [3.2, 0.6, 2.6]], [[6.6, 4.0, 6.4], [3.2, 0.6, 2.6]], { ease: 'linear' });                            // a guard runs shouting; sleepers
S(L(16), DAWN, [[5.0, 3.2, 6.6], [2.3, 0.5, 3.1]], [[4.9, 3.1, 6.5], [2.3, 0.5, 3.1]], { ease: 'out' });                              // combing hair, washing faces
S(L(17), DAWN, [[0, 34, 9], [0, 0, 0]], [[0, 30, 8], [0, 0, 0]], { ease: 'linear' });                                                  // aerial: the ring of riders closes
S(L(18), DAWN, [[-4.6, 2.8, 4.2], [0.5, 0.4, -1]], [[-4.2, 2.6, 3.9], [0.5, 0.4, -1]]);                                                // arrows land between the tents
S(W(18, 'fires') - 0.1, DAWN, [[-18, 6.5, 14], [-5, 1, 3]], [[-17.2, 6.2, 13.4], [-5, 1, 3]]);                                         // fires along the wagons
S(L(19), DAWN, [[-2.6, 4.4, 2.6], [2.6, -0.4, 2.6]], [[-2.4, 4.3, 2.6], [2.6, -0.4, 2.6]], { ease: 'out' });                            // among the ropes, no way through
S(L(20), DAWN, [[22, 26, 4], [3, 0, 0]], [[20, 24, 4], [4, 0, 0]], { ease: 'linear' });                                                // aerial: the gap opens, they run
S(L(21), DAWN, [[24, 3.6, 12], [32, 1.0, 0]], [[30, 3.6, 12], [38, 1.0, 0]], { ease: 'linear' });                                       // riders along both sides of the column
S(W(21, 'dead') - 0.1, DAWN, [[16, 2.2, 1.0], [40, 0.2, 0]], [[18, 2.0, 0.8], [40, 0.2, 0]], { ease: 'linear' });                       // the empty road, dropped shields
S(L(22), DAWN, [[66, 2.4, 4.5], [56, 1.6, 0]], [[66.5, 2.4, 4.2], [60, 1.6, 0]]);                                                            // Béla rides away with two men
S(L(23), DAWN, [[12.9, 2.75, 6.7], [10.5, 2.5, 5.2]], [[12.8, 2.75, 6.6], [10.5, 2.5, 5.2]], { ease: 'out' });                          // Kadan close
S(W(23, 'hunt') - 0.2, DAWN, [[24, 1.8, 12], [14, 1.5, 4]], [[26, 1.8, 12], [22, 1.5, 4]], { ease: 'linear' });                     // his riders gallop off
S(L(24), M.set, [[-0.4, 11, 0.4], [-0.4, 0, 0.4]], [[-0.6, 10, 0.6], [-0.6, 0, 0.6]], { up: 'map' });                                   // the line to the sea
S(W(24, 'island') - 0.1, TRO, [[-26, 13, 20], [0, 1.5, 0]], [[-23, 12, 18], [0, 1.5, 0]]);                                             // Trogir, the walled island
S(L(25), TRO, [[-24, 3.6, 18], [-6, 1.5, 22]], [[-23, 3.4, 16.5], [-4, 1.5, 17]]);                                                     // Kadan's riders come down to the shore
S(L(26), TRO, [[6, 3.2, -18], [0, 1.2, -10]], [[5.4, 3.0, -17], [0, 1.2, -10]]);                                                        // ships with the chests
S(W(26, 'watched') - 0.1, TRO, [[3.6, 1.6, -10.4], [2.4, 1.3, -8.2]], [[3.5, 1.6, -10.2], [2.4, 1.3, -8.2]], { ease: 'out' });       // Béla in the rowing boat
S(L(27), TRO, [[-4, 2.8, 6.5], [-2, 1.6, 13]], [[3, 2.8, 6.5], [5, 1.6, 13]], { ease: 'linear' });                                     // Kadan rides along the shore
S(L(28), TRO, [[-2, 4.2, 14.5], [-2, 0.1, 7.5]], [[1, 4.0, 14.2], [1, 0.1, 7.5]], { ease: 'linear' });                                  // over the mud channel
S(L(29), TRO, [[-1.6, 1.9, 12.2], [-6, 1.0, 10.8]], [[-1.8, 1.9, 12.1], [-6, 1.0, 10.8]], { ease: 'out' });                            // a horse steps in and backs out
S(L(30), TRO, [[1.8, 2.4, 9.4], [-1.2, 2.2, 11.2]], [[1.6, 2.4, 9.6], [-1.2, 2.2, 11.2]]);                                              // the herald shouts
S(L(31), TRO, [[0.6, 3.9, 11.6], [0.6, 3.4, 4.5]], [[0.2, 3.9, 11.3], [0.2, 3.4, 4.5]], { ease: 'out' });                              // the guards on the wall, silent
S(W(31, 'king') - 0.1, TRO, [[1.0, 1.9, -6.0], [2.4, 1.2, -8.2]], [[1.1, 1.85, -6.2], [2.4, 1.2, -8.2]], { ease: 'out' });             // Béla in the boat, watching
S(L(32), TRO, [[22, 7, 30], [0, 1, 20]], [[21, 7.5, 31], [-2, 1, 24]]);                                                             // the riders turn and ride away
S(L(33), M.set, [[1.0, 11.5, 0.4], [1.0, 0, 0.4]], [[1.2, 10.5, 0.6], [1.2, 0, 0.6]], { up: 'map' });                                  // the dark arrow pulls back out of Hungary
S(L(34), DAY, [[0, 30, 4], [0, 0, 0]], [[0, 27, 3.6], [0, 0, 0]], { ease: 'linear' });                                                   // echo: the ring of wagons from above
S(W(34, 'channel') - 0.1, TRO, [[0, 34, 12], [0, 0, 1]], [[0, 31, 11], [0, 0, 1]], { ease: 'linear' });                                  // the island and the channel from above
S(L(35), TRO, [[30, 18, -18], [0, 1, 0]], [[26, 16, -15], [0, 1, 0]]);                                                                  // Trogir today on its island, the last frame

flash(W(2, 'thomas') - 0.1); flash(W(2, 'danger') - 0.3); flash(L(3)); flash(L(4)); flash(L(7)); flash(L(14)); flash(L(24)); flash(W(24, 'island') - 0.1); flash(L(33)); flash(L(34)); flash(W(34, 'channel') - 0.1);
label('King Béla IV', 1.0, W(0, 'wagons') - 0.3, { x: 0.08, y: 0.17 });
label('Thomas of Split', W(2, 'thomas'), W(2, 'danger') - 0.4, { x: 0.08, y: 0.17 });
label('Hungary', W(3, 'hungary'), E(3), { x: 0.08, y: 0.2 });
label('Sajó River', W(4, 'river'), E(4), { x: 0.08, y: 0.17 });
label('Batu', W(5, 'batu'), E(5), { x: 0.08, y: 0.17 });
label('Kadan', W(23, 'kadan'), E(23), { x: 0.08, y: 0.17 });
label('Trogir', W(24, 'trogir'), E(24), { x: 0.08, y: 0.17 });
emph('danger', 'pen', ['slept', 1], 'seven', 'gap', 'escaped', ['mud', 1], 'silence');
sound('wind', 0.2, 0.4); sound('cloth', W(1, 'ropes'), 0.6); sound('tap', W(7, 'deserter'), 0.5); sound('whoosh', W(13, 'stones'), 0.8); sound('thud', W(13, 'stones') + 0.9, 0.9);
sound('wind', L(14), 0.5); sound('whoosh', W(18, 'arrows'), 0.7); sound('poof', W(18, 'fires'), 0.6); sound('wind', L(24) + 0.4, 0.5); sound('wind', L(34), 0.4);
