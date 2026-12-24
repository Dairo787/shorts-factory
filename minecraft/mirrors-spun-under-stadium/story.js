// "Telescope Mirrors Spun Under a Stadium": the Giant Magellan Telescope's 8.4 m mirror segments are spin-cast in a rotating
// oven in a lab under the stands of a football stadium in Arizona. Glass cubes are loaded by hand onto a honeycomb mold, the
// lid comes down, the glass melts and runs down between the cores, the oven turns about five times a minute and the spin
// pushes the glass up the walls into a curved bowl (no grinding tons of glass out of the middle: a grey what-if), months of
// cooling, a mostly hollow disc (x-ray), years of polishing; seven discs will sit together in Chile as one 82-foot mirror.
// Sets: STAD (cutaway of the stands with the lab inside), LAB (the oven, mold, lid and disc; tag 'cut' opens the front half
// as an x-ray), WHAT (grey what-if: a solid slab ground out), CHILE (seven discs in the desert mountains).
// Claim-safe picture choices (writing/02-claim-ledger.md): not to scale; a generic stadium with blank seats, no lettering or
// logos; the honeycomb is drawn as a square grid; the oven is wider than the disc (C20); at most two workers on screen.
const { THREE, at, lineStart, lineEnd, clamp, lerp, smooth, easeIO, easeOut, hash2, V, M, WM, solid, noisy, basic, lam, B, box,
  inst, group, each, drop, puffs, set, terrain, trees, build, person, walk, shot, label, emph, dip, flash, shake, PI, DUR, boxGeo, ZERO } = window.VX;

