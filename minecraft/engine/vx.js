// Cubic Curious engine (blocky voxel look). Reusable parts of the owner-approved comparison reel "Hoover Dam Was Poured in
// Blocks" (comparison/eight-full/minecraft/build/index.html, 2026-12-11) and the /minecraft skill's cottage build, made general:
// three.js at 1080x1920 with soft sun shadows, a gradient sky dome and flat blocky clouds, every texture a 16x16 pixel canvas
// drawn in code (nearest-neighbour), things that land with a drop, squash and bounce, puffs of dust cubes, big white pixel-font
// captions with a dark blocky outline and a stepped pop, a wooden label plate that drops in.
// Every frame is a pure function of time: VX.finish() registers window.__timelines.main.seek(t), which render.mjs calls.
// A video = DATA (narration words, from build.py) + story.js (sets, blocks, per-frame updates and shots, all word-anchored).
// IP rule: style only. Never Minecraft's name, logo, textures, HUD, font, mobs or player character; no readable text or real
// logos in the world. The figure is an original blocky worker.
//
// MANUAL (story.js reads `const { ... } = window.VX;`)
//   time      at('word', n=1, end=false), lineStart(i), lineEnd(i), lineWords(i), nLines, DUR, words   (lines count from 0)
//   maths     rnd() (seeded), hash2(i,j,s), clamp, smooth(a,b,x), lin(a,b,x), lerp(a,b,k), easeIO, easeOut, backOut, V(x,y,z)
//   textures  tex16((x,y) => [r,g,b,a?]), C('#rrggbb'), mul(rgb,k), pick(arr), noisy(['#..',...]), noisePair(pal) -> {n, g}
//             (g = the same pixels desaturated blue-grey, for a "what if"), solid('#hex') -> block material of one noisy colour
//   materials M.<name>: per-block (object UVs; use for blocks that move). WM.<name>: world UVs, one texture tile per world
//             unit on any box size (use for terrain, walls, columns that grow). Names: grass dirt stone cobble plank roof log
//             leaves sand gravel water snow ice glass brick concrete rock rockLight rockDark iron steel dark gold glow wool.
//             M.grass and M.log are 6-face arrays. wmat(tex, { top }) makes your own world-UV material. lam(map, o), basic(color, o)
//   shapes    box(parent, mat, x, y, z, sx, sy=sx, sz=sx) (centre), B(parent, mat, x0,y0,z0, x1,y1,z1) (corners),
//             inst(parent, mat, [[x,y,z,sx,sy,sz], ...], { colors }) (many static boxes in one draw call), group(parent, x,y,z, ry),
//             path([V..]) + pathAt(p, s) + along(p, step, size) (cubes along a polyline: pipes, rails, cables)
//   sets      set({ sky: 'day'|'dusk'|'night'|'grey'|'whatif', ground: 'grass'|'sand'|'snow'|'stone'|'dirt'|'water'|null,
//             clouds: true, fog: [near, far], bg: 0xrrggbb (no sky dome: a plain backdrop, e.g. an x-ray), light: 1 })
//             terrain(set, (i, j) => height, { x0, x1, z0, z1, top: 'grass', fill: 'dirt' }) (block columns; cell (i,j) centred
//             on x=i, z=j), trees(set, [[x, z, base, h, 'oak'|'pine'], ...]), water(set, x0, z0, x1, z1, y)
//   build     build(set, [{ x, y, z, m: 'plank'|material, t?, out?, s? }, ...], { t0, t1, order: 'up'|'given', h0, D, sq,
//             dust: 4 }) THE signature: each block (centre x, z; bottom y; size s) drops in at t with a spin, squash and bounce;
//             blocks without t are spread from t0 to t1 (bottom layer first); `out` = the time a block pops away again.
//             cuboid(x0,y0,z0, x1,y1,z1, m, { hollow }) and layer helpers return block lists. drop(t, T0) = the same landing curve
//             for your own meshes ({ vis, y, sy, sxz }).
//   effects   puffs(set, [{ t, x, y, z, n: 12, r: .6, s: .2, col: '#d9d6d0', g: 1.4 }, ...]) (cube dust/frost/splash bursts)
//   people    person({ shirt, pants, hat: '#f4c21f'|null, hair, skin, scale: .6 }) -> group (about 1.8 blocks tall at .6);
//             p.userData.{legL, legR, armL, armR, head} rotate; walk(p, t, on). Generic, original, never a likeness.
//   shots     shot(t0, set, [camPos, lookAt], [camPos, lookAt] (end of the move), { ease: 'linear'|'out'|'inout'|'in', fov: 35,
//             sky: 'dusk' (override the set's sky for this shot), ext (shadow area), tag }) or shot(t0, set, (t) => [pos, look, ext])
//             A shot runs until the next shot's t0. each((t, shot) => ...) runs every frame before the render.
//   overlays  label('726 feet', t0, t1, { x: 120, y: 330 }) (px; keep y 150-700), emph('word', ['blocks', 2]) (yellow in the
//             captions), flash(t) (white), dip(t) (dip to black around a cut), shake(t, amp=.03)
//   challenge (Build It. Test It. Break It.; see minecraft/examples/bridge-vs-train/story.js)
//             orbit(az, el, dist, x, y, z=0) -> [camPos, lookAt] in degrees (use for shot() ends), keys([[t, v], ...]) -> f(t),
//             tile(parent, x, y, z, mat) one countable block with a dark outline (own mesh, move it freely),
//             fall(x, y, t, t0, spin, floor) -> { x, y, rz, hit } for anything that collapses,
//             readout((t) => html | null) the live panel low in the frame, meter(value, max, unit) -> html (green/yellow/red),
//             digits('40 t') pixel digits for html, banner(html, t0, t1) title plate, disclaimer(text) persistent line at the top,
//             verdict(t, holds, { text, until, set, x, y, z }) stamp + shake + sound + (with set) confetti or dust: use it for
//             BOTH outcomes, so "it holds" lands as hard as a collapse; sfx(t, 'clack'|'crack'|'splash'|'win'|'boom')
//   Captions are built for you from the narration: 1-3 words, big white pixel letters at y 1150 (the 1060-1240 band).
import * as THREE from 'three';

const D = window.DATA, words = D.words, DUR = D.dur;
const W = 1080, H = 1920, PI = Math.PI;
const $ = (id) => document.getElementById(id);

// ------------------------------------------------------------ time: word anchors (as the other engines)
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9$%]/g, '');
function at(w, n = 1, end = false) {
  if (typeof w === 'number') { if (!words[w]) throw new Error(`word index ${w} not in narration`); return end ? words[w].e : words[w].s; }
  let k = 0; for (const x of words) if (norm(x.w) === norm(w) && ++k === n) return end ? x.e : x.s;
  throw new Error(`word "${w}" #${n} not in narration`);
}
const lineWords = (i) => { const ws = words.filter((x) => x.line === i); if (!ws.length) throw new Error(`line ${i} not in narration`); return ws; };
const lineStart = (i) => lineWords(i)[0].s, lineEnd = (i) => { const ws = lineWords(i); return ws[ws.length - 1].e; };
const nLines = Math.max(...words.map((w) => w.line)) + 1;

