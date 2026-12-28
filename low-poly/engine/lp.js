// Poly Jitter engine (low-poly PS1/N64 look). Reusable parts of the owner-approved comparison reel
// "A Pig Nearly Started A War" (comparison/eight-full/low-poly/build/scene.html, 2026-12-11), made general:
// three.js rendered at 360x640 and shown 3x with nearest-neighbour scaling, vertex snapping and a 15-bit ordered dither in
// every material, pixel textures drawn in code, flat warm light, small yellow lowercase captions with a thin black outline.
// Every frame is a pure function of time: LP.finish() registers window.__timelines.main.seek(t), which render.mjs calls.
// A video = DATA (narration words, from build.py) + story.js (sets, props, per-frame updates and shots, all word-anchored).
// IP rule: style only. No logos, flags with symbols, readable text in the world, or real likenesses.
import * as THREE from 'three';

const D = window.DATA, words = D.words, DUR = D.dur;
const RW = 540, RH = 960, PI = Math.PI;
const $ = (id) => document.getElementById(id);

// ------------------------------------------------------------ time: word anchors (as the Explainer Atlas engine)
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9$%]/g, '');
// at('pig') = start of the first "pig"; at('pig', 3) = the third; at(17) = word index 17; end=true -> the word's end
function at(w, n = 1, end = false) {
  if (typeof w === 'number') { if (!words[w]) throw new Error(`word index ${w} not in narration`); return end ? words[w].e : words[w].s; }
  let k = 0; for (const x of words) if (norm(x.w) === norm(w) && ++k === n) return end ? x.e : x.s;
  throw new Error(`word "${w}" #${n} not in narration`);
}
const lineWords = (i) => { const ws = words.filter((x) => x.line === i); if (!ws.length) throw new Error(`line ${i} not in narration`); return ws; };
const lineStart = (i) => lineWords(i)[0].s, lineEnd = (i) => { const ws = lineWords(i); return ws[ws.length - 1].e; };
const nLines = Math.max(...words.map((w) => w.line)) + 1;

// ------------------------------------------------------------ maths
let seed = 1859;
const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lin = (a, b, x) => clamp((x - a) / (b - a), 0, 1);
const lerp = (a, b, k) => a + (b - a) * k;
const backOut = (k) => { const s = 1.9; k -= 1; return k * k * ((s + 1) * k + s) + 1; };
const eo = (k) => 1 - (1 - k) ** 3;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0), UPZ = V(0, 0, -1);

// ------------------------------------------------------------ renderer + PS1 shader patch
const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(RW, RH, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const camera = new THREE.PerspectiveCamera(52, RW / RH, 0.25, 420);
// The first version snapped every vertex to the 360x640 pixel grid and dithered each frame ("PS1 wobble"). Both made the
// picture shake on any camera move, so they are gone; the low-poly look comes from the models and flat shading.
const ps1 = (m) => m;
const MATS = {};
// lam(0xcc8844) or lam({ map, color, emissive, ... }): flat-shaded Lambert with the PS1 patch; plain colours are shared
const lam = (o) => {
  if (typeof o === 'number') return MATS[o] ??= ps1(new THREE.MeshLambertMaterial({ color: o, flatShading: true }));
  return ps1(new THREE.MeshLambertMaterial(Object.assign({ flatShading: true }, o)));
};
const basic = (o) => ps1(new THREE.MeshBasicMaterial(typeof o === 'number' ? { color: o } : o));

// ------------------------------------------------------------ pixel textures (drawn in code, nearest filtering)
function tex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; draw(g, w, h);
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8;   // mipmaps stop far ground shimmering
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const rgbOf = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
const col = (h, k = 1) => { const [r, g, b] = rgbOf(h); return `rgb(${clamp(r * k, 0, 255) | 0},${clamp(g * k, 0, 255) | 0},${clamp(b * k, 0, 255) | 0})`; };
const px = (g, x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const noise = (g, x0, y0, w, h, base, j) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) px(g, x, y, col(base, 1 + (rnd() * 2 - 1) * j)); };
const speckle = (cs, ps) => tex(32, 32, (g) => { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const r = rnd(); let i = 0; while (i < ps.length && r >= ps[i]) i++; px(g, x, y, col(cs[i])); } });
const stripes = (cs, vertical, line) => tex(32, 32, (g) => {
  for (let a = 0; a < 32; a++) { const b = cs[(a / 8) | 0]; for (let c = 0; c < 32; c++) { const [x, y] = vertical ? [a, c] : [c, a]; px(g, x, y, col(b, .92 + rnd() * .12)); } }
  for (let a = 7; a < 32; a += 8) for (let c = 0; c < 32; c++) { const [x, y] = vertical ? [a, c] : [c, a]; px(g, x, y, col(line)); }
});
function uvs(geo, sx, sy) { const a = geo.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * sx, a.getY(i) * sy); return geo; }

const SKIES = {   // top colour, gradient stops (horizon first), haze
  day: [0x6a9cd0, [0xf0e4c6, 0xe2dfc8, 0xcdd8cc, 0xb6ccd4, 0x9fc0d6, 0x8ab3d6, 0x78a7d3, 0x6a9cd0], 0xe6e0c8],
  dusk: [0x3c3a6e, [0xf2b27a, 0xe0966e, 0xc07a72, 0x9a6a78, 0x76607e, 0x5c5480, 0x4a4678, 0x3c3a6e], 0xd8a080],
  night: [0x0e1630, [0x34406a, 0x2c3860, 0x243056, 0x1e2a4e, 0x1a2444, 0x141e3c, 0x111a36, 0x0e1630], 0x2a3658],
  grey: [0x8a96a2, [0xc8ccc8, 0xbcc2c2, 0xb0b8bc, 0xa6b0b6, 0x9ca8b0, 0x94a0aa, 0x8e9aa6, 0x8a96a2], 0xb8bcb8],
};
const skyTex = (st, haze, stars) => tex(8, 64, (g) => {   // upper half = sky (top colour at the top), lower half = haze
  for (let y = 0; y < 64; y++) for (let x = 0; x < 8; x++) {
    if (y >= 32) { px(g, x, y, col(haze)); continue; }
    const f = (31 - y) / 31 * 7 + (((x + y) & 1) ? .3 : -.3); px(g, x, y, col(st[clamp(Math.round(f), 0, 7)]));
  }
  if (stars) for (let i = 0; i < 10; i++) px(g, rnd() * 8 | 0, rnd() * 22 | 0, col(0xe8ecff));
});
const T = {
  grass: speckle([0x6f8f3e, 0x648537, 0x7d9c48, 0x5a7630], [.5, .8, .95]),
  soil: speckle([0x6e4a2c, 0x624026, 0x7c5634, 0x4e321c], [.45, .8, .95]),
  ridge: speckle([0x86603a, 0x7a5432, 0x946c42], [.5, .85]),
  dirt: speckle([0x9a7a52, 0x8c6e48, 0xa8885c, 0x7a5e3c], [.45, .8, .95]),
  sand: speckle([0xd8c08a, 0xccb27c, 0xe2cc98, 0xbca06c], [.45, .8, .95]),
  snow: speckle([0xeef2f4, 0xe0e8ec, 0xf8faff, 0xc8d4dc], [.5, .85, .97]),
  pebble: speckle([0x9a9488, 0x8a8478, 0xb0a998, 0x6e6a62, 0xc8c0ac], [.35, .65, .85, .95]),
  water: tex(32, 32, (g) => { noise(g, 0, 0, 32, 32, 0x4f7f98, .04); for (let k = 0; k < 14; k++) px(g, rnd() * 28 | 0, rnd() * 32 | 0, col(0x8fb8c8), 3 + (rnd() * 3 | 0), 1); for (let k = 0; k < 8; k++) px(g, rnd() * 28 | 0, rnd() * 32 | 0, col(0x3d6a84), 4, 1); }),
  logs: tex(32, 32, (g) => {
    for (let y = 0; y < 32; y++) { const b = [0x7a5230, 0x6e4a2a, 0x845a36, 0x74502e][(y / 8) | 0]; for (let x = 0; x < 32; x++) px(g, x, y, col(b, .9 + rnd() * .14 + .06 * Math.sin(y % 8 / 8 * PI))); }
    for (let y = 7; y < 32; y += 8) for (let x = 0; x < 32; x++) px(g, x, y, col(0x3e2614));
  }),
  plank: stripes([0x8a6440, 0x7e5a38, 0x946c46, 0x84603c], true, 0x4a3018),
  deck: stripes([0xb09468, 0xa58a5e, 0xb89c70, 0xa88c62], true, 0x5a4630),
  stone: tex(32, 32, (g) => {   // cut stone blocks, staggered rows
    noise(g, 0, 0, 32, 32, 0x9a9486, .06);
    for (let r = 0; r < 4; r++) { const y = r * 8; px(g, 0, y + 7, col(0x5e5a52), 32, 1); for (let x = (r % 2) * 6; x < 32; x += 12) px(g, x, y, col(0x5e5a52), 1, 8); }
  }),
  plaster: speckle([0xe8dcc0, 0xdcd0b2, 0xf0e6cc, 0xcabe9e], [.5, .85, .97]),
  marble: speckle([0xeeeae0, 0xe4e0d4, 0xf6f4ec, 0xd4d0c4], [.5, .85, .97]),
  sandstone: tex(32, 32, (g) => { noise(g, 0, 0, 32, 32, 0xd6b47c, .05); for (let y = 7; y < 32; y += 8) px(g, 0, y, col(0xa8885a), 32, 1); }),
  thatch: tex(32, 32, (g) => { for (let x = 0; x < 32; x++) for (let y = 0; y < 32; y++) px(g, x, y, col([0xc8a45a, 0xb8944e, 0xd4b066][(x + (y >> 2)) % 3], .9 + rnd() * .14)); for (let y = 7; y < 32; y += 8) px(g, 0, y, col(0x8a6a34), 32, 1); }),
  tile: tex(32, 32, (g) => { noise(g, 0, 0, 32, 32, 0xa4523a, .05); for (let y = 3; y < 32; y += 4) px(g, 0, y, col(0x6e3424), 32, 1); for (let y = 0; y < 32; y += 4) for (let x = (y % 8 ? 2 : 6); x < 32; x += 8) px(g, x, y, col(0x6e3424), 1, 4); }),
  hull: tex(64, 16, (g) => {   // grey hull, pale band with a row of closed gunports
    noise(g, 0, 0, 64, 16, 0x585d62, .04); noise(g, 0, 5, 64, 5, 0xbab6aa, .03);
    for (let x = 3; x < 64; x += 8) { px(g, x, 6, col(0x40444a), 4, 3); px(g, x, 6, col(0x4c5056), 4, 1); }
    px(g, 0, 4, col(0x2e3236), 64, 1); px(g, 0, 10, col(0x2e3236), 64, 1); px(g, 0, 15, col(0x3a2c22), 64, 1);
  }),
  woodHull: tex(64, 16, (g) => {   // wooden hull: planks, a dark wale, closed gunports
    for (let y = 0; y < 16; y++) { const b = [0x6a4628, 0x5e3e22, 0x74502e][(y >> 1) % 3]; for (let x = 0; x < 64; x++) px(g, x, y, col(b, .92 + rnd() * .1)); }
    px(g, 0, 4, col(0x2a1a10), 64, 2); for (let x = 3; x < 64; x += 8) px(g, x, 7, col(0x2a1a10), 3, 3);
  }),
  canvas: tex(16, 16, (g) => { noise(g, 0, 0, 16, 16, 0xf2ece0, .04); for (let y = 3; y < 16; y += 5) px(g, 0, y, col(0xd8d0c0), 16, 1); }),
  wool: tex(16, 16, (g) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) px(g, x, y, col(((x + y * 3) % 4 === 0) ? 0xd8d2c4 : 0xf0ece2, .96 + rnd() * .06)); }),
  notice: tex(16, 24, (g) => {   // paper notice: scribble lines only, never readable words
    noise(g, 0, 0, 16, 24, 0xece2c4, .04);
    px(g, 0, 0, col(0xbcae88), 16, 1); px(g, 0, 23, col(0xbcae88), 16, 1); px(g, 0, 0, col(0xbcae88), 1, 24); px(g, 15, 0, col(0xbcae88), 1, 24);
    px(g, 4, 3, col(0x3a3228), 8, 2);
    for (const [y, w] of [[8, 11], [11, 9], [14, 12], [17, 7], [20, 5]]) for (let x = 2; x < 2 + w; x++) if (rnd() > .25) px(g, x, y + (rnd() > .7 ? 1 : 0), col(0x4a4034));
  }),
  mapWater: tex(32, 32, (g) => { noise(g, 0, 0, 32, 32, 0x24497a, .04); for (let k = 0; k < 10; k++) px(g, rnd() * 28 | 0, rnd() * 32 | 0, col(0x3b64a0), 4, 1); }),
  land: speckle([0x8e9a5c, 0x829054, 0x9aa666], [.5, .85]),
  parch: tex(32, 32, (g) => { noise(g, 0, 0, 32, 32, 0xe2d2a4, .04); for (let k = 0; k < 12; k++) px(g, rnd() * 32 | 0, rnd() * 32 | 0, col(0xc8b486)); }),
  desk: tex(32, 32, (g) => { for (let y = 0; y < 32; y++) { const b = [0x4a2e1c, 0x42281a, 0x52341f, 0x46301c][(y / 8) | 0]; for (let x = 0; x < 32; x++) px(g, x, y, col(b, .9 + rnd() * .12 + .05 * Math.sin(x * .4 + y))); } for (let y = 7; y < 32; y += 8) for (let x = 0; x < 32; x++) px(g, x, y, col(0x26160c)); }),
};
const WATER = [];   // every water texture scrolls a little each frame
const waterTex = () => { const t = T.water.clone(); t.needsUpdate = true; WATER.push(t); return t; };

