// BloxTown presentation layer (TEST, isolated). Runs on top of the production engine bt.js without changing it: every shot
// is a normal bt.js shot whose `each` hook poses the people, moves vehicles and cameras and writes the camera for that frame.
// build.py puts this file in front of a story's scene.js. Everything stays a pure function of t.
//   S(t, set, look, { tag, cam: (t, u) => ({ p, l, fov, roll }), act: (t, u) => ..., lights, ext })   one shot; coordinates are set-local
//   pup(actor, { x, y, z, yaw, pose, face, tilt, roll, look })    puts an actor somewhere this frame (yaw deg, 0 = facing +z)
//   ride(actor, vehicle, [x, y, z], pose, face)                   seats an actor in a vehicle
//   K(t, [[time, value, ease], ...])  keyed number;  kf(t, [[time, pose, ease], ...])  keyed pose (missing joints = 0)
//   snd(t, name, { db, dur, on })     sound event at the time of the picture event that causes it (mixed by sound.py)
const BT = window.BT;
const { THREE, V, DUR, at, lineStart, lineEnd, clamp, lerp, smooth, easeIO, hash, DEG, plastic, canvasTex, noiseTex, box, cyl, sph, glow, pool, place, sets,
  house, tree, person, actors, act, shot, cue, LOOKS, shade } = BT;
const PI = Math.PI, TAU = PI * 2;

// ------------------------------------------------------------ easing, keys, noise
const EASE = {
  lin: (x) => x, io: easeIO, in: (x) => x * x * x, out: (x) => 1 - (1 - x) ** 3, hold: () => 0,
  back: (x) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2,                       // overshoots, then settles
  bounce: (x) => { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + .75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + .9375; return n * (x -= 2.625 / d) * x + .984375; } };
function seg(t, keys) { let i = 0; while (i + 1 < keys.length && keys[i + 1][0] <= t) i++; const a = keys[i], b = keys[i + 1]; if (!b || t <= a[0]) return [a, a, 0]; return [a, b, EASE[b[2] || 'io'](clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0]), 0, 1))]; }
const K = (t, keys) => { const [a, b, k] = seg(t, keys); return lerp(a[1], b[1], k); };
const mixPose = (A, B, k) => { const o = {}; for (const j of new Set([...Object.keys(A), ...Object.keys(B)])) o[j] = lerp(A[j] ?? 0, B[j] ?? 0, k); return o; };
const kf = (t, keys) => { const [a, b, k] = seg(t, keys); return mixPose(a[1], b[1], k); };
const add = (...ps) => { const o = {}; for (const p of ps) for (const j in p) o[j] = (o[j] ?? 0) + p[j]; return o; };
const wob = (t, s) => Math.sin(t * 1.7 + s) * .6 + Math.sin(t * 3.1 + s * 2.3) * .3 + Math.sin(t * 5.3 + s * 4.1) * .1;   // smooth noise -1..1
const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

// ------------------------------------------------------------ poses (joint names as in bt.js poseFor)
const POSE = {
  stand: { aRz: -.08, aLz: .08, eR: -.12, eL: -.12 }, proud: { aRz: -.55, aLz: .55, eR: -1.5, eL: -1.5, aRx: .25, aLx: .25, wx: -.12, nx: -.08 },
  crossed: { aRx: -.62, aLx: -1.02, eR: -1.55, eL: -1.55, aRz: .5, aLz: -.5, wx: -.08 },
  drive: { lR: -1.5, lL: -1.5, kR: 1.2, kL: 1.2, aRx: -1.15, aLx: -1.15, eR: -.45, eL: -.45, aRz: .25, aLz: -.25 },
  cheer: { aRz: -2.75, aLz: 2.75, eR: -.2, eL: -.2, wx: -.1, nx: -.2 }, gasp: { aRx: -1.1, aRz: -.55, eR: -1.9, aLx: -1.1, aLz: .55, eL: -1.9, wx: -.12, nx: .05 },
  slump: { nx: .5, wx: .25, aRx: .1, aLx: .1, aRz: -.04, aLz: .04 }, carry: { aRx: -1.15, aLx: -1.15, eR: -.45, eL: -.45, aRz: .2, aLz: -.2 },
  pushLow: { aRx: -1.5, aLx: -1.5, eR: -.15, eL: -.15, wx: .28, nx: -.1, lR: -.5, kR: .55, lL: .75, kL: .25 } };
const gait = (dist, run = 1, lean = .26) => { const ph = dist / (run ? 5.2 : 3.6) * TAU, s = Math.sin(ph), c = Math.cos(ph), sw = run ? .95 : .62;
  return { lR: s * sw, lL: -s * sw, kR: Math.max(0, -Math.cos(ph - .6)) * (run ? 1.3 : .7), kL: Math.max(0, Math.cos(ph - .6)) * (run ? 1.3 : .7), aRx: -s * sw * .95, aLx: s * sw * .95,
    eR: run ? -1.3 : -.25, eL: run ? -1.3 : -.25, y: Math.abs(c) * (run ? .3 : .14), wx: run ? lean : .05, wy: s * .1, nx: run ? -.16 : 0 }; };
const pedal = (dist) => { const p = dist * .9, s = Math.sin(p), c = Math.sin(p + PI); return { lR: -1.05 + s * .45, lL: -1.05 + c * .45, kR: 1.25 - s * .55, kL: 1.25 - c * .55, wx: .62, nx: -.5, aRx: -1.35, aLx: -1.35, eR: -.2, eL: -.2, wz: s * .06 }; };