const L = (i) => lineStart(i);
const m4 = new THREE.Matrix4(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3(), QI = new THREE.Quaternion();
const PALE = new THREE.Color('#d6ecf2'), HOT = new THREE.Color('#ff8a24'), GLOWC = new THREE.Color('#ff5a00');
const glassMat = new THREE.MeshLambertMaterial({ map: noisy(['#e4f3f7', '#d5ebf1', '#eaf7fa', '#cfe5ec'], .95, .1) });
const coreM = solid('#4a4440'), steelM = solid('#5d636b'), bellM = solid('#8a8f96'), stripeM = solid('#e0782a');
const R = 6, CELL = .5, FLOOR = .3, CORE_TOP = 1.6, WALL_R = 6.6, WALL_TOP = 3.8, BELL_R = 7.6, BELL_TOP = 5;

// ------------------------------------------------------------ timing
const tLoad0 = L(1) + .2, tLoad1 = lineEnd(1) - .1;           // glass cubes drop in (L02-L03)
const tLidDown = at('down');                                   // L04 the lid comes down
const tHeat0 = at('heated'), tHeat1 = L(4) + .2;              // glows orange
const tMelt0 = at('melt'), tMelt1 = lineEnd(4);               // L05 melt and run down between the cores
const tSpin = L(5);                                            // L06 the oven turns
const tCurve0 = L(6), tCurve1 = at('needs');                  // L07-L08 the spin pushes it up the walls
const tCool0 = L(9), tLift = at('lifts');                      // L10 cooling, the lid lifts
const tPolish = L(11);
const heat = (t) => t < tCool0 ? smooth(tHeat0, tHeat1, t) : 1 - smooth(tCool0, tLift - .2, t);
const spinAngle = (t) => {                                    // 5 turns a minute = .52 rad/s (C07), slower while cooling
  const a = Math.max(0, Math.min(t, tCool0) - tSpin) * .52;
  return a + Math.max(0, Math.min(t, tLift) - tCool0) * .2;
};

// ============================================================ LAB: the oven
const LAB = set({ bg: 0x2c3038, ground: 'stone', fog: [70, 200], light: .9 });
const labRoom = group(LAB);
{ // the lab: back walls, the sloping underside of the stands overhead, lamps
  B(labRoom, WM.concrete, -40, 0, -24, 40, 22, -22);
  B(labRoom, WM.concrete, -30, 0, -24, -28, 22, 14);
  for (let k = 0; k < 4; k++) B(labRoom, WM.concrete, -30, 12 + k * 1.6, -22 + k * 3 - 3, 40, 12.8 + k * 1.6, -22 + k * 3 + .2);
  for (const x of [-18, 18]) B(labRoom, WM.concrete, x - 1, 0, -21, x + 1, 22, -19);
  const lamp = new THREE.PointLight(0xffe2b8, 120, 60, 1.4); lamp.position.set(4, 14, 6); LAB.add(lamp);
}
const oven = group(LAB);                                       // turns as one (base, mold wall, glass, lid)
const turn = group(oven);
{ // turntable base
  const base = []; for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) if (Math.hypot(i, j) <= 8.2) base.push([i, .15, j, 1, .3, 1]);
  inst(turn, steelM, base);
}
// mold wall (two halves, so the x-ray can open the front) with orange stripes that show the turning
const ring = (r, y0, y1, step = 1) => { const out = []; const n = Math.round(2 * PI * r / step); for (let k = 0; k < n; k++) { const a = 2 * PI * k / n; for (let y = y0; y < y1 - .01; y++) out.push([r * Math.cos(a), y + .5, r * Math.sin(a), 1, 1, 1, k]); } return out; };
const wallB = ring(WALL_R, FLOOR, WALL_TOP);
// an instanced set whose blocks on the camera side (world z > .3 after the turn) can be hidden for the x-ray
const CUTS = [];
function dyn(parent, mat, list) {
  const im = inst(parent, mat, list);
  const f = (cut, ang) => { const c = Math.cos(ang), sn = Math.sin(ang); list.forEach((b, i) => { const wz = -b[0] * sn + b[2] * c; im.setMatrixAt(i, cut && wz > .3 ? ZERO : m4.compose(v4.set(b[0], b[1], b[2]), QI, s4.set(b[3], b[4], b[5]))); }); im.instanceMatrix.needsUpdate = true; };
  CUTS.push(f); return im;
}
const wallIM = dyn(turn, M.brick, wallB.filter((b) => b[6] % 6));
const wallStripe = dyn(turn, stripeM, wallB.filter((b) => !(b[6] % 6)));
// cores: 1x1 dark blocks on a 1.5-unit grid (cells of .5: core = 2x2 cells, wall = 1 cell)
const cells = [];
for (let a = -12; a < 12; a++) for (let b = -12; b < 12; b++) {
  const x = (a + .5) * CELL, z = (b + .5) * CELL, r = Math.hypot(x, z);
  if (r > R) continue;
  const core = ((a % 3) + 3) % 3 !== 2 && ((b % 3) + 3) % 3 !== 2 && r < R - .6;
  cells.push({ x, z, r, core, k: hash2(a, b, 3) });
}
const coreList = []; for (let a = -12; a < 12; a += 3) for (let b = -12; b < 12; b += 3) { const x = (a + 1) * CELL, z = (b + 1) * CELL; if (Math.hypot(x, z) < R - .9) coreList.push([x, (FLOOR + CORE_TOP) / 2, z, .98, CORE_TOP - FLOOR, .98]); }
const coresIM = dyn(turn, coreM, coreList);
// glass cubes, loaded by hand (L02-L03): two builds (front and back halves)
const cubes = []; for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) if (Math.hypot(i, j) < 5.4) cubes.push({ x: i, y: CORE_TOP, z: j, m: glassMat, s: .86 });
const cubeOrder = (list) => list.map((c) => ({ ...c, t: lerp(tLoad0, tLoad1, clamp((c.z + 5.5) / 11 * .7 + hash2(c.x + 9, c.z + 9, 5) * .3, 0, 1)) }));
const cubesBack = build(turn, cubeOrder(cubes.filter((c) => c.z <= 0)), { order: 'given', h0: 2.6, dust: 5, dustCol: '#e8f4f8' });
const cubesFront = build(turn, cubeOrder(cubes.filter((c) => c.z > 0)), { order: 'given', h0: 2.6, dust: 5, dustCol: '#e8f4f8' });
// the glass as columns, one per cell (two instances per cell: the column, and a bottom plate for the hollow x-ray)
const glassIM = new THREE.InstancedMesh(boxGeo, glassMat, cells.length * 2); glassIM.castShadow = true; glassIM.receiveShadow = true; glassIM.frustumCulled = false; turn.add(glassIM);
const topAt = (c, t) => {                                      // the glass surface: flat, then a bowl as the spin pushes it up the walls
  const k = easeIO(clamp((t - tCurve0) / (tCurve1 - tCurve0), 0, 1));
  const flat = lerp(2.55, 2.45, smooth(tMelt0, tMelt1, t));
  return flat + k * (1.5 * (c.r / R) ** 2 - .75);
};
const botAt = (c, t) => lerp(CORE_TOP + .05, FLOOR, smooth(tMelt0 + c.k * .8, tMelt1 - .3 + c.k * .3, t));   // runs down between the cores
// the lid: a bell that comes down over the mold (two halves)
const lid = group(oven);
const bellWall = ring(BELL_R, 0, BELL_TOP);
const bellTopL = []; for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) if (Math.hypot(i, j) <= BELL_R + .3) bellTopL.push([i, BELL_TOP + .5, j, 1, 1, 1]);
dyn(lid, bellM, [...bellWall.filter((b) => b[6] % 5), ...bellTopL]);
dyn(lid, stripeM, bellWall.filter((b) => !(b[6] % 5)));
const lidY = (t) => t < tLift ? lerp(24, 0, easeIO(clamp((t - (tLidDown - .9)) / 1, 0, 1))) : lerp(0, 24, easeIO(clamp((t - tLift) / 1.6, 0, 1)));
shake(tLidDown + .1, .05);
puffs(LAB, [0, 1, 2, 3, 4, 5].map((k) => ({ t: tLidDown + .1, x: BELL_R * Math.cos(k), y: .3, z: BELL_R * Math.sin(k), n: 10, r: 1.2, s: .25, col: '#c9c4ba' })), 70);
// glow from the hot oven
const ovenLight = new THREE.PointLight(0xff7a20, 0, 40, 1.2); ovenLight.position.set(0, 4, 0); oven.add(ovenLight);
// the walkway and the two workers who load the glass (L02-L03)
const walk1 = group(LAB); B(walk1, WM.plank, 7.4, 0, -4, 10.5, 2.2, 4); B(walk1, WM.plank, -10.5, 0, -4, -7.4, 2.2, 4);
const workerA = person({ shirt: '#e8742a', pants: '#3b3f48', hat: '#f4c21f' }); workerA.position.set(8.1, 2.2, 1); workerA.rotation.y = -PI / 2; LAB.add(workerA);
const workerB = person({ shirt: '#3f7fd1', pants: '#3b3f48', hat: '#f2f2f2' }); workerB.position.set(-8.1, 2.2, -1.5); workerB.rotation.y = PI / 2; LAB.add(workerB);
// polishing arm (L12)
const arm = group(LAB, 0, 0, 0);
B(arm, steelM, -.5, 0, -.5, .5, 7, .5); B(arm, steelM, -.4, 6.2, -.4, 6, 6.8, .4);
const pad = B(arm, solid('#f2f2ea'), 3.2, 2.6, -.8, 4.8, 6.2, .8);
const sparkle = puffs(LAB, Array.from({ length: 10 }, (_, i) => ({ t: tPolish + .1 + i * .22, x: 4 * Math.cos(i * .9), y: 3.4, z: 4 * Math.sin(i * .9), n: 6, r: .6, s: .14, col: '#ffffff' })), 60);
// L14: the seven cast discs in a row on the lab floor
const tSevenIn = at('cast'), tSevenEnd = lineEnd(13);
const row = Array.from({ length: 7 }, (_, k) => {
  const g = group(LAB, 0, 0, -k * 13.5); const tops = [], sides = [];
  for (let i = -12; i <= 12; i++) for (let j = -12; j <= 12; j++) { const px = i * .5, pz = j * .5, r = Math.hypot(px, pz); if (r > R) continue; tops.push([px, 2.2 + .5 * (r / R) ** 2, pz, .5, .4, .5]); sides.push([px, 1, pz, .5, 2 + .5 * (r / R) ** 2, .5]); }
  inst(g, glassMat, tops); inst(g, solid('#b9cbd2'), sides); return g;
});
// outline flash on the bowl (L08 "curved")
const tCurved = at('curved');
const glowRing = inst(turn, basic(0xffd23a), ring(R + .1, 0, 1, .7).map((b) => [b[0], 0, b[2], .32, .32, .32]), { cast: false, receive: false });

