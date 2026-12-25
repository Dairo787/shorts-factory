// "The Terraces Holding Up Machu Picchu": about half the work of building it went underground (Wright's estimate, 50-60%);
// the ridge is steep and gets more than six feet of rain a year, so soaked soil is prone to landslides; the Inca carved the
// slopes into terraces held up by stone walls; behind the walls: stones, gravel, sandy soil, hand-placed topsoil; the rain soaks
// down and drains away; chips from stone cutting fill deep beds under the plazas; drain holes in the city's walls; nobody repaired it
// for more than 300 years; still standing in Bingham's 1912 photographs; many drains still work.
// Sets: CUT (a cut-away of the ridge: plaza and huts on top, terraces stepping down both sides, the buried layers seen through
// the cut face), WORLD (the whole ridge between two peaks over a river; the terrace slope before and after the terraces).
// Claim-safe picture choices (writing/02-claim-ledger.md): not to scale, fewer and bigger terraces than the real ~700; layers
// drawn as equal one-block bands; the landslide is a grey "what if" on loose soil before the terraces exist; the water's path
// through the layers is illustrative; the huts are generic blocky stone huts; workers are the generic blocky figure with no hard
// hat; no people in the 1912 shot (a box camera on a tripod); no text, signs or logos anywhere.
const { THREE, at, lineStart, lineEnd, clamp, lerp, smooth, easeIO, easeOut, hash2, V, M, WM, solid, basic, B, box, inst, group,
  path, pathAt, each, puffs, set, terrain, trees, build, person, walk, shot, label, emph, dip, flash, shake, SKIES, PI, DUR } = window.VX;

const L = (i) => lineStart(i), LE = (i) => lineEnd(i);
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0), QI = new THREE.Quaternion();
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3();
const lin2 = (t, a, b) => clamp((t - a) / (b - a), 0, 1);

// ------------------------------------------------------------ timing (word anchors)
const T = {
  machu: at('machu'), ground: at('ground'), L1: L(1), andes: at('andes'), L2: L(2), rain: at('rain'), year: at('year'),
  L3: L(3), soaked: at('soaked'), slides: at('landslides'), L4: L(4), carved: at('carved'), terraces: at('terraces'),
  held: at('held'), walls: at('walls'), L5: L(5), laid: at('went'), stones: at('stones'), L6: L(6), gravel: at('gravel'),
  sandy: at('sandy'), top: at('topsoil') - .1, topsoil: at('topsoil'), hand: at('hand'), L7: L(7), drains: at('drained'), L8: L(8),
  buried: at('buried'), chips: at('chips'), cutting: at('cutting'), L9: L(9), hundred: at('drain'), drain: at('drain'),
  planned: at('planned'), L10: L(10), empty: at('nobody'), nobody: at('repaired'), repair: at('years'), L11: L(11),
  photo: at('photographed'), nineteen: at('nineteen'), walls2: at('walls', 4), L12: L(12),
};

// ------------------------------------------------------------ shared materials
const GRANITE = solid('#a8a59c'), STRAW = solid('#c9a65a'), STRAW2 = solid('#b38f48'), CHIP = solid('#ebe8df');
const WATERC = basic(0x7fd0ff), GAP = basic(0x17130f);

// generic blocky stone hut: 3x3 walls 2 high with a door gap, straw roof with a ridge (static, instanced by the caller)
function hut(list, roof, x, y, z, door = 'z') {
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
    if (a === 0 && b === 0) continue;
    for (let h = 0; h < 2; h++) { if (h === 0 && ((door === 'z' && a === 0 && b === 1) || (door === 'x' && a === 1 && b === 0))) continue; list.push([x + a, y + h + .5, z + b, 1, 1, 1]); }
  }
  roof.push([x, y + 2.25, z, 3.4, .5, 3.4]); roof.push([x, y + 2.7, z, 2.2, .45, 2.2]); roof.push([x, y + 3.1, z, 1, .4, 1]);
}

