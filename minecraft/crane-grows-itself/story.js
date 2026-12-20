// "The Crane That Grows Itself": a tower crane (a crane character, first appearance) racing the building it lifts. It
// cannot stretch, so the crew climbs it: a climbing frame around the top, a load hung on the arm for balance, the top
// unbolted, hydraulic rams push the top up, the crane lifts a new mast section into the gap, it is bolted in. Repeated while
// the building rises; at the end the crane slews away and takes its own tower apart, section by section.
// One set (a city building site). Claim-safe picture choices (writing/02-claim-ledger.md): the rubber "stretch" on L02 is a
// hypothetical in the grey what-if look; no brand, no readable text; at most one crew worker on screen.
const { THREE, at, lineStart, lineEnd, clamp, lerp, smooth, easeIO, easeOut, V, M, solid, B, box, inst, group, each, drop,
  puffs, set, trees, person, walk, shot, label, emph, dip, flash, shake, PI, DUR } = window.VX;

// ------------------------------------------------------------ cue times
const T = {
  grow: at('grow'), L1: lineStart(1), stretch: at('stretch'), taller2: at('taller', 2), L2: lineStart(2), frame: at('frame'),
  L3: lineStart(3), hang: at('hang'), balanced: at('balanced'), L4: lineStart(4), unbolt: at('unbolt'), L5: lineStart(5),
  push: at('push'), gap: at('gap'), L6: lineStart(6), lifts: at('lifted'), hook: at('frame', 3), L7: lineStart(7), slides: at('slides'),
  bolted: at('bolted'), sec2: at('section', 2), L8: lineStart(8), ahead: at('ahead'), L9: lineStart(9), finished: at('finished'),
  L10: lineStart(10), backward: at('backward'), apart: at('apart'),
};
const SEC = 3, FH = 1.5;                                                  // mast section height; building floor height
const S = set({ sky: 'day', ground: 'stone', fog: [160, 520] });

// ------------------------------------------------------------ the building (floors drop in)
const BX0 = 3.2, BX1 = 10, BZ0 = -4, BZ1 = 4;
const NF = 16;
const floorAt = [];                                                        // time each floor drops in
for (let k = 0; k < NF; k++) floorAt.push(k <= 8 ? -1 : k === 9 ? .35 : k === 10 ? T.grow + .1 : T.L8 + .15 + (k - 11) * (T.L9 - T.L8 - .6) / 5);
const glassM = solid('#7fb2cf'), slabM = M.concrete;
const floors = floorAt.map((t0, k) => {
  const g = group(S, 0, k * FH, 0);
  B(g, slabM, BX0, 0, BZ0, BX1, .32, BZ1);
  B(g, glassM, BX0 + .15, .32, BZ0 + .15, BX1 - .15, FH, BZ1 - .15);
  for (let x = BX0; x <= BX1 + .01; x += (BX1 - BX0) / 4) for (const z of [BZ0, BZ1]) B(g, slabM, x - .12, .32, z - .12, x + .12, FH, z + .12);
  return { g, t0 };
});
const roof = group(S, 0, NF * FH, 0); B(roof, slabM, BX0, 0, BZ0, BX1, .4, BZ1); B(roof, M.dark, BX0 + 2, .4, BZ0 + 2, BX0 + 4, 1.4, BZ0 + 4);
for (const [x0, z0, x1, z1] of [[BX0, BZ0, BX1, BZ0 + .3], [BX0, BZ1 - .3, BX1, BZ1], [BX0, BZ0, BX0 + .3, BZ1], [BX1 - .3, BZ0, BX1, BZ1]]) B(roof, slabM, x0, .4, z0, x1, .9, z1);
const topOfBuilding = (t) => { let h = 0; floors.forEach((f, k) => { if (t >= f.t0) h = (k + 1) * FH; }); return h; };
each((t) => {
  floors.forEach(({ g, t0 }, k) => { if (t0 < 0) return; const d = drop(t, t0, .25, 2.4, .25); g.visible = d.vis; g.position.y = k * FH + d.y; g.scale.set(d.sxz, d.sy, d.sxz); });
  const d = drop(t, T.finished, .25, 2.4, .25); roof.visible = d.vis; roof.position.y = NF * FH + d.y; roof.scale.set(d.sxz, d.sy, d.sxz);
});
puffs(S, floors.filter((f) => f.t0 > 0).map((f, i) => ({ t: f.t0, x: (BX0 + BX1) / 2, y: (10 + i) * FH + .2, z: BZ1, n: 10, r: 2.2, s: .22, col: '#d9d6d0' })), 120);
flash(T.finished + .05, { d: .14, o: .5 });