each((t, sh) => {
  const cut = sh.tag === 'cut' || sh.tag === 'hollow', hollow = sh.tag === 'hollow';
  const hk = heat(t);
  glassMat.color.copy(PALE).lerp(HOT, hk); glassMat.emissive.copy(GLOWC).multiplyScalar(hk * .55);
  ovenLight.intensity = hk * 60;
  turn.rotation.y = spinAngle(t); lid.rotation.y = spinAngle(t);
  const ly = lidY(t); lid.position.y = ly; lid.visible = ly < 23.5;
  const off = t >= tPolish - .05;                                // the disc leaves the mold for polishing
  for (const f of CUTS) f(cut, turn.rotation.y);
  wallIM.visible = wallStripe.visible = !off; coresIM.visible = !off && !hollow;
  const melted = t >= tMelt0;
  for (const m of [...cubesBack.meshes, ...cubesFront.meshes]) m.visible = !melted;
  for (const m of cubesFront.meshes) m.visible = !melted && !cut;
  // the glass columns (in the turn group's frame: hide the front half for the x-ray)
  const ca = Math.cos(turn.rotation.y), sa = Math.sin(turn.rotation.y);
  cells.forEach((c, i) => {
    const wz = -c.x * sa + c.z * ca;                             // world z of this cell after the turn
    if (!melted || (cut && wz > .25)) { glassIM.setMatrixAt(2 * i, ZERO); glassIM.setMatrixAt(2 * i + 1, ZERO); return; }
    const top = topAt(c, t);
    if (hollow && c.core) {                                       // a thin face on top and a back plate: the cell is empty
      glassIM.setMatrixAt(2 * i, m4.compose(v4.set(c.x, top - .2, c.z), QI, s4.set(CELL, .4, CELL)));
      glassIM.setMatrixAt(2 * i + 1, m4.compose(v4.set(c.x, FLOOR + .15, c.z), QI, s4.set(CELL, .3, CELL)));
      return;
    }
    let bot = botAt(c, t);
    if (c.core && !hollow) bot = Math.max(bot, CORE_TOP);
    if (c.core && t > tLift) bot = Math.max(bot, CORE_TOP);
    glassIM.setMatrixAt(2 * i, m4.compose(v4.set(c.x, (top + bot) / 2, c.z), QI, s4.set(CELL, Math.max(.02, top - bot), CELL)));
    glassIM.setMatrixAt(2 * i + 1, ZERO);
  });
  glassIM.instanceMatrix.needsUpdate = true;
  const gr = t - tCurved; glowRing.visible = gr > 0 && gr < .9 && Math.floor(gr / .15) % 2 === 0; glowRing.position.y = topAt({ r: R }, t) + .2;
  // workers: on the walkway while loading, arms reaching
  const wOn = t >= L(1) - .2 && t < tLidDown - .6;
  workerA.visible = workerB.visible = wOn && !cut; walk1.visible = !off;
  for (const [w, ph] of [[workerA, 0], [workerB, 1.7]]) { const P = w.userData, s = Math.sin(t * 5 + ph); P.armL.rotation.x = -1.2 + .5 * s; P.armR.rotation.x = -1.2 - .5 * s; }
  const sevenOn = sh.tag === 'seven';
  oven.visible = arm.visible = !sevenOn; labRoom.visible = !sevenOn; walk1.visible = walk1.visible && !sevenOn;
  row.forEach((g, k) => { const d = drop(t, lerp(tSevenIn - .4, tSevenEnd - 1, k / 6), .25, 6, .2); g.visible = sevenOn && d.vis; g.position.y = d.y; g.scale.set(d.sxz, d.sy, d.sxz); });
  // polishing arm
  arm.visible = !sevenOn && off && t < L(12) + .05; arm.rotation.y = (t - tPolish) * 1.6;
});

