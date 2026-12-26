// InfoMotion Daily: "The River That Moved a Border, So Two Countries Moved the River" (border-river-in-concrete, 2026-12-26).
// One scene per beat, every cue on a spoken word. The river, banks, tract and channel are generic drawings (not a real map, not to scale).
'use strict';
(() => {
const { DUR, tl, $, add, AMB, CYN, COR, WHT, NAVY, GREY, DIM, w, lineS, smooth, clamp, X, tw, camV, cam, drawIn, pop, fadeIn, fadeOut,
  ticker, count, tag, showTag, brackets, showBr, corner, showCorner, scene, show, cutPop, num, countUp, arrow, showArrow, kword, commas } = M;
const LAND = '#22306A', LANDE = '#3A4C96', WATER = '#1F7FA8', DRY = '#4A5373', CONC = '#8C96B3';
const T = { A: 0, B: lineS('L03'), C: lineS('L04'), D: lineS('L05'), E: lineS('L06'), F: lineS('L07'), G: lineS('L10'), H: lineS('L11'),
  I: lineS('L12'), J: lineS('L13'), K: lineS('L15'), END: DUR };


// local pop and tag helpers: scale about an explicit centre with X() (a CSS transform-origin on these SVG groups left an offset)
function ppop(id, cx, cy, t, from = 0, ease = 'back.out(2.4)', dur = .38) {
  const st = X(id, cx, cy, { s: from }); tl.set('#' + id, { opacity: 1 }, t);
  tl.fromTo(st, { s: from }, { s: 1, duration: dur, ease, onUpdate: st.ap, immediateRender: false }, t);
}
const TP = {};
function tg(parent, id, x, y, text, lx, ly, col) { tag(parent, id, x, y, text, lx, ly, col); TP[id] = [x, y]; }
function st(id, t) {
  tl.set('#' + id, { opacity: 1 }, t);
  if (document.getElementById(id + 'L')) drawIn($(id + 'L'), t, .25);
  const [x, y] = TP[id], s = X(id + 'P', x, y, { s: .4 });
  tl.fromTo(s, { s: .4 }, { s: 1, duration: .38, ease: 'back.out(2.4)', onUpdate: s.ap, immediateRender: false }, t + .08);
}

// ---------- shared drawings ----------
// river centre line across the card: base y plus a gentle generic wiggle; returns an SVG path
const wig = (x, ph = 0) => 24 * Math.sin(x / 150 + ph) + 12 * Math.sin(x / 57 + 1 + ph);
const rpts = (y0, ph = 0, x0 = 20, x1 = 1060) => { const P = []; for (let x = x0; x <= x1 + .1; x += 20) P.push([x, y0 + wig(x, ph)]); return P; };
const pd = (P) => P.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
const band = (P, Q) => pd(P) + ' ' + Q.slice().reverse().map(p => 'L' + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ') + ' Z';
const DASH = 'stroke-dasharray="20 14"';
function river(parent, id, wdt = 66) {          // river band #<id> and its dashed border line #<id>B are separate elements
  add(parent, `<path id="${id}" d="" stroke="${WATER}" stroke-width="${wdt}" fill="none" stroke-linecap="butt" stroke-linejoin="round"/>
    <path id="${id}H" d="" stroke="${CYN}" stroke-width="5" stroke-opacity=".55" fill="none"/>`);
  return (y0, ph = 0) => { const d = pd(rpts(y0, ph)); $(id).setAttribute('d', d); $(id + 'H').setAttribute('d', d); };
}
function border(parent, id) {
  add(parent, `<path id="${id}" d="" stroke="${WHT}" stroke-width="6" fill="none" ${DASH}/>`);
  return (y0, ph = 0) => $(id).setAttribute('d', pd(rpts(y0, ph)));
}
// generic house block, origin = bottom centre
const house = (x, y, s, id) => `<g id="${id}"><g transform="translate(${x} ${y}) scale(${s})"><rect x="-22" y="-30" width="44" height="30" fill="#C9D2E6"/>
  <path d="M-28,-28 L0,-52 L28,-28 Z" fill="#AEB7CF"/><rect x="-6" y="-18" width="12" height="18" fill="#5B6582"/></g></g>`;

// =============== A (L01-L02): the river slides south past the amber tract; a question mark over it ===============
const A = scene('A');
const CHAM = 'M380,640 C420,600 520,592 610,605 C680,615 720,640 712,672 C700,705 620,715 520,712 C440,710 385,690 380,640 Z';
add(A.cam, `<rect x="40" y="290" width="1000" height="750" fill="${LAND}"/>
  <path id="chA" d="${CHAM}" fill="${AMB}" fill-opacity=".55" stroke="${AMB}" stroke-width="5"/>`);
const rvA = river(A.cam, 'rvA');
const bdA = border(A.cam, 'bdA'), bdA2 = border(A.cam, 'bdA2');
tg(A.cam, 'tgUS', 250, 370, 'United States', null, null, DIM);
tg(A.cam, 'tgMX', 820, 975, 'Mexico', null, null, DIM);
tg(A.cam, 'tgCh', 545, 520, 'El Chamizal', 545, 640, AMB);
add(A.cam, `<g id="qA" opacity="0"><circle cx="545" cy="655" r="62" fill="${NAVY}" stroke="${AMB}" stroke-width="6"/>
  <text class="big" x="545" y="690" text-anchor="middle" font-size="96" fill="${AMB}">?</text></g>`);
show('A', 0, T.B);
cam(A.cs, 1.0, 540, 665, 540, 665, 0, .01);
cam(A.cs, 1.06, 545, 660, 540, 665, .01, T.B - .01, 'sine.inOut');
{ const t1 = w('L01', 5) + .4;
  // the border is uncertain: one dashed line rides the river, a ghost stays on the old course (the question in L02)
  ticker(0, T.B, (t) => { const k = smooth(t / t1), y = 560 + 260 * k; rvA(y, .2 * k); bdA(y, .2 * k); bdA2(560); });
  tl.set('#bdA2', { opacity: 0 }, 0); tl.to(['#bdA', '#bdA2'], { opacity: .55, duration: .3 }, w('L01', 3)); }
st('tgMX', w('L01', 9));
st('tgUS', w('L01', 12));
tl.fromTo('#chA', { attr: { 'fill-opacity': .55 } }, { attr: { 'fill-opacity': .9 }, duration: .2, yoyo: true, repeat: 1 }, w('L01', 7));
tl.fromTo(['#bdA', '#bdA2'], { attr: { 'stroke-width': 6 } }, { attr: { 'stroke-width': 12 }, duration: .18, yoyo: true, repeat: 1 }, w('L02', 4));
st('tgCh', w('L02', 1));
ppop('qA', 545, 655, w('L02', 6), .3);

// =============== B (L03): a treaty page and a speed dial; the needle swings to "fast" ===============
const B = scene('B');
add(B.cam, `<g id="docB"><rect x="110" y="430" width="330" height="420" rx="18" fill="#DCE2EE"/>
  ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="150" y="${500 + i * 46}" width="${i % 2 ? 210 : 250}" height="14" rx="7" fill="#AEB7CF"/>`).join('')}
  <circle cx="370" cy="790" r="34" fill="none" stroke="${AMB}" stroke-width="7"/><circle cx="370" cy="790" r="16" fill="${AMB}"/></g>`);
const DC = [720, 700], DR = 200;
{ let m = ''; for (let i = 0; i <= 10; i++) { const a = (-120 + i * 24) * Math.PI / 180;
    m += `<line x1="${(DC[0] + Math.sin(a) * (DR - 26)).toFixed(1)}" y1="${(DC[1] - Math.cos(a) * (DR - 26)).toFixed(1)}" x2="${(DC[0] + Math.sin(a) * DR).toFixed(1)}" y2="${(DC[1] - Math.cos(a) * DR).toFixed(1)}" stroke="${i > 7 ? COR : DIM}" stroke-width="${i % 5 ? 4 : 7}"/>`; }
  add(B.cam, `<g id="dialB"><path d="M${DC[0] - DR * .866},${DC[1] + DR * .5} A${DR},${DR} 0 1 1 ${DC[0] + DR * .866},${DC[1] + DR * .5}" fill="none" stroke="#33438A" stroke-width="16"/>${m}
    <text x="${DC[0] - 150}" y="${DC[1] + 150}" text-anchor="middle" font-size="34" font-weight="700" fill="${DIM}">slow</text>
    <text x="${DC[0] + 150}" y="${DC[1] + 150}" text-anchor="middle" font-size="34" font-weight="700" fill="${COR}">fast</text>
    <g id="ndB"><path d="M${DC[0]},${DC[1] - DR + 40} L${DC[0] + 13},${DC[1]} L${DC[0] - 13},${DC[1]} Z" fill="${AMB}"/></g><circle cx="${DC[0]}" cy="${DC[1]}" r="20" fill="#fff"/></g>`); }
tg(B.cam, 'tgRule', 275, 380, 'treaty rule', null, null, AMB);
show('B', T.B, T.C); cutPop('B', T.B);
st('tgRule', w('L03', 1));
{ const t0 = w('L03', 6), t1 = w('L03', 8);
  ticker(T.B, T.C, (t) => { const k = smooth((t - t0) / .45), back = smooth((t - t1 - .5) / .7);
    const a = -100 + 200 * k - 120 * back + 6 * Math.sin(t * 9) * (1 - k);
    $('ndB').setAttribute('transform', `rotate(${a.toFixed(1)} ${DC[0]} ${DC[1]})`); }); }

// =============== C (L04): the river creeps south in small steps; the dashed border follows every step ===============
const C = scene('C');
add(C.cam, `<rect x="40" y="290" width="1000" height="750" fill="${LAND}"/><g id="ghC"></g>`);
const rvC = river(C.cam, 'rvC'), bdC = border(C.cam, 'bdC');
tg(C.cam, 'tgSlow', 540, 360, 'slow erosion', null, null, CYN);
tg(C.cam, 'tgBdC', 820, 960, 'border', null, null, WHT);
show('C', T.C, T.D); cutPop('C', T.C);
{ const t0 = w('L04', 3), t1 = w('L04', 10) + .3, steps = 5, Y0 = 520, Y1 = 820;
  const yAt = (t) => { const p = clamp((t - t0) / (t1 - t0), 0, 1) * steps, i = Math.floor(p), f = p - i; return Y0 + (Y1 - Y0) * (Math.min(i, steps) + (i < steps ? smooth(f / .35) : 0)) / steps; };
  ticker(T.C, T.D, (t) => { const y = yAt(t); rvC(y); bdC(y); });
  let g = ''; for (let i = 0; i < steps; i++) g += `<path id="ghC${i}" d="${pd(rpts(Y0 + (Y1 - Y0) * i / steps))}" stroke="${CYN}" stroke-width="3" stroke-opacity=".35" fill="none" opacity="0"/>`;
  add('ghC', g);
  for (let i = 0; i < steps; i++) tl.set('#ghC' + i, { opacity: 1 }, t0 + (t1 - t0) * (i + .4) / steps); }
st('tgSlow', w('L04', 5));
st('tgBdC', w('L04', 8));

// =============== D (L05): a flood; the river jumps south at once; the border stays in the old, dry bed ===============
const D = scene('D');
add(D.cam, `<rect x="40" y="290" width="1000" height="750" fill="${LAND}"/>
  <path id="oldD" d="${pd(rpts(520))}" stroke="${DRY}" stroke-width="66" fill="none" opacity="0"/>
  <path id="flD" d="${band(rpts(470), rpts(880, .6))}" fill="${WATER}" opacity="0"/>`);
const rvD = river(D.cam, 'rvD'), bdD = border(D.cam, 'bdD');
tg(D.cam, 'tgOld', 300, 380, 'old bed', 300, 520 + wig(300), DIM);
tg(D.cam, 'tgBdD', 790, 380, 'border', 790, 520 + wig(790), WHT);
show('D', T.D, T.E); cutPop('D', T.D);
{ const tf = w('L05', 3), tj = w('L05', 6);
  ticker(T.D, T.E, (t) => { const k = smooth((t - tj) / .3); rvD(520 + 300 * k, .6 * k); bdD(520); });
  tl.fromTo('#flD', { opacity: 0 }, { opacity: .7, duration: .35 }, tf);
  tl.to('#flD', { opacity: 0, duration: .3 }, tj + .25);
  tl.set('#oldD', { opacity: 1 }, tj + .1);
  tl.fromTo('#bdD', { attr: { stroke: WHT } }, { attr: { stroke: AMB }, duration: .2 }, w('L05', 9)); }
st('tgBdD', w('L05', 8));
st('tgOld', w('L05', 6) + .35);

// =============== E (L06-L07): two claims side by side: "crept" (small steps) and "jumped" (one leap) ===============
const E = scene('E');
const panel = (x, id, title) => { add(E.cam, `<g id="${id}"><rect x="${x}" y="400" width="440" height="560" rx="30" fill="#18224E" stroke="#33438A" stroke-width="4"/>
  <rect x="${x + 30}" y="470" width="380" height="440" rx="18" fill="${LAND}"/></g>`); tg(E.cam, id + 'T', x + 220, 355, title, null, null, DIM); };
panel(70, 'pUS', 'United States'); panel(570, 'pMX', 'Mexico');
const mini = (x0, y) => { const P = []; for (let x = x0 + 30; x <= x0 + 410; x += 10) P.push([x, y + 10 * Math.sin((x - x0) / 40)]); return pd(P); };
add(E.cam, `<g id="crE">${[0, 1, 2, 3].map(i => `<path id="crE${i}" d="${mini(70, 560 + i * 70)}" stroke="${i === 3 ? WATER : CYN}" stroke-width="${i === 3 ? 30 : 3}" stroke-opacity="${i === 3 ? 1 : .4}" fill="none" opacity="0"/>`).join('')}</g>
  <path id="jpOld" d="${mini(570, 560)}" stroke="${DRY}" stroke-width="30" fill="none" opacity="0"/>
  <path id="jpNew" d="${mini(570, 800)}" stroke="${WATER}" stroke-width="30" fill="none" opacity="0"/>
  <path id="jpRiv" d="${mini(570, 560)}" stroke="${WATER}" stroke-width="30" fill="none"/>
  <text id="crT" class="big" x="290" y="880" text-anchor="middle" font-size="64" fill="${AMB}" opacity="0">crept</text>
  <text id="jpT" class="big" x="790" y="890" text-anchor="middle" font-size="64" fill="${AMB}" opacity="0">jumped</text>`);
arrow(E.cam, 'jpA', 700, 590, 700, 770, AMB, 8);
show('E', T.E, T.F); cutPop('E', T.E);
tl.set('#pMX', { opacity: .35 }, T.E); tl.set(['#jpRiv'], { opacity: .35 }, T.E);
st('pUST', w('L06', 1));
{ const t0 = w('L06', 3), t1 = w('L06', 5);
  [0, 1, 2, 3].forEach(i => tl.set('#crE' + i, { opacity: 1 }, t0 + (t1 - t0) * i / 3));
  [0, 1, 2].forEach(i => tl.to('#crE' + i, { attr: { 'stroke-width': 3 }, duration: .01 }, t0));
  ppop('crT', 290, 860, t1, .5); }
tl.to('#pMX', { opacity: 1, duration: .25 }, w('L06', 7)); tl.to('#jpRiv', { opacity: 1, duration: .25 }, w('L06', 7));
st('pMXT', w('L06', 7));
{ const tj = w('L06', 10);
  tl.set('#jpRiv', { opacity: 0 }, tj); tl.set(['#jpOld', '#jpNew'], { opacity: 1 }, tj);
  showArrow('jpA', tj - .15, .25); ppop('jpT', 790, 870, tj + .05, .5);
  tl.to('#pUS', { opacity: .45, duration: .3 }, tj); }

// =============== F (L08-L09): a timeline (1852 to 1911); the river creeps until 1864, then jumps; the tract splits ===============
const F = scene('F');
const TX = (yr) => 150 + (yr - 1852) / (1911 - 1852) * 780;
add(F.cam, `<rect x="40" y="470" width="1000" height="570" fill="${LAND}"/>
  <line x1="${TX(1852)}" y1="400" x2="${TX(1911)}" y2="400" stroke="#33438A" stroke-width="6"/>
  <text x="${TX(1852)}" y="455" text-anchor="middle" font-size="30" fill="${GREY}">1852</text>
  <text x="${TX(1911)}" y="455" text-anchor="middle" font-size="30" fill="${GREY}">1911</text>
  <line id="tlF" x1="${TX(1852)}" y1="400" x2="${TX(1852)}" y2="400" stroke="${CYN}" stroke-width="10" stroke-linecap="round"/>
  <circle id="tkF" cx="${TX(1852)}" cy="400" r="14" fill="#fff" stroke="${CYN}" stroke-width="5"/>
  <path id="acF" d="" fill="${CYN}" fill-opacity=".45"/>
  <path id="amF" d="${band(rpts(700, .3), rpts(860, .6))}" fill="${AMB}" fill-opacity=".55" opacity="0"/>
  <path id="bed52" d="${pd(rpts(560))}" stroke="${GREY}" stroke-width="4" fill="none" ${DASH}/>`);
num(F.cam, 'yrF', TX(1864), 360, 52, AMB, { cls: 'big' });
add(F.cam, `<path id="fl64" d="${pd(rpts(700, .3))}" stroke="#fff" stroke-width="7" fill="none" opacity="0"/>`);
const rvF = river(F.cam, 'rvF');
num(F.cam, 'acrF', 540, 1010, 64, AMB, { suffix: ' acres', prefix: 'about ' });
tg(F.cam, 'tgToUS', 250, 630, 'to United States', null, null, CYN);
tg(F.cam, 'tgToMX', 760, 820, 'to Mexico', null, null, AMB);
tg(F.cam, 'tgFl', 800, 625, 'bed before 1864 flood', null, null, WHT);
show('F', T.F, T.G); cutPop('F', T.F);
{ const tc = w('L07', 7), t64 = w('L07', 11), tj = w('L07', 13);
  const yAt = (t) => t < tj ? 560 + 140 * smooth((t - tc) / (t64 - tc)) : 700 + 160 * smooth((t - tj) / .3);
  ticker(T.F, T.G, (t) => { const y = yAt(t), ph = t < tj ? .3 * smooth((t - tc) / (t64 - tc)) : .3 + .3 * smooth((t - tj) / .3);
    rvF(y, ph);
    const ya = Math.min(y, 700); $('acF').setAttribute('d', ya > 562 ? band(rpts(560), rpts(ya, Math.min(ph, .3))) : '');
    const yr = t < tc ? 1852 : t < t64 + .1 ? 1852 + 12 * smooth((t - tc) / (t64 - tc + .1)) : 1864;
    $('tlF').setAttribute('x2', TX(yr)); $('tkF').setAttribute('cx', TX(yr)); });
  countUp('yrF', tc, t64 - tc + .1, 1852, 1864, (v) => String(Math.round(v)), 'power1.inOut');
  tl.set('#amF', { opacity: 1 }, tj + .15); fadeIn('#amF', tj + .15, .3, 0); }
const t64F = w('L07', 11);
st('tgFl', t64F);
countUp('acrF', w('L08', 6), .8, 0, 600);
{ const ts = w('L08', 2);
  tl.set('#fl64', { opacity: 1 }, ts); drawIn($('fl64'), ts, .5);
  st('tgToUS', w('L09', 3)); st('tgToMX', w('L09', 12)); }

// =============== G (L10): the 1911 ruling: a promised tick, then a coral REFUSED stamp ===============
const G = scene('G');
add(G.cam, `<g id="docG"><rect x="300" y="380" width="480" height="600" rx="22" fill="#DCE2EE"/>
  <text x="540" y="460" text-anchor="middle" font-size="40" font-weight="700" fill="${NAVY}">1911 ruling</text>
  ${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="350" y="${510 + i * 44}" width="${i % 3 ? 330 : 380}" height="14" rx="7" fill="#AEB7CF"/>`).join('')}
  <rect x="350" y="860" width="56" height="56" rx="10" fill="none" stroke="${NAVY}" stroke-width="5"/>
  <path id="tickG" d="M362,888 L378,904 L402,868" stroke="${AMB}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>
  <text x="425" y="900" font-size="32" font-weight="700" fill="${NAVY}">accept</text></g>
  <g id="stG" opacity="0"><g transform="rotate(-14 560 720)"><rect x="350" y="650" width="420" height="130" rx="16" fill="none" stroke="${COR}" stroke-width="10"/>
  <text class="big" x="560" y="745" text-anchor="middle" font-size="76" fill="${COR}">REFUSED</text></g></g>`);
tg(G.cam, 'tgUSG', 540, 340, 'United States', null, null, DIM);
show('G', T.G, T.H); cutPop('G', T.G);
st('tgUSG', w('L10', 2));
{ const tp = w('L10', 2) + .1; tl.set('#tickG', { opacity: 1 }, tp); drawIn($('tickG'), tp, .35);
  tl.fromTo('#tickG', { attr: { 'stroke-width': 9 } }, { attr: { 'stroke-width': 15 }, duration: .15, yoyo: true, repeat: 1 }, w('L10', 9)); }
ppop('stG', 560, 715, w('L10', 4) - .1, 1.8, 'power4.in', .25);
tl.fromTo('#docG', { x: 0 }, { x: 8, duration: .05, yoyo: true, repeat: 3 }, w('L10', 4) + .15);

// =============== H (L11): the year counter runs from 1911 to 1963; the gap counts up to 52 years ===============
const H = scene('H');
add(H.cam, `<text id="yrH" class="mono" x="540" y="560" text-anchor="middle" font-size="150" fill="#fff">1911</text>
  <rect x="140" y="660" width="800" height="40" rx="20" fill="#1C2654" stroke="#33438A" stroke-width="3"/>
  <rect id="barH" x="140" y="660" width="40" height="40" rx="20" fill="${CYN}"/>
  <text x="140" y="750" font-size="30" fill="${GREY}">1911</text><text x="940" y="750" text-anchor="end" font-size="30" fill="${GREY}">1963</text>`);
num(H.cam, 'gapH', 540, 900, 110, AMB, { suffix: ' years' });
tg(H.cam, 'tgPres', 540, 360, 'every president', null, null, DIM);
show('H', T.H, T.I); cutPop('H', T.H);
st('tgPres', w('L11', 2));
{ const t0 = w('L11', 2), t1 = w('L11', 8);
  ticker(T.H, T.I, (t) => { const k = smooth((t - t0) / (t1 - t0)); $('yrH').textContent = String(Math.round(1911 + 52 * k));
    $('barH').setAttribute('width', (40 + 760 * k).toFixed(1)); });
  countUp('gapH', w('L11', 5), .8, 0, 52); }

// =============== I (L12): a deal; a block of houses greys out; more than 5,000 residents move ===============
const I = scene('I');
let hs = ''; const HP = [];
for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { const x = 180 + c * 120 + (r % 2) * 30, y = 470 + r * 110; HP.push([x, y]); hs += house(x, y, 1.15, 'hI' + HP.length); }
add(I.cam, `<rect x="40" y="290" width="1000" height="750" fill="${LAND}"/><g id="hsI">${hs}</g>
  <rect x="40" y="900" width="1000" height="140" fill="#18224E"/>`);
num(I.cam, 'popI', 540, 1000, 96, AMB, { suffix: '+' });
corner(I.cam, 'cnDeal', 64, 318, 'deal honours the ruling', AMB);
tg(I.cam, 'tgEP', 860, 850, 'El Paso', null, null, DIM);
show('I', T.I, T.J); cutPop('I', T.I);
showCorner('cnDeal', w('L12', 2));
countUp('popI', w('L12', 8), .9, 0, 5000);
HP.forEach((p, i) => tl.to('#hI' + (i + 1) + ' rect, #hI' + (i + 1) + ' path', { attr: { fill: DRY }, duration: .2 }, w('L12', 8) + i * .025));
st('tgEP', w('L12', 10));
HP.forEach((p, i) => tl.to('#hI' + (i + 1), { opacity: 0, y: -30, duration: .35 }, w('L12', 15) + (i % 7) * .03));

// =============== J (L13-L14): engineers move the river into a new bed lined with concrete, more than four miles long ===============
const J = scene('J');
const OLD = 'M40,560 C200,560 300,600 380,700 C450,800 640,830 720,760 C780,700 860,640 1040,640';
const NEW = 'M40,560 C200,560 330,590 460,610 C600,632 760,640 1040,640';
add(J.cam, `<rect x="40" y="290" width="1000" height="750" fill="${LAND}"/>
  <path id="oldJ" d="${OLD}" stroke="${WATER}" stroke-width="66" fill="none"/>
  <path id="planJ" d="${NEW}" stroke="#fff" stroke-width="5" fill="none" ${DASH} opacity="0"/>
  <path id="edgeJ" d="${NEW}" stroke="#DCE2EE" stroke-width="104" fill="none" opacity="0"/>
  <path id="concJ" d="${NEW}" stroke="${CONC}" stroke-width="92" fill="none" opacity="0"/>
  <path id="watJ" d="${NEW}" stroke="${WATER}" stroke-width="56" fill="none" opacity="0"/>`);
tg(J.cam, 'tgEng', 540, 380, 'engineers', null, null, DIM);
tg(J.cam, 'tgConc', 640, 470, 'concrete', 640, 625, CONC);
add(J.cam, `<g id="miJ" opacity="0"><rect x="330" y="850" width="420" height="120" rx="24" fill="${NAVY}" stroke="${AMB}" stroke-width="4"/>
  <text id="miJT" class="big" x="540" y="935" text-anchor="middle" font-size="76" fill="${AMB}">0 miles</text></g>`);
show('J', T.J, T.K); cutPop('J', T.J);
st('tgEng', w('L13', 1));
{ const tm = w('L13', 2); fadeIn('#planJ', tm, .35, 0);
  tl.to('#oldJ', { attr: { stroke: DRY }, duration: .5 }, w('L13', 4)); }
{ const tb = w('L14', 4); tl.set('#concJ', { opacity: 1 }, tb); drawIn($('concJ'), tb, .9, 'power2.inOut');
  const tc = w('L14', 8); tl.set('#edgeJ', { opacity: 1 }, tc); fadeIn('#edgeJ', tc, .3, 0); st('tgConc', tc);
  tl.set('#watJ', { opacity: 1 }, tc + .2); drawIn($('watJ'), tc + .2, 1.0, 'power1.inOut');
  const tn = w('L14', 10); ppop('miJ', 540, 910, tn, .6);
  count(tn, w('L14', 12) - tn + .3, 0, 4, (v) => { $('miJT').textContent = (v >= 3.999 ? '4+' : Math.floor(v)) + ' miles'; }, 'power2.out'); }

// =============== K (L15): cross-section of the concrete channel; the border drops onto its centre line ===============
const K = scene('K');
add(K.cam, `<rect x="40" y="560" width="1000" height="480" fill="${LAND}"/>
  <path d="M90,560 L330,560 L410,840 L670,840 L750,560 L990,560" stroke="${CONC}" stroke-width="34" fill="none" stroke-linejoin="round"/>
  <path d="M352,610 L418,822 L662,822 L728,610 Z" fill="${WATER}"/><path d="M352,610 L728,610" stroke="${CYN}" stroke-width="5" stroke-opacity=".6"/>
  <line id="clK" x1="540" y1="420" x2="540" y2="900" stroke="${WHT}" stroke-width="8" ${DASH} opacity="0"/>`);
tg(K.cam, 'tgUSK', 200, 500, 'United States', null, null, DIM);
tg(K.cam, 'tgMXK', 880, 500, 'Mexico', null, null, DIM);
tg(K.cam, 'tgBdK', 540, 360, 'border', null, null, WHT);
brackets(K.cam, 'brK', 540, 715, 235, 185, AMB, 6);
show('K', T.K); cutPop('K', T.K);
cam(K.cs, 1.0, 540, 665, 540, 665, T.K, .01);
cam(K.cs, 1.06, 540, 680, 540, 665, T.K + .01, DUR - T.K - .01, 'sine.inOut');
tl.set(['#tgUSK', '#tgMXK'], { opacity: 1 }, T.K);
{ const tl1 = w('L15', 1); tl.set('#clK', { opacity: 1 }, tl1);
  tl.fromTo('#clK', { attr: { y2: 420 } }, { attr: { y2: 900 }, duration: .5, ease: 'power3.out', immediateRender: false }, tl1); }
st('tgBdK', w('L15', 5));
ppop('brK', 540, 700, w('L15', 9), 1.5, 'expo.out', .3);

// =============== kinetic type under the card (narrated words only) ===============
kword('RIO GRANDE', .25, w('L01', 4) - .02);
kword('SOUTH', w('L01', 4), w('L01', 9) - .02, true);
kword('MEXICO', w('L01', 9), T.A + lineS('L02') - .05);
kword('BORDER', w('L02', 4), w('L02', 6) - .02);
kword('WHOSE LAND', w('L02', 6), T.B - .05, true);
kword('TREATY', w('L03', 1), w('L03', 5) - .02);
kword('HOW FAST', w('L03', 5), T.C - .05, true);
kword('CREPT', w('L04', 3), w('L04', 8) - .02);
kword('BORDER', w('L04', 8), T.D - .05, true);
kword('FLOOD', w('L05', 3), w('L05', 6) - .02);
kword('JUMP', w('L05', 6), w('L05', 9) - .02, true);
kword('STAYED', w('L05', 9), T.E - .05);
kword('UNITED STATES', w('L06', 1), w('L06', 5) - .02);
kword('CREPT', w('L06', 5), w('L06', 7) - .02, true);
kword('MEXICO', w('L06', 7), w('L06', 10) - .02);
kword('JUMPED', w('L06', 10), T.F - .05, true);
kword('ARBITRATORS', w('L07', 3), w('L07', 7) - .02);
kword('CREPT', w('L07', 7), w('L07', 10) - .02);
kword('GREAT FLOOD', w('L07', 10), w('L07', 13) - .02, true);
kword('JUMPED', w('L07', 13), lineS('L08') - .05);
kword('SPLIT', w('L08', 2), w('L08', 7) - .02);
kword('600', w('L08', 7), lineS('L09') - .05, true, [0, 600, 3]);
kword('UNITED STATES', w('L09', 3), w('L09', 12) - .02);
kword('MEXICO', w('L09', 12), T.G - .05, true);
kword('REFUSED', w('L10', 4), w('L10', 9) - .02, true);
kword('PROMISED', w('L10', 9), T.H - .05);
kword('PRESIDENT', w('L11', 2), w('L11', 6) - .02);
kword('52', w('L11', 6), w('L11', 10) - .02, true, [0, 52, 2]);
kword('SETTLE', w('L11', 10), T.I - .05);
kword('DEAL', w('L12', 2), w('L12', 9) - .02);
kword('5,000', w('L12', 9), w('L12', 15) - .02, true);
kword('MOVE', w('L12', 15), T.J - .05);
kword('ENGINEERS', w('L13', 1), w('L13', 2) - .02);
kword('MOVED', w('L13', 2), T.J + (lineS('L14') - T.J) - .05, true);
kword('NEW BED', w('L14', 4), w('L14', 8) - .02);
kword('CONCRETE', w('L14', 8), w('L14', 12) - .02);
kword('FOUR MILES', w('L14', 12), T.K - .05, true);
kword('CENTRE LINE', w('L15', 1), w('L15', 5) - .02);
kword('BORDER', w('L15', 5), w('L15', 9) - .02);
kword('PERMANENT', w('L15', 9), null, true);
})();