// ------------------------------------------------------------ geometry helpers (parent, size, material, position, rotation)
const box = (parent, w, h, d, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz); parent.add(m); return m;
};
// plane: sx, sy repeat the texture; seg* subdivide (big ground planes need segments for the vertex snap to look right)
const plane = (parent, w, h, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, sx = 1, sy = 1, segX = 1, segY = 1) => {
  const m = new THREE.Mesh(uvs(new THREE.PlaneGeometry(w, h, segX, segY), sx, sy), mat);
  m.position.set(x, y, z); m.rotation.set(rx, ry, 0); parent.add(m); return m;
};
const cyl = (parent, rt, rb, h, seg, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, open = false) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg, 1, open), mat);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz); parent.add(m); return m;
};
const ball = (parent, r, mat, x = 0, y = 0, z = 0, detail = 0) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, detail), mat); m.position.set(x, y, z); parent.add(m); return m; };
function prism(parent, w, h, d, mat, x = 0, y = 0, z = 0, ry = 0) {   // gable roof: triangle (base w, height h) extruded d along z
  const g = new THREE.CylinderGeometry(1, 1, 1, 3); g.rotateZ(PI / 2); g.rotateX(-PI / 2); g.rotateY(PI / 2);
  g.computeBoundingBox(); const bb = g.boundingBox;
  g.translate(0, -bb.min.y, 0); g.scale(w / (bb.max.x - bb.min.x), h / (bb.max.y - bb.min.y), d / (bb.max.z - bb.min.z));
  const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m;
}
function flatShape(pts, y = 0) {   // polygon in the xz plane (pts = [[x, z], ...])
  const sh = new THREE.Shape(); pts.forEach(([x, z], i) => i ? sh.lineTo(x, -z) : sh.moveTo(x, -z));
  const g = new THREE.ShapeGeometry(sh); g.rotateX(-PI / 2); g.translate(0, y, 0); return g;
}
function shapeUV(g, k) { const p = g.attributes.position, a = g.attributes.uv; for (let i = 0; i < p.count; i++) a.setXY(i, p.getX(i) * k, p.getZ(i) * k); return g; }
const inside = (poly, x, z) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
const group = (parent, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };

// ------------------------------------------------------------ per-frame updates
const EACH = [];
const each = (f) => { EACH.push(f); return f; };   // f(t) runs every frame before the render

// ------------------------------------------------------------ sets
// set({ sky: 'day'|'dusk'|'night'|'grey'|false, bg, fog: [near, far], ground: 'grass'|'soil'|'dirt'|'sand'|'snow'|'water'|null, light })
// Outdoor sets sit inside a 200-unit sky sphere (no void can ever show). Indoor or map sets: sky false, cover the frustum yourself.
function set({ sky = 'day', bg, fog = [18, 80], ground = 'grass', size = 600, light = 1, shadow = 28, sun = [9, 13, 7] } = {}) {
  const S = sky ? SKIES[sky] : null; if (sky && !S) throw new Error(`unknown sky ${sky}`);
  const haze = bg ?? (S ? S[2] : 0x2a1a10);
  const s = new THREE.Scene(); s.background = new THREE.Color(S ? S[0] : haze); s.fog = new THREE.Fog(haze, fog[0], fog[1]);
  const dim = sky === 'night' ? .45 : sky === 'dusk' ? .8 : 1;
  s.add(new THREE.HemisphereLight(sky === 'night' ? 0x8090c0 : 0xe8ecff, 0x5e4a36, 1.45 * light * dim));
  const k = new THREE.DirectionalLight(sky === 'dusk' ? 0xffa070 : sky === 'night' ? 0x9aa8e0 : 0xffd09a, 1.9 * light * dim); k.position.set(...sun).normalize().multiplyScalar(60); s.add(k);
  k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.bias = -0.0006; k.shadow.normalBias = 0.03;
  Object.assign(k.shadow.camera, { left: -shadow, right: shadow, top: shadow, bottom: -shadow, near: 1, far: 140 });
  if (S) {
    s.add(new THREE.Mesh(new THREE.SphereGeometry(200, 16, 12), basic({ map: skyTex(S[1], S[2], sky === 'night'), side: THREE.BackSide, fog: false })));
    if (sky !== 'night') { const cm = basic({ color: sky === 'dusk' ? 0xf2c0a0 : 0xfbf6ea, fog: false });
      for (let i = 0; i < 9; i++) { const a = rnd() * 2 * PI, r = 150 + rnd() * 20, c = group(s, Math.cos(a) * r, 34 + rnd() * 30, Math.sin(a) * r); c.lookAt(0, c.position.y, 0);
        for (let j = 0; j < 3; j++) box(c, 9 + rnd() * 10, 3 + rnd() * 2, 0.5, cm, (j - 1) * 8, rnd() * 2, 0); } }
  }
  if (ground === 'water') plane(s, size * 1.4, size * 1.4, lam({ map: waterTex(), color: 0xb8c8cc }), 0, 0, 0, -PI / 2, 0, size / 3, size / 3, 40, 40);
  else if (ground) { if (!T[ground]) throw new Error(`unknown ground ${ground}`); plane(s, size, size, lam({ map: T[ground] }), 0, 0, 0, -PI / 2, 0, size / 4, size / 4, 30, 30); }
  return s;
}
// distant hills in a row along z (x from x0 to x1)
function hills(parent, { z = -95, x0 = -150, x1 = 150, h = [6, 16], colors = [0x6f8272, 0x7c8e7e, 0x627664] } = {}) {
  for (let x = x0, i = 0; x < x1; x += 14, i++) { const hh = h[0] + rnd() * (h[1] - h[0]); const c = cyl(parent, 0.5, 9 + rnd() * 8, hh, 5, lam(colors[i % colors.length]), x + rnd() * 6, hh / 2 - 1, z - rnd() * 20); c.scale.z = 0.5; }
}

// ------------------------------------------------------------ trees: instanced (cheap). pts = [[x, z, scale, y0], ...]
const TREE = { fir: [0x2f5a30, 0x5a3e26], oak: [0x4a7a34, 0x5a3e26], palm: [0x4e8a3a, 0x8a6a44], dead: [0x5a4a3a, 0x5a4a3a], snowy: [0xc8d8d8, 0x5a3e26] };
function forest(parent, pts, kind = 'fir', leafCol) {
  const [lc, tc] = TREE[kind] || TREE.fir, leaf = lam(leafCol ?? lc), trunk = lam(tc);
  const n = pts.length, m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  const tr = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.16, 1, 5), trunk, n);
  const parts = kind === 'oak' ? [[1.1, 0.9, 1.6], [0.8, 0.7, 2.2]] : kind === 'palm' ? [[1.3, 0.25, 2.9]] : kind === 'dead' ? [] : [[1.25, 1.6, 1.1], [0.95, 1.4, 2.0], [0.62, 1.2, 2.8]];
  const geo = kind === 'oak' ? new THREE.IcosahedronGeometry(1, 0) : kind === 'palm' ? new THREE.ConeGeometry(1, 1, 6) : new THREE.ConeGeometry(1, 1, 6);
  const tiers = parts.map(() => new THREE.InstancedMesh(geo, leaf, n));
  const th = kind === 'palm' ? 2.9 : kind === 'dead' ? 2 : 1;
  pts.forEach(([x, z, k, y0 = 0], i) => {
    m.compose(p.set(x, y0 + th / 2 * k, z), q.identity(), s.set(k, th * k, k)); tr.setMatrixAt(i, m);
    parts.forEach(([r, h, y], j) => { m.compose(p.set(x, y0 + y * k, z), q.setFromAxisAngle(UP, i * 1.3 + j), s.set(r * k, h * k, r * k)); tiers[j].setMatrixAt(i, m); });
  });
  parent.add(tr); tiers.forEach((t) => parent.add(t)); return { tr, tiers, leaf };
}
// scatter n trees in a ring/box, skipping points where keep(x, z) is false
function scatter(n, x0, x1, z0, z1, k = [1.3, 2.6], keep = () => true, y0 = 0) {
  const pts = []; let tries = 0;
  while (pts.length < n && tries++ < n * 20) { const x = lerp(x0, x1, rnd()), z = lerp(z0, z1, rnd()); if (keep(x, z)) pts.push([x, z, lerp(k[0], k[1], rnd()), y0]); }
  return pts;
}

