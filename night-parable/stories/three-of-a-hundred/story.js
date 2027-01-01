// "Three of a Hundred": one room at night. Left: front door with a mail slot and a window on the street; middle: a table
// under a pendant lamp where each payday bursts into ten stacks of ten coins; right: a shelf with a glass SAVED jar.
// Coins fly back out of the slot (spent) or into the jar (kept). Timing in timeline.js.
import * as T from './timeline.js';
import { TAU, clamp, lerp, ss, eob, rgba, GOLD, WHITE, rr, camAt, shotAt, charAt, figure, initPost, frame, toScreen,
  makeSkyline, glass, glow, reflection, bulbGlass, bulbE, dust, sparks, block, tag, closing, textRow, shadowText } from '../../lib/night.js';

const F = T.FEET, X0 = -300, X1 = 1500, TOP = 700, FLY = 0.45;
const DOOR = { x0: 172, x1: 290, y0: 1100 }, WIN = { x: 322, y: 880, w: 200, h: 190 }, LAMP_X = 630, SHELF_Y = T.JAR[1];
const ENV = [630, T.TABLE.y - 16];
let SKY;
export function init() { initPost(); SKY = makeSkyline(900, 63); }
const cold = t => ss(T.BAD1 + 0.3, T.BAD1 + 1.0, t) * (1 - ss(T.P2 - 0.2, T.P2 + 0.6, t));

// ---------- coins ----------
function coinAt(p, i, t) {   // -> null | { x, y, fly, gold, s }
  const arr = p.t + (p.show ? 0.7 : 0.08) * i / 100, n = 99 - i;
  const lv = T.leaveTime(p, n), kept = n < p.keep;
  if (t < arr || t >= lv + FLY) return null;
  const home = T.coinHome(i);
  if (t < lv) { const u = clamp((t - arr) / 0.18); return { x: home[0], y: home[1] - 10 * (1 - eob(u)), s: 0.6 + 0.4 * eob(u), gold: false }; }
  const u = (t - lv) / FLY, e = ss(0, 1, u), to = kept ? [T.JAR[0], T.JAR[1] - 70] : T.SLOT, arc = kept ? 160 : 120;
  return { x: lerp(home[0], to[0], e), y: lerp(home[1], to[1], e) - arc * 4 * u * (1 - u), fly: true, gold: kept, s: 1 - (kept ? 0 : 0.35 * e) };
}
function coins(t, fn) { for (const p of T.PAYS) { if (t < p.t - 0.05 || t > p.drain + p.dur + 1.5 && t > (p.keepT || 0) + 1.5) continue; for (let i = 0; i < 100; i++) { const c = coinAt(p, i, t); if (c) fn(c); } } }
function coinSide(g, x, y, s) {   // a coin seen from the side on a stack
  g.fillStyle = '#c88a2a'; rr(g, x - 13 * s, y - 3.2 * s, 26 * s, 6.4 * s, 3 * s); g.fill();
  g.fillStyle = '#f2c060'; g.fillRect(x - 11 * s, y - 3 * s, 22 * s, 2 * s);
}
function coinFly(g, x, y, s) { g.fillStyle = '#f0b848'; g.beginPath(); g.arc(x, y, 9 * s, 0, TAU); g.fill(); g.fillStyle = '#a87420'; g.beginPath(); g.arc(x, y, 5 * s, 0, TAU); g.fill(); }
// payout: coins from the jar to the bill on the table
function payoutCoins(t, fn) { for (let k = 0; k < 12; k++) { const t0 = T.PAYOUT + k * 0.07, u = (t - t0) / 0.5; if (u < 0 || u > 1) continue; const e = ss(0, 1, u);
  fn(lerp(T.JAR[0], ENV[0] + 20, e), lerp(T.JAR[1] - 70, ENV[1] - 10, e) - 150 * 4 * u * (1 - u)); } }

