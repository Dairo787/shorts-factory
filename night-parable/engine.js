// Night-parable drawing kit: maths helpers, the silhouette figure rig with rim light, poses, text and post effects.
export const TAU = Math.PI * 2, D2R = Math.PI / 180;
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, u) => a + (b - a) * u;
export const ss = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const eio = u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
export const eob = u => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
export const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
export const rgba = (c, a = 1) => `rgba(${(c[0] * 255) | 0},${(c[1] * 255) | 0},${(c[2] * 255) | 0},${a})`;

// ---------- poses (degrees; 0 = limb hanging down, + = towards facing direction) ----------
const BASE = { lean: 3, head: 0, uaF: -5, faF: 12, uaB: 6, faB: 12, thF: 2, rF: -3, thB: -2, rB: -3, bob: 0 };
const P = o => ({ ...BASE, ...o });
const br = (t, k = 0) => Math.sin(t * 1.6 + k) * 1.3;
const S = Math.sin;
export const POSE = {
  stand: (lt, s, t) => P({ lean: 3 + br(t, s.x0), uaF: -5 + br(t, 1), uaB: 6 - br(t, 2) }),
  wait: (lt, s, t) => P({ lean: 2 + br(t, s.ph || 0), head: 5, uaF: -3, uaB: 5 }),
  walk: (lt, s, t, ph) => { const sn = S(ph), c = Math.cos(ph); return P({ lean: 7, head: 3, thF: 25 * sn, rF: -(6 + 38 * Math.max(0, c)), thB: -25 * sn, rB: -(6 + 38 * Math.max(0, -c)), uaF: -26 * sn, faF: 24, uaB: 26 * sn, faB: 24 }); },
  showman: (lt, s, t) => P({ lean: -5, head: -10, uaF: 132 + 9 * S(t * 7), faF: 18, uaB: -132 - 9 * S(t * 7), faB: -18, bob: 0.018 * Math.max(0, S(t * 7)) }),
  cheer: (lt, s, t) => { const w = t * 8 + (s.ph || 0); return P({ lean: -3, head: -12, uaF: 158 + 18 * S(w), faF: 12, uaB: -158 + 18 * S(w + 1.3), faB: -12, bob: 0.03 * Math.max(0, S(w)) }); },
  phone: (lt, s, t) => P({ lean: 9, head: 24, uaF: 28, faF: 100 + 4 * S(t * 9), uaB: 22, faB: 96 }),
  sleep: (lt, s, t) => P({ lean: 64 + 1.5 * S(t * 1.4), head: 20, uaF: 74, faF: 76, uaB: 70, faB: 80, thF: 6, thB: -4 }),
  wake: () => P({ lean: 20, head: 6, uaF: 30, faF: 60, uaB: 25, faB: 60 }),
  look: (lt, s, t) => P({ lean: -2 + br(t), head: -9, uaF: -3, uaB: 4 }),
  slump: (lt, s, t) => P({ lean: 12 + br(t) * 0.6, head: 24, uaF: 2, faF: 6, uaB: 4, faB: 6 }),
  reach: () => P({ lean: -6, head: -18, uaF: 150, faF: 8, uaB: 6 }),
  take: () => P({ lean: 6, head: 8, uaF: 75, faF: 6, uaB: 6 }),
  give: () => P({ lean: 6, head: 8, uaF: 75, faF: 6, uaB: 6 }),
  pick: () => P({ lean: 20, head: 22, uaF: 55, faF: 6 }),
  hold: (lt, s, t) => P({ lean: 8, head: 30, uaF: 30, faF: 78, uaB: 6 }),
  proud: (lt, s, t) => P({ lean: -3 + br(t), head: -8, uaF: -6, uaB: 6 }),
  wipe: (lt, s, t) => P({ lean: 16, head: 10, uaF: 52 + 14 * S(lt * 5), faF: 28, uaB: 28, faB: 44 }),
  paint: (lt) => P({ lean: 10, head: 14, uaF: 78 + 16 * S(lt * 6.5), faF: 22 + 12 * S(lt * 6.5 + 1.2), uaB: 12, faB: 20 }),
  admire: (lt, s, t) => P({ lean: -5, head: 2, uaF: 4, faF: 40, uaB: 8, faB: 15 }),
  umbrella: (lt, s, t) => P({ lean: 4 + br(t) * 0.5, head: 4, uaF: 30, faF: 118, uaB: 6 }),
  umbrellaGive: () => P({ lean: 6, head: 6, uaF: 30, faF: 118, uaB: 72, faB: 6 }),
  write: (lt) => P({ lean: 26, head: 22, uaF: 42 + 3 * S(lt * 15), faF: 72 + 5 * S(lt * 11), uaB: 34, faB: 62 }),
  stretch: (lt) => { const u = ss(0, 0.45, lt); return P({ lean: -7 * u, head: -14 * u, uaF: lerp(-5, 168, u), faF: 4, uaB: lerp(6, -168, u), faB: -4 }); },
  hammer: (lt, s, t) => {
    let up = ss(0, 0.3, lt);                                    // raise before the first hit
    for (const h of s.hits || []) { const d = t - h; if (d >= -0.32 && d < 0.4) up = d < 0 ? Math.min(up, 1 - ss(-0.06, 0, d)) : ss(0.06, 0.3, d); }
    if (s.hits && t > s.hits[s.hits.length - 1] + 0.06) up = 0.15;
    return P({ lean: -4, head: -16, uaF: 128 + 42 * up, faF: -14 + 62 * up, uaB: 20, faB: 20 });
  },
  hammerLow: (lt, s, t) => {                                  // on a ladder, hammering a rung at shin height
    let up = ss(0, 0.3, lt);
    for (const h of s.hits || []) { const d = t - h; if (d >= -0.32 && d < 0.4) up = d < 0 ? Math.min(up, 1 - ss(-0.06, 0, d)) : ss(0.06, 0.3, d); }
    if (s.hits && t > s.hits[s.hits.length - 1] + 0.06) up = 0.15;
    return P({ lean: 22, head: 26, uaF: 30 + 75 * up, faF: 20 + 40 * up, uaB: 150, faB: 12, thF: 38, rF: -70, thB: 38, rB: -70 });
  },
  lay: (lt, s, t) => { const u = (Math.sin(lt * Math.PI * 2 / (s.per || 0.9)) + 1) / 2; return P({ lean: 8 + 26 * u, head: 14 + 10 * u, uaF: 40 + 30 * u, faF: 30 - 20 * u, uaB: 20, faB: 30, thF: 4 + 10 * u, rF: -10 * u }); },   // bending to lay bricks
  cheer2: (lt) => { const u = ss(0, 0.35, lt); return P({ lean: -7 * u, head: -22 * u, uaF: lerp(-5, 115, u), faF: 25, uaB: lerp(6, -115, u), faB: -25 }); },
  serve: (lt, s, t) => P({ lean: 10, head: 8, uaF: 48 + 10 * S(lt * 2.6), faF: 40, uaB: 20, faB: 34 }),
  sit: (lt, s, t) => P({ lean: 4 + br(t, s.ph || 0), head: 8, thF: 85, rF: -85, thB: 80, rB: -80, uaF: 40, faF: 62 + 8 * S(t * 2 + (s.ph || 0)), uaB: 35, faB: 55, sit: 0.27 }),
  drop: (lt, s, t) => ({ ...POSE.sit(lt, s, t), uaF: 66 + 20 * Math.sin(lt * Math.PI * 2 / 0.3), faF: 18, head: 18, lean: 12 }),   // seated, dropping coins in a jar every 0.3 s
  climb: (lt, s, t) => { const w = (s.rate || 5) * lt, a = Math.sin(w); return P({ lean: -2, head: -8, uaF: 150 + 14 * a, faF: 12, uaB: 145 - 14 * a, faB: 10, thF: 38 + 22 * a, rF: -70 - 10 * a, thB: 38 - 22 * a, rB: -70 + 10 * a }); },
  fall: (lt, s, t) => P({ lean: -40 - 50 * ss(0, 0.5, lt), head: -20, uaF: 150 + 20 * Math.sin(lt * 25), faF: 30, uaB: -150 - 20 * Math.sin(lt * 23), faB: -30, thF: 40, rF: -40, thB: -10, rB: -30 }),
  lie: (lt, s, t) => P({ lean: -86, head: -4 + br(t) * 0.5, uaF: -70, faF: 10, uaB: -110, faB: 5, thF: 84, rF: -4, thB: 80, rB: -2 }),
  kneel: () => P({ lean: 24, head: 10, thF: 70, rF: -95, thB: -15, rB: -95, uaF: 30, faF: 40, uaB: 10, faB: 20 }),
  laugh: (lt, s, t) => { const w = t * 14 + (s.ph || 0); return P({ lean: -10 + 5 * Math.sin(w), head: -22, uaF: 38, faF: 95, uaB: 34, faB: 98, bob: 0.012 * Math.abs(Math.sin(w)) }); },
  point: (lt, s, t) => P({ lean: -6, head: -10 + 2 * Math.sin(t * 14), uaF: 100, faF: 6, uaB: 30, faB: 90 }),
};
export function blendPose(a, b, u) { const o = {}; for (const k in b) o[k] = a[k] == null || b[k] == null ? b[k] : lerp(a[k], b[k], u); return o; }