// ------------------------------------------------------------ people: generic blocky figures (never a likeness)
const SKIN = { light: 0xe0a882, tan: 0xc88a5e, brown: 0x9a6440, dark: 0x6a4028 };
const skinMat = {}; const skinM = (c) => skinMat[c] ??= lam({ color: c, emissive: 0x241008 });
const darkM = lam(0x141010), bootM = lam(0x2a1c12);
// person({ skin, shirt | coat | robe, trousers, sleeve, braces, belt, button, hair, beard, hat, hatM, cape, glove })
//   hat: wide, cap, bicorne, tricorne, helmet (round), cone (conical nasal helmet; NEVER horns), roman (helmet + crest),
//        crown, hood, bandana, turban, headcloth. Colours may be numbers or materials. Faces local +z; feet at y 0.
// Returns { g, legs, arms, hands, head, eyes }: rotate arms[i].rotation.x to raise an arm (negative = forward/up);
// attach a prop to hands[0] (left) or hands[1] (right).
const PEOPLE = [];
function person(o = {}) {
  const M = (c, d) => (c === undefined ? d : typeof c === 'number' ? lam(c) : c);
  const sk = skinM(o.skin ?? SKIN.light), trousers = M(o.trousers, lam(0x5a4a3a)), hair = M(o.hair, lam(0x4a2e1a));
  const coat = M(o.coat), shirt = M(o.shirt, lam(0xd8c8a0)), robe = M(o.robe), hatM = M(o.hatM, lam(0x3a2a1e));
  const g = new THREE.Group(), legs = [], arms = [], hands = [];
  for (const s of [-1, 1]) { const lg = group(g, s * 0.1, 0.86, 0); box(lg, 0.15, 0.82, 0.16, trousers, 0, -0.41, 0); box(lg, 0.16, 0.08, 0.26, M(o.boots, bootM), 0, -0.83, 0.04); legs.push(lg); }
  const top = coat || robe || shirt;
  if (robe) { box(g, 0.5, 0.62, 0.3, robe, 0, 1.22, 0); box(g, 0.56, 0.55, 0.34, robe, 0, 0.7, 0); }
  else if (coat) { box(g, 0.52, 0.72, 0.32, coat, 0, 1.18, 0); box(g, 0.54, 0.3, 0.34, coat, 0, 0.78, 0);
    for (const y of [1.36, 1.2, 1.04]) box(g, 0.04, 0.04, 0.02, M(o.button, lam(0xc8a040)), 0, y, 0.165); }
  else { box(g, 0.5, 0.62, 0.3, shirt, 0, 1.22, 0); box(g, 0.48, 0.14, 0.29, trousers, 0, 0.86, 0);
    if (o.braces !== undefined) for (const s of [-1, 1]) box(g, 0.05, 0.62, 0.02, M(o.braces), s * 0.11, 1.22, 0.152); }
  if (o.belt !== undefined) box(g, robe || coat ? 0.56 : 0.52, 0.06, 0.35, M(o.belt), 0, robe ? 0.98 : 0.92, 0);
  if (o.armour !== undefined) { box(g, 0.56, 0.5, 0.36, M(o.armour), 0, 1.24, 0); for (const s of [-1, 1]) box(g, 0.2, 0.12, 0.36, M(o.armour), s * 0.3, 1.46, 0); }
  if (o.cape !== undefined) box(g, 0.56, 1.05, 0.04, M(o.cape), 0, 0.98, -0.19, 0.06);
  box(g, 0.11, 0.08, 0.1, sk, 0, 1.56, 0);
  const head = group(g, 0, 1.74, 0);
  box(head, 0.25, 0.29, 0.27, sk, 0, 0, 0);
  if (!['hood', 'headcloth', 'turban'].includes(o.hat)) box(head, 0.26, 0.1, 0.08, hair, 0, 0.05, -0.11);
  if (!o.hat) box(head, 0.27, 0.07, 0.25, hair, 0, 0.165, -0.015);
  const eyes = [];
  for (const s of [-1, 1]) { eyes.push(box(head, 0.04, 0.035, 0.02, darkM, s * 0.06, 0.02, 0.136)); box(head, 0.03, 0.07, 0.05, sk, s * 0.135, 0, 0); }
  box(head, 0.04, 0.06, 0.04, sk, 0, -0.03, 0.15); box(head, 0.08, 0.014, 0.02, lam(0x8a4a3a), 0, -0.095, 0.136);
  if (o.beard) box(head, 0.24, 0.08, 0.04, hair, 0, -0.12, 0.12);
  if (o.longHair) box(head, 0.27, 0.32, 0.08, hair, 0, -0.08, -0.13);
  const h = o.hat;
  if (h === 'wide') { cyl(head, 0.3, 0.3, 0.03, 10, hatM, 0, 0.15, 0); cyl(head, 0.14, 0.15, 0.16, 8, hatM, 0, 0.24, 0); }
  else if (h === 'cap') { cyl(head, 0.13, 0.145, 0.17, 8, hatM, 0, 0.2, -0.02, -0.12); box(head, 0.2, 0.02, 0.1, darkM, 0, 0.12, 0.16, 0.15); }
  else if (h === 'bicorne') { const bg = new THREE.CylinderGeometry(0.13, 0.13, 0.6, 3); bg.rotateZ(PI / 2); bg.rotateX(-PI / 2); bg.scale(1, 0.75, 0.5);
    const b = new THREE.Mesh(bg, hatM); b.position.set(0, 0.21, 0); head.add(b); box(head, 0.27, 0.04, 0.28, hatM, 0, 0.15, 0); }
  else if (h === 'tricorne') { const t = cyl(head, 0.27, 0.27, 0.08, 3, hatM, 0, 0.18, 0); t.rotation.y = PI / 6; cyl(head, 0.13, 0.14, 0.12, 8, hatM, 0, 0.24, 0); }
  else if (h === 'helmet' || h === 'roman') { const d = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 4, 0, 2 * PI, 0, PI / 2), hatM); d.position.set(0, 0.08, -0.01); head.add(d);
    if (h === 'roman') { box(head, 0.04, 0.1, 0.3, M(o.crest, lam(0xb02a2a)), 0, 0.27, -0.02); for (const s of [-1, 1]) box(head, 0.03, 0.16, 0.12, hatM, s * 0.14, -0.06, 0.04); } }
  else if (h === 'cone') { cyl(head, 0.0, 0.17, 0.24, 6, hatM, 0, 0.2, -0.01); box(head, 0.03, 0.12, 0.03, hatM, 0, -0.02, 0.15); }
  else if (h === 'crown') { cyl(head, 0.15, 0.15, 0.09, 8, M(o.hatM, lam({ color: 0xd8a83a, emissive: 0x2a1a04 })), 0, 0.17, 0);
    for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; cyl(head, 0.0, 0.04, 0.09, 4, M(o.hatM, lam({ color: 0xd8a83a, emissive: 0x2a1a04 })), Math.cos(a) * 0.13, 0.25, Math.sin(a) * 0.13); } }
  else if (h === 'hood') { box(head, 0.33, 0.36, 0.33, hatM, 0, 0.04, -0.03); box(head, 0.27, 0.27, 0.06, darkM, 0, -0.01, 0.13); }
  else if (h === 'bandana') { box(head, 0.28, 0.1, 0.29, hatM, 0, 0.12, 0); box(head, 0.06, 0.12, 0.06, hatM, 0, 0.06, -0.17, 0.4); }
  else if (h === 'turban') { cyl(head, 0.17, 0.16, 0.18, 8, hatM, 0, 0.17, -0.01); ball(head, 0.1, hatM, 0, 0.27, 0); }
  else if (h === 'headcloth') { box(head, 0.31, 0.14, 0.31, hatM, 0, 0.13, -0.01); for (const s of [-1, 1]) box(head, 0.06, 0.4, 0.12, hatM, s * 0.15, -0.12, 0.02); box(head, 0.28, 0.36, 0.06, hatM, 0, -0.06, -0.15); }
  else if (h) throw new Error(`unknown hat ${h}`);
  for (const s of [-1, 1]) { const a = group(g, s * 0.32, 1.48, 0);
    box(a, 0.13, 0.56, 0.14, M(o.sleeve, top), 0, -0.27, 0); box(a, 0.1, 0.11, 0.11, M(o.glove, sk), 0, -0.6, 0); arms.push(a); hands.push(group(a, 0, -0.62, 0.02)); }
  PEOPLE.push(g);
  return { g, legs, arms, hands, head, eyes };
}
const walkPose = (p, t, on, f = 1.7) => { const ph = t * 2 * PI * f; for (let i = 0; i < 2; i++) { p.legs[i].rotation.x = on ? (i ? 1 : -1) * 0.45 * Math.sin(ph) : 0; p.arms[i].rotation.x = on ? (i ? -1 : 1) * 0.35 * Math.sin(ph) : 0; } };
// walk(p, [x, z] from, [x, z] to, t0, t1, t): eased start and stop, faces the way it goes, one stride per 0.7 units (no sliding feet)
function walk(p, from, to, t0, t1, t, { face, y = 0 } = {}) {
  const k = smooth(t0, t1, t), dx = to[0] - from[0], dz = to[1] - from[1], dist = Math.hypot(dx, dz);
  p.g.position.set(from[0] + dx * k, y, from[1] + dz * k);
  const amp = Math.sin(clamp((t - t0) / (t1 - t0), 0, 1) * PI) > 0.05 ? Math.min(1, 4 * Math.min(k, 1 - k) + 0.3) : 0;
  p.g.rotation.y = face !== undefined && (t >= t1 || !dist) ? face : Math.atan2(dx, dz);
  const sw = Math.sin(k * dist / 1.4 * 2 * PI) * amp;
  for (let i = 0; i < 2; i++) { p.legs[i].rotation.x = (i ? 1 : -1) * 0.5 * sw; p.arms[i].rotation.x = (i ? -1 : 1) * 0.3 * sw; }
}
// period outfits (plain colours, no badges or insignia). Use: person({ ...OUTFIT.viking, beard: true })
const OUTFIT = {
  settler: { shirt: 0xd8c8a0, trousers: 0x5a4a3a, braces: 0x3a2a1e, hat: 'wide', hatM: 0x6a5032, hair: 0x5a3a20 },
  peasant: { shirt: 0xa8946a, trousers: 0x6a5a44, belt: 0x3a2a1e, hair: 0x5a3a20 },
  soldier: { coat: 0x23304e, trousers: 0x6d7f9a, hat: 'cap', hatM: 0x1d2742, belt: 0x1a1612, hair: 0x3a2818 },
  redcoat: { coat: 0xa82a24, trousers: 0xe8e2d0, belt: 0xe8e2d0, hat: 'tricorne', hatM: 0x1a1612, button: 0xd8b048, hair: 0x6a5a48 },
  officer: { coat: 0x141a2c, trousers: 0xd8d4c8, hat: 'bicorne', hatM: 0x0e0e12, button: 0xd8b048, hair: 0x8a8070 },
  sailor: { shirt: 0xe8e8e0, trousers: 0x23304e, hat: 'cap', hatM: 0xe8e8e0, hair: 0x4a2e1a },
  pirate: { shirt: 0xe8dcc0, trousers: 0x3a2a24, sleeve: 0xe8dcc0, belt: 0x8a2a24, hat: 'tricorne', hatM: 0x1a1410, beard: true, hair: 0x1a1410, boots: 0x1a1410 },
  viking: { shirt: 0x7a5a3a, trousers: 0x5a4a3a, belt: 0x2a1c12, hat: 'cone', hatM: 0x8a8a8a, beard: true, hair: 0xb07a3a, cape: 0x5a6a4a },
  legionary: { robe: 0xa8322a, trousers: 0xa8322a, armour: 0x9a9488, hat: 'roman', hatM: 0xa8a49a, belt: 0x4a3a2a, hair: 0x2a1a10 },
  ruler: { robe: 0x6a2a7a, trousers: 0x3a2a3a, cape: 0xa82a2a, hat: 'crown', belt: 0xd8a83a, hair: 0x5a4a3a, beard: true },
  monk: { robe: 0x6a4e34, trousers: 0x6a4e34, hat: 'hood', hatM: 0x6a4e34, belt: 0xd8c8a0 },
  noble: { coat: 0x2a4a6a, trousers: 0xe8e2d0, button: 0xd8b048, hair: 0x8a7a6a, longHair: true },
  merchant: { robe: 0x2a5a5a, trousers: 0x3a3a2a, hat: 'turban', hatM: 0xe8dcc0, belt: 0xc8a040, beard: true, hair: 0x1a1410, skin: SKIN.tan },
  egyptian: { robe: 0xf0ead8, trousers: 0xf0ead8, hat: 'headcloth', hatM: 0x2a4a8a, belt: 0xd8a83a, skin: SKIN.tan, boots: 0xc88a5e },
  knight: { coat: 0x8a8a8a, trousers: 0x6a6a6a, sleeve: 0x8a8a8a, hat: 'helmet', hatM: 0x9a9a9a, cape: 0xe8e2d0, glove: 0x6a6a6a, boots: 0x5a5a5a },
};