// ------------------------------------------------------------ maths
let seed = 77;
const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, x) => a + (b - a) * x;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lin = (a, b, x) => clamp((x - a) / (b - a), 0, 1);
const easeIO = (x) => { x = clamp(x, 0, 1); return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
const easeOut = (x) => { x = clamp(x, 0, 1); return 1 - (1 - x) * (1 - x) * (1 - x); };
const backOut = (k) => { const s = 1.9; k -= 1; return k * k * ((s + 1) * k + s) + 1; };
function hash2(i, j, s) { let h = Math.imul(i | 0, 374761393) ^ Math.imul(j | 0, 668265263) ^ Math.imul(s | 0, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ------------------------------------------------------------ renderer
const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.localClippingEnabled = true;
const camera = new THREE.PerspectiveCamera(35, W / H, 0.05, 1500);
camera.setViewOffset(W, H, 0, 190, W, H);                // subjects sit above the caption band

// ------------------------------------------------------------ 16x16 procedural textures (no game assets)
const C = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const pick = (arr, w) => { if (!w) return arr[Math.floor(rnd() * arr.length)]; let s = 0; for (const x of w) s += x; let r = rnd() * s; for (let i = 0; i < arr.length; i++) { r -= w[i]; if (r <= 0) return arr[i]; } return arr[arr.length - 1]; };
const mul = (c, k) => [clamp(Math.round(c[0] * k), 0, 255), clamp(Math.round(c[1] * k), 0, 255), clamp(Math.round(c[2] * k), 0, 255), c.length > 3 ? c[3] : 255];
function texFrom(px, n = 16) {
  const cv = document.createElement('canvas'); cv.width = cv.height = n;
  const ctx = cv.getContext('2d'); const img = ctx.createImageData(n, n);
  px.forEach((p, k) => { img.data[k * 4] = p[0]; img.data[k * 4 + 1] = p[1]; img.data[k * 4 + 2] = p[2]; img.data[k * 4 + 3] = p.length > 3 ? p[3] : 255; });
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapLinearFilter;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.userData = { cv, ctx, img };
  return t;
}
const pxGrid = (draw, n = 16) => { const out = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) out.push(draw(x, y)); return out; };
const tex16 = (draw, n = 16) => texFrom(pxGrid(draw, n), n);
const desat = (p) => { const g = p[0] * .3 + p[1] * .59 + p[2] * .11; return [Math.round(lerp(p[0], g, .78) * .9), Math.round(lerp(p[1], g, .78) * .94), Math.round(lerp(p[2], g, .78) * 1.06), p[3] ?? 255]; };
function noisePair(pal, k0 = .92, k1 = .16, edge = 0) {
  const px = pxGrid((x, y) => { const e = edge && (x === 0 || y === 0 || x === 15 || y === 15) ? edge : 1; return mul(pick(pal.map(C)), (k0 + rnd() * k1) * e); });
  return { n: texFrom(px), g: texFrom(px.map(desat)) };
}
const noisy = (pal, k0, k1, edge) => noisePair(pal, k0, k1, edge).n;
// world-space UVs: one texture tile per world unit on every face, any box size (columns grow without UV work)
function wmat(tex, { top = null, ...o } = {}) {
  const m = new THREE.MeshLambertMaterial({ map: tex, ...o });
  const topU = { value: top || tex }, offU = { value: new THREE.Vector2() };
  m.userData = { topU, offU };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.topMap = topU; sh.uniforms.uOff = offU;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        mat4 wm_ = modelMatrix * instanceMatrix;
      #else
        mat4 wm_ = modelMatrix;
      #endif
        vWP = (wm_ * vec4(position, 1.0)).xyz; vWN = normalize(mat3(wm_) * normal);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; uniform sampler2D topMap; uniform vec2 uOff;')
      .replace('#include <map_fragment>', `vec3 an_ = abs(vWN); vec4 tx_;
        if (an_.y > 0.5) { vec2 uv_ = vec2(vWP.x, floor(vWP.z) + 0.07 + fract(vWP.z) * 0.86) + uOff; tx_ = vWN.y > 0.0 ? texture2D(topMap, uv_) : texture2D(map, uv_); }
        else if (an_.x > 0.5) tx_ = texture2D(map, vec2(vWP.z, vWP.y) + uOff);
        else tx_ = texture2D(map, vWP.xy + uOff);
        diffuseColor *= tx_;`);
  };
  m.customProgramCacheKey = () => 'wuv1';
  return m;
}
const lam = (map, o = {}) => new THREE.MeshLambertMaterial({ map, ...o });
const basic = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });

