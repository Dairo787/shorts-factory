// "Hoover Dam Was Poured in Blocks": the owner-approved comparison reel (2026-12-11) rebuilt on the engine.
// The worked example for the daily writer: two sets (the canyon with the rising dam, an x-ray of one column), one each(t)
// that moves everything as a pure function of time, and 10 shots cut on spoken words. Every time is a word anchor (at,
// lineStart), never fixed seconds. This video is unusually bespoke (pipes, an x-ray, a ghost dam): most videos need far less
// code; see the short build() example at the bottom of MINECRAFT.md.
// Claim-safe picture choices: concrete is always poured into forms (no finished cubes dropped in); columns at different heights;
// the gap is thin; no lake; the worker is never near falling cubes; no names, signs or logos.
const VX = window.VX;
const { THREE, at, lineStart, clamp, lerp, smooth, easeIO, easeOut, hash2, V, C, mul, pick, rnd, tex16, texFrom, pxGrid, noisePair, wmat, lam, basic,
  boxGeo, ZERO, QI, B, box, inst, path, pathAt, along, each, drop, puffs, set, person, shot, shake, dip, label, emph, DUR } = VX;
const V3 = V;
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3(), e4 = new THREE.Euler();

// ------------------------------------------------------------ cue times (word anchors)
const LS = (L) => lineStart(L - 1);
const T = {
  pour: at('built'), ice: at('ice-cold'), poured: at('concrete'),
  s02: LS(2), fadeCoil: at('concrete', 2), heat: at('heat'), shimmer: at('hardened'),
  s03: LS(3), lab726: at('dam', 2), sun0: at('taken'), century: at('century'),
  s03b: LS(4), sun1: at('stress'), labEnd: at('would', 2), crack: at('cracked'), shatter: at('cracked', 1, true),
  s04: LS(5), lab33: at('builders'), fill0: at('poured', 2), rise: at('five'), lab33End: at('separate'), blocks: at('blocks'),
  s05: LS(6), river: at('river'), then: at('then'), chilled: at('chilled'), grey: at('water', 3),
  s06: LS(7), cooled: at('cooled'), leaving: at('leaving'),
  s07: LS(8), cement: at('cement'), gapEnd: at('and', 2), s07b: at('into', 2), hundreds: at('hundreds'),
  s08: LS(9), back: at('block', 3), became: at('became'), wall: at('wall'),
};
const SHATTER = T.shatter + .1;                          // cracks get 0.3 s to read before the break

// ------------------------------------------------------------ this video's own textures and materials
const concreteTex = (pal, lineHex) => {   // grey noise with a darker bottom pixel row = the line between 5-foot lifts; k fades it
  const base = pxGrid(() => mul(pick(pal.map(C)), .93 + rnd() * .12)), line = pxGrid(() => mul(C(lineHex), .92 + rnd() * .12));
  const t = texFrom(base);
  t.userData.draw = (k) => { const { ctx, img } = t.userData; base.forEach((p, i) => { const y = Math.floor(i / 16); const q = y === 15 ? p.map((v, c) => c < 3 ? Math.round(lerp(v, line[i][c], k)) : 255) : p; img.data.set([q[0], q[1], q[2], 255], i * 4); }); ctx.putImageData(img, 0, 0); t.needsUpdate = true; };
  t.userData.draw(1); return t;
};
const concTex = concreteTex(['#b9b5ac', '#b2aea5', '#c0bcb3', '#aba79e'], '#7e7a72');
const wetTex = concreteTex(['#8e8b85', '#88857f', '#94918b', '#83807a'], '#6c6964');
const rigTex = concreteTex(['#aeb3b5', '#a7acae', '#b5babc', '#a1a6a8'], '#767b7e');
const rockA = noisePair(['#b9693c', '#ad5f36', '#c27443', '#a35633']);
const rockB = noisePair(['#cf8f5a', '#c4844f', '#d89b64', '#bd7c49']);
const rockC = noisePair(['#94503a', '#8a4834', '#9d5840', '#81432f']);
const rockTop = noisePair(['#d7b07a', '#cfa671', '#ddb985', '#c79f69'], .94, .12);
const gravel = noisePair(['#a8957a', '#9e8b71', '#b19f84', '#958369', '#8b7a62']);
const waterT = noisePair(['#3f86c4', '#3a7ebb', '#4a92cf', '#3577b2', '#5aa2da'], .95, .12);
const M = {
  ...VX.M,
  conc: wmat(concTex), wet: wmat(wetTex), rig: wmat(rigTex),
  rockA: wmat(rockA.n, { top: rockTop.n }), rockB: wmat(rockB.n, { top: rockTop.n }), rockC: wmat(rockC.n, { top: rockTop.n }),
  gravel: wmat(gravel.n), water: wmat(waterT.n),
  cable: basic(0x2b2b2e), seam: basic(0x6b665d, { transparent: true }), gapDark: basic(0x15120f),
  grout: lam(tex16(() => mul(pick(['#d3cfc6', '#ccc8bf', '#dad6cd'].map(C)), .95 + rnd() * .08))),
};
// the canyon's materials swap to their blue-grey twins for the "what if"
const SWAP = [[M.rockA, rockA], [M.rockB, rockB], [M.rockC, rockC], [M.gravel, gravel], [M.water, waterT]];
function setWhatIf(on) { SWAP.forEach(([m, p]) => { m.map = on ? p.g : p.n; m.userData.topU.value = (m === M.gravel || m === M.water) ? m.map : (on ? rockTop.g : rockTop.n); }); }
const coil = (x0, x1, zs, y) => { const P = []; zs.forEach((z, k) => { const [a, b] = k % 2 ? [x1, x0] : [x0, x1]; P.push(V3(a, y, z), V3(b, y, z)); }); return path(P); };

// ============================================================ SET 1: the canyon and the dam
const world = set({ sky: 'day', ground: null, fog: [150, 520] });
const SKYU = world.userData;
const CW = 5, RIM = 24;
const BASE = (i) => [0, 0, 5, 11, 17][Math.abs(i)];
{
  // stepped canyon walls in strata bands (both sides), ledges topped with sandy rock
  const steps = [[0, 5, 7.5], [5, 11, 12.5], [11, 17, 17.5], [17, RIM, 22.5]];
  const strata = [M.rockA, M.rockB, M.rockA, M.rockC, M.rockB, M.rockA, M.rockC, M.rockB, M.rockA];
  for (const sx of [-1, 1]) {
    B(world, M.rockC, sx > 0 ? 7.5 : -200, -14, -200, sx > 0 ? 200 : -7.5, 0, 220, { cast: false });
    for (const [y0, y1, x] of steps) for (let y = y0; y < y1; y += 3) {
      const mat = strata[Math.floor((y + 30) / 3) % strata.length];
      B(world, mat, sx > 0 ? x : -200, y, -200, sx > 0 ? 200 : -x, Math.min(y1, y + 3), 220, { cast: false });
    }
  }
  // floor: gravel under the dam and upstream (the river was diverted), river channel downstream
  B(world, M.gravel, -7.5, -14, -200, 7.5, 0, 4, { cast: false });
  for (const sx of [-1, 1]) B(world, M.gravel, sx > 0 ? 3 : -7.5, -14, 4, sx > 0 ? 7.5 : -3, 0, 220, { cast: false });
  B(world, M.gravel, -3, -14, 4, 3, -1.2, 220, { cast: false });
  B(world, M.water, -3, -1.2, 4, 3, -.35, 220, { cast: false });
}

