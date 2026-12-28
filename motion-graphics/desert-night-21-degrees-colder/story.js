// InfoMotion Daily: "Same 90-Degree Afternoon, but the Desert Morning Is 21 Degrees Colder" (desert-night-21-degrees-colder).
// Curves = NOAA NCEI 1991-2020 hourly normals, August mean per hour, 3 pm to 5 am local standard time
// (Winnemucca Muni AP NV USW00024128, Little Rock AP AR USW00013963). Dew points = August hourly dew-point normals.
// Desert = coral (heat lost), humid city = cyan, key numbers = amber. Towns, ground and sky are generic drawings.
'use strict';
(() => {
const { DUR, tl, $, add, AMB, CYN, COR, WHT, NAVY, GREY, DIM, w, at, lineS, X, tw, camV, cam, drawIn, pop, fadeIn, fadeOut,
  ticker, count, tag, showTag, readout, corner, showCorner, scene, show, cutPop, num, countUp, graph, drawGraph, arrow, showArrow, kword } = M;

const T = {}; for (let i = 1; i <= 11; i++) T['L' + String(i).padStart(2, '0')] = lineS('L' + String(i).padStart(2, '0'));
const SAND = '#E9C27A';

// ---------- data (August means of the hourly normals, hours 15..23, 0..5) ----------
const DES = [90.0, 89.7, 88.4, 85.2, 77.3, 71.3, 68.3, 66.6, 64.8, 63.1, 60.7, 58.4, 55.9, 53.5, 51.7];
const CIT = [89.9, 89.4, 88.2, 86.1, 82.8, 80.4, 79.0, 77.8, 76.9, 76.1, 75.4, 74.7, 74.0, 73.5, 73.1];
const DEW_D = 32, DEW_C = 69;
// plot box
const PX0 = 170, PX1 = 830, PY0 = 400, PY1 = 920, TMIN = 25, TMAX = 95;
const px = (i) => PX0 + (PX1 - PX0) * i / (DES.length - 1);
const py = (f) => PY1 - (PY1 - PY0) * (f - TMIN) / (TMAX - TMIN);
const toUV = (i, f) => [i / (DES.length - 1), (f - TMIN) / (TMAX - TMIN)];
const MID = 9;   // index of midnight: the lines stop here in L02 and finish later

// =============== A (L01): two thermometers climb together to 90 ===============
const A = scene('A');
function thermo(id, cx, col, name) {
  const top = 400, bot = 820, bulbY = 870;
  add(A.cam, `<g id="${id}"><rect x="${cx - 34}" y="${top - 30}" width="68" height="${bot - top + 60}" rx="34" fill="#0B1029" stroke="#C9D1E0" stroke-width="6"/>
    <circle cx="${cx}" cy="${bulbY}" r="62" fill="#0B1029" stroke="#C9D1E0" stroke-width="6"/>
    <circle cx="${cx}" cy="${bulbY}" r="46" fill="${col}"/>
    <rect id="${id}M" x="${cx - 16}" y="${top}" width="32" height="${bot - top + 40}" rx="16" fill="${col}"/>
    ${[0, 1, 2, 3, 4, 5, 6].map(k => `<line x1="${cx + 44}" y1="${top + k * 60}" x2="${cx + (k % 2 ? 62 : 74)}" y2="${top + k * 60}" stroke="#7C86A6" stroke-width="4"/>`).join('')}</g>`);
  tag(A.cam, id + 'T', cx + 175, 805, name, null, null, col);
  return { top, bot };
}
const th1 = thermo('thD', 250, COR, 'desert town'), th2 = thermo('thC', 640, CYN, 'humid city');
num(A.cam, 'n90D', 470, 640, 92, COR, { anchor: 'start', suffix: '°F' });
num(A.cam, 'n90C', 890, 640, 92, CYN, { anchor: 'start', suffix: '°F' });
// keep the numbers clear of the tick marks: move the readouts beside the tubes
$('n90D').setAttribute('x', 340); $('n90C').setAttribute('x', 730);
$('n90D').setAttribute('font-size', 76); $('n90C').setAttribute('font-size', 76);
show('A', 0, T.L02);
{ const land = at('90'), h = (f) => 820 + 40 - (460 * (f - 50) / 45);   // mercury top for f degrees
  const setM = (id, f) => { const y = h(f); $(id + 'M').setAttribute('y', y.toFixed(1)); $(id + 'M').setAttribute('height', (900 - y).toFixed(1)); };
  ticker(0, T.L02, (t) => { const k = Math.min(1, Math.pow(Math.min(1, t / land), .8)); setM('thD', 55 + 35 * k); setM('thC', 57 + 33 * k); });
  countUp('n90D', 0, land, 55, 90, (v) => Math.round(v), 'power2.out');
  countUp('n90C', 0, land, 57, 90, (v) => Math.round(v), 'power2.out');
  showTag('thDT', Math.max(1.0, at('desert'))); showTag('thCT', Math.max(1.3, at('humid')));
  tl.fromTo(['#n90D', '#n90C'], { scale: 1 }, { scale: 1.12, duration: .12, yoyo: true, repeat: 1, transformOrigin: '50% 50%' }, land); }
cam(A.cs, 1.0, 540, 640, 540, 640, 0, .01);
cam(A.cs, 1.05, 540, 640, 540, 640, .01, T.L02 - .01, 'sine.inOut');

// =============== G (L02, L07-L09, L11): the hourly graph ===============
const G = scene('G');
{ let m = `<path d="M${PX0},${PY0 - 20} L${PX0},${PY1} L${PX1 + 20},${PY1}" stroke="#33438A" stroke-width="4" fill="none"/>`;
  [30, 50, 70, 90].forEach(f => { m += `<line x1="${PX0 - 12}" y1="${py(f)}" x2="${PX0}" y2="${py(f)}" stroke="#7C86A6" stroke-width="3"/>
    <text x="${PX0 - 20}" y="${py(f) + 10}" text-anchor="end" font-size="28" fill="${GREY}">${f}</text>`; });
  m += `<text x="${PX0 - 20}" y="${PY0 - 34}" text-anchor="end" font-size="28" fill="${GREY}">°F</text>
    <rect x="${px(4)}" y="${PY0 - 20}" width="${px(14) - px(4)}" height="${PY1 - PY0 + 20}" fill="#0A0F26" opacity=".45"/>
    <text x="${px(0)}" y="${PY1 + 50}" text-anchor="middle" font-size="28" fill="${GREY}">afternoon</text>
    <text x="${px(MID)}" y="${PY1 + 50}" text-anchor="middle" font-size="28" fill="${GREY}">night</text>
    <text x="${px(14)}" y="${PY1 + 50}" text-anchor="middle" font-size="28" fill="${GREY}">morning</text>`;
  add(G.cam, m); }
add(G.cam, `<line id="flC" x1="${PX0}" y1="${py(DEW_C)}" x2="${PX1}" y2="${py(DEW_C)}" stroke="${CYN}" stroke-width="4" stroke-dasharray="16 12" opacity="0"/>
  <line id="flD" x1="${PX0}" y1="${py(DEW_D)}" x2="${PX1}" y2="${py(DEW_D)}" stroke="${COR}" stroke-width="4" stroke-dasharray="16 12" opacity="0"/>`);
const UV = (arr, off) => arr.map((f, i) => [(i + off) / 14, (f - TMIN) / (TMAX - TMIN)]);
graph(G.cam, 'gC1', PX0, PY0, PX1 - PX0, PY1 - PY0, UV(CIT.slice(0, MID + 1), 0), CYN, { axes: false });
graph(G.cam, 'gD1', PX0, PY0, PX1 - PX0, PY1 - PY0, UV(DES.slice(0, MID + 1), 0), COR, { axes: false });
graph(G.cam, 'gC2', PX0, PY0, PX1 - PX0, PY1 - PY0, UV(CIT.slice(MID), MID), CYN, { axes: false });
graph(G.cam, 'gD2', PX0, PY0, PX1 - PX0, PY1 - PY0, UV(DES.slice(MID), MID), COR, { axes: false });
// names and yearly rain sit on the lines (labels, unspoken until L07 / L09)
tag(G.cam, 'tgC', 640, 385, 'Little Rock, AR', null, null, CYN);
tag(G.cam, 'tgD', 340, 700, 'Winnemucca, NV', null, null, COR);
add(G.cam, `<text id="rnC" x="640" y="452" text-anchor="middle" font-size="27" fill="${DIM}" opacity="0">about 50 in of rain a year</text>
  <text id="rnD" x="340" y="770" text-anchor="middle" font-size="27" fill="${DIM}" opacity="0">about 8 in of rain a year</text>`);
num(G.cam, 'r69', PX0 + 22, py(DEW_C) + 44, 34, CYN, { anchor: 'start', prefix: 'dew point ', suffix: '°' });
num(G.cam, 'r32', PX1 - 10, py(DEW_D) - 18, 40, COR, { anchor: 'end', prefix: 'dew point ', suffix: '°' });
num(G.cam, 'r73', PX1 + 22, py(73) + 16, 50, CYN, { anchor: 'start', suffix: '°' });
num(G.cam, 'r52', PX1 + 22, py(52) + 16, 50, COR, { anchor: 'start', suffix: '°' });
add(G.cam, `<path id="gapBr" d="M${PX1 + 112},${py(73) - 4} L${PX1 + 132},${py(73) - 4} L${PX1 + 132},${py(52) + 4} L${PX1 + 112},${py(52) + 4}" stroke="${AMB}" stroke-width="6" fill="none" stroke-linecap="round" opacity="0"/>
  <rect id="r21bg" x="215" y="745" width="500" height="160" rx="28" fill="${NAVY}" stroke="${AMB}" stroke-width="4" opacity="0"/>
  <text id="r21s" x="465" y="885" text-anchor="middle" font-size="30" fill="${DIM}" opacity="0">by morning, same afternoon</text>`);
num(G.cam, 'r21', 465, 840, 92, AMB, { suffix: '° colder' });

show('G', T.L02, T.L03); show('G', T.L07, T.L10); show('G', T.L11);
cutPop('G', T.L02);
// L02: both lines leave 90 together and part after dark
drawGraph('gC1', T.L02 + .1, at('further', 1, true) - T.L02 - .1, 'power1.inOut');
drawGraph('gD1', T.L02 + .1, at('further', 1, true) - T.L02 - .1, 'power1.inOut');
showTag('tgC', at('split')); fadeIn('#rnC', at('split') + .4);
showTag('tgD', at('desert', 2)); fadeIn('#rnD', at('desert', 2) + .4);
tl.set(['#gC1K', '#gD1K'], { opacity: 0 }, T.L03);
// L07: Little Rock's floor at 69
cutPop('G', T.L07);
tl.to(['#tgD', '#rnD', '#rnC'], { opacity: .3, duration: .3 }, T.L07);
{ const t0 = at('dew', 2); tl.set('#flC', { opacity: 1 }, t0); drawIn($('flC'), t0, .6, 'power2.out');
  countUp('r69', t0, at('69') - t0 + .1, 40, 69, (v) => Math.round(v)); }
// L08: the city line runs on to morning, a little above its floor (73 shown, not spoken)
{ const t0 = at('stall') - .2, t1 = at('morning'); drawGraph('gC2', t0, t1 - t0, 'power2.out');
  countUp('r73', t1 - .2, .5, 79, 73, (v) => Math.round(v)); }
// L09: Winnemucca's floor slides far lower, to 32 (no gap readout between the floors)
tl.to(['#tgD'], { opacity: 1, duration: .25 }, T.L09);
{ const t0 = T.L09 + .2, land = at('32');
  const st = X('flD', 0, 0, { y: py(DEW_C) - py(DEW_D) });
  tl.set('#flD', { opacity: 1 }, t0);
  tw(st, { y: 0, duration: land - t0 + .1, ease: 'power2.inOut' }, t0);
  countUp('r32', t0, land - t0 + .1, 69, 32, (v) => Math.round(v), 'power2.inOut'); }
// L11: the desert line falls to its morning point; the gap between the two morning points counts to 21
cutPop('G', T.L11);
{ const t0 = T.L11 + .1, land = at('21');
  tl.to(['#flC', '#flD', '#r69', '#tgD', '#tgC', '#rnD', '#rnC'], { opacity: .2, duration: .3 }, t0); tl.to('#r32', { opacity: 0, duration: .3 }, t0);
  drawGraph('gD2', t0, land - t0 - .1, 'power1.in');
  countUp('r52', land - .5, .5, 66, 52, (v) => Math.round(v));
  tl.set('#gapBr', { opacity: 1 }, land - .3); drawIn($('gapBr'), land - .3, .4);
  tl.fromTo('#r21bg', { opacity: 0, scale: .8, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: .3, ease: 'back.out(2)' }, land - .35);
  countUp('r21', land - .3, .55, 0, 21, (v) => Math.round(v));
  fadeIn('#r21s', land + .35, .3, 6);
  tl.fromTo('#r21', { scale: 1 }, { scale: 1.08, duration: .12, yoyo: true, repeat: 1, transformOrigin: '50% 50%' }, land + .25); }

// =============== R (L03-L04): heat leaves the ground; water vapor sends some back ===============
const R = scene('R');
{ let stars = ''; for (let k = 0; k < 26; k++) stars += `<circle cx="${70 + (k * 137) % 940}" cy="${320 + (k * 61) % 120}" r="${2 + k % 3}" fill="#fff" opacity="${.35 + (k % 4) * .15}"/>`;
  add(R.cam, stars + `<text x="540" y="350" text-anchor="middle" font-size="30" fill="${GREY}" id="spT" opacity="0">toward space</text>
  <rect x="40" y="900" width="1000" height="140" fill="#3A3426"/><rect x="40" y="900" width="1000" height="10" fill="${SAND}" opacity=".7"/>`); }
const UPX = [170, 330, 490, 650, 810, 950];
UPX.forEach((x, i) => { const d = `M${x},890 C${x - 20},820 ${x + 20},760 ${x},700 C${x - 20},640 ${x + 20},580 ${x},500`;
  add(R.cam, `<path id="up${i}" d="${d}" stroke="${AMB}" stroke-width="7" fill="none" stroke-linecap="round" opacity="0"/>
    <path id="uph${i}" d="M${x - 18},${522} L${x},${496} L${x + 18},${522}" stroke="${AMB}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>`); });
add(R.cam, `<g id="vap">${Array.from({ length: 40 }, (_, k) => `<circle cx="${70 + (k * 97) % 940}" cy="${560 + (k * 43) % 130}" r="10" fill="${CYN}" opacity="0" class="vd"/>`).join('')}</g>`);
[1, 3, 5].forEach((i) => { const x = UPX[i] + 40;
  add(R.cam, `<path id="dn${i}" d="M${x},640 C${x + 20},720 ${x - 20},780 ${x},860" stroke="${CYN}" stroke-width="7" fill="none" stroke-linecap="round" opacity="0"/>
    <path id="dnh${i}" d="M${x - 18},${838} L${x},${864} L${x + 18},${838}" stroke="${CYN}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>`); });
tag(R.cam, 'tgV', 540, 470, 'water vapor', null, null, CYN);
show('R', T.L03, T.L05); cutPop('R', T.L03);
{ const t0 = at('ground');
  UPX.forEach((x, i) => { tl.set('#up' + i, { opacity: 1 }, t0 + i * .1); drawIn($('up' + i), t0 + i * .1, .9, 'power1.inOut'); tl.set('#uph' + i, { opacity: 1 }, t0 + i * .1 + .8); });
  fadeIn('#spT', at('space') - .2); }
{ const t0 = at('vapor');
  tl.fromTo('.vd', { opacity: 0, scale: 0, transformOrigin: '50% 50%' }, { opacity: .85, scale: 1, duration: .3, stagger: .02, ease: 'back.out(2)' }, t0);
  showTag('tgV', t0 + .2);
  [1, 3, 5].forEach((i, k) => { const t1 = at('back') - .2 + k * .12;
    tl.to(['#up' + i, '#uph' + i], { opacity: .25, duration: .3 }, at('soaks'));
    tl.set('#dn' + i, { opacity: 1 }, t1); drawIn($('dn' + i), t1, .6, 'power2.out'); tl.set('#dnh' + i, { opacity: 1 }, t1 + .5); }); }

// =============== D (L05-L06): the dew point, and the floor it sets ===============
const D = scene('D');
add(D.cam, `<g id="dTh"><rect x="196" y="430" width="68" height="400" rx="34" fill="#0B1029" stroke="#C9D1E0" stroke-width="6"/>
  <circle cx="230" cy="880" r="62" fill="#0B1029" stroke="#C9D1E0" stroke-width="6"/><circle cx="230" cy="880" r="46" fill="${CYN}"/>
  <rect id="dThM" x="214" y="620" width="32" height="260" rx="16" fill="${CYN}"/></g>
  <path id="drop" d="M380,560 C350,610 330,640 330,670 A50,50 0 0 0 430,670 C430,640 410,610 380,560 Z" fill="${CYN}" opacity="0"/>`);
tag(D.cam, 'tgDP', 230, 360, 'dew point', null, null, CYN);
// mini graph: a falling line meets a dashed floor and flattens
add(D.cam, `<path id="mAx" d="M520,420 L520,900 L990,900" stroke="#33438A" stroke-width="4" fill="none" opacity="0"/>
  <line id="mFl" x1="520" y1="760" x2="980" y2="760" stroke="${CYN}" stroke-width="4" stroke-dasharray="16 12" opacity="0"/>
  <text id="mFlT" x="975" y="805" text-anchor="end" font-size="30" fill="${CYN}" opacity="0">rough floor</text>`);
graph(D.cam, 'mG', 520, 420, 460, 480, [[0, .95], [.15, .8], [.3, .6], [.45, .4], [.6, .32], [.75, .3], [.9, .29], [1, .29]], WHT, { axes: false, sw: 6 });
add(D.cam, `<text id="mN" x="760" y="460" text-anchor="middle" font-size="30" fill="${GREY}" opacity="0">clear, calm night</text>`);
show('D', T.L05, T.L07); cutPop('D', T.L05);
pop('#drop', at('vapor', 2), .3);
showTag('tgDP', at('dew') - .1);
tl.fromTo('#dThM', { attr: { y: 820, height: 60 } }, { attr: { y: 620, height: 260 }, duration: .7, ease: 'power2.out', immediateRender: false }, at('holds') - .2);
{ const t0 = T.L06 + .05; fadeIn('#mAx', T.L06, .25, 0); fadeIn('#mN', at('clear')); drawGraph('mG', t0 + .1, at('floor') - t0 + .1, 'power2.out');
  tl.set(['#mFl', '#mFlT'], { opacity: 1 }, at('rough') - .4); drawIn($('mFl'), at('rough') - .4, .6); fadeIn('#mFlT', at('floor')); }

// =============== E (L10): over the desert, little vapor, heat escapes straight up ===============
const E = scene('E');
{ let stars = ''; for (let k = 0; k < 30; k++) stars += `<circle cx="${70 + (k * 131) % 940}" cy="${320 + (k * 53) % 140}" r="${2 + k % 3}" fill="#fff" opacity="${.35 + (k % 4) * .15}"/>`;
  add(E.cam, stars + `<path d="M40,880 Q260,800 480,860 Q700,810 1040,870 L1040,1040 L40,1040 Z" fill="${SAND}" opacity=".85"/>
    <path d="M40,940 Q300,890 560,940 Q800,900 1040,930 L1040,1040 L40,1040 Z" fill="#C99A4E"/>
    <g>${[[180, 620], [640, 590], [880, 660]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="${CYN}" opacity=".85"/>`).join('')}</g>`); }
const EX = [130, 260, 390, 520, 650, 780, 910];
EX.forEach((x, i) => { add(E.cam, `<path id="eu${i}" d="M${x},860 C${x - 20},760 ${x + 20},640 ${x},420" stroke="${COR}" stroke-width="7" fill="none" stroke-linecap="round" opacity="0"/>
  <path id="euh${i}" d="M${x - 18},${444} L${x},${416} L${x + 18},${444}" stroke="${COR}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>`); });
tag(E.cam, 'tgE', 540, 980, 'Winnemucca', null, null, COR);
show('E', T.L10, T.L11); cutPop('E', T.L10);
showTag('tgE', T.L10 + .1);
{ const t0 = at('heat', 3) - .3;
  EX.forEach((x, i) => { tl.set('#eu' + i, { opacity: 1 }, t0 + i * .08); drawIn($('eu' + i), t0 + i * .08, .7, 'power1.in'); tl.set('#euh' + i, { opacity: 1 }, t0 + i * .08 + .62);
    tl.to(['#eu' + i, '#euh' + i], { y: -60, opacity: 0, duration: .6, ease: 'power1.in' }, at('space', 2) + .1 + i * .05); }); }

// =============== kinetic keywords (narrated words only) ===============
kword('DESERT', Math.max(.3, at('desert')), at('90') - .02);
kword('90', at('90'), T.L02 - .05, true, [55, 90, 2]);
kword('SPLIT', at('split'), at('further') - .02);
kword('FURTHER', at('further'), T.L03 - .05, true);
kword('SPACE', at('space'), T.L04 - .05);
kword('VAPOR', at('vapor'), at('back') - .02);
kword('BACK DOWN', at('back'), T.L05 - .05, true);
kword('DEW POINT', at('dew'), T.L06 - .05);
kword('FLOOR', at('floor'), T.L07 - .05, true);
kword('69', at('69'), at('stall') - .02, true, [40, 69, 2]);
kword('STALL', at('stall'), T.L09 - .05);
kword('32', at('32'), T.L10 - .05, true, [69, 32, 2]);
kword('ESCAPES', at('escapes'), T.L11 - .05);
kword('SAME', T.L11, at('21') - .02);
kword('21 COLDER', at('21'), null, true);

})();