let CUR = null;   // the shot being drawn
const setPos = (o) => [sets[CUR.set].userData.ox + (o.x ?? 0), o.y ?? 0, sets[CUR.set].userData.oz + (o.z ?? 0)];
function joints(a, p) {
  const g = (k) => p[k] ?? 0;
  a.hips.rotation.x = g('hx'); a.waist.rotation.set(g('wx'), g('wy'), g('wz')); a.neck.rotation.set(g('nx'), g('ny'), g('nz'));
  a.armR.j.rotation.set(g('aRx'), 0, g('aRz')); a.armR.k.rotation.x = g('eR'); a.armL.j.rotation.set(g('aLx'), 0, g('aLz')); a.armL.k.rotation.x = g('eL');
  a.legR.j.rotation.x = g('lR'); a.legR.k.rotation.x = g('kR'); a.legL.j.rotation.x = g('lL'); a.legL.k.rotation.x = g('kL');
}
function face(a, expr = 'neutral', t = 0, blink = true) {
  const b = blink && !['sleep', 'cry', 'laugh', 'surprised'].includes(expr) && (t + hash(a.blinkSeed, 1) * 3) % 3.1 < .12, tex = a.faceTex(expr, b);
  if (a.headMat.map !== tex) { a.headMat.map = tex; a.headMat.needsUpdate = true; }
}
let NOW = 0;
function pup(a, o) {
  const p = o.pose || POSE.stand, sc = a.L.scale, br = Math.sin(NOW * 2.1 + a.blinkSeed) * .03;
  const [X, Y, Z] = setPos(o); a.root.visible = true; a.root.position.set(X, Y + (p.y ?? 0) * sc, Z); a.root.rotation.set(o.tilt ?? 0, (o.yaw ?? 0) * DEG, o.roll ?? 0);
  joints(a, add(p, { wx: br, aRz: -br, aLz: br })); face(a, o.face, NOW, o.blink);
  a.blob.visible = !o.noBlob; const h = Math.max(0, Y - (o.gy ?? 0)); a.blob.position.set(X, (o.gy ?? 0) + .07, Z); a.blob.scale.setScalar((1.35 + h * .06) * sc); a.blob.material.opacity = .5 * clamp(1 - h / 12, 0, 1);
  if (o.look) { a.root.updateMatrixWorld(true); const h0 = a.head.getWorldPosition(V(0, 0, 0)), s = sets[CUR.set].userData, d = V(s.ox + o.look[0], o.look[1], s.oz + o.look[2]).sub(h0);
    const rel = ((Math.atan2(d.x, d.z) - (o.yaw ?? 0) * DEG + 3 * PI) % TAU + TAU) % TAU - PI; a.neck.rotation.y = clamp(rel, -1.1, 1.1); a.neck.rotation.x = clamp(-Math.atan2(d.y, Math.hypot(d.x, d.z)), -.6, .6); }
}
function ride(a, veh, seat, pose, expr) {
  veh.updateWorldMatrix(true, false); a.root.visible = true; a.blob.visible = false; a.root.position.copy(veh.localToWorld(V(...seat)));
  veh.getWorldQuaternion(a.root.quaternion); joints(a, pose || POSE.drive); face(a, expr, NOW);
}
function cast(id, look) { const a = person(id, look); act(a, [{ t: 0, do: 'place', set: '-', at: [0, 0] }]); return a; }   // lives only where a shot puts it
place('-', { ground: false });