// ------------------------------------------------------------ animals (face local +x)
function pig(parent) {   // the approved pig: body + head groups; tip it with .tip.rotation.x
  const g = group(parent), tip = group(g, 0, 0, -0.25), body = group(tip, 0, 0, 0.25), head = group(body, 0.5, 0.5, 0), eyes = [];
  const pk = lam({ color: 0xeea0a0, emissive: 0x2a0e0e }), pk2 = lam({ color: 0xe08890, emissive: 0x200a0a }), hoof = lam(0x5a3a30);
  box(body, 0.92, 0.5, 0.52, pk, 0, 0.47, 0); box(body, 0.6, 0.08, 0.4, pk2, -0.05, 0.74, 0);
  for (const [x, z] of [[-.3, -.17], [-.3, .17], [.3, -.17], [.3, .17]]) { box(body, 0.13, 0.24, 0.13, pk, x, 0.12, z); box(body, 0.14, 0.04, 0.14, hoof, x, 0.02, z); }
  box(body, 0.06, 0.12, 0.05, pk2, -0.49, 0.6, 0, 0, 0, 0.5);
  box(head, 0.34, 0.34, 0.38, pk, 0.08, 0, 0); box(head, 0.08, 0.16, 0.22, pk2, 0.28, -0.05, 0);
  for (const s of [-1, 1]) { box(head, 0.02, 0.04, 0.04, lam(0x6a2a2a), 0.32, -0.05, s * 0.05); eyes.push(box(head, 0.03, 0.05, 0.05, darkM, 0.25, 0.07, s * 0.1)); box(head, 0.12, 0.04, 0.12, pk2, 0.02, 0.18, s * 0.13, s * 0.4, 0, 0.3); }
  return { g, tip, body, head, eyes };
}
function sheep(parent) {
  const g = group(parent), wm = lam({ map: T.wool, emissive: 0x1a1814 }), fm = lam(0x2e2824);
  box(g, 0.95, 0.55, 0.6, wm, 0, 0.62, 0); for (const [dx, dz] of [[-.3, -.2], [-.3, .2], [.3, -.2], [.3, .2]]) box(g, 0.1, 0.36, 0.1, fm, dx, 0.18, dz);
  const head = group(g, 0.5, 0.78, 0); box(head, 0.3, 0.26, 0.26, fm, 0.1, 0, 0); box(head, 0.12, 0.06, 0.1, fm, 0.02, 0.1, 0.17); box(head, 0.12, 0.06, 0.1, fm, 0.02, 0.1, -0.17);
  return { g, head };
}
function horse(parent, c = 0x7a5232, mane = 0x2a1a10) {   // legs[] swing for a walk; rider sits at (0, 1.55, 0)
  const g = group(parent), m = lam(c), mm = lam(mane), legs = [];
  box(g, 1.5, 0.6, 0.55, m, 0, 1.25, 0);
  for (const [x, z] of [[-.55, -.18], [-.55, .18], [.55, -.18], [.55, .18]]) { const l = group(g, x, 1.0, z); box(l, 0.14, 0.95, 0.14, m, 0, -0.47, 0); box(l, 0.16, 0.1, 0.16, darkM, 0, -0.95, 0); legs.push(l); }
  const neck = group(g, 0.7, 1.45, 0, 0); neck.rotation.z = -0.7; box(neck, 0.32, 0.75, 0.3, m, 0, 0.3, 0); box(neck, 0.08, 0.7, 0.1, mm, -0.17, 0.3, 0);
  const head = group(neck, 0, 0.7, 0); head.rotation.z = 0.25;
  box(head, 0.6, 0.26, 0.26, m, 0.15, 0, 0); for (const s of [-1, 1]) { box(head, 0.03, 0.05, 0.05, darkM, 0.05, 0.08, s * 0.13); box(head, 0.06, 0.14, 0.06, m, -0.1, 0.18, s * 0.08); }
  box(g, 0.08, 0.55, 0.1, mm, -0.8, 1.15, 0, 0, 0, -0.4);
  return { g, legs, neck, head };
}
const gallop = (h, t, on, f = 2.2) => h.legs.forEach((l, i) => { l.rotation.z = on ? 0.5 * Math.sin(t * 2 * PI * f + (i < 2 ? 0 : PI) + (i % 2) * 0.6) : 0; });
function bird(parent, c = 0x3a2c24, breast = 0xc8643a) {   // wings[] flap: w.w.rotation.x = w.s * angle
  const g = group(parent), bm = lam(c), wings = [];
  box(g, 0.2, 0.1, 0.1, bm, 0, 0.06, 0); box(g, 0.09, 0.09, 0.09, bm, 0.11, 0.12, 0); box(g, 0.05, 0.02, 0.03, lam(0xd8b040), 0.17, 0.11, 0);
  box(g, 0.07, 0.05, 0.09, lam(breast), 0.06, 0.04, 0); box(g, 0.1, 0.03, 0.06, bm, -0.13, 0.08, 0, 0, 0, 0.3);
  for (const s of [-1, 1]) { const w = group(g, 0, 0.09, s * 0.05); box(w, 0.13, 0.02, 0.16, bm, 0, 0, s * 0.08); wings.push({ w, s }); }
  return { g, wings };
}

