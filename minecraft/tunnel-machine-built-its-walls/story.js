// "The Machine That Built Its Tunnel": Bertha, the boring machine that dug Seattle's SR 99 tunnel. Its spinning front end
// cut the ground, a screw carried the dirt back to a conveyor belt, two arms set ten curved concrete panels into a ring, and
// hydraulic jacks pushed against that ring to move the whole machine forward. About a thousand feet in it broke down, and it
// could not back out (its rings were narrower than the machine), so crews dug a 120-foot pit in front of it; it chewed into the
// pit, a crane lifted its front end to the surface, and after repairs it dug on and broke through at the far end, leaving more
// than fourteen hundred rings behind it.
// One set, U: a cut-away diorama under a plain blocky city. Everything with z < 0 is cut away (soil is only built for z >= 0;
// machine, rings and cutter use a clipping plane at z = 0), so the inside of the tunnel shows from the camera side.
// Claim-safe picture choices (writing/02-claim-ledger.md, A1): 1 block ~ one ring (6.5 ft); the machine's radius is drawn a
// little larger than the rings so the difference shows; the shield is far shorter than 326 ft; the pit is a square half-pit
// whose concrete walls drop in first, then the inside is dug (A2); a cradle under the machine in the pit (AP) and the vault; the
// "could not back out" in L08 is a what-if: a yellow outline of the machine's size slides back and stops at the rings (the real
// machine never moves backward); plain buildings with no text, a generic crane, two workers.
const { THREE, at, lineStart, lineEnd, clamp, lerp, smooth, easeIO, easeOut, hash2, V, M, WM, TX, solid, basic, noisy, wmat, B, box,
  inst, group, each, puffs, set, build, person, shot, label, emph, shake, flash, boxGeo, ZERO, DUR } = window.VX;

const L = (i) => lineStart(i), LE = (i) => lineEnd(i);
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3(), e4 = new THREE.Euler();
const P = (x, y, z) => V(x, y, z);

// ------------------------------------------------------------ geometry constants
const YC = -13;                    // tunnel axis height (ground surface at y = 0)
const RS = 4.6, RO = 4.2, RI = 3.85, RM = (RO + RI) / 2;   // shield radius, ring outside / inside / middle
const LS = 9;                      // shield length (front at xf, tail at xf - LS)
const BORE = 4.4;                  // soil cells whose centre is closer than this to the axis are the bore
const ANG = Array.from({ length: 10 }, (_, k) => (18 + 36 * k) * Math.PI / 180);   // panel angles around the axis (0 = top)
const ORDER = [4, 5, 3, 6, 2, 7, 1, 8, 0, 9];                                    // bottom first, alternating sides
const PIT0 = 5, PITW0 = 7, PITW1 = 18, PIT1 = 20;       // pit: front wall [5,7), inside [7,18), far wall [18,20)
const VLT0 = 68, VLTW0 = 70, VLTW1 = 82, VLT1 = 84;     // the far-end vault
const X0 = -45, X1 = 114;                               // soil cell range in x

// ------------------------------------------------------------ timing (word anchors)
const T = {
  walls: at('walls'), dug: at('dug'), spinning: at('spinning'), seattle: at('seattle'), screw: at('screw'), dirt: at('dirt'),
  conveyor: at('conveyor'), L3: L(3), arms: at('arms'), panels: at('panels'), ten: at('ten'), ring1: at('ring'), L5: L(5),
  pushed: at('pushed'), ring2: at('ring', 2), mach3: at('machine', 3), forward: at('forward'), L6: L(6),
  thousand: at('thousand'), broke: at('broke'), L7: L(7), back: at('back'), out: at('out'), L8: L(8), narrower: at('narrower'),
  mach5: at('machine', 5), L9: L(9), hundred: at('hundred'), front2: at('front', 2), L10: L(10), chewed2: at('chewed', 2),
  wall: at('wall', 2), daylight: at('daylight'), L11: L(11), crane: at('crane'), lifted: at('front', 3), surface: at('surface'),
  L12: L(12), started: at('started'), digging: at('digging'), repaired: at('repaired'), L13: L(13), broke2: at('broke', 2),
  north: at('north'), apart: at('apart'), L14: L(14), stood: at('stood'), fourteen: at('fourteen'), every: at('every'),
  mach6: at('machine', 6),
};
// two quick cycles after push B (ring C, push, ring D, push), spread between "forward" and "broke"
const cyc = (k) => T.forward + .15 + (T.broke - T.forward - .15) * k;