// ---------- the dam: square columns in three rows (bigger blocks upstream), mixed heights while it rises
const damG = new THREE.Group(); world.add(damG);
const ROWS = [
  { z0: -14, z1: -8, fin: 24, top: [21, 18, 16, 19, 15, 17, 14, 20, 22] },
  { z0: -8, z1: -3, fin: 20, top: [19, 15, 13, 16, 12, 15, 11, 17, 20] },
  { z0: -3, z1: 1, fin: 16, top: [0, 13, 9, 12, 0, 11, 9, 14, 0] },     // i=0 here is the hero column (built separately)
];
// S04: new lifts, left to right so they land inside the panning frame (times relative to the first fill)
const EV = [[2, -2, 14.07], [2, -1, 14.40], [1, -2, 14.75], [2, -1, 15.02], [1, 0, 15.30], [2, 1, 15.55], [2, 2, 15.80], [1, 1, 16.05], [2, 1, 16.30], [1, 2, 16.48]]
  .map(([r, i, te], k) => ({ r, i, te: te - 14.07 + T.fill0, k }));
const cols = [];
ROWS.forEach((R, r) => { for (let i = -4; i <= 4; i++) {
  const top0 = R.top[i + 4], base = BASE(i), fin = R.fin;
  if (top0 <= base || fin <= base) continue;
  const c = { r, i, x0: i * CW - CW / 2, x1: i * CW + CW / 2, z0: R.z0, z1: R.z1, base, top0, fin, ev: EV.filter((e) => e.r === r && e.i === i) };
  c.body = B(damG, M.conc, c.x0, base, c.z0, c.x1, base + 1, c.z1);
  c.fill = B(damG, M.wet, c.x0 + .02, 0, c.z0 + .02, c.x1 - .02, 1, c.z1 - .02); c.fill.visible = false;
  c.form = new THREE.Group(); damG.add(c.form);
  B(c.form, M.plank, c.x0 - .15, 0, c.z1, c.x1 + .15, 1.1, c.z1 + .15); B(c.form, M.plank, c.x0 - .15, 0, c.z0 - .15, c.x1 + .15, 1.1, c.z0);
  B(c.form, M.plank, c.x0 - .15, 0, c.z0, c.x0, 1.1, c.z1); B(c.form, M.plank, c.x1, 0, c.z0, c.x1 + .15, 1.1, c.z1);
  cols.push(c);
} });
const colAt = (r, i) => cols.find((c) => c.r === r && c.i === i);
// lifts at time t (float while a lift is filling); during S04 events: form lands, fills, form lifts off
function colState(c, t, final) {
  if (final) return { h: c.fin, fill: 0, form: null };
  let h = c.top0, fill = 0, form = null;
  for (const e of c.ev) {
    const tf = e.te - .3, f0 = e.te + .05, f1 = e.te + .55;
    if (t >= f1) h += 1;
    if (t >= tf - .22 && t < e.te + 1.25) form = { y: h + (t >= f1 ? -1 : 0), g: drop(t, tf, .2, 2.2, .22), off: smooth(e.te + .95, e.te + 1.25, t) };
    if (t >= f0 && t < f1) fill = easeOut((t - f0) / (f1 - f0));
    if (t >= f1 && t < f1 + .35) { const v = t - f1; fill = -(.06 * Math.exp(-v * 12) * Math.cos(v * 34)); }   // settle wobble
  }
  return { h, fill, form };
}
const seamIM = inst(damG, M.seam, new Array(cols.length * 3).fill([0, 0, 0, 0, 0, 0]), { cast: false, receive: false });
const outlineIM = inst(damG, basic(0xffd23a), new Array(cols.length * 4).fill([0, 0, 0, 0, 0, 0]), { cast: false, receive: false });

// ---------- the hero column (S01, S02, S08): centre of the front row
const HX0 = -2.5, HX1 = 2.5, HZ0 = -3, HZ1 = 1, HL = 8;     // the cut-away block is lift 8 (y 8..9); the new pour is lift 9
const hero = new THREE.Group(); damG.add(hero);
B(hero, M.conc, HX0, 0, HZ0, HX1, HL, HZ1);
B(hero, M.conc, HX0, HL, HZ0, HX1, HL + 1, .4);
B(hero, M.conc, HX0, HL, .4, -2, HL + 1, HZ1); B(hero, M.conc, 2, HL, .4, HX1, HL + 1, HZ1);
B(hero, M.conc, -2, HL, .4, 2, HL + .3, HZ1); B(hero, M.conc, -2, HL + .7, .4, 2, HL + 1, HZ1);
const slotFrame = basic(0xe9f7ff, { transparent: true });
[[-2.04, HL + .28, -1.96, HL + .72], [1.96, HL + .28, 2.04, HL + .72], [-2.04, HL + .26, 2.04, HL + .32], [-2.04, HL + .68, 2.04, HL + .74]]
  .forEach(([a, b, c2, d]) => B(hero, slotFrame, a, b, HZ1, c2, d, HZ1 + .03, { cast: false, receive: false }));