// ============================================================ CUT: the cut-away ridge (cut face toward +z at z = .5)
const S = set({ sky: 'day', ground: null, fog: [160, 600] });
const Z0 = -8.5, ZC = -2.5, ZF = .5;                          // back, back of the cut slots, cut face
const RIGHT = [0, 1, 2, 3].map((k) => ({ k, s: 1, Y: 11 - 3 * k, fx: [8 + 4 * k, 9 + 4 * k, 10 + 4 * k], wx: 11 + 4 * k }));
const LEFT = RIGHT.map((r) => ({ ...r, s: -1, fx: r.fx.map((x) => -x), wx: -r.wx }));
const TERR = [...RIGHT, ...LEFT];
const HERO = RIGHT[1];                                         // x 12..14, wall 15, top 8
const STONEL = solid('#6f6d68');
const CORE = window.VX.wmat(window.VX.noisy(['#8a7a66', '#7f705d', '#94846f', '#766754', '#9a8b76']));
const LAYER = [STONEL, 'gravel', 'sand', 'grass'], LAYERW = [STONEL, WM.gravel, WM.sand, WM.grass];
{
  // the rock core under everything, column by column
  const core = (x, top) => B(S, CORE, x - .5, -70, Z0, x + .5, top, ZF);
  for (let x = -4; x <= 4; x++) core(x, 9);                                   // under the plaza
  for (const s of [-1, 1]) for (let a = 5; a <= 7; a++) core(s * a, a === 7 ? 10 : 12);
  for (const r of TERR) { for (const x of r.fx) core(x, r.Y - 4); core(r.wx, r.Y - 4); }
  for (const s of [-1, 1]) for (let a = 24; a <= 70; a++) core(s * a, Math.max(-66, -2 - (a - 23) * 1.2));
  // plaza: static layers behind the slot, a grass top over the whole depth, and the dark slot back
  for (let x = -4; x <= 4; x++) { B(S, CHIP, x - .5, 9, Z0, x + .5, 12, ZC); B(S, WM.sand, x - .5, 12, Z0, x + .5, 13, ZC); }
  B(S, WM.grass, -4.5, 13, Z0, 4.5, 14, ZF);
  B(S, GAP, -4.5, 9, ZC - .02, 4.5, 13, ZC + .01, { cast: false });
  // hut ground (x 5..7): stone, then grass; x = 7 is the plaza's edge wall (cobble, y 10..14) with drain holes on its +x face
  for (const s of [-1, 1]) { B(S, WM.dirt, s > 0 ? 4.5 : -6.5, 12, Z0, s > 0 ? 6.5 : -4.5, 13, ZF); B(S, WM.grass, s > 0 ? 4.5 : -6.5, 13, Z0, s > 0 ? 6.5 : -4.5, 14, ZF);
    B(S, WM.cobble, s > 0 ? 6.5 : -7.5, 10, Z0, s > 0 ? 7.5 : -6.5, 14.25, ZF); }
  // terraces: walls full depth; layers static behind the slot; dark slot back
  for (const r of TERR) {
    B(S, WM.cobble, r.wx - .5, r.Y - 4, Z0, r.wx + .5, r.Y + .25, ZF);
    const xa = Math.min(...r.fx) - .5, xb = Math.max(...r.fx) + .5;
    LAYERW.forEach((m, l) => B(S, m, xa, r.Y - 4 + l, Z0, xb, r.Y - 3 + l, ZC));
    B(S, GAP, xa, r.Y - 4, ZC - .02, xb, r.Y, ZC + .01, { cast: false });
  }
  // huts on the hut ground, set back from the cut face
  const walls = [], roof = [];
  hut(walls, roof, 5.5, 14, -4, 'x'); hut(walls, roof, 5.5, 14, -7.2, 'x'); hut(walls, roof, -5.5, 14, -4); hut(walls, roof, -5.5, 14, -7.2);
  inst(S, GRANITE, walls); inst(S, STRAW, roof);
}
// the buried layers of every terrace but the hero drop in on L01 (front three rows, bottom layer first)
const slot = (r, z0 = -2, z1 = 0) => { const out = []; LAYER.forEach((m, l) => { for (const x of r.fx) for (let z = z0; z <= z1; z++) out.push({ x, y: r.Y - 4 + l, z, m }); }); return out; };
build(S, slot(RIGHT[0]), { t0: .05, t1: at('builders') + .2 });
build(S, [RIGHT[2], RIGHT[3], ...LEFT].flatMap((r) => slot(r)), { t0: T.machu, t1: LE(0) - .1, dust: 6 });
// the hero terrace: stones (L06), gravel, sand (L07), topsoil by hand (L07)
const heroL = (l) => slot(HERO).filter((b) => b.m === LAYER[l]);
build(S, heroL(0), { t0: T.laid, t1: T.stones + .25 });
build(S, heroL(1), { t0: T.gravel, t1: T.sandy - .05 });
build(S, heroL(2), { t0: T.sandy, t1: T.top });
build(S, heroL(3), { t0: T.topsoil, t1: T.hand + .3 });
// the plaza: chips fill the deep slot (L09), sand on top
const plaza = []; for (let y = 9; y <= 11; y++) for (let x = -4; x <= 4; x++) for (let z = -2; z <= 0; z++) plaza.push({ x, y, z, m: CHIP });
build(S, plaza, { t0: T.buried, t1: T.chips + .35, dust: 5, dustCol: '#f4f2ec' });
build(S, [-4, -3, -2, -1, 0, 1, 2, 3, 4].flatMap((x) => [-2, -1, 0].map((z) => ({ x, y: 12, z, m: 'sand' }))), { t0: T.chips + .35, t1: T.cutting });
// a worker on the hero terrace (behind the slot) places topsoil by hand on L07
const man = person({ hat: null, shirt: '#b5513a', pants: '#5b4636', hair: '#2a1d14', skin: 'tan' });
man.position.set(13, 8, -4.6); S.add(man);
const sod = box(man, M.grass, 0, 1.35, 1.25, .8, .8, .8);
each((t) => {
  const P = man.userData, k = lin2(t, T.topsoil - .4, T.hand);
  P.armL.rotation.x = P.armR.rotation.x = -1.2 + .5 * k;
  sod.visible = t < T.hand + .15; sod.position.set(0, 1.35 - .5 * k, 1.25 + .2 * k);
});
// a stone being cut on the plaza (L09): chips fly off it
B(S, GRANITE, -1.1, 14, -6.1, .9, 15.4, -4.6);
const cutter = person({ hat: null, shirt: '#d8c9a3', pants: '#6a5a40', hair: '#20160f', skin: 'brown' });
cutter.position.set(1.9, 14, -5.4); cutter.rotation.y = -PI / 2; S.add(cutter);
each((t) => { const P = cutter.userData, s = Math.max(0, Math.sin((t - T.L8) * 2 * PI * 2.4)); P.armR.rotation.x = -1.6 + s * .9; P.armL.rotation.x = -1.6 + s * .9; });
const chipEv = []; for (let t = T.L8 + .1; t < LE(8) + .4; t += .42) chipEv.push({ t, x: .95, y: 15, z: -5.3, n: 7, r: .5, s: .14, col: '#efece3', g: 1.6 });
puffs(S, chipEv, 80);