// ------------------------------------------------------------ the machine's front x over time (keyframes, eased)
const keys = (K) => (t) => { if (t <= K[0][0]) return K[0][1]; for (let n = 1; n < K.length; n++) if (t <= K[n][0]) return lerp(K[n - 1][1], K[n][1], (K[n][2] || easeIO)((t - K[n - 1][0]) / Math.max(1e-4, K[n][0] - K[n - 1][0]))); return K[K.length - 1][1]; };
const LIN = (k) => k;
const xfK = keys([
  [0, 0], [T.walls + .2, 0], [LE(2), 1, LIN],                                   // push A: slow cutting through L02-L03
  [T.pushed, 1], [T.forward, 2],                                                 // push B (L06)
  [cyc(.27), 2], [cyc(.45), 3],                                                  // push C
  [cyc(.7), 3], [T.broke - .05, 4, easeOut],                                     // push D, stops at "broke": front at x = 4
  [T.front2, 4], [T.wall, 7.3, LIN], [T.daylight + .3, 11, easeOut],                                    // into the pit through its front wall
  [T.started - .2, 11], [LE(12), 15, LIN],                                       // digging again across the pit floor
  [T.L13 - .004, 15], [T.L13, 67, LIN],                                          // (cut) the far end
  [T.broke2 - .25, 67], [T.apart, 73, LIN],                                      // breaks through into the vault
]);
const N60 = Math.ceil(DUR * 60) + 2, XF = new Float32Array(N60);
for (let k = 0; k < N60; k++) XF[k] = xfK(k / 60);
const xf = (t) => xfK(t);
const tail = (t) => xf(t) - LS;
const firstT = (f) => { for (let k = 0; k < N60; k++) if (f(XF[k])) return k / 60; return Infinity; };
// cutter spin: turns while the machine moves (and through the hook), integrated at 60 Hz
const SPIN = new Float32Array(N60); { let a = 0, w = 0; for (let k = 1; k < N60; k++) { const mv = Math.abs(XF[k] - XF[k - 1]) > 1e-5 || (k / 60 < T.walls + .2); w = lerp(w, mv ? 2.6 : 0, .08); a += w / 60; SPIN[k] = a; } }
const spinAt = (t) => SPIN[clamp(Math.round(t * 60), 0, N60 - 1)];
const moving = (t) => Math.abs(xf(t + .03) - xf(t - .03)) > 1e-4;

// ------------------------------------------------------------ the set
const U = set({ sky: 'day', ground: null, fog: [160, 600] });
const fill = new THREE.DirectionalLight(0xfff6ea, .75); fill.position.set(20, 25, -60); U.add(fill);   // light on the cut face
const CLIP = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);     // keeps z >= 0 (constant 1000 = keep everything)
const CLIPFE = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);   // the same for the front end (whole once lifted)
const lamC = (tex, plane = CLIP, o = {}) => new THREE.MeshLambertMaterial({ map: tex, clippingPlanes: [plane], clipShadows: true, side: THREE.DoubleSide, ...o });
const CONC = lamC(TX.concrete), STEEL = lamC(TX.steel), STEELFE = lamC(TX.steel, CLIPFE);
const YEL = lamC(noisy(['#e0a91e', '#d79f17', '#e8b52c', '#cf9714'], .95, .1), CLIPFE);
const DARKFE = lamC(noisy(['#3b3c42', '#36373d', '#404147'], .94, .1), CLIPFE);
const DARK = lamC(noisy(['#3b3c42', '#36373d', '#404147'], .94, .1));
const STEELI = new THREE.MeshLambertMaterial({ map: TX.steel });
const BELT = solid('#2b2b2e'), MUD = solid('#7a573c');

// soil: layer materials for the cut face (per-block for cells, world-UV for the big boxes)
const clayTex = noisy(['#8c7f6a', '#857862', '#938670', '#7d715c']), roadTex = noisy(['#5d5a55', '#57544f', '#64615b']);
const LAYER = (y) => (y > -1 ? 'road' : y > -6 ? 'dirt' : y > -11 ? 'sand' : 'clay');
const CELLM = { road: new THREE.MeshLambertMaterial({ map: roadTex }), dirt: M.dirt, sand: M.sand, clay: new THREE.MeshLambertMaterial({ map: clayTex }) };
const BIGM = { road: wmat(roadTex), dirt: WM.dirt, sand: WM.sand, clay: wmat(clayTex) };
const BANDS = [['road', -1, 0], ['dirt', -6, -1], ['sand', -11, -6], ['clay', -20, -11]];
// big boxes: behind the cell slab (z 5-34), below it, and beyond its ends
for (const [m, y0, y1] of BANDS) {
  B(U, BIGM[m], X0 - 40, y0, 5, X1 + 46, y1, 34);
  B(U, BIGM[m], X0 - 40, y0, 0, X0, y1, 5); B(U, BIGM[m], X1 + 1, y0, 0, X1 + 46, y1, 5);
}
B(U, BIGM.clay, X0 - 40, -50, 0, X1 + 46, -20, 34);

