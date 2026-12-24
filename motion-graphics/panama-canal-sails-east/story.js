// InfoMotion Daily: "The Panama Canal's Pacific End Lies East of Its Atlantic End" (panama-canal-sails-east, 2026-12-24).
// One scene per beat, every cue on a spoken word. Map shapes are generic drawings (not a real map, not to scale).
'use strict';
(() => {
const { DUR, tl, $, add, AMB, CYN, COR, NAVY, GREY, DIM, w, lineS, smooth, clamp, X, tw, camV, cam, drawIn, pop, fadeIn, fadeOut,
  ticker, count, tag, showTag, brackets, showBr, corner, showCorner, scene, show, cutPop, num, countUp, route, drawRoute, pin, dropPin,
  arrow, showArrow, kword, commas } = M;
const LAND = '#22306A', LANDE = '#3A4C96', SEA = '#0E1430';
const T = { A: 0, B: lineS('L02'), C: lineS('L03'), D: lineS('L06'), F: lineS('L07'), G: lineS('L10'), END: DUR };

// ---------- shared drawings ----------
// flat top-down cargo ship, bow pointing up (local origin = centre); no flag, no marks
const shipTop = (s = 1) => `<g transform="scale(${s})"><path d="M0,-70 C24,-44 26,40 20,66 L-20,66 C-26,40 -24,-44 0,-70Z" fill="#DCE2EE" stroke="${NAVY}" stroke-width="4"/>
  <rect x="-13" y="-34" width="26" height="16" rx="3" fill="${COR}"/><rect x="-13" y="-14" width="26" height="16" rx="3" fill="${CYN}"/>
  <rect x="-13" y="6" width="26" height="16" rx="3" fill="${AMB}"/><rect x="-15" y="34" width="30" height="22" rx="4" fill="#AEB7CF"/></g>`;
// compass rose; needle element #<id>N rotates about the centre (bearing in degrees, 0 = north/up)
function compass(parent, id, cx, cy, r, letters = true) {
  let ticks = '';
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, k = i % 4 ? 10 : 20;
    ticks += `<line x1="${(cx + Math.sin(a) * (r - k)).toFixed(1)}" y1="${(cy - Math.cos(a) * (r - k)).toFixed(1)}" x2="${(cx + Math.sin(a) * r).toFixed(1)}" y2="${(cy - Math.cos(a) * r).toFixed(1)}" stroke="${DIM}" stroke-width="${i % 4 ? 3 : 5}"/>`; }
  const L = letters ? [['N', 0], ['E', 90], ['S', 180], ['W', 270]].map(([t, b]) => { const a = b * Math.PI / 180, d = r + 30;
    return `<text x="${(cx + Math.sin(a) * d).toFixed(1)}" y="${(cy - Math.cos(a) * d + 12).toFixed(1)}" text-anchor="middle" font-size="${Math.round(r * .26 + 10)}" font-weight="700" fill="${t === 'N' ? '#fff' : GREY}">${t}</text>`; }).join('') : '';
  add(parent, `<g id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#131B3F" stroke="${DIM}" stroke-width="4"/>${ticks}${L}
    <g id="${id}N"><path d="M${cx},${cy - r * .82} L${cx + r * .13},${cy} L${cx - r * .13},${cy} Z" fill="${AMB}"/><path d="M${cx},${cy + r * .82} L${cx + r * .13},${cy} L${cx - r * .13},${cy} Z" fill="#5B6582"/>
    <circle cx="${cx}" cy="${cy}" r="${r * .09}" fill="#fff"/></g></g>`);
  return (b) => $(id + 'N').setAttribute('transform', `rotate(${b.toFixed(2)} ${cx} ${cy})`);
}
// generic outline of the Americas in a 1000 x 750 local box (drawn, not traced from a real map)
const NA = 'M300,40 C420,30 560,22 700,45 C740,55 765,80 760,98 C745,120 715,130 722,150 C730,165 710,180 690,190 C675,205 660,228 652,262 C650,280 660,292 668,302 C655,300 640,286 622,282 C595,280 570,292 556,305 C545,318 545,332 560,345 C572,356 580,372 600,385 L592,394 C575,388 555,377 520,358 C490,340 460,312 432,272 C415,245 402,215 392,165 C360,130 300,116 250,110 C215,104 195,96 190,88 C205,70 240,55 300,40 Z';
const SA = 'M600,385 C620,378 640,374 668,378 C700,384 735,402 765,420 C800,440 828,455 822,480 C815,510 795,545 772,568 C745,600 712,632 690,660 C668,690 650,718 632,738 C620,730 614,712 618,690 C622,650 612,610 604,570 C598,530 596,490 586,456 C580,430 574,410 590,392 Z';
function americas(parent, id) { add(parent, `<g id="${id}" transform="translate(130 300) scale(.92)"><path d="${NA}" fill="${LAND}" stroke="${LANDE}" stroke-width="5" stroke-linejoin="round"/>
  <path d="${SA}" fill="${LAND}" stroke="${LANDE}" stroke-width="5" stroke-linejoin="round"/><g id="${id}R"></g></g>`); return id + 'R'; }
const MP = (x, y) => [130 + x * .92, 300 + y * .92];          // map local -> card pixels
// the isthmus, close up: a strip lying across the card, tilted where the canal crosses it
const STRIP = 'M40,600 C150,600 300,580 450,530 C560,495 700,455 850,450 C950,448 1000,465 1040,480 L1040,740 C980,730 920,722 850,722 C760,722 700,745 640,770 C560,800 470,825 350,845 C250,860 120,870 40,870 Z';
const CANAL = 'M450,530 C455,590 480,630 530,670 C580,710 620,735 640,770';
const C0 = [450, 530], C1 = [640, 770];
function isthmus(parent, id, canal = true) {
  add(parent, `<g id="${id}"><path d="${STRIP}" fill="${LAND}" stroke="${LANDE}" stroke-width="5"/>
    ${canal ? `<path id="${id}C" d="${CANAL}" stroke="${CYN}" stroke-width="14" fill="none" stroke-linecap="round"/>` : ''}</g>`);
}

// =============== A (L01): a ship sails down the channel; the compass needle hunts, then settles on southeast ===============
const A = scene('A');
add(A.cam, `<rect x="40" y="290" width="1000" height="750" fill="${LAND}"/>
  <path d="M-40,170 L1000,1210" stroke="${SEA}" stroke-width="170"/><path d="M-40,170 L1000,1210" stroke="${CYN}" stroke-width="170" stroke-opacity=".16"/>
  <path d="M-40,170 L1000,1210" stroke="${CYN}" stroke-width="4" stroke-dasharray="26 22" stroke-opacity=".55"/>
  <g id="wakeA"></g><g id="shipA">${shipTop(1.15)}</g>`);
const needleA = compass(A.cam, 'cpA', 790, 520, 125);
add(A.cam, `<text id="seA" class="big" x="790" y="770" text-anchor="middle" font-size="84" fill="${AMB}" opacity="0">SE</text>`);
show('A', 0, T.B);
cam(A.cs, 1.0, 540, 665, 540, 665, 0, .01);
cam(A.cs, 1.07, 520, 650, 540, 665, .01, T.B - .01, 'sine.inOut');
{ const settle = w('L01', 10), land = w('L01', 11);
  ticker(0, T.B, (t) => {
    const p = clamp(t / (T.B + 1.2), 0, 1), x = 250 + 380 * p, y = 460 + 380 * p;          // along the 135-degree channel
    $('shipA').setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(135)`);
    $('wakeA').innerHTML = `<path d="M${(x - 60).toFixed(1)},${(y - 60).toFixed(1)} L${(x - 230).toFixed(1)},${(y - 230).toFixed(1)}" stroke="#fff" stroke-opacity=".35" stroke-width="10" stroke-linecap="round"/>`;
    const hunt = 270 + 70 * Math.sin(t * 3.1) + 25 * Math.sin(t * 7.3);                     // hunting around west
    const k = smooth((t - settle) / Math.max(.3, land - settle + .25));
    needleA(hunt + (135 - hunt) * k);
  }); }
tl.set('#seA', { opacity: 1 }, w('L01', 11)); pop('#seA', w('L01', 11), .5);

// =============== B (L02): the Americas; Pacific on the left, Atlantic on the right, an arrow points west ===============
const B = scene('B');
americas(B.cam, 'amB');
tag(B.cam, 'tgPac', 190, 760, 'Pacific', null, null, CYN);
tag(B.cam, 'tgAtl', 905, 560, 'Atlantic', null, null, CYN);
arrow(B.cam, 'arW', 470, 860, 120, 860, AMB, 9);
add(B.cam, `<text id="wB" x="96" y="925" font-size="40" font-weight="700" fill="${AMB}" opacity="0">W</text>`);
show('B', T.B, T.C); cutPop('B', T.B);
Object.assign(B.cs, camV(1.25, 600, 640)); B.cs.ap();
cam(B.cs, 1, 540, 665, 540, 665, T.B, 1.2, 'expo.out');
showTag('tgAtl', w('L02', 1));
showTag('tgPac', w('L02', 5));
showArrow('arW', w('L02', 7), .4); fadeIn('#wB', w('L02', 7) + .3, .25, 0);

// =============== C (L03-L05): long route around South America (counter to 24,000), then the short cut through Panama ===============
const C = scene('C');
const RC = americas(C.cam, 'amC');
const NY = [690, 190], SF = [402, 215], PAN = [598, 388];
route(RC, 'rLong', [NY, [770, 260], [820, 380], [880, 470], [830, 580], [740, 680], [655, 760], [590, 735], [585, 640], [565, 520], [535, 440], [470, 370], [425, 290], SF], AMB, 10);
route(RC, 'rShort', [NY, [705, 300], [640, 372], PAN, [520, 395], [445, 320], SF], CYN, 11);
add(RC, `<circle id="dotC" r="13" fill="#fff" stroke="${AMB}" stroke-width="5" opacity="0"/>`);
pin(RC, 'pNY', NY[0], NY[1], COR); pin(RC, 'pSF', SF[0], SF[1], COR);
brackets(RC, 'brTip', 625, 722, 70, 36, AMB, 6);
brackets(RC, 'brPan', PAN[0], PAN[1], 46, 34, CYN, 6);
tag(C.cam, 'tgNY', 870, 395, 'New York', MP(NY[0], NY[1])[0], MP(NY[0], NY[1])[1] - 20, COR);
tag(C.cam, 'tgSF', 300, 420, 'San Francisco', MP(SF[0], SF[1])[0], MP(SF[0], SF[1])[1] - 20, COR);
num(C.cam, 'nKm', 330, 940, 80, AMB, { suffix: ' km' });
add(C.cam, `<text id="underC" x="330" y="860" text-anchor="middle" font-size="50" font-weight="700" fill="${CYN}" opacity="0">under</text>`);
show('C', T.C, T.D); cutPop('C', T.C);
cam(C.cs, 1.0, 540, 665, 540, 665, T.C, .01);
cam(C.cs, 1.05, 560, 680, 540, 665, T.C + .01, T.D - T.C - .01, 'sine.inOut');
dropPin('pNY', w('L03', 6)); showTag('tgNY', w('L03', 6) + .1);
dropPin('pSF', w('L03', 9)); showTag('tgSF', w('L03', 9) + .1);
fadeOut(['#tgNY', '#tgSF'], w('L03', 13) - .1);
{ const t0 = w('L03', 11) - .1, t1 = w('L03', 13) + .3;
  drawRoute('rLong', t0, t1 - t0);
  tl.set('#nKm', { opacity: 1 }, t0);
  count(t0, t1 - t0, 0, 24000, (v) => { $('nKmV').textContent = commas(Math.round(v / 100) * 100); }, 'power2.inOut'); }
// L04: a dot runs the long way round; the tip is bracketed on "tip"
{ const p = $('rLong'), t0 = lineS('L04'), t1 = lineS('L05');
  tl.set('#dotC', { opacity: 1 }, t0);
  ticker(t0, t1, (t) => { const L = p.getTotalLength(), q = p.getPointAtLength(L * smooth((t - t0) / (t1 - t0 - .2)));
    $('dotC').setAttribute('cx', q.x.toFixed(1)); $('dotC').setAttribute('cy', q.y.toFixed(1)); });
  tl.set('#dotC', { opacity: 0 }, t1); }
showBr('brTip', w('L04', 9));
fadeOut('#brTip', lineS('L05') + .2);
// L05: the long route dims to coral, the short route draws, the counter runs down to "under 10,000"
tl.to('#rLong', { attr: { stroke: COR }, opacity: .45, duration: .4 }, w('L05', 0));
showBr('brPan', w('L05', 2));
{ const t0 = w('L05', 3), t1 = w('L05', 8) + .25;
  drawRoute('rShort', t0, t1 - t0);
  count(t0, t1 - t0, 24000, 10000, (v) => { $('nKmV').textContent = commas(Math.round(v / 100) * 100); }, 'power2.inOut');
  tl.to('#nKmV', { attr: { fill: CYN }, duration: .3 }, t0);
  fadeIn('#underC', w('L05', 7), .3, 12); }

// =============== D (L06): close-up of the isthmus; a bracket along the canal, counter to 80 km ===============
const D = scene('D');
isthmus(D.cam, 'isD');
add(D.cam, `<path id="brD" d="M410,560 C410,640 450,690 500,725 C550,760 585,780 600,815" stroke="${AMB}" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="3 0" opacity="0"/>
  <path id="brD0" d="M392,548 L430,572" stroke="${AMB}" stroke-width="6" stroke-linecap="round" opacity="0"/><path id="brD1" d="M584,826 L618,800" stroke="${AMB}" stroke-width="6" stroke-linecap="round" opacity="0"/>`);
num(D.cam, 'n80', 250, 720, 96, AMB, { suffix: ' km' });
corner(D.cam, 'lbD', 64, 318, 'canal length', CYN);
show('D', T.D, T.F); cutPop('D', T.D);
Object.assign(D.cs, camV(1.25, 545, 650)); D.cs.ap();
cam(D.cs, 1, 540, 665, 540, 665, T.D, 1.2, 'expo.out');
{ const t0 = w('L06', 1);
  drawIn($('isDC'), t0, .8, 'power2.inOut');
  showCorner('lbD', t0); }
{ const t0 = w('L06', 6) - .55;
  tl.set(['#brD', '#brD0', '#brD1'], { opacity: 1 }, t0); drawIn($('brD'), t0, .65, 'power2.inOut');
  countUp('n80', t0, .7, 0, 80, undefined, 'power2.out'); }

// =============== F (L07-L09): a north-south bridge would cross straight; the real strip lies across. Atlantic north, Pacific south; the canal slants ===============
const F = scene('F');
isthmus(F.cam, 'isF');
add(F.cam, `<g id="ghF" opacity="0"><rect x="440" y="300" width="200" height="730" rx="40" fill="none" stroke="${GREY}" stroke-width="5" stroke-dasharray="20 16"/></g>`);
arrow(F.cam, 'arE', 540, 668, 960, 600, '#fff', 7);
arrow(F.cam, 'arWe', 540, 668, 120, 735, '#fff', 7);
add(F.cam, `<text id="tE" x="985" y="590" font-size="40" font-weight="700" fill="#fff" opacity="0" text-anchor="end">E</text>
  <text id="tW" x="72" y="790" font-size="40" font-weight="700" fill="#fff" opacity="0">W</text>`);
const needleF = compass(F.cam, 'cpF', 215, 475, 66);
tag(F.cam, 'tgAtlF', 760, 360, 'Atlantic', null, null, CYN);
tag(F.cam, 'tgPacF', 260, 960, 'Pacific', null, null, CYN);
add(F.cam, `<text id="nF" x="760" y="410" text-anchor="middle" font-size="34" font-weight="700" fill="${DIM}" opacity="0">north</text>
  <text id="sF" x="260" y="905" text-anchor="middle" font-size="34" font-weight="700" fill="${DIM}" opacity="0">south</text>`);
tl.set('#cpF', { opacity: 0 }, 0);
show('F', T.F, T.G); cutPop('F', T.F);
cam(F.cs, 1.0, 540, 665, 540, 665, T.F, .01);
cam(F.cs, 1.04, 540, 665, 540, 665, T.F + .01, T.G - T.F - .01, 'sine.inOut');
// canal hidden until L09 draws it
{ const c = $('isFC'), L = c.getTotalLength(); c.style.strokeDasharray = L; c.style.strokeDashoffset = L; }
// L07: the expected north-south bridge appears on "narrow strip", fails to match, fades on "side"; the strip glows
tl.fromTo('#ghF', { opacity: 0 }, { opacity: 1, duration: .3 }, w('L07', 2));
tl.to('#ghF', { opacity: 0, duration: .35 }, w('L07', 9));
tl.fromTo('#isF path', { attr: { 'stroke-width': 5 } }, { attr: { 'stroke-width': 12 }, duration: .25, yoyo: true, repeat: 1 }, w('L07', 9));
showArrow('arE', w('L07', 11), .4); fadeIn('#tE', w('L07', 11) + .3, .25, 0);
showArrow('arWe', w('L07', 13), .4); fadeIn('#tW', w('L07', 13) + .3, .25, 0);
fadeOut(['#arE', '#arWe', '#tE', '#tW'], lineS('L08') + .1);
// L08: compass shows north; Atlantic above, Pacific below
tl.set('#cpF', { opacity: 1 }, lineS('L08')); pop('#cpF', lineS('L08'), .6);
ticker(lineS('L08'), T.G, (t) => { const t9 = w('L09', 7); needleF(t < lineS('L09') ? 0 : 135 * smooth((t - t9 + .35) / .5)); });
showTag('tgAtlF', w('L08', 2)); fadeIn('#nF', w('L08', 6), .3, 0);
showTag('tgPacF', w('L08', 9)); fadeIn('#sF', w('L08', 12), .3, 0);
// L09: the canal draws from the north coast to the south coast on "slants"
tl.to('#isFC', { strokeDashoffset: 0, duration: w('L09', 7) - w('L09', 2) + .2, ease: 'power2.inOut' }, w('L09', 2));
add(F.cam, `<circle id="c0F" cx="${C0[0]}" cy="${C0[1]}" r="14" fill="${CYN}" stroke="#fff" stroke-width="4" opacity="0"/>`);
pop('#c0F', w('L09', 2), .3);

// =============== G (L10): the ship crosses; both ends drop onto an east ruler; the gap counts to 40 km ===============
const G = scene('G');
isthmus(G.cam, 'isG');
add(G.cam, `<path d="M330,940 L800,940" stroke="${DIM}" stroke-width="5" stroke-linecap="round"/>
  <path d="M790,926 L812,940 L790,954" stroke="${DIM}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="840" y="954" font-size="40" font-weight="700" fill="#fff">E</text>
  <path id="dr0" d="M${C0[0]},${C0[1]} L${C0[0]},940" stroke="#fff" stroke-width="4" stroke-dasharray="12 10" opacity="0"/>
  <path id="dr1" d="M${C1[0]},${C1[1]} L${C1[0]},940" stroke="#fff" stroke-width="4" stroke-dasharray="12 10" opacity="0"/>
  <rect id="gapG" x="${C0[0]}" y="926" width="${C1[0] - C0[0]}" height="28" rx="8" fill="${AMB}" opacity="0"/>
  <circle cx="${C0[0]}" cy="${C0[1]}" r="14" fill="${CYN}" stroke="#fff" stroke-width="4"/>
  <circle id="c1G" cx="${C1[0]}" cy="${C1[1]}" r="14" fill="${AMB}" stroke="#fff" stroke-width="4" opacity="0"/>
  <g id="shipG"></g>`);
tag(G.cam, 'tgIn', 250, 470, 'Atlantic end', C0[0] - 10, C0[1] - 10, CYN);
tag(G.cam, 'tgOut', 860, 840, 'Pacific end', C1[0] + 12, C1[1] + 8, AMB);
num(G.cam, 'n40', (C0[0] + C1[0]) / 2, 1010, 64, AMB, { suffix: ' km' });
show('G', T.G); cutPop('G', T.G);
cam(G.cs, 1.0, 540, 665, 540, 665, T.G, .01);
cam(G.cs, 1.05, 545, 700, 540, 665, T.G + .01, DUR - T.G - .01, 'sine.inOut');
add('shipG', `<g id="shipGi">${shipTop(.55)}</g>`);
{ const p = $('isGC'), t0 = T.G + .1, t1 = w('L10', 7);
  ticker(T.G, DUR, (t) => { const L = p.getTotalLength(), k = smooth((t - t0) / (t1 - t0)), q = p.getPointAtLength(L * k), q2 = p.getPointAtLength(Math.min(L, L * k + 2));
    const a = Math.atan2(q2.y - q.y, q2.x - q.x) * 180 / Math.PI + 90;
    $('shipGi').setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${a.toFixed(1)})`); }); }