// ------------------------------------------------------------ shots: camera, handheld life, shake, whip
const FX = {}, DYN = {}, SHAKES = [], WHIPS = [];
const fx = (set, fn) => (FX[set] ??= []).push(fn);                           // runs every frame while this set is on screen
const dyn = (set, o, vis = false) => { (DYN[set] ??= []).push({ o, vis, p: o.position.clone(), r: o.rotation.clone(), s: o.scale.clone() }); return o; };   // back to its default before each frame
const shake = (t, amp = .5, dur = .5) => SHAKES.push({ t, amp, dur });
const whip = (t, dir = 1) => WHIPS.push({ t, dir });                          // fast blurred swing across the cut at t
{ const c = document.getElementById('c'), w = document.createElement('div'); w.id = 'cam'; w.style.cssText = 'position:absolute;inset:0;overflow:hidden'; c.parentNode.insertBefore(w, c); w.appendChild(c);
  document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute"><filter id="mb" x="0" y="0" width="1" height="1"><feGaussianBlur id="mbg" stdDeviation="0 0" edgeMode="duplicate"/></filter></svg>'); }
function S(t, set, look, o) {
  shot({ t, set, look, tag: o.tag || '', ext: o.ext ?? 34, lights: o.lights, allowCut: o.allowCut, clear: !!o.clear, weather: o.weather, cam: { pos: [0, 5, 20], look: [0, 3, 0], fov: 40 }, each(tt, s) {
    NOW = tt; CUR = s; const u = clamp((tt - s.t) / Math.max(.05, s.dur), 0, 1);
    for (const n in actors) { actors[n].root.visible = false; actors[n].blob.visible = false; }
    for (const d of DYN[set] || []) { d.o.visible = d.vis; d.o.position.copy(d.p); d.o.rotation.copy(d.r); d.o.scale.copy(d.s); }
    o.act?.(tt, u, s); for (const f of FX[set] || []) f(tt, s);
    const c = o.cam(tt, u, s), d = Math.hypot(c.l[0] - c.p[0], c.l[1] - c.p[1], c.l[2] - c.p[2]);
    let p = [...c.p], l = [...c.l], roll = c.roll ?? 0; const hh = (o.hand ?? 1) * .006 * d;   // a little handheld life: no frozen frames
    l[0] += wob(tt, 1) * hh; l[1] += wob(tt, 2) * hh; roll += wob(tt, 3) * .25 * (o.hand ?? 1);
    let a = 0; for (const k of SHAKES) if (tt >= k.t && tt < k.t + k.dur) a = Math.max(a, k.amp * (1 - (tt - k.t) / k.dur) ** 2);   // the strongest one, never the sum
    if (a) { const w = tt * 40; l[0] += Math.sin(w) * a * .018 * d; l[1] += Math.sin(w * 1.31 + 1) * a * .024 * d; roll += Math.sin(w * .77) * a * 1.1; }
    let blur = 0; for (const w of WHIPS) { const x = tt - w.t; let a = 0; if (x < 0 && x > -.17) a = ((x + .17) / .17) ** 3; else if (x >= 0 && x < .2) a = -((1 - x / .2) ** 3); if (a) { const an = a * 62 * DEG * w.dir, dx = l[0] - p[0], dz = l[2] - p[2]; l[0] = p[0] + dx * Math.cos(an) - dz * Math.sin(an); l[2] = p[2] + dx * Math.sin(an) + dz * Math.cos(an); blur = Math.max(blur, Math.abs(a) * 60); } }
    const el = document.getElementById('cam'), f = blur > 1 ? 'url(#mb)' : ''; if (f) document.getElementById('mbg').setAttribute('stdDeviation', `${blur.toFixed(1)} 0`); if (el.style.filter !== f) el.style.filter = f;
    s.cam = { pos: p, look: l, fov: c.fov ?? 40 }; s.roll = roll;
  } });
}
const snd = (t, name, o = {}) => { if (t >= 0 && t < DUR - .05) cue(t, name, { on: '', ...o }); };
const bed = (set, name, db) => cue(0, 'bed', { set, bed: name, db });   // background sound of a place, for as long as it is on screen

// ------------------------------------------------------------ looks: every place gets its own light
Object.assign(LOOKS, {
  plaza: { ...LOOKS.day, top: '#2a78e0', mid: '#bfe2ff', sun: [.55, .62, .6], sunI: 3.2, hemiI: 1.75, fog: '#cfe6fb', fogD: [120, 520] },
  farm: { ...LOOKS.golden, top: '#5aa0e8', mid: '#ffe2a8', sun: [-.7, .42, .55], sunCol: '#ffe0a0', sunI: 3.1, sunLight: '#ffd592', hemiSky: '#ffeccc', hemiGround: '#a08040', hemiI: 1.6, fog: '#ffe3b0', fogD: [90, 420] },
  lake: { ...LOOKS.sunset, top: '#4a6fd0', mid: '#ffb98c', bot: '#c08a80', sun: [-.35, .24, -.9], sunCol: '#ffc890', sunI: 2.6, sunLight: '#ffc79a', hemiSky: '#cfd4ff', hemiGround: '#8a6a70', hemiI: 1.7, fog: '#f5bfa0', fogD: [90, 460] },
  garage: { ...LOOKS.interior, hemiSky: '#ffd9a8', hemiGround: '#5a3d2c', hemiI: .75, exposure: 1.05 },
  forest: { ...LOOKS.day, top: '#2f5f6a', mid: '#8fc4a0', bot: '#2a4a3a', sun: [-.35, .62, .7], sunCol: '#e8ffd0', sunI: 2.9, sunLight: '#e6ffc0', hemiSky: '#9fd0c0', hemiGround: '#3a5a3c', hemiI: 1.35, fog: '#5f9a88', fogD: [26, 190] },
  snow: { ...LOOKS.day, top: '#3f78c8', mid: '#e4f1ff', bot: '#d8e6f4', sun: [-.5, .5, .6], sunI: 2.5, sunLight: '#fff4e0', hemiSky: '#cfe2ff', hemiGround: '#a8bcd8', hemiI: 1.5, fog: '#dcebfb', fogD: [70, 380] },
  tunnel: { ...LOOKS.interior, top: '#120c10', mid: '#1a1214', bot: '#120c10', hemiSky: '#ffb878', hemiGround: '#2a1c22', hemiI: .5, fog: '#2a1a18', fogD: [30, 170], stars: 0, exposure: 1.15 },
  cutaway: { ...LOOKS.day, top: '#2b4f9a', mid: '#9cc8f4', sun: [.3, .6, .8], sunI: 2.7, hemiI: 1.7, fogD: [400, 1200] },
  sunrise: { ...LOOKS.morning, top: '#5a9cec', mid: '#ffe0c0', sun: [.8, .4, .45], sunLight: '#ffe6c0', sunI: 2.9, fog: '#fbe6d2', fogD: [100, 460] },
  secret: { ...LOOKS.night, top: '#0d1c48', mid: '#2f5a9a', sunI: 1.5, hemiI: 1.15, fog: '#1f3a66', fogD: [30, 200], exposure: 1.3 } });

// ------------------------------------------------------------ building blocks
const FM = new Map(); const facet = (c, o = {}) => { const k = c + JSON.stringify(o); if (!FM.has(k)) FM.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: o.rough ?? .85, flatShading: true, vertexColors: !!o.vc, emissive: o.emissive ?? '#000', emissiveIntensity: o.ei ?? 1 })); return FM.get(k); };
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, fog: o.fog ?? true, transparent: !!o.op, opacity: o.op ?? 1, side: o.side ?? THREE.FrontSide, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: !o.op });
const grp = (parent, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const mesh = (parent, geo, mat, x = 0, y = 0, z = 0, o = {}) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (o.r) m.rotation.set(...o.r); if (o.s) m.scale.set(...[].concat(o.s).length === 3 ? o.s : [o.s, o.s, o.s]); m.castShadow = o.cast ?? true; m.receiveShadow = o.recv ?? true; parent.add(m); return m; };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color();
function inst(parent, geo, mat, list, o = {}) {   // many copies, one draw call: [{ p, r, s, c }]
  const I = new THREE.InstancedMesh(geo, mat, list.length); I.castShadow = o.cast ?? true; I.receiveShadow = true; I.frustumCulled = false;
  list.forEach((e, i) => { const s = Array.isArray(e.s) ? e.s : [e.s ?? 1, e.s ?? 1, e.s ?? 1]; I.setMatrixAt(i, _m.compose(V(...e.p), _q.setFromEuler(_e.set(...(e.r || [0, 0, 0]))), V(...s))); if (e.c) I.setColorAt(i, _c.set(e.c)); });
  parent.add(I); return I;
}
const pick = (arr, i, s = 0) => arr[Math.floor(hash(i, s) * arr.length) % arr.length];
function pines(set, list, cols = ['#2f6b3f', '#3a7a46', '#285c3a']) {   // [x, z, scale, y]
  const g = sets[set]; inst(g, new THREE.CylinderGeometry(.45, .7, 5, 6), facet('#ffffff'), list.map(([x, z, s, y = 0]) => ({ p: [x, y + 2 * s, z], s, c: '#5d4030' })));
  for (const [h, r, hh] of [[5.5, 4.2, 6], [9, 3.3, 5.4], [12.2, 2.3, 5]]) inst(g, new THREE.ConeGeometry(r, hh, 7), facet('#ffffff'), list.map(([x, z, s, y = 0], i) => ({ p: [x, y + h * s, z], s, r: [0, i + h, 0], c: pick(cols, i, 3) })));
}
const rockGeo = new THREE.IcosahedronGeometry(1, 0), rockGeo1 = new THREE.IcosahedronGeometry(1, 1);
{ const P = rockGeo1.attributes.position; for (let i = 0; i < P.count; i++) { const k = 1 + (hash(Math.round(P.getX(i) * 50) * 7 + Math.round(P.getY(i) * 50) * 13 + Math.round(P.getZ(i) * 50) * 29, 5) - .5) * .34; P.setXYZ(i, P.getX(i) * k, P.getY(i) * k, P.getZ(i) * k); } rockGeo1.computeVertexNormals(); }
const rocks = (set, list, c = '#8b8f98') => inst(sets[set], rockGeo, facet('#ffffff'), list.map(([x, z, s, y = 0], i) => ({ p: [x, y + s * .3, z], s: [s, s * .75, s * .9], r: [i, i * 2, 0], c: shade(c, .85 + hash(i, 8) * .3) })));
function ground(set, c, o = {}) {   // one hilly ground, flat near the action
  const w = o.w ?? 460, n = o.n ?? 70, g = new THREE.PlaneGeometry(w, w, n, n).rotateX(-PI / 2).toNonIndexed(), P = g.attributes.position, C = new Float32Array(P.count * 3), H = o.h ?? (() => 0), yy = [];
  for (let i = 0; i < P.count; i++) P.setY(i, yy[i] = H(P.getX(i), P.getZ(i)));
  for (let i = 0; i < P.count; i += 3) { _c.set(o.col ? o.col((P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) / 3, (P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) / 3, (yy[i] + yy[i + 1] + yy[i + 2]) / 3) : c).multiplyScalar(.94 + hash(i, 2) * .12); for (let k = 0; k < 3; k++) _c.toArray(C, (i + k) * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.computeVertexNormals(); const m = mesh(sets[set], g, facet('#ffffff', { vc: 1, rough: .95 }), 0, 0, 0, { cast: o.cast ?? false }); m.userData.ground = true; return m;
}
const curve = (pts) => new THREE.CatmullRomCurve3(pts.map((p) => V(...p)), false, 'centripetal');
const along = (c, d) => { const L = c.getLength(), u = clamp(d / L, 0, 1), p = c.getPointAt(u), q = c.getTangentAt(u); return { x: p.x, y: p.y, z: p.z, yaw: Math.atan2(q.x, q.z) / DEG, pitch: -Math.asin(q.y) }; };
function road(set, c, w = 11, col = '#4a4d57', dash = '#f0d060') {
  const n = Math.ceil(c.getLength() / 2.5), strip = (w0, w1, y) => { const g = new THREE.BufferGeometry(), v = [], ix = []; for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n), q = c.getTangentAt(i / n), nx = q.z, nz = -q.x, L = Math.hypot(nx, nz) || 1; v.push(p.x + nx / L * w0, p.y + y, p.z + nz / L * w0, p.x + nx / L * w1, p.y + y, p.z + nz / L * w1); if (i < n) { const a = i * 2; ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  const two = (m) => { m = m.clone(); m.side = THREE.DoubleSide; return m; };
  mesh(sets[set], strip(-w / 2, w / 2, .06), two(plastic(col, { rough: .9 })), 0, 0, 0, { cast: false }); if (w > 6) for (const s of [-1, 1]) mesh(sets[set], strip(s * (w / 2 - .5), s * (w / 2 - .1), .09), two(plastic('#f2f0ea')), 0, 0, 0, { cast: false });
  if (dash) { const L = c.getLength(), li = []; for (let d = 2; d < L; d += 7) { const a = along(c, d); li.push({ p: [a.x, a.y + .1, a.z], r: [a.pitch, a.yaw * DEG, 0] }); } inst(sets[set], new THREE.BoxGeometry(.4, .04, 3), plastic(dash), li, { cast: false }); }
}
function peaks(set, list, snow = true) { for (const [x, z, r, h, c = '#7d8aa5', y = -2] of list) { const g = grp(sets[set], x, y, z, hash(Math.round(x + z), 3) * 6); mesh(g, new THREE.ConeGeometry(r, h, 7, 3), facet(c), 0, h / 2, 0, { cast: false }); if (snow) mesh(g, new THREE.ConeGeometry(r * .4, h * .39, 7), facet('#f6faff'), 0, h * .815, 0, { cast: false }); } }
const clouds = (set, n, y = 60, r = 220) => { const li = []; for (let i = 0; i < n; i++) { const a = hash(i, 11) * TAU, d = r * (.6 + hash(i, 12) * .4), x = Math.sin(a) * d, z = Math.cos(a) * d; for (let k = 0; k < 4; k++) li.push({ p: [x + (k - 1.5) * 9, y + hash(i * 9 + k, 13) * 6, z + hash(i * 9 + k, 14) * 8], s: [8 + hash(i * 9 + k, 15) * 5, 5, 7] }); } inst(sets[set], new THREE.SphereGeometry(1, 10, 7), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }), li, { cast: false }); };

// ------------------------------------------------------------ particles (each one a pure function of its age)
const PG = { ico: new THREE.IcosahedronGeometry(1, 1), box: new THREE.BoxGeometry(1, 1, 1), flake: new THREE.BoxGeometry(1, .12, .7), straw: new THREE.BoxGeometry(.18, .18, 1.6) };
function parts(set, list, o = {}) {   // { t, p, v, g (gravity), drag, life, s0, s1, c, spin, floor }
  if (!list.length) return; const mat = o.glow ? new THREE.MeshBasicMaterial({ color: '#ffffff' }) : new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .9, flatShading: true, emissive: o.em ?? '#000000' });
  const I = new THREE.InstancedMesh(PG[o.geo || 'ico'], mat, list.length); I.castShadow = !!o.cast; I.frustumCulled = false; I.userData.fx = true; I.raycast = () => {}; sets[set].add(I);
  list.forEach((e, i) => I.setColorAt(i, _c.set(e.c || '#ffffff'))); const t0 = Math.min(...list.map((e) => e.t)), t1 = Math.max(...list.map((e) => e.t + e.life));
  fx(set, (t) => { I.visible = t >= t0 && t <= t1; if (!I.visible) return;
    list.forEach((e, i) => { const a = t - e.t, k = a / e.life; let s = 0, x = 0, y = 0, z = 0;
      if (a >= 0 && k < 1) { const D = e.drag ?? 0, f = D ? (1 - Math.exp(-D * a)) / D : a; x = e.p[0] + e.v[0] * f; y = e.p[1] + e.v[1] * f - (e.g ?? 0) * a * a / 2; z = e.p[2] + e.v[2] * f; if (e.floor !== undefined) y = Math.max(y, e.floor); s = lerp(e.s0, e.s1 ?? e.s0, EASE.out(k)) * (1 - smooth(.62, 1, k)); }
      I.setMatrixAt(i, _m.compose(V(x, y, z), _q.setFromEuler(_e.set(i + a * (e.spin ?? 0), i * 2 + a * (e.spin ?? 0) * .7, 0)), V(s, s, s))); });
    I.instanceMatrix.needsUpdate = true; });
}
const R = (i, s, a = -1, b = 1) => a + (b - a) * hash(i, s);
const burst = (set, t, p, n, o = {}) => parts(set, Array.from({ length: n }, (_, i) => ({ t: t + R(i, 1, 0, o.spread ?? .05), p: [p[0] + R(i, 2) * (o.r ?? .5), p[1] + R(i, 3) * (o.r ?? .5), p[2] + R(i, 4) * (o.r ?? .5)],
  v: [R(i, 5) * (o.v ?? 8) + (o.dir?.[0] ?? 0), R(i, 6, .1, 1) * (o.up ?? o.v ?? 8) + (o.dir?.[1] ?? 0), R(i, 7) * (o.v ?? 8) + (o.dir?.[2] ?? 0)], g: o.g ?? 14, drag: o.drag ?? 1, life: (o.life ?? 1.2) * R(i, 8, .7, 1.2), s0: (o.s ?? .3) * R(i, 9, .6, 1.4), s1: o.s1 !== undefined ? o.s1 * R(i, 9, .6, 1.4) : undefined, c: pick(o.c || ['#ffffff'], i, 10), spin: o.spin ?? 0, floor: o.floor })), o);