// soil cells (z 0-5, y -20..0): bore cells vanish when the cutter reaches them, pit cells when each layer is dug
const inPit = (i) => i >= PITW0 && i < PITW1, inPitWall = (i) => (i >= PIT0 && i < PITW0) || (i >= PITW1 && i < PIT1);
const inVlt = (i) => i >= VLTW0 && i < VLTW1, inVltWall = (i) => (i >= VLT0 && i < VLTW0) || (i >= VLTW1 && i < VLT1);
const digT = (j) => lerp(T.hundred - .1, T.front2 - .1, (-1 - j) / 19);       // pit layer j dug (top first), inside its finished walls
const wallT = (j) => lerp(T.L9 + .1, T.hundred - .3, (-1 - j) / 19);          // the pit's concrete walls drop in first, top to bottom
const boreAt = (j, k) => Math.hypot(j + .5 - YC, k + .5) < BORE;
const passT = (i) => firstT((x) => x >= i + .2);                                 // cutter reaches column i
const cells = { road: [], dirt: [], sand: [], clay: [] }, lining = [], dusts = [];
for (let i = X0; i < X1; i++) for (let j = -20; j < 0; j++) for (let k = 0; k < 5; k++) {
  const x = i + .5, y = j + .5, z = k + .5, bore = boreAt(j, k), m = LAYER(y);
  if (inVlt(i) && k < 4 && j >= -19) continue;                                  // the vault is already dug
  if (inVltWall(i) || (inVlt(i) && (k === 4 || j === -20))) {                     // vault lining (stands from the start)
    lining.push({ x, y: j, z, m: CONC, t: -5, out: bore && inVltWall(i) && i < VLTW0 ? passT(i) : undefined }); continue;
  }
  let tOut = Infinity;
  if (inPit(i) && k < 4 && j >= -19) tOut = digT(j);
  else if (inPitWall(i) || (inPit(i) && (k === 4 || j === -20))) {             // pit lining replaces the dirt as it is dug
    const floor = inPit(i) && j === -20, td = floor ? digT(-19) + .1 : wallT(j); tOut = td;
    lining.push({ x, y: j, z, m: CONC, t: td + .12, out: bore && i < PITW0 ? passT(i) : undefined });
  } else if (bore) tOut = passT(i);
  if (tOut <= 0) continue;
  cells[m].push({ x, y, z, tOut });
  if (bore && tOut < DUR && (i + j + k) % 3 === 0) dusts.push({ t: tOut, x, y, z: z - .6, n: 6, r: .5, s: .18, col: '#7a573c' });
}
for (const b of lining) if (b.out != null && b.out < DUR && (b.x * 7 + b.y + b.z * 3) % 2 < 1) dusts.push({ t: b.out, x: b.x, y: b.y + .5, z: b.z - .6, n: 8, r: .6, s: .2, col: '#cfcac0' });
for (const m in cells) {
  const list = cells[m]; if (!list.length) continue;
  const im = new THREE.InstancedMesh(boxGeo, CELLM[m], list.length); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; U.add(im);
  const dyn = [];
  list.forEach((c, n) => { im.setMatrixAt(n, m4.compose(v4.set(c.x, c.y, c.z), QI(), s4.set(1, 1, 1))); if (c.tOut < DUR) dyn.push(n); });
  each((t) => { for (const n of dyn) { const c = list[n], u = (t - c.tOut) / .15; im.setMatrixAt(n, u >= 1 ? ZERO : u <= 0 ? m4.compose(v4.set(c.x, c.y, c.z), QI(), s4.set(1, 1, 1)) : m4.compose(v4.set(c.x, c.y + .3 * u, c.z), QI(), s4.setScalar(1 - u))); } im.instanceMatrix.needsUpdate = true; });
}
function QI() { return q4.identity(); }
build(U, lining, { order: 'given', dust: 3, dustCol: '#cfcac0', h0: 1.6 });
puffs(U, dusts, 140);
// cradles in the pit and the vault (the machine rests on them)
B(U, WM.concrete, PITW0, -19, .3, PITW1, YC - RS, 3.8); B(U, WM.concrete, VLTW0, -19, .3, VLTW1, YC - RS, 3.8);

