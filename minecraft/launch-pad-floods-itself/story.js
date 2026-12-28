// "The Launch Pad That Floods Itself": NASA's Launch Pad 39B (Kennedy Space Center, Florida). Seconds before liftoff a tower's
// worth of water (about 400,000 gallons) pours onto the mobile launcher and into the flame trench in under 30 seconds. One side
// of the trench is lined with about 96,000 heat-resistant bricks; a steel ramp (the flame deflector) turns the flame toward them.
// NASA says the water's main job is sound: its pressure waves cause shaking that could damage the launch platform, and the
// falling water soaks up that energy. The Moon rocket's first launch (Artemis I, 2022) still blew the doors off the launcher's
// elevators (fibreglass doors made to keep out wind); the inspector general reported that acoustics did the most damage. NASA
// stiffened the doors and redesigned the nozzles for more water; Artemis II (2026, with astronauts) left minimal damage.
// One set, PAD: the pad mound with its open flame trench, the launcher (base, flame hole, tower with elevator doors, rainbird
// nozzles), the rocket, the water tower and its pipe, three lightning masts, the sea far behind.
// Claim-safe picture choices (writing/02-claim-ledger.md): sizes are not to scale (trench short, 17 brick columns stand for
// 96,000 bricks, 6 steel columns for about 150 plates); the rocket is a generic orange core with two white boosters, no text,
// logos or flags; sound is drawn as pale rings of cubes; L07-L08 (no water) are in the grey "what if" light because the real
// launch always has the water on; the launcher shake in L08 is a picture of "can damage"; the door panels are pale slabs; the new
// ones thicker, braced and grey (no material claimed); the track behind the lost door is drawn bent (OIG); one blocky worker looks at a fallen door after the launch; nothing is written in the world.
const { THREE, at, lineStart, lineEnd, clamp, lerp, smooth, lin, easeIO, easeOut, hash2, V, M, WM, solid, basic, lam, tex16, C, mul, rnd,
  B, box, inst, group, path, pathAt, along, each, drop, puffs, set, trees, build, person, walk, shot, label, emph, flash, shake, DUR } = window.VX;

const L = (i) => lineStart(i), LE = (i) => lineEnd(i);
const T = {
  florida: at('florida'), tower: at('tower'), gallons: at('gallons'), thirty: at('thirty'), launcher1: at('platform', 1),
  lined: at('lined'), ninety: at('ninety-six'), bricks1: at('bricks', 1, true), steel: at('steel'), ramp: at('ramp'), flame: at('flame'),
  nasa1: at('nasa', 1), sound1: at('sound', 1), liftoff: at('liftoff'), roars: at('roars'), jetliner: at('jetliner'),
  bounces: at('pressure'), damage1: at('shaking'), falling: at('falling'), decibels: at('decibels'),
  first: at('first'), harder: at('harder'), doors1: at('doors', 1), fiberglass: at('fiberglass'), wind: at('wind'),
  inspector: at('officials'), sound2: at('sound', 2), rumbles: at('rumbles'), shook: at('shook'), tests: at('tests'), stiffened: at('stiffened'), redesigned: at('redesigned'), nozzles: at('nozzles'),
  water3: at('water', 3), carried: at('carried'), twenty: at('twenty', 1), minimal: at('minimal'),
};
const RISE1 = T.first + .5, RISE2 = T.twenty + .2;          // the two liftoffs

// ============================================================ SET PAD
const PAD = set({ sky: 'day', ground: 'grass', fog: [170, 620] });
const CONC = WM.concrete;
// the pad mound (top y 4) with the flame trench cut through it along +x (open from x -3 to the north end at x 18)
B(PAD, CONC, -18, 0, -12, 18, 4, -3); B(PAD, CONC, -18, 0, 3, 18, 4, 12); B(PAD, CONC, -18, 0, -3, -3, 4, 3);
B(PAD, solid('#6f6a63'), -3, -.2, -3, 24, .04, 3);                       // trench floor and apron
// ramps up the mound (a wide crawlerway slope on the south side), a fence of low blocks
for (let k = 0; k < 4; k++) B(PAD, CONC, -18 - (k + 1) * 3, 0, -5, -18 - k * 3, 4 - k - 1 + .01, 5);
// the sea far behind and a few trees
B(PAD, WM.water, -500, 0, -500, 500, .08, -95, { cast: false });
B(PAD, WM.sand, -500, 0, -95, 500, .05, -86, { cast: false });
trees(PAD, [[-40, -30, 0, 5], [-46, -12, 0, 6], [44, 20, 0, 5], [50, -4, 0, 6], [-36, 26, 0, 5], [38, -40, 0, 5], [-52, 6, 0, 5], [56, 30, 0, 4]]);
// three lightning masts (FS21: three tall masts around the pad)
for (const [x, z] of [[-26, -20], [24, 22], [-24, 24]]) { B(PAD, solid('#b9bcc0'), x - .6, 0, z - .6, x + .6, 54, z + .6); B(PAD, solid('#d0d2d4'), x - 1, 54, z - 1, x + 1, 56, z + 1); }