const trail = (set, pos, t0, t1, rate, o = {}) => { const n = Math.max(1, Math.round((t1 - t0) * rate)); parts(set, Array.from({ length: n }, (_, i) => { const t = t0 + (i + .5) / rate, p = pos(t); return { t, p: [p[0] + R(i, 2) * (o.r ?? .3), p[1] + R(i, 3) * (o.r ?? .3), p[2] + R(i, 4) * (o.r ?? .3)],
  v: [R(i, 5) * (o.v ?? 1.5) + (o.dir?.[0] ?? 0), R(i, 6, .2, 1) * (o.up ?? 2) + (o.dir?.[1] ?? 0), R(i, 7) * (o.v ?? 1.5) + (o.dir?.[2] ?? 0)], g: o.g ?? 0, drag: o.drag ?? 1.2, life: (o.life ?? 1) * R(i, 8, .7, 1.2), s0: o.s ?? .3, s1: o.s1 ?? 1.4, c: pick(o.c || ['#e8e8ec', '#d4d6dc'], i, 9), spin: o.spin ?? 1 }; }), o); };
const PARTY = ['#ff4d5e', '#ffd23f', '#3fa7ff', '#4fd07a', '#ff8f3f', '#c86bff'];
const confetti = (set, t, n, area, y = 26) => parts(set, Array.from({ length: n }, (_, i) => ({ t: t + R(i, 1, 0, 1.6), p: [R(i, 2) * area[0], y + R(i, 3) * 5, R(i, 4) * area[1] + (area[2] ?? 0)], v: [R(i, 5) * 3, -7 - R(i, 6, 0, 4), R(i, 7) * 3], life: 5, s0: .42, c: pick(PARTY, i, 8), spin: 5 + R(i, 9) * 3 })), { geo: 'flake', em: '#222222' });