// ============================================================ WHAT: the grinding nobody has to do (grey what-if)
const WHAT = set({ sky: 'whatif', ground: 'stone', fog: [80, 300] });
const slabM = solid('#b8c3c9');
const slab = [];
const tG0 = at('grind'), tG1 = lineEnd(8) - .1;
for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) {
  const r = Math.hypot(i, j); if (r > 6.3) continue;
  for (let y = 0; y < 3; y++) {
    const depth = 3 - Math.round(2.6 * (r / 6.3) ** 2);           // the bowl that would have to be ground out
    const out = y >= 3 - depth + (r < 1.5 ? -1 : 0) ? lerp(tG0, tG1, clamp((2 - y) / 3 * .4 + (r / 6.3) * .6, 0, 1)) : null;
    slab.push({ x: i, y, z: j, m: slabM, t: L(8) - 2 + y * .1, out: out == null ? undefined : out });
  }
}
build(WHAT, slab, { order: 'given', dust: 0 });
puffs(WHAT, Array.from({ length: 14 }, (_, k) => ({ t: lerp(tG0, tG1, k / 13), x: 3 * Math.cos(k * 1.3) * (k / 13), y: 2.6, z: 3 * Math.sin(k * 1.3) * (k / 13), n: 8, r: .8, s: .2, col: '#e8ecef' })), 100);