// heat-resistant bricks on the north part of the trench walls (L04), tan fire-brick texture drawn in code
const FIRE = lam(tex16((x, y) => { const r = Math.floor(y / 4), o = r % 2 ? 4 : 0; if (y % 4 === 3 || (x + o) % 8 === 7) return mul(C('#8c8172'), .9 + rnd() * .15);
  return mul(C(['#d8c3a0', '#cdb894', '#e0cdab', '#c7b08a'][(x * 7 + y * 3) % 4]), .94 + rnd() * .1); }));
const bricks = [];
for (let x = 1; x <= 17; x++) for (let y = 0; y < 4; y++) for (const z of [-2.5, 2.5]) bricks.push({ x, y, z, m: FIRE });
bricks.sort((a, b) => a.y - b.y || a.x - b.x);
const brickBuild = build(PAD, bricks, { t0: T.lined - .1, t1: T.bricks1 + .1, order: 'given', dust: 5, h0: 2 });
brickBuild.blocks.forEach((b, i) => { b.t = lerp(T.lined - .1, T.bricks1 + .1, i / (bricks.length - 1)); });
// the steel flame ramp under the flame hole, sloping down toward the bricks (L05)
const RAMPM = lam(tex16((x, y) => (x === 0 || y === 0) ? [120, 126, 134] : (x === 15 || y === 15) ? [92, 96, 104] : mul(C('#c3c9d0'), .94 + rnd() * .1)));
const ramp = [], H6 = [4, 4, 3, 2, 1, 1];
for (let c = 0; c < 6; c++) for (let y = 0; y < H6[c]; y++) for (const z of [-1.5, -.5, .5, 1.5]) ramp.push({ x: -2.5 + c, y, z, m: RAMPM });
build(PAD, ramp, { t0: T.steel - .05, t1: T.flame - .1, dust: 4, h0: 2.2 });

// ------------------------------------------------------------ the mobile launcher (base, flame hole, tower, doors, rainbirds)
const LG = group(PAD);
const GREY = solid('#6d7177'), GREY2 = solid('#5d6167'), DARKM = solid('#3c3f44');
for (const [x, z] of [[-6, -5], [6, -5], [-6, 5], [6, 5], [-6, 0], [6, 0]]) B(LG, DARKM, x - .6, 4, z - .6, x + .6, 5, z + .6);
B(LG, GREY, -8, 5, -6, -3, 7, 6); B(LG, GREY, 3, 5, -6, 8, 7, 6); B(LG, GREY2, -3, 5, -6, 3, 7, -1.5); B(LG, GREY2, -3, 5, 1.5, 3, 7, 6);
// the tower (x -7.5..-4, z -1.6..1.6) on the base: four corner posts, cross bars, an elevator shaft
const TW = solid('#7b8087');
for (const [x, z] of [[-7.5, -1.6], [-4.2, -1.6], [-7.5, 1.4], [-4.2, 1.4]]) B(LG, TW, x, 7, z, x + .3, 40, z + .3);
for (let y = 9; y <= 39; y += 3) { B(LG, TW, -7.5, y, 1.4, -3.9, y + .3, 1.7); B(LG, TW, -7.5, y, -1.6, -3.9, y + .3, -1.3); B(LG, TW, -7.5, y, -1.6, -7.2, y + .3, 1.7); B(LG, TW, -4.2, y, -1.6, -3.9, y + .3, 1.7); }
B(LG, DARKM, -7, 7, -1.1, -4.5, 40, 1.1);                                  // the shaft
B(LG, TW, -8, 40, -2, -3.4, 41, 2.2);                                    // top
// the arm to the rocket near the top
B(LG, TW, -3.9, 33, -.5, -1.2, 33.6, .5);
// two elevator doors on the shaft front (z 1.1..1.4), a perimeter rail at the tower's edge (OIG: one door was caught by the rails
// on the perimeter of the tower, the other landed beyond the tower)
const DOORY = [14, 26], DOOR = solid('#e7e1cf');
const doors = DOORY.map((y) => { const g = group(LG, -5.75, y, 1.25); box(g, DOOR, 0, 0, 0, 1.5, 2.4, .14); return g; });
for (const y of DOORY) { B(LG, TW, -7.8, y - 1.6, 2.3, -3.4, y - 1.4, 2.45); B(LG, TW, -7.8, y + .2, 2.3, -3.4, y + .4, 2.45); B(LG, TW, -3.55, y - 2.5, 1.4, -3.35, y + .5, 2.45); }
const LAND = [[-4.25, 13.1, 2.15, .35], [-11.5, 4.08, 9.2, -Math.PI / 2]];   // [x, y, z, tilt]: caught in the rail; on the mound beyond the tower
const newDoors = DOORY.map((y) => { const g = group(LG, -5.75, y, 1.25); const GM = solid('#8a8f96'); box(g, GM, 0, 0, 0, 1.6, 2.5, .34);
  box(g, solid('#5f646b'), 0, 0, .2, 1.5, .2, .1); box(g, solid('#5f646b'), 0, .9, .2, 1.5, .2, .1); box(g, solid('#5f646b'), 0, -.9, .2, 1.5, .2, .1); g.visible = false; return g; });