// ------------------------------------------------------------ a crowd: one draw call per body part, everyone moves on their own beat
const SKIN = ['#f2c9a0', '#c68a5e', '#8d5a3a', '#ffd9b3', '#6b4229'], SHIRT = ['#e2574c', '#3d7cc9', '#4fae63', '#f08a3c', '#8a5fc9', '#e86aa0', '#2fa7a0', '#f4f1ea'], HAIR = ['#3b2a20', '#1f1a1a', '#a5622a', '#e0b050', '#777777'], PANT = ['#2f3a52', '#5a4636', '#3f5d4a', '#4b4f5c'];
const crowdFace = (open) => canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1414'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(w / 2 + s * 17, h * .45, 5, 8, 0, 0, TAU); g.fill(); } g.beginPath(); g.arc(w / 2, h * .6, 15, .15, PI - .15); if (open) g.fill(); else { g.lineWidth = 5; g.strokeStyle = '#1a1414'; g.stroke(); } }, { scale: 2 });
function crowd(set, list, o = {}) {   // [x, z, yaw, scale, y]; o.cheer(t) 0..1, o.show(t)
  const g = grp(sets[set]), n = list.length, mk = (geo, mat, col) => { const I = new THREE.InstancedMesh(geo, mat, n); I.castShadow = o.cast ?? true; I.receiveShadow = true; I.frustumCulled = false; for (let i = 0; i < n; i++) I.setColorAt(i, _c.set(col(i))); g.add(I); return I; };
  const m = plastic('#ffffff', { rough: .7, x: 1 }), hg = new THREE.CylinderGeometry(.62, .62, 1.24, 14), B = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  const hm = [m, m, m]; hm[0] = new THREE.MeshStandardMaterial({ color: '#fff', map: crowdFace(!!o.open), roughness: .6 }); hg.rotateY(PI);
  const T = mk(B(2, 2, 1), m, (i) => pick(SHIRT, i, 21 + (o.seed ?? 0))), LG = mk(B(1.96, 2, .98), m, (i) => pick(PANT, i, 22)), H = mk(hg, hm, (i) => pick(SKIN, i, 23)), HR = mk(B(1.36, .5, 1.36), m, (i) => pick(HAIR, i, 24)), HB = mk(B(1.34, .8, .4), m, (i) => pick(HAIR, i, 24)), AR = mk(B(1, 2, 1).translate(0, -.75, 0), m, (i) => pick(SHIRT, i, 21 + (o.seed ?? 0))), AL = mk(B(1, 2, 1).translate(0, -.75, 0), m, (i) => pick(SHIRT, i, 21 + (o.seed ?? 0)));
  const root = new THREE.Matrix4(), loc = new THREE.Matrix4(), one = V(1, 1, 1), put = (I, i, x, y, z, rx = 0, rz = 0) => { loc.compose(V(x, y, z), _q.setFromEuler(_e.set(rx, 0, rz)), one); I.setMatrixAt(i, loc.premultiply(root)); };
  fx(set, (t) => { g.visible = o.show ? o.show(t) : true; if (!g.visible) return; const ch = o.cheer?.(t) ?? 0;
    list.forEach(([x, z, yaw = 0, s = 1, y = 0], i) => { const ph = hash(i, 25) * TAU, up = clamp(ch * 1.5 - hash(i, 26) * .5, 0, 1), jump = Math.max(0, Math.sin(t * (6.5 + hash(i, 27) * 2) + ph)) * .9 * up, sway = Math.sin(t * 1.6 + ph) * .05;
      root.compose(V(x, y + jump, z), _q.setFromEuler(_e.set(0, yaw * DEG + sway, sway * .6)), V(s, s, s));
      put(LG, i, 0, 1, 0); put(T, i, 0, 3, 0); put(H, i, 0, 4.66, 0); put(HR, i, 0, 5.32, -.03); put(HB, i, 0, 4.9, -.5); const a = up * 2.7 + .08, w = Math.sin(t * 9 + ph) * .25 * up; put(AR, i, -1.5, 3.75, 0, 0, -(a + w)); put(AL, i, 1.5, 3.75, 0, 0, hash(i, 28) > .4 ? a + w : .08); });
    for (const I of [T, LG, H, HR, HB, AR, AL]) I.instanceMatrix.needsUpdate = true; });
  return g;
}