// the palette (Hoover Dam reel + /minecraft skill cottage)
const GREENS = ['#5c9b3b', '#65a443', '#6fad4b', '#558f37', '#79b655', '#4c8631'].map(C), GW = [3, 3, 2, 2, 1, 1];
const DIRT = ['#866043', '#7a573c', '#96704d', '#6b4a31', '#8d6849', '#5f432c'].map(C);
const dripD = Array.from({ length: 16 }, () => 3 + (rnd() < .55 ? 1 : 0) + (rnd() < .22 ? 1 : 0));
const cobPts = Array.from({ length: 10 }, () => [rnd() * 16, rnd() * 16, .78 + rnd() * .4]);
function planks(pal, seam) {
  const offs = [3 + Math.floor(rnd() * 4), 9 + Math.floor(rnd() * 4), 1 + Math.floor(rnd() * 4), 7 + Math.floor(rnd() * 5)];
  const tone = Array.from({ length: 32 }, () => .9 + rnd() * .2);
  return tex16((x, y) => { const b = Math.floor(y / 4); if (y % 4 === 3) return mul(C(seam), .95 + rnd() * .1); if (x === offs[b]) return mul(C(seam), 1.1); return mul(pick(pal.map(C)), tone[b * 8 + (x >> 1)] * (.95 + rnd() * .08)); });
}
const barkTone = Array.from({ length: 16 }, () => pick(['#6a5032', '#5c4429', '#4d3820', '#76593a']));
const TX = {
  grassTop: tex16(() => pick(GREENS, GW)),
  grassSide: tex16((x, y) => y < dripD[x] ? mul(pick(GREENS, GW), .92) : (rnd() < .05 ? C('#7d7a76') : pick(DIRT))),
  dirt: tex16(() => rnd() < .04 ? C('#7d7a76') : pick(DIRT)),
  stone: noisy(['#8b8b8b', '#838383', '#929292', '#7a7a7a', '#9a9a9a']),
  cobble: tex16((x, y) => {
    let d1 = 99, d2 = 99, k1 = 0;
    for (let i = 0; i < cobPts.length; i++) for (let ox = -16; ox <= 16; ox += 16) for (let oy = -16; oy <= 16; oy += 16) {
      const d = Math.hypot(x + .5 - cobPts[i][0] - ox, y + .5 - cobPts[i][1] - oy); if (d < d1) { d2 = d1; d1 = d; k1 = i; } else if (d < d2) d2 = d; }
    if (d2 - d1 < 1.15) return mul(C('#4e4e4e'), .9 + rnd() * .2);
    return mul(C('#8b8b8b'), cobPts[k1][2] * (.9 + rnd() * .2) * (d1 < 1.6 ? 1.08 : 1));
  }),
  plank: planks(['#b48c56', '#a7814d', '#bd975e', '#9e7848'], '#6f5333'),
  roof: planks(['#7a4a2e', '#6d4128', '#855236', '#633a23'], '#3f2414'),
  logSide: tex16((x) => rnd() < .16 ? mul(C(barkTone[x]), .72) : mul(C(barkTone[x]), .92 + rnd() * .16)),
  logTop: tex16((x, y) => { const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)); if (d > 6.5) return mul(C(barkTone[(x + y) & 15]), .95); return mul(C(Math.floor(d) % 2 ? '#b2915b' : '#987745'), .94 + rnd() * .1); }),
  leaves: tex16(() => rnd() < .13 ? [0, 0, 0, 0] : pick(['#3c7b28', '#468b2f', '#306b21', '#295d1b', '#549a3b'].map(C))),
  pine: tex16(() => rnd() < .1 ? [0, 0, 0, 0] : pick(['#2f5a35', '#36643b', '#284f2e', '#3d6e42'].map(C))),
  sand: noisy(['#dccf9c', '#d6c893', '#e2d6a6', '#cfc08b']),
  gravel: noisy(['#a8957a', '#9e8b71', '#b19f84', '#958369', '#8b7a62']),
  water: noisy(['#3f86c4', '#3a7ebb', '#4a92cf', '#3577b2', '#5aa2da'], .95, .12),
  snow: noisy(['#f4f8fb', '#eef3f7', '#f9fbfd', '#e6edf3'], .97, .05),
  ice: noisy(['#9fd0f2', '#a8d7f6', '#93c6ea', '#b3def8'], .95, .1),
  glass: tex16((x, y) => { if (x === 0 || x === 15 || y === 0 || y === 15) return [222, 240, 248, 255]; if ((x - y === 3 && x > 4 && x < 10) || (x - y === 6 && x > 8 && x < 12) || (x - y === -5 && x > 2 && x < 6)) return [255, 255, 255, 200]; return [196, 228, 242, 46]; }),
  brick: tex16((x, y) => { const r = Math.floor(y / 4), o = r % 2 ? 4 : 0; if (y % 4 === 3 || (x + o) % 8 === 7) return mul(C('#c8bfb2'), .9 + rnd() * .1); return mul(pick(['#9c4a37', '#a8523d', '#8f4332', '#b05a44'].map(C)), .92 + rnd() * .12); }),
  concrete: noisy(['#b9b5ac', '#b2aea5', '#c0bcb3', '#aba79e'], .93, .12),
  rock: noisy(['#b9693c', '#ad5f36', '#c27443', '#a35633']),
  rockLight: noisy(['#cf8f5a', '#c4844f', '#d89b64', '#bd7c49']),
  rockDark: noisy(['#94503a', '#8a4834', '#9d5840', '#81432f']),
  rockTop: noisy(['#d7b07a', '#cfa671', '#ddb985', '#c79f69'], .94, .12),
  iron: tex16((x, y) => (x === 0 || y === 0) ? C('#eeeeee') : (x === 15 || y === 15) ? C('#8a8a8a') : mul(pick(['#c9c9c9', '#c2c2c2', '#cfcfcf', '#bcbcbc'].map(C)), .95 + rnd() * .08)),
  steel: tex16((x, y) => mul(pick(['#7e848c', '#787e86', '#858b93', '#70767e'].map(C)), (x === 0 || y === 0 || x === 15 || y === 15 ? .82 : .94) + rnd() * .1)),
  dark: noisy(['#3b3c42', '#36373d', '#404147'], .94, .1),
  gold: tex16((x, y) => (x === 0 || y === 0) ? C('#fff3a8') : (x === 15 || y === 15) ? C('#b8860b') : mul(pick(['#f2c23a', '#e8b52c', '#f7cd4a', '#deaa25'].map(C)), .95 + rnd() * .08)),
  glow: noisy(['#ffd66e', '#ffbe48', '#ffe7a0', '#ffc95a'], .96, .08),
  wool: noisy(['#f2f2f2', '#ebebeb', '#f7f7f7', '#e4e4e4'], .95, .08),
};
const M = {}, WM = {};
for (const k of ['dirt', 'stone', 'cobble', 'plank', 'roof', 'sand', 'gravel', 'water', 'snow', 'ice', 'brick', 'concrete', 'rock', 'rockLight', 'rockDark', 'iron', 'steel', 'dark', 'gold', 'wool']) {
  M[k] = lam(TX[k]); WM[k] = wmat(TX[k], ['rock', 'rockLight', 'rockDark'].includes(k) ? { top: TX.rockTop } : {});
}
M.grass = [lam(TX.grassSide), lam(TX.grassSide), lam(TX.grassTop), M.dirt, lam(TX.grassSide), lam(TX.grassSide)];
WM.grass = wmat(TX.grassSide, { top: TX.grassTop });
M.log = [lam(TX.logSide), lam(TX.logSide), lam(TX.logTop), lam(TX.logTop), lam(TX.logSide), lam(TX.logSide)];
WM.log = wmat(TX.logSide, { top: TX.logTop });
M.leaves = WM.leaves = lam(TX.leaves, { alphaTest: .5 });
M.pine = WM.pine = lam(TX.pine, { alphaTest: .5 });
M.glass = WM.glass = lam(TX.glass, { transparent: true, depthWrite: false });
M.glow = WM.glow = lam(TX.glow, { emissive: 0xffb040, emissiveMap: TX.glow, emissiveIntensity: .8 });
const SOLID = {};
const solid = (hex) => SOLID[hex] ??= lam(noisy([hex], .93, .12));
const matOf = (m) => typeof m === 'string' ? (M[m] ?? (m[0] === '#' ? solid(m) : (() => { throw new Error(`no block material "${m}"`); })())) : m;

// ------------------------------------------------------------ shapes
const boxGeo = new THREE.BoxGeometry(1, 1, 1);
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v4 = new THREE.Vector3(), s4 = new THREE.Vector3(), e4 = new THREE.Euler();
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0), QI = new THREE.Quaternion();
function B(parent, mat, x0, y0, z0, x1, y1, z1, { cast = true, receive = true } = {}) {
  const m = new THREE.Mesh(boxGeo, matOf(mat)); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.scale.set(x1 - x0, y1 - y0, z1 - z0);
  m.castShadow = cast; m.receiveShadow = receive; parent.add(m); return m;
}
function box(parent, mat, x, y, z, sx, sy = sx, sz = sx, { cast = true, receive = true } = {}) {
  const m = new THREE.Mesh(boxGeo, matOf(mat)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = cast; m.receiveShadow = receive; parent.add(m); return m;
}
function inst(parent, mat, list, { cast = true, receive = true, colors = false } = {}) {
  const im = new THREE.InstancedMesh(boxGeo, matOf(mat), Math.max(1, list.length));
  list.forEach((b, i) => im.setMatrixAt(i, m4.compose(v4.set(b[0], b[1], b[2]), QI, s4.set(b[3] ?? 1, b[4] ?? b[3] ?? 1, b[5] ?? b[3] ?? 1))));
  if (!list.length) im.setMatrixAt(0, ZERO);
  if (colors) { const c = new THREE.Color(1, 1, 1); for (let i = 0; i < list.length; i++) im.setColorAt(i, c); }
  im.castShadow = cast; im.receiveShadow = receive; im.frustumCulled = false; parent.add(im); return im;
}
const group = (parent, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
function path(P) { const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1])); return { P, cum, L: cum[cum.length - 1] }; }
function pathAt(pl, s, out = new THREE.Vector3()) {
  s = clamp(s, 0, pl.L); let i = 1; while (i < pl.cum.length - 1 && pl.cum[i] < s) i++;
  const a = pl.cum[i - 1], b = pl.cum[i]; return out.copy(pl.P[i - 1]).lerp(pl.P[i], b > a ? (s - a) / (b - a) : 0);
}
function along(pl, step, size) { const out = []; for (let s = 0; s <= pl.L + 1e-6; s += step) { const p = pathAt(pl, s); out.push([p.x, p.y, p.z, size, size, size, s]); } return out; }