// ------------------------------------------------------------ the city above (plain blocks, no text)
const winM = solid('#3a4656'), bld = (x0, x1, z0, z1, h, m) => { B(U, m, x0, 0, z0, x1, h, z1); for (let y = 1.5; y < h - .5; y += 2) B(U, winM, x0 + .5, y, z0 - .04, x1 - .5, y + .8, z0, { cast: false }); };
const BM = [WM.concrete, WM.brick, wmat(noisy(['#c9b58f', '#c2ae88', '#cfbb95'])), wmat(noisy(['#8f9aa6', '#8792a0', '#97a2ae'])), WM.stone];
for (let x = -70, n = 0; x < 150; n++) {
  const w = 5 + Math.floor(hash2(n, 1, 3) * 5), h = 5 + Math.floor(hash2(n, 2, 3) * 15), z0 = 8 + Math.floor(hash2(n, 3, 3) * 4);
  if (!(x + w > 2 && x < 20)) bld(x, x + w, z0, z0 + 8 + Math.floor(hash2(n, 4, 3) * 6), h, BM[n % BM.length]);
  x += w + 1 + Math.floor(hash2(n, 5, 3) * 2);
}
// two workers at the pit's edge (generic figures)
const w1 = person({ shirt: '#e2702a', pants: '#3d4f6e' }); w1.position.set(3.2, 0, 6.2); w1.rotation.y = Math.PI + .5; U.add(w1);
const w2 = person({ shirt: '#e2702a', pants: '#5b4a3a', skin: 'brown' }); w2.position.set(22.2, 0, 6.6); w2.rotation.y = Math.PI - .6; U.add(w2);

// ------------------------------------------------------------ rings: 10 curved panels each, set by the machine
const ringT = {};   // ring index i (occupies x in [i, i+1]) -> panel landing times
const lin10 = (a, b) => Array.from({ length: 10 }, (_, n) => lerp(a, b, n / 9));
ringT[-9] = lin10(-1.0, T.walls);
ringT[-8] = lin10(T.arms, T.ring1);
ringT[-7] = lin10(cyc(.03), cyc(.25));
ringT[-6] = lin10(cyc(.47), cyc(.68));
ringT[64] = lin10(T.stood, T.mach6);
const auto = (i) => { const tp = firstT((x) => x - LS >= i + 1); return tp === Infinity ? null : Array.from({ length: 10 }, (_, n) => tp - .45 + n * .03); };
const panels = [];
for (let i = X0; i <= 70; i++) {
  const ts = i <= -10 ? Array(10).fill(-9) : ringT[i] || auto(i); if (!ts) continue;
  for (let n = 0; n < 10; n++) panels.push({ i, a: ANG[ORDER[n]], t: ts[n], sched: !!ringT[i] });
}
const pim = new THREE.InstancedMesh(boxGeo, CONC, panels.length); pim.castShadow = true; pim.receiveShadow = true; pim.frustumCulled = false; U.add(pim);
{ const c = new THREE.Color(); panels.forEach((p, n) => pim.setColorAt(n, c.setScalar(((p.i % 2) + 2) % 2 ? .8 : 1))); }
const PW = 2 * RO * Math.tan(Math.PI / 10) * 1.01;
const panelR = (p, t) => { const u = (t - (p.t - .45)) / .45; if (u < 0) return null; if (u < 1) return { r: lerp(1.1, RM, easeIO(u)), s: .85 + .15 * u }; const v = t - p.t, k = .2 * Math.exp(-v * 14) * Math.cos(v * 34); return { r: RM, s: 1, sq: k }; };
each((t) => {
  panels.forEach((p, n) => {
    const st = panelR(p, t); if (!st) { pim.setMatrixAt(n, ZERO); return; }
    q4.setFromEuler(e4.set(p.a, 0, 0));
    pim.setMatrixAt(n, m4.compose(v4.set(p.i + .5, YC + st.r * Math.cos(p.a), st.r * Math.sin(p.a)), q4, s4.set(.97 * st.s, (RO - RI) * (1 - (st.sq || 0)), PW * st.s * (1 + .4 * (st.sq || 0)))));
  });
  pim.instanceMatrix.needsUpdate = true;
});
puffs(U, panels.filter((p) => p.sched && p.t > 0 && Math.sin(p.a) > 0).map((p) => ({ t: p.t, x: p.i + .5, y: YC + (RM - .4) * Math.cos(p.a), z: (RM - .4) * Math.sin(p.a), n: 7, r: .45, s: .15, col: '#d6d2ca' })), 80);