// ============================================================ CHILE: seven discs as one mirror
const CHILE = set({ sky: 'day', ground: 'sand', fog: [180, 620] });
terrain(CHILE, (i, j) => { const d = Math.hypot(i, j * 1.2); return d < 46 ? 0 : Math.min(14, Math.floor((d - 46) / 3) + Math.floor(hash2(i >> 2, j >> 2, 4) * 3)); }, { x0: -90, x1: 90, z0: -110, z1: 40, top: 'sand', fill: 'sand' });
const mirrorTopM = new THREE.MeshLambertMaterial({ map: noisy(['#dbe9f2', '#cfe1ec', '#e6f1f7', '#c6dbe8'], .95, .1), emissive: 0x223344 });
B(CHILE, steelM, -15, 0, -15, 15, 1.2, 15);                    // the steel cell the mirrors sit on
const DR = 4.2, DS = 8.6;
const discs = [[0, 0], ...Array.from({ length: 6 }, (_, k) => [DS * Math.cos(k * PI / 3 + PI / 6), DS * Math.sin(k * PI / 3 + PI / 6)])];
const discG = discs.map(([x, z]) => {
  const g = group(CHILE, x, 1.2, z);
  const tops = [], sides = [];
  for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) { const px = i * .5, pz = j * .5, r = Math.hypot(px, pz); if (r > DR) continue; tops.push([px, 1.3 + .25 * (r / DR) ** 2, pz, .5, .3, .5]); sides.push([px, .55, pz, .5, 1.1 + .25 * (r / DR) ** 2, .5]); }
  inst(g, mirrorTopM, tops); inst(g, solid('#9aa3ab'), sides);
  if (x || z) g.rotation.set(-Math.sin(Math.atan2(z, x)) * 0 , 0, 0);
  return g;
});
const discT = (k) => k === 0 ? L(14) + .15 : lerp(L(14) + .5, at('flower') - .1, (k - 1) / 5);
puffs(CHILE, discs.map(([x, z], k) => ({ t: discT(k) + .02, x, y: 1.3, z, n: 14, r: 3, s: .3, col: '#e6d6b4' })), 110);
const flowerRing = inst(CHILE, basic(0xffd23a), Array.from({ length: 90 }, (_, k) => { const a = 2 * PI * k / 90; return [13.2 * Math.cos(a), 2.9, 13.2 * Math.sin(a), .45, .3, .45]; }), { cast: false, receive: false });
each((t) => {
  discG.forEach((g, k) => { const d = drop(t, discT(k), .3, 9, .2); g.visible = d.vis; g.position.y = 1.2 + d.y; g.scale.set(d.sxz, d.sy, d.sxz); });
  const a = t - at('mirror', 3); flowerRing.visible = a > 0 && a < 1 && Math.floor(a / .17) % 2 === 0;
});