// ------------------------------------------------------------ per-frame registry
const EACH = [];
const each = (f) => { EACH.push(f); return f; };   // f(t, shot) runs every frame before the render

// ------------------------------------------------------------ the landing curve: drop, squash and bounce
function drop(t, T0, D = .22, h0 = 1.5, sq = .25) {
  const u = t - (T0 - D);
  if (u < 0) return { vis: false, y: h0, sy: 1, sxz: 1 };
  if (t < T0) { const p = u / D; return { vis: true, y: h0 * (1 - p * p), sy: 1, sxz: 1 }; }
  const v = t - T0, s = sq * Math.exp(-v * 13) * Math.cos(v * 30);
  return { vis: true, y: v < .16 ? .06 * Math.sin(Math.PI * v / .16) : 0, sy: 1 - s, sxz: 1 + s * .45 };
}

// ------------------------------------------------------------ puffs: dust / frost / splash bursts of cubes
function puffs(scene, events, max = 120, mat = null) {
  const im = new THREE.InstancedMesh(boxGeo, mat || new THREE.MeshLambertMaterial({ color: 0xffffff }), max);
  im.frustumCulled = false; im.castShadow = false; scene.add(im);
  const cc = new THREE.Color();
  events.forEach((e, ei) => { e.n ??= 12; e.r ??= .6; e.s ??= .2; e.col ??= '#d9d6d0'; e.parts = [];
    for (let i = 0; i < e.n; i++) { const h = (k) => hash2(ei * 97 + i, k, 13); e.parts.push({ a: i / e.n * 6.283 + (h(1) - .5) * .6, v: e.r * (1.6 + h(2) * 2.4), u: e.r * (.4 + h(3) * 2), s: e.s * (.7 + h(4) * .6), life: .45 + h(5) * .3, sp: (h(6) - .5) * 8, k: h(7) }); } });
  const upd = (t) => {
    let n = 0;
    for (const e of events) {
      const a = t - e.t; if (a < 0 || a > .8) continue;
      for (const p of e.parts) {
        if (n >= max) break;
        if (a > p.life) continue;
        const hd = p.v * (1 - Math.exp(-5 * a)) / 5, s = p.s * (1 - Math.pow(a / p.life, 1.8));
        q4.setFromEuler(e4.set(p.sp * a, p.sp * a * .7, 0));
        im.setMatrixAt(n, m4.compose(v4.set(e.x + Math.cos(p.a) * (hd + e.r * .3), e.y + p.u * a - (e.g ?? 1.4) * e.r * a * a, e.z + Math.sin(p.a) * (hd + e.r * .3) * (e.flat ?? 1)), q4, s4.set(s, s, s)));
        im.setColorAt(n, cc.set(e.col).multiplyScalar(.85 + p.k * .25)); n++;
      }
    }
    for (let i = n; i < max; i++) im.setMatrixAt(i, ZERO);
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
  };
  im.userData.events = events;
  each(upd); return im;
}