const slotPlug = B(hero, M.conc, -2.02, HL + .28, .4, 2.02, HL + .72, HZ1); slotPlug.visible = false;
const slotPipe = inst(hero, M.iron, along(path([V3(-2.1, HL + .5, .72), V3(2.1, HL + .5, .72)]), .2, .2), { colors: true });
const slotWater = inst(hero, basic(0x9fe8ff), new Array(9).fill([0, 0, 0, 0, 0, 0]), { cast: false, receive: false, colors: true });
const heroUpper = B(hero, M.conc, HX0, HL + 1, HZ0, HX1, HL + 2, HZ1);
const heroForm = new THREE.Group(); hero.add(heroForm);
B(heroForm, M.plank, HX0 - .15, HL + 1, HZ1, HX1 + .15, HL + 2.1, HZ1 + .15); B(heroForm, M.plank, HX0 - .15, HL + 1, HZ0 - .15, HX1 + .15, HL + 2.1, HZ0);
B(heroForm, M.plank, HX0 - .15, HL + 1, HZ0, HX0, HL + 2.1, HZ1); B(heroForm, M.plank, HX1, HL + 1, HZ0, HX1 + .15, HL + 2.1, HZ1);
const newCoilPL = coil(-1.9, 1.9, [.45, -.5, -1.5, -2.45], HL + 1.12);
const newCoil = inst(hero, M.iron, along(newCoilPL, .18, .16));
const heroFillMat = wmat(wetTex, { emissive: 0x000000 });
const heroFill = B(hero, heroFillMat, HX0 + .01, HL + 1, HZ0 + .01, HX1 - .01, HL + 2, HZ1 - .01);
const glowTex = tex16((x, y) => { const d = Math.hypot((x - 7.5) / 8, (y - 7.5) / 8); const k = clamp(1.05 - d, 0, 1); const q = Math.round(k * 5) / 5; return [255, Math.round(120 + 90 * q), Math.round(40 * q), Math.round(255 * q)]; });
const glowMat = new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 });
B(hero, glowMat, HX0 - .01, HL + .99, HZ0 - .01, HX1 + .01, HL + 2.01, HZ1 + .01, { cast: false, receive: false });
const ghostCoilMat = basic(0xdfe6ea, { transparent: true, opacity: 0, depthWrite: false });
const ghostCoil = inst(hero, ghostCoilMat, along(newCoilPL, .18, .16).map((b) => [b[0], HL + 2.02, b[2], .16, .02, .16]), { cast: false, receive: false });
const shimMat = basic(0xffc27a, { transparent: true, opacity: 0, depthWrite: false });
const shim = inst(hero, shimMat, new Array(26).fill([0, 0, 0, 0, 0, 0]), { cast: false, receive: false });
const frost = inst(hero, basic(0xeefaff, { transparent: true, opacity: .85, depthWrite: false }), new Array(18).fill([0, 0, 0, 0, 0, 0]), { cast: false, receive: false });

// ---------- concrete buckets on cables (S01 one, S04 six)
function bucket() {
  const g = new THREE.Group(), tip = new THREE.Group(); g.add(tip);
  tip.position.set(0, -2.6, 0);                        // trunnion pivot; the bail stays on the cable
  B(tip, M.steel, -.85, -1.55, -.85, .85, .2, .85); B(tip, M.dark, -.95, .1, -.95, .95, .35, .95); B(tip, M.dark, -.3, -1.75, -.3, .3, -1.55, .3);
  for (const z of [-1, 1]) { B(g, M.dark, -.08, -2.75, z * .9 - .06, .08, -.05, z * .9 + .06); B(g, M.dark, -.14, -2.7, z * .87 - .08, .14, -2.5, z * .87 + .08); }
  B(g, M.dark, -.08, -.15, -.96, .08, .05, .96);
  box(g, M.cable, 0, 25, 0, .07, 50, .07, { cast: false });
  g.userData = { tip }; return g;
}
const buckets = [bucket(), bucket(), bucket(), bucket(), bucket(), bucket()]; buckets.forEach((b) => damG.add(b));
const stream = inst(damG, M.wet, new Array(60).fill([0, 0, 0, 0, 0, 0]), { cast: false });

// ---------- the generic blocky worker (engine default: blue overalls, yellow hard hat), tiny for scale
const man = person({ scale: .42 }); world.add(man);
const hose = (() => {   // S07: nozzle in the hands down to the gap, back over the shoulder and off the column (local to the worker)
  const pts = [V3(0, 1.0, 2.1), V3(0, 1.4, 1.4), V3(.1, 1.75, .9), V3(.45, 2.0, .2), V3(1.3, 1.5, -.6), V3(2.2, .15, -1.6), V3(3.5, .15, -4.5), V3(4.5, .15, -12)];
  const im = inst(man, M.dark, along(path(pts), .16, .22));
  box(im, M.iron, 0, 1.0, 2.25, .3, .3, .4);
  return im;
})();

// ---------- the "what if" ghost dam: one translucent block filling the canyon, dashed outline, cracks, shatter
const ghostG = new THREE.Group(); world.add(ghostG);
const OUT = [[-22.5, RIM], [-22.5, 17], [-17.5, 17], [-17.5, 11], [-12.5, 11], [-12.5, 5], [-7.5, 5], [-7.5, 0], [7.5, 0], [7.5, 5], [12.5, 5], [12.5, 11], [17.5, 11], [17.5, 17], [22.5, 17], [22.5, RIM]];
const clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
const ghostTex = tex16(() => mul(pick(['#ff9a3c', '#ffa84a', '#f58f34', '#ffb45a'].map(C)), .95 + rnd() * .1)); ghostTex.repeat.set(.5, .5);
const ghostMat = new THREE.MeshBasicMaterial({ map: ghostTex, transparent: true, opacity: .85, depthWrite: false, clippingPlanes: [clipPlane] });
{
  const sh = new THREE.Shape(); OUT.forEach(([x, y], k) => k ? sh.lineTo(x, y) : sh.moveTo(x, y));
  const g = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 15, bevelEnabled: false }), ghostMat); g.position.z = -14; ghostG.add(g);
  const dashes = []; const pts = OUT.concat([OUT[0]]);
  for (let k = 0; k < pts.length - 1; k++) { const [ax, ay] = pts[k], [bx, by] = pts[k + 1]; const L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(L / 1.6));
    for (let j = 0; j < n; j++) { const f = (j + .25) / n, x = lerp(ax, bx, f), y = lerp(ay, by, f); dashes.push(ax === bx ? [x, y, 1.15, .45, .8, .3] : [x, y, 1.15, .8, .45, .3]); } }
  inst(ghostG, basic(0xffffff, { clippingPlanes: [clipPlane] }), dashes, { cast: false, receive: false });
}
const inCanyon = (x, y) => y >= 0 && y < RIM && Math.abs(x) < (y < 5 ? 7.5 : y < 11 ? 12.5 : y < 17 ? 17.5 : 22.5);
const cracks = [];
[[-3, 22.5, 1], [4, 23, 2], [-13, 18, 3], [13, 17.5, 4], [0, 14, 5], [-9, 21, 6], [-6, 9, 8], [-1, 7.5, 9], [-10, 10, 10]].forEach(([x0, y0, s]) => {
  let x = x0, y = y0, dir = hash2(s, 1, 3) > .5 ? 1 : -1; const cells = [];
  for (let k = 0; k < 20; k++) { cells.push([x, y]); if (k % 2) y -= 1; else { x += dir; if (hash2(s, k, 7) > .6) dir = -dir; } if (!inCanyon(x, y)) break; }
  cracks.push(cells);
});
const crackIM = inst(ghostG, basic(0x3a1d0c), cracks.flat().map(() => [0, 0, 0, 0, 0, 0]), { cast: false, receive: false });
const shards = []; for (let x = -21; x <= 21; x += 3) for (let y = 1.5; y < RIM; y += 3) for (const z of [-.6, -4]) if (inCanyon(x, y)) { const h = (k) => hash2(x * 7 + 100, y * 13 + z * 3, k); shards.push({ x, y, z, vx: x / 22 * 4 + (h(1) - .5) * 3, vy: 1 + h(2) * 4, vz: -1 - h(3) * 2.5, sp: (h(4) - .5) * 9, s: 2.2 + h(5) * .6 }); }
const shardMat = new THREE.MeshBasicMaterial({ color: 0xff9a3c, transparent: true, opacity: .45, depthWrite: false });
const shardIM = inst(world, shardMat, shards.map(() => [0, 0, 0, 0, 0, 0]), { cast: false, receive: false });
const sunBox = box(world, basic(0xffe066, { fog: false }), 0, 0, 0, 16, 16, 1, { cast: false, receive: false });

