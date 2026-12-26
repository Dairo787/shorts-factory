// BloxTown engine (bt.js): original blocky-avatar story shorts rendered with three.js, no Roblox Studio, no Mac.
// Reproduces the TECHNIQUES measured on the reference channel (bloxtown-study/STUDY.md): classic blocky avatars with printed
// faces and clothes, a pastel suburb built from simple plastic parts, soft sun + sky-fill light, gradient skies, one shot
// per clause (median 1.2-1.3 s), hard cuts on sentence starts, slow push-ins and drifts inside shots, one-word white
// captions at 57 % height, in-world props for exposition, warm grade for memories. Nothing is copied: every character,
// face, house, texture and sound is drawn or synthesised in code here.
// Every frame is a pure function of time t: window.__timelines.main.seek(t) (render.mjs calls it frame by frame).
//
// MANUAL (story.js: `const { ... } = window.BT;`)
//  time     at('word', n=1, end=false) word start (s); lineStart(i), lineEnd(i), nLines, DUR, words. Lines count from 0.
//  people   person(id, look) -> actor. look: { skin, shirt, shirtStyle: 'hoodie'|'tee'|'cardigan'|'stripes'|'apron'|'dress',
//           shirt2 (stripe/inner colour), pants, shoes, hair: 'swoop'|'short'|'bun'|'long'|'curly'|'rim'|'cap'|'none',
//           hairColor, glasses, scale (1 = adult 5.2 studs; kids .72), prop: 'pizza'|'suitcase'|'pie'|'flashlight'|null }
//           act(actor, [{ t, do, ... }]) actions in time order, each holds until the next:
//             { t, do: 'place', at: [x, z], yaw }                        put down (yaw deg, 0 = facing +z = towards a camera at +z)
//             { t, do: 'walk'|'run', path: [[x, z], ...], speed }        walks the path (speed studs/s, walk 7, run 13);
//                                                                         footsteps are emitted as SFX on every foot contact
//             { t, do: 'idle'|'wave'|'point'|'knock'|'hug'|'sit'|'sad'|'cheer'|'shrug'|'look'|'talk'|'reach'|'stand'|'float'|'flail'|'laugh'|
//               'fall' (tilt: face first)|'tug' (pull overhead)|'reachup' (jumping, arms up)|'fly' (arms overhead)|'eat'|'hold'|'gasp', yaw, face }   lifted actors dangle their legs and bob; a contact shadow stays on the ground
//             lift: studs above the ground, rise: s to ease there from the previous action's lift (floating, jumping)
//             face: neutral smile grin laugh sad worried surprised determined sleep cry hopeful   (blinks are automatic)
//             look: [x, y, z] head turns towards that point; lookUp: deg; noBlink: true (a stone face); hair: '#rrggbb' recolours
//             the hair from that action on (a puff of colour; poof: false = none); sit: legsOut (in bed), arms 'hold'|'gasp'|'stretch'
//  sets     place(name, { origin: [x, z] }) -> set group (sets are far apart; only the shot's set is drawn)
//           street(set, { houses: [{ x, side: 1|-1, color, roof, door, id }], len, lamps: [x...], trees: [x...] })
//           house(set, x, z, side, opts) -> house {door, light, win, porch, pos}; shop(set, x, z, side, opts); room(set, opts)
//           tree(set,x,z,s) lamp(set,x,z,side) fence(set,x0,x1,z) car(set,x,z,color,yaw) box(set, mat, x,y,z, sx,sy,sz)
//  light    porchLight(house, [[t, level], ...]) level 0..1 over time (keyframes; 'flick' adds flicker); a click + hum
//           SFX on every 0->1 switch. door(house, [[t, angle], ...]) opens the door (creak SFX when it starts moving).
//           windowLight(house, [[t, level, flicker], ...]) the house's windows glow 0..1 over time.
//           move(obj, [[t, x, y, z, show], ...], ease) moves a box/sph/group (set coords) over time; before the first key it is hidden.
//  looks    presets: 'dusk' 'night' 'morning' 'golden' (sky, sun, fill, fog, window glow, stars, moon)
//  shots    shot({ t, set, look: 'night', cam: { on: actor|[x,y,z], at: 'head'|'chest'|'feet', size: 'wide'|'medium'|
//           'close'|'xclose'|'full', side: deg (0 = in front of the actor), height: studs above the target, dist, fov,
//           move: 'push'|'pull'|'drift'|'track'|'static'|'rise'|'orbit', amt }, grade: 'warm'|'cold'|null, flash: true })
//           or cam: { pos: [x,y,z], look: [x,y,z], pos2, look2 } (raw, world coords of the set). A shot runs until the next.
//           or cam: { fit: [sign, 'actor', ...], yaw, height, fov } frames all of them whole (use it whenever a sign is the point).
//  signs    sign(set, text, x, y, z, w, h, { ink, bg, size, posts, ry, draw }) a painted board. Owner rule: a sign on screen is
//           shown whole; render.mjs stops a full render if any shot cuts a sign with the frame edge (shot option allowCut: true).
//  sound    cue(t, name, { db: -9, rate: 1, dur }) = a recorded sound effect in the mix (owner rule 2026-12-24). t comes from
//           at()/word anchors or the on-screen event's time; name is a key of bloxtown-engine/sfx/sfx.json; db is the level
//           against the speaking voice (never louder than -4); rate 2 = an octave up and half as long; dur cuts it (s).
//           sfx(t, kind) and the automatic footsteps/clicks/ambiences are NOT mixed; they are kept for timing only.
//  overlays caption = one spoken word at a time (automatic from the narration). flash(t). No fade at the end (the video loops on replay).
import * as THREE from 'three';

const D = window.DATA, words = D.words, DUR = D.dur;
const W = 1080, H = 1920, PI = Math.PI, DEG = PI / 180;
const $ = (id) => document.getElementById(id);

// ------------------------------------------------------------ time
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9']/g, '').replace(/'/g, '');
function at(w, n = 1, end = false) {
  let k = 0; for (const x of words) if (norm(x.w) === norm(w) && ++k === n) return end ? x.e : x.s;
  throw new Error(`word "${w}" #${n} not in narration`);
}
const lineWords = (i) => { const ws = words.filter((x) => x.line === i); if (!ws.length) throw new Error(`line ${i} not in narration`); return ws; };
const lineStart = (i) => lineWords(i)[0].s, lineEnd = (i) => { const ws = lineWords(i); return ws[ws.length - 1].e; };
const nLines = Math.max(...words.map((w) => w.line)) + 1;

// ------------------------------------------------------------ maths
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, x) => a + (b - a) * x;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const easeIO = (x) => { x = clamp(x, 0, 1); return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
function hash(i, s = 0) { let h = Math.imul(i | 0, 374761393) ^ Math.imul(s | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const angLerp = (a, b, k) => { let d = ((b - a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; return a + d * k; };

// ------------------------------------------------------------ renderer
const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(window.devicePixelRatio || 1); renderer.setSize(W, H, false);   // render.mjs sets deviceScaleFactor 1.5: supersampled, scaled down in ffmpeg
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;   // keeps the plastic colours bright (ACES made them muddy) renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.3, 1500);

// fixed light rig (constant light count = no shader recompiles between shots)
const hemi = new THREE.HemisphereLight(0xbfd8ff, 0x5a6a3a, 1.0); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2.0);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.04; sun.shadow.radius = 2.5;
scene.add(sun); scene.add(sun.target);
const pts = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xffc27a, 0, 18, 1.6); scene.add(l); return l; });

// ------------------------------------------------------------ sky dome (gradient + sun/moon disc + stars)
const skyU = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, bot: { value: new THREE.Color() },
  sunDir: { value: V(0, 1, 0) }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0.03 }, stars: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 24), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: `varying vec3 vD; uniform vec3 top, mid, bot, sunCol, sunDir; uniform float sunSize, stars;
    float h(vec3 p){ p = fract(p*0.3183099+.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
    void main(){ float y = vD.y; vec3 c = y > 0. ? mix(mid, top, pow(clamp(y/0.55,0.,1.),0.7)) : mix(mid, bot, clamp(-y*6.,0.,1.));
      float d = distance(vD, normalize(sunDir)); c += sunCol * (smoothstep(sunSize, sunSize*0.85, d) + 0.35*exp(-d*9.)*step(0.,sunDir.y+0.05));
      if (stars > 0. && y > 0.05) { vec3 q = floor(vD*420.); float s = h(q); c += stars * vec3(1.) * step(0.9985, s) * smoothstep(0.05,0.3,y) * (0.6+0.4*h(q+3.)); }
      gl_FragColor = vec4(c, 1.); }` }));
sky.renderOrder = -1; scene.add(sky);

const LOOKS = {
  dusk: { top: '#28408a', mid: '#f4a07a', bot: '#3a3550', sun: [-.6, .08, -.8], sunCol: '#ffb37a', sunI: 1.6, sunLight: '#ffb98a', hemiSky: '#a9b6ff', hemiGround: '#5b4a52', hemiI: 1.15, fog: '#c99a9e', fogD: [80, 420], stars: 0, win: 0.85, lamp: 0.9, exposure: 1.0, moon: false },
  night: { top: '#0c1a44', mid: '#2a4a90', bot: '#14204a', sun: [.5, .55, -.6], sunCol: '#dfe8ff', sunI: 1.1, sunLight: '#9fb6ff', hemiSky: '#6f8fe0', hemiGround: '#2a3352', hemiI: 1.7, fog: '#1d2f60', fogD: [70, 360], stars: 1, win: 1.0, lamp: 1.0, exposure: 1.3, moon: true },
  morning: { top: '#4f93e6', mid: '#cfe6ff', bot: '#9fb4c8', sun: [.7, .32, .5], sunCol: '#fff1d0', sunI: 2.6, sunLight: '#fff0d8', hemiSky: '#cfe4ff', hemiGround: '#8f9a6a', hemiI: 1.8, fog: '#cfe2f5', fogD: [120, 600], stars: 0, win: 0.15, lamp: 0.3, exposure: 1.0, moon: false },
  day: { top: '#2f7fe0', mid: '#a9d4ff', bot: '#a9c2d6', sun: [.45, .85, .5], sunCol: '#fff6e0', sunI: 3.0, sunLight: '#fff8ec', hemiSky: '#d8e9ff', hemiGround: '#a3a37a', hemiI: 2.0, fog: '#cfe4f7', fogD: [150, 700], stars: 0, win: 0.1, lamp: 0.2, exposure: 1.0, moon: false },
  sunset: { top: '#4f86d8', mid: '#ffd2a0', bot: '#b0a090', sun: [-.5, .35, .7], sunCol: '#ffd9a0', sunI: 2.8, sunLight: '#ffe2bf', hemiSky: '#e8e4ff', hemiGround: '#9a8a68', hemiI: 1.9, fog: '#f2dcc0', fogD: [130, 600], stars: 0, win: 0.35, lamp: 0.4, exposure: 1.0, moon: false },
  golden: { top: '#7fb0e8', mid: '#ffd9a0', bot: '#a08a70', sun: [-.5, .3, .7], sunCol: '#ffd08a', sunI: 2.8, sunLight: '#ffcf8f', hemiSky: '#ffe2b8', hemiGround: '#7a6a40', hemiI: 1.2, fog: '#f0d2a0', fogD: [100, 500], stars: 0, win: 0.2, lamp: 0.3, exposure: 1.05, moon: false },
  interior: { top: '#0a1433', mid: '#1f3a78', bot: '#0d1630', sun: [.5, .55, -.6], sunCol: '#dfe8ff', sunI: 0.0, sunLight: '#9fb6ff', hemiSky: '#ffe0b8', hemiGround: '#6a4a30', hemiI: 0.9, fog: '#18264f', fogD: [60, 340], stars: 1, win: 1.0, lamp: 1.0, exposure: 1.0, moon: true },
};
scene.fog = new THREE.Fog(0xffffff, 80, 400);
const winMats = [], lampMats = [];   // emissive materials scaled by the look
function applyLook(name) {
  const L = LOOKS[name]; if (!L) throw new Error('unknown look ' + name);
  skyU.top.value.set(L.top); skyU.mid.value.set(L.mid); skyU.bot.value.set(L.bot);
  const sd = V(...L.sun).normalize(); skyU.sunDir.value.copy(L.moon ? V(-.35, .45, -.82).normalize() : sd);
  skyU.sunCol.value.set(L.moon ? '#e8eeff' : L.sunCol); skyU.sunSize.value = L.moon ? 0.022 : 0.035; skyU.stars.value = L.stars;
  sun.color.set(L.sunLight); sun.intensity = L.sunI; hemi.color.set(L.hemiSky); hemi.groundColor.set(L.hemiGround); hemi.intensity = L.hemiI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogD[0]; scene.fog.far = L.fogD[1];
  renderer.toneMappingExposure = L.exposure;
  for (const m of winMats) m.emissiveIntensity = L.win * (m.userData.k ?? 1);
  for (const m of lampMats) m.emissiveIntensity = L.lamp * (m.userData.k ?? 1);
  return L;
}