// ------------------------------------------------------------ sets: sky dome, lights, ground, clouds
const SKIES = {
  day: { top: 0x5b93f0, hor: 0xb9d3f8, hs: 0xf4f8ff, hg: 0x8d7a66, hi: 1.85, sc: 0xfff1da, si: 1.6, dir: V(-.55, 1, .65).normalize() },
  whatif: { top: 0x7f8ea6, hor: 0xc6ccd5, hs: 0xe8eef6, hg: 0x7a7e86, hi: 1.7, sc: 0xeef2ff, si: 1.1, dir: V(-.55, 1, .65).normalize() },
  dusk: { top: 0x4d63a6, hor: 0xf2b072, hs: 0xe0e6ff, hg: 0x6a5244, hi: 1.6, sc: 0xffe0bc, si: 1.8, dir: V(-1, .55, .75).normalize() },
  night: { top: 0x0d1633, hor: 0x2b3a66, hs: 0x8fa2d8, hg: 0x1c2030, hi: .9, sc: 0xbfd0ff, si: .6, dir: V(.5, 1, .4).normalize() },
  grey: { top: 0x8794a6, hor: 0xc9ced6, hs: 0xe6eaf0, hg: 0x6e6a64, hi: 1.75, sc: 0xf2f2f2, si: .8, dir: V(-.4, 1, .6).normalize() },
};
const GROUND = { grass: TX.grassTop, sand: TX.sand, snow: TX.snow, stone: TX.stone, dirt: TX.dirt, water: TX.water };
function set({ sky = 'day', ground = 'grass', clouds = true, fog = [150, 520], bg = null, light = 1 } = {}) {
  if (!SKIES[sky]) throw new Error(`set: no sky "${sky}" (day, dusk, night, grey, whatif)`);
  const s = new THREE.Scene(), u = { sky, light, bg };
  if (bg != null) { s.background = new THREE.Color(bg); s.fog = new THREE.Fog(bg, fog[0], fog[1]); }
  else {
    const top = { value: new THREE.Color(SKIES[sky].top) }, hor = { value: new THREE.Color(SKIES[sky].hor) };
    const dome = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 12), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top, hor },
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 top; uniform vec3 hor; varying vec3 vP; void main(){ float h = normalize(vP).y; float k = smoothstep(-0.05, 0.5, h); gl_FragColor = vec4(mix(hor, top, pow(k, 0.8)), 1.0);\n#include <colorspace_fragment>\n}' }));
    dome.renderOrder = -10; dome.frustumCulled = false; s.add(dome);
    Object.assign(u, { dome, top: top.value, hor: hor.value });
    s.fog = new THREE.Fog(SKIES[sky].hor, fog[0], fog[1]);
  }
  const hemi = new THREE.HemisphereLight(0xf4f8ff, 0x8d7a66, 1.9); s.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1da, 1.6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; s.add(sun, sun.target);
  Object.assign(u, { hemi, sun });
  if (ground) {
    if (!GROUND[ground]) throw new Error(`set: no ground "${ground}"`);
    const gm = ground === 'water' ? WM.water : wmat(GROUND[ground]);
    const g = new THREE.Mesh(new THREE.BoxGeometry(3000, 1, 3000), gm); g.position.y = -.5; g.receiveShadow = true; s.add(g); u.ground = g;
  }
  if (clouds && bg == null) {
    const cl = []; for (let a = -14; a <= 14; a++) for (let b = -14; b <= 2; b++) { const n = hash2(a >> 1, b >> 1, 21) * .7 + hash2(a, b, 5) * .3; if (n > .67) cl.push([a * 12, 95, b * 12 - 60, 12, 3, 12]); }
    u.clouds = inst(s, basic(0xffffff, { fog: false }), cl, { cast: false, receive: false });
  }
  s.userData = u; return s;
}
// sky colours and light for a set this frame (each() may change u.top / u.hor / u.hemi / u.sun afterwards)
function applySky(s, mode, k = 1) {
  const u = s.userData, p = SKIES[mode];
  if (u.dome) { u.top.set(p.top); u.hor.set(p.hor); s.fog.color.set(p.hor); }
  u.hemi.color.set(p.hs); u.hemi.groundColor.set(p.hg); u.hemi.intensity = p.hi * k * u.light; u.sun.color.set(p.sc); u.sun.intensity = p.si * k * u.light;
  return p.dir;
}
function aimSun(u, tgt, ext, dir) {
  u.sun.position.copy(tgt).addScaledVector(dir, 80); u.sun.target.position.copy(tgt);
  Object.assign(u.sun.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, near: 1, far: 200 }); u.sun.shadow.camera.updateProjectionMatrix();
}
// block terrain: hAt(i, j) = integer column height at cell (i, j) (centred on x = i, z = j); 0 or less = no column
function terrain(parent, hAt, { x0 = -30, x1 = 30, z0 = -30, z1 = 30, top = 'grass', fill = 'dirt' } = {}) {
  const H = new Map(), h = (i, j) => { const k = i * 4096 + j; if (!H.has(k)) H.set(k, (i < x0 || i > x1 || j < z0 || j > z1) ? 0 : Math.round(hAt(i, j))); return H.get(k); };
  const tops = [], fills = [];
  for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) {
    const hh = h(i, j); if (hh < 1) continue;
    tops.push([i, hh - .5, j]);
    const mn = Math.min(h(i + 1, j), h(i - 1, j), h(i, j + 1), h(i, j - 1));
    for (let k = hh - 1; k >= 1; k--) if (mn < k) fills.push([i, k - .5, j]);
  }
  return { top: inst(parent, top, tops), fill: inst(parent, fill, fills), height: h };
}
// trees: [[x, z, base, h, kind]] (kind 'oak' = round leaf crown, 'pine' = stepped cone)
function trees(parent, list) {
  const trunks = [], leaves = [], pines = [];
  list.forEach(([x, z, base = 0, h = 5, kind = 'oak'], n) => {
    for (let k = 0; k < h; k++) trunks.push([x, base + k + .5, z]);
    const top = base + h, occ = new Set(), put = (L, a, y, b) => { const key = a + ',' + y + ',' + b; if (!occ.has(key)) { occ.add(key); L.push([a, y + .5, b]); } };
    if (kind === 'pine') {
      for (let y = base + 2; y <= top; y++) { const r = (top - y) % 2 === 0 ? 1 : 2 - (y > top - 2 ? 1 : 0); for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.abs(a) + Math.abs(b) <= r + 1 && !(a === 0 && b === 0)) put(pines, x + a, y, z + b); }
      put(pines, x, top, z); put(pines, x, top + 1, z);
      return;
    }
    for (let y = top - 2; y <= top - 1; y++) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { if (a === 0 && b === 0) continue; if (Math.abs(a) === 2 && Math.abs(b) === 2 && hash2(n, a * 5 + b, y) < .6) continue; put(leaves, x + a, y, z + b); }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (a === 0 && b === 0) continue; if (Math.abs(a) + Math.abs(b) === 2 && hash2(n, a * 3 + b, 9) < .35) continue; put(leaves, x + a, top, z + b); }
    put(leaves, x, top, z); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) put(leaves, x + a, top + 1, z + b);
  });
  return { trunks: inst(parent, M.log, trunks), leaves: inst(parent, M.leaves, leaves), pines: inst(parent, M.pine, pines) };
}
function water(parent, x0, z0, x1, z1, y = 0) { const w = B(parent, WM.water, x0, y - 1, z0, x1, y - .15, z1, { cast: false }); return w; }

// ------------------------------------------------------------ build: the style's signature (blocks drop in and bounce)
function cuboid(x0, y0, z0, x1, y1, z1, m, { hollow = false } = {}) {
  const out = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
    if (hollow && x > x0 && x < x1 && z > z0 && z < z1) continue;
    out.push({ x, y, z, m });
  }
  return out;
}
function build(scene, list, { t0 = 0, t1 = t0 + 2, order = 'up', h0 = 2.4, D = .2, sq = .22, spin = .9, dust = 4, dustCol = '#d9d6d0' } = {}) {
  const blocks = list.map((b) => ({ ...b, s: b.s ?? 1, m: b.m ?? 'plank' }));
  const free = blocks.filter((b) => b.t == null);
  if (order === 'up') free.sort((a, b) => a.y - b.y || a.x - b.x || b.z - a.z);
  free.forEach((b, i) => { b.t = t0 + (t1 - t0) * (free.length < 2 ? 0 : i / (free.length - 1)); });
  blocks.forEach((b, i) => { b.spin = (hash2(i, 7, 31) - .5) * spin; });
  const byMat = new Map(); blocks.forEach((b) => { const k = matOf(b.m); if (!byMat.has(k)) byMat.set(k, []); byMat.get(k).push(b); });
  const ims = [...byMat].map(([mat, bs]) => { const im = new THREE.InstancedMesh(boxGeo, mat, bs.length); im.castShadow = mat !== M.glass; im.receiveShadow = true; im.frustumCulled = false; scene.add(im); return [im, bs]; });
  if (dust) puffs(scene, blocks.filter((_, i) => i % dust === 0).map((b) => ({ t: b.t, x: b.x, y: b.y + .05, z: b.z, n: 8, r: .55 * b.s, s: .16 * b.s, col: dustCol, flat: .7 })), 90);
  const mat4 = (b, t) => {
    const u = t - (b.t - D); if (u < 0) return ZERO;
    let y, sy, sxz, rot = 0;
    if (t < b.t) { const p = u / D; y = h0 * (1 - p * p); sy = sxz = .5 + .5 * p; rot = (1 - p) * (1 - p) * b.spin; }
    else { const v = t - b.t; y = v < .16 ? .2 * Math.sin(Math.PI * v / .16) : 0; const k = sq * Math.exp(-v * 15) * Math.cos(v * 36); sy = 1 - k; sxz = 1 + k * .45; }
    if (b.out != null && t >= b.out) { const v = (t - b.out) / .18; if (v >= 1) return ZERO; y += .4 * v; sy *= 1 - v; sxz *= 1 - v; }
    q4.setFromEuler(e4.set(rot * .4, rot, 0));
    return m4.compose(v4.set(b.x, b.y + b.s * (y + .5 * sy), b.z), q4, s4.set(b.s * sxz, b.s * sy, b.s * sxz));
  };
  each((t) => { for (const [im, bs] of ims) { bs.forEach((b, i) => im.setMatrixAt(i, mat4(b, t))); im.instanceMatrix.needsUpdate = true; } });
  return { blocks, meshes: ims.map(([im]) => im), done: Math.max(...blocks.map((b) => b.t)) };
}