// ============================================================ STAD: the stands, cut open, with the lab inside
// The stands run along x and end in a cut face at x = 0 (camera on +x). Rows step up and back (toward -z). Under the high
// rows a room (the lab) is open at the cut, with a small copy of the oven inside.
const STAD = set({ sky: 'day', ground: 'grass', fog: [160, 560] });
const SX0 = -70, SX1 = 0, ROOM_Y = 6.4, RZ0 = -8, RZ1 = -17.5;
{
  B(STAD, solid('#4f9a3c'), -70, 0, 0, 60, .04, 60, { cast: false });                 // the field
  const ln = []; for (let x = -65; x <= 55; x += 5) ln.push([x, .05, 22, .25, .02, 36]);
  inst(STAD, basic(0xf2f2ea), ln, { cast: false });
  const seatCols = ['#3a5fa8', '#3a5fa8', '#c9c9c4', '#3a5fa8'];
  for (let k = 0; k < 12; k++) {                                // stepped rows, each solid down to the ground or to the lab ceiling
    const z0 = -k * 1.5, z1 = z0 - 1.5, y = 1.4 + k * 1.45;
    const under = z1 < RZ0 + .01 ? ROOM_Y : 0;
    B(STAD, WM.concrete, SX0, under, z1, SX1, y, z0);
    B(STAD, solid(seatCols[k % 4]), SX0, y, z1 + .3, SX1 - .3, y + .4, z1 + .8);         // a blank bench, no lettering
  }
  B(STAD, WM.concrete, SX0, 0, RZ1 - 1.5, SX1, 1.4 + 11 * 1.45 + 1.2, RZ1);             // back wall
  B(STAD, solid('#6f6b66'), SX0, -.3, RZ1, SX1, .02, RZ0, { cast: false });                  // the lab floor
  B(STAD, solid('#3a3d44'), SX0, 0, RZ1, -26, ROOM_Y, RZ0);                             // the far end of the room (dark)
  const lamp = new THREE.PointLight(0xffe2b8, 90, 40, 1.2); lamp.position.set(-4, 5.6, -12.5); STAD.add(lamp);
  // the cut face outline: a thin yellow frame around the room opening
  inst(STAD, basic(0xffd23a), [[.06, ROOM_Y, (RZ0 + RZ1) / 2, .12, .25, RZ0 - RZ1], [.06, .1, (RZ0 + RZ1) / 2, .12, .2, RZ0 - RZ1], [.06, ROOM_Y / 2, RZ0, .12, ROOM_Y, .25], [.06, ROOM_Y / 2, RZ1, .12, ROOM_Y, .25]], { cast: false, receive: false });
}
// the small oven (scale .38): base, mold wall, honeycomb; 'hot' = lid down, cut open, glowing; 'load' = lid up, glass cubes
const SOX = -7, SOZ = (RZ0 + RZ1) / 2;
const so = group(STAD, SOX, 0, SOZ); so.scale.setScalar(.38);
const soTurn = group(so);
{
  const base = []; for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) if (Math.hypot(i, j) <= 8.2) base.push([i, .15, j, 1, .3, 1]);
  inst(soTurn, steelM, base);
  inst(soTurn, stripeM, ring(8.4, 0, 1).filter((b) => !(b[6] % 4)).map((b) => [b[0], .35, b[2], 1, .7, 1]));
  inst(soTurn, coreM, coreList);
}
const soWallBack = inst(so, M.brick, ring(WALL_R, FLOOR, WALL_TOP).filter((b) => b[0] < .3).map((b) => b.slice(0, 6)));
const soWallFront = inst(so, M.brick, ring(WALL_R, FLOOR, WALL_TOP).filter((b) => b[0] >= .3).map((b) => b.slice(0, 6)));
const soCubes = group(soTurn);
inst(soCubes, glassMat, cubes.map((c) => [c.x, CORE_TOP + .43, c.z, .86, .86, .86]));
const hotM = new THREE.MeshLambertMaterial({ map: noisy(['#ff9a3c', '#ffa84a', '#f58f34', '#ffb45a'], .95, .1), emissive: 0xff5a00, emissiveIntensity: .7 });
const soMolten = inst(so, hotM, cells.map((c) => { const top = 2.45 + .6 * (c.r / R) ** 2 - .3; return [c.x, (FLOOR + top) / 2, c.z, CELL, top - FLOOR, CELL]; }));
const soLidShut = group(so);                                     // the closed lid, cut open toward the camera
inst(soLidShut, bellM, [...bellWall.filter((b) => b[0] < -.3 && b[6] % 5).map((b) => b.slice(0, 6)), ...bellTopL.filter((b) => b[0] < -2.5)]);
inst(soLidShut, stripeM, bellWall.filter((b) => b[0] < -.3 && !(b[6] % 5)).map((b) => b.slice(0, 6)));
const soLidOpen = group(so, 0, 9, 0);
inst(soLidOpen, bellM, [...bellWall.filter((b) => b[1] < 2).map((b) => b.slice(0, 6)), ...bellTopL.map((b) => [b[0], 2.5, b[2], 1, 1, 1])]);
const soGlow = new THREE.PointLight(0xff7a20, 50, 16, 1.2); soGlow.position.set(SOX + 1, 2.5, SOZ); STAD.add(soGlow);
const stWorker = person({ shirt: '#e8742a', pants: '#3b3f48', hat: '#f4c21f', scale: .27 });
stWorker.position.set(SOX + 3.0, 0, SOZ + 1.0); stWorker.rotation.y = -PI / 2 - .5; STAD.add(stWorker);
const handCube = box(STAD, glassMat, 0, 0, 0, .2);
const tPlace = at('stacked');
each((t, sh) => {
  const hot = sh.tag !== 'load';
  soTurn.rotation.y = hot ? t * .52 : 0;
  soCubes.visible = !hot; soWallFront.visible = !hot; soMolten.visible = hot; soLidOpen.visible = !hot; soLidShut.visible = hot; soGlow.visible = hot;
  const P = stWorker.userData, sw = Math.sin(t * 4);
  P.armL.rotation.x = P.armR.rotation.x = -1.1 + .25 * sw;
  stWorker.visible = handCube.visible = !hot;
  const k = smooth(tPlace - .4, tPlace + .5, t);
  handCube.position.set(lerp(SOX + 2.55, SOX + 1.9, k), lerp(.62, .8, k), lerp(SOZ + .8, SOZ + .45, k));
});