// ---------- S06/S07 rig: two neighbouring front-row columns with keyed (stepped) sides
const rig = new THREE.Group(); world.add(rig);
const JX = 7.5, KEY = .22, A_TOP = 13, B_BASE = 5, B_TOP = 10;
const eK = (k) => (k >= B_BASE && k < B_TOP) ? JX + (k % 2 ? KEY : -KEY) : JX;
const rigA = new THREE.Group(), rigB = new THREE.Group(); rig.add(rigA, rigB);
rigA.position.set(5, 0, 0); rigB.position.set(10, B_BASE, 0);
for (let k = 0; k < A_TOP; k++) B(rigA, M.rig, 2.5 - 5, k, -3, eK(k) - 5, k + 1, 1);
for (let k = B_BASE; k < B_TOP; k++) B(rigB, M.rig, eK(k) - 10, k - B_BASE, -3, 12.5 - 10, k - B_BASE + 1, 1);
const JSEG = []; for (let k = B_TOP - 1; k >= B_BASE; k--) { JSEG.push([eK(k), k + 1, eK(k), k]); if (k > B_BASE) JSEG.push([eK(k), k, eK(k - 1), k]); }
let JL = 0; JSEG.forEach((s) => { s.l0 = JL; s.len = Math.hypot(s[2] - s[0], s[3] - s[1]); JL += s.len; });
const gapIM = inst(rig, M.gapDark, JSEG.map(() => [0, 0, 0, 0, 0, 0]), { cast: false, receive: false });
const groutIM = inst(rig, M.grout, JSEG.map(() => [0, 0, 0, 0, 0, 0]), { cast: false, receive: false });
const groutDrip = inst(rig, M.grout, new Array(10).fill([0, 0, 0, 0, 0, 0]), { cast: false, receive: false });
function drawPath(im, upto, w, z) {
  JSEG.forEach((s, i) => {
    const f = clamp((upto - s.l0) / s.len, 0, 1);
    if (f <= 0) { im.setMatrixAt(i, ZERO); return; }
    const x0 = s[0], y0 = s[1], x1 = lerp(s[0], s[2], f), y1 = lerp(s[1], s[3], f);
    im.setMatrixAt(i, m4.compose(v4.set((x0 + x1) / 2, (y0 + y1) / 2, z), QI, s4.set(Math.abs(x1 - x0) + w, Math.abs(y1 - y0) + w, .04)));
  });
  im.instanceMatrix.needsUpdate = true;
}

// dust from each landing form, concrete spatter from the first pour, frost puff on "ice-cold"
puffs(world, [
  ...EV.map((e) => { const c = colAt(e.r, e.i); return { t: e.te - .3, x: (c.x0 + c.x1) / 2, y: c.top0 + c.ev.indexOf(e), z: c.z1, n: 18, r: 1.0, s: .28, col: '#c9b79a', flat: .5 }; }),
  ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((k) => ({ t: T.pour + .25 + k * .18, x: (hash2(k, 1, 4) - .5) * .8, y: HL + 1.3, z: -1, n: 6, r: .35, s: .14, col: '#8e8b85' })),
  { t: T.ice, x: 0, y: HL + .6, z: HZ1 + .2, n: 16, r: .5, s: .12, col: '#f2fbff', g: -.6 },
], 140);