// ------------------------------------------------------------ people: the generic blocky worker (original design)
const skinTones = { light: ['#d7a27c', '#d19b75', '#dcaa85'], tan: ['#b98a62', '#b2835b', '#c0916a'], brown: ['#8a5a3c', '#835437', '#925f40'], dark: ['#5e3c28', '#583824', '#64412c'] };
function person({ shirt = '#d9cfb6', pants = '#3d63a8', hat = '#f4c21f', hair = '#5a3a24', skin = 'light', boots = '#3b2c22', straps = true, scale = .6 } = {}) {
  const sk = skinTones[skin] || skinTones.light, sh = (hex) => [C(hex), mul(C(hex), .95), mul(C(hex), 1.04)];
  const faceTex = tex16((x, y) => {
    if (!hat && y < 4) return mul(C(hair), .95 + rnd() * .1);
    const s = mul(pick(sk.map(C)), .98 + rnd() * .04);
    if (y === 7 && ((x >= 3 && x <= 5) || (x >= 10 && x <= 12))) return C(hair);
    if (y === 9 || y === 10) { if (x === 4 || x === 11) return C('#20242c'); if (x === 3 || x === 12) return C('#f4f1ea'); }
    if (y === 13 && x >= 6 && x <= 9) return C('#8a4b3c');
    return s;
  });
  const skinM = lam(tex16(() => mul(pick(sk.map(C)), .97 + rnd() * .05)));
  const hairM = lam(tex16(() => mul(C(hair), .92 + rnd() * .12)));
  const pantsM = lam(tex16((x, y) => straps && (x === 4 || x === 11) && y < 6 ? mul(C(pants), .74) : mul(pick(sh(pants)), .95 + rnd() * .08)));
  const shirtM = lam(tex16(() => mul(pick(sh(shirt)), .96 + rnd() * .06)));
  const bootM = lam(tex16(() => mul(C(boots), .95 + rnd() * .08)));
  const g = new THREE.Group(), p = {};
  const legL = new THREE.Group(), legR = new THREE.Group(); g.add(legL, legR); legL.position.set(.2, 1.1, 0); legR.position.set(-.2, 1.1, 0);
  for (const lg of [legL, legR]) { box(lg, pantsM, 0, -.5, 0, .38, 1.0, .4); box(lg, bootM, 0, -1.04, .04, .42, .14, .5); }
  box(g, pantsM, 0, 1.6, 0, .82, 1.0, .46);
  box(g, shirtM, 0, 2.0, .02, .82, .25, .46);
  const head = new THREE.Group(); g.add(head); head.position.set(0, 2.15, 0);
  const hm = new THREE.Mesh(boxGeo, [skinM, skinM, hat ? skinM : hairM, skinM, lam(faceTex), skinM]); hm.scale.setScalar(.76); hm.position.y = .38; hm.castShadow = true; head.add(hm);
  if (hat) { const hatM = lam(tex16((x, y) => y === 15 ? mul(C(hat), .8) : mul(C(hat), .96 + rnd() * .06))); box(head, hatM, 0, .82, 0, .84, .22, .84); box(head, hatM, 0, .72, .06, .98, .07, 1.0); }
  else box(head, hairM, 0, .58, -.3, .8, .4, .2);
  const armL = new THREE.Group(), armR = new THREE.Group(); g.add(armL, armR); armL.position.set(.58, 2.05, 0); armR.position.set(-.58, 2.05, 0);
  for (const a of [armL, armR]) { box(a, shirtM, 0, -.4, 0, .3, .82, .32); box(a, skinM, 0, -.92, 0, .27, .22, .29); }
  Object.assign(p, { legL, legR, armL, armR, head }); g.userData = p; g.scale.setScalar(scale); return g;
}
const walk = (p, t, on = true, f = 1.8) => { const P = p.userData, s = on ? .55 * Math.sin(t * 2 * PI * f) : 0; P.legL.rotation.x = s; P.legR.rotation.x = -s; P.armL.rotation.x = -s * .8; P.armR.rotation.x = s * .8; };

// ------------------------------------------------------------ shots: the camera, cut on words
const SHOTS = [];
const EASE = { linear: (k) => k, out: easeOut, inout: easeIO, in: (k) => k * k * k };
function shot(t0, scene, from, to = from, o = {}) {
  if (typeof from === 'function') { o = to && typeof to === 'object' && !Array.isArray(to) ? to : o; to = from; }
  if (!(scene instanceof THREE.Scene)) throw new Error(`shot at ${t0}: the second argument must be a set`);
  if (SHOTS.length && !(t0 > SHOTS[SHOTS.length - 1].t0)) throw new Error(`shot at ${t0.toFixed(2)} s is not after the previous shot (${SHOTS[SHOTS.length - 1].t0.toFixed(2)} s)`);
  const vv = (a) => Array.isArray(a) ? V(...a) : a;
  const { ease = 'linear', fov = 35, sky, ext, tag, ...rest } = o;
  if (sky && !SKIES[sky]) throw new Error(`shot at ${t0}: no sky "${sky}"`);
  const s = { t0: SHOTS.length ? t0 : 0, set: scene, fov, sky, ext, tag, ...rest, ease: typeof ease === 'function' ? ease : EASE[ease] };
  if (typeof from === 'function') s.fn = from; else Object.assign(s, { c0: vv(from[0]), l0: vv(from[1]), c1: vv(to[0]), l1: vv(to[1]) });
  SHOTS.push(s); return s;
}
const SHAKES = [];
const shake = (t, amp = .03) => SHAKES.push([t, amp]);

// ------------------------------------------------------------ overlays: captions, labels, flashes, dips
const FLASH = [], DIPS = [], LABELS = [];
const flash = (t, { d = .15, o = 1 } = {}) => FLASH.push([t, d, o]);
const dip = (t, { down = .28, up = .3 } = {}) => DIPS.push([t, down, up]);
const label = (text, t0, t1, { x = 120, y = 330 } = {}) => { if (/[^ -~À-ſ]/.test(text)) throw new Error(`label "${text}": plain Latin text only`); LABELS.push({ text, s: t0, e: t1, x, y }); };
const EMPH = new Set(), EMPHI = new Set();
const emph = (...ws) => ws.forEach((w) => { if (!Array.isArray(w)) { at(w); EMPH.add(norm(w)); return; } const s0 = at(w[0], w[1]); EMPHI.add(words.findIndex((x) => x.s === s0 && norm(x.w) === norm(w[0]))); });
// the pixel font's 5 reads like an S, so digits are drawn as plain 5x7 pixel glyphs with the same outline
const DIG = { 0: '.###.#...##..###.#.###..##...#.###.', 1: '..#...##....#....#....#....#...###.', 2: '.###.#...#....#...#...#...#...#####', 3: '####.....#....#.###.....#....#####.',
  4: '...#...##..#.#.#..#.#####...#....#.', 5: '######....####.....#....##...#.###.', 6: '..##..#...#....####.#...##...#.###.', 7: '#####....#...#...#...#....#....#...',
  8: '.###.#...##...#.###.#...##...#.###.', 9: '.###.#...##...#.####....#...#..##..' };