// ------------------------------------------------------------ buildings (doors face local +z)
function cabin(parent, x, z, { w = 4.2, d = 3.6, h = 2.4, ry = 0 } = {}) {
  const g = group(parent, x, 0, z, ry);
  const wall = new THREE.Mesh(uvs(new THREE.BoxGeometry(w, h, d), w / 1.4, h / 1.4), lam({ map: T.logs })); wall.position.y = h / 2; g.add(wall);
  prism(g, w + 0.5, 1.3, d + 0.5, lam(0x5e4630), 0, h, 0); box(g, 0.6, 1.4, 0.6, lam(0x8a8278), -w / 3, h + 0.8, -d / 6);
  const door = box(g, 0.95, 1.75, 0.06, lam({ map: T.plank, color: 0xa07a52 }), w / 10, 0.875, d / 2 + 0.03);
  box(g, 0.7, 0.6, 0.06, lam(0x2c3438), -w / 3.5, 1.35, d / 2 + 0.02);
  box(g, w + 0.2, 0.12, 0.9, lam(0x6e5236), 0, 0.06, d / 2 + 0.45);
  return { g, door };
}
// house: wall 'plaster' | 'stone' | 'plank' | 'logs' | 'sandstone'; roof 'tile' | 'thatch' | 'flat' | a colour
function house(parent, x, z, { w = 3, d = 2.6, h = 2.4, wall = 'plaster', roof = 'tile', ry = 0 } = {}) {
  const g = group(parent, x, 0, z, ry);
  const wm = new THREE.Mesh(uvs(new THREE.BoxGeometry(w, h, d), w / 1.6, h / 1.6), lam({ map: T[wall] })); wm.position.y = h / 2; g.add(wm);
  if (roof === 'flat') box(g, w + 0.2, 0.2, d + 0.2, lam({ map: T[wall], color: 0xd8d0c0 }), 0, h + 0.1, 0);
  else prism(g, w + 0.4, Math.min(w, d) * 0.55, d + 0.4, typeof roof === 'number' ? lam(roof) : lam({ map: T[roof] }), 0, h, 0);
  box(g, 0.7, 1.4, 0.06, lam(0x4a3020), 0, 0.7, d / 2 + 0.03);
  for (const s of [-1, 1]) if (w > 2.2) box(g, 0.5, 0.5, 0.06, lam(0x2c3438), s * w * 0.3, h * 0.62, d / 2 + 0.03);
  return { g };
}
function hut(parent, x, z, { r = 1.3, h = 1.4, ry = 0 } = {}) {
  const g = group(parent, x, 0, z, ry);
  cyl(g, r, r, h, 8, lam({ map: T.plaster, color: 0xc8a882 }), 0, h / 2, 0); cyl(g, 0.05, r * 1.35, h * 1.1, 8, lam({ map: T.thatch }), 0, h + h * 0.55, 0);
  box(g, 0.55, 1.0, 0.06, darkM, 0, 0.5, r - 0.02);
  return { g };
}
// conical army tent (pops up nicely: scale y); kind 'ridge' = A-frame
function tent(parent, x, z, { kind = 'cone', color = 0xf2ece0, ry = 0 } = {}) {
  const g = group(parent, x, 0, z, ry), m = lam({ map: T.canvas, color, emissive: 0x2a2822 });
  if (kind === 'ridge') { prism(g, 1.8, 1.4, 2.2, m, 0, 0, 0, PI / 2); box(g, 0.4, 0.9, 0.04, lam(0x4a4238), 0, 0.45, 1.11); }
  else { cyl(g, 0.03, 0.85, 1.7, 6, m, 0, 0.85, 0); box(g, 0.34, 0.7, 0.04, lam(0x4a4238), 0, 0.35, 0.66, 0.35); cyl(g, 0.02, 0.02, 0.4, 4, lam(0x5a3e26), 0, 1.85, 0); }
  return g;
}
// split-rail fence from (x0, z0) to (x1, z1)
function fence(parent, x0, z0, x1, z1, { rail = 0x8a6a48, post = 0x6e5236 } = {}) {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 2)), ry = -Math.atan2(z1 - z0, x1 - x0);
  for (let i = 0; i <= n; i++) { const k = i / n; box(parent, 0.13, 1.15, 0.13, lam(post), lerp(x0, x1, k), 0.57, lerp(z0, z1, k)); }
  for (const y of [0.55, 0.98]) box(parent, L + 0.1, 0.09, 0.11, lam(rail), (x0 + x1) / 2, y, (z0 + z1) / 2, 0, ry, 0);
}
// stone wall with merlons from (ax, az) to (bx, bz)
function wall(parent, ax, az, bx, bz, { h = 3, th = 0.8, mat } = {}) {
  const L = Math.hypot(bx - ax, bz - az), ry = -Math.atan2(bz - az, bx - ax), g = group(parent, (ax + bx) / 2, 0, (az + bz) / 2, ry);
  const m = mat ?? lam({ map: T.stone });
  const w = new THREE.Mesh(uvs(new THREE.BoxGeometry(L, h, th), L / 2, h / 2), m); w.position.y = h / 2; g.add(w);
  for (let x = -L / 2 + 0.3; x < L / 2 - 0.2; x += 0.9) box(g, 0.5, 0.45, th + 0.04, m, x, h + 0.22, 0);
  return g;
}
function tower(parent, x, z, { r = 1.2, h = 5, mat, roof } = {}) {
  const g = group(parent, x, 0, z), m = mat ?? lam({ map: T.stone });
  const c = new THREE.Mesh(uvs(new THREE.CylinderGeometry(r, r * 1.08, h, 8), 4, h / 2), m); c.position.y = h / 2; g.add(c);
  if (roof) cyl(g, 0.02, r * 1.3, r * 1.6, 8, typeof roof === 'number' ? lam(roof) : lam({ map: T[roof] }), 0, h + r * 0.8, 0);
  else for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI; box(g, 0.45, 0.5, 0.4, m, Math.cos(a) * r * 0.92, h + 0.25, Math.sin(a) * r * 0.92, 0, -a, 0); }
  box(g, 0.25, 0.5, 0.06, darkM, 0, h * 0.7, r + 0.02);
  return g;
}
// square fort: 4 walls, 4 corner towers, a gate gap in the +z wall. Wood palisade: palisade: true
function fort(parent, x, z, { w = 14, d = 12, h = 3, palisade = false, keep = false } = {}) {
  const g = group(parent, x, 0, z), m = palisade ? lam({ map: T.logs, color: 0xc0a080 }) : lam({ map: T.stone });
  const W = w / 2, Dd = d / 2;
  if (palisade) {
    const stakes = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az), n = Math.round(L / 0.36); for (let i = 0; i <= n; i++) { const k = i / n; cyl(g, 0.17, 0.17, h, 5, m, lerp(ax, bx, k), h / 2, lerp(az, bz, k)); cyl(g, 0, 0.17, 0.4, 5, m, lerp(ax, bx, k), h + 0.2, lerp(az, bz, k)); } };
    stakes(-W, -Dd, W, -Dd); stakes(-W, -Dd, -W, Dd); stakes(W, -Dd, W, Dd); stakes(-W, Dd, -1.4, Dd); stakes(1.4, Dd, W, Dd);
  } else {
    wall(g, -W, -Dd, W, -Dd, { h, mat: m }); wall(g, -W, -Dd, -W, Dd, { h, mat: m }); wall(g, W, -Dd, W, Dd, { h, mat: m });
    wall(g, -W, Dd, -1.4, Dd, { h, mat: m }); wall(g, 1.4, Dd, W, Dd, { h, mat: m });
    for (const [tx, tz] of [[-W, -Dd], [W, -Dd], [-W, Dd], [W, Dd]]) tower(g, tx, tz, { h: h + 1.6, mat: m });
    box(g, 2.8, 0.8, 0.9, m, 0, h + 0.2, Dd);
  }
  if (keep) { const k = new THREE.Mesh(uvs(new THREE.BoxGeometry(w * 0.35, h * 2.2, d * 0.35), 3, 3), m); k.position.y = h * 1.1; g.add(k); for (const [kx, kz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(g, 0.6, 0.6, 0.6, m, kx * w * 0.15, h * 2.2 + 0.3, kz * d * 0.15); }
  return g;
}
// temple: stepped base, ring of columns, architrave and a gable (Greek / Roman)
function temple(parent, x, z, { w = 6, d = 9, h = 4, ry = 0, mat } = {}) {
  const g = group(parent, x, 0, z, ry), m = mat ?? lam({ map: T.marble });
  for (let i = 0; i < 3; i++) box(g, w + 1.2 - i * 0.4, 0.25, d + 1.2 - i * 0.4, m, 0, 0.125 + i * 0.25, 0);
  const nx = Math.max(3, Math.round(w / 1.2)), nz = Math.max(4, Math.round(d / 1.2));
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { if (i && j && i < nx - 1 && j < nz - 1) continue; cyl(g, 0.24, 0.28, h, 8, m, lerp(-w / 2, w / 2, i / (nx - 1)), 0.75 + h / 2, lerp(-d / 2, d / 2, j / (nz - 1))); }
  box(g, w * 0.7, h * 0.9, d * 0.75, lam({ map: T.plaster, color: 0xd8d0c0 }), 0, 0.75 + h * 0.45, 0);
  box(g, w + 0.6, 0.6, d + 0.6, m, 0, 0.75 + h + 0.3, 0); prism(g, w + 0.6, 1.3, d + 0.6, m, 0, 0.75 + h + 0.6, 0);
  return g;
}
function pyramid(parent, x, z, { size = 20, ry = PI / 4, mat } = {}) {
  const g = group(parent, x, 0, z, ry); const c = cyl(g, 0.01, size * 0.71, size * 0.64, 4, mat ?? lam({ map: T.sandstone }), 0, size * 0.32, 0); c.geometry = uvs(c.geometry, 6, 6);
  return g;
}

// ------------------------------------------------------------ boats and ships (bow toward local +x)
// ship({ masts: 1-3, hull: 'wood'|'grey', funnel, sails: colour or false, sailCol }) ; .flagTop[] = mast tops (attach a flag)
function ship(parent, { masts = 3, hull = 'wood', funnel = false, sails = 0xe8dfc8, len = 13 } = {}) {
  const g = group(parent), s = len / 13;
  const hullM = lam({ map: hull === 'grey' ? T.hull : T.woodHull }), deckM = lam({ map: T.deck }), mastM = lam(0x6a5038), rope = lam(0x3a3028);
  const sailM = sails ? lam({ color: sails, emissive: 0x141210 }) : null;
  const hb = new THREE.Mesh(uvs(new THREE.BoxGeometry(13 * s, 2.4, 3.6), 2.5, 1), hullM); hb.position.y = 0.6; g.add(hb);
  const bow = new THREE.Mesh((() => { const b = new THREE.CylinderGeometry(0.01, 1, 1, 4); b.rotateY(PI / 4); b.rotateZ(-PI / 2); b.scale(3.2, 2.4 / 1.41, 3.6 / 1.41); return b; })(), hull === 'grey' ? lam(0x585d62) : lam(0x5e3e22));
  bow.position.set(6.5 * s + 1.6, 0.6, 0); g.add(bow);
  box(g, 1.2, 0.5, 3.7, hull === 'grey' ? lam(0x4c5056) : lam(0x4a3018), -6.1 * s, 2.0, 0);
  if (hull !== 'grey') box(g, 2.2, 1.2, 3.7, lam({ map: T.woodHull }), -5.6 * s, 2.4, 0);   // raised stern castle
  plane(g, 13 * s, 3.5, deckM, 0, 1.81, 0, -PI / 2, 0, 6, 1.6);
  for (const sd of [-1, 1]) box(g, 13 * s, 0.45, 0.12, hull === 'grey' ? lam(0x4c5056) : lam(0x4a3018), 0, 2.03, sd * 1.78);
  cyl(g, 0.07, 0.11, 6, 5, mastM, 8.6 * s, 2.6, 0, 0, 0, -1.2);   // bowsprit
  const X = masts === 1 ? [[0.6, 11]] : masts === 2 ? [[-2.6, 11], [2.8, 12]] : [[-4.2, 11], [0.6, 12.5], [4.6, 11]], flagTop = [];
  for (const [x0, h] of X) { const x = x0 * s;
    cyl(g, 0.13, 0.18, h, 6, mastM, x, 1.8 + h / 2, 0); flagTop.push(V(x, 1.8 + h, 0));
    for (const [y, L] of [[0.42, 6], [0.68, 4.8], [0.88, 3.4]]) { box(g, 0.12, 0.12, L, mastM, x, 1.8 + h * y, 0); if (sailM) cyl(g, 0.2, 0.2, L * 0.92, 6, sailM, x + 0.12, 1.8 + h * y - 0.12, 0, PI / 2); }
    for (const sd of [-1, 1]) { const top = V(x, 1.8 + h * 0.9, 0), bot = V(x - 1.4, 2.1, sd * 1.75), L = top.distanceTo(bot);
      const r = box(g, 0.035, L, 0.035, rope, (top.x + bot.x) / 2, (top.y + bot.y) / 2, (top.z + bot.z) / 2); r.lookAt(g.localToWorld(top.clone())); r.rotateX(PI / 2); }
  }
  if (funnel) { cyl(g, 0.5, 0.55, 3.2, 8, lam(0x1e1c1c), -1.8 * s, 3.4, 0); cyl(g, 0.58, 0.58, 0.2, 8, lam(0x3a3634), -1.8 * s, 4.95, 0); }
  return { g, flagTop };
}
// longship: long low hull, raised prow and stern, one striped square sail, a row of round shields; oars[] can be rowed
function longship(parent, { len = 12, sail = [0xb02a2a, 0xe8dcc0], shields = [0xc8a040, 0x2a4a8a, 0xb02a2a, 0xe8dcc0] } = {}) {
  const g = group(parent), wm = lam({ map: T.plank, color: 0xa07a52 }), dk = lam(0x5a3e28), oars = [];
  box(g, len, 0.9, 2.4, wm, 0, 0.35, 0); box(g, len - 1, 0.1, 2.2, dk, 0, 0.75, 0);
  for (const sd of [-1, 1]) { for (let i = 0; i < 5; i++) box(g, 0.6, 0.5 - i * 0.04, 2.4 - i * 0.4, wm, sd * (len / 2 + 0.3 + i * 0.5), 0.55 + i * 0.35, 0); box(g, 0.25, 0.9, 0.3, wm, sd * (len / 2 + 2.6), 2.6, 0, 0, 0, sd * -0.5); }
  const n = Math.floor(len / 1.1);
  for (let i = 0; i < n; i++) for (const sd of [-1, 1]) {
    const x = -len / 2 + 0.8 + i * 1.1; cyl(g, 0.3, 0.3, 0.06, 8, lam(shields[(i + (sd > 0 ? 1 : 0)) % shields.length]), x, 1.0, sd * 1.23, PI / 2);
    if (i % 2) { const o = group(g, x + 0.5, 0.8, sd * 1.2); box(o, 0.06, 0.06, 3.2, dk, 0, 0, sd * 1.5); oars.push({ o, sd }); }
  }
  cyl(g, 0.1, 0.12, 7, 5, dk, 0, 4.2, 0);
  const sailG = group(g, 0.15, 4.6, 0); sailG.rotation.y = PI / 2;
  sail.forEach((c, i) => plane(sailG, 4.4 / sail.length, 3.6, lam({ color: c, side: THREE.DoubleSide, emissive: 0x141210 }), -2.2 + (i + .5) * 4.4 / sail.length, 0, 0));
  return { g, oars, sail: sailG };
}
const row = (ls, t, f = .7) => ls.oars.forEach(({ o, sd }) => { const ph = t * 2 * PI * f; o.rotation.y = sd * 0.35 * Math.sin(ph); o.rotation.x = sd * 0.15 * Math.cos(ph); });
function rowboat(parent) {
  const g = group(parent), wd = lam({ map: T.plank, color: 0xb08a60 }), dk = lam(0x5a3e28);
  box(g, 1.3, 0.12, 3.4, dk, 0, 0.12, 0); for (const s of [-1, 1]) box(g, 0.1, 0.5, 3.4, wd, s * 0.62, 0.38, 0);
  box(g, 1.3, 0.5, 0.1, wd, 0, 0.38, -1.7); const bw = cyl(g, 0.01, 0.92, 0.5, 4, wd, 0, 0.38, 1.85, 0, PI / 4, 0); bw.scale.set(1, 1, 0.5);
  for (const z of [-1.0, 0, 1.0]) box(g, 1.2, 0.07, 0.3, dk, 0, 0.42, z);
  for (const s of [-1, 1]) box(g, 0.06, 0.06, 2.6, dk, s * 0.9, 0.5, -0.3, 0.1, s * 0.25, 0);
  return g;   // bow toward local +z
}
// field cannon on wooden wheels, muzzle toward local -z. .wheels[] roll: w.rotation.x
function cannon(parent) {
  const g = group(parent), wm = lam(0x6a4a2c), bm = lam({ color: 0x3a3632, emissive: 0x080706 }), wheels = [];
  for (const s of [-1, 1]) { const w = group(g, s * 0.55, 0.5, 0); cyl(w, 0.5, 0.5, 0.09, 8, wm, 0, 0, 0, 0, 0, PI / 2); for (let i = 0; i < 4; i++) box(w, 0.05, 0.9, 0.05, lam(0x4a3420), 0, 0, 0, i * PI / 4, 0, 0); wheels.push(w); }
  box(g, 1.1, 0.08, 0.08, lam(0x2a2420), 0, 0.5, 0); box(g, 0.34, 0.2, 1.8, wm, 0, 0.42, 0.85, 0.25);
  cyl(g, 0.11, 0.16, 1.7, 8, bm, 0, 0.72, -0.35, -(PI / 2 - 0.08)); cyl(g, 0.17, 0.17, 0.14, 8, bm, 0, 0.75, 0.42, PI / 2);
  return { g, wheels };
}

// ------------------------------------------------------------ small props
const crate = (p, x, y, z, s = 0.6) => box(p, s, s, s, lam({ map: T.plank, color: 0xc0a078 }), x, y + s / 2, z);
const barrel = (p, x, y, z, s = 1) => { const g = group(p, x, y, z); cyl(g, 0.3 * s, 0.26 * s, 0.8 * s, 8, lam({ map: T.plank, color: 0xa88060 }), 0, 0.4 * s, 0); for (const yy of [0.15, 0.65]) cyl(g, 0.31 * s, 0.31 * s, 0.05, 8, lam(0x3a3632), 0, yy * s, 0); return g; };
function chest(p, x, y, z, { gold = true } = {}) {   // .lid opens: lid.rotation.x = -angle
  const g = group(p, x, y, z), w = lam({ map: T.plank, color: 0x8a5a34 }), b = lam({ color: 0xc89a3a, emissive: 0x2a1a04 });
  box(g, 0.9, 0.45, 0.55, w, 0, 0.225, 0); const lid = group(g, 0, 0.45, -0.275); box(lid, 0.92, 0.18, 0.57, w, 0, 0.09, 0.285); box(lid, 0.1, 0.2, 0.59, b, 0, 0.09, 0.285);
  if (gold) for (let i = 0; i < 14; i++) cyl(g, 0.07, 0.07, 0.03, 6, b, (rnd() - .5) * 0.7, 0.42 + rnd() * 0.05, (rnd() - .5) * 0.38, rnd() * 0.5, 0, rnd() * 0.5);
  return { g, lid };
}
const coins = (p, x, y, z, n = 20, r = 0.4) => { const g = group(p, x, y, z), b = lam({ color: 0xd8a83a, emissive: 0x3a2404 }); for (let i = 0; i < n; i++) { const a = rnd() * 2 * PI, d = rnd() * r * (1 - i / n); cyl(g, 0.07, 0.07, 0.025, 6, b, Math.cos(a) * d, 0.015 + i * 0.012, Math.sin(a) * d, rnd() * 0.3, 0, rnd() * 0.3); } return g; };
const table = (p, x, z, w = 1.6, d = 0.9, ry = 0) => { const g = group(p, x, 0, z, ry), m = lam({ map: T.plank, color: 0x9a7048 }); box(g, w, 0.08, d, m, 0, 0.78, 0); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(g, 0.08, 0.76, 0.08, m, a * (w / 2 - 0.1), 0.38, b * (d / 2 - 0.1)); return g; };
const notice = (p, x, y, z, w = 0.44, h = 0.6) => plane(p, w, h, lam({ map: T.notice, side: THREE.DoubleSide, emissive: 0x2a2418 }), x, y, z);
const scroll = (p, x, y, z, w = 0.8) => { const g = group(p, x, y, z); plane(g, w, 1.0, lam({ map: T.parch, side: THREE.DoubleSide }), 0, 0, 0, -PI / 2); for (const s of [-1, 1]) cyl(g, 0.05, 0.05, w + 0.1, 6, lam(0x8a6a44), 0, 0.03, s * 0.5, 0, 0, PI / 2); return g; };
// weapons and tools (held in a hand group; they point down local -y from the hand, or set rotation yourself)
const spear = (p) => { const g = group(p); cyl(g, 0.025, 0.025, 2.2, 5, lam(0x7a5a3a), 0, 0.5, 0); cyl(g, 0, 0.06, 0.25, 4, lam(0xb0b0b0), 0, 1.72, 0); return g; };
const sword = (p) => { const g = group(p); box(g, 0.05, 0.85, 0.015, lam(0xc8c8c8), 0, 0.55, 0); box(g, 0.24, 0.04, 0.05, lam(0x6a5030), 0, 0.12, 0); box(g, 0.04, 0.18, 0.04, lam(0x4a3020), 0, 0.02, 0); return g; };
const shield = (p, c = 0xb02a2a, round = true) => { const g = group(p); if (round) { cyl(g, 0.38, 0.38, 0.05, 10, lam(c), 0, 0, 0, PI / 2); cyl(g, 0.09, 0.09, 0.08, 8, lam(0x9a9a9a), 0, 0, 0.02, PI / 2); } else box(g, 0.6, 0.85, 0.05, lam(c), 0, 0, 0); return g; };
const rifle = (p) => { const g = group(p), wd = lam(0x6a4224), mt = lam(0x2c2a28); box(g, 0.07, 0.12, 0.42, wd, 0, -0.03, -0.12); box(g, 0.06, 0.07, 0.5, wd, 0, 0, 0.3); cyl(g, 0.022, 0.022, 0.62, 5, mt, 0, 0.03, 0.62, PI / 2); return g; };   // muzzle at local (0, 0.03, 0.95)
const torch = (p) => { const g = group(p); cyl(g, 0.03, 0.04, 0.6, 5, lam(0x5a3e26), 0, 0.2, 0); fire(g, 0, 0.5, 0, 0.35); return g; };
const telescope = (p) => { const g = group(p), br = lam({ color: 0xc89a3a, emissive: 0x2a1a04 }); cyl(g, 0.045, 0.06, 0.6, 6, br, 0, 0, 0.3, PI / 2); cyl(g, 0.035, 0.035, 0.25, 6, lam(0x2a2420), 0, 0, 0, PI / 2); return g; };

// ------------------------------------------------------------ flags: plain stripes only (never symbols, never a real country's emblem)
// flag(parent, x, y, z, { cols: [c1, c2, ...], vertical: true, w, h, pole }) -> waves by itself
function flag(parent, x, y, z, { cols = [0xb02a2a, 0xe8dcc0], vertical = false, w = 1.2, h = 0.8, pole = 3 } = {}) {
  const g = group(parent, x, y, z);
  if (pole) { cyl(g, 0.04, 0.05, pole, 5, lam(0x6a5038), 0, pole / 2, 0); ball(g, 0.07, lam(0xc89a3a), 0, pole + 0.05, 0); }
  const c = document.createElement('canvas'); c.width = 16; c.height = 16; const cx = c.getContext('2d');
  cols.forEach((cc, i) => { cx.fillStyle = col(cc); const k = 16 / cols.length; vertical ? cx.fillRect(i * k, 0, Math.ceil(k), 16) : cx.fillRect(0, i * k, 16, Math.ceil(k)); });
  const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(w, h, 8, 1); geo.translate(w / 2, 0, 0);
  const m = new THREE.Mesh(geo, lam({ map: t, side: THREE.DoubleSide })); m.position.y = (pole || h) - h / 2; g.add(m);
  const p = geo.attributes.position, x0 = Float32Array.from({ length: p.count }, (_, i) => p.getX(i));
  each((tt) => { for (let i = 0; i < p.count; i++) p.setZ(i, 0.12 * (x0[i] / w) * Math.sin(tt * 6 - x0[i] * 4)); p.needsUpdate = true; });
  return g;
}

// ------------------------------------------------------------ effects (each animates itself)
const smokeGeo = new THREE.IcosahedronGeometry(0.11, 0);
// one puff of smoke at (x, y, z) from t0 (a shot, a cannon): grows toward dir, holds, then drifts by (dx, dz) per second and fades
function puff(parent, x, y, z, t0, { n = 7, color = 0xf8f6f0, size = 1, hold = 0.5, life = 3, dx = -1.6, dz = -0.9, dir = [0, 0] } = {}) {
  const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(smokeGeo, basic({ color, transparent: true, opacity: 0.85, depthWrite: false })); parent.add(m); ps.push({ m, a: rnd() * 6.28, r: rnd(), d: i / n }); }
  each((t) => { const age = t - t0;
    for (const s of ps) { const on = age > 0 && age < life; s.m.visible = on; if (!on) continue;
      const k = Math.min(age, 0.5) / 0.5, dr = Math.max(0, age - hold);
      s.m.position.set(x + dir[0] * (0.15 + s.d * 0.55) * k + Math.cos(s.a) * 0.08 * k + dr * dx * (0.8 + s.r * 0.4), y + Math.sin(s.a) * 0.08 * k + age * 0.12, z + dir[1] * (0.15 + s.d * 0.55) * k + dr * dz * (0.8 + s.r * 0.4));
      s.m.scale.setScalar(size * (0.35 + Math.min(age, 1) * 0.4) * (0.8 + s.r * 0.5)); s.m.material.opacity = 0.75 * clamp(1 - dr / 0.9, 0, 1); } });
  return ps;
}
// a rising column of smoke (chimney, burning town) between t0 and t1
function smokeColumn(parent, x, y, z, { t0 = 0, t1 = DUR + 1, n = 12, color = 0x8a8680, size = 2, h = 6 } = {}) {
  const ps = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(smokeGeo, basic({ color, transparent: true, opacity: 0.7, depthWrite: false })); parent.add(m); ps.push({ m, ph: i / n, a: rnd() * 6.28 }); }
  each((t) => { for (const s of ps) { const k = ((t * 0.25 + s.ph) % 1); s.m.visible = t >= t0 && t < t1; s.m.position.set(x + Math.sin(s.a + k * 3) * 0.3 + k * 1.2, y + k * h, z); s.m.scale.setScalar(size * (0.5 + k * 1.6)); s.m.material.opacity = 0.7 * (1 - k); } });
}
// a fire (campfire, torch, burning roof): flickering boxes
function fire(parent, x, y, z, s = 1, { t0 = -1, t1 = DUR + 1 } = {}) {
  const g = group(parent, x, y, z), fl = [0xffd040, 0xff8a20, 0xe8401a].map((c, i) => box(g, 0.3 * s * (1 - i * 0.2), 0.5 * s, 0.3 * s * (1 - i * 0.2), basic(c), 0, 0.25 * s, 0));
  each((t) => { g.visible = t >= t0 && t < t1; fl.forEach((f, i) => { f.scale.set(1, 0.7 + 0.35 * Math.abs(Math.sin(t * (11 + i * 3) + i)), 1); f.rotation.y = t * (2 + i) + i; f.position.y = f.scale.y * 0.25 * s; }); });
  return g;
}
function campfire(parent, x, z, opts = {}) { const g = group(parent, x, 0, z); for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; cyl(g, 0.06, 0.06, 0.7, 5, lam(0x5a3e26), Math.cos(a) * 0.15, 0.08, Math.sin(a) * 0.15, 0, -a, PI / 2 - 0.3); } fire(g, 0, 0.05, 0, 1, opts); return g; }
function splash(parent, x, y, z, t0, { n = 9, r = 0.6, h = 1.2 } = {}) {
  const ps = []; for (let i = 0; i < n; i++) ps.push({ m: box(parent, 0.12, 0.12, 0.12, basic(0xffffff)), a: i / n * 2 * PI, v: 0.8 + rnd() * 0.8 });
  each((t) => { const k = lin(t0, t0 + 0.6, t); ps.forEach((s) => { s.m.visible = k > 0 && k < 1; s.m.position.set(x + Math.cos(s.a) * r * k, y + h * s.v * k * (1 - k), z + Math.sin(s.a) * r * k); }); });
}
// falling snow or rain over a box around (x, z), between t0 and t1
function weather(parent, { kind = 'snow', x = 0, z = 0, w = 12, d = 12, h = 6, n = 80, t0 = -1, t1 = DUR + 1 } = {}) {
  const ps = [], m = basic(kind === 'snow' ? 0xffffff : 0xa8b8c8);
  for (let i = 0; i < n; i++) ps.push({ m: box(parent, kind === 'snow' ? 0.06 : 0.02, kind === 'snow' ? 0.06 : 0.35, kind === 'snow' ? 0.06 : 0.02, m), x: x + (rnd() - .5) * w, z: z + (rnd() - .5) * d, ph: rnd() });
  const v = kind === 'snow' ? 0.7 : 6;
  each((t) => { for (const p of ps) { p.m.visible = t >= t0 && t < t1; p.m.position.set(p.x + (kind === 'snow' ? 0.2 * Math.sin(t + p.ph * 6) : 0), h - ((t * v / h + p.ph) % 1) * h, p.z); } });
}