// site: concrete pad, fence, neighbours, trees
B(S, M.concrete, -2.5, 0, -2.5, 2.5, .2, 2.5);
for (const [x, z, w, d, h, m] of [[-26, -36, 10, 10, 9, 'brick'], [24, -44, 12, 10, 8, 'brick'], [40, -24, 9, 9, 6, 'concrete'], [-34, 2, 8, 10, 7, 'brick']]) B(S, M[m], x - w / 2, 0, z - d / 2, x + w / 2, h, z + d / 2);
trees(S, [[-12, 12, 0, 5, 'oak'], [24, 10, 0, 5, 'oak'], [-18, -8, 0, 4, 'oak'], [30, -2, 0, 5, 'oak']]);

// ------------------------------------------------------------ the crane
const steelM = solid('#d8b021');                                          // mast and arms: yellow-painted steel
const frameM = solid('#e0662a');                                          // climbing frame: orange, to tell it apart
function sectionMesh(parent) {
  const g = group(parent); const a = .72, p = .2;
  for (const x of [-a, a]) for (const z of [-a, a]) B(g, steelM, x - p / 2, 0, z - p / 2, x + p / 2, SEC, z + p / 2);
  for (const y of [0, SEC]) { B(g, steelM, -a, y - .08, -a - .08, a, y + .08, -a + .08); B(g, steelM, -a, y - .08, a - .08, a, y + .08, a + .08); B(g, steelM, -a - .08, y - .08, -a, -a + .08, y + .08, a); B(g, steelM, a - .08, y - .08, -a, a + .08, y + .08, a); }
  const dg = []; for (let i = 1; i < 4; i++) { const u = i / 4, y = u * SEC, c = lerp(-a, a, u); dg.push([c, y, a, .14, .14, .14], [-c, y, -a, .14, .14, .14], [a, y, c, .14, .14, .14], [-a, y, -c, .14, .14, .14]); }
  inst(g, steelM, dg); return g;
}
const NS = 10;
const mast = []; for (let k = 0; k < NS; k++) { const g = sectionMesh(S); g.position.y = .2 + k * SEC; mast.push(g); }
// top: turntable, cab, long arm (jib), back arm with counterweights, trolley and hook; slews as one
const TOP = group(S);
B(TOP, M.dark, -1.1, 0, -1.1, 1.1, .6, 1.1);
const cab = group(TOP, -.2, .6, 1.6); B(cab, solid('#e9e4da'), -.8, 0, -.6, .8, 1.5, .6); B(cab, solid('#24323f'), -.7, .55, .58, .7, 1.35, .62); B(cab, solid('#24323f'), .78, .55, -.5, .82, 1.35, .5);
const JL = 19, CJL = 7;
const truss = (x0, x1) => { B(TOP, steelM, x0, .6, -.5, x1, .78, -.32); B(TOP, steelM, x0, .6, .32, x1, .78, .5); B(TOP, steelM, x0, 1.62, -.09, x1, 1.8, .09);
  const zz = []; for (let x = Math.min(x0, x1) + .5; x < Math.max(x0, x1); x += 1) zz.push([x, 1.2, -.3, .12, .9, .12], [x, 1.2, .3, .12, .9, .12]); inst(TOP, steelM, zz); };
