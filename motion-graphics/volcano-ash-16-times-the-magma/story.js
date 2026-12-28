// InfoMotion Daily: "How Volcanic Ash Climbs 20 Miles, and Why Twice as High Takes 16 Times the Magma" (volcano-ash-16-times-the-magma).
// Pinatubo 35 km: USGS Fact Sheet 113-97. Mechanism (blast = first few km; swallowed, heated, expanding air = buoyancy;
// neutral level, overshoot, spreading): Woods & Kienle, USGS Bulletin 2047; Woodhouse et al. 2013.
// Column heights: three fits in Aubry et al. 2023 (Mastin 2009, eq. 1, eq. 2): 1 million kg/s -> 7.8-8.5 km; 16 million -> 14.7-17.2 km;
// 32 km takes 144 / 246 / 507 million kg/s, so "more than 100 million". Magma squares: areas 1 : 16 : about 250 (inside that range). Volcanoes, air and columns are generic drawings.
// Accents: amber = key number / heated air, cyan = air, coral = blast and magma.
'use strict';
(() => {
const { DUR, tl, $, add, AMB, CYN, COR, WHT, NAVY, GREY, DIM, w, at, lineS, X, tw, cam, drawIn, pop, fadeIn, fadeOut,
  ticker, count, tag, showTag, readout, corner, showCorner, scene, show, cutPop, num, countUp, graph, drawGraph, arrow, showArrow, kword } = M;

const T = {}; for (let i = 1; i <= 11; i++) T['L' + String(i).padStart(2, '0')] = lineS('L' + String(i).padStart(2, '0'));
const ASH = '#9AA0B4', ASH2 = '#6F768E', ROCK = '#4A3F3A', ROCK2 = '#5E4F47';

// a puffy ash column from (cx, y0) up to y1, width growing with height; returns svg
function column(cx, y0, y1, w0, w1, col, id) {
  let m = `<g id="${id}">`;
  const n = Math.max(6, Math.round((y0 - y1) / 34));
  for (let k = 0; k <= n; k++) { const u = k / n, y = y0 - (y0 - y1) * u, r = (w0 + (w1 - w0) * u) / 2;
    const dx = Math.sin(k * 2.1) * r * .25;
    m += `<circle cx="${(cx + dx - r * .35).toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * .75).toFixed(1)}" fill="${k % 2 ? col : ASH2}"/>
      <circle cx="${(cx + dx + r * .35).toFixed(1)}" cy="${(y - 10).toFixed(1)}" r="${(r * .7).toFixed(1)}" fill="${col}"/>`; }
  return m + '</g>';
}
function cone(cx, base, hw, top, tw2, col) {
  return `<path d="M${cx - hw},${base} L${cx - tw2},${top} L${cx + tw2},${top} L${cx + hw},${base} Z" fill="${col || ROCK}"/>
    <path d="M${cx - tw2},${top} L${cx - tw2 * .4},${top + 14} L${cx + tw2 * .4},${top + 14} L${cx + tw2},${top} Z" fill="#2A2320"/>`;
}

// =============== V (L01-L02): Pinatubo's column climbs to 35 km; the blast only covers the first few ===============
const V = scene('V');
const VB = 950, KM = 14.5;                          // vent level and pixels per km
const ky = (k) => VB - k * KM;
{ let m = `<line x1="900" y1="${ky(0)}" x2="900" y2="${ky(40)}" stroke="#33438A" stroke-width="4"/>`;
  for (let k = 0; k <= 40; k += 5) m += `<line x1="900" y1="${ky(k)}" x2="${k % 10 ? 916 : 930}" y2="${ky(k)}" stroke="#7C86A6" stroke-width="3"/>`;
  [10, 20, 30, 40].forEach(k => { m += `<text x="944" y="${ky(k) + 10}" font-size="28" fill="${GREY}">${k}</text>`; });
  m += `<text x="944" y="${ky(0) + 10}" font-size="28" fill="${GREY}">0</text><text x="1000" y="${ky(40) - 26}" text-anchor="end" font-size="28" fill="${GREY}">km</text>`;
  add(V.cam, m); }
add(V.cam, `<defs><clipPath id="vClip"><rect id="vClipR" x="40" y="${VB}" width="840" height="0"/></clipPath></defs>
  <g clip-path="url(#vClip)">${column(520, VB - 10, ky(35) + 30, 70, 260, ASH, 'vCol')}</g>
  <g id="vTop" opacity="0"><ellipse cx="520" cy="${ky(35) + 26}" rx="190" ry="42" fill="${ASH}"/></g>
  <path id="vJet" d="M490,${VB} L470,${ky(3)} L570,${ky(3)} L550,${VB} Z" fill="${COR}" opacity="0"/>
  ${cone(520, 1045, 360, VB, 60)}`);
add(V.cam, `<line id="vTopL" x1="300" y1="${ky(35)}" x2="900" y2="${ky(35)}" stroke="${AMB}" stroke-width="4" stroke-dasharray="14 10" opacity="0"/>`);
num(V.cam, 'v35', 80, 660, 96, AMB, { anchor: 'start', suffix: ' km' });
tag(V.cam, 'vName', 300, 545, 'Pinatubo, 1991', null, null, DIM);
add(V.cam, `<path id="vBr" d="M640,${VB - 2} L664,${VB - 2} L664,${ky(3.2)} L640,${ky(3.2)}" stroke="${COR}" stroke-width="6" fill="none" stroke-linecap="round" opacity="0"/>`);
tag(V.cam, 'vBlast', 770, ky(5.5), 'blast', 664, ky(1.6), COR);
// L02: air sweeps in from both sides
const AIRS = [[90, 830, 330, 790], [90, 680, 360, 650], [90, 560, 380, 545], [860, 820, 690, 790], [860, 690, 680, 660], [860, 600, 660, 570]];
AIRS.forEach(([x1, y1, x2, y2], i) => arrow(V.cam, 'vA' + i, x1, y1, x2, y2, CYN, 7));
tag(V.cam, 'vAir', 230, 470, 'surrounding air', null, null, CYN);
show('V', 0, T.L03);
{ const land = at('35');
  ticker(0, T.L03, (t) => { const k = Math.min(1, .2 + .8 * Math.pow(Math.min(1, t / (land + .2)), .9));
    const top = VB - (VB - ky(35) + 40) * k; $('vClipR').setAttribute('y', top.toFixed(1)); $('vClipR').setAttribute('height', (VB - top + 10).toFixed(1));
    $('v35V').textContent = Math.max(0, Math.min(35, Math.round((VB - top - 40 * k) / KM))); });   // readout = km at the column top
  tl.set('#v35', { opacity: 1 }, 0); $('v35').setAttribute('opacity', 1);
  tl.set('#vTop', { opacity: 1 }, land); pop('#vTop', land, .5);
  tl.set('#vTopL', { opacity: 1 }, land); drawIn($('vTopL'), land, .4);
  tl.fromTo('#v35', { scale: 1 }, { scale: 1.1, duration: .12, yoyo: true, repeat: 1, transformOrigin: '0% 50%' }, land + .05);
  showTag('vName', 1.0);
  const tb = at('blast');
  tl.fromTo('#vJet', { opacity: 0, scaleY: .2, transformOrigin: '50% 100%' }, { opacity: .95, scaleY: 1, duration: .3, ease: 'power3.out' }, tb);
  tl.to('#vJet', { opacity: .55, duration: .4 }, tb + .5);
  const tf = at('first');
  tl.set('#vBr', { opacity: 1 }, tf); drawIn($('vBr'), tf, .3);
  showTag('vBlast', at('few') - .1); }
cam(V.cs, 1.0, 540, 665, 540, 665, 0, .01);
cam(V.cs, 1.04, 540, 665, 540, 665, .01, T.L02 - .02, 'sine.inOut');
{ const ta = at('climb', 1) - .1;
  tl.to(['#v35', '#vName', '#vBlast'], { opacity: .25, duration: .3 }, T.L02);
  AIRS.forEach((a, i) => showArrow('vA' + i, ta + (i % 3) * .12 + (i > 2 ? .06 : 0), .4));
  showTag('vAir', at('air') - .05);
  tl.fromTo('#vCol', { opacity: 1 }, { opacity: .8, duration: .4, yoyo: true, repeat: 1 }, at('air')); }

// =============== E (L03-L04): the jet swallows cool air, heats it, the air expands ===============
const E = scene('E');
add(E.cam, `<defs><linearGradient id="eG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${ASH2}"/><stop offset=".5" stop-color="${ASH}"/><stop offset="1" stop-color="${ASH2}"/></linearGradient></defs>
  <path d="M400,1040 C380,860 360,640 330,320 L750,320 C720,640 700,860 680,1040 Z" fill="url(#eG)"/>
  <g id="eStr">${[0, 1, 2, 3, 4, 5].map(k => `<path d="M${430 + k * 44},1040 L${410 + k * 52},300" stroke="#C8CDDA" stroke-width="4" stroke-dasharray="40 70" opacity=".45" class="es"/>`).join('')}</g>`);
tag(E.cam, 'eJet', 540, 380, 'hot jet', null, null, WHT);
const DOTS = [];
for (let k = 0; k < 18; k++) { const left = k % 2 === 0, row = Math.floor(k / 2);
  const y = 480 + row * 58, x = left ? 110 + (row % 3) * 50 : 970 - (row % 3) * 50;
  const tx = left ? 420 + (row % 3) * 40 : 660 - (row % 3) * 40, ty = y - 40 - (row % 2) * 30;
  DOTS.push({ x, y, tx, ty }); add(E.cam, `<circle id="ed${k}" cx="${x}" cy="${y}" r="14" fill="${CYN}"/>`); }
tag(E.cam, 'eCool', 250, 975, 'cool air', null, null, CYN);
show('E', T.L03, T.L05); cutPop('E', T.L03);
ticker(T.L03, T.L05, (t) => { const o = -((t - T.L03) * 120) % 110; document.querySelectorAll('.es').forEach(e => e.setAttribute('stroke-dashoffset', o.toFixed(1))); });
showTag('eJet', at('jet') - .05);
showTag('eCool', at('cool') - .05);
{ const t0 = at('swallows') - .1;
  DOTS.forEach((d, k) => tl.to('#ed' + k, { attr: { cx: d.tx, cy: d.ty }, duration: .9, ease: 'power2.inOut' }, t0 + k * .04));
  tl.to('#eCool', { opacity: .3, duration: .3 }, at('cool', 1, true) + .3);
  const th = at('heats');
  DOTS.forEach((d, k) => tl.to('#ed' + k, { attr: { fill: AMB }, duration: .3 }, th + k * .02));
  const te = at('expands') - .05;
  DOTS.forEach((d, k) => tl.to('#ed' + k, { attr: { r: 30 }, opacity: .8, duration: .55, ease: 'back.out(1.6)' }, te + k * .015)); }
add(E.cam, `<text id="eHot" x="540" y="392" text-anchor="middle" font-size="34" font-weight="700" fill="${AMB}" opacity="0">heated air</text>`);
fadeIn('#eHot', at('heats') + .3);
tl.to('#eJet', { opacity: 0, duration: .2 }, at('heats'));
cam(E.cs, 1.0, 540, 665, 540, 665, T.L03, .01);
cam(E.cs, 1.06, 540, 665, 540, 665, T.L03 + .01, T.L05 - T.L03 - .05, 'sine.inOut');

// =============== B (L05): the column is lighter than the air around it, so it floats ===============
const B = scene('B');
add(B.cam, `<path d="M500,940 L540,800 L580,940 Z" fill="#33438A"/>
  <g id="bBeam"><rect x="250" y="788" width="580" height="16" rx="8" fill="#7C86A6"/>
    <line x1="290" y1="796" x2="290" y2="720" stroke="#7C86A6" stroke-width="4"/><line x1="790" y1="796" x2="790" y2="720" stroke="#7C86A6" stroke-width="4"/>
    <rect x="215" y="712" width="150" height="14" rx="7" fill="#7C86A6"/><rect x="715" y="712" width="150" height="14" rx="7" fill="#7C86A6"/>
    <g id="bAir"><rect x="720" y="582" width="140" height="130" rx="16" fill="${CYN}" opacity=".85"/></g>
    <g id="bColW"><g id="bCol"><rect x="220" y="582" width="140" height="130" rx="16" fill="${ASH}"/>
      ${[0, 1, 2, 3, 4].map(k => `<circle cx="${245 + k * 23}" cy="${610 + (k % 2) * 50}" r="12" fill="${AMB}" opacity=".9"/>`).join('')}</g></g></g>`);
add(B.cam, `<text id="bColT" x="290" y="1000" text-anchor="middle" font-size="32" fill="${WHT}" opacity="0">column</text>
  <text id="bAirT" x="790" y="1000" text-anchor="middle" font-size="32" fill="${CYN}" opacity="0">outside air</text>`);
arrow(B.cam, 'bUp', 290, 520, 290, 360, AMB, 8);
show('B', T.L05, T.L06); cutPop('B', T.L05);
fadeIn('#bColT', at('column', 2) - .1); fadeIn('#bAirT', at('sky') - .1);
{ const st = X('bBeam', 540, 796), tl0 = at('lighter') - .1;
  tw(st, { r: 9, duration: .6, ease: 'back.out(1.5)' }, tl0);   // column side (left) rises
  const cs = X('bCol', 290, 650); tw(cs, { y: -170, duration: .8, ease: 'power2.inOut' }, at('floats') - .1);
  showArrow('bUp', at('upward') - .1, .35);
  tl.to('#bColT', { opacity: .3, duration: .3 }, at('floats')); }

// =============== U (L06): it climbs to the level where the outside air is no heavier, then spreads flat ===============
const U = scene('U');
const UB = 960, NL = 520;
add(U.cam, `<line id="uNL" x1="80" y1="${NL}" x2="1000" y2="${NL}" stroke="${CYN}" stroke-width="4" stroke-dasharray="16 12" opacity="0"/>
  <defs><clipPath id="uClip"><rect id="uClipR" x="40" y="${UB}" width="1000" height="0"/></clipPath></defs>
  <g clip-path="url(#uClip)">${column(540, UB - 10, NL + 30, 60, 200, ASH, 'uCol')}</g>
  <g id="uUmb" opacity="0"><ellipse cx="540" cy="${NL}" rx="140" ry="44" fill="${ASH}"/><ellipse cx="540" cy="${NL - 10}" rx="110" ry="36" fill="${ASH2}" opacity=".5"/></g>
  ${cone(540, 1045, 320, UB, 52)}`);
tag(U.cam, 'uNH', 260, NL - 60, 'no heavier', null, null, CYN);
arrow(U.cam, 'uL', 400, NL + 80, 130, NL + 80, WHT, 6); arrow(U.cam, 'uR', 680, NL + 80, 950, NL + 80, WHT, 6);
show('U', T.L06, T.L07); cutPop('U', T.L06);
{ const t0 = T.L06, tc = at('heavier', 1, true);
  ticker(t0, T.L07, (t) => { const k = Math.min(1, (t - t0) / (tc - t0)); const over = Math.sin(Math.min(1, k) * Math.PI) * 0;
    const top = UB - (UB - NL + 40) * (.3 + .7 * Math.pow(k, .8)) - over; $('uClipR').setAttribute('y', top.toFixed(1)); $('uClipR').setAttribute('height', (UB - top + 10).toFixed(1)); });
  tl.set('#uNL', { opacity: 1 }, at('outside') - .1); drawIn($('uNL'), at('outside') - .1, .6);
  showTag('uNH', at('heavier') - .05);
  const ts = at('spreads') - .1, uu = X('uUmb', 540, NL, { sx: .4, sy: 1 });
  tl.set('#uUmb', { opacity: 1 }, tc - .3); tl.fromTo(uu, { y: -40 }, { y: 0, duration: .4, ease: 'power2.out', onUpdate: uu.ap }, tc - .3);
  tw(uu, { sx: 3.2, sy: 1.1, duration: 1.1, ease: 'power2.out' }, ts);
  showArrow('uL', at('flat') - .15, .4); showArrow('uR', at('flat') - .15, .4); }

// =============== F (L07): the height depends on how much magma pours out each second ===============
const F = scene('F');
add(F.cam, `<rect x="40" y="800" width="1000" height="240" fill="#2A2320"/>
  <path id="fPipe" d="M470,1040 L490,800 L590,800 L610,1040 Z" fill="${COR}" opacity=".85"/>
  ${cone(540, 820, 330, 690, 50, ROCK2)}
  <path d="M490,690 L510,820 L570,820 L590,690 Z" fill="${COR}" opacity=".85"/>
  <defs><clipPath id="fClip"><rect id="fClipR" x="40" y="680" width="1000" height="0"/></clipPath></defs>
  <g clip-path="url(#fClip)">${column(540, 680, 360, 60, 190, ASH, 'fCol')}</g>`);
{ const gx = 850, gy = 560;
  add(F.cam, `<g id="fGauge"><circle cx="${gx}" cy="${gy}" r="110" fill="${NAVY}" stroke="#7C86A6" stroke-width="6"/>
    <path d="M${gx - 85},${gy + 40} A92,92 0 1 1 ${gx + 85},${gy + 40}" stroke="${COR}" stroke-width="10" fill="none" opacity=".5"/>
    <g id="fNeedle"><line x1="${gx}" y1="${gy}" x2="${gx}" y2="${gy - 82}" stroke="${AMB}" stroke-width="8" stroke-linecap="round"/></g>
    <circle cx="${gx}" cy="${gy}" r="12" fill="${AMB}"/>
    <text x="${gx}" y="${gy + 160}" text-anchor="middle" font-size="30" fill="${DIM}">magma each second</text></g>`); }
tag(F.cam, 'fH', 240, 420, 'height', null, null, WHT);
arrow(F.cam, 'fHA', 240, 640, 240, 470, WHT, 6);
show('F', T.L07, T.L08); cutPop('F', T.L07);
{ const nd = X('fNeedle', 850, 560, { r: -120 }), t0 = at('fast') - .2, t1 = at('magma', 1, true);
  tw(nd, { r: 70, duration: t1 - t0, ease: 'power1.inOut' }, t0);
  ticker(T.L07, T.L08, (t) => { const k = Math.max(0, Math.min(1, (t - t0) / (t1 - t0))); const top = 680 - 320 * k;
    $('fClipR').setAttribute('y', top.toFixed(1)); $('fClipR').setAttribute('height', (690 - top).toFixed(1)); });
  showTag('fH', at('height') - .05); showArrow('fHA', at('height'), .4);
  pop('#fGauge', at('depends') - .1, .6); }

// =============== R (L08): records of past eruptions, with a fitted line through them ===============
const R = scene('R');
const RX0 = 190, RX1 = 960, RY0 = 380, RY1 = 900;
add(R.cam, `<path d="M${RX0},${RY0} L${RX0},${RY1} L${RX1},${RY1}" stroke="#33438A" stroke-width="4" fill="none"/>
  <text x="${(RX0 + RX1) / 2}" y="${RY1 + 55}" text-anchor="middle" font-size="30" fill="${GREY}">magma each second</text>
  <text x="${RX0 - 30}" y="${RY0 + 10}" text-anchor="end" font-size="30" fill="${GREY}" transform="rotate(-90 ${RX0 - 30} ${RY0 + 10})" >height</text>`);
{ const pts = [[.08, .22], [.12, .06], [.16, .3], [.22, .12], [.26, .4], [.32, .2], [.36, .44], [.42, .26], [.46, .58], [.52, .34], [.56, .62], [.6, .4], [.66, .74], [.7, .5], [.74, .82], [.8, .56], [.86, .9], [.9, .66], [.2, .26], [.5, .5], [.64, .6], [.82, .76], [.38, .32], [.94, .86]];
  pts.forEach(([u, v], k) => add(R.cam, `<circle class="rd" cx="${RX0 + u * (RX1 - RX0)}" cy="${RY1 - v * (RY1 - RY0)}" r="11" fill="${DIM}" opacity="0"/>`)); }
graph(R.cam, 'rFit', RX0, RY0, RX1 - RX0, RY1 - RY0, Array.from({ length: 21 }, (_, i) => [.04 + .94 * i / 20, .1 + .74 * (.04 + .94 * i / 20)]), AMB, { axes: false, sw: 7 });
corner(R.cam, 'rC', 64, 318, 'past eruptions', DIM);
add(R.cam, `<text id="rEx" x="${RX1}" y="${RY0 - 20}" text-anchor="end" font-size="27" fill="${GREY}" opacity="0">illustrative</text>`);
const TC = at('million') - .15;                     // cut to the columns on "million"
show('R', T.L08, TC); cutPop('R', T.L08); fadeIn('#rEx', at('eruptions'));
showCorner('rC', at('past') - .05);
tl.fromTo('.rd', { opacity: 0, scale: 0, transformOrigin: '50% 50%' }, { opacity: .9, scale: 1, duration: .25, stagger: .03, ease: 'back.out(2)' }, at('eruptions') - .1);
drawGraph('rFit', at('price') - .15, .8, 'power2.out');

// =============== C (L09-L11): 1, 16 and 256 million kg a second; columns 8, 16 and 32 km ===============
const C = scene('C');
const CB = 760, CK = 11.25;                         // vent level, pixels per km
const ch = (k) => CB - k * CK;
const COLS = [{ x: 220, km: 8.49, side: 15, rate: 1 }, { x: 500, km: 16.56, side: 60, rate: 16 }, { x: 830, km: 32.3, side: 240, rate: 256 }];
add(C.cam, `<rect x="40" y="${CB + 10}" width="1000" height="280" fill="#1A1430" opacity=".9"/>
`);
{ let m = `<line x1="990" y1="${ch(0)}" x2="990" y2="${ch(35)}" stroke="#33438A" stroke-width="4"/>`;
  [0, 10, 20, 30].forEach(k => { m += `<line x1="976" y1="${ch(k)}" x2="990" y2="${ch(k)}" stroke="#7C86A6" stroke-width="3"/><text x="968" y="${ch(k) + 9}" text-anchor="end" font-size="26" fill="${GREY}">${k}</text>`; });
  m += `<text x="990" y="${ch(35) - 16}" text-anchor="end" font-size="26" fill="${GREY}">km</text>`;
  add(C.cam, `<g id="cRul" opacity="0">${m}</g>`); }
COLS.forEach((c, i) => {
  add(C.cam, `<defs><clipPath id="cClip${i}"><rect id="cClipR${i}" x="${c.x - 160}" y="${CB}" width="320" height="0"/></clipPath></defs>
    <g clip-path="url(#cClip${i})">${column(c.x, CB - 4, ch(c.km) + 14, 36, 34 + c.km * 3.2, ASH, 'cCol' + i)}</g>
    <g id="cV${i}" opacity="0">${cone(c.x, CB + 12, 90, CB - 6, 18, ROCK2)}</g>
    <rect id="cSq${i}" x="${c.x - c.side / 2}" y="${CB + 26}" width="${c.side}" height="${c.side}" rx="${Math.min(10, c.side / 4)}" fill="${COR}" opacity="0"/>`);
});
// rate counters (million kg a second) and height readouts
add(C.cam, `<text id="cR0" x="220" y="${CB + 92}" text-anchor="middle" font-size="34" fill="#fff" opacity="0"><tspan id="cR0V" fill="${AMB}" class="big">1</tspan> million kg/s</text>
  <text id="cR1" x="500" y="${CB + 132}" text-anchor="middle" font-size="34" fill="#fff" opacity="0"><tspan id="cR1V" fill="${AMB}" class="big">16</tspan> million kg/s</text>
  <rect id="cR2bg" x="688" y="${CB + 98}" width="284" height="150" rx="18" fill="${NAVY}" opacity="0"/>
  <text id="cR2" x="830" y="${CB + 150}" text-anchor="middle" font-size="34" fill="#fff" opacity="0"><tspan id="cR2V" fill="${AMB}" class="big">100</tspan>+ million</text>
  <text id="cR2b" x="830" y="${CB + 190}" text-anchor="middle" font-size="19" fill="${DIM}" opacity="0">fits: about 140 to 500 million</text>
  <text id="cR2c" x="830" y="${CB + 226}" text-anchor="middle" font-size="28" fill="#fff" opacity="0">kg/s</text>
  <text id="cX1" x="360" y="${CB + 210}" text-anchor="middle" font-size="44" class="big" fill="${AMB}" opacity="0">×16</text>
`);
const HR = [['cH0', 220, 'about 8 km'], ['cH1', 500, 'about 16 km'], ['cH2', 830, 'about 32 km']];
HR.forEach(([id, x, t], i) => tag(C.cam, id, x, ch(COLS[i].km) - 40, t, null, null, WHT));
corner(C.cam, 'cC', 64, 318, 'fits to past eruptions', DIM);
show('C', TC); cutPop('C', TC);
showCorner('cC', TC + .1); fadeIn('#cRul', TC + .05, .3, 0);
const grow = (i, t0, t1) => ticker(t0, Math.max(t1, t0 + .3), (t) => { const k = Math.max(0, Math.min(1, (t - t0) / (t1 - t0))), e = 1 - Math.pow(1 - k, 3);
  const top = CB - (CB - ch(COLS[i].km) + 20) * e; $('cClipR' + i).setAttribute('y', top.toFixed(1)); $('cClipR' + i).setAttribute('height', (CB - top + 4).toFixed(1)); });
{ // L09: a million kg a second -> about 8 km
  const tm = at('million'), t8 = at('column', 3);
  pop('#cV0', TC + .05, .5); tl.set('#cSq0', { opacity: 1 }, tm - .1); pop('#cSq0', tm - .1, 0);
  tl.set('#cR0', { opacity: 1 }, tm); tl.fromTo('#cR0V', { scale: 1.6, transformOrigin: '50% 50%' }, { scale: 1, duration: .3, ease: 'back.out(2)' }, tm);
  grow(0, at('builds') - .1, t8 + .05); showTag('cH0', t8 - .05); }
{ // L10: 16 times more -> only about doubles
  const t16 = T.L10, td = at('doubles');
  pop('#cV1', t16, .5); tl.set('#cSq1', { opacity: 1 }, t16); tl.fromTo('#cSq1', { scale: .25, transformOrigin: '50% 0%' }, { scale: 1, duration: at('more') - t16 + .2, ease: 'power2.out' }, t16);
  fadeIn('#cX1', t16, .3, 0); tl.set('#cR1', { opacity: 1 }, t16);
  count(t16, at('more') - t16 + .1, 1, 16, (v) => { $('cR1V').textContent = Math.round(v); });
  grow(1, at('only', 2) - .1, td + .2); showTag('cH1', td + .05); }
{ // L11: doubling again -> more than 100 million kg a second (144 / 246 / 507 million by the three fits), about 32 km
  const ta = at('doubling'), t250 = at('100');
  pop('#cV2', ta, .5); tl.set('#cSq2', { opacity: 1 }, ta + .1);
  tl.fromTo('#cSq2', { scale: 60 / 240, transformOrigin: '50% 0%' }, { scale: 1, duration: t250 - ta + .2, ease: 'power2.inOut' }, ta + .1);
  const tsec = at('second', 2);
  grow(2, ta + .1, tsec + .05); showTag('cH2', tsec - .1);
  tl.set(['#cR2', '#cR2bg', '#cR2c'], { opacity: 1 }, t250 - .5);
  count(t250 - .5, .6, 16, 100, (v) => { $('cR2V').textContent = Math.round(v); });
  tl.fromTo('#cR2', { scale: 1 }, { scale: 1.1, duration: .12, yoyo: true, repeat: 1, transformOrigin: '50% 50%' }, t250 + .15);
  fadeIn('#cR2b', t250 + .4, .3, 6); }

// =============== kinetic keywords (narrated words only) ===============
kword('35', Math.max(.3, at('35') - .3), at('blast') - .02, true, [6, 35, 2]);
kword('BLAST', at('blast'), at('first') - .02);
kword('FIRST FEW', at('first'), T.L02 - .05, true);
kword('AIR', at('air') - .1, T.L03 - .05, true);
kword('SWALLOWS', at('swallows'), T.L04 - .05);
kword('HEATS', at('heats'), at('expands') - .02);
kword('EXPANDS', at('expands'), T.L05 - .05, true);
kword('LIGHTER', at('lighter'), at('floats') - .02, true);
kword('FLOATS', at('floats'), T.L06 - .05);
kword('CLIMBS', at('climbs'), at('spreads') - .02);
kword('FLAT', at('flat') - .1, T.L07 - .05, true);
kword('HEIGHT', at('height'), at('fast') - .02);
kword('HOW FAST', at('fast') - .15, T.L08 - .05, true);
kword('PAST ERUPTIONS', at('past'), at('price') - .02);
kword('PRICE', at('price'), T.L09 - .05, true);
kword('MILLION', at('million'), at('modest') - .02, true);
kword('MODEST', at('modest'), T.L10 - .05);
kword('16 TIMES', T.L10, at('doubles') - .02, true, [1, 16, 2]);
kword('DOUBLES', at('doubles'), T.L11 - .05);
kword('AGAIN', at('again'), at('100') - .02);
kword('100 MILLION', at('100'), null, true, [16, 100, 3]);

})();