// ------------------------------------------------------------ vehicles (front = +z). userData: wheels, flame(level, t)
function wheel(g, x, y, z, r = 1, w = .7, hub = '#e8c23a') { const W = grp(g, x, y, z); W.userData.r = r; const T = mesh(W, new THREE.CylinderGeometry(r, r, w, 16), plastic('#22222a', { rough: .9 })); T.rotation.z = PI / 2; const h = mesh(W, new THREE.CylinderGeometry(r * .5, r * .5, w + .1, 6), plastic(hub, { rough: .35 })); h.rotation.z = PI / 2; for (let k = 0; k < 4; k++) box(W, plastic('#3a3a44'), 0, Math.sin(k * PI / 2) * r * .82, Math.cos(k * PI / 2) * r * .82, w + .06, r * .22, r * .22); (g.userData.wheels ??= []).push(W); return W; }
const drive = (veh, o) => { veh.visible = true; veh.position.set(o.x ?? 0, o.y ?? 0, o.z ?? 0); veh.rotation.order = 'YXZ'; veh.rotation.set(o.pitch ?? 0, (o.yaw ?? 0) * DEG, o.roll ?? 0); for (const w of veh.userData.wheels || []) w.rotation.x = (o.dist ?? 0) / w.userData.r; veh.userData.flame?.(o.flame ?? 0); };
function flameOf(g, z, y, r = 1.1) {
  const F = grp(g, 0, y, z), o = mesh(F, new THREE.ConeGeometry(r, 5, 12).rotateX(-PI / 2).translate(0, 0, -2.5), basic('#ff8a1e', { fog: false }), 0, 0, 0, { cast: false }), i = mesh(F, new THREE.ConeGeometry(r * .6, 3.4, 12).rotateX(-PI / 2).translate(0, 0, -1.7), basic('#fff2b0', { fog: false }), 0, 0, 0, { cast: false }), gl = glow(F, 0, 0, -1.5, 9, '#ff9a3a');
  o.raycast = i.raycast = () => {}; g.userData.flame = (k) => { F.visible = k > .02; const w = 1 + Math.sin(NOW * 71) * .14 + Math.sin(NOW * 47) * .1; o.scale.set(k, k, k * w); i.scale.set(k, k, k * (2 - w)); gl.material.opacity = Math.min(1, k); gl.scale.setScalar(9 * k * w); };
}
function rocketCar(set) {
  const g = dyn(set, grp(sets[set])), red = plastic('#e0332e', { rough: .28 }), gold = plastic('#f2c230', { rough: .3 }), wh = plastic('#f7f4ee', { rough: .4 }), dk = plastic('#3a3f4c', { rough: .4 });
  const cz = (geo) => geo.rotateX(PI / 2); mesh(g, cz(new THREE.CylinderGeometry(1.7, 1.9, 7.4, 20)), red, 0, 2.1, -.4); mesh(g, cz(new THREE.CylinderGeometry(.25, 1.7, 3.6, 20)), wh, 0, 2.1, 5.1); mesh(g, new THREE.SphereGeometry(.32, 12, 8), gold, 0, 2.1, 6.95);
  mesh(g, cz(new THREE.CylinderGeometry(1.95, 1.95, .5, 20)), gold, 0, 2.1, -3.6); mesh(g, cz(new THREE.CylinderGeometry(1.75, 1.75, .35, 20)), gold, 0, 2.1, 3.2); mesh(g, cz(new THREE.CylinderGeometry(1.2, 1.7, 1.3, 16)), dk, 0, 2.1, -4.7);
  box(g, dk, 0, 3.6, -.5, 2.5, .5, 3.1); const ws = box(g, plastic('#a9dcff', { rough: .1, transparent: true, opacity: .55 }), 0, 4.45, 1.25, 2.3, 1.5, .14); ws.rotation.x = -.45; box(g, red, 0, 4.4, -2.1, 2.2, 1.7, .5);
  for (const s of [-1, 1]) { const f = box(g, gold, s * 2.5, 2.6, -3.1, 2.1, .25, 2.6); f.rotation.y = s * .35; box(g, dk, s * 2, 1.2, 2.6, 1.6, .35, .35); box(g, dk, s * 2, 1.2, -2.2, 1.6, .35, .35); } const top = box(g, gold, 0, 4.6, -3.5, .25, 2.4, 2.2); top.rotation.x = -.3;
  for (const s of [-1, 1]) { wheel(g, s * 2.6, 1, 2.6); wheel(g, s * 2.6, 1.15, -2.2, 1.15, .9); } flameOf(g, -5.2, 2.1, 1.15); g.userData.seat = [0, 1.7, -.5]; return g;
}
function bathtub(set) {
  const g = dyn(set, grp(sets[set])), wh = plastic('#fbfdff', { rough: .18 }), blue = plastic('#2f8fe0', { rough: .35 }), gold = plastic('#f2c230', { rough: .3 }), steel = plastic('#aab4c2', { rough: .25 });
  const rr = (w, l, r) => { const s = new THREE.Shape(), x = w / 2, y = l / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s; };
  const ring = (w, l, r, th, h) => { const s = rr(w, l, r); s.holes.push(new THREE.Path(rr(w - th * 2, l - th * 2, Math.max(.2, r - th)).getPoints(6))); return new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 8 }).rotateX(-PI / 2); };
  mesh(g, ring(4, 7.6, 1.7, .3, 2.1), wh, 0, 1.2, 0); mesh(g, new THREE.ExtrudeGeometry(rr(4, 7.6, 1.7), { depth: .3, bevelEnabled: false, curveSegments: 8 }).rotateX(-PI / 2), wh, 0, 1, 0); mesh(g, ring(4.7, 8.3, 1.9, .65, .38), wh, 0, 3.2, 0); mesh(g, ring(4.08, 7.68, 1.72, .1, .5), blue, 0, 1.9, 0);
  cyl(g, steel, 0, 4.4, -3.7, .2, 3.2, { seg: 8 }); const hd = cyl(g, steel, 0, 6, -3.1, .75, .4, { r2: .3 }); hd.rotation.x = -.5; box(g, steel, 0, 6, -3.5, .3, .3, 1); for (const s of [-1, 1]) sph(g, plastic(s < 0 ? '#e0443a' : '#3a7de0'), s * .7, 3.9, -3.75, .28);
  for (const s of [-1, 1]) { const p = mesh(g, new THREE.CylinderGeometry(.28, .28, 2.6, 8).rotateX(PI / 2), steel, s * 1.4, 1.5, -4.6); p.rotation.x = -.25; }
  const D = grp(g, 0, 3.75, 3.75), y = plastic('#ffd52e', { rough: .4 }); D.scale.setScalar(.72); sph(D, y, 0, .1, 0, .62, { s: [1, .8, 1.15] }); sph(D, y, 0, .85, .25, .42); box(D, plastic('#ff8a1e'), 0, .8, .72, .36, .14, .34); for (const s of [-1, 1]) sph(D, plastic('#14141a'), s * .2, .95, .6, .07); g.userData.duck = D;
  const wh2 = mesh(g, new THREE.TorusGeometry(.75, .13, 8, 18), plastic('#2a2a33'), 0, 3.55, 1.5); wh2.rotation.x = -.6; g.userData.steer = wh2;
  for (const s of [-1, 1]) { wheel(g, s * 2.5, 1, 2.5, 1, .7, '#ff8a1e'); wheel(g, s * 2.6, 1.15, -2.4, 1.15, .85, '#ff8a1e'); } g.userData.seat = [0, .95, -.7]; return g;
}
function bicycle(set) {
  const g = dyn(set, grp(sets[set])), m = plastic('#2fa7a0', { rough: .4 }), W = (z) => { const w = grp(g, 0, 1.3, z); w.userData.r = 1.3; mesh(w, new THREE.TorusGeometry(1.2, .13, 6, 20).rotateY(PI / 2), plastic('#22222a')); for (let k = 0; k < 4; k++) { const b = box(w, plastic('#c8ccd4'), 0, 0, 0, .06, 2.3, .06); b.rotation.x = k * PI / 4; } (g.userData.wheels ??= []).push(w); };
  W(-1.7); W(1.7); const bar = (a, b) => { const A = V(...a), B = V(...b), c = cyl(g, m, 0, 0, 0, .12, A.distanceTo(B), { seg: 6 }); c.position.copy(A.clone().add(B).multiplyScalar(.5)); c.quaternion.setFromUnitVectors(V(0, 1, 0), B.sub(A).normalize()); };
  bar([0, 1.3, -1.7], [0, 2.7, -.7]); bar([0, 2.7, -.7], [0, 2.8, 1.2]); bar([0, 1.3, -1.7], [0, 1.2, 0]); bar([0, 1.2, 0], [0, 2.8, 1.2]); bar([0, 1.3, 1.7], [0, 3.4, 1.1]); box(g, plastic('#22222a'), 0, 2.9, -.75, .6, .2, 1); box(g, plastic('#22222a'), 0, 3.4, 1.05, 2, .14, .14); box(g, plastic('#b98a5a'), 0, 3.2, 1.9, 1.5, .9, 1.1); for (const s of [-.4, 0, .4]) { const l = cyl(g, plastic('#e0a85a'), s, 3.9, 1.9, .17, 1.5, { seg: 8 }); l.rotation.z = s * .5; } g.userData.seat = [0, 1.05, -.75]; return g;
}
function fireTruck(set) {
  const g = dyn(set, grp(sets[set])), red = plastic('#d92b2b', { rough: .3 }), wh = plastic('#f7f4ee'), gl = plastic('#9fd4f5', { rough: .1 }), st = plastic('#c4cad4', { rough: .3 }); box(g, red, 0, 3.3, -2.2, 5, 4, 9); box(g, red, 0, 3, 4.6, 5, 3.4, 4.2); box(g, gl, 0, 5.4, 4.1, 4.6, 1.6, 2.8); box(g, red, 0, 6.35, 4, 4.9, .35, 3.4); box(g, wh, 0, 2.6, .4, 5.12, .5, 12.8); box(g, st, 0, 1.6, 6.9, 5.2, .8, .5);
  for (const s of [-1, 1]) { box(g, st, s * .9, 5.8, -1.6, .25, .3, 10); wheel(g, s * 2.4, 1.3, 4.2, 1.3, .9, '#c4cad4'); wheel(g, s * 2.4, 1.3, -4, 1.3, .9, '#c4cad4'); sph(g, plastic('#fff6cc', { emissive: '#ffe9a0', ei: .8 }), s * 1.8, 2.7, 6.75, .4); } for (let k = 0; k < 10; k++) box(g, st, 0, 5.8, -6 + k, 1.8, .16, .16);
  const L = [-1, 1].map((s) => { const m = plastic(s < 0 ? '#ff3030' : '#3a6cff', { emissive: s < 0 ? '#ff2020' : '#2050ff', ei: 1, k: s }).clone(); box(g, m, s * 1.2, 6.85, 4.2, 1.5, .7, .9, { cast: false }); return [m, glow(g, s * 1.2, 7, 4.2, 6, s < 0 ? '#ff4040' : '#4a7cff')]; });
  g.userData.siren = (t) => L.forEach(([m, h], i) => { const k = Math.max(0, Math.sin(t * 14 + i * PI)); m.emissiveIntensity = .3 + k * 3; h.material.opacity = k; }); g.userData.seat = [0, 2.6, 4]; return g;
}