// ------------------------------------------------------------ crowds: rows of one figure, instanced. The first `first` rows pop in at t0,
// the others one every dt from `more`. Rows run back along +z from (x, z); face = the way they look (PI = toward -z)
function crowd(parent, outfit, { rows = 6, cols = 10, x = 0, z = 0, dx = 0.86, dz = 0.95, face = PI, t0 = 0, more, dt = 0.17, first = 1, y = 0 } = {}) {
  const o = OUTFIT[outfit] ?? outfit, mat = (c, d) => c === undefined ? lam(d) : typeof c === 'number' ? lam(c) : c;
  const top = mat(o.coat ?? o.robe ?? o.shirt, 0xd8c8a0), legsM = mat(o.trousers, 0x5a4a3a), hatM = o.hat ? mat(o.hatM, 0x3a2a1e) : mat(o.hair, 0x4a2e1a);
  const N = rows * cols, leg = new THREE.BoxGeometry(0.15, 0.86, 0.17), arm = new THREE.BoxGeometry(0.13, 0.62, 0.15);
  const parts = [[leg, legsM, 0.43, -0.1], [leg, legsM, 0.43, 0.1], [new THREE.BoxGeometry(0.46, 0.72, 0.28), top, 1.2, 0],
    [arm, top, 1.2, -0.31], [arm, top, 1.2, 0.31], [new THREE.BoxGeometry(0.25, 0.29, 0.27), skinM(o.skin ?? SKIN.light), 1.74, 0], [new THREE.CylinderGeometry(0.13, 0.16, 0.17, 8), hatM, 1.94, 0]]
    .map(([g, m, yy, xx]) => { const im = new THREE.InstancedMesh(g, m, N); im.count = 0; im.frustumCulled = false; parent.add(im); return { im, y: yy, x: xx }; });
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion().setFromAxisAngle(UP, face), v3 = new THREE.Vector3(), s3 = new THREE.Vector3();
  each((t) => { let n = 0;
    for (let r = 0; r < rows; r++) { const tr = r < first ? t0 : (more ?? t0 + dt) + (r - first) * dt, k = lin(tr, tr + 0.25, t); if (k <= 0) break;
      for (let c = 0; c < cols; c++) { const sy = Math.max(0.02, backOut(k)), bob = 0.015 * Math.sin(t * 2 + c + r);
        const px0 = x + (c - (cols - 1) / 2) * dx + (r % 2) * 0.2, pz = z + r * dz;
        const jx = 0.16 * Math.sin(c * 12.9 + r * 4.1), jz = 0.14 * Math.sin(c * 5.3 + r * 9.7);   // ragged ranks, not a grid
        parts.forEach(({ im, y: yy, x: xx }) => { m4.compose(v3.set(px0 + jx + xx * Math.cos(face), y + yy * sy + bob, pz + jz - xx * Math.sin(face)), q4, s3.set(1, sy, 1)); im.setMatrixAt(n, m4); }); n++; } }
    parts.forEach(({ im }) => { im.count = n; im.instanceMatrix.needsUpdate = true; }); });
  return parts;
}