truss(.9, JL); truss(-CJL, -.9);
for (let i = 0; i < 3; i++) B(TOP, M.concrete, -CJL + .1 + i * .75, -.9, -.6, -CJL + .8 + i * .75, .6, .6);
B(TOP, steelM, -.4, .6, -.4, .4, 3.2, .4);                                // short cat-head on top of the turntable
const trolley = group(TOP); B(trolley, M.dark, -.4, -.05, -.55, .4, .55, .55);
const rope = B(TOP, M.dark, -.04, 0, -.04, .04, 1, .04, { cast: false });
const hookG = group(TOP); B(hookG, M.dark, -.25, -.55, -.25, .25, 0, .25); B(hookG, solid('#c8392f'), -.12, -.85, -.12, .12, -.55, .12);
// the climbing frame: hangs 2 sections below the turntable, open on the +x side, with a walkway on the -z side
const CF = group(TOP); const fa = 1.15, fp = .22;
for (const x of [-fa, fa]) for (const z of [-fa, fa]) B(CF, frameM, x - fp / 2, -2 * SEC, z - fp / 2, x + fp / 2, 0, z + fp / 2);
for (const y of [-2 * SEC, -SEC - .3, -.2]) { B(CF, frameM, -fa, y, -fa - .1, fa, y + .2, -fa + .1); B(CF, frameM, -fa, y, fa - .1, fa, y + .2, fa + .1); B(CF, frameM, -fa - .1, y, -fa, -fa + .1, y + .2, fa); }
B(CF, frameM, -fa - .1, -2 * SEC, -fa, fa + .1, -2 * SEC + .2, -fa - .1);
B(CF, M.plank, -fa - .4, -SEC - .5, -fa - 1.1, fa + .4, -SEC - .3, -fa - .2);                 // walkway
for (const x of [-fa - .4, fa + .4]) B(CF, frameM, x - .05, -SEC - .3, -fa - 1.15, x + .05, -SEC + .7, -fa - 1.05);
B(CF, frameM, -fa - .4, -SEC + .6, -fa - 1.15, fa + .4, -SEC + .7, -fa - 1.05);
// hydraulic rams (barrel fixed on the mast, rod pushing the frame) shown for the first climb
const rams = [-1, 1].map((sd) => ({ barrel: B(S, M.steel, -.12, 0, -.12, .12, 1, .12), rod: B(S, M.iron, -.07, 0, -.07, .07, 1, .07), x: .95 * sd }));

// ------------------------------------------------------------ the climb: top height over time
const H0 = .2 + 6 * SEC;                                                   // mast top at the start (6 sections)
const lift1 = (t) => SEC * easeIO(clamp((t - T.push) / (T.gap + .3 - T.push), 0, 1));
const KEYS = [[T.L8 + .5, 0], [T.L8 + 1.4, 1], [T.L8 + 2.0, 1], [T.L8 + 2.9, 2]];           // two more climbs in the time-lapse
const climbs = (t) => { let v = 0; for (let i = 0; i < KEYS.length; i += 2) v += easeIO(clamp((t - KEYS[i][0]) / (KEYS[i + 1][0] - KEYS[i][0]), 0, 1)); return v * SEC; };
const down = (t) => 5 * SEC * clamp((t - T.backward + .3) / (DUR - .9 - T.backward + .3), 0, 1);  // L11: five sections come off
const topY = (t) => H0 + lift1(t) + climbs(t) - down(t);
const SLEW = (t) => PI / 2 * easeIO(clamp((t - T.L9 - .1) / 1.4, 0, 1));
const T_IN = T.bolted - .1;                                                // the new section sits in the gap
const secVisible = (k, t) => { if (k === 6 && t < T_IN) return false; return .2 + (k + 1) * SEC <= topY(t) + 1e-3; };
// pops: whenever a section appears or disappears outside the first climb
const pops = []; for (let k = 7; k < NS; k++) { let prev = secVisible(k, 0); for (let t = 0; t < DUR; t += .02) { const v = secVisible(k, t); if (v !== prev) pops.push({ t, x: 0, y: .2 + (k + .5) * SEC, z: 0, n: 12, r: 1.4, s: .2, col: '#f2e3a0' }); prev = v; } }
for (let k = 3; k <= 6; k++) { let prev = true; for (let t = T.backward - .4; t < DUR; t += .02) { const v = secVisible(k, t); if (v !== prev) pops.push({ t, x: 0, y: .2 + (k + .5) * SEC, z: 0, n: 12, r: 1.4, s: .2, col: '#f2e3a0' }); prev = v; } }
puffs(S, pops, 140);