// ============================================================ SET 2: x-ray of one column (S05, S07b)
const xr = set({ bg: 0x22374c, fog: [26, 75], ground: null, light: .75 });
const NLX = 6;
{
  const dimR = wmat(rockA.n, { top: rockTop.n, color: 0x6a7890 }), dimG = wmat(gravel.n, { color: 0x6a7890 });
  B(xr, dimR, -40, -12, -40, 3.1, 0, 30, { cast: false });
  B(xr, dimR, 3.1, -12, -40, 6.6, -1.0, 30, { cast: false });
  B(xr, dimG, 6.6, -12, -40, 40, -1.8, 30, { cast: false });
  B(xr, M.water, 6.6, -1.8, -40, 13, -1.35, 30, { cast: false });
  B(xr, M.rockB, 13, -12, -40, 40, 6, 30, { cast: false });
  for (let k = 0; k < 6; k++) B(xr, dimR, -40, k * 4, -46, 40, k * 4 + 4, -36, { cast: false });
}
const xrLayerMat = new THREE.MeshLambertMaterial({ color: 0xc8c4bb, transparent: true, opacity: .2, depthWrite: false, emissive: 0x000000 });
for (let k = 0; k < NLX; k++) B(xr, xrLayerMat, -2.5, k, -2.5, 2.5, k + 1, 2.5, { cast: false, receive: false });
{
  const e = [], t = .06;
  for (let k = 0; k <= NLX; k++) for (const [x, z] of [[-2.5, 0], [2.5, 0]]) e.push([x, k, z, t, t, 5]);
  for (let k = 0; k <= NLX; k++) for (const z of [-2.5, 2.5]) e.push([0, k, z, 5, t, t]);
  for (const x of [-2.5, 2.5]) for (const z of [-2.5, 2.5]) e.push([x, NLX / 2, z, t, NLX, t]);
  inst(xr, basic(0xbfeaff), e, { cast: false, receive: false });
}
const xrCoils = [];
for (let k = 0; k < NLX; k++) {
  const pl = coil(2.0, -2.0, [1.8, .6, -.6, -1.8], k + .5);
  pl.P.unshift(V3(2.9, k + .5, 1.9)); Object.assign(pl, path(pl.P));
  const list = along(pl, .14, .14);
  const im = inst(xr, new THREE.MeshLambertMaterial({ color: 0xffffff }), list, { colors: true, cast: false });
  const water = inst(xr, basic(0xffffff), new Array(16).fill([0, 0, 0, 0, 0, 0]), { colors: true, cast: false, receive: false });
  xrCoils.push({ pl, list, im, water });
}
const riserPL = path([V3(3.6, .3, 1.9), V3(2.9, .3, 1.9), V3(2.9, NLX - .5, 1.9)]);
const riserIM = inst(xr, M.iron, along(riserPL, .2, .2), { colors: true, cast: false });
const riserWater = inst(xr, basic(0xffffff), new Array(14).fill([0, 0, 0, 0, 0, 0]), { colors: true, cast: false, receive: false });
// the small boxy cooling plant by the river: plain, no sign
const plantG = new THREE.Group(); xr.add(plantG);
const plantMat = lam(tex16((x, y) => mul(pick(['#c9c3b6', '#c2bcae', '#cfc9bc'].map(C)), (x === 0 || y === 0 ? .86 : .95) + rnd() * .08)));
B(plantG, plantMat, 3.5, -1.0, .6, 6.3, .6, 3.0); B(plantG, M.dark, 3.4, .6, .5, 6.4, .8, 3.1);
B(plantG, M.iron, 5.3, .8, 1.2, 5.8, 1.5, 1.7); B(plantG, M.dark, 4.1, -.7, 3.0, 4.9, .1, 3.05, { cast: false });
const frostList = [[4.1, 0.9, 1.2, 0.5, 0.2, 0.5], [4.9, 0.9, 2.3, 0.6, 0.2, 0.4], [6, 0.9, 2.6, 0.4, 0.2, 0.4], [3.8, 0.9, 2.6, 0.4, 0.2, 0.5], [5.55, 1.6, 1.45, 0.55, 0.2, 0.55], [3.6, 0, 3.02, 0.3, 0.7, 0.06], [6.1, -0.3, 3.02, 0.3, 0.9, 0.06], [4.7, 0.5, 3.02, 1.6, 0.15, 0.06]];
const plantFrost = inst(plantG, basic(0xf2fbff), frostList, { cast: false });
puffs(xr, frostList.map((f, k) => ({ t: T.then + .05 + k * .04, x: f[0], y: f[1], z: f[2], n: 5, r: .25, s: .07, col: '#f4fcff' })), 60);
const RIVER_C = new THREE.Color(0x7d8a3a), ICE_C = new THREE.Color(0x9fe8ff), PIPE_C = new THREE.Color(0xd8dde2), GROUT_C = new THREE.Color(0x8f8a80);
const ORANGE = new THREE.Color(0xff7a2a), BLACK = new THREE.Color(0x000000), WHITE = new THREE.Color(0xffffff);
function updXray(t, phase) {
  const cc = new THREE.Color();
  const water = phase === 'cool' ? (t < T.river ? null : t < T.chilled ? RIVER_C : RIVER_C.clone().lerp(ICE_C, smooth(T.chilled, T.chilled + .5, t))) : ICE_C;
  xrCoils.forEach((cl, k) => {
    // S05: layers drop in and light up bottom to top; S07b: every coil fills with grout, bottom to top
    const tk = T.s05 + .12 + k * .14, g = phase === 'cool' ? drop(t, tk, .18, 1.2, .3) : { vis: true, y: 0, sy: 1, sxz: 1 };
    const fl = phase === 'cool' ? Math.max(0, 1 - (t - tk) / .35) * (t >= tk ? 1 : 0) : 0;
    const gf = phase === 'grout' ? (t - (T.hundreds + k * .27)) / .38 : -1;
    cl.list.forEach((b, i) => {
      if (!g.vis) { cl.im.setMatrixAt(i, ZERO); return; }
      cl.im.setMatrixAt(i, m4.compose(v4.set(b[0], b[1] + g.y, b[2]), QI, s4.set(b[3] * g.sxz, b[4] * g.sy, b[5] * g.sxz)));
      cc.copy(PIPE_C).lerp(WHITE, fl); if (gf > 0 && b[6] / cl.pl.L < gf) cc.copy(GROUT_C); cl.im.setColorAt(i, cc);
    });
    cl.im.instanceMatrix.needsUpdate = true; cl.im.instanceColor.needsUpdate = true;
    for (let j = 0; j < 16; j++) {
      const u = ((t * .22 + j / 16 + k * .07) % 1), s = u * cl.pl.L;
      if (!(water && g.vis && !(gf > 0 && u < gf))) { cl.water.setMatrixAt(j, ZERO); continue; }
      const p = pathAt(cl.pl, s); cl.water.setMatrixAt(j, m4.compose(v4.set(p.x, p.y + .09, p.z), QI, s4.set(.17, .1, .17)));
      cl.water.setColorAt(j, cc.copy(water).multiplyScalar(.9 + .3 * Math.sin(t * 9 + j)));
    }
    cl.water.instanceMatrix.needsUpdate = true; if (cl.water.instanceColor) cl.water.instanceColor.needsUpdate = true;
  });
  const rg = phase === 'grout' ? (t - (T.hundreds - .25)) / .3 : -1;
  along(riserPL, .2, .2).forEach((b, i) => riserIM.setColorAt(i, cc.copy(rg > 0 && b[6] / riserPL.L < rg ? GROUT_C : PIPE_C)));
  riserIM.instanceColor.needsUpdate = true;
  for (let j = 0; j < 14; j++) {
    const u = ((t * .3 + j / 14) % 1); if (!water || (rg > 0 && u < rg)) { riserWater.setMatrixAt(j, ZERO); continue; }
    const p = pathAt(riserPL, u * riserPL.L); riserWater.setMatrixAt(j, m4.compose(v4.set(p.x, p.y, p.z + .12), QI, s4.set(.13, .13, .1))); riserWater.setColorAt(j, cc.copy(water));
  }
  riserWater.instanceMatrix.needsUpdate = true; if (riserWater.instanceColor) riserWater.instanceColor.needsUpdate = true;
  const glow = phase === 'cool' ? 1 - smooth(T.grey, T.grey + .65, t) : 0;   // the column's heat glow fades to plain grey on "water."
  xrLayerMat.emissive.copy(BLACK).lerp(ORANGE, glow * .6); xrLayerMat.opacity = .12 + .14 * glow;
  const fr = phase === 'cool' ? smooth(T.then, T.then + .4, t) : 1;          // the plant frosts over on "then"
  plantMat.color.setRGB(1, 1, 1).lerp(new THREE.Color(0xcfeefc), fr);
  frostList.forEach((f, k) => { const g = phase === 'cool' ? drop(t, T.then + .05 + k * .04, .14, .8, .3) : { vis: true, y: 0, sy: 1, sxz: 1 }; plantFrost.setMatrixAt(k, g.vis ? m4.compose(v4.set(f[0], f[1] + g.y, f[2]), QI, s4.set(f[3] * g.sxz, f[4] * g.sy, f[5] * g.sxz)) : ZERO); });
  plantFrost.instanceMatrix.needsUpdate = true;
}

