// Practical visual education test: "How Does a Car Actually Work?" Petrol, rear-wheel drive, front of car = right.
'use strict';
(() => {
const { DUR, $, add, AMB, CYN, COR, WHT, NAVY, GREY, DIM, lineS, lineE, at, clamp, smooth, ticker, tag, showTag, corner, showCorner, scene, show, cutPop, fadeIn, kword, cam, num, countUp } = M;
const L = (n) => 'L' + String(n).padStart(2, '0');
const S = (n) => lineS(L(n)), E = (n) => lineE(L(n));
const U = (n, f) => S(n) + (E(n) - S(n)) * f;              // fraction through line n
const set = (id, a) => { const e = $(id); for (const k in a) e.setAttribute(k, a[k]); };
const op = (id, v) => set(id, { opacity: clamp(v, 0, 1) });
const ramp = (t, a, d = .35) => smooth((t - a) / d);
const T = (x, y, s, text, col = WHT, id = '', extra = '') => `<text ${id ? `id="${id}"` : ''} x="${x}" y="${y}" text-anchor="middle" font-size="${s}" fill="${col}" ${extra}>${text}</text>`;
const METAL = '#8C96B3', DARK = '#232D5C';

// ---------- gear drawing ----------
const gear = (id, x, y, r, n, col) => { let d = ''; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2;
    d += `<rect x="${x - 7}" y="${y - r - 10}" width="14" height="18" rx="3" fill="${col}" transform="rotate(${a * 180 / Math.PI} ${x} ${y})"/>`; }
  return `<g id="${id}">${d}<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/><circle cx="${x}" cy="${y}" r="${r * .32}" fill="${NAVY}"/><rect x="${x - 4}" y="${y - r + 6}" width="8" height="${r * .45}" rx="4" fill="${NAVY}"/></g>`; };
const turn = (id, x, y, a) => set(id, { transform: `rotate(${a.toFixed(1)} ${x} ${y})` });

// ---------- whole car, side view ----------
function car(p, k) {
  const wheel = (id, x) => `<circle cx="${x}" cy="800" r="92" fill="#0A0F26" stroke="${METAL}" stroke-width="10"/><g id="${id}"><circle cx="${x}" cy="800" r="48" fill="${DARK}" stroke="${DIM}" stroke-width="6"/><path d="M${x - 44},800 H${x + 44} M${x},756 V844" stroke="${DIM}" stroke-width="8"/></g>`;
  add(p, `<path d="M105,770 Q95,660 190,640 L300,625 Q370,500 470,495 L640,495 Q720,500 800,620 L930,650 Q990,670 975,770 Q972,800 940,800 L888,800 A108,108 0 0 0 672,800 L378,800 A108,108 0 0 0 162,800 L130,800 Q108,798 105,770Z" fill="#1B2A66" stroke="${CYN}" stroke-width="6"/>
   <path d="M335,620 Q395,525 470,520 L545,520 V620Z M575,520 H640 Q700,525 762,620 H575Z" fill="#33438A"/>
   <rect x="770" y="668" width="140" height="80" rx="12" fill="${DARK}" stroke="${AMB}" stroke-width="5" id="${k}eng"/>
   <g fill="${AMB}">${[0, 1, 2, 3].map(i => `<rect x="${783 + i * 31}" y="682" width="20" height="34" rx="5"/>`).join('')}</g>
   <path id="${k}drive" d="M770,725 H700 L270,798" stroke="${METAL}" stroke-width="16" fill="none" stroke-linecap="round"/>
   <rect x="690" y="700" width="80" height="55" rx="10" fill="${METAL}"/>
   ${wheel(k + 'w1', 270)}${wheel(k + 'w2', 780)}<circle cx="270" cy="800" r="20" fill="${AMB}"/>`);
}
const spinWheels = (k, a) => { turn(k + 'w1', 270, 800, a); turn(k + 'w2', 780, 800, a); };

// ===== A: the button, the computer, the battery, the starter =====
const A = scene('A'); show('A', 0, S(4));
car(A.cam, 'a');
add(A.cam, `<g id="btn"><circle cx="540" cy="388" r="62" fill="${DARK}" stroke="${CYN}" stroke-width="7" id="btnR"/>${T(540, 383, 24, 'START')}${T(540, 413, 24, 'ENGINE')}</g>
 <g id="bat" opacity="0"><rect x="858" y="560" width="96" height="70" rx="8" fill="${DARK}" stroke="${AMB}" stroke-width="5"/>${T(906, 608, 40, '+ −', AMB)}</g>
 <path id="wire" d="M858,595 H726 V648" stroke="${AMB}" stroke-width="7" fill="none" stroke-dasharray="16 12" opacity="0"/>
 <g id="st" opacity="0"><rect x="694" y="648" width="64" height="44" rx="10" fill="${METAL}"/>${gear('stg', 758, 668, 22, 10, AMB)}</g>`);
const bolt = tag; bolt(A.cam, 'tBat', 900, 500, 'battery', 905, 560, AMB); bolt(A.cam, 'tSt', 650, 940, 'starter motor', 718, 670, AMB); bolt(A.cam, 'tEng', 900, 940, 'engine', 860, 748, AMB);
showTag('tEng', U(1, .7)); showTag('tBat', at('battery')); showTag('tSt', at('starter'));
ticker(0, S(4), (t) => {
  const press = ramp(t, .25, .15) - ramp(t, .5, .2);
  set('btn', { transform: `translate(540 388) scale(${1 - .14 * press}) translate(-540 -388)` });
  set('btnR', { stroke: t > .4 ? AMB : CYN }); op('btn', 1 - ramp(t, at('spins') - .4, .3));
  op('bat', ramp(t, at('battery'))); op('wire', ramp(t, at('battery') + .3));
  set('wire', { 'stroke-dashoffset': (-t * 80).toFixed(1) }); op('st', ramp(t, at('starter') - .2));
  const c = t > at('spins') ? (t - at('spins')) * 260 : 0; turn('stg', 758, 668, c);
  const shake = t > at('spins') ? Math.sin(t * 60) * 2.5 : 0; set('aeng', { transform: `translate(${shake.toFixed(1)} 0)` });
});
cam(A.cs, 1.25, 830, 720, 540, 665, at('spins') - .3, 1.2);

// ---------- crank and piston ----------
const slider = (cx, cy, r, l, deg) => { const a = deg * Math.PI / 180, px = cx + r * Math.sin(a), py = cy - r * Math.cos(a); return { px, py, y: py - Math.sqrt(l * l - (r * Math.sin(a)) ** 2) }; };
// ===== B: four cylinders (also used for the crankshaft beat) =====
const XS = [220, 433, 647, 860], OFF = [0, 540, 180, 360];   // firing order 1-3-4-2
function four(p, k) {
  add(p, `<rect x="110" y="420" width="860" height="330" rx="26" fill="${DARK}"/>` + XS.map((x, i) => `<rect x="${x - 72}" y="450" width="144" height="300" fill="#0A0F26" stroke="${METAL}" stroke-width="6"/>
    <rect id="${k}g${i}" x="${x - 69}" y="453" width="138" height="0" fill="${AMB}" opacity="0"/>`).join('')
    + `<path d="M130,880 H950" stroke="${METAL}" stroke-width="30" stroke-linecap="round"/>` + XS.map((x, i) => `<line id="${k}r${i}" stroke="${DIM}" stroke-width="22" stroke-linecap="round"/><line id="${k}a${i}" stroke="${CYN}" stroke-width="30" stroke-linecap="round"/><circle cx="${x}" cy="880" r="20" fill="${WHT}"/><circle id="${k}c${i}" r="24" fill="${CYN}"/>
<rect id="${k}p${i}" x="${x - 68}" width="136" height="76" rx="12" fill="${METAL}" stroke="${WHT}" stroke-width="3"/>`).join('')
    + `<g id="${k}fw"><circle cx="985" cy="880" r="46" fill="${DARK}" stroke="${CYN}" stroke-width="8"/><path d="M943,880 H1027 M985,838 V922" stroke="${CYN}" stroke-width="9"/></g>`);
}
function runFour(k, th, fire) {
  set(k + 'fw', { transform: `rotate(${(th % 360).toFixed(1)} 985 880)` });
  XS.forEach((x, i) => { const phi = ((th - OFF[i]) % 720 + 720) % 720, s = slider(x, 880, 65, 215, phi % 360), top = s.y - 40;
    set(k + 'p' + i, { y: top }); set(k + 'r' + i, { x1: x, y1: s.y, x2: s.px, y2: s.py }); set(k + 'c' + i, { cx: s.px, cy: s.py }); set(k + 'a' + i, { x1: x, y1: 880, x2: s.px, y2: s.py });
    const power = fire && phi >= 360 && phi < 540; set(k + 'g' + i, { height: Math.max(0, top - 453), opacity: power ? (1 - (phi - 360) / 180) * .95 : 0 }); });
}
const B = scene('B'); show('B', S(4), S(5)); cutPop('B', S(4));
four(B.cam, 'b');
XS.forEach((x, i) => add(B.cam, T(x, 395, 34, 'cylinder ' + (i + 1), DIM)));
tag(B.cam, 'tPis', 540, 990, 'piston in each cylinder', null, null, CYN); showTag('tPis', U(4, .35));
ticker(S(4), S(5), (t) => runFour('b', 90 + (t - S(4)) * 160, false));

// ===== C: one cylinder, four strokes =====
const C = scene('C'); show('C', S(5), S(9)); cutPop('C', S(5));
const CX = 540;
add(C.cam, `<path d="M390,430 V760 M690,430 V760" stroke="${METAL}" stroke-width="18"/><path d="M381,430 H440 M520,430 H560 M640,430 H699" stroke="${METAL}" stroke-width="18"/>
 <path d="M300,330 Q470,330 480,430" stroke="#2B55C4" stroke-width="66" fill="none" opacity=".8"/><path d="M780,330 Q610,330 600,430" stroke="#6B3550" stroke-width="66" fill="none" opacity=".9"/>
 <rect id="gas" x="399" y="439" width="282" height="0" fill="${CYN}" opacity=".3"/><g id="dots">${Array.from({ length: 24 }, (_, i) => `<circle r="9" fill="${i % 5 ? CYN : AMB}"/>`).join('')}</g>
 <g id="vin"><path d="M480,380 V434" stroke="${DIM}" stroke-width="10"/><path d="M440,436 H520" stroke="${CYN}" stroke-width="16" stroke-linecap="round"/></g>
 <g id="vex"><path d="M600,380 V434" stroke="${DIM}" stroke-width="10"/><path d="M560,436 H640" stroke="${COR}" stroke-width="16" stroke-linecap="round"/></g>
 <rect x="531" y="360" width="18" height="78" rx="6" fill="${WHT}"/>
 <path id="spark" d="M540,438 L522,474 L544,468 L530,506 L572,458 L548,464 L560,438Z" fill="${AMB}" opacity="0"/>
 <circle cx="540" cy="930" r="82" fill="none" stroke="${METAL}" stroke-width="10"/><circle cx="540" cy="930" r="14" fill="${WHT}"/>
 <line id="rod" stroke="${DIM}" stroke-width="28" stroke-linecap="round"/><circle id="pin" r="26" fill="${CYN}"/>
 <g id="pist"><rect x="399" y="0" width="282" height="100" rx="14" fill="${METAL}" stroke="${WHT}" stroke-width="4"/><path d="M399,28 H681 M399,48 H681" stroke="${NAVY}" stroke-width="6"/></g>
 ${T(230, 320, 30, 'air + petrol in', CYN, 'lIn')}${T(860, 320, 30, 'exhaust out', COR, 'lEx')}
 <g id="num">${[['1', 'intake'], ['2', 'squeeze'], ['3', 'push'], ['4', 'exhaust']].map(([n, s], i) => `<g id="s${i}"><rect id="s${i}b" x="720" y="${560 + i * 100}" width="280" height="76" rx="38" fill="${NAVY}" stroke="${GREY}" stroke-width="4"/>${T(860, 610 + i * 100, 34, n + '  ' + s)}</g>`).join('')}</g>`);
tag(C.cam, 'tSpk', 210, 520, 'spark plug', 532, 400, AMB); showTag('tSpk', at('spark') - .3);
tag(C.cam, 'tPi2', 210, 700, 'piston', 420, 690, DIM); showTag('tPi2', U(5, .2));
const spk = at('spark');
const KEY = [[S(5), 0], [at('down'), 0], [E(5), 180], [S(6), 180], [E(6), 360], [spk + .5, 360], [at('push'), 540], [S(8), 540], [E(8) - .1, 720]];
const kf = (t) => { if (t <= KEY[0][0]) return 0; for (let i = 1; i < KEY.length; i++) if (t < KEY[i][0]) { const [a, va] = KEY[i - 1], [b, vb] = KEY[i]; return va + (vb - va) * smooth((t - a) / Math.max(.01, b - a)); } return 720; };
ticker(S(5), S(9), (t) => {
  const th = kf(t), phase = t < S(6) ? 0 : t < spk - .15 ? 1 : t < S(8) ? 2 : 3;
  const s = slider(CX, 930, 70, 240, th % 360), top = s.y - 40, h = Math.max(0, top - 439);
  set('pist', { transform: `translate(0 ${top.toFixed(1)})` }); set('rod', { x1: CX, y1: s.y, x2: s.px, y2: s.py }); set('pin', { cx: s.px, cy: s.py });
  const burn = phase === 2 && t > spk;
  set('gas', { height: h, fill: burn ? AMB : phase === 3 ? GREY : CYN, opacity: burn ? .85 - .45 * (th - 360) / 180 : .25 + (phase === 1 ? .35 * (th - 180) / 180 : 0) });
  [...$('dots').children].forEach((d, i) => { d.setAttribute('cx', 415 + (i * 97) % 250); d.setAttribute('cy', (450 + ((i * 61) % 100) / 100 * Math.max(10, h - 22)).toFixed(1)); d.setAttribute('opacity', burn || (phase === 0 && th < 5) ? 0 : 1); d.setAttribute('fill', phase === 3 ? GREY : i % 5 ? CYN : AMB); });
  set('vin', { transform: `translate(0 ${phase === 0 && th > 2 ? 30 : 0})` }); set('vex', { transform: `translate(0 ${phase === 3 && th > 545 && th < 715 ? 30 : 0})` });
  op('spark', t > spk - .05 && t < spk + .55 ? 1 : 0); op('lIn', phase === 0 ? 1 : .15); op('lEx', phase === 3 ? 1 : .15);
  for (let i = 0; i < 4; i++) set('s' + i + 'b', { fill: i === phase ? (i === 2 ? '#7A5A10' : '#1E4E7A') : NAVY, stroke: i === phase ? (i === 2 ? AMB : CYN) : GREY });
});

// ===== D: crankshaft, firing in turn, 25 times a second =====
const D = scene('D'); show('D', S(9), S(11)); cutPop('D', S(9));
four(D.cam, 'd');
tag(D.cam, 'tCr', 540, 990, 'crankshaft', 540, 880, CYN); showTag('tCr', at('crankshaft'));
ticker(S(9), S(11), (t) => runFour('d', (t - S(9)) * 300, true));
add(D.cam, `<g id="cnt" opacity="0"><rect x="300" y="306" width="480" height="100" rx="24" fill="${NAVY}" stroke="${AMB}" stroke-width="4"/></g>`);
num(D.cam, 'n25', 540, 375, 60, AMB, { suffix: ' fires a second' }); $('n25').setAttribute('font-size', '48');
fadeIn('#cnt', at('25') - .5); countUp('n25', at('25') - .4, .8, 0, 25);
tag(D.cam, 'tSlow', 870, 990, 'slowed down', null, null, GREY); showTag('tSlow', S(10));

// ===== E: accelerator -> throttle flap -> more air -> stronger push =====
const F = scene('E'); show('E', S(11), S(12)); cutPop('E', S(11));
add(F.cam, `<path d="M150,470 H640 M150,680 H640" stroke="${METAL}" stroke-width="16"/><g id="air">${Array.from({ length: 40 }, () => `<circle r="10" fill="${CYN}"/>`).join('')}</g>
 <circle cx="420" cy="575" r="14" fill="${WHT}"/><rect id="flap" x="408" y="475" width="24" height="200" rx="12" fill="${AMB}"/>
 <path d="M640,470 H700 V430 H940 V760 H700 V680 H640" stroke="${METAL}" stroke-width="16" fill="${DARK}"/>
 <circle id="boom" cx="820" cy="560" r="40" fill="${AMB}"/><rect id="ep" x="715" y="660" width="210" height="70" rx="10" fill="${METAL}"/>
 <path d="M150,900 H420" stroke="${METAL}" stroke-width="14" stroke-linecap="round"/><g id="pedal"><path d="M400,900 L250,790" stroke="${DIM}" stroke-width="30" stroke-linecap="round"/></g>
 ${T(230, 970, 32, 'accelerator pedal', DIM)}${T(420, 420, 32, 'throttle flap', AMB)}${T(820, 390, 32, 'engine cylinder', DIM)}
 <rect x="560" y="850" width="380" height="80" rx="16" fill="${NAVY}" stroke="${GREY}" stroke-width="4"/><rect id="bar" x="574" y="864" width="0" height="52" rx="10" fill="${COR}"/>${T(750, 970, 32, 'push strength', DIM)}`);
let flow = 0, last = S(11);
ticker(S(11), S(12), (t) => {
  const g = ramp(t, at('accelerator') + .4, .9), ph = (t - S(11)) * (140 + 320 * g);
  set('pedal', { transform: `rotate(${(-22 * g).toFixed(1)} 400 900)` }); set('flap', { transform: `rotate(${(8 + 72 * g).toFixed(1)} 420 575)` });
  [...$('air').children].forEach((d, i) => { d.setAttribute('cx', (160 + (i * 83 + ph) % 540).toFixed(1)); d.setAttribute('cy', 500 + (i * 47) % 150); d.setAttribute('opacity', i < 8 + 32 * g ? 1 : 0); });
  const beat = Math.abs(Math.sin((t - S(11)) * 5)), str = ramp(t, at('fuel'), .8);
  set('boom', { r: (35 + beat * (30 + 55 * str)).toFixed(1), opacity: .35 + .6 * beat }); set('bar', { width: (90 + 262 * str).toFixed(0) }); set('ep', { y: 650 + beat * 25 });
});

// ===== F: clutch, gearbox, driveshaft, differential (seen from above) =====
const G = scene('F'); show('F', S(12), S(16)); cutPop('F', S(12));
const tyre = (id, x, y) => `<g><rect x="${x - 85}" y="${y - 38}" width="170" height="76" rx="24" fill="#0A0F26" stroke="${METAL}" stroke-width="7"/><path id="${id}" d="M${x - 75},${y} H${x + 75}" stroke="${DIM}" stroke-width="40" stroke-dasharray="10 24"/></g>`;
add(G.cam, `<rect x="815" y="555" width="185" height="220" rx="20" fill="${DARK}" stroke="${AMB}" stroke-width="6"/>${[0, 1, 2, 3].map(i => `<circle cx="907" cy="${587 + i * 52}" r="19" fill="${AMB}"/>`).join('')}
 <g id="cl"><rect id="cl1" x="780" y="605" width="20" height="120" rx="6" fill="${CYN}"/><rect id="cl2" x="750" y="605" width="20" height="120" rx="6" fill="${WHT}"/></g>
 <rect x="515" y="530" width="225" height="270" rx="24" fill="#10173A" stroke="${METAL}" stroke-width="6"/>
 <path id="shaft" d="M515,665 H290" stroke="${METAL}" stroke-width="32"/><path id="shaftS" d="M515,665 H290" stroke="${AMB}" stroke-width="10" stroke-dasharray="26 22"/>
 <path d="M230,450 V880" stroke="${METAL}" stroke-width="24"/><circle cx="230" cy="665" r="72" fill="${DARK}" stroke="${CYN}" stroke-width="8"/>${gear('gd', 230, 665, 36, 12, CYN)}
 ${tyre('t1', 230, 415)}${tyre('t2', 230, 915)}
 ${gear('g1', 590, 620, 38, 12, AMB)}${gear('g2', 668, 712, 62, 18, CYN)}
 ${T(907, 535, 32, 'engine', AMB)}${T(627, 500, 32, 'gearbox', CYN, 'lGb')}${T(775, 835, 32, 'clutch', WHT, 'lCl')}${T(400, 625, 32, 'driveshaft', AMB, 'lDs')}${T(385, 760, 32, 'differential', CYN, 'lDf')}
 <g id="gl" opacity="0"><rect x="400" y="320" width="520" height="90" rx="45" fill="${NAVY}" stroke="${AMB}" stroke-width="4"/>${T(660, 378, 36, 'low gear: more force', WHT, 'glT')}</g>`);
let prevT = null;
ticker(S(12), S(16), (t) => {
  const e = t - S(12), hi = ramp(t, at('high'), .4), gap = ramp(t, at('stop') - .2, .3) - ramp(t, at('stalling') + .2, .4);
  set('cl2', { x: 750 - 34 * gap }); const drive = gap > .5 ? 0 : 1;
  const low = 90 * e, a = low + hi * 180 * Math.max(0, t - at('high'));
  turn('g1', 590, 620, e * 160); turn('g2', 668, 712, -(a * drive) ); turn('gd', 230, 665, a * 1.2);
  const r1 = 38 + 24 * hi, r2 = 62 - 24 * hi;
  set('g1', { transform: `translate(590 620) scale(${r1 / 38}) rotate(${(e * 160) % 360}) translate(-590 -620)` });
  set('g2', { transform: `translate(668 712) scale(${r2 / 62}) rotate(${(-a) % 360}) translate(-668 -712)` });
  set('shaftS', { 'stroke-dashoffset': (a * .6 * drive).toFixed(1) });
  const corner_ = ramp(t, at('outer') - .2, .4);
  set('t1', { 'stroke-dashoffset': (a * (.7 + .9 * corner_)).toFixed(1) }); set('t2', { 'stroke-dashoffset': (a * (.7 - .35 * corner_)).toFixed(1) });
  op('lCl', t < S(13) ? 1 : .3); op('lGb', t > S(13) && t < S(14) ? 1 : .45); op('lDs', t > S(14) && t < S(15) ? 1 : .45); op('lDf', t > S(15) ? 1 : .45);
  op('gl', t > at('low') - .1 && t < S(14) ? 1 : 0); $('glT').textContent = t < at('high') ? 'low gear: more force' : 'high gear: more speed';
});
tag(G.cam, 'tOut', 560, 390, 'outer wheel: faster', 315, 415, AMB); showTag('tOut', at('outer'));
tag(G.cam, 'tIn', 560, 940, 'inner wheel: slower', 315, 915, DIM); showTag('tIn', at('faster'));

// ===== G: the whole car again, the chain lights up =====
const H = scene('G'); show('G', S(16), null); cutPop('G', S(16));
car(H.cam, 'z');
const CHIPS = [['1 starter', at('wakes')], ['2 pistons', at('burning', 2)], ['3 crankshaft', at('crankshaft', 2)], ['4 wheels', at('gears') ]];
add(H.cam, CHIPS.map(([s], i) => { const x = 300 + (i % 2) * 480, y = 345 + Math.floor(i / 2) * 85; return `<g id="ch${i}" opacity="0"><rect x="${x - 190}" y="${y - 34}" width="380" height="68" rx="34" fill="${NAVY}" stroke="${AMB}" stroke-width="4"/>${T(x, y + 12, 34, s)}</g>`; }).join(''));
CHIPS.forEach(([, t], i) => fadeIn('#ch' + i, t));
ticker(S(16), DUR, (t) => spinWheels('z', Math.max(0, t - at('gears')) * 420));

kword('START', .2, S(2), true); kword('WHEELS', at('wheels'), S(3)); kword('BATTERY', at('battery'), at('starter'), true); kword('STARTER', at('starter'), S(4));
kword('PISTON', at('piston'), S(5), true); kword('AIR', at('air'), S(6), true); kword('SQUEEZE', at('squeezes'), S(7)); kword('SPARK', spk, at('push'), true); kword('PUSH', at('push'), S(8), true);
kword('EXHAUST', at('exhaust'), S(9)); kword('SPINNING', at('spinning'), S(10), true); kword('25', at('25'), S(11), true, [0, 25, 2]);
kword('MORE\nAIR', at('more'), at('stronger'), true); kword('STRONGER', at('stronger'), S(12));
kword('CLUTCH', at('clutch'), S(13)); kword('GEARBOX', at('gearbox'), S(14), true); kword('SHAFT', at('shaft'), S(15)); kword('CORNERS', at('corners'), S(16), true); kword('DELIVER', at('deliver'), null, true);
})();