// ---------- props ----------
function jar(g, t) {
  const [x, y] = T.JAR, w = 66, h = 90, n = T.jarCoins(t), f = Math.min(0.92, n / 78);
  g.fillStyle = 'rgba(200,220,230,0.12)'; rr(g, x - w / 2, y - h, w, h, 10); g.fill();
  if (f > 0) { g.save(); rr(g, x - w / 2 + 3, y - h + 3, w - 6, h - 6, 8); g.clip(); g.fillStyle = '#e0a03a'; g.fillRect(x - w / 2, y - 3 - (h - 8) * f, w, (h - 8) * f);
    g.fillStyle = 'rgba(255,230,160,0.6)'; for (let k = 0; k < Math.min(11, n / 7); k++) g.fillRect(x - w / 2 + 8 + (k % 3) * 17, y - 12 - k * 7, 11, 3); g.restore(); }
  g.strokeStyle = 'rgba(220,235,245,0.5)'; g.lineWidth = 3; rr(g, x - w / 2, y - h, w, h, 10); g.stroke(); g.fillStyle = '#5a4a3a'; g.fillRect(x - w / 2 + 4, y - h - 8, w - 8, 9);
  g.fillStyle = '#e8e2d4'; g.fillRect(x - 26, y - 56, 52, 20); g.fillStyle = '#3a2a1a'; g.font = '800 13px IT'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SAVED', x, y - 46);
}
function envelope(g, x, y, s, red, gold) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = gold ? '#f0c060' : '#efe6d6'; g.fillRect(-34, -20, 68, 40);
  g.strokeStyle = gold ? '#8a6420' : '#c8302a'; g.lineWidth = 3; g.beginPath(); g.moveTo(-34, -20); g.lineTo(0, 4); g.lineTo(34, -20); g.stroke();
  if (red && !gold) { g.fillStyle = '#c8302a'; g.fillRect(-34, 10, 68, 10); }
  g.restore();
}
function payEnvelope(g, t) {   // gold pay envelope: slot -> table, bursts into the coins
  for (const p of T.PAYS) { const a = p.t - (p.show ? 0.55 : 0.2), u = (t - a) / (p.t - a); if (u < 0 || u > 1.15) continue;
    const e = ss(0, 1, Math.min(1, u)), x = lerp(T.SLOT[0], 640, e), y = lerp(T.SLOT[1], T.TABLE.y - 30, e) - 110 * 4 * Math.min(1, u) * (1 - Math.min(1, u));
    g.save(); g.globalAlpha = 1 - ss(1, 1.15, u); g.translate(x, y); g.scale(0.8, 0.8); g.fillStyle = '#e8b850'; g.fillRect(-30, -18, 60, 36);
    g.strokeStyle = '#8a6420'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-30, -18); g.lineTo(0, 4); g.lineTo(30, -18); g.stroke(); g.restore(); }
}
function billPos(t0, t) { const u = clamp((t - t0 + 0.5) / 0.5), e = ss(0, 1, u); return [lerp(T.SLOT[0], ENV[0], e), lerp(T.SLOT[1], ENV[1], e) - 120 * 4 * u * (1 - u), u]; }
function bills(g, t) {
  if (t >= T.BAD1 - 0.5 && t < T.P2 + 0.1) { const [x, y] = billPos(T.BAD1, t); g.save(); g.globalAlpha = 1 - ss(T.P2 - 0.3, T.P2 + 0.1, t); envelope(g, x, y, 1.1, true, false); g.restore(); }
  if (t >= T.BAD2 - 0.5) { const [x, y] = billPos(T.BAD2, t); envelope(g, x, y, 1.1, true, t >= T.PAID); }
}