// electrical cabinets on the deck (L14): three boxes with doors that swing open
const CAB = solid('#9aa3a9'), cabDoors = [];
for (let k = 0; k < 3; k++) { const z = -4.6 + k * 1.4; B(LG, CAB, 7.0, 7, z - .6, 7.7, 9, z + .6);
  const hinge = group(LG, 7.72, 8, z + .55, Math.PI / 2); box(hinge, solid('#b4bcc2'), .55, 0, .04, 1.1, 1.85, .08); cabDoors.push(hinge); }
// rainbird nozzles on the deck (old: thin pipes; new: built in L14)
const RB = [[-2, 4.5], [2, 4.5], [-2, -4.5], [2, -4.5], [5.5, 0], [5.5, 3.5]];
const oldRB = RB.map(([x, z]) => { const g = group(LG, x, 7, z); box(g, solid('#9aa0a8'), 0, .9, 0, .28, 1.8, .28); box(g, solid('#9aa0a8'), 0, 1.85, 0, .5, .2, .5); return g; });
const rbNew = [];
RB.forEach(([x, z]) => { for (let k = 0; k < 4; k++) rbNew.push({ x, y: 7 + k * .5, z, s: .5, m: 'iron' }); rbNew.push({ x, y: 9, z, s: .75, m: 'iron' }); });
build(LG, rbNew, { t0: T.redesigned + .25, t1: T.nozzles + .6, dust: 3, h0: 1.4 });

// ------------------------------------------------------------ the rocket (generic: orange core, two white boosters)
const RK = group(PAD);
const ORANGE = solid('#d9772e'), ORANGE2 = solid('#c96a26'), WHITE = solid('#eeeeec'), WHITE2 = solid('#dcdcd8'), ENG = solid('#2f3136');
B(RK, ORANGE, -1.25, 7.6, -1.25, 1.25, 32, 1.25);
for (let y = 10; y < 32; y += 5.5) B(RK, ORANGE2, -1.27, y, -1.27, 1.27, y + .4, 1.27);
for (const sx of [-1, 1]) { const x = sx * 2.05; B(RK, WHITE, x - .6, 7.6, -.6, x + .6, 28, .6); B(RK, WHITE2, x - .45, 28, -.45, x + .45, 29.2, .45); B(RK, WHITE2, x - .25, 29.2, -.25, x + .25, 30, .25);
  B(RK, ENG, x - .45, 6.6, -.45, x + .45, 7.6, .45); }
B(RK, WHITE2, -1.1, 32, -1.1, 1.1, 35, 1.1); B(RK, WHITE, -.9, 35, -.9, .9, 37, .9); B(RK, WHITE2, -.5, 37, -.5, .5, 38.5, .5); B(RK, WHITE, -.15, 38.5, -.15, .15, 40.5, .15);
for (const [x, z] of [[-.6, -.6], [.6, -.6], [-.6, .6], [.6, .6]]) B(RK, ENG, x - .32, 6.7, z - .32, x + .32, 7.6, z + .32);
const rocketY = (t) => { const a = t >= RISE2 ? t - RISE2 : t >= RISE1 && t < L(14) ? t - RISE1 : 0; return 2.2 * a * a; };
const rocketOn = (t) => t < RISE1 + 6 || t >= L(15);
const burning = (t) => (t >= T.liftoff && t < LE(7) + .25) || (t >= T.first && t < RISE1 + 5) || t >= T.twenty - .1 || (t >= T.flame && t < T.flame + 1.7);

