// How to Unclog a Slow Sink Drain (motion-graphics-0036). One step per line, one picture per step, numbered header.
'use strict';
(() => {
const { S: SP, DUR, $, add, AMB, CYN, COR, WHT, NAVY, GREY, DIM, lineS, clamp, smooth, ticker, scene, show, cutPop, kword } = M;
const NL = SP.lines.length;
const S = (n) => n > NL ? DUR : lineS('L' + String(n).padStart(2, '0'));
const nm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
// aw(line, word, n): start of the n-th "word" inside script line `line` (1-based)
function aw(L, word, n = 1) { let k = 0; for (const x of SP.words) if (x.line === L - 1 && nm(x.w) === nm(word) && ++k === n) return x.s;
  throw new Error(`word "${word}" #${n} not in line ${L}`); }
const set = (id, a) => { const e = $(id); for (const k in a) e.setAttribute(k, a[k]); };
const op = (id, v) => set(id, { opacity: clamp(v, 0, 1).toFixed(2) });
const ramp = (t, a, d = .35) => smooth((t - a) / d);
const tr = (id, x, y, r = 0, cx = 0, cy = 0) => set(id, { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)} ${cx} ${cy})` });
const T = (x, y, s, text, col = WHT, id = '', anchor = 'middle') => `<text ${id ? `id="${id}"` : ''} x="${x}" y="${y}" text-anchor="${anchor}" font-size="${s}" font-weight="700" fill="${col}">${text}</text>`;
const METAL = '#8C96B3', DARK = '#232D5C', GRN = '#5BE38A', PORC = '#E6ECF8', INNER = '#C3CDE6', WOOD = '#C08A4A', GLOVE = '#FFE066', HAIR = '#B79A74', GUNK = '#7E9152';
const pill = (id, x, y, text, col, o = 0, fs = 36) => { const w = text.length * fs * .56 + 60;
  return `<g id="${id}" opacity="${o}"><rect x="${x - w / 2}" y="${y - 36}" width="${w}" height="72" rx="36" fill="${NAVY}" stroke="${col}" stroke-width="5"/>${T(x, y + 13, fs, text)}</g>`; };
const tick = (id, x, y, r = 42) => `<g id="${id}" opacity="0"><circle cx="${x}" cy="${y}" r="${r}" fill="${GRN}"/><path d="M${x - r * .48},${y} L${x - r * .12},${y + r * .38} L${x + r * .52},${y - r * .36}" stroke="${NAVY}" stroke-width="${r * .26}" fill="none" stroke-linecap="round"/></g>`;
const cross = (id, x, y, r = 60) => `<g id="${id}" opacity="0"><path d="M${x - r},${y - r} L${x + r},${y + r} M${x + r},${y - r} L${x - r},${y + r}" stroke="${COR}" stroke-width="18" stroke-linecap="round"/></g>`;
function step(n, title, from, icon) {                // one scene per line, with a numbered header on its own backdrop
  const id = 'sc' + from; const s = scene(id); show(id, S(from), from === NL ? null : S(from + 1)); if (from > 1) cutPop(id, S(from));
  if (title) add(id + 'pop', `<rect x="66" y="318" width="${title.length * 26 + 160}" height="114" rx="40" fill="${NAVY}" opacity=".9"/><circle cx="125" cy="375" r="46" fill="${icon ? COR : AMB}"/><text x="125" y="392" text-anchor="middle" font-size="48" font-weight="700" fill="${NAVY}">${icon || n}</text><text x="195" y="392" font-size="46" font-weight="700" fill="${WHT}">${title}</text>`);
  return s.cam;
}
const run = (from, f) => ticker(S(from), S(from + 1), f);

// ---- drawings ----
// front view of a bathroom basin: counter y 500-540, bowl down to y 840, drain at (540, 790), overflow hole at (420, 590),
// cut-away tailpiece below with the pop-up rod (nut at x 600, strap at x 760, y 900). Water level: set(k + 'w', { y }) 600 full .. 815 empty.
const BOWL = 'M235,540 C235,775 345,812 540,812 C735,812 845,775 845,540 Z';
const sink = (k, { water = 830, pipe = true, faucet = false, under = '' } = {}) => `<defs><clipPath id="${k}cl"><path d="${BOWL}"/></clipPath></defs>
  ${pipe ? `<rect x="512" y="820" width="56" height="230" fill="${DARK}" stroke="${METAL}" stroke-width="5"/>` : ''}
  <rect x="60" y="500" width="960" height="40" rx="8" fill="#3A4680"/>
  <path d="M200,540 C200,805 330,845 540,845 C750,845 880,805 880,540 Z" fill="${PORC}" stroke="${WHT}" stroke-width="5"/><path d="${BOWL}" fill="${INNER}"/>
  <ellipse cx="420" cy="590" rx="30" ry="15" fill="${DARK}"/><path d="M400,590 H440" stroke="${GREY}" stroke-width="4"/>
  <ellipse cx="540" cy="792" rx="46" ry="13" fill="${DARK}"/>
  ${pipe ? `<g id="${k}rod"><path d="M552,900 H760" stroke="${METAL}" stroke-width="12" stroke-linecap="round"/></g><rect x="752" y="840" width="16" height="130" rx="6" fill="${METAL}"/>
  <g id="${k}nut"><path d="M600,878 L619,889 L619,911 L600,922 L581,911 L581,889 Z" fill="${GREY}" stroke="${WHT}" stroke-width="3"/><path d="M600,882 V918" stroke="${NAVY}" stroke-width="4"/></g>` : ''}
  <g id="${k}st"><rect x="531" y="790" width="18" height="125" rx="5" fill="#A9B3CC" stroke="${NAVY}" stroke-width="2"/><ellipse cx="540" cy="790" rx="52" ry="13" fill="${METAL}" stroke="${WHT}" stroke-width="3"/></g>
  ${under}<rect id="${k}w" x="200" y="${water}" width="680" height="300" fill="${CYN}" opacity="${under ? .3 : .5}" clip-path="url(#${k}cl)"/>
  ${faucet ? `<path d="M870,500 V440 H770 V468" stroke="${METAL}" stroke-width="24" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="900" y="470" width="70" height="30" rx="10" fill="${COR}"/>` : ''}`;
const water = (k, y) => set(k + 'w', { y: y.toFixed(1) });
// plunger standing on the drain: cup bottom at y 800 (dy moves it), toilet version has a flange below the cup
const plunger = (id, x = 540, flange = false) => `<g id="${id}"><rect x="${x - 11}" y="480" width="22" height="248" rx="9" fill="${WOOD}" stroke="${NAVY}" stroke-width="3"/>
  <path d="M${x - 82},800 Q${x - 82},716 ${x},716 Q${x + 82},716 ${x + 82},800 Z" fill="${COR}" stroke="${WHT}" stroke-width="4"/>
  ${flange ? `<path d="M${x - 36},798 Q${x - 36},846 ${x},846 Q${x + 36},846 ${x + 36},798 Z" fill="#D9485A" stroke="${WHT}" stroke-width="4"/>` : ''}</g>`;
const hair = (id, x, y, s = 1) => `<g id="${id}" transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="46" ry="30" fill="${GUNK}"/>
  ${[-30, -12, 6, 24].map((d, i) => `<path d="M${d},-26 q${12 - i * 6},22 -4,40 q-14,18 6,38" stroke="${HAIR}" stroke-width="6" fill="none" stroke-linecap="round"/>`).join('')}
  <path d="M-48,8 q30,-26 96,-6" stroke="${HAIR}" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;
const glove = (id, x, y, s = 1) => `<g id="${id}" transform="translate(${x} ${y}) scale(${s})"><rect x="-48" y="-10" width="96" height="110" rx="34" fill="${GLOVE}" stroke="${WHT}" stroke-width="4"/>
  ${[-36, -12, 12, 36].map((d, i) => `<rect x="${d - 11}" y="${-80 + Math.abs(i - 1.5) * 12}" width="22" height="90" rx="11" fill="${GLOVE}" stroke="${WHT}" stroke-width="4"/>`).join('')}
  <rect x="-80" y="10" width="22" height="70" rx="11" transform="rotate(-35 -69 45)" fill="${GLOVE}" stroke="${WHT}" stroke-width="4"/><rect x="-40" y="96" width="80" height="40" rx="8" fill="${GLOVE}" stroke="${WHT}" stroke-width="4"/></g>`;
const rag = (id, x, y) => `<g id="${id}"><g transform="translate(${x} ${y})"><path d="M-46,-26 Q-10,-46 40,-30 Q58,0 42,28 Q0,44 -44,30 Q-60,0 -46,-26Z" fill="${CYN}" stroke="${WHT}" stroke-width="4"/>
  <path d="M-30,-10 Q0,-18 30,-8 M-28,10 Q2,4 30,14" stroke="${NAVY}" stroke-width="4" fill="none" opacity=".5"/></g></g>`;
const stopperBig = (id, x, y) => `<g id="${id}"><rect x="${x - 34}" y="${y}" width="68" height="400" rx="14" fill="#A9B3CC" stroke="${WHT}" stroke-width="4"/><circle cx="${x}" cy="${y + 300}" r="14" fill="${NAVY}"/>
  <ellipse cx="${x}" cy="${y}" rx="120" ry="30" fill="${METAL}" stroke="${WHT}" stroke-width="5"/></g>`;

// ---- intro: water sits in the basin and drains very slowly ----
let c = step(0, '', 1);
add(c, sink('k1', { water: 600, pipe: false, faucet: true }) + pill('p1', 540, 440, 'BATHROOM sink', AMB) + pill('q1', 540, 895, 'slow drain', COR)
  + pill('z1', 540, 980, 'no drain cleaner used yet', GRN));
run(1, (t) => { water('k1', 600 + 6 * (t - S(1))); op('p1', ramp(t, Math.max(1, aw(1, 'bathroom')))); op('q1', ramp(t, aw(1, 'slowly')));
  op('z1', ramp(t, aw(1, 'clear'))); });

// 1 stopper out (free the rod under the sink if it will not lift)
c = step(1, 'Stopper out', 2);
add(c, sink('k2') + pill('s2', 330, 680, 'stopper', AMB) + pill('r2', 820, 990, 'rod under the sink', CYN) + `<circle id="n2" cx="600" cy="900" r="38" fill="none" stroke="${AMB}" stroke-width="7" opacity="0"/>`);
run(2, (t) => { const st = aw(2, 'stopper'), fr = aw(2, 'freeing'), rod = aw(2, 'rod'), up = ramp(t, aw(2, 'rod') + .5, .7);
  const jig = t > st && t < fr ? 14 * Math.abs(Math.sin((t - st) * 9)) : 0; tr('k2st', 0, -jig - 235 * up); op('s2', ramp(t, st));
  op('n2', ramp(t, fr - .1)); tr('k2nut', 0, 0, 120 * ramp(t, fr, .6), 600, 900); tr('k2rod', 70 * ramp(t, rod + .2, .4), 0); op('r2', ramp(t, rod)); });

// 2 gloves on, pull hair and gunk off the stopper
c = step(2, 'Clean the stopper', 3);
add(c, stopperBig('sb3', 400, 520) + `<g id="hr3">${hair('h3', 400, 860)}</g>` + `<g id="gl3">${glove('g3', 0, 0, .9)}</g>`
  + `<g transform="translate(830 840)"><path d="M-80,-70 L80,-70 L64,110 L-64,110 Z" fill="${DARK}" stroke="${METAL}" stroke-width="5"/><rect x="-92" y="-90" width="184" height="24" rx="8" fill="${METAL}"/></g>${T(830, 1000, 32, 'bin', DIM)}`
  + pill('l3', 760, 560, 'hair + gunk', COR) + tick('k3', 620, 470, 38));
run(3, (t) => { const g = ramp(t, aw(3, 'gloves') - .2, .5), p = ramp(t, aw(3, 'pull') + .1, 1.1);
  const gx = 820 - 340 * g + 400 * p, gy = 700 + 150 * g - 20 * p; tr('gl3', gx, gy); op('gl3', g * (1 - ramp(t, aw(3, 'pull') + 1.2, .3)));
  tr('hr3', 430 * p, -40 * p - 60 * Math.sin(p * Math.PI)); op('hr3', 1 - ramp(t, aw(3, 'pull') + 1.0, .3));
  op('l3', ramp(t, aw(3, 'hair')) * (1 - ramp(t, aw(3, 'stopper', 1) - .3, .2))); op('k3', ramp(t, aw(3, 'stopper', 1))); });

// 3 drain snake down, pull out what it catches
c = step(3, 'Snake the drain', 4);
const barbs = Array.from({ length: 13 }, (_, i) => `<path d="M-9,${-300 + i * 32} l-16,14 M9,${-300 + i * 32} l16,14" stroke="${WHT}" stroke-width="4" stroke-linecap="round"/>`).join('');
add(c, `<rect x="560" y="520" width="280" height="40" rx="10" fill="#3A4680"/><rect x="620" y="560" width="160" height="470" fill="${DARK}" stroke="${METAL}" stroke-width="6"/>${T(800, 610, 30, 'drain pipe', DIM, '', 'start')}
  ${hair('h4', 700, 900, .9)}
  <g id="sn4"><g transform="translate(700 860)"><rect x="-9" y="-320" width="18" height="320" rx="6" fill="${GLOVE}"/>${barbs}<circle cx="0" cy="-340" r="22" fill="none" stroke="${GLOVE}" stroke-width="10"/></g></g>
  ${pill('l4', 330, 560, 'drain snake', AMB)}${T(330, 640, 32, 'thin barbed', DIM)}${T(330, 680, 32, 'plastic strip', DIM)}${pill('c4', 330, 880, 'catches hair', GRN)}`);
run(4, (t) => { const dn = ramp(t, aw(4, 'push') - .1, 1.2), up = ramp(t, aw(4, 'pull') - .1, 1.0);
  const y = -330 * (1 - dn) - 430 * up; tr('sn4', 0, y); set('h4', { transform: `translate(700 ${(900 - 430 * up).toFixed(0)}) scale(.9)` });
  op('l4', ramp(t, aw(4, 'snake') - .2)); op('c4', ramp(t, aw(4, 'pull'))); });

// 4 wet rag into the overflow hole
c = step(4, 'Block the overflow', 5);
add(c, sink('k5') + `<circle id="o5" cx="420" cy="590" r="54" fill="none" stroke="${AMB}" stroke-width="7" opacity="0"/>` + rag('rg5', 0, 0) + pill('l5', 640, 640, 'overflow hole', AMB) + pill('w5', 820, 990, 'wet rag', CYN));
run(5, (t) => { const s = ramp(t, aw(5, 'stuff') - .1, .9); tr('rg5', 140 + 280 * s, 920 - 330 * s); set('rg5', { transform: `translate(${(140 + 280 * s).toFixed(0)} ${(920 - 330 * s).toFixed(0)}) scale(${(1 - .35 * s).toFixed(2)})` });
  op('w5', ramp(t, aw(5, 'rag'))); const o = ramp(t, aw(5, 'overflow') - .1); op('o5', o); op('l5', o); });

// 5 cup-shaped sink plunger, not a toilet plunger
c = step(5, 'Sink plunger', 6);
add(c, `<g transform="translate(-210 100)">${plunger('pa6')}</g><g transform="translate(220 60)">${plunger('pb6', 540, true)}</g>
  ${pill('a6', 330, 990, 'sink: plain cup', GRN, 1)}${pill('b6', 760, 990, 'toilet: flange', COR, 1)}${tick('k6', 330, 560, 44)}${cross('x6', 760, 760, 90)}`);
run(6, (t) => { op('a6', ramp(t, aw(6, 'cupshaped') - .2)); op('k6', ramp(t, aw(6, 'sink'))); const x = ramp(t, aw(6, 'toilet')); op('b6', x); op('x6', x); });

// 6 set it over the drain, water over the cup
c = step(6, 'Cover the cup', 7);
add(c, sink('k7', { under: `<g id="pl7">${plunger('p7')}</g>` }) + pill('l7', 830, 640, 'cup under water', CYN));
run(7, (t) => { const d = ramp(t, aw(7, 'set') - .1, .7); tr('pl7', 0, -220 * (1 - d)); op('pl7', d);
  water('k7', 830 - 140 * ramp(t, aw(7, 'water') - .1, Math.max(.6, aw(7, 'cup') - aw(7, 'water')))); op('l7', ramp(t, aw(7, 'water') + .3)); });

// 7 pump fast for about 20 seconds, then pull off quickly
c = step(7, 'Plunge 20 seconds', 8);
add(c, sink('k8', { water: 690, under: `<g id="pl8">${plunger('p8')}</g>` }) + `<g id="tm8" opacity="0"><rect x="720" y="340" width="270" height="100" rx="26" fill="${NAVY}" stroke="${AMB}" stroke-width="5"/>
  <text id="tm8T" class="big" x="855" y="416" text-anchor="middle" font-size="70" fill="${AMB}">0 s</text></g>`);
run(8, (t) => { const a = aw(8, 'pump'), b = aw(8, 'pull'), on = t > a && t < b; const dy = on ? -34 * Math.abs(Math.sin((t - a) * 9)) : 0, off = ramp(t, aw(8, 'quickly') - .2, .3);
  tr('pl8', 0, dy - 260 * off); op('pl8', 1 - off); op('tm8', ramp(t, aw(8, '20') - .3));
  $('tm8T').textContent = Math.round(20 * clamp((t - a) / Math.max(.5, b - a), 0, 1)) + ' s'; });

// 8 repeat a few times until the water rushes away
c = step(8, 'Repeat', 9);
add(c, sink('k9', { water: 690, under: `<g id="pl9">${plunger('p9')}</g>` })
  + `<g>${[0, 1, 2].map(i => `<g id="d9${i}" opacity=".25"><circle cx="${740 + i * 105}" cy="400" r="40" fill="${AMB}"/>${T(740 + i * 105, 416, 44, i + 1, NAVY)}</g>`).join('')}</g>`
  + pill('f9', 830, 990, 'drains fast', GRN) + `<path id="sw9" d="M480,770 Q540,730 600,770" stroke="${WHT}" stroke-width="7" fill="none" stroke-linecap="round" opacity="0"/>`);
run(9, (t) => { const ru = aw(9, 'rushes'), on = t < ru - .2; tr('pl9', 0, (on ? -30 * Math.abs(Math.sin((t - S(9)) * 9)) : 0) - 260 * ramp(t, ru - .3, .3)); op('pl9', 1 - ramp(t, ru - .3, .3));
  [aw(9, 'repeat'), aw(9, 'few'), aw(9, 'times')].forEach((a, i) => op('d9' + i, .25 + .75 * ramp(t, a, .2)));
  water('k9', 690 + 140 * ramp(t, ru, 1.1)); op('sw9', ramp(t, ru) * (1 - ramp(t, ru + 1.2))); op('f9', ramp(t, ru)); });

// 9 rag out, hot tap water flushes the drain
c = step(9, 'Hot water flush', 10);
add(c, sink('k10', { water: 790, faucet: true }) + rag('rg10', 0, 0) + `<path id="sm10" d="M770,480 V700" stroke="${COR}" stroke-width="16" stroke-linecap="round" opacity="0"/>
  <path id="ar10" d="M540,960 V1010 M520,990 L540,1012 L560,990" stroke="${WHT}" stroke-width="8" fill="none" stroke-linecap="round" opacity="0"/>` + pill('h10', 560, 700, 'HOT tap water', COR) + pill('o10', 250, 990, 'rag out', CYN));
run(10, (t) => { const o = ramp(t, aw(10, 'rag') - .1, .7); set('rg10', { transform: `translate(${(420 - 300 * o).toFixed(0)} ${(590 + 300 * o).toFixed(0)}) scale(.65)` }); op('o10', ramp(t, aw(10, 'rag')));
  const h = ramp(t, aw(10, 'hot') - .1, .3); op('sm10', h); op('h10', h); const f = ramp(t, aw(10, 'flush'));
  set('ar10', { opacity: (f * (.6 + .4 * Math.abs(Math.sin(t * 5)))).toFixed(2), transform: `translate(0 ${(-40 + 30 * ((t * 1.5) % 1)).toFixed(0)})` }); });

// 10 stopper and rod back, check it opens and closes
c = step(10, 'Stopper back in', 11);
add(c, sink('k11') + pill('op11', 830, 450, 'open', GRN) + pill('cl11', 830, 450, 'closed', AMB) + pill('r11', 820, 990, 'rod back', CYN));
run(11, (t) => { const d = ramp(t, aw(11, 'stopper') - .1, .7), r = ramp(t, aw(11, 'rod') - .1, .4), o = ramp(t, aw(11, 'opens') - .1, .3), cl = ramp(t, aw(11, 'closes') - .1, .3);
  tr('k11st', 0, -300 * (1 - d) - 36 * (o - cl)); op('k11st', d); tr('k11rod', 70 * (1 - r), 0); op('r11', r); op('op11', o - cl); op('cl11', cl); });

// tip: a drain cleaner already in the pipe: stop, call a plumber
c = step(0, 'Cleaner in? Stop', 12, '!');
add(c, `<g transform="translate(260 700)"><rect x="-90" y="-120" width="180" height="300" rx="30" fill="${DARK}" stroke="${COR}" stroke-width="6"/><rect x="-40" y="-170" width="80" height="56" rx="10" fill="${COR}"/>
   <path d="M0,-50 L52,40 L-52,40 Z" fill="${AMB}" stroke="${NAVY}" stroke-width="5"/>${T(0, 28, 56, '!', NAVY)}${T(0, 110, 28, 'DRAIN', WHT)}${T(0, 146, 28, 'CLEANER', WHT)}</g>
  <g id="pl12" opacity="0"><g transform="translate(110 30) scale(.8)" transform-origin="540 800">${plunger('p12')}</g></g>${cross('x12', 650, 700, 100)}
  <g id="ph12" opacity="0"><rect x="800" y="560" width="120" height="210" rx="22" fill="${DARK}" stroke="${GRN}" stroke-width="6"/><rect x="818" y="590" width="84" height="140" rx="8" fill="#1A2350"/><circle cx="860" cy="750" r="9" fill="${GRN}"/></g>
  ${pill('pb12', 760, 880, 'call a plumber', GRN)}`);
ticker(S(12), DUR, (t) => { const s = ramp(t, aw(12, 'skip') - .2); op('pl12', s); op('x12', ramp(t, aw(12, 'step'))); const p = ramp(t, aw(12, 'call') - .2); op('ph12', p); op('pb12', p); });

kword('SLOW', aw(1, 'slowly'), aw(1, 'clear') - .1); kword('CLEAR IT', aw(1, 'clear'), S(2), true);
kword('STOPPER', aw(2, 'stopper'), aw(2, 'rod') - .1, true); kword('ROD', aw(2, 'rod'), S(3));
kword('GLOVES', aw(3, 'gloves'), aw(3, 'hair') - .1); kword('HAIR', aw(3, 'hair'), S(4), true);
kword('SNAKE', aw(4, 'snake'), aw(4, 'pull') - .1, true); kword('PULL OUT', aw(4, 'pull'), S(5));
kword('WET RAG', aw(5, 'wet'), aw(5, 'overflow') - .1); kword('OVERFLOW', aw(5, 'overflow'), S(6), true);
kword('SINK', aw(6, 'sink'), aw(6, 'toilet') - .1, true); kword('NOT TOILET', aw(6, 'toilet'), S(7));
kword('OVER DRAIN', aw(7, 'drain'), aw(7, 'water') - .1); kword('COVER', aw(7, 'cover'), S(8), true);
kword('PUMP', aw(8, 'pump'), aw(8, '20') - .1, true); kword('20 SECONDS', aw(8, '20'), aw(8, 'pull') - .1); kword('PULL', aw(8, 'pull'), S(9), true);
kword('REPEAT', aw(9, 'repeat'), aw(9, 'rushes') - .1); kword('WHOOSH', aw(9, 'rushes'), S(10), true);
kword('RAG OUT', aw(10, 'rag'), aw(10, 'hot') - .1); kword('HOT WATER', aw(10, 'hot'), S(11), true);
kword('STOPPER', aw(11, 'stopper'), aw(11, 'opens') - .1); kword('OPEN', aw(11, 'opens'), aw(11, 'closes') - .1, true); kword('CLOSE', aw(11, 'closes'), S(12));
kword('DRAIN CLEANER', aw(12, 'drain'), aw(12, 'call') - .1); kword('PLUMBER', aw(12, 'call'), null, true);
})();