// ------------------------------------------------------------ the machine (local x: front = 0, tail = -LS)
const MACH = group(U, 0, YC, 0);
const prism = (parent, mat, xa, xb, r, th, w) => ANG.forEach((a) => { const m = box(parent, mat, (xa + xb) / 2, r * Math.cos(a), r * Math.sin(a), xb - xa, th, w); m.rotation.x = a; });
const SW = 2 * RS * Math.tan(Math.PI / 10) * 1.01;
prism(MACH, STEEL, -LS, -2.6, RS - .13, .26, SW);                        // the shield body
prism(MACH, STEEL, -LS + 2.0, -LS + 2.35, 3.95, .7, 2.4);                 // thrust ring the jacks push from
const FE = group(U, 0, YC, 0);                                            // the front end (lifted out in L13)
prism(FE, STEELFE, -2.6, -.3, RS - .13, .26, SW);
const bulk = new THREE.Mesh(new THREE.CylinderGeometry(RS - .2, RS - .2, .3, 10).rotateZ(Math.PI / 2), STEELFE); bulk.position.x = -2.4; bulk.castShadow = true; FE.add(bulk);
const CUT = group(FE, 0, 0, 0);
const disc = new THREE.Mesh(new THREE.CylinderGeometry(RS - .05, RS - .05, .4, 10).rotateZ(Math.PI / 2), YEL); disc.castShadow = true; CUT.add(disc);
for (let k = 0; k < 5; k++) { const s = box(CUT, DARKFE, .26, 0, 0, .14, 2 * RS - .3, .55); s.rotation.x = k * Math.PI / 5; }
for (let k = 0; k < 10; k++) for (let r = 1.2; r < RS - .3; r += 1.1) { const a = k * Math.PI / 5; box(CUT, STEELFE, .42, r * Math.cos(a), r * Math.sin(a), .22, .3, .3); }
box(CUT, DARKFE, .4, 0, 0, .4, 1.2, 1.2);
// screw conveyor (turning flights with dirt riding inside) and the belt that runs back down the tunnel
const SA = P(-1.0, -3.4, 1.7), SB = P(-6.8, -1.1, 1.7), SL = SA.distanceTo(SB), SD = SB.clone().sub(SA).normalize();
const SU = new THREE.Vector3(0, 0, 1).cross(SD).normalize(), SVv = SD.clone().cross(SU).normalize();
const FL = 44, fim = new THREE.InstancedMesh(boxGeo, STEELI, FL); fim.castShadow = true; fim.frustumCulled = false; MACH.add(fim);
const DN = 12, dim = new THREE.InstancedMesh(boxGeo, MUD, DN); dim.frustumCulled = false; MACH.add(dim);
B(MACH, BELT, -60, -2.75, 1.25, -6.6, -2.6, 2.65);
for (let x = -9; x > -60; x -= 3) B(MACH, BELT, x - .1, -3.75, 1.85, x + .1, -2.75, 2.05);
B(MACH, BELT, -7.2, -2.6, 1.3, -6.5, -1.2, 2.1);                          // chute from the screw onto the belt
const BN = 40, bim = new THREE.InstancedMesh(boxGeo, MUD, BN); bim.castShadow = true; bim.frustumCulled = false; MACH.add(bim);
each((t) => {
  const sp = spinAt(t) * 1.6;
  for (let n = 0; n < FL; n++) { const s = n / (FL - 1) * SL, a = s * 3.2 - sp; v4.copy(SA).addScaledVector(SD, s).addScaledVector(SU, .5 * Math.cos(a)).addScaledVector(SVv, .5 * Math.sin(a)); fim.setMatrixAt(n, m4.compose(v4, q4.identity(), s4.setScalar(.24))); }
  const run = spinAt(t) * .9;
  for (let n = 0; n < DN; n++) { const s = ((n / DN) * SL + run) % SL; v4.copy(SA).addScaledVector(SD, s); dim.setMatrixAt(n, m4.compose(v4, q4.setFromEuler(e4.set(n, n * 2, 0)), s4.setScalar(.36))); }
  for (let n = 0; n < BN; n++) { const x = -7 - ((n * 1.35 + run * 1.4) % 53); bim.setMatrixAt(n, m4.compose(v4.set(x, -2.4, 1.6 + (n % 3) * .4), q4.setFromEuler(e4.set(0, n, 0)), s4.setScalar(.34 + (n % 2) * .08))); }
  fim.instanceMatrix.needsUpdate = dim.instanceMatrix.needsUpdate = bim.instanceMatrix.needsUpdate = true;
});
// two erector arms at the tail (they take turns swinging the panels of the rings we watch being built)
const sched = panels.filter((p) => p.sched).sort((a, b) => a.t - b.t);
[.3, .75].forEach((ax, which) => {
  const ARM = group(MACH, -LS + ax, 0, 0);
  B(ARM, STEEL, -.18, -.2, -.18, .18, .2, .18);
  const bar = box(ARM, STEEL, 0, .5, 0, .26, 1, .26), grip = box(ARM, DARK, 0, 1, 0, .5, .2, .5);
  const mine = sched.filter((_, n) => n % 2 === which);
  each((t) => {
    const p = mine.find((q) => t >= q.t - .5 && t <= q.t + .12), st = p && panelR(p, t);
    const a = p ? p.a : (which ? 2.0 : 2.6), r = st ? st.r - .25 : 1.5;
    ARM.rotation.x = a; bar.scale.y = r; bar.position.y = r / 2; grip.position.y = r;
  });
});
// jacks between the thrust ring and the front face of the newest ring
const started = (i, t) => (ringT[i] || auto(i) || [Infinity])[0] - .45 <= t;
const ringList = Object.keys(ringT).map(Number).concat([]).sort((a, b) => a - b);
const JA = [36, 72, 108, 144, 216, 252, 288, 324].map((d) => d * Math.PI / 180);
const jim = new THREE.InstancedMesh(boxGeo, STEEL, JA.length * 2); jim.frustumCulled = false; U.add(jim);
const autoCache = {}; const startT = (i) => (autoCache[i] ??= (ringT[i] || auto(i) || [Infinity])[0] - .45);
each((t) => {
  const tl = tail(t); let face = -Infinity;
  for (let i = Math.floor(tl) + 1; i >= Math.floor(tl) - 3; i--) if (startT(i) <= t) { face = i + 1; break; }
  const xb = tl + 2.0, len = clamp(xb - face, .2, 3);
  JA.forEach((a, n) => {
    const y = YC + 4.0 * Math.cos(a), z = 4.0 * Math.sin(a);
    jim.setMatrixAt(2 * n, m4.compose(v4.set(xb - .45, y, z), q4.identity(), s4.set(.9, .36, .36)));
    jim.setMatrixAt(2 * n + 1, m4.compose(v4.set(xb - len / 2, y, z), q4.identity(), s4.set(len, .2, .2)));
  });
  jim.instanceMatrix.needsUpdate = true;
});
jim.material = new THREE.MeshLambertMaterial({ map: TX.iron, clippingPlanes: [CLIP] });
// cutting dust at the face while the machine moves
const cutDust = []; for (let t = .1; t < DUR; t += .16) if (moving(t) || t < T.walls) cutDust.push({ t, x: xf(t) + .5, y: YC + (hash2(Math.round(t * 60), 1, 4) - .5) * 6.5, z: .6 + hash2(Math.round(t * 60), 2, 4) * 2.8, n: 6, r: .5, s: .18, col: '#7a573c' });
puffs(U, cutDust, 90);