// ------------------------------------------------------------ the map table: a parchment map lying on a desk, seen from above
// const M = mapTable({ w: 6.4, h: 10.4 }); M.land(poly) M.region(poly, col) -> mesh (tint with M.tint) ; M.line(poly, opts) ; M.pin(x, z, col)
// Coordinates: x right, z down the map (toward the camera's bottom when shot from above with up: 'map').
function mapTable({ w = 6.4, h = 10.4, desk = true } = {}) {
  const S = set({ sky: false, bg: 0x2a1a10, fog: [30, 90], ground: null });
  S.add(new THREE.AmbientLight(0xffffff, 0.35));
  if (desk) plane(S, 90, 90, lam({ map: T.desk }), 0, -0.06, 0, -PI / 2, 0, 30, 30, 10, 10);
  const map = group(S), mw = T.mapWater.clone(); mw.needsUpdate = true;
  box(map, w + 0.5, 0.04, h + 0.5, lam({ map: T.parch }), 0, -0.035, 0);
  plane(map, w, h, lam({ map: mw }), 0, 0, 0, -PI / 2, 0, w / 1.2, h / 1.2, 8, 12);
  each((t) => mw.offset.set(t * 0.01, t * 0.02));
  const landM = lam({ map: T.land });
  const API = { set: S, map, w, h,
    land: (poly, c) => { const m = new THREE.Mesh(shapeUV(flatShape(poly, 0.012), 1.2), c === undefined ? landM : lam({ color: c, emissive: 0x0c1808 })); map.add(m); return m; },
    // a region you can tint: its material colour is yours to change (M.tint(mesh, t, [[t0, col], [t1, col]]))
    region: (poly, c = 0x5c9a40) => { const m = new THREE.Mesh(flatShape(poly, 0.02), lam({ color: c, emissive: 0x0c1808 })); map.add(m); return m; },
    tint: (mesh, keys) => { const cs = keys.map(([tt, c]) => [tt, new THREE.Color(c)]); each((t) => { let c = cs[0][1]; for (const [tt, cc] of cs) if (t >= tt) c = cc; mesh.material.color.copy(c); }); },
    trees: (pts, c = 0x3a6a32) => forest(map, pts, 'fir', c),
    // dotted or solid line along poly that draws itself from t0 to t1 (t0 = -1: already drawn). arrow: a head at the end
    line: (poly, { t0 = -1, t1 = 0, color = 0xffffff, dashed = true, width = 0.05, arrow = false, until = DUR + 1 } = {}) => {
      const parts = [], m = basic(color), g = dashed ? new THREE.BoxGeometry(width, 0.02, 0.15) : null;
      let total = 0; for (let i = 0; i < poly.length - 1; i++) total += Math.hypot(poly[i + 1][0] - poly[i][0], poly[i + 1][1] - poly[i][1]);
      let acc = 0;
      for (let i = 0; i < poly.length - 1; i++) { const [ax, az] = poly[i], [bx, bz] = poly[i + 1], L = Math.hypot(bx - ax, bz - az), ry = Math.atan2(bx - ax, bz - az);
        if (dashed) { const n = Math.max(1, Math.round(L / 0.27)); for (let j = 0; j < n; j++) { const k = (j + 0.5) / n, mm = new THREE.Mesh(g, m); mm.position.set(lerp(ax, bx, k), 0.03, lerp(az, bz, k)); mm.rotation.y = ry; map.add(mm); parts.push({ m: mm, at: (acc + k * L) / total }); } }
        else { const mm = box(map, width * 1.4, 0.025, L + 0.04, m, (ax + bx) / 2, 0.034, (az + bz) / 2, 0, ry, 0); parts.push({ m: mm, at: (acc + L) / total, a0: acc / total, L, ax, az, bx, bz }); }
        acc += L; }
      let head = null;
      if (arrow) { const [ax, az] = poly[poly.length - 2], [bx, bz] = poly[poly.length - 1]; head = new THREE.Mesh(new THREE.ConeGeometry(width * 3, width * 6, 4), m);
        head.quaternion.setFromUnitVectors(UP, V(bx - ax, 0, bz - az).normalize()); head.position.set(bx, 0.04, bz); map.add(head); }
      each((t) => { const k = t0 < 0 ? 1 : lin(t0, t1, t), on = t < until;
        for (const p of parts) { if (p.L === undefined) { p.m.visible = on && p.at <= k + 1e-6; continue; }
          const f = clamp((k - p.a0) / (p.at - p.a0), 0, 1); p.m.visible = on && f > 0; p.m.scale.z = Math.max(0.01, f); p.m.position.set(lerp(p.ax, (p.ax + p.bx) / 2, f), 0.034, lerp(p.az, (p.az + p.bz) / 2, f)); }
        if (head) head.visible = on && k >= 1; });
      return { parts, head, mat: m };
    },
    // a map pin that drops in at t0 (bounces), optional until
    pin: (x, z, { color = 0xd23a2e, t0 = -1, until = DUR + 1, s = 1 } = {}) => {
      const g = group(map, x, 0, z); cyl(g, 0.02 * s, 0.02 * s, 0.5 * s, 4, lam(0xd8d8d8), 0, 0.25 * s, 0); ball(g, 0.12 * s, lam({ color, emissive: 0x200404 }), 0, 0.52 * s, 0);
      each((t) => { const k = t0 < 0 ? 1 : lin(t0, t0 + 0.35, t); g.visible = k > 0 && t < until; g.position.y = (1 - backOut(k)) * 1.2; }); return g;
    },
  };
  return API;
}

// ------------------------------------------------------------ shots: the camera, cut on words
// shot(t0, set, [camPos, lookAt], [camPos, lookAt] (end of the move, optional), { ease: 'linear'|'out'|'inout'|fn, up: 'map' })
// A shot runs until the next shot's t0. Call them in time order; the first starts at 0. Positions are [x, y, z] arrays.
const SHOTS = [];
const EASE = { soft: (k) => 0.4 * k + 0.6 * k * k * (3 - 2 * k), linear: (k) => k, out: eo, inout: (k) => k * k * (3 - 2 * k), in: (k) => k * k * k };
function shot(t0, scene, from, to = from, { ease = 'soft', up, fov = 52 } = {}) {
  if (!(scene instanceof THREE.Scene)) throw new Error(`shot at ${t0}: the second argument must be a set`);
  if (SHOTS.length && !(t0 > SHOTS[SHOTS.length - 1].t0)) throw new Error(`shot at ${t0.toFixed(2)} s is not after the previous shot (${SHOTS[SHOTS.length - 1].t0.toFixed(2)} s)`);
  const vv = (a) => Array.isArray(a) ? V(...a) : a;
  SHOTS.push({ t0: SHOTS.length ? t0 : 0, set: scene, c0: vv(from[0]), l0: vv(from[1]), c1: vv(to[0]), l1: vv(to[1]), fov, ease: typeof ease === 'function' ? ease : EASE[ease], up: up === 'map' ? UPZ : UP });
}