// ---------- rig ----------
export function joints(x, y, H, face, p, lift = 0) {
  const L = 0.245 * H, T = 0.30 * H, UA = 0.165 * H, FA = 0.16 * H, HR = 0.092 * H;
  const d = a => [Math.sin(a * D2R) * face, Math.cos(a * D2R)];
  const up = a => [Math.sin(a * D2R) * face, -Math.cos(a * D2R)];
  const vF = L * Math.cos(p.thF * D2R) + L * Math.cos((p.thF + p.rF) * D2R);
  const vB = L * Math.cos(p.thB * D2R) + L * Math.cos((p.thB + p.rB) * D2R);
  const hipY = (p.sit != null ? y - p.sit * H : y - Math.max(vF, vB)) - (p.bob || 0) * H - lift;
  const hip = [x, hipY];
  const tu = up(p.lean), neck = [hip[0] + tu[0] * T, hip[1] + tu[1] * T];
  const hu = up(p.lean + p.head), hd = HR + 0.025 * H, hc = [neck[0] + hu[0] * hd, neck[1] + hu[1] * hd];
  const sh = [neck[0] - tu[0] * 0.035 * H, neck[1] - tu[1] * 0.035 * H];
  const arm = (ua, fa) => { const a = d(ua), b = d(ua + fa); const e = [sh[0] + a[0] * UA, sh[1] + a[1] * UA]; return [e, [e[0] + b[0] * FA, e[1] + b[1] * FA]]; };
  const leg = (th, r) => { const a = d(th), b = d(th + r); const k = [hip[0] + a[0] * L, hip[1] + a[1] * L]; return [k, [k[0] + b[0] * L, k[1] + b[1] * L]]; };
  const [eF, hF] = arm(p.uaF, p.faF), [eB, hB] = arm(p.uaB, p.faB), [kF, fF] = leg(p.thF, p.rF), [kB, fB] = leg(p.thB, p.rB);
  return { x, y: y - lift, H, face, p, hip, neck, hc, HR, sh, eF, hF, eB, hB, kF, fF, kB, fB, faDir: d(p.uaF + p.faF) };
}
// Point the front arm straight at a world target (simple IK); returns the angle to use for uaF.
export function aimArm(J, tx, ty) { const dx = (tx - J.sh[0]) * J.face, dy = ty - J.sh[1]; return Math.atan2(dx, dy) / D2R; }

