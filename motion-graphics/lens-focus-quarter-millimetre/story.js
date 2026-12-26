// InfoMotion Daily: "A Quarter Millimetre Focuses a Lens From the Horizon to 10 Metres" (lens-focus-quarter-millimetre, 2026-12-26).
// One scene per line, cuts on line starts, every cue on a spoken word. The lens, sensor, camera body, coin and extension tube
// are generic flat drawings (no brand, not to scale). Figures follow writing/02-claim-ledger.md: thin-lens arithmetic for an
// example 50 mm lens that moves all its glass (10 m: 0.25 mm; 1 m: 2.6 mm; coin at 10 cm: glass at 100 mm, 50 mm of travel).
'use strict';
(() => {
const { S, DUR, tl, gsap, $, add, AMB, CYN, COR, WHT, NAVY, GREY, DIM, w, at, lineS, clamp, smooth, X, tw, camV, cam, drawIn,
  pop, fadeIn, fadeOut, ticker, count, tag, showTag, brackets, showBr, readout, corner, showCorner, scene, show, cutPop, num, countUp,
  graph, drawGraph, arrow, showArrow, kword } = M;

const NL = S.lines.length;
const T = {}; for (let i = 1; i <= NL; i++) { const k = 'L' + String(i).padStart(2, '0'); T[k] = lineS(k); }
T.END = DUR;
const GLASS = '#7FD3E6', BARREL = '#C9D1E0', STEEL = '#7C86A6', DARK = '#0B1029', PANEL = '#1C2654';
const AY = 640;                                         // optical axis
const mm = (v, d = 2) => v.toFixed(d) + ' mm';

// ---------- shared drawings ----------
// side-on lens block centred at 0,0 (scale k): barrel outline with three glass elements
function lensSVG(id, k = 1) {
  const el = (x, h, wd) => `<path d="M${x},${-h} Q${x + wd},0 ${x},${h} Q${x - wd},0 ${x},${-h} Z" fill="${GLASS}" fill-opacity=".45" stroke="${GLASS}" stroke-width="4"/>`;
  return `<g id="${id}"><g transform="scale(${k})">
    <rect x="-92" y="-160" width="184" height="320" rx="22" fill="${PANEL}" fill-opacity=".55" stroke="${BARREL}" stroke-width="5"/>
    <rect x="-92" y="-160" width="184" height="26" rx="10" fill="${BARREL}" opacity=".5"/><rect x="-92" y="134" width="184" height="26" rx="10" fill="${BARREL}" opacity=".5"/>
    <g id="${id}e0">${el(-52, 118, 30)}</g><g id="${id}e1">${el(0, 104, 22)}</g><g id="${id}e2">${el(50, 96, 26)}</g></g></g>`;
}
function sensorSVG(x, h = 150) {                         // sensor plate on the axis, with a body hint behind it
  return `<rect x="${x + 14}" y="${AY - h - 40}" width="${1040 - x}" height="${2 * h + 80}" rx="24" fill="${DARK}" stroke="#33438A" stroke-width="3"/>
    <rect x="${x - 10}" y="${AY - h}" width="22" height="${2 * h}" rx="6" fill="#2E5BD6" stroke="#79A0F6" stroke-width="4"/>`;
}
const COIN = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#B8A165" stroke="${AMB}" stroke-width="5"/>
  <circle cx="${cx}" cy="${cy}" r="${r * .74}" fill="none" stroke="#E6D59A" stroke-width="3" stroke-dasharray="6 6"/>`;
// n ray paths, updated by setRays: parallel (src null) or from a point; through the lens plane at Lx, to an image point (Fx, AY)
function rays(parent, id, n, col = CYN) {
  let m = ''; for (let i = 0; i < n; i++) m += `<path id="${id}${i}" d="" stroke="${col}" stroke-width="4" fill="none" stroke-dasharray="16 10" opacity=".9"/>`;
  add(parent, m);
}
function setRays(id, n, src, Lx, Fx, half, xEnd, dash = 0) {
  for (let i = 0; i < n; i++) {
    const hy = AY - half + (2 * half) * i / (n - 1);
    const sx = src ? src[0] : 70, sy = src ? src[1] : hy;
    const u = (xEnd - Lx) / (Fx - Lx), ex = xEnd, ey = hy + (AY - hy) * u;   // continue the line from lens to image out to xEnd
    const el = $(id + i); el.setAttribute('d', `M${sx},${sy} L${Lx},${hy} L${ex.toFixed(1)},${ey.toFixed(1)}`);
    el.style.strokeDashoffset = -dash;
  }
}

// =============== A (L01): lens and sensor; travel readout lands on 0.25 mm, focus readout runs to 10 m ===============
const A = scene('A');
const LXA = 580, SXA = 880;
rays(A.cam, 'ra', 5);
add(A.cam, sensorSVG(SXA) + `<g transform="translate(${LXA} ${AY})">${lensSVG('lnA')}</g>`);
readout(A.cam, 'roF', 270, 390, 300, 'focus ∞', DIM);
readout(A.cam, 'roT', 760, 390, 340, '+0.00 mm', AMB);
tag(A.cam, 'tgA', 420, 905, '50 mm lens (example)', 520, 790, CYN);
show('A', 0, T.L02);
$('roF').setAttribute('opacity', 1); $('roT').setAttribute('opacity', 1);
ticker(0, T.L02, (t) => setRays('ra', 5, null, LXA, SXA, 110, SXA, t * 60));
Object.assign(A.cs, camV(1.05, 600, 640, 540, 665)); A.cs.ap();
cam(A.cs, 1, 540, 665, 540, 665, 0, T.L02, 'sine.inOut');
showTag('tgA', 1.0);
count(.2, w('L01', 6) - .2, 0, .25, (v) => { $('roTT').textContent = '+' + mm(v); }, 'power2.out');
tl.fromTo('#roT', { scale: 1 }, { scale: 1.1, duration: .12, yoyo: true, repeat: 1, transformOrigin: '50% 50%', immediateRender: false }, w('L01', 6));
{ const t0 = w('L01', 11), t1 = w('L01', 13);
  tl.to('#roF rect', { attr: { stroke: CYN }, duration: .2 }, t0);
  count(t0, t1 - t0, 60, 10, (v) => { $('roFT').textContent = v >= 59.5 ? 'focus ∞' : 'focus ' + Math.round(v) + ' m'; }, 'power2.in'); }
kword('LENS', .3, w('L01', 6) - .02);
kword('QUARTER', w('L01', 6), w('L01', 13) - .02, true);
kword('10 METRES', w('L01', 13), T.L02 - .05, true);

// =============== B (L02): a coin comes close; the sharp point falls behind the sensor; travel "?" ===============
const B = scene('B');
rays(B.cam, 'rb', 5);
add(B.cam, sensorSVG(SXA) + `<g transform="translate(${LXA} ${AY})">${lensSVG('lnB')}</g><g id="coinB">${COIN(0, AY, 62)}</g>
  <circle id="fpB" cx="${SXA}" cy="${AY}" r="12" fill="${COR}" opacity="0"/>`);
readout(B.cam, 'roB', 760, 390, 340, '+ ? mm', AMB);
show('B', T.L02, T.L03); cutPop('B', T.L02);
$('roB').setAttribute('opacity', 1);
{ const t0 = T.L02, t1 = w('L02', 6), cb = X('coinB', 0, AY);
  ticker(t0, T.L03, (t) => { const p = smooth((t - t0) / (t1 + .4 - t0)); cb.x = -80 + 330 * p; cb.ap();
    const Fx = SXA + 120 * p; setRays('rb', 5, [cb.x, AY], LXA, Fx, 110, Math.min(SXA, Fx), t * 60);
    $('fpB').setAttribute('cx', Fx.toFixed(1)); });
  tl.set('#fpB', { opacity: 1 }, t1);
  tl.fromTo('#roBT', { opacity: .3 }, { opacity: 1, duration: .15, yoyo: true, repeat: 4 }, w('L02', 1)); }
kword('HOW FAR', w('L02', 0), w('L02', 7) - .02);
kword('CLOSE', w('L02', 7), T.L03 - .05, true);

// =============== C (L03): exploded view: three glass elements slide together into one block ===============
const C = scene('C');
add(C.cam, `<g transform="translate(540 ${AY})">${lensSVG('lnC', 1.25)}</g>`);
brackets(C.cam, 'brC', 540, AY, 150, 225, AMB, 6);
tag(C.cam, 'tgC', 540, 362, 'focal length 50 mm', null, null, AMB);
tag(C.cam, 'tgC2', 540, 960, 'one block', null, null, AMB);
show('C', T.L03, T.L04); cutPop('C', T.L03);
{ const e = [0, 1, 2].map(i => X('lnCe' + i)), d = [-300, 0, 300], t0 = w('L03', 6), t1 = w('L03', 11);
  e.forEach((s, i) => { s.x = d[i] / 1.25; s.ap(); tw(s, { x: 0, duration: t1 - t0, ease: 'expo.inOut' }, t0); });
  tl.set('#lnC rect', { opacity: 0 }, T.L03); tl.to('#lnC rect', { opacity: 1, duration: .35 }, t1 - .1); }
tl.set('#lnC rect', { opacity: 0 }, 0);
showTag('tgC', w('L03', 2));
showBr('brC', w('L03', 11)); showTag('tgC2', w('L03', 11));
kword('50', w('L03', 2), w('L03', 11) - .02, true);
kword('ONE BLOCK', w('L03', 11), T.L04 - .05);

// =============== D (L04): horizon light arrives parallel; lens-to-sensor bracket counts to 50 mm ===============
const D = scene('D');
rays(D.cam, 'rd', 5);
add(D.cam, `<path d="M60,${AY - 170} L120,${AY - 250} L160,${AY - 205} L200,${AY - 270} L250,${AY - 170} Z" fill="#33438A"/>
  <path d="M60,${AY - 170} L250,${AY - 170}" stroke="#4A5BA8" stroke-width="3"/>` + sensorSVG(SXA) + `<g transform="translate(${LXA} ${AY})">${lensSVG('lnD')}</g>
  <path id="brD" d="M${LXA},840 L${LXA},866 L${SXA},866 L${SXA},840" stroke="${AMB}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0"/>`);
num(D.cam, 'nD', (LXA + SXA) / 2, 950, 76, AMB, { suffix: ' mm' });
tag(D.cam, 'tgD', 885, 362, 'sensor', SXA, AY - 150, DIM);
show('D', T.L04, T.L05); cutPop('D', T.L04);
ticker(T.L04, T.L05, (t) => setRays('rd', 5, null, LXA, SXA, 110, SXA, t * 60));
showTag('tgD', w('L04', 10) - .5);
{ const t0 = w('L04', 5); tl.set('#brD', { opacity: 1 }, t0); drawIn($('brD'), t0, .5);
  countUp('nD', t0 + .05, w('L04', 6) - t0 - .05, 0, 50, (v) => String(Math.round(v))); }
kword('HORIZON', w('L04', 3), w('L04', 6) - .02);
kword('50 MM', w('L04', 6), T.L05 - .05, true);

// =============== E (L05): a nearer object; its sharp point slides back behind the sensor (blur on the plate) ===============
const E = scene('E');
rays(E.cam, 're', 5, AMB);
add(E.cam, sensorSVG(SXA) + `<g transform="translate(${LXA} ${AY})">${lensSVG('lnE')}</g>
  <g id="objE"><path d="M0,${AY} L0,${AY - 90}" stroke="${AMB}" stroke-width="10" stroke-linecap="round"/><circle cx="0" cy="${AY - 100}" r="22" fill="${AMB}"/></g>
  <circle id="fpE" cx="${SXA}" cy="${AY}" r="13" fill="#fff" stroke="${COR}" stroke-width="5" opacity="0"/>
  <rect id="blurE" x="${SXA - 13}" y="${AY}" width="26" height="0" rx="8" fill="${COR}" opacity=".85"/>`);
tag(E.cam, 'tgE', 840, 362, 'sharp image', SXA + 90, AY - 14, COR);
show('E', T.L05, T.L06); cutPop('E', T.L05);
{ const o = X('objE'), t0 = T.L05, t1 = w('L05', 2), f0 = w('L05', 6), f1 = f0 + .7;
  ticker(t0, T.L06, (t) => { const p = smooth((t - t0) / (t1 + .5 - t0)); o.x = 110 + 180 * p; o.ap();
    const q = smooth((t - f0) / (f1 - f0)), Fx = SXA + 90 * q;
    setRays('re', 5, [o.x, AY], LXA, Fx, 110, Fx, t * 60);
    $('fpE').setAttribute('cx', Fx.toFixed(1));
    const bh = 220 * (Fx - SXA) / (Fx - LXA); $('blurE').setAttribute('y', (AY - bh / 2).toFixed(1)); $('blurE').setAttribute('height', bh.toFixed(1)); });
  tl.set('#fpE', { opacity: 1 }, w('L05', 4));
  showTag('tgE', w('L05', 4)); }
kword('NEARER', w('L05', 1), w('L05', 6) - .02);
kword('FARTHER', w('L05', 6), T.L06 - .05, true);

// =============== F (L06): the whole block slides forward; the sharp point lands back on the sensor ===============
const F = scene('F');
rays(F.cam, 'rf', 5, AMB);
add(F.cam, sensorSVG(SXA) + `<g id="lnFg"><g transform="translate(${LXA} ${AY})">${lensSVG('lnF')}</g></g>
  <g transform="translate(290 0)"><path d="M0,${AY} L0,${AY - 90}" stroke="${AMB}" stroke-width="10" stroke-linecap="round"/><circle cx="0" cy="${AY - 100}" r="22" fill="${AMB}"/></g>
  <circle id="fpF" cx="${SXA + 90}" cy="${AY}" r="13" fill="#fff" stroke="${COR}" stroke-width="5"/>
  <rect id="blurF" x="${SXA - 13}" y="${AY}" width="26" height="0" rx="8" fill="${COR}" opacity=".85"/>`);
arrow(F.cam, 'arF', LXA + 40, 420, LXA - 110, 420, AMB, 7);
tag(F.cam, 'tgF', 300, 930, 'whole block moves', LXA - 60, AY + 160, AMB);
show('F', T.L06, T.L07); cutPop('F', T.L06);
{ const g = X('lnFg'), t0 = w('L06', 10), t1 = t0 + .9, DX = -60;
  ticker(T.L06, T.L07, (t) => { const p = smooth((t - t0) / (t1 - t0)); g.x = DX * p; g.ap();
    const Lx = LXA + g.x, Fx = SXA + 90 + (0 - 90) * p;     // image point returns to the sensor
    setRays('rf', 5, [290, AY], Lx, Fx, 110, Fx, t * 60);
    $('fpF').setAttribute('cx', Fx.toFixed(1)); $('fpF').setAttribute('stroke', p > .98 ? CYN : COR);
    const bh = 220 * (Fx - SXA) / (Fx - Lx); $('blurF').setAttribute('y', (AY - bh / 2).toFixed(1)); $('blurF').setAttribute('height', Math.max(0, bh).toFixed(1)); });
  showArrow('arF', w('L06', 11)); showTag('tgF', w('L06', 8)); }
kword('SENSOR', w('L06', 6), w('L06', 11) - .02);
kword('FORWARD', w('L06', 11), T.L07 - .05, true);

// =============== G (L07): distance readout 10 m -> 1 m; travel bars 0.25 mm and 2.6 mm ===============
const G = scene('G');
const BX0 = 230, PXMM = 230;
add(G.cam, `<text x="${BX0 - 30}" y="${585}" text-anchor="end" font-size="40" font-weight="700" fill="${DIM}">10 m</text>
  <rect x="${BX0}" y="545" width="${.25 * PXMM}" height="56" rx="10" fill="${AMB}"/>
  <text x="${BX0 + .25 * PXMM + 20}" y="${587}" class="big" font-size="44" fill="${AMB}">0.25 mm</text>
  <text id="g1m" x="${BX0 - 30}" y="${765}" text-anchor="end" font-size="40" font-weight="700" fill="${DIM}" opacity="0">1 m</text>
  <rect id="gBar" x="${BX0}" y="725" width="0" height="56" rx="10" fill="${AMB}"/>
  <text id="gV" x="${BX0 + 20}" y="${767}" class="big" font-size="44" fill="${AMB}" opacity="0">0.0 mm</text>
  <path d="M${BX0},500 L${BX0},830" stroke="#33438A" stroke-width="4"/>
  <text x="${BX0}" y="880" font-size="30" fill="${GREY}">glass travel from horizon focus</text>`);
readout(G.cam, 'roG', 540, 395, 360, 'focus 10 m', CYN);
show('G', T.L07, T.L08); cutPop('G', T.L07);
$('roG').setAttribute('opacity', 1);
{ const t0 = T.L07 + .1, t1 = w('L07', 1);
  count(t0, t1 - t0, 10, 1, (v) => { $('roGT').textContent = 'focus ' + Math.round(v) + ' m'; }, 'power2.in');
  tl.set('#g1m', { opacity: 1 }, t1); fadeIn('#g1m', t1, .25, 0);
  const b0 = w('L07', 4), b1 = w('L07', 9);
  tl.set('#gV', { opacity: 1 }, b0);
  count(b0, b1 - b0, 0, 2.6, (v) => { $('gBar').setAttribute('width', (v * PXMM).toFixed(1)); $('gV').setAttribute('x', (BX0 + v * PXMM + 20).toFixed(1)); $('gV').textContent = v.toFixed(1) + ' mm'; }, 'power2.out'); }
kword('1 METRE', w('L07', 1), w('L07', 9) - .02, false);
kword('2.6 MM', w('L07', 9), T.L08 - .05, true);

// =============== H (L08): travel against closeness: ten times closer, ten times the travel ===============
const H = scene('H');
const GX = 200, GY = 420, GW = 720, GH = 470;
graph(H.cam, 'gH', GX, GY, GW, GH, [[0, 0], [.1, .096], [1, .96]], AMB);
add(H.cam, `<text x="${GX + GW}" y="${GY + GH + 50}" text-anchor="end" font-size="30" fill="${GREY}">closer →</text>
  <text x="${GX - 24}" y="${GY + GH / 2}" text-anchor="middle" font-size="30" fill="${GREY}" transform="rotate(-90 ${GX - 24} ${GY + GH / 2})">travel</text>
  <circle id="dH1" cx="${GX + .1 * GW}" cy="${GY + GH - .096 * GH}" r="14" fill="${AMB}" opacity="0"/>
  <circle id="dH2" cx="${GX + GW}" cy="${GY + GH - .96 * GH}" r="14" fill="${AMB}" opacity="0"/>`);
tag(H.cam, 'tH1', GX + .1 * GW + 120, GY + GH - .096 * GH + 70, '10 m', GX + .1 * GW, GY + GH - .096 * GH, DIM);
tag(H.cam, 'tH2', GX + GW - 160, GY + GH - .96 * GH + 10, '1 m', GX + GW, GY + GH - .96 * GH, DIM);
num(H.cam, 'nH1', 560, GY + GH - 40, 64, CYN, { prefix: '×', suffix: ' closer' });
num(H.cam, 'nH2', 470, GY + 130, 64, AMB, { prefix: '×', suffix: ' travel' });
show('H', T.L08, T.L09); cutPop('H', T.L08);
tl.set('#dH1', { opacity: 1 }, T.L08 + .1); pop('#dH1', T.L08 + .1, .3); showTag('tH1', T.L08 + .15);
drawGraph('gH', T.L08 + .2, w('L08', 6) - T.L08 - .2);
countUp('nH1', w('L08', 0) + .05, w('L08', 2) - w('L08', 0), 1, 10, (v) => String(Math.round(v)));
countUp('nH2', w('L08', 4), w('L08', 6) - w('L08', 4) + .2, 1, 10, (v) => String(Math.round(v)));
tl.set('#dH2', { opacity: 1 }, w('L08', 6)); pop('#dH2', w('L08', 6), .3); showTag('tH2', w('L08', 6));
kword('TEN TIMES', w('L08', 0), w('L08', 8) - .02, true);
kword('TRAVEL', w('L08', 8), T.L09 - .05);

// =============== I (L09) and J (L10): the coin at life size; glass slides from 50 to 100 mm ===============
// scale 3 px per mm: sensor 880, glass at 50 mm = 730, at 100 mm = 580; coin 100 mm in front of 580 = 280
const SX = 880, P3 = 3, L50 = SX - 50 * P3, L100 = SX - 100 * P3, CX = L100 - 100 * P3;
function coinScene(sc, id) {
  add(sc.cam, sensorSVG(SX) + `<g id="${id}c">${COIN(CX, AY, 66)}</g>
    <g id="${id}img" opacity="0"><circle cx="${SX}" cy="${AY}" r="66" fill="none" stroke="${AMB}" stroke-width="5" stroke-dasharray="12 9"/></g>
    <g id="${id}gh" opacity="0"><g transform="translate(${L100} ${AY}) scale(.62)"><rect x="-92" y="-160" width="184" height="320" rx="22" fill="none" stroke="${GREY}" stroke-width="5" stroke-dasharray="14 10"/></g></g>
    <g id="${id}lg"><g transform="translate(${L50} ${AY})">${lensSVG(id + 'ln', .62)}</g></g>`);
}
const I = scene('I');
coinScene(I, 'I');
add(I.cam, `<path id="brI" d="M${CX},430 L${CX},404 L${L100},404 L${L100},430" stroke="${CYN}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0"/>`);
num(I.cam, 'nI', (CX + L100) / 2, 380, 64, CYN, { suffix: ' cm' });
tag(I.cam, 'tgI', 800, 920, 'true size', SX, AY + 66, AMB);
show('I', T.L09, T.L10); cutPop('I', T.L09);
{ const c = X('Ic', CX, AY); tl.fromTo(c, { x: -330 }, { x: 0, duration: .9, ease: 'expo.out', onUpdate: c.ap, immediateRender: false }, w('L09', 5) - .3);
  c.x = -330; c.ap();
  tl.set('#Iimg', { opacity: 1 }, w('L09', 1)); fadeIn('#Iimg', w('L09', 1), .3, 0); showTag('tgI', w('L09', 1) + .1);
  tl.set('#Igh', { opacity: 1 }, w('L09', 8)); fadeIn('#Igh', w('L09', 8), .3, 0);
  const t0 = w('L09', 8); tl.set('#brI', { opacity: 1 }, t0); drawIn($('brI'), t0, .4);
  countUp('nI', t0 + .05, w('L09', 10) - t0 - .05, 50, 10, (v) => String(Math.round(v))); }
kword('COIN', w('L09', 5), w('L09', 10) - .02);
kword('10 CM', w('L09', 10), T.L10 - .05, true);

const J = scene('J');
coinScene(J, 'J');
tl.set(['#Jimg', '#Jgh'], { opacity: 1 }, 0);
add(J.cam, `<path id="brJ" d="M${L50},850 L${L50},876 L${SX},876 L${SX},850" stroke="${AMB}" stroke-width="5" fill="none" stroke-linecap="round"/>`);
num(J.cam, 'nJ', 760, 950, 64, AMB, { suffix: ' mm' });
readout(J.cam, 'roJ', 300, 395, 340, '+0 mm', AMB);
show('J', T.L10, T.L11);
$('nJ').setAttribute('opacity', 1); $('nJV').textContent = '50'; $('Jimg').setAttribute('opacity', 1); $('Jgh').setAttribute('opacity', 1);
{ const g = X('Jlg'), t0 = w('L10', 1), t1 = w('L10', 5);
  ticker(T.L10, T.L11, (t) => { const p = smooth((t - t0) / (t1 - t0)), Lx = L50 + (L100 - L50) * p; g.x = Lx - L50; g.ap();
    $('brJ').setAttribute('d', `M${Lx.toFixed(1)},850 L${Lx.toFixed(1)},876 L${SX},876 L${SX},850`);
    $('nJV').textContent = String(Math.round(50 + 50 * p)); $('nJ').setAttribute('x', ((Lx + SX) / 2).toFixed(1));
    $('Jimg').setAttribute('stroke-opacity', 1); $('Jimg').querySelector('circle').setAttribute('stroke', p > .98 ? CYN : AMB); });
  tl.fromTo('#nJ', { scale: 1 }, { scale: 1.12, duration: .12, yoyo: true, repeat: 1, transformOrigin: '50% 50%', immediateRender: false }, t1);
  const r0 = w('L10', 8); tl.set('#roJ', { opacity: 1 }, r0); pop('#roJ', r0, .6);
  count(r0, w('L10', 11) - r0, 0, 50, (v) => { $('roJT').textContent = '+' + Math.round(v) + ' mm'; }); }
kword('TWICE', w('L10', 5), w('L10', 11) - .02, true);
kword('50 MM', w('L10', 11), T.L11 - .05, true);

// =============== K (L11): an extension tube slides in between lens and body ===============
const K = scene('K');
add(K.cam, sensorSVG(SX) + `<g transform="translate(${L100} ${AY})">${lensSVG('lnK', .62)}</g>
  <g id="tubeK"><rect x="${L100 + 58}" y="${AY - 92}" width="${SX - L100 - 44}" height="184" rx="14" fill="${PANEL}" stroke="${BARREL}" stroke-width="5"/>
  <path d="M${L100 + 58},${AY - 60} H${SX + 14} M${L100 + 58},${AY + 60} H${SX + 14}" stroke="#33438A" stroke-width="3"/></g>
  ${COIN(CX, AY, 66)}`);
tag(K.cam, 'tgK', 700, 380, 'extension tube', (L100 + SX) / 2, AY - 92, AMB);
show('K', T.L11, T.L12); cutPop('K', T.L11);
{ const tb = X('tubeK'), t0 = w('L11', 2); tb.y = -460; tb.ap();
  tw(tb, { y: 0, duration: .55, ease: 'back.out(1.4)' }, t0); showTag('tgK', t0 + .4); }
kword('TUBES', w('L11', 3), w('L11', 10) - .02);
kword('ROOM', w('L11', 10), T.L12 - .05, true);

// =============== L (L12): the quarter-millimetre chip multiplies into 200 cells: x200 ===============
const L = scene('L');
const CW = 34, CG = 8, COLS = 20, ROWS = 10, GX0 = 540 - (COLS * (CW + CG) - CG) / 2, GY0 = 470;
let cells = '';
for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) cells += `<rect id="c${r * COLS + c}" x="${GX0 + c * (CW + CG)}" y="${GY0 + r * (CW + CG)}" width="${CW}" height="${CW}" rx="6" fill="${AMB}" opacity="0"/>`;
add(L.cam, `<g>${cells}</g><rect x="${GX0 - 12}" y="${GY0 - 12}" width="${COLS * (CW + CG) - CG + 24}" height="${ROWS * (CW + CG) - CG + 24}" rx="16" fill="none" stroke="#33438A" stroke-width="3"/>`);
readout(L.cam, 'roL', 540, 385, 330, '50 mm', AMB);
num(L.cam, 'nL', 540, 1000, 96, AMB, { prefix: '×' });
show('L', T.L12); cutPop('L', T.L12);
{ const t0 = w('L12', 1); tl.set('#roL', { opacity: 1 }, t0); pop('#roL', t0, .6);
  const q = w('L12', 5); tl.set('#c0', { opacity: 1 }, q); tl.fromTo('#c0', { attr: { fill: '#FFFFFF' } }, { attr: { fill: AMB }, duration: .5, immediateRender: false }, q + .05);
  tl.set('#nL', { opacity: 1 }, q); $('nLV').textContent = '1';
  const f0 = w('L12', 7), f1 = w('L12', 10);
  for (let i = 1; i < 200; i++) tl.set('#c' + i, { opacity: 1 }, f0 + (f1 - f0) * smooth(i / 199) );
  count(f0, f1 - f0, 1, 200, (v) => { $('nLV').textContent = String(Math.round(v)); }, 'none');
  tl.fromTo('#nL', { scale: 1 }, { scale: 1.12, duration: .14, yoyo: true, repeat: 1, transformOrigin: '50% 50%', immediateRender: false }, f1); }
kword('QUARTER', w('L12', 5), w('L12', 10) - .02);
kword('200', w('L12', 10), null, true);

})();