// ------------------------------------------------------------ textures drawn in code
function canvasTex(w, h, draw, opt = {}) {
  const k = opt.scale ?? 1, c = document.createElement('canvas'); c.width = w * k; c.height = h * k; const g = c.getContext('2d'); g.scale(k, k); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (opt.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...opt.repeat); }
  return t;
}
const shade = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };
const matCache = new Map();
function plastic(color, o = {}) {
  const key = color + JSON.stringify(o); if (!o.map && matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.62, metalness: 0, ...(o.map ? { map: o.map } : {}),
    ...(o.emissive ? { emissive: o.emissive, emissiveIntensity: o.ei ?? 1 } : {}), ...(o.transparent ? { transparent: true, opacity: o.opacity } : {}) });
  if (!o.map) matCache.set(key, m); return m;
}
const noiseTex = (base, k = 10, scale = [1, 1], lines = 0) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { const v = (hash(i, k) - .5) * .12; g.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,0,0,${-v})`; g.fillRect(hash(i, k + 1) * w, hash(i, k + 2) * h, 3, 3); }
  if (lines) { g.fillStyle = 'rgba(0,0,0,.13)'; for (let y = 0; y < h; y += h / lines) g.fillRect(0, y, w, 3); g.fillStyle = 'rgba(255,255,255,.10)'; for (let y = 4; y < h; y += h / lines) g.fillRect(0, y, w, 2); }
}, { repeat: scale });
const TEX = {};
const grassMat = () => TEX.grass ??= plastic('#64a844', { map: noiseTex('#ffffff', 3, [40, 40]), rough: .9 });
const roadMat = () => TEX.road ??= plastic('#3b3d44', { map: noiseTex('#ffffff', 5, [30, 30]), rough: .85 });
const walkMat = () => TEX.walk ??= plastic('#b9b6ae', { map: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 0, w, 4); g.fillRect(0, 0, 4, h); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${hash(i, 9) * .06})`; g.fillRect(hash(i, 7) * w, hash(i, 8) * h, 3, 3); } }, { repeat: [1, 1] }), rough: .9 });

// ------------------------------------------------------------ primitives
const shadowy = (m, cast = true, recv = true) => { m.castShadow = cast; m.receiveShadow = recv; return m; };
function box(parent, mat, x, y, z, sx, sy, sz, o = {}) {
  const geo = new THREE.BoxGeometry(sx, sy, sz);
  if (o.uvWorld) { const uv = geo.attributes.uv; const n = geo.attributes.normal; for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); const u = uv.getX(i), v = uv.getY(i); const [a, b] = ax > .5 ? [sz, sy] : ay > .5 ? [sx, sz] : [sx, sy]; uv.setXY(i, u * a / o.uvWorld, v * b / o.uvWorld); } }
  const m = shadowy(new THREE.Mesh(geo, mat), o.cast ?? true, o.recv ?? true); m.position.set(x, y, z); if (o.ry) m.rotation.y = o.ry; parent.add(m); return m;
}
function cyl(parent, mat, x, y, z, r, h, o = {}) { const m = shadowy(new THREE.Mesh(new THREE.CylinderGeometry(o.r2 ?? r, r, h, o.seg ?? 16), mat), o.cast ?? true); m.position.set(x, y, z); parent.add(m); return m; }
function sph(parent, mat, x, y, z, r, o = {}) { const m = shadowy(new THREE.Mesh(new THREE.SphereGeometry(r, o.seg ?? 18, Math.round((o.seg ?? 18) * .7)), mat), o.cast ?? true); m.position.set(x, y, z); if (o.s) m.scale.set(...o.s); parent.add(m); return m; }
const glowTex = canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
function glow(parent, x, y, z, size, color = '#ffd08a') {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  s.position.set(x, y, z); s.scale.set(size, size, 1); parent.add(s); return s;
}
function pool(parent, x, y, z, r, color = '#ffcf8a', rot = [-PI / 2, 0, 0]) {   // additive light pool decal (fake lighting, cheap)
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshBasicMaterial({ map: glowTex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.position.set(x, y, z); m.rotation.set(...rot); parent.add(m); return m;
}

// ------------------------------------------------------------ sets
const sets = {};
function place(name, o = {}) {
  const g = new THREE.Group(); g.name = name; const [ox, oz] = o.origin || [Object.keys(sets).length * 600, 0];
  g.position.set(ox, 0, oz); scene.add(g); g.visible = false; sets[name] = g; g.userData = { ox, oz, houses: {}, floors: [] };
  if (o.ground !== false) { const gr = box(g, grassMat(), 0, -0.5, 0, 500, 1, 500, { cast: false }); gr.userData.ground = true; }
  return g;
}
const SET = (s) => typeof s === 'string' ? sets[s] : s;

const HOUSE_COLORS = ['#f3d98b', '#c9b6e4', '#f2b8b0', '#a9d3e8', '#bfe0b2', '#f6efe0', '#e8c49a'];
function house(setName, x, z, side = 1, o = {}) {
  // a two-storey clapboard house facing the street; side 1 = north of the road (front faces -z), -1 = south (faces +z)
  const set = SET(setName), g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = side === 1 ? PI : 0; set.add(g);
  const color = o.color || HOUSE_COLORS[Math.floor(hash(x * 7 + z, 4) * HOUSE_COLORS.length)];
  const wall = plastic(color, { map: noiseTex('#ffffff', 21, [1, 1], 18), rough: .7 });
  const v2 = (o.look ?? window.DATA.houses) === 2;   // the new look (owner 2026-12-25), off until approved: BT_HOUSES=2 or { look: 2 }
  const vary = (list, k) => list[Math.floor(hash(x * 7 + z, k) * list.length)];
  if (v2) o = { ...o, roof: o.roof || vary(['#4b4f5c', '#8a3b32', '#3f5d4a', '#5a4636', '#35506e'], 71), door: o.door || vary(['#9b2f2a', '#2f5f8f', '#2f5a3a', '#7a4a2a', '#6a3fa8'], 72), shutter: o.shutter || vary(['#3c4f7a', '#2f5a3a', '#7a3f3a', '#4b4f5c'], 73) };
  const trim = plastic('#f7f4ee'), roofM = plastic(o.roof || '#4b4f5c', { rough: .8 }), doorM = plastic(o.door || '#9b2f2a');
  const Wd = o.w || 14, Dp = 11, Hh = 12;
  if (!v2) {
  box(g, wall, 0, Hh / 2, -Dp / 2, Wd, Hh, Dp);
  // roof: two slabs + gables
  const rise = 4.2, half = Dp / 2 + .9, len = Math.hypot(half, rise), ang = Math.atan2(rise, half);
  for (const s of [1, -1]) { const r = box(g, roofM, 0, Hh + rise / 2, -Dp / 2 + s * half / 2, Wd + 1.4, .5, len); r.rotation.x = s * ang; }  // each slab slopes down away from the ridge
  const gab = new THREE.Shape([new THREE.Vector2(-Dp / 2, 0), new THREE.Vector2(Dp / 2, 0), new THREE.Vector2(0, rise)].map((p) => p));
  for (const s of [1, -1]) { const m = shadowy(new THREE.Mesh(new THREE.ShapeGeometry(gab), wall)); m.position.set(s * Wd / 2 * .999, Hh, -Dp / 2); m.rotation.y = s * PI / 2; g.add(m); }
  if (o.chimney !== false) box(g, plastic('#a5523c', { map: noiseTex('#ffffff', 31, [1, 2], 10) }), Wd * .3, Hh + rise + .5, -Dp / 2 - 1.5, 1.6, 4, 1.6);
  } // end of the old shell's walls and roof
  // windows (front: 2 upstairs, 1 downstairs + door)
  const winM = plastic('#2c3346', { emissive: '#ffcf7e', ei: 1, rough: .3 }).clone(); winM.userData.k = o.dark ? 0 : (o.winK ?? 1); winMats.push(winM);
  const win = [];
  if (!v2) {
  const shutM = plastic(o.shutter || '#3c4f7a');
  const addWin = (wx, wy) => {
    box(g, trim, wx, wy, .05, 2.8, 3.4, .3); const p = box(g, winM, wx, wy, .22, 2.3, 2.9, .1, { cast: false }); win.push(p);
    box(g, trim, wx, wy, .3, .18, 2.9, .06, { cast: false }); box(g, trim, wx, wy, .3, 2.3, .18, .06, { cast: false });
    box(g, shutM, wx - 1.9, wy, .15, .9, 3.2, .2); box(g, shutM, wx + 1.9, wy, .15, .9, 3.2, .2);
  };
  addWin(-3.6, 8.8); addWin(3.6, 8.8); addWin(-3.6, 3.4);
  box(g, trim, 2.6, 3.3, .05, 3.2, 6.6, .35);
  // porch: floor, steps, two posts, small roof
  const deck = plastic('#cfc6b8', { map: noiseTex('#ffffff', 41, [3, 1], 0) });
  box(g, deck, 1.5, .25, 2.4, 9, .5, 4.6); box(g, deck, 2.6, .12, 5.2, 3.4, .25, 1.2);
  for (const px of [-2.6, 5.6]) box(g, trim, px, 3.4, 4.4, .45, 6.4, .45);
  box(g, roofM, 1.5, 6.75, 2.6, 9.8, .35, 5.2);
  }
  // door (pivots on its hinge)
  const hinge = new THREE.Group(); hinge.position.set(1.3, 0.25, .25); g.add(hinge);
  box(hinge, doorM, 1.3, 3.0, 0, 2.6, 6.0, .25); box(hinge, plastic('#d9b24a', { rough: .3 }), 2.3, 3.0, .2, .25, .25, .25);
  box(hinge, plastic(shade(o.door || '#9b2f2a', .8)), 1.3, 4.4, .14, 1.8, 1.6, .05, { cast: false }); box(hinge, plastic(shade(o.door || '#9b2f2a', .8)), 1.3, 1.8, .14, 1.8, 2.0, .05, { cast: false });
  const inside = box(g, plastic('#3a2a20', { emissive: '#ffb066', ei: 0 }), 2.6, 3.2, .08, 2.6, 6.2, .05, { cast: false }); inside.material = inside.material.clone(); // lit hallway seen when open
  if (v2) houseShell2(g, { o, x, z, Wd, Dp, Hh, wall, trim, winM, win, hinge });
  // porch light: bulb + glow + pools (driven by porchLight())
  const bulbM = plastic('#fff3d8', { emissive: '#ffd27a', ei: 0, rough: .2 }).clone();   // own material: each porch light switches alone
  box(g, plastic('#1d1d22'), .4, 5.0, .25, .5, .7, .35);
  const bulb = sph(g, bulbM, .4, 5.0, .55, .28, { cast: false });
  const halo = glow(g, .4, 5.0, .7, 3.2, '#ffd27a'); halo.material.opacity = 0;
  const poolF = pool(g, 1.2, .52, 2.4, 4.2); poolF.material.opacity = 0;
  const poolW = pool(g, .4, 4.2, .32, 3.4, '#ffcf8a', [0, 0, 0]); poolW.material.opacity = 0;
  // path to the sidewalk, lawn mailbox
  box(g, walkMat(), 2.6, .07, 9.2, 2.6, .1, 7.6, { cast: false });   // top .12
  if (o.mailbox !== false) { box(g, plastic('#6b4a2a'), -4.5, 1.3, 11.5, .25, 2.6, .25); box(g, plastic(o.mailColor || '#3d5f8f'), -4.5, 2.8, 11.5, .8, .7, 1.4); }
  const toSet = (lx, lz) => side === 1 ? [x - lx, z - lz] : [x + lx, z + lz];
  const rect = (lx0, lx1, lz0, lz1, y) => { const a = toSet(lx0, lz0), b = toSet(lx1, lz1); set.userData.floors.push({ x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), z0: Math.min(a[1], b[1]), z1: Math.max(a[1], b[1]), y }); };
  rect(-3, 6, .1, 4.7, .5); rect(.9, 4.3, 4.7, 5.8, .25);
  const h = { g, set, x, z, side, win, winM, toSet, door: hinge, inside, bulb, bulbM, halo, poolF, poolW, id: o.id,
    front: (d = 12) => { const p = V(2.6, 0, d).applyMatrix4(g.matrixWorld.clone()); return p; } };
  if (o.id) set.userData.houses[o.id] = h;
  return h;
}

// ------------------------------------------------------------ new house look (2): same footprint, windows, door and porch
// as the old one (stories keep their positions); adds foundation, overhanging shingled roof with trim, framed windows with
// sills and side windows, porch posts and railing, dormer, garden. Static parts are merged per material (few draw calls).
function mergeStatic(group) {
  const by = new Map();
  for (const m of [...group.children]) {
    m.updateMatrix(); const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); geo.applyMatrix4(m.matrix);
    const key = m.material.uuid + m.castShadow; const e = by.get(key) || { mat: m.material, cast: m.castShadow, geos: [] };
    e.geos.push(geo); by.set(key, e); group.remove(m);
  }
  for (const e of by.values()) {
    const geo = new THREE.BufferGeometry();
    for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2]]) {
      const all = new Float32Array(e.geos.reduce((n, g) => n + g.attributes[name].array.length, 0)); let i = 0;
      for (const g of e.geos) { all.set(g.attributes[name].array, i); i += g.attributes[name].array.length; }
      geo.setAttribute(name, new THREE.BufferAttribute(all, size));
    }
    group.add(shadowy(new THREE.Mesh(geo, e.mat), e.cast, true));
  }
}
const shingleMats = new Map();
const shingles = (color) => shingleMats.get(color) || shingleMats.set(color, plastic(color, { rough: .85, map: canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 4; r++) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, r * 32 + 27, w, 5); for (let c = 0; c < 5; c++) g.fillRect(c * 32 + (r % 2) * 16, r * 32, 3, 29); }
}, { repeat: [5, 3] }) })).get(color);
function houseShell2(g, { o, x, z, Wd, Dp, Hh, wall, trim, winM, win, hinge }) {
  const s = new THREE.Group(); g.add(s);
  const h01 = (k) => hash(x * 7 + z, k);
  const roof = shingles(o.roof), dark = plastic(shade(o.roof, .7), { rough: .8 });
  const stone = plastic('#8d877f', { map: noiseTex('#ffffff', 81, [3, 1], 7), rough: .9 });
  const brick = plastic('#a5523c', { map: noiseTex('#ffffff', 31, [1, 2], 10) });
  const shut = plastic(o.shutter), slat = plastic(shade(o.shutter, .7)), wood = plastic('#8a5a34'), cloth = plastic('#f1e3c8', { rough: .95 });
  const flat = { cast: false };
  // a flat face seen from one side only: story cameras sometimes sit inside a wall, and must still see out
  const face = (mat, x, y, z, w, h, rx = 0, ry = 0) => { const m = shadowy(new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat), false, true); m.position.set(x, y, z); m.rotation.set(rx, ry, 0, 'YXZ'); s.add(m); };
  box(s, wall, 0, Hh / 2, -Dp / 2, Wd, Hh, Dp);
  box(s, stone, 0, .5, -Dp / 2, Wd + .6, 1.0, Dp + .12);
  for (const sx of [1, -1]) { for (const cz of [-.1, -Dp + .1]) box(s, trim, sx * (Wd / 2 - .1), Hh / 2 + .5, cz, .4, Hh - 1, .4); face(trim, sx * (Wd / 2 + .03), 6.4, -Dp / 2, Dp, .35, 0, sx * PI / 2); }
  box(s, trim, 0, 6.4, .02, Wd + .2, .35, .16, flat);
  for (const cz of [.03, -Dp - .03]) box(s, trim, 0, 11.6, cz, Wd + .2, .5, .2, flat);
  // roof: two slopes from the ridge down past the walls, trim along the eaves and gable edges, ridge cap
  const rise = 4.2, ov = 1.2, run = Dp / 2 + ov, slope = rise / (Dp / 2), ang = Math.atan(slope), len = run / Math.cos(ang), T = .45;
  const eaveY = Hh - ov * slope, midY = (Hh + rise + eaveY) / 2;
  for (const d of [1, -1]) {
    const cz = -Dp / 2 + d * run / 2;
    box(s, roof, 0, midY + Math.cos(ang) * T / 2, cz + d * Math.sin(ang) * T / 2, Wd + 1.6, T, len).rotation.x = d * ang;
    face(dark, 0, midY - .02, cz, Wd + 1.6, len, PI / 2 + d * ang);   // soffit: no shingles seen from below
    box(s, trim, 0, eaveY + .1, -Dp / 2 + d * (run + .16), Wd + 1.7, .34, .18);
    for (const sx of [1, -1]) box(s, trim, sx * (Wd / 2 + .84), midY + .1, cz, .2, .4, len).rotation.x = d * ang;
  }
  box(s, dark, 0, Hh + rise + .4, -Dp / 2, Wd + 1.8, .34, .9);
  const gab = new THREE.Shape([new THREE.Vector2(-Dp / 2, 0), new THREE.Vector2(Dp / 2, 0), new THREE.Vector2(0, rise)]);
  for (const sx of [1, -1]) {
    const m = shadowy(new THREE.Mesh(new THREE.ShapeGeometry(gab), wall)); m.position.set(sx * Wd / 2 * .999, Hh, -Dp / 2); m.rotation.y = sx * PI / 2; s.add(m);
    const ry = sx * PI / 2, fx = sx * Wd / 2;
    face(trim, fx + sx * .08, Hh + 1.5, -Dp / 2, 1.9, 1.9, 0, ry); face(winM, fx + sx * .11, Hh + 1.5, -Dp / 2, 1.45, 1.45, 0, ry); face(trim, fx + sx * .14, Hh + 1.5, -Dp / 2, .14, 1.45, 0, ry);
  }
  // chimney with cap and pot; a dormer on some houses, on the other side of the roof
  const side = h01(74) < .5 ? 1 : -1, cx = side * Wd * .3, cz = -Dp / 2 - 1.5;
  if (o.chimney !== false) { box(s, brick, cx, Hh + rise + .5, cz, 1.6, 4, 1.6); box(s, stone, cx, Hh + rise + 2.62, cz, 2.0, .3, 2.0); cyl(s, dark, cx, Hh + rise + 3.05, cz, .36, .6, { seg: 10 }); }
  if (o.dormer ?? h01(75) < .5) {
    const dx = -side * 3.2;
    box(s, wall, dx, 14.1, -2.75, 3.0, 2.2, 2.3);
    const tri = new THREE.Shape([new THREE.Vector2(-1.5, 0), new THREE.Vector2(1.5, 0), new THREE.Vector2(0, .67)]);
    const m = shadowy(new THREE.Mesh(new THREE.ShapeGeometry(tri), wall)); m.position.set(dx, 15.2, -1.6); s.add(m);
    for (const d of [1, -1]) box(s, roof, dx + d * .9, 15.62, -2.7, 2.05, .28, 2.9).rotation.z = -d * Math.atan(.444);
    box(s, trim, dx, 14.35, -1.56, 1.9, 1.6, .14, flat); box(s, winM, dx, 14.35, -1.47, 1.5, 1.2, .08, flat);
    box(s, trim, dx, 14.35, -1.41, .12, 1.2, .04, flat); box(s, trim, dx, 13.45, -1.4, 2.2, .2, .4, flat);
  }
  // front windows (same places as the old look): frame, curtains, sill, hood; shutters with slats; a flower box downstairs
  const flowers = ['#e0453a', '#f2c230', '#f47fb0', '#f4f1ea', '#8a6ad0'];
  const bloom = (fx, fy, fz, k, r = .2) => sph(s, plastic(flowers[Math.floor(h01(k) * flowers.length)]), fx, fy, fz, r, { seg: 7, cast: false });
  const front = (wx, wy, shutters = true, flowerBox = false) => {
    box(s, trim, wx, wy, .05, 2.8, 3.4, .3, flat); win.push(box(g, winM, wx, wy, .22, 2.3, 2.9, .1, flat));   // not merged: stories frame cameras on h.win[0..2]
    for (const d of [1, -1]) box(s, cloth, wx + d * .9, wy, .285, .42, 2.8, .02, flat);
    box(s, trim, wx, wy, .31, .16, 2.9, .06, flat); box(s, trim, wx, wy, .31, 2.3, .16, .06, flat);
    box(s, trim, wx, wy - 1.8, .25, 3.3, .24, .5);
    if (wy > 6) { box(s, trim, wx, wy + 1.85, .26, 3.2, .3, .5); box(s, roof, wx, wy + 2.08, .3, 3.3, .16, .62); }
    if (shutters) for (const d of [1, -1]) { box(s, shut, wx + d * 1.9, wy, .15, .9, 3.2, .2); for (let i = 0; i < 5; i++) box(s, slat, wx + d * 1.9, wy - 1.2 + i * .6, .27, .66, .14, .05, flat); }
    if (flowerBox) { box(s, wood, wx, wy - 2.2, .45, 2.7, .46, .55); for (let i = 0; i < 6; i++) { sph(s, plastic('#3f8a3a'), wx - 1.1 + i * .44, wy - 1.9, .45, .24, { seg: 7, cast: false }); bloom(wx - 1.1 + i * .44, wy - 1.7, .55, 90 + i, .15); } }
  };
  front(-3.6, 8.8); front(3.6, 8.8); front(-3.6, 3.4, true, h01(76) < .7);
  if (Wd >= 17) { front(-7.4, 8.8, false); front(7.4, 8.8, false); front(-7.4, 3.4, false, true); front(7.4, 3.4, false, true); }
  // side windows, both floors
  for (const sx of [1, -1]) for (const wz of [-3, -8]) for (const wy of [3.4, 8.8]) {
    const fx = sx * Wd / 2, ry = sx * PI / 2;
    face(trim, fx + sx * .08, wy, wz, 2.3, 2.8, 0, ry); face(winM, fx + sx * .11, wy, wz, 1.8, 2.3, 0, ry);
    face(trim, fx + sx * .14, wy, wz, .14, 2.3, 0, ry); face(trim, fx + sx * .14, wy, wz, 1.8, .14, 0, ry); face(trim, fx + sx * .14, wy - 1.5, wz, 2.7, .26, 0, ry);
  }
  // door surround, glass in the door, doormat
  box(s, trim, 2.6, 3.3, .05, 3.2, 6.6, .35, flat);
  box(hinge, winM, 1.3, 5.55, .15, 1.5, .55, .06, flat);
  box(s, plastic('#6e4a2e', { rough: 1 }), 2.6, .54, 1.0, 2.4, .08, 1.1, flat);
  // porch: plank floor, step, posts with base and cap, roof with trim, railing either side of the step
  const deck = plastic('#cfc6b8', { map: noiseTex('#ffffff', 41, [1, 1], 9) });
  box(s, deck, 1.5, .25, 2.4, 9, .5, 4.6); box(s, stone, 2.6, .12, 5.2, 3.4, .25, 1.2); box(s, trim, 1.5, .44, 4.72, 9.1, .14, .1, flat);
  for (const px of [-2.6, 5.6]) { box(s, trim, px, 3.4, 4.4, .45, 6.4, .45); box(s, trim, px, .7, 4.4, .75, .45, .75); box(s, trim, px, 6.35, 4.4, .75, .3, .75); }
  box(s, roof, 1.5, 6.75, 2.6, 9.8, .35, 5.2); face(dark, 1.5, 6.56, 2.6, 9.8, 5.2, PI / 2); box(s, trim, 1.5, 6.66, 5.24, 10, .34, .14, flat); for (const px of [-3.42, 6.42]) box(s, trim, px, 6.66, 2.6, .14, .34, 5.2, flat);
  if (o.railing ?? h01(77) < .75) {
    for (const [x0, x1] of [[-2.4, .7], [4.5, 5.4]]) { box(s, trim, (x0 + x1) / 2, 1.85, 4.4, x1 - x0, .18, .22); for (let px = x0 + .25; px < x1; px += .55) box(s, trim, px, 1.15, 4.4, .13, 1.35, .13, flat); }
    for (const px of [-2.6, 5.6]) { box(s, trim, px, 1.85, 2.3, .22, .18, 4.0); for (let pz = .6; pz < 4.1; pz += .55) box(s, trim, px, 1.15, pz, .13, 1.35, .13, flat); }
  }
  // garden along the front wall, clear of the porch (x -3..6)
  const leaf = [plastic('#4f9a3a', { rough: .85 }), plastic('#3f8a3a', { rough: .85 })], soil = plastic('#6a4a30', { rough: 1 });
  for (const [x0, x1] of [[-Wd / 2 - .2, -3.3], [6.2, Wd / 2 + .2]]) {
    if (x1 - x0 < .7) continue;
    box(s, soil, (x0 + x1) / 2, .07, .85, x1 - x0, .14, 1.5, flat); box(s, stone, (x0 + x1) / 2, .14, 1.66, x1 - x0, .28, .16, flat);
    for (let bx = x0 + .5, i = 0; bx < x1 - .2; bx += 1.15, i++) {
      const r = .55 + h01(100 + i) * .3; sph(s, leaf[i % 2], bx, r * .75, .8, r, { seg: 9 });
      for (let k = 0; k < 3; k++) bloom(bx - .35 + k * .35, r * 1.35 + h01(120 + i * 3 + k) * .2, 1.05 + h01(140 + k) * .25, 160 + i * 3 + k, .13);
    }
  }
  if (o.mailbox !== false) box(g, plastic('#d8262a'), -4.05, 3.15, 11.2, .08, .7, .3);
  mergeStatic(s);
}