// ------------------------------------------------------------ props
const GOLD = () => new THREE.MeshStandardMaterial({ color: '#ffc62e', roughness: .25, metalness: .15, emissive: '#c07a00', emissiveIntensity: .35 });
function goldKey(parent) { const g = grp(parent), m = GOLD(); mesh(g, new THREE.TorusGeometry(.85, .26, 10, 24), m, 0, 2.6, 0); cyl(g, m, 0, .3, 0, .24, 3.2, { seg: 10 }); box(g, m, .5, -.9, 0, .9, .38, .3); box(g, m, .42, -.25, 0, .7, .34, .3); sph(g, plastic('#e0332e', { rough: .2 }), 0, 2.6, 0, .36); return g; }
function topHat(a) { const g = grp(a.head, 0, .62, -.05), m = plastic('#4b2a78', { rough: .5 }); cyl(g, m, 0, .08, 0, 1.15, .16, { seg: 24 }); cyl(g, m, 0, .85, 0, .78, 1.5, { r2: .86, seg: 24 }); cyl(g, plastic('#ffc62e', { rough: .3 }), 0, .32, 0, .82, .34, { seg: 24 }); g.visible = false; return g; }
function townHall(set, x, z) {
  const g = grp(sets[set], x, 0, z), w = plastic('#f6efe0', { rough: .7 }), st = plastic('#d8cfbf'), rf = plastic('#3f7f78', { rough: .6 }), gd = GOLD(), win = plastic('#3b5a7c', { emissive: '#ffd98a', ei: .25 });
  for (let k = 0; k < 5; k++) box(g, st, 0, .3 + k * .6, 8 - k * 1.2, 26 - k * 1.2, .6, 6); box(g, w, 0, 11, -6, 40, 16, 16); box(g, rf, 0, 19.6, -6, 42, 1.4, 18);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { cyl(g, w, s * (3.6 + k * 3.6), 9.8, 3.6, .8, 13.4, { seg: 14 }); box(g, st, s * (3.6 + k * 3.6), 3.2, 3.6, 2.1, .6, 2.1); } box(g, w, 0, 17.3, 3.2, 25, 1.8, 4); const ped = mesh(g, new THREE.CylinderGeometry(13.4, 13.4, 3.6, 3, 1).rotateX(PI / 2).rotateZ(0), rf, 0, 0, 0); ped.scale.set(1, -.42, 1); ped.position.set(0, 21, 3.4);
  box(g, plastic('#7a4a2a'), 0, 6.6, 2.1, 4.4, 7.4, .4); for (const s of [-1, 1]) for (const y of [8, 14]) for (const k of [0, 1]) box(g, win, s * (15 + k * 3.4 - 1.2), y, 2.05, 2, 3.4, .3); box(g, w, 0, 27, -5, 9, 14, 9); const cf = canvasTex(256, 256, (c) => { c.fillStyle = '#fffdf4'; c.beginPath(); c.arc(128, 128, 124, 0, TAU); c.fill(); c.lineWidth = 12; c.strokeStyle = '#3a2a20'; c.stroke(); c.lineCap = 'round'; for (let k = 0; k < 12; k++) { c.beginPath(); c.moveTo(128 + Math.sin(k * PI / 6) * 96, 128 - Math.cos(k * PI / 6) * 96); c.lineTo(128 + Math.sin(k * PI / 6) * 108, 128 - Math.cos(k * PI / 6) * 108); c.stroke(); } c.lineWidth = 14; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 48); c.moveTo(128, 128); c.lineTo(180, 158); c.stroke(); });
  mesh(g, new THREE.CircleGeometry(3.3, 32), plastic('#ffffff', { map: cf }), 0, 28, -.42, { cast: false }); box(g, rf, 0, 34.4, -5, 10.4, 1, 10.4); mesh(g, new THREE.SphereGeometry(4.4, 20, 10, 0, TAU, 0, PI / 2), gd, 0, 34.8, -5); cyl(g, gd, 0, 41, -5, .25, 5, { seg: 8 }); return g;
}
function startArch(set, x) {   // checkered start and finish gate over a road along x (z -6..6): no words needed
  const g = grp(sets[set], x, 0, 0), ck = plastic('#ffffff', { map: canvasTex(512, 64, (c) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#16161c' : '#ffffff'; c.fillRect(i * 32, j * 32, 32, 32); } }), rough: .7, a: 1 }); for (const s of [-1, 1]) { cyl(g, plastic('#e0332e'), 0, 6.5, s * 7.4, .55, 13, { seg: 12 }); sph(g, GOLD(), 0, 13.4, s * 7.4, .9); } const b = box(g, ck, 0, 11.6, 0, 1, 2.6, 14.6); { const uv = b.geometry.attributes.uv; void uv; }
  const li = []; for (let i = 0; i < 2; i++) for (let j = 0; j < 11; j++) li.push({ p: [(i - .5) * 1.1, .1, -5.5 + j * 1.1], c: (i + j) % 2 ? '#16161c' : '#ffffff' }); inst(sets[set], new THREE.BoxGeometry(1.1, .06, 1.1), plastic('#ffffff', { line: 1 }), li.map((e) => ({ ...e, p: [e.p[0] + x, e.p[1], e.p[2]] })), { cast: false }); return g;
}
function bunting(set, a, b, n = 14) { const li = []; for (let i = 0; i <= n; i++) { const u = i / n, p = lerp3(a, b, u); li.push({ p: [p[0], p[1] - Math.sin(u * PI) * 3 - .7, p[2]], c: PARTY[i % 6], r: [0, Math.atan2(b[0] - a[0], b[2] - a[2]) + PI / 2, PI] }); } inst(sets[set], new THREE.ConeGeometry(.8, 1.5, 3), plastic('#ffffff', { rough: .8, b: 1 }), li, { cast: false }); }

// what kit.js (the writers' library) builds on
export { THREE, V, DEG, PI, TAU, DUR, at, lineStart, clamp, lerp, smooth, hash, plastic, canvasTex, box, cyl, sph, glow, pool, sets, house, tree, actors, shade, LOOKS, EASE, POSE, add, mixPose, pup,
  cast as newActor, S, snd, bed, fx, dyn, shake, whip, facet, basic, grp, mesh, inst, pines, rocks, ground, peaks, clouds, parts, burst, confetti, crowd, townHall, bunting, goldKey, rocketCar, bathtub, bicycle, fireTruck, PARTY };
export const { lamp, fence, car, sign } = BT;
export { BT as bt };