// spare sections on the ground under the arm; the first one is the one that gets lifted
const STX = 15.5;
const spare = sectionMesh(S); spare.position.set(STX, 0, 0);
const spare2 = sectionMesh(S); spare2.position.set(STX, 0, 2.6); const spare3 = sectionMesh(S); spare3.position.set(STX + 2.6, 0, 1.3);
// the balance load: a concrete block on a sling near the end of the arm (L04)
const sling = B(TOP, M.dark, 11.95, -3.2, -.04, 12.05, .6, .04, { cast: false }); const load = group(TOP, 12, -3.9, 0); B(load, M.concrete, -.75, -.7, -.75, .75, .7, .75);
// bolts at the joint under the turntable (ring A) and at the new joint (ring B)
const boltPts = []; for (const x of [-.72, .72]) for (const z of [-.72, .72]) for (const dz of [-.22, .22]) boltPts.push([x, z + dz]);
const boltsA = inst(S, M.gold, boltPts.map(([x, z]) => [x, 0, z, .2, .2, .2]), { cast: false });
const boltsB = inst(S, M.gold, boltPts.map(([x, z]) => [x, 0, z, .2, .2, .2]), { cast: false });
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3(), Z0 = new THREE.Matrix4().makeScale(0, 0, 0);
const setBolts = (im, y, f) => { boltPts.forEach(([x, z], i) => { const r = f(i); im.setMatrixAt(i, r ? m4.compose(v4.set(x * r.o, y + r.dy, z * r.o), q4, s4.setScalar(.2 * r.s)) : Z0); }); im.instanceMatrix.needsUpdate = true; };

// carried section (L07-L08): hangs from the hook, then slides into the gap
const carried = sectionMesh(S);
const trolleyX = (t) => {
  if (t < T.L5 + .4) return 8;
  if (t < T.lifts) return lerp(8, STX, easeIO(clamp((t - T.L5 - .4) / 1.2, 0, 1)));
  if (t < T.L7) return lerp(STX, 2.6, easeIO(clamp((t - T.hook + .2) / (T.L7 - T.hook + .1), 0, 1)));
  return t < T.L8 ? 2.6 : 8;
};
const hookWorldY = (t) => {                                               // the hook's world height (bottom of the hook block)
  const ty = topY(t) + .6;
  if (t < T.L5 + .8) return ty - 4;
  if (t < T.lifts) return lerp(ty - 4, SEC + .9, easeIO(clamp((t - T.L5 - .8) / 1.2, 0, 1)));
  if (t < T.L7) return lerp(SEC + .9, H0 + SEC + .9, easeIO(clamp((t - T.lifts) / (T.hook - T.lifts + .3), 0, 1)));
  if (t < T.L8) return H0 + SEC + .9;
  return ty - 4;
};
const carryX = (t) => (t < T.slides ? trolleyX(t) : lerp(2.6, 0, easeIO(clamp((t - T.slides) / .7, 0, 1))));