function digitSVG(d, o, sh) {
  const g = DIG[d], rects = (dx, dy, col) => [...g].map((c, k) => c === '#' ? `<rect x="${(k % 5 + dx).toFixed(2)}" y="${(Math.floor(k / 5) + dy).toFixed(2)}" width="1.03" height="1.03" fill="${col}"/>` : '').join('');
  let out = sh ? rects(sh[0], sh[1], '#231d18') : '';
  if (o) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) out += rects(dx * o, dy * o, '#231d18');
  return `<svg class="d5" viewBox="-0.7 -0.7 7.6 9.4" xmlns="http://www.w3.org/2000/svg">${out}${rects(0, 0, 'currentColor')}</svg>`;
}
const DCAP = {}, DLAB = {}; for (let d = 0; d < 10; d++) { DCAP[d] = digitSVG(d, .65, [1.2, 1.3]); DLAB[d] = digitSVG(d, 0, [.86, .86]); }
const esc = (s, Dg = DCAP) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/[0-9]/g, (d) => Dg[d]);
let CHUNKS = [];
// spoken years back to digits for the captions (owner 2026-12-21): "fourteen fifty-three," -> "1453,", "seven ninety-three" -> "793",
// "nineteen hundred" -> "1900", "nineteen oh five" -> "1905". The script keeps years in words so the voice reads them right.
const N19 = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const bare = (w) => w.toLowerCase().replace(/[^a-z-]/g, '');
const n19 = (w) => N19.indexOf(bare(w)) + 1;   // 0 = not one..nineteen
const n2d = (w) => { const b = bare(w), t = N19.indexOf(b) + 1; if (t >= 10) return t;   // a two-digit number word, 10..99, else 0
  const m = b.match(/^([a-z]+)(?:-([a-z]+))?$/), k = m ? TENS.indexOf(m[1]) : -1, u = m && m[2] ? N19.indexOf(m[2]) + 1 : 0;
  return k < 0 || (m[2] && !(u >= 1 && u <= 9)) ? 0 : 20 + 10 * k + u; };