// ------------------------------------------------------------ the water tower and its pipe
const TWX = 27, TWZ = -20;
for (const [dx, dz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) B(PAD, solid('#a9adb2'), TWX + dx - .4, 0, TWZ + dz - .4, TWX + dx + .4, 20, TWZ + dz + .4);
for (let y = 5; y < 20; y += 5) { B(PAD, solid('#a9adb2'), TWX - 3, y, TWZ - 3.3, TWX + 3, y + .3, TWZ - 2.9); B(PAD, solid('#a9adb2'), TWX - 3, y, TWZ + 2.9, TWX + 3, y + .3, TWZ + 3.3); }
B(PAD, solid('#c9ccd0'), TWX - 4.2, 20, TWZ - 4.2, TWX + 4.2, 20.6, TWZ + 4.2);
B(PAD, solid('#c9ccd0'), TWX - 4.2, 28.4, TWZ - 4.2, TWX + 4.2, 29.2, TWZ + 4.2);
for (const [dx, dz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) B(PAD, solid('#c9ccd0'), TWX + dx - .25, 20.6, TWZ + dz - .25, TWX + dx + .25, 28.4, TWZ + dz + .25);
const tankGlass = B(PAD, M.glass, TWX - 4.05, 20.6, TWZ - 4.05, TWX + 4.05, 28.4, TWZ + 4.05, { cast: false });
const tankWater = B(PAD, M.water, TWX - 3.8, 20.6, TWZ - 3.8, TWX + 3.8, 28.2, TWZ + 3.8);
{ const tb = []; for (let y = 0; y < 4; y++) for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) tb.push({ x: TWX - 2.85 + a * 1.9, y: 20.6 + y * 1.9, z: TWZ - 2.85 + b * 1.9, s: 1.9, m: 'water', out: T.thirty - .1 });
  build(PAD, tb, { t0: T.tower + .1, t1: T.gallons + .3, dust: 0, h0: 1.6 }); }
const pipeP = path([V(TWX, 20, TWZ), V(TWX, .6, TWZ), V(TWX, .6, -8), V(9, .6, -8), V(9, 4.6, -8), V(7, 4.6, -5)]);
inst(PAD, 'steel', along(pipeP, .5, .9).map((b) => [b[0], b[1], b[2], .9, .9, .9]));
const pipeWater = inst(PAD, M.water, Array.from({ length: 40 }, () => [0, -50, 0, .7, .7, .7]));
const level = (t) => 1 - .9 * smooth(T.thirty - .2, LE(2) + .6, t);
const tmp4 = new THREE.Matrix4(), tq = new THREE.Quaternion(), tv = new THREE.Vector3(), ts = new THREE.Vector3(1, 1, 1), te = new THREE.Euler();
each((t) => {
  tankWater.visible = t >= T.thirty - .1; const k = level(t); tankWater.scale.y = 7.6 * k; tankWater.position.y = 20.6 + 3.8 * k;
  const on = t >= T.thirty - .3 && t < LE(2) + .8;
  for (let i = 0; i < 40; i++) { const s = ((t * 9 + i * pipeP.L / 40) % pipeP.L); const p = pathAt(pipeP, s, tv);
    pipeWater.setMatrixAt(i, tmp4.compose(on ? V(p.x, p.y + .05, p.z) : V(0, -50, 0), tq, ts.set(.7, .7, .7))); }
  pipeWater.instanceMatrix.needsUpdate = true;
});

// ------------------------------------------------------------ water: jets from the rainbirds, sheets off the deck, into the hole
const flowK = (t) => {
  const win = [[-1, LE(2) + .7], [L(5) - .1, T.liftoff - .05], [T.falling - .15, RISE1 + 5], [T.water3 - .1, DUR + 1]];
  let k = 0; for (const [a, b] of win) k = Math.max(k, smooth(a, a + .25, t) * (1 - smooth(b - .2, b, t)));
  return k;
};
const NW = 420, wIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), M.water, NW); wIM.frustumCulled = false; wIM.castShadow = false; PAD.add(wIM);
const WP = Array.from({ length: NW }, (_, i) => {
  const h = (k) => hash2(i, k, 41), kind = i < 180 ? 'jet' : i < 330 ? 'edge' : 'hole';
  if (kind === 'jet') { const [x, z] = RB[i % RB.length]; const d = Math.hypot(x, z); return { kind, x, z, vx: -x / d * (3 + h(1) * 3) + (h(2) - .5) * 2, vz: -z / d * (3 + h(3) * 3) + (h(4) - .5) * 2, vy: 7 + h(5) * 6, ph: h(6), s: .32 + h(7) * .22 }; }
  if (kind === 'edge') { const side = Math.floor(h(1) * 4), u = h(2) * 2 - 1; const [x, z, ox, oz] = side === 0 ? [8, u * 6, 1, 0] : side === 1 ? [u * 8, 6, 0, 1] : side === 2 ? [-8, u * 6, -1, 0] : [u * 8, -6, 0, -1];
    return { kind, x, z, ox, oz, ph: h(3), s: .4 + h(4) * .3 }; }
  return { kind, x: (h(1) - .5) * 5, z: (h(2) - .5) * 2.6, ph: h(3), s: .35 + h(4) * .25 };
});
const deckWater = B(LG, new THREE.MeshLambertMaterial({ map: M.water.map, transparent: true, opacity: .8, depthWrite: false }), -8, 7.01, -6, 8, 7.16, 6, { cast: false });
const trenchWater = B(PAD, new THREE.MeshLambertMaterial({ map: M.water.map, transparent: true, opacity: .85, depthWrite: false }), -3, .04, -2, 24, .4, 2, { cast: false });
each((t) => {
  const k = flowK(t), rY = 0;
  deckWater.visible = k > .05; deckWater.scale.y = .15 * Math.max(.05, k);
  trenchWater.visible = t > T.launcher1 && k > .05 && !(t > L(3) - .1 && t < T.flame + 2);
  let n = 0;
  for (let i = 0; i < NW; i++) {
    const p = WP[i]; if (k < .05 || hash2(i, 9, 3) > k) { wIM.setMatrixAt(i, tmp4.makeScale(0, 0, 0)); continue; }
    let x, y, z;
    if (p.kind === 'jet') { const life = 1.1, a = ((t / life + p.ph) % 1) * life; x = p.x + p.vx * a; z = p.z + p.vz * a; y = 9 + p.vy * a - 14 * a * a; if (y < 7.1) y = -50; }
    else if (p.kind === 'edge') { const life = .75, a = ((t / life + p.ph) % 1) * life; x = p.x + p.ox * 1.5 * a; z = p.z + p.oz * 1.5 * a; y = 7 - 10 * a * a; if (y < 4.1) y = -50; }
    else { const life = .9, a = ((t / life + p.ph) % 1) * life; x = p.x; z = p.z; y = 6.8 - 14 * a * a; if (y < .2) y = -50; }
    wIM.setMatrixAt(i, tmp4.compose(tv.set(x + LG.position.x, y, z), tq.setFromEuler(te.set(t * 3 + i, i, 0)), ts.set(p.s, p.s, p.s)));
  }
  wIM.instanceMatrix.needsUpdate = true;
});
// white splash bursts on the deck edges and the trench floor while the water runs
{
  const ev = [];
  for (let t = 0; t < DUR; t += .16) { const i = Math.round(t * 100); const side = i % 4, u = hash2(i, 1, 5) * 2 - 1;
    const [x, z] = side === 0 ? [9, u * 6] : side === 1 ? [u * 8, 7.2] : side === 2 ? [-9, u * 6] : [u * 3, 0];
    ev.push({ t, x, y: side === 3 ? .4 : 4.2, z, n: 7, r: .7, s: .22, col: '#eaf4ff', g: 1.2, on: true }); }
  const sp = puffs(PAD, ev, 120);
  each((t) => { for (const e of sp.userData.events) e.t = flowK(e.t0 ??= e.t) > .3 ? e.t0 : -99; });
}