// ============================================================ shots
// L01 the stands, cut open: the oven turns inside, lid down, glowing
shot(0, STAD, [[46, 13, -2], [-4, 4.6, -11]], [[38, 11, -5], [-4, 3.6, -11.5]], { ease: 'out' });
shot(at('oven'), STAD, [[16, 5, -9], [-7, 2.4, SOZ]], [[12, 4.4, -10.5], [-7, 2.2, SOZ]], { ease: 'inout' });
// L02 glass cubes by hand
shot(L(1), LAB, [[30, 18, 34], [0, 2, 0]], [[26, 16, 30], [0, 2, 0]]);
shot(at('pile'), LAB, [[-20, 12, 22], [0, 2, 0]], [[-17, 12, 19], [0, 2, 0]]);
// L03 the honeycomb mold
shot(L(2), LAB, [[0, 10, 30], [0, 1.8, 0]], [[0, 9, 27], [0, 1.8, 0]], { tag: 'cut' });
shot(at('honeycomb'), LAB, [[5, 4.5, 15], [0, 1.4, -1]], [[4, 4, 13], [0, 1.4, -1]], { tag: 'cut' });
// L04 the lid comes down; heat
shot(L(3), LAB, [[0, 16, 58], [0, 6, 0]], [[0, 14, 52], [0, 4, 0]]);
shot(at('heated'), LAB, [[30, 10, 34], [0, 3, 0]], [[26, 11, 30], [0, 3, 0]]);
// L05 x-ray: the cubes melt and run down into the honeycomb
shot(L(4), LAB, [[0, 9, 30], [0, 1.8, 0]], [[0, 8, 27], [0, 1.8, 0]], { tag: 'cut' });
shot(at('run'), LAB, [[4, 4, 15], [0, 1.4, -1]], [[3, 3.6, 13], [0, 1.4, -1]], { tag: 'cut' });
// L06 the whole oven turns
shot(L(5), LAB, [[34, 30, 34], [0, 2, 0]], [[30, 26, 32], [0, 2, 0]]);
shot(at('turns'), LAB, [[0, 8, 46], [0, 3, 0]], [[-12, 9, 42], [0, 3, 0]]);
// L07-L08 x-ray: the spin pushes the glass up the walls into a bowl
shot(L(6), LAB, [[0, 8, 30], [0, 2, 0]], [[0, 9, 28], [0, 2, 0]], { tag: 'cut' });
shot(L(7), LAB, [[0, 13, 24], [0, 2, 0]], [[5, 14, 22], [0, 2, 0]], { tag: 'cut' });
shot(tCurved, LAB, [[0, 6, 22], [0, 2.4, 0]], [[0, 5.5, 20], [0, 2.4, 0]], { tag: 'cut' });
// L09 what-if: the grinding nobody has to do
shot(L(8), WHAT, [[26, 22, 32], [0, 1, 0]], [[22, 20, 28], [0, 1, 0]]);
shot(at('tons', 2), WHAT, [[0, 26, 20], [0, 0, 0]], [[0, 24, 17], [0, 0, 0]]);
// L10 cooling, the lid lifts
shot(L(9), LAB, [[0, 14, 52], [0, 4, 0]], [[0, 14, 48], [0, 4, 0]]);
shot(at('cooling'), LAB, [[-24, 12, 36], [0, 4, 0]], [[-27, 13, 29], [0, 4, 0]]);
shot(tLift, LAB, [[24, 20, 28], [0, 3, 0]], [[18, 24, 22], [0, 2, 0]], { ease: 'out' });
// L11 x-ray: mostly hollow
shot(L(10), LAB, [[0, 7, 28], [0, 2, 0]], [[0, 6, 25], [0, 2, 0]], { tag: 'hollow' });
shot(at('light'), LAB, [[5, 4, 14], [1, 1.8, -1]], [[4, 4, 12], [1, 1.8, -1]], { tag: 'hollow' });
// L12 polishing
shot(L(11), LAB, [[22, 18, 24], [0, 3, 0]], [[18, 17, 25], [0, 3, 0]]);
// L13 one disc alone
shot(L(12), LAB, [[0, 18, 30], [0, 2, 0]], [[0, 24, 40], [0, 2, 0]], { ease: 'inout' });
shot(at('piece'), LAB, [[-30, 34, 40], [0, 2, 0]], [[-34, 40, 48], [0, 2, 0]]);
// L14 the seven cast discs in a row
shot(L(13), LAB, [[0, 86, 34], [0, 0, -46]], [[0, 82, 30], [0, 0, -46]], { tag: 'seven', fov: 38 });
// L15-L16 Chile: like petals, one mirror
shot(L(14), CHILE, [[0, 135, 8], [0, 0, 0]], [[0, 125, 7], [0, 0, 0]]);
shot(L(15), CHILE, [[52, 30, 60], [0, 3, -4]], [[58, 34, 68], [0, 4, -6]], { ease: 'out' });
shot(at('mirror', 3), CHILE, [[-40, 52, 80], [0, 2, -6]], [[-48, 60, 94], [0, 4, -10]]);
// L17 back to the stands: glass stacked by hand, then the first frame again
shot(L(16), STAD, [[1.5, 3.2, -9.6], [-6.2, -.5, SOZ]], [[1, 3.3, -10.4], [-6.2, -.5, SOZ]], { tag: 'load' });
shot(at('football', 2), STAD, [[16, 5, -9], [-6, 2.4, SOZ]], [[44, 12, -3], [-4, 6, -11.5]], { ease: 'inout', tag: 'load' });

// ------------------------------------------------------------ labels and caption emphasis
label('Caris Mirror Lab', at('oven') + .2, lineEnd(0));
label('1,700 cores', at('honeycomb'), lineEnd(2));
label('2,129 degrees F', at('heated'), lineEnd(3));
label('5 turns a minute', at('five'), lineEnd(5));
label('27 feet wide', at('disc') - .1, lineEnd(9) + .3);
label('80% hollow', at('hollow'), lineEnd(10));
label('7 mirrors', at('seven'), lineEnd(13));
label('82 feet', at('eighty-two'), lineEnd(15));
emph(['oven', 1], ['honeycomb', 1], 'turns', 'curved', 'grind', 'hollow', 'seven', 'stands');