// the crane (drops in block by block on "crane") and the front end's lift
const CX = 8.7, CZ = 12, CH = 27, crane = [];
for (let y = 0; y < CH; y++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) crane.push({ x: CX - .5 + a, y, z: CZ - .5 + b, m: '#e0b020' });
for (let z = CZ + 5; z >= -1; z--) crane.push({ x: CX, y: CH, z, m: '#e0b020' });
for (let z = CZ + 3; z <= CZ + 5; z++) crane.push({ x: CX, y: CH - 1, z, m: 'cobble' });
build(U, crane, { t0: T.crane - .45, t1: T.crane + .55, order: 'given', dust: 6, h0: 2 });
const LIFT0 = T.lifted, LIFT1 = T.surface + .3;
const liftY = (t) => (t >= LIFT0 && t < T.L12 ? 22 * easeIO((t - LIFT0) / (LIFT1 - LIFT0)) : 0);
const cable = box(U, solid('#2b2b2e'), CX, 0, -.5, .14, 1, .14);
const hook = box(U, solid('#2b2b2e'), CX, 0, -.5, .7, .4, .7);
// the "what if" ghost of the machine backing out (L09) and the size ring (L10)
const GH = group(U, 0, YC, 0);
prism(GH, new THREE.MeshLambertMaterial({ color: 0xc8d2de, transparent: true, opacity: .4, depthWrite: false, clippingPlanes: [CLIP] }), -LS, -.3, RS - .13, .26, SW);
const CIRC = group(U, 0, YC, 0);
const yl = new THREE.MeshBasicMaterial({ color: 0xffd23a, depthTest: false, fog: false });
for (let n = 0; n < 60; n++) { const a = n / 60 * Math.PI * 2; const m = box(CIRC, yl, 0, RS * Math.cos(a), RS * Math.sin(a), .1, .32, .32); m.renderOrder = 20; }