// ============================================================ per-frame world update
let lastSeam = -1;
function updWorld(t, shot) {
  const final = t >= T.s08, whatif = shot.tag === 'whatif', rigOn = !!shot.rig;
  damG.visible = !whatif; ghostG.visible = whatif; shardIM.visible = whatif; sunBox.visible = whatif;
  rig.visible = rigOn; man.visible = whatif || rigOn;
  setWhatIf(whatif);
  M.water.userData.offU.value.set(0, -t * .9);
  if (whatif) {   // the pixel sun races across the sky again and again (day after day)
    const f = .35 + clamp((t - T.sun0) / (T.sun1 - T.sun0), 0, 1) * 4.15, ph = f % 1;
    sunBox.position.set(lerp(-150, 150, ph), 15 + 55 * Math.sin(Math.PI * ph), -320);
    const k = t > T.sun0 && t < T.sun1 + .1 ? .55 + .45 * Math.sin(Math.PI * ph) : 1;
    if (k < 1) { SKYU.hemi.intensity *= k; SKYU.sun.intensity *= k; SKYU.top.lerp(new THREE.Color(0x1d2742), 1 - k); SKYU.hor.lerp(new THREE.Color(0x56607a), (1 - k) * .8); }
    updGhost(t);
  } else {
    const seamK = final ? 1 - smooth(T.became, T.wall - .05, t) : 1;   // seams and lift lines fade when the dam becomes one wall
    if (Math.abs(seamK - lastSeam) > .004) { concTex.userData.draw(seamK); lastSeam = seamK; }
    M.seam.opacity = seamK; slotFrame.opacity = seamK; slotPlug.visible = seamK < .5;
    let n = 0, o = 0;
    cols.forEach((c) => {
      const hide = rigOn && c.r === 2 && (c.i === 1 || c.i === 2);
      const st = colState(c, t, final), top = st.h;
      c.body.visible = !hide; c.body.position.y = (c.base + top) / 2; c.body.scale.y = top - c.base;
      c.fill.visible = !hide && st.fill !== 0; if (st.fill > 0) { c.fill.position.y = top + st.fill / 2; c.fill.scale.y = st.fill; } else if (st.fill < 0) { c.fill.visible = false; c.body.scale.y = top - c.base - st.fill; c.body.position.y = (c.base + top - st.fill) / 2; }
      c.form.visible = !hide && !!st.form && st.form.g.vis && st.form.off < 1;
      if (c.form.visible) { const f = st.form; c.form.position.y = f.y + f.g.y + f.off * 3; c.form.scale.set(1, f.g.sy * (1 - f.off * .2), 1); }
      const sx = c.x0 + .05, zf = c.z1 + .012;
      seamIM.setMatrixAt(n++, hide ? ZERO : m4.compose(v4.set(sx, (c.base + top) / 2, zf), QI, s4.set(.1, top - c.base, .02)));
      seamIM.setMatrixAt(n++, hide ? ZERO : m4.compose(v4.set(sx, top + .012, (c.z0 + c.z1) / 2), QI, s4.set(.1, .02, c.z1 - c.z0)));
      seamIM.setMatrixAt(n++, hide ? ZERO : m4.compose(v4.set(c.x1 - .05, (c.base + top) / 2, zf), QI, s4.set(.1, top - c.base, .02)));
      const fa = t - (T.blocks + (c.i + 4) * .035 + c.r * .05), on = !final && fa > 0 && fa < .55;   // yellow outline flash on "blocks."
      const w = on ? (fa < .06 ? .25 : fa < .12 ? .6 : .45) : 0, z2 = c.z1 + .03;
      const rect = [[c.x0, (c.base + top) / 2, w, top - c.base + w], [c.x1, (c.base + top) / 2, w, top - c.base + w], [(c.x0 + c.x1) / 2, top, c.x1 - c.x0 + w, w], [(c.x0 + c.x1) / 2, c.base, c.x1 - c.x0 + w, w]];
      rect.forEach(([x, y, a, b]) => outlineIM.setMatrixAt(o++, on && !hide ? m4.compose(v4.set(x, y, z2), QI, s4.set(a, b, .05)) : ZERO));
    });
    seamIM.instanceMatrix.needsUpdate = true; outlineIM.instanceMatrix.needsUpdate = true;
    updHero(t, final);
    updBuckets(t, final);
  }
  if (rigOn) updRig(t);
}
const waterC = new THREE.Color();
function updHero(t, final) {
  const s01 = t < T.s02;
  heroForm.visible = s01; newCoil.visible = s01;
  const f = final ? 1 : s01 ? easeOut((t - (T.pour + .2)) / (T.poured - T.pour - .2)) : 1;   // pour: fills from "built," and is level by "concrete."
  const top = final ? 16 : HL + 2;
  const settle = s01 && t > T.poured ? .05 * Math.exp(-(t - T.poured) * 10) * Math.sin((t - T.poured) * 30) : 0;
  heroFill.visible = !final && f > 0; heroFill.scale.y = Math.max(.001, f + settle); heroFill.position.y = HL + 1 + (f + settle) / 2;
  heroUpper.visible = final; heroUpper.scale.y = top - (HL + 1); heroUpper.position.y = (HL + 1 + top) / 2;
  heroFill.material = t < T.s03 ? heroFillMat : M.conc;
  const glow = !s01 && t < T.s03 ? smooth(T.heat - .1, T.heat + .7, t) : 0;
  glowMat.opacity = .55 * glow; heroFillMat.emissive.setRGB(.42 * glow, .14 * glow, .02 * glow);
  ghostCoilMat.opacity = !s01 && !final ? .55 * (1 - smooth(T.fadeCoil, T.heat + .3, t)) : 0; ghostCoil.visible = ghostCoilMat.opacity > .01;
  const sh = !s01 && t < T.s03 ? smooth(T.shimmer - .15, T.shimmer + .2, t) : 0; shim.visible = sh > 0; shimMat.opacity = .7 * sh;
  for (let k = 0; k < 26; k++) { const a = ((t * .9 + hash2(k, 1, 9)) % 1), x = (hash2(k, 2, 9) - .5) * 4.4 + .25 * Math.sin(t * 7 + k), z = (hash2(k, 3, 9) - .5) * 3.4 - 1; shim.setMatrixAt(k, m4.compose(v4.set(x, HL + 2.1 + a * 2.6, z), QI, s4.setScalar(.16 * (1 - a * .6)))); }
  shim.instanceMatrix.needsUpdate = true;
  for (let k = 0; k < 9; k++) {   // cut-away strip: ice-blue water pulsing; grout-grey at the end
    if (final) { slotWater.setMatrixAt(k, ZERO); continue; }
    const u = ((t * .45 + k / 9) % 1), x = -2.0 + u * 4.0;
    slotWater.setMatrixAt(k, m4.compose(v4.set(x, HL + .5, .84), QI, s4.set(.22, .12, .04)));
    slotWater.setColorAt(k, waterC.set(0x9fe8ff).multiplyScalar(.85 + .35 * Math.max(0, Math.sin(t * 6 - k * .8))));
  }
  slotWater.instanceMatrix.needsUpdate = true; if (slotWater.instanceColor) slotWater.instanceColor.needsUpdate = true;
  for (let k = 0; k < slotPipe.count; k++) slotPipe.setColorAt(k, waterC.set(final ? 0xa9a59c : 0xffffff));
  slotPipe.instanceColor.needsUpdate = true;
  frost.visible = !final;
  for (let k = 0; k < 18; k++) { const a = ((t * .5 + hash2(k, 4, 2)) % 1), x = (hash2(k, 5, 2) - .5) * 3.8 + .15 * Math.sin(t * 3 + k); frost.setMatrixAt(k, m4.compose(v4.set(x, HL + .7 + a * 1.4, HZ1 + .15 + a * .9), QI, s4.setScalar(.13 * (1 - a)))); }
  frost.instanceMatrix.needsUpdate = true;
}
function updBuckets(t, final) {
  buckets.forEach((b) => { b.visible = false; });
  const pose = (b, x, y, z, tipA) => { b.visible = true; b.position.set(x, y, z); b.userData.tip.rotation.z = tipA; };
  let sn = 0;
  const pourStream = (x0, y0, z0, y1, a) => { if (a <= 0) return; for (let k = 0; k < 10 && sn < 60; k++) { const u = ((t * 3.2 + k / 10) % 1), y = lerp(y0, y1, u); stream.setMatrixAt(sn++, m4.compose(v4.set(x0 + .12 * Math.sin(k * 2.1 + t * 9), y, z0 + .1 * Math.cos(k * 1.7)), QI, s4.setScalar(.34 * a * (1 - u * .3)))); } };
  if (!final && t < T.s02) {   // S01: swings in from the top of frame, tips on "built,", pours, rights itself and rises away
    const b = buckets[0], sw = easeOut(t / 1.1), wob = Math.exp(-t * 2.2) * Math.sin(t * 5.5) * .25;
    const x = lerp(3.8, .45, sw) + wob, up = smooth(T.poured - .15, T.poured + .8, t) * 9;
    const tip = smooth(T.pour - .05, T.pour + .3, t) * 2.0 * (1 - smooth(T.poured - .5, T.poured - .1, t));
    pose(b, x, HL + 6.7 + (1 - sw) * 3.5 + up, -1, tip);
    const a = smooth(T.pour + .15, T.pour + .3, t) * (1 - smooth(T.poured - .55, T.poured - .35, t));
    pourStream(x - .45, HL + 3.9, -1, HL + 1.2 + easeOut((t - T.pour) / 2.4), a);
  }
  if (!final && t >= T.s04 - .5 && t < T.s05) {
    EV.slice(0, 6).forEach((e, k) => {
      const c = colAt(e.r, e.i), b = buckets[k], h = c.top0 + c.ev.indexOf(e);
      const tin = easeOut((t - (e.te - .75)) / .55), tout = smooth(e.te + .65, e.te + 1.3, t);
      if (t < e.te - .75 || tout >= 1) return;
      const tip = smooth(e.te - .1, e.te + .12, t) * 2.0 * (1 - smooth(e.te + .45, e.te + .7, t));
      const cx = (c.x0 + c.x1) / 2 + .45, cz = (c.z0 + c.z1) / 2;
      pose(b, cx + (1 - tin) * 2.5, h + 6.4 + (1 - tin) * 8 + tout * 12, cz, tip);
      const a = smooth(e.te, e.te + .1, t) * (1 - smooth(e.te + .45, e.te + .6, t));
      pourStream(cx - .45, h + 3.7, cz, h + .3, a);
    });
  }
  for (let k = sn; k < 60; k++) stream.setMatrixAt(k, ZERO);
  stream.instanceMatrix.needsUpdate = true;
}
function updGhost(t) {   // the ghost dam rises, cracks spread, it shatters into cubes that fade
  clipPlane.constant = easeOut((t - T.s03 - .05) / 1.15) * RIM + .01;
  const shattered = t >= SHATTER;
  ghostG.children[0].visible = ghostG.children[1].visible = !shattered; crackIM.visible = !shattered;
  ghostMat.opacity = .86 - .1 * smooth(T.century, T.sun1, t) + .03 * Math.sin(t * 6);
  let n = 0; const cp = smooth(T.crack, SHATTER, t);
  cracks.forEach((cells) => cells.forEach(([x, y], k) => { crackIM.setMatrixAt(n++, cp * cells.length > k ? m4.compose(v4.set(x, y, 1.2), QI, s4.set(.92, .92, .2)) : ZERO); }));
  crackIM.instanceMatrix.needsUpdate = true;
  const a = t - SHATTER;
  shardMat.opacity = shattered ? .5 * (1 - smooth(.15, .75, a)) : 0;
  shards.forEach((s, i) => {
    if (!shattered || a > .8) { shardIM.setMatrixAt(i, ZERO); return; }
    q4.setFromEuler(e4.set(s.sp * a, s.sp * a * .6, s.sp * a * .3));
    shardIM.setMatrixAt(i, m4.compose(v4.set(s.x + s.vx * a, s.y + s.vy * a - 14 * a * a, s.z + s.vz * a), q4, s4.setScalar(s.s * (1 - .3 * a))));
  });
  shardIM.instanceMatrix.needsUpdate = true;
  // the worker at the base, tiny for scale; steps back (away from the dam) as the cracks spread
  const step = easeOut((t - T.crack) / .45), P = man.userData;
  man.position.set(-9, 5, 6 + step * 1.2); man.rotation.y = 0; man.scale.setScalar(.42);
  const sw = Math.sin(clamp((t - T.crack) / .45, 0, 1) * Math.PI * 2) * .5;
  P.legL.rotation.x = sw; P.legR.rotation.x = -sw; P.armL.rotation.set(-.3 * step, 0, .25 * step); P.armR.rotation.set(-.3 * step, 0, -.25 * step);
  P.head.rotation.set(-.35 + .03 * Math.sin(t * 2), 0, 0);
  hose.visible = false;
}
function updRig(t) {   // S06/S07: columns cool and shrink, a thin gap draws top to bottom; the worker pumps grout into it
  const s = 1 - .015 * easeOut((t - T.cooled) / .9), sy = 1 - (1 - s) * .2;
  rigA.scale.set(s, sy, 1); rigB.scale.set(s, sy, 1); rigB.position.y = B_BASE;
  drawPath(gapIM, easeIO((t - T.leaving) / .85) * JL, .045, 1.006);
  const gl = t >= T.s07 ? easeIO((t - T.cement) / (T.gapEnd - T.cement)) * JL : 0;
  drawPath(groutIM, gl, .055, 1.012);
  for (let k = 0; k < 10; k++) {
    if (!(t >= T.cement - .1 && t < T.gapEnd + .3)) { groutDrip.setMatrixAt(k, ZERO); continue; }
    if (k < 6) { const u = ((t * 2.6 + k / 6) % 1); groutDrip.setMatrixAt(k, m4.compose(v4.set(JX + .55 - u * .45, B_TOP + .75 - u * .7, .6), QI, s4.setScalar(.13))); }
    else { const p = new THREE.Vector3(JX, B_TOP, 1.0); JSEG.forEach((sg) => { if (gl >= sg.l0 && gl <= sg.l0 + sg.len) { const f = (gl - sg.l0) / sg.len; p.set(lerp(sg[0], sg[2], f), lerp(sg[1], sg[3], f), 1.02); } }); groutDrip.setMatrixAt(k, m4.compose(v4.set(p.x + (k - 7.5) * .04, p.y + (k - 6) * .05, 1.03), QI, s4.setScalar(.12))); }
  }
  groutDrip.instanceMatrix.needsUpdate = true;
  man.visible = t >= T.s07;   // the worker on top of the lower column, bracing the hose at the top of the gap (S07 only)
  const P = man.userData; man.scale.setScalar(.44); man.position.set(JX + 1.25, B_TOP, .25); man.rotation.y = -Math.PI / 2 + .45;
  P.legL.rotation.set(.15, 0, 0); P.legR.rotation.set(-.2, 0, 0);
  const brace = .04 * Math.sin(t * 7);
  P.armL.rotation.set(-1.15 + brace, 0, -.1); P.armR.rotation.set(-1.05 + brace, 0, .1);
  P.head.rotation.set(.35, 0, 0);
  hose.visible = true;
}
each((t, s) => { if (s.set === world) updWorld(t, s); else updXray(t, s.tag); });