function joinYears(ws) {
  const out = [];
  for (let i = 0; i < ws.length; i++) {
    const a = ws[i], b = ws[i + 1], c = ws[i + 2], h = n19(a.w), open = (w) => !/[,.;:!?]["')]*$/.test(w.w);
    let y = 0, last = i;
    if (h && b && open(a)) {
      if (n2d(b.w)) { y = h * 100 + n2d(b.w); last = i + 1; }
      else if (h >= 10 && bare(b.w) === 'hundred') { y = h * 100; last = i + 1; }
      else if (h >= 10 && bare(b.w) === 'oh' && c && open(b) && n19(c.w) >= 1 && n19(c.w) <= 9) { y = h * 100 + n19(c.w); last = i + 2; }
    }
    if (!y) { out.push(a); continue; }
    const z = ws[last]; out.push({ w: String(y) + z.w.replace(/^.*?([,.;:!?"')]*)$/, '$1'), s: a.s, e: z.e, line: a.line }); i = last;
  }
  return out;
}
if (joinYears([{ w: 'In' }, { w: 'fourteen' }, { w: 'fifty-three,' }, { w: 'nineteen' }, { w: 'oh' }, { w: 'five' }, { w: 'seven' }, { w: 'ninety-three.' }, { w: 'ten' }, { w: 'thousand' }, { w: 'fifteen' }, { w: 'hundred' }].map((x, i) => ({ ...x, s: i, e: i + 1 }))).map((x) => x.w).join(' ') !== 'In 1453, 1905 793. ten thousand 1500') throw new Error('joinYears self-check failed');
function captions() {   // 1-3 words, at most 18 characters, break after punctuation (the approved video's caption rhythm)
  for (let i = 0; i < nLines; i++) {
    let cur = []; const push = () => { if (cur.length) CHUNKS.push(cur); cur = []; };
    for (const w of joinYears(lineWords(i))) {
      if (cur.length && (cur.length === 3 || [...cur, w].map((x) => x.w).join(' ').length > 18)) push();
      cur.push(w); if (/[,.;:!?]["')]*$/.test(w.w) && (cur.length > 1 || /[.!?]["')]*$/.test(w.w))) push();
    }
    push();
  }
  CHUNKS = CHUNKS.map((ws, k) => { const nx = CHUNKS[k + 1], e = nx ? Math.min(nx[0].s, ws[ws.length - 1].e + 1.2) : DUR;
    return { s: ws[0].s, e, html: ws.map((w) => { const h = esc(w.w); return EMPH.has(norm(w.w)) || EMPHI.has(words.indexOf(w)) ? `<span class="em">${h}</span>` : h; }).join(' ') }; });
}
const capEl = $('cap'), labelEl = $('label'), fadeEl = $('fade'), flashEl = $('flash');
let capIdx = -2, capScale = 1, labIdx = -2;
function overlayAt(t) {
  const i = CHUNKS.findIndex((c) => t >= c.s && t < c.e);
  if (i !== capIdx) { capIdx = i; capEl.innerHTML = i >= 0 ? CHUNKS[i].html : ''; if (i >= 0) capScale = Math.min(1, 940 / Math.max(1, capEl.offsetWidth)); }
  if (i < 0) capEl.style.opacity = 0;
  else { const a = t - CHUNKS[i].s, pop = a < .05 ? 1.22 : a < .1 ? .96 : 1; capEl.style.opacity = 1; capEl.style.transform = `translate(-50%,-50%) scale(${(pop * capScale).toFixed(3)})`; }
  const li = LABELS.findIndex((l) => t >= l.s && t < l.e + .1);
  if (li !== labIdx) { labIdx = li; if (li >= 0) { const L = LABELS[li]; labelEl.innerHTML = esc(L.text, DLAB); labelEl.style.left = `${L.x}px`; labelEl.style.top = `${L.y}px`; } }
  if (li >= 0) {
    const L = LABELS[li], la = t - L.s;
    const y = la < .14 ? -60 * (1 - (la / .14) ** 2) : la < .26 ? -10 * Math.sin(Math.PI * (la - .14) / .12) : 0;
    labelEl.style.opacity = t > L.e ? 1 - (t - L.e) / .1 : 1; labelEl.style.transform = `translateY(${Math.round(y / 5) * 5}px)`;
  } else labelEl.style.opacity = 0;
  let f = 0; for (const [c, dn, up] of DIPS) f = Math.max(f, t < c ? smooth(c - dn, c - .02, t) : 1 - smooth(c, c + up, t));
  fadeEl.style.opacity = clamp(f, 0, 1).toFixed(3);
  let o = 0; for (const [c, d, oo] of FLASH) if (Math.abs(t - c) < d) o = Math.max(o, oo * (1 - Math.abs(t - c) / d));
  flashEl.style.opacity = o.toFixed(3);
}

// ------------------------------------------------------------ render one frame
const cp = new THREE.Vector3(), ct = new THREE.Vector3();
function renderAt(t) {
  t = clamp(t, 0, DUR);
  let s = SHOTS[0]; for (const x of SHOTS) if (t >= x.t0) s = x;
  let ext = s.ext;
  if (s.fn) { const r = s.fn(t); cp.copy(r[0]); ct.copy(r[1]); if (r[2] != null) ext = r[2]; }
  else { const k = s.ease(clamp((t - s.t0) / (s.t1 - s.t0), 0, 1)); cp.lerpVectors(s.c0, s.c1, k); ct.lerpVectors(s.l0, s.l1, k); }
  let sx = 0, sy = 0; for (const [ts, amp] of SHAKES) { const a = t - ts; if (a > 0 && a < .4) { const k = Math.exp(-a * 12) * amp * cp.distanceTo(ct) * .08; sx += k * Math.sin(a * 71); sy += k * Math.cos(a * 83); } }
  camera.fov = s.fov; camera.updateProjectionMatrix();
  camera.position.set(cp.x + sx, cp.y + sy, cp.z); camera.lookAt(ct.x + sx * .6, ct.y + sy * .6, ct.z); camera.updateMatrixWorld();
  const u = s.set.userData;
  const dir = applySky(s.set, s.sky || u.sky);
  aimSun(u, ct, ext ?? clamp(cp.distanceTo(ct) * .55, 6, 60), dir);
  if (u.dome) u.dome.position.copy(camera.position);
  if (u.clouds) u.clouds.position.x = t * 1.2;
  WM.water.userData.offU.value.set(0, -t * .9);
  for (const f of EACH) f(t, s);
  renderer.render(s.set, camera);
  overlayAt(t);
  platesAt(t);
}
// ------------------------------------------------------------ challenge helpers (all optional; nothing is drawn until used)
const SFX = [], sfx = (t, kind) => SFX.push([+t.toFixed(3), kind]);
const orbit = (az, el, d, x = 0, y = 0, z = 0) => { const a = az * PI / 180, e = el * PI / 180; return [[x + d * Math.sin(a) * Math.cos(e), y + d * Math.sin(e), z + d * Math.cos(a) * Math.cos(e)], [x, y, z]]; };
const keys = (list) => (t) => { if (t <= list[0][0]) return list[0][1]; for (let i = 1; i < list.length; i++) if (t <= list[i][0]) { const [a, x] = list[i - 1], [b, y] = list[i]; return lerp(x, y, lin(a, b, t)); } return list[list.length - 1][1]; };
const edgeGeo = new THREE.EdgesGeometry(boxGeo), edgeMat = new THREE.LineBasicMaterial({ color: 0x2b2018 });
function tile(parent, x, y, z, m) { const b = box(parent, m, x, y, z, 1); b.add(new THREE.LineSegments(edgeGeo, edgeMat)); return b; }
function fall(x, y, t, t0, spin = 1, floor = 0, g = 11) {
  const d = Math.max(0, t - t0), th = Math.sqrt(Math.max(0, y - floor) / g), k = Math.min(d, th);
  return { x: x + spin * .5 * k, y: y - g * k * k - Math.min(.35, Math.max(0, d - th) * .3), rz: spin * k / Math.max(th, .1), hit: t0 + th };
}
const digits = (s) => String(s).replace(/[0-9]/g, (d) => DLAB[d]);
const meter = (value, max, unit = 't') => { const c = value > max + 1e-6 ? '#ff4436' : value > max * .9 ? '#ffd23a' : '#6fdc5a';
  return `<div style="color:${c};font-size:88px;margin-top:6px">${digits(Math.ceil(value - 1e-6))} ${unit} <span style="color:#fff;font-size:56px">/ ${digits(max)} ${unit}</span></div><div style="height:38px;background:#15100c;margin-top:12px"><div style="height:38px;width:${Math.min(100, value / max * 100)}%;background:${c}"></div></div>`; };
const PLATES = [];   // { el, f: (t) => html|null, style?: (t) => css object }
function plate(css, f, style) {
  const el = document.createElement('div');
  el.style.cssText = `position:absolute;left:540px;transform:translateX(-50%);white-space:nowrap;text-align:center;font-family:Pixelify;font-weight:700;color:#fff;display:none;font-variant-ligatures:none;${css}`;
  $('root').appendChild(el); PLATES.push({ el, f, style }); return el;
}
const PL = 'background:#2e251dee;border:7px solid #15100c;box-shadow:10px 10px 0 rgba(0,0,0,.35);padding:16px 30px;';
const readout = (f, { y = 1300 } = {}) => plate(`top:${y}px;width:860px;font-size:52px;${PL}`, f);   // below the captions: fills the lower frame
const banner = (html, t0, t1, { y = 250 } = {}) => plate(`top:${y}px;font-size:74px;line-height:1.15;${PL}`, (t) => t >= t0 && t < t1 ? digits(html) : null);
const disclaimer = (text = 'Simplified block simulation') => plate('top:150px;font-size:40px;padding:8px 18px;background:#000a;', () => digits(text));
function verdict(t0, holds, { text = holds ? 'It holds!' : 'Broke!', until = t0 + 1.4, set: s = null, x = 0, y = 0, z = 0 } = {}) {
  plate(`top:330px;font-size:120px;padding:6px 36px 14px;border:10px solid #fff;box-shadow:12px 12px 0 rgba(0,0,0,.35);background:${holds ? '#2e9e3a' : '#c8271b'};`,
    (t) => t >= t0 && t < until ? digits(text) : null, (t) => ({ transform: `translateX(-50%) scale(${(1 + .6 * Math.max(0, 1 - (t - t0) / .18)).toFixed(3)}) rotate(-5deg)` }));
  sfx(t0, holds ? 'win' : 'boom'); shake(t0, holds ? .07 : .09); flash(t0, { o: holds ? .45 : .3 });
  if (s) puffs(s, (holds ? ['#ffd23a', '#6fdc5a', '#ffffff', '#5aa2da'] : ['#e8d9c0']).map((col, i) => ({ t: t0 + i * .05, x: x + (holds ? (i - 1.5) * 2 : 0), y, z, n: 26, r: holds ? 2.2 : 1.6, s: .34, col, g: holds ? 1 : 1.4 })), 120);
}
function platesAt(t) {
  for (const p of PLATES) { const h = p.f(t); p.el.style.display = h == null ? 'none' : 'block'; if (h == null) continue;
    if (p.el._h !== h) { p.el.innerHTML = h; p.el._h = h; } if (p.style) Object.assign(p.el.style, p.style(t)); }
}

function finish() {
  if (!SHOTS.length) throw new Error('story.js made no shots');
  SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : DUR; });
  const short = SHOTS.filter((s) => s.t1 - s.t0 < 0.5);
  if (short.length) console.warn(`shots under 0.5 s at ${short.map((s) => s.t0.toFixed(2)).join(', ')}`);
  captions();
  window.__timelines = { main: { seek: (t) => renderAt(t), duration: () => DUR } };
  window.__stats = { shots: SHOTS.length, captions: CHUNKS.length, dur: DUR, longest: +Math.max(...SHOTS.map((s) => s.t1 - s.t0)).toFixed(2), sfx: SFX };
  renderAt(0);
}

window.VX = { THREE, DUR, words, at, lineStart, lineEnd, lineWords, nLines, PI, rnd, hash2, clamp, smooth, lin, lerp, easeIO, easeOut, backOut, V,
  renderer, camera, C, mul, pick, tex16, texFrom, pxGrid, noisy, noisePair, desat, wmat, lam, basic, TX, M, WM, solid,
  boxGeo, ZERO, QI, B, box, inst, group, path, pathAt, along, each, drop, puffs, set, SKIES, terrain, trees, water,
  cuboid, build, person, walk, shot, shake, flash, dip, label, emph, finish,
  sfx, orbit, keys, tile, fall, digits, meter, readout, banner, disclaimer, verdict };