// ---------- set ----------
function world(g, t) {
  g.fillStyle = '#0c0a0c'; g.fillRect(X0, -800, X1 - X0, TOP + 800);
  const bw = g.createLinearGradient(0, TOP, 0, F); bw.addColorStop(0, '#2e2622'); bw.addColorStop(1, '#3e3029'); g.fillStyle = bw; g.fillRect(X0, TOP, X1 - X0, F - TOP);
  g.fillStyle = 'rgba(255,225,190,0.03)'; for (let x = X0; x < X1; x += 64) g.fillRect(x, TOP, 28, F - TOP);
  g.fillStyle = '#1e1714'; g.fillRect(X0, TOP - 22, X1 - X0, 22); g.fillStyle = '#4a3a30'; g.fillRect(X0, F - 30, X1 - X0, 30);
  const fl = g.createLinearGradient(0, F, 0, F + 300); fl.addColorStop(0, '#4a3628'); fl.addColorStop(1, '#16100c'); g.fillStyle = fl; g.fillRect(X0, F, X1 - X0, 800);
  g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 2; for (let y = F + 22, k = 0; y < F + 500; y += 22 + k * 7, k++) { g.beginPath(); g.moveTo(X0, y); g.lineTo(X1, y); g.stroke(); }
  g.fillStyle = '#3a2a40'; g.beginPath(); g.moveTo(380, F + 14); g.lineTo(900, F + 14); g.lineTo(960, F + 120); g.lineTo(320, F + 120); g.fill();
  // door with mail slot
  g.fillStyle = '#1a1210'; g.fillRect(DOOR.x0 - 12, DOOR.y0 - 12, DOOR.x1 - DOOR.x0 + 24, F - DOOR.y0 + 12);
  g.fillStyle = '#4a3020'; g.fillRect(DOOR.x0, DOOR.y0, DOOR.x1 - DOOR.x0, F - DOOR.y0);
  g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 3; g.strokeRect(DOOR.x0 + 16, DOOR.y0 + 20, DOOR.x1 - DOOR.x0 - 32, 110); g.strokeRect(DOOR.x0 + 16, DOOR.y0 + 190, DOOR.x1 - DOOR.x0 - 32, 130);
  g.fillStyle = '#c8a050'; g.beginPath(); g.arc(DOOR.x1 - 18, 1300, 6, 0, TAU); g.fill();
  g.fillStyle = '#0a0808'; g.fillRect(DOOR.x0 + 28, T.SLOT[1] - 6, 62, 12); g.fillStyle = '#b89040'; g.fillRect(DOOR.x0 + 26, T.SLOT[1] - 9, 66, 3);
  // window on the street
  const sk = g.createLinearGradient(0, WIN.y, 0, WIN.y + WIN.h); sk.addColorStop(0, '#1d2556'); sk.addColorStop(1, '#5d4270'); g.fillStyle = '#17110f'; g.fillRect(WIN.x - 12, WIN.y - 12, WIN.w + 24, WIN.h + 24);
  g.fillStyle = sk; g.fillRect(WIN.x, WIN.y, WIN.w, WIN.h);
  g.save(); g.beginPath(); g.rect(WIN.x, WIN.y, WIN.w, WIN.h); g.clip(); g.drawImage(SKY, WIN.x - 300, WIN.y + WIN.h - 170, 900, 220); g.restore();
  glass(g, WIN.x, WIN.y, WIN.w, WIN.h); g.fillStyle = '#2b2522'; g.fillRect(WIN.x - 18, WIN.y + WIN.h + 10, WIN.w + 36, 10);
  // table
  const TB = T.TABLE; g.fillStyle = '#5a3e2a'; g.fillRect(TB.x0 - 10, TB.y, TB.x1 - TB.x0 + 20, 16); g.fillStyle = 'rgba(255,220,180,0.18)'; g.fillRect(TB.x0 - 10, TB.y, TB.x1 - TB.x0 + 20, 3);
  g.fillStyle = '#2e2018'; g.fillRect(TB.x0, TB.y + 16, 12, F - TB.y - 16); g.fillRect(TB.x1 - 12, TB.y + 16, 12, F - TB.y - 16); g.fillRect(TB.x0 + 10, TB.y + 16, TB.x1 - TB.x0 - 20, 10);
  // shelf + jar
  g.fillStyle = '#5a4030'; g.fillRect(T.JAR[0] - 80, SHELF_Y, 160, 10); g.fillStyle = '#2a1e16'; g.fillRect(T.JAR[0] - 68, SHELF_Y + 10, 8, 18); g.fillRect(T.JAR[0] + 60, SHELF_Y + 10, 8, 18);
  jar(g, t);
  // pendant lamp
  g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(LAMP_X, TOP); g.lineTo(LAMP_X, 860); g.stroke();
  g.fillStyle = '#2a2420'; g.beginPath(); g.moveTo(LAMP_X - 40, 894); g.lineTo(LAMP_X + 40, 894); g.lineTo(LAMP_X + 20, 858); g.lineTo(LAMP_X - 20, 858); g.fill(); bulbGlass(g, LAMP_X, 900, 1);
}

// ---------- lights ----------
function lights(t) {
  const pts = [], c = cold(t), lv = 1 - 0.6 * c;
  pts.push({ x: LAMP_X, y: 980, r: 640, c: [1, 0.78, 0.52], I: 0.78 * lv });
  pts.push({ x: 600, y: 900, r: 900, c: [0.5, 0.58, 1], I: 0.14 + 0.32 * c });
  const n = T.jarCoins(t); if (n > 0) pts.push({ x: T.JAR[0], y: T.JAR[1] - 40, r: 340, c: [1, 0.75, 0.4], I: 0.25 + 0.45 * Math.min(1, n / 72) });
  if (t > T.BAD1 && t < T.P2) pts.push({ x: ENV[0], y: ENV[1], r: 260, c: [1, 0.25, 0.2], I: 0.35 * ss(T.BAD1, T.BAD1 + 0.5, t) * (1 - ss(T.P2 - 0.4, T.P2, t)) });
  return { pts, rects: [] };
}