// ------------------------------------------------------------ water: rain soaks down through the layers and drains away (L08, L13)
const drops = [];
function rainRun(t0, t1, n, seed) {
  for (let i = 0; i < n; i++) {
    const k = 1 + (i % 3), r = RIGHT[k], x0 = r.fx[0] - .3 + hash2(i, seed, 3) * 2.6;
    const pts = [V(x0, r.Y, .62), V(x0, r.Y - 3.5, .62)];
    for (let j = k; j <= 3; j++) {
      const rr = RIGHT[j], y = rr.Y - 3.5;
      if (j > k) pts.push(V(rr.fx[0] - .2, y, .62));
      pts.push(V(rr.wx + .6, y, .62));
      if (j < 3) pts.push(V(rr.wx + .8, RIGHT[j + 1].Y - 3.5, .62));
    }
    pts.push(V(24.5, -3.4, .62), V(32, -12.4, .62));
    drops.push({ t: lerp(t0, t1, hash2(i, seed, 9)), top: r.Y, x0, pl: path(pts) });
  }
}
rainRun(T.L7 - .3, LE(7) - .4, 54, 1);
rainRun(T.L12 - .4, DUR - 1.2, 40, 2);
const dropIM = inst(S, WATERC, drops.map(() => [0, 0, 0, 0, 0, 0]), { cast: false, receive: false });
each((t) => {
  drops.forEach((d, i) => {
    const u = t - d.t, fd = (21 - d.top) / 18;
    if (u < 0) { dropIM.setMatrixAt(i, ZERO); return; }
    if (u < fd) { m4.compose(v4.set(d.x0, 21 - 18 * u, .62), QI, s4.set(.18, .5, .18)); dropIM.setMatrixAt(i, m4); return; }
    const s = (u - fd) * 4.2; if (s > d.pl.L) { dropIM.setMatrixAt(i, ZERO); return; }
    const p = pathAt(d.pl, s); m4.compose(v4.set(p.x, p.y, p.z), QI, s4.set(.3, .3, .3)); dropIM.setMatrixAt(i, m4);
  });
  dropIM.instanceMatrix.needsUpdate = true;
});
// ------------------------------------------------------------ drain holes in the plaza's edge wall, spouting onto terrace 0 (L10)
const HOLES = [-7, -2.5], HY = 13.55;
inst(S, GAP, HOLES.map((z) => [7.51, HY, z, .04, .42, .42]), { cast: false, receive: false });
const holeGlow = inst(S, basic(0xffd23a), HOLES.flatMap((z) => [[7.53, HY - .23, z, .03, .06, .58], [7.53, HY + .23, z, .03, .06, .58], [7.53, HY, z - .27, .03, .5, .06], [7.53, HY, z + .27, .03, .5, .06]]), { cast: false, receive: false });
const SP = 9, spout = inst(S, WATERC, new Array(HOLES.length * SP).fill([0, 0, 0, 0, 0, 0]), { cast: false, receive: false });
each((t) => {
  holeGlow.visible = t >= T.drain - .05 && t < T.drain + 1.1 && Math.floor((t - T.drain) * 5) % 2 === 0;
  HOLES.forEach((z, h) => { for (let k = 0; k < SP; k++) {
    const u = ((t - T.drain + k / SP * .6 + h * .13) % .6 + .6) % .6, on = t > T.drain + .1 && t < LE(9) + .5;
    if (!on) { spout.setMatrixAt(h * SP + k, ZERO); continue; }
    const yy = HY - .05 - 12 * u * u; if (yy < 11.1) { spout.setMatrixAt(h * SP + k, ZERO); continue; } m4.compose(v4.set(7.6 + u * 2.4, yy, z), QI, s4.set(.2, .2, .2)); spout.setMatrixAt(h * SP + k, m4);
  } });
  spout.instanceMatrix.needsUpdate = true;
});

