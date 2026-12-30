// Exact placement (owner 2026-12-30): nothing inside anything, nothing floating, hands on what they hold.
// settle() moves people and things apart before the camera is planned; holdAt() puts a held thing in front of the hands and
// below the face; check() poses every shot frame by frame and lists what is still wrong (precheck.py blocks publishing on
// it). All positions are set-local. window.DATA.nofix turns the fixes off so the self-test can plant faults.
import { THREE, V, DEG, sets, actors } from './cinema.js';

const solid = (o) => o.isMesh && !o.isInstancedMesh && !o.userData.ground && !o.userData.fx && !(Array.isArray(o.material) ? o.material : [o.material]).some((m) => m.transparent);
function meshes(root, skip = () => false, out = []) {
  if (skip(root)) return out;
  if (solid(root)) out.push(root);
  for (const c of root.children) meshes(c, skip, out);
  return out;
}
const boxIn = (mesh, ox, oz) => { const b = new THREE.Box3().setFromObject(mesh); return { x0: b.min.x - ox, x1: b.max.x - ox, y0: b.min.y, y1: b.max.y, z0: b.min.z - oz, z1: b.max.z - oz }; };
const hits = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0 && a.z0 < b.z1 && a.z1 > b.z0;
const shift = (b, dx, dy, dz) => ({ x0: b.x0 + dx, x1: b.x1 + dx, y0: b.y0 + dy, y1: b.y1 + dy, z0: b.z0 + dz, z1: b.z1 + dz });

// the fixed furniture of a place: not signs, props, crowds or the swinging door, not floor strips or things high up
const FURN = {};
export function furniture(pl) {
  return FURN[pl.id] ??= (() => { const g = sets[pl.id], ox = g.userData.ox, oz = g.userData.oz; g.updateMatrixWorld(true);
    return meshes(g, (o) => o !== g && (o.userData.prop || o.userData.board || o === g.userData.door)).map((m) => ({ m, b: boxIn(m, ox, oz) })).filter(({ b }) => b.y1 > .5 && b.y0 < 6); })();
}
// height of the highest surface under a point, at most `upTo` high; 0 = the floor
export const support = (pl, x, z, upTo) => furniture(pl).reduce((top, { b }) => (x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1 && b.y1 <= upTo && b.y1 > top ? b.y1 : top), 0);

// a thing's own shape at its origin: one box per part, and the box around all of them
const SHAPES = new Map();
export function shape(g) {
  if (!SHAPES.has(g)) { const p = g.position.clone(); g.position.set(0, 0, 0); g.parent.updateMatrixWorld(true); const o = g.getWorldPosition(V(0, 0, 0));
    const parts = meshes(g).map((m) => { const b = boxIn(m, o.x, o.z); return { ...b, y0: b.y0 - o.y, y1: b.y1 - o.y }; });
    const all = parts.reduce((a, b) => ({ x0: Math.min(a.x0, b.x0), x1: Math.max(a.x1, b.x1), y0: Math.min(a.y0, b.y0), y1: Math.max(a.y1, b.y1), z0: Math.min(a.z0, b.z0), z1: Math.max(a.z1, b.z1) }), parts[0] || { x0: -.5, x1: .5, y0: 0, y1: 1, z0: -.5, z1: .5 });
    g.position.copy(p); SHAPES.set(g, { parts, all, w: all.x1 - all.x0, h: all.y1 - all.y0, d: all.z1 - all.z0 }); }
  return SHAPES.get(g);
}
// low and wide (trampoline, ball pit, rug): people are meant to be on or in it
export const platform = (s) => s.h <= 2.4 && s.w >= 4;