function poly(g, pts) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.stroke(); }
function figPath(g, J, col, cap) {
  const H = J.H; g.strokeStyle = col; g.fillStyle = col; g.lineCap = 'round'; g.lineJoin = 'round';
  g.lineWidth = 0.066 * H;
  poly(g, [J.sh, J.eB, J.hB]); poly(g, [J.hip, J.kB, J.fB]); poly(g, [J.hip, J.kF, J.fF]);
  g.lineWidth = 0.1 * H; poly(g, [J.hip, J.neck]);
  g.lineWidth = 0.066 * H; poly(g, [J.sh, J.eF, J.hF]);
  g.beginPath(); g.arc(J.hc[0], J.hc[1], J.HR, 0, TAU); g.fill();
  if (cap) {
    const f = J.face, c = J.hc, R = J.HR;
    g.beginPath(); g.arc(c[0], c[1] - R * 0.08, R * 1.07, Math.PI, TAU); g.fill();
    g.lineWidth = 0.028 * H; g.beginPath(); g.moveTo(c[0], c[1] - R * 0.2); g.lineTo(c[0] + f * R * 1.8, c[1] - R * 0.08); g.stroke();
  }
}
// rims: [{dx,dy (unit dir to light), a, col}]
export function drawFigure(g, J, rims, opt = {}) {
  const H = J.H;
  if (!opt.noShadow) {
    g.save(); g.translate(J.x, J.y + 0.012 * H); g.scale(1, 0.16);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, 0.24 * H);
    gr.addColorStop(0, 'rgba(0,0,0,0.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 0.24 * H, 0, TAU); g.fill(); g.restore();
  }
  for (const r of rims) {
    if (r.a < 0.02) continue;
    g.save(); g.globalAlpha = Math.min(1, r.a); g.translate(r.dx * 0.024 * H, r.dy * 0.024 * H); figPath(g, J, r.col, opt.cap); g.restore();
  }
  figPath(g, J, opt.dark || '#0a090c', opt.cap);
}

// ---------- shapes & text ----------
export function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
export function textRow(g, parts, cx, y, size, weight = 800, fam = 'IT') {
  g.font = `${weight} ${size}px ${fam}`; let w = 0; for (const [s] of parts) w += g.measureText(s).width;
  let x = cx - w / 2; for (const [s, c] of parts) { g.fillStyle = c; g.fillText(s, x, y); x += g.measureText(s).width; } return w;
}

// ---------- post ----------
export function makeGrain(n = 6) {
  const out = []; const R = rng(99);
  for (let k = 0; k < n; k++) {
    const c = document.createElement('canvas'); c.width = 540; c.height = 960; const g = c.getContext('2d');
    const im = g.createImageData(540, 960); const d = im.data;
    for (let i = 0; i < d.length; i += 4) { const v = 128 + (R() + R() + R() - 1.5) * 120; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
    g.putImageData(im, 0, 0); out.push(c);
  }
  return out;
}
export function makeVignette() {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const g = c.getContext('2d');
  const gr = g.createRadialGradient(540, 900, 380, 540, 960, 1250);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.18)'); gr.addColorStop(1, 'rgba(0,0,0,0.78)');
  g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); return c;
}