const PR = 40, plazaRain = inst(S, WATERC, new Array(PR).fill([0, 0, 0, 0, 0, 0]), { cast: false, receive: false });
each((t) => {
  const on = t > T.L9 - .1 && t < T.L10;
  for (let n = 0; n < PR; n++) {
    if (!on) { plazaRain.setMatrixAt(n, ZERO); continue; }
    const x = 4.6 + hash2(n, 1, 7) * 2.8, z = -8 + hash2(n, 2, 7) * 8, y = 14 + 8 - (((t * 20 + hash2(n, 3, 7) * 8) % 8 + 8) % 8);
    plazaRain.setMatrixAt(n, m4.compose(v4.set(x, y, z), QI, s4.set(.1, .45, .1)));
  }
  plazaRain.instanceMatrix.needsUpdate = true;
});

// ============================================================ WORLD: the ridge between two peaks, above a river
const W = set({ sky: 'day', ground: 'water', fog: [220, 700] });
const PL = 24;                                                 // plateau height
const hn = (j) => PL - Math.floor((j + 1) * 2 / 3);            // the natural slope south of the plateau (j >= 0)
const TK = 7, TI = 11;                                         // 7 terraces, |i| <= 11
const tBase = (k) => 20 - 2 * k, tTop = (k) => 22 - 2 * k;     // terrace k: rows 3k..3k+2
function hW(i, j) {
  const ai = Math.abs(i);
  let h;
  if (j <= -1 && j >= -8) h = ai <= 14 ? PL : PL - (ai - 14) * 1.6;
  else if (j < -8) h = (ai <= 14 ? PL : PL - (ai - 14) * 1.6) - (-8 - j) * 1.4;
  else { h = hn(j) - Math.max(0, ai - 14) * 1.6; if (ai <= TI && j <= 3 * TK - 1) h = tBase(Math.floor(j / 3)); }
  const pk = (cx, cz, top, sl) => top - Math.hypot(i - cx, j - cz) * sl + (hash2(i >> 1, j >> 1, 3) > .6 ? 1 : 0);
  h = Math.max(h, pk(-40, -10, 66, 2.3), pk(36, -16, 54, 2.2), pk(-6, -40, 40, 1.6));
  return h;
}
terrain(W, hW, { x0: -72, x1: 72, z0: -60, z1: 46, top: 'grass', fill: 'dirt' });
{
  const hb = [];
  [[-7, -3], [5, -6], [-11, -6], [9, -3], [-3, -7], [12, -7], [-12, -2]].forEach(([x, z], n) => {
    const t0 = lerp(T.L1 + .05, T.andes + .6, n / 6), door = n % 2;
    for (let h = 0; h < 2; h++) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      if (a === 0 && b === 0) continue; if (h === 0 && ((!door && a === 0 && b === 1) || (door && a === 1 && b === 0))) continue;
      hb.push({ x: x + a, y: PL + h, z: z + b, m: GRANITE, t: t0 + h * .12 + (a + 1) * .02 });
    }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) hb.push({ x: x + a, y: PL + 2, z: z + b, m: STRAW2, t: t0 + .3 });
    hb.push({ x, y: PL + 3, z, m: STRAW2, t: t0 + .4 });
  });
  build(W, hb, { order: 'given', dust: 6 });
  const tl = []; for (let n = 0; n < 60; n++) { const x = Math.round(-60 + hash2(n, 1, 8) * 120), z = Math.round(-50 + hash2(n, 2, 8) * 92); const h = Math.round(hW(x, z)); if (h > 2 && h < 40 && !(Math.abs(x) <= 16 && z >= -9 && z <= 22)) tl.push([x, z, h, 4 + n % 3, n % 3 ? 'oak' : 'pine']); }
  trees(W, tl);
}
// loose soil on the slope before the terraces; it slides away on L04 (grey what-if)
const loose = [];
for (let k = 0; k < TK; k++) for (let jj = 0; jj < 3; jj++) { const j = 3 * k + jj; for (let i = -TI; i <= TI; i++) for (let y = tBase(k); y < hn(j); y++) loose.push({ i, j, y, top: y === hn(j) - 1 }); }
const looseIM = [inst(W, M.dirt, loose.filter((b) => !b.top).map(() => [0, 0, 0, 0, 0, 0])), inst(W, M.grass, loose.filter((b) => b.top).map(() => [0, 0, 0, 0, 0, 0]))];
const looseBy = [loose.filter((b) => !b.top), loose.filter((b) => b.top)];
each((t) => {
  looseBy.forEach((list, g) => {
    list.forEach((b, n) => {
      const ts = T.soaked + .15 + (20 - b.j) * .025 + hash2(b.i, b.j, b.y) * .25, u = t - ts;
      if (t >= T.L4 - .05) { looseIM[g].setMatrixAt(n, ZERO); return; }
      if (u <= 0) { looseIM[g].setMatrixAt(n, m4.compose(v4.set(b.i, b.y + .5, b.j), QI, s4.set(1, 1, 1))); return; }
      const d = 3.5 * u * u + 2 * u, rot = u * (2 + hash2(b.i, b.y, 5) * 3);
      if (d > 34) { looseIM[g].setMatrixAt(n, ZERO); return; }
      q4.setFromEuler(e4.set(rot, 0, rot * .3));
      looseIM[g].setMatrixAt(n, m4.compose(v4.set(b.i + (hash2(b.i, b.j, 2) - .5) * u, b.y + .5 - d * .7, b.j + d), q4, s4.set(1, 1, 1)));
    });
    looseIM[g].instanceMatrix.needsUpdate = true;
  });
});
// L05: the terraces: stone walls course by course, then fill (gravel below, topsoil on top)
const tWalls = [], tFill = [];
for (let k = 0; k < TK; k++) for (let i = -TI; i <= TI; i++) {
  for (let y = tBase(k); y < tTop(k); y++) tWalls.push({ x: i, y, z: 3 * k + 2, m: 'cobble', t: lerp(T.carved, T.held, (k + (y - tBase(k)) * .5) / (TK - .5)) + (i + TI) * .006 });
  for (const jj of [0, 1]) { tFill.push({ x: i, y: tBase(k), z: 3 * k + jj, m: 'gravel', t: lerp(T.terraces, T.walls, k / (TK - 1)) + (i + TI) * .005 });
    tFill.push({ x: i, y: tBase(k) + 1, z: 3 * k + jj, m: 'grass', t: lerp(T.terraces + .3, LE(4), k / (TK - 1)) + (i + TI) * .005 }); }
}
build(W, tWalls, { order: 'given', dust: 8 });
build(W, tFill, { order: 'given', dust: 10 });
// L03: rain falling on the plateau, and a column of water growing beside a worker to more than his height (6.4 ft vs 6 ft)
const RN = 90, rainIM = inst(W, WATERC, new Array(RN).fill([0, 0, 0, 0, 0, 0]), { cast: false, receive: false });
each((t) => {
  const on = t > T.L2 - .2 && t < T.L3;
  for (let n = 0; n < RN; n++) {
    if (!on) { rainIM.setMatrixAt(n, ZERO); continue; }
    const x = -9 + hash2(n, 1, 4) * 18, z = -9 + hash2(n, 2, 4) * 14, y = PL + 16 - (((t * 22 + hash2(n, 3, 4) * 16) % 16 + 16) % 16);
    rainIM.setMatrixAt(n, m4.compose(v4.set(x, y, z), QI, s4.set(.12, .55, .12)));
  }
  rainIM.instanceMatrix.needsUpdate = true;
});
const worker = person({ hat: null, shirt: '#b5513a', pants: '#5b4636', hair: '#2a1d14', skin: 'tan' });
worker.position.set(1.2, PL, 0); W.add(worker);
each((t) => { worker.visible = t < T.L3 + .3; });
const col = B(W, WM.water, 0, 0, 0, 1, 1, 1, { cast: false });
const colOut = inst(W, basic(0x2a5f8f), [[0, 0, 0, 1, 1, 1]], { cast: false, receive: false });
each((t) => {
  const h = 1.95 * easeOut(lin2(t, T.rain, T.year + .2));
  col.visible = h > .01 && t < T.L3; col.scale.set(.9, Math.max(h, .01), .9); col.position.set(2.6, PL + h / 2, 0);
  colOut.visible = false;
});
// L11: the forest grows over the unrepaired city (W21: Bingham's 1912 clearing removes it before the photo, L12)
const grow = [];
for (let n = 0; n < 420; n++) {
  const onTop = n % 4 !== 0, x = Math.round(-15 + hash2(n, 1, 6) * 30), z = onTop ? Math.round(-9 + hash2(n, 2, 6) * 9) : Math.round(hash2(n, 2, 6) * 21);
  const h = z <= -1 ? PL : (Math.abs(x) <= TI ? tTop(Math.floor(z / 3)) : hn(z));
  const st = hash2(n, 3, 6) > .55 ? 2 : 1;
  for (let k = 0; k < st; k++) grow.push({ x, y: h + k, z, m: 'leaves', out: T.L11 + .1 + hash2(n, 4, 6) * .5 });
}
build(W, grow, { t0: T.empty, t1: T.repair, dust: 0 });
trees(W, []);
// L12: a box camera on a tripod at the plateau's edge, aimed down at the terraces
const cam = group(W, 1, PL, -.8, 0);
each((t) => { cam.visible = t > T.L11 - .1; });
for (const [a, b] of [[-.5, -.4], [.5, -.4], [0, .55]]) B(cam, M.dark, a - .06, 0, b - .06, a + .06, 1.5, b + .06);
B(cam, solid('#5a3b22'), -.45, 1.5, -.45, .45, 2.2, .35); B(cam, M.dark, -.2, 1.65, .35, .2, 2.05, .75); B(cam, solid('#202a33'), -.13, 1.72, .75, .13, 1.98, .78);
// the eight-plus sky cycles of "centuries" (tag 'days')
const PAL = ['day', 'dusk', 'night', 'dusk'].map((k) => SKIES[k]);
const cA = new THREE.Color(), cB = new THREE.Color();
const mixHex = (a, b, k) => cA.set(a).lerp(cB.set(b), k);
each((t, sh) => {
  if (sh.tag !== 'days' || sh.set !== W) return;
  const u = W.userData, ph = Math.max(0, t - T.empty) * 2.6, i = Math.floor(ph) % 4, k = easeIO(ph - Math.floor(ph)), a = PAL[i], b = PAL[(i + 1) % 4];
  u.top.copy(mixHex(a.top, b.top, k)); u.hor.copy(mixHex(a.hor, b.hor, k)); W.fog.color.copy(u.hor);
  u.hemi.intensity = lerp(a.hi, b.hi, k); u.sun.intensity = lerp(a.si, b.si, k); u.hemi.color.copy(mixHex(a.hs, b.hs, k));
});