// the free spot nearest to where the story put it, sideways before nearer or further
const OFF = [];
for (let i = -25; i <= 25; i++) for (let j = -10; j <= 15; j++) OFF.push([i * .4, j * .4]);
const cost = ([x, z]) => Math.abs(x) + 1.6 * Math.abs(z) + Math.max(0, z);   // towards the lens last: it hides signs
OFF.sort((a, b) => cost(a) - cost(b));
// items in order of who stays put: { body(dx, dz) -> boxes against earlier items, core(dx, dz) -> boxes against furniture }
export function settle(pl, items, keepOut = []) {   // keepOut: nothing is MOVED in front of a sign
  const placed = [], furn = furniture(pl).map((f) => f.b);
  for (const it of items) {
    const free = (dx, dz) => !it.body(dx, dz).some((b) => placed.some((q) => hits(b, q)) || ((dx || dz) && keepOut.some((q) => hits(b, q)))) && !(it.core && it.core(dx, dz).some((b) => furn.some((q) => hits(b, q))));
    it.off = OFF.find(([dx, dz]) => free(dx, dz)) || [0, 0];
    if (!it.ghost) placed.push(...it.body(...it.off));
  }
}
export const thingBoxes = (s, x, y, z, k = 1) => (dx, dz) => s.parts.map((b) => shift({ x0: b.x0 * k, x1: b.x1 * k, y0: b.y0 * k + .05, y1: b.y1 * k, z0: b.z0 * k, z1: b.z1 * k }, x + dx, y, z + dz));
export function personBoxes(p, half) {   // p: a plan; half = [x, z] half sizes for a standing person (times scale)
  const points = p.v.move ? [0, .2, .4, .6, .8, 1] : [0];
  return (dx, dz) => points.map((k) => { const x = p.a.x + (p.b.x - p.a.x) * k + dx, z = p.a.z + (p.b.z - p.a.z) * k + dz;
    if (p.lie) return { x0: x - 3 * p.sc, x1: x + 2.6 * p.sc, y0: p.y + .2, y1: p.y + 1.6, z0: z - 2 * p.sc, z1: z + 2 * p.sc };
    let hx = (p.sit ? 1.5 : half[0] * p.wide) * p.sc, hz = (p.sit ? 1.2 : p.wide > 1 ? 1.8 : half[1]) * p.sc;
    if (p.v.move && p.D > .1) {   // a walker faces where it goes: its width lies across the path, its stride along it
      const ux = Math.abs(p.b.x - p.a.x) / p.D, uz = Math.abs(p.b.z - p.a.z) / p.D;
      hx = (1.2 * ux + 2 * uz) * p.sc; hz = (1.2 * uz + 2 * ux) * p.sc; }
    return { x0: x - hx, x1: x + hx, y0: p.y + .3, y1: p.y + (p.sit ? 4 : 5.2) * p.sc, z0: z - hz, z1: z + hz }; });
}
// a small stand under a thing the story put up in the air
export function stand(parent, mat, w, d, y0, y1) {
  const g = new THREE.Group(); parent.add(g);
  const box = (sx, sy, sz, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat); m.position.y = y; m.castShadow = m.receiveShadow = true; g.add(m); };
  box(w, .2, d, y1 - .1); box(Math.min(.45, w * .5), y1 - y0 - .2, Math.min(.45, d * .5), (y0 + y1 - .2) / 2); box(w * .7, .2, d * .7, y0 + .1);
  return g;
}

// a held thing: in the hands, in front of the body, never over the face
export function holdAt(g, A, hand, yaw, ox, oz) {
  const s = shape(g), sc = A.root.scale.x, k = Math.min(1, 2.6 * sc / Math.max(.01, s.w)), f = [Math.sin(yaw * DEG), Math.cos(yaw * DEG)];
  const root = [A.root.position.x - ox, A.root.position.z - oz], reach = (hand.x - root[0]) * f[0] + (hand.z - root[1]) * f[1];
  const push = Math.max(0, .6 * sc + k * s.d / 2 - reach), cx = k * (s.all.x0 + s.all.x1) / 2, cz = k * (s.all.z0 + s.all.z1) / 2;
  g.scale.setScalar(k);
  g.position.set(hand.x + f[0] * push - (cx * f[1] + cz * f[0]), Math.min(hand.y - k * (s.all.y0 + Math.min(s.h / 2, .35)), A.root.position.y + 3.85 * sc - k * s.all.y1), hand.z + f[1] * push - (cz * f[1] - cx * f[0]));
  g.rotation.set(0, yaw * DEG, 0);
}

// ------------------------------------------------------------ the check: looks only at the posed scene, not at the plan
const bb = (m) => (m.geometry.boundingBox || m.geometry.computeBoundingBox(), m.geometry.boundingBox);
const GRID = [-.8, 0, .8];
function points(list) {
  const out = [];
  for (const m of list) { const b = bb(m), c = b.getCenter(V(0, 0, 0)), h = b.getSize(V(0, 0, 0)).multiplyScalar(.5); for (const x of GRID) for (const y of GRID) for (const z of GRID) out.push(m.localToWorld(V(c.x + x * h.x, c.y + y * h.y, c.z + z * h.z))); }
  return out;
}
const q = new THREE.Vector3();
const inside = (p, m) => { const b = bb(m); m.worldToLocal(q.copy(p)); const e = .08; return q.x > b.min.x + e && q.x < b.max.x - e && q.y > b.min.y + e && q.y < b.max.y - e && q.z > b.min.z + e && q.z < b.max.z - e; };
const share = (pts, list) => (list.length && pts.length ? pts.filter((p) => list.some((m) => inside(p, m))).length / pts.length : 0);
const nameOf = (id) => id.replace(/^k_/, '');