function shop(setName, x, z, side = 1, o = {}) {
  // a one-storey corner shop with a big lit window, a striped awning and a painted sign (in-world exposition, as on the reference)
  const set = SET(setName), g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = side === 1 ? PI : 0; set.add(g);
  const Wd = o.w || 18, Dp = 12, Hh = 10;
  box(g, plastic(o.color || '#c9553f', { map: noiseTex('#ffffff', 61, [2, 2], 0), rough: .8 }), 0, Hh / 2, -Dp / 2, Wd, Hh, Dp);
  box(g, plastic('#f7f4ee'), 0, Hh + .3, -Dp / 2, Wd + .6, .6, Dp + .6);
  const winM = plastic('#3a2a20', { emissive: '#ffd59a', ei: 1.3, rough: .3 }).clone(); winM.userData.k = 1.3; winMats.push(winM);
  box(g, winM, -2.5, 3.6, .1, 9, 4.6, .2, { cast: false }); box(g, plastic('#f7f4ee'), -2.5, 1.1, .25, 9.6, .5, .5);
  const doorM = plastic('#2c3346', { emissive: '#ffd59a', ei: 1, rough: .3 }).clone(); doorM.userData.k = .9; winMats.push(doorM);
  box(g, doorM, 5.6, 3.3, .1, 3, 6.2, .2, { cast: false });
  const aw = canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f7f4ee' : (o.awning || '#2f8a4a'); c.fillRect(i * w / 8, 0, w / 8, h); } });
  const a = box(g, plastic('#ffffff', { map: aw }), 0, 7.2, 1.4, Wd, .3, 3.2); a.rotation.x = .35;
  const signM = plastic('#ffffff', { map: canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#fff6e0'; c.fillRect(0, 0, w, h); fitText(c, [o.sign || 'PIZZA'], w - 50, h - 20, 92); c.fillStyle = '#b8322a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.sign || 'PIZZA', w / 2, h / 2 + 6); }), emissive: '#ffffff', ei: .6 }).clone();
  signM.emissiveMap = signM.map; signM.userData.k = .8; winMats.push(signM);
  box(g, signM, 0, 8.9, .35, o.bannerW || 10, 2.5 * (o.bannerW || 10) / 10, .3, { cast: false }).userData.sign = o.sign || 'PIZZA';   // shop banners count as signs (shown whole)
  glow(g, -2.5, 3.6, 1.2, 12, '#ffcf8a'); pool(g, -1, .17, 4, 8, '#ffcf8a');
  box(g, walkMat(), 0, .07, 4.5, Wd, .1, 9, { cast: false });
  return { g, set, x, z, side };
}
function tree(setName, x, z, s = 1, o = {}) {
  const set = SET(setName), g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); set.add(g);
  cyl(g, plastic('#6e4a2e', { rough: .9 }), 0, 2.5, 0, .45, 5, { r2: .35, seg: 8 });
  const leaf = plastic(o.color || ['#4f9a3a', '#5aa846', '#3f8a3a'][Math.floor(hash(x * 3 + z, 6) * 3)], { rough: .85 });
  for (const [dx, dy, dz, r] of [[0, 6.5, 0, 2.6], [1.6, 5.6, .4, 1.9], [-1.5, 5.7, -.3, 2.0], [.3, 7.9, -.2, 1.8], [-.4, 5.4, 1.4, 1.7]]) sph(g, leaf, dx, dy, dz, r, { seg: 14 });
  return g;
}
function lamp(setName, x, z, side = 1) {
  const set = SET(setName), g = new THREE.Group(); g.position.set(x, 0, z); set.add(g);
  const pole = plastic('#2d3038', { rough: .5 });
  cyl(g, pole, 0, 5, 0, .18, 10, { seg: 8 }); box(g, pole, 0, 10, side * -.9, .25, .25, 2);
  const m = plastic('#fff6dc', { emissive: '#ffe0a0', ei: 1 }); m.userData.k = 1.2; lampMats.push(m);
  box(g, m, 0, 9.7, side * -1.8, .9, .35, .9, { cast: false });
  const halo = glow(g, 0, 9.5, side * -1.8, 4, '#ffdca0'); halo.userData.lamp = true;
  const p = pool(g, 0, .45, side * -1.8, 5.5, '#ffd9a0');   // on the sidewalk (top .4) p.userData.lamp = true;
  set.userData.lamps = (set.userData.lamps || []).concat([{ halo, pool: p }]);
  return g;
}
function fence(setName, x0, x1, z) {
  const set = SET(setName), m = plastic('#f4f1ea');
  box(set, m, (x0 + x1) / 2, 1.3, z, x1 - x0, .3, .2); box(set, m, (x0 + x1) / 2, .6, z, x1 - x0, .3, .2);
  for (let x = x0; x <= x1; x += .9) box(set, m, x, 1.0, z, .45, 2.0, .15, { cast: false });
}
function car(setName, x, z, color = '#c0392b', yaw = 0) {
  const set = SET(setName), g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw * DEG; set.add(g);
  const body = plastic(color, { rough: .35 }), glass = plastic('#2a3446', { rough: .15 }), tyre = plastic('#1b1b1f', { rough: .9 });
  box(g, body, 0, 1.4, 0, 4.2, 1.5, 9); box(g, body, 0, 2.7, -.6, 3.8, 1.3, 5); box(g, glass, 0, 2.75, -.6, 3.9, 1.0, 4.6);
  for (const [a, b] of [[-2.1, 2.8], [2.1, 2.8], [-2.1, -2.8], [2.1, -2.8]]) { const w = cyl(g, tyre, a, .9, b, .9, .6, { seg: 14 }); w.rotation.z = PI / 2; }
  return g;
}
function room(setName, o = {}) {
  // an interior: floor, three walls, a front wall with a window (looking out to the night), skirting, a rug, a lamp
  const set = SET(setName), w = o.w || 22, d = o.d || 18, h = o.h || 11;
  for (const c of set.children) if (c.userData.ground) c.visible = false;   // no grass under the floor (both tops were y 0: they flickered)
  const wallM = plastic(o.wall || '#e9d8c0', { map: noiseTex('#ffffff', 51, [1, 1], 0), rough: .85 }), floorM = plastic(o.floor || '#9a6b45', { map: noiseTex('#ffffff', 52, [1, 1], 14), rough: .7 });
  box(set, floorM, 0, -.25, 0, w, .5, d, { cast: false }); box(set, plastic('#f2eee6'), 0, h + .25, 0, w, .5, d, { cast: false });
  box(set, wallM, 0, h / 2, d / 2, w, h, .5); box(set, wallM, -w / 2, h / 2, 0, .5, h, d); box(set, wallM, w / 2, h / 2, 0, .5, h, d);
  // back wall (z = -d/2) with a window hole 7 wide, 5 high, sill at 3.5
  const wx = o.winX ?? 0, ww = 7, wh = 5, sill = 3.5;
  box(set, wallM, (-w / 2 + wx - ww / 2) / 2, h / 2, -d / 2, (wx - ww / 2) + w / 2, h, .5); box(set, wallM, (w / 2 + wx + ww / 2) / 2, h / 2, -d / 2, w / 2 - (wx + ww / 2), h, .5);
  box(set, wallM, wx, sill / 2, -d / 2, ww, sill, .5); box(set, wallM, wx, (sill + wh + h) / 2, -d / 2, ww, h - sill - wh, .5);
  const tr = plastic('#f7f4ee'); box(set, tr, wx, sill + .1, -d / 2 + .4, ww + .8, .3, 1.2); box(set, tr, wx, sill + wh / 2, -d / 2 + .1, .25, wh, .3); box(set, tr, wx, sill + wh / 2, -d / 2 + .1, ww, .25, .3);
  box(set, plastic(o.curtain || '#b8574a'), wx - ww / 2 - .6, sill + wh / 2 + .5, -d / 2 + .5, 1.2, wh + 1.6, .4); box(set, plastic(o.curtain || '#b8574a'), wx + ww / 2 + .6, sill + wh / 2 + .5, -d / 2 + .5, 1.2, wh + 1.6, .4);
  box(set, plastic(o.rug || '#5f7fa8', { rough: .95 }), 0, .03, 1, w * .5, .06, d * .45, { cast: false });
  for (const [x, z, sx, sz] of [[0, d / 2 - .3, w, .3], [-w / 2 + .3, 0, .3, d], [w / 2 - .3, 0, .3, d]]) box(set, tr, x, .4, z, sx, .8, sz, { cast: false });
  // frames on the side wall
  box(set, plastic('#6b4a2a'), -w / 2 + .35, 7, -2, .2, 2.6, 2.0); box(set, plastic('#f3d98b'), -w / 2 + .47, 7, -2, .05, 2.1, 1.5, { cast: false });
  return { w, d, h, winX: wx, sill };
}
function armchair(setName, x, z, yaw = 0, color = '#7a3f3a') {
  const set = SET(setName), g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw * DEG; set.add(g);
  const m = plastic(color, { rough: .9 }), dk = plastic(shade(color, .8), { rough: .9 });
  box(g, m, 0, 1.0, 0, 3.6, 1.0, 3.2); box(g, dk, 0, 3.0, -1.35, 3.6, 3.2, .7); for (const s of [-1, 1]) box(g, dk, s * 1.6, 1.9, .1, .6, 1.4, 3.0);
  for (const [a, b] of [[-1.5, -1.3], [1.5, -1.3], [-1.5, 1.3], [1.5, 1.3]]) box(g, plastic('#3a2a20'), a, .25, b, .3, .5, .3);
  return g;
}
function tableLamp(setName, x, y, z) {
  const set = SET(setName); box(set, plastic('#6b4a2a'), x, y / 2, z, 1.6, y, 1.6);
  cyl(set, plastic('#d9c7a0'), x, y + .8, z, .12, 1.6, { seg: 8 });
  const m = plastic('#fff0cf', { emissive: '#ffcf8a', ei: 1 }); m.userData.k = 1.1; lampMats.push(m);
  cyl(set, m, x, y + 2.0, z, .8, 1.1, { r2: .5, seg: 16, cast: false }); glow(set, x, y + 2, z, 4, '#ffcf8a');
}
function street(setName, o = {}) {
  // a straight street along x: road (z -6..6) with a dashed centre line, kerbs, sidewalks, lawns; houses on both sides
  const set = SET(setName), len = o.len || 220;
  box(set, roadMat(), 0, .01, 0, len, .1, 12, { cast: false });   // top .06 (grass top 0)
  const dash = plastic('#e8c33a', { rough: .6 });
  for (let x = -len / 2; x < len / 2; x += 6) box(set, dash, x, .09, 0, 3, .02, .3, { cast: false });
  for (const s of [1, -1]) { box(set, plastic('#9a978f'), 0, .25, s * 6.3, len, .5, .6, { cast: false }); box(set, walkMat(), 0, .2, s * 8.6, len, .4, 4, { cast: false, uvWorld: 4 }); set.userData.floors.push({ x0: -len / 2, x1: len / 2, z0: Math.min(s * 6.6, s * 10.6), z1: Math.max(s * 6.6, s * 10.6), y: .4 }); }   // people stand ON the sidewalk
  const out = [];
  for (const hh of o.houses || []) out.push(house(set, hh.x, hh.side * 22, hh.side, hh));
  for (const lx of o.lamps || []) lamp(set, lx.x ?? lx, (lx.side ?? 1) * 11.2, lx.side ?? 1);
  for (const t of o.trees || []) tree(set, t.x ?? t, (t.side ?? 1) * (t.z ?? 13.5), t.s ?? 1);
  return out;
}

// ------------------------------------------------------------ people: blocky avatar, printed face and clothes
const SKINS = { light: '#f1c6a0', tan: '#d9a072', warm: '#c68a5e', brown: '#8d5a3c', dark: '#5e3a26', yellow: '#f4d03f' };
function drawFace(g, w, h, L, expr, blink) {
  g.fillStyle = L.skin; g.fillRect(0, 0, w, h);
  const cx = w * .5, ey = h * .44, my = h * .7, ex = 34, ink = '#1f1a17';
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = ink; g.fillStyle = ink;
  const eye = (x, kind) => {
    g.beginPath();
    if (blink || kind === 'closed') { g.lineWidth = 6; g.moveTo(x - 11, ey + 2); g.quadraticCurveTo(x, ey + 9, x + 11, ey + 2); g.stroke(); return; }
    if (kind === 'happy') { g.lineWidth = 6; g.moveTo(x - 12, ey + 6); g.quadraticCurveTo(x, ey - 9, x + 12, ey + 6); g.stroke(); return; }
    const ry = kind === 'wide' ? 15 : 12, rx = kind === 'wide' ? 10 : 8;
    g.ellipse(x, ey, rx, ry, 0, 0, 2 * PI); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + 3, ey - 5, 3.2, 0, 2 * PI); g.fill(); g.fillStyle = ink;
  };
  const E = { neutral: 'dot', smile: 'dot', grin: 'happy', laugh: 'happy', sad: 'dot', worried: 'dot', surprised: 'wide', determined: 'dot', sleep: 'closed', cry: 'closed', hopeful: 'wide' }[expr] || 'dot';
  eye(cx - ex, E); eye(cx + ex, E);
  g.lineWidth = 5;
  const brow = (dir, y = ey - 24, tilt = 0) => { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * ex - 12, y + (s * tilt * dir)); g.lineTo(cx + s * ex + 12, y - (s * tilt * dir)); g.stroke(); } };
  if (expr === 'worried' || expr === 'sad' || expr === 'cry' || expr === 'hopeful') brow(1, ey - 23, -5);
  if (expr === 'determined') brow(1, ey - 21, 5);
  if (expr === 'surprised') brow(1, ey - 30, 0);
  g.beginPath(); g.lineWidth = 5.5;
  if (expr === 'laugh') { g.lineWidth = 7; g.moveTo(cx - 26, my - 8); g.quadraticCurveTo(cx, my + 20, cx + 26, my - 8); g.stroke(); }
  else if (expr === 'grin') { g.moveTo(cx - 24, my - 6); g.quadraticCurveTo(cx, my + 4, cx + 24, my - 6); g.quadraticCurveTo(cx, my + 34, cx - 24, my - 6); g.fill(); g.fillStyle = '#d65a5a'; g.beginPath(); g.ellipse(cx, my + 12, 11, 5, 0, 0, 2 * PI); g.fill(); }
  else if (expr === 'smile' || expr === 'hopeful') { g.moveTo(cx - 18, my - 3); g.quadraticCurveTo(cx, my + 13, cx + 18, my - 3); g.stroke(); }
  else if (expr === 'sad' || expr === 'cry') { g.moveTo(cx - 15, my + 7); g.quadraticCurveTo(cx, my - 5, cx + 15, my + 7); g.stroke(); }
  else if (expr === 'worried') { g.moveTo(cx - 14, my + 4); g.quadraticCurveTo(cx - 5, my - 2, cx, my + 3); g.quadraticCurveTo(cx + 6, my + 7, cx + 14, my); g.stroke(); }
  else if (expr === 'surprised') { g.ellipse(cx, my + 4, 9, 12, 0, 0, 2 * PI); g.fill(); }
  else if (expr === 'determined') { g.moveTo(cx - 14, my + 2); g.lineTo(cx + 14, my); g.stroke(); }
  else if (expr === 'sleep') { g.moveTo(cx - 8, my + 2); g.quadraticCurveTo(cx, my + 7, cx + 8, my + 2); g.stroke(); }
  else { g.moveTo(cx - 14, my); g.quadraticCurveTo(cx, my + 8, cx + 14, my); g.stroke(); }
  if (expr === 'cry') { g.fillStyle = '#7fc3ff'; g.beginPath(); g.ellipse(cx - ex - 2, ey + 22, 5, 9, 0, 0, 2 * PI); g.fill(); g.beginPath(); g.ellipse(cx + ex + 3, ey + 26, 4, 8, 0, 0, 2 * PI); g.fill(); }
  if (expr === 'grin' || expr === 'laugh' || expr === 'smile' || expr === 'hopeful') { g.fillStyle = 'rgba(230,90,90,.22)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * (ex + 16), my - 10, 12, 7, 0, 0, 2 * PI); g.fill(); } }
  if (L.glasses) { g.strokeStyle = '#2a2a2e'; g.lineWidth = 4; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * ex, ey, 21, 18, 0, 0, 2 * PI); g.stroke(); } g.beginPath(); g.moveTo(cx - ex + 21, ey - 3); g.lineTo(cx + ex - 21, ey - 3); g.stroke(); }
}
function clothTex(L, part, face) {
  // part: 'torsoU' 'torsoL' 'armU' 'armL' 'legU' 'legL'; face 0..5 = +x -x +y -y +z(front) -z(back)
  return canvasTex(128, 128, (g, w, h) => {
    const sh = L.shirt, s2 = L.shirt2 || shade(sh, .78), front = face === 4, back = face === 5;
    if (part === 'torsoU' || part === 'torsoL') {
      g.fillStyle = sh; g.fillRect(0, 0, w, h);
      if (L.shirtStyle === 'stripes') { g.fillStyle = s2; for (let y = 8; y < h; y += 26) g.fillRect(0, y, w, 12); }
      if (L.shirtStyle === 'cardigan' && front) { g.fillStyle = s2; g.fillRect(w * .38, 0, w * .24, h); g.fillStyle = '#e8e0cc'; if (part === 'torsoU') for (let y = 24; y < h; y += 34) { g.beginPath(); g.arc(w * .66, y, 5, 0, 2 * PI); g.fill(); } }
      if (L.shirtStyle === 'apron' && front) { g.fillStyle = '#f4f1ea'; g.fillRect(w * .2, part === 'torsoU' ? h * .35 : 0, w * .6, h); }
      if (part === 'torsoU' && front) {
        if (L.shirtStyle === 'hoodie') { g.strokeStyle = shade(sh, .7); g.lineWidth = 7; g.beginPath(); g.moveTo(w * .28, 0); g.quadraticCurveTo(w * .5, h * .32, w * .72, 0); g.stroke(); g.strokeStyle = '#f7f4ee'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(w * .44, h * .14); g.lineTo(w * .43, h * .55); g.moveTo(w * .56, h * .14); g.lineTo(w * .57, h * .55); g.stroke(); }
        else if (L.shirtStyle !== 'cardigan') { g.fillStyle = shade(sh, .72); g.beginPath(); g.moveTo(w * .36, 0); g.lineTo(w * .5, h * .2); g.lineTo(w * .64, 0); g.fill(); }
        if (L.print) { g.fillStyle = L.printColor || '#fff'; g.font = 'bold 40px Poppins'; g.textAlign = 'center'; g.fillText(L.print, w * .5, h * .82); }
      }
      if (part === 'torsoU' && back && L.shirtStyle === 'hoodie') { g.strokeStyle = shade(sh, .7); g.lineWidth = 6; g.beginPath(); g.moveTo(w * .22, 0); g.quadraticCurveTo(w * .5, h * .45, w * .78, 0); g.stroke(); }
      if (part === 'torsoL') { if (L.shirtStyle === 'hoodie' && front) { g.fillStyle = shade(sh, .82); g.fillRect(w * .2, h * .05, w * .6, h * .5); } g.fillStyle = shade(sh, .8); g.fillRect(0, h * .78, w, h * .22); g.fillStyle = L.pants; g.fillRect(0, h * .9, w, h * .1); }
    } else if (part === 'armU' || part === 'armL') {
      const sleeve = L.shirtStyle === 'tee' || L.shirtStyle === 'apron' ? (part === 'armU') : true;
      g.fillStyle = sleeve ? sh : L.skin; g.fillRect(0, 0, w, h);
      if (sleeve && L.shirtStyle === 'stripes') { g.fillStyle = s2; for (let y = 8; y < h; y += 26) g.fillRect(0, y, w, 12); }
      if (part === 'armL' && sleeve) { g.fillStyle = shade(sh, .8); g.fillRect(0, h * .56, w, h * .1); g.fillStyle = L.skin; g.fillRect(0, h * .66, w, h * .34); }
      if (part === 'armU' && !sleeve) { /* skin arm */ }
    } else {
      g.fillStyle = L.pants; g.fillRect(0, 0, w, h);
      if (part === 'legU' && front) { g.fillStyle = shade(L.pants, .85); g.fillRect(w * .1, h * .05, w * .25, h * .18); }
      if (part === 'legL') { g.fillStyle = L.shoes; g.fillRect(0, h * .62, w, h * .38); g.fillStyle = '#f4f1ea'; g.fillRect(0, h * .88, w, h * .08); if (face !== 2 && face !== 3) { g.fillStyle = L.shoeMark || '#d33'; g.fillRect(w * .62, h * .72, w * .22, h * .07); } }
    }
  }, { scale: 2 });
}
function partMats(L, part) { return [0, 1, 2, 3, 4, 5].map((f) => plastic(L.shirt, { map: clothTex(L, part, f), rough: .66 })); }
const blobTex = canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(0,0,0,.85)'); r.addColorStop(.55, 'rgba(0,0,0,.45)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const actors = {};
function person(id, look) {
  const L = { skin: SKINS.warm, shirt: '#3d7cc9', shirtStyle: 'tee', pants: '#2f3a52', shoes: '#2a2a2e', hair: 'short', hairColor: '#3b2a20', scale: 1, ...look };
  if (SKINS[L.skin]) L.skin = SKINS[L.skin];
  const lift = (hex, k) => { const c = new THREE.Color(hex), y = .2126 * c.r + .7152 * c.g + .0722 * c.b; return y < .045 ? '#' + c.lerp(new THREE.Color('#5c6478'), k).getHexString() : hex; };
  L.shirt = lift(L.shirt, .45); L.pants = lift(L.pants, .45); L.shoes = lift(L.shoes, .3); L.hairColor = lift(L.hairColor, .25);
  const root = new THREE.Group(); root.scale.setScalar(L.scale); root.rotation.order = 'YXZ'; scene.add(root);
  // contact shadow on the ground: stays down when the actor floats, so a lift reads at once
  const blob = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  blob.rotation.x = -PI / 2; blob.renderOrder = 1; scene.add(blob);
  const hips = new THREE.Group(); hips.position.y = 2; root.add(hips);
  const waist = new THREE.Group(); waist.position.y = .6; hips.add(waist);
  box(hips, partMats(L, 'torsoL'), 0, .3, 0, 2, .6, 1);
  box(waist, partMats(L, 'torsoU'), 0, .7, 0, 2, 1.4, 1);
  const neck = new THREE.Group(); neck.position.y = 1.4; waist.add(neck);
  // classic head: a rounded cylinder (lathe), face printed on the front
  const prof = []; const r = .62, hh = .62, rc = .17;
  prof.push(new THREE.Vector2(0.001, -hh)); for (let i = 0; i <= 6; i++) { const a = -PI / 2 + i / 6 * PI / 2; prof.push(new THREE.Vector2(r - rc + rc * Math.cos(a), -hh + rc + rc * Math.sin(a))); }
  for (let i = 0; i <= 6; i++) { const a = i / 6 * PI / 2; prof.push(new THREE.Vector2(r - rc + rc * Math.cos(a), hh - rc + rc * Math.sin(a))); } prof.push(new THREE.Vector2(0.001, hh));
  const headGeo = new THREE.LatheGeometry(prof, 40, PI, 2 * PI);
  { const P = headGeo.attributes.position, UV = headGeo.attributes.uv; for (let i = 0; i < P.count; i++) UV.setY(i, clamp((P.getY(i) + hh) / (2 * hh), 0, 1)); }   // cylindrical v: the face fills the side, not 6 % of it
  const faces = {}; const faceTex = (expr, bl) => faces[expr + bl] ??= canvasTex(512, 256, (g, w, h) => drawFace(g, w, h, L, expr, bl), { scale: 3 });   // sharp in close-ups
  const headMat = new THREE.MeshStandardMaterial({ color: '#ffffff', map: faceTex('neutral', false), roughness: .55 });
  const head = shadowy(new THREE.Mesh(headGeo, headMat)); head.position.y = .1 + hh; neck.add(head);
  const hairMat = hairFor(head, L);
  const poof = glow(head, 0, .3, 0, 3.2, '#ffffff'); poof.material.opacity = 0;   // a puff of colour when the hair changes
  const limb = (parent, x, y, part) => {
    const j = new THREE.Group(); j.position.set(x, y, 0); parent.add(j);
    box(j, partMats(L, part + 'U'), 0, -.5, 0, 1, 1, 1);
    const k = new THREE.Group(); k.position.y = -1; j.add(k);
    box(k, partMats(L, part + 'L'), 0, -.5, 0, .98, 1, .98);
    return { j, k };
  };
  const armR = limb(waist, -1.5, 1.4, 'arm'), armL = limb(waist, 1.5, 1.4, 'arm');
  const legR = limb(hips, -.5, 0, 'leg'), legL = limb(hips, .5, 0, 'leg');
  if (L.prop) propFor(L.prop, armR, armL, waist);
  const a = { id, L, root, blob, hairMat, poof, hips, waist, neck, head, headMat, faceTex, armR, armL, legR, legL, acts: [], track: null, blinkSeed: Object.keys(actors).length * 7 + 3, set: null };
  actors[id] = a; return a;
}
function hairFor(head, L) {
  const m = plastic(L.hairColor, { rough: .7 }).clone(), r = .62, top = .62;   // own material: the hair colour can change on a word
  const add = (x, y, z, sx, sy, sz, rx = 0, rz = 0) => { const b = box(head, m, x, y, z, sx, sy, sz); b.rotation.x = rx; b.rotation.z = rz; return b; };
  switch (L.hair) {
    case 'swoop': add(0, top + .08, -.03, 1.36, .34, 1.32); add(0, .18, -.5, 1.34, 1.0, .36); for (const s of [-1, 1]) add(s * .62, .3, -.1, .16, .8, 1.0);
      add(.18, top - .06, .5, 1.0, .36, .34, .25, -.18); add(-.34, top + .02, .46, .6, .3, .3, .2, .25); break;
    case 'short': add(0, top + .06, -.03, 1.32, .28, 1.3); add(0, .2, -.52, 1.3, .9, .3); for (const s of [-1, 1]) add(s * .63, .3, -.12, .14, .6, .95); add(0, top - .04, .5, 1.24, .22, .25, .1); break;
    case 'bun': add(0, top + .06, -.03, 1.32, .28, 1.3); add(0, .15, -.52, 1.3, 1.0, .3); sph(head, m, 0, top + .35, -.35, .36); for (const s of [-1, 1]) add(s * .63, .2, -.1, .14, .9, 1.0); break;
    case 'long': add(0, top + .06, -.03, 1.34, .3, 1.32); add(0, -.25, -.52, 1.36, 1.9, .34); for (const s of [-1, 1]) add(s * .64, -.15, -.05, .16, 1.6, 1.0); add(0, top - .05, .5, 1.26, .24, .26, .12); break;
    case 'curly': for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI; sph(head, m, Math.sin(a) * .5, top + .05 + (i % 2) * .12, Math.cos(a) * .45 - .08, .3, { seg: 10 }); } sph(head, m, 0, top + .2, -.05, .45, { seg: 12 }); break;
    case 'rim': add(0, .1, -.54, 1.26, .55, .2); for (const s of [-1, 1]) add(s * .62, .14, -.22, .1, .42, .66); break;  // bald crown, side and back fringe
    case 'cap': add(0, top + .1, -.02, 1.36, .4, 1.34); add(0, top - .02, .75, 1.2, .1, .7); break;
    default: break;
  }
  return m;
}
function propFor(kind, armR, armL, waist) {
  const hand = (arm) => arm.k;
  if (kind === 'pizza') { const g = new THREE.Group(); g.position.set(-1.5, -.9, .8); waist.userData.prop = g; box(g, plastic('#e9dcc0', { map: canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#e9dcc0'; c.fillRect(0, 0, w, h); c.fillStyle = '#c0392b'; c.beginPath(); c.arc(w / 2, h / 2, 34, 0, 2 * PI); c.fill(); c.fillStyle = '#e9dcc0'; c.beginPath(); c.arc(w / 2, h / 2, 22, 0, 2 * PI); c.fill(); }) }), 0, 0, 0, 2.6, .45, 2.6); hand(armR).add(g); }
  if (kind === 'suitcase') { const g = new THREE.Group(); g.position.set(0, -1.6, 0); box(g, plastic('#8a5a3a'), 0, 0, 0, .7, 2, 2.6); box(g, plastic('#2b2b2b'), 0, 1.15, 0, .2, .3, .9); hand(armR).add(g); }
  if (kind === 'pie') { const g = new THREE.Group(); g.position.set(-.75, -1.05, .9); cyl(g, plastic('#d9a35a'), 0, 0, 0, 1.0, .35, { seg: 20 }); cyl(g, plastic('#f3d7a2'), 0, .2, 0, .85, .08, { seg: 20 }); hand(armR).add(g); }
  if (kind === 'flashlight') { const g = new THREE.Group(); g.position.set(0, -1.05, .35); cyl(g, plastic('#2a2a2e'), 0, 0, 0, .18, 1.0, { seg: 10 }).rotation.x = PI / 2; hand(armR).add(g); }
}

// ------------------------------------------------------------ actions -> per-frame pose
const sfxList = [];
const cues = [];   // recorded sound effects the story asks for; audio.py mixes these and only these
function cue(t, name, o = {}) { if (!(t >= 0 && t < DUR)) throw new Error(`cue ${name} at ${t}: outside the video`); cues.push({ t: +t.toFixed(3), name, ...o }); }
function sfx(t, kind, gain = 1, o = {}) { if (t >= 0 && t <= DUR + .5) sfxList.push({ t: +t.toFixed(3), kind, gain, ...o }); }
const WALK = { walk: 7, run: 13 };
function act(a, list) {
  a.acts = list.map((x) => ({ ...x })).sort((p, q) => p.t - q.t);
  // root track: position/yaw keys, walk segments with their distance clock (for the leg phase and footsteps)
  const keys = []; let pos = null, yaw = 0, setName = null;
  const cut = (t) => {   // a new place/walk interrupts a walk still running: stop where the actor is, drop the later keys and footsteps
    if (!keys.length || keys[keys.length - 1].t <= t) return;
    const r = rootAt({ track: keys }, t); while (keys.length && keys[keys.length - 1].t > t) keys.pop();
    keys.push({ t: t - 1e-4, pos: r.pos.clone(), yaw: r.yaw, set: r.set, mode: 'stand' }); pos = r.pos.clone(); yaw = r.yaw;
    for (let i = sfxList.length - 1; i >= 0; i--) if (sfxList[i].who === a.id && sfxList[i].t > t) sfxList.splice(i, 1);
  };
  for (const x of a.acts) {
    if (x.set) setName = x.set;
    if (x.do === 'place' || x.do === 'walk' || x.do === 'run' || x.yaw !== undefined) cut(x.t);
    if (x.do === 'place') { pos = V(x.at[0], 0, x.at[1]); yaw = (x.yaw ?? 0) * DEG; keys.push({ t: x.t, pos: pos.clone(), yaw, set: setName, mode: 'stand' }); continue; }
    if (x.yaw !== undefined && x.do !== 'walk' && x.do !== 'run') { yaw = x.yaw * DEG; keys.push({ t: x.t, pos: pos.clone(), yaw, set: setName, mode: 'stand', turn: .35 }); }
    if (x.do === 'walk' || x.do === 'run') {
      const sp = x.speed || WALK[x.do]; let t = x.t; const stride = x.do === 'run' ? 5.2 : 3.6; let dist = 0;
      for (const p of x.path) {
        const to = V(p[0], 0, p[1]), d = pos.distanceTo(to); if (d < .01) continue;
        const ny = Math.atan2(to.x - pos.x, to.z - pos.z);
        keys.push({ t, pos: pos.clone(), yaw: ny, set: setName, mode: x.do, d0: dist, sp, stride, turn: .25 });
        const t1 = t + d / sp;
        // footsteps: each foot contact (half stride)
        for (let k = Math.ceil(dist / (stride / 2) + 1e-6); k * stride / 2 < dist + d; k++) sfx(t + (k * stride / 2 - dist) / sp, x.surface || 'step-path', x.do === 'run' ? 1.0 : .7, { who: a.id });
        dist += d; t = t1; pos = to; yaw = ny;
      }
      x.tEnd = t;
      keys.push({ t, pos: pos.clone(), yaw: x.endYaw !== undefined ? x.endYaw * DEG : yaw, set: setName, mode: 'stand', turn: .35 });
      if (x.endYaw !== undefined) yaw = x.endYaw * DEG;
    }
    if (x.do === 'knock') { for (let k = 0; k < (x.n ?? 3); k++) sfx(x.t + .35 + k * .22, 'knock', 1); }
  }
  a.track = keys;
}
function rootAt(a, t) {
  const K = a.track; if (!K.length) return null; let i = 0; while (i + 1 < K.length && K[i + 1].t <= t) i++;
  const k = K[i], n = K[i + 1];
  let pos = k.pos.clone(), yaw = k.yaw, mode = k.mode, dist = 0;
  if ((k.mode === 'walk' || k.mode === 'run') && n) { const u = clamp((t - k.t) / Math.max(1e-6, n.t - k.t), 0, 1); pos.lerpVectors(k.pos, n.pos, u); dist = k.d0 + k.pos.distanceTo(n.pos) * u; }
  // smooth turning into the key's yaw
  const prev = K[i - 1]; if (prev && k.turn) yaw = angLerp(prev.yaw, k.yaw, smooth(0, k.turn, t - k.t));
  return { pos, yaw, mode, dist, stride: k.stride || 3.6, set: k.set, tIn: t - k.t };
}
function actAt(a, t) { let cur = null, prev = null; for (const x of a.acts) { if (x.t <= t) { prev = cur; cur = x; } } return { cur, prev }; }

function poseFor(a, act, t, r) {
  // joint angles {hips:[x,y], waist:[x,y,z], neck:[x,y], aR:[x,z], eR, aL, eL, lR, kR, lL, kL, y (root lift)}
  const P = { hx: 0, wx: 0, wy: 0, wz: 0, nx: 0, ny: 0, aRx: 0, aRz: 0, eR: -.1, aLx: 0, aLz: 0, eL: -.1, lR: 0, kR: 0, lL: 0, kL: 0, y: 0, tilt: 0, roll: 0 };
  const breathe = Math.sin(t * 2.1 + a.blinkSeed) * .025;
  const kind = r.mode === 'walk' || r.mode === 'run' ? r.mode : (act?.do || 'idle');
  const lt = t - (act?.t ?? 0);
  switch (kind) {
    case 'walk': case 'run': {
      const run = kind === 'run', ph = r.dist / r.stride * 2 * PI, s = Math.sin(ph), c = Math.cos(ph);
      const sw = run ? .95 : .62;
      P.lR = s * sw; P.lL = -s * sw; P.kR = Math.max(0, -Math.cos(ph - .6)) * (run ? 1.3 : .7) * (s < 0 ? 1 : .35); P.kL = Math.max(0, Math.cos(ph - .6)) * (run ? 1.3 : .7) * (s > 0 ? 1 : .35);
      P.aRx = -s * (run ? .9 : .55); P.aLx = s * (run ? .9 : .55); P.eR = run ? -1.3 : -.25; P.eL = run ? -1.3 : -.25;
      P.y = Math.abs(c) * (run ? .3 : .14); P.wx = run ? .28 : .04; P.wy = s * .07; P.nx = run ? -.18 : 0; break;
    }
    case 'wave': { P.aRz = -2.5; P.aRx = -.2; P.eR = -.3 - Math.sin(lt * 9) * .45; P.wz = .04; P.nx = -.05; break; }
    case 'point': { P.aRx = -1.5 - smooth(0, .25, lt) * .1; P.eR = 0; P.ny = 0; break; }
    case 'reach': { const k = smooth(0, .3, lt); P.aRx = -1.35 * k; P.eR = -.2; P.wx = .12 * k; break; }
    case 'knock': { const k = smooth(0, .25, lt); P.aRx = -1.25 * k; P.eR = -1.2 * k - (lt > .35 && lt < .35 + (act.n ?? 3) * .22 ? Math.max(0, Math.sin((lt - .35) / .22 * PI)) * .45 : 0); P.wx = .05; break; }
    case 'hug': { const k = smooth(0, .4, lt); P.aRx = -1.35 * k; P.aLx = -1.35 * k; P.aRz = .55 * k; P.aLz = -.55 * k; P.eR = -.9 * k; P.eL = -.9 * k; P.wx = .14 * k; P.nx = .1 * k; P.y = 0; break; }
    case 'cheer': { const k = smooth(0, .25, lt); P.aRz = -2.7 * k; P.aLz = 2.7 * k; P.y = Math.max(0, Math.sin(lt * 7)) * .5 * k; P.nx = -.15; break; }
    case 'sad': { P.nx = .45; P.wx = .14; P.aRx = .05; P.aLx = .05; P.aRz = .08; P.aLz = -.08; break; }
    case 'sit': { P.lR = -1.57; P.lL = -1.57; P.kR = act.legsOut ? 0 : 1.57; P.kL = act.legsOut ? 0 : 1.57; P.y = -(act.drop ?? 1.15); P.aRx = -.55; P.aLx = -.55; P.eR = -.5; P.eL = -.5; P.wx = act.slump ? .25 : 0; P.nx = act.slump ? .3 : 0;
      if (act.arms === 'hold') { P.aRx = -1.0; P.aLx = -1.0; P.eR = -.7 - Math.max(0, Math.sin(lt * 11)) * .12; P.eL = -.7; P.aRz = .3; P.aLz = -.3; }   // a game controller
      if (act.arms === 'gasp') { const k = smooth(0, .2, lt); P.aRx = -2.2 * k; P.aRz = .55 * k; P.eR = -1.9 * k; P.aLx = -2.2 * k; P.aLz = -.55 * k; P.eL = -1.9 * k; }
      if (act.arms === 'stretch') { P.aRz = -2.8; P.aLz = 2.8; P.eR = -.2; P.eL = -.2; P.nx = -.2; } break; }
    case 'shrug': { const k = Math.sin(clamp(lt / .7, 0, 1) * PI); P.aRz = -.45 * k; P.aLz = .45 * k; P.eR = -1.2 * k; P.eL = -1.2 * k; P.nx = -.1 * k; break; }
    case 'talk': { P.aRx = -.5 - Math.sin(lt * 4) * .2; P.eR = -.9; P.aLx = -.2; P.eL = -.3; P.ny = Math.sin(lt * 1.7) * .12; break; }
    case 'float': { P.aRz = -1.15 + Math.sin(lt * 3) * .2; P.aLz = 1.15 - Math.sin(lt * 3) * .2; P.eR = -.25; P.eL = -.25; P.wz = Math.sin(lt * 1.3) * .05; P.nx = .15; break; }   // arms out, balancing
    case 'flail': { const w = lt * 7; P.aRx = -1.3 + Math.sin(w) * 1.1; P.aLx = -1.3 + Math.sin(w + PI) * 1.1; P.aRz = -.5; P.aLz = .5; P.eR = -.4; P.eL = -.4;
      P.lR = -.2 + Math.sin(lt * 6) * .5; P.lL = -.2 - Math.sin(lt * 6) * .5; P.kR = .5; P.kL = .5; P.wz = Math.sin(lt * 3) * .1; P.wx = -.08; break; }
    case 'laugh': { const q = lt * 15, k = smooth(0, .2, lt); P.wx = (-.2 + Math.sin(q) * .06) * k; P.nx = (-.32 + Math.sin(q) * .08) * k; P.y = Math.abs(Math.sin(lt * 7.5)) * .1 * k;
      P.aRx = -.5 * k; P.aRz = .3 * k; P.eR = -1.6 * k; P.aLx = -.55 * k; P.aLz = -.25 * k; P.eL = (-1.5 + Math.sin(q) * .12) * k; break; }   // head back, hands on the belly, shaking
    case 'fall': { const k = easeIO(clamp(lt / .35, 0, 1)); P.tilt = (act.tilt ?? 1.45) * k; P.aRx = -2.8 * k; P.aLx = -2.8 * k; P.lR = .2 * k; P.lL = .3 * k; P.kR = .4 * k; P.kL = .2 * k;
      if (lt > .45) { P.kR += Math.max(0, Math.sin(lt * 9)) * .6; P.kL += Math.max(0, Math.sin(lt * 9 + 1.5)) * .6; } break; }   // face first, legs kicking
    case 'tug': { const q = Math.max(0, Math.sin(lt * 7)); P.aRx = -2.7 + q * .5; P.aLx = -2.7 + q * .5; P.aRz = .15; P.aLz = -.15; P.eR = -.3; P.eL = -.3; P.wx = -.1 - q * .08; break; }
    case 'eat': { P.aRx = -1.25 - Math.max(0, Math.sin(lt * 6)) * .25; P.eR = -1.75; P.aRz = .35; P.nx = .05; break; }
    case 'reachup': { const k = smooth(0, .2, lt); P.aRx = -2.9 * k; P.aLx = -2.9 * k; P.aRz = .12; P.aLz = -.12; P.eR = -.1; P.eL = -.1; P.nx = -.45 * k; P.y = Math.max(0, Math.sin(lt * 9 + a.blinkSeed)) * .45 * k; break; }   // jumping, arms up
    case 'fly': { P.aRx = -3.0; P.aLx = -3.0; P.aRz = .1; P.aLz = -.1; P.eR = 0; P.eL = 0; P.lR = .05; P.lL = -.05; P.kR = .1; P.kL = .1; break; }   // shooting up, arms overhead
    case 'hold': { P.aRx = -1.1; P.aLx = -1.1; P.eR = -.5; P.eL = -.5; P.aRz = .25; P.aLz = -.25; break; }
    case 'gasp': { const k = smooth(0, .2, lt); P.aRx = -2.2 * k; P.aRz = .55 * k; P.eR = -1.9 * k; P.aLx = -2.2 * k; P.aLz = -.55 * k; P.eL = -1.9 * k; P.wx = -.12 * k; break; }   // hands to the cheeks
    case 'look': case 'stand': case 'idle': default: { P.aRz = .05; P.aLz = -.05; break; }
  }
  if ((r.lift ?? 0) > .4 && kind !== 'sit' && kind !== 'fall' && kind !== 'flail' && kind !== 'fly') {   // off the ground: legs dangle, the body bobs
    const w = Math.sin(t * 2.2 + a.blinkSeed); P.lR = -.18 + w * .13; P.lL = -.06 - w * .13; P.kR = .38; P.kL = .26; P.y += Math.sin(t * 2 + a.blinkSeed) * .15; }
  P.wx += breathe * .5; P.aRz += breathe * .4; P.aLz -= breathe * .4;
  if (act?.lookUp) P.nx -= act.lookUp * DEG;
  if (act?.lookDown) P.nx += act.lookDown * DEG;
  return P;
}
const POSE_KEYS = ['hx', 'wx', 'wy', 'wz', 'nx', 'ny', 'aRx', 'aRz', 'eR', 'aLx', 'aLz', 'eL', 'lR', 'kR', 'lL', 'kL', 'y', 'tilt', 'roll'];
function updateActor(a, t, setName) {
  const r = rootAt(a, t);
  a.root.visible = !!r && (r.set || a.homeSet) === setName && !actAt(a, t).cur?.hidden; a.blob.visible = a.root.visible;
  if (!a.root.visible) return;
  const { cur, prev } = actAt(a, t);
  const lift = cur?.rise ? lerp(prev?.lift ?? 0, cur.lift ?? 0, easeIO((t - cur.t) / cur.rise)) : (cur?.lift ?? 0); r.lift = lift;
  let P = poseFor(a, cur, t, r);
  const blendT = cur ? t - cur.t : 9;
  if (prev && blendT < .28 && !(r.mode === 'walk' || r.mode === 'run')) {
    const rPrev = { ...r, mode: 'stand' }; const Q = poseFor(a, prev, t, rPrev); const k = smooth(0, .28, blendT);
    const M = {}; for (const key of POSE_KEYS) M[key] = lerp(Q[key], P[key], k); P = M;
  }
  const set = sets[setName];
  let fy = 0; for (const f of set.userData.floors) if (r.pos.x >= f.x0 && r.pos.x <= f.x1 && r.pos.z >= f.z0 && r.pos.z <= f.z1) fy = Math.max(fy, f.y);
  a.root.position.set(set.userData.ox + r.pos.x, fy + r.pos.y + P.y * a.L.scale + lift, set.userData.oz + r.pos.z);
  a.root.rotation.set(P.tilt, r.yaw, P.roll);
  const up = Math.max(0, lift + P.y * a.L.scale); a.blob.position.set(a.root.position.x, fy + .03, a.root.position.z); a.blob.scale.setScalar((1.35 + up * .05) * a.L.scale);
  a.blob.material.opacity = .55 * clamp(1 - up / 22, .15, 1) * (P.tilt > .5 ? 0 : 1);
  a.hips.rotation.x = P.hx; a.waist.rotation.set(P.wx, P.wy, P.wz); a.neck.rotation.set(P.nx, P.ny, 0);
  a.armR.j.rotation.set(P.aRx, 0, P.aRz); a.armR.k.rotation.x = P.eR; a.armL.j.rotation.set(P.aLx, 0, P.aLz); a.armL.k.rotation.x = P.eL;
  a.legR.j.rotation.x = P.lR; a.legR.k.rotation.x = P.kR; a.legL.j.rotation.x = P.lL; a.legL.k.rotation.x = P.kL;
  // head looks at a point (yaw/pitch in the body frame, limited)
  if (cur?.look) {
    a.root.updateMatrixWorld(true); const hp = a.head.getWorldPosition(V(0, 0, 0)); const tp = V(set.userData.ox + cur.look[0], cur.look[1], set.userData.oz + cur.look[2]);
    const d = tp.sub(hp); const yawW = Math.atan2(d.x, d.z); const rel = ((yawW - r.yaw + 3 * PI) % (2 * PI)) - PI;
    const pitch = -Math.atan2(d.y, Math.hypot(d.x, d.z));
    const k = smooth(0, .3, t - cur.t); a.neck.rotation.y = lerp(a.neck.rotation.y, clamp(rel, -1.1, 1.1), k); a.neck.rotation.x = lerp(a.neck.rotation.x, clamp(pitch, -.7, .6), k);
  }
  // hair colour by time: an action with hair: '#rrggbb' recolours it (with a puff unless poof: false)
  let hc = a.L.hairColor, ht = -9; for (const x of a.acts) if (x.t <= t && x.hair) { hc = x.hair; ht = x.poof === false ? -9 : x.t; }
  if (a.hairMat.userData.c !== hc) { a.hairMat.color.set(hc); a.hairMat.userData.c = hc; a.poof.material.color.set(hc).lerp(new THREE.Color('#ffffff'), .35); }
  const pu = t - ht; a.poof.material.opacity = pu >= 0 && pu < .7 ? (1 - pu / .7) * .95 : 0; a.poof.scale.setScalar(2.4 + clamp(pu, 0, .7) * 7);
  // face: the action's face, automatic blinks
  const expr = cur?.face || a.L.face || 'neutral';
  const bt = (t + hash(a.blinkSeed, 1) * 3) % 3.4; const blink = !cur?.noBlink && expr !== 'sleep' && expr !== 'cry' && expr !== 'laugh' && bt < .12;
  const tex = a.faceTex(expr, blink); if (a.headMat.map !== tex) { a.headMat.map = tex; a.headMat.needsUpdate = true; }
}

// ------------------------------------------------------------ porch lights and doors (time keys)
const lightKeys = [], doorKeys = [];
function porchLight(h, keys, o = {}) { lightKeys.push({ h, keys: keys.map(([t, v, f]) => ({ t, v, f })), o });
  for (let i = 0; i < keys.length; i++) { const prevV = i ? keys[i - 1][1] : 0; if (keys[i][1] > .5 && prevV <= .5) { sfx(keys[i][0], 'click', o.loud ?? 1, { set: h.set.name }); sfx(keys[i][0] + .03, 'hum', o.loud ?? 1, { set: h.set.name }); } } }
function lightLevel(L, t) {
  const K = L.keys; let v = 0;
  for (let i = 0; i < K.length; i++) { if (K[i].t <= t) { v = K[i].v; if (K[i].f) { const u = t - K[i].t; if (u < .55) v *= [1, 0, 1, .2, 1, 1][Math.floor(u / .09)] ?? 1; } } }
  // quick warm-up (no pop): 60 ms
  return v;
}
// windowLight(house, [[t, level, flicker], ...]): the house's windows glow 0..1 over time (overrides the look's window glow)
const winKeys = []; function windowLight(h, keys) { winKeys.push({ h, keys: keys.map(([t, v, f]) => ({ t, v, f })) }); }
// move(obj, [[t, x, y, z, show], ...]): an object (box/sph/group in a set) eases to each key position over `ease` s; show=false hides it
const moveKeys = []; function move(obj, keys, ease = .6) { moveKeys.push({ obj, keys: keys.slice().sort((p, q) => p[0] - q[0]), ease }); }
function door(h, keys) { doorKeys.push({ h, keys }); const k = keys.find((x) => x[1] > 0); if (k) sfx(k[0], 'creak', 1, { set: h.set.name }); }
function updateProps(t) {
  for (const L of lightKeys) {
    const v = lightLevel(L, t), h = L.h;
    const dayK = curLook === 'morning' || curLook === 'golden' ? .3 : 1;   // a porch glow is faint in daylight
    h.bulbM.emissiveIntensity = 3.2 * v; h.halo.material.opacity = .95 * v * dayK; h.halo.scale.setScalar(3.2 + v * (L.o.big ? 3 : 0));
    h.poolF.material.opacity = .55 * v; h.poolW.material.opacity = .5 * v;
  }
  for (const M of moveKeys) { const K = M.keys; let i = -1; while (i + 1 < K.length && K[i + 1][0] <= t) i++;
    if (i < 0) { M.obj.position.set(K[0][1], K[0][2], K[0][3]); M.obj.visible = false; continue; }
    const k = K[i], p = K[i - 1] ?? k, e = easeIO((t - k[0]) / M.ease);
    M.obj.position.set(lerp(p[1], k[1], e), lerp(p[2], k[2], e), lerp(p[3], k[3], e)); M.obj.visible = k[4] !== false; }
  for (const W of winKeys) W.h.winM.emissiveIntensity = (LOOKS[curLook]?.win ?? 1) * 1.2 * lightLevel(W, t);
  for (const d of doorKeys) {
    let ang = 0; const K = d.keys;
    for (let i = 0; i < K.length; i++) { if (K[i][0] <= t) { const n = K[i + 1]; const a0 = K[i][1]; ang = a0; if (i > 0) { const p = K[i - 1]; ang = lerp(p[1], a0, easeIO((t - K[i][0]) / .9)); } } }
    // keys = [[t, angle]]: the door eases from the previous angle to the next over 0.9 s starting at each key
    d.h.door.rotation.y = -ang * DEG; d.h.inside.material.emissiveIntensity = clamp(ang / 40, 0, 1) * 1.4;
  }
}

// ------------------------------------------------------------ shots and camera
const shots = [];
function shot(s) { shots.push(s); }
const flashes = []; function flash(t) { flashes.push(t); }
function targetOf(cam, t, setName) {
  const set = sets[setName];
  if (Array.isArray(cam.on)) return V(set.userData.ox + cam.on[0], cam.on[1], set.userData.oz + cam.on[2]);
  const a = typeof cam.on === 'string' ? actors[cam.on] : cam.on; const r = rootAt(a, t); const sc = a.L.scale;
  let fy = 0; for (const f of set.userData.floors) if (r.pos.x >= f.x0 && r.pos.x <= f.x1 && r.pos.z >= f.z0 && r.pos.z <= f.z1) fy = Math.max(fy, f.y);
  const { cur, prev } = actAt(a, t), drop = cur?.do === 'sit' ? (cur.drop ?? 1.15) : 0;
  const lift = cur?.rise ? lerp(prev?.lift ?? 0, cur.lift ?? 0, easeIO((t - cur.t) / cur.rise)) : (cur?.lift ?? 0);
  const hgt = fy - drop + lift + { head: 4.7, chest: 3.4, waist: 2.4, feet: .8 }[cam.at || 'chest'] * sc;
  const p = V(set.userData.ox + r.pos.x, hgt, set.userData.oz + r.pos.z); p.yaw = r.yaw; return p;
}
function camFor(s, t) {
  const c = s.cam, set = sets[s.set], ox = set.userData.ox, oz = s.set ? set.userData.oz : 0;
  const u = clamp((t - s.t) / Math.max(.3, s.dur), 0, 1), e = c.ease === 'linear' ? u : easeIO(u);
  if (c.pos) {
    const p0 = V(ox + c.pos[0], c.pos[1], oz + c.pos[2]), l0 = V(ox + c.look[0], c.look[1], oz + c.look[2]);
    const p1 = c.pos2 ? V(ox + c.pos2[0], c.pos2[1], oz + c.pos2[2]) : p0, l1 = c.look2 ? V(ox + c.look2[0], c.look2[1], oz + c.look2[2]) : l0;
    return { pos: p0.lerp(p1, e), look: l0.lerp(l1, e), fov: lerp(c.fov ?? 40, c.fov2 ?? c.fov ?? 40, e) };
  }
  if (c.fit) return fitCam(s, c, t, e);
  const tgt = targetOf(c, c.move === 'track' ? t : s.t, s.set), base = typeof c.on === 'string' || (c.on && c.on.root) ? tgt.yaw : 0;
  const fov = c.fov ?? ({ wide: 46, full: 40, medium: 36, close: 32, xclose: 28 }[c.size || 'medium']);
  const frameH = { wide: 22, full: 9, medium: 5.2, close: 2.6, xclose: 1.6 }[c.size || 'medium'] * (c.zoom ?? 1);
  let dist = c.dist ?? (frameH / 2) / Math.tan(fov * DEG / 2);
  const amt = c.amt ?? .1;
  if (c.move === 'push') dist *= 1 + amt - 2 * amt * e; else if (c.move === 'pull') dist *= 1 - amt + 2 * amt * e;
  let side = (c.side ?? 0) * DEG; if (c.move === 'orbit' || c.move === 'drift') side += (c.move === 'orbit' ? (c.amt ?? 25) : (c.amt ?? 6)) * DEG * (e - .5) * (c.dir ?? 1);
  const ang = base + side, hgt = c.height ?? ({ wide: 6, full: .6, medium: .3, close: .1, xclose: 0 }[c.size || 'medium']);
  const rise = c.move === 'rise' ? (c.amt ?? 3) * e : 0;
  const pos = V(tgt.x + Math.sin(ang) * dist, tgt.y + hgt + rise, tgt.z + Math.cos(ang) * dist);
  const look = tgt.clone(); if (c.lookY) look.y += c.lookY;
  return { pos, look, fov };
}
// cam: { fit: [sign, 'crumb', ...], yaw: deg (world direction from the subjects to the camera), height, lookY, fov, margin, move: 'push'|'pull', amt }
// frames every listed actor (whole body) and object (whole board of a sign) inside the portrait frame, with a margin.
function fitCam(s, c, t, e) {
  const bb = new THREE.Box3(), tmp = new THREE.Box3(), tt = c.move === 'track' ? t : s.t;
  for (const f of c.fit) {
    if (typeof f === 'string') { const p = targetOf({ on: f, at: 'feet' }, tt, s.set), sc = actors[f].L.scale; tmp.set(V(p.x - 1.4 * sc, p.y - .8 * sc, p.z - 1.4 * sc), V(p.x + 1.4 * sc, p.y + 4.9 * sc, p.z + 1.4 * sc)); }
    else { f.updateWorldMatrix(true, true); tmp.setFromObject(f.userData.board || f); }
    bb.union(tmp);
  }
  const ctr = bb.getCenter(V()), y = (c.yaw ?? 0) * DEG, d = V(Math.sin(y), 0, Math.cos(y)), rt = V(Math.cos(y), 0, -Math.sin(y));
  const fov = c.fov ?? 40, tv = Math.tan(fov * DEG / 2), th = tv * W / H, m = 1 / (1 + (c.margin ?? .12));
  let dist = 0;
  for (const x of [bb.min.x, bb.max.x]) for (const yy of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) {
    const k = V(x, yy, z).sub(ctr), dz = k.dot(d);
    dist = Math.max(dist, dz + Math.abs(k.dot(rt)) / (th * m), dz + Math.abs(k.y) / (tv * m));
  }
  const amt = c.amt ?? .06; if (c.move === 'push') dist *= 1 + amt - amt * e; else if (c.move === 'pull') dist *= 1 + amt * e;
  const look = ctr.clone(); look.y += c.lookY ?? 0;
  return { pos: ctr.clone().addScaledVector(d, dist).add(V(0, c.height ?? 0, 0)), look, fov };
}
// Owner rule (2026-12-22): a sign on screen is shown whole. Any sign board (userData.sign) that the frame edge cuts, or
// that something in front of it hides (a person, an umbrella, a tree: rays from the camera to 15 points across the board),
// or that sits behind the caption band,
// is listed in window.__signCut; render.mjs refuses a full render while the list is not empty. A shot may opt out with
// allowCut: true (only for a sign that is not part of the story).
function signCheck() {
  const cam = new THREE.PerspectiveCamera(40, W / H, .3, 1500), cut = [], seen = new Set(), ray = new THREE.Raycaster();
  const shown = (o, top) => { for (; o && o !== top; o = o.parent) if (!o.visible) return false; return true; };
  const solid = (o) => o.isMesh && !o.material.transparent && !(Array.isArray(o.material) && o.material.some((m) => m.transparent));
  for (const s of shots) {
    if (s.allowCut) continue;
    const boards = []; sets[s.set].traverse((o) => { if (o.userData.sign) boards.push(o); });
    if (!boards.length) continue;
    for (let t = s.t + .02; t < s.t + s.dur; t += .2) {
      for (const n in actors) updateActor(actors[n], t, s.set);
      updateProps(t); if (s.each) s.each(t, s);   // people, moved, hidden and swapped signs as they are at t
      scene.updateMatrixWorld(true);
      const cm = camFor(s, t); cam.position.copy(cm.pos); cam.lookAt(cm.look); cam.fov = cm.fov; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
      let occ = null;
      for (const b of boards) {
        if (!shown(b, sets[s.set])) continue;
        const key = s.t + b.userData.sign; if (seen.has(key)) continue;
        const bb = new THREE.Box3().setFromObject(b); let inside = 0, n = 0, y0 = 9, y1 = -9, x0 = 9, x1 = -9;
        for (const x of [bb.min.x, bb.max.x]) for (const yy of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) {
          const q = V(x, yy, z), front = q.clone().applyMatrix4(cam.matrixWorldInverse).z < 0; q.project(cam); n++;
          if (front && Math.abs(q.x) <= 1 && Math.abs(q.y) <= 1) inside++;
          if (front) { y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); }
        }
        // off screen (its outline misses the frame) or far in the distance; a board wider than the frame has every corner
        // outside it and is still on screen, so test the outline, not the corners
        if (y1 < y0 || x1 <= -1 || x0 >= 1 || y1 <= -1 || y0 >= 1 || y1 - y0 <= .06) continue;
        let why = inside < n ? 'cut by the frame edge' : null;
        // the one-word caption (template #cap: centre y 1100 px of 1920, 84 px tall) must not sit on a board
        if (!why && x0 < .4 && x1 > -.4 && y0 < -.085 && y1 > -.205) why = 'behind the caption';
        if (!why) {
          occ ??= (() => { const L = []; sets[s.set].traverse((o) => { if (solid(o) && shown(o, sets[s.set])) L.push(o); });
            for (const k in actors) if (actors[k].root.visible) actors[k].root.traverse((o) => { if (solid(o) && shown(o, null)) L.push(o); }); return L; })();
          const P = b.geometry.parameters, cl = b.worldToLocal(cam.position.clone()), sz = Math.sign(cl.z) || 1;
          let blocked = 0;
          for (const u of [-1, -.5, 0, .5, 1]) for (const v of [-1, 0, 1]) {
            const p = b.localToWorld(V(u * P.width / 2 * .88, v * P.height / 2 * .8, sz * (P.depth / 2 + .02))), d = p.clone().sub(cam.position), dist = d.length();
            ray.set(cam.position, d.normalize()); ray.far = dist - .05;
            if (ray.intersectObjects(occ, false).some((h) => h.object !== b)) blocked++;
          }
          if (blocked) why = `hidden behind something (${blocked}/15 points)`;
        }
        if (why) { seen.add(key); cut.push({ shot: +s.t.toFixed(2), tag: s.tag || '', sign: b.userData.sign, at: +t.toFixed(2), why }); }
      }
    }
  }
  return cut;
}
// sign text never runs off its board (owner 2026-12-22: "POOL SOON!" read "OOL SOON"): shrink the font until every line
// fits inside the border with a margin; returns the size used and leaves c.font set
function fitText(c, lines, maxW, maxH, size, weight = 700) {
  for (; size > 20; size -= 2) { c.font = `${weight} ${size}px Poppins, sans-serif`; if (lines.length * size * 1.05 <= maxH && lines.every((l) => c.measureText(l).width <= maxW)) break; }
  return size;
}
// shared sign: a painted board on one or two posts; text lines split by \n; o: { ink, bg, size, posts: 1|2, ry, draw(c, W, H) }
function sign(set, text, x, y, z, w, h, o = {}) {
  const ink = o.ink || '#b8322a', size = o.size || 96;
  const m = plastic('#ffffff', { map: canvasTex(512, 256, (c, CW, CH) => { c.fillStyle = o.bg || '#fff6e0'; c.fillRect(0, 0, CW, CH); c.strokeStyle = ink; c.lineWidth = 18; c.strokeRect(9, 9, CW - 18, CH - 18);
    const ls = text.split('\n'), fs = fitText(c, ls, CW - 80, CH - 60, size); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle';
    ls.forEach((l, i) => c.fillText(l, CW / 2, CH / 2 + 4 + (i - (ls.length - 1) / 2) * fs * 1.05)); if (o.draw) o.draw(c, CW, CH); }, { scale: 2 }) });
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = o.ry || 0; sets[set].add(g);
  for (const sx of (o.posts === 2 ? [-(w / 2 - .3), w / 2 - .3] : [0])) box(g, plastic('#7a5a3a'), sx, y / 2, 0, .38, y, .38);
  const b = box(g, m, 0, y + h / 2, .25, w, h, .25); b.userData.sign = text; g.userData.board = b; return g;
}
function activeShot(t) { let s = shots[0]; for (const x of shots) if (x.t <= t) s = x; return s; }

// ------------------------------------------------------------ captions: one spoken word at a time
const capEl = $('cap'), vig = $('vig'), flashEl = $('flash'), fadeEl = $('fade'), gradeEl = $('c');
// a word the aligner gave (almost) no time would never be seen: its caption starts earlier (only the caption, not at())
const capS = [];
words.forEach((w, i) => { const nx = words[i + 1], end = nx ? Math.min(nx.s, w.e + .35) : w.e + .4;
  capS.push(end - w.s < .07 ? Math.min(w.s, Math.max(i ? capS[i - 1] + .1 : 0, end - .12)) : w.s); });
function caption(t) {
  let w = null, ws = 0;
  for (let i = 0; i < words.length; i++) { const x = words[i]; const end = i + 1 < words.length ? Math.min(capS[i + 1], x.e + .35) : x.e + .4; if (t >= capS[i] - .02 && t < end) { w = x; ws = capS[i]; break; } }
  const txt = w ? w.w.replace(/[",.;:!?]+$/g, '').replace(/^["]+/, '') : '';
  if (capEl.textContent !== txt) capEl.textContent = txt;
  const k = w ? clamp((t - ws) / .07, 0, 1) : 1; capEl.style.transform = `translate(-50%,-50%) scale(${.86 + .14 * k})`;
}

// ------------------------------------------------------------ frame
let curLook = null;
function seek(t) {
  const s = activeShot(t);
  for (const n in sets) sets[n].visible = n === s.set;
  const L = LOOKS[s.look || 'dusk']; if (curLook !== s.look) { applyLook(s.look || 'dusk'); curLook = s.look; }
  for (const n in actors) updateActor(actors[n], t, s.set);
  updateProps(t);
  if (s.each) s.each(t, s);
  const cm = camFor(s, t);
  camera.position.copy(cm.pos); camera.lookAt(cm.look); camera.fov = cm.fov; camera.updateProjectionMatrix();
  if (s.roll) camera.rotateZ(s.roll * DEG);
  // shadow camera fitted around the look point; practical point lights from the shot
  const sd = V(...(L.moon ? [.5, .7, -.4] : L.sun)).normalize();
  const ext = s.ext ?? 26, tx = 2 * ext / sun.shadow.mapSize.x, fw = sd.clone().negate(), rt = V(0, 1, 0).cross(fw).normalize(), upv = fw.clone().cross(rt).normalize(), sc = cm.look.clone();
  sc.addScaledVector(rt, Math.round(sc.dot(rt) / tx) * tx - sc.dot(rt)).addScaledVector(upv, Math.round(sc.dot(upv) / tx) * tx - sc.dot(upv));
  sun.target.position.copy(sc); sun.position.copy(sc).addScaledVector(sd, 120); Object.assign(sun.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, near: 1, far: 300 }); sun.shadow.camera.updateProjectionMatrix();
  pts.forEach((p, i) => { const q = s.lights?.[i]; if (q) { const set = sets[s.set]; const lv = q.house ? lightLevel(lightKeys.find((x) => x.h === q.house) || { keys: [] }, t) : 1; p.position.set(set.userData.ox + q.at[0], q.at[1], set.userData.oz + q.at[2]); p.intensity = (q.i ?? 30) * lv; p.distance = q.r ?? 18; p.color.set(q.color || '#ffc27a'); } else p.intensity = 0; });
  sky.position.copy(camera.position);
  // grade, flash, fade
  const g = s.grade === 'warm' ? 'sepia(.35) saturate(1.25) brightness(1.04) contrast(1.04)' : s.grade === 'cold' ? 'saturate(.8) hue-rotate(10deg)' : 'saturate(1.12) contrast(1.03)';
  if (gradeEl.style.filter !== g) gradeEl.style.filter = g;
  let fl = 0; for (const f of flashes) if (t >= f && t < f + .35) fl = Math.max(fl, 1 - (t - f) / .35); flashEl.style.opacity = fl;
  fadeEl.style.opacity = clamp((t - (DUR - .45)) / .45, 0, 1) * 0 + (t < .08 ? 1 - t / .08 : 0);
  caption(t);
  renderer.render(scene, camera);
}

function finish() {
  shots.sort((a, b) => a.t - b.t);
  for (let i = 0; i < shots.length; i++) { shots[i].dur = (shots[i + 1]?.t ?? DUR) - shots[i].t; if (!sets[shots[i].set]) throw new Error('shot at ' + shots[i].t + ': unknown set ' + shots[i].set); }
  for (const n in actors) if (!actors[n].track?.length) throw new Error('actor ' + n + ' has no actions');
  // automatic ambiences per look span (crickets at night, birds in the morning)
  let prevLook = null;
  for (const s of shots) { const amb = { night: 'crickets', interior: 'crickets', morning: 'birds' }[s.look] || null; if (amb && amb !== prevLook) sfx(s.t, amb, 1, { until: 'look' }); prevLook = amb; }
  const spans = []; for (let i = 0; i < shots.length; i++) { const amb = { night: 'crickets', interior: 'room', morning: 'birds', dusk: 'evening', golden: 'evening' }[shots[i].look] || 'evening'; const last = spans[spans.length - 1]; if (last && last.kind === amb && Math.abs(last.t1 - shots[i].t) < 1e-6) last.t1 = shots[i].t + shots[i].dur; else spans.push({ kind: amb, t0: shots[i].t, t1: shots[i].t + shots[i].dur }); }
  // sounds of things off screen (another set) are kept quieter, as in film sound continuity; footsteps follow their actor
  for (const x of sfxList) { const sh = activeShot(x.t); const st = x.who ? rootAt(actors[x.who], x.t)?.set : x.set; x.onScreen = !st || st === sh.set; if (!x.onScreen) x.gain *= x.who ? 0 : .35; }
  window.__sfx = sfxList.filter((x) => x.kind !== 'crickets' && x.kind !== 'birds' && x.gain > 0).sort((a, b) => a.t - b.t);
  window.__amb = spans;
  window.__cues = cues.sort((a, b) => a.t - b.t);
  window.__shots = shots.map((s) => ({ t: +s.t.toFixed(3), set: s.set, look: s.look, tag: s.tag || '' }));
  window.__stats = { shots: shots.length, meanShot: +(DUR / shots.length).toFixed(2), sfx: window.__sfx.length, actors: Object.keys(actors).length, sets: Object.keys(sets).length };
  window.__signCut = signCheck();
  window.__bt = { shots, camFor, updateActor, updateProps };   // read by precheck.mjs (framing checks)
  window.__timelines = { main: { seek, duration: DUR } };
  seek(0);
}

window.BT = { fitText, THREE, scene, camera, renderer, words, DUR, at, lineStart, lineEnd, lineWords, nLines, clamp, lerp, smooth, easeIO, hash, rnd, V, DEG,
  plastic, canvasTex, noiseTex, box, cyl, sph, glow, pool, place, sets, street, house, shop, tree, lamp, fence, car, room, armchair, tableLamp, person, actors, act, porchLight, door, windowLight, move,
  shot, flash, sfx, cue, LOOKS, finish, sign, walkMat, roadMat, grassMat, shade };