// ------------------------------------------------------------ flame and smoke
const NF = 260, fIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), NF); fIM.frustumCulled = false; PAD.add(fIM);
const fcol = new THREE.Color(); for (let i = 0; i < NF; i++) fIM.setColorAt(i, fcol.set('#ffffff'));
const flameP = path([V(0, 6.6, 0), V(0, 4.2, 0), V(2.4, 1.6, 0), V(18, 1.6, 0), V(30, 4.5, 0), V(40, 9, 0)]);
each((t) => {
  const on = burning(t), ry = rocketY(t), air = ry > 3;
  for (let i = 0; i < NF; i++) {
    if (!on || !rocketOn(t)) { fIM.setMatrixAt(i, tmp4.makeScale(0, 0, 0)); continue; }
    const h = (k) => hash2(i, k, 77), u = (t * .9 + h(1)) % 1;
    let p, s, col;
    if (air && i % 2) {   // a plume under the climbing rocket
      const d = u * Math.min(ry, 22); p = V((h(2) - .5) * (1 + u * 3), 6.6 + ry - d, (h(3) - .5) * (1 + u * 3)); s = .5 + u * 1.2;
      col = fcol.set(u < .35 ? '#fff1a8' : u < .6 ? '#ffb347' : '#d8d4cc');
    } else {
      const sp = u * flameP.L; p = pathAt(flameP, sp, V(0, 0, 0)); const w = Math.min(2.2, .3 + sp * .12);
      p.x += (h(4) - .5) * .6; p.y += (h(2) - .5) * w * .8 + (sp > 22 ? sp * .1 : 0); p.z += (h(3) - .5) * w * (sp > 18 ? 3 : 1.6);
      s = .45 + u * (sp > 18 ? 2.4 : .8); col = fcol.set(sp < 8 ? (h(5) < .5 ? '#fff4b0' : '#ffbf4a') : sp < 18 ? '#ff9a3c' : (h(5) < .5 ? '#dcd8d0' : '#c4c0b8'));
    }
    fIM.setMatrixAt(i, tmp4.compose(p, tq.setFromEuler(te.set(i, t * 2 + i, 0)), ts.set(s, s, s))); fIM.setColorAt(i, col);
  }
  fIM.instanceMatrix.needsUpdate = true; fIM.instanceColor.needsUpdate = true;
});
{ // smoke billows at the trench exit and round the launcher at each liftoff
  const ev = [];
  for (const [a, b] of [[T.first, RISE1 + 4.5], [T.twenty, DUR]]) for (let t = a; t < b; t += .12) { const i = Math.round(t * 50);
    ev.push({ t, x: 20 + hash2(i, 2, 3) * 8, y: 2 + hash2(i, 3, 3) * 3, z: (hash2(i, 4, 3) - .5) * 8, n: 6, r: 2.2, s: 1.3, col: '#e4e1da', g: -.3 });
    if (i % 2) ev.push({ t, x: (hash2(i, 5, 3) - .5) * 18, y: 6, z: 7 + hash2(i, 6, 3) * 3, n: 5, r: 1.6, s: 1, col: '#ecebe6', g: -.2 }); }
  puffs(PAD, ev, 200);
}