// meta: one entry per shot: { t, pl, people: [{ id, verb, sit, lie, fall, air, holds, platform }], things: [{ g, name, held, flies, stood }] }
export function check(meta) {
  const shots = window.__bt.shots, cam = new THREE.PerspectiveCamera(40, 1080 / 1920, .3, 1500), ray = new THREE.Raycaster(), out = [];
  for (const s of shots) {
    const M = meta.find((m) => Math.abs(m.t - s.t) < 1e-3) || meta.filter((m) => m.t <= s.t + 1e-3).at(-1);
    if (!M) continue;
    const g = sets[s.set], ox = g.userData.ox, oz = g.userData.oz, seen = new Map();
    const flag = (what, t) => { const e = seen.get(what) || { n: 0, at: t }; e.n++; seen.set(what, e); };
    let samples = 0;
    for (let t = s.t + .05; t < s.t + s.dur - .03; t += .2) {
      samples++;
      s.each(t, s); g.updateMatrixWorld(true);
      const people = M.people.map((p) => { const A = actors[p.id]; A.root.updateMatrixWorld(true); const parts = meshes(A.root); return { ...p, A, parts, pts: points(parts) }; }).filter((p) => p.A.root.visible);
      const things = M.things.filter((x) => x.g.visible).map((x) => ({ ...x, parts: meshes(x.g) }));
      const furn = furniture(M.pl).map((f) => f.m);
      people.forEach((p, i) => {
        const me = nameOf(p.id);
        for (const o of people.slice(i + 1)) if (![p.verb, o.verb].some((v) => v === 'hug' || v === 'give') && share(p.pts, o.parts) > .05) flag(`${me} is inside ${nameOf(o.id)} (${p.verb}, ${o.verb})`, t);
        for (const th of things) if (!th.held && !th.platform && share(p.pts, th.parts) > .05) flag(`${me} is inside the ${th.name}`, t);
        if (!p.sit && !p.lie && !p.fall && share(p.pts, furn) > .06) flag(`${me} is inside furniture or a wall`, t);
        if (!p.sit && !p.lie && !p.fall && !p.air && !p.platform) {
          const feet = new THREE.Box3(); for (const leg of [p.A.legR.j, p.A.legL.j]) feet.expandByObject(leg);
          const gap = feet.min.y - support(M.pl, p.A.root.position.x - ox, p.A.root.position.z - oz, feet.min.y + .8);
          if (gap > .8) flag(`${me} floats above the ground`, t); else if (gap < -.8) flag(`${me} is sunk into the ground`, t);
        }
      });
      for (const th of things) {
        const b = new THREE.Box3().setFromObject(th.g);
        if (th.held) { const p = people.find((x) => x.id === th.held); if (!p) continue;
          const hands = [p.A.armR.k, p.A.armL.k].map((k) => k.localToWorld(V(0, -1.05, .25))); hands.push(hands[0].clone().add(hands[1]).multiplyScalar(.5));
          if (Math.min(...hands.map((h) => b.distanceToPoint(h))) > 1) flag(`the ${th.name} is not in ${nameOf(p.id)}'s hand (${p.verb})`, t);
          if (share(points([p.A.head]), th.parts) > .05) flag(`the ${th.name} is inside ${nameOf(p.id)}'s head`, t);
        } else if (!th.flies && !th.stood && b.min.y - support(M.pl, (b.min.x + b.max.x) / 2 - ox, (b.min.z + b.max.z) / 2 - oz, b.min.y + .5) > .6) flag(`the ${th.name} floats in the air`, t);
      }
      // a thing between the lens and a face
      const c = window.__bt.camFor(s, t); cam.position.copy(c.pos); cam.lookAt(c.look); cam.fov = c.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
      for (const p of people) { const h = p.A.head.getWorldPosition(V(0, 0, 0)), v = h.clone().project(cam); if (Math.abs(v.x) > .9 || Math.abs(v.y) > .9) continue;
        const d = h.clone().sub(cam.position), len = d.length(); ray.set(cam.position, d.normalize()); ray.near = .3; ray.far = len - .8;
        for (const th of things) if (ray.intersectObjects(th.parts, false).length) flag(`the ${th.name} covers ${nameOf(p.id)}'s face`, t); }
    }
    // one bad sample can be two people passing: it has to last
    for (const [what, e] of seen) if (e.n >= Math.min(3, Math.max(1, samples))) out.push({ shot: +s.t.toFixed(2), at: +e.at.toFixed(2), what });
  }
  return out;
}