showTag('tgIn', T.G + .15);
tl.set('#c1G', { opacity: 1 }, w('L10', 7)); pop('#c1G', w('L10', 7), .3);
showTag('tgOut', w('L10', 7));
{ const t0 = w('L10', 8);
  tl.set(['#dr0', '#dr1'], { opacity: 1 }, t0); drawIn($('dr0'), t0, .35); drawIn($('dr1'), t0, .35); }
{ const t0 = w('L10', 9) - .45;
  tl.set('#gapG', { opacity: 1 }, t0);
  tl.fromTo('#gapG', { attr: { width: 0 } }, { attr: { width: C1[0] - C0[0] }, duration: .6, ease: 'power2.out', immediateRender: false }, t0);
  tl.set('#gapG', { attr: { width: 0 } }, T.G);
  countUp('n40', t0, .6, 0, 40, undefined, 'power2.out'); }
tl.fromTo('#gapG', { opacity: 1 }, { opacity: .55, duration: .2, yoyo: true, repeat: 3 }, w('L10', 12));

// =============== kinetic type under the card (narrated words only) ===============
kword('PACIFIC', .9, w('L01', 10) - .02);
kword('SOUTHEAST', w('L01', 10), T.B - .05, true);
kword('BACKWARDS', w('L02', 1), w('L02', 7) - .02);
kword('WEST', w('L02', 7), T.C - .05, true);
kword('NEW YORK', w('L03', 6), w('L03', 13) - .02);
kword('24,000', w('L03', 13), lineS('L04') - .05, true);
kword('AROUND', w('L04', 7), w('L04', 11) - .02);
kword('SOUTH\nAMERICA', w('L04', 11), lineS('L05') - .05);
kword('PANAMA', w('L05', 2), w('L05', 7) - .02);
kword('UNDER\n10,000', w('L05', 7), T.D - .05, true);
kword('CANAL', w('L06', 1), w('L06', 6) - .02);
kword('80 KM', w('L06', 6), T.F - .05, true, [0, 80, 2]);
kword('STRIP', w('L07', 3), w('L07', 9) - .02);
kword('SIDE', w('L07', 9), w('L07', 11) - .02, true);
kword('EAST TO WEST', w('L07', 11), lineS('L08') - .05);
kword('NORTH', w('L08', 6), w('L08', 12) - .02);
kword('SOUTH', w('L08', 12), lineS('L09') - .05);
kword('SLANTS', w('L09', 2), w('L09', 5) - .02);
kword('NORTHWEST', w('L09', 5), w('L09', 7) - .02);
kword('SOUTHEAST', w('L09', 7), T.G - .05, true);
kword('PACIFIC', w('L10', 5), w('L10', 9) - .02);
kword('40 KM', w('L10', 9), w('L10', 12) - .02, true, [0, 40, 2]);
kword('EAST', w('L10', 12), null, true);
})();