// ------------------------------------------------------------ sound: pale rings of cubes off the pad
const RING = new THREE.MeshBasicMaterial({ color: 0xfff0a0, transparent: true, opacity: .6, depthWrite: false });
const NR = 6, PER = 52, rIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), RING, NR * PER); rIM.frustumCulled = false; PAD.add(rIM);
const ringStarts = [];
for (let t = T.sound1; t < T.sound1 + .1; t += 1) ringStarts.push([t, 1]);
for (let t = T.liftoff + .1; t < LE(8) + .2; t += .5) ringStarts.push([t, t < T.falling ? 1 : .42]);
for (let t = T.sound2; t < LE(12) + .1; t += .6) ringStarts.push([t, .7]);
for (let t = T.rumbles - .2; t < T.tests; t += .7) ringStarts.push([t, 1.25]);
each((t) => {
  const live = ringStarts.filter(([a]) => t >= a && t < a + 1.5).slice(-NR);
  let n = 0;
  for (const [a, amp] of live) {
    const age = t - a, R = 3.5 + age * 11 * (amp < .5 ? .7 : 1), yc = 5 + age * (amp < .5 ? 2 : 5), s = .55 * amp * (1 - age / 1.5);
    for (let j = 0; j < PER; j++) { const u = j / PER * 4, side = Math.floor(u), f = (u % 1) * 2 - 1;
      const [x, z] = side === 0 ? [R, f * R] : side === 1 ? [-f * R, R] : side === 2 ? [-R, -f * R] : [f * R, -R];
      rIM.setMatrixAt(n++, tmp4.compose(tv.set(x, yc, z), tq, ts.set(s, s, s))); }
  }
  for (let i = n; i < NR * PER; i++) rIM.setMatrixAt(i, tmp4.makeScale(0, 0, 0));
  rIM.instanceMatrix.needsUpdate = true;
});

// ------------------------------------------------------------ doors fly (L11), the worker (L12-L13), wind (L12), the fix (L14)
const TD = T.doors1 + .05;
const worker = person({ shirt: '#e0d6bd', pants: '#3b5f9e' }); worker.position.set(-9.4, 4.02, 10.6); worker.rotation.y = -2.2; PAD.add(worker);
const OUTL = basic(0xffd23a), outl = group(LG);
for (let k = 0; k < 3; k++) { const w = .12, z0 = -4.6 + k * 1.4 - .66, z1 = z0 + 1.32, y0 = 6.95, y1 = 9.05, x = 7.76;
  B(outl, OUTL, x, y0, z0, x + w, y0 + w, z1, { cast: false }); B(outl, OUTL, x, y1 - w, z0, x + w, y1, z1, { cast: false });
  B(outl, OUTL, x, y0, z0, x + w, y1, z0 + w, { cast: false }); B(outl, OUTL, x, y0, z1 - w, x + w, y1, z1, { cast: false }); }
// behind the blown-off door: the elevator track, bent (OIG: "the elevator car tracks were bent"), and a yellow flash on it (L13)
const RAIL = solid('#c9a227'), railG = group(LG);
B(railG, RAIL, -5.15, 7.5, 1.0, -4.95, 15.6, 1.15); B(railG, RAIL, -4.95, 15.6, 1.0, -4.45, 16.4, 1.15); B(railG, RAIL, -4.65, 16.4, 1.0, -4.45, 17.8, 1.15);
B(railG, RAIL, -5.1, 17.8, 1.0, -4.65, 18.5, 1.15); B(railG, RAIL, -5.15, 18.5, 1.0, -4.95, 39, 1.15);
B(railG, RAIL, -6.55, 7.5, 1.0, -6.35, 39, 1.15);
const railFlash = group(LG); { const w = .1, x0 = -5.4, x1 = -4.3, y0 = 15.3, y1 = 18.9, z = 1.4;
  B(railFlash, OUTL, x0, y0, z, x1, y0 + w, z + w, { cast: false }); B(railFlash, OUTL, x0, y1 - w, z, x1, y1, z + w, { cast: false });
  B(railFlash, OUTL, x0, y0, z, x0 + w, y1, z + w, { cast: false }); B(railFlash, OUTL, x1 - w, y0, z, x1, y1, z + w, { cast: false }); }