// ------------------------------------------------------------ overlays: white flashes, name labels, captions
const FLASH = [], LABELS = [];
const flash = (t, { d = 0.12, o = 0.45 } = {}) => FLASH.push([t, d, o]);   // a white flash centred on t (a cut between sets)
// recorded sound effects (CC0, bloxtown-engine/sfx/), mixed quiet under the voice by music.mjs: sound('thud', at('fell'))
const SFX = [], SOUNDS = ['wind', 'thud', 'cloth', 'whoosh', 'paper', 'coins', 'clink', 'tap', 'plate', 'poof', 'ding', 'glass_break', 'dog_pant'];
const sound = (name, t, gain = 1) => { if (!SOUNDS.includes(name)) throw new Error(`unknown sound ${name}: one of ${SOUNDS.join(', ')}`); if (!(t >= 0 && gain > 0 && gain <= 2)) throw new Error(`sound ${name}: needs a time and a gain up to 2`); SFX.push([name, +t.toFixed(3), gain]); };
// a name label (typed on), screen position as fractions of the frame; keep y between 0.12 and 0.5 (captions sit at 0.58)
const label = (text, t0, t1, { x = 0.1, y = 0.18 } = {}) => { if (/[^ -~À-ſ]/.test(text)) throw new Error(`label "${text}": plain Latin text only`); LABELS.push({ text, s: t0, e: t1, x, y }); };
// the year, big at the top of the frame (owner 2026-12-22: on screen, not only in the captions). Spoken years are found and shown by
// captions(); call year('about 2000 BC', t0, t1) only for a date the narration says another way ("four thousand years ago").
const YEARS = [];
const year = (text, t0, t1 = t0 + 3) => { if (!/\d/.test(text) || /[^ -~]/.test(text)) throw new Error(`year "${text}": digits and plain text only`); YEARS.push({ text, s: t0, e: Math.min(t1, DUR) }); };
const EMPH = new Set(), EMPHI = new Set();
// these narration words show in orange in the captions: emph('war', 'claimed') = every occurrence; emph(['pig', 5]) = the 5th only
const emph = (...ws) => ws.forEach((w) => { if (!Array.isArray(w)) { EMPH.add(norm(w)); return; } const s0 = at(w[0], w[1]); EMPHI.add(words.findIndex((x) => x.s === s0 && norm(x.w) === norm(w[0]))); });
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
    const bc = !y && b && bare(b.w) === 'bc'; if (bc) y = n2d(a.w) || h;   // "forty-eight BC" -> "48 BC"
    if (!y) { out.push(a); continue; }
    // "fifteen hundred" is a year only after in/by/since/until/year, else it is a count ("fifteen hundred men")
    const isYear = bc || bare(ws[last].w) !== 'hundred' || (i > 0 && /^(in|by|since|until|year)$/.test(bare(ws[i - 1].w)));
    const z = ws[last]; out.push({ year: isYear ? `${y}${bc ? ' BC' : y < 1000 ? ' AD' : ''}` : '', w: String(y) + z.w.replace(/^.*?([,.;:!?"')]*)$/, '$1'), s: a.s, e: z.e, line: a.line }); i = last;
  }
  return out;
}
if (joinYears([{ w: 'In' }, { w: 'fourteen' }, { w: 'fifty-three,' }, { w: 'nineteen' }, { w: 'oh' }, { w: 'five' }, { w: 'seven' }, { w: 'ninety-three.' }, { w: 'ten' }, { w: 'thousand' }, { w: 'fifteen' }, { w: 'hundred' }].map((x, i) => ({ ...x, s: i, e: i + 1 }))).map((x) => x.w).join(' ') !== 'In 1453, 1905 793. ten thousand 1500') throw new Error('joinYears self-check failed');
const yearsIn = (t) => joinYears(t.split(' ').map((w, i) => ({ w, s: i, e: i + 1 }))).map((x) => x.year).filter(Boolean).join();
if (yearsIn('in four ten, fifteen hundred men left in fifteen hundred. In forty-eight BC, by eighteen fifty-nine three hundred') !== '410 AD,1500,48 BC,1859') throw new Error('on-screen year self-check failed');
function captions() {   // 1-3 words, at most 18 characters, break after punctuation (the approved video's caption rhythm)
  for (let i = 0; i < nLines; i++) {
    let cur = []; const push = () => { if (cur.length) CHUNKS.push(cur); cur = []; };
    for (const w of joinYears(lineWords(i))) {
      if (w.year) year(w.year, w.s);
      if (cur.length && (cur.length === 3 || [...cur, w].map((x) => x.w).join(' ').length > 18)) push();
      cur.push(w); if (/[,.;:!?]["')]*$/.test(w.w) && (cur.length > 1 || /[.!?]["')]*$/.test(w.w))) push();
    }
    push();
  }
  CHUNKS = CHUNKS.map((ws, k) => { const nx = CHUNKS[k + 1], e = nx ? Math.min(nx[0].s, ws[ws.length - 1].e + 1.2) : DUR;
    return { s: ws[0].s, e, html: ws.map((w) => { const h = w.w.replace(/[&<>]/g, ''); return EMPH.has(norm(w.w)) || EMPHI.has(words.indexOf(w)) ? `<span class="em">${h}</span>` : h; }).join(' ') }; });
}
const ov = $('ov'), cap = $('cap'), lab = $('label'), yr = $('year');
function overlayAt(t) {
  let o = 0; for (const [c, d, oo] of FLASH) if (Math.abs(t - c) < d) o = Math.max(o, oo * (1 - Math.abs(t - c) / d));
  ov.style.opacity = o.toFixed(3);
  const L = LABELS.find((l) => t >= l.s && t < l.e);
  if (L) { lab.style.left = `${Math.round(L.x * 1080)}px`; lab.style.top = `${Math.round(L.y * 1920)}px`; lab.textContent = L.text; lab.style.opacity = clamp(Math.min(t - L.s, L.e - t) / 0.25, 0, 1).toFixed(3); }
  else lab.textContent = '';
  const Y = YEARS.findLast((y) => t >= y.s && t < y.e); yr.textContent = Y ? Y.text : '';
  const c = CHUNKS.find((x) => t >= x.s && t < x.e), html = c ? c.html : '';
  if (cap.innerHTML !== html) cap.innerHTML = html;
}

// ------------------------------------------------------------ render one frame
const cp = new THREE.Vector3(), ct = new THREE.Vector3();
function poseAt(t, s) {   // the world and the camera as they are at time t of shot s
  for (const f of EACH) f(t);
  const k = s.ease(clamp((t - s.t0) / (s.t1 - s.t0), 0, 1));
  cp.lerpVectors(s.c0, s.c1, k); ct.lerpVectors(s.l0, s.l1, k);
  if (camera.fov !== s.fov) { camera.fov = s.fov; camera.updateProjectionMatrix(); }
  camera.up.copy(s.up); camera.position.copy(cp); camera.lookAt(ct); camera.updateMatrixWorld();
}
// Occluders: a figure with its back to the camera, much nearer than what the camera looks at, big and near the middle of the
// frame. It is left out for that WHOLE shot, so nothing pops mid-shot. Figures facing the camera and the one looked at stay.
const wp = new THREE.Vector3(), ws = new THREE.Vector3(), np = new THREE.Vector3(), fw = new THREE.Vector3();
const blocks = (back, d, look, size, x, y) => back && d < 0.6 * look && size > 0.5 && Math.abs(x) < 0.75 && Math.abs(y) < 1.5;
// size: figure height / frame height; x, y: the chest, -1..1 (y to 1.5: a head and shoulders at the bottom edge count too)
if (!blocks(true, 1.5, 6, 1.3, 0, -1.2) || blocks(false, 1.5, 6, 1.3, 0, 0) || blocks(true, 5.8, 6, 0.7, 0, 0) || blocks(true, 1.5, 6, 1.3, 0.9, 0)) throw new Error('occluder self-check failed');
function occluders(s) {
  const out = new Set();
  for (const t of [s.t0 + 0.02, (s.t0 + s.t1) / 2, s.t1 - 0.02]) {
    poseAt(t, s); s.set.updateMatrixWorld();
    for (const g of PEOPLE) {
      let p = g; while (p.parent && p.visible) p = p.parent;
      if (p !== s.set || !p.visible) continue;
      g.getWorldScale(ws); g.getWorldPosition(wp); wp.y += 1.1 * ws.y;
      const d = wp.distanceTo(cp); np.copy(wp).project(camera); g.getWorldDirection(fw);   // fw: the way the figure faces
      const back = fw.x * (cp.x - wp.x) + fw.z * (cp.z - wp.z) < 0;
      if (np.z < 1 && blocks(back, d, cp.distanceTo(ct), 1.9 * ws.y / (2 * d * Math.tan(camera.fov * PI / 360)), np.x, np.y)) out.add(g);
    }
  }
  return [...out];
}
function renderAt(t) {
  for (const w of WATER) w.offset.set(t * 0.03, t * 0.012);
  let s = SHOTS[0]; for (const x of SHOTS) if (t >= x.t0) s = x;
  s.hide ??= occluders(s);
  poseAt(t, s);
  const was = s.hide.map((g) => g.visible); for (const g of s.hide) g.visible = false;
  renderer.render(s.set, camera);
  s.hide.forEach((g, i) => { g.visible = was[i]; });
  overlayAt(t);
}
function finish() {
  if (!SHOTS.length) throw new Error('story.js made no shots');
  SHOTS.forEach((s, i) => { s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : DUR; });
  const short = SHOTS.filter((s) => s.t1 - s.t0 < 0.5);
  if (short.length) console.warn(`shots under 0.5 s at ${short.map((s) => s.t0.toFixed(2)).join(', ')}`);
  new Set(SHOTS.map((s) => s.set)).forEach((sc) => sc.traverse((m) => { if (!m.isMesh || !m.material.isMeshLambertMaterial) return;
    m.receiveShadow = true; m.castShadow = m.geometry.type !== 'PlaneGeometry' && m.geometry.type !== 'ShapeGeometry'; }));
  captions();
  if (!YEARS.length) throw new Error("no year on screen: say the year in the narration, or call year('about 2000 BC', t0) in story.js");
  window.__timelines = { main: { seek: (t) => renderAt(t), duration: () => DUR } };
  window.__stats = { sfx: SFX, shots: SHOTS.length, captions: CHUNKS.length, years: YEARS.map((y) => y.text), mids: SHOTS.map((s) => +((s.t0 + s.t1) / 2).toFixed(2)), dur: DUR, longest: Math.max(...SHOTS.map((s) => s.t1 - s.t0)) };
  window.__stats.hidden = SHOTS.map((s, i) => [i, (s.hide = occluders(s)).length]).filter((x) => x[1]);
  renderAt(0);
}

window.LP = { THREE, DUR, words, at, lineStart, lineEnd, lineWords, nLines, PI, rnd, clamp, smooth, lin, lerp, backOut, eo, V, UP, UPZ,
  renderer, camera, ps1, lam, basic, tex, col, px, noise, T, uvs, box, plane, cyl, ball, prism, flatShape, shapeUV, inside, group, each,
  set, hills, forest, scatter, person, walk, walkPose, OUTFIT, SKIN, pig, sheep, horse, gallop, bird, cabin, house, hut, tent, fence, wall, tower, fort,
  temple, pyramid, ship, longship, row, rowboat, cannon, crate, barrel, chest, coins, table, notice, scroll, spear, sword, shield, rifle, torch,
  telescope, flag, puff, smokeColumn, fire, campfire, splash, weather, crowd, mapTable, shot, flash, sound, label, year, emph, finish };
