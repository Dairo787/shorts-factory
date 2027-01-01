// How to Check Your Car's Engine Oil (motion-graphics-0034). One step per line, one picture per step, numbered header.
'use strict';
(() => {
const { S: SP, DUR, $, add, AMB, CYN, COR, WHT, NAVY, GREY, DIM, lineS, clamp, smooth, ticker, scene, show, cutPop, kword, clock } = M;
const NL = SP.lines.length;
const S = (n) => n > NL ? DUR : lineS('L' + String(n).padStart(2, '0'));
const nm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
// aw(line, word, n): start of the n-th "word" inside script line `line` (1-based)
function aw(L, word, n = 1) { let k = 0; for (const x of SP.words) if (x.line === L - 1 && nm(x.w) === nm(word) && ++k === n) return x.s;
  throw new Error(`word "${word}" #${n} not in line ${L}`); }
const set = (id, a) => { const e = $(id); for (const k in a) e.setAttribute(k, a[k]); };
const op = (id, v) => set(id, { opacity: clamp(v, 0, 1).toFixed(2) });
const ramp = (t, a, d = .35) => smooth((t - a) / d);
const lerp = (a, b, k) => a + (b - a) * k;
const tr = (id, x, y, r = 0, s = 1) => set(id, { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${s.toFixed(3)})` });
const T = (x, y, s, text, col = WHT, id = '', anchor = 'middle') => `<text ${id ? `id="${id}"` : ''} x="${x}" y="${y}" text-anchor="${anchor}" font-size="${s}" font-weight="700" fill="${col}">${text}</text>`;
const METAL = '#8C96B3', DARK = '#232D5C', GRN = '#5BE38A', BLK = '#14182A', ENG = '#3A4680', CAR = '#2E5BD6', OIL = '#C7801E', CLOTH = '#DDE6F5';
const pill = (id, x, y, text, col, o = 0, fs = 36) => { const w = text.length * fs * .56 + 60;
  return `<g id="${id}" opacity="${o}"><rect x="${x - w / 2}" y="${y - 36}" width="${w}" height="72" rx="36" fill="${NAVY}" stroke="${col}" stroke-width="5"/>${T(x, y + 13, fs, text)}</g>`; };
const tick = (id, x, y, r = 42) => `<g id="${id}" opacity="0"><circle cx="${x}" cy="${y}" r="${r}" fill="${GRN}"/><path d="M${x - r * .48},${y} L${x - r * .12},${y + r * .38} L${x + r * .52},${y - r * .36}" stroke="${NAVY}" stroke-width="${r * .26}" fill="none" stroke-linecap="round"/></g>`;
const cross = (id, x, y, r = 50) => `<g id="${id}" opacity="0"><circle cx="${x}" cy="${y}" r="${r + 14}" fill="${COR}"/><path d="M${x - r * .5},${y - r * .5} L${x + r * .5},${y + r * .5} M${x + r * .5},${y - r * .5} L${x - r * .5},${y + r * .5}" stroke="${NAVY}" stroke-width="14" stroke-linecap="round"/></g>`;
function step(n, title, from, icon) {                // one scene per line, with a numbered header on its own backdrop
  const id = 'sc' + from; const s = scene(id); show(id, S(from), from === NL ? null : S(from + 1)); if (from > 1) cutPop(id, S(from));
  if (title) add(id + 'pop', `<rect x="66" y="318" width="${title.length * 26 + 160}" height="114" rx="40" fill="${NAVY}" opacity=".9"/><circle cx="125" cy="375" r="46" fill="${icon ? COR : AMB}"/><text x="125" y="392" text-anchor="middle" font-size="48" font-weight="700" fill="${NAVY}">${icon || n}</text><text x="195" y="392" font-size="46" font-weight="700" fill="${WHT}">${title}</text>`);
  return s.cam;
}
const run = (from, f) => ticker(S(from), S(from + 1), f);

// ---- drawings ----
// dipstick, handle ring at (0,0), rod down to the tip at y 364; FULL mark at 264, LOW mark at 334; oil film from `top` to the tip
const TIP = 364, FULL = 264, LOW = 334;
const stick = (id, top) => `<g id="${id}"><rect x="-7" y="30" width="14" height="${TIP - 30}" rx="7" fill="${METAL}"/>
  <rect id="${id}o" x="-11" y="${top}" width="22" height="${TIP - top}" rx="9" fill="${OIL}"/>
  <path d="M-20,${FULL} H20 M-20,${LOW} H20" stroke="${WHT}" stroke-width="5"/>
  <circle cx="0" cy="0" r="34" fill="none" stroke="${AMB}" stroke-width="16"/><rect x="-14" y="26" width="28" height="24" rx="6" fill="${AMB}"/></g>`;
const oilTo = (id, top) => set(id + 'o', { y: top.toFixed(1), height: (TIP - top).toFixed(1) });
// oil-can symbol, centred on (x, y)
const oilcan = (x, y, s, col) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30,-10 L18,-10 L42,-26 L46,-21 L26,4 L26,18 L-30,18 Z" fill="${col}"/>
  <path d="M-30,-2 L-46,-14" stroke="${col}" stroke-width="7" stroke-linecap="round"/><path d="M-8,-10 V-19 M-17,-20 H1" stroke="${col}" stroke-width="6" stroke-linecap="round"/>
  <path d="M50,-8 Q56,2 50,8 Q44,2 50,-8Z" fill="${col}"/></g>`;
// cap seen from above, centred on (0,0)
const capTop = (id, r = 100) => `<g id="${id}"><circle r="${r}" fill="${BLK}" stroke="${AMB}" stroke-width="8"/>${[...Array(12)].map((_, i) => { const a = i * Math.PI / 6;
  return `<path d="M${(Math.cos(a) * (r - 4)).toFixed(1)},${(Math.sin(a) * (r - 4)).toFixed(1)} L${(Math.cos(a) * (r - 20)).toFixed(1)},${(Math.sin(a) * (r - 20)).toFixed(1)}" stroke="${METAL}" stroke-width="6"/>`; }).join('')}
  ${oilcan(0, 0, r / 70, AMB)}</g>`;
const hole = (x, y, r = 100) => `<circle cx="${x}" cy="${y}" r="${r * .82}" fill="#05070F" stroke="${METAL}" stroke-width="10"/>`;
// side view of a car, nose left, wheels on the ground at y 922; hood hinges at (430, 752)
const carSide = (k) => `<g id="${k}"><path d="M150,862 L150,792 Q150,762 185,760 L420,752 L500,662 Q515,642 545,642 L760,642 Q790,642 805,667 L860,752 L915,760 Q940,765 940,800 L940,862 Z" fill="${CAR}" stroke="${WHT}" stroke-width="5"/>
  <path d="M518,668 L772,668 L828,746 L455,746 Z" fill="${NAVY}"/><path d="M640,668 V746" stroke="${CAR}" stroke-width="10"/>
  <g id="${k}E" opacity="0"><rect x="200" y="700" width="200" height="58" rx="12" fill="${ENG}" stroke="${WHT}" stroke-width="3"/><circle cx="260" cy="694" r="12" fill="${AMB}"/></g>
  <g id="${k}H"><path d="M165,760 L430,752" stroke="${CAR}" stroke-width="22" stroke-linecap="round"/><path d="M165,760 L430,752" stroke="${WHT}" stroke-width="4" stroke-linecap="round" opacity=".7"/></g>
  ${[300, 790].map(x => `<circle cx="${x}" cy="860" r="62" fill="${BLK}" stroke="${METAL}" stroke-width="10"/><circle cx="${x}" cy="860" r="20" fill="${METAL}"/>`).join('')}</g>`;
const hoodAng = (k, a) => set(k + 'H', { transform: `rotate(${a.toFixed(1)} 430 752)` });
// engine bay seen from the front with the hood up; dipstick in its tube at x 360, filler cap at (700, 660)
const bay = (k, hood = true) => `${hood ? `<path id="${k}hd" d="M130,545 L950,545 L890,462 L190,462 Z" fill="${CAR}" stroke="${WHT}" stroke-width="5"/>` : ''}
  <rect x="100" y="560" width="880" height="440" rx="30" fill="${BLK}" stroke="${METAL}" stroke-width="6"/>
  <rect x="230" y="660" width="620" height="300" rx="26" fill="${ENG}" stroke="${WHT}" stroke-width="4"/>
  <path d="M420,740 H620 M420,800 H620 M420,860 H620" stroke="${DARK}" stroke-width="12" stroke-linecap="round"/>
  <g id="${k}D" transform="translate(360 566)">${stick(k + 'S', TIP - 74)}</g>
  <path d="M360,990 V600" stroke="${METAL}" stroke-width="24" stroke-linecap="round"/>
  <g transform="translate(700 660) scale(.55)">${capTop(k + 'C')}</g>`;
// close-up: dipstick tube rising out of the engine at x 300, tube top at y 860
const tubeUp = (k, top) => `<rect x="120" y="900" width="420" height="160" rx="24" fill="${ENG}" stroke="${WHT}" stroke-width="4"/>
  <g id="${k}" transform="translate(300 826)">${stick(k + 'S', top)}</g>
  <rect x="284" y="860" width="32" height="200" rx="10" fill="${METAL}"/><rect x="276" y="852" width="48" height="18" rx="8" fill="${METAL}"/>`;
const stickAt = (id, x, y, r, s) => tr(id, x, y, r, s);

// 1 intro: hood up, dipstick raised with the oil line on it
let c = step(0, '', 1);
add(c, `<rect id="z1" x="${200 + FULL * 1.8}" y="640" width="${(LOW - FULL) * 1.8}" height="120" rx="14" fill="${GRN}" opacity="0"/><g id="k1">${stick('k1S', FULL + 30)}</g>` + T(200 + FULL * 1.8, 580, 40, 'FULL') + T(200 + LOW * 1.8, 580, 40, 'LOW') + pill('p1', 540, 420, 'ENGINE OIL', AMB, 1, 44) + tick('q1', 540, 900, 50));
run(1, (t) => { const k = ramp(t, S(1) + .1, .8); tr('k1', lerp(-500, 200, k), 700, -90, 1.8); op('z1', .35 * ramp(t, aw(1, 'check'))); op('q1', ramp(t, aw(1, 'low') - .2)); });

// 2 manual
c = step(1, 'Read the manual', 2);
add(c, `<g id="bk"><path d="M540,520 L250,480 L250,860 L540,900 Z" fill="${CLOTH}" stroke="${WHT}" stroke-width="5"/><path d="M540,520 L830,480 L830,860 L540,900 Z" fill="#C3CEE6" stroke="${WHT}" stroke-width="5"/>
  ${[0, 1, 2, 3, 4].map(i => `<path d="M290,${560 + i * 60} L500,${588 + i * 60} M580,${588 + i * 60} L790,${560 + i * 60}" stroke="${GREY}" stroke-width="10" stroke-linecap="round"/>`).join('')}
  ${T(395, 528, 30, "OWNER'S", NAVY)}${T(685, 528, 30, 'MANUAL', NAVY)}</g>`
 + pill('w2', 330, 965, 'warm engine?', COR) + pill('c2', 750, 965, 'cold engine?', CYN));
run(2, (t) => { set('bk', { transform: `translate(0 ${(40 * (1 - ramp(t, S(2), .6))).toFixed(1)})` }); op('bk', ramp(t, S(2), .4)); op('w2', ramp(t, aw(2, 'warm'))); op('c2', ramp(t, aw(2, 'cold'))); });

// 3 level ground, engine off, wait
c = step(2, 'Level, off, then wait', 3);
add(c, `<g id="v3a"><g id="lv"><path d="M60,922 H1020" stroke="${METAL}" stroke-width="10"/>${carSide('car3')}
  ${[0, 1, 2].map(i => `<circle id="px${i}" cx="975" cy="840" r="18" fill="${GREY}" opacity="0"/>`).join('')}</g>
  <rect x="380" y="500" width="320" height="60" rx="30" fill="${CYN}" fill-opacity=".25" stroke="${CYN}" stroke-width="5"/><path d="M515,500 V560 M565,500 V560" stroke="${WHT}" stroke-width="4"/>
  <ellipse id="bub" cx="540" cy="530" rx="24" ry="18" fill="${WHT}"/>${pill('lv3', 540, 990, 'level ground', CYN)}</g><g id="v3b" opacity="0"></g>`);
const clk3 = clock('v3b', 'ck3', 360, 700, 170, CYN);
add('v3b', `<rect x="640" y="540" width="300" height="300" rx="26" fill="${ENG}" stroke="${WHT}" stroke-width="4"/><path d="M660,850 H920 L900,960 H680 Z" fill="${DARK}" stroke="${WHT}" stroke-width="4"/>
  <rect id="pan3" x="690" y="950" width="200" height="0" fill="${OIL}"/>${[0, 1, 2, 3].map(i => `<path id="dr${i}" d="M0,-30 Q17,0 0,15 Q-17,0 0,-30Z" fill="${OIL}"/>`).join('')}
  ${T(790, 615, 36, 'oil drains', DIM)}${T(790, 660, 36, 'back down', DIM)}` + pill('m3', 360, 965, 'about 3 to 10 min', AMB, 0, 34) + pill('off3', 790, 500, 'engine off', GRN, 0, 32));
run(3, (t) => { const k = ramp(t, aw(3, 'level') - .2, .8), a = -5 * (1 - k);
  set('lv', { transform: `rotate(${a.toFixed(2)} 540 922)` }); set('bub', { cx: (540 - a * 24).toFixed(1) }); op('lv3', ramp(t, aw(3, 'level')));
  const off = t > aw(3, 'then');
  for (let i = 0; i < 3; i++) { const p = ((t * .9 + i / 3) % 1); set('px' + i, { cx: (975 + 60 * p).toFixed(0), cy: (850 - 40 * p).toFixed(0), r: (14 + 20 * p).toFixed(0), opacity: off ? 0 : (.6 * (1 - p)).toFixed(2) }); }
  const sw = ramp(t, aw(3, 'wait') - .1, .35); op('v3a', 1 - sw); op('v3b', sw);
  const w = clamp((t - aw(3, 'wait')) / (S(4) - aw(3, 'wait')), 0, 1); clk3.set(360 * w);
  for (let i = 0; i < 4; i++) { const p = ((t * .8 + i / 4) % 1); set('dr' + i, { transform: `translate(${720 + i * 45} ${690 + 250 * p})`, opacity: (1 - p * .6).toFixed(2) }); }
  set('pan3', { y: (958 - 18 * w).toFixed(1), height: (18 * w).toFixed(1) }); op('m3', ramp(t, aw(3, 'minutes') - .2)); op('off3', ramp(t, aw(3, 'switching'))); });

// 5 hood and dipstick
c = step(3, 'Find the dipstick', 4);
add(c, `<g id="v5a"><path d="M60,922 H1020" stroke="${METAL}" stroke-width="10"/>${carSide('car5')}</g><g id="v5b" opacity="0">${bay('b5')}</g>`
 + `<circle id="hl5" cx="360" cy="566" r="60" fill="none" stroke="${AMB}" stroke-width="8" opacity="0"/>` + pill('d5', 360, 690, 'dipstick', AMB, 0, 34));
run(4, (t) => { const h = ramp(t, aw(4, 'hood'), .6); hoodAng('car5', 48 * h); op('car5E', h);
  const sw = ramp(t, aw(4, 'find'), .35); op('v5a', 1 - sw); op('v5b', sw);
  const g = ramp(t, aw(4, 'dipstick')); op('d5', g); op('hl5', g); set('hl5', { r: (60 + 8 * Math.sin(t * 7) * g).toFixed(1) }); });

// 6 pull out and wipe
c = step(4, 'Pull out and wipe', 5);
add(c, tubeUp('k6', 60) + `<g id="cl6" opacity="0"><rect x="-55" y="-62" width="110" height="124" rx="22" fill="${CLOTH}" stroke="${WHT}" stroke-width="4"/><path d="M-30,-40 V40 M0,-46 V46 M30,-40 V40" stroke="#AEB9D4" stroke-width="5"/></g>`
 + pill('t6', 800, 880, 'clean cloth', CYN, 0, 34));
const P6 = [300, 826 - 360, 0, 1], H6 = [200, 640, -90, 1.5];
run(5, (t) => { const up = ramp(t, aw(5, 'pull'), .8), rot = ramp(t, aw(5, 'wipe') - .6, .5);
  stickAt('k6', lerp(300, lerp(P6[0], H6[0], rot), 1), lerp(826, lerp(P6[1], H6[1], rot), up), lerp(0, -90, rot), lerp(1, 1.5, rot));
  const wp = ramp(t, aw(5, 'wipe'), 1.3); oilTo('k6S', lerp(60, TIP, wp));
  const lx = 200 + lerp(60, TIP, wp) * 1.5; set('cl6', { transform: `translate(${lx.toFixed(1)} 640)` }); op('cl6', ramp(t, aw(5, 'wipe') - .15, .2) * (1 - ramp(t, aw(5, 'wipe') + 1.35, .25)));
  op('t6', ramp(t, aw(5, 'cloth') - .2)); });

// 7 back in, out again
c = step(5, 'In, then out again', 6);
add(c, tubeUp('k7', TIP) + pill('i7', 800, 620, 'all the way in', CYN, 0, 34) + tick('q7', 800, 760));
run(6, (t) => { const back = ramp(t, S(6) + .1, .5), down = ramp(t, aw(6, 'back') - .2, .6), up = ramp(t, aw(6, 'pull') - .1, .7);
  const x = lerp(H6[0], 300, back), y = lerp(H6[1], 466, back) + 360 * down - 360 * up;
  stickAt('k7', x, y, lerp(-90, 0, back), lerp(1.5, 1, back)); oilTo('k7S', up > 0 ? FULL + 30 : TIP);
  op('i7', ramp(t, aw(6, 'all')) * (1 - ramp(t, aw(6, 'pull')))); op('q7', ramp(t, aw(6, 'in') + .1) * (1 - ramp(t, aw(6, 'pull')))); });

// 8 read it flat
const RX = 165, RY = 700, RS = 2.0, mx = (v) => RX + v * RS;
const readScene = (k, top) => `<rect id="${k}z" x="${mx(FULL)}" y="${RY - 60}" width="${(LOW - FULL) * RS}" height="120" rx="14" fill="${GRN}" opacity="0"/>
  <g id="${k}" transform="translate(${RX} ${RY}) rotate(-90) scale(${RS})">${stick(k + 'S', top)}</g>
  ${T(mx(FULL), RY - 95, 40, 'FULL', WHT)}${T(mx(LOW), RY - 95, 40, 'LOW', WHT)}${T(mx(FULL), RY + 120, 26, '(MAX)', DIM)}${T(mx(LOW), RY + 120, 26, '(MIN)', DIM)}`;
c = step(6, 'Hold it flat, read it', 7);
add(c, readScene('k8', FULL + 30) + pill('ok8', 540, 930, 'between the marks = OK', GRN, 0, 36) + tick('q8', mx((FULL + LOW) / 2), RY - 190));
run(7, (t) => { const fl = ramp(t, aw(7, 'flat') - .3, .5); set('k8', { transform: `translate(${RX} ${RY}) rotate(${lerp(-60, -90, fl).toFixed(1)}) scale(${RS})` });
  op('k8z', .35 * ramp(t, aw(7, 'between'))); op('ok8', ramp(t, aw(7, 'between'))); op('q8', ramp(t, aw(7, 'marks') - .1)); });

// 9 low: open the cap
const SX = 150, SY = 560, SS = 1.4;
c = step(7, 'Low? Open the cap', 8);
add(c, `<rect x="${SX + LOW * SS - 18}" y="${SY - 48}" width="36" height="96" rx="8" fill="${COR}" opacity=".35"/><g transform="translate(${SX} ${SY}) rotate(-90) scale(${SS})">${stick('k9S', LOW + 6)}</g>
  ${T(SX + FULL * SS - 20, SY - 70, 36, 'FULL', DIM)}${T(SX + LOW * SS + 20, SY - 70, 36, 'LOW', COR)}
  <rect x="300" y="700" width="480" height="330" rx="26" fill="${ENG}" stroke="${WHT}" stroke-width="4"/>${hole(540, 850)}
  <g id="cp9" transform="translate(540 850)">${capTop('cp9c')}</g>` + pill('oc9', 880, 780, 'oil can', AMB, 0, 32));
run(8, (t) => { const o = ramp(t, aw(8, 'open'), .9), lift = ramp(t, aw(8, 'symbol') + .3, .5);
  set('cp9', { transform: `translate(${lerp(540, 860, lift).toFixed(1)} ${lerp(850, 930, lift).toFixed(1)}) rotate(${(-160 * o).toFixed(1)}) scale(${lerp(1, .7, lift).toFixed(3)})` });
  op('oc9', ramp(t, aw(8, 'oilcan') - .2)); });

// 10 pour a little at a time
c = step(8, 'Pour in a little', 9);
add(c, `<rect x="180" y="900" width="720" height="160" rx="26" fill="${ENG}" stroke="${WHT}" stroke-width="4"/><rect x="500" y="860" width="80" height="44" fill="${METAL}"/>
  <path id="st10" d="M0,0" stroke="${OIL}" stroke-width="14" stroke-linecap="round" fill="none" opacity="0"/>
  <path d="M430,700 L650,700 L562,830 L556,880 L524,880 L518,830 Z" fill="${CYN}" fill-opacity=".35" stroke="${CYN}" stroke-width="6" stroke-linejoin="round"/>
  <g id="bt10"><rect x="-24" y="0" width="48" height="52" rx="8" fill="${METAL}"/><rect x="-75" y="48" width="150" height="230" rx="26" fill="${AMB}" stroke="${WHT}" stroke-width="5"/>
  <rect x="-58" y="120" width="116" height="90" rx="12" fill="${NAVY}"/>${T(0, 180, 44, 'OIL', AMB)}</g>`
 + pill('f10', 250, 770, 'funnel', CYN, 0, 32));
run(9, (t) => { const tilt = ramp(t, aw(9, 'pour') - .2, .7), p0 = aw(9, 'pour') + .5;
  set('bt10', { transform: `translate(${lerp(820, 615, tilt).toFixed(1)} ${lerp(560, 690, tilt).toFixed(1)}) rotate(${(-118 * tilt).toFixed(1)})` });
  const k = t - p0, n = Math.floor(k / 1.1), on = k > 0 && n < 3 && (k % 1.1) < .75;
  set('st10', { d: 'M596,712 Q560,760 540,860', opacity: on ? 1 : 0 });
  op('f10', ramp(t, aw(9, 'funnel') - .2)); });

// 11 cap on, wait, check again
c = step(9, 'Cap on, check again', 10);
const clk11 = clock(c, 'ck11', 800, 600, 95, CYN);
add(c, hole(280, 620, 90) + `<g id="cp11">${capTop('cp11c', 90)}</g>`
 + `<g transform="translate(150 900) rotate(-90) scale(1.3)">${stick('k11S', FULL + 30)}</g><rect id="z11" x="${150 + FULL * 1.3}" y="860" width="${(LOW - FULL) * 1.3}" height="80" rx="10" fill="${GRN}" opacity="0"/>`
 + tick('q11', 850, 900));
run(10, (t) => { const on = ramp(t, aw(10, 'close') - .2, .8);
  set('cp11', { transform: `translate(${lerp(460, 280, on).toFixed(1)} ${lerp(720, 620, on).toFixed(1)}) rotate(${(160 * (1 - on)).toFixed(1)})` });
  clk11.set(300 * clamp((t - aw(10, 'minutes')) / 1.6, 0, 1)); op('ck11', .35 + .65 * ramp(t, aw(10, 'minutes') - .2));
  op('z11', .35 * ramp(t, aw(10, 'recheck'))); op('q11', ramp(t, aw(10, 'later') - .1)); });

// 12 dipstick in, hood shut
c = step(10, 'Dipstick in, hood shut', 11);
add(c, bay('b12', false) + `<rect id="hd12" x="100" y="440" width="880" height="26" rx="24" fill="${CAR}" stroke="${WHT}" stroke-width="5"/>` + tick('q12', 540, 800, 60));
run(11, (t) => { const d = ramp(t, aw(11, 'push') - .1, .8); tr('b12D', 360, 566 - 60 * (1 - d));
  const sh = ramp(t, aw(11, 'shut') - .1, .6); set('hd12', { y: lerp(440, 500, sh).toFixed(1), height: lerp(26, 500, sh).toFixed(1) }); op('q12', ramp(t, aw(11, 'hood'))); });

// 13 tip: never above FULL
c = step(11, 'Never above FULL', 12, '!');
add(c, readScene('k13', FULL - 60).replace(`fill="${GRN}"`, `fill="${COR}"`) + cross('x13', mx(FULL - 80), RY - 190) + pill('dm13', 540, 930, 'too much oil: leaks, damage', COR, 0, 34));
ticker(S(12), DUR, (t) => { const f = ramp(t, aw(12, 'fill') - .2, .9); oilTo('k13S', lerp(FULL + 30, FULL - 60, f));
  op('k13z', .3 * ramp(t, aw(12, 'full'))); op('x13', ramp(t, aw(12, 'above'))); op('dm13', ramp(t, aw(12, 'damage') - .2)); });

kword('OIL', aw(1, 'oil'), S(2), true); kword('MANUAL', aw(2, 'manual'), S(3), true); kword('LEVEL', aw(3, 'level'), aw(3, 'wait') - .1);
kword('WAIT', aw(3, 'wait'), S(4), true); kword('HOOD', aw(4, 'hood'), aw(4, 'dipstick') - .1); kword('DIPSTICK', aw(4, 'dipstick'), S(5), true); kword('WIPE', aw(5, 'wipe'), S(6), true);
kword('BACK IN', aw(6, 'back'), aw(6, 'again') - .1); kword('AGAIN', aw(6, 'again'), S(7), true); kword('BETWEEN', aw(7, 'between'), S(8), true); kword('LOW', aw(8, 'low'), aw(8, 'open') - .1, true);
kword('CAP', aw(8, 'cap'), S(9)); kword('A LITTLE', aw(9, 'little'), aw(9, 'funnel') - .1, true); kword('FUNNEL', aw(9, 'funnel'), S(10)); kword('RECHECK', aw(10, 'recheck'), S(11), true);
kword('SHUT', aw(11, 'shut'), S(12), true); kword('NEVER', aw(12, 'never'), aw(12, 'damage') - .1, true); kword('DAMAGE', aw(12, 'damage'), null, true);
})();