// ============================================================ shots (cuts on line and word times)
const camS01 = (t) => { const p = easeIO((t - .5) / (T.s02 - .5)); return [V3(lerp(1.6, 8, p), lerp(13.2, 18, p), lerp(7.8, 36, p)), V3(lerp(0, -1, p), lerp(8.4, 10.5, p), lerp(.2, -4, p)), lerp(8, 30, p)]; };
// S01: close on the cut-away block and the open form; the bucket pours; pull back to the canyon
shot(0, world, camS01);
// S02: push in on the fresh block as it glows
shot(T.s02, world, (t) => { const p = easeIO((t - T.s02) / (T.s03 - T.s02)); return [V3(lerp(5.5, 4.2, p), lerp(15, 13.8, p), lerp(15, 12, p)), V3(0, 9.4, -1), 7]; });
// S03: what if: extreme wide, tilting up as the ghost rises
shot(T.s03, world, (t) => { const p = easeIO((t - T.s03) / (T.s03b - T.s03)); return [V3(0, lerp(9, 12, p), 92), V3(0, lerp(6.5, 9, p), 0), 30]; }, { sky: 'whatif', tag: 'whatif' });
// S03b: lower, closer: the worker for scale under the ghost, cracks, shatter
shot(T.s03b, world, (t) => { const u = t - T.s03b; return [V3(-11.5 - .1 * u, 7.2, 19 - .5 * u), V3(-8.5, 5.6, 2), 12]; }, { sky: 'whatif', tag: 'whatif' });
// S04: wide, panning right as forms fill and columns rise; zooms through at the end
shot(T.s04, world, (t) => { const p = easeIO((t - T.s04) / (T.s05 - T.s04 - .3)); const lx = lerp(-7, 7, p); const z = smooth(T.s05 - .32, T.s05, t); return [V3(lx - 3 + 2 * z, lerp(21, 13, z), lerp(58, 6, z * z)), V3(lx, 12.5 - 1.5 * z, -4), 40]; });
// S05: x-ray cutaway of one column, pushing in
shot(T.s05, xr, (t) => { const u = (t - T.s05) / (T.s06 - T.s05), z = 1 - easeOut((t - T.s05) / .35); return [V3(lerp(-2.6, -2.2, u), lerp(6.4, 5.8, u) - z * 1.5, lerp(26, 22.5, u) - z * 8), V3(1.8, 1.2, 0), 10]; }, { tag: 'cool' });
// S06: close, static, on the joint between two columns
shot(T.s06, world, () => [V3(8.8, 9.8, 17.5), V3(7.6, 7.9, 0), 6], { rig: true });
// S07: medium; starts on the worker at the top of the gap, tilts down the gap as grout fills it
shot(T.s07, world, (t) => { const p = easeIO((t - T.s07) / (T.s07b - T.s07)); return [V3(lerp(10.4, 9.4, p), lerp(13.2, 9.8, p), lerp(12, 15.5, p)), V3(lerp(8.3, 7.7, p), lerp(10.4, 7.4, p), 0), 5]; }, { rig: true });
// S07b: x-ray again: every coil fills with grout, bottom to top
shot(T.s07b, xr, (t) => { const u = (t - T.s07b) / (T.s08 - T.s07b); return [V3(lerp(4.4, 3.8, u), lerp(6.8, 6.3, u), lerp(15, 13.6, u)), V3(-.2, 2.8, 0), 10]; }, { tag: 'grout' });
// S08: match cut to the first block, solid now; pulls back to one smooth wall at dusk, holds
shot(T.s08, world, (t) => { const p = easeIO((t - T.back) / (T.wall - T.back + .15)); const c0 = camS01(0); return [c0[0].clone().lerp(V3(-4, 32, 78), p).add(V3(0, 0, -.6 * Math.max(0, t - T.wall))), c0[1].clone().lerp(V3(0, 14, -6), p), lerp(8, 42, p)]; }, { sky: 'dusk' });
[[T.poured, .015], [T.blocks, .03], [SHATTER, .06], [T.wall, .05]].forEach(([t, a]) => shake(t, a));
dip(T.s03);

// ------------------------------------------------------------ labels and caption colour
label('726 feet', T.lab726, T.century);
label('Estimate: 125 years', T.century, T.labEnd);
label('1933-1935', T.lab33, T.lab33End);
emph('ice-cold', ['heat', 1], 'century', 'cracked', ['blocks', 1], 'gaps', 'wall');