// ---------- frame ----------
export function drawFrame(g, t) {
  const cam = camAt(T.SHOTS, t), st = charAt(T.HERO, t), L = lights(t), c = cold(t);
  frame(g, t, T.FPS, {
    cam, L, amb: [lerp(0.5, 0.34, c), lerp(0.46, 0.38, c), lerp(0.58, 0.62, c)],
    world: g2 => world(g2, t),
    items: [
      { y: 1430, d: g2 => { coins(t, k => { if (!k.fly) coinSide(g2, k.x, k.y, k.s); }); bills(g2, t); payEnvelope(g2, t); } },
      { y: 1440, d: g2 => { if (st) figure(g2, st, L, { cap: true }); } },
      { y: 1441, d: g2 => { coins(t, k => { if (k.fly) coinFly(g2, k.x, k.y, k.s); }); payoutCoins(t, (x, y) => coinFly(g2, x, y, 1)); } },
    ],
    emissive: g2 => {
      const lv = 1 - 0.6 * c; bulbE(g2, LAMP_X, 900, 0.85 * lv, 1); reflection(g2, LAMP_X, 0.5 * lv, [1, 0.8, 0.55], 120, t, F + 6);
      coins(t, k => { if (k.gold) glow(g2, k.x, k.y, 34, [1, 0.8, 0.45], 0.8); });
      payoutCoins(t, (x, y) => glow(g2, x, y, 34, [1, 0.8, 0.45], 0.8));
      const n = T.jarCoins(t); if (n > 0) glow(g2, T.JAR[0], T.JAR[1] - 45, 130, [1, 0.75, 0.4], 0.2 + 0.35 * Math.min(1, n / 72));
      if (t >= T.DROP - 0.05 && t < T.DROP + 1.2) { const a = 1 - (t - T.DROP) / 1.2; glow(g2, T.JAR[0] - 120, T.JAR[1] - 80, 520, [1, 0.78, 0.4], 0.75 * a); }
      sparks(g2, T.JAR[0], T.JAR[1] - 70, T.DROP + 0.45, t, [1, 0.85, 0.5], 22, 0.9);
      if (t > T.BAD1 && t < T.P2) glow(g2, ENV[0], ENV[1], 110, [1, 0.25, 0.2], 0.45 * ss(T.BAD1, T.BAD1 + 0.4, t) * (1 - ss(T.P2 - 0.4, T.P2, t)));
      if (t > T.BAD2 && t < T.PAID) glow(g2, ENV[0], ENV[1], 110, [1, 0.25, 0.2], 0.4 * ss(T.BAD2, T.BAD2 + 0.4, t));
      if (t >= T.PAID) { glow(g2, ENV[0], ENV[1], 160, [1, 0.8, 0.4], 0.35 + 0.6 * (1 - ss(T.PAID, T.PAID + 1, t))); sparks(g2, ENV[0], ENV[1], T.PAID, t, [1, 0.85, 0.5], 22, 0.9); }
    },
    particles: g2 => { g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalCompositeOperation = 'lighter'; dust(g2, t); g2.globalCompositeOperation = 'source-over'; },
    ui: g2 => ui(g2, t, cam),
  });
}