each((t, s) => {
  const full = s.tag === 'full' || s.tag === 'circle';
  CLIP.constant = full ? 1000 : 0;
  const ly = liftY(t);
  CLIPFE.constant = ly > 0 || (t >= T.crane && t < T.L12) ? 1000 : CLIP.constant;
  const x = xf(t); MACH.position.x = x; FE.position.set(x, YC + ly, 0);
  CUT.rotation.x = -spinAt(t);
  const top = YC + RS + ly, tipY = CH - .5;
  cable.visible = hook.visible = t >= T.crane + .5 && t < T.L12;
  cable.position.set(x - 1.3, (top + tipY) / 2, 0); cable.scale.y = Math.max(.1, tipY - top); hook.position.set(x - 1.3, top + .2, 0);
  GH.visible = false;
  CIRC.visible = s.tag === 'circle'; CIRC.position.x = tail(t) - .3 - 1.1 * smooth(T.back - .35, T.out, t) + (t > T.out ? .05 * Math.sin(t * 60) * Math.exp(-(t - T.out) * 8) : 0);
});

// ============================================================ shots
const fx = (dx, dy, dz) => (t) => P(xf(t) + dx, YC + dy, dz);
const follow = (c, l, ext) => (t) => [fx(...c)(t), fx(...l)(t), ext];
shot(0, U, (t) => { const k = easeIO(t / T.walls); return [P(-5, YC + 1.6, lerp(-36, -31, k)), P(-5, YC - 1.2, 0), 34]; });           // S01 the hook: panels drop into a ring behind the turning cutter
shot(T.walls, U, (t) => { const k = easeIO((t - T.walls) / 2.4); return [P(lerp(-6.5, -5.5, k), YC + 1.6, -13), P(-8.3, YC, .6), 16]; });  // S01b the finished ring at the tail
shot(T.spinning, U, follow([-1.2, 1.2, -13], [.6, -.2, 1], 16));                                                                             // S02 the cutter chews the face
shot(T.seattle, U, [[-4, 4, -58], [-4, -7, 0]], [[-4, 4, -55], [-4, -7, 0]], { ext: 45 });                                                   // S02b the city above, the machine below
shot(T.screw, U, follow([-3.4, -.6, -8.5], [-3.8, -2.4, 1.6], 10));                                                                         // S03 the screw turns
shot(T.dirt, U, follow([-1, -3, -7.5], [-5, -2, 1.6], 10));                                                                                  // S03a along the screw
shot(T.L3, U, (t) => [P(tail(t) + 1.5, YC + .8, -14), P(tail(t) + .6, YC, 1), 14]);                                                         // S04 the tail
shot(T.arms, U, (t) => [P(tail(t) + 3.6, YC + 1.5, -8.5), P(tail(t) + .5, YC + .3, 1.5), 10]);                                                // S04a the arm swings a panel
shot(T.panels, U, (t) => [P(tail(t) - 2.5, YC - 1.5, -9), P(tail(t) + .5, YC + .5, 1.5), 10]);                                                // S04b from below
shot(T.ten, U, (t) => { const k = easeIO((t - T.ten) / 2.3); return [P(tail(t) - lerp(10, 8.5, k), YC + .3, -.6), P(tail(t) + .5, YC, 0), 10]; }, { tag: 'full', fov: 90 });   // S05 inside: ten panels close the ring
shot(T.ring1, U, (t) => [P(tail(t) - 1, YC + 1.5, -15), P(tail(t), YC, 1), 16]);                                                             // S05b side: the ring of wall
shot(T.L5, U, (t) => [P(tail(t) + 4.5, YC + 4.5, -10), P(tail(t) + 1.2, YC + 2.4, 2), 12]);                                                   // S06 the jacks
shot(T.ring2, U, (t) => [P(tail(t) + .5, YC + 1.2, -12), P(tail(t) + .8, YC + .5, 2), 14]);                                                  // S06a jacks push on the ring
shot(T.mach3, U, follow([-5, 2, -40], [-5, -1.5, 0], 40));                                                                             // S06b the whole machine moves
shot(T.L6, U, (t) => { const k = easeIO((t - T.L6) / 2.4); return [P(xf(t) - lerp(9, 6, k), YC + 3, -42), P(xf(t) - 6, YC - 1.5, 0), 40]; }); // S07 cycles: rings one after another
shot(at('in'), U, follow([-1.2, 1.2, -13], [.6, -.2, 1], 16));                                                                               // S08 the cutter stops
shot(T.L7, U, (t) => [P(tail(t) - 10, YC + .6, -.8), P(tail(t) + 1, YC, 0), 12], { tag: 'circle', sky: 'whatif', fov: 90 });            // S09 what if: the machine's outline backs toward the camera and stops
shot(T.L8, U, (t) => { const k = easeIO((t - T.L8) / 1.8); return [P(tail(t) - lerp(10.5, 9.5, k), YC - .3, .6), P(tail(t) + 1, YC, 0), 12]; }, { tag: 'circle', sky: 'whatif', fov: 90 });   // S10 end-on: machine-sized ring vs the tunnel
shot(T.narrower, U, (t) => [P(tail(t) - 9, YC + 1.2, -1.2), P(tail(t) + 1, YC - .4, 0), 12], { tag: 'circle', sky: 'whatif', fov: 90 });                                    // S10b closer, from below
shot(T.L9, U, (t) => { const k = easeIO((t - T.L9) / 1.4); return [P(12.5, 8, lerp(-50, -46, k)), P(12.5, -7.5, 2), 45]; });               // S11 the pit's walls drop in
shot(T.hundred, U, (t) => { const k = easeIO((t - T.hundred) / 2.3); return [P(12.5, -3, -34), P(12.5, lerp(-6, -14, k), 2), 34]; });       // S11b the inside is dug
shot(T.L10, U, [[7.5, YC + 2, -21], [7, YC - .5, 1]], [[8, YC + 2, -20], [7, YC - .5, 1]], { ext: 22 });                                    // S12 inside the pit: the wall breaks
shot(T.wall, U, [[14, 0, -32], [11, -11, 1]], [[14, 1, -31], [11, -10, 1]], { ext: 34 });                                                  // S12b daylight
shot(T.L11, U, [[17, 10, -40], [10, -5, 2]], [[16.5, 10.5, -39], [10, -4.5, 2]], { ext: 40 });                                                  // S13 the crane drops in
shot(T.lifted, U, (t) => { const y = YC + liftY(t) - 2.5; return [P(17, y + 6, -40), P(10, y, 2), 40]; });  // S13a the lift
shot(T.surface, U, [[15, 11, -24], [9.7, 7.5, 0]], [[14.5, 11.5, -23], [9.7, 8, 0]], { ext: 24 });                                          // S13b the front end at the surface
shot(T.L12, U, follow([-1, 2.5, -36], [-2, -1.5, 1], 36));                                                                                  // S14 back together, digging again
shot(T.L13, U, [[74.5, YC + 2, -21], [69.5, YC, 1]], [[74.5, YC + 2, -19.5], [69.5, YC, 1]], { ext: 24 });                               // S15 the far end: breakthrough
shot(T.north, U, [[77, 3, -40], [74, -9, 1]], [[77, 3.5, -38], [74, -9, 1]], { ext: 36 });                                                // S15b into the vault built to take it apart
shot(T.L14, U, (t) => { const k = easeIO((t - T.L14) / (T.every - T.L14)); return [P(68, YC + 2, lerp(-44, -38, k)), P(68, YC - 1.5, 0), 40]; });   // S16 echo: the last ring
shot(T.every, U, (t) => { const k = easeIO((t - T.every) / (DUR - T.every)); return [P(lerp(68, 58, k), lerp(YC + 2, YC + 5, k), lerp(-38, -60, k)), P(lerp(68, 62, k), YC - 1.5, 0), 55]; });   // S16b pull back along the rings
[[T.broke, .05], [T.out, .03], [T.wall, .04], [T.broke2 + .3, .05]].forEach(([t, a]) => shake(t, a));

// ------------------------------------------------------------ labels and caption colour
label('10 panels', T.ten, LE(4));
label('About 1,000 feet', T.thousand, LE(6));
label('Rings: 52 ft inside', T.narrower, LE(8) + .2);
label('120 feet', T.hundred, LE(9));
label('March 2015', T.lifted, LE(11), { x: 600, y: 330 });
label('December 2015', T.repaired, LE(12));
label('April 2017', T.broke2, LE(13));
label('1,425 rings', T.fourteen, DUR);
emph(['walls', 1], ['ring', 1], 'forward', 'out', 'narrower', ['pit', 1], 'daylight', ['machine', 6]);