each((t) => {
  const ty = topY(t);
  mast.forEach((g, k) => { g.visible = secVisible(k, t); });
  // L02 what-if: the whole crane stretches like rubber, then snaps back
  const st = t > T.stretch - .1 && t < T.taller2 ? Math.sin(clamp((t - T.stretch + .1) / (T.taller2 - T.stretch + .1), 0, 1) * PI) : 0;
  const sy = 1 + .28 * st * (1 + .15 * Math.sin(t * 22));
  mast.forEach((g, k) => { g.scale.y = sy; g.position.y = .2 + k * SEC * sy; });
  TOP.position.set(0, ty + (sy - 1) * (ty - .2), 0); TOP.rotation.y = SLEW(t);
  // climbing frame drops in on L03
  const fd = drop(t, T.frame, .3, 3, .25); CF.visible = fd.vis; CF.position.y = fd.y; CF.scale.set(fd.sxz, fd.sy, fd.sxz);
  // trolley, rope, hook (in the top's local frame)
  const tx = trolleyX(t), hy = hookWorldY(t) - TOP.position.y;
  trolley.position.set(tx, .1, 0); hookG.position.set(tx, hy + .55, 0);
  rope.position.set(tx, (hy + .55 + .1) / 2, 0); rope.scale.y = Math.max(.05, .1 - (hy + .55));
  // the carried section
  const carrying = t >= T.lifts - .1 && t < T_IN;
  carried.visible = carrying; spare.visible = t < T.lifts - .1;
  if (carrying) carried.position.set(carryX(t), t < T.slides ? hookWorldY(t) - .9 - SEC : H0, 0);
  // balance load: hangs from L04 to the end of L08
  const ld = drop(t, T.hang + .1, .3, 2.5, .25); load.visible = sling.visible = ld.vis && t < T.L8; load.position.y = -3.9 + ld.y;
  // bolts: ring A pops out on 'unbolt' and drops back in on 'bolted' (at the new joint), ring B at the lower joint
  setBolts(boltsA, t < T_IN ? H0 : H0 + SEC, (i) => {
    if (t >= T.L8) return null;
    if (t < T.L4 - .2) return null;
    if (t < T_IN) { const u = (t - T.unbolt - i * .05) / .35; return u < 0 ? { o: 1, dy: 0, s: 1 } : u < 1 ? { o: 1 + u * 1.6, dy: .8 * u, s: 1 - u } : null; }
    const d = drop(t, T.bolted + i * .04, .15, .6, .3); return d.vis ? { o: 1, dy: d.y, s: 1 } : null;
  });
  setBolts(boltsB, H0, (i) => { if (t >= T.L8 || t < T_IN) return null; const d = drop(t, T.bolted + .2 + i * .04, .15, .6, .3); return d.vis ? { o: 1, dy: d.y, s: 1 } : null; });
  // rams: shown from L05 to the end of L08
  rams.forEach((r) => { const on = t >= T.L4 && t < T.L8 && CF.visible; r.barrel.visible = r.rod.visible = on;
    const b0 = H0 - SEC + .3, b1 = H0 - .4; r.barrel.position.set(r.x, (b0 + b1) / 2, -.95); r.barrel.scale.y = b1 - b0;
    const top = TOP.position.y - .2; r.rod.position.set(r.x, (b1 + top) / 2, -.95); r.rod.scale.y = Math.max(.05, top - b1); });
});

// ------------------------------------------------------------ the crew worker
const worker = person({ shirt: '#e8742a', pants: '#3b3f48', hat: '#f4c21f', scale: .6 }); S.add(worker);
const wk = new THREE.Vector3();
each((t) => {
  worker.visible = t > .75; walk(worker, t, false);                          // not under the floor that drops in at 0.35 s
  if (t < T.L2 || t >= T.L9) { worker.position.set(6.5, topOfBuilding(t) + (t >= T.finished ? .4 : 0), 2.2); worker.rotation.y = -PI / 2 - .5; }
  else { wk.set(.2, -SEC - .3, -1.7).applyAxisAngle(V(0, 1, 0), TOP.rotation.y).add(TOP.position); worker.position.copy(wk); worker.rotation.y = TOP.rotation.y + PI * .9; worker.visible = CF.visible; }
});