// ---------- text ----------
function tagW(g, label, z) { g.save(); g.font = '700 28px IN'; g.letterSpacing = '1.5px'; const w = (g.measureText(label).width + 34) * (0.8 + 0.2 * Math.min(z, 2.2)); g.restore(); return w; }
function counter(g, t, parts, t0, t1, y, size = 90) {
  if (t < t0 || t > t1) return; const a = ss(t0, t0 + 0.2, t) * (1 - ss(t1 - 0.25, t1, t));
  g.save(); g.globalAlpha = a; g.translate(540, y); shadowText(g, true); textRow(g, parts, 0, 0, size); g.restore();
}
function ui(g, t, cam) {
  const z = cam[2], zt = Math.min(z, 1.6), id = shotAt(T.SHOTS, t).id;
  const put = (sx, sy, label, t0, gold) => { const w = tagW(g, label, zt); tag(g, clamp(sx, 65 + w / 2 + 6, 1015 - w / 2 - 6), clamp(sy, 160, 1490), label, t0, t, zt, gold); };
  const wtag = (x, y, label, t0, gold, tEnd = 99) => { if (t >= tEnd || t < t0) return; const [sx, sy] = toScreen(cam, x, y); put(sx, sy, label, t0, gold); };
  const groupTags = p => p.groups.forEach(([name, n], k) => wtag(T.SLOT[0] + 10, 1040 - k * 62, `${name} -${T.money(n * 20)}`, p.drain + k * p.dur / 4, false));
  const P1 = T.PAYS[0], P2 = T.PAYS.find(p => p.t === T.P2);
  if (id === 'room') {
    block(g, t, 0.3, T.DRAIN1 - 0.05, [[['PAY DAY: ', WHITE], ['$2,000', GOLD]], [['= 100 COINS.', WHITE]]], 300, 88, 104);
    wtag(640, 1200, '1 COIN = $20', 1.9, false, T.DRAIN1);
    block(g, t, T.DRAIN1 + 0.05, T.FAST1[0], [[['ALL 100 ', WHITE], ['GO OUT.', GOLD]]], 300, 88, 0);
    if (t >= T.DRAIN1) groupTags(P1);
    wtag(640, 1200, 'LEFT $0', T.DRAIN1 + P1.dur + 0.3, false);
    wtag(T.JAR[0], T.JAR[1] - 130, 'SAVED $0', 1.5, false);
  }
  if (id === 'fast1') {
    counter(g, t, [['MONTH ', WHITE], [String(T.monthAt(t, false)), GOLD]], T.FAST1[0] + 0.05, T.BAD1 - 0.05, 300, 104);
    counter(g, t, [['LEFT ', WHITE], ['$0', GOLD], [' EVERY MONTH', WHITE]], T.FAST1[0] + 0.2, T.BAD1 - 0.05, 420, 64);
    wtag(T.JAR[0], T.JAR[1] - 130, 'SAVED $0', T.FAST1[0], false);
  }
  if (id === 'bad1') {
    block(g, t, T.BAD1 + 0.05, T.CARD, [[['THEN A ', WHITE], ['BAD DAY.', GOLD]]], 300, 92, 0);
    wtag(ENV[0], ENV[1] - 70, 'CAR REPAIR $600', T.BAD1 + 0.3, false, T.CARD);
    block(g, t, T.CARD + 0.05, T.P2, [[['NOTHING ', WHITE], ['SET ASIDE.', GOLD]]], 300, 88, 0);
    wtag(T.JAR[0], T.JAR[1] - 130, 'SAVED $0', T.BAD1 + 0.9, false);
    wtag(ENV[0], ENV[1] - 70, 'ON THE CARD -$600', T.CARD + 0.3, false);
  }
  if (id === 'rule') {
    block(g, t, T.P2 + 0.05, T.DRAIN2 - 0.05, [[['NEW ', WHITE], ['RULE.', GOLD]], [['TAKE 3 OF 100 FIRST.', WHITE]]], 300, 84, 100);
    wtag(T.JAR[0], T.JAR[1] - 130, '+$60', T.DROP + 0.55, true);
    block(g, t, T.DRAIN2 + 0.05, T.FAST2[0], [[['THE OTHER 97', WHITE]], [['STILL ', WHITE], ['PAY FOR LIFE.', GOLD]]], 300, 80, 96);
    if (t >= T.DRAIN2) groupTags(P2);
  }
  if (id === 'fast2') {
    counter(g, t, [['MONTH ', WHITE], [String(T.monthAt(t, true)), GOLD]], T.FAST2[0] + 0.05, T.BAD2 - 0.05, 300, 104);
    counter(g, t, [['SAVED ', WHITE], [T.money(60 * T.monthAt(t, true)), GOLD]], T.FAST2[0] + 0.2, T.BAD2 - 0.05, 420, 80);
    wtag(T.JAR[0], T.JAR[1] - 130, '3 COINS A MONTH', T.FAST2[0] + 0.3, true);
  }
  if (id === 'bad2') {
    block(g, t, T.BAD2 + 0.05, T.PAID, [[['SAME ', WHITE], ['BAD DAY.', GOLD]]], 300, 92, 0);
    wtag(ENV[0], ENV[1] - 70, 'CAR REPAIR $600', T.BAD2 + 0.3, false, T.PAID);
    block(g, t, T.PAID + 0.05, T.CLOSE, [[['THE JAR ', WHITE], ['PAYS IT.', GOLD]]], 300, 92, 0);
    wtag(ENV[0], ENV[1] - 70, 'PAID. NO DEBT.', T.PAID + 0.1, true);
    wtag(T.JAR[0], T.JAR[1] - 130, 'SAVED ' + T.money(T.savedAt(t)), T.BAD2 + 0.3, true);
  }
  closing(g, t, T.CLOSE, [[['3 OF EVERY 100.', WHITE]], [['SET THEM ', WHITE], ['ASIDE FIRST.', GOLD]]], 300, 76, 96);
}