const ghostDoor = group(LG, -5.75, DOORY[0], 1.25); box(ghostDoor, new THREE.MeshLambertMaterial({ color: 0xe7e1cf, transparent: true, opacity: .55, depthWrite: false }), 0, 0, 0, 1.5, 2.4, .14);
const streaks = Array.from({ length: 12 }, (_, i) => box(LG, basic(0xffffff, { transparent: true, opacity: .75 }), 0, 0, 0, 1.6, .1, .1, { cast: false }));
each((t) => {
  doors.forEach((g, k) => {
    const a = t - TD - k * .08, [lx, ly, lz, tilt] = LAND[k], y0 = DOORY[k], Tf = k === 0 ? .35 : 1.1;
    if (a < 0 || t >= L(14)) { g.position.set(-5.75, y0, 1.25); g.rotation.set(0, 0, 0); g.visible = a < 0; return; }
    g.visible = true; const s = Math.min(1, a / Tf), arc = k === 0 ? .4 : 4;
    g.position.set(lerp(-5.75, lx, s), lerp(y0, ly + (k ? .07 : 0), s) + arc * Math.sin(Math.PI * s) * (1 - s * .3), lerp(1.25, lz, s));
    g.rotation.set(k ? tilt * easeOut(s) - (1 - s) * a * 5 : (1 - s) * a * 4, k ? 0 : tilt * s, k ? (1 - s) * a * 3 : .25 * s);
  });
  cabDoors.forEach((h, k) => { h.rotation.y = Math.PI / 2 - (t >= L(14) ? 0 : 1.6) * smooth(T.shook + k * .18, T.shook + k * .18 + .35, t); });
  newDoors.forEach((g, k) => { const d = drop(t, T.stiffened + .1 + k * .25, .22, 2); g.visible = d.vis; g.position.y = DOORY[k] + d.y; g.scale.set(d.sxz, d.sy, d.sxz); });
  oldRB.forEach((g) => { g.visible = t < T.redesigned + .2; });
  worker.visible = t >= L(11) && t < L(13); walk(worker, t, false);
  if (worker.visible) { worker.userData.head.rotation.x = .35; worker.userData.armR.rotation.x = -.6 * smooth(T.fiberglass, T.fiberglass + .4, t); }
  const blink = (a, b) => t >= a && t < b && Math.floor((t - a) * 6) % 2 === 0;
  outl.visible = blink(T.tests, T.tests + 1.3);
  railFlash.visible = blink(T.sound2 + .1, T.sound2 + 1.4);
  ghostDoor.visible = t >= T.wind - .5 && t < L(12);
  streaks.forEach((m, i) => { const u = ((t * .9 + i / 12) % 1); m.visible = ghostDoor.visible; m.position.set(-12 + u * 10, DOORY[0] - 1.5 + (i % 6) * .6, 3.2 + (i % 3) * .5); m.material.opacity = .8 * Math.sin(Math.PI * u); });
  // the launcher shakes when the roar hits it (L08) and at each liftoff; the rocket rises
  const sh = (t >= T.damage1 && t < LE(7) + .3 ? .12 : 0) + (t >= RISE1 && t < RISE1 + 1 ? .06 : 0);
  LG.position.set(sh * Math.sin(t * 61), 0, sh * Math.cos(t * 47));
  RK.visible = rocketOn(t); RK.position.set(LG.position.x, rocketY(t), LG.position.z);
});