// ============================================================ shots
// S1 (frame 0): the top floors dropping in toward the crane's arm
shot(0, S, (t) => [V(lerp(10, 9, t / T.L1), 16, 27), V(3.2, 17, 0), 16]);
// S2: what if it could stretch (grey look)
shot(T.stretch - .1, S, () => [V(16, 13, 44), V(3, 13.5, 0), 26], { sky: 'whatif' });
// S3: from the roof, looking up at the crane top
shot(T.taller2 - .05, S, (t) => [V(5.2, 16.3 + .3 * (t - T.taller2), 8), V(0, 19, 0), 10]);
// S4: the climbing frame drops in
shot(T.L2 - .02, S, (t) => { const u = (t - T.L2) / (T.L3 - T.L2); return [V(lerp(6.5, 5.5, u), 15, lerp(10, 9, u)), V(0, 15.8, 0), 10]; });
// S5: the load hangs on the arm; the crane stays level
shot(T.L3 - .02, S, (t) => { const u = (t - T.L3) / (T.L4 - T.L3); return [V(lerp(6, 7, u), 16, 42), V(5.5, 17, 0), 26]; });
// S6: close on the joint: bolts pop out
shot(T.L4 - .02, S, (t) => { const u = (t - T.L4) / (T.L5 - T.L4); return [V(lerp(3.6, 3.2, u), 18.6, lerp(5, 4.4, u)), V(0, 18.3, 0), 6]; });
// S7: rams push the top up; the gap opens
shot(T.L5 - .02, S, (t) => { const u = (t - T.L5) / (T.L6 - T.L5); return [V(5.5, lerp(18, 19.2, u), 11), V(0, lerp(18.8, 19.8, u), 0), 9]; });
// S8: the crane lifts a new section from the ground
shot(T.L6 - .02, S, (t) => { const u = (t - T.L6) / (T.L7 - T.L6); return [V(lerp(22, 19, u), lerp(12, 16, u), 46), V(lerp(9, 6, u), lerp(11, 17, u), 0), 30]; });
// S9: it slides into the gap and is bolted
shot(T.L7 - .02, S, (t) => { const u = (t - T.L7) / (T.L8 - T.L7); return [V(lerp(7, 6.5, u), 20.2, lerp(14, 13, u)), V(.8, 19.7, 0), 11]; });
// S10: time-lapse: floors and climbs
shot(T.L8 - .02, S, (t) => { const u = (t - T.L8) / (T.L9 - T.L8); return [V(16, lerp(16, 19, u), lerp(46, 48, u)), V(4, lerp(15, 18, u), 0), 30]; });
// S11: the building is finished (roof drops in), the crane slews away
shot(T.L9 - .02, S, (t) => { const u = (t - T.L9) / (T.L10 - T.L9); return [V(lerp(14, 13, u), 27, lerp(22, 21, u)), V(4, 25.5, 0), 16]; });
// S12: the crane takes its own tower apart; ends short beside the finished building
shot(T.L10 - .02, S, (t) => { const u = (t - T.L10) / (DUR - T.L10); return [V(lerp(17, 15, u), lerp(17, 14, u), lerp(46, 44, u)), V(4, lerp(16, 13, u), 0), 30]; });
dip(T.L9 - .02, { down: .2, up: .25 });

// ============================================================ labels and caption colour
label('Climbing frame', T.frame + .1, T.L3 - .1);
label('Hydraulic rams', T.push, T.L6 - .1);
label('+1 section', T.bolted + .2, T.L8 - .1);
emph('taller', 'stretch', 'frame', 'balanced', 'unbolt', 'gap', 'lifted', 'ahead', 'finished', 'backward', 'apart');