// ============================================================ shots
const camS01 = (t, t0, t1) => { const u = easeOut(lin2(t, t0, t1)); return [V(lerp(22.5, 21, u), lerp(10, 9.6, u), lerp(35, 32, u)), V(11, 8.4, -.5), 18]; };
const mv = (t0, t1, c0, c1, l0, l1 = l0, ext = 20, e = (x) => x) => (t) => { const u = e(lin2(t, t0, t1)); return [V(...c0.map((v, i) => lerp(v, c1[i], u))), V(...l0.map((v, i) => lerp(v, l1[i], u))), ext]; };
const A = (w, n = 1) => at(w, n) - .02;
// L01 (frame 0): close three-quarter on the cut face: huts on top, layers dropping into the slots
shot(0, S, (t) => camS01(t, 0, at('work')));
shot(A('work'), S, mv(at('work'), T.L1, [25, 10, 47], [27, 11, 52], [6.5, 5.5, -1], [6.5, 5.5, -1], 40, easeIO));
// L02: huts drop onto the ridge between two peaks; then low from the water
shot(T.L1 - .02, W, mv(T.L1, T.andes, [64, 52, 150], [58, 50, 140], [0, 26, -10], [0, 26, -10], 90, easeIO));
shot(A('andes'), W, mv(T.andes, T.L2, [-22, 5, 92], [-18, 5, 88], [0, 22, 2], [0, 22, 2], 70));
// L03: rain on the plateau; then the water column beside the worker
shot(T.L2 - .02, W, mv(T.L2, T.rain, [12, PL + 6, 18], [10, PL + 6, 16], [1.5, PL + 2.5, -2], [1.5, PL + 2.5, -2], 18));
shot(A('rain'), W, mv(T.rain, T.L3, [7.5, PL + 2.4, 8.5], [7, PL + 2.4, 7.8], [1.9, PL + 1.3, 0], [1.9, PL + 1.3, 0], 10));
// L04: the bare slope, grey what-if; soil slides on "soaked"
shot(T.L3 - .02, W, mv(T.L3, T.soaked, [32, 26, 50], [30, 26, 48], [0, 22, 6], [0, 22, 6], 40), { sky: 'whatif' });
shot(A('soaked'), W, mv(T.soaked, T.L4, [26, 13, 48], [24, 12.5, 46], [0, 15, 12], [0, 15, 12], 40), { sky: 'whatif' });
// L05: the terraces build
shot(T.L4 - .02, W, mv(T.L4, T.terraces, [30, 32, 48], [27, 31, 44], [0, 15, 10], [0, 15, 10], 40, easeIO));
shot(A('terraces'), W, mv(T.terraces, T.L5, [-24, 46, 52], [-20, 44, 48], [0, 14, 9], [0, 14, 9], 45));
// L06: stones behind the hero terrace's wall
shot(T.L5 - .02, S, mv(T.L5, T.stones, [17, 8.5, 15], [16.5, 8.3, 14], [13, 5.8, 0], [13, 5.8, 0], 12));
shot(A('bottom'), S, mv(at('bottom'), T.L6, [15, 7.8, 14.5], [14.6, 7.8, 13.8], [13, 5.4, 0], [13, 5.5, 0], 10));
// L07: gravel, sand, topsoil by hand
shot(T.L6 - .02, S, mv(T.L6, T.topsoil, [11, 7.5, 12], [12, 7.6, 11.2], [13, 6.3, 0], [13, 6.3, 0], 12));
shot(A('topsoil'), S, mv(T.topsoil, T.L7, [17.5, 10.5, 11], [17, 10.3, 10.5], [13, 7.6, -1.5], [13, 7.6, -1.5], 12));
// L08: rain soaks down and drains away
shot(T.L7 - .02, S, mv(T.L7, T.drains, [21, 9, 30], [21.5, 9, 29], [16, 3.5, 0], [16, 3.5, 0], 20));
shot(A('layers'), S, mv(at('layers'), T.L8, [28, 2, 34], [29, 0, 34], [21, -1, 0], [21, -1, 0], 24));
// L09: the plaza: chips fill the deep slot; then the stone being cut on top
shot(T.L8 - .02, S, mv(T.L8, T.chips, [3, 15, 27], [2, 14.6, 25], [0, 12, -.5], [0, 12, -.5], 16));
shot(A('chips'), S, mv(T.chips, T.L9, [6, 16.5, 5], [5.5, 16.5, 4.5], [.2, 14.5, -5], [.2, 14.5, -5], 10));
// L10: the plaza's edge retaining wall with its drain holes, spouting rain off the plaza
shot(T.L9 - .02, S, mv(T.L9, T.drain, [16, 16, 8], [15.5, 15.8, 7.5], [7.5, 13, -3.8], [7.5, 13, -3.8], 12));
shot(A('drain'), S, mv(T.drain, T.L10, [12.5, 13.2, 2.5], [11.5, 13.4, 1.5], [7.5, 13.2, -3.4], [7.5, 13.2, -3.4], 8));
// L11: centuries pass; the forest covers the city
shot(T.L10 - .02, W, () => [V(56, 46, 92), V(0, 22, -2), 70], { tag: 'days' });
shot(A('more', 2), W, mv(at('more', 2), T.L11, [16, PL + 7, 16], [15, PL + 7, 15], [0, PL + 1, -4], [0, PL + 1, -4], 20), { tag: 'days' });
// L12: the 1912 photograph; then the terrace walls still standing
shot(T.L11 - .02, W, mv(T.L11, T.nineteen, [5.5, PL + 2.6, 6], [5, PL + 2.5, 5.2], [1, PL + 1.5, -.8], [1, PL + 1.5, -.8], 20));
shot(A('nineteen'), W, mv(T.nineteen, T.walls2, [8, PL + 3, 6.5], [7.5, PL + 3, 6], [1, PL + 1.6, -.8], [1, PL + 1.6, -.8], 14));
shot(T.walls2 - .02, W, mv(T.walls2, T.L12, [16, 17, 36], [15, 17, 34], [0, 15, 9], [0, 15, 9], 30));
// L13: echo of the first frame, at dusk, rain draining through the buried layers
shot(T.L12 - .02, S, (t) => camS01(t, T.L12, at('job')), { sky: 'dusk' });
shot(A('job'), S, mv(at('job'), DUR, [17, 12, 27], [20, 11, 33], [10, 6, -.5], [10, 6, -.5], 18, easeOut), { sky: 'dusk' });
flash(T.photo + .1, { d: .18 });
dip(T.L1 - .02, { down: .12, up: .18 });
dip(T.L10 - .02, { down: .12, up: .18 });

// ============================================================ labels and caption colour
label('Estimate: 50-60%', at('half'), at('ridge') - .15);
label('Andes, Peru', at('ridge'), T.L2 - .1);
label('About 2,000 mm/yr', at('feet'), T.L3 - .1);
label('129 drain outlets', T.hundred, T.L10 - .1);
label('1912', T.nineteen, T.L12 - .1);
emph(['ground', 1], 'landslides', ['terraces', 1], 'stones', 'chips', 'nobody', 'standing', 'today');
