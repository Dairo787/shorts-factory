// InfoMotion Daily: "The 1960 Tsunami That Crossed the Whole Pacific and Still Killed in Japan" (tsunami-crosses-the-pacific, 2026-12-25).
// One scene per beat, every cue on a spoken word. The Pacific map is a generic drawing (not a real map, not to scale);
// positions are only roughly right (Chile to Hawaii is drawn about 0.6 of Chile to Japan, as the sourced distances are).
'use strict';
(() => {
const { DUR, tl, $, add, AMB, CYN, COR, NAVY, GREY, DIM, w, lineS, smooth, clamp, X, tw, camV, cam, drawIn, pop, fadeIn, fadeOut,
  ticker, count, tag, showTag, corner, showCorner, scene, show, cutPop, num, countUp, readout, pin, dropPin, kword, commas } = M;
const LAND = '#22306A', LANDE = '#3A4C96', WATER = '#173072', BED = '#2A3466';
const T = { A: 0, B: lineS('L03'), C: lineS('L04'), E: lineS('L05'), D: lineS('L06'), F: lineS('L07'), G: lineS('L09'), END: DUR };
const CH = [888, 930], HI = [497, 603], JP = [200, 470];      // epicentre, Hilo, Japan (card pixels)
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const R_HI = dist(CH, HI), R_JP = dist(CH, JP);

// ---------- shared drawings ----------
function pacific(parent, p) {   // generic Pacific: Asia edge, Japan arc, Australia, North and South America corners, Hawaii dots
  add(parent, `<g id="${p}map">
    <path d="M-400,-200 L170,-200 L170,290 C150,330 120,360 125,400 C130,450 95,480 100,540 C105,600 70,640 80,700 C85,740 60,770 40,790 C0,820 -200,820 -400,800 Z" fill="${LAND}" stroke="${LANDE}" stroke-width="5" stroke-linejoin="round"/>
    <g id="${p}jp" fill="${LAND}" stroke="${LANDE}" stroke-width="5">
      <ellipse cx="183" cy="402" rx="17" ry="42" transform="rotate(32 183 402)"/>
      <ellipse cx="212" cy="480" rx="19" ry="56" transform="rotate(14 212 480)"/>
      <ellipse cx="192" cy="560" rx="13" ry="30" transform="rotate(-24 192 560)"/></g>
    <path d="M140,1300 L150,1040 C160,960 220,900 300,890 C360,885 400,930 410,990 L420,1040 L430,1300 Z" fill="${LAND}" stroke="${LANDE}" stroke-width="5"/>
    <path d="M800,-200 L820,290 C840,330 870,370 920,400 C960,425 1000,450 1040,455 L1500,470 L1500,-200 Z" fill="${LAND}" stroke="${LANDE}" stroke-width="5"/>
    <path d="M1500,520 L1040,560 C990,600 950,660 930,730 C915,790 905,860 902,930 C900,980 910,1020 915,1040 L925,1400 L1500,1400 Z" fill="${LAND}" stroke="${LANDE}" stroke-width="5"/>
    ${[[452, 574, 6], [468, 583, 6], [483, 592, 7], [497, 603, 10]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${LAND}" stroke="${LANDE}" stroke-width="4"/>`).join('')}
    <g id="${p}rings">${[0, 1, 2, 3].map(k => `<circle id="${p}r${k}" cx="${CH[0]}" cy="${CH[1]}" r="1" fill="none" stroke="${CYN}" stroke-width="${7 - k * 1.3}" opacity="0"/>`).join('')}</g>
    <circle id="${p}epiP" cx="${CH[0]}" cy="${CH[1]}" r="14" fill="none" stroke="${COR}" stroke-width="4"/>
    <circle cx="${CH[0]}" cy="${CH[1]}" r="10" fill="${COR}" stroke="#fff" stroke-width="3"/></g>`);
}
function rings(p, R, fade = 1) {       // the wave train: lead ring at R, three trailing rings behind it
  for (let k = 0; k < 4; k++) { const r = R - k * 46, el = $(p + 'r' + k);
    el.setAttribute('r', Math.max(1, r).toFixed(1)); el.setAttribute('opacity', r > 4 ? ((.95 - k * .22) * fade).toFixed(3) : 0); }
}
const pulse = (sel, a, n = 6) => tl.fromTo(sel, { scale: .7, opacity: 1, transformOrigin: '50% 50%' }, { scale: 2.6, opacity: 0, duration: .9, ease: 'power2.out', repeat: n }, a);
// side-view cross-section surface: base y0 plus a hump (height A, width s) centred at xc
const hump = (x, xc, A, s) => A * Math.exp(-(((x - xc) / s) ** 2));
function surfPath(x0, x1, f, yBot) {   // closed water polygon under the surface y = f(x)
  let d = ''; for (let x = x0; x <= x1 + .01; x += 6) d += (d ? ' L' : 'M') + x.toFixed(1) + ',' + f(x).toFixed(1);
  return { line: d, fill: d + ` L${x1},${yBot} L${x0},${yBot} Z` };
}
const shipSide = (s = 1) => `<g transform="scale(${s})"><path d="M-52,0 L52,0 L40,22 L-44,22 Z" fill="#DCE2EE" stroke="${NAVY}" stroke-width="3"/>
  <rect x="-30" y="-26" width="36" height="26" rx="4" fill="#AEB7CF" stroke="${NAVY}" stroke-width="3"/><rect x="10" y="-14" width="30" height="14" rx="3" fill="${AMB}"/></g>`;
const jetSide = `<g><path d="M-120,0 C-100,-16 70,-18 104,-8 C122,-3 122,5 104,9 C70,17 -100,16 -120,0 Z" fill="#DCE2EE" stroke="${NAVY}" stroke-width="3"/>
  <path d="M-10,2 L-56,52 L-30,52 L34,4 Z" fill="#AEB7CF" stroke="${NAVY}" stroke-width="3"/><path d="M-96,-6 L-122,-52 L-104,-52 L-70,-8 Z" fill="#AEB7CF" stroke="${NAVY}" stroke-width="3"/>
  ${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${-50 + i * 24}" cy="-4" r="4" fill="#5B6582"/>`).join('')}</g>`;

// =============== A (L01-L02): tight on the Chilean coast, rings leave the epicentre; pull out to the whole Pacific ===============
const A = scene('A');
pacific(A.cam, 'a');
tag(A.pop, 'tgM', 300, 560, 'M 9.5', 585, 705, COR);
tag(A.pop, 'tgY', 300, 880, 'May 1960', 585, 735, AMB);
readout(A.pop, 'roQ', 560, 370, 240, '? km', CYN);
show('A', 0, T.B);
const RA = (t) => 20 + 53 * t;
ticker(0, T.B, (t) => { const thin = 1 - .55 * smooth((t - w('L02', 8)) / .5); rings('a', RA(t), thin); });
pulse('#aepiP', 0, 8);
Object.assign(A.cs, camV(2.2, CH[0], CH[1], 600, 720)); A.cs.ap();
cam(A.cs, 2.32, CH[0], CH[1], 600, 720, .01, lineS('L02') - .05, 'sine.inOut');
cam(A.cs, 1, 540, 665, 540, 665, lineS('L02'), 1.5, 'expo.inOut');
showTag('tgM', w('L01', 4));
showTag('tgY', w('L01', 7));
fadeOut(['#tgM', '#tgY'], lineS('L02') - .1, .2);
{ const t0 = w('L02', 1), t1 = w('L02', 8);
  tl.set('#roQ', { opacity: 1 }, t0); pop('#roQ', t0, .6);
  tl.fromTo('#roQ rect', { attr: { stroke: CYN } }, { attr: { stroke: '#fff' }, duration: .12, yoyo: true, repeat: 1 }, t1); }

// =============== B (L03): cross-section of the deep ocean; a long, low hump lifts a small ship by about one metre ===============
const B = scene('B');
const SY = 560, BEDY = 985;
add(B.cam, `<path id="bFill" d="" fill="${WATER}"/><path id="bLine" d="" stroke="${CYN}" stroke-width="6" fill="none"/>
  <path d="M40,${BEDY} C300,975 520,995 760,980 C880,972 980,990 1040,985 L1040,1040 L40,1040 Z" fill="${BED}" stroke="${LANDE}" stroke-width="4"/>
  <g id="bDepth" opacity="0"><path id="bDepthL" d="M930,${SY + 18} L930,${BEDY - 14}" stroke="${DIM}" stroke-width="4"/>
    <path d="M918,${SY + 34} L930,${SY + 16} L942,${SY + 34} M918,${BEDY - 30} L930,${BEDY - 12} L942,${BEDY - 30}" stroke="${DIM}" stroke-width="4" fill="none"/></g>
  <g id="bShip">${shipSide(1.1)}</g>
  <g id="bBr" opacity="0"><path id="bBrP" d="" stroke="${AMB}" stroke-width="5" fill="none" stroke-linecap="round"/></g>`);
corner(B.pop, 'lbDeep', 64, 318, 'deep ocean', DIM);
num(B.pop, 'hgt', 540, 440, 130, AMB, { suffix: ' m' });
show('B', T.B, T.C); cutPop('B', T.B);
{ const tc = w('L03', 12), xcB = (t) => 540 + (t - tc) * 120, AB = 30, SB = 230;
  const fB = (t) => (x) => SY - hump(x, xcB(t), AB, SB);
  ticker(T.B, T.C, (t) => {
    const f = fB(t), P = surfPath(40, 1040, f, 1040);
    $('bFill').setAttribute('d', P.fill); $('bLine').setAttribute('d', P.line);
    const y = f(540), sl = (f(548) - f(532)) / 16;
    $('bShip').setAttribute('transform', `translate(540 ${(y - 2).toFixed(1)}) rotate(${(Math.atan(sl) * 57.3).toFixed(2)})`);
    const xc = clamp(xcB(t), 120, 960);       // the bracket rides on the crest
    $('bBrP').setAttribute('d', `M${xc + 34},${SY} L${xc + 50},${SY} M${xc + 42},${SY} L${xc + 42},${(f(xc) + 1).toFixed(1)} M${xc + 34},${(f(xc) + 1).toFixed(1)} L${xc + 50},${(f(xc) + 1).toFixed(1)}`);
  }); }
showCorner('lbDeep', w('L03', 3));
tl.set('#bDepth', { opacity: 1 }, w('L03', 3)); drawIn($('bDepthL'), w('L03', 3), .5);
tl.fromTo('#bShip', { opacity: 0 }, { opacity: 1, duration: .25 }, T.B + .1);
tl.set('#bBr', { opacity: 1 }, w('L03', 11));
countUp('hgt', w('L03', 11), .6, 0, 1, (v) => (v < .995 ? v.toFixed(1) : '1'));
pop('#hgt', w('L03', 11), .7);

// =============== C (L04): a generic jet and the wave crest race side by side; the speed counter lands on 800 ===============
const C = scene('C');
const SC = 820;
add(C.cam, `<g id="cSky"></g><path id="cFill" d="" fill="${WATER}"/><path id="cLine" d="" stroke="${CYN}" stroke-width="6" fill="none"/><g id="cTicks"></g>
  <g id="cJet" opacity="0">${jetSide}</g>`);
num(C.pop, 'spd', 540, 640, 120, AMB, { suffix: ' km/h' });
show('C', T.C, T.E); cutPop('C', T.C);
{ const XC = 330;
  ticker(T.C, T.E, (t) => {
    const P = surfPath(40, 1040, (x) => SC - hump(x, XC, 34, 170), 1040);
    $('cFill').setAttribute('d', P.fill); $('cLine').setAttribute('d', P.line);
    let m = '', s = '';                          // speed streaks scroll left: the world moves past the two racers
    for (let i = 0; i < 9; i++) { const x = 1100 - (((t - T.C) * 900 + i * 140) % 1200);
      m += `<path d="M${x.toFixed(0)},${SC + 60 + (i % 3) * 40} l70,0" stroke="${DIM}" stroke-opacity=".35" stroke-width="5" stroke-linecap="round"/>`;
      s += `<path d="M${(x + 60).toFixed(0)},${380 + (i % 4) * 42} l110,0" stroke="${DIM}" stroke-opacity=".22" stroke-width="4" stroke-linecap="round"/>`; }
    $('cTicks').innerHTML = m; $('cSky').innerHTML = s;
  });
  const jt = X('cJet'), tj = w('L04', 7);
  tl.set('#cJet', { opacity: 1 }, tj);
  tl.fromTo(jt, { x: -260, y: 470 }, { x: XC, y: 470, duration: .55, ease: 'expo.out', onUpdate: jt.ap, immediateRender: false }, tj);
  Object.assign(jt, { x: -260, y: 470 }); jt.ap();
  ticker(tj + .55, T.E, (t) => { jt.y = 470 + 6 * Math.sin((t - tj) * 3); jt.ap(); }); }
countUp('spd', w('L04', 7), w('L04', 9) - w('L04', 7) + .2, 0, 800, undefined, 'power2.out');

// =============== E (L05): crest to crest is hundreds of km; a short wind wave dies out, the tsunami keeps its energy ===============
const E = scene('E');
const EY = 470, WY = 820;
add(E.cam, `<path id="eFill" d="" fill="${WATER}" opacity=".85"/><path id="eLine" d="" stroke="${CYN}" stroke-width="6" fill="none"/>
  <path id="eBr" d="M150,395 L150,375 L930,375 L930,395" stroke="${CYN}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0"/>
  <path id="wFill" d="" fill="${WATER}" opacity=".85"/><path id="wLine" d="" stroke="${DIM}" stroke-width="5" fill="none"/>
  <text x="80" y="${WY - 70}" font-size="30" fill="${DIM}">wind wave</text>
  <rect x="740" y="690" width="80" height="300" rx="14" fill="#1C2654" stroke="#33438A" stroke-width="3"/>
  <rect x="890" y="690" width="80" height="300" rx="14" fill="#1C2654" stroke="#33438A" stroke-width="3"/>
  <rect id="eBarW" x="740" y="690" width="80" height="300" rx="14" fill="${COR}"/>
  <rect id="eBarT" x="890" y="690" width="80" height="300" rx="14" fill="${AMB}"/>
  <text x="780" y="670" text-anchor="middle" font-size="28" fill="${DIM}">wind</text>
  <text x="930" y="670" text-anchor="middle" font-size="28" fill="${AMB}">tsunami</text>`);
tag(E.pop, 'tgLen', 540, 335, 'hundreds of km', null, null, CYN);
show('E', T.E, T.D); cutPop('E', T.E);
{ const tl0 = w('L05', 9);
  ticker(T.E, T.D, (t) => {
    const ph = 0;
    const P = surfPath(40, 1040, (x) => EY - 30 * Math.cos((x - 150 - ph) / 780 * 2 * Math.PI), EY + 150);
    $('eFill').setAttribute('d', P.fill); $('eLine').setAttribute('d', P.line);
    const amp = 24 * (1 - .92 * smooth((t - tl0) / 1.6));
    const Q = surfPath(60, 680, (x) => WY - amp * Math.sin((x - (t - T.E) * 160) / 90 * 2 * Math.PI) * (0.6 + 0.4 * Math.sin(x / 140)), WY + 170);
    $('wFill').setAttribute('d', Q.fill); $('wLine').setAttribute('d', Q.line);
  });
  tl.fromTo('#eBarW', { attr: { y: 690, height: 300 } }, { attr: { y: 960, height: 30 }, duration: 1.6, ease: 'power2.inOut' }, tl0);
  tl.fromTo('#eBarT', { scaleX: 1 }, { scaleX: 1.12, duration: .12, yoyo: true, repeat: 1, transformOrigin: '50% 100%' }, w('L05', 11)); }
tl.set('#eBr', { opacity: 1 }, w('L05', 3)); drawIn($('eBr'), w('L05', 3), .5);
showTag('tgLen', w('L05', 3) + .15);

// =============== D (L06): back on the map; the rings reach Hawaii; route and distance counter to 10,000 km ===============
const D = scene('D');
pacific(D.cam, 'd');
add(D.cam, `<path id="dRoute" d="M${CH[0]},${CH[1]} L${HI[0]},${HI[1]}" stroke="${AMB}" stroke-width="6" stroke-dasharray="16 12" fill="none" opacity="0"/>`);
pin(D.cam, 'dPin', HI[0], HI[1] - 8, COR);
tag(D.pop, 'tgHi', 330, 680, 'Hilo, Hawaii', 478, 610, COR);
readout(D.pop, 'roH', 690, 480, 330, '0 km', AMB);
show('D', T.D, T.F);
{ const th = w('L06', 3), r0 = R_HI - 90;
  ticker(T.D, T.F, (t) => { const R = t < th ? r0 + 90 * smooth((t - T.D) / (th - T.D)) : R_HI + 30 * (t - th); rings('d', R); }); }
pulse('#depiP', T.D, 3);
tl.set('#dRoute', { opacity: 1 }, w('L06', 2));
{ const el = $('dRoute'), L = el.getTotalLength(); el.style.strokeDasharray = 'none';
  tl.fromTo(el, { attr: { 'stroke-dasharray': `0 ${L}` } }, { attr: { 'stroke-dasharray': `${L} 0` }, duration: .7, ease: 'power2.inOut', immediateRender: false }, w('L06', 2));
  tl.set(el, { attr: { 'stroke-dasharray': '16 12' } }, w('L06', 2) + .72); }
dropPin('dPin', w('L06', 3));
showTag('tgHi', w('L06', 3) + .1);
{ const t0 = w('L06', 6);
  tl.set('#roH', { opacity: 1 }, t0); pop('#roH', t0, .6);
  count(t0, w('L06', 7) - t0 + .25, 0, 10000, (v) => { $('roHT').textContent = commas(Math.round(v / 10) * 10) + ' km'; }); }

// =============== F (L07-L08): near shore the wave slows and grows taller; then the toll in Hawaii, 61 ===============
const F = scene('F');
const FY = 640, SHORE = 820;
const bedY = (x) => 1010 - (x - 40) * (370 / (SHORE - 40));
add(F.cam, `<path id="fFill" d="" fill="${WATER}"/><path id="fLine" d="" stroke="${CYN}" stroke-width="6" fill="none"/>
  <path d="M40,1010 L${SHORE},${FY} L1040,560 L1040,1040 L40,1040 Z" fill="${LAND}" stroke="${LANDE}" stroke-width="5" stroke-linejoin="round"/>
  <g id="fArr"><path id="fArrP" d="" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
  <path id="fBr" d="" stroke="${AMB}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0"/>`);
corner(F.pop, 'lbShore', 64, 318, 'near shore', DIM);
num(F.pop, 'dHi', 270, 470, 170, COR);
add(F.pop, `<text id="dHiT" x="270" y="535" text-anchor="middle" font-size="40" fill="${DIM}" opacity="0">people</text>`);
show('F', T.F, T.G); cutPop('F', T.F);
{ const t0 = T.F + .1, t1 = w('L07', 10) + .3, ts = w('L07', 7);
  const st = (t) => { const p = smooth((t - t0) / (t1 - t0)); return { p, xc: 110 + 560 * (1 - (1 - p) ** 2), A: 14 + 150 * p * p, s: 170 - 105 * p }; };
  ticker(T.F, T.G, (t) => {
    const { xc, A, s } = st(t);
    const f = (x) => Math.min(FY - hump(x, xc, A, s), bedY(x) - 2);
    let d = '', x = 40; for (; x <= SHORE; x += 5) d += (d ? ' L' : 'M') + x + ',' + f(x).toFixed(1);
    $('fLine').setAttribute('d', d); $('fFill').setAttribute('d', d + ` L${SHORE},${FY} L40,1010 Z`);
    const k = t < ts ? 1 : 1 - .65 * smooth((t - ts) / .6), ax = xc + s * .9, ay = FY - A - 50;   // speed arrow shrinks on "slowed"
    $('fArrP').setAttribute('d', `M${(ax - 40).toFixed(1)},${ay.toFixed(1)} L${(ax - 40 + 130 * k).toFixed(1)},${ay.toFixed(1)} M${(ax - 58 + 130 * k).toFixed(1)},${(ay - 18).toFixed(1)} L${(ax - 40 + 130 * k).toFixed(1)},${ay.toFixed(1)} L${(ax - 58 + 130 * k).toFixed(1)},${(ay + 18).toFixed(1)}`);
    const bx = xc - s - 30;
    $('fBr').setAttribute('d', `M${bx - 10},${FY} L${bx + 10},${FY} M${bx},${FY} L${bx},${(FY - A).toFixed(1)} M${bx - 10},${(FY - A).toFixed(1)} L${bx + 10},${(FY - A).toFixed(1)}`);
  }); }
showCorner('lbShore', w('L07', 4));
tl.fromTo('#fBr', { opacity: 0 }, { opacity: 1, duration: .25 }, w('L07', 9));
tl.to('#fArr', { opacity: 0, duration: .3 }, w('L07', 10) + .3);
fadeOut('#lbShore', lineS('L08') - .1, .2);
countUp('dHi', w('L08', 2), w('L08', 3) - w('L08', 2) + .25, 0, 61);
pop('#dHi', w('L08', 2), .6);
fadeIn('#dHiT', w('L08', 4), .3, 8);

// =============== G (L09-L11): the rings cross to Japan, a day dial nearly fills; 17,000 km; the toll in Japan ===============
const G = scene('G');
pacific(G.cam, 'g');
pin(G.cam, 'gHiPin', HI[0], HI[1] - 8, '#7C86A6');
add(G.cam, `<path id="gLine" d="M${CH[0]},${CH[1]} L${JP[0] + 22},${JP[1] + 14}" stroke="${AMB}" stroke-width="6" stroke-dasharray="16 12" fill="none" opacity="0"/>
  <g id="gDial" opacity="0"><circle cx="700" cy="420" r="66" fill="#0B1029" stroke="${DIM}" stroke-width="5"/>
    <path id="gArc" d="M700,370 A50,50 0 1 1 699.9,370" stroke="${AMB}" stroke-width="12" fill="none" opacity=".7"/>
    <line id="gHand" x1="700" y1="420" x2="700" y2="372" stroke="${AMB}" stroke-width="7" stroke-linecap="round"/><circle cx="700" cy="420" r="8" fill="${AMB}"/>
    <text x="700" y="525" text-anchor="middle" font-size="30" fill="${DIM}">day</text></g>`);
pin(G.cam, 'gJpPin', JP[0] + 22, JP[1] + 6, COR);
readout(G.cam, 'roJ', 600, 860, 360, '0 km', AMB);
num(G.pop, 'dJp', 720, 470, 104, COR, { prefix: 'about ' });
show('G', T.G);
tl.set('#gHiPin', { opacity: 1 }, T.G);
{ const tj = w('L09', 12), r0 = R_HI + 30 * (T.G - w('L06', 3));
  ticker(T.G, DUR, (t) => { const R = t < tj ? r0 + (R_JP - r0) * smooth((t - T.G) / (tj - T.G)) : R_JP + 40 * (t - tj); rings('g', R, 1 - .5 * smooth((t - tj) / 1.5)); }); }
{ const t0 = w('L09', 0) + .1, d = w('L09', 3) - t0 + .4;
  tl.set('#gDial', { opacity: 1 }, w('L09', 0)); pop('#gDial', w('L09', 0), .6);
  const arc = $('gArc'), AL = arc.getTotalLength(); arc.style.strokeDasharray = AL; arc.style.strokeDashoffset = AL;
  tl.to(arc, { strokeDashoffset: AL * .07, duration: d, ease: 'power1.inOut' }, t0);   // almost a full day: stops short
  const o = { a: 0 }; tl.fromTo(o, { a: 0 }, { a: 335, duration: d, ease: 'power1.inOut', immediateRender: false, onUpdate: () => $('gHand').setAttribute('transform', `rotate(${o.a} 700 420)`) }, t0); }
tl.to('#gjp', { attr: { fill: '#6B5A2A', stroke: AMB }, duration: .3 }, w('L09', 12));
dropPin('gJpPin', w('L09', 12));
fadeOut('#gDial', lineS('L10') - .05, .25);
tl.set('#gLine', { opacity: 1 }, lineS('L10'));
{ const el = $('gLine'), L = el.getTotalLength();
  tl.fromTo(el, { attr: { 'stroke-dasharray': `0 ${L}` } }, { attr: { 'stroke-dasharray': `${L} 0` }, duration: .9, ease: 'power2.inOut', immediateRender: false }, lineS('L10'));
  tl.set(el, { attr: { 'stroke-dasharray': '16 12' } }, lineS('L10') + .92); }
{ const t0 = w('L10', 2);
  tl.set('#roJ', { opacity: 1 }, t0); pop('#roJ', t0, .6);
  count(t0, w('L10', 3) - t0 + .3, 0, 17000, (v) => { $('roJT').textContent = commas(Math.round(v / 10) * 10) + ' km'; }); }
cam(G.cs, 1.25, JP[0] + 20, JP[1] + 20, 330, 580, w('L11', 4), 1.4, 'power2.inOut');
fadeOut(['#roJ', '#gHiPin'], w('L11', 4), .3);
countUp('dJp', w('L11', 12), w('L11', 14) - w('L11', 12) + .35, 0, 140);
pop('#dJp', w('L11', 12), .7);

// =============== kinetic type under the card (narrated words only) ===============
kword('EARTHQUAKE', w('L01', 2), w('L01', 7) - .02);
kword('TSUNAMI', w('L01', 7), w('L01', 11) - .02, true);
kword('CHILE', w('L01', 11), lineS('L02') - .05);
kword('HOW FAR', w('L02', 0), w('L02', 8) - .02, true);
kword('RUNS OUT', w('L02', 8), T.B - .05);
kword('DEEP OCEAN', w('L03', 3), w('L03', 11) - .02);
kword('ONE METRE', w('L03', 11), T.C - .05, true);
kword('JET', w('L04', 7), w('L04', 9) - .02);
kword('800', w('L04', 9), T.E - .05, true, [0, 800, 3]);
kword('HUNDREDS', w('L05', 3), w('L05', 11) - .02);
kword('ENERGY', w('L05', 11), T.D - .05, true);
kword('HAWAII', w('L06', 4), w('L06', 7) - .02);
kword('10,000', w('L06', 7), T.F - .05, true);
kword('SHALLOW', w('L07', 2), w('L07', 10) - .02);
kword('TALLER', w('L07', 10), lineS('L08') - .05);
kword('61', w('L08', 3), T.G - .05, true, [0, 61, 2]);
kword('A FULL DAY', w('L09', 1), w('L09', 12) - .02);
kword('JAPAN', w('L09', 12), lineS('L10') - .05, true);
kword('17,000', w('L10', 3), lineS('L11') - .05, true);
kword('FAR SIDE', w('L11', 4), w('L11', 14) - .02);
kword('140', w('L11', 14), null, true, [0, 140, 3]);

})();