// ============================================================ shots
const sk = { sky: 'whatif' };
const follow = (t0, c0, h0, k = 1) => (t) => { const y = rocketY(t); return [V(c0[0], c0[1] + Math.min(y, 26) * .6 * k, c0[2]), V(0, h0 + Math.min(y, 30) * .75 * k, 0), 40]; };
const ECHO = [[[15, 13, 25], [0, 13, 0]], [[13.5, 13.4, 22.5], [0, 13.4, 0]]];
shot(0, PAD, ...ECHO, { ease: 'out', ext: 24 });                                                                     // S01 the deck, water pouring
shot(T.florida, PAD, [[42, 24, 72], [-1, 25, 0]], [[39, 24, 67], [-1, 25, 0]], { ext: 50 });                          // S01b the whole pad
shot(T.tower, PAD, [[TWX + 16, 21, TWZ + 24], [TWX, 24, TWZ]], [[TWX + 14, 22, TWZ + 22], [TWX, 25, TWZ]], { ease: 'inout' });   // S02 the tank fills
shot(T.gallons, PAD, [[TWX + 9, 29, TWZ + 15], [TWX, 25.5, TWZ]], [[TWX + 8, 29, TWZ + 14], [TWX, 25.5, TWZ]]);        // S02b the full tank
shot(T.thirty, PAD, [[TWX + 22, 21, TWZ + 32], [TWX - 2, 19, TWZ]], [[TWX + 21, 20.5, TWZ + 30], [TWX - 2, 18.5, TWZ]], { ext: 36 });                      // S03 tank drops, water runs to the pad
shot(T.launcher1, PAD, [[10, 25, 15], [0, 9, 0]], [[9, 23.5, 13.5], [.5, 8.5, 0]], { ext: 18 });                     // S03b down onto the deck and the hole
shot(L(3), PAD, [[30, 14, 11], [9, 1.5, 0]], [[27, 13, 10], [9, 1.5, 0]], { ext: 22 });                              // S04 into the trench, bricks build
shot(T.ninety, PAD, [[21, 8.5, 7.5], [8, 1.2, 0]], [[19.5, 8, 7], [7.5, 1.2, 0]], { ext: 16 });                       // S04b closer on the bricks
shot(T.ramp, PAD, [[11, 3.6, -1.2], [-.8, 1.3, .6]], [[10, 3.5, -1.1], [-.8, 1.2, .6]], { ext: 14 });                        // S05 the steel ramp builds
shot(T.flame, PAD, [[28, 10, 10], [10, 2, 0]], [[29, 10.5, 10.5], [11, 2, 0]], { ext: 26 });                          // S05b flame runs down the trench
shot(T.nasa1, PAD, [[17, 14, 26], [0, 13, 0]], [[15.5, 14.2, 24], [0, 13.2, 0]], { ext: 24 });                         // S06 water on the deck
shot(T.liftoff, PAD, [[15, 10, 17], [0, 10, 0]], [[14, 9.8, 16], [0, 9.8, 0]], { ...sk, ext: 18 });                    // S07 engines light (what-if light: no water)
shot(T.jetliner, PAD, [[36, 19, 44], [0, 15, 0]], [[34, 19, 42], [0, 15, 0]], { ...sk, ext: 42 });                     // S07b rings of sound
shot(T.bounces, PAD, [[1, 12, 42], [0, 12, 0]], [[1, 12.5, 39], [0, 12, 0]], { ...sk, ext: 32 });                     // S08 side view, rings
shot(T.damage1, PAD, [[19, 14, 23], [-1, 12.5, 0]], [[18.5, 14, 22.5], [-1, 12.5, 0]], { ...sk, ext: 26 });            // S08b the platform shakes
shot(T.falling, PAD, [[19, 14, 25], [0, 12, 0]], [[17.5, 14, 23.5], [0, 12, 0]], { ext: 26 });                         // S09 water falls, rings shrink
shot(T.decibels, PAD, [[30, 18, 38], [0, 14, 0]], [[29, 18, 37], [0, 14.5, 0]], { ext: 38 });                         // S09b wider
shot(L(9), PAD, follow(T.first, [36, 14, 52], 18), { ext: 44 });                                                     // S10 first launch
shot(T.harder, PAD, follow(T.harder, [50, 25, 76], 24, .6), { ext: 56 });                                            // S10b wide, smoke
shot(T.doors1 - .15, PAD, [[7, 17, 40], [-6, 17, 1]], [[7.5, 16.5, 39], [-6.5, 16.5, 1]], { ext: 30 });               // S11 the doors blow off
shot(T.fiberglass, PAD, [[-5.5, 8, 16], [-11.3, 4.6, 9.4]], [[-6, 7.7, 15.4], [-11.3, 4.6, 9.4]], { ext: 12 });        // S12 the door beyond the tower, the worker
shot(T.wind, PAD, [[4, 15.5, 17], [-5.75, 14, 1.3]], [[3.6, 15.3, 16.5], [-5.75, 14, 1.3]], { ext: 14 });              // S12b made only for wind
shot(T.inspector, PAD, [[40, 21, 52], [-2, 17, 0]], [[38, 21, 50], [-2, 17, 0]], { sky: 'grey', ext: 46 });            // S13 grey, the empty platform
shot(T.sound2, PAD, [[3, 18.5, 15], [-5.5, 15.8, 1]], [[2.6, 18.3, 14.4], [-5.5, 15.8, 1]], { sky: 'grey', ext: 16 }); // S13b the open shaft, bent track, rings
shot(T.rumbles, PAD, [[19, 11, 4], [7, 8, -3]], [[18, 10.7, 3.4], [7, 8, -3]], { sky: 'grey', ext: 12 });            // S14 cabinets shaken open
shot(T.tests, PAD, [[24, 14, 8], [4, 9.5, -2]], [[23.5, 14, 7.5], [4, 9.5, -2]], { sky: 'grey', ext: 18 });              // S14b outline on the open cabinets
shot(L(14), PAD, [[9, 21, 31], [-5.75, 20, 1]], [[8, 20.5, 30], [-5.75, 19.5, 1]], { ext: 28 });                      // S15 braced doors drop in
shot(T.nozzles, PAD, [[16, 15, 20], [0, 9, 0]], [[15, 14.5, 19], [0, 9, 0]], { ext: 20 });                            // S15b new nozzles, water
shot(T.carried, PAD, [[42, 22, 64], [0, 24, 0]], [[41, 22, 63], [0, 24, 0]], { ext: 50 });                            // S16 the next rocket
shot(T.twenty, PAD, follow(T.twenty, [36, 14, 52], 18), { ext: 46 });                                                 // S16b liftoff
shot(T.minimal, PAD, ...ECHO, { ease: 'out', ext: 24 });                                                             // S16c echo of the first frame
shake(RISE1, .04); shake(RISE2, .04); shake(T.doors1 + .05, .03);

// ------------------------------------------------------------ labels and caption colour
label('Pad 39B, Florida', T.florida, T.tower - .1);
label('About 400,000 gallons', T.gallons, T.launcher1);
label('About 96,000 bricks', T.ninety, LE(3) + .6);
label('About 176 decibels', T.roars, LE(6) + .7);
label('Without water', T.bounces, LE(7) + .1);
label('Artemis I, 2022', T.first, LE(9) + .3);
label('Artemis II, 2026', T.twenty, T.minimal - .1);
emph('floods', ['bricks', 1], ['sound', 1], 'jetliner', 'fiberglass', 'rumbles', 'minimal');
